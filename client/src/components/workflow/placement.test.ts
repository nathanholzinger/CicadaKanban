import { describe, it, expect } from 'vitest';
import { startPopSession, type PopSession } from './popSession';
import {
  overlayFormFor,
  placementFor,
  placementRegion,
  resolvePlacementOver,
  type PlacementOver,
  type PlacementSubject,
} from './placement';
import type { DragRegion } from './dragRegions';
import type { Item, TrackingMode } from '../../types';
import { carriedItem, freeOrigin, pickup, rect, region, statusOrigin, stubOrigin } from '../../test/dragFixtures';
import { makeItem } from '../../test/itemFixture';
import {
  drawnItem,
  getMergedColumnItemsFrom,
  getStatusItemsFrom,
  getWorkphaseItemsFrom,
  type Placement,
} from './itemListOps';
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
  // `subject` builds that drag — a Free Card of `activeWorkphase` at position 1, saved as Workflow, its
  // own origin, in a workflow whose first workphase is A's — with any field overridden.
  interface SubjectFields {
    workphaseId?: string | null;
    position?: number | null;
    trackingMode?: TrackingMode;
    origin?: Placement;
    containingCardId?: string | null;
    priorPlacement?: Placement | null;
  }
  const subject = (pop: PopSession, fields: SubjectFields = {}): PlacementSubject => {
    const { workphaseId = activeWorkphase, position = 1, trackingMode = 'workflow' } = fields;
    const { containingCardId = null, priorPlacement = null } = fields;
    const origin = fields.origin ?? freeOrigin(workphaseId ?? activeWorkphase);
    const activeItem = { workphaseId, position, trackingMode };
    return { pop, activeItem, firstWorkphaseId: activeWorkphase, origin, containingCardId, priorPlacement };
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
    const drawn = drawnItem(staleDone, new Map(), 'w1');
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

// A drag's pickup and release over `items`, in a workflow whose first workphase is `firstWorkphaseId`, or
// none: `start` is the board's pickup (`test/dragFixtures.ts::pickup`), and `release` what a release of `id`
// sends with the drag at `pop` and the drop resolved to `over`, against `others`, the target list as drawn,
// less the carried item.
function dropsOver(items: readonly Item[], firstWorkphaseId: string | null) {
  const start = (id: string) => {
    const begun = pickup(id, items, firstWorkphaseId);
    if (!begun) throw new Error(`no drag starts from ${id}`);
    return begun;
  };
  const release = (
    id: string,
    pop: PopSession,
    regions: readonly DragRegion[],
    others: readonly Item[],
    over: PlacementOver = null,
  ) => {
    const begun = start(id);
    const placement = placementFor({ ...begun, pop }, regions, over);
    return toRequest(
      begun.activeItem,
      begun.origin,
      placement,
      others.filter(i => i.id !== id),
    );
  };
  return { start, release };
}

// A Quick Card's drops (wiki board-drag-interaction §5): the drag starts from the board's pickup, counts the
// Card as in the first workphase, `todo`, and a release sends what `toRequest` makes of the ghost. Merged
// column `colA` covers `todo` and `doing` and sits where the shared board's B does, so B's points aim at it;
// `colB` covers `review`, where C is; the Backlog and Done lists sit where A is.
describe('a Quick Card’s drops', () => {
  const colA = region('column:qa', B.rect, { coveredWorkphaseIds: ['todo', 'doing'], targetWorkphaseId: 'todo' });
  const colB = region('column:qb', C.rect, { coveredWorkphaseIds: ['review'], targetWorkphaseId: 'review' });
  const todoRow = region('subrow:qa:todo', B.rect, { coveredWorkphaseIds: ['todo'], targetWorkphaseId: 'todo' });
  const doingRow = region('subrow:qa:doing', C.rect, { coveredWorkphaseIds: ['doing'], targetWorkphaseId: 'doing' });
  const backlog = region('status:backlog', A.rect);
  const done = region('status:done', A.rect);
  const items = [
    makeItem('T1', { workphaseId: 'todo', position: 1 }),
    makeItem('Q', { trackingMode: 'quick', workphaseId: null, position: 2 }),
    makeItem('D1', { workphaseId: 'doing', position: 3 }),
    makeItem('R1', { workphaseId: 'review', position: 4 }),
    makeItem('X', { parentId: 'Q', workphaseId: null, position: 1 }),
  ];
  const { start, release } = dropsOver(items, 'todo');
  const inA = getMergedColumnItemsFrom(items, colA.coveredWorkphaseIds, 'todo');

  it('reads as in the first workphase where its drag starts', () => {
    expect(start('Q')).toMatchObject({
      activeItem: { workphaseId: 'todo', status: 'active', position: 2 },
      origin: { workphaseId: 'todo', status: 'active', slot: 'existing' },
    });
  });

  it('DRAG-3.47: set back down in the middle band of the column holding the first workphase, or of its sub-row, writes nothing', () => {
    expect(release('Q', hoverAt(bMiddle, [colA, colB]), [colA, colB], inA)).toBeNull();
    expect(release('Q', startPopSession(colA.key), [colA, colB], inA)).toBeNull();
    const inTodo = getWorkphaseItemsFrom(items, 'todo', 'todo');
    expect(release('Q', hoverAt(bMiddle, [todoRow, doingRow]), [todoRow, doingRow], inTodo)).toBeNull();
  });

  it('DRAG-3.48: repositioned in the column holding the first workphase, by a band or beside a neighbor, names no workphase and no tracking', () => {
    expect(release('Q', hoverAt(bTop, [colA, colB]), [colA, colB], inA)).toEqual({ anchorId: 'T1', side: 'before' });
    expect(release('Q', hoverAt(bBottom, [colA, colB]), [colA, colB], inA)).toEqual({ anchorId: 'D1', side: 'after' });
    const besideD1 = { anchorId: 'D1', side: 'after' } as const;
    expect(release('Q', startPopSession(colA.key), [colA, colB], inA, besideD1)).toEqual(besideD1);
    const inTodo = getWorkphaseItemsFrom(items, 'todo', 'todo');
    expect(release('Q', hoverAt(bTop, [todoRow, doingRow]), [todoRow, doingRow], inTodo)).toEqual({
      anchorId: 'T1',
      side: 'before',
    });
  });

  it('DRAG-3.49: dropped in another workphase’s region, names that workphase', () => {
    const inB = getWorkphaseItemsFrom(items, 'review', 'todo');
    expect(release('Q', hoverAt(cMiddle, [colA, colB]), [colA, colB], inB)).toEqual({ workphaseId: 'review' });
    const inDoing = getWorkphaseItemsFrom(items, 'doing', 'todo');
    expect(release('Q', hoverAt(cMiddle, [todoRow, doingRow]), [todoRow, doingRow], inDoing)).toEqual({
      workphaseId: 'doing',
    });
  });

  it('DRAG-3.50: dropped on the Backlog or Done column, names only the status', () => {
    const inBacklog = getStatusItemsFrom(items, 'backlog');
    expect(release('Q', hoverAt(points.inA, [backlog, colA]), [backlog, colA], inBacklog)).toEqual({
      status: 'backlog',
    });
    expect(release('Q', hoverAt(points.inA, [done, colA]), [done, colA], [])).toEqual({ status: 'done' });
  });

  it('DRAG-5.25: a Stub of a Quick Card, detached in place, is filed in the first workphase', () => {
    expect(start('X').activeItem.workphaseId).toBe('todo');
    const detach = { workphaseId: 'todo', status: 'active', isAttached: false };
    expect(release('X', startPopSession(colA.key), [colA, colB], inA)).toEqual(detach);
    const inTodo = getWorkphaseItemsFrom(items, 'todo', 'todo');
    expect(release('X', startPopSession(todoRow.key), [todoRow, doingRow], inTodo)).toEqual(detach);
  });
});

// The drops of an item saved as Quick onto the region holding the first workphase, `todo`
// (wiki board-drag-interaction §5, §8; wiki item-status §4.7): the placement leaves the choice as it was there,
// and on the Backlog and Done columns, and `workflow` on any other workphase's region, and the request names a
// workphase only for an item that lands tracked by Workflow. The board is the Quick Card's drops' above: merged
// column `colA` covers `todo` and `doing` and lists T1 and D1, where B is; `colB` covers `review` and lists R1,
// where C is; and the Backlog and Done lists sit where A is.
describe('an item saved as Quick, dropped where it keeps its choice or becomes Workflow', () => {
  const colA = region('column:qa', B.rect, { coveredWorkphaseIds: ['todo', 'doing'], targetWorkphaseId: 'todo' });
  const colB = region('column:qb', C.rect, { coveredWorkphaseIds: ['review'], targetWorkphaseId: 'review' });
  const todoRow = region('subrow:qa:todo', B.rect, { coveredWorkphaseIds: ['todo'], targetWorkphaseId: 'todo' });
  const doingRow = region('subrow:qa:doing', C.rect, { coveredWorkphaseIds: ['doing'], targetWorkphaseId: 'doing' });
  const backlog = region('status:backlog', A.rect);
  const done = region('status:done', A.rect);
  const merged = [colA, colB];
  const expanded = [todoRow, doingRow];
  const cTop = { x: cMiddle.x, y: bTop.y };
  const quick = { trackingMode: 'quick' as const, workphaseId: null };
  const board = [
    makeItem('T1', { workphaseId: 'todo', position: 1 }),
    makeItem('D1', { workphaseId: 'doing', position: 3 }),
    makeItem('R1', { workphaseId: 'review', position: 4 }),
  ];
  const inA = (items: readonly Item[]) => getMergedColumnItemsFrom(items, colA.coveredWorkphaseIds, 'todo');
  const inList = (items: readonly Item[], workphaseId: string) => getWorkphaseItemsFrom(items, workphaseId, 'todo');
  // The ghost of `id`'s drag at `pop` over `regions`, as the board's pickup starts it.
  const ghostOf = (items: readonly Item[], id: string, pop: PopSession, regions: readonly DragRegion[]) => {
    const begun = pickup(id, items, 'todo');
    if (!begun) throw new Error(`no drag starts from ${id}`);
    return placementFor({ ...begun, pop }, regions);
  };

  describe('a Card from the Backlog column', () => {
    const items = [...board, makeItem('K', { ...quick, status: 'backlog', position: 2 })];
    const { release } = dropsOver(items, 'todo');

    it('DRAG-3.51: on the region holding the first workphase names `active` and no workphase, by each band and beside a neighbor, merged or in its sub-row', () => {
      const active = { status: 'active' };
      expect(release('K', hoverAt(bTop, merged), merged, inA(items))).toEqual({
        ...active,
        anchorId: 'T1',
        side: 'before',
      });
      expect(release('K', hoverAt(bBottom, merged), merged, inA(items))).toEqual({
        ...active,
        anchorId: 'D1',
        side: 'after',
      });
      expect(release('K', hoverAt(bMiddle, merged), merged, inA(items))).toEqual(active);
      const besideT1 = { anchorId: 'T1', side: 'after' } as const;
      expect(release('K', startPopSession(colA.key), merged, inA(items), besideT1)).toEqual({ ...active, ...besideT1 });
      expect(release('K', hoverAt(bTop, expanded), expanded, inList(items, 'todo'))).toEqual({
        ...active,
        anchorId: 'T1',
        side: 'before',
      });
      // The placement leaves the choice as it was: K is drawn Quick in A, and lands so.
      expect(ghostOf(items, 'K', hoverAt(bMiddle, merged), merged)).toEqual({
        status: 'active',
        workphaseId: 'todo',
        slot: 'existing',
      });
    });

    it('DRAG-3.51: on a workphase’s region that doesn’t hold the first, names that workphase, and its placement leaves `workflow`', () => {
      expect(release('K', hoverAt(cTop, expanded), expanded, inList(items, 'doing'))).toEqual({
        workphaseId: 'doing',
        status: 'active',
        anchorId: 'D1',
        side: 'before',
      });
      expect(ghostOf(items, 'K', hoverAt(cTop, expanded), expanded)).toMatchObject({ trackingMode: 'workflow' });
      const inB = inList(items, 'review');
      expect(release('K', hoverAt(cTop, merged), merged, inB)).toEqual({
        workphaseId: 'review',
        status: 'active',
        anchorId: 'R1',
        side: 'before',
      });
      expect(release('K', hoverAt(cMiddle, merged), merged, inB)).toEqual({ workphaseId: 'review', status: 'active' });
      expect(ghostOf(items, 'K', hoverAt(cMiddle, merged), merged)).toEqual({
        status: 'active',
        workphaseId: 'review',
        trackingMode: 'workflow',
        slot: 'existing',
      });
    });

    it('DRAG-3.51: saved as Workflow instead, it names the column’s entry workphase, and its placement no choice', () => {
      const saved = [...board, makeItem('K', { status: 'backlog', workphaseId: null, position: 2 })];
      expect(dropsOver(saved, 'todo').release('K', hoverAt(bMiddle, merged), merged, inA(saved))).toEqual({
        workphaseId: 'todo',
        status: 'active',
      });
      for (const pop of [hoverAt(bMiddle, merged), hoverAt(cMiddle, merged), hoverAt(cTop, expanded)]) {
        const regions =
          pop.hover?.regionKey === todoRow.key || pop.hover?.regionKey === doingRow.key ? expanded : merged;
        expect(ghostOf(saved, 'K', pop, regions)).not.toHaveProperty('trackingMode');
      }
    });
  });

  describe('a Card from the Done column', () => {
    const items = [...board, makeItem('E', { ...quick, status: 'done', position: null, completedAt: 5 })];
    const { release } = dropsOver(items, 'todo');

    it('DRAG-3.52: on the region holding the first workphase names `active` and no workphase, and the middle band places it last by the append', () => {
      const active = { status: 'active' };
      expect(release('E', hoverAt(bTop, merged), merged, inA(items))).toEqual({
        ...active,
        anchorId: 'T1',
        side: 'before',
      });
      expect(release('E', hoverAt(bBottom, merged), merged, inA(items))).toEqual({
        ...active,
        anchorId: 'D1',
        side: 'after',
      });
      expect(release('E', hoverAt(bMiddle, merged), merged, inA(items))).toEqual(active);
      expect(ghostOf(items, 'E', hoverAt(bMiddle, merged), merged)).toEqual({
        status: 'active',
        workphaseId: 'todo',
        slot: 'append',
      });
      expect(release('E', hoverAt(bMiddle, expanded), expanded, inList(items, 'todo'))).toEqual(active);
    });
  });

  // DRAG-5.26's board: in A, Card P in todo, Card R in doing and the Quick Card Q, with the Stubs X, Y and Z
  // under them, each saved as Quick; in B, Card S in review, with V under it, saved as Quick. W, under R, is
  // saved as Workflow.
  describe('a Stub', () => {
    const stub = (id: string, parentId: string, trackingMode: 'quick' | 'workflow' = 'quick') =>
      makeItem(id, { parentId, trackingMode, workphaseId: null, position: 1 });
    const items = [
      makeItem('P', { workphaseId: 'todo', position: 1 }),
      makeItem('R', { workphaseId: 'doing', position: 2 }),
      makeItem('Q', { ...quick, position: 3 }),
      makeItem('S', { workphaseId: 'review', position: 4 }),
      stub('X', 'P'),
      stub('Y', 'R'),
      stub('Z', 'Q'),
      stub('V', 'S'),
      stub('W', 'R', 'workflow'),
    ];
    const { release } = dropsOver(items, 'todo');
    const detach = { isAttached: false };

    it('DRAG-5.26: saved as Quick, detached in place in the region holding the first workphase, names `active` and no workphase, under a Card in any of its workphases', () => {
      const atA = startPopSession(colA.key);
      for (const id of ['X', 'Y', 'Z']) {
        expect(release(id, atA, merged, inA(items))).toEqual({ ...detach, status: 'active' });
      }
      expect(release('X', startPopSession(todoRow.key), expanded, inList(items, 'todo'))).toEqual({
        ...detach,
        status: 'active',
      });
      // Y's Card is in doing, which in expanded mode is a sub-row of its own, not the first workphase's.
      expect(release('Y', startPopSession(doingRow.key), expanded, inList(items, 'doing'))).toEqual({
        ...detach,
        workphaseId: 'doing',
        status: 'active',
      });
      expect(ghostOf(items, 'Y', startPopSession(doingRow.key), expanded)).toMatchObject({ trackingMode: 'workflow' });
      // W, saved as Workflow, is filed in the workphase its Card is shown in.
      expect(release('W', atA, merged, inA(items))).toEqual({ ...detach, workphaseId: 'doing', status: 'active' });
    });

    it('DRAG-5.27: saved as Quick, keeps its choice on the region holding the first workphase and the Backlog and Done columns, and is saved as Workflow on another workphase’s', () => {
      expect(release('V', startPopSession(colB.key), merged, inList(items, 'review'))).toEqual({
        ...detach,
        workphaseId: 'review',
        status: 'active',
      });
      expect(ghostOf(items, 'V', startPopSession(colB.key), merged)).toMatchObject({ trackingMode: 'workflow' });
      expect(release('V', hoverAt(bTop, merged), merged, inA(items))).toEqual({
        ...detach,
        status: 'active',
        anchorId: 'P',
        side: 'before',
      });
      expect(release('V', hoverAt(bMiddle, merged), merged, inA(items))).toEqual({ ...detach, status: 'active' });
      const onBacklog = [backlog, colA, colB];
      expect(release('V', hoverAt(points.inA, onBacklog), onBacklog, [])).toEqual({ ...detach, status: 'backlog' });
      const onDone = [done, colA, colB];
      expect(release('V', hoverAt(points.inA, onDone), onDone, [])).toEqual({ ...detach, status: 'done' });
      for (const [pop, regions] of [
        [hoverAt(bMiddle, merged), merged],
        [hoverAt(points.inA, onBacklog), onBacklog],
        [hoverAt(points.inA, onDone), onDone],
      ] as const) {
        expect(ghostOf(items, 'V', pop, regions)).not.toHaveProperty('trackingMode');
      }
    });
  });
});

// A drag out of Unsorted's Active (no workphases) group, in a workflow with no workphase: it starts in no
// context, and a drop on the Backlog or Done column names only the status, so the item keeps its saved choice
// (wiki boards-columns-unsorted §10).
describe('a drag out of the Active (no workphases) group', () => {
  const backlog = region('status:backlog', A.rect);
  const done = region('status:done', B.rect);
  const items = [
    makeItem('Q', { trackingMode: 'quick', workphaseId: null, position: 1 }),
    makeItem('X', { workphaseId: null, position: 2 }),
  ];
  const { release } = dropsOver(items, null);
  const releaseOn = (id: string, at: typeof bMiddle, list: typeof backlog) =>
    release(id, hoverAt(at, [backlog, done]), [backlog, done], getStatusItemsFrom(items, list.statusList!));

  it('BCU-5.18: released on the Backlog or Done column, names that status and no workphase', () => {
    expect(releaseOn('Q', points.inA, backlog)).toEqual({ status: 'backlog' });
    expect(releaseOn('X', bMiddle, done)).toEqual({ status: 'done' });
  });
});
