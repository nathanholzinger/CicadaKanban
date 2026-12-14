import { describe, it, expect } from 'vitest';
import type { DropSide } from '../../lib/hierarchyPlacement';
import { statusRegionKey, type DragRegion } from './dragRegions';
import type { DragTuning } from './dragTuning';
import {
  advanceModalHold,
  advancePopSession,
  isLocked,
  modalHoldElapsed,
  popDueAt,
  startPopSession,
  type ModalHoldTarget,
} from './popSession';
import { overlayFormFor, placementRegion } from './placement';
import { descendantsRegion, rect, region } from '../../test/dragFixtures';
import {
  POP_TEST_METRICS as metrics,
  POP_TEST_TUNING as tuning,
  runPop,
  step,
  threeColumnBoard,
} from '../../test/popFixtures';

// Every wait reads its value from the tuning object (`POP_TEST_TUNING`), never a
// number such as 0.5 s.

// The shared board (`test/popFixtures.ts`): columns A, B, C, with A the origin and
// holding the Cards P and Q, each a Descendants region.
const { A, B, C, P, Q, regions, points } = threeColumnBoard();
const { inA, bTop, bMiddle, bBottom, cMiddle, gap, inP, aboveP } = points;

const OUT = tuning.popDelayMs;
const IN = tuning.popInDelayMs;
const DWELL = tuning.cardZoomDwellMs;
const CUE = tuning.cardPopInDelayMs;

