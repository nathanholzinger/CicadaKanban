// validateHierarchyRequest / applyHierarchyRequest — the one reparent/attach/status/tracking/workphase/
// placement implementation behind PUT /items/:id and PATCH /items/:id/move, with getParent for the
// parent row they take. The rules it shares with a create are `itemWriteRules.ts`'s, and the records a
// write leaves are `itemWriteRecords.ts`'s.

import { and, eq, inArray, ne, not, type SQL } from 'drizzle-orm';
import { db, type Tx } from '../db/index.js';
import { items, workphases } from '../db/schema.js';
import type { ItemStatus, TrackingMode } from '../domain/itemStatus.js';
import { existsById } from './getOrNotFound.js';
import { ancestorsOf, parentRefusal, walkItemDescendants } from './itemTree.js';
import { attachedChildSql, heldWorkphaseId, isAttachedChild, isFreeActive } from './attachedChild.js';
import { classifyPositionScope, positionScopeFor, workflowOrderAppender } from './itemPositionScope.js';
import { resolveAppendPosition, resolvePositionByAnchorAndSide, type ReindexedPosition } from './positionResolver.js';
import { effectiveWorkflowIdForProject, workflowIdForWorkphase } from './workflowItems.js';
import {
  completedAtFor,
  firstWorkphaseFor,
  MISSING_WORKPHASE_ERROR,
  namedWorkphaseRefusal,
  PARENTLESS_ATTACH_ERROR,
  placementRefusal,
  statusFor,
  trackingModeFor,
  trackingRefusal,
  workphaseFor,
} from './itemWriteRules.js';
import { logHierarchyWrite, logWorkphaseChange } from './itemWriteRecords.js';
import type { HierarchyRequest } from '../domain/hierarchyRequest.js';

// ============================================================
// The one implementation of "this item changes parent / attachment /
// status / tracking / workphase / position". Two entry points share it — PATCH /items/:id/move
// (the board drag) and PUT /items/:id (the Sheet's checkbox / parent picker
// / MCP update_item) — so the two writes can't enforce different rules.
//
// Two halves: validate against plain `db` *before* the transaction and
// answer 400s from the route; apply inside the transaction with no early
// returns, since a better-sqlite3 transaction rolls back only on a throw
// and an early return would commit whatever it had already written. So
// nothing partial can commit (wiki item-attachment §6).
// ============================================================

export type ItemRow = typeof items.$inferSelect;

export type { HierarchyRequest };

// Where the item will be once the request is applied — every check and
// every scope below is evaluated against this, never against the row as it
// currently is: reparent first, then resolve (wiki item-attachment §5,
// wiki item-positioning §7.2).
type ResultingState = {
  parentId: string | null;
  /** The stored flag. Cleared whenever the parent is cleared (wiki item-attachment §1's invariant). */
  attachedFlag: boolean;
  /** `attachedChild.ts::isAttachedChild` of the resulting flag and parent: the effective "is a Stub" test. */
  isAttachedWithParent: boolean;
  /** Attached before the write and Free after it. */
  leavesAttachment: boolean;
  /** The item's own status after the write (wiki item-status §4). */
  status: ItemStatus;
  /** The saved Tracking choice after the write (wiki item-status §4.7). */
  trackingMode: TrackingMode;
  /** Held only while the item is Free and Active and tracked by Workflow (wiki item-status §2.1). */
  workphaseId: string | null;
  projectId: string | null;
  /** The workflow the resulting project uses, null for none or no project. */
  workflowId: string | null;
  /** The workflow the item's project used before the write. */
  previousWorkflowId: string | null;
};

export type ParentRow = { id: string; title: string; projectId: string | null };

const parentProjection = { id: items.id, title: items.title, projectId: items.projectId };

export function getParent(parentId: string, tx?: Tx): ParentRow | undefined {
  return (tx ?? db).select(parentProjection).from(items).where(eq(items.id, parentId)).get();
}

