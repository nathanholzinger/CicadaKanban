// Which Card's hierarchy modal is open, and how to open and close it. A context rather than props
// for the reason `DragSessionContext.ts` is one: a Card reads it without it drilling through
// BoardColumn and CardList (its overflow row gets `onOpen` as a prop). `BoardView.tsx` holds the
// store (`useHierarchyModalStore`), whose `openAt` the drag hook (`useBoardDnd.ts`) also calls and
// whose `close` it calls.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Item } from '../../types';
import type { Point } from './dragRegions';
import { renderedIsStub, type AttachedChildrenOf, type Placements } from './itemListOps';

export interface HierarchyModalState {
  /** The Card whose whole hierarchy the modal shows; null while it's closed. */
  openCardId: string | null;
  open: (cardId: string) => void;
  close: () => void;
}

export const HierarchyModalContext = createContext<HierarchyModalState>({
  openCardId: null,
  open: () => {},
  close: () => {},
});

export function useHierarchyModal(): HierarchyModalState {
  return useContext(HierarchyModalContext);
}

/** The modal as it is drawn: its Card, and where the cursor was if a hold during a drag opened it. */
export interface ShownHierarchyModal {
  card: Item;
  anchor: Point | null;
}

export interface HierarchyModalStore {
  /** What the context provides. */
  state: HierarchyModalState;
  /** Opens the modal for a hold during a drag, with the cursor where it was: the modal is placed under it. */
  openAt: (cardId: string, anchor: Point) => void;
  /** The modal to draw, or null while it is closed, or its Card is gone, drawn as a Stub or has no Stubs left. */
  shown: ShownHierarchyModal | null;
}

/**
 * The store itself, for whoever provides the context. The modal shows a Card that has attached
 * descendants: a Card that is gone, or has none left, has nothing to show, so it closes
 * (wiki board-drag-interaction §9). So does one drawn as a Stub, through `placements`, so a pending
 * attach closes it too: the item is no longer a Card, and its rows are drawn in its parent's section.
 * It closes at once, whether or not a Sheet is open above it.
 */
export function useHierarchyModalStore(
  items: readonly Item[],
  getAttachedChildren: AttachedChildrenOf,
  placements: Placements,
): HierarchyModalStore {
  // The Card whose whole hierarchy the modal shows, when it's open, and where the cursor was if a
  // hold during a drag opened it (a click opens it centered, with no anchor).
  const [opened, setOpened] = useState<{ cardId: string; anchor: Point | null } | null>(null);
  const openCardId = opened?.cardId ?? null;
  const close = useCallback(() => setOpened(null), []);
  const open = useCallback((cardId: string) => setOpened({ cardId, anchor: null }), []);
  const openAt = useCallback((cardId: string, anchor: Point) => setOpened({ cardId, anchor }), []);
  const state = useMemo(() => ({ openCardId, open, close }), [openCardId, open, close]);

  const item = items.find(i => i.id === openCardId);
  const card = item && !renderedIsStub(item, placements) ? item : undefined;
  const hasRows = openCardId !== null && getAttachedChildren(openCardId).length > 0;
  useEffect(() => {
    if (openCardId !== null && !(card && hasRows)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- a reaction to the items, which this hook doesn't own
      setOpened(null);
    }
  }, [openCardId, card, hasRows]);

  return { state, openAt, shown: opened && card && hasRows ? { card, anchor: opened.anchor } : null };
}
