import { describe, it, expect } from 'vitest';
import type { Item } from '../../types';
import { makeItem } from '../../test/itemFixture';
import {
  getWorkphaseItemsFrom,
  getMergedColumnItemsFrom,
  getAttachedChildrenFrom,
  getStatusItemsFrom,
  getUnknownWorkphaseItemsFrom,
  getNoWorkphaseItemsFrom,
  listHolds,
  computeChildCounts,
  removeItemAndDescendants,
  applyPlacements,
  workphaseOnlySlot,
  drawnHoldsNoPosition,
  drawnItem,
  drawnWorkphaseId,
  effectiveStatusReader,
  renderedIsStub,
  renderedParentId,
  renderedStatus,
  renderedWorkphaseId,
  stubCheckReader,
  withPendingParents,
  NO_PLACEMENTS,
  type Placement,
} from './itemListOps';

const item = makeItem;
const placements = (entries: Array<[string, Placement]>) => new Map(entries);
// The workflow's first workphase, where an item tracked by Quick is drawn. An item saved as Workflow reads it
// only to know that the workflow has one.
const FIRST = 'todo';

// A drag starts from these, the same reads the render draws with, so a re-drag of an item whose
// write is still in flight starts from where it's drawn rather than its stored row.
describe('rendered reads (what a drag starts from)', () => {
  const free = item('x', { isAttached: 0, workphaseId: 'w1' });
  const stub = item('s', { parentId: 'p', workphaseId: 'w1' });

  it('with no placement, the stored row', () => {
    const none = placements([]);
    expect([renderedIsStub(free, none), renderedParentId(free, none), renderedWorkphaseId(free, none, FIRST)]).toEqual([
      false,
      null,
      'w1',
    ]);
    expect([renderedIsStub(stub, none), renderedParentId(stub, none)]).toEqual([true, 'p']);
  });

  it('a pending move to another workphase: that workphase', () => {
    expect(renderedWorkphaseId(free, placements([['x', { workphaseId: 'w2', slot: 'last' }]]), FIRST)).toBe('w2');
  });

  it('a pending attach: a Stub of the new parent', () => {
    const attaching = placements([['x', { parentId: 'y', slot: 'last' }]]);
    expect([renderedIsStub(free, attaching), renderedParentId(free, attaching)]).toEqual([true, 'y']);
  });

  it('a pending detach (parentId: null): Free, under the workphase it detaches to', () => {
    const detaching = placements([['s', { parentId: null, workphaseId: 'w2', slot: 'last' }]]);
    expect([renderedIsStub(stub, detaching), renderedWorkphaseId(stub, detaching, FIRST)]).toEqual([false, 'w2']);
  });
});

// The item a drag starts from holds a workphase only while it is drawn Active, and a position unless
// it is drawn Free and Done, whatever the stored row still carries (wiki item-status §2.1 and wiki item-positioning §6).
describe('drawnItem / drawnWorkphaseId', () => {
  it('an Active item with no placement is the stored row', () => {
    const active = item('x', { isAttached: 0, workphaseId: 'w1', position: 3 });
    expect(drawnItem(active, placements([]), FIRST)).toEqual(active);
    expect(drawnWorkphaseId(active, placements([]), FIRST)).toBe('w1');
  });

  it('a Done item reads as holding neither the workphase nor the position its row carries', () => {
    const staleDone = item('d', { isAttached: 0, status: 'done', workphaseId: 'w2', position: 5 });
    expect(drawnItem(staleDone, placements([]), FIRST)).toMatchObject({
      status: 'done',
      workphaseId: null,
      position: null,
    });
  });

  it('a Stub of a Done status keeps the position that orders it among its siblings', () => {
    const stubOfDone = item('s', { parentId: 'p', status: 'done', workphaseId: null, position: 3 });
    expect(drawnItem(stubOfDone, placements([]), FIRST)).toMatchObject({ status: 'done', position: 3 });
  });

  it('a Stub with a pending detach into the Done list reads as holding no position', () => {
    const stub = item('s', { parentId: 'p', workphaseId: null, position: 3 });
    const detachingToDone = placements([['s', { parentId: null, status: 'done', slot: 'existing' }]]);
    expect(drawnItem(stub, detachingToDone, FIRST)).toMatchObject({
      status: 'done',
      workphaseId: null,
      position: null,
    });
  });

  it('a Backlog item reads as holding no workphase, and keeps its position', () => {
    const backlog = item('b', { isAttached: 0, status: 'backlog', workphaseId: 'w2', position: 5 });
    expect(drawnItem(backlog, placements([]), FIRST)).toMatchObject({
      status: 'backlog',
      workphaseId: null,
      position: 5,
    });
  });

  // Y moved from Late's non-entry workphase to Backlog, and its write is in flight: drawn Backlog, it holds
  // no workphase, so a drag back onto Late doesn't read the one its row still names.
  it('an item with a pending move to Backlog reads as holding no workphase', () => {
    const y = item('y', { isAttached: 0, workphaseId: 'w2', position: 5 });
    const toBacklog = placements([['y', { status: 'backlog', slot: 'last' }]]);
    expect(drawnItem(y, toBacklog, FIRST)).toMatchObject({ status: 'backlog', workphaseId: null, position: 5 });
  });

  it('an item with a pending move to Done reads as holding no position', () => {
    const y = item('y', { isAttached: 0, workphaseId: 'w2', position: 5 });
    const toDone = placements([['y', { status: 'done', slot: 'existing' }]]);
    expect(drawnItem(y, toDone, FIRST)).toMatchObject({ status: 'done', workphaseId: null, position: null });
  });

  it('an item with a pending move from Backlog to a workphase reads as Active there', () => {
    const b = item('b', { isAttached: 0, status: 'backlog', workphaseId: null, position: 5 });
    const toWorkphase = placements([['b', { status: 'active', workphaseId: 'w2', slot: 'last' }]]);
    expect(drawnItem(b, toWorkphase, FIRST)).toMatchObject({ status: 'active', workphaseId: 'w2', position: 5 });
  });

  it('a Quick Card reads as in the first workphase, whatever workphase its row holds, and in none in a workflow with none', () => {
    const quick = item('q', { trackingMode: 'quick', workphaseId: 'doing', position: 2 });
    expect(drawnItem(quick, placements([]), FIRST)).toMatchObject({ workphaseId: FIRST, position: 2 });
    expect(drawnWorkphaseId(quick, placements([]), null)).toBeNull();
    // A pending move to another workphase is drawn there.
    const toReview = placements([['q', { status: 'active', workphaseId: 'review', slot: 'last' }]]);
    expect(drawnWorkphaseId(quick, toReview, FIRST)).toBe('review');
  });

  it('an item saved as Workflow in a workflow with no workphase is tracked by Quick, and reads as in none', () => {
    const stale = item('w', { workphaseId: 'gone', position: 2 });
    expect(drawnWorkphaseId(stale, placements([]), null)).toBeNull();
  });
});

