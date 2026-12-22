import { describe, it, expect, vi } from 'vitest';
import { makeItem } from '../../test/itemFixture';
import { carriedItem, freeOrigin, statusOrigin, stubOrigin } from '../../test/dragFixtures';
import { isIdentity, toRequest, sendItemMove } from './dragRequest';
import { getWorkphaseItemsFrom, type Placement } from './itemListOps';
import type { ItemWriteTracker } from './useItemManagement';

// A placement that resolves to the item's own *origin* list and ordinal
// writes nothing.
describe('isIdentity', () => {
  const origin = freeOrigin('w2');
  const others = [{ id: 'A' }, { id: 'B' }, { id: 'C' }];

  it('DRAG-3.1, DRAG-3.2, DRAG-3.6: a different workphase is never identity, whatever the slot', () => {
    const outsiderOrigin = freeOrigin('w1');
    expect(isIdentity(outsiderOrigin, { workphaseId: 'w2', slot: 'existing' }, others)).toBe(false);
    expect(isIdentity(outsiderOrigin, { workphaseId: 'w2', slot: 'first' }, others)).toBe(false);
    expect(isIdentity(outsiderOrigin, { workphaseId: 'w2', slot: { anchorId: 'A', side: 'before' } }, others)).toBe(
      false,
    );
  });

  it('DRAG-3.12: same workphase, slot existing: always identity (middle band member)', () => {
    expect(isIdentity(origin, { workphaseId: 'w2', status: 'active', slot: 'existing' }, others)).toBe(true);
    // An omitted workphaseId or status means "unchanged" — same rule, no literal to compare.
    expect(isIdentity(origin, { slot: 'existing' }, others)).toBe(true);
  });

  it('DRAG-3.29, DRAG-3.34: a card set back down in its own Done list, naming no anchor, is identity, and any other list is not', () => {
    expect(isIdentity(statusOrigin('done'), { status: 'done', slot: 'existing' }, others)).toBe(true);
    expect(isIdentity(statusOrigin('done'), { status: 'done', slot: 'append' }, [])).toBe(true);
    expect(isIdentity(statusOrigin('done'), { status: 'backlog', slot: 'existing' }, others)).toBe(false);
    expect(isIdentity(statusOrigin('backlog'), { workphaseId: 'w1', status: 'active', slot: 'existing' }, others)).toBe(
      false,
    );
    // A Done item that still holds an old workphase is dropped on that workphase's column: now Active there.
    expect(
      isIdentity(
        { workphaseId: 'w1', status: 'done', slot: 'existing' },
        { workphaseId: 'w1', status: 'active', slot: 'existing' },
        others,
      ),
    ).toBe(false);
  });

  it('a card set back down in its own Backlog list, naming no anchor, is identity', () => {
    expect(isIdentity(statusOrigin('backlog'), { status: 'backlog', slot: 'existing' }, others)).toBe(true);
    expect(isIdentity(statusOrigin('backlog'), { status: 'backlog', slot: 'append' }, [])).toBe(true);
  });

  it('DRAG-1.24: same workphase, empty others: any slot is identity — nothing to order against', () => {
    expect(isIdentity(origin, { workphaseId: 'w2', slot: 'first' }, [])).toBe(true);
    expect(isIdentity(origin, { workphaseId: 'w2', slot: 'last' }, [])).toBe(true);
    expect(isIdentity(origin, { workphaseId: 'w2', slot: 'append' }, [])).toBe(true);
    expect(isIdentity(origin, { workphaseId: 'w2', slot: { anchorId: 'ghost', side: 'before' } }, [])).toBe(true);
  });

  it('same workphase, empty others, but a genuine outsider: not identity — the workphase itself is still changing', () => {
    const outsiderOrigin = freeOrigin('w1');
    expect(isIdentity(outsiderOrigin, { workphaseId: 'w2', slot: 'first' }, [])).toBe(false);
  });

  it('DRAG-3.7: same workphase, non-empty others, a real anchor found: not identity — a genuine reorder (top/bottom)', () => {
    expect(isIdentity(origin, { workphaseId: 'w2', slot: { anchorId: 'A', side: 'before' } }, others)).toBe(false);
    expect(isIdentity(origin, { workphaseId: 'w2', slot: 'first' }, others)).toBe(false);
    expect(isIdentity(origin, { workphaseId: 'w2', slot: 'last' }, others)).toBe(false);
  });

  it('same workphase, an anchor absent from others (hovering itself, or a stray id): identity — nothing sensible to order against', () => {
    expect(isIdentity(origin, { workphaseId: 'w2', slot: { anchorId: 'not-there', side: 'after' } }, others)).toBe(
      true,
    );
  });

  it("a parentId placement compares against the origin's own parentId, never a workphase", () => {
    const fromCard1 = stubOrigin('card-1');
    expect(isIdentity(fromCard1, { parentId: 'card-1', slot: 'existing' }, others)).toBe(true);
    expect(isIdentity(fromCard1, { parentId: 'card-2', slot: 'existing' }, others)).toBe(false);
    // A Free Card's origin has no parentId key at all to match against.
    expect(isIdentity(origin, { parentId: 'card-1', slot: 'last' }, [])).toBe(false);
  });

  // A detached child's origin is a *workphase* placement (its own, wherever
  // it currently sits on the board), never a `parentId` one, so it can never
  // collide with a re-attach's `parentId` placement, and no `isAttached`
  // guard is needed.
  it("a detached child re-attaching to its own former parent is not identity — its origin is a workphase placement, never that parent's", () => {
    const detachedChildOrigin = freeOrigin('w1');
    expect(isIdentity(detachedChildOrigin, { parentId: 'card-1', slot: 'last' }, [])).toBe(false);
    expect(isIdentity(detachedChildOrigin, { parentId: 'card-1', slot: 'existing' }, [])).toBe(false);
  });

  // A Stub previewed at its own origin (`placement.ts::placementFor`'s Descendants
  // branch, its own Card's section) — proving that's recognized as identity here too, not
  // just structurally equal by construction.
  it("a Stub's own origin, placed back at itself, is identity", () => {
    const fromCardP = stubOrigin('card-p');
    expect(isIdentity(fromCardP, fromCardP, others)).toBe(true);
  });
});

