import { expect, type Locator, type Page } from '@playwright/test';
import { dragOverlay, expectSheetClosed, itemRow, stubBox, stubBoxOf } from './boardLocators';
import { dragMachine, hoverTo, paintedBoxOf, pickUp, type Point } from './dragGesture';
import { movePath, settledWrites, successfulWrite, watchWrites } from './requestHarness';
import { dragBoxOf, withHeldMove, type HeldMoveOptions } from './boardDragSurface';
import type { SeededItem } from './seed';
import { DRAG_REGION_ATTR } from '../../client/src/components/workflow/dragRegions';
import { SHORT_CARD_HEIGHT_PX, STUB_ROW_HEIGHT_PX } from '../../client/src/components/cardMetrics';

// An item's checkbox, a Stub's or a Card's, and the done look a Stub row shows, as the specs read and drive them: a
// row's done look and its box, the two copies a drag draws of its item and their boxes, a click on a box and the write
// it sends, clicks on boxes that can't be changed, and a recorder of a row's box and look on every frame. Also a press
// that starts no drag, on a box or on any target such as an overflow row, the distance past the drag's activation it
// moves, and the rows' painted boxes, for telling that a press moved none. Each export says what it reads.

// Asserts which of `rows` are drawn as done in `scope`: `expected` holds one entry per row, by title, true for a row
// drawn as done and false for one drawn plain. Reads the `data-done` attribute the app sets on a Stub row's title
// (`StubRows.tsx::StubBody`), not the look's classes, and waits for each row to show it. Each row must be in `scope`
// exactly once, visible, so a collapsed list fails, and flat, holding no other item's row, so the attribute it holds
// is its own title's.
export async function expectDoneLook(
  scope: Locator,
  rows: readonly { id: string; title: string }[],
  expected: Readonly<Record<string, boolean>>,
) {
  expect(rows.map(row => row.title).sort(), 'one expected look for each row, by title').toEqual(
    Object.keys(expected).sort(),
  );
  for (const { id, title } of rows) {
    const row = itemRow(scope, id);
    await expect(row, `${title} is drawn in the scope once`).toHaveCount(1);
    await expect(row, `${title} is visible`).toBeVisible();
    await expect(row.locator('[data-item-id]'), `${title}'s row holds no other item's row`).toHaveCount(0);
    await expectDrawnDone(row, expected[title], title);
  }
}

// Waits for `row`, a row or a drag's carried copy, to be drawn as done if `done`, else plain, by the `data-done`
// attribute the app sets on a Stub row's title (`StubRows.tsx::StubBody`). Counts only the row's own title: one
// inside `row` whose nearest item row (`data-item-id`) is `row`'s own, as `recordRowFrames`'s `own()` reads it, so a
// Stub row drawn inside it, with an item row of its own, isn't counted. A carried copy carries no `data-item-id`, so
// its own title is one with no item row around it. `name` says which row, in the message. A shortCard draws no
// Stub-row title, so it never carries the attribute: it reads plain. So does a row that isn't drawn, so a caller
// checks that the row is drawn first.
export async function expectDrawnDone(row: Locator, done: boolean, name: string) {
  await expect
    .poll(
      () =>
        row.evaluateAll(elements =>
          elements.reduce((count, element) => {
            const owner = element.closest('[data-item-id]');
            const titles = Array.from(element.querySelectorAll('[data-done]'));
            return count + titles.filter(title => title.closest('[data-item-id]') === owner).length;
          }, 0),
        ),
      { message: `${name} is drawn ${done ? 'as done' : 'plain'}` },
    )
    .toBe(done ? 1 : 0);
}

// An item's box as a spec reads it: checked or not, and drawn as one that can be changed or not (`expectBox`).
export type BoxState = { checked: boolean; canChange: boolean };
export const PLAIN_BOX: BoxState = { checked: false, canChange: true };
export const CHECKED_BOX: BoxState = { checked: true, canChange: true };
// Checked by a Done parent or ancestor, so it can't be changed.
export const LOCKED_BOX: BoxState = { checked: true, canChange: false };

