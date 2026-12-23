// The drag hook's cases: the hierarchy modal reporting its placement, where a Stub's drag starts, what
// a drag's targets are classified against, the branch a pickup takes with it (all three reached
// through the hook's pickup, which `dragPickup.test.ts` also tests directly), the row a Stub's drag names
// as the ghost's neighbor, a pointer sample that would cycle through the pop machine, a column reorder
// whose save fails, a drag the board stops, an item's or a column's, a Stub's checkbox, whose write
// the hook sends, and a re-drag of a Card whose drop is still in flight. The gesture itself is tested
// through the pure modules it runs and the E2E drag specs.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { Active, DragEndEvent, DragMoveEvent, DragOverEvent, DragStartEvent, Over } from '@dnd-kit/core';
import type { BoardWithDetails, Item } from '../../types';
import { moveItem } from '../../api/items';
import { column, rect, regionEl } from '../../test/dragFixtures';
import { held } from '../../test/heldPromise';
import { makeItem } from '../../test/itemFixture';
import { columnData, itemRowData } from './dragCollision';
import { columnRegionKey, descendantsRegionKey, statusRegionKey, subrowRegionKey } from './dragRegions';
import { sendItemMove } from './dragRequest';
import { DEFAULT_DRAG_TUNING } from './dragTuning';
import { useEffectiveStatusStore } from './EffectiveStatusContext';
import {
  NO_PLACEMENTS,
  getAttachedChildrenFrom,
  stubCheckReader,
  type Placement,
  type Placements,
} from './itemListOps';
import { useBoardDnd, type BoardDndDeps } from './useBoardDnd';
import { useItemManagement } from './useItemManagement';

vi.mock('../../api/items');

// The board has no columns unless a test names them: a Free Card's drag then starts in no context, which is
// all the session needs. A Stub's drag starts in its containing Card's Descendants context whatever the columns.
const boardWithCap = (itemDepthCap: number, columns: ReturnType<typeof column>[] = []): BoardWithDetails =>
  ({ columns, itemDepthCap }) as unknown as BoardWithDetails;
const board = boardWithCap(4);

const columnDrop = {
  active: { id: 'a', data: { current: columnData() } },
  over: { id: 'b' },
} as unknown as DragEndEvent;
// The pickup of `id`, with the pointer at `at`.
const pickupOf = (id: string, at = { x: 5, y: 5 }): DragStartEvent =>
  ({
    active: { id, data: { current: {} } },
    activatorEvent: { clientX: at.x, clientY: at.y },
  }) as unknown as DragStartEvent;
const itemPickup = pickupOf('x');
const columnPickup = {
  active: { id: 'a', data: { current: columnData() } },
  activatorEvent: { clientX: 5, clientY: 5 },
} as unknown as DragStartEvent;
const itemRelease = { active: { id: 'x', data: { current: {} } }, over: null } as unknown as DragEndEvent;

function depsWith(onColumnDrop: BoardDndDeps['onColumnDrop']): BoardDndDeps {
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

// The hook on `depsWith`'s board, with `overrides` over its deps, and the drag of `id` begun with the pointer
// at `at`.
function startDrag(overrides: Partial<BoardDndDeps> = {}, id = 'x', at?: { x: number; y: number }) {
  const deps = { ...depsWith(async () => {}), ...overrides };
  const { result } = renderHook(() => useBoardDnd(deps));
  act(() => result.current.handleDragStart(pickupOf(id, at)));
  return { deps, result };
}

// Picks `id` up on a board of `items` with `placements` still pending, and returns the session the
// pickup began.
function pickupSession(id: string, items: Item[], placements: Placements, cap = 4) {
  return startDrag({ board: boardWithCap(cap), items, placements }, id).result.current.session;
}

// A column save that fails once `failSave` is called, so an item drag can start in between.
function failingColumnSave() {
  const save = held<void>();
  const deps = depsWith(async (_activeId, _overId, resync) => {
    await save.promise;
    await resync();
  });
  return { deps, failSave: () => save.resolve() };
}

// The next move sent, whose answer the test lands, or refuses, when it chooses.
function heldMove() {
  const move = held<Item>();
  // A refusal of a move never sent is then no unhandled rejection; the hook's own await still sees it.
  move.promise.catch(() => {});
  vi.mocked(moveItem).mockReturnValueOnce(move.promise);
  return {
    answer: (response: Item) => act(async () => move.resolve(response)),
    refuse: () => act(async () => move.reject(new Error('refused'))),
  };
}

// The hook over the board's own item state and write tracker (`useItemManagement`), wired as `BoardView`
// wires them, holding `items`, on `depsWith`'s board with `overrides` over its other deps. It also gives the
// status and the box the board draws each item by (`useEffectiveStatusStore`).
function overBoardState(
  items: Item[],
  overrides: Omit<Partial<BoardDndDeps>, 'items' | 'placements' | 'previewPlacement' | 'writes'> = {},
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
    });
    const { statusOf, checkOf } = useEffectiveStatusStore(management.items, management.placements, dnd.session);
    return { management, dnd, statusOf, checkOf };
  });
  act(() => result.current.management.replaceItems(items));
  return { deps, result };
}

