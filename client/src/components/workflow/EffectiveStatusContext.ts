// The effective status the board draws each item by (wiki item-attachment §12), worked out from the
// statuses it holds: `itemListOps.ts::effectiveStatusReader` over the board's items and placements, the live
// ghost and every pending write included. A Stub's checkbox reads the same links
// (`itemListOps.ts::stubCheckReader`, through `StubCheckContext`), so the box and the done look agree.
// `BoardView.tsx` holds the store and provides both around the board and the drag's carried copy; a Stub
// row's content reads them (`StubRows.tsx::StubBody`, `StubRows.tsx::StubCheckbox`). Outside a provider no
// item has either, so nothing is drawn as done and no box is drawn.

import { createContext, useContext, useMemo } from 'react';
import type { Item, ItemStatus } from '../../types';
import type { StubCheck } from '../../lib/effectiveStatus';
import { effectiveStatusReader, stubCheckReader, type Placements } from './itemListOps';
import type { DragSession } from './DragSessionContext';
import { descendantsCardIdOf } from './dragRegions';

export type EffectiveStatusOf = (itemId: string) => ItemStatus | undefined;
export type StubCheckOf = (itemId: string) => StubCheck | undefined;

export const EffectiveStatusContext = createContext<EffectiveStatusOf>(() => undefined);
export const StubCheckContext = createContext<StubCheckOf>(() => undefined);

// Whether the board draws this item as done: its effective status is Done.
export function useDrawnDone(itemId: string): boolean {
  return useContext(EffectiveStatusContext)(itemId) === 'done';
}

// What this Stub's checkbox shows and what a click on it sets
// (`client/src/lib/effectiveStatus.ts::stubCheckOf`).
export function useStubCheck(itemId: string): StubCheck | undefined {
  return useContext(StubCheckContext)(itemId);
}

/**
 * The store itself, for whoever provides the contexts. While the drag is locked at a Card's Descendants
 * layer, the carried item reads by the parent its projection resolves to, where the ghost is drawn, or the
 * Card, as a release there takes it (`descendantsProjection.ts::descendantsReleasePlacement`).
 */
export function useEffectiveStatusStore(
  items: readonly Item[],
  placements: Placements,
  session: DragSession | null,
): { statusOf: EffectiveStatusOf; checkOf: StubCheckOf } {
  const carriedId = session?.projection ? session.activeItem.id : null;
  const carriedParentId = session?.projection
    ? (session.projection.resolved.parentId ?? descendantsCardIdOf(session.pop.contextKey))
    : null;
  return useMemo(() => {
    const carried =
      carriedId !== null && carriedParentId !== null ? { id: carriedId, parentId: carriedParentId } : null;
    return {
      statusOf: effectiveStatusReader(items, placements, carried),
      checkOf: stubCheckReader(items, placements, carried),
    };
  }, [items, placements, carriedId, carriedParentId]);
}