// Whether an item holds no position as drawn: drawn Free and Done (wiki item-positioning §6).
describe('drawnHoldsNoPosition', () => {
  it('holds for an item drawn Free and Done, a pending move or detach into Done included, and for nothing else', () => {
    const none = placements([]);
    expect(drawnHoldsNoPosition(item('d', { status: 'done', position: 5 }), none)).toBe(true);
    expect(drawnHoldsNoPosition(item('a', { position: 5 }), none)).toBe(false);
    expect(drawnHoldsNoPosition(item('b', { status: 'backlog', position: 5 }), none)).toBe(false);
    expect(drawnHoldsNoPosition(item('s', { parentId: 'p', status: 'done', position: 3 }), none)).toBe(false);
    const toDone = placements([['a', { status: 'done', slot: 'existing' }]]);
    expect(drawnHoldsNoPosition(item('a', { position: 5 }), toDone)).toBe(true);
    const detachingToDone = placements([['s', { parentId: null, status: 'done', slot: 'existing' }]]);
    expect(drawnHoldsNoPosition(item('s', { parentId: 'p', position: 3 }), detachingToDone)).toBe(true);
  });
});

// The tree the drag's depths and cycles are counted over: each item's parent once its pending write
// has landed, which is not the parent it is drawn under for a detach.
describe('withPendingParents', () => {
  const parents = (items: ReturnType<typeof item>[], pending: Array<[string, Placement]>) =>
    Object.fromEntries(withPendingParents(items, placements(pending)).map(i => [i.id, i.parentId]));

  it('with no placement, the stored parents', () => {
    expect(parents([item('a'), item('b', { parentId: 'a' })], [])).toEqual({ a: null, b: 'a' });
  });

  it('a pending attach: the new parent', () => {
    expect(parents([item('a'), item('b')], [['b', { parentId: 'a', slot: 'last' }]])).toEqual({ a: null, b: 'a' });
  });

  it('a pending reparent: the new parent, not the stored one', () => {
    const items = [item('a'), item('c'), item('b', { parentId: 'a' })];
    expect(parents(items, [['b', { parentId: 'c', slot: 'last' }]])).toEqual({ a: null, c: null, b: 'c' });
  });

  it('a pending detach: the stored parent, which a detach keeps', () => {
    const items = [item('a'), item('b', { parentId: 'a' })];
    expect(parents(items, [['b', { parentId: null, slot: 'last' }]])).toEqual({ a: null, b: 'a' });
  });

  it('a placement with no opinion about the parent: the stored parent', () => {
    const items = [item('a'), item('b', { parentId: 'a' })];
    expect(parents(items, [['b', { workphaseId: 'w2', slot: 'last' }]])).toEqual({ a: null, b: 'a' });
  });

  it('changes the parent and nothing else, and leaves the stored items as they were', () => {
    const items = [item('a'), item('b', { workphaseId: 'w1' })];
    const [, moved] = withPendingParents(items, placements([['b', { parentId: 'a', slot: 'last' }]]));

    expect(moved).toEqual({ ...items[1], parentId: 'a' });
    expect(items[1].parentId).toBeNull();
  });
});