describe('locked', () => {
  it('DRAG-1.1: starts locked in the origin context with nothing tracked', () => {
    expect(startPopSession(A.key)).toEqual({ contextKey: A.key, hover: null, outsideSince: null, modalHold: null });
    expect(isLocked(startPopSession(A.key))).toBe(true);
  });

  it('inside the context nothing is tracked, and the same object comes back', () => {
    const s = startPopSession(A.key);
    expect(step(s, inA, 0, regions)).toBe(s);
  });

  it('DRAG-1.30: leaving the context starts the pop-out clock — into a gap as much as into another column, and neither is tracked beyond that', () => {
    expect(runPop([[gap, 100]])).toEqual({ ...startPopSession(A.key), outsideSince: 100 });
    expect(runPop([[bTop, 100]])).toEqual({ ...startPopSession(A.key), outsideSince: 100 });
  });

  it('DRAG-1.30: coming back inside before popDelayMs resets the clock', () => {
    const s = runPop([
      [bMiddle, 100],
      [inA, 200],
      [bMiddle, 250 + OUT],
    ]);
    expect(s.contextKey).toBe(A.key);
    expect(s.outsideSince).toBe(250 + OUT);
  });

  it('DRAG-1.3, DRAG-1.30: outside for >= popDelayMs pops out — the card belongs to nothing and the pop-in clock starts now', () => {
    const almost = runPop([
      [bMiddle, 100],
      [bMiddle, 100 + OUT - 1],
    ]);
    expect(almost.contextKey).toBe(A.key);
    const out = step(almost, bMiddle, 100 + OUT, regions);
    expect(out).toEqual({
      contextKey: null,
      outsideSince: null,
      modalHold: null,
      hover: {
        regionKey: B.key,
        band: 'middle',
        poppable: true,
        since: 100 + OUT,
      },
    });
    expect(isLocked(out)).toBe(false);
  });

  it('pops out in a gap too, with nothing hovered', () => {
    expect(
      runPop([
        [gap, 0],
        [gap, OUT],
      ]),
    ).toEqual(startPopSession(null));
  });

  it('DRAG-1.30: the clock runs wherever the cursor is outside, from whenever it first left — wandering to a different foreign point never restarts it, nor tracks anything about that point', () => {
    const s = runPop([
      [bTop, 0],
      [bBottom, OUT - 10],
    ]);
    expect(s.contextKey).toBe(A.key);
    expect(s.outsideSince).toBe(0);
    expect(s.hover).toBeNull();
  });

  it('DRAG-1.14: the distance term pops out as soon as the cursor is far enough from the context (either satisfies)', () => {
    const withDistance = { ...tuning, popDistancePx: 50 };
    const near = advancePopSession(startPopSession(A.key), { x: 140, y: 200 }, regions, withDistance, metrics, 0); // 40px past A
    expect(near.contextKey).toBe(A.key);
    const far = advancePopSession(startPopSession(A.key), { x: 170, y: 200 }, regions, withDistance, metrics, 0); // 70px past A
    expect(far.contextKey).toBeNull();
  });

  it('DRAG-1.14: with popDistancePx at 0 the distance term is off — a cursor far outside pops nothing until the clock runs out', () => {
    const off = { ...tuning, popDistancePx: 0 };
    const farOut = { x: 500, y: 200 };
    const early = advancePopSession(startPopSession(A.key), farOut, regions, off, metrics, 0);
    expect(early.contextKey).toBe(A.key);
    const late = advancePopSession(early, farOut, regions, off, metrics, OUT);
    expect(late.contextKey).toBeNull();
  });

  // `M`'s own `rect` is content-sized and stops well short of `boundsRect`,
  // the column's outer body. The space between them, below the last card, is
  // still inside the column, so it must never start the exit clock. A
  // sub-row has no such gap (its `rect` is its full bound), so it reads
  // `rect`.
  describe("DRAG-1.25: merged-column boundsRect — the 'still inside' test reads the outer body, not the content-sized rect", () => {
    const shortRect = rect(0, 0, 100, 120); // the column's own cards — y 0..120
    const outerBody = rect(0, 0, 100, 400); // the column's outer body — y 0..400
    const M = region('column:m', shortRect, { boundsRect: outerBody });

    it('below the last card but still inside the outer body: still locked, nothing tracked', () => {
      const s = step(startPopSession(M.key), { x: 50, y: 200 }, 0, [M]);
      expect(s).toEqual(startPopSession(M.key));
    });

    it('past the outer body too: the pop-out clock starts, same as any other region', () => {
      const s = step(startPopSession(M.key), { x: 50, y: 450 }, 0, [M]);
      expect(s).toEqual({ ...startPopSession(M.key), outsideSince: 0 });
    });

    it('a sub-row has no boundsRect to speak of — its own rect stays the containment test', () => {
      const sub = region('subrow:m:w1', shortRect);
      const s = step(startPopSession(sub.key), { x: 50, y: 200 }, 0, [sub]);
      expect(s).toEqual({ ...startPopSession(sub.key), outsideSince: 0 });
    });

    it('DRAG-1.14: the distance term also measures against the outer body for a merged column', () => {
      const withDistance = { ...tuning, popDistancePx: 50 };
      const near = advancePopSession(startPopSession(M.key), { x: 50, y: 430 }, [M], withDistance, metrics, 0); // 30px past the outer body
      expect(near.contextKey).toBe(M.key);
      const far = advancePopSession(startPopSession(M.key), { x: 50, y: 470 }, [M], withDistance, metrics, 0); // 70px past the outer body
      expect(far.contextKey).toBeNull();
    });
  });

  it.each(['backlog', 'done'] as const)(
    'DRAG-1.38: the %s list holds over its outer body the same way: below its last card, still locked, and past it the pop-out clock starts',
    status => {
      const L = region(statusRegionKey(status), rect(0, 0, 100, 120), { boundsRect: rect(0, 0, 100, 400) });
      expect(step(startPopSession(L.key), { x: 50, y: 200 }, 0, [L])).toEqual(startPopSession(L.key));
      expect(step(startPopSession(L.key), { x: 50, y: 450 }, 0, [L])).toEqual({
        ...startPopSession(L.key),
        outsideSince: 0,
      });
    },
  );

  it('DRAG-7.10: a Descendants region with a boundsRect is still inside over that box, the hierarchy modal’s header above its list', () => {
    const list = descendantsRegion('card-m', rect(0, 100, 200, 300), A.key, { boundsRect: rect(0, 0, 200, 400) });
    const inHeader = { x: 100, y: 40 };
    expect(step(startPopSession(list.key), inHeader, 0, [list])).toEqual(startPopSession(list.key));
    const bare = descendantsRegion('card-m', rect(0, 100, 200, 300), A.key);
    expect(step(startPopSession(bare.key), inHeader, 0, [bare])).toEqual({
      ...startPopSession(bare.key),
      outsideSince: 0,
    });
  });

  // Only the context's own box counts as inside: a Card under the modal's backdrop has a region
  // of its own, and resting over it still runs the exit clock.
  it('DRAG-7.11: resting outside the dialog, over a Card under the backdrop, runs the pop-out clock to the modal Card’s column', () => {
    const list = descendantsRegion('card-m', rect(300, 100, 200, 300), A.key, { boundsRect: rect(300, 0, 200, 400) });
    const underBackdrop = descendantsRegion('card-b', rect(10, 120, 80, 60), A.key);
    const board = [A, list, underBackdrop];
    const overBackdropCard = { x: 50, y: 150 };

    const away = step(startPopSession(list.key), overBackdropCard, 0, board);
    expect(away.contextKey).toBe(list.key);
    expect(away.outsideSince).toBe(0);
    expect(step(away, overBackdropCard, OUT - 1, board).contextKey).toBe(list.key);
    expect(step(away, overBackdropCard, OUT, board).contextKey).toBe(A.key);
  });

  // The modal's layer keeps the clock every layer has: a return into the dialog, its header
  // included, restarts it, so two short excursions never add up to a pop.
  it('DRAG-7.10: two excursions out of the hierarchy modal’s box, each shorter than popDelayMs, pop nothing: a return restarts the clock', () => {
    const list = descendantsRegion('card-m', rect(300, 100, 200, 300), A.key, { boundsRect: rect(300, 0, 200, 400) });
    const board = [A, list];
    const outside = { x: 50, y: 300 }; // in A, outside the dialog
    const inHeader = { x: 400, y: 40 };
    const locked = startPopSession(list.key);

    const away = step(locked, outside, 0, board);
    expect(away.outsideSince).toBe(0);
    const back = step(away, inHeader, OUT - 1, board);
    expect(back).toEqual(locked);

    // The second excursion runs its own clock: the two together outlast popDelayMs, and nothing pops
    // until the second alone has.
    const awayAgain = step(back, outside, OUT, board);
    expect(awayAgain.outsideSince).toBe(OUT);
    const late = step(awayAgain, outside, 2 * OUT - 1, board);
    expect(late.contextKey).toBe(list.key);
    expect(late.outsideSince).toBe(OUT);
    expect(step(late, outside, 2 * OUT, board).contextKey).toBe(A.key);
  });

  it("DRAG-3.21: at Board layer the band reads the region's live rect on every sample, not one frozen at entry", () => {
    const entered = step(startPopSession(null), { x: 170, y: 110 }, 0, regions);
    expect(entered.hover?.band).toBe('middle'); // 110 is within B's original 96..304 middle band
    // B's rect has moved (a scroll, or a sibling reflowing next to it; the
    // two are treated alike): its top edge is 40px lower, so the same point
    // now sits inside the *new* top band (edge at 40 + 96 = 136).
    const shiftedB = region(B.key, rect(120, 40, 100, 400));
    const after = step(entered, { x: 170, y: 110 }, 10, [A, shiftedB, C]);
    expect(after.hover?.band).toBe('top');
  });

  it("DRAG-3.15, DRAG-3.21: at Board layer the band also reads the region's live card count on every sample, so the one-card exception never goes stale while a region is the hover target", () => {
    const entered = step(startPopSession(null), { x: 170, y: 70 }, 0, regions);
    expect(entered.hover?.band).toBe('top'); // the 2-card edge is 96; 70 < 96
    const oneCardB = region(B.key, rect(120, 0, 100, 400), { cardCount: 1 });
    const after = step(entered, { x: 170, y: 70 }, 10, [A, oneCardB, C]);
    expect(after.hover?.band).toBe('middle'); // the one-card edge is (96 + 8) / 2 = 52; 70 >= 52
  });
});