// The Free item an item is shown with: itself when it's Free, else its
// nearest Free ancestor, since an Attached item shows in that ancestor's
// Card. That item's workphase is where the item is shown (wiki item-attachment §2a). When the chain ends first, at a
// parentId with no row or on a cycle in the data, it's the last item the walk reached.
function shownWith(itemId: string, tx?: Tx): ItemRow | undefined {
  const item = (tx ?? db).select().from(items).where(eq(items.id, itemId)).get();
  if (!item) return undefined;
  const chain = [item, ...ancestorsOf<ItemRow>(items, itemId, tx)];
  return chain.find(link => !isAttachedChild(link)) ?? chain[chain.length - 1];
}

// A reparent into a project on another workflow can't leave a Free item in the
// moved subtree: it would keep a workphase of the workflow it left, where only
// Unsorted could show it (wiki item-attachment §9). Only an item that ends
// Attached, with no detached descendant, may cross. Projects are compared, not
// workphases, and a project that uses no workflow isn't a workflow to cross.
function crossWorkflowError(item: ItemRow, resulting: ResultingState): string | null {
  if (!item.projectId || !resulting.projectId || resulting.projectId === item.projectId) return null;
  const from = resulting.previousWorkflowId;
  const to = resulting.workflowId;
  if (!from || !to || from === to) return null;

  if (!resulting.isAttachedWithParent) {
    return `this reparent crosses workflows, and a Free item can't take its workphase with it: attach "${item.title}" to its new parent (isAttached: true), or reparent it within its own workflow`;
  }
  const descendantIds = walkItemDescendants(item.id);
  const detached = descendantIds.length
    ? db
        .select({ title: items.title })
        .from(items)
        .where(and(inArray(items.id, descendantIds), not(attachedChildSql)))
        .get()
    : undefined;
  if (detached) {
    return `this reparent crosses workflows, and "${detached.title}", a detached descendant, would keep a workphase of the workflow it left: attach it to its parent or move it out of the subtree first, or reparent "${item.title}" within its own workflow`;
  }
  return null;
}

// The scope the item's position is resolved in once the request is applied, with the item
// itself left out: what a named anchor is checked against, and where the item is placed.
function resultingScope(item: ItemRow, resulting: ResultingState, tx?: Tx): SQL {
  return positionScopeFor(
    { isAttached: resulting.isAttachedWithParent, parentId: resulting.parentId, projectId: resulting.projectId },
    item.id,
    tx,
  );
}

function deriveResultingState(
  item: ItemRow,
  req: HierarchyRequest,
  parent: ParentRow | undefined,
  tx?: Tx,
): ResultingState {
  const parentId = req.parentId !== undefined ? req.parentId : item.parentId;
  const parentCleared = req.parentId === null && item.parentId !== null;
  // A write that omits the flag keeps the item's state, so a top-level item,
  // whose flag is clear, becomes a detached child (wiki item-attachment §4).
  // The write that clears the parent clears the flag with it.
  const attachedFlag = parentCleared ? false : req.isAttached !== undefined ? req.isAttached : Boolean(item.isAttached);
  const isAttachedWithParent = isAttachedChild({ isAttached: attachedFlag, parentId });
  const wasAttachedWithParent = isAttachedChild(item);
  const leavesAttachment = wasAttachedWithParent && !isAttachedWithParent;
  const projectId = typeof req.parentId === 'string' ? (parent?.projectId ?? item.projectId) : item.projectId;
  const workflowId = effectiveWorkflowIdForProject(projectId, tx);
  const previousWorkflowId = effectiveWorkflowIdForProject(item.projectId, tx);

  // A workphase named for a Free item makes it Active there, whatever it held (wiki item-status §4.2), and
  // saves it as Workflow (wiki item-status §4.7).
  const namesWorkphase = typeof req.workphaseId === 'string';
  const named = { namesWorkphase, endsAttached: isAttachedWithParent };
  const status = statusFor(req.status, named, item.status);
  const trackingMode = trackingModeFor(req.trackingMode, named, item.trackingMode);

  return {
    parentId,
    attachedFlag,
    isAttachedWithParent,
    leavesAttachment,
    status,
    trackingMode,
    workphaseId: resultingWorkphaseId(item, req, {
      isAttachedWithParent,
      leavesAttachment,
      status,
      trackingMode,
      workflowId,
      previousWorkflowId,
      tx,
    }),
    projectId,
    workflowId,
    previousWorkflowId,
  };
}

