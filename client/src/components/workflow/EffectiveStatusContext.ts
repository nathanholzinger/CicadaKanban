// The effective status the board draws each item by (wiki item-attachment §12), worked out from the
// statuses it holds: `itemListOps.ts::effectiveStatusReader` over the board's items and placements, the live
// ghost and every pending write included. `BoardView.tsx` holds the store and provides it around the board
// and the drag's carried copy; a Stub row's content reads it (`StubRows.tsx::StubBody`). Outside a provider
// no item has one, so nothing is drawn as done.

import { createContext, useContext, useMemo } from 'react';
import type { Item, ItemStatus } from '../../types';
import { effectiveStatusReader, type Placements } from './itemListOps';
import type { DragSession } from './DragSessionContext';
import { descendantsCardIdOf } from './dragRegions';

export type EffectiveStatusOf = (itemId: string) => ItemStatus | undefined;

export const EffectiveStatusContext = createContext<EffectiveStatusOf>(() => undefined);

// Whether the board draws this item as done: its effective status is Done.
export function useDrawnDone(itemId: string): boolean {
  return useContext(EffectiveStatusContext)(itemId) === 'done';
}

/**
 * The store itself, for whoever provides the context. While the drag is locked at a Card's Descendants
 * layer, the carried item reads by the parent its projection resolves to, where the ghost is drawn, or the
 * Card, as a release there takes it (`descendantsProjection.ts::descendantsReleasePlacement`).
 */
export function useEffectiveStatusStore(
  items: readonly Item[],
  placements: Placements,
  session: DragSession | null,
): EffectiveStatusOf {
  const carriedId = session?.projection ? session.activeItem.id : null;
  const carriedParentId = session?.projection
    ? (session.projection.resolved.parentId ?? descendantsCardIdOf(session.pop.contextKey))
    : null;
  return useMemo(() => {
    const carried =
      carriedId !== null && carriedParentId !== null ? { id: carriedId, parentId: carriedParentId } : null;
    return effectiveStatusReader(items, placements, carried);
  }, [items, placements, carriedId, carriedParentId]);
}