// A locked column, sub-row or Backlog list's zoom-in candidate comes from the *named
// relation* (`dragCollision.ts::dropAnchorFor`'s answer, passed as
// `namedAnchor`), not a hit test, and it is the named Card's Descendants layer:
// the zoom lands there at once, with no stop at the Card between. `inA` below is
// deliberately nowhere near either card's rect throughout, so the pointer's
// position can't be what picks the Card. The Done list is the exception, below.
describe('a locked card list: the named-card zoom-in candidate', () => {
  const withCards = [A, B, C, P, Q];
  const namedP = (side: DropSide = 'after') => ({ anchorId: P.cardId, side });

  // The hold's stages and resets, in column A and in the Backlog list alike: DRAG-4.41 has the
  // Backlog list's zoom run as in any column. The Backlog list stands where A does and holds P and
  // Q, at the same keys and boxes, so every point and key below reads the same in both.
  const backlogList = region(statusRegionKey('backlog'), A.rect);
  const inBacklogList = (card: typeof P) => descendantsRegion(card.cardId, card.rect, backlogList.key);
  describe.each([
    { list: 'column A', inBacklog: false, L: A, cards: withCards },
    {
      list: 'the Backlog list',
      inBacklog: true,
      L: backlogList,
      cards: [backlogList, B, C, inBacklogList(P), inBacklogList(Q)],
    },
  ])('in $list', ({ inBacklog, L, cards }) => {
    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-1.4, DRAG-4.20'}: holding the named relation past the dwell shows the cue phase, still locked in the list — nothing pops on the dwell alone`, () => {
      let s = step(startPopSession(L.key), inA, 0, cards, namedP());
      expect(s.hover).toEqual({ regionKey: P.key, since: 0, poppable: true, side: 'after', phase: 'dwell' });
      s = step(s, inA, DWELL, cards, namedP());
      expect(s.hover).toEqual({ regionKey: P.key, since: 0, poppable: true, side: 'after', phase: 'cue' });
      expect(s.contextKey).toBe(L.key);
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-4.19, DRAG-4.20'}: holding it through the cue zooms straight into the named Card’s Descendants layer, wherever the bare cursor happens to be`, () => {
      const s = step(startPopSession(L.key), inA, 0, cards, namedP());
      const popped = step(s, inA, DWELL + CUE, cards, namedP());
      expect(popped.contextKey).toBe(P.key);
      expect(popped.hover).toBeNull();
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-1.4, DRAG-4.22'}: a different named card resets the hold from the dwell, even mid-cue`, () => {
      let s = step(startPopSession(L.key), inA, 0, cards, namedP());
      s = step(s, inA, DWELL + 10, cards, namedP());
      expect(s.hover?.phase).toBe('cue');
      s = step(s, inA, DWELL + 20, cards, { anchorId: Q.cardId, side: 'after' });
      expect(s.hover).toEqual({ regionKey: Q.key, since: DWELL + 20, poppable: true, side: 'after', phase: 'dwell' });
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-1.4, DRAG-4.22'}: the same card on its other side resets the hold too`, () => {
      let s = step(startPopSession(L.key), inA, 0, cards, namedP('after'));
      s = step(s, inA, DWELL + 10, cards, namedP('after'));
      expect(s.hover?.phase).toBe('cue');
      s = step(s, inA, DWELL + 20, cards, namedP('before'));
      expect(s.hover).toEqual({ regionKey: P.key, since: DWELL + 20, poppable: true, side: 'before', phase: 'dwell' });
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-4.22'}: leaving the list mid-cue clears the cue at once, and nothing counts toward a zoom in but the pop-out`, () => {
      let s = step(startPopSession(L.key), inA, 0, cards, namedP());
      s = step(s, inA, DWELL + 10, cards, namedP());
      expect(s.hover?.phase).toBe('cue');

      s = step(s, gap, DWELL + 20, cards, namedP());

      expect(s.hover).toBeNull();
      expect(s.contextKey).toBe(L.key);
      expect(popDueAt(s, tuning)).toBe(DWELL + 20 + OUT);
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-4.22'}: a pop out leaves nothing of the hold, so the list entered again starts a fresh dwell`, () => {
      let s = step(startPopSession(L.key), inA, 0, cards, namedP());
      s = step(s, inA, DWELL + 10, cards, namedP());
      s = step(s, gap, DWELL + 20, cards, namedP());
      s = step(s, gap, DWELL + 20 + OUT, cards, namedP());
      expect(s).toEqual(startPopSession(null));

      const back = DWELL + 30 + OUT;
      s = step(s, inA, back, cards, namedP());
      s = step(s, inA, back + IN, cards, namedP());

      expect(s.contextKey).toBe(L.key);
      expect(s.hover).toEqual({ regionKey: P.key, since: back + IN, poppable: true, side: 'after', phase: 'dwell' });
    });

    it(`${inBacklog ? 'DRAG-4.41' : 'DRAG-4.20'}: popDueAt schedules the dwell-end milestone first (so the cue can mount with the cursor perfectly still), then the final pop once the cue has started`, () => {
      const dwelling = step(startPopSession(L.key), inA, 0, cards, namedP());
      expect(popDueAt(dwelling, tuning)).toBe(DWELL);
      const cueing = step(dwelling, inA, DWELL, cards, namedP());
      expect(popDueAt(cueing, tuning)).toBe(DWELL + CUE);
    });
  });

  it('DRAG-4.41: in the Backlog list the zoom keys on the named relation as in any column: the named Card, wherever the cursor is', () => {
    const list = region(statusRegionKey('backlog'), rect(0, 0, 100, 400));
    const B1 = descendantsRegion('b1', rect(10, 10, 80, 100), list.key);
    const B2 = descendantsRegion('b2', rect(10, 120, 80, 100), list.key);
    const belowBoth = { x: 50, y: 300 };
    const inList = [list, B1, B2];
    for (const [named, entered] of [
      [{ anchorId: 'b1', side: 'after' as const }, B1.key],
      [{ anchorId: 'b2', side: 'before' as const }, B2.key],
    ] as const) {
      const s = step(startPopSession(list.key), belowBoth, 0, inList, named);
      expect(s.hover?.regionKey).toBe(entered);
      expect(step(s, belowBoth, DWELL + CUE, inList, named).contextKey).toBe(entered);
    }
  });

  it('DRAG-4.23: nothing named (alone in the list, or hovering nothing): no candidate at all', () => {
    const s = step(startPopSession(A.key), inA, 0, withCards, null);
    expect(s.hover).toBeNull();
  });

  it('DRAG-1.7, DRAG-1.8: a card with no registered region — an invalid target, cycle-forming or depth-capped, that resolveDragStructure never resolves a region for — is never a candidate even though it can still be named for a reorder', () => {
    const s = step(startPopSession(A.key), inA, 0, withCards, { anchorId: 'invalid', side: 'after' });
    expect(s.hover).toBeNull();
    expect(s.contextKey).toBe(A.key);
  });

  it('a Card’s Descendants layer is never a Board-layer target: the column under it is what a hover finds', () => {
    expect(step(startPopSession(null), inP, 0, [A, B, C, P]).hover?.regionKey).toBe(A.key);
  });
});

