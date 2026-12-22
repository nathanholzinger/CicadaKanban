import { describe, it, expect } from 'vitest';
import { carriedItem, freeOrigin } from '../../test/dragFixtures';
import { makeItem } from '../../test/itemFixture';
import { workedList, workedResponse } from '../../test/reindexFixtures';
import type { MoveItemInput } from '../../api/items';
import { sendItemMove, toRequest } from './dragRequest';
import type { Item } from '../../types';
import {
  NO_PLACEMENTS,
  effectiveStatusReader,
  getAttachedChildrenFrom,
  getWorkphaseItemsFrom,
  type Placement,
} from './itemListOps';
import type { ItemWriteTracker } from './useItemManagement';
import {
  EMPTY_ITEM_LIST_STATE,
  completeItemWrite,
  findInversion,
  freeItemOrder,
  withPlacement,
} from './itemWriteReconciliation';

const item = makeItem;
const placements = (entries: Array<[string, Placement]>) => new Map(entries);

describe('freeItemOrder / findInversion', () => {
  it('orders Free positioned items board-wide, with placements layered on; Stubs and unpositioned items make no claim', () => {
    const items = [
      item('A', { position: 1 }),
      item('B', { workphaseId: 'doing', position: 2 }),
      item('stub', { parentId: 'A', position: 0 }),
      item('done', { position: null }),
      item('X', { position: 9 }),
    ];
    expect(freeItemOrder(items, new Map())).toEqual(['A', 'B', 'X']);
    expect(freeItemOrder(items, placements([['X', { slot: { anchorId: 'A', side: 'after' } }]]))).toEqual([
      'A',
      'X',
      'B',
    ]);
  });

  it('leaves out an item drawn Done, though its row still holds a position', () => {
    const items = [
      item('A', { position: 1 }),
      item('D', { status: 'done', workphaseId: null, position: 5 }),
      item('B', { position: 9 }),
    ];
    // No item write the API takes, and no migration, leaves a Free Done row a position; one that holds one
    // anyway is still left out.
    expect(freeItemOrder(items, new Map())).toEqual(['A', 'B']);
    // Reopened by a write still in flight, it is drawn Active and counts again.
    const reopened = placements([['D', { status: 'active', workphaseId: 'todo', slot: 'existing' }]]);
    expect(freeItemOrder(items, reopened)).toEqual(['A', 'D', 'B']);
    // And dropped into Done by one, an Active item leaves the order.
    const finishing = placements([['A', { status: 'done', slot: 'existing' }]]);
    expect(freeItemOrder(items, finishing)).toEqual(['B']);
    // Detached into Done by one, a Stub stays out of the order, its sibling position with it.
    const stub = item('S', { parentId: 'A', position: 2 });
    const detachingToDone = placements([['S', { parentId: null, status: 'done', slot: 'existing' }]]);
    expect(freeItemOrder([...items, stub], detachingToDone)).toEqual(['A', 'B']);
  });

  it('finds nothing when the sequences agree over their shared ids', () => {
    expect(findInversion(['A', 'X', 'B'], ['A', 'X', 'B'])).toBeNull();
    expect(findInversion(['A', 'X', 'B'], ['A', 'B'])).toBeNull(); // X left the positioned set
  });

  it('reports the expected vs actual sequence when they differ', () => {
    expect(findInversion(['A', 'X', 'B'], ['A', 'B', 'X'])).toEqual({
      expected: ['A', 'X', 'B'],
      actual: ['A', 'B', 'X'],
    });
  });
});