describe('useBoardDnd: the hierarchy modal reporting its placement', () => {
  it('closes the modal, and reads nothing from it, when the drag is no longer in the modal’s layer', () => {
    // The drag began in no context, as one that popped out of the modal's Card before the modal
    // mounted would be.
    const { deps, result } = startDrag();
    const before = result.current.session;

    act(() => result.current.readModalPlacement('p', { gap: 1, depth: 0, pointerX: 5, pointerY: 5 }));

    expect(deps.closeHierarchyModal).toHaveBeenCalledOnce();
    expect(result.current.session).toBe(before);
  });

  it('does nothing with no drag running', () => {
    const deps = depsWith(async () => {});
    const { result } = renderHook(() => useBoardDnd(deps));

    act(() => result.current.readModalPlacement('p', { gap: 1, depth: 0, pointerX: 5, pointerY: 5 }));

    expect(deps.closeHierarchyModal).not.toHaveBeenCalled();
  });
});

// A Stub's drag starts at its containing Card's layer, the nearest Free ancestor as the board draws
// it: another item's attachment that has not landed yet moves the Stub's whole ancestry.
describe('useBoardDnd: where a Stub’s drag starts', () => {
  it('DRAG-1.36: is the Card it is drawn under, when an ancestor’s attachment is still pending', () => {
    // A is Free and holds X. A has been dropped on B and the write is in flight, so the board draws
    // B → A → X: A is a Stub now and has no Descendants region to start in.
    const items = [makeItem('b'), makeItem('a'), makeItem('x', { parentId: 'a' })];
    const placements = new Map([['a', { parentId: 'b', slot: 'last' as const }]]);

    const session = pickupSession('x', items, placements);

    expect(session?.containingCardId).toBe('b');
    // The origin is still the Stub's own direct parent, which is not the Card it starts in.
    expect(session?.origin).toEqual({ parentId: 'a', slot: 'existing' });
  });

  it('is the nearest Free ancestor when nothing is pending', () => {
    const items = [makeItem('b'), makeItem('a', { parentId: 'b' }), makeItem('x', { parentId: 'a' })];

    expect(pickupSession('x', items, NO_PLACEMENTS)?.containingCardId).toBe('b');
  });

  it('DRAG-1.36: is a Card whose own detach is still pending, which is drawn Free', () => {
    // P holds C, which holds X. C has been pulled out and the write is in flight, so the board draws C
    // as a Card of its own, with X in it. P is behind C, which the detach keeps as C's parent.
    const items = [makeItem('p'), makeItem('c', { parentId: 'p' }), makeItem('x', { parentId: 'c' })];
    const placements = new Map<string, Placement>([['c', { parentId: null, slot: 'last' }]]);

    expect(pickupSession('x', items, placements)?.containingCardId).toBe('c');
  });
});

// The drag's targets are classified once at pickup (wiki board-drag-interaction §4), against the tree
// as the writes still in flight leave it: depths and cycles count the parent each item will have.
describe('useBoardDnd: what a drag’s targets are classified against', () => {
  const pendingAttach = new Map<string, Placement>([['a', { parentId: 'b', slot: 'last' }]]);

  it('DRAG-2.11: counts depth through an ancestor whose attachment is still pending', () => {
    // A is Free and holds X and Y. A has been dropped on B and the write is in flight, so the board
    // draws B → A → Y. With a cap of 3, Y is one level too deep for X to go under, and A is not.
    const items = [makeItem('b'), makeItem('a'), makeItem('x', { parentId: 'a' }), makeItem('y', { parentId: 'a' })];
    const { states } = pickupSession('x', items, pendingAttach, 3)!.classification;

    expect(states.get('y')).toBe('depth-capped');
    expect(states.get('a')).toBe('valid');
  });

  it('DRAG-2.12, DRAG-2.23: classifies an item a pending attachment puts in the dragged Card as its descendant', () => {
    // F is Free and has been dropped on P, the write in flight: F is drawn as one of P's Stubs, so it
    // can't take P, and as a Stub under the carried item it can't be named either.
    const items = [makeItem('p'), makeItem('f')];
    const placements = new Map<string, Placement>([['f', { parentId: 'p', slot: 'last' }]]);
    const { states, tiers } = pickupSession('p', items, placements)!.classification;

    expect(states.get('f')).toBe('cycle-forming');
    expect(tiers.get('f')).toBe('neither');
  });

  describe('a detach that is still pending, which keeps its parent', () => {
    // P holds C, and C has been pulled out to Free with the write in flight. The board draws C with no
    // parent, but a detach leaves C under P (wiki item-attachment §11), so the tree has it there.
    const detaching = new Map<string, Placement>([['c', { parentId: null, slot: 'last' }]]);

    it('DRAG-2.12, DRAG-2.23: is still a descendant of its parent, and now a Card of its own, so an anchor', () => {
      const items = [makeItem('p'), makeItem('c', { parentId: 'p' })];
      const { states, tiers } = pickupSession('p', items, detaching)!.classification;

      expect(states.get('c')).toBe('cycle-forming');
      expect(tiers.get('c')).toBe('anchor');
    });

    it('DRAG-2.11: still sits one level down, for the depth of what is put under it', () => {
      // Z carries a Stub, so it needs two levels under a target: C at depth 2 leaves it one past the
      // cap of 3, where C as a root would leave it exactly at the cap.
      const items = [makeItem('p'), makeItem('c', { parentId: 'p' }), makeItem('z'), makeItem('zc', { parentId: 'z' })];

      expect(pickupSession('z', items, detaching, 3)!.classification.states.get('c')).toBe('depth-capped');
    });
  });
});