// The workphase a write leaves an item in, by `itemWriteRules.ts::workphaseFor`: leaving Active, attaching
// and being saved as Quick clear it (wiki item-status §4.4, §4.7), and a named one, or null, is the write's
// own word. With none named, an item in a project with no workflow holds none (wiki item-attachment §9). An
// item already Free and Active that the write makes Workflow is filed in the first workphase, arriving in a
// workflow or not (wiki item-status §4.7). Otherwise it keeps its workphase, except that one arriving in
// another workflow arrives with none (wiki item-attachment §9). An item
// entering Active is filed by wiki item-status §4.3, and a detach by the workphase it was shown in
// (wiki item-attachment §2a).
function resultingWorkphaseId(
  item: ItemRow,
  req: HierarchyRequest,
  state: {
    isAttachedWithParent: boolean;
    leavesAttachment: boolean;
    status: ItemStatus;
    trackingMode: TrackingMode;
    workflowId: string | null;
    previousWorkflowId: string | null;
    tx?: Tx;
  },
): string | null {
  const { isAttachedWithParent, leavesAttachment, status, trackingMode, workflowId, previousWorkflowId, tx } = state;
  return workphaseFor({ endsAttached: isAttachedWithParent, status, trackingMode }, req.workphaseId, () => {
    if (!workflowId) return null;
    if (isFreeActive(item)) {
      if (item.trackingMode !== trackingMode) return firstWorkphaseFor(workflowId, tx);
      return workflowId === previousWorkflowId ? heldWorkphaseId(item) : null;
    }
    if (leavesAttachment) {
      // The workphase its nearest Free ancestor was shown in before the write, when it's one of this
      // workflow's. An ancestor that isn't Active, or is saved as Quick, holds none, so the first workphase
      // applies: a board shows a Quick ancestor where it shows the first workphase's items.
      const shown = shownWith(item.id, tx);
      const shownIn = shown ? heldWorkphaseId(shown) : null;
      if (shownIn && workflowIdForWorkphase(shownIn, tx) === workflowId) return shownIn;
    }
    return firstWorkphaseFor(workflowId, tx);
  });
}

// Request validation of a request whose shape the caller has already checked
// (`schemas/items.ts::parseHierarchyShape`). Returns the first 400 message, or null when the
// request is legal. Order: the named workphase exists → parent legality → resulting-state
// invariants → placement.
export function validateHierarchyRequest(item: ItemRow, req: HierarchyRequest): string | null {
  if (typeof req.workphaseId === 'string' && !existsById(workphases, req.workphaseId)) {
    return MISSING_WORKPHASE_ERROR;
  }

  // Exists / not self / not a descendant / within the depth cap — the four
  // legality rules (wiki item-attachment §7), for a parent or the top level. No
  // same-project check: cross-project is not a disqualifier; the project is the
  // parent's below, or the item's own when the parent has none.
  if (req.parentId !== undefined) {
    const parentError = parentRefusal('item', item, req.parentId);
    if (parentError) return parentError;
  }
  const parentId = req.parentId !== undefined ? req.parentId : item.parentId;
  const parent = parentId ? getParent(parentId) : undefined;

  const resulting = deriveResultingState(item, req, parent);

  // "Attached with no parent" is rejected, not ignored (wiki item-attachment §1).
  if (req.isAttached === true && resulting.parentId === null) {
    return PARENTLESS_ATTACH_ERROR;
  }
  if (typeof req.workphaseId === 'string') {
    // Against the project the item ends in, with or without a reparent in the same write.
    const refusal = namedWorkphaseRefusal(
      req.workphaseId,
      { endsAttached: resulting.isAttachedWithParent, projectId: resulting.projectId },
      { status: req.status, trackingMode: req.trackingMode },
    );
    if (refusal) return refusal;
  }
  // Workflow can't track an item whose project, after the write, uses no workflow with a workphase, unless
  // the item is already saved as Workflow.
  const trackingError = trackingRefusal(req.trackingMode, { projectId: resulting.projectId }, item.trackingMode);
  if (trackingError) return trackingError;
  // A reparent can't cross workflows with a Free item in the subtree (wiki item-attachment §9).
  const crossError = crossWorkflowError(item, resulting);
  if (crossError) return crossError;

  return placementRefusal(req, resulting, () => resultingScope(item, resulting), item.id);
}