// Waits for `box`, an item's checkbox, to be drawn once, checked or not, and as one that can be changed or not. Reads
// the input's own checked and disabled states, which the app sets from what the box shows
// (`ItemCheckbox.tsx::ItemCheckbox`), never the box's look. `name` says which row, in the message.
export async function expectBox(box: Locator, { checked, canChange }: BoxState, name: string) {
  await expect(box, `${name}'s box is drawn once`).toHaveCount(1);
  await expect(box, `${name}'s box is ${checked ? 'checked' : 'unchecked'}`).toBeChecked({ checked });
  await expect(box, `${name}'s box ${canChange ? 'can' : "can't"} be changed`).toBeEnabled({ enabled: canChange });
}

// Waits for item `id`'s live row to be drawn once, then for it to draw `count` checkboxes: its own box, and a
// Card's Stubs' rows' boxes. `name` says which row, in the message.
export async function expectBoxesIn(page: Page, id: string, count: number, name = `item ${id}`) {
  const row = itemRow(page, id);
  await expect(row, `${name} is drawn once`).toHaveCount(1);
  await expect(row, `${name} is drawn`).toBeVisible();
  await expect(row.getByRole('checkbox'), `${name} draws ${count} boxes`).toHaveCount(count);
}

// Waits for `box`, a drag copy's checkbox, to take no input: no pointer reaches it, and it's out of the tab order.
// Reads the input's computed `pointer-events` and its tab index, which the app sets on every box given no `onCheck`, as
// a copy's is (`ItemCheckbox.tsx::ItemCheckbox`). `name` says which copy, in the message.
export async function expectBoxTakesNoInput(box: Locator, name: string) {
  await expect(box, `${name}'s box lets no pointer reach it`).toHaveCSS('pointer-events', 'none');
  await expect(box, `${name}'s box is out of the tab order`).toHaveAttribute('tabindex', '-1');
}

// The two copies of the carried item `item`: its ghost, the item's live row, drawn once on the board and inside
// `scope`, and the carried copy. Both are drawn in `form`, a Stub row or a shortCard, and both are drawn as done if
// `done`, else neither is. The ghost's form is whether its row is a Card's article and its height, the Stub row's or
// the shortCard's, each read until it holds, since the ghost may change its form a frame after the copy does; the
// copy's is its `data-drag-overlay-form`.
export async function expectCopies(
  page: Page,
  item: SeededItem,
  scope: Locator,
  form: 'stub' | 'short-card',
  done: boolean,
) {
  const ghost = itemRow(scope, item.id);
  const copy = dragOverlay(page);
  await expect(copy).toHaveAttribute('data-drag-overlay-form', form);
  await expect(itemRow(page, item.id), 'the ghost is drawn once').toHaveCount(1);
  await expect(ghost, 'the ghost is drawn in its scope').toHaveCount(1);
  await expect
    .poll(() => ghost.evaluate(element => element.matches('article,[role="article"]')), {
      message: 'the ghost is a Card',
    })
    .toBe(form === 'short-card');
  await expect
    .poll(async () => (await dragBoxOf(ghost)).height, { message: "the ghost's height" })
    .toBe(form === 'stub' ? STUB_ROW_HEIGHT_PX : SHORT_CARD_HEIGHT_PX);
  await expectDrawnDone(ghost, done, 'the ghost');
  await expectDrawnDone(copy, done, 'the carried copy');
}

// The two copies of the carried item `item`, as `expectCopies` reads them in `form`, and the box each draws. With
// `box`, each draws that box (`expectBox`), which takes no input (`expectBoxTakesNoInput`); with `box` null, each
// draws none. A Stub-row copy is drawn as done exactly when its box is checked, and a shortCard copy never is. Each
// copy's box is asserted on its own, so the two are drawn alike.
export async function expectCopyBoxes(
  page: Page,
  item: SeededItem,
  scope: Locator,
  form: 'stub' | 'short-card',
  box: BoxState | null,
) {
  await expectCopies(page, item, scope, form, form === 'stub' && (box?.checked ?? false));
  const boxes = [
    ['ghost', stubBox(itemRow(scope, item.id), item.title)],
    ['carried copy', stubBox(dragOverlay(page), item.title)],
  ] as const;
  for (const [copy, locator] of boxes) {
    const name = `${item.title}'s ${copy}`;
    if (box) {
      await expectBox(locator, box, name);
      await expectBoxTakesNoInput(locator, name);
    } else {
      await expect(locator, `${name} draws no box`).toHaveCount(0);
    }
  }
}