// The Done list's rows don't slide, so its zoom-in candidate is the Card under the cursor, by
// containment, and the named relation plays no part: the steps below pass a relation naming P1, or
// none, and the cursor is never over P1 unless the case says so. The carried item's own row, the ghost, sits
// first, above P1, and registers no region, as `dragStructure.ts` leaves out a Cycle-forming Card.
describe('locked in the Done list: the Card under the cursor is the zoom-in candidate', () => {
  const done = region(statusRegionKey('done'), rect(0, 0, 100, 400), { boundsRect: rect(0, 0, 100, 600) });
  const P1 = descendantsRegion('p1', rect(10, 60, 80, 40), done.key); // y 60..100
  const P2 = descendantsRegion('p2', rect(10, 110, 80, 40), done.key); // y 110..150
  const inDone = [done, P1, P2];
  const namedP1 = { anchorId: 'p1', side: 'after' as const };
  const overP1 = { x: 50, y: 80 };
  const overP2 = { x: 50, y: 130 };

  it('DRAG-4.42: resting over P2, which is not named, runs the dwell and then the cue on P2, and zooms into it', () => {
    let s = step(startPopSession(done.key), overP2, 0, inDone, namedP1);
    expect(s.hover).toEqual({ regionKey: P2.key, since: 0, poppable: true, phase: 'dwell' });
    s = step(s, overP2, DWELL, inDone, namedP1);
    expect(s.hover).toEqual({ regionKey: P2.key, since: 0, poppable: true, phase: 'cue' });
    expect(s.contextKey).toBe(done.key);
    expect(step(s, overP2, DWELL + CUE, inDone, namedP1).contextKey).toBe(P2.key);
  });

  it('DRAG-4.42: with nothing named at all, the Card under the cursor is still the candidate', () => {
    expect(step(startPopSession(done.key), overP1, 0, inDone, null).hover?.regionKey).toBe(P1.key);
  });

  it('DRAG-4.43: moving onto another Card mid-cue starts a fresh dwell on it', () => {
    let s = step(startPopSession(done.key), overP1, 0, inDone, namedP1);
    s = step(s, overP1, DWELL + 10, inDone, namedP1);
    expect(s.hover?.phase).toBe('cue');
    s = step(s, overP2, DWELL + 20, inDone, namedP1);
    expect(s.hover).toEqual({ regionKey: P2.key, since: DWELL + 20, poppable: true, phase: 'dwell' });
  });

  it.each([
    ['the ghost, first in the list', { x: 50, y: 30 }],
    ['the gap between two cards', { x: 50, y: 105 }],
    ['the list’s empty body', { x: 50, y: 500 }],
  ])('DRAG-4.43: over %s the cursor is over no Card: the cue goes, and nothing counts toward a zoom in', (_, point) => {
    let s = step(startPopSession(done.key), overP1, 0, inDone, namedP1);
    s = step(s, overP1, DWELL + 10, inDone, namedP1);
    s = step(s, point, DWELL + 20, inDone, namedP1);
    expect(s).toEqual(startPopSession(done.key));
    expect(step(s, point, DWELL + 20 + DWELL + CUE, inDone, namedP1)).toEqual(startPopSession(done.key));
  });

  it('DRAG-4.43: a Card with no registered region, an invalid target, never starts the dwell', () => {
    const overInvalid = { x: 50, y: 200 }; // a Card is drawn here, but `dragStructure.ts` gave it no region
    const s = step(startPopSession(done.key), overInvalid, 0, inDone, null);
    expect(s.hover).toBeNull();
    expect(step(s, overInvalid, DWELL + CUE, inDone, null).contextKey).toBe(done.key);
  });

  it('DRAG-4.43: leaving the list mid-cue clears the cue, and only the pop-out clock runs', () => {
    let s = step(startPopSession(done.key), overP1, 0, inDone, namedP1);
    s = step(s, overP1, DWELL + 10, inDone, namedP1);
    s = step(s, { x: 200, y: 80 }, DWELL + 20, inDone, namedP1);
    expect(s).toEqual({ ...startPopSession(done.key), outsideSince: DWELL + 20 });
  });
});

