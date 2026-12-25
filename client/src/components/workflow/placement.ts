// The pop machine's placement rules — the ghost's own placement at every
// layer (placementRegion/placementFor, with regionListFor, the status, workphase and
// Tracking choice a card-list drop takes), what a release's `over` resolves to
// (resolvePlacementOver), and which form the carried copy draws as
// (overlayFormFor). A release commits the locked layer's own
// within-action, and the ghost always shows exactly that
// (wiki board-drag-interaction §1.1, rule 1). The transition machine
// (popSession.ts) is the other half: this reads its session, never writes it.

import type { Item } from '../../types';
import type { AnchorRelation } from '../../lib/hierarchyPlacement';
import { hasParentOpinion, listHolds, workphaseOnlySlot, type ListMembers, type Placement } from './itemListOps';
import { offersNoPlacement, type CardListRegion, type DragRegion } from './dragRegions';
import type { DescendantsProjection } from './DragSessionContext';
import type { PopSession } from './popSession';

// The region a placement is resolved against: the locked context, or — at
// Board layer — the hovered region, whose band is the within-action there.
// The one key derivation, also read by `useBoardDnd.ts` for `over` and the
// "others" list at release, so the release reads the identical answer
// rather than a second, independently-typed guess. Null session (no drag)
// → undefined.
export function placementRegion(session: PopSession | null, regions: readonly DragRegion[]): DragRegion | undefined {
  if (!session) return undefined;
  const key = session.contextKey === null ? (session.hover?.regionKey ?? null) : session.contextKey;
  return key === null ? undefined : regions.find(r => r.key === key);
}

// Which form the carried copy (the DragOverlay) draws as — a Stub row, so it
// looks like the rows it will be placed among, while locked at a Card's
// Descendants layer; the shortCard everywhere else (Board, Column/sub-row,
// or popped out) (wiki board-drag-interaction §5a). Reads
// `placementRegion`'s own result rather than a second, independently-typed
// guess, so the render and the overlay re-anchor modifier (both through
// `dragOverlayGeometry.ts::overlayShapeFor`) always agree on which form is
// live right now — the same "one derivation, read by every caller"
// reasoning as `placementRegion` itself.
export type OverlayForm = 'stub' | 'short-card';
export function overlayFormFor(region: DragRegion | undefined): OverlayForm {
  return region?.kind === 'descendants' ? 'stub' : 'short-card';
}

// The no-anchor fallback within a card-list region (no specific card
// hovered — a bare container, the Done list, or mid-drag before `over`
// resolves). The Done list's own rule always wins (`dragRegions.ts::offersNoPlacement`: nothing is
// anchorable there, and its items sort by completion). Otherwise, a position that isn't
// comparable in *this* list's order — `nonComparable`, true for a Stub's
// own kept slot once it's previewing into a workflow-wide list (its
// `origin` carries a `parentId`, never a `workphaseId`) — rests at the
// `'append'` slot instead of `workphaseOnlySlot`'s read of a position that
// means nothing here, matching the append fallback a detach without an
// anchor actually resolves to (wiki board-drag-interaction §10). It is
// `'append'`, not `'last'`, because the request has to say the same: no
// anchor, where `'last'` is the bottom band's anchor after the list's last
// row. A Free Card's origin gets `workphaseOnlySlot`'s answer.
function noAnchorSlot(
  region: Pick<CardListRegion, 'statusList'>,
  nonComparable: boolean,
  activeItemPosition: number | null,
): 'existing' | 'append' {
  if (offersNoPlacement(region)) return 'existing';
  return nonComparable ? 'append' : workphaseOnlySlot(activeItemPosition);
}

// What a real drop in-context resolved to, distinct from "nothing computed
// yet" (mid-drag: the sortable strategy draws the slot, and the ghost sits
// at the no-anchor fallback, `noAnchorSlot`). `null` is the mid-drag case,
// or release over genuinely nothing. `'container'` is release onto the bare
// card list container — no specific card to anchor beside. `{anchorId, side}`
// is release onto a specific card: `dropAnchorFor`'s own anchor and side.
export type PlacementOver = AnchorRelation | 'container' | null;

// The drag a placement is for — the slice of a `DragSession` `placementFor`
// reads, so a session passes as it is.
export interface PlacementSubject {
  pop: PopSession;
  activeItem: Pick<Item, 'workphaseId' | 'position' | 'trackingMode'>;
  firstWorkphaseId: string | null;
  origin: Placement;
  containingCardId: string | null;
  priorPlacement: Placement | null;
  projection?: Pick<DescendantsProjection, 'slotHidden'> | null;
}

