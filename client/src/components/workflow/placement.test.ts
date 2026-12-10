import { describe, it, expect } from 'vitest';
import { startPopSession, type PopSession } from './popSession';
import {
  overlayFormFor,
  placementFor,
  placementRegion,
  resolvePlacementOver,
  type PlacementSubject,
} from './placement';
import { carriedItem, freeOrigin, rect, region, statusOrigin, stubOrigin } from '../../test/dragFixtures';
import { makeItem } from '../../test/itemFixture';
import { drawnItem, type Placement } from './itemListOps';
import { toRequest } from './dragRequest';
import { POP_TEST_TUNING as tuning, hoverAt, runPop, step, threeColumnBoard } from '../../test/popFixtures';

// Every wait reads its value from the tuning object (`POP_TEST_TUNING`), never a
// number such as 0.5 s.

// The shared board (`test/popFixtures.ts`): columns A, B, C, with A the origin and
// holding the Cards P (here `cardP`) and Q (`otherCard`), each a Descendants region.
const { A, B, C, P: cardP, Q: otherCard, regions, points } = threeColumnBoard();
const { bTop, bMiddle, bBottom, cMiddle, aboveP } = points;

const OUT = tuning.popDelayMs;
const IN = tuning.popInDelayMs;

describe('placementFor', () => {
  const activeWorkphase = A.coveredWorkphaseIds[0];
  // Every case before the Stub-drag block is a Free Card drag: `origin` names its
  // own workphase, or its status when the Card is dragged from the Backlog or Done list, and
  // carries no parent opinion, and `containingCardId` is null (a
  // Free Card never has one), so neither changes these cases' outcome. A Stub's
  // `origin` does: the Descendants branch reads both, and the card-list
  // branch reads `origin` to preview a Stub as Free (the describe blocks below).
  // `subject` builds that drag — a Free Card of `activeWorkphase` at position 1, its
  // own origin — with any field overridden.
  interface SubjectFields {
    workphaseId?: string | null;
    position?: number | null;
    origin?: Placement;
    containingCardId?: string | null;
    priorPlacement?: Placement | null;
  }
  const subject = (pop: PopSession, fields: SubjectFields = {}): PlacementSubject => {
    const { workphaseId = activeWorkphase, position = 1, containingCardId = null, priorPlacement = null } = fields;
    const origin = fields.origin ?? freeOrigin(workphaseId ?? activeWorkphase);
    return { pop, activeItem: { workphaseId, position }, origin, containingCardId, priorPlacement };
  };

  it('in-context: the item sorts where it already is, under its own workphase', () => {
    expect(placementFor(subject(startPopSession(A.key)), regions)).toEqual({
      workphaseId: activeWorkphase,
      status: 'active',
      slot: 'existing',
    });
  });

  // `over` is release-only: mid-drag, sortable draws the slot and the ghost
  // just sits at 'existing' (tested above with no `over` at all). These are
  // the calls `useBoardDnd.ts::handleDragEnd` makes once a real drop has
  // resolved.
  describe('over (release, in-context)', () => {
    it('DRAG-1.4, TC-2.11: a specific card: the anchor + side dnd-kit resolved, under its own workphase', () => {
      expect(
        placementFor(subject(startPopSession(A.key)), regions, {
          anchorId: 'card-x',
          side: 'after',
        }),
      ).toEqual({ workphaseId: activeWorkphase, status: 'active', slot: { anchorId: 'card-x', side: 'after' } });
    });

    it("the bare container: the same workphase-only fallback mid-drag already uses — there's no card to anchor beside", () => {
      expect(placementFor(subject(startPopSession(A.key)), regions, 'container')).toEqual({
        workphaseId: activeWorkphase,
        status: 'active',
        slot: 'existing',
      });
    });

    it('DRAG-3.28: the Done list never anchors, even onto one of its own cards — same fallback as a bare container', () => {
      const done = region('status:done', rect(0, 0, 100, 400));
      expect(
        placementFor(subject(startPopSession(done.key)), [done], {
          anchorId: 'done-card',
          side: 'before',
        }),
      ).toEqual({ status: 'done', slot: 'existing' });
    });

    it('DRAG-3.39: in the Backlog list a release takes the anchor and side it names, as in any column, and the bare container keeps the item’s position, or appends one with none', () => {
      const backlog = region('status:backlog', rect(0, 0, 100, 400));
      for (const onto of [
        { anchorId: 'B1', side: 'after' as const },
        { anchorId: 'B2', side: 'before' as const },
      ]) {
        expect(placementFor(subject(startPopSession(backlog.key)), [backlog], onto)).toEqual({
          status: 'backlog',
          slot: onto,
        });
      }
      expect(placementFor(subject(startPopSession(backlog.key)), [backlog], 'container')).toEqual({
        status: 'backlog',
        slot: 'existing',
      });
      expect(placementFor(subject(startPopSession(backlog.key), { position: null }), [backlog], 'container')).toEqual({
        status: 'backlog',
        slot: 'append',
      });
    });

    it('DRAG-3.40: a Backlog card set back down in its own slot saves the neighbor it names, and one alone in the list writes nothing', () => {
      const backlog = region('status:backlog', rect(0, 0, 100, 400));
      const own = subject(startPopSession(backlog.key), { workphaseId: null, origin: statusOrigin('backlog') });
      const backlogItem = carriedItem(null, 'backlog');
      const onto = { anchorId: 'B1', side: 'after' as const };

      const setDown = placementFor(own, [backlog], onto);
      expect(toRequest(backlogItem, statusOrigin('backlog'), setDown, [{ id: 'B1' }, { id: 'B2' }])).toEqual({
        anchorId: 'B1',
        side: 'after',
      });

      const alone = placementFor(own, [backlog], 'container');
      expect(toRequest(backlogItem, statusOrigin('backlog'), alone, [])).toBeNull();
    });

    it('a real drop always wins over priorPlacement — only the null (mid-drag) case defers to it', () => {
      const prior: Placement = { workphaseId: 'wp-elsewhere', slot: { anchorId: 'other-item', side: 'after' } };
      expect(
        placementFor(subject(startPopSession(A.key), { priorPlacement: prior }), regions, {
          anchorId: 'card-x',
          side: 'before',
        }),
      ).toEqual({ workphaseId: activeWorkphase, status: 'active', slot: { anchorId: 'card-x', side: 'before' } });
    });
  });

  it("DRAG-3.11: Board layer — the hovered band picks the slot — first, existing, last — under the region's target workphase", () => {
    expect(placementFor(subject(hoverAt(bTop)), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'first',
    });
    expect(placementFor(subject(hoverAt(bMiddle)), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'existing',
    });
    expect(placementFor(subject(hoverAt(bBottom)), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'last',
    });
  });

  it('DRAG-3.7: Board layer — a covered-set member keeps its own workphase in the preview', () => {
    const merged = region('column:m', rect(120, 0, 100, 400), {
      coveredWorkphaseIds: ['w1', 'w2'],
      targetWorkphaseId: 'w1',
    });
    const s = hoverAt(bTop, [A, merged]);
    expect(placementFor(subject(s, { workphaseId: 'w2' }), [A, merged])).toEqual({
      workphaseId: 'w2',
      status: 'active',
      slot: 'first',
    });
  });

  it("DRAG-6.33: Board layer — the Done list previews no positioned insert in any band, whatever the item's own position", () => {
    const done = region('status:done', rect(120, 0, 100, 400));
    for (const p of [bTop, bMiddle, bBottom]) {
      for (const position of [1, null]) {
        const s = hoverAt(p, [A, done]);
        expect(placementFor(subject(s, { position }), [A, done])).toEqual({ status: 'done', slot: 'existing' });
      }
    }
  });

  it('DRAG-6.34: Board layer — the Backlog list previews by band: first at the top, last at the bottom, at the kept position in the middle, or last with none to keep', () => {
    const backlog = region('status:backlog', rect(120, 0, 100, 400));
    const at = (p: typeof bTop) => hoverAt(p, [A, backlog]);
    expect(placementFor(subject(at(bTop), { position: 3 }), [A, backlog])).toEqual({
      status: 'backlog',
      slot: 'first',
    });
    expect(placementFor(subject(at(bBottom), { position: 3 }), [A, backlog])).toEqual({
      status: 'backlog',
      slot: 'last',
    });
    expect(placementFor(subject(at(bMiddle), { position: 3 }), [A, backlog])).toEqual({
      status: 'backlog',
      slot: 'existing',
    });
    // D is a Done Card taken from the Done list: no workphase, no position.
    const fromDone = subject(at(bMiddle), {
      workphaseId: null,
      position: null,
      origin: { status: 'done', slot: 'existing' },
    });
    expect(placementFor(fromDone, [A, backlog])).toEqual({ status: 'backlog', slot: 'append' });
  });

  // A row migrated to Done keeps its old workphase. The drag reads the item as drawn (`drawnItem`), whatever
  // workphase and position its row carries, so neither makes it a member of a column it isn't in or gives it a slot.
  it('DRAG-3.34: Board layer — a Done item holding a covered, non-entry workphase and a position, dropped on a merged column’s middle band, previews Active in the entry workphase, at the append slot', () => {
    const merged = region('column:m', rect(120, 0, 100, 400), {
      coveredWorkphaseIds: ['w1', 'w2'],
      targetWorkphaseId: 'w1',
    });
    const staleDone = makeItem('d', { status: 'done', workphaseId: 'w2', position: 5 });
    const drawn = drawnItem(staleDone, new Map());
    const s = hoverAt(bMiddle, [A, merged]);
    const dragged = subject(s, {
      workphaseId: drawn.workphaseId,
      position: drawn.position,
      origin: statusOrigin('done'),
    });
    expect(placementFor(dragged, [A, merged])).toEqual({ workphaseId: 'w1', status: 'active', slot: 'append' });
  });

  // No position to keep — a reopened done item, a first-time assignment —
  // takes the append fallback instead of the position-sort's null-coerced
  // top slot, in either of the two places band resolution lands on
  // 'existing'.
  it('DRAG-1.23, DRAG-3.3, DRAG-3.11, DRAG-6.10: Board layer — an active region with no anchor previews last, not existing, when the item has no position to keep', () => {
    expect(placementFor(subject(hoverAt(bMiddle), { position: null }), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'append',
    });
    const poppedIn = runPop([
      [bMiddle, 0],
      [bMiddle, OUT],
      [bMiddle, OUT + IN],
    ]);
    expect(placementFor(subject(poppedIn, { position: null }), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'append',
    });
    // The edge bands are unaffected — they already name an explicit anchor.
    expect(placementFor(subject(hoverAt(bTop), { position: null }), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'first',
    });
  });

  // The same composed question for a Free item with no position, such as a
  // reopened done one: the placement above is its request, and a request that
  // names an anchor beside the visible rows would put it there, where the
  // append fallback puts it last in the whole workflow (wiki item-positioning §2).
  describe('what an item with no position asks the server for', () => {
    const rendered = [{ id: 'a' }, { id: 'b' }];
    const reopened = carriedItem('wp-done');
    const noPosition = (pop: PopSession) => subject(pop, { workphaseId: 'wp-done', position: null });

    it('DRAG-3.3, DRAG-6.10: the Board-layer middle band sends the region’s workphase alone, with no anchor', () => {
      const placement = placementFor(noPosition(hoverAt(bMiddle)), regions);
      expect(toRequest(reopened, freeOrigin('wp-done'), placement, rendered)).toEqual({
        workphaseId: B.targetWorkphaseId,
      });
    });

    it('DRAG-6.10: a release on the bare container of the column it is already in names its workphase, which asks for the append', () => {
      const own = carriedItem(activeWorkphase);
      const placement = placementFor(subject(startPopSession(A.key), { position: null }), regions, 'container');
      expect(toRequest(own, freeOrigin(activeWorkphase), placement, rendered)).toEqual({
        workphaseId: activeWorkphase,
      });
      expect(toRequest(own, freeOrigin(activeWorkphase), placement, [])).toBeNull();
    });

    it('DRAG-3.2: the bottom band still sends the anchor after the last row', () => {
      const placement = placementFor(noPosition(hoverAt(bBottom)), regions);
      expect(toRequest(reopened, freeOrigin('wp-done'), placement, rendered)).toEqual({
        workphaseId: B.targetWorkphaseId,
        anchorId: 'b',
        side: 'after',
      });
    });

    it('DRAG-3.3: an item with a position keeps it — the middle band sends the region’s workphase alone, and its own region nothing', () => {
      const placed = (pop: PopSession) => subject(pop, { workphaseId: 'wp-done', position: 4 });
      const middle = placementFor(placed(hoverAt(bMiddle)), regions);
      expect(toRequest(reopened, freeOrigin('wp-done'), middle, rendered)).toEqual({
        workphaseId: B.targetWorkphaseId,
      });
      const own = placementFor(subject(hoverAt(points.inA)), regions);
      expect(toRequest(carriedItem(activeWorkphase), freeOrigin(activeWorkphase), own, rendered)).toBeNull();
    });
  });

  it('popped out over nothing: no placement — the card is drawn where it already is', () => {
    expect(placementFor(subject(startPopSession(null)), regions)).toBeNull();
  });

  // Re-picking up an item whose earlier write is still pending (or popping
  // back into the context it started in) must not recompute a fresh slot
  // from the raw, possibly stale item — that jumps the ghost. The prior
  // placement wins whenever there's no hover to say otherwise, in the list
  // it draws the item in.
  describe('DRAG-6.13: priorPlacement (a re-dragged item)', () => {
    const prior: Placement = {
      workphaseId: activeWorkphase,
      status: 'active',
      slot: { anchorId: 'other-item', side: 'after' },
    };

    it('in-context, no hover: the prior placement wins over a freshly computed slot', () => {
      expect(placementFor(subject(startPopSession(A.key), { priorPlacement: prior }), regions)).toBe(prior);
      // Even where the fresh computation would have said something else —
      // e.g. no position to keep, which alone would say 'append'.
      expect(placementFor(subject(startPopSession(A.key), { position: null, priorPlacement: prior }), regions)).toBe(
        prior,
      );
    });

    // X's move to B is pending, so it's drawn in B (and its drag reads B's
    // workphase, as drawn). Carried back and locked in A, the ghost is A's
    // to draw, not left behind in B.
    it("locked in a list the prior placement doesn't draw it in, it gives way to that list's own slot", () => {
      const inB = B.coveredWorkphaseIds[0];
      const pendingInB: Placement = {
        workphaseId: inB,
        status: 'active',
        slot: { anchorId: 'other-item', side: 'after' },
      };
      expect(
        placementFor(subject(startPopSession(A.key), { workphaseId: inB, priorPlacement: pendingInB }), regions),
      ).toEqual({
        workphaseId: A.targetWorkphaseId,
        status: 'active',
        slot: 'existing',
      });
    });

    it("a pending attach (the prior names a parent) never stands in for a card list's ghost", () => {
      const attaching: Placement = { parentId: 'card-y', slot: 'last' };
      expect(placementFor(subject(startPopSession(A.key), { priorPlacement: attaching }), regions)).toEqual({
        workphaseId: activeWorkphase,
        status: 'active',
        slot: 'existing',
      });
    });

    it('a pending detach (parentId: null) into this list still stands in', () => {
      const detached: Placement = { parentId: null, workphaseId: activeWorkphase, status: 'active', slot: 'last' };
      expect(placementFor(subject(startPopSession(A.key), { priorPlacement: detached }), regions)).toBe(detached);
    });

    it('a Board-layer hovered band ignores it — a genuine new region still computes its own slot', () => {
      expect(placementFor(subject(hoverAt(bTop), { priorPlacement: prior }), regions)).toEqual({
        workphaseId: B.targetWorkphaseId,
        status: 'active',
        slot: 'first',
      });
    });

    it('with no prior placement (the ordinary drag), in-context still computes the raw slot as before', () => {
      expect(placementFor(subject(startPopSession(A.key)), regions)).toEqual({
        workphaseId: activeWorkphase,
        status: 'active',
        slot: 'existing',
      });
    });
  });

  it('after popping in, the new context is where the item sorts', () => {
    const s = runPop([
      [bMiddle, 0],
      [bMiddle, OUT],
      [bMiddle, OUT + IN],
    ]);
    expect(s).toEqual(startPopSession(B.key));
    expect(placementFor(subject(s), regions)).toEqual({
      workphaseId: B.targetWorkphaseId,
      status: 'active',
      slot: 'existing',
    });
  });

  // A Stub's own origin (`{parentId, slot: 'existing'}`) through the Descendants
  // branch, and out into a card list. The carried Stub holds its Card's
  // workphase, as `dragPickup.ts::dragStartFor` gives a Stub's drag.
  describe('a Stub drag (origin carries parentId)', () => {
    const P = cardP.cardId;
    const origin = stubOrigin(P);
    const stub = (pop: PopSession, position: number | null) =>
      subject(pop, { workphaseId: activeWorkphase, position, origin, containingCardId: P });

    it('DRAG-5.20: at a *different* Card, the within-action is attach as its last child', () => {
      expect(placementFor(stub(startPopSession(otherCard.key), null), [otherCard])).toEqual({
        parentId: otherCard.cardId,
        slot: 'last',
      });
    });

    it("DRAG-5.21: at its own Descendants layer, mid-drag, it sits at origin — dnd-kit's own sortable strategy draws the reorder (this branch never sees a real `over`; a release there goes through releaseDescendants instead)", () => {
      expect(placementFor(stub(startPopSession(cardP.key), null), [cardP])).toBe(origin);
    });

    // A Stub of this Card whose own slot the section doesn't draw has no row to hold a ghost.
    it('DRAG-7.6: at its own Descendants layer with its own slot hidden, it previews as the last child', () => {
      const hidden = { ...stub(startPopSession(cardP.key), null), projection: { slotHidden: true } };
      expect(placementFor(hidden, [cardP])).toEqual({ parentId: cardP.cardId, slot: 'last' });
      const drawn = { ...stub(startPopSession(cardP.key), null), projection: { slotHidden: false } };
      expect(placementFor(drawn, [cardP])).toBe(origin);
    });

    it("DRAG-6.12: reaching a card-list region previews Free (parentId: null) and rests at the append slot, never the position-sort's stale slot", () => {
      // activeItemPosition is a real number here on purpose — a Stub's own
      // attached-siblings-scope position, which must NOT be read as "a
      // position to keep" once it's previewing into a workflow-wide list.
      expect(placementFor(stub(startPopSession(A.key), 3), regions)).toEqual({
        parentId: null,
        workphaseId: activeWorkphase,
        status: 'active',
        slot: 'append',
      });
    });

    it("DRAG-5.17, DRAG-6.12: a real anchor at the column layer resolves exactly like any Card's anchor+side", () => {
      expect(placementFor(stub(startPopSession(A.key), 3), regions, { anchorId: 'q', side: 'after' })).toEqual({
        parentId: null,
        workphaseId: activeWorkphase,
        status: 'active',
        slot: { anchorId: 'q', side: 'after' },
      });
    });

    it('DRAG-5.19, DRAG-6.12: at Board layer (genuinely popped out), it also previews Free at the append slot', () => {
      expect(placementFor(stub(hoverAt(bMiddle), 3), regions)).toEqual({
        parentId: null,
        workphaseId: B.targetWorkphaseId,
        status: 'active',
        slot: 'append',
      });
    });

    // The placement above is what the release asks the server for
    // (`dragRequest.ts::toRequest`), so the append slot has to come out as no
    // anchor: a detach with no anchor is what the server answers with the
    // append (wiki board-drag-interaction §10), where an anchor beside the
    // list's last row is the bottom band's claim.
    describe('what the append slot asks the server for', () => {
      const rendered = [{ id: 'a' }, { id: 'b' }];
      const stubItem = carriedItem(activeWorkphase);

      it('DRAG-5.19: the Board-layer middle band sends the detach, the region’s workphase and Active, with no anchor', () => {
        const placement = placementFor(stub(hoverAt(bMiddle), 3), regions);
        expect(toRequest(stubItem, origin, placement, rendered)).toEqual({
          workphaseId: B.targetWorkphaseId,
          status: 'active',
          isAttached: false,
        });
      });

      it('DRAG-5.17, DRAG-5.18: a release on the bare container of the Card’s own column names that workphase and Active too, with no anchor', () => {
        const placement = placementFor(stub(startPopSession(A.key), 3), regions, 'container');
        expect(toRequest(carriedItem(activeWorkphase), origin, placement, rendered)).toEqual({
          workphaseId: activeWorkphase,
          status: 'active',
          isAttached: false,
        });
      });

      it('DRAG-3.2, DRAG-5.19: the bottom band still sends the anchor after the last row', () => {
        const placement = placementFor(stub(hoverAt(bBottom), 3), regions);
        expect(toRequest(stubItem, origin, placement, rendered)).toEqual({
          workphaseId: B.targetWorkphaseId,
          status: 'active',
          isAttached: false,
          anchorId: 'b',
          side: 'after',
        });
      });
    });

    // The case's lock clause is the combination no other test holds: the pop machine's lock
    // (popSession.test.ts's DRAG-1.11) and the request a locked detach sends (dragRequest.test.ts's DRAG-5.17) are
    // each tested apart, and neither carries a Stub out of its Card, through Board, into a different column.
    it("DRAG-5.19: a Stub that pops out to its Card's column, then to Board, and rests in another column's middle band for popInDelayMs is locked there, and its release is that column's reposition", () => {
      const withCardP = [...regions, cardP];
      const named = { anchorId: 'c-card', side: 'after' as const };
      // Given: C is a different column, whose covered set doesn't hold the workphase P is shown in.
      expect(C.coveredWorkphaseIds).not.toContain(activeWorkphase);
      const stubItem = carriedItem(activeWorkphase, 'backlog');

      // X pops out of P's Descendants layer to P's column (the pop-out clock runs from the first sample outside)...
      let session = step(startPopSession(cardP.key), aboveP, 0, withCardP);
      session = step(session, aboveP, OUT, withCardP);
      expect(session.contextKey).toBe(A.key);
      // ...then out of A to Board, hovering C's middle band, where the pop-in clock starts...
      session = step(session, cMiddle, OUT + 1, withCardP);
      session = step(session, cMiddle, OUT + 1 + OUT, withCardP);
      const poppedAt = OUT + 1 + OUT;
      expect(session).toMatchObject({
        contextKey: null,
        hover: { regionKey: C.key, band: 'middle', since: poppedAt },
      });
      // ...and a release now, at Board layer, is the middle band's: a detach into C with no anchor.
      const atBoard = placementFor(stub(session, 3), regions, named);
      expect(toRequest(stubItem, origin, atBoard, [{ id: 'c-card' }])).toEqual({
        workphaseId: C.targetWorkphaseId,
        status: 'active',
        isAttached: false,
      });

      // Resting there for popInDelayMs locks X in C.
      session = step(session, cMiddle, poppedAt + IN - 1, withCardP);
      expect(session.contextKey).toBeNull();
      session = step(session, cMiddle, poppedAt + IN, withCardP);
      expect(session.contextKey).toBe(C.key);

      // The release is C's own reposition: the detach, C's workphase and Active, at the anchor the ghost names
      // in C. The request names no parentId, so X.parentId stays P.
      const locked = placementFor(stub(session, 3), regions, named);
      expect(locked).toEqual({ parentId: null, workphaseId: C.targetWorkphaseId, status: 'active', slot: named });
      expect(toRequest(stubItem, origin, locked, [{ id: 'c-card' }])).toEqual({
        workphaseId: C.targetWorkphaseId,
        status: 'active',
        isAttached: false,
        anchorId: 'c-card',
        side: 'after',
      });
    });

    it('DRAG-5.22: the Done list still previews existing (nothing anchorable there) even for a detaching Stub', () => {
      const done = region('status:done', rect(0, 0, 100, 400));
      expect(placementFor(stub(startPopSession(done.key), 3), [done])).toEqual({
        parentId: null,
        status: 'done',
        slot: 'existing',
      });
    });

    it('a detaching Stub in the Backlog list previews the append, since its position means nothing there', () => {
      const backlog = region('status:backlog', rect(0, 0, 100, 400));
      expect(placementFor(stub(startPopSession(backlog.key), 3), [backlog])).toEqual({
        parentId: null,
        status: 'backlog',
        slot: 'append',
      });
    });
  });

  // A Descendants layer reached by a *foreign* item: `region.cardId`
  // differs from `containingCardId` (null for a Free Card; a different Card
  // for a Stub detaching and reparenting), so the mid-drag ghost previews
  // attaching as the Card's last child. This branch never actually sees a
  // real `over`: a release goes through `useBoardDnd.ts::releaseDescendants`
  // instead.
  describe('a Descendants layer reached by a foreign item', () => {
    const P = cardP.cardId;
    const Q = otherCard.cardId;

    it("a Free Card, mid-drag: previews attaching as last child of the layer's own Card", () => {
      expect(
        placementFor(
          subject(startPopSession(cardP.key), { workphaseId: null, position: null, origin: freeOrigin('w1') }),
          [cardP],
        ),
      ).toEqual({ parentId: P, slot: 'last' });
    });

    it('a Stub detaching from a *different* Card (containingCardId !== region.cardId): the same foreign-entry rule, not parentOpinionOf(origin)', () => {
      const origin = stubOrigin(Q);
      const fromQ = subject(startPopSession(cardP.key), {
        workphaseId: null,
        position: null,
        origin,
        containingCardId: Q,
      });
      expect(placementFor(fromQ, [cardP])).toEqual({
        parentId: P,
        slot: 'last',
      });
    });

    it('the same Card as containingCardId is still the same-section rule (regression guard against always taking the foreign path)', () => {
      const origin = stubOrigin(P);
      expect(
        placementFor(
          subject(startPopSession(cardP.key), {
            workphaseId: null,
            position: null,
            origin,
            containingCardId: P,
          }),
          [cardP],
        ),
      ).toBe(origin);
    });
  });
});

