import { describe, it, expect } from 'vitest';
import { makeItem } from '../../test/itemFixture';
import { effectiveStatusReader, itemCheckReader } from './effectiveStatusReaders';
import { NO_PLACEMENTS, type Placement } from './itemListOps';

const item = makeItem;
const placements = (entries: Array<[string, Placement]>) => new Map(entries);

// The effective status each item is drawn by, from the statuses the board holds and the placements it
// draws, never the `effectiveStatus` a row carries.
describe('effectiveStatusReader', () => {
  const statuses = (read: (id: string) => string | undefined, ids: string[]) =>
    Object.fromEntries(ids.map(id => [id, read(id)]));

  it('ATT-1.24: reads Done for a Stub completed under an Active Card, below it, and under a Done Card, whatever its own; Active or Backlog otherwise', () => {
    const items = [
      item('A'),
      item('S1', { parentId: 'A', status: 'done' }),
      item('S2', { parentId: 'A' }),
      item('S1a', { parentId: 'S1' }),
      item('K', { status: 'backlog', workphaseId: null }),
      item('K1', { parentId: 'K' }),
      item('K2', { parentId: 'K', status: 'backlog' }),
      item('D', { status: 'done', workphaseId: null }),
      item('D1', { parentId: 'D', status: 'backlog' }),
      item('D2', { parentId: 'D' }),
    ];

    expect(statuses(effectiveStatusReader(items, NO_PLACEMENTS), ['S1', 'S1a', 'D1', 'D2', 'S2', 'K1', 'K2'])).toEqual({
      S1: 'done',
      S1a: 'done',
      D1: 'done',
      D2: 'done',
      S2: 'active',
      K1: 'active',
      K2: 'backlog',
    });
  });

  it('reads no row’s own `effectiveStatus`, and a Free item by the status it is drawn with', () => {
    const items = [
      item('P', { status: 'done', workphaseId: null, effectiveStatus: 'active' }),
      item('C', { parentId: 'P', effectiveStatus: 'active' }),
    ];

    expect(statuses(effectiveStatusReader(items, NO_PLACEMENTS), ['P', 'C', 'nobody'])).toEqual({
      P: 'done',
      C: 'done',
      nobody: undefined,
    });
  });

  it('ATT-1.27: before an answer, a previewed item counts with the status its preview shows', () => {
    const items = [
      item('P'),
      item('S1', { parentId: 'P' }),
      item('S2', { parentId: 'P', status: 'backlog' }),
      item('D', { status: 'done', workphaseId: null }),
      item('A'),
      item('V', { parentId: 'A' }),
      item('E', { status: 'done', workphaseId: null }),
      item('W', { parentId: 'E' }),
    ];
    const pending = placements([
      // P released on the Done column, V under D, and E in a workphase column's middle band.
      ['P', { status: 'done', slot: 'existing' }],
      ['V', { parentId: 'D', slot: 'last' }],
      ['E', { status: 'active', workphaseId: 'todo', slot: 'existing' }],
    ]);

    expect(statuses(effectiveStatusReader(items, pending), ['S1', 'S2', 'V', 'W'])).toEqual({
      S1: 'done',
      S2: 'done',
      V: 'done',
      W: 'active',
    });
  });

  // P is Done, with S (own Active) and T (own Done); A is Active, with V (own Active). Each placement is the
  // ghost's where the drag has it, and the carried copy reads as the ghost does.
  describe('DRAG-3.44: the carried Stub reads by where its ghost is', () => {
    const items = [
      item('P', { status: 'done', workphaseId: null }),
      item('S', { parentId: 'P' }),
      item('T', { parentId: 'P', status: 'done' }),
      item('A'),
      item('V', { parentId: 'A' }),
    ];
    const ghostAt = (id: string, placement: Placement) =>
      effectiveStatusReader(items, placements([[id, placement]]))(id);

    it('S reads Done in P’s section, and Active once its ghost is in A’s', () => {
      expect(ghostAt('S', { parentId: 'P', slot: 'existing' })).toBe('done');
      expect(ghostAt('S', { parentId: 'A', slot: 'last' })).toBe('active');
    });

    it('T reads Done in A’s section, by its own status', () => {
      expect(ghostAt('T', { parentId: 'A', slot: 'last' })).toBe('done');
    });

    it('V reads Active in A’s section, and Done once its ghost is in P’s', () => {
      expect(ghostAt('V', { parentId: 'A', slot: 'existing' })).toBe('active');
      expect(ghostAt('V', { parentId: 'P', slot: 'last' })).toBe('done');
    });
  });

  it('reads the carried item at a Card’s Descendants layer by the parent its projection resolves to, not its placement’s', () => {
    // In A's section, V's ghost is set one level in, under R, a Stub completed under the Active Card A.
    const items = [item('A'), item('R', { parentId: 'A', status: 'done' }), item('V', { parentId: 'A' })];
    const origin = placements([['V', { parentId: 'A', slot: 'existing' }]]);

    expect(effectiveStatusReader(items, origin)('V')).toBe('active');
    expect(effectiveStatusReader(items, origin, { id: 'V', parentId: 'R' })('V')).toBe('done');
  });

  it('reads the carried item by the status its pickup drew it by while its ghost’s placement names none', () => {
    // X, stored Active, was drawn Done at its pickup (a drop in the Done list still in flight), and its ghost
    // has replaced that marker: in the Active Card A's section, then back in a workphase column.
    const items = [item('A'), item('X')];
    const inA = placements([['X', { parentId: 'A', slot: 'last' }]]);
    const inColumn = placements([['X', { status: 'active', workphaseId: 'todo', slot: 'existing' }]]);

    expect(effectiveStatusReader(items, inA)('X')).toBe('active');
    expect(effectiveStatusReader(items, inA, { id: 'X', status: 'done' })('X')).toBe('done');
    expect(effectiveStatusReader(items, inA, { id: 'X', status: 'done', parentId: 'A' })('X')).toBe('done');
    expect(effectiveStatusReader(items, inColumn, { id: 'X', status: 'done' })('X')).toBe('active');
  });
});

