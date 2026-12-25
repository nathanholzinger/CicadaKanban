import { expect, type Locator, type Page } from '@playwright/test';
import { CARD_LIST_REGION_SELECTOR } from '../../client/src/components/workflow/dragRegions';
import { DESCENDANTS_INDENT_PX } from '../../client/src/components/cardMetrics';
import { dragOverlay } from './boardLocators';
import {
  DEFAULT_DRAG_TUNING,
  DRAG_TUNING_STORAGE_KEY,
  type DragTuning,
} from '../../client/src/components/workflow/dragTuning';

// The one recipe for driving this app's @dnd-kit drags from Playwright: the
// board's, and the project sidebar's.
//
// dnd-kit's PointerSensor (activationConstraint: { distance: 5 }) needs a
// real pointerdown, then movement past that 5px threshold to activate the
// drag, then pointermoves it can sample as it goes (its rect and collision
// recalculation keeps up with several, not one jump), then pointerup to drop.
// Playwright's `dragTo()`/`dragAndDrop()` are mouse events too, but press on
// the source, move to the target in a single step unless told otherwise, and
// release: no movement past the activation distance first, no samples in
// between, no pause where a pop-machine clock has to run, and a target found
// once, before the board moves. A drag that has to hold at a point while a
// clock runs, or aim at where the board has settled, goes through this helper.
//
// `resolveTarget` is a callback, not a static point: the board reflows under
// a live drag (the ghost opens a gap, a Card grows or shrinks), shifting
// whichever card used to sit where the target was. A point measured once
// can go stale the moment that happens, so this approaches in two passes:
// once toward the target as measured after the pickup, then again after
// re-measuring it once that approach has reflowed the board, for the final,
// precise approach. A point aimed at a collision slot is measured in layout
// space (`boxOf`), which is the space dnd-kit resolves collisions in — see its
// comment for the trap that avoids. A gesture may also aim by what the user
// sees, from `paintedBoxOf` or the browser's hit-testing, when the painted
// position is the thing under test.
//
// A drag is locked in the context it started in, and a release commits that
// context's own within-action wherever the cursor rests: hovering another
// column previews nothing there, and a cross-column `dragTo` released before
// a clock has run lands in the origin. Once the pop-out clock (or distance) has
// popped the drag out it is at Board layer, where the hovered column's *band*
// decides a release; resting in a column's middle band past the pop-in delay
// locks the drag into that column instead, and that column's within-action
// applies. A spec that needs a particular band seeds the pop threshold
// (`POP_OUT_ONLY`), waits for the pop out (`awaitPoppedOut`), and aims at the
// band.
export type Point = { x: number; y: number };

// Pointer down on `source` and past the activation distance — the drag is
// now live (onDragStart has fired) but nothing has been dropped. Pair with
// `release` or `cancel`. Exposed on its own so a spec can assert what the
// board shows *during* a drag without committing a drop.
//
// Deliberately no wait after activation: the in-context sortable preview
// starts animating the moment the drag begins, and the other suites' card
// targeting is tuned to the timing of an immediate approach. The gap that
// matters is the one *before* pickup — see `release`.
export async function pickUp(page: Page, source: Locator): Promise<Point> {
  return pickUpAt(page, await center(source));
}

// `pickUp` at a point, for a press on part of an element, such as a row's indent.
export async function pickUpAt(page: Page, start: Point): Promise<Point> {
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 10, start.y + 10, { steps: 5 });
  return start;
}

// Activates with one pointer sample, leaving no later in-drag movement before the caller observes pickup.
export async function pickUpBeforeMove(page: Page, source: Locator): Promise<Point> {
  const start = await center(source);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 6, start.y, { steps: 1 });
  return start;
}

export interface GeometryFrame {
  [key: string]: Array<{
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    ghost: string | null;
  }>;
}

