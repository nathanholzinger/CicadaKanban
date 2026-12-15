// validateHierarchyRequest / applyHierarchyRequest — the one reparent/attach/status/workphase/
// placement implementation behind PUT /items/:id and PATCH /items/:id/move, with getParent for the
// parent row they take. It exports the checks a create shares (`namedWorkphaseRefusal`,
// `placementRefusal`, `firstWorkphaseFor`, `completedAtFor` and the two error messages), applied by
// `itemCreate.ts`. The records a write leaves are `itemWriteRecords.ts`'s.

import { and, eq, inArray, ne, type SQL } from 'drizzle-orm';
import { db, type Tx } from '../db/index.js';
import { items, workphases } from '../db/schema.js';
import type { ItemStatus } from '../domain/itemStatus.js';
import { existsById } from './getOrNotFound.js';
import { ancestorsOf, parentRefusal, walkItemDescendants } from './itemTree.js';
import { isAttachedChild } from './attachedChild.js';
import { appendToWorkflowOrder, positionScopeFor } from './itemPositionScope.js';
import {
  anchorRefusal,
  resolveAppendPosition,
  resolvePositionByAnchorAndSide,
  type AnchorRefusal,
  type ReindexedPosition,
} from './positionResolver.js';
import { effectiveWorkflowIdForProject, firstWorkphaseOf, workflowIdForWorkphase } from './workflowItems.js';
import { logHierarchyWrite, logWorkphaseChange } from './itemWriteRecords.js';
import type { HierarchyRequest } from '../domain/hierarchyRequest.js';
import type { Placement } from '../domain/positioning.js';

// ============================================================
// The one implementation of "this item changes parent / attachment /
// status / workphase / position". Two entry points share it — PATCH /items/:id/move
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
  /** Held only while the item is Free and Active (wiki item-status §2.1). */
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

const ATTACHED_WORKPHASE_ERROR = 'an attached item holds no workphase; omit workphaseId or send null';
const WORKPHASE_STATUS_ERROR =
  'a workphase applies only to an Active item: omit status or send active, or omit workphaseId';
const NO_WORKFLOW_ERROR =
  'this item has no workflow to take a workphase from: its project uses none, or it has no project; omit workphaseId or send null';
// A bogus workphaseId would otherwise surface as an opaque FK-violation 500.
export const MISSING_WORKPHASE_ERROR = 'workphaseId does not reference an existing workphase';
export const PARENTLESS_ATTACH_ERROR = 'isAttached requires a parentId';
// The field a placement is refused by: its anchor when it names one, else its side.
const DONE_PLACEMENT_ERROR = (field: string) => `${field} cannot place a Done item: it holds no place in an order`;
const NO_ORDER_PLACEMENT_ERROR = (field: string) =>
  `${field} cannot place this item: it has no project, or its project uses no workflow, so it holds no place in an order`;

// The message for each way a named anchor can fail.
const ANCHOR_ERRORS: Record<AnchorRefusal, string> = {
  self: 'anchorId cannot be the item itself',
  missing: 'anchorId does not reference an existing item',
  'no-position': 'anchorId has no position to anchor against',
  'outside-scope': "anchorId is not in this item's resulting position scope",
};
const DONE_ANCHOR_TARGET_ERROR = 'anchorId has no position to anchor against: it is a Done item';

