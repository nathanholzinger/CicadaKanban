// The rules a create and a move share, so the two can't decide or refuse differently: the status, the
// Tracking choice and the workphase a write leaves (`statusFor`, `trackingModeFor`, `workphaseFor`,
// `firstWorkphaseFor`), the choice a create that names none saves (`createTrackingDefault`), its
// `completedAt` (`completedAtFor`), how an item is tracked in effect
// (`trackingInEffect`), and the refusals of a named workphase, a named Tracking choice and a placement
// (`namedWorkphaseRefusal`, `trackingRefusal`, `placementRefusal`, and the two messages a create and a move
// both return). `itemCreate.ts` and the hierarchy primitive (`itemHierarchy.ts`) apply them, and neither
// imports the other. The board reads `trackingInEffect` too (`boardContents.ts`).

import { eq, type SQL } from 'drizzle-orm';
import { db, type Tx } from '../db/index.js';
import { items } from '../db/schema.js';
import type { ItemStatus, TrackingMode } from '../domain/itemStatus.js';
import type { Placement } from '../domain/positioning.js';
import { isAttachedChild } from './attachedChild.js';
import { anchorRefusal, type AnchorRefusal } from './positionResolver.js';
import { effectiveWorkflowIdForProject, firstWorkphaseOf, workflowIdForWorkphase } from './workflowItems.js';

const ATTACHED_WORKPHASE_ERROR = 'an attached item holds no workphase; omit workphaseId or send null';
const WORKPHASE_STATUS_ERROR =
  'a workphase applies only to an Active item: omit status or send active, or omit workphaseId';
const WORKPHASE_TRACKING_ERROR =
  'a workphase applies only to an item tracked by Workflow: omit trackingMode or send workflow, or omit workphaseId';
const NO_WORKFLOW_TRACKING_ERROR =
  'this item has no workflow with a workphase to be tracked by: its project uses no workflow, its workflow has no workphase, or it has no project; omit trackingMode or send quick';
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

// The status a write leaves an item with: the one it names; else Active when it names a workphase for an
// item that ends Free, since naming one makes a Free item Active there (wiki item-status §4.2); else
// `otherwise`, the item's own for a move and the default for a create (wiki item-status §4.1).
export function statusFor(
  named: ItemStatus | undefined,
  after: { namesWorkphase: boolean; endsAttached: boolean },
  otherwise: ItemStatus,
): ItemStatus {
  return named ?? (after.namesWorkphase && !after.endsAttached ? 'active' : otherwise);
}

// The Tracking choice a write leaves an item saved as: the one it names; else Workflow when it names a
// workphase for an item that ends Free, since only an item tracked by Workflow holds one; else `otherwise`,
// the item's own for a move and the default for a create (wiki item-status §4.7). So an attach, and a detach
// that names no workphase, keep the saved choice unless they name one (wiki item-status §4.5,
// wiki item-attachment §2). `workphaseId: null` names no
// workphase, so it changes no choice.
export function trackingModeFor(
  named: TrackingMode | undefined,
  after: { namesWorkphase: boolean; endsAttached: boolean },
  otherwise: TrackingMode,
): TrackingMode {
  return named ?? (after.namesWorkphase && !after.endsAttached ? 'workflow' : otherwise);
}

// How an item is tracked in effect (wiki item-status §2.3): an Attached item by Quick, whatever it's saved
// as, and a Free item by its saved choice, except by Quick when its project uses no workflow with a
// workphase, or it has no project. Never stored: `trackingMode` holds the saved choice.
export function trackingInEffect(
  item: { endsAttached: boolean; trackingMode: TrackingMode },
  workflowHasWorkphase: boolean,
): TrackingMode {
  return item.endsAttached || !workflowHasWorkphase ? 'quick' : item.trackingMode;
}

