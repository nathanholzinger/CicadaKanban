// The drag hook's writes over the board's own item state and write tracker (`useItemManagement`): a Stub's
// checkbox, and a re-drag of a Card whose drop is still in flight.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { Item } from '../../types';
import { moveItem } from '../../api/items';
import {
  awayFromP,
  boardWithColumnA,
  cardKey,
  depsWith,
  heldMove,
  insideP,
  itemPickup,
  itemRelease,
  mountColumnWithCardP,
  overBoardState,
  overP,
  pickupOf,
  pointerTo,
  ZERO_CLOCKS,
} from '../../test/boardDndHarness';
import { rect, regionEl } from '../../test/dragFixtures';
import { makeItem } from '../../test/itemFixture';
import { columnRegionKey, statusRegionKey } from './dragRegions';
import { sendItemMove } from './dragRequest';
import { stubCheckReader } from './effectiveStatusReaders';
import type { Placement } from './itemListOps';
import { useBoardDnd } from './useBoardDnd';

vi.mock('../../api/items');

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
    container = mountColumnWithCardP(listKey, { beside: [regionEl(doneKey, rect(200, 0, 100, 400))] });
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