// Why a workphase named for an item is refused, or null when it isn't: the one set of checks a create
// and a move both make, in this order, so the same inputs get the same message. `endsAttached` and
// `projectId` are the item's after the write; `status` is the one the request names, if any.
//   - an item that ends Attached holds no workphase (wiki item-attachment §2a);
//   - a workphase and a status that isn't Active contradict each other (wiki api-standards §2.3a);
//   - a Free item's workphase belongs to the workflow its project uses (wiki item-attachment §2a), and
//     an item with no project, or whose project uses no workflow, has none to take one from.
export function namedWorkphaseRefusal(
  workphaseId: string,
  after: { endsAttached: boolean; projectId: string | null },
  status: ItemStatus | undefined,
): string | null {
  if (after.endsAttached) return ATTACHED_WORKPHASE_ERROR;
  if (status === 'backlog' || status === 'done') return WORKPHASE_STATUS_ERROR;
  const workflowId = effectiveWorkflowIdForProject(after.projectId);
  if (!workflowId) return NO_WORKFLOW_ERROR;
  if (workflowIdForWorkphase(workphaseId) === workflowId) return null;
  return "workphaseId belongs to a workflow this item's project does not use; name a workphase of that workflow";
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
        .where(and(inArray(items.id, descendantIds), eq(items.isAttached, 0)))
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

// Where a Free item entering Active with no workphase named is filed: the first workphase of its
// project's workflow, or none when it's tracked by Quick, that is when the workflow has no workphase,
// the project uses none, or the item has no project (wiki item-status §4.3).
export function firstWorkphaseFor(workflowId: string | null, tx?: Tx): string | null {
  return workflowId ? (firstWorkphaseOf(workflowId, tx)?.id ?? null) : null;
}

// The `completedAt` a write leaves: set when the item's own status becomes Done, kept while it stays
// Done and clear otherwise, Free or Attached (wiki item-status §6). `previous` is null for a create.
export function completedAtFor(
  previous: { status: ItemStatus; completedAt: number | null } | null,
  next: ItemStatus,
  now: number,
): number | null {
  if (next !== 'done') return null;
  return previous?.status === 'done' ? previous.completedAt : now;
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

  // A workphase named for a Free item makes it Active there, whatever it held (wiki item-status §4.2).
  const namesWorkphase = typeof req.workphaseId === 'string';
  const status = req.status ?? (namesWorkphase && !isAttachedWithParent ? 'active' : item.status);

  return {
    parentId,
    attachedFlag,
    isAttachedWithParent,
    leavesAttachment,
    status,
    workphaseId: resultingWorkphaseId(item, req, {
      isAttachedWithParent,
      leavesAttachment,
      status,
      workflowId,
      previousWorkflowId,
      tx,
    }),
    projectId,
    workflowId,
    previousWorkflowId,
  };
}

// The workphase a write leaves an item in. A workphase belongs to an item only while it's Free and
// Active (wiki item-status §2.1), so leaving Active and attaching clear it (wiki item-status §4.4). An
// explicit workphase, or null, is the write's own word; otherwise an item already Free and Active
// keeps its workphase, except that one arriving in another workflow arrives with none, and an item
// entering Active is filed by wiki item-status §4.3, a detach by the workphase it was shown in
// (wiki item-attachment §2a).
function resultingWorkphaseId(
  item: ItemRow,
  req: HierarchyRequest,
  state: {
    isAttachedWithParent: boolean;
    leavesAttachment: boolean;
    status: ItemStatus;
    workflowId: string | null;
    previousWorkflowId: string | null;
    tx?: Tx;
  },
): string | null {
  const { isAttachedWithParent, leavesAttachment, status, workflowId, previousWorkflowId, tx } = state;
  // An Attached item holds no workphase (wiki item-attachment §2), and neither does one that isn't Active.
  if (isAttachedWithParent || status !== 'active') return null;
  if (req.workphaseId !== undefined) return req.workphaseId;

  // A Free Active item keeps its workphase, and drops it on arriving in a workflow it wasn't in. One that
  // arrives in a project with no workflow keeps it too: the clear on the way out isn't built yet
  // (wiki item-attachment §9).
  const wasFreeActive = !isAttachedChild(item) && item.status === 'active';
  if (wasFreeActive) return workflowId !== null && workflowId !== previousWorkflowId ? null : item.workphaseId;

  if (!workflowId) return null;
  if (leavesAttachment) {
    // The workphase its nearest Free ancestor was shown in before the write, when it's one of this
    // workflow's. An ancestor that isn't Active shows none, so the first workphase applies.
    const shown = shownWith(item.id, tx);
    if (
      shown?.status === 'active' &&
      shown.workphaseId &&
      workflowIdForWorkphase(shown.workphaseId, tx) === workflowId
    ) {
      return shown.workphaseId;
    }
  }
  return firstWorkphaseFor(workflowId, tx);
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
  // same-project check: cross-project is not a disqualifier; projectId is derived
  // from the parent below.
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
      req.status,
    );
    if (refusal) return refusal;
  }
  // A reparent can't cross workflows with a Free item in the subtree (wiki item-attachment §9).
  const crossError = crossWorkflowError(item, resulting);
  if (crossError) return crossError;

  return placementRefusal(req, resulting, () => resultingScope(item, resulting), item.id);
}

// Why a placement can't place an item, or null when it can: the check a create and a move share, made
// against where the item ends up (wiki item-positioning §2.1). `scope` is that item's resulting scope,
// with the item itself left out. A placement puts the item in an order, and a Free item that ends Done,
// or has no workflow, has none to be placed in (wiki item-status §4.2). An anchor is checked against
// the resulting scope, not the current one: an anchor among a new parent's children is legal although
// the item isn't one of them yet (wiki positioning §2). A Free Done item has no position, so it can't be
// an anchor (wiki item-positioning §7.4); an Attached one keeps its position and can.
export function placementRefusal(
  placement: Placement,
  after: { isAttachedWithParent: boolean; status: ItemStatus; workflowId: string | null },
  scope: () => SQL,
  subjectId?: string,
): string | null {
  if (placement.side === undefined) return null;
  const field = placement.anchorId === undefined ? 'side' : 'anchorId';
  if (!after.isAttachedWithParent) {
    if (after.status === 'done') return DONE_PLACEMENT_ERROR(field);
    if (!after.workflowId) return NO_ORDER_PLACEMENT_ERROR(field);
  }
  if (placement.anchorId === undefined) return null;
  const refusal = anchorRefusal(items, scope(), placement.anchorId, subjectId);
  if (refusal === 'outside-scope' && !after.isAttachedWithParent && isFreeDone(placement.anchorId)) {
    return DONE_ANCHOR_TARGET_ERROR;
  }
  return refusal ? ANCHOR_ERRORS[refusal] : null;
}

