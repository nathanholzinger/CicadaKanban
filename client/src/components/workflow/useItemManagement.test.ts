// The board's item state through its write entry points: an answer that lands after a later-sent write's
// leaves the positions that write set, whichever item each write was for. The answers are applied by hand, in
// the order each test names, and the board's order is read through `getWorkphaseItems`.

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { Item } from '../../types';
import { createItem, type ItemWriteResponse } from '../../api/items';
import { makeItem } from '../../test/itemFixture';
import type { Placement } from './itemListOps';
import { useItemManagement } from './useItemManagement';

vi.mock('../../api/items');

// Active Free items in one workphase, X at 1, Y at 998 and Z at 999.
const START = () => [
  makeItem('X', { position: 1 }),
  makeItem('Y', { position: 998 }),
  makeItem('Z', { position: 999 }),
];

// The project the board is filtered to, none unless named, and its workflow's first workphase, `todo` unless
// named.
interface BoardOptions {
  filterProjectId?: string;
  firstWorkphaseId?: string | null;
}

function openBoard(items: Item[] = START(), options: BoardOptions = {}) {
  const { filterProjectId, firstWorkphaseId = 'todo' } = options;
  const hook = renderHook(() => useItemManagement('p1', filterProjectId, firstWorkphaseId));
  act(() => hook.result.current.replaceItems(items));
  const board = () => hook.result.current;
  // The ids the board lists in a workphase, `todo` unless named, in order.
  const order = (workphaseId = 'todo') =>
    board()
      .getWorkphaseItems(workphaseId)
      .map(item => item.id);
  const positions = () => Object.fromEntries(board().items.map(item => [item.id, item.position]));
  // A drag's write: sent now, with the placement a release leaves on the item, and answered when the test says.
  const sendMove = (id: string, pending: Placement | null = null) => {
    let seq = 0;
    act(() => {
      seq = board().writes.begin(id, pending);
    });
    return (response: ItemWriteResponse) =>
      act(() => {
        board().writes.complete(id, seq, response);
      });
  };
  return { board, order, positions, sendMove };
}

const withPairs = (item: Item, ...pairs: Array<[string, number]>): ItemWriteResponse => ({
  ...item,
  reindexed: pairs.map(([id, position]) => ({ id, position })),
});

beforeEach(() => {
  vi.resetAllMocks();
});