// Records screen geometry and the app's ghost-depth attribute on each animation frame and DOM change.
// It observes the page, never feeds geometry back into the app, and retains transient painted states.
export async function recordGeometry(page: Page, selectors: Record<string, string>) {
  const key = `geometry-${Date.now()}-${Math.random()}`;
  await page.evaluate(
    ({ key, selectors }) => {
      const records: GeometryFrame[] = [];
      let last = '';
      let frameId = 0;
      let stopped = false;
      const sample = () => {
        const frame: GeometryFrame = {};
        for (const [name, selector] of Object.entries(selectors)) {
          frame[name] = [...document.querySelectorAll(selector)]
            .map(element => {
              const rect = element.getBoundingClientRect();
              return {
                text: element.textContent?.trim() ?? '',
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height,
                ghost: element.getAttribute('data-drag-ghost'),
              };
            })
            .filter(rect => rect.width > 0 && rect.height > 0);
        }
        const serialized = JSON.stringify(frame);
        if (serialized !== last) {
          records.push(frame);
          last = serialized;
        }
      };
      const tick = () => {
        if (stopped) return;
        sample();
        frameId = requestAnimationFrame(tick);
      };
      const observer = new MutationObserver(sample);
      observer.observe(document, { childList: true, subtree: true, attributes: true, characterData: true });
      tick();
      (window as unknown as Record<string, unknown>)[key] = {
        records,
        stop() {
          sample();
          stopped = true;
          cancelAnimationFrame(frameId);
          observer.disconnect();
        },
      };
    },
    { key, selectors },
  );
  return {
    async stop(): Promise<GeometryFrame[]> {
      return page.evaluate(key => {
        const registry = window as unknown as Record<string, { records: GeometryFrame[]; stop(): void }>;
        const record = registry[key];
        record.stop();
        delete registry[key];
        return record.records;
      }, key);
    },
  };
}

// Hover the live drag over a point, in enough steps for dnd-kit's collision
// detection to keep up.
export async function hoverTo(page: Page, target: Point) {
  await page.mouse.move(target.x, target.y, { steps: 15 });
  await page.mouse.move(target.x, target.y, { steps: 2 }); // let the re-bucket preview/reflow settle
}

// One pointer sample at the target, for a drop immediately after the last crossed row.
export async function moveOnce(page: Page, target: Point) {
  await page.mouse.move(target.x, target.y, { steps: 1 });
}

// Drop wherever the pointer is, and wait for dnd-kit to be idle again: a
// pointerdown that lands while its drop animation is still winding down can
// fail to activate the next drag, and a spec that then hovers and releases
// asserts against a gesture that never happened. The DragOverlay copy
// (`boardLocators.ts::dragOverlay`) is there for exactly this wait, and then a beat
// for the click dnd-kit swallows after a drag (`POST_DRAG_CLICK_GUARD_MS`).
export async function release(page: Page) {
  await page.mouse.up();
  await settled(page);
}

// Abandon the drag without dropping: dnd-kit's PointerSensor cancels on
// Escape (onDragCancel fires, nothing is written), then the button is let go.
export async function cancel(page: Page) {
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await settled(page);
}

// dnd-kit stops the click that follows a drag from reaching the page for 50ms after the drag ends
// (`AbstractPointerSensor`'s document click listener). A copy that glides to its drop outlives that, but
// one that is already at its place, such as the project sidebar's set down in its own slot, goes at
// once, so a click right after the wait for the copy would be swallowed. A little past the 50ms.
const POST_DRAG_CLICK_GUARD_MS = 60;

async function settled(page: Page) {
  await expect(dragOverlay(page)).toHaveCount(0, { timeout: 2000 });
  await page.waitForTimeout(POST_DRAG_CLICK_GUARD_MS);
}

export async function dragTo(page: Page, source: Locator, resolveTarget: () => Promise<Point>) {
  await pickUp(page, source);
  await hoverTo(page, await resolveTarget());
  // Re-resolve after the reflow (see header comment) for the precise approach.
  const refined = await resolveTarget();
  await page.mouse.move(refined.x, refined.y, { steps: 10 });
  await page.mouse.move(refined.x, refined.y, { steps: 2 });
  await release(page);
}

// The element's box in *layout* space — its bounding rect with every CSS
// transform on it and its ancestors subtracted. That is the space dnd-kit's
// collision detection works in: droppable rects are measured at drag start
// and not re-measured while the sortable preview slides neighbours around
// with transforms, so a point aimed at a card's *visual* rect mid-drag can
// be nearest a different card's collision rect ("after A" resolving as
// "before E"). Layout shifts — the ghost
// inserted into another column's list — are real re-measures and show up
// here as they should.
export async function boxOf(locator: Locator) {
  const box = await locator.evaluate(el => {
    const rect = el.getBoundingClientRect();
    let dx = 0;
    let dy = 0;
    for (let node: Element | null = el; node; node = node.parentElement) {
      const transform = getComputedStyle(node).transform;
      if (transform && transform !== 'none') {
        const matrix = new DOMMatrix(transform);
        dx += matrix.e;
        dy += matrix.f;
      }
    }
    return { x: rect.x - dx, y: rect.y - dy, width: rect.width, height: rect.height };
  });
  if (box.width === 0 && box.height === 0) throw new Error('drag target not visible/measurable');
  return box;
}