// Settles the detached descendants of an item whose project comes to use another workflow, or none, so none
// keeps a workphase of a workflow it left (wiki item-attachment §9): an Active one holds none, and a Backlog
// or Active one leaves its place. Arriving in a workflow, each takes a place at the end of its order
// (wiki item-positioning §7.3), in walk order; in a project that uses none, it holds none. Each goes by its
// own status, whatever the moving item's. A Done one holds neither, and is left as it is. Run once the
// project cascade has set their project.
function settleDetachedDescendants(
  tx: Tx,
  descendantIds: string[],
  destination: { projectId: string; usesWorkflow: boolean },
  now: number,
  reindexed: ReindexedPosition[],
): void {
  const walkOrder = new Map(descendantIds.map((id, index) => [id, index]));
  const arriving = tx
    .select()
    .from(items)
    .where(and(inArray(items.id, descendantIds), not(attachedChildSql), ne(items.status, 'done')))
    .all()
    .sort((a, b) => walkOrder.get(a.id)! - walkOrder.get(b.id)!);
  // Each lets go of its place first: one still held would lift the end of the order the others take.
  for (const row of arriving) {
    tx.update(items)
      .set({ position: null, ...(isFreeActive(row) ? { workphaseId: null } : {}), updatedAt: now })
      .where(eq(items.id, row.id))
      .run();
    const held = heldWorkphaseId(row);
    if (held) logWorkphaseChange(tx, row.id, held, null);
  }
  if (!destination.usesWorkflow) return;
  // Each takes its place before the next is placed, so the next goes after it.
  const nextPosition = workflowOrderAppender(destination.projectId, tx, reindexed);
  for (const row of arriving) {
    tx.update(items)
      .set({ position: nextPosition(row.id) })
      .where(eq(items.id, row.id))
      .run();
  }
}