describe('DRAG-6.29: answers for different items preserve positions set by the later write', () => {
  describe('given X moved after Z (Y = 1, Z = 2, X = 3 disclosed), then Y moved after X (Y = 4)', () => {
    const xAnswer = () => withPairs(makeItem('X', { position: 3 }), ['Y', 1], ['Z', 2], ['X', 3]);
    const yAnswer = () => makeItem('Y', { position: 4 });

    it('keeps Y at 4 when X’s older answer lands second, with Z = 2 and X = 3 applied: Z, X, Y', () => {
      const { order, positions, sendMove } = openBoard();
      const answerX = sendMove('X');
      const answerY = sendMove('Y');

      answerY(yAnswer());
      answerX(xAnswer());

      expect(positions()).toEqual({ X: 3, Y: 4, Z: 2 });
      expect(order()).toEqual(['Z', 'X', 'Y']);
    });

    it('ends the same when the answers land in the order the writes were sent', () => {
      const { order, positions, sendMove } = openBoard();
      const answerX = sendMove('X');
      const answerY = sendMove('Y');

      answerX(xAnswer());
      answerY(yAnswer());

      expect(positions()).toEqual({ X: 3, Y: 4, Z: 2 });
      expect(order()).toEqual(['Z', 'X', 'Y']);
    });
  });

  describe('given X saved between Y and Z (X = 998.5), then Y after Z (X = 1, Z = 2, Y = 3 disclosed)', () => {
    const xAnswer = () => makeItem('X', { position: 998.5 });
    const yAnswer = () => withPairs(makeItem('Y', { position: 3 }), ['X', 1], ['Z', 2], ['Y', 3]);

    it('keeps X at 1 when its older written row lands second: X, Z, Y', () => {
      const { order, positions, sendMove } = openBoard();
      const answerX = sendMove('X');
      const answerY = sendMove('Y');

      answerY(yAnswer());
      answerX(xAnswer());

      expect(positions()).toEqual({ X: 1, Y: 3, Z: 2 });
      expect(order()).toEqual(['X', 'Z', 'Y']);
    });

    it('ends the same when the answers land in the order the writes were sent', () => {
      const { order, positions, sendMove } = openBoard();
      const answerX = sendMove('X');
      const answerY = sendMove('Y');

      answerX(xAnswer());
      answerY(yAnswer());

      expect(positions()).toEqual({ X: 1, Y: 3, Z: 2 });
      expect(order()).toEqual(['X', 'Z', 'Y']);
    });
  });

  it('takes the rest of an older answer: its own row’s other fields, though not its position', () => {
    const { board, sendMove } = openBoard();
    const answerX = sendMove('X');
    const answerY = sendMove('Y');

    answerY(withPairs(makeItem('Y', { position: 4 }), ['X', 2], ['Y', 4]));
    answerX(makeItem('X', { position: 3, title: 'Saved by the older write' }));

    expect(board().items.find(item => item.id === 'X')).toMatchObject({
      position: 2,
      title: 'Saved by the older write',
    });
  });

  describe('an inline create', () => {
    // N is created at the end, which reindexes every row; Y is then moved after N.
    const nAnswer = () => withPairs(makeItem('N', { position: 4 }), ['X', 1], ['Y', 2], ['Z', 3], ['N', 4]);
    const yAnswer = () => makeItem('Y', { position: 5 });

    async function createThenMove(landing: 'create-last' | 'create-first') {
      const board = openBoard();
      let answerCreate!: (response: ItemWriteResponse) => void;
      vi.mocked(createItem).mockReturnValueOnce(new Promise(resolve => (answerCreate = resolve)));
      let created!: Promise<void>;
      act(() => {
        created = board.board().handleCreateItem('todo', 'New', null, false);
      });
      const answerY = board.sendMove('Y');

      if (landing === 'create-last') {
        answerY(yAnswer());
        await act(async () => {
          answerCreate(nAnswer());
          await created;
        });
      } else {
        await act(async () => {
          answerCreate(nAnswer());
          await created;
        });
        answerY(yAnswer());
      }
      return board;
    }

    it('leaves the position of a row a later-sent drag set, when its answer lands after the drag’s', async () => {
      const { order, positions } = await createThenMove('create-last');

      expect(positions()).toEqual({ X: 1, Y: 5, Z: 3, N: 4 });
      expect(order()).toEqual(['X', 'Z', 'N', 'Y']);
    });

    it('ends the same when the answers land in the order the writes were sent', async () => {
      const { order, positions } = await createThenMove('create-first');

      expect(positions()).toEqual({ X: 1, Y: 5, Z: 3, N: 4 });
      expect(order()).toEqual(['X', 'Z', 'N', 'Y']);
    });
  });

  describe('an answer the Sheet passes up', () => {
    it('is the latest write: a drag sent before it, answered after, leaves what it set', () => {
      const { order, positions, board, sendMove } = openBoard();
      const answerX = sendMove('X');

      // The Sheet's edit of Y lands first and sets Y at 4.
      act(() => board().handleItemUpdated(makeItem('Y', { position: 4 })));
      answerX(withPairs(makeItem('X', { position: 3 }), ['Y', 1], ['Z', 2], ['X', 3]));

      expect(positions()).toEqual({ X: 3, Y: 4, Z: 2 });
      expect(order()).toEqual(['Z', 'X', 'Y']);
    });

    it('holds a child the Sheet created to the same rule', () => {
      const { positions, board, sendMove } = openBoard();
      const answerX = sendMove('X');

      act(() => board().handleChildCreated(withPairs(makeItem('N', { parentId: 'Z' }), ['Y', 2])));
      answerX(withPairs(makeItem('X', { position: 3 }), ['Y', 1], ['Z', 2], ['X', 3]));

      expect(positions()).toMatchObject({ X: 3, Y: 2, Z: 2 });
    });

    it('applies a drag’s answer in full when no Sheet write came after it', () => {
      const { positions, board, sendMove } = openBoard();
      act(() => board().handleItemUpdated(makeItem('Y', { position: 4 })));
      const answerX = sendMove('X');

      answerX(withPairs(makeItem('X', { position: 3 }), ['Y', 1], ['Z', 2], ['X', 3]));

      expect(positions()).toEqual({ X: 3, Y: 1, Z: 2 });
    });
  });
});