// The element's box as it is painted right now, every transform included: what the user sees,
// where `boxOf` is what dnd-kit's collision sees. For asserting where something is drawn, such as
// the ghost under the cursor, and for a gesture that aims by what is drawn on purpose. Never for
// aiming at a collision slot, which is `boxOf`'s.
export async function paintedBoxOf(locator: Locator, { layoutSize = false }: { layoutSize?: boolean } = {}) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('element not visible/measurable');
  // A rotated copy's painted axis-aligned bounds grow even though its drag
  // box does not. Keep the observed screen centre/translation and optionally
  // measure its layout dimensions, without changing styles or reading app geometry.
  if (layoutSize) {
    const size = await locator.evaluate(element => {
      if (!(element instanceof HTMLElement)) throw new Error('layout size needs an HTML element');
      return { width: element.offsetWidth, height: element.offsetHeight };
    });
    return { x: box.x + (box.width - size.width) / 2, y: box.y + (box.height - size.height) / 2, ...size };
  }
  return box;
}

// Reads rendered text rows, available text bounds and overflow state; padding is not a text row.
export async function textLayoutOf(locator: Locator) {
  return locator.evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const tops = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0).map(rect => rect.y);
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      rows: new Set(tops).size,
      client: element.clientWidth,
      scroll: element.scrollWidth,
      clips: style.overflowX === 'hidden' || style.overflowX === 'clip',
      contentLeft: rect.x + element.clientLeft + parseFloat(style.paddingLeft),
      contentRight: rect.x + element.clientLeft + element.clientWidth - parseFloat(style.paddingRight),
    };
  });
}

// Reads one atomic screen snapshot of matching text elements, including rows whose names are clipped to zero width.
export async function paintedTextRows(locator: Locator) {
  return locator.evaluateAll(elements =>
    elements
      .map(element => {
        const rect = element.getBoundingClientRect();
        return { text: (element.textContent ?? '').trim(), y: rect.y, height: rect.height };
      })
      .filter(row => row.height > 0),
  );
}

// A point on the element's vertical centre line, `fraction` of the way down
// its box — the one shape every "aim at part of a card / a band of a
// region" helper reduces to.
export async function atFraction(locator: Locator, fraction: number): Promise<Point> {
  const box = await boxOf(locator);
  return { x: box.x + box.width / 2, y: box.y + box.height * fraction };
}

export async function center(locator: Locator): Promise<Point> {
  return atFraction(locator, 0.5);
}

// The top/bottom quarter of a card or Stub row. Neither picks a side of the
// row hovered, in a column, a sub-row or a Descendants section alike:
// dnd-kit's shuffle decides the ghost's slot, so aim at the row whose slot
// the ghost should take, and the drop lands there —
// `dragCollision.ts::dropAnchorFor`'s own lean, not a raw which-half read, so
// long as the dragged item is in the hovered row's list.
export async function topQuarter(locator: Locator): Promise<Point> {
  return atFraction(locator, 0.15);
}

export async function bottomQuarter(locator: Locator): Promise<Point> {
  return atFraction(locator, 0.85);
}

// Move sideways from an explicit current point by board hierarchy indents.
// The point makes repeated tabs relative to the caller's last aim, not a stale pickup.
export async function tabBy(page: Page, from: Point, n: number): Promise<Point> {
  const target = { x: from.x + n * DESCENDANTS_INDENT_PX, y: from.y };
  await hoverTo(page, target);
  return target;
}

// How far past the ghost's middle `setBackDownLeaning` carries the dragged
// copy — well clear of the middle either way, well short of the next card.
const LEAN_PX = 15;

