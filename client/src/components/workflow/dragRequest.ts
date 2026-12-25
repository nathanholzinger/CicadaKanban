// The request-shape half of the board drag gesture: toRequest (placement →
// API request), isIdentity (recognizes a no-op), and sendItemMove (the one
// "send, fold in, or resync" block, which also settles the pending marker the
// write stays marked with). The collision/anchor-naming half is
// dragCollision.ts.

import type { Item } from '../../types';
import type { ItemWriteResponse, MoveItemInput } from '../../api/items';
import type { StopCause } from './forcedStop';
import { hasParentOpinion, type Placement } from './itemListOps';
import type { ItemWriteTracker } from './useItemManagement';

// The ghost's own placement is the request; nothing downstream re-derives
// one from `over`/`side` independently, so the two can't drift apart.
// `others` is the placement's *target* list, rendered, with the active item
// excluded — the same list `isIdentity` compares against, so both read one
// shared, live-item-based answer to "where is everything else right now."
//
// `'first'`/`'last'` are ghost-preview-only ordinals (the preview inserts at
// either literal end of a list with no anchor needed,
// `itemListOps.ts::applyPlacements`); the server has no such concept, so
// they resolve here to a concrete anchor beside `others`' own first/last
// element (wiki item-positioning §7.1). An explicit `{anchorId, side}` slot
// passes straight through. `'append'` previews at the end as well, but names
// no place among `others`, so it sends no anchor and the server appends
// (wiki board-drag-interaction §10).
function anchorFor(
  slot: Placement['slot'],
  others: readonly { id: string }[],
): Pick<MoveItemInput, 'anchorId' | 'side'> {
  if (typeof slot === 'object') return { anchorId: slot.anchorId, side: slot.side };
  if (slot === 'first' && others.length > 0) return { anchorId: others[0].id, side: 'before' };
  if (slot === 'last' && others.length > 0) return { anchorId: others[others.length - 1].id, side: 'after' };
  return {};
}

// A placement that resolves to the list and ordinal the item already occupies writes nothing — one
// rule for every "nothing to write": a covered-set member released in the middle band, the same for
// the Backlog list's middle band, an empty region, an item set back down in its own Done list or alone
// in its own Backlog list, a Stub put back at its own slot, a bare-container fallback, and a null
// placement. At a column, sub-row or Backlog-list layer, though, a real, non-trivial anchor is never
// identity, even in the item's own slot: the release there always sends the anchor `dropAnchorFor`
// named, since "after the card above" and "before the card below" can genuinely differ once other
// workphases' items sit between them in the workflow-wide order (wiki board-drag-interaction §2, rule 5). A Descendants release in the
// item's own gap and depth does write nothing, but that's decided before
// this runs (`descendantsProjection.ts::descendantsReleasePlacement`).
//
// Compared against the session's own `origin` — where the drag genuinely
// started — rather than the raw item's `(parentId, isAttached)`/
// `workphaseId` fields, which would mistake a *detached* child of X for X's
// own Stub: a detached child's origin is a *workphase* placement and a
// re-attach's is a *parent* one, so the two kinds never match. Same list:
// both name a `parentId` and it's the same one, or neither names a
// `parentId` and the statuses and `workphaseId`s agree (an omitted `status` or `workphaseId` always
// means "unchanged"). Same ordinal: `'existing'` always; `'first'`/`'last'`/
// `'append'`/an explicit anchor only when `others` is empty, or the anchor
// isn't one of them — genuinely nothing to order against (`others` excludes
// the active item, so a stray self-reference never matches). A non-trivial
// anchor/first/last is never identity even if it happens to already
// describe the same neighbor.
export function isIdentity(origin: Placement, placement: Placement, others: readonly { id: string }[]): boolean {
  const sameList = hasParentOpinion(placement)
    ? hasParentOpinion(origin) && placement.parentId === origin.parentId
    : (placement.status ?? origin.status) === origin.status &&
      (placement.workphaseId ?? origin.workphaseId) === origin.workphaseId;
  if (!sameList) return false;
  // Hoisted to a const so the narrowing survives into the `some` callback —
  // a property path (`placement.slot`) doesn't narrow inside a closure.
  const { slot } = placement;
  if (slot === 'existing') return true;
  if (slot === 'first' || slot === 'last' || slot === 'append') return others.length === 0;
  return !others.some(i => i.id === slot.anchorId);
}