// The board's load asks how many item answers have been applied, to read again when one landed during a read.
describe('answersApplied', () => {
  it('counts an answer applied to the list: a drag’s, an inline create’s, the Sheet’s and a delete', async () => {
    const { board, sendMove } = openBoard();
    expect(board().answersApplied()).toBe(0);

    sendMove('X')(makeItem('X', { position: 3 }));
    expect(board().answersApplied()).toBe(1);

    vi.mocked(createItem).mockResolvedValueOnce(makeItem('N', { position: 4 }));
    await act(async () => board().handleCreateItem('todo', 'New', null, false));
    expect(board().answersApplied()).toBe(2);

    act(() => board().handleItemUpdated(makeItem('Y', { title: 'Renamed' })));
    expect(board().answersApplied()).toBe(3);

    act(() => board().handleChildCreated(makeItem('C', { parentId: 'Z' })));
    expect(board().answersApplied()).toBe(4);

    act(() => board().handleItemDeleted('Z'));
    expect(board().answersApplied()).toBe(5);
  });

  it('counts neither an answer a later write for the same item superseded, nor a failed write, nor a create that failed', async () => {
    const { board } = openBoard();
    let first = 0;
    let second = 0;
    act(() => {
      first = board().writes.begin('X', null);
      second = board().writes.begin('X', null);
    });

    act(() => void board().writes.complete('X', first, makeItem('X', { position: 3 })));
    act(() => board().writes.fail('X', second));
    vi.mocked(createItem).mockRejectedValueOnce(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => board().handleCreateItem('todo', 'New', null, false));

    expect(board().answersApplied()).toBe(0);
  });

  it('is the same function across renders, so a load depending on it is not remade', () => {
    const { board } = openBoard();
    const first = board().answersApplied;

    act(() => board().previewPlacement('X', { slot: 'last' }));

    expect(board().answersApplied).toBe(first);
  });
});

// The Sheet numbers its answers as they land, so a write the board sent before one is the older.
describe('an answer the Sheet passes up, for a row’s status and workphase', () => {
  const family = () => [makeItem('P', { workphaseId: 'W1' }), makeItem('C', { parentId: 'P', workphaseId: null })];

  it('is the latest write: a move sent before it, answered after, leaves the status and workphase it set', () => {
    const { board, sendMove } = openBoard(family());
    const answerP = sendMove('P');

    // The Sheet's move of P to W2, and then to Done, lands first.
    act(() => board().handleItemUpdated(makeItem('P', { workphaseId: 'W2' })));
    act(() => board().handleItemUpdated(makeItem('P', { workphaseId: null, status: 'done' })));
    // P's older answer carries the status and workphase P held when it was sent.
    answerP(makeItem('P', { workphaseId: 'W1', position: 3 }));

    const placed = Object.fromEntries(board().items.map(item => [item.id, [item.status, item.workphaseId]]));
    expect(placed.P).toEqual(['done', null]);
  });

  it('moves no attached descendant: an Attached item reads its parent’s status on every read, not from a copy', () => {
    const { board } = openBoard(family());

    act(() => board().handleItemUpdated(makeItem('P', { workphaseId: 'W2' })));

    expect(board().items.find(item => item.id === 'C')).toMatchObject({ workphaseId: null, status: 'active' });
  });
});

// The Unsorted bucket's "needs attention" badge is Unsorted's own list read with no project filter
// (`hasUnknownWorkphaseItems`), so it counts a Free, Active item whose workphase is unknown, as the API's `needsAttention`
// does (wiki boards-columns-unsorted §10), and goes down when the list does, at the item's release. An Attached
// item is in no list of its own, so none of its fields raises it.
describe('filing an item out of Unknown workphase', () => {
  // P has no workphase, and nor do C under it and G under C.
  const unknownBranch = () => [
    makeItem('P', { workphaseId: null }),
    makeItem('C', { parentId: 'P', workphaseId: null }),
    makeItem('G', { parentId: 'C', workphaseId: null }),
  ];

  it('takes the badge down at P’s release, whatever its Attached descendants hold, and keeps it down once the answer lands', () => {
    const { board, sendMove } = openBoard(unknownBranch());
    const badge = () => board().hasUnknownWorkphaseItems(['todo']);
    expect(badge()).toBe(true);

    const answerP = sendMove('P', { status: 'active', workphaseId: 'todo', slot: 'append' });
    expect(badge()).toBe(false);

    answerP(makeItem('P', { workphaseId: 'todo' }));
    expect(badge()).toBe(false);
  });

  it('counts an unknown item of another project while the board is filtered to one, where the list leaves it out', () => {
    const { board } = openBoard([makeItem('O', { projectId: 'p2', workphaseId: null })], { filterProjectId: 'p1' });

    expect(board().hasUnknownWorkphaseItems(['todo'])).toBe(true);
    expect(board().getUnknownWorkphaseItems(['todo'])).toEqual([]);
  });
});

