// The pop state machine of the board drag gesture: which layer a drag is
// locked into, and the clocks that move it one layer in or out
// (wiki board-drag-interaction §1.1, §3, §3.1 and §6.1). Pure: a session
// value and a transition on each pointer sample. No React, no dnd-kit, no
// timers — the hook that owns the gesture supplies the clock and the measured
// regions. It holds no placement rules: `placement.ts::placementFor` reads the
// session to name the ghost and the release, and never writes it.
//
// States: locked into a context (a card list, or a Card's Descendants
// layer), or popped out to Board (`contextKey === null`). What moves between
// them:
//   - Pop out, from any layer: the cursor stays outside the context past
//     `popDelayMs`, or gets `popDistancePx` beyond it. The drag lands on the
//     context's parent, read off `DragRegion.parentRegionKey`: the card list
//     for a Card's Descendants layer, Board for a card list.
//   - Pop in, Board → a card list: the cursor rests in its region past
//     `popInDelayMs`, and is in the middle band when that runs out.
//   - Zoom in, a card list → a Card's Descendants layer: the named relation,
//     or in the Done list the Card under the cursor, holds through the dwell and
//     then the cue (`zoomCandidate`).
// A sample enters each context at most once. A transition re-evaluates the same sample in the context it
// lands in, so a zoom into a Card the cursor is far from would pop straight back out, and zoom in again,
// for as long as the clocks and the distance allow. A transition to a context the sample has already been
// in, the one it started in included, takes that context and stops: the sample settles where the cycle
// began. An outward cascade enters each context once, so it runs as before.
// Not a layer change: the hold that opens the hierarchy modal (wiki board-drag-interaction
// §7.3). It runs inside the Descendants layer, keyed on the projection's gap and depth beside
// an overflow row (`advanceModalHold`), and the owner opens the modal when it has elapsed.

import type { DragTuning } from './dragTuning';
import {
  cardListAt,
  containsPoint,
  descendantsRegionKey,
  isCardList,
  offersNoPlacement,
  type CardListRegion,
  type DragRegion,
  type Point,
  type Rect,
} from './dragRegions';
import { bandFor, distanceOutside, type Band, type ShortCardMetrics } from './dragBands';
// The named anchor arrives as plain data (`{anchorId, side}`), the way
// `pointer`, `regions` and `tuning` do, so this module never touches dnd-kit.
import type { AnchorRelation, DropSide } from '../../lib/hierarchyPlacement';

export interface PopHover {
  regionKey: string;
  /**
   * When this hover began — the pop-in clock. Restarts whenever the
   * hovered region changes.
   */
  since: number;
  /**
   * Board layer only: the band a release would commit right now (exactly
   * the middle band is `poppable`, below). Undefined for a locked
   * card list's hover on one of its own Cards — that hover has no
   * band at all, just a flat "long enough" duration check.
   */
  band?: Band;
  /**
   * Whether resting here past its own clock pops the candidate in. A card
   * list candidate: the middle band. A Card's Descendants layer: always,
   * since it has no band. Set once here, so no call site re-derives it from
   * the kind.
   */
  poppable?: boolean;
  /**
   * Locked card list only: the side `dropAnchorFor` named alongside
   * this candidate card. Holding the same card on its *other* side is a
   * different named relation (wiki board-drag-interaction §6.1) even though
   * `regionKey` alone wouldn't show it, so this is part of the reset key,
   * compared alongside `regionKey`. Undefined in the Done list, whose candidate is the Card under
   * the cursor, with no side.
   */
  side?: DropSide;
  /**
   * Locked card list only: which stage of the hold this candidate is
   * in — `'dwell'` (nothing shown yet) until `cardZoomDwellMs` elapses,
   * `'cue'` from then until the pop. Recomputed from `since` on every
   * sample, not set once, so a hold that crosses the boundary with the
   * cursor perfectly still still returns a changed `PopHover`. The owner
   * re-renders only on a changed session (`useBoardDnd.ts::evaluatePop`),
   * so otherwise the cue would wait for a pointermove that may not come
   * before the pop is due.
   */
  phase?: 'dwell' | 'cue';
}

// The hold that opens the hierarchy modal, while the ghost sits directly above or below an
// overflow row at its level. `key` is what it holds steady, the gap and the depth with the row:
// it resets when any of them changes, and not while the carried copy moves within the gap.
export interface ModalHold {
  key: string;
  /** The row whose hidden children the overflow row stands for: where the cue shows. */
  ownerId: string;
  since: number;
  /** `'dwell'` shows nothing; `'cue'` runs until the modal opens. Recomputed from `since` every sample, as `PopHover.phase` is. */
  phase: 'dwell' | 'cue';
}