// Asserts each of `rows` in `scope`, by title: its box (`expectBox`), and its row drawn as done exactly when its box
// is checked (`expectDoneLook`). `expected` holds one entry per row.
export async function expectChecks(
  scope: Locator,
  rows: readonly SeededItem[],
  expected: Readonly<Record<string, BoxState>>,
) {
  expect(rows.map(row => row.title).sort(), 'one expected box for each row, by title').toEqual(
    Object.keys(expected).sort(),
  );
  for (const row of rows) await expectBox(stubBoxOf(scope, row), expected[row.title], row.title);
  await expectDoneLook(scope, rows, Object.fromEntries(rows.map(row => [row.title, expected[row.title].checked])));
}

// Clicks `box`, item `id`'s checkbox, and waits for the server's answer to the move the click sends, then for the
// item's row in `scope`, drawn there once, to lose its pending mark. Reads the network answer and the row's
// `data-pending` attribute.
export async function checkAndAnswer(page: Page, box: Locator, id: string, scope: Page | Locator = page) {
  const answered = successfulWrite(page, 'PATCH', movePath(id));
  await box.click();
  await answered;
  await expect(itemRow(scope, id)).toHaveCount(1);
  await expect(itemRow(scope, id)).not.toHaveAttribute('data-pending');
}

// Clicks `box`, item `id`'s checkbox, with the move the click sends held (`boardDragSurface.ts::withHeldMove`): by
// default its answer, and with `heldAt: 'request'` the request. Until the move is let through, the item's row in
// `scope` is marked pending and `whilePending` runs; then the row's mark clears. The click twin of
// `boardDragSurface.ts::releaseHeld`. Reads the row's `data-pending` attribute.
export function clickHeld(
  page: Page,
  box: Locator,
  id: string,
  whilePending: () => Promise<void>,
  options: HeldMoveOptions = {},
) {
  return withHeldMove(page, id, () => box.click(), whilePending, options);
}

// How far a press is moved, past the drag's activation distance.
export const PAST_ACTIVATION = { x: 60, y: 80 };

// Presses at `target`'s centre and moves the press `PAST_ACTIVATION` away, holding it: no drag starts, so there's no
// drag machine and no carried copy. Two frames pass before the reads, so a drag the move started has drawn. The wait
// is on the page's animation frames, so it needs the real clock: after `stopRun.ts::freezeClock` no frame runs, and
// it waits until the test times out. Returns the point the press started at; the caller lets it go.
export async function expectPressStartsNoDrag(page: Page, target: Locator): Promise<Point> {
  const start = await pickUp(page, target);
  await hoverTo(page, { x: start.x + PAST_ACTIVATION.x, y: start.y + PAST_ACTIVATION.y });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(dragMachine(page), 'no drag starts').toHaveCount(0);
  await expect(dragOverlay(page), 'no carried copy is drawn').toHaveCount(0);
  return start;
}

type Rect = { x: number; y: number; width: number; height: number };

// Each of `items`' rows' painted boxes on the board, by item id, for telling that no row moved. Reads
// `dragGesture.ts::paintedBoxOf`, so a row shifted by a transform reads as moved.
export async function boardBoxes(page: Page, items: readonly SeededItem[]) {
  return Object.fromEntries(
    await Promise.all(items.map(async item => [item.id, await paintedBoxOf(itemRow(page, item.id))])),
  ) as Record<string, Rect>;
}

// Each of `items`' boxes in `after` is where `before` had it, within 1 px, so each row reads as in the same place.
export function expectSameBoxes(
  before: Record<string, Rect>,
  after: Record<string, Rect>,
  items: readonly SeededItem[],
) {
  for (const { id, title } of items) {
    for (const axis of ['x', 'y', 'width', 'height'] as const)
      expect(Math.abs(after[id][axis] - before[id][axis]), `${title}'s ${axis} is as before`).toBeLessThanOrEqual(1);
  }
}