// The workphase a write leaves an item in. One is held only while the item is Free and Active and tracked
// by Workflow (wiki item-status §2.1), so an item that ends Attached, or not Active, holds none. Otherwise a
// named workphase, or null, is the write's own word (wiki item-status §4.3), and one saved as Quick holds
// none (wiki item-status §4.7). `unnamed` gives the rest, and runs only for a Free Active item saved as
// Workflow that the write names no workphase for: the first workphase for a create, or none when its
// workflow has none, and for a move the one it keeps, or the one a detach or a change of tracking files it
// in (wiki item-attachment §2a).
export function workphaseFor(
  after: { endsAttached: boolean; status: ItemStatus; trackingMode: TrackingMode },
  named: string | null | undefined,
  unnamed: () => string | null,
): string | null {
  if (after.endsAttached || after.status !== 'active') return null;
  if (named !== undefined) return named;
  if (after.trackingMode === 'quick') return null;
  return unnamed();
}

// The first workphase of a workflow, where an item saved as Workflow that enters Active with no workphase
// named is filed: none when there's none to take, which is when the workflow has no workphase, the project
// uses none, or the item has no project (wiki item-status §4.3).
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

// Why a workphase named for an item is refused, or null when it isn't: the one set of checks a create
// and a move both make, in this order, so the same inputs get the same message. `endsAttached` and
// `projectId` are the item's after the write; `named` holds the status and the Tracking choice the request
// names, if any.
//   - an item that ends Attached holds no workphase (wiki item-attachment §2a);
//   - a workphase and a status that isn't Active contradict each other (wiki api-standards §2.3a);
//   - so do a workphase and Quick, since only an item tracked by Workflow holds one (wiki item-status §3.4);
//   - a Free item's workphase belongs to the workflow its project uses (wiki item-attachment §2a), and
//     an item with no project, or whose project uses no workflow, has none to take one from.
export function namedWorkphaseRefusal(
  workphaseId: string,
  after: { endsAttached: boolean; projectId: string | null },
  named: { status: ItemStatus | undefined; trackingMode: TrackingMode | undefined },
): string | null {
  if (after.endsAttached) return ATTACHED_WORKPHASE_ERROR;
  if (named.status === 'backlog' || named.status === 'done') return WORKPHASE_STATUS_ERROR;
  if (named.trackingMode === 'quick') return WORKPHASE_TRACKING_ERROR;
  const workflowId = effectiveWorkflowIdForProject(after.projectId);
  if (!workflowId) return NO_WORKFLOW_ERROR;
  if (workflowIdForWorkphase(workphaseId) === workflowId) return null;
  return "workphaseId belongs to a workflow this item's project does not use; name a workphase of that workflow";
}

// Whether Workflow can track a Free item of this project: the project owns or inherits a workflow with at
// least one workphase. One with no project has none (wiki item-status §2.3).
function workflowCanTrack(projectId: string | null, tx?: Tx): boolean {
  return firstWorkphaseFor(effectiveWorkflowIdForProject(projectId, tx), tx) !== null;
}

// The Tracking choice a create that names none saves: Workflow where Workflow can track the item, and Quick
// where it can't, so a new item is saved as the tracking in effect for it (wiki item-status §2.2).
export function createTrackingDefault(projectId: string | null, tx?: Tx): TrackingMode {
  return workflowCanTrack(projectId, tx) ? 'workflow' : 'quick';
}

// Why a Tracking choice named for an item is refused, or null when it isn't: Workflow, for an item that
// after the write has no project, or whose project uses no workflow with a workphase, since Workflow can't
// track it there (wiki item-status §3.4). It holds for an Attached item too. A write that names no choice is
// never refused for this, and nor is one that names the choice the item is already saved as, since it changes
// none. `saved` is the item's choice before the write, null for a create, which has none.
export function trackingRefusal(
  named: TrackingMode | undefined,
  after: { projectId: string | null },
  saved: TrackingMode | null,
  tx?: Tx,
): string | null {
  if (named !== 'workflow' || saved === 'workflow') return null;
  return workflowCanTrack(after.projectId, tx) ? null : NO_WORKFLOW_TRACKING_ERROR;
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