// A Free Done item holds no position, so it can't be an anchor (wiki item-positioning §7.4).
function isFreeDone(itemId: string): boolean {
  const row = db
    .select({ status: items.status, isAttached: items.isAttached, parentId: items.parentId })
    .from(items)
    .where(eq(items.id, itemId))
    .get();
  return row?.status === 'done' && !isAttachedChild(row);
}

// Settles the detached descendants of an item that arrives in a workflow, so none keeps a workphase of a
// workflow it left (wiki item-attachment §9): an Active one holds none, and a Backlog or Active one takes
// a place at the end of the workflow's order (wiki item-positioning §7.3), in walk order. Each goes by its
// own status, whatever the moving item's. A Done one holds neither, and is left as it is. Run once the
// project cascade has set their project.
function arriveDetachedDescendants(
  tx: Tx,
  descendantIds: string[],
  projectId: string,
  now: number,
  reindexed: ReindexedPosition[],
): void {
  const walkOrder = new Map(descendantIds.map((id, index) => [id, index]));
  const arriving = tx
    .select()
    .from(items)
    .where(and(inArray(items.id, descendantIds), eq(items.isAttached, 0), ne(items.status, 'done')))
    .all()
    .sort((a, b) => walkOrder.get(a.id)! - walkOrder.get(b.id)!);
  // Each lets go of its place first: one still held would lift the end of the order the others take.
  for (const row of arriving) {
    tx.update(items)
      .set({ position: null, ...(row.status === 'active' ? { workphaseId: null } : {}), updatedAt: now })
      .where(eq(items.id, row.id))
      .run();
  }
  for (const row of arriving) {
    const position = appendToWorkflowOrder(projectId, tx, reindexed, row.id);
    tx.update(items).set({ position }).where(eq(items.id, row.id)).run();
    if (row.status === 'active' && row.workphaseId) logWorkphaseChange(tx, row.id, row.workphaseId, null);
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
  const wasFreeActive = !wasAttachedWithParent && item.status === 'active';
  // The workphase the item held before the write, as far as anything reads it: one a Backlog, Done or
  // Attached item still carries means nothing (wiki item-status §2.1).
  const heldWorkphaseId = wasFreeActive ? item.workphaseId : null;
  const workphaseChanged = resulting.workphaseId !== heldWorkphaseId;
  const statusChanged = resulting.status !== item.status;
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
    workphaseId: resulting.workphaseId,
    projectId: resulting.projectId,
    completedAt: completedAtFor(item, resulting.status, now),
  };

  // --- Position, resolved against the *resulting* scope ---
  const reindexed: ReindexedPosition[] = [];
  const scope = () => resultingScope(item, resulting, tx);
  if (resulting.isAttachedWithParent) {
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
  } else if (resulting.status === 'done') {
    // A Free Done item holds no position; a done list is ordered by completedAt (wiki item-positioning §6).
    updates.position = null;
  } else if (resulting.workflowId) {
    // Free Backlog or Active, in its project's workflow's order. Backlog ↔ Active keeps the position
    // (wiki item-positioning §2.1); the order is entered, by the append fallback, from Done, from being
    // Attached, and from another workflow or none.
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
  // Otherwise (a Free item with no workflow, a Free reparent with no placement, a no-op re-attach):
  // position is left alone. A reparent with no placement keeps it by rule (wiki item-positioning §7.3). An item
  // that leaves a workflow for a project with none keeps the position and workphase it held too, though the
  // wiki has it hold neither there: that clear isn't built yet (wiki item-attachment §9), so they stay as stored.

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
      // The item's own arrival rule, applied to its detached descendants (wiki item-attachment §9).
      if (resulting.workflowId !== null && resulting.workflowId !== resulting.previousWorkflowId) {
        arriveDetachedDescendants(tx, descendantIds, resulting.projectId, now, reindexed);
      }
    }
  }

  // --- Activity log and notification ---
  logHierarchyWrite(tx, {
    item,
    wasAttached: wasAttachedWithParent,
    heldWorkphaseId,
    resulting,
    changed: { parent: parentChanged, project: projectChanged, status: statusChanged, workphase: workphaseChanged },
    oldParent,
    newParent,
    now,
  });

  return { reindexed };
}
