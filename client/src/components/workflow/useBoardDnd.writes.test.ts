// The drag hook's writes over the board's own item state and write tracker (`useItemManagement`): a Stub's
// checkbox, a Card's, and a re-drag of a Card whose drop is still in flight.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { Item } from '../../types';
import { moveItem } from '../../api/items';
import {
  awayFromP,
  boardWithCap,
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
  releaseOf,
  ZERO_CLOCKS,
} from '../../test/boardDndHarness';
import { column, rect, regionEl } from '../../test/dragFixtures';
import { makeItem } from '../../test/itemFixture';
import { columnRegionKey, statusRegionKey } from './dragRegions';
import { sendItemMove } from './dragRequest';
import { itemCheckReader } from './effectiveStatusReaders';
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
      const checkOf = itemCheckReader(items, placements);
      return Object.fromEntries(['S', 'S1', 'S2'].map(id => [id, checkOf(id)]));
    };
    const click = (status: Item['status']) =>
      act(() => {
        void result.current.dnd.checkItem('S', status);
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

    await act(() => result.current.checkItem('S', 'done'));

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

// A Card's checkbox sends its write through the hook as a Stub's does, and draws the Card where the write
// lands it (wiki board-drag-interaction §10). Merged column A covers the first workphase, todo, and doing, and
// lists T1 (todo), Q and D1 (doing). Q is Free, Active and saved as Quick, with no workphase, with Stubs Q1,
// Active, and Q2, Done. The Done list holds D. X is a Free Card in review, for a drag running while an answer
// lands.
describe('useBoardDnd: a Card’s checkbox', () => {
  const quick = { trackingMode: 'quick' as const, workphaseId: null };
  const ITEMS = [
    makeItem('T1', { position: 1 }),
    makeItem('Q', { ...quick, position: 2 }),
    makeItem('D1', { workphaseId: 'doing', position: 3 }),
    makeItem('Q1', { parentId: 'Q', workphaseId: null, position: 1 }),
    makeItem('Q2', { parentId: 'Q', status: 'done', workphaseId: null, position: 2 }),
    makeItem('D', { status: 'done', workphaseId: null, completedAt: 5 }),
    makeItem('x', { workphaseId: 'review', position: 4 }),
  ];
  const qAnswer = (status: Item['status']) =>
    status === 'done'
      ? makeItem('Q', { ...quick, status, completedAt: 9 })
      : makeItem('Q', { ...quick, status, position: 5 });
  const unchecked = { checked: false, canChange: true, sets: 'done' };
  const checked = { checked: true, canChange: true, sets: 'active' };
  const fixed = { checked: true, canChange: false, sets: 'done' };

  function boardWithCard() {
    const { deps, result } = overBoardState(ITEMS);
    const ids = (list: Item[]) => list.map(i => i.id);
    // Column A's list and the Done list as the board draws them, and Q's box and its Stubs'.
    const drawn = () => {
      const { items, placements, getMergedColumnItems, getStatusItems } = result.current.management;
      const checkOf = itemCheckReader(items, placements);
      return {
        a: ids(getMergedColumnItems(['todo', 'doing'])),
        done: ids(getStatusItems('done')),
        boxes: Object.fromEntries(['Q', 'Q1', 'Q2'].map(id => [id, checkOf(id)])),
      };
    };
    const click = (status: Item['status']) =>
      act(() => {
        void result.current.dnd.checkItem('Q', status);
      });
    return { deps, result, drawn, click };
  }

  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
  });

  it('sends a move naming only the status, and draws the Card first in the Done list, its Stubs checked, from the click', async () => {
    const { result, drawn, click } = boardWithCard();
    const move = heldMove();

    click('done');

    expect(moveItem).toHaveBeenCalledExactlyOnceWith('Q', { status: 'done' });
    expect(result.current.management.placements.get('Q')).toEqual({ status: 'done', slot: 'existing' });
    const preview = { a: ['T1', 'D1'], done: ['Q', 'D'], boxes: { Q: checked, Q1: fixed, Q2: fixed } };
    expect(drawn()).toEqual(preview);

    await move.answer(qAnswer('done'));

    expect(result.current.management.placements.has('Q')).toBe(false);
    expect(result.current.management.items.find(i => i.id === 'Q')?.status).toBe('done');
    expect(drawn()).toEqual(preview);
  });

  it('draws an unchecked Card last where the board shows its Active items, its Stubs by their own status, from the click', async () => {
    const { result, drawn, click } = boardWithCard();
    const check = heldMove();
    click('done');
    await check.answer(qAnswer('done'));
    const uncheck = heldMove();

    click('active');

    expect(moveItem).toHaveBeenLastCalledWith('Q', { status: 'active' });
    expect(result.current.management.placements.get('Q')).toEqual({ status: 'active', slot: 'append' });
    const preview = { a: ['T1', 'D1', 'Q'], done: ['D'], boxes: { Q: unchecked, Q1: unchecked, Q2: checked } };
    expect(drawn()).toEqual(preview);

    await uncheck.answer(qAnswer('active'));

    expect(result.current.management.placements.has('Q')).toBe(false);
    expect(drawn()).toEqual(preview);
  });

  it('drops the first answer when a second click lands before it, and draws the second click until its own answer', async () => {
    const { result, drawn, click } = boardWithCard();
    const first = heldMove();
    click('done');
    const second = heldMove();
    click('active');

    expect(vi.mocked(moveItem).mock.calls).toEqual([
      ['Q', { status: 'done' }],
      ['Q', { status: 'active' }],
    ]);
    await first.answer(qAnswer('done'));

    expect(result.current.management.items.find(i => i.id === 'Q')?.status).toBe('active');
    expect(result.current.management.placements.get('Q')).toEqual({ status: 'active', slot: 'append' });
    expect(drawn()).toMatchObject({ a: ['T1', 'D1', 'Q'], done: ['D'], boxes: { Q: unchecked } });

    await second.answer(qAnswer('active'));

    expect(result.current.management.placements.has('Q')).toBe(false);
    expect(drawn()).toMatchObject({ a: ['T1', 'D1', 'Q'], done: ['D'], boxes: { Q: unchecked } });
  });

  it('reloads the board on a refusal, silently with no drag running, and draws the Card as stored', async () => {
    const { deps, result, drawn, click } = boardWithCard();
    const move = heldMove();
    click('done');

    await move.refuse();

    expect(deps.loadBoard).toHaveBeenCalledOnce();
    expect(deps.onDragStopped).not.toHaveBeenCalled();
    expect(result.current.management.placements.has('Q')).toBe(false);
    expect(drawn()).toEqual({ a: ['T1', 'Q', 'D1'], done: ['D'], boxes: { Q: unchecked, Q1: unchecked, Q2: checked } });
  });

  it('stops a drag running when its refusal lands, with the failed write’s cause, before the reload', async () => {
    const { deps, result, click } = boardWithCard();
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

  it('keeps a Card whose detach is still in flight Free, drawn first in the Done list, and sends its status after the detach', async () => {
    // Stub S, saved as Quick, under Card P, detached into column A, and its detach still in flight.
    const { deps, result } = overBoardState([
      makeItem('P', { position: 1 }),
      makeItem('S', { parentId: 'P', ...quick, position: 1 }),
      makeItem('D', { status: 'done', workphaseId: null, completedAt: 5 }),
    ]);
    const detach = heldMove();
    act(() => {
      void sendItemMove(
        moveItem,
        'S',
        { isAttached: false, status: 'active' },
        { parentId: null, workphaseId: 'todo', status: 'active', slot: 'append' },
        result.current.management.writes,
        deps.loadBoard,
      );
    });
    const check = heldMove();

    act(() => {
      void result.current.dnd.checkItem('S', 'done');
    });

    const drawnS = () => {
      const { items, placements, getStatusItems, getAttachedChildren } = result.current.management;
      return {
        done: getStatusItems('done').map(i => i.id),
        underP: getAttachedChildren('P').map(i => i.id),
        box: itemCheckReader(items, placements)('S'),
      };
    };
    expect(vi.mocked(moveItem).mock.calls).toEqual([
      ['S', { isAttached: false, status: 'active' }],
      ['S', { status: 'done' }],
    ]);
    expect(result.current.management.placements.get('S')).toEqual({ parentId: null, status: 'done', slot: 'existing' });
    expect(drawnS()).toEqual({ done: ['S', 'D'], underP: [], box: checked });

    await detach.answer(makeItem('S', { parentId: 'P', isAttached: 0, ...quick, position: 2 }));
    await check.answer(makeItem('S', { parentId: 'P', isAttached: 0, ...quick, status: 'done', completedAt: 9 }));

    expect(result.current.management.placements.has('S')).toBe(false);
    expect(result.current.management.items.find(i => i.id === 'S')).toMatchObject({
      parentId: 'P',
      isAttached: 0,
      status: 'done',
      trackingMode: 'quick',
    });
    expect(drawnS()).toEqual({ done: ['S', 'D'], underP: [], box: checked });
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

// A Quick Card's drop that makes it Workflow, drawn as it lands from the release, and a re-drag before its
// answer (wiki board-drag-interaction §10). Merged column a covers the first workphase, todo, and doing, and
// holds T1 and the Free Active Q, saved as Quick, with no workphase; column b covers review and holds R1; and
// the Backlog and Done lists sit beside them, over the board's own item state and write tracker.
describe('useBoardDnd: the Tracking choice a drop leaves', () => {
  const quick = { trackingMode: 'quick' as const, workphaseId: null };
  const ITEMS = [
    makeItem('T1', { workphaseId: 'todo', position: 1 }),
    makeItem('Q', { ...quick, position: 2 }),
    makeItem('R1', { workphaseId: 'review', position: 3 }),
  ];
  const at = (x: number) => rect(x, 0, 100, 400);
  const point = (x: number) => ({ x: x + 50, y: 200 });
  const [inA, inB, inBacklog, inDone] = [point(0), point(200), point(400), point(600)];
  const between = { x: 150, y: 200 };
  const unchecked = { checked: false, canChange: true, sets: 'done' };
  const checked = { checked: true, canChange: true, sets: 'active' };
  let container: HTMLElement;

  beforeEach(() => {
    vi.mocked(moveItem).mockReset();
    container = document.createElement('div');
    container.append(
      regionEl(columnRegionKey('a'), at(0)),
      regionEl(columnRegionKey('b'), at(200)),
      regionEl(statusRegionKey('backlog'), at(400)),
      regionEl(statusRegionKey('done'), at(600)),
    );
    document.body.append(container);
  });
  afterEach(() => container.remove());

  // The board with Q's drag begun where `from` is, popped out to the board and carried to `to`.
  function carryQ(from: { x: number; y: number }, to: { x: number; y: number }, mounted?: ReturnType<typeof board>) {
    const { result } = mounted ?? board();
    act(() => result.current.dnd.handleDragStart(pickupOf('Q', from)));
    pointerTo(between);
    pointerTo(to);
    return result;
  }
  function board() {
    return overBoardState(ITEMS, {
      board: boardWithCap(4, [column('a', ['todo', 'doing']), column('b', ['review'])]),
      tuning: ZERO_CLOCKS,
      rootRef: { current: container },
    });
  }
  const release = (result: ReturnType<typeof carryQ>) =>
    act(() => {
      void result.current.dnd.handleDragEnd(releaseOf('Q'));
    });
  const qAnswer = (overrides: Partial<Item>) => makeItem('Q', { position: 2, ...overrides });

  it('DRAG-6.44: draws a Quick Card dropped on a later workphase without its box from the release, and once its answer lands', async () => {
    const mounted = board();
    const result = carryQ(inA, inB, mounted);
    expect(result.current.checkOf('Q')).toBeUndefined();
    const drop = heldMove();

    release(result);

    expect(moveItem).toHaveBeenCalledExactlyOnceWith('Q', { workphaseId: 'review' });
    expect(result.current.management.placements.get('Q')).toMatchObject({
      workphaseId: 'review',
      trackingMode: 'workflow',
    });
    expect(result.current.checkOf('Q')).toBeUndefined();

    await drop.answer(qAnswer({ workphaseId: 'review', trackingMode: 'workflow' }));

    expect(result.current.management.placements.has('Q')).toBe(false);
    expect(result.current.checkOf('Q')).toBeUndefined();
  });

  it('DRAG-6.44: starts a re-drag before that answer from Workflow, its copies with no box anywhere, and keeps it on the release’s marker', async () => {
    const mounted = board();
    const first = carryQ(inA, inB, mounted);
    const drop = heldMove();
    release(first);

    const result = carryQ(inB, inBacklog, mounted);
    expect(result.current.dnd.session?.activeItem.trackingMode).toBe('workflow');
    expect(result.current.checkOf('Q')).toBeUndefined();
    pointerTo(inA);
    expect(result.current.checkOf('Q')).toBeUndefined();
    pointerTo(inDone);
    expect(result.current.management.placements.get('Q')).toMatchObject({ status: 'done' });
    expect(result.current.checkOf('Q')).toBeUndefined();
    const redrop = heldMove();

    release(result);

    expect(moveItem).toHaveBeenLastCalledWith('Q', { status: 'done' });
    expect(result.current.management.placements.get('Q')).toMatchObject({ status: 'done', trackingMode: 'workflow' });
    expect(result.current.checkOf('Q')).toBeUndefined();

    await drop.answer(qAnswer({ workphaseId: 'review', trackingMode: 'workflow' }));
    expect(result.current.checkOf('Q')).toBeUndefined();

    await redrop.answer(qAnswer({ status: 'done', workphaseId: null, trackingMode: 'workflow', completedAt: 9 }));
    expect(result.current.management.placements.has('Q')).toBe(false);
    expect(result.current.checkOf('Q')).toBeUndefined();
  });

  it('DRAG-6.44: draws a Quick Card dropped on the Done or the Backlog column with its box from the release, checked on Done', async () => {
    const onDone = carryQ(inA, inDone);
    const done = heldMove();
    release(onDone);
    expect(onDone.current.management.getStatusItems('done').map(i => i.id)).toEqual(['Q']);
    expect(onDone.current.checkOf('Q')).toEqual(checked);
    await done.answer(qAnswer({ ...quick, status: 'done', completedAt: 9 }));
    expect(onDone.current.checkOf('Q')).toEqual(checked);

    const onBacklog = carryQ(inA, inBacklog);
    heldMove();
    release(onBacklog);
    expect(onBacklog.current.management.getStatusItems('backlog').map(i => i.id)).toEqual(['Q']);
    expect(onBacklog.current.checkOf('Q')).toEqual(unchecked);
  });
});