describe('getWorkphaseItemsFrom', () => {
  const items = [
    item('root', { position: 2 }),
    item('first', { position: 1 }),
    item('attached-child', { parentId: 'root', position: 3 }),
    item('detached-child', { parentId: 'root', position: 4, isAttached: 0 }),
    item('elsewhere', { workphaseId: 'done' }),
    item('other-project', { projectId: 'p2', position: 5 }),
  ];

  it('excludes attached children but keeps detached ones, sorted by position', () => {
    const result = getWorkphaseItemsFrom(items, 'todo', FIRST);
    expect(result.map(i => i.id)).toEqual(['first', 'root', 'detached-child', 'other-project']);
  });

  it('applies the project filter when given', () => {
    const result = getWorkphaseItemsFrom(items, 'todo', FIRST, 'p1');
    expect(result.map(i => i.id)).toEqual(['first', 'root', 'detached-child']);
  });

  it('TC-5a.5: breaks an exact position tie by createdAt, oldest first', () => {
    const tied = [item('newer', { position: 1, createdAt: 200 }), item('older', { position: 1, createdAt: 100 })];
    expect(getWorkphaseItemsFrom(tied, 'todo', FIRST).map(i => i.id)).toEqual(['older', 'newer']);
  });

  it('TC-5a.5: sorts a missing position as 0, tie-break included', () => {
    const items = [
      item('one', { position: 1, createdAt: 10 }),
      item('zero-newer', { position: 0, createdAt: 300 }),
      item('missing', { position: null, createdAt: 200 }),
      item('zero-older', { position: 0, createdAt: 100 }),
    ];
    // Among the zeros by creation time, and ahead of 1: not first, not last.
    expect(getWorkphaseItemsFrom(items, 'todo', FIRST).map(i => i.id)).toEqual([
      'zero-older',
      'missing',
      'zero-newer',
      'one',
    ]);
  });

  it('lists the Free, Active items filed in the workphase, and no Backlog or Done item, whatever workphase its row still holds', () => {
    const items = [
      item('active', { position: 1 }),
      item('backlog', { status: 'backlog', position: 2 }),
      item('done-with-old-workphase', { status: 'done', position: null, completedAt: 5 }),
    ];
    expect(getWorkphaseItemsFrom(items, 'todo', FIRST).map(i => i.id)).toEqual(['active']);
  });

  it('TC-6.21: sorts the Done list by completedAt, newest first, whatever the creation order', () => {
    // Created D1, D2, D3; completed D2, then D3, then D1.
    const done = [
      item('d1', { status: 'done', position: null, createdAt: 1, completedAt: 300 }),
      item('d2', { status: 'done', position: null, createdAt: 2, completedAt: 100 }),
      item('d3', { status: 'done', position: null, createdAt: 3, completedAt: 200 }),
    ];
    expect(getStatusItemsFrom(done, 'done').map(i => i.id)).toEqual(['d1', 'd3', 'd2']);
  });

  it('lists the Backlog in the workflow’s order, by position', () => {
    const items = [
      item('second', { status: 'backlog', workphaseId: null, position: 2 }),
      item('first', { status: 'backlog', workphaseId: null, position: 1 }),
      item('active', { position: 0 }),
      item('done', { status: 'done', position: null }),
    ];
    expect(getStatusItemsFrom(items, 'backlog').map(i => i.id)).toEqual(['first', 'second']);
  });

  it('leaves a Stub out of the Backlog and Done lists, and applies the project filter', () => {
    const items = [
      item('free', { status: 'done', position: null, completedAt: 1 }),
      item('stub', { status: 'done', parentId: 'free', position: 1 }),
      item('elsewhere', { status: 'done', projectId: 'p2', position: null, completedAt: 2 }),
    ];
    expect(getStatusItemsFrom(items, 'done').map(i => i.id)).toEqual(['elsewhere', 'free']);
    expect(getStatusItemsFrom(items, 'done', 'p1').map(i => i.id)).toEqual(['free']);
  });

  // A drop into the Done list previews with slot 'existing', so the sort
  // alone decides where the ghost and the pending marker draw. The server
  // stamps completedAt on the write, so the item lands first, as the newest
  // completion: the preview has to say the same.
  it('DRAG-6.33: draws an item with no completedAt first in the Done list, where the server will stamp it, and keeps it there once it is stamped', () => {
    const done = [
      item('d1', { status: 'done', position: null, completedAt: 100 }),
      item('x', { status: 'done', position: null, completedAt: null }),
      item('d2', { status: 'done', position: null, completedAt: 200 }),
    ];
    const order = (list: typeof done) => getStatusItemsFrom(list, 'done').map(i => i.id);
    expect(order(done)).toEqual(['x', 'd2', 'd1']);

    // The response stamps it later than the rest: it stays where it was drawn.
    const stamped = done.map(i => (i.id === 'x' ? { ...i, completedAt: 300 } : i));
    expect(order(stamped)).toEqual(['x', 'd2', 'd1']);
  });

  it('DRAG-6.33: draws an Active item carried to the Done list before the items already completed there', () => {
    const items = [
      item('x', { workphaseId: 'todo', position: 2 }),
      item('d1', { status: 'done', position: null, completedAt: 100 }),
      item('d2', { status: 'done', position: null, completedAt: 200 }),
    ];
    const p = placements([['x', { status: 'done', slot: 'existing' }]]);
    expect(getStatusItemsFrom(items, 'done', undefined, p).map(i => i.id)).toEqual(['x', 'd2', 'd1']);
  });

  it('TC-6.22: breaks an exact completedAt tie by createdAt, newest first', () => {
    // A completed at 10:00, and B and C both at 10:05.
    const done = (bCreatedAt: number, cCreatedAt: number) => [
      item('c', { status: 'done', position: null, completedAt: 300, createdAt: cCreatedAt }),
      item('a', { status: 'done', position: null, completedAt: 100, createdAt: 50 }),
      item('b', { status: 'done', position: null, completedAt: 300, createdAt: bCreatedAt }),
    ];
    const order = (list: ReturnType<typeof done>) => getStatusItemsFrom(list, 'done').map(i => i.id);

    expect(order(done(1, 2))).toEqual(['c', 'b', 'a']); // B created before C
    expect(order(done(2, 1))).toEqual(['b', 'c', 'a']); // C created before B
  });
});

