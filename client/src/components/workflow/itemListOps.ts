// Pure operations over the board's Item[] state — no React, so the hook only
// closes over state and these stay unit-testable:
//   - the *ordinal placement* layer (wiki board-drag-interaction §10,
//     wiki positioning §5): a dragged or just-dropped item is shown at a
//     slot in a list without any position value being invented for it.
//     `position` is never touched client-side; the number is the server's
//     to produce;
//   - the list *selectors*: which items a column, sub-row, the Backlog or Done list, Unsorted's
//     Unknown-workphase or Active (no workphases) list, or a Stub list renders, in what order, by
//     `listHolds` (also read by `placement.ts::drawsInList`), over the workphase each item is rendered
//     under, which is the first workphase for an item tracked by Quick (`renderedWorkphaseId`), by the
//     Tracking choice it's rendered with (`renderedTracking`);
//   - the attached children of a parent as the board draws them (`getAttachedChildrenFrom`), which
//     `descendantsSection.ts` walks into a Card's section.
// A write's response is folded into these lists by `itemWriteReconciliation.ts`. `renderedParentId` and
// `renderedIsStub` are also read by `effectiveStatusReaders.ts::boardStatusLinks`, for the status each item
// is drawn by and each item's checkbox, and `renderedTracking` by `effectiveStatusReaders.ts::itemCheckReader`.

import type { Item, ItemStatus, TrackingMode } from '../../types';
import { byPositionThenCreatedAt, getDescendantIds } from '../../lib/hierarchy';
import type { AnchorRelation } from '../../lib/hierarchyPlacement';
import { isStub } from '../../lib/isStub';
import { trackingInEffect } from '../../lib/tracking';
import type { StatusList } from './dragRegions';

// ── Ordinal placement ──────────────────────────────────────────────────────

export type PlacementSlot =
  // Where the position sort already puts it (the column's "middle band").
  | 'existing'
  | 'first'
  | 'last'
  // At the end of the list, claiming no place among its rows: the request
  // carries no anchor and the server appends (`dragRequest.ts::anchorFor`).
  // It draws where `'last'` does; the two differ in what the request says.
  | 'append'
  // Adjacent to a specific item in the rendered list — the same relation the
  // move request carries, so the picture before and after the response is
  // the same one.
  | AnchorRelation;

export interface Placement {
  /**
   * Which workphase list the item is shown in, overriding its own workphaseId
   * for membership only. Omitted for a Stub (its list is its parent's), for the Backlog
   * and Done lists, which hold no workphase, or on a Card's checkbox marker, whose item
   * `renderedWorkphaseId` draws by its tracking. A card list's placement names it even where
   * it is the item's own: the move request leaves an unchanged one out (`dragRequest.ts::requestFor`).
   */
  workphaseId?: string;
  /**
   * The status the item is shown under, overriding its own for list membership (the list it
   * is in is its status, then its workphase) and for the effective status it and its Attached
   * descendants are drawn by (`effectiveStatusReaders.ts::effectiveStatusReader`): `backlog` or
   * `done` for those lists, `active` for a workphase list. On a Card's checkbox marker it is the status
   * the box set (`useBoardDnd.ts::checkItem`). A Stub is in no such list, so on a
   * Stub's marker it is the status its checkbox set, or the status a
   * re-drag's release keeps from the write still in flight before it (`useBoardDnd.ts::commitRelease`),
   * until the answer lands. Omitted from a foreign item's ghost in a Card's section
   * (`placement.ts::placementFor`) and from a Stub's origin. A card list's placement names it
   * even where it is the item's own, as it does `workphaseId`.
   */
  status?: ItemStatus;
  /**
   * Previewed as a Stub of this item, a Card or a Stub (a nested Descendants
   * placement goes under the Stub it names), overriding the item's own attachment
   * for rendering purposes only — exactly as `workphaseId` overrides column
   * membership above, and never touching real data. Explicit `null`
   * previews detaching to Free; omitted means "no opinion, use the item's
   * own data" (`isStub`/its real `parentId`).
   */
  parentId?: string | null;
  /**
   * The Tracking choice the drop leaves, when the drop changes it: `workflow` for an item saved as Quick
   * dropped on a workphase's region that doesn't hold the first workphase (`placement.ts::regionListFor`,
   * wiki item-status §4.7). Omitted when the drop leaves the choice as it was, and on a checkbox's marker. A
   * re-drag's release keeps the one the write still in flight before it left (`useBoardDnd.ts::commitRelease`).
   * Read through `renderedTracking`, so the item is drawn with it until the answer lands.
   */
  trackingMode?: TrackingMode;
  slot: PlacementSlot;
}