// The ghost: always the *locked* context's own within-action when there is
// one — Column/sub-row: the slot a real drop resolved to (`over`), or, while that's still
// unknown (mid-drag), the no-anchor fallback (`noAnchorSlot`): 'existing', or 'append' for a
// Stub previewing Free and for an item with no position. The Done list offers no
// placement by drag, so it draws that fallback, unless a pending prior placement already
// draws the item there; Board layer: the
// hovered band's slot, or the Done list's one fallback whatever the band; a Card's Descendants
// layer: the Card's last child for
// an item arriving from outside, or the drag's own slot for the drag's own
// containing Card. Never previews a foreign region a mere hover hasn't
// actually reached: the ghost only ever shows what a drop right now would
// do. Null when the card belongs nowhere and the cursor is over nothing:
// it's drawn where it already is.
//
// `origin` is where the drag genuinely started — a `parentId` key marks a
// Stub's origin, a `workphaseId` key a Free Card's. `containingCardId` is
// the Stub's *section-root* Card — distinct from `origin.parentId` for a
// grandchild, whose real direct parent is a Stub further down, not the
// section root — so the Descendants branch's "is this my own section" test
// compares against this, never `origin.parentId`. Null for a Free Card
// drag.
//
// `priorPlacement` is the item's placement from *before* this drag — set
// only when picking up (or popping back into the context of) a re-dragged
// item whose earlier write is still pending. In-context, with `over` still
// null (mid-drag), it wins over a freshly computed slot: recomputing from
// the raw item would use its stale pre-write position/workphase and
// visibly jump the ghost the instant the item is picked up, or again the
// moment it pops back into the context it started in. Only in the list it
// draws the item in, though (`drawsInList`): locked in any other list, it
// would leave the ghost behind in the old one. Not consulted once `over`
// names a real resolved drop: there's nothing left to jump.
export function placementFor(
  subject: PlacementSubject,
  regions: readonly DragRegion[],
  over: PlacementOver = null,
): Placement | null {
  const { pop: session, origin, containingCardId, priorPlacement } = subject;
  const { position: activeItemPosition } = subject.activeItem;
  const region = placementRegion(session, regions);
  if (!region) return null;

  // A Card's Descendants layer's within-action, mid-drag only: a release there
  // resolves the gap + depth rule against the session's own live
  // projection instead (`useBoardDnd.ts::releaseDescendants`), so this
  // branch never sees a real `over`. Two cases:
  //
  //   - **Same section** (`region.cardId === containingCardId` — a Stub of
  //     this Card, or one of its own descendants, reordering within the
  //     section it's already in, or coming back into it from its column):
  //     the ghost sits at `origin` (or `priorPlacement`, for the same
  //     no-jump reason as any other context) — dnd-kit's own sortable
  //     strategy already draws the reorder among the section's rows.
  //   - **A foreign item** (a Free Card, or a Stub detached from a
  //     *different* Card, zooming into this section for the first time):
  //     there's no `origin`/`priorPlacement` restore point here, so the
  //     ghost previews attaching as `region.cardId`'s last child
  //     (wiki board-drag-interaction §6). So does a
  //     Stub of this Card whose own slot the section doesn't draw
  //     (`projection.slotHidden`): a ghost can't be drawn in a slot that
  //     isn't there.
  if (region.kind === 'descendants') {
    if (region.cardId === containingCardId && !subject.projection?.slotHidden) return priorPlacement ?? origin;
    return { parentId: region.cardId, slot: 'last' };
  }

  // The moment a Stub's own list stops applying — any card-list region,
  // reached from the Descendants layer below it — the placement previews Free: a
  // `parentId: null` key, which `itemListOps.ts::renderedIsStub` reads as
  // Free. A Free Card's placement carries no such opinion.
  const nonComparable = hasParentOpinion(origin);
  const detach = nonComparable ? { parentId: null as string | null } : {};
  // The one spelling of a card-list placement: a missing `...detach` on any
  // one path would leave a Stub rendering as still-attached on that path
  // only (its section keeps the row while the column also shows it), the
  // exact silent failure the presence semantic in `hasParentOpinion` exists
  // to guard against.
  const cardListPlacement = (slot: Placement['slot']): Placement => ({
    ...detach,
    ...regionListFor(region, subject.activeItem, subject.firstWorkphaseId),
    slot,
  });

  if (session.contextKey !== null) {
    const fallback = noAnchorSlot(region, nonComparable, activeItemPosition);
    if (over === null) {
      return priorPlacement && drawsInList(priorPlacement, region) ? priorPlacement : cardListPlacement(fallback);
    }
    if (over === 'container' || offersNoPlacement(region)) return cardListPlacement(fallback);
    return cardListPlacement({ anchorId: over.anchorId, side: over.side });
  }

  // Board layer (popped out): the hovered band decides
  // (wiki board-drag-interaction §5; for the Backlog and Done lists and the
  // middle band, wiki item-positioning §7.4 and §7.5, through `noAnchorSlot`).
  const band = session.hover?.band;
  if (!band && priorPlacement) return priorPlacement;

  if (offersNoPlacement(region) || !band || band === 'middle') {
    return cardListPlacement(noAnchorSlot(region, nonComparable, activeItemPosition));
  }
  return cardListPlacement(band === 'top' ? 'first' : 'last');
}