describe('locked at a Card’s Descendants layer', () => {
  const inLayer = [A, P];

  it('DRAG-1.35: there is no further child to zoom into: resting in the layer, however long, holds it', () => {
    const locked = startPopSession(P.key);
    expect(step(locked, inP, DWELL + CUE, inLayer, { anchorId: Q.cardId, side: 'after' })).toBe(locked);
  });

  it('DRAG-5.5: an excursion out of the layer shorter than popDelayMs pops nothing, and coming back resets the clock', () => {
    const locked = startPopSession(P.key);
    const away = step(locked, aboveP, 0, inLayer);
    expect(away.outsideSince).toBe(0);
    const back = step(away, inP, OUT - 1, inLayer);
    expect(back).toEqual(locked);

    // A second excursion runs its own clock: the two together outlast popDelayMs, and still nothing pops.
    const awayAgain = step(back, aboveP, OUT, inLayer);
    const s = step(awayAgain, aboveP, 2 * OUT - 1, inLayer);
    expect(s.contextKey).toBe(P.key);
    expect(s.outsideSince).toBe(OUT);
  });

  it('DRAG-5.17, DRAG-5.13: leaving the Card’s box for popDelayMs is one pop, to the column the Card sits in', () => {
    const away = step(startPopSession(P.key), aboveP, 0, inLayer);
    const popped = step(away, aboveP, OUT, inLayer);
    expect(popped.contextKey).toBe(A.key);
  });

  it('DRAG-1.14: the pop-out distance term measures against the Card’s box', () => {
    const withDistance = { ...tuning, popDistancePx: 4 };
    // `aboveP` is 5px above P's top edge, inside the column.
    const s = advancePopSession(startPopSession(P.key), aboveP, inLayer, withDistance, metrics, 0);
    expect(s.contextKey).toBe(A.key);
  });
});

// A pop-out moves one layer (DRAG-1.17) even when the context has no region
// in the sample.
describe('popping out of a context the sample has no region for', () => {
  // The owner's structural lookup: the stack doesn't change with what's visible.
  const parentKeyOf = (key: string) => (key === P.key ? A.key : null);

  it('a context clipped out of view pops to its structural parent, not straight to Board', () => {
    // Locked at descendants:card-p, scrolled out of its column's view: only the column is measured.
    const exited = advancePopSession(startPopSession(P.key), inA, [A], tuning, metrics, 0, null, parentKeyOf);
    const s = advancePopSession(exited, inA, [A], tuning, metrics, OUT, null, parentKeyOf);
    expect(s.contextKey).toBe(A.key);
  });

  it('popDelayMs = 0: the exit only starts the clock, then pops one layer, not through to Board', () => {
    const zero: DragTuning = { ...tuning, popDelayMs: 0 };
    const layerScope = [P]; // sampled while locked at the layer: no column
    const exited = advancePopSession(startPopSession(P.key), aboveP, layerScope, zero, metrics, 0, null, parentKeyOf);
    expect(exited.contextKey).toBe(P.key);
    const s = advancePopSession(exited, aboveP, layerScope, zero, metrics, 1, null, parentKeyOf);
    expect(s.contextKey).toBe(A.key);

    // The owner's next sample is scoped to the column: it pops again only if
    // the pointer really is outside it.
    const columnScope = [A, P];
    expect(advancePopSession(s, aboveP, columnScope, zero, metrics, 1, null, parentKeyOf).contextKey).toBe(A.key);
    const farOut = { x: 300, y: 300 };
    expect(advancePopSession(s, farOut, columnScope, zero, metrics, 1, null, parentKeyOf).contextKey).toBeNull();
  });
});