// The add form of the column covering the first workphase creates a Quick item: Active, saved as Quick, and with
// no workphase, which naming one with Quick would be refused for (wiki item-attachment §14).
describe('an inline create', () => {
  it('ATT-10.13: made Quick names Active and Quick and no workphase, and shows in the first workphase; made otherwise, names the column’s workphase', async () => {
    const { board, order } = openBoard();
    vi.mocked(createItem).mockResolvedValueOnce(
      makeItem('N', { trackingMode: 'quick', workphaseId: null, position: 1000 }),
    );
    await act(async () => board().handleCreateItem('todo', 'New', null, true));

    expect(createItem).toHaveBeenLastCalledWith({
      type: undefined,
      title: 'New',
      projectId: 'p1',
      status: 'active',
      trackingMode: 'quick',
    });
    expect(order()).toEqual(['X', 'Y', 'Z', 'N']);

    vi.mocked(createItem).mockResolvedValueOnce(makeItem('M', { position: 1001 }));
    await act(async () => board().handleCreateItem('todo', 'Next', null, false));
    expect(createItem).toHaveBeenLastCalledWith({
      type: undefined,
      title: 'Next',
      projectId: 'p1',
      workphaseId: 'todo',
    });
  });
});

// The badge's part that reads Unsorted's Active (no workphases) list, with no project filter, as the API's
// `needsAttention` counts it (wiki boards-columns-unsorted §10).
describe('the Active (no workphases) list and the badge', () => {
  it('counts an Active item of a workflow with no workphase, of another project too, until it is made Backlog', () => {
    const { board } = openBoard([makeItem('O', { projectId: 'p2', workphaseId: null })], {
      filterProjectId: 'p1',
      firstWorkphaseId: null,
    });
    expect(board().hasNoWorkphaseItems([])).toBe(true);
    expect(board().getNoWorkphaseItems([])).toEqual([]);

    act(() => board().handleItemUpdated(makeItem('O', { projectId: 'p2', status: 'backlog', workphaseId: null })));
    expect(board().hasNoWorkphaseItems([])).toBe(false);
  });
});

// The Sheet's Tracking control: once its answer lands, the board draws the item where its new tracking places it
// (wiki item-status §4.7), with no reload.
describe('a Tracking change the Sheet passes up', () => {
  it('STAT-11.6: made Quick, the item is drawn in the first workphase; made Workflow again, where the answer files it', () => {
    const { board, order } = openBoard([
      makeItem('T', { position: 1 }),
      makeItem('X', { workphaseId: 'doing', position: 2 }),
    ]);
    expect([order('todo'), order('doing')]).toEqual([['T'], ['X']]);
    const x = () => board().items.find(item => item.id === 'X');

    act(() => board().handleItemUpdated(makeItem('X', { trackingMode: 'quick', workphaseId: null, position: 2 })));
    expect([order('todo'), order('doing')]).toEqual([['T', 'X'], []]);
    expect(x()).toMatchObject({ trackingMode: 'quick', workphaseId: null });

    // The write names `trackingMode: workflow` alone, so its answer files X in the first workphase, where Quick
    // already drew it: the lists can't show the answer was applied, and X's own fields do.
    act(() => board().handleItemUpdated(makeItem('X', { trackingMode: 'workflow', workphaseId: 'todo', position: 2 })));
    expect([order('todo'), order('doing')]).toEqual([['T', 'X'], []]);
    expect(x()).toMatchObject({ trackingMode: 'workflow', workphaseId: 'todo' });
  });
});