// The one adapter from the ghost's own terms (Placement: which list, what
// ordinal) to the item's (MoveItemInput: the PATCH body) — a release
// *reads* the same placement the drag has been showing the whole time,
// never a second answer re-derived from dnd-kit's `over`/`side`, so the
// preview shows where the write will land (wiki board-drag-interaction
// §10). `null` for a `null` placement (drawn where it already is) or an
// identity alike — the caller sends nothing either way. For a release that
// does send one, the placement is what stays on as the pending marker
// (`sendItemMove`). `item` is only consulted for its *current* `workphaseId` and `status`, to decide whether
// each field is even worth sending, and its Tracking choice, which decides whether a workphase is named.
// It's never read for the identity check itself (that's `origin`'s job).
export function toRequest(
  item: Pick<Item, 'workphaseId' | 'status' | 'trackingMode'>,
  origin: Placement,
  placement: Placement | null,
  others: readonly { id: string }[],
): MoveItemInput | null {
  if (!placement || isIdentity(origin, placement, others)) return null;
  const request = requestFor(item, origin, placement, others);
  // A set-down that changes nothing the request can say (a Backlog item with no position put back in the
  // Backlog list) has no write to send.
  return Object.values(request).every(value => value === undefined) ? null : request;
}

// A workphase is named only for an item that lands tracked by Workflow: the choice the placement leaves, or
// else the item's own. An item saved as Quick that lands in the region holding the first workphase names
// none, so the server keeps it Quick and files it in no workphase, though the placement draws it in that
// region's list (wiki board-drag-interaction §5, §8; wiki item-status §4.7).
function requestFor(
  item: Pick<Item, 'workphaseId' | 'status' | 'trackingMode'>,
  origin: Placement,
  placement: Placement,
  others: readonly { id: string }[],
): MoveItemInput {
  const landsQuick = (placement.trackingMode ?? item.trackingMode) === 'quick';
  const listWorkphaseId = landsQuick ? undefined : placement.workphaseId;
  const workphaseId = listWorkphaseId !== item.workphaseId ? listWorkphaseId : undefined;
  const status = placement.status !== item.status ? placement.status : undefined;
  if (hasParentOpinion(placement)) {
    if (placement.parentId === null) {
      // Detaching (a card-list placement previewing Free, `parentId: null`)
      // writes `isAttached: false` and leaves the real `parentId` exactly
      // what it already is (wiki board-drag-interaction §8); the position
      // resolves in the workflow-wide scope like any Card's. It names the list's
      // status whatever the Stub's own, and its workphase for a Stub that lands tracked by Workflow, since
      // the gesture names them: a detach that named neither would file the item by its own status
      // (wiki item-attachment §2a).
      return {
        workphaseId: listWorkphaseId,
        status: placement.status,
        isAttached: false,
        ...anchorFor(placement.slot, others),
      };
    }
    // Same parent as `origin`'s own is what tells a position-only reorder
    // from a full reparent — never the slot's shape, since a reparent
    // *with* placement among a different Card's Stubs also resolves to an
    // anchor slot.
    if (hasParentOpinion(origin) && placement.parentId === origin.parentId) {
      // A Descendants-layer sibling reorder — same parent as before,
      // position-only (no parentId/isAttached: the attachment itself isn't
      // changing, only the ordinal is).
      return anchorFor(placement.slot, others);
    }
    // A genuinely different parent: attach (or reparent) with whatever
    // placement it resolved to. `anchorFor` degrades to `{}` for `'last'`
    // with no siblings, so an attach into a childless Card sends
    // no anchor; a real anchor slot here is a reparent with a placement
    // among a different Card's Stubs.
    return { parentId: placement.parentId, isAttached: true, ...anchorFor(placement.slot, others) };
  }
  // An append for a Free item that lands tracked by Workflow names its workphase even when it is the one
  // the item holds: a move with a workphase and no anchor is what the server answers
  // with the append, and one with neither places nothing
  // (`server/src/lib/itemHierarchy.ts::applyHierarchyRequest`). So does an item that becomes Active
  // (a drag out of Done or Backlog): it takes the list's workphase, which its row may still hold
  // from before (an old Done workphase), so naming it is the only way the write says which. One that lands
  // Quick names no workphase: leaving Done with no anchor, its status alone takes the append
  // (wiki item-positioning §2.1).
  const entersActive = status === 'active';
  return {
    workphaseId: placement.slot === 'append' || entersActive ? listWorkphaseId : workphaseId,
    status,
    ...anchorFor(placement.slot, others),
  };
}