// What the projection says the hold is on: the overflow row's owner, which side of the row the
// ghost sits, and the gap and depth it holds.
export interface ModalHoldTarget {
  ownerId: string;
  side: DropSide;
  gap: number;
  depth: number;
}

export interface PopSession {
  /**
   * The region the carried item currently belongs to — and is clamped
   * to. Null while popped out (Board layer), and from the start for a drag
   * that began outside every region (Unsorted is drag-source only).
   */
  contextKey: string | null;
  /**
   * Board layer: the cursor is hovering a card list, tracked for its
   * band and its own zoom-in clock. Locked in a card list: the *named*
   * card (`dropAnchorFor`'s own answer, not the cursor's physical position), or in the Done list
   * the Card under the cursor, is tracked toward zooming into its Descendants layer (no band). Null
   * otherwise — including always, while locked into a Descendants layer, which
   * has no further child to zoom into.
   */
  hover: PopHover | null;
  /** Locked only: when the cursor left the context — the pop-out clock. Null while it's inside. */
  outsideSince: number | null;
  /** Locked at a Descendants context only: the hold that opens the hierarchy modal. Null otherwise, and on every layer change. */
  modalHold: ModalHold | null;
}

// The parent of a context the machine can't see: its region missing from
// the sample, clipped out of view, so its own `parentRegionKey` can't be
// read off it. The owner passes a structural lookup (the parent chain
// doesn't depend on what's visible); without one, a pop-out from a context
// it can't see lands on Board, skipping the layer between
// (wiki board-drag-interaction §1.1, rule 2).
export type ParentKeyOf = (contextKey: string) => string | null;
const NO_PARENT_LOOKUP: ParentKeyOf = () => null;

export function startPopSession(contextKey: string | null): PopSession {
  return { contextKey, hover: null, outsideSince: null, modalHold: null };
}

// Whether the card is currently bounded by a context.
export function isLocked(session: PopSession): boolean {
  return session.contextKey !== null;
}

// The machine's state by name — the board root's `data-drag-state` (the
// E2E surface) and the tuning panel's readout both print this, so there is
// one spelling.
export type PopState = 'locked' | 'popped-out';

export function popState(session: PopSession): PopState {
  return isLocked(session) ? 'locked' : 'popped-out';
}

// How long a zoom-in into a Card's Descendants layer takes: the dwell *plus*
// the cue — the whole hold. The one place that total is computed, read by
// both the pop check below and `popDueAt`. (A Board-layer hover on a
// card list waits `popInDelayMs` instead.)
function zoomInDelay(tuning: DragTuning): number {
  return tuning.cardZoomDwellMs + tuning.cardPopInDelayMs;
}

// One pointer sample. Returns the same object when nothing changed, so a
// caller can skip a re-render. A transition that changes `contextKey`
// re-evaluates the very same pointer sample against the new layer before
// returning. "One layer at a time" limits what a *single* transition may
// skip; it doesn't wait for a fresh pointermove to notice the next one is
// already due, so a decisive pull cascades through two pops at once.
export function advancePopSession(
  session: PopSession,
  pointer: Point,
  regions: readonly DragRegion[],
  tuning: DragTuning,
  metrics: ShortCardMetrics,
  now: number,
  // The live named relation, `dragCollision.ts::dropAnchorFor`'s own
  // answer. Only a locked card list other than the Done list consults it, below, so a caller
  // at any other layer may leave it out.
  namedAnchor: AnchorRelation | null = null,
  parentKeyOf: ParentKeyOf = NO_PARENT_LOOKUP,
): PopSession {
  const sample: Sample = { pointer, regions, tuning, metrics, now, namedAnchor, parentKeyOf };
  return advance(session, sample, new Set([session.contextKey]));
}

// Everything one pointer sample reads, bar the session, which changes as it transitions.
interface Sample {
  pointer: Point;
  regions: readonly DragRegion[];
  tuning: DragTuning;
  metrics: ShortCardMetrics;
  now: number;
  namedAnchor: AnchorRelation | null;
  parentKeyOf: ParentKeyOf;
}