// The reconciliation step, in order: the response's rows applied, then the placement
// cleared and the order checked.
describe('completeItemWrite', () => {
  // The exact object `writes.begin` would have stashed for this write —
  // `completeItemWrite` only clears the placement and checks the order when
  // the item's current placement is still this same object, by reference.
  const xPlacement: Placement = { slot: { anchorId: 'A', side: 'after' } };
  const pending = () => withPlacement({ ...EMPTY_ITEM_LIST_STATE, items: workedList() }, 'X', xPlacement);

  it('TC-5a.2: applies the reindex first, so the list reads A, X, C, E after the response, with X unmarked', () => {
    const next = completeItemWrite(pending(), workedResponse, xPlacement);
    expect(freeItemOrder(next.items, next.placements)).toEqual(['A', 'X', 'C', 'E']);
    expect(next.placements.has('X')).toBe(false);
  });

  it('DRAG-6.4: a response that sorts the item after E is shown as the server saved it, never adjusted to the preview', () => {
    // The server put X after E — not where the preview drew it.
    const next = completeItemWrite(pending(), item('X', { position: 1.9 }), xPlacement);
    expect(freeItemOrder(next.items, next.placements)).toEqual(['A', 'C', 'E', 'X']);
    expect(next.items.find(i => i.id === 'X')!.position).toBe(1.9);
    expect(next.placements.has('X')).toBe(false);
  });

  it('leaves other pending placements alone', () => {
    const state = withPlacement(pending(), 'C', { slot: 'last' });
    const next = completeItemWrite(state, item('X', { position: 1.2 }), xPlacement);
    expect(next.placements.has('C')).toBe(true);
    expect(next.placements.has('X')).toBe(false);
  });

  // A response landing while the item is being re-dragged (its placement
  // now the live ghost, not this write's marker) must not clear that ghost —
  // this write isn't the one that owns the current placement.
  it("DRAG-6.9: a response for a write whose placement has since been replaced (a re-drag's ghost, or a different write) applies the rows but leaves the current placement alone", () => {
    const liveGhost: Placement = { slot: 'first' };
    const state = withPlacement(pending(), 'X', liveGhost);
    const next = completeItemWrite(state, item('X', { position: 1.9 }), xPlacement);
    expect(next.items.find(i => i.id === 'X')!.position).toBe(1.9);
    expect(next.placements.get('X')).toBe(liveGhost);
  });
});

// A write answers with the row it wrote alone, and the board folds in that row alone: an Attached item
// holds no workphase and reads its parent's status on every read (wiki item-status §5), so the loaded copies
// of a written item's attached descendants stay as the last read gave them.
describe('completeItemWrite: the written row alone', () => {
  // P holds C (attached), which holds G (attached), and F (detached), which holds FG (attached). Y is apart.
  const branch = () => [
    item('P', { workphaseId: 'todo' }),
    item('C', { parentId: 'P', workphaseId: null }),
    item('G', { parentId: 'C', workphaseId: null }),
    item('F', { parentId: 'P', isAttached: 0, workphaseId: 'todo' }),
    item('FG', { parentId: 'F', workphaseId: null }),
    item('Y', { workphaseId: 'todo' }),
  ];

  it('moves no attached descendant of an item whose workphase the write changed', () => {
    const next = completeItemWrite({ ...EMPTY_ITEM_LIST_STATE, items: branch() }, item('P', { workphaseId: 'doing' }));

    expect(Object.fromEntries(next.items.map(i => [i.id, i.workphaseId]))).toEqual({
      P: 'doing',
      C: null,
      G: null,
      F: 'todo',
      FG: null,
      Y: 'todo',
    });
  });

  it('leaves the descendants’ status as the last read gave it when the write changed the parent’s', () => {
    const next = completeItemWrite(
      { ...EMPTY_ITEM_LIST_STATE, items: branch() },
      item('P', { workphaseId: null, status: 'done' }),
    );

    expect(next.items.find(i => i.id === 'P')).toMatchObject({ status: 'done', effectiveStatus: 'done' });
    expect(next.items.find(i => i.id === 'C')).toMatchObject({ status: 'active', effectiveStatus: 'active' });
  });
});

