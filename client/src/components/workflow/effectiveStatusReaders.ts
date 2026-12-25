// The board's status readers, over each item's status, parent and attachment as the board draws them
// (`boardStatusLinks`): the effective status each item is drawn by (`effectiveStatusReader`), and what an
// item's checkbox shows and sets, a Stub's or a Card's (`itemCheckReader`), with the dragged item read as
// where its ghost is (`CarriedItem`). The links read the parent and attachment as drawn from `itemListOps.ts::renderedParentId`
// and `itemListOps.ts::renderedIsStub`, and the box reads the Tracking choice as drawn from
// `itemListOps.ts::renderedTracking`.

import type { Item, ItemStatus, TrackingMode } from '../../types';
import {
  cardCheckOf,
  effectiveStatusOf,
  stubCheckOf,
  type EffectiveStatusOf,
  type ItemCheckOf,
  type StatusLinkOf,
} from '../../lib/effectiveStatus';
import { renderedIsStub, renderedParentId, renderedTracking, type Placements } from './itemListOps';

/**
 * The dragged item, for the reads below, so its ghost and its carried copy read as where the ghost is
 * (wiki board-drag-interaction §5a). `EffectiveStatusContext.ts::useEffectiveStatusStore` builds it from the
 * drag's session.
 */
export interface CarriedItem {
  id: string;
  /**
   * The status the pickup drew it by (`dragPickup.ts::dragStartFor`'s `activeItem`), read while the ghost's
   * placement names none, as a foreign item's ghost in a Card's section doesn't. On a re-drag the ghost has
   * replaced the marker of the write still in flight, and this is the status that marker previewed.
   */
  status?: ItemStatus;
  /**
   * The Tracking choice the pickup drew it with, read while the ghost's placement names none, as it does
   * wherever the drop leaves the choice as it was. On a re-drag this is the choice the marker it replaced left.
   */
  trackingMode?: TrackingMode;
  /**
   * Its parent where its ghost is at a Card's Descendants layer: the projection's
   * (`DragSessionContext.ts::DescendantsProjection`'s `resolved`), which the placement doesn't say mid-drag
   * (`placement.ts::placementFor`). Omitted at any other layer, where the placement's parent is read.
   */
  parentId?: string;
}

// Each item's status, parent and attachment as the board draws them, for `lib/effectiveStatus.ts`'s walk:
// so a previewed item counts with the status its preview shows (wiki board-drag-interaction §10), the live
// ghost's and a checked Stub's pending marker included, and the carried item as `carried` says. Never the
// `effectiveStatus` an answer carried. Undefined for an id the board doesn't hold. The effective status and
// an item's checkbox both read through it, so the box and the done look agree.
function boardStatusLinks(
  items: readonly Item[],
  placements: Placements,
  carried: CarriedItem | null = null,
): StatusLinkOf {
  const byId = new Map(items.map(item => [item.id, item]));
  return id => {
    const item = byId.get(id);
    if (!item) return undefined;
    const here = carried?.id === id ? carried : null;
    const status = placements.get(id)?.status ?? here?.status ?? item.status;
    if (here?.parentId !== undefined) return { status, parentId: here.parentId, attached: true };
    return { status, parentId: renderedParentId(item, placements), attached: renderedIsStub(item, placements) };
  };
}

// The effective status each item is drawn by (wiki item-attachment §12): the walk over `boardStatusLinks`.
export function effectiveStatusReader(
  items: readonly Item[],
  placements: Placements,
  carried: CarriedItem | null = null,
): EffectiveStatusOf {
  const linkOf = boardStatusLinks(items, placements, carried);
  return itemId => effectiveStatusOf(itemId, linkOf);
}

// What each item's checkbox shows and sets (wiki item-attachment §12), over `boardStatusLinks`, so the
// ghost's box and the carried copy's read the item where the ghost is (wiki board-drag-interaction §5a): an
// item drawn as a Stub reads `stubCheckOf`, and one drawn Free reads `cardCheckOf` when it's drawn with the
// Quick choice (`itemListOps.ts::renderedTracking`, the carried item's as `carried` says). So a Card saved as
// Quick has none over a region where the drop saves it as Workflow, or from such a drop's release. The Card's
// box follows the choice, not the tracking in effect, so a Card saved as Workflow has none, on a board whose
// workflow has no workphase too (wiki item-status §2.2). Undefined for an id the board doesn't hold, or one it
// draws with no box, an item read as a Stub included where `asCard` asks for a Card's box.
export function itemCheckReader(
  items: readonly Item[],
  placements: Placements,
  carried: CarriedItem | null = null,
): ItemCheckOf {
  const byId = new Map(items.map(item => [item.id, item]));
  const linkOf = boardStatusLinks(items, placements, carried);
  return (itemId, asCard = false) => {
    if (linkOf(itemId)?.attached) return asCard ? undefined : stubCheckOf(itemId, linkOf);
    const item = byId.get(itemId);
    if (!item) return undefined;
    const pickedUp = carried?.id === itemId ? carried.trackingMode : undefined;
    const tracking = renderedTracking(pickedUp ? { ...item, trackingMode: pickedUp } : item, placements);
    return tracking === 'quick' ? cardCheckOf(itemId, linkOf) : undefined;
  };
}