// What stays on as the pending marker while the request is in flight: the
// ghost's placement, its slot spelled as the anchor the request carries when
// it carries one. `'first'`/`'last'` are ordinals in the *target list* (a
// column's top or bottom band), but the inversion tripwire reads the marker
// over the whole workflow's Free list (`itemWriteReconciliation.ts::freeItemOrder`),
// where `'first'` is first in the workflow, not in the column. The anchor
// draws the same picture in the target list and says the same thing in both,
// so the tripwire judges the anchor the server got
// (wiki board-drag-interaction §10). A request with no anchor leaves the
// marker as it is: `'append'` is the end of the workflow's list as well, where
// the server puts it.
function pendingPlacementFor(placement: Placement, request: MoveItemInput): Placement {
  if (request.anchorId === undefined || request.side === undefined) return placement;
  return { ...placement, slot: { anchorId: request.anchorId, side: request.side } };
}

// The one "send a move, fold the response in, or resync" block
// (wiki board-drag-interaction §10): on success the response is folded in
// through the write tracker (in reconciliation order, stale responses
// dropped), on failure the pending placement is cleared and the board
// reloads — the server's resolution is authoritative over a client guess,
// which is never kept. A *stale* success still resyncs if it disclosed a
// reindex: the row itself is rightly discarded (a newer write for the same
// item supersedes it), but the pairs are real, committed renumbering of
// other rows that a silently-dropped response would otherwise take with it.
// `resync` is told which of the two asked for the reload, a failed write or
// a refresh (`forcedStop.ts::StopCause`), for the cue a drag it stops shows.
// The write stays marked pending as `pendingPlacementFor` spells the placement.
// Every board-gesture write path — Card, Stub, and Descendants releases
// alike — goes through `toRequest` and then here, by way of
// `useBoardDnd.ts::commitRelease`, so the contract can't drift between
// them. Also called by `useBoardDnd.ts::checkItem`, an item's checkbox,
// whose move names only the status. `moveItem` is dependency-injected so a test can substitute a
// rejecting stub without mocking the module.
export async function sendItemMove(
  moveItem: (id: string, data: MoveItemInput) => Promise<ItemWriteResponse>,
  activeId: string,
  input: MoveItemInput,
  pending: Placement | null,
  writes: ItemWriteTracker,
  resync: (cause: StopCause) => void,
): Promise<void> {
  const seq = writes.begin(activeId, pending && pendingPlacementFor(pending, input));
  try {
    const updated = await moveItem(activeId, input);
    const { needsResync } = writes.complete(activeId, seq, updated);
    if (needsResync) resync('refresh');
  } catch (err) {
    console.error('Failed to move item:', err);
    writes.fail(activeId, seq);
    resync('write-failed');
  }
}