// The request a resolved placement turns into — the one adapter from the
// ghost's own terms to the item's. `item` is only consulted for its own
// current `workphaseId` and `status` (whether each field is worth sending); the
// identity check itself is `origin`'s job (`isIdentity`, tested above).
describe('TC-2.11: toRequest', () => {
  const others = [{ id: 'A' }, { id: 'B' }, { id: 'C' }];

  it('a null placement sends nothing — drawn where it already is', () => {
    expect(toRequest(carriedItem('w1'), freeOrigin('w1'), null, others)).toBeNull();
  });

  it('an identity sends nothing', () => {
    expect(toRequest(carriedItem('w2'), freeOrigin('w2'), { workphaseId: 'w2', slot: 'existing' }, others)).toBeNull();
  });

  it('DRAG-3.3: cross-column, no anchor: workphaseId alone (outsider, middle band)', () => {
    expect(toRequest(carriedItem('w1'), freeOrigin('w1'), { workphaseId: 'w2', slot: 'existing' }, others)).toEqual({
      workphaseId: 'w2',
    });
  });

  it('cross-column with a specific anchor: workphaseId + anchor + side', () => {
    expect(
      toRequest(
        carriedItem('w1'),
        freeOrigin('w1'),
        { workphaseId: 'w2', slot: { anchorId: 'A', side: 'after' } },
        others,
      ),
    ).toEqual({
      workphaseId: 'w2',
      anchorId: 'A',
      side: 'after',
    });
  });

  it("TC-7.1, TC-7.2, TC-7.4, DRAG-3.1, DRAG-3.2: first/last resolve to a concrete anchor beside others' own edge", () => {
    expect(toRequest(carriedItem('w1'), freeOrigin('w1'), { workphaseId: 'w2', slot: 'first' }, others)).toEqual({
      workphaseId: 'w2',
      anchorId: 'A',
      side: 'before',
    });
    expect(toRequest(carriedItem('w1'), freeOrigin('w1'), { workphaseId: 'w2', slot: 'last' }, others)).toEqual({
      workphaseId: 'w2',
      anchorId: 'C',
      side: 'after',
    });
  });

  it("DRAG-5.19: append names no place among others, so a detach into a populated list sends no anchor, where 'last' sends one", () => {
    const stubOriginOfP = stubOrigin('P');
    const detach = (slot: Placement['slot']) =>
      toRequest(
        carriedItem(null),
        stubOriginOfP,
        { parentId: null, workphaseId: 'w2', status: 'active', slot },
        others,
      );
    expect(detach('append')).toEqual({ workphaseId: 'w2', status: 'active', isAttached: false });
    expect(detach('last')).toEqual({
      workphaseId: 'w2',
      status: 'active',
      isAttached: false,
      anchorId: 'C',
      side: 'after',
    });
  });

  it('TC-7.3, DRAG-3.1, DRAG-3.2: first and last anchor on the rendered order, which breaks a position tie by creation time', () => {
    // Each tied pair arrives newest first, so only the tie-break puts the older one ahead.
    const rendered = getWorkphaseItemsFrom(
      [
        makeItem('B', { position: 1, createdAt: 200 }),
        makeItem('A', { position: 1, createdAt: 100 }),
        makeItem('M', { position: 3, createdAt: 50 }),
        makeItem('E', { position: 5, createdAt: 400 }),
        makeItem('D', { position: 5, createdAt: 300 }),
      ],
      'todo',
      'todo',
    );
    expect(rendered.map(i => i.id)).toEqual(['A', 'B', 'M', 'D', 'E']);
    const place = (slot: Placement['slot']) =>
      toRequest(carriedItem('w1'), freeOrigin('w1'), { workphaseId: 'todo', slot }, rendered);
    expect(place('first')).toEqual({ workphaseId: 'todo', anchorId: 'A', side: 'before' });
    expect(place('last')).toEqual({ workphaseId: 'todo', anchorId: 'E', side: 'after' });
  });

  it('DRAG-1.23, DRAG-3.33: empty others: a first-slot placement sends a bare workphase move, no anchor to resolve', () => {
    expect(toRequest(carriedItem('w1'), freeOrigin('w1'), { workphaseId: 'w2', slot: 'first' }, [])).toEqual({
      workphaseId: 'w2',
    });
  });

  it('same workphase, a real anchor: no workphaseId sent, just the anchor (in-context reorder)', () => {
    expect(
      toRequest(
        carriedItem('w2'),
        freeOrigin('w2'),
        { workphaseId: 'w2', slot: { anchorId: 'A', side: 'before' } },
        others,
      ),
    ).toEqual({
      anchorId: 'A',
      side: 'before',
    });
  });

  it("DRAG-3.28: a Done list never anchors — placementFor falls back to 'existing' for one, so toRequest never sees a first/last/anchor slot for it", () => {
    expect(
      toRequest(carriedItem('w1'), freeOrigin('w1'), { status: 'done', slot: 'existing' }, [
        { id: 'D1' },
        { id: 'D2' },
      ]),
    ).toEqual({ status: 'done' });
  });

  describe('the Backlog list', () => {
    const backlogList = [{ id: 'B1' }, { id: 'B2' }];

    it('DRAG-3.36: its top and bottom bands write the status anchored before its first item and after its last, with no workphase', () => {
      const top: Placement = { status: 'backlog', slot: 'first' };
      const bottom: Placement = { status: 'backlog', slot: 'last' };
      const first = { status: 'backlog', anchorId: 'B1', side: 'before' };
      expect(toRequest(carriedItem('w1'), freeOrigin('w1'), top, backlogList)).toEqual(first);
      expect(toRequest(carriedItem('w1'), freeOrigin('w1'), bottom, backlogList)).toEqual({
        status: 'backlog',
        anchorId: 'B2',
        side: 'after',
      });
      // A Done Card, holding no workphase and no position, is anchored the same way.
      expect(toRequest(carriedItem(null, 'done'), statusOrigin('done'), top, backlogList)).toEqual(first);
    });

    it('DRAG-3.37: its middle band writes the status alone, with no workphase and no anchor, and nothing for an item already in the list', () => {
      const keep: Placement = { status: 'backlog', slot: 'existing' };
      const append: Placement = { status: 'backlog', slot: 'append' };
      expect(toRequest(carriedItem('w1'), freeOrigin('w1'), keep, backlogList)).toEqual({ status: 'backlog' });
      // A Done Card has no position to keep: the 'append' slot, which names no anchor either.
      expect(toRequest(carriedItem(null, 'done'), statusOrigin('done'), append, backlogList)).toEqual({
        status: 'backlog',
      });
      expect(toRequest(carriedItem(null, 'backlog'), statusOrigin('backlog'), keep, backlogList)).toBeNull();
    });
  });

  it('DRAG-3.34: a drag out of Done or Backlog names the column it lands in and its status, even a workphase the row still holds', () => {
    const placement: Placement = { workphaseId: 'w1', status: 'active', slot: 'existing' };
    expect(
      toRequest(carriedItem('w1', 'done'), { workphaseId: 'w1', status: 'done', slot: 'existing' }, placement, others),
    ).toEqual({
      workphaseId: 'w1',
      status: 'active',
    });
    expect(toRequest(carriedItem(null, 'backlog'), statusOrigin('backlog'), placement, others)).toEqual({
      workphaseId: 'w1',
      status: 'active',
    });
  });

  it('writes nothing for a set-down whose request has nothing to say', () => {
    // A Backlog item that holds no position, put back among Backlog items: the 'append' slot names no place.
    expect(
      toRequest(carriedItem(null, 'backlog'), statusOrigin('backlog'), { status: 'backlog', slot: 'append' }, others),
    ).toBeNull();
  });

  it('DRAG-4.12, DRAG-5.20: an attach into a Card with no other children: parentId + isAttached, and no anchor to send', () => {
    expect(toRequest(carriedItem('w1'), freeOrigin('w1'), { parentId: 'card-1', slot: 'last' }, [])).toEqual({
      parentId: 'card-1',
      isAttached: true,
    });
  });

  it('DRAG-4.36: an attach as the last child of a Card with children: parentId + isAttached, and the anchor after its last child', () => {
    expect(
      toRequest(carriedItem('w1'), freeOrigin('w1'), { parentId: 'card-1', slot: 'last' }, [
        { id: 'S1' },
        { id: 'S2' },
      ]),
    ).toEqual({ parentId: 'card-1', isAttached: true, anchorId: 'S2', side: 'after' });
  });

  // A Descendants-layer sibling reorder — same parent as `origin`'s own, an
  // anchor slot — sends only the anchor + side. Nothing about the
  // attachment itself is in this request; only the ordinal is.
  it('DRAG-5.5: a Descendants-layer sibling reorder (parentId matching origin, an anchor slot): sends only the anchor + side', () => {
    const origin = stubOrigin('card-p');
    expect(
      toRequest(carriedItem('w1'), origin, { parentId: 'card-p', slot: { anchorId: 'S2', side: 'after' } }, [
        { id: 'S1' },
        { id: 'S2' },
      ]),
    ).toEqual({ anchorId: 'S2', side: 'after' });
  });

  // DRAG-5.17, DRAG-5.18, DRAG-5.19: detaching (`parentId: null` on the
  // placement — the render-preview signal) never sends a `parentId` field
  // at all: a detach preserves the parent (ATT-7.1), so the real parentId
  // stays whatever it already is; only `isAttached: false` is explicit.
  it('DRAG-5.17: detach (parentId: null on the placement): isAttached false, plus the list it names and the anchor', () => {
    const origin = stubOrigin('card-p');
    expect(
      toRequest(
        carriedItem('w1'),
        origin,
        { parentId: null, workphaseId: 'w2', status: 'active', slot: { anchorId: 'Q', side: 'after' } },
        [],
      ),
    ).toEqual({ workphaseId: 'w2', status: 'active', isAttached: false, anchorId: 'Q', side: 'after' });
  });

  it("DRAG-5.18: detaching in place names the Card's workphase and Active anyway, whatever the Stub's own status", () => {
    const origin = stubOrigin('card-p');
    expect(
      toRequest(
        carriedItem(null, 'backlog'),
        origin,
        { parentId: null, workphaseId: 'w1', status: 'active', slot: { anchorId: 'Q', side: 'after' } },
        [],
      ),
    ).toEqual({ workphaseId: 'w1', status: 'active', isAttached: false, anchorId: 'Q', side: 'after' });
  });

  it('DRAG-5.22: a Stub set down in the Backlog or Done list takes that status and no workphase', () => {
    for (const status of ['backlog', 'done'] as const) {
      expect(
        toRequest(carriedItem('w1'), stubOrigin('card-p'), { parentId: null, status, slot: 'existing' }, others),
      ).toEqual({
        status,
        isAttached: false,
      });
    }
  });

  // A genuinely different parent with an anchor slot (a reparent into
  // another Card's Stubs) must be a full reparent (parentId + isAttached +
  // the anchor), not a bare position-only reorder that silently drops the
  // attachment change. The branch keys on parent equality, never on the
  // slot's own shape.
  it('DRAG-4.40: a reparent with an anchor slot for a *different* parent is a full reparent-with-placement, not a bare reorder', () => {
    const origin = stubOrigin('card-p');
    expect(
      toRequest(carriedItem('w1'), origin, { parentId: 'card-q', slot: { anchorId: 'other-stub', side: 'before' } }, [
        { id: 'other-stub' },
      ]),
    ).toEqual({ parentId: 'card-q', isAttached: true, anchorId: 'other-stub', side: 'before' });
  });
});