// The board draws a Stub by the statuses it holds (`itemListOps.ts::effectiveStatusReader`), so an answer
// for a parent changes its Stubs' look with no reload, and an answer for a Stub, which carries the
// `effectiveStatus` the server worked out then, can't put an older one back.
describe('completeItemWrite: the effective status the Stubs are drawn by', () => {
  const drawn = (state: { items: Item[] }, ids: string[]) => {
    const read = effectiveStatusReader(state.items, NO_PLACEMENTS);
    return Object.fromEntries(ids.map(id => [id, read(id)]));
  };

  it('ATT-1.25: a parent’s status write shows on its Stubs when its answer lands', () => {
    // P is Active, with Stub C, own Active, and C1, own Backlog, and C2, own Done, under C.
    const start = {
      ...EMPTY_ITEM_LIST_STATE,
      items: [
        item('P'),
        item('C', { parentId: 'P', workphaseId: null }),
        item('C1', { parentId: 'C', status: 'backlog', workphaseId: null }),
        item('C2', { parentId: 'C', status: 'done', workphaseId: null }),
      ],
    };
    // C's checkbox writes its status: the marker it leaves, then the answer, folded in as it lands.
    const checkedBy = (state: typeof start, status: 'done' | 'active', sent: number) => {
      const marker: Placement = { slot: 'existing', status };
      const pending = withPlacement(state, 'C', marker);
      return completeItemWrite(
        pending,
        item('C', { parentId: 'P', status, workphaseId: null }),
        marker,
        undefined,
        sent,
      );
    };

    const done = checkedBy(start, 'done', 1);
    expect(done.placements.size).toBe(0);
    expect(drawn(done, ['C', 'C1', 'C2'])).toEqual({ C: 'done', C1: 'done', C2: 'done' });

    const reopened = checkedBy(done, 'active', 2);
    expect(drawn(reopened, ['C', 'C1', 'C2'])).toEqual({ C: 'active', C1: 'active', C2: 'done' });
    // Neither write changed C1 or C2.
    expect(reopened.items.filter(i => i.id !== 'C')).toEqual(start.items.filter(i => i.id !== 'C'));
  });

  // P holds C then S, and G under C. Write 1 reorders C after S, and its answer carries the `effectiveStatus` C
  // read then; write 2 sets P's status. Both are saved in that order, and their answers land in either.
  describe('ATT-1.26: an older answer for a Stub can’t undo the look a later parent status write gives it', () => {
    const tree = (pStatus: 'active' | 'done') => ({
      ...EMPTY_ITEM_LIST_STATE,
      items: [
        item('P', { status: pStatus, workphaseId: pStatus === 'done' ? null : 'todo' }),
        item('C', { parentId: 'P', workphaseId: null, position: 1, effectiveStatus: pStatus }),
        item('S', { parentId: 'P', workphaseId: null, position: 2, effectiveStatus: pStatus }),
        item('G', { parentId: 'C', workphaseId: null, position: 1, effectiveStatus: pStatus }),
      ],
    });
    const cases = [
      { from: 'active', to: 'done', carried: 'active' },
      { from: 'done', to: 'active', carried: 'done' },
    ] as const;

    it.each(cases)('with P set from $from to $to, C’s answer carrying $carried', ({ from, to, carried }) => {
      const reordered = item('C', { parentId: 'P', workphaseId: null, position: 3, effectiveStatus: carried });
      const pAnswer = item('P', { status: to, workphaseId: to === 'done' ? null : 'todo' });
      const orders = [
        [
          [pAnswer, 2],
          [reordered, 1],
        ],
        [
          [reordered, 1],
          [pAnswer, 2],
        ],
      ] as const;

      for (const order of orders) {
        const end = order.reduce(
          (state, [answer, sent]) => completeItemWrite(state, answer, undefined, undefined, sent),
          tree(from),
        );

        // Done, P is in the Done column with no workphase; Active, it's in `todo`'s column.
        expect(end.items.find(i => i.id === 'P')).toMatchObject({
          status: to,
          workphaseId: to === 'done' ? null : 'todo',
        });
        expect(getAttachedChildrenFrom(end.items, 'P').map(i => i.id)).toEqual(['S', 'C']);
        expect(getAttachedChildrenFrom(end.items, 'C').map(i => i.id)).toEqual(['G']);
        expect(drawn(end, ['C', 'G', 'S'])).toEqual({ C: to, G: to, S: to });
      }
    });
  });
});