// Whether a workphase-only claim (no anchor — a bare "put me in this list")
// keeps the item where the position sort already has it, or takes the
// append fallback instead: the server does the same thing for the same
// reason (wiki item-positioning §2's workphase-only rule) — a position to
// keep sorts as 'existing'; none (a reopened done item, a first assignment)
// takes the `'append'` slot instead of the position-sort's null-coerced top
// ordering. `'append'`, not `'last'`: the request sends no anchor, so the
// server's append lands it last in the whole workflow, where an anchor
// beside the list's last row would land it there.
export function workphaseOnlySlot(position: number | null): 'existing' | 'append' {
  return position === null ? 'append' : 'existing';
}

// Whether a Placement carries an opinion about parentage at all —
// `'parentId' in placement`, not truthiness: an explicit null previews
// detaching to Free, distinct from "no opinion, use the item's own data"
// (the key omitted entirely). The one spelling of that presence test, as a
// type guard so a caller can go on to read `.parentId` without re-testing.
export function hasParentOpinion(p: Placement): p is Placement & { parentId: string | null } {
  return 'parentId' in p;
}

// The convenience read for a caller that only wants the value: null for
// "no opinion" and "explicit null" alike, which is exactly how every
// `origin` comparison in the drag machine already treated the two — an
// `origin` never carries an explicit null (a Stub's real parentId is never
// null), so nothing here collapses a distinction origin comparisons ever
// needed. Not for a `placement`, where the omitted-vs-null distinction is
// still load-bearing (`hasParentOpinion` alone is the right test there).
export function parentOpinionOf(p: Placement): string | null {
  return hasParentOpinion(p) ? (p.parentId ?? null) : null;
}

export type Placements = ReadonlyMap<string, Placement>;

export const NO_PLACEMENTS: Placements = new Map();

// The Tracking choice an item is *rendered* with — its placement's, if it names one, else its saved one: a
// drop that saves it as Workflow draws it so from the release (wiki board-drag-interaction §10). Read by
// `renderedWorkphaseId`, `drawnItem`, and the box's reader (`effectiveStatusReaders.ts::itemCheckReader`), so a
// list and a box can't disagree. The item's data is untouched.
export function renderedTracking(item: Item, placements: Placements): TrackingMode {
  return placements.get(item.id)?.trackingMode ?? item.trackingMode;
}

// The workphase an item is *rendered* under — its placement's, if it has one, else its own. An item
// tracked by Quick (`lib/tracking.ts::trackingInEffect`, over its attachment and choice as drawn) is rendered
// under the workflow's first workphase, where the board shows it, and a workphase its row holds is never read
// (wiki boards-columns-unsorted §3). `firstWorkphaseId` is the workflow's first workphase, or null when it
// has none: every item is tracked by Quick there, and rendered under none. Membership only; the item's data
// is untouched.
export function renderedWorkphaseId(
  item: Item,
  placements: Placements,
  firstWorkphaseId: string | null,
): string | null {
  const placed = placements.get(item.id)?.workphaseId;
  if (placed !== undefined) return placed;
  const tracking = trackingInEffect(
    { attached: renderedIsStub(item, placements), trackingMode: renderedTracking(item, placements) },
    firstWorkphaseId !== null,
  );
  return tracking === 'quick' ? firstWorkphaseId : item.workphaseId;
}