// The two shapes of a pop-out bound for Card P's column K: a merged column's outer body, which reaches past
// the content-sized rect its Cards fill, and an expanded column's sub-row. P sits in the top of each.
const KINDS = [
  { name: 'a merged column', K: region('column:m', rect(0, 0, 100, 120), { boundsRect: rect(0, 0, 100, 400) }) },
  { name: 'an expanded column’s sub-row', K: region('subrow:m:w1', rect(0, 0, 100, 400)) },
].map(({ name, K }) => ({ name, K, PK: descendantsRegion('card-p', rect(10, 10, 80, 100), K.key) }));
const ZERO_CLOCKS: DragTuning = {
  ...tuning,
  cardZoomDwellMs: 0,
  cardPopInDelayMs: 0,
  popInDelayMs: 0,
  popDelayMs: 0,
  popDistancePx: 10,
};
const SET_CLOCKS: DragTuning = { ...tuning, popDistancePx: 10 };
// Inside K and well outside P's box; and inside P; and far outside both P and K's bound.
const awayFromP = { x: 50, y: 200 };
const insideP = { x: 50, y: 100 };
const yanked = { x: 50, y: 500 };
// Past K's bound by 5px, under the 10px popDistancePx the cases set, and far from P all the same.
const nearK = { x: 50, y: 405 };

// The regions with the `parentRegionKey` a pop out reads logged as `<layer left> → <layer it led to>`. A pop
// out reads the layer it leaves for its parent there and nowhere else, so the log is the layers one sample
// left, in order, and where each led. A layer read twice in a row is logged once: how often it is asked
// is not what the cases are about.
function readingParents(regions: readonly DragRegion[], log: string[]): DragRegion[] {
  return regions.map(r =>
    Object.defineProperty({ ...r }, 'parentRegionKey', {
      get: () => {
        const left = `${r.key} → ${r.parentRegionKey ?? 'Board'}`;
        if (log[log.length - 1] !== left) log.push(left);
        return r.parentRegionKey;
      },
    }),
  );
}

describe.each(KINDS)('$name, with a positive popDistancePx', ({ K, PK }) => {
  const regionsOf = [K, PK];
  const namedP = { anchorId: PK.cardId, side: 'after' as const };
  const sampleAt = (
    session: ReturnType<typeof startPopSession>,
    tuningUsed: DragTuning,
    pointer: typeof yanked,
    now = 0,
  ) => advancePopSession(session, pointer, regionsOf, tuningUsed, metrics, now, namedP);

  describe('DRAG-1.37: a zero-delay pop cycle settles in the context it returns to', () => {
    it('DRAG-1.37: a sample inside K, far from the Card P it names, zooms into P and pops back out to settle in K', () => {
      const settled = sampleAt(startPopSession(K.key), ZERO_CLOCKS, awayFromP);

      expect(settled).toEqual(startPopSession(K.key));
    });

    it('DRAG-1.37: the same sample settles in K from any state K was in, a hold or an exit clock running', () => {
      const holding = {
        ...startPopSession(K.key),
        hover: { regionKey: PK.key, since: 0, poppable: true, phase: 'cue' as const },
      };
      const leaving = { ...startPopSession(K.key), outsideSince: 0 };

      expect(sampleAt(holding, ZERO_CLOCKS, awayFromP, 1)).toEqual(startPopSession(K.key));
      expect(sampleAt(leaving, ZERO_CLOCKS, awayFromP, 1)).toEqual(startPopSession(K.key));
    });

    it('DRAG-1.37: a later sample inside P, with P still named, zooms into its Descendants layer: settling the earlier one bars nothing', () => {
      const settled = sampleAt(startPopSession(K.key), ZERO_CLOCKS, awayFromP);

      expect(sampleAt(settled, ZERO_CLOCKS, insideP, 1).contextKey).toBe(PK.key);
    });

    it('DRAG-1.37: each sample far from P settles in K again, never in P', () => {
      let session = startPopSession(K.key);
      for (let now = 0; now < 5; now++) {
        session = sampleAt(session, ZERO_CLOCKS, awayFromP, now);
        expect(session.contextKey).toBe(K.key);
      }
    });
  });

  describe('DRAG-1.19: a distant yank out of a Card cascades through two pops, one layer at a time', () => {
    // Locked in P as a drag that zoomed in from outside leaves it, and as a Stub's pickup starts it.
    const zoomedIn = (tuningUsed: DragTuning) => {
      const holding = advancePopSession(startPopSession(K.key), insideP, regionsOf, tuningUsed, metrics, 0, namedP);
      return advancePopSession(holding, insideP, regionsOf, tuningUsed, metrics, DWELL + CUE, namedP);
    };
    const origins = [
      { origin: 'zoomed in from outside', from: (tuningUsed: DragTuning) => zoomedIn(tuningUsed) },
      { origin: 'picked up as P’s Stub', from: () => startPopSession(PK.key) },
    ];

    describe.each([
      { clocks: 'set clocks', tuningUsed: SET_CLOCKS },
      { clocks: 'zero clocks', tuningUsed: ZERO_CLOCKS },
    ])('at $clocks', ({ tuningUsed }) => {
      it.each(origins)('DRAG-1.19: $origin, one sample past both bounds pops to K and on to Board', ({ from }) => {
        const inP = from(tuningUsed);
        expect(inP.contextKey).toBe(PK.key);
        expect(overlayFormFor(placementRegion(inP, regionsOf))).toBe('stub');
        const layersLeft: string[] = [];

        const out = advancePopSession(
          inP,
          yanked,
          readingParents(regionsOf, layersLeft),
          tuningUsed,
          metrics,
          DWELL + CUE + 1,
        );

        // Descendants → K → Board, in that order: P's pop led to K, then K's own pop, judged on this same
        // sample, led to Board.
        expect(layersLeft).toEqual([`${PK.key} → ${K.key}`, `${K.key} → Board`]);
        expect(out).toEqual(startPopSession(null));
        expect(overlayFormFor(placementRegion(out, regionsOf))).toBe('short-card');
      });

      it.each(origins)(
        'DRAG-1.19: $origin, a sample that rests inside K, far from P, pops once and stays in K as a shortCard',
        ({ from }) => {
          const inP = from(tuningUsed);
          const layersLeft: string[] = [];

          const out = advancePopSession(
            inP,
            awayFromP,
            readingParents(regionsOf, layersLeft),
            tuningUsed,
            metrics,
            DWELL + CUE + 1,
          );

          expect(layersLeft).toEqual([`${PK.key} → ${K.key}`]);
          expect(out.contextKey).toBe(K.key);
          expect(overlayFormFor(placementRegion(out, regionsOf))).toBe('short-card');
        },
      );

      // The second pop is judged against K's own bound: a cursor far from P that is past K's bound by less
      // than popDistancePx pops P, and not K.
      it.each(origins)(
        'DRAG-1.19: $origin, a sample far from P but short of popDistancePx outside K pops once and stays in K',
        ({ from }) => {
          const layersLeft: string[] = [];

          const out = advancePopSession(
            from(tuningUsed),
            nearK,
            readingParents(regionsOf, layersLeft),
            tuningUsed,
            metrics,
            DWELL + CUE + 1,
          );

          expect(layersLeft).toEqual([`${PK.key} → ${K.key}`]);
          expect(out.contextKey).toBe(K.key);
        },
      );
    });
  });
});