// Which write last set each row's status, workphase and tracking, by the number it was sent with. An answer
// for write `sent` leaves the status, workphase and tracking of a row that a later-sent write set.
describe('completeItemWrite: status, workphase and tracking currency', () => {
  const list = () => [item('P', { workphaseId: 'todo' }), item('C', { parentId: 'P', workphaseId: null })];
  const setBy = (state: { placedBy: ReadonlyMap<string, number> }) => Object.fromEntries(state.placedBy);
  const placed = (items: readonly { id: string; status: string; workphaseId: string | null }[], id: string) => {
    const row = items.find(i => i.id === id)!;
    return [row.status, row.workphaseId];
  };

  it('records the written row as the write’s when its workphase changed, and no other row', () => {
    const next = completeItemWrite(
      { ...EMPTY_ITEM_LIST_STATE, items: list() },
      item('P', { workphaseId: 'doing' }),
      undefined,
      undefined,
      2,
    );

    expect(setBy(next)).toEqual({ P: 2 });
  });

  it('records the written row when its status changed, and the workphase it clears with it', () => {
    const next = completeItemWrite(
      { ...EMPTY_ITEM_LIST_STATE, items: list() },
      item('P', { workphaseId: null, status: 'backlog' }),
      undefined,
      undefined,
      2,
    );

    expect(setBy(next)).toEqual({ P: 2 });
    expect(placed(next.items, 'P')).toEqual(['backlog', null]);
  });

  it('records nothing for an answer that carries the status and workphase the row already holds', () => {
    const next = completeItemWrite(
      { ...EMPTY_ITEM_LIST_STATE, items: list() },
      item('P', { workphaseId: 'todo', position: 3 }),
      undefined,
      undefined,
      2,
    );

    expect(setBy(next)).toEqual({});
  });

  it('records the written row when only its tracking changed', () => {
    const next = completeItemWrite(
      { ...EMPTY_ITEM_LIST_STATE, items: [item('B', { status: 'backlog', workphaseId: null })] },
      item('B', { status: 'backlog', workphaseId: null, trackingMode: 'quick' }),
      undefined,
      undefined,
      2,
    );

    expect(setBy(next)).toEqual({ B: 2 });
  });

  it('records nothing for an answer with no number', () => {
    const next = completeItemWrite({ ...EMPTY_ITEM_LIST_STATE, items: list() }, item('P', { workphaseId: 'doing' }));

    expect(setBy(next)).toEqual({});
    expect(placed(next.items, 'P')).toEqual(['active', 'doing']);
  });

  describe('an older answer for a row a later-sent write set', () => {
    // P's move to Done, sent second, is answered first: P holds Done and no workphase, set by write 2.
    const afterMove = () =>
      completeItemWrite(
        { ...EMPTY_ITEM_LIST_STATE, items: list() },
        item('P', { workphaseId: null, status: 'done' }),
        undefined,
        undefined,
        2,
      );

    it('keeps the row’s completion with its status, since the Done list is ordered by it', () => {
      const done = completeItemWrite(
        { ...EMPTY_ITEM_LIST_STATE, items: list() },
        item('P', { workphaseId: null, status: 'done', completedAt: 50 }),
        undefined,
        undefined,
        2,
      );
      const next = completeItemWrite(
        done,
        item('P', { workphaseId: 'todo', completedAt: null }),
        undefined,
        undefined,
        1,
      );

      expect(next.items.find(i => i.id === 'P')).toMatchObject({ status: 'done', completedAt: 50 });
    });

    it('keeps the row’s status and workphase, taking the rest of the answer', () => {
      const next = completeItemWrite(
        afterMove(),
        item('P', { workphaseId: 'todo', title: 'Reordered' }),
        undefined,
        undefined,
        1,
      );

      expect(placed(next.items, 'P')).toEqual(['done', null]);
      expect(next.items.find(i => i.id === 'P')).toMatchObject({ title: 'Reordered', effectiveStatus: 'done' });
      expect(setBy(next)).toEqual({ P: 2 });
    });

    it('keeps the row’s tracking with its workphase, since the tracking decides the list it’s drawn in', () => {
      // P's change to Quick, numbered second, is answered first: P holds no workphase, saved as Quick.
      const quick = completeItemWrite(
        { ...EMPTY_ITEM_LIST_STATE, items: list() },
        item('P', { workphaseId: null, trackingMode: 'quick' }),
        undefined,
        undefined,
        2,
      );
      const next = completeItemWrite(quick, item('P', { workphaseId: 'doing' }), undefined, undefined, 1);

      expect(next.items.find(i => i.id === 'P')).toMatchObject({ workphaseId: null, trackingMode: 'quick' });
    });

    it('is applied in full when no later-sent write set the row', () => {
      const next = completeItemWrite(
        afterMove(),
        item('P', { workphaseId: 'review', status: 'active' }),
        undefined,
        undefined,
        3,
      );

      expect(placed(next.items, 'P')).toEqual(['active', 'review']);
      expect(setBy(next)).toEqual({ P: 3 });
    });
  });
});