// The "server resolution is authoritative over a stale client guess, resync
// on failure" contract, tested directly — no dnd-kit
// runtime or rendered component needed.
describe('sendItemMove', () => {
  const input = { workphaseId: 'wp-2', anchorId: 'anchor-1', side: 'after' as const };
  // The pending marker is the placement that produced `input` (toRequest's
  // own input), with its slot already the anchor `input` carries, so the
  // block records it as it is. Pinned directly rather than built from a
  // function.
  const pending: Placement = { workphaseId: 'wp-2', slot: { anchorId: 'anchor-1', side: 'after' } };
  const fakeItem = (id: string) => makeItem(id, { isAttached: 0, workphaseId: 'wp-2', position: 1.5 });
  const tracker = () => ({
    begin: vi.fn<ItemWriteTracker['begin']>(() => 7),
    complete: vi.fn<ItemWriteTracker['complete']>(() => ({ applied: true, needsResync: false })),
    fail: vi.fn<ItemWriteTracker['fail']>(),
    isPending: vi.fn<ItemWriteTracker['isPending']>(() => false),
  });

  it('TC-5a.1: begins the write with its pending placement, completes it with the response, and never resyncs', async () => {
    const updated = fakeItem('active-1');
    const moveItem = vi.fn(async () => updated);
    const writes = tracker();
    const resync = vi.fn();

    await sendItemMove(moveItem, 'active-1', input, pending, writes, resync);

    expect(writes.begin).toHaveBeenCalledWith('active-1', pending);
    expect(moveItem).toHaveBeenCalledWith('active-1', input);
    expect(writes.complete).toHaveBeenCalledWith('active-1', 7, updated);
    expect(writes.fail).not.toHaveBeenCalled();
    expect(resync).not.toHaveBeenCalled();
  });

  it('DRAG-6.6: a rejected move fails the write (the guess is dropped) and resyncs, as a failed write', async () => {
    const moveItem = vi.fn(async () => {
      throw new Error('anchorId does not reference an existing item');
    });
    const writes = tracker();
    const resync = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await sendItemMove(moveItem, 'active-1', input, pending, writes, resync);

    expect(writes.complete).not.toHaveBeenCalled();
    expect(writes.fail).toHaveBeenCalledWith('active-1', 7);
    expect(resync).toHaveBeenCalledExactlyOnceWith('write-failed');
    consoleError.mockRestore();
  });

  // The row itself is rightly dropped whole when the response is stale (a
  // newer write for the same item superseded it), but if it also disclosed
  // a reindex, those pairs renumbered other rows for real, and losing them
  // silently leaves a list that looks consistent and isn't. The
  // tracker is the one that knows staleness; this only has to act on what
  // it reports.
  it("DRAG-6.7: a stale response's own row is still discarded, but resyncs instead of losing the reindex pairs it carried", async () => {
    const updated = fakeItem('active-1');
    const moveItem = vi.fn(async () => updated);
    const writes = tracker();
    writes.complete.mockReturnValue({ applied: false, needsResync: true });
    const resync = vi.fn();

    await sendItemMove(moveItem, 'active-1', input, pending, writes, resync);

    expect(writes.complete).toHaveBeenCalledWith('active-1', 7, updated);
    expect(writes.fail).not.toHaveBeenCalled();
    expect(resync).toHaveBeenCalledExactlyOnceWith('refresh');
  });

  it('DRAG-6.7: a stale response with no reindex disclosed needs no resync', async () => {
    const updated = fakeItem('active-1');
    const moveItem = vi.fn(async () => updated);
    const writes = tracker();
    writes.complete.mockReturnValue({ applied: false, needsResync: false });
    const resync = vi.fn();

    await sendItemMove(moveItem, 'active-1', input, pending, writes, resync);

    expect(resync).not.toHaveBeenCalled();
  });
});