describe('popped out', () => {
  const outInB = runPop([
    [bMiddle, 0],
    [bMiddle, OUT],
  ]);

  it('follows the cursor: over nothing there is no hover, and no pop pending', () => {
    const s = step(outInB, gap, OUT + 1, regions);
    expect(s).toEqual(startPopSession(null));
    expect(popDueAt(s, tuning)).toBeNull();
  });

  it('DRAG-1.11: resting in a middle band past the pop-in threshold locks the card into that column', () => {
    const almost = step(outInB, bMiddle, OUT + IN - 1, regions);
    expect(almost.contextKey).toBeNull();
    const back = step(almost, bMiddle, OUT + IN, regions);
    expect(back).toEqual(startPopSession(B.key));
  });

  it('DRAG-1.11: the pop-in clock starts at the pop-out, not at the region entry — the popped-out state is always reachable', () => {
    // Entered B at 0, popped out at OUT; pop-in is due at OUT + IN, never at OUT.
    expect(popDueAt(outInB, tuning)).toBe(OUT + IN);
  });

  it('can pop back into the column it just left', () => {
    const s = runPop(
      [
        [inA, OUT + 1],
        [inA, OUT + 1 + IN],
      ],
      outInB,
    );
    expect(s).toEqual({ contextKey: A.key, hover: null, outsideSince: null, modalHold: null });
  });

  it('DRAG-1.11: the top and bottom bands never pop in, however long; moving to another column restarts the clock', () => {
    const top = runPop(
      [
        [bTop, OUT + 1],
        [bTop, OUT + 10 * IN],
      ],
      outInB,
    );
    expect(top.contextKey).toBeNull();
    expect(top.hover?.band).toBe('top');
    const moved = step(outInB, cMiddle, OUT + IN - 1, regions);
    expect(moved.hover).toEqual({
      regionKey: C.key,
      band: 'middle',
      poppable: true,
      since: OUT + IN - 1,
    });
    expect(moved.contextKey).toBeNull();
  });

  it('DRAG-1.11: time in the top band counts toward the pop-in clock, so sliding into the middle band after it has run pops in at once', () => {
    const inTop = runPop(
      [
        [bTop, 0],
        [bTop, IN + 50],
      ],
      startPopSession(null),
    );
    expect(inTop.contextKey).toBeNull();
    expect(step(inTop, bMiddle, IN + 51, regions)).toEqual(startPopSession(B.key));
  });

  it('DRAG-1.11: leaving the region before the clock runs out and coming back starts it over', () => {
    const back = runPop(
      [
        [bMiddle, 0],
        [gap, IN - 10],
        [bMiddle, IN - 5],
      ],
      startPopSession(null),
    );
    // Past popInDelayMs from the first entry, but not from the return.
    expect(step(back, bMiddle, IN, regions).contextKey).toBeNull();
    expect(step(back, bMiddle, IN - 5 + IN, regions)).toEqual(startPopSession(B.key));
  });

  it('a drag from outside every region (Unsorted) starts popped out and locks in the same way', () => {
    const s = startPopSession(null);
    expect(isLocked(s)).toBe(false);
    expect(
      runPop(
        [
          [bMiddle, 0],
          [bMiddle, IN],
        ],
        s,
      ),
    ).toEqual(startPopSession(B.key));
  });
});