// The preview against the responses: what the list reads before a write
// lands, and after it's folded in.
describe('the preview through its responses', () => {
  const todoList = (state: typeof EMPTY_ITEM_LIST_STATE) =>
    getWorkphaseItemsFrom(state.items, 'todo', 'todo', undefined, state.placements).map(i => i.id);

  it("TC-2.28: under a narrow view, the server's answer sorts into the order the preview drew", () => {
    // The client holds A, C and E. The true order also has B at 2 and D at 4, unseen here.
    const view = () => [
      item('A', { position: 1 }),
      item('C', { position: 3 }),
      item('E', { position: 5 }),
      item('X', { position: 9 }),
    ];
    const cases: Array<[Placement, number]> = [
      [{ slot: { anchorId: 'A', side: 'after' } }, 1.5], // between A and the unseen B
      [{ slot: { anchorId: 'C', side: 'before' } }, 2.5], // between the unseen B and C
    ];
    for (const [placement, resolved] of cases) {
      const state = withPlacement({ ...EMPTY_ITEM_LIST_STATE, items: view() }, 'X', placement);
      expect(todoList(state)).toEqual(['A', 'X', 'C', 'E']);
      const next = completeItemWrite(state, item('X', { position: resolved }), placement);
      expect(todoList(next)).toEqual(['A', 'X', 'C', 'E']);
    }
  });

  it("DRAG-6.1, TC-2.28: a top or bottom band drop is marked pending as the anchor it sends, so the board draws the same order before the server's answer and after it", async () => {
    // Positions run across the workphases: Todo holds A and C, Doing holds B.
    const items = () => [
      item('A', { workphaseId: 'todo', position: 1 }),
      item('B', { workphaseId: 'doing', position: 2 }),
      item('C', { workphaseId: 'todo', position: 3 }),
      item('X', { workphaseId: 'todo', position: 4 }),
    ];
    const origin = freeOrigin('todo');
    // X popped out of Todo and released in Doing's band, whose list holds only B.
    const cases: Array<[string, Placement, number, string[]]> = [
      ['top', { workphaseId: 'doing', slot: 'first' }, 1.5, ['A', 'X', 'B', 'C']], // before B
      ['bottom', { workphaseId: 'doing', slot: 'last' }, 2.5, ['A', 'B', 'X', 'C']], // after B
    ];
    for (const [band, ghost, resolved, order] of cases) {
      const response = item('X', { workphaseId: 'doing', position: resolved });
      const request = toRequest(carriedItem('todo'), origin, ghost, [{ id: 'B' }])!;
      // The marker the send block records for the write, as the board would hold it.
      let marker: Placement | null = null;
      const writes: ItemWriteTracker = {
        begin: (_id, pending) => {
          marker = pending;
          return 1;
        },
        complete: () => ({ applied: true, needsResync: false }),
        fail: () => {},
        isPending: () => true,
      };
      const moveItem = async () => response;
      await sendItemMove(moveItem, 'X', request, ghost, writes, () => {});

      const state = withPlacement({ ...EMPTY_ITEM_LIST_STATE, items: items() }, 'X', marker);
      // While the write is pending, X is drawn at the anchor the request carries, and no position
      // is given to it to get there.
      expect(freeItemOrder(state.items, state.placements), band).toEqual(order);
      expect(state.items.find(i => i.id === 'X')!.position, band).toBe(4);
      const next = completeItemWrite(state, response, marker);
      expect(freeItemOrder(next.items, next.placements), band).toEqual(order);
    }
  });

  // The case's own column, A, C and E, with X carried in from Doing: a drop beside A, and a release in the top
  // and the bottom band. What the board draws is read as the request leaves, before any answer.
  it('DRAG-6.1: in a column of A, C and E, a drop beside A is drawn A, X, C, E before the request leaves, and the top and bottom bands send before A and after E', async () => {
    const items = () => [
      item('A', { workphaseId: 'todo', position: 1 }),
      item('C', { workphaseId: 'todo', position: 3 }),
      item('E', { workphaseId: 'todo', position: 5 }),
      item('X', { workphaseId: 'doing', position: 9 }),
    ];
    const origin = freeOrigin('doing');
    const column = [{ id: 'A' }, { id: 'C' }, { id: 'E' }];
    type Anchor = { anchorId: string; side: 'before' | 'after' };
    const cases: Array<[string, Placement, Anchor, number, string[]]> = [
      [
        'beside A',
        { workphaseId: 'todo', slot: { anchorId: 'A', side: 'after' } },
        { anchorId: 'A', side: 'after' },
        2,
        ['A', 'X', 'C', 'E'],
      ],
      [
        'top band',
        { workphaseId: 'todo', slot: 'first' },
        { anchorId: 'A', side: 'before' },
        0.5,
        ['X', 'A', 'C', 'E'],
      ],
      ['bottom band', { workphaseId: 'todo', slot: 'last' }, { anchorId: 'E', side: 'after' }, 6, ['A', 'C', 'E', 'X']],
    ];
    for (const [drop, ghost, anchor, resolved, order] of cases) {
      const response = item('X', { workphaseId: 'todo', position: resolved });
      const request = toRequest(carriedItem('doing'), origin, ghost, column)!;
      // The marker the send block records for the write, as the board would hold it.
      let marker: Placement | null = null;
      const writes: ItemWriteTracker = {
        begin: (_id, pending) => {
          marker = pending;
          return 1;
        },
        complete: () => ({ applied: true, needsResync: false }),
        fail: () => {},
        isPending: () => true,
      };
      const sent: MoveItemInput[] = [];
      let drawn: string[] = [];
      let position: number | null | undefined;
      const moveItem = async (_id: string, data: MoveItemInput) => {
        sent.push(data);
        const state = withPlacement({ ...EMPTY_ITEM_LIST_STATE, items: items() }, 'X', marker);
        drawn = freeItemOrder(state.items, state.placements);
        position = state.items.find(i => i.id === 'X')!.position;
        return response;
      };
      await sendItemMove(moveItem, 'X', request, ghost, writes, () => {});

      // The request carries the workphase and the anchor, the board drew that same anchor as it left, and no
      // position was given to X to get there.
      expect(sent, drop).toEqual([{ workphaseId: 'todo', ...anchor }]);
      expect(drawn, drop).toEqual(order);
      expect(position, drop).toBe(9);
      // Once the answer is applied, the picture is the one already drawn.
      const pendingState = withPlacement({ ...EMPTY_ITEM_LIST_STATE, items: items() }, 'X', marker);
      const next = completeItemWrite(pendingState, response, marker);
      expect(freeItemOrder(next.items, next.placements), drop).toEqual(order);
    }
  });

  it('TC-2.29: an item placed after a still-pending one stays right after it once both responses land', () => {
    const yPlacement: Placement = { slot: { anchorId: 'A', side: 'after' } };
    const xPlacement: Placement = { slot: { anchorId: 'Y', side: 'after' } };
    let state = withPlacement(
      {
        ...EMPTY_ITEM_LIST_STATE,
        items: [
          item('A', { position: 1 }),
          item('C', { position: 3 }),
          item('E', { position: 5 }),
          item('Y', { position: 8 }),
          item('X', { position: 9 }),
        ],
      },
      'Y',
      yPlacement,
    );
    state = withPlacement(state, 'X', xPlacement);
    expect(todoList(state)).toEqual(['A', 'Y', 'X', 'C', 'E']);

    // Y lands first, between A and C. X, still pending, follows it there.
    state = completeItemWrite(state, item('Y', { position: 2 }), yPlacement);
    expect(todoList(state)).toEqual(['A', 'Y', 'X', 'C', 'E']);
    // X's own write resolved after Y's new position.
    state = completeItemWrite(state, item('X', { position: 2.5 }), xPlacement);
    expect(todoList(state)).toEqual(['A', 'Y', 'X', 'C', 'E']);
  });

  it("TC-2.30, DRAG-6.2: a pending item keeps its position and its place when another item's response re-sorts the list", () => {
    // X is moving into this workphase, with its position left as it was.
    const xPlacement: Placement = { workphaseId: 'todo', slot: 'existing' };
    let state = withPlacement(
      {
        ...EMPTY_ITEM_LIST_STATE,
        items: [
          item('A', { position: 1 }),
          item('C', { position: 3 }),
          item('E', { position: 5 }),
          item('X', { workphaseId: 'doing', position: 4 }),
        ],
      },
      'X',
      xPlacement,
    );
    expect(todoList(state)).toEqual(['A', 'C', 'X', 'E']);

    // E's own write lands, moving it to the front. X is still pending, after C.
    state = completeItemWrite(state, item('E', { position: 0.5 }));
    expect(todoList(state)).toEqual(['E', 'A', 'C', 'X']);
    expect(state.items.find(i => i.id === 'X')!.position).toBe(4);
    expect(state.placements.get('X')).toBe(xPlacement);
  });
});