// A pickup reads its branch once, from the tree the board draws, whether the item is a Card or a Stub.
describe('useBoardDnd: the branch a pickup takes with it', () => {
  // P holds X, which holds Y (then Z) and a Free child F. A Free Card W holds the Stub V. A Free Card U
  // has only a Free child G.
  const items = [
    makeItem('p'),
    makeItem('x', { parentId: 'p' }),
    makeItem('y', { parentId: 'x', position: 1 }),
    makeItem('z', { parentId: 'y' }),
    makeItem('f', { parentId: 'x', isAttached: 0 }),
    makeItem('w'),
    makeItem('v', { parentId: 'w' }),
    makeItem('u'),
    makeItem('g', { parentId: 'u', isAttached: 0 }),
  ];
  const pickup = (id: string) =>
    startDrag({ items, getAttachedChildren: parentId => getAttachedChildrenFrom(items, parentId) }, id).result.current
      .session;

  it('DRAG-8.1, DRAG-8.2, DRAG-8.8: holds a Stub’s attached descendants and the two counts, a Free child left out', () => {
    const { branch } = pickup('x')!;

    expect([...branch!.ids].sort()).toEqual(['y', 'z']);
    expect([branch!.children, branch!.descendants]).toEqual([1, 2]);
  });

  it('DRAG-8.1, DRAG-8.2, DRAG-8.8: holds a Free Card’s attached descendants the same way, a Free child and what is under it left out', () => {
    const { branch } = pickup('p')!;

    expect([...branch!.ids].sort()).toEqual(['x', 'y', 'z']);
    expect([branch!.children, branch!.descendants]).toEqual([1, 3]);
    expect(pickup('w')!.branch).toMatchObject({ children: 1, descendants: 1 });
  });

  it('DRAG-8.1, DRAG-8.2, DRAG-8.8: holds none for an item with no attached descendants, a Free child apart', () => {
    expect(pickup('v')!.branch).toBeNull();
    expect(pickup('z')!.branch).toBeNull();
    expect(pickup('u')!.branch).toBeNull();
  });
});

// The row the drag names as the ghost's neighbor comes from dnd-kit's events. A move event carries
// the `over` of the render before it, so the move that crosses into a new row still names the old
// one, and `onDragOver` is what announces the new one: the section paints the ghost by that `over`,
// so a projection read from the move alone parts from the picture whenever the pointer stops there.
describe('useBoardDnd: the row a Stub’s drag names as the ghost’s neighbor', () => {
  const rowsOf = ['a', 'x', 'b'];
  const items = [
    makeItem('p'),
    makeItem('a', { parentId: 'p', position: 1 }),
    makeItem('x', { parentId: 'p', position: 2 }),
    makeItem('b', { parentId: 'p', position: 3 }),
  ];
  const sectionRows = (parentId: string) => getAttachedChildrenFrom(items, parentId);

  // dnd-kit's `over` for the row `id`, and the carried copy over the bottom of its rect.
  const eventOver = (id: string) => ({
    active: { id: 'x', data: { current: {} }, rect: { current: { translated: { top: 100, height: 26 } } } },
    over: {
      id,
      rect: { top: 100, height: 24 },
      data: {
        current: {
          ...itemRowData('stub', undefined, 'p'),
          sortable: { containerId: 'section', index: rowsOf.indexOf(id), items: rowsOf },
        },
      },
    },
  });

  it('is the row dnd-kit announces over a move event that names the row before it', () => {
    const { result } = startDrag({ items, getAttachedChildren: sectionRows });

    act(() => result.current.handleDragMove(eventOver('a') as unknown as DragMoveEvent));
    expect(result.current.session?.projection?.gap).toBe(0);

    // The pointer stops in B's row: the move that got it there still carries A, and the announcement
    // names B, after which the ghost is the last row.
    act(() => result.current.handleDragOver(eventOver('b') as unknown as DragOverEvent));
    expect(result.current.session?.projection?.gap).toBe(2);
  });
});