// `entered`: the contexts this sample has been in so far, `null` for Board (see `transitionTo`).
function advance(session: PopSession, sample: Sample, entered: ReadonlySet<string | null>): PopSession {
  const { pointer, regions, tuning, metrics, now, parentKeyOf } = sample;
  if (session.contextKey === null) {
    // Board layer: a Card is never a target here (one layer at a time) —
    // only a card list (a column, a sub-row, or the Backlog or Done list) is
    // hoverable, both for its own band and for the zoom-in clock into it.
    // `cardListAt(regions, pointer)` finds exactly those.
    const region = cardListAt(regions, pointer);
    if (!region) return session.hover ? { ...session, hover: null } : session;
    const hover = hoverFor(session.hover, region, pointer, metrics, now);
    if (hover.poppable && now - hover.since >= tuning.popInDelayMs) {
      return transitionTo(region.key, sample, entered);
    }
    return hover === session.hover ? session : { ...session, hover };
  }

  // Locked (any layer): a release commits this context's own within-action
  // no matter where the bare cursor is. What's left to track: has the
  // cursor left long/far enough to pop back out (to the parent layer, read
  // straight off `parentRegionKey` — null for every card list, so a
  // locked one always pops to Board with no branch); and, in a card list,
  // is a Card's Descendants layer held long enough to zoom into it
  // (`zoomCandidate`); a Descendants layer has no further child to zoom into.
  const contextRegion = regions.find(r => r.key === session.contextKey);
  const inside = contextRegion !== undefined && containsPoint(containmentRect(contextRegion), pointer);

  if (inside) {
    const hover =
      contextRegion && isCardList(contextRegion) ? zoomCandidate(session.hover, contextRegion, sample) : null;
    if (hover) {
      if (hover.poppable && now - hover.since >= zoomInDelay(tuning)) {
        return transitionTo(hover.regionKey, sample, entered);
      }
      return hover === session.hover && session.outsideSince === null
        ? session
        : { ...session, hover, outsideSince: null };
    }
    return session.hover === null && session.outsideSince === null
      ? session
      : { ...session, hover: null, outsideSince: null };
  }

  const outsideSince = session.outsideSince ?? now;
  if (popOutDue(contextRegion, pointer, tuning, now, session.outsideSince)) {
    const parentKey = contextRegion ? contextRegion.parentRegionKey : parentKeyOf(session.contextKey);
    return transitionTo(parentKey, sample, entered);
  }
  // Resting outside the context is no hold on anything inside it.
  return session.hover === null && session.outsideSince === outsideSince && session.modalHold === null
    ? session
    : { ...session, hover: null, outsideSince, modalHold: null };
}

// Every "pop into/out of `key`": a fresh session at `key`, re-evaluated
// against this same pointer sample right away (see the comment above
// `advancePopSession` on why that re-evaluation can't wait for the next
// `pointermove`), unless this sample has been in `key` already: then the fresh session is the
// answer, and the sample is done (see the header).
function transitionTo(key: string | null, sample: Sample, entered: ReadonlySet<string | null>): PopSession {
  const session = startPopSession(key);
  return entered.has(key) ? session : advance(session, sample, new Set(entered).add(key));
}

// A locked card list's zoom-in candidate, a Card's Descendants layer (wiki board-drag-interaction
// §6.1). In the Done list, which offers no placement (`dragRegions.ts::offersNoPlacement`), it's the
// Card under the cursor: its rows don't slide, so that Card holds still and resting on it has one
// meaning. In any other card list it's the Card the named relation names.
function zoomCandidate(current: PopHover | null, list: CardListRegion, sample: Sample): PopHover | null {
  const { pointer, regions, tuning, now, namedAnchor } = sample;
  return offersNoPlacement(list)
    ? cardUnderCursorCandidate(current, list, pointer, regions, tuning, now)
    : namedCardCandidate(current, namedAnchor, regions, tuning, now);
}

// The named relation's candidate: not whichever Card the cursor physically rests on, but the Card `dropAnchorFor` names as a
// neighbor of the ghost — the same relation the live blue line draws
// (`dragChrome.tsx::useLiveDropSide`) — and the candidate is that Card's
// Descendants layer. Holding that relation steady is the signal
// (wiki board-drag-interaction §6.1). `namedAnchor` is null with nothing
// named (alone in the list, or hovering nothing) — no candidate.
//
// Resolving the name against `regions` — rather than trusting it outright
// — is what keeps an invalid target (Cycle-forming, Depth-capped) from
// ever becoming a candidate, with no validity check of its own: it relies on
// `dragStructure.ts::resolveDragStructure` registering a `descendants:` region
// only for a Valid Card, bar the Stub drag's own containing Card, which always has one so the drag can
// return to it. An invalid Card can still be named for a reposition, but a foreign one is never a
// zoom-in candidate (wiki board-drag-interaction §3.2).
//
// `since` resets on *either* a different card or the same card's other
// side (`PopHover.side`).
function namedCardCandidate(
  current: PopHover | null,
  namedAnchor: AnchorRelation | null,
  regions: readonly DragRegion[],
  tuning: DragTuning,
  now: number,
): PopHover | null {
  if (!namedAnchor) return null;
  const key = descendantsRegionKey(namedAnchor.anchorId);
  const region = regions.find(r => r.key === key);
  return region ? heldCandidate(current, region.key, namedAnchor.side, tuning, now) : null;
}

