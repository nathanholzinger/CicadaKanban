// The effective status the board draws each item by (wiki item-attachment §12), worked out from the
// statuses it holds: `effectiveStatusReaders.ts::effectiveStatusReader` over the board's items and
// placements, the live ghost and every pending write included. An item's checkbox, a Stub's or a Card's,
// reads the same links (`effectiveStatusReaders.ts::itemCheckReader`, through `ItemCheckContext`), so the box
// and the done look agree.
// `BoardView.tsx` holds the store and provides both around the board and the drag's carried copy; a Stub
// row's content reads them (`StubRows.tsx::StubBody`), and so does every box (`ItemCheckbox.tsx::ItemCheckbox`).
// Outside a provider no item has either, so nothing is drawn as done and no box is drawn.

import { createContext, useContext, useMemo } from 'react';
import type { Item } from '../../types';
import type { EffectiveStatusOf, ItemCheck, ItemCheckOf } from '../../lib/effectiveStatus';
import { effectiveStatusReader, itemCheckReader, type CarriedItem } from './effectiveStatusReaders';
import type { Placements } from './itemListOps';
import type { DragSession } from './DragSessionContext';
import { descendantsCardIdOf } from './dragRegions';
import { projectedParentId } from './descendantsProjection';

export const EffectiveStatusContext = createContext<EffectiveStatusOf>(() => undefined);
export const ItemCheckContext = createContext<ItemCheckOf>(() => undefined);

// Whether the board draws this item as done: its effective status is Done.
export function useDrawnDone(itemId: string): boolean {
  return useContext(EffectiveStatusContext)(itemId) === 'done';
}

// What this item's checkbox shows and what a click on it sets, or undefined when it has none
// (`effectiveStatusReaders.ts::itemCheckReader`), a Card's box only for a render drawn as a Card (`asCard`).
export function useItemCheck(itemId: string, asCard = false): ItemCheck | undefined {
  return useContext(ItemCheckContext)(itemId, asCard);
}

/**
 * The store itself, for whoever provides the contexts. While a drag runs, the carried item reads by the
 * status and the Tracking choice the pickup drew it by wherever its ghost's placement names none
 * (`effectiveStatusReaders.ts::CarriedItem`).
 * While the drag is locked at a Card's Descendants layer, it reads by the parent its projection resolves
 * to, as a release there takes it (`descendantsProjection.ts::projectedParentId`).
 */
export function useEffectiveStatusStore(
  items: readonly Item[],
  placements: Placements,
  session: DragSession | null,
): { statusOf: EffectiveStatusOf; checkOf: ItemCheckOf } {
  const carriedId = session?.activeItem.id ?? null;
  const carriedStatus = session?.activeItem.status;
  const carriedTracking = session?.activeItem.trackingMode;
  // A projection is held only while the drag is locked at a Card's Descendants layer, so its context key
  // names that Card.
  const sectionCardId = session?.projection ? descendantsCardIdOf(session.pop.contextKey) : null;
  const carriedParentId =
    session?.projection && sectionCardId !== null ? projectedParentId(session.projection, sectionCardId) : undefined;
  return useMemo(() => {
    const carried: CarriedItem | null =
      carriedId === null
        ? null
        : { id: carriedId, status: carriedStatus, trackingMode: carriedTracking, parentId: carriedParentId };
    return {
      statusOf: effectiveStatusReader(items, placements, carried),
      checkOf: itemCheckReader(items, placements, carried),
    };
  }, [items, placements, carriedId, carriedStatus, carriedTracking, carriedParentId]);
}