// The same row, named from dnd-kit's state at a render: a change to the carried copy's rect with the
// pointer and the row `over` where they were, as the copy changing form on a pop does, announces
// neither event. The line reads the rect at render, and the zoom clock holds the Card the line names.
// It runs in a merged column and in the Backlog list alike: DRAG-4.41 has the Backlog list's zoom
// run as in any column.
describe.each([
  { list: 'a merged column', inBacklog: false, listKey: columnRegionKey('a'), listed: {} },
  {
    list: 'the Backlog list',
    inBacklog: true,
    listKey: statusRegionKey('backlog'),
    listed: { status: 'backlog', workphaseId: null } as const,
  },
])(
  'useBoardDnd: the row a drag names in $list when only the carried copy changes',
  ({ inBacklog, listKey, listed }) => {
    const insideList = { x: 50, y: 300 };
    let container: HTMLElement;

    beforeEach(() => {
      vi.mocked(moveItem).mockReset();
      container = document.createElement('div');
      container.append(
        regionEl(
          listKey,
          rect(0, 0, 100, 400),
          regionEl(descendantsRegionKey('p'), rect(10, 10, 80, 100)),
          regionEl(descendantsRegionKey('q'), rect(10, 120, 80, 100)),
        ),
      );
      document.body.append(container);
    });
    afterEach(() => container.remove());

    // The drag of X in the list of X, P and Q, with the carried copy held above the middle of the
    // ghost P's row slides to: it names P, after. A copy that grows under that same top leans below it.
    function dragOverP() {
      const { result } = startDrag({
        board: boardWithCap(4, [column('a', ['todo'], { displayMode: 'merged' })]),
        items: [
          makeItem('x', { position: 1, ...listed }),
          makeItem('p', { position: 2, ...listed }),
          makeItem('q', { position: 3, ...listed }),
        ],
        rootRef: { current: container },
      });
      const translated = { top: 20, height: 24 };
      const active = { id: 'x', data: { current: {} }, rect: { current: { translated } } } as unknown as Active;
      const over = {
        id: 'p',
        rect: { top: 10, height: 100 },
        data: {
          current: { ...itemRowData('card'), sortable: { containerId: 'list', index: 1, items: ['x', 'p', 'q'] } },
        },
      } as unknown as Over;
      act(() => result.current.handleDragOver({ active, over } as unknown as DragOverEvent));
      act(() => {
        window.dispatchEvent(new MouseEvent('pointermove', { clientX: insideList.x, clientY: insideList.y }));
      });
      return { result, active, over, translated };
    }

    it('names the neighbor the line now names, and holds the zoom clock on that Card', () => {
      const { result, active, over, translated } = dragOverP();
      expect(result.current.session?.pop.hover).toMatchObject({ regionKey: descendantsRegionKey('p'), side: 'after' });

      translated.height = 104;
      act(() => result.current.syncNamedAnchor(active, over));

      expect(result.current.session?.pop.hover).toMatchObject({ regionKey: descendantsRegionKey('q'), side: 'before' });
    });

    it('keeps the clock running when the name did not change', () => {
      const { result, active, over } = dragOverP();
      const hover = result.current.session?.pop.hover;

      act(() => result.current.syncNamedAnchor(active, over));

      expect(result.current.session?.pop.hover).toBe(hover);
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-4.22'}: a cancel leaves no clock counting toward a zoom in, and the next pickup starts with fresh clocks`, () => {
      vi.useFakeTimers();
      try {
        const { result } = dragOverP();
        expect(result.current.session?.pop.hover).not.toBeNull();
        expect(vi.getTimerCount()).toBeGreaterThan(0);

        // The cancel's own reset: the drag ends, and its clock with it.
        act(() => result.current.handleDragCancel());

        expect(result.current.session).toBeNull();
        expect(vi.getTimerCount()).toBe(0);

        // The pickup's: the next drag of X holds no hover and nothing toward a zoom, past the full hold.
        act(() => result.current.handleDragStart(pickupOf('x')));
        act(() => {
          vi.advanceTimersByTime(DEFAULT_DRAG_TUNING.cardZoomDwellMs + DEFAULT_DRAG_TUNING.cardPopInDelayMs);
        });

        expect(result.current.session?.pop).toEqual({
          contextKey: listKey,
          hover: null,
          outsideSince: null,
          modalHold: null,
        });
        expect(moveItem).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });

    it('names nothing for a column’s drag', () => {
      const { result, over } = dragOverP();
      const hover = result.current.session?.pop.hover;
      const column = { id: 'a', data: { current: columnData() }, rect: { current: { translated: null } } };

      act(() => result.current.syncNamedAnchor(column as unknown as Active, over));

      expect(result.current.session?.pop.hover).toBe(hover);
    });
  },
);

// Every clock at zero, so a sample inside a Card the drag names zooms into its Descendants layer at once.
const ZERO_CLOCKS = {
  ...DEFAULT_DRAG_TUNING,
  cardZoomDwellMs: 0,
  cardPopInDelayMs: 0,
  popInDelayMs: 0,
  popDelayMs: 0,
  popDistancePx: 10,
};

// Column a's list, with the Card P in its top, for a drag of X carried over P. `awayFromP` is in the list,
// far from P, and `insideP` inside it. `overP` names P as the ghost's neighbor with X's copy far below it.
const cardKey = descendantsRegionKey('p');
const awayFromP = { x: 50, y: 200 };
const insideP = { x: 50, y: 100 };
const overP = {
  active: { id: 'x', data: { current: {} }, rect: { current: { translated: { top: 190, height: 26 } } } },
  over: { id: 'p', rect: { top: 10, height: 100 }, data: { current: itemRowData('card') } },
} as unknown as DragMoveEvent;
const boardWithColumnA = (displayMode: 'merged' | 'expanded') =>
  boardWithCap(4, [column('a', ['todo'], { displayMode })]);

// Mounts the list's box, keyed `listKey`, with P in it, and `beside` it any other regions, as the board's DOM
// has them. The caller removes it.
function mountColumnWithCardP(listKey: string, ...beside: HTMLElement[]): HTMLElement {
  const container = document.createElement('div');
  container.append(regionEl(listKey, rect(0, 0, 100, 400), regionEl(cardKey, rect(10, 10, 80, 100))), ...beside);
  document.body.append(container);
  return container;
}

const pointerTo = (point: { x: number; y: number }) =>
  act(() => {
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: point.x, clientY: point.y }));
  });