describe('getMergedColumnItemsFrom', () => {
  const items = [
    item('todo-2', { workphaseId: 'todo', position: 2 }),
    item('todo-1', { workphaseId: 'todo', position: 1 }),
    item('review-1', { workphaseId: 'review', position: 1.5 }), // interleaves between todo-1 and todo-2
    item('elsewhere', { workphaseId: 'done' }),
    item('attached-child', { workphaseId: 'todo', parentId: 'todo-1', position: 0.5 }),
    item('other-project', { workphaseId: 'review', projectId: 'p2', position: 0.1 }),
  ];

  it('TC-4.1: union-sorts across the covered workphases, allowing genuine interleaving', () => {
    // Scoped to p1 so other-project's tiny position doesn't also need
    // accounting for here — that's covered separately below.
    const result = getMergedColumnItemsFrom(items, ['todo', 'review'], FIRST, 'p1');
    expect(result.map(i => i.id)).toEqual(['todo-1', 'review-1', 'todo-2']);
  });

  it('excludes attached children and workphases outside the covered set', () => {
    const result = getMergedColumnItemsFrom(items, ['todo', 'review'], FIRST).map(i => i.id);
    expect(result).not.toContain('attached-child');
    expect(result).not.toContain('elsewhere');
  });

  it('applies the project filter when given', () => {
    const result = getMergedColumnItemsFrom(items, ['todo', 'review'], FIRST, 'p1').map(i => i.id);
    expect(result).not.toContain('other-project');
  });

  it('lists Active items only: a Done or Backlog item still holding a covered workphase is in its status’s list', () => {
    const stale = [
      item('active', { workphaseId: 'todo', position: 1 }),
      item('done', { workphaseId: 'todo', status: 'done', position: null, completedAt: 1 }),
      item('backlog', { workphaseId: 'review', status: 'backlog', position: 2 }),
    ];
    expect(getMergedColumnItemsFrom(stale, ['todo', 'review'], FIRST).map(i => i.id)).toEqual(['active']);
  });
});

// Unsorted's Unknown-workphase list: the live items whose workphase is none, or not one of the workflow's.
describe('getUnknownWorkphaseItemsFrom', () => {
  const WORKFLOW = ['todo', 'doing'];
  const items = [
    item('none', { workphaseId: null, position: 2 }),
    item('foreign', { workphaseId: 'gone', position: 1 }),
    item('known', { workphaseId: 'doing', position: 3 }),
    item('stub', { parentId: 'foreign', workphaseId: null, position: 4 }),
    item('other-project', { projectId: 'p2', workphaseId: 'gone', position: 5 }),
  ];
  const ids = (list: Item[]) => list.map(i => i.id);

  it('lists an item with no workphase and one with a foreign workphase, by position, and no known one', () => {
    expect(ids(getUnknownWorkphaseItemsFrom(items, WORKFLOW, 'todo'))).toEqual(['foreign', 'none', 'other-project']);
  });

  it('leaves out a Stub, which nests in its parent’s Card', () => {
    expect(ids(getUnknownWorkphaseItemsFrom(items, WORKFLOW, 'todo'))).not.toContain('stub');
  });

  it('applies the project filter when given', () => {
    expect(ids(getUnknownWorkphaseItemsFrom(items, WORKFLOW, 'todo', 'p1'))).toEqual(['foreign', 'none']);
  });

  it('reads the live items: an edit shows, and a deleted item is gone', () => {
    const edited = items.map(i => (i.id === 'none' ? { ...i, title: 'Renamed' } : i));
    expect(getUnknownWorkphaseItemsFrom(edited, WORKFLOW, 'todo').find(i => i.id === 'none')?.title).toBe('Renamed');

    const deleted = items.filter(i => i.id !== 'none');
    expect(ids(getUnknownWorkphaseItemsFrom(deleted, WORKFLOW, 'todo'))).toEqual(['foreign', 'other-project']);
  });

  it('drops an item once it has a workphase of the workflow, and once a pending move places it in a column', () => {
    const given = items.map(i => (i.id === 'none' ? { ...i, workphaseId: 'todo' } : i));
    expect(ids(getUnknownWorkphaseItemsFrom(given, WORKFLOW, 'todo'))).toEqual(['foreign', 'other-project']);

    const pending = placements([['foreign', { workphaseId: 'doing', slot: 'last' }]]);
    expect(ids(getUnknownWorkphaseItemsFrom(items, WORKFLOW, 'todo', undefined, pending))).toEqual([
      'none',
      'other-project',
    ]);
  });

  it('ATT-9.16: never counts an Attached item that holds no workphase', () => {
    const attached = [item('a'), item('s', { parentId: 'a', workphaseId: null })];
    expect(getUnknownWorkphaseItemsFrom(attached, WORKFLOW, 'todo')).toEqual([]);
  });

  it('lists Free, Active items only: a Backlog or Done item with no workphase is in its own list', () => {
    const other = [
      item('a'),
      item('b', { status: 'backlog', workphaseId: null }),
      item('d', { status: 'done', workphaseId: 'gone', position: null }),
    ];
    expect(getUnknownWorkphaseItemsFrom(other, WORKFLOW, 'todo')).toEqual([]);
  });

  it('lists nothing in a workflow with no workphase, where an Active item is tracked by Quick and has none to be unknown against', () => {
    expect(getUnknownWorkphaseItemsFrom([item('a', { workphaseId: null })], [], null)).toEqual([]);
  });

  it('lists nothing when every item has one of the workflow’s workphases, and when there are no items', () => {
    expect(getUnknownWorkphaseItemsFrom([item('a'), item('b', { workphaseId: 'doing' })], WORKFLOW, 'todo')).toEqual(
      [],
    );
    expect(getUnknownWorkphaseItemsFrom([], WORKFLOW, 'todo')).toEqual([]);
  });

  it('leaves out an item saved as Quick, which is drawn in the first workphase, whatever workphase its row holds', () => {
    const quick = [
      item('q', { trackingMode: 'quick', workphaseId: null }),
      item('r', { trackingMode: 'quick', workphaseId: 'gone' }),
    ];
    expect(getUnknownWorkphaseItemsFrom(quick, WORKFLOW, 'todo')).toEqual([]);
  });
});