// Clicks each of `boxes`, boxes that can't be changed, in turn: no click opens a Sheet, and none sends a write. The
// click is forced, since a disabled input takes no ordinary click. The Sheet is read after each click: a forced click
// on the next box would land on an open Sheet's backdrop and close it.
export async function clickLockedBoxes(page: Page, boxes: readonly Locator[]) {
  const writes = watchWrites(page);
  for (const box of boxes) {
    await box.click({ force: true });
    await expectSheetClosed(page);
  }
  expect(await settledWrites(page, writes)).toEqual([]);
  await expectSheetClosed(page);
}

// What `recordRowFrames` counted: every frame it sampled (`frames`), the frames that found the row (`seen`), and of
// those, the ones that showed its box checked, the ones that drew it as done, and the ones that drew it inside the
// region `inRegion` names (0 when none is named).
export interface RowFrames {
  frames: number;
  seen: number;
  checked: number;
  done: number;
  inRegion: number;
}
type RowFramesLog = RowFrames & { running: boolean };

// Records, on every animation frame from now until `stop`, whether item `id`'s live row is drawn, shows its box
// checked, and is drawn as done. The row read is the first in the page's order, so call it where the row is drawn
// once, with no modal open. With `withinId`, only a row inside item `withinId`'s row counts, such as a Stub row in a
// Card's section. With `inRegion`, a drag region's key, it also counts the frames that draw the row inside that region,
// such as a status list. It reads only the box and the attribute that are the row's own, not those of a row inside
// it, such as a Card's Stubs' rows. One recorder runs at a time: starting one ends the one before it. `stop` waits
// for 10 more frames, so an answer the page has received has had its turn to draw, then returns the counts. It samples
// in the page, so a frame between two of the spec's reads isn't missed. It samples on the page's animation frames, so
// it needs the real clock: after `stopRun.ts::freezeClock` no frame runs, and `stop` never returns. Reads the input's
// checked state and the `data-done` attribute (`expectDrawnDone`).
export async function recordRowFrames(
  page: Page,
  id: string,
  { withinId, inRegion }: { withinId?: string; inRegion?: string } = {},
) {
  const selector = `${withinId ? `[data-item-id="${withinId}"] ` : ''}[data-item-id="${id}"]`;
  const regionSelector = inRegion ? `[${DRAG_REGION_ATTR}="${inRegion}"]` : null;
  await page.evaluate(
    ({ rowSelector, regionSelector }) => {
      const host = window as unknown as { __rowFrames?: RowFramesLog };
      if (host.__rowFrames) host.__rowFrames.running = false;
      const log: RowFramesLog = { frames: 0, seen: 0, checked: 0, done: 0, inRegion: 0, running: true };
      host.__rowFrames = log;
      const sample = () => {
        if (!log.running) return;
        const row = document.querySelector(rowSelector);
        log.frames++;
        if (row) log.seen++;
        // The first match whose nearest item row is `row` itself.
        const own = (match: string) =>
          row && Array.from(row.querySelectorAll(match)).find(el => el.closest('[data-item-id]') === row);
        if ((own('input[type="checkbox"]') as HTMLInputElement | undefined)?.checked) log.checked++;
        if (own('[data-done]')) log.done++;
        if (regionSelector && row?.closest(regionSelector)) log.inRegion++;
        requestAnimationFrame(sample);
      };
      sample();
    },
    { rowSelector: selector, regionSelector },
  );
  return {
    stop: () =>
      page.evaluate(
        () =>
          new Promise<RowFrames>(resolve => {
            const log = (window as unknown as { __rowFrames: RowFramesLog }).__rowFrames;
            let frames = 10;
            const tick = () => {
              if (--frames > 0) return requestAnimationFrame(tick);
              log.running = false;
              resolve({
                frames: log.frames,
                seen: log.seen,
                checked: log.checked,
                done: log.done,
                inRegion: log.inRegion,
              });
            };
            requestAnimationFrame(tick);
          }),
      ),
  };
}