// Pick a card up and set it back down in its own slot, the dragged copy
// just above or below the ghost's middle. The card's own row is `over`
// (nothing shuffles), and the lean picks which neighbor the drop names: up,
// "after" the card above; down, "before" the card below. One slot in the
// column, but not in the workflow-wide order when items from another
// workphase sit between the two neighbors — which is what a case using
// this is for.
export async function setBackDownLeaning(page: Page, card: Locator, lean: 'up' | 'down') {
  const home = await center(card);
  await pickUp(page, card);
  await hoverTo(page, { x: home.x, y: home.y + (lean === 'up' ? -LEAN_PX : LEAN_PX) });
  await release(page);
}

// The point midway across the horizontal gap between two side-by-side
// elements (`left`'s right edge to `right`'s left edge), at `left`'s
// vertical centre — over no column, no region, nothing droppable.
export async function gapBetween(left: Locator, right: Locator): Promise<Point> {
  const a = await boxOf(left);
  const b = await boxOf(right);
  return { x: (a.x + a.width + b.x) / 2, y: a.y + a.height / 2 };
}

// The pop machine's state as the board root reports it (`data-drag-state`,
// `data-drag-context`). These retry until the attribute matches, so a spec
// waits for a clock to run out by asserting the state it produces rather
// than sleeping a guessed margin past the threshold. `timeout` must cover
// every clock that has to fire first (e.g. pop-out then pop-in).
export const dragMachine = (page: Page) => page.locator('[data-drag-state]');

export async function awaitDragState(page: Page, state: 'locked' | 'popped-out', timeout?: number) {
  await expect(dragMachine(page)).toHaveAttribute('data-drag-state', state, { timeout });
}

// The Descendants layer's live gap and depth, as the board root reports them
// (`data-drag-projection`): `"<gap>:<depth>:<valid>"`, the gap counted among all
// the Card's hierarchy rows, those behind an overflow row included, without the
// dragged subtree, the depth from the Card's own children at 0. Retries until it matches.
export async function awaitProjection(page: Page, projection: string | RegExp, timeout?: number) {
  await expect(dragMachine(page)).toHaveAttribute('data-drag-projection', projection, { timeout });
}

// The hold that opens the hierarchy modal, as the board root reports it (`data-drag-modal-hold`):
// `"<overflow row owner id>:<dwell|cue>"`. `null` asserts no hold is running. Retries until it
// matches.
export async function awaitModalHold(page: Page, hold: string | RegExp | null, timeout?: number) {
  if (hold === null) await expect(dragMachine(page)).not.toHaveAttribute('data-drag-modal-hold', /./, { timeout });
  else await expect(dragMachine(page)).toHaveAttribute('data-drag-modal-hold', hold, { timeout });
}

// `null` asserts no context at all (popped out).
export async function awaitDragContext(page: Page, regionKey: string | null, timeout?: number) {
  if (regionKey === null) await expect(dragMachine(page)).not.toHaveAttribute('data-drag-context', /./, { timeout });
  else await expect(dragMachine(page)).toHaveAttribute('data-drag-context', regionKey, { timeout });
}

// "Drop past the end of the column": just inside the bottom edge of its
// drag region — its bounded box (a region stops at the column body, not
// its outer group), not the column group's footer/"+ Add item" row below
// that box, which is nowhere to the pop machine. In another column that
// lands in the bottom band (after the last item). In the card's own column
// it's in-context, where dnd-kit's closestCorners (a nearest-corner
// heuristic, not a hit test) resolves to the column container or its last
// card depending on the column's height — the append the other suites
// assert. A Card carries `[data-drag-region]` too (its root element is its
// Descendants region), so a bare `.last()` would pick the last Card instead of
// the column's own region (or, in expanded mode, its last sub-row) — landing
// inside a card rather than genuinely past the column's content.
// `CARD_LIST_REGION_SELECTOR` names the column/sub-row kinds positively, so a
// region kind added later isn't swept in as it would be by an "anything but
// `descendants:`" exclusion.
export async function pastColumnEnd(columnGroup: Locator): Promise<Point> {
  const region = columnGroup.locator(CARD_LIST_REGION_SELECTOR).last();
  const box = (await region.count()) > 0 ? await boxOf(region) : await boxOf(columnGroup);
  return { x: box.x + box.width / 2, y: box.y + box.height - 5 };
}