// Unsorted's Active (no workphases) list: a workflow with no workphase, where every Active item is tracked by
// Quick, whatever it's saved as.
describe('getNoWorkphaseItemsFrom', () => {
  const items = [
    item('x', { workphaseId: 'gone', position: 2 }),
    item('q', { trackingMode: 'quick', workphaseId: null, position: 1 }),
    item('b', { status: 'backlog', workphaseId: null, position: 3 }),
    item('d', { status: 'done', workphaseId: null, position: null, completedAt: 1 }),
    item('s', { parentId: 'x', workphaseId: null, position: 1 }),
    item('o', { projectId: 'p2', workphaseId: null, position: 4 }),
  ];
  const ids = (list: Item[]) => list.map(i => i.id);

  it('lists each Free, Active item in the workflow’s order, whatever it’s saved as, and no Backlog, Done or Attached one', () => {
    expect(ids(getNoWorkphaseItemsFrom(items, [], null))).toEqual(['q', 'x', 'o']);
    expect(ids(getStatusItemsFrom(items, 'backlog'))).toEqual(['b']);
    expect(ids(getAttachedChildrenFrom(items, 'x'))).toEqual(['s']);
  });

  it('applies the project filter when given, and drops an item a pending move takes to Backlog', () => {
    expect(ids(getNoWorkphaseItemsFrom(items, [], null, 'p1'))).toEqual(['q', 'x']);
    const toBacklog = placements([['q', { status: 'backlog', slot: 'last' }]]);
    expect(ids(getNoWorkphaseItemsFrom(items, [], null, undefined, toBacklog))).toEqual(['x', 'o']);
  });

  it('lists nothing while the workflow has a workphase, and the Unknown-workphase list nothing while it has none', () => {
    expect(getNoWorkphaseItemsFrom(items, ['todo'], 'todo')).toEqual([]);
    expect(getUnknownWorkphaseItemsFrom(items, [], null)).toEqual([]);
  });
});

// The one rule every list selector and the drag's "is it drawn in this list" ask.
describe('listHolds', () => {
  it('the Backlog or Done list holds the items of its status, whatever workphase the row still holds', () => {
    expect(listHolds({ status: 'done' }, 'done', 'todo')).toBe(true);
    expect(listHolds({ status: 'done' }, 'done', null)).toBe(true);
    expect(listHolds({ status: 'done' }, 'backlog', null)).toBe(false);
    expect(listHolds({ status: 'backlog' }, 'active', 'todo')).toBe(false);
  });

  it('a column or sub-row holds an Active item in one of its workphases, and nothing else', () => {
    const column = { workphaseIds: ['todo', 'doing'] };
    expect(listHolds(column, 'active', 'doing')).toBe(true);
    expect(listHolds(column, 'active', 'review')).toBe(false);
    expect(listHolds(column, 'active', null)).toBe(false);
    expect(listHolds(column, 'done', 'todo')).toBe(false);
    expect(listHolds(column, 'backlog', 'todo')).toBe(false);
    expect(listHolds({ workphaseIds: [] }, 'active', 'todo')).toBe(false);
  });

  it('Unsorted’s Unknown-workphase list holds an Active item with none of the workflow’s workphases', () => {
    const unknown = { unknownTo: ['todo', 'doing'] };
    expect(listHolds(unknown, 'active', null)).toBe(true);
    expect(listHolds(unknown, 'active', 'gone')).toBe(true);
    expect(listHolds(unknown, 'active', 'doing')).toBe(false);
    expect(listHolds(unknown, 'backlog', null)).toBe(false);
    expect(listHolds(unknown, 'done', 'gone')).toBe(false);
  });

  it('Unsorted’s list holds nothing in a workflow with no workphase, where Quick tracks an Active item', () => {
    expect(listHolds({ unknownTo: [] }, 'active', null)).toBe(false);
  });

  it('Unsorted’s Active (no workphases) list holds every Active item while the workflow has no workphase, and nothing once it has one', () => {
    expect(listHolds({ workflowWithout: [] }, 'active', null)).toBe(true);
    expect(listHolds({ workflowWithout: [] }, 'backlog', null)).toBe(false);
    expect(listHolds({ workflowWithout: ['todo'] }, 'active', null)).toBe(false);
  });

  it('a placement that leaves out its status or workphase holds in no list that names it', () => {
    expect(listHolds({ status: 'done' }, undefined, undefined)).toBe(false);
    expect(listHolds({ workphaseIds: ['todo'] }, undefined, 'todo')).toBe(false);
    expect(listHolds({ workphaseIds: ['todo'] }, 'active', undefined)).toBe(false);
    expect(listHolds({ unknownTo: ['todo'] }, 'active', undefined)).toBe(false);
  });
});