// Which form the carried copy draws as — a pure read of
// `placementRegion`'s own result, per layer, and across a real pop-in and
// pop-out (not just two isolated `startPopSession` fixtures) so the
// transition itself is covered, not only its two endpoints.
describe('overlayFormFor', () => {
  it('no drag at all (undefined region): the shortCard', () => {
    expect(overlayFormFor(undefined)).toBe('short-card');
  });

  it('Board layer, merely hovering a column (not yet locked): the shortCard', () => {
    expect(overlayFormFor(placementRegion(hoverAt(bMiddle), regions))).toBe('short-card');
  });

  it('locked in a column/sub-row: the shortCard', () => {
    expect(overlayFormFor(placementRegion(startPopSession(A.key), [A]))).toBe('short-card');
  });

  it("locked at a Card's Descendants layer: the Stub", () => {
    expect(overlayFormFor(placementRegion(startPopSession(cardP.key), [cardP]))).toBe('stub');
  });

  it('DRAG-3.22, DRAG-1.35: across a real zoom-in (Column → Card’s Descendants layer) and pop-out (back to the column), the form switches both ways', () => {
    const allRegions = [...regions, cardP];
    const inCard = { x: 50, y: 100 }; // still inside column A throughout — irrelevant to *which* Card is targeted
    const outsideCard = { x: 500, y: 500 }; // outside every region
    const namedAtP = { anchorId: cardP.cardId, side: 'after' as const };
    const total = tuning.cardZoomDwellMs + tuning.cardPopInDelayMs;

    let s = startPopSession(A.key);
    expect(overlayFormFor(placementRegion(s, allRegions))).toBe('short-card');

    // Zoom in to the Card: the *named* relation dropAnchorFor answers with,
    // held through the dwell and the cue — not a hit test on where the
    // cursor physically rests.
    s = step(s, inCard, 0, allRegions, namedAtP);
    s = step(s, inCard, total, allRegions, namedAtP);
    expect(s.contextKey).toBe(cardP.key);
    expect(overlayFormFor(placementRegion(s, allRegions))).toBe('stub');

    // Pop back out to the column: the shortCard again, symmetrically.
    s = step(s, outsideCard, total, allRegions);
    s = step(s, outsideCard, total + OUT, allRegions);
    expect(s.contextKey).toBe(A.key);
    expect(overlayFormFor(placementRegion(s, allRegions))).toBe('short-card');
  });
});

// The release-only anchor/bare-container distinction, beside placementFor's
// own mid-drag half.
describe('resolvePlacementOver', () => {
  const containerId = 'column:a';

  it('no drop (over is null): the bare container', () => {
    expect(resolvePlacementOver(containerId, null, null)).toBe('container');
  });

  it("over resolves to the list's own container: the bare container, even with an anchor computed", () => {
    expect(resolvePlacementOver(containerId, 'column:a', { anchorId: 'card-x', side: 'after' })).toBe('container');
  });

  it('over names a specific card: the anchor', () => {
    expect(resolvePlacementOver(containerId, 'card-x', { anchorId: 'card-x', side: 'before' })).toEqual({
      anchorId: 'card-x',
      side: 'before',
    });
  });

  it('over names a card but the anchor came back null (e.g. alone in the list): the bare container', () => {
    expect(resolvePlacementOver(containerId, 'card-x', null)).toBe('container');
  });
});