// A sample far from the Card the drag names, with every clock at zero: the machine zooms into the
// Card and pops straight back out, which it used to repeat until the stack overflowed. The sample
// settles in the column or sub-row, the drag goes on, and nothing is written.
describe.each([
  { name: 'a merged column', merged: true },
  { name: 'an expanded column’s sub-row', merged: false },
])('useBoardDnd: a zero-delay pop cycle in $name', ({ merged }) => {
  const listKey = merged ? columnRegionKey('a') : subrowRegionKey('a', 'todo');
  const items = [makeItem('x', { position: 1 }), makeItem('p', { position: 2 })];
  let container: HTMLElement;

  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
    container = mountColumnWithCardP(listKey);
  });
  afterEach(() => container.remove());

  // The drag of X picked up inside the list, far from P, with P named as the ghost's neighbor.
  function dragNamingP() {
    const { result } = startDrag(
      {
        board: boardWithColumnA(merged ? 'merged' : 'expanded'),
        items,
        tuning: ZERO_CLOCKS,
        rootRef: { current: container },
      },
      'x',
      awayFromP,
    );
    return { result, overP };
  }

  it('DRAG-1.37: completes the sample, which settles in the list with the drag still running', () => {
    const { result, overP } = dragNamingP();
    expect(result.current.session?.pop.contextKey).toBe(listKey);

    act(() => result.current.handleDragMove(overP));

    expect(result.current.session?.pop.contextKey).toBe(listKey);
    expect(result.current.session?.pop.hover).toBeNull();
    expect(moveItem).not.toHaveBeenCalled();
  });

  it('DRAG-1.37: a later sample inside P, which is still named, zooms into its Descendants layer', () => {
    const { result, overP } = dragNamingP();
    act(() => result.current.handleDragMove(overP));

    pointerTo(insideP);

    expect(result.current.session?.pop.contextKey).toBe(cardKey);
    expect(moveItem).not.toHaveBeenCalled();
  });

  it('DRAG-1.5: movement releases the rendered entry hold even when the chosen gap and depth stay unchanged', () => {
    const { result, overP } = dragNamingP();
    act(() => result.current.handleDragMove(overP));
    pointerTo(insideP);
    expect(result.current.session?.entryPlacementHeld).toBe(true);
    const projection = result.current.session?.projection;

    pointerTo({ x: insideP.x + 1, y: insideP.y });

    expect(result.current.session?.entryPlacementHeld).toBe(false);
    expect(result.current.session?.projection).toEqual(projection);
    expect(moveItem).not.toHaveBeenCalled();
  });
});

describe('useBoardDnd: a column reorder whose save fails', () => {
  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
  });

  it('DRAG-6.15: ends an item drag that began while the save was in flight, and the release writes nothing', async () => {
    const { deps, failSave } = failingColumnSave();
    const { result } = renderHook(() => useBoardDnd(deps));
    act(() => result.current.handleDragStart(columnPickup));

    let reorder!: Promise<void>;
    act(() => {
      reorder = result.current.handleDragEnd(columnDrop);
    });
    act(() => result.current.handleDragStart(itemPickup));
    expect(result.current.session).not.toBeNull();

    await act(async () => {
      failSave();
      await reorder;
    });

    expect(result.current.session).toBeNull();
    expect(deps.previewPlacement).toHaveBeenLastCalledWith('x', null);
    expect(deps.loadBoard).toHaveBeenCalledOnce();
    await act(() => result.current.handleDragEnd(itemRelease));
    expect(moveItem).not.toHaveBeenCalled();
  });

  it('DRAG-6.22: reloads the board when no drag is live', async () => {
    const deps = depsWith(async (_activeId, _overId, resync) => {
      await resync();
    });
    const { result } = renderHook(() => useBoardDnd(deps));

    act(() => result.current.handleDragStart(columnPickup));
    await act(() => result.current.handleDragEnd(columnDrop));

    expect(deps.loadBoard).toHaveBeenCalledOnce();
    expect(result.current.session).toBeNull();
    expect(deps.onDragStopped).not.toHaveBeenCalled();
  });
});