// The Done list's: the Card whose box holds the cursor, which both stages, the dwell and the cue, key
// on (wiki board-drag-interaction §3.1). Over the ghost, a gap between two cards or
// the list's empty body, the cursor is over no Card, so nothing starts, and a hold resets as it
// leaves one. The carried item is Cycle-forming to itself, so its own Card, the ghost, registers no
// region, and neither does an invalid target, by the same rule as `namedCardCandidate`'s.
function cardUnderCursorCandidate(
  current: PopHover | null,
  list: CardListRegion,
  pointer: Point,
  regions: readonly DragRegion[],
  tuning: DragTuning,
  now: number,
): PopHover | null {
  const card = regions.find(
    r => r.kind === 'descendants' && r.parentRegionKey === list.key && containsPoint(r.rect, pointer),
  );
  return card ? heldCandidate(current, card.key, undefined, tuning, now) : null;
}

// A zoom-in candidate held on `regionKey` (and, for a named relation, `side`): its `since` carries
// over while both are what `current` holds, and restarts when either changes. `phase` is recomputed
// every call from `now - since`, so a hold that crosses the dwell boundary still returns a
// genuinely different object even with a motionless cursor (`popDueAt`
// below schedules a timer for exactly that moment).
function heldCandidate(
  current: PopHover | null,
  regionKey: string,
  side: DropSide | undefined,
  tuning: DragTuning,
  now: number,
): PopHover {
  const staying = current?.regionKey === regionKey && current.side === side ? current : null;
  const since = staying?.since ?? now;
  const phase: NonNullable<PopHover['phase']> = now - since < tuning.cardZoomDwellMs ? 'dwell' : 'cue';
  return staying && staying.phase === phase ? staying : { regionKey, since, poppable: true, side, phase };
}

// A Board-layer hover on a card list. A locked card list's Card
// candidate comes from `zoomCandidate` instead. Keeps the entry time while
// the cursor stays in the same region, returning the same object when nothing
// tracked has changed. The band is read off the region's *live* rect and card
// count: the reservation is exact, so the hover never changes the region's
// size.
function hoverFor(
  current: PopHover | null,
  region: CardListRegion,
  pointer: Point,
  metrics: ShortCardMetrics,
  now: number,
): PopHover {
  const staying = current?.regionKey === region.key ? current : null;
  const since = staying?.since ?? now;
  const band = bandFor(pointer.y, region, metrics);
  const poppable = band === 'middle';
  return staying && staying.band === band ? staying : { regionKey: region.key, band, poppable, since };
}

// The rect the locked-context "is the cursor still inside" test (above)
// and `popOutDue`'s distance term measure against. A merged column, the Backlog
// list or the Done list must never pop out while the cursor is still somewhere inside it
// (wiki board-drag-interaction §2). `rect`/`contentRect` are content-sized,
// so a short list's own empty space below its last card is
// nowhere in that box; `boundsRect` (a list bounded by its outer body,
// `dragRegions.ts::boundedByOuterBody`, or the hierarchy modal's list) is that
// outer, un-clipped body, or the modal's whole box with its header, instead.
// `rect` itself stays content-sized:
// enlarging it would move the Board-layer bottom-band boundary down with
// it, turning that same empty space into the *middle* band (no-op) instead
// of *bottom* (append). A sub-row's own `rect` already is its full bound,
// and a Card's has no such ambiguity, so both fall through unchanged.
//
// Not the inverse of `dragOverlayGeometry.ts::clampToCurrentContext`'s
// free y: that decides how far the carried copy follows the cursor,
// this decides whether the context still holds, and a list bounded by its
// outer body answers the two against different boxes.
function containmentRect(region: DragRegion): Rect {
  return region.boundsRect ?? region.rect;
}

