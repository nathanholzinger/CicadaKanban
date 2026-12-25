// The harness the drag hook's tests render `useBoardDnd` with: its deps on a board with no columns, the
// pickup and release of an item, the hook with a drag begun or over the board's own item state, a move
// whose answer the test lands, and a pointer sample. Also the board the zoom tests share: column a's list
// with the Card P in its top, every clock at zero, and the points a drag over P aims at. A test file that
// lands a move (`heldMove`) mocks `api/items`.

import { vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { DragEndEvent, DragMoveEvent, DragStartEvent } from '@dnd-kit/core';
import type { BoardWithDetails, Item } from '../types';
import { moveItem } from '../api/items';
import { itemRowData } from '../components/workflow/dragCollision';
import { descendantsRegionKey } from '../components/workflow/dragRegions';
import { DEFAULT_DRAG_TUNING } from '../components/workflow/dragTuning';
import { useEffectiveStatusStore } from '../components/workflow/EffectiveStatusContext';
import { NO_PLACEMENTS } from '../components/workflow/itemListOps';
import { useBoardDnd, type BoardDndDeps } from '../components/workflow/useBoardDnd';
import { useItemManagement } from '../components/workflow/useItemManagement';
import { column, rect, regionEl } from './dragFixtures';
import { held } from './heldPromise';
import { makeItem } from './itemFixture';

// The board has no columns unless a test names them: a Free Card's drag then starts in no context, which is
// all the session needs. A Stub's drag starts in its containing Card's Descendants context whatever the columns.
export const boardWithCap = (itemDepthCap: number, columns: ReturnType<typeof column>[] = []): BoardWithDetails =>
  ({ columns, itemDepthCap }) as unknown as BoardWithDetails;
const board = boardWithCap(4);

// The pickup of `id`, with the pointer at `at`.
export const pickupOf = (id: string, at = { x: 5, y: 5 }): DragStartEvent =>
  ({
    active: { id, data: { current: {} } },
    activatorEvent: { clientX: at.x, clientY: at.y },
  }) as unknown as DragStartEvent;
// The release of `id`, over nothing dnd-kit names: the drop lands where the drag's placement is.
export const releaseOf = (id: string): DragEndEvent =>
  ({ active: { id, data: { current: {} } }, over: null }) as unknown as DragEndEvent;
export const itemPickup = pickupOf('x');
export const itemRelease = releaseOf('x');

export function depsWith(onColumnDrop: BoardDndDeps['onColumnDrop']): BoardDndDeps {
  return {
    board,
    items: [makeItem('x')],
    tuning: DEFAULT_DRAG_TUNING,
    placements: NO_PLACEMENTS,
    firstWorkphaseId: 'todo',
    previewPlacement: vi.fn(),
    writes: {
      begin: () => 1,
      complete: () => ({ applied: true, needsResync: false }),
      fail: () => {},
      isPending: () => false,
    },
    getWorkphaseItems: () => [],
    getMergedColumnItems: () => [],
    getStatusItems: () => [],
    getAttachedChildren: () => [],
    onColumnDrop,
    loadBoard: vi.fn().mockResolvedValue(undefined),
    onDragStopped: vi.fn(),
    armedStop: null,
    disarmStop: vi.fn(),
    rootRef: { current: null },
    hierarchyModalCardId: null,
    openHierarchyModalAt: vi.fn(),
    closeHierarchyModal: vi.fn(),
  };
}

// The hook on `depsWith`'s board, with `overrides` over its deps, and the drag `pickup` begins: X's
// (`itemPickup`) unless a test names another.
export function startDrag(overrides: Partial<BoardDndDeps> = {}, pickup: DragStartEvent = itemPickup) {
  const deps = { ...depsWith(async () => {}), ...overrides };
  const { result } = renderHook(() => useBoardDnd(deps));
  act(() => result.current.handleDragStart(pickup));
  return { deps, result };
}

// The next move sent, whose answer the test lands, or refuses, when it chooses.
export function heldMove() {
  const move = held<Item>();
  // A refusal of a move never sent is then no unhandled rejection; the hook's own await still sees it.
  move.promise.catch(() => {});
  vi.mocked(moveItem).mockReturnValueOnce(move.promise);
  return {
    answer: (response: Item) => act(async () => move.resolve(response)),
    refuse: () => act(async () => move.reject(new Error('refused'))),
  };
}

// The hook over the board's own item state, write tracker and list readers (`useItemManagement`), wired as
// `BoardView` wires them, holding `items`, on `depsWith`'s board with `overrides` over its other deps. It also
// gives the status and the box the board draws each item by (`useEffectiveStatusStore`).
export function overBoardState(
  items: Item[],
  overrides: Omit<
    Partial<BoardDndDeps>,
    | 'items'
    | 'placements'
    | 'previewPlacement'
    | 'writes'
    | 'getWorkphaseItems'
    | 'getMergedColumnItems'
    | 'getStatusItems'
    | 'getAttachedChildren'
  > = {},
) {
  const deps = { ...depsWith(async () => {}), ...overrides };
  const { result } = renderHook(() => {
    const management = useItemManagement(undefined, undefined, deps.firstWorkphaseId);
    const dnd = useBoardDnd({
      ...deps,
      items: management.items,
      placements: management.placements,
      previewPlacement: management.previewPlacement,
      writes: management.writes,
      getWorkphaseItems: management.getWorkphaseItems,
      getMergedColumnItems: management.getMergedColumnItems,
      getStatusItems: management.getStatusItems,
      getAttachedChildren: management.getAttachedChildren,
    });
    const { statusOf, checkOf } = useEffectiveStatusStore(management.items, management.placements, dnd.session);
    return { management, dnd, statusOf, checkOf };
  });
  act(() => result.current.management.replaceItems(items));
  return { deps, result };
}

export const pointerTo = (point: { x: number; y: number }) =>
  act(() => {
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: point.x, clientY: point.y }));
  });

// Every clock at zero, so a sample inside a Card the drag names zooms into its Descendants layer at once.
export const ZERO_CLOCKS = {
  ...DEFAULT_DRAG_TUNING,
  cardZoomDwellMs: 0,
  cardPopInDelayMs: 0,
  popInDelayMs: 0,
  popDelayMs: 0,
  popDistancePx: 10,
};

// Column a's list, with the Card P in its top, for a drag of X carried over P. `awayFromP` is in the list,
// far from P, and `insideP` inside it. `overP` names P as the ghost's neighbor with X's copy far below it.
export const cardKey = descendantsRegionKey('p');
export const awayFromP = { x: 50, y: 200 };
export const insideP = { x: 50, y: 100 };
export const overP = {
  active: { id: 'x', data: { current: {} }, rect: { current: { translated: { top: 190, height: 26 } } } },
  over: { id: 'p', rect: { top: 10, height: 100 }, data: { current: itemRowData('card') } },
} as unknown as DragMoveEvent;
export const boardWithColumnA = (displayMode: 'merged' | 'expanded') =>
  boardWithCap(4, [column('a', ['todo'], { displayMode })]);

// Mounts the list's box, keyed `listKey`, with P in its top and `belowP` under it in the list, and `beside` it
// any other regions, as the board's DOM has them. The caller removes it.
export function mountColumnWithCardP(
  listKey: string,
  { belowP = [], beside = [] }: { belowP?: HTMLElement[]; beside?: HTMLElement[] } = {},
): HTMLElement {
  const container = document.createElement('div');
  container.append(
    regionEl(listKey, rect(0, 0, 100, 400), regionEl(cardKey, rect(10, 10, 80, 100)), ...belowP),
    ...beside,
  );
  document.body.append(container);
  return container;
}