// Applies a validated request inside `tx`. Returns the reindex disclosure
// (wiki positioning §7) for the caller's response — empty when no
// reindex fired, which is the overwhelmingly common case.
export function applyHierarchyRequest(
  tx: Tx,
  item: ItemRow,
  req: HierarchyRequest,
): { reindexed: ReindexedPosition[] } {
  const now = Date.now();
  const oldParent = item.parentId ? getParent(item.parentId, tx) : undefined;
  const newParent = typeof req.parentId === 'string' ? getParent(req.parentId, tx) : oldParent;
  const resulting = deriveResultingState(item, req, newParent, tx);

  const wasAttachedWithParent = isAttachedChild(item);
  // The workphase the item held before the write, as far as anything reads it.
  const held = heldWorkphaseId(item);
  const workphaseChanged = resulting.workphaseId !== held;
  const statusChanged = resulting.status !== item.status;
  const trackingChanged = resulting.trackingMode !== item.trackingMode;
  const parentChanged = resulting.parentId !== item.parentId;
  const projectChanged = resulting.projectId !== item.projectId;
  // The comparison scope changes on attach↔detach and on a reparent while
  // attached (wiki item-positioning §2.1's table); a redundant re-attach to
  // the same parent is not a scope change and keeps its position.
  const scopeChanged =
    wasAttachedWithParent !== resulting.isAttachedWithParent || (resulting.isAttachedWithParent && parentChanged);

  const updates: Record<string, unknown> = {
    updatedAt: now,
    parentId: resulting.parentId,
    isAttached: resulting.attachedFlag ? 1 : 0,
    status: resulting.status,
    trackingMode: resulting.trackingMode,
    workphaseId: resulting.workphaseId,
    projectId: resulting.projectId,
    completedAt: completedAtFor(item, resulting.status, now),
  };

  // --- Position, resolved against the *resulting* scope ---
  const reindexed: ReindexedPosition[] = [];
  const scope = () => resultingScope(item, resulting, tx);
  // Whether the item holds a place is the scope its answer is labelled with, as a create's is, so a write and
  // a create read one rule.
  const positionScope = classifyPositionScope(
    { isAttached: resulting.attachedFlag, parentId: resulting.parentId, status: resulting.status },
    resulting.workflowId !== null,
  );
  if (positionScope === 'attached-siblings') {
    // An Attached item keeps a position among its siblings whatever its status (wiki item-positioning §6,
    // wiki item-attachment §2).
    if (req.side !== undefined) {
      updates.position = resolvePositionByAnchorAndSide(items, scope(), tx, req.side, req.anchorId, reindexed);
    } else if (scopeChanged) {
      // Scope changed with no placement → append fallback (wiki item-positioning §2.1).
      // "Reparent but keep your position" is not an operation for an attached
      // item (wiki item-attachment §4).
      updates.position = resolveAppendPosition(items, scope(), tx, reindexed);
    }
  } else if (positionScope === 'none') {
    // A Free Done item holds no position, since a done list is ordered by completedAt (wiki item-positioning §6),
    // and nor does one with no project or whose project uses no workflow: it has no order to be in
    // (wiki item-attachment §9).
    updates.position = null;
  } else {
    // Free Backlog or Active, in its project's workflow's order. Backlog ↔ Active and a change of tracking keep
    // the position (wiki item-positioning §2.1); the order is entered, by the append fallback, from Done, from
    // being Attached, and from another workflow or none.
    const wasInOrder =
      !wasAttachedWithParent &&
      item.status !== 'done' &&
      item.position !== null &&
      resulting.previousWorkflowId !== null;
    if (req.side !== undefined) {
      updates.position = resolvePositionByAnchorAndSide(items, scope(), tx, req.side, req.anchorId, reindexed);
    } else if (!wasInOrder || resulting.workflowId !== resulting.previousWorkflowId) {
      updates.position = resolveAppendPosition(items, scope(), tx, reindexed);
    } else if (typeof req.workphaseId === 'string' && !workphaseChanged) {
      // A same-workphase "move" with no placement is a reorder-to-end (wiki item-positioning §2); a move into
      // another workphase keeps the position, which is comparable workflow-wide (wiki item-positioning §7.5).
      updates.position = resolveAppendPosition(items, scope(), tx, reindexed);
    }
  }
  // Otherwise (a Free reparent with no placement, a no-op re-attach): position is left alone. A reparent with
  // no placement keeps it by rule (wiki item-positioning §7.3).

  tx.update(items).set(updates).where(eq(items.id, item.id)).run();

  // --- Cascades ---
  if (projectChanged && resulting.projectId) {
    // A hierarchy can't straddle two projects: every descendant follows,
    // detached ones included (wiki item-attachment §9).
    const descendantIds = walkItemDescendants(item.id, { tx });
    if (descendantIds.length > 0) {
      tx.update(items)
        .set({ projectId: resulting.projectId, updatedAt: now })
        .where(inArray(items.id, descendantIds))
        .run();
      // The item's own rule for arriving in a workflow or leaving for none, applied to its detached descendants
      // (wiki item-attachment §9).
      if (resulting.workflowId !== resulting.previousWorkflowId) {
        const destination = { projectId: resulting.projectId, usesWorkflow: resulting.workflowId !== null };
        settleDetachedDescendants(tx, descendantIds, destination, now, reindexed);
      }
    }
  }

  // --- Activity log and notification ---
  logHierarchyWrite(tx, {
    item,
    wasAttached: wasAttachedWithParent,
    heldWorkphaseId: held,
    resulting,
    changed: {
      parent: parentChanged,
      project: projectChanged,
      tracking: trackingChanged,
      status: statusChanged,
      workphase: workphaseChanged,
    },
    oldParent,
    newParent,
    now,
  });

  return { reindexed };
}
