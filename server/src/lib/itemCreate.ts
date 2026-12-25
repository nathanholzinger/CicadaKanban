// resolveCreate — a create's attachment flag, status and Tracking choice, checked by the same rules in the
// same order a move follows (POST /items); resolveCreatePlacement — the workphase and the position that
// create gives the new item, inside its transaction; CreateRequest — what the route hands them.
//
// The rules are `itemWriteRules.ts`'s, the ones the hierarchy primitive applies, so a create and a move
// can't refuse or decide differently.

import { items, workphases } from '../db/schema.js';
import type { Tx } from '../db/index.js';
import type { Placement } from '../domain/positioning.js';
import { defaultItemStatus, type ItemStatus, type TrackingMode } from '../domain/itemStatus.js';
import { isAttachedChild } from './attachedChild.js';
import { existsById } from './getOrNotFound.js';
import {
  completedAtFor,
  createTrackingDefault,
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
import { classifyPositionScope, positionScopeFor } from './itemPositionScope.js';
import { resolvePlacedPosition, type ReindexedPosition } from './positionResolver.js';
import { effectiveWorkflowIdForProject } from './workflowItems.js';

// A create, once the route has settled what only it can: the parent row (null for a
// top-level item) and the project the item lands in, the parent's when it has one, or none.
export type CreateRequest = {
  parent: { id: string } | null;
  projectId: string | null;
  /** undefined = attached when there is a parent (wiki item-attachment §14). The wire value is a boolean or left out; the route has refused any other type. */
  isAttached?: boolean;
  /** undefined = the workphase the create's rules give; null = none, on purpose (wiki item-status §4.3). */
  workphaseId?: string | null;
  /** undefined = the create's own default (wiki item-status §4.1). */
  status?: ItemStatus;
  /** undefined = the choice its project gives it: Workflow where Workflow can track it, else Quick (wiki item-status §2.2). */
  trackingMode?: TrackingMode;
  /** Where to place the new item; with no side, the create takes its scope's append fallback (wiki item-positioning §2). */
  placement: Placement;
};

// What a create leaves its new item as, once it's settled.
type SettledCreate = { attached: boolean; status: ItemStatus; trackingMode: TrackingMode };

// What a create leaves its new item as, or the first 400 message that refuses it: the
// flag, the status and the Tracking choice, under the rules a move or an edit follows, with the workphase and
// the choice checked in the order validateHierarchyRequest checks them, so a create and a move can't disagree
// (wiki item-attachment §14, wiki item-status §4.1). Its placement is checked last, against the scope
// those leave the new item in (wiki item-positioning §2). The parent's own legality is the route's, with
// the project, and so is the shape of each field.
export function resolveCreate(req: CreateRequest): SettledCreate | { error: string } {
  const settled = settleCreate(req);
  if ('error' in settled) return settled;
  const after = {
    isAttachedWithParent: settled.attached,
    status: settled.status,
    workflowId: effectiveWorkflowIdForProject(req.projectId),
  };
  const scope = () => createScope(settled.attached, req.parent?.id ?? null, req.projectId);
  const refusal = placementRefusal(req.placement, after, scope);
  return refusal ? { error: refusal } : settled;
}

// The flag, the status and the Tracking choice a create leaves its new item with, once the workphase and the
// choice it names are checked.
function settleCreate(req: CreateRequest): SettledCreate | { error: string } {
  const { parent, projectId, workphaseId: named } = req;
  if (typeof named === 'string' && !existsById(workphases, named)) return { error: MISSING_WORKPHASE_ERROR };
  // The flag is a child's: a create with no parent and the flag set is refused, and one
  // without stores it clear (wiki item-attachment §1).
  if (!parent && req.isAttached) return { error: PARENTLESS_ATTACH_ERROR };
  const attached = parent ? (req.isAttached ?? true) : false;
  if (typeof named === 'string') {
    const choices = { status: req.status, trackingMode: req.trackingMode };
    const refusal = namedWorkphaseRefusal(named, { endsAttached: attached, projectId }, choices);
    if (refusal) return { error: refusal };
  }
  // A create has no saved choice, so `workflow` is refused where Workflow can't track the item.
  const trackingError = trackingRefusal(req.trackingMode, { projectId }, null);
  if (trackingError) return { error: trackingError };
  const after = { namesWorkphase: typeof named === 'string', endsAttached: attached };
  return {
    attached,
    status: statusFor(req.status, after, defaultItemStatus),
    trackingMode: trackingModeFor(req.trackingMode, after, createTrackingDefault(projectId)),
  };
}

// The rows a new item's position is compared against: its parent's attached children when it's
// attached, else its project's workflow's order (wiki item-positioning §2, §3).
function createScope(attached: boolean, parentId: string | null, projectId: string | null, tx?: Tx) {
  return positionScopeFor({ isAttached: attached, parentId, projectId }, undefined, tx);
}

// Where a create puts its new item, inside the create's transaction: its workphase, its position, and
// whether it's complete. The workphase is the named one, or for a Free Active item saved as Workflow that
// names none the first, read here so that it's one that exists when the row is written, and none for one
// saved as Quick (wiki item-status §4.1, §4.3). An
// attached child is scoped to (parentId, isAttached), its true siblings whatever its status
// (wiki item-positioning §3). A Free Backlog or Active item goes into its project's workflow's
// order (wiki item-positioning §2), and one that is Done, or has no workflow, takes no position at
// all: a done list is ordered by completedAt instead (wiki item-positioning §6). A placement with a
// side puts the item there, and with none the item goes after its scope's true last.
//
// Either can trigger a reindex of the whole scope, which writes one row at a time, so the caller wraps
// this in a transaction: without one each of those writes would auto-commit individually.
export function resolveCreatePlacement(
  tx: Tx,
  create: {
    attached: boolean;
    parentId: string | null;
    projectId: string | null;
    status: ItemStatus;
    trackingMode: TrackingMode;
    /** The workphase the request names, as `CreateRequest.workphaseId` reads it. */
    workphaseId: string | null | undefined;
    placement: Placement;
    now: number;
  },
  reindexed: ReindexedPosition[],
): { workphaseId: string | null; position: number | null; completedAt: number | null } {
  const { attached, parentId, projectId, status, trackingMode, placement, now } = create;
  const workflowId = effectiveWorkflowIdForProject(projectId, tx);
  const workphaseId = workphaseFor({ endsAttached: attached, status, trackingMode }, create.workphaseId, () =>
    firstWorkphaseFor(workflowId, tx),
  );
  const completedAt = completedAtFor(null, status, now);
  // Whether the item holds a place is the scope the answer labels it with, so the two can't disagree.
  const inOrder = classifyPositionScope({ isAttached: attached, parentId, status }, workflowId !== null) !== 'none';
  if (!inOrder) return { workphaseId, position: null, completedAt };
  const scope = createScope(isAttachedChild({ isAttached: attached, parentId }), parentId, projectId, tx);
  return { workphaseId, position: resolvePlacedPosition(items, scope, tx, placement, reindexed), completedAt };
}