// The workphase an item holds as drawn: `renderedWorkphaseId` while it is drawn Active, none otherwise.
// A Backlog or Done item holds no workphase (wiki item-status §2.1), though its row may still carry
// one, which a row migrated to Done does. What a drag reads, so a stale one never says where an item is,
// and a Quick Card counts as in the first workphase (wiki board-drag-interaction §5).
export function drawnWorkphaseId(item: Item, placements: Placements, firstWorkphaseId: string | null): string | null {
  return renderedStatus(item, placements) === 'active' ? renderedWorkphaseId(item, placements, firstWorkphaseId) : null;
}

// Whether the item holds no position as drawn: drawn Free and Done, since a Free Done item holds none
// (wiki item-positioning §6), though its row still carries one while a pending write makes it Done or
// detaches it into Done. A Stub keeps its own, which orders it among its siblings. Read by `drawnItem` and
// `itemWriteReconciliation.ts::freeItemOrder`.
export function drawnHoldsNoPosition(item: Item, placements: Placements): boolean {
  return renderedStatus(item, placements) === 'done' && !renderedIsStub(item, placements);
}

// The item as a drag starts from it: its status, workphase and Tracking choice as drawn, and no position
// where it holds none as drawn (`drawnHoldsNoPosition`). So a re-drag starts from the choice a pending drop
// leaves (wiki board-drag-interaction §10).
export function drawnItem(item: Item, placements: Placements, firstWorkphaseId: string | null): Item {
  return {
    ...item,
    workphaseId: drawnWorkphaseId(item, placements, firstWorkphaseId),
    status: renderedStatus(item, placements),
    trackingMode: renderedTracking(item, placements),
    position: drawnHoldsNoPosition(item, placements) ? null : item.position,
  };
}

// The status an item is *rendered* under — its placement's, if it has one, else its own. Membership
// only; the item's data is untouched. A Free item's own status is what it reads as (an Attached one is
// drawn as a Stub in its parent's Card and is in no list).
export function renderedStatus(item: Item, placements: Placements): ItemStatus {
  return placements.get(item.id)?.status ?? item.status;
}

// The parent an item is *rendered* under — its placement's, if the
// placement carries an opinion, else its own. A placement's `parentId` can
// be an explicit `null` (would become Free), so this checks the key's
// presence rather than truthiness — the same distinction
// `renderedWorkphaseId` doesn't need, since a workphase placement is never
// intentionally cleared to null. Also read, with `renderedIsStub` below, by
// the drag's pickup (`dragPickup.ts::dragStartFor`): a drag starts from the
// item as it's drawn.
export function renderedParentId(item: Item, placements: Placements): string | null {
  const placement = placements.get(item.id);
  return placement && hasParentOpinion(placement) ? (placement.parentId ?? null) : item.parentId;
}

// The items with the parent each will have once its pending write lands: a
// placement's `parentId` when it names one (an attach or a reparent), else the
// stored one. Not `renderedParentId`: a pending detach is drawn with no parent,
// but a detach keeps its parent (wiki item-attachment §11), so the item still
// sits under it when the write lands: the depth rule counts it there
// (wiki item-attachment §8), and the server refuses a cycle through it.
// The drag's pickup (`dragPickup.ts::dragStartFor`) builds this once;
// `classifyDragTargets` counts over it, and the walk to a Stub's containing
// Card reads the ancestry from it. That walk stops at the first ancestor drawn Free, and a detach's
// kept parent sits only on such an item, so the walk never follows it.
export function withPendingParents(items: readonly Item[], placements: Placements): Item[] {
  return items.map(item => {
    const pendingParentId = placements.get(item.id)?.parentId;
    return pendingParentId ? { ...item, parentId: pendingParentId } : item;
  });
}

// Whether the item renders as a Stub — nested inside a parent Card — under
// its current placement. Also read by `itemWriteReconciliation.ts::freeItemOrder`.
// A placement carrying a `parentId` opinion always
// decides this for preview purposes (a non-null value previews attaching;
// a detach previews null, i.e. Free); with no opinion, the item's
// own data does, via isStub.
export function renderedIsStub(item: Item, placements: Placements): boolean {
  const placement = placements.get(item.id);
  if (placement && hasParentOpinion(placement)) return placement.parentId != null;
  return isStub(item);
}