// Where an item tracked by Quick is drawn: where the first workphase's items are, sorted among them by the
// workflow's order (wiki boards-columns-unsorted §3, wiki item-positioning §4).
describe('an item tracked by Quick', () => {
  it('BCU-1.13: is drawn in the column covering the first workphase, in its sub-row when expanded, and in Unsorted’s row for it when no column covers it, never in the Unknown-workphase list', () => {
    // Workflow Todo, Doing, Review; column A covers Todo and Doing, column B Review.
    const items = [
      item('q', { trackingMode: 'quick', workphaseId: null, position: 2 }),
      item('t', { workphaseId: 'todo', position: 1 }),
      item('r', { workphaseId: 'review', position: 3 }),
    ];
    expect(getMergedColumnItemsFrom(items, ['todo', 'doing'], 'todo').map(i => i.id)).toEqual(['t', 'q']);
    expect(getMergedColumnItemsFrom(items, ['review'], 'todo').map(i => i.id)).toEqual(['r']);
    // Expanded, or uncovered once A is deleted: Todo's own list, the one Unsorted's row for Todo draws.
    expect(getWorkphaseItemsFrom(items, 'todo', 'todo').map(i => i.id)).toEqual(['t', 'q']);
    expect(getWorkphaseItemsFrom(items, 'doing', 'todo')).toEqual([]);
    expect(getUnknownWorkphaseItemsFrom(items, ['todo', 'doing', 'review'], 'todo')).toEqual([]);
  });

  it('TC-4.6: is sorted among the first workphase’s region by the workflow’s order', () => {
    const items = [
      item('w2', { workphaseId: 'w2', position: 3 }),
      item('q', { trackingMode: 'quick', workphaseId: null, position: 2 }),
      item('w1', { workphaseId: 'w1', position: 1 }),
    ];
    expect(getMergedColumnItemsFrom(items, ['w1', 'w2'], 'w1').map(i => i.id)).toEqual(['w1', 'q', 'w2']);
    expect(getWorkphaseItemsFrom(items, 'w1', 'w1').map(i => i.id)).toEqual(['w1', 'q']);
    expect(getWorkphaseItemsFrom(items, 'w2', 'w1').map(i => i.id)).toEqual(['w2']);
  });

  it('an Attached item saved as Quick stays a Stub of its Card, and is in no list', () => {
    const items = [item('c', { position: 1 }), item('s', { parentId: 'c', trackingMode: 'quick', workphaseId: null })];
    expect(getWorkphaseItemsFrom(items, 'todo', 'todo').map(i => i.id)).toEqual(['c']);
    expect(getAttachedChildrenFrom(items, 'c').map(i => i.id)).toEqual(['s']);
  });
});

describe('getAttachedChildrenFrom', () => {
  const items = [
    item('root'),
    item('late', { parentId: 'root', position: 2 }),
    item('early', { parentId: 'root', position: 1 }),
    item('detached', { parentId: 'root', isAttached: 0 }),
    item('grandchild', { parentId: 'late' }),
  ];

  it('returns only attached direct children, sorted by position', () => {
    expect(getAttachedChildrenFrom(items, 'root').map(i => i.id)).toEqual(['early', 'late']);
  });

  it('returns an empty list for an item with no attached children', () => {
    expect(getAttachedChildrenFrom(items, 'detached')).toEqual([]);
  });

  // A Stub previewing detach (`placement.parentId: null`) leaves its
  // section immediately, the moment the drag pops out to the column —
  // not only once the write lands. `renderedIsStub` reads the `parentId`
  // key's presence, not its truthiness (a `null` still means "has an
  // opinion"), which is exactly what this placement relies on.
  it("a Stub previewing detach (parentId: null) leaves the parent's section", () => {
    const detaching = placements([['late', { parentId: null, workphaseId: 'w1', slot: 'last' }]]);
    expect(getAttachedChildrenFrom(items, 'root', detaching).map(i => i.id)).toEqual(['early']);
  });
});

// Deleting an item removes its descendants from client state too: left
// behind, they'd render as live top-level cards until a reload.
describe('removeItemAndDescendants', () => {
  const items = [
    item('root'),
    item('attached-child', { parentId: 'root' }),
    item('grandchild', { parentId: 'attached-child' }),
    item('detached-child', { parentId: 'root', isAttached: 0 }),
    item('unrelated'),
  ];

  it('removes the item and every descendant, attached or detached, at any depth', () => {
    const result = removeItemAndDescendants(items, 'root').map(i => i.id);
    expect(result).toEqual(['unrelated']);
  });

  it('leaves unrelated items untouched when the deleted item has no descendants', () => {
    const result = removeItemAndDescendants(items, 'unrelated').map(i => i.id);
    expect(result).toEqual(['root', 'attached-child', 'grandchild', 'detached-child']);
  });
});

describe('computeChildCounts', () => {
  it('counts attached children only, per parent', () => {
    const counts = computeChildCounts([
      item('root'),
      item('a', { parentId: 'root' }),
      item('b', { parentId: 'root' }),
      item('c', { parentId: 'root', isAttached: 0 }),
      item('a1', { parentId: 'a' }),
    ]);
    expect(counts).toEqual({ root: 2, a: 1 });
  });

  // The count drops the moment a Stub's placement previews
  // detaching (`parentId: null`) — the same placement-aware read
  // `getAttachedChildrenFrom` uses, so the footer's "N children" and the
  // section's own rendered list can never disagree mid-drag.
  it("a detaching Stub (placement parentId: null) drops out of its former parent's count", () => {
    const items = [item('root'), item('a', { parentId: 'root' }), item('b', { parentId: 'root' })];
    const detaching = placements([['a', { parentId: null, workphaseId: 'w1', slot: 'last' }]]);
    expect(computeChildCounts(items, detaching)).toEqual({ root: 1 });
  });
});