// What a card-list region holds, in `itemListOps.ts::listHolds`'s terms: its status for the Backlog or Done
// list, else the workphases it covers.
function membersOf(region: CardListRegion): ListMembers {
  return region.statusList ? { status: region.statusList } : { workphaseIds: region.coveredWorkphaseIds };
}

// Whether `placement` draws the item in this card list: Free (no parent
// opinion, or detaching to none) and `listHolds` says the region's list holds it. Every card-list placement names its status
// (`cardListPlacement`).
function drawsInList(placement: Placement, region: CardListRegion): boolean {
  if (hasParentOpinion(placement) && placement.parentId !== null) return false;
  return listHolds(membersOf(region), placement.status, placement.workphaseId);
}

// What a drop on a card list claims for the item (wiki item-status §4.2), as `activeItem` is drawn. The
// Backlog or Done list claims its status and no workphase. A workphase list claims Active in a workphase:
// the item's own when the region already covers it, so it's a position-only reorder; otherwise the region's
// target workphase (wiki item-positioning §4). The list's workphase is also where the item is drawn, even
// for an item that lands Quick and is filed in none.
//
// An item saved as Quick keeps its choice on the region that holds the first workphase, `firstWorkphaseId`,
// where the board shows it, and on the Backlog or Done list. On any other workphase's region it's saved as
// Workflow, which the claim's `trackingMode` says (wiki board-drag-interaction §5, wiki item-status §4.7).
// The request names a workphase only for an item that lands tracked by Workflow (`dragRequest.ts::toRequest`).
export function regionListFor(
  region: CardListRegion,
  activeItem: Pick<Item, 'workphaseId' | 'trackingMode'>,
  firstWorkphaseId: string | null,
): Required<Pick<Placement, 'status'>> & Pick<Placement, 'workphaseId' | 'trackingMode'> {
  if (region.statusList) return { status: region.statusList };
  const members = membersOf(region);
  const { workphaseId: activeWorkphaseId } = activeItem;
  const member = activeWorkphaseId !== null && listHolds(members, 'active', activeWorkphaseId);
  const workphaseId = member ? activeWorkphaseId : (region.targetWorkphaseId ?? undefined);
  const savedWorkflow =
    activeItem.trackingMode === 'quick' && workphaseId !== undefined && !listHolds(members, 'active', firstWorkphaseId);
  return { status: 'active', workphaseId, ...(savedWorkflow ? { trackingMode: 'workflow' } : {}) };
}

// The anchor/bare-container distinction a release resolves, beside
// `placementFor` (the mid-drag half of the same "which region, which
// anchor" question). `overId`/`anchor` are the caller's own
// already-resolved facts — dnd-kit's `Over`'s id, and `dropAnchorFor`'s own
// answer — so this file stays dnd-kit-free, never importing `Over` itself.
// `null` `overId` covers both "no drop at all" and the release-only cases
// `placementFor`'s own callers never see mid-drag. `containerId` is the
// release's card-list region's own.
//
// A release over the bare container is `'container'`, which writes nothing
// for a card already in the list. That's not a lost drop: dnd-kit doesn't
// shuffle when `over` is the container, so the ghost never left its slot,
// and the drop lands where the ghost is (wiki board-drag-interaction §2).
export function resolvePlacementOver(containerId: string, overId: string | null, anchor: PlacementOver): PlacementOver {
  if (overId === null || overId === containerId) return 'container';
  return anchor ?? 'container';
}