// Layers placements over an already-sorted list: every item with a
// non-'existing' slot is pulled out and re-inserted at its slot, in the
// order the placements were recorded — so an item anchored against another
// pending item is inserted after its anchor has been. An anchor
// that isn't in this list (filtered out of the view) falls back to where the
// sort already had the item.
export function applyPlacements(sorted: readonly Item[], placements: Placements): Item[] {
  const placed = new Map<string, Item>();
  for (const item of sorted) {
    const slot = placements.get(item.id)?.slot;
    if (slot && slot !== 'existing') placed.set(item.id, item);
  }
  if (placed.size === 0) return [...sorted];

  const sortedIndex = new Map(sorted.map((item, i) => [item.id, i]));
  const list = sorted.filter(item => !placed.has(item.id));
  for (const [id, placement] of placements) {
    const item = placed.get(id);
    if (!item) continue;
    list.splice(slotIndex(list, item, placement.slot, sortedIndex), 0, item);
  }
  return list;
}

function slotIndex(list: Item[], item: Item, slot: PlacementSlot, sortedIndex: Map<string, number>): number {
  if (slot === 'first') return 0;
  if (slot === 'last' || slot === 'append') return list.length;
  if (slot !== 'existing') {
    const anchorAt = list.findIndex(i => i.id === slot.anchorId);
    if (anchorAt !== -1) return slot.side === 'after' ? anchorAt + 1 : anchorAt;
  }
  // Fallback: the index the sort gave it, expressed against the current list.
  const own = sortedIndex.get(item.id) ?? Number.MAX_SAFE_INTEGER;
  return list.filter(i => (sortedIndex.get(i.id) ?? -1) < own).length;
}

// ── Selectors ──────────────────────────────────────────────────────────────

// The Done list's order (wiki item-positioning §6): newest completion first, and a tie newest
// created first, `lib/hierarchy.ts::byPositionThenCreatedAt`'s tie-break reversed with the rest. An
// item with no completedAt in the Done list is one being previewed into it, and the server stamps
// `now` on the write, so it sorts as the newest completion, first: the slot the response will put
// it in (wiki board-drag-interaction §10).
function byCompletedAtThenCreatedAt(a: Item, b: Item): number {
  const at = (item: Item) => item.completedAt ?? Number.MAX_SAFE_INTEGER;
  return at(b) - at(a) || b.createdAt - a.createdAt;
}

// The lists a Free item can be drawn in, by what each holds: the Backlog or Done list (a status), a
// column or sub-row (Active in one of its workphases), Unsorted's Unknown-workphase list (Active in
// none of the workflow's workphases), and Unsorted's Active (no workphases) list (Active, in a workflow
// with no workphase). The last two name the workflow's workphases.
export type ListMembers =
  | { status: StatusList }
  | { workphaseIds: readonly string[] }
  | { unknownTo: readonly string[] }
  | { workflowWithout: readonly string[] };

// The one rule for whether a list holds an item drawn with this status and workphase: a Free item is in
// the list its status names, and an Active one in its workphase's, which a Backlog or Done item holds none
// of whatever its row still says (wiki item-status §2.1). In a workflow with no workphase every Active item
// is tracked by Quick (wiki item-status §2.3), so it's in the Active (no workphases) list and has nothing
// to be unknown against (wiki boards-columns-unsorted §10). A placement may leave either field out, which
// holds in no list that names it.
// Deliberately separate from the server's copy of this rule, `boardContents.ts::partitionActiveItems`:
// the board sorts items as drawn, with pending placements and the rendered Tracking choice, which the
// server never sees.
export function listHolds(
  list: ListMembers,
  status: ItemStatus | undefined,
  workphaseId: string | null | undefined,
): boolean {
  if ('status' in list) return status === list.status;
  if (status !== 'active') return false;
  if ('workphaseIds' in list) return !!workphaseId && list.workphaseIds.includes(workphaseId);
  if ('workflowWithout' in list) return list.workflowWithout.length === 0;
  return (
    list.unknownTo.length > 0 && workphaseId !== undefined && (!workphaseId || !list.unknownTo.includes(workphaseId))
  );
}