describe('popDueAt', () => {
  it('locked: the pop-out clock while outside, nothing inside', () => {
    expect(popDueAt(runPop([[bTop, 100]]), tuning)).toBe(100 + OUT);
    expect(popDueAt(runPop([[gap, 100]]), tuning)).toBe(100 + OUT);
    expect(popDueAt(startPopSession(A.key), tuning)).toBeNull();
  });

  it('DRAG-1.11: popped out, the pop-in clock only from a middle band', () => {
    expect(popDueAt(step(startPopSession(null), bMiddle, 100, regions), tuning)).toBe(100 + IN);
    expect(popDueAt(step(startPopSession(null), bTop, 100, regions), tuning)).toBeNull();
  });
});

// The hold that opens the hierarchy modal: a dwell and then a cue, keyed on where the ghost
// sits beside an overflow row, never on the named neighbor.
describe('the hierarchy modal hold', () => {
  const DWELL_M = tuning.modalHoldDwellMs;
  const CUE_M = tuning.modalHoldCueMs;
  const locked = startPopSession(P.key);
  const above: ModalHoldTarget = { ownerId: 'r', side: 'before', gap: 3, depth: 3 };
  const hold = (session = locked, target: ModalHoldTarget | null = above, now = 0) =>
    advanceModalHold(session, target, tuning, now);

  it('DRAG-7.13: a silent dwell, then a cue, then the hold has run its length', () => {
    const started = hold();
    expect(started.modalHold).toEqual({ key: 'r:before:3:3', ownerId: 'r', since: 0, phase: 'dwell' });
    // Held steady: the same session, nothing new to draw, until the dwell is over.
    expect(hold(started, above, DWELL_M - 1)).toBe(started);
    const cue = hold(started, above, DWELL_M);
    expect(cue.modalHold).toMatchObject({ since: 0, phase: 'cue' });
    expect(hold(cue, above, DWELL_M + 1)).toBe(cue);
    expect(modalHoldElapsed(cue.modalHold!, tuning, DWELL_M + CUE_M - 1)).toBe(false);
    expect(modalHoldElapsed(cue.modalHold!, tuning, DWELL_M + CUE_M)).toBe(true);
  });

  it('DRAG-7.14: resets when the gap, the depth or the side changes, and the cue goes at once', () => {
    const cue = hold(hold(), above, DWELL_M + 10);
    expect(cue.modalHold?.phase).toBe('cue');
    for (const changed of [{ gap: 6 }, { depth: 2 }, { side: 'after' as const }, { ownerId: 'r2' }]) {
      const reset = hold(cue, { ...above, ...changed }, DWELL_M + 20);
      expect(reset.modalHold, JSON.stringify(changed)).toMatchObject({ since: DWELL_M + 20, phase: 'dwell' });
    }
    // Anywhere else ends it.
    expect(hold(cue, null, DWELL_M + 20).modalHold).toBeNull();
  });

  // The layer is the Card's whole box, so its title and padding are inside it. Each sample is the
  // machine's and then the hold's, on the ghost's spot while the cursor is inside, as the board runs them.
  it('DRAG-7.14: runs on from the same start while the cursor moves into the Card’s title or padding, through the dwell and the cue, and completes there', () => {
    const inPadding = { x: 12, y: 12 }; // just inside P's box, at its corner
    const sample = (session: typeof locked, pointer: typeof inP, now: number) => {
      const moved = step(session, pointer, now, [A, P]);
      return hold(moved, moved.outsideSince === null ? above : null, now);
    };
    const started = sample(locked, inP, 0);
    expect(started.modalHold).toMatchObject({ since: 0, phase: 'dwell' });

    // Into the padding during the dwell: the same hold, and the dwell ends when it would have.
    expect(sample(started, inPadding, DWELL_M - 1)).toBe(started);
    const cue = sample(started, inPadding, DWELL_M);
    expect(cue.modalHold).toEqual({ ...started.modalHold, phase: 'cue' });

    // Back over the rows and into the padding again during the cue: still the same hold.
    const inCue = sample(sample(cue, inP, DWELL_M + 1), inPadding, DWELL_M + 2);
    expect(inCue).toBe(cue);
    expect(modalHoldElapsed(inCue.modalHold!, tuning, DWELL_M + CUE_M - 1)).toBe(false);
    expect(modalHoldElapsed(inCue.modalHold!, tuning, DWELL_M + CUE_M)).toBe(true);
  });

  it('DRAG-7.14: the hold starts over after it ended, with a fresh dwell', () => {
    const ended = hold(hold(), null, 100);
    expect(hold(ended, above, 200).modalHold).toMatchObject({ since: 200, phase: 'dwell' });
  });

  it('DRAG-7.13: popDueAt reports the cue, then the end of the hold', () => {
    expect(popDueAt(hold(), tuning)).toBe(DWELL_M);
    const cue = hold(hold(), above, DWELL_M);
    expect(popDueAt(cue, tuning)).toBe(DWELL_M + CUE_M);
  });

  it('DRAG-7.14: resting outside the layer ends the hold: it runs with the cursor inside', () => {
    const running = hold();
    const away = step(running, aboveP, 10, [A, P]);
    expect(away.modalHold).toBeNull();
    expect(away.outsideSince).toBe(10);
  });

  // Resting outside already ends the hold, so a pop with one running can't come through `step`:
  // the session is built with a hold and an outside clock that has run out.
  it('a pop out of the layer starts a fresh session, with no hold carried over', () => {
    const running = { ...hold(), outsideSince: 0 };
    expect(running.modalHold).not.toBeNull();
    const popped = step(running, aboveP, OUT, [A, P]);
    expect(popped.contextKey).toBe(A.key);
    expect(popped.modalHold).toBeNull();
  });
});