// The ordinal placement layer.
describe('applyPlacements', () => {
  const sorted = () => [item('A', { position: 1 }), item('C', { position: 3 }), item('E', { position: 5 })];
  const x = () => item('X', { position: 9 });

  it('TC-2.27: places an item after its anchor by index — its position is untouched', () => {
    const list = [...sorted(), x()];
    const result = applyPlacements(list, placements([['X', { slot: { anchorId: 'A', side: 'after' } }]]));
    expect(result.map(i => i.id)).toEqual(['A', 'X', 'C', 'E']);
    expect(result.find(i => i.id === 'X')!.position).toBe(9);
  });

  it('places before an anchor, first, and last', () => {
    const list = [...sorted(), x()];
    const ids = (p: Placement) => applyPlacements(list, placements([['X', p]])).map(i => i.id);
    expect(ids({ slot: { anchorId: 'C', side: 'before' } })).toEqual(['A', 'X', 'C', 'E']);
    expect(ids({ slot: 'first' })).toEqual(['X', 'A', 'C', 'E']);
    expect(ids({ slot: 'last' })).toEqual(['A', 'C', 'E', 'X']);
  });

  it("DRAG-1.23, DRAG-3.11: 'append' draws at the end, as 'last' does, whatever the position sort says", () => {
    const [a, c, e] = sorted();
    const list = [a, item('X', { position: 2 }), c, e];
    expect(applyPlacements(list, placements([['X', { slot: 'append' }]])).map(i => i.id)).toEqual(['A', 'C', 'E', 'X']);
  });

  it("'existing' leaves the sort alone, and a list with no placed items comes back as-is", () => {
    const list = [...sorted(), x()];
    expect(applyPlacements(list, placements([['X', { slot: 'existing' }]])).map(i => i.id)).toEqual([
      'A',
      'C',
      'E',
      'X',
    ]);
    expect(applyPlacements(list, new Map()).map(i => i.id)).toEqual(['A', 'C', 'E', 'X']);
  });

  it('TC-2.29: an item anchored against a still-pending item follows that item wherever it was placed', () => {
    const list = [...sorted(), item('Y', { position: 8 }), x()];
    const result = applyPlacements(
      list,
      placements([
        ['Y', { slot: { anchorId: 'A', side: 'after' } }],
        ['X', { slot: { anchorId: 'Y', side: 'after' } }],
      ]),
    );
    expect(result.map(i => i.id)).toEqual(['A', 'Y', 'X', 'C', 'E']);
  });

  it('falls back to where the sort had the item when its anchor is not in this list (a narrowed view)', () => {
    const list = [item('A', { position: 1 }), item('X', { position: 2 }), item('E', { position: 5 })];
    const result = applyPlacements(list, placements([['X', { slot: { anchorId: 'unseen', side: 'after' } }]]));
    expect(result.map(i => i.id)).toEqual(['A', 'X', 'E']);
  });

  it('a placement on an item outside the list has no effect on it', () => {
    const result = applyPlacements(sorted(), placements([['X', { slot: 'first' }]]));
    expect(result.map(i => i.id)).toEqual(['A', 'C', 'E']);
  });
});

describe('selectors with placements', () => {
  it('TC-2.30, DRAG-3.11: a placement with a workphaseId moves the item into that list without changing the item (position kept, not null)', () => {
    const items = [
      item('A', { position: 1 }),
      item('X', { position: 3 }),
      item('Q', { workphaseId: 'doing', position: 2 }),
    ];
    const p = placements([['X', { workphaseId: 'doing', slot: 'first' }]]);
    expect(getWorkphaseItemsFrom(items, 'todo', FIRST, undefined, p).map(i => i.id)).toEqual(['A']);
    const doing = getWorkphaseItemsFrom(items, 'doing', FIRST, undefined, p);
    expect(doing.map(i => i.id)).toEqual(['X', 'Q']);
    expect(doing[0].position).toBe(3);
    expect(doing[0].workphaseId).toBe('todo');
  });

  it("a merged column honours the placement's workphase for membership", () => {
    const items = [item('A', { position: 1 }), item('X', { workphaseId: 'done', position: null })];
    const p = placements([['X', { workphaseId: 'review', slot: 'last' }]]);
    expect(getMergedColumnItemsFrom(items, ['todo', 'review'], FIRST, undefined, p).map(i => i.id)).toEqual(['A', 'X']);
  });

  it('Stub lists apply anchor placements the same way', () => {
    const items = [
      item('root'),
      item('s1', { parentId: 'root', position: 1 }),
      item('s2', { parentId: 'root', position: 2 }),
    ];
    const p = placements([['s2', { slot: { anchorId: 's1', side: 'before' } }]]);
    expect(getAttachedChildrenFrom(items, 'root', p).map(i => i.id)).toEqual(['s2', 's1']);
  });
});