// Seeds the dev/test panel's own storage key with `override` merged over
// the defaults, before the page loads — the one recipe for tuning a drag
// gesture spec. Returns the merged tuning so a caller can still
// compute a wait off the *configured* value, never a literal.
export async function seedDragTuning(page: Page, override: Partial<DragTuning> = {}): Promise<DragTuning> {
  const tuning = { ...DEFAULT_DRAG_TUNING, ...override };
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
    DRAG_TUNING_STORAGE_KEY,
    JSON.stringify(tuning),
  ] as const);
  return tuning;
}

// The board read the client makes when it resyncs.
export const boardReload = (page: Page) =>
  page.waitForResponse(res => res.request().method() === 'GET' && /\/api\/boards\/[^/?]+$/.test(res.url()));

// A threshold seeded far longer than any single hover in these gestures
// could last, so an accidental pop under a slow run never fires — never a
// value anything computes a wait *from*. A Card zoom runs two clocks of its
// own, `cardZoomDwellMs` and then the cue's `cardPopInDelayMs`, and every
// preset that doesn't zoom into a Card sets the cue to this, so a gesture that
// holds still beside a Card before its release can't zoom into it.
const NEVER_MS = 60_000;

// One named slack, added atop however many of the configured clocks a wait
// has to cover. Not tuned by feel like the clocks themselves — just enough margin
// for the sample-driven cascade after the last clock's own due time to
// actually land before Playwright's own wait gives up.
const CLOCK_SLACK_MS = 2000;

// A wait long enough to cover every one of `clocks` firing in sequence,
// plus one slack margin — the one spelling of "these thresholds, back to
// back, plus a little room," used wherever a spec waits past more than one
// clock (a two- or three-layer pop cascade) rather than re-adding the same
// margin at each call site.
export function clocksMargin(...clocks: number[]): number {
  return clocks.reduce((sum, ms) => sum + ms, 0) + CLOCK_SLACK_MS;
}

// Every pop clock absurdly high: nothing pops, ever — a spec whose subject
// isn't pop timing at all (drag-target classification; an in-context
// reorder that merely brushes across another column) seeds this so an
// incidental pop can't fire mid-gesture.
export const NO_POP: Partial<DragTuning> = {
  popDelayMs: NEVER_MS,
  popInDelayMs: NEVER_MS,
  cardZoomDwellMs: NEVER_MS,
  cardPopInDelayMs: NEVER_MS,
};
// A band only ever means anything at Board layer — locked always commits
// its own context, regardless of a foreign hover. So a case that wants to reach a
// *band* needs to actually get to Board layer first: a short pop-out delay,
// paired with a pop-in delay long enough that resting in the target's own
// middle band (also its pop-eligible zone) never completes a second,
// unwanted pop before the case releases.
export const POP_OUT_ONLY: Partial<DragTuning> = {
  popDelayMs: 150,
  popInDelayMs: NEVER_MS,
  cardPopInDelayMs: NEVER_MS,
};
// Short enough for both clocks to run out while the cursor rests: pop out
// of the origin context, then in to whichever one it's resting over.
export const SUSTAINED: Partial<DragTuning> = { popDelayMs: 150, popInDelayMs: 150, cardPopInDelayMs: NEVER_MS };
// NO_POP and POP_OUT_ONLY with the pop's travel off, so the carried card jumps to the cursor.
export const NO_POP_NO_SNAP: Partial<DragTuning> = { ...NO_POP, popSnapMs: 0 };
export const POP_OUT_ONLY_NO_SNAP: Partial<DragTuning> = { ...POP_OUT_ONLY, popSnapMs: 0 };
// A Card zoom short enough to wait out, its dwell and then its cue, with the pop's travel off.
export const CARD_ZOOM: Partial<DragTuning> = { cardZoomDwellMs: 650, cardPopInDelayMs: 350, popSnapMs: 0 };
// Every clock a carry across regions and into a Card's section waits out, each short: the pops out and in, and the
// zoom's dwell and cue, with the pop's travel off.
export const CARD_ZOOM_CARRY: Partial<DragTuning> = { ...CARD_ZOOM, popDelayMs: 350, popInDelayMs: 350 };

// Waits for a Card drag to actually reach Board layer — a band only ever
// resolves a release from there. The cursor doesn't
// have to move again: the pop timer fires on its own once `tuning.popDelayMs`
// has elapsed.
export async function awaitPoppedOut(page: Page, tuning: DragTuning) {
  await awaitDragState(page, 'popped-out', clocksMargin(tuning.popDelayMs));
}
