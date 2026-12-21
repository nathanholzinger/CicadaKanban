import { expect, type Locator, type Page } from '@playwright/test';
import { dragOverlay, expectSheetClosed, itemRow, stubBoxOf } from './boardLocators';
import { dragMachine, hoverTo, pickUp, type Point } from './dragGesture';
import { holdNextDeferredWrite, movePath, settledWrites, successfulWrite, watchWrites } from './requestHarness';
import { answerHeldMove, holdMoveOf } from './boardDragSurface';
import type { SeededItem } from './seed';

// A Stub's checkbox and the done look it shows, as the specs read and drive them: a row's done look and its box, a
// click on a box and the write it sends, clicks on boxes that can't be changed, a press on a box that starts no drag,
// and a recorder of a row's box and look on every frame. Each export says what it reads.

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
// attribute the app sets on a Stub row's title (`StubRows.tsx::StubBody`). `name` says which row, in the message. A
// shortCard draws no Stub-row title, so it never carries the attribute: it reads plain.
export async function expectDrawnDone(row: Locator, done: boolean, name: string) {
  await expect(row.locator('[data-done]'), `${name} is drawn ${done ? 'as done' : 'plain'}`).toHaveCount(done ? 1 : 0);
}

// A Stub's box as a spec reads it: checked or not, and drawn as one that can be changed or not (`expectBox`).
export type BoxState = { checked: boolean; canChange: boolean };
export const PLAIN_BOX: BoxState = { checked: false, canChange: true };
export const CHECKED_BOX: BoxState = { checked: true, canChange: true };
// Checked by a Done parent or ancestor, so it can't be changed.
export const LOCKED_BOX: BoxState = { checked: true, canChange: false };

// Waits for `box`, a Stub's checkbox, to be drawn once, checked or not, and as one that can be changed or not. Reads
// the input's own checked and disabled states, which the app sets from what the box shows
// (`StubRows.tsx::StubCheckbox`), never the box's look. `name` says which row, in the message.
export async function expectBox(box: Locator, { checked, canChange }: BoxState, name: string) {
  await expect(box, `${name}'s box is drawn once`).toHaveCount(1);
  await expect(box, `${name}'s box is ${checked ? 'checked' : 'unchecked'}`).toBeChecked({ checked });
  await expect(box, `${name}'s box ${canChange ? 'can' : "can't"} be changed`).toBeEnabled({ enabled: canChange });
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

// Clicks `box`, Stub `id`'s checkbox, and waits for the server's answer to the move the click sends, then for the
// Stub's row in `scope`, drawn there once, to lose its pending mark. Reads the network answer and the row's
// `data-pending` attribute.
export async function checkAndAnswer(page: Page, box: Locator, id: string, scope: Page | Locator = page) {
  const answered = successfulWrite(page, 'PATCH', movePath(id));
  await box.click();
  await answered;
  await expect(itemRow(scope, id)).toHaveCount(1);
  await expect(itemRow(scope, id)).not.toHaveAttribute('data-pending');
}

// Clicks `box`, Stub `id`'s checkbox, with the move the click sends held: by default its answer, once the server has
// saved the move (`boardDragSurface.ts::holdMoveOf`), and with `heldAt: 'request'` the request, before the server sees
// it (`requestHarness.ts::holdNextDeferredWrite`). Until the move is let through, the Stub's row in `scope` is marked
// pending and `whilePending` runs; then the move is let through, and the row's mark clears. The hold is removed
// whatever happens, so a failure inside leaves no request unanswered. The click twin of
// `boardDragSurface.ts::releaseHeld`. Reads the row's `data-pending` attribute.
export async function clickHeld(
  page: Page,
  box: Locator,
  id: string,
  whilePending: () => Promise<void>,
  { heldAt = 'answer', scope = page }: { heldAt?: 'answer' | 'request'; scope?: Page | Locator } = {},
) {
  const held =
    heldAt === 'request' ? await holdNextDeferredWrite(page, 'PATCH', `**${movePath(id)}`) : await holdMoveOf(page, id);
  try {
    await box.click();
    await held.arrived();
    await expect(itemRow(scope, id)).toHaveAttribute('data-pending', 'true');
    await whilePending();
    await answerHeldMove(page, held, id);
    await expect(itemRow(scope, id)).not.toHaveAttribute('data-pending');
  } finally {
    await held.dispose();
  }
}

// How far a press is moved, past the drag's activation distance, to show it starts no drag.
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
// those, the ones that showed its box checked and the ones that drew it as done.
export interface RowFrames {
  frames: number;
  seen: number;
  checked: number;
  done: number;
}
type RowFramesLog = RowFrames & { running: boolean };

// Records, on every animation frame from now until `stop`, whether item `id`'s live row is drawn, shows its box
// checked, and is drawn as done. The row read is the first in the page's order, so call it where the row is drawn
// once, with no modal open. With `withinId`, only a row inside item `withinId`'s row counts, such as a Stub row in a
// Card's section. `id`'s row holds no other item's row (`expectDoneLook` checks that for a Stub row), so the box and
// the attribute it finds are its own. One recorder runs at a time: starting one ends the one before it. `stop` waits
// for 10 more frames, so an answer the page has received has had its turn to draw, then returns the counts. It samples
// in the page, so a frame between two of the spec's reads isn't missed. It samples on the page's animation frames, so
// it needs the real clock: after `stopRun.ts::freezeClock` no frame runs, and `stop` never returns. Reads the input's
// checked state and the `data-done` attribute (`expectDrawnDone`).
export async function recordRowFrames(page: Page, id: string, withinId?: string) {
  const selector = `${withinId ? `[data-item-id="${withinId}"] ` : ''}[data-item-id="${id}"]`;
  await page.evaluate(rowSelector => {
    const host = window as unknown as { __rowFrames?: RowFramesLog };
    if (host.__rowFrames) host.__rowFrames.running = false;
    const log: RowFramesLog = { frames: 0, seen: 0, checked: 0, done: 0, running: true };
    host.__rowFrames = log;
    const sample = () => {
      if (!log.running) return;
      const row = document.querySelector(rowSelector);
      log.frames++;
      if (row) log.seen++;
      if (row?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked) log.checked++;
      if (row?.querySelector('[data-done]')) log.done++;
      requestAnimationFrame(sample);
    };
    sample();
  }, selector);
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
              resolve({ frames: log.frames, seen: log.seen, checked: log.checked, done: log.done });
            };
            requestAnimationFrame(tick);
          }),
      ),
  };
}