// `outsideSince` is the pop-out clock as this sample found it: null when
// the cursor has only just left. The time term needs a clock an *earlier*
// sample started, so a zero `popDelayMs` pops on the next sample, never the
// one that noticed the exit. A transition's own re-evaluation reads the new
// context against regions sampled for the old one, where the new context
// is missing (so "outside"), and a zero delay would pop straight on from
// there, cascading to Board in one sample. The owner's next sample, scoped
// to the new context, is the real read.
function popOutDue(
  contextRegion: DragRegion | undefined,
  pointer: Point,
  tuning: DragTuning,
  now: number,
  outsideSince: number | null,
): boolean {
  if (outsideSince !== null && now - outsideSince >= tuning.popDelayMs) return true;
  if (tuning.popDistancePx <= 0) return false;
  return (
    contextRegion !== undefined && distanceOutside(pointer, containmentRect(contextRegion)) >= tuning.popDistancePx
  );
}

// When the pending transition would fire if the cursor didn't move — for
// the owner to schedule a timer. Null when nothing is pending. At most one
// of {a locked pop-out, a locked zoom-in, a Board-layer pop-in, the modal
// hold} is ever pending at once (advancePopSession never sets both `hover`
// and `outsideSince`, and the modal hold runs only while the cursor is
// inside the Descendants layer, with neither set), so there's no ambiguity
// about which clock this reports.
// The two hover clocks are one expression over `hover.poppable`: a hover
// with a `phase` is a locked card list's zoom-in candidate
// (`heldCandidate`, the only hover that sets one) and runs the dwell
// and then the cue (`zoomInDelay`); any other is a Board-layer hover on a
// card list (`popInDelayMs`). The modal hold has a clock of its own,
// `modalHoldDueAt`, ahead of them.
export function popDueAt(session: PopSession, tuning: DragTuning): number | null {
  if (session.contextKey !== null && session.outsideSince !== null) return session.outsideSince + tuning.popDelayMs;
  // A hold on the modal runs only with the cursor inside, where no hover is pending.
  if (session.modalHold) return modalHoldDueAt(session.modalHold, tuning);
  const hover = session.hover;
  if (!hover?.poppable) return null;
  // A zoom-in candidate's hold has an intermediate milestone worth its own
  // timer — the dwell's own end, when the cue mounts — not just the final
  // pop. Without this, a hold with the pointer perfectly still would only
  // ever schedule the final pop, and the cue would never appear until it
  // was already over.
  if (hover.phase === 'dwell') return hover.since + tuning.cardZoomDwellMs;
  return hover.since + (hover.phase === 'cue' ? zoomInDelay(tuning) : tuning.popInDelayMs);
}

// The hold that opens the hierarchy modal (wiki board-drag-interaction §7.3): a Card's zoom-in
// shape, a silent dwell and then a cue, but keyed on what the ghost holds steady rather than the
// named neighbor. Beside an overflow row the named neighbor flips between "after the owner" and
// "before the overflow row" as the carried copy crosses the ghost's middle
// (`dragCollision.ts::dropAnchorFor`) while the gap stays the same, and a clock keyed on it would
// restart on each flip. `target` is null with the ghost anywhere else, which ends the hold.
//
// Returns the same session when nothing changed. `phase` is recomputed from `since` every sample,
// so a hold that crosses the dwell with the cursor perfectly still still returns a changed
// session, which is what makes the owner re-render and mount the cue.
export function advanceModalHold(
  session: PopSession,
  target: ModalHoldTarget | null,
  tuning: DragTuning,
  now: number,
): PopSession {
  const next = nextModalHold(session.modalHold, target, tuning, now);
  return next === session.modalHold ? session : { ...session, modalHold: next };
}

function nextModalHold(
  current: ModalHold | null,
  target: ModalHoldTarget | null,
  tuning: DragTuning,
  now: number,
): ModalHold | null {
  if (!target) return null;
  const key = `${target.ownerId}:${target.side}:${target.gap}:${target.depth}`;
  const staying = current?.key === key ? current : null;
  const since = staying?.since ?? now;
  const phase: ModalHold['phase'] = now - since < tuning.modalHoldDwellMs ? 'dwell' : 'cue';
  return staying && staying.phase === phase ? staying : { key, ownerId: target.ownerId, since, phase };
}

function modalHoldDueAt(hold: ModalHold, tuning: DragTuning): number {
  return hold.since + tuning.modalHoldDwellMs + (hold.phase === 'cue' ? tuning.modalHoldCueMs : 0);
}

// Whether the hold has run its whole length, dwell and cue: the modal opens now.
export function modalHoldElapsed(hold: ModalHold, tuning: DragTuning, now: number): boolean {
  return now - hold.since >= tuning.modalHoldDwellMs + tuning.modalHoldCueMs;
}
