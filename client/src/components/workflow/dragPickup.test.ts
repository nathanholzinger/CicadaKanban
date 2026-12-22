// `dragStartFor`: where an item's drag starts, read from the board's items and the writes still in flight.
// The same derivation, reached through the hook, is what `useBoardDnd.test.ts`'s pickup cases check.

import { describe, it, expect } from 'vitest';
import type { Item } from '../../types';
import { makeItem } from '../../test/itemFixture';
import { dragStartFor } from './dragPickup';
import { NO_PLACEMENTS, getAttachedChildrenFrom, type Placement, type Placements } from './itemListOps';

const CAP = 4;
// The workflow's first workphase, where a Quick Card is drawn. An item saved as Workflow reads it only to
// know that the workflow has one.
const FIRST = 'todo';

function startOf(id: string, items: Item[], placements: Placements = NO_PLACEMENTS) {
  return dragStartFor(id, items, placements, FIRST, CAP, parentId =>
    getAttachedChildrenFrom(items, parentId, placements),
  );
}

describe('dragStartFor', () => {
  describe('an item the board can’t start a drag from', () => {
    it('is none for an id the board doesn’t hold', () => {
      expect(startOf('missing', [makeItem('a')])).toBeNull();
    });

    it('is none for a Stub with no Free ancestor to start in', () => {
      // X is attached to a parent the board doesn't hold, so its ancestry never reaches a Card.
      expect(startOf('x', [makeItem('x', { parentId: 'gone' })])).toBeNull();
    });
  });

  describe('a Free Card', () => {
    it('starts in its own list, with no containing Card and nothing pending', () => {
      const start = startOf('x', [makeItem('x', { workphaseId: 'wp1', position: 3 })])!;

      expect(start.activeItem).toMatchObject({ id: 'x', status: 'active', workphaseId: 'wp1', position: 3 });
      expect(start.origin).toEqual({ workphaseId: 'wp1', status: 'active', slot: 'existing' });
      expect(start.containingCardId).toBeNull();
      expect(start.priorPlacement).toBeNull();
      expect(start.branch).toBeNull();
    });

    it('starts where a write still in flight put it, and keeps that write’s marker as its prior placement', () => {
      // X is stored in wp1; its move to wp2 is pending, so the board draws it in wp2.
      const moving: Placement = { workphaseId: 'wp2', status: 'active', slot: 'last' };
      const start = startOf('x', [makeItem('x', { workphaseId: 'wp1' })], new Map([['x', moving]]))!;

      expect(start.priorPlacement).toBe(moving);
      expect(start.activeItem.workphaseId).toBe('wp2');
      expect(start.origin).toEqual({ workphaseId: 'wp2', status: 'active', slot: 'existing' });
    });

    it('starts with no workphase and no position when drawn Done, whatever its row still holds', () => {
      // X is stored Active in wp1 with a position; its move to Done is pending.
      const done: Placement = { status: 'done', slot: 'append' };
      const start = startOf('x', [makeItem('x', { workphaseId: 'wp1', position: 3 })], new Map([['x', done]]))!;

      expect(start.activeItem).toMatchObject({ status: 'done', workphaseId: null, position: null });
      expect(start.origin).toEqual({ status: 'done', slot: 'existing' });
    });

    it('takes its attached descendants with it', () => {
      const items = [makeItem('x'), makeItem('s', { parentId: 'x' })];

      expect(startOf('x', items)!.branch).toMatchObject({ children: 1, descendants: 1 });
    });
  });

  describe('a Stub', () => {
    it('starts in its containing Card, from its own direct parent', () => {
      // G is under S, which is under C: the Card it starts in is C, and its origin is S.
      const items = [makeItem('c'), makeItem('s', { parentId: 'c' }), makeItem('g', { parentId: 's' })];
      const start = startOf('g', items)!;

      expect(start.containingCardId).toBe('c');
      expect(start.origin).toEqual({ parentId: 's', slot: 'existing' });
    });

    it('takes its containing Card’s drawn workphase, not its own stored one', () => {
      // S's row holds a stale workphase, and C's own move to wp2 is still pending.
      const items = [makeItem('c', { workphaseId: 'wp1' }), makeItem('s', { parentId: 'c', workphaseId: 'stale' })];
      const moving: Placement = { workphaseId: 'wp2', status: 'active', slot: 'last' };

      expect(startOf('s', items, new Map([['c', moving]]))!.activeItem.workphaseId).toBe('wp2');
    });

    it('is no Stub once its detach is pending: it starts as a Card of its own', () => {
      const items = [makeItem('p'), makeItem('c', { parentId: 'p' })];
      const detaching: Placement = { parentId: null, slot: 'last' };
      const start = startOf('c', items, new Map([['c', detaching]]))!;

      expect(start.containingCardId).toBeNull();
      expect(start.origin).toMatchObject({ slot: 'existing' });
    });
  });
});