// Shared by every list selector below, which differ only in the list whose members they pick
// (`listHolds`, over the status and workphase each item is rendered under, `firstWorkphaseId` the
// workflow's first, or null when it has none: `renderedWorkphaseId`).
//
// Stubs render nested inside their parent's Card (see getAttachedChildrenFrom)
// instead of as top-level board cards. The Done list's items have no stored position —
// ordered by completedAt instead. `byCompletion` picks the sort key for the whole batch,
// including when the batch is empty.
function selectBoardItems(
  items: readonly Item[],
  list: ListMembers,
  firstWorkphaseId: string | null,
  filterProjectId: string | undefined,
  byCompletion: boolean,
  placements: Placements,
): Item[] {
  const filtered = items.filter(
    item =>
      listHolds(list, renderedStatus(item, placements), renderedWorkphaseId(item, placements, firstWorkphaseId)) &&
      (!filterProjectId || item.projectId === filterProjectId) &&
      !renderedIsStub(item, placements),
  );
  const sorted = filtered.sort(byCompletion ? byCompletedAtThenCreatedAt : byPositionThenCreatedAt);
  return applyPlacements(sorted, placements);
}

// A single workphase's items — the Free, Active items filed in it, and the first workphase's also those
// tracked by Quick, by the workflow's order among them
// (wiki boards-columns-unsorted §3, wiki item-positioning §4). A Backlog or Done item holds no workphase
// that means anything (wiki item-status §2.1), whatever its row still says. `firstWorkphaseId` is the
// workflow's first workphase, or null when it has none (`renderedWorkphaseId`).
export function getWorkphaseItemsFrom(
  items: readonly Item[],
  workphaseId: string,
  firstWorkphaseId: string | null,
  filterProjectId?: string,
  placements: Placements = NO_PLACEMENTS,
): Item[] {
  return selectBoardItems(items, { workphaseIds: [workphaseId] }, firstWorkphaseId, filterProjectId, false, placements);
}

// A merged column's item list is a union-sort across its covered
// workphases, not a concatenation of independently-sorted per-workphase
// lists — this is what makes genuine cross-workphase interleaving possible
// (wiki item-positioning §4). A column covering the first workphase holds the items tracked by Quick too,
// as `getWorkphaseItemsFrom` says.
export function getMergedColumnItemsFrom(
  items: readonly Item[],
  coveredWorkphaseIds: readonly string[],
  firstWorkphaseId: string | null,
  filterProjectId?: string,
  placements: Placements = NO_PLACEMENTS,
): Item[] {
  return selectBoardItems(
    items,
    { workphaseIds: coveredWorkphaseIds },
    firstWorkphaseId,
    filterProjectId,
    false,
    placements,
  );
}

// The Backlog or Done list: the Free items of that status (wiki boards-columns-unsorted §3b). Backlog
// is in the workflow's order, Done by completion, newest first. A status list reads no workphase, so
// none is named for it.
export function getStatusItemsFrom(
  items: readonly Item[],
  status: StatusList,
  filterProjectId?: string,
  placements: Placements = NO_PLACEMENTS,
): Item[] {
  return selectBoardItems(items, { status }, null, filterProjectId, status === 'done', placements);
}

// Unsorted's Unknown-workphase list (wiki boards-columns-unsorted §10): the live Free, Active items tracked
// by Workflow whose workphase is missing or isn't one of the workflow's, in a workflow that has workphases,
// read from the board's items as every column's list is, so an edit, a delete or a reassignment shows with
// no reload. An item tracked by Quick is in the first workphase's list instead. Stubs nest in their parent's
// Card, and an item leaves the list once a placement puts it in a column, whether the drag's ghost or a
// pending move's, as in a column's. The "needs attention" badge reads it with no project filter
// (`useItemManagement.ts::hasUnknownWorkphaseItems`), so it counts other projects' items as the API's
// `needsAttention` does (wiki boards-columns-unsorted §10) and, like the list, drops the item then.
// `workflowWorkphaseIds` are the workflow's, in order, and `firstWorkphaseId` its first,
// or null when it has none (`renderedWorkphaseId`).
export function getUnknownWorkphaseItemsFrom(
  items: readonly Item[],
  workflowWorkphaseIds: readonly string[],
  firstWorkphaseId: string | null,
  filterProjectId?: string,
  placements: Placements = NO_PLACEMENTS,
): Item[] {
  return selectBoardItems(
    items,
    { unknownTo: workflowWorkphaseIds },
    firstWorkphaseId,
    filterProjectId,
    false,
    placements,
  );
}