// A reload the hook asks for that ends a live drag, an item's or a column's, is reported once, so the
// board can say it stopped the drag (wiki board-drag-interaction §10). Nothing else is: not a cancel,
// not a release that writes nothing, not a reload with no drag running.
describe('useBoardDnd: a drag the board stops', () => {
  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
  });

  it('DRAG-6.16: is reported once, with the cause, when a failed write reloads the board mid-drag', async () => {
    const { deps, failSave } = failingColumnSave();
    const { result } = renderHook(() => useBoardDnd(deps));
    act(() => result.current.handleDragStart(columnPickup));
    let reorder!: Promise<void>;
    act(() => {
      reorder = result.current.handleDragEnd(columnDrop);
    });
    act(() => result.current.handleDragStart(itemPickup));

    await act(async () => {
      failSave();
      await reorder;
    });

    expect(deps.onDragStopped).toHaveBeenCalledExactlyOnceWith({ cause: 'write-failed', itemId: 'x' });
  });

  it('DRAG-6.22: is not reported for Escape or any other cancel', () => {
    const { deps, result } = startDrag();

    act(() => result.current.handleDragCancel());

    expect(result.current.session).toBeNull();
    expect(deps.onDragStopped).not.toHaveBeenCalled();
  });

  it('DRAG-6.22: is not reported for a release that writes nothing', async () => {
    const { deps, result } = startDrag();

    await act(() => result.current.handleDragEnd(itemRelease));

    expect(moveItem).not.toHaveBeenCalled();
    expect(deps.onDragStopped).not.toHaveBeenCalled();
  });

  describe('with a stop armed for the next drag', () => {
    const armedStop = { cause: 'refresh' as const, afterMs: 1500 };
    const advance = (ms: number) =>
      act(() => {
        vi.advanceTimersByTime(ms);
      });

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('DRAG-6.16: is reported with the cause "refresh" when an armed stop fires, once, and spends the arm', () => {
      const { deps, result } = startDrag({ armedStop });

      advance(1499);
      expect(deps.onDragStopped).not.toHaveBeenCalled();
      advance(1);

      expect(deps.onDragStopped).toHaveBeenCalledExactlyOnceWith({ cause: 'refresh', itemId: 'x' });
      expect(deps.disarmStop).toHaveBeenCalledOnce();
      expect(deps.loadBoard).toHaveBeenCalledOnce();
      expect(result.current.session).toBeNull();
    });

    it('DRAG-6.22: is not reported when a drag is cancelled before an armed stop fires', () => {
      const { deps, result } = startDrag({ armedStop });
      act(() => result.current.handleDragCancel());

      advance(5000);

      expect(deps.onDragStopped).not.toHaveBeenCalled();
      expect(deps.disarmStop).not.toHaveBeenCalled();
    });
  });

  // A column drag has no session, and no item to name: its stop is the cause alone.
  describe('a column drag', () => {
    function startColumnDrag(overrides: Partial<BoardDndDeps> = {}) {
      const deps = { ...depsWith(async () => {}), ...overrides };
      const { result } = renderHook(() => useBoardDnd(deps));
      act(() => result.current.handleDragStart(columnPickup));
      return { deps, result };
    }

    it('DRAG-6.25: a stopped column release writes nothing, and a fresh column drag can still reorder', async () => {
      const { deps, failSave } = failingColumnSave();
      const onColumnDrop = vi.fn(deps.onColumnDrop);
      deps.onColumnDrop = onColumnDrop;
      const { result } = renderHook(() => useBoardDnd(deps));
      act(() => result.current.handleDragStart(columnPickup));
      let earlierReorder!: Promise<void>;
      act(() => {
        earlierReorder = result.current.handleDragEnd(columnDrop);
      });
      act(() => result.current.handleDragStart(columnPickup));

      await act(async () => {
        failSave();
        await earlierReorder;
      });

      expect(deps.onDragStopped).toHaveBeenCalledExactlyOnceWith({ cause: 'write-failed', itemId: null });
      expect(deps.loadBoard).toHaveBeenCalledOnce();
      expect(onColumnDrop).toHaveBeenCalledTimes(1);
      await act(() => result.current.handleDragEnd(columnDrop));
      expect(onColumnDrop).toHaveBeenCalledTimes(1);
      expect(deps.loadBoard).toHaveBeenCalledOnce();
      expect(moveItem).not.toHaveBeenCalled();

      act(() => result.current.handleDragStart(columnPickup));
      await act(() => result.current.handleDragEnd(columnDrop));
      expect(onColumnDrop).toHaveBeenCalledTimes(2);
      expect(onColumnDrop).toHaveBeenLastCalledWith('a', 'b', expect.any(Function));
      expect(deps.onDragStopped).toHaveBeenCalledOnce();
    });

    it('ignores a column release when no column drag is live, including after cancellation', async () => {
      const onColumnDrop = vi.fn(async () => {});
      const deps = depsWith(onColumnDrop);
      const { result } = renderHook(() => useBoardDnd(deps));

      await act(() => result.current.handleDragEnd(columnDrop));
      expect(onColumnDrop).not.toHaveBeenCalled();

      act(() => result.current.handleDragStart(columnPickup));
      act(() => result.current.handleDragCancel());
      await act(() => result.current.handleDragEnd(columnDrop));
      expect(onColumnDrop).not.toHaveBeenCalled();
      expect(deps.loadBoard).not.toHaveBeenCalled();
      expect(deps.onDragStopped).not.toHaveBeenCalled();
    });

    it('DRAG-6.26: is reported once, with the cause and no item, when a failed column save reloads the board mid-drag', async () => {
      const { deps, failSave } = failingColumnSave();
      const { result } = renderHook(() => useBoardDnd(deps));
      act(() => result.current.handleDragStart(columnPickup));
      let reorder!: Promise<void>;
      act(() => {
        reorder = result.current.handleDragEnd(columnDrop);
      });
      act(() => result.current.handleDragStart(columnPickup));

      await act(async () => {
        failSave();
        await reorder;
      });

      expect(deps.onDragStopped).toHaveBeenCalledExactlyOnceWith({ cause: 'write-failed', itemId: null });
      expect(deps.loadBoard).toHaveBeenCalledOnce();
    });

    it('DRAG-6.22: is not reported for one released before the reload, whose own save is what failed', async () => {
      const { deps, failSave } = failingColumnSave();
      const { result } = renderHook(() => useBoardDnd(deps));
      act(() => result.current.handleDragStart(columnPickup));
      let reorder!: Promise<void>;
      act(() => {
        reorder = result.current.handleDragEnd(columnDrop);
      });

      await act(async () => {
        failSave();
        await reorder;
      });

      expect(deps.loadBoard).toHaveBeenCalledOnce();
      expect(deps.onDragStopped).not.toHaveBeenCalled();
    });

    it('DRAG-6.22: is not reported for one cancelled before the reload', async () => {
      const { deps, failSave } = failingColumnSave();
      const { result } = renderHook(() => useBoardDnd(deps));
      act(() => result.current.handleDragStart(columnPickup));
      let reorder!: Promise<void>;
      act(() => {
        reorder = result.current.handleDragEnd(columnDrop);
      });
      act(() => result.current.handleDragStart(columnPickup));
      act(() => result.current.handleDragCancel());

      await act(async () => {
        failSave();
        await reorder;
      });

      expect(deps.loadBoard).toHaveBeenCalledOnce();
      expect(deps.onDragStopped).not.toHaveBeenCalled();
    });

    describe('with a stop armed for the next drag', () => {
      const armedStop = { cause: 'refresh' as const, afterMs: 1500 };
      const advance = (ms: number) =>
        act(() => {
          vi.advanceTimersByTime(ms);
        });

      beforeEach(() => vi.useFakeTimers());
      afterEach(() => vi.useRealTimers());

      it('DRAG-6.26: is reported with the cause "refresh" and no item when an armed stop fires, once, and spends the arm', () => {
        const { deps } = startColumnDrag({ armedStop });

        advance(1499);
        expect(deps.onDragStopped).not.toHaveBeenCalled();
        advance(1);

        expect(deps.onDragStopped).toHaveBeenCalledExactlyOnceWith({ cause: 'refresh', itemId: null });
        expect(deps.disarmStop).toHaveBeenCalledOnce();
        expect(deps.loadBoard).toHaveBeenCalledOnce();
      });

      it('DRAG-6.22: is not reported when the column is released before an armed stop fires, which stays armed', async () => {
        const { deps, result } = startColumnDrag({ armedStop });
        await act(() => result.current.handleDragEnd(columnDrop));

        advance(5000);

        expect(deps.onDragStopped).not.toHaveBeenCalled();
        expect(deps.disarmStop).not.toHaveBeenCalled();
      });
    });
  });
});