// An item's checkbox, read through the same links as the effective status: the placements the board draws,
// and the carried item's parent where its ghost is. A Stub's first, then a Card's.
describe('itemCheckReader', () => {
  // A is Active, with S (own Active) under it, and S1 (own Backlog) under S.
  const items = [item('A'), item('S', { parentId: 'A' }), item('S1', { parentId: 'S', status: 'backlog' })];

  it('draws a checked Stub’s marker on its box and its descendants’ before the answer', () => {
    const checked = placements([['S', { slot: 'existing', status: 'done' }]]);

    expect(itemCheckReader(items, checked)('S')).toEqual({ checked: true, canChange: true, sets: 'active' });
    expect(itemCheckReader(items, checked)('S1')).toEqual({ checked: true, canChange: false, sets: 'done' });
    expect(itemCheckReader(items, NO_PLACEMENTS)('S1')).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('reads the carried item by the parent its ghost is under, and has no box for an item drawn Free and saved as Workflow', () => {
    const withDone = [...items, item('D', { status: 'done', workphaseId: null }), item('X')];

    expect(itemCheckReader(withDone, NO_PLACEMENTS, { id: 'X', parentId: 'D' })('X')).toEqual({
      checked: true,
      canChange: false,
      sets: 'done',
    });
    expect(itemCheckReader(withDone, NO_PLACEMENTS, { id: 'X', parentId: 'A' })('X')).toEqual({
      checked: false,
      canChange: true,
      sets: 'done',
    });
    expect(itemCheckReader(withDone, NO_PLACEMENTS)('X')).toBeUndefined();
    expect(itemCheckReader(withDone, placements([['S', { parentId: null, slot: 'last' }]]))('S')).toBeUndefined();
  });

  it('draws the carried item’s box by the status its pickup drew it by, as its check left it', () => {
    // S was checked, and picked up before the answer: its ghost in A's section names no status.
    const ghost = placements([['S', { parentId: 'A', slot: 'existing' }]]);

    expect(itemCheckReader(items, ghost, { id: 'S', status: 'done' })('S')).toEqual({
      checked: true,
      canChange: true,
      sets: 'active',
    });
    expect(itemCheckReader(items, ghost, { id: 'S', status: 'done' })('S1')).toEqual({
      checked: true,
      canChange: false,
      sets: 'done',
    });
  });
});

// A Card's checkbox: on a Free item saved as Quick, in any status, and by its saved choice alone.
describe('itemCheckReader: a Card’s box', () => {
  const unchecked = { checked: false, canChange: true, sets: 'done' };
  const checked = { checked: true, canChange: true, sets: 'active' };
  // Saved as Quick: K Backlog, Q Active with no workphase, D Done with Stub D1, saved as Quick too. Saved as
  // Workflow: W Active in todo, N Active in none, as on a board whose workflow has no workphase, B Backlog and
  // F Done.
  const items = [
    item('K', { trackingMode: 'quick', status: 'backlog', workphaseId: null }),
    item('Q', { trackingMode: 'quick', workphaseId: null }),
    item('D', { trackingMode: 'quick', status: 'done', workphaseId: null }),
    item('D1', { parentId: 'D', trackingMode: 'quick', workphaseId: null }),
    item('W'),
    item('N', { workphaseId: null }),
    item('B', { status: 'backlog', workphaseId: null }),
    item('F', { status: 'done', workphaseId: null }),
  ];
  const boxes = (read: (id: string) => unknown, ids: string[]) => Object.fromEntries(ids.map(id => [id, read(id)]));

  it('is on every Card saved as Quick, whatever its status, checked when it is drawn as Done, and on no Card saved as Workflow', () => {
    expect(boxes(itemCheckReader(items, NO_PLACEMENTS), ['K', 'Q', 'D', 'W', 'N', 'B', 'F'])).toEqual({
      K: unchecked,
      Q: unchecked,
      D: checked,
      W: undefined,
      N: undefined,
      B: undefined,
      F: undefined,
    });
  });

  it('gives a Stub saved as Quick a Stub’s box, not a Card’s', () => {
    expect(itemCheckReader(items, NO_PLACEMENTS)('D1')).toEqual({ checked: true, canChange: false, sets: 'done' });
  });

  it('draws a Card’s box by the status of its write still in flight', () => {
    const marked = placements([
      ['Q', { status: 'done', slot: 'existing' }],
      ['D', { status: 'active', slot: 'append' }],
    ]);

    expect(boxes(itemCheckReader(items, marked), ['Q', 'D'])).toEqual({ Q: checked, D: unchecked });
  });

  it('gives a Stub saved as Quick a Card’s box once it is drawn Free, and a Card saved as Quick a Stub’s once it is drawn as one', () => {
    const moved = placements([
      ['D1', { parentId: null, slot: 'append' }],
      ['Q', { parentId: 'D', slot: 'last' }],
    ]);

    expect(boxes(itemCheckReader(items, moved), ['D1', 'Q'])).toEqual({
      D1: unchecked,
      Q: { checked: true, canChange: false, sets: 'done' },
    });
  });
});