// Unsorted's Active (no workphases) list, the API's `noWorkphaseItems` (wiki boards-columns-unsorted §10):
// the live Free, Active items of a workflow with no workphase, whatever they're saved as, in the workflow's
// order, and none while the workflow has one. Read from the board's items as the Unknown-workphase list is,
// and the "needs attention" badge reads it the same way (`useItemManagement.ts::hasNoWorkphaseItems`).
// `workflowWorkphaseIds` are the workflow's, and `firstWorkphaseId` its first, or null when it has none.
export function getNoWorkphaseItemsFrom(
  items: readonly Item[],
  workflowWorkphaseIds: readonly string[],
  firstWorkphaseId: string | null,
  filterProjectId?: string,
  placements: Placements = NO_PLACEMENTS,
): Item[] {
  return selectBoardItems(
    items,
    { workflowWithout: workflowWorkphaseIds },
    firstWorkphaseId,
    filterProjectId,
    false,
    placements,
  );
}

// The readers of a workphase's list and of a merged column's, as the board draws them: `getWorkphaseItemsFrom`
// and `getMergedColumnItemsFrom` over the board's items, its filter, its first workphase and its placements.
export type WorkphaseItemsOf = (workphaseId: string) => Item[];
export type MergedColumnItemsOf = (coveredWorkphaseIds: readonly string[]) => Item[];

// A reader of a parent's Attached children, in the order the board draws them: `getAttachedChildrenFrom`
// over the board's items and placements, ordinarily. Readonly, since no caller changes the list it's given.
export type AttachedChildrenOf = (parentId: string) => readonly Item[];

// A Card whose own placement previews it attaching
// *into* this parent is pulled into the filtered set by that placement
// (`renderedParentId`/`renderedIsStub`, the same pattern `selectBoardItems`
// already uses for a cross-column workphase preview), then positioned by
// `applyPlacements` at its slot — its own stale `position` (from wherever it
// used to be, a scope this parent's positions aren't even comparable
// against) never matters, since a non-'existing' slot is always pulled out
// and reinserted regardless of where the initial sort put it.
export function getAttachedChildrenFrom(
  items: readonly Item[],
  parentId: string,
  placements: Placements = NO_PLACEMENTS,
): Item[] {
  const sorted = items
    .filter(item => renderedParentId(item, placements) === parentId && renderedIsStub(item, placements))
    .sort(byPositionThenCreatedAt);
  return applyPlacements(sorted, placements);
}

// The server deletes an item's whole subtree, not just the one id — so
// client state drops the descendants too; dropping only `id` would leave
// them stale, rendering as live top-level cards until a reload.
export function removeItemAndDescendants(items: readonly Item[], id: string): Item[] {
  const descendants = getDescendantIds(id, items);
  return items.filter(i => i.id !== id && !descendants.has(i.id));
}

// Counts attached children only — the ones the card's expand toggle reveals
// nested underneath it. Detached children render as ordinary top-level
// cards and aren't counted here. Placement-aware so a
// Card previewing an attach shows a non-zero count — and expands to reveal
// the ghost — the moment something targets it, not only once the write
// lands.
export function computeChildCounts(
  items: readonly Item[],
  placements: Placements = NO_PLACEMENTS,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const parentId = renderedParentId(item, placements);
    if (parentId && renderedIsStub(item, placements)) {
      counts[parentId] = (counts[parentId] ?? 0) + 1;
    }
  }
  return counts;
}