// A Stub's checkbox sends its write through the hook, over the board's own item state and write tracker
// (`useItemManagement`). Card A is Active, with Stub S, Active, and S1, Backlog, and S2, Done, under S.
// X is a Free Card, for a drag running while an answer lands.
describe('useBoardDnd: a Stub’s checkbox', () => {
  const ITEMS = [
    makeItem('A'),
    makeItem('S', { parentId: 'A', workphaseId: null, position: 1 }),
    makeItem('S1', { parentId: 'S', status: 'backlog', workphaseId: null, position: 1 }),
    makeItem('S2', { parentId: 'S', status: 'done', workphaseId: null, position: 2 }),
    makeItem('x'),
  ];
  const sAnswer = (status: Item['status']) =>
    makeItem('S', { parentId: 'A', status, workphaseId: null, position: 1, completedAt: status === 'done' ? 9 : null });

  function boardWithChecks() {
    const { deps, result } = overBoardState(ITEMS);
    const checks = () => {
      const { items, placements } = result.current.management;
      const checkOf = stubCheckReader(items, placements);
      return Object.fromEntries(['S', 'S1', 'S2'].map(id => [id, checkOf(id)]));
    };
    const click = (status: Item['status']) =>
      act(() => {
        void result.current.dnd.checkStub('S', status);
      });
    return { deps, result, checks, click };
  }

  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
  });

  it('sends a move naming only the status, and draws the box and its descendants’ boxes from the click', async () => {
    const { result, checks, click } = boardWithChecks();
    const move = heldMove();

    click('done');

    expect(moveItem).toHaveBeenCalledExactlyOnceWith('S', { status: 'done' });
    expect(result.current.management.placements.get('S')).toEqual({ slot: 'existing', status: 'done' });
    expect(checks()).toEqual({
      S: { checked: true, canChange: true, sets: 'active' },
      S1: { checked: true, canChange: false, sets: 'done' },
      S2: { checked: true, canChange: false, sets: 'done' },
    });

    await move.answer(sAnswer('done'));

    expect(result.current.management.placements.has('S')).toBe(false);
    expect(result.current.management.items.find(i => i.id === 'S')?.status).toBe('done');
    expect(checks().S).toEqual({ checked: true, canChange: true, sets: 'active' });
  });

  it('drops the first answer when a second click lands before it, and draws the second click until its own answer', async () => {
    const { result, checks, click } = boardWithChecks();
    const first = heldMove();
    click('done');
    const second = heldMove();
    click('active');

    expect(moveItem).toHaveBeenLastCalledWith('S', { status: 'active' });
    await first.answer(sAnswer('done'));

    expect(result.current.management.items.find(i => i.id === 'S')?.status).toBe('active');
    expect(checks().S).toEqual({ checked: false, canChange: true, sets: 'done' });
    expect(result.current.management.placements.get('S')).toEqual({ slot: 'existing', status: 'active' });

    await second.answer(sAnswer('active'));

    expect(result.current.management.placements.has('S')).toBe(false);
    expect(checks().S1).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('keeps the parent and slot of the Stub’s drop still in flight, laying the status over them', async () => {
    const drop: Placement = { parentId: 'A', slot: { anchorId: 'T', side: 'after' } };
    const begin = vi.fn(() => 1);
    const base = depsWith(async () => {});
    const { result } = renderHook(() =>
      useBoardDnd({
        ...base,
        items: ITEMS,
        placements: new Map([['S', drop]]),
        writes: { ...base.writes, begin, isPending: id => id === 'S' },
      }),
    );
    vi.mocked(moveItem).mockResolvedValueOnce(sAnswer('done'));

    await act(() => result.current.checkStub('S', 'done'));

    expect(begin).toHaveBeenCalledExactlyOnceWith('S', { ...drop, status: 'done' });
  });

  it('reloads the board on a refusal, silently with no drag running, and draws the box as stored', async () => {
    const { deps, result, checks, click } = boardWithChecks();
    const move = heldMove();
    click('done');

    await move.refuse();

    expect(deps.loadBoard).toHaveBeenCalledOnce();
    expect(deps.onDragStopped).not.toHaveBeenCalled();
    expect(result.current.management.placements.has('S')).toBe(false);
    expect(checks().S).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('stops a drag running when its refusal lands, with the failed write’s cause, before the reload', async () => {
    const { deps, result, click } = boardWithChecks();
    const move = heldMove();
    click('done');
    act(() => result.current.dnd.handleDragStart(itemPickup));
    expect(result.current.dnd.session).not.toBeNull();

    await move.refuse();

    expect(result.current.dnd.session).toBeNull();
    expect(deps.onDragStopped).toHaveBeenCalledExactlyOnceWith({ cause: 'write-failed', itemId: 'x' });
    expect(deps.loadBoard).toHaveBeenCalledOnce();
    const [reported] = vi.mocked(deps.onDragStopped).mock.invocationCallOrder;
    const [loaded] = vi.mocked(deps.loadBoard).mock.invocationCallOrder;
    expect(reported).toBeLessThan(loaded);
  });
});

// A re-drag before the earlier write's answer (wiki board-drag-interaction §5a, §10). X, stored Active in column
// a, was dropped in the Done list, and that write is still in flight when X is picked up again where the board
// draws it, in the Done list, popped out to column a and carried into the Active Card P's section, over the
// board's own item state and write tracker (`useItemManagement`).
describe('useBoardDnd: a re-drag of a Card whose drop is still in flight', () => {
  const listKey = columnRegionKey('a');
  const doneKey = statusRegionKey('done');
  const ITEMS = [makeItem('x', { position: 1 }), makeItem('p', { position: 2 })];
  // The Done list beside column a, a point inside it, and one on the board between the two.
  const insideDone = { x: 250, y: 200 };
  const betweenLists = { x: 150, y: 200 };
  const xAnswer = (overrides: Partial<Item>) => makeItem('x', { completedAt: 9, ...overrides });
  let container: HTMLElement;

  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
    container = mountColumnWithCardP(listKey, regionEl(doneKey, rect(200, 0, 100, 400)));
  });
  afterEach(() => container.remove());

  // The drop in the Done list sent and held, then X picked up in the Done list, popped out to column a and
  // carried into P's section.
  function redragIntoP() {
    const { deps, result } = overBoardState(ITEMS, {
      board: boardWithColumnA('merged'),
      tuning: ZERO_CLOCKS,
      rootRef: { current: container },
    });
    const drop = heldMove();
    act(() => {
      const { writes } = result.current.management;
      void sendItemMove(
        moveItem,
        'x',
        { status: 'done' },
        { status: 'done', slot: 'existing' },
        writes,
        deps.loadBoard,
      );
    });

    act(() => result.current.dnd.handleDragStart(pickupOf('x', insideDone)));
    expect(result.current.dnd.session?.pop.contextKey).toBe(doneKey);
    pointerTo(betweenLists);
    pointerTo(awayFromP);
    expect(result.current.dnd.session?.pop.contextKey).toBe(listKey);
    act(() => result.current.dnd.handleDragMove(overP));
    pointerTo(insideP);
    return { result, answerDrop: drop.answer };
  }

  it('draws the ghost and its box Done in P’s section, where its placement names no status', () => {
    const { result } = redragIntoP();

    expect(result.current.dnd.session?.pop.contextKey).toBe(cardKey);
    expect(result.current.management.placements.get('x')).toEqual({ parentId: 'p', slot: 'last' });
    expect(result.current.statusOf('x')).toBe('done');
    expect(result.current.checkOf('x')).toEqual({ checked: true, canChange: true, sets: 'active' });
  });

  it('keeps the drop’s status on the release’s marker, through the drop’s stale answer, until its own answer lands', async () => {
    const { result, answerDrop } = redragIntoP();
    const attach = heldMove();

    act(() => {
      void result.current.dnd.handleDragEnd(itemRelease);
    });

    expect(moveItem).toHaveBeenLastCalledWith('x', expect.not.objectContaining({ status: expect.anything() }));
    expect(result.current.management.placements.get('x')).toMatchObject({ parentId: 'p', status: 'done' });
    expect(result.current.statusOf('x')).toBe('done');

    await answerDrop(xAnswer({ status: 'done', workphaseId: null }));

    expect(result.current.management.placements.get('x')).toMatchObject({ parentId: 'p', status: 'done' });
    expect(result.current.statusOf('x')).toBe('done');

    await attach.answer(xAnswer({ parentId: 'p', status: 'done', workphaseId: null, position: 1 }));

    expect(result.current.management.placements.has('x')).toBe(false);
    expect(result.current.statusOf('x')).toBe('done');
  });
});