describe('selectors with a status placement', () => {
  it('DRAG-3.28: an Active item previewed in the Done list leaves its column for it, with its data untouched', () => {
    const items = [item('A', { position: 1 }), item('X', { position: 3 })];
    const p = placements([['X', { status: 'done', slot: 'existing' }]]);
    expect(getWorkphaseItemsFrom(items, 'todo', FIRST, undefined, p).map(i => i.id)).toEqual(['A']);
    const done = getStatusItemsFrom(items, 'done', undefined, p);
    expect(done.map(i => i.id)).toEqual(['X']);
    expect(done[0].status).toBe('active');
  });

  it('DRAG-3.34: a Done item previewed in a column, as Active in it, is drawn there and no longer in the Done list', () => {
    const items = [
      item('A', { position: 1 }),
      item('X', { status: 'done', workphaseId: 'todo', position: null, completedAt: 9 }),
    ];
    const p = placements([['X', { workphaseId: 'todo', status: 'active', slot: 'last' }]]);
    expect(getWorkphaseItemsFrom(items, 'todo', FIRST, undefined, p).map(i => i.id)).toEqual(['A', 'X']);
    expect(getStatusItemsFrom(items, 'done', undefined, p)).toEqual([]);
  });

  it('a Backlog item previewed in the Backlog list is drawn where its kept position falls, and one with no position last', () => {
    const items = [
      item('B1', { status: 'backlog', workphaseId: null, position: 1 }),
      item('B3', { status: 'backlog', workphaseId: null, position: 3 }),
      item('X', { workphaseId: 'todo', position: 2 }),
    ];
    const p = placements([['X', { status: 'backlog', slot: 'existing' }]]);
    expect(getStatusItemsFrom(items, 'backlog', undefined, p).map(i => i.id)).toEqual(['B1', 'X', 'B3']);

    // A Done item has no position, so it is drawn last, after B3.
    const withDone = [item('D', { status: 'done', workphaseId: null, position: null, completedAt: 9 }), ...items];
    const appended = placements([['D', { status: 'backlog', slot: 'append' }]]);
    expect(getStatusItemsFrom(withDone, 'backlog', undefined, appended).map(i => i.id)).toEqual(['B1', 'B3', 'D']);
    const both = placements([
      ['X', { status: 'backlog', slot: 'existing' }],
      ['D', { status: 'backlog', slot: 'append' }],
    ]);
    expect(getStatusItemsFrom(withDone, 'backlog', undefined, both).map(i => i.id)).toEqual(['B1', 'X', 'B3', 'D']);
  });

  it('reads a placement’s status as the rendered one, and the item’s own without one', () => {
    const x = item('X', { status: 'backlog' });
    expect(renderedStatus(x, placements([]))).toBe('backlog');
    expect(renderedStatus(x, placements([['X', { workphaseId: 'todo', status: 'active', slot: 'last' }]]))).toBe(
      'active',
    );
  });
});

describe('workphaseOnlySlot', () => {
  it('DRAG-6.10: keeps the position sort when there is a position to keep, appends otherwise', () => {
    expect(workphaseOnlySlot(3)).toBe('existing');
    expect(workphaseOnlySlot(null)).toBe('append');
  });
});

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

// A Stub's checkbox, read through the same links as the effective status: the placements the board draws,
// and the carried item's parent where its ghost is.
describe('stubCheckReader', () => {
  // A is Active, with S (own Active) under it, and S1 (own Backlog) under S.
  const items = [item('A'), item('S', { parentId: 'A' }), item('S1', { parentId: 'S', status: 'backlog' })];

  it('draws a checked Stub’s marker on its box and its descendants’ before the answer', () => {
    const checked = placements([['S', { slot: 'existing', status: 'done' }]]);

    expect(stubCheckReader(items, checked)('S')).toEqual({ checked: true, canChange: true, sets: 'active' });
    expect(stubCheckReader(items, checked)('S1')).toEqual({ checked: true, canChange: false, sets: 'done' });
    expect(stubCheckReader(items, NO_PLACEMENTS)('S1')).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('reads the carried item by the parent its ghost is under, and has no box for an item drawn Free', () => {
    const withDone = [...items, item('D', { status: 'done', workphaseId: null }), item('X')];

    expect(stubCheckReader(withDone, NO_PLACEMENTS, { id: 'X', parentId: 'D' })('X')).toEqual({
      checked: true,
      canChange: false,
      sets: 'done',
    });
    expect(stubCheckReader(withDone, NO_PLACEMENTS, { id: 'X', parentId: 'A' })('X')).toEqual({
      checked: false,
      canChange: true,
      sets: 'done',
    });
    expect(stubCheckReader(withDone, NO_PLACEMENTS)('X')).toBeUndefined();
    expect(stubCheckReader(withDone, placements([['S', { parentId: null, slot: 'last' }]]))('S')).toBeUndefined();
  });

  it('draws the carried item’s box by the status its pickup drew it by, as its check left it', () => {
    // S was checked, and picked up before the answer: its ghost in A's section names no status.
    const ghost = placements([['S', { parentId: 'A', slot: 'existing' }]]);

    expect(stubCheckReader(items, ghost, { id: 'S', status: 'done' })('S')).toEqual({
      checked: true,
      canChange: true,
      sets: 'active',
    });
    expect(stubCheckReader(items, ghost, { id: 'S', status: 'done' })('S1')).toEqual({
      checked: true,
      canChange: false,
      sets: 'done',
    });
  });
});

// ATT-9.16's chain: D is Free in w2, A is attached to D, and X to A, with X's
// own workphaseId drifted, to w3 or to none.
describe('ATT-9.16: an attached item shows with its parent, whatever its own workphaseId says', () => {
  const items = [
    item('d', { workphaseId: 'w2', position: 1 }),
    item('a', { parentId: 'd', workphaseId: 'w2', position: 1 }),
    item('x-w3', { parentId: 'a', workphaseId: 'w3', position: 2 }),
    item('x-none', { parentId: 'a', workphaseId: null, position: 3 }),
  ];

  it('is a Stub in its parent’s list and a Card in no column', () => {
    expect(getAttachedChildrenFrom(items, 'a').map(i => i.id)).toEqual(['x-w3', 'x-none']);
    expect(getWorkphaseItemsFrom(items, 'w3', FIRST)).toEqual([]);
    expect(getMergedColumnItemsFrom(items, ['w2', 'w3'], FIRST).map(i => i.id)).toEqual(['d']);
  });
});
