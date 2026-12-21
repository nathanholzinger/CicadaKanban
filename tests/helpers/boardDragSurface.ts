import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { resetAndSeedDb } from './db';
import {
  addPhaseColumn,
  columnForWorkphase,
  deleteColumn,
  fetchDefaultBoard,
  pickWorkphases,
  seedItem,
  seedTemplatedWorkflow,
  updateColumn,
  type SeededBoard,
  type SeededItem,
} from './seed';
import { dragOverlay, itemPanel, itemRow, itemRowButton, stubBoxOf } from './boardLocators';
import {
  awaitDragContext,
  center,
  clocksMargin,
  dragMachine,
  hoverTo,
  paintedBoxOf,
  pickUp,
  release,
  type Point,
} from './dragGesture';
import {
  holdNextWrite,
  settledWrites,
  successfulWrite,
  watchWrites,
  type WriteHold,
  type RecordedWrite,
} from './requestHarness';
import { descendantsRegionKey } from '../../client/src/components/workflow/dragRegions';
import type { DragTuning } from '../../client/src/components/workflow/dragTuning';

// Shared fixtures and screen observations for board drags, and the board reads they share, such as a Stub row's done
// look. Screen geometry is measured from the DOM, independently of the app's placement and clamp results.
export async function seedBoardFixture(request: APIRequestContext, name: string) {
  await resetAndSeedDb();
  const { project, workflow: templated } = await seedTemplatedWorkflow(request, name);
  const workflow = await addPhaseColumn(request, templated, 'Shipped');
  const [todo, doing, review, shipped] = pickWorkphases(workflow, 'Todo', 'In Progress', 'Review', 'Shipped');
  return { project, workflow, board: await fetchDefaultBoard(request, workflow.id), todo, doing, review, shipped };
}

// The board of a Stub detached into a column: P, a Free Active Card in Todo, with the Stub X (its own status the
// default, Backlog), and Q beside it in Todo, over which the first pop is held. A and B are Free Active Cards in
// Review, the column the band tests release the Stub in.
export async function seedDetachBoard(request: APIRequestContext, name: string) {
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const x = await seedItem(request, { title: 'X', parentId: p.id });
  const q = await seedItem(request, { title: 'Q', projectId: s.project.id, workphaseId: s.todo.id });
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.review.id });
  const b = await seedItem(request, { title: 'B', projectId: s.project.id, workphaseId: s.review.id });
  return { s, p, x, q, a, b };
}

// Picks the Stub X up, and pops it out of P's Descendants into its own column, which is `originKey`'s region, ready
// to move on to Board layer. It reads the layer from the app's `data-drag-context` attribute. The tuning is the one
// `seedDragTuning` returned.
export async function popOutToColumn(
  page: Page,
  tuning: Pick<DragTuning, 'popDelayMs'>,
  ids: { p: string; x: string; q: string },
  originKey: string,
) {
  await pickUp(page, itemRowButton(page, ids.x, 'X'));
  await awaitDragContext(page, descendantsRegionKey(ids.p));
  await hoverTo(page, await center(itemRow(page, ids.q)));
  await awaitDragContext(page, originKey, clocksMargin(tuning.popDelayMs));
}

export function dragBoxOf(locator: Locator) {
  return paintedBoxOf(locator, { layoutSize: true });
}

export async function setSectionExpanded(card: Locator, expanded: boolean) {
  await expect(card).toBeVisible();
  await expect(card.getByTitle(/^(Show|Hide) attached children$/)).toHaveCount(1);
  const change = card.getByTitle(expanded ? 'Show attached children' : 'Hide attached children', { exact: true });
  if (await change.count()) await change.click();
  await expect(
    card.getByTitle(expanded ? 'Hide attached children' : 'Show attached children', { exact: true }),
  ).toBeVisible();
}

// Picks `source`, a Free Card in a column, up and holds it over the middle of `card` until the full
// zoom-in hold has run, which leaves the drag at `card`'s Descendants layer with `source` a Stub row
// in its section. It reads the layer from the app's `data-drag-context` attribute, and returns the
// point the cursor rests at. The tuning is the one `seedDragTuning` returned.
export async function zoomIntoCard(
  page: Page,
  source: Locator,
  card: Locator,
  cardId: string,
  tuning: Pick<DragTuning, 'cardZoomDwellMs' | 'cardPopInDelayMs'>,
): Promise<Point> {
  await pickUp(page, source);
  const rest = await center(card);
  await hoverTo(page, rest);
  await awaitDragContext(
    page,
    descendantsRegionKey(cardId),
    clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
  );
  return rest;
}

// Picks up a Card by its own title, excluding the independently draggable Stubs in its expanded section.
export function pickUpTargetCard(page: Page, card: SeededItem) {
  return pickUp(page, itemRow(page, card.id).getByText(card.title, { exact: true }));
}

// Holds the answer to item `id`'s next move; the move reaches the server first (`requestHarness.ts::holdNextWrite`).
export function holdMoveOf(page: Page, id: string) {
  return holdNextWrite(page, { method: 'PATCH', url: `**/api/items/${id}/move`, outcome: 'succeed' });
}

// Releases the drag and waits for the server's answer to the item's move. Reads the network answer.
export async function releaseMove(page: Page, id: string) {
  const answered = successfulWrite(page, 'PATCH', `/api/items/${id}/move`);
  await release(page);
  return answered;
}

// Lets the held answer to item `id`'s move through, waits for the page to receive it, and removes the hold. `held` is
// a hold on a move that succeeds, either the answer's (`holdMoveOf`) or the request's
// (`requestHarness.ts::holdNextDeferredWrite`): a refusal's hold fails the wait, which expects a success.
export async function answerHeldMove(page: Page, held: Pick<WriteHold, 'release' | 'dispose'>, id: string) {
  const answered = successfulWrite(page, 'PATCH', `/api/items/${id}/move`);
  held.release();
  await answered;
  await held.dispose();
}

// Releases the drag with the answer to item `id`'s move held. Until the answer lands, the item's row in `scope` is
// marked pending and `whilePending` runs; then the answer is let through, and the row's mark clears. Reads the row's
// `data-pending` attribute.
export async function releaseHeld(
  page: Page,
  id: string,
  whilePending: () => Promise<void>,
  scope: Page | Locator = page,
) {
  const held = await holdMoveOf(page, id);
  await release(page);
  await held.arrived();
  await expect(itemRow(scope, id)).toHaveAttribute('data-pending', 'true');
  await whilePending();
  await answerHeldMove(page, held, id);
  await expect(itemRow(scope, id)).not.toHaveAttribute('data-pending');
}

export async function mergeRange(
  request: APIRequestContext,
  board: Pick<SeededBoard, 'columns'>,
  start: string,
  end: string,
  displayMode: 'merged' | 'expanded',
) {
  const first = columnForWorkphase(board, start);
  const last = columnForWorkphase(board, end);
  await deleteColumn(request, last.id);
  await updateColumn(request, first.id, { startWorkphaseId: start, endWorkphaseId: end, displayMode });
  return first.id;
}

// Aim the carried box above/below its own ghost's middle, re-reading after
// each shuffle. The named relation is asserted separately by the caller.
export async function leanAtGhost(
  page: Page,
  ghost: Locator,
  from: Point,
  side: 'up' | 'down',
  passes = 3,
): Promise<Point> {
  let point = from;
  for (let i = 0; i < passes; i++) {
    const g = await dragBoxOf(ghost);
    const c = await dragBoxOf(dragOverlay(page));
    point = { x: point.x, y: point.y + g.y + g.height / 2 + (side === 'up' ? -15 : 15) - c.y - c.height / 2 };
    await hoverTo(page, point);
  }
  return point;
}

// How far `copy`'s painted box lies outside `context`'s, in px: the largest overhang on the axes asked
// for, negative when it lies inside. Reads the screen.
export async function withinExcess(copy: Locator, context: Locator, axes: 'x' | 'both' = 'both') {
  const a = await dragBoxOf(copy);
  const b = await dragBoxOf(context);
  return Math.max(
    b.x - a.x,
    a.x + a.width - b.x - b.width,
    ...(axes === 'both' ? [b.y - a.y, a.y + a.height - b.y - b.height] : []),
  );
}

export async function expectWithin(copy: Locator, context: Locator, axes: 'x' | 'both' = 'both') {
  await expect
    .poll(() => withinExcess(copy, context, axes), {
      message: 'the observed drag box stays inside the rendered context',
    })
    .toBeLessThanOrEqual(2);
}

export async function expectFollowing(page: Page, from: Point, to: Point) {
  const before = await dragBoxOf(dragOverlay(page));
  await hoverTo(page, to);
  await expect
    .poll(
      async () => {
        const after = await dragBoxOf(dragOverlay(page));
        return Math.max(Math.abs(after.x - before.x - (to.x - from.x)), Math.abs(after.y - before.y - (to.y - from.y)));
      },
      { message: 'the rendered copy follows the pointer on both axes' },
    )
    .toBeLessThan(2);
}

// The carried copy's painted box holds `point`, so the copy is under the pointer. It counts no
// pixels of movement: a context may hold the copy back sideways (wiki board-drag-interaction §2),
// and a row's layout may shift where in the copy the pointer sits. It reads the painted box and
// polls, since the copy sits under a transform and settles over frames, where
// `overflowTree.ts::expectInside` reads layout space once.
export async function expectUnderPointer(page: Page, point: Point) {
  await expect
    .poll(
      async () => {
        const box = await dragBoxOf(dragOverlay(page));
        return Math.max(box.x - point.x, point.x - box.x - box.width, box.y - point.y, point.y - box.y - box.height);
      },
      { message: 'the rendered copy is under the pointer' },
    )
    .toBeLessThanOrEqual(0);
}

// The Cards in `scope` by their painted order, top to bottom. Reads each Card's `aria-label` and
// its painted box.
export async function paintedCardOrder(scope: Locator): Promise<string[]> {
  const cards = scope.getByRole('article');
  const rows = await Promise.all(
    Array.from({ length: await cards.count() }, async (_, i) => ({
      title: await cards.nth(i).getAttribute('aria-label'),
      y: (await paintedBoxOf(cards.nth(i))).y,
    })),
  );
  return rows.sort((a, b) => a.y - b.y).map(row => row.title ?? '');
}

// The visible section order, including every nested Stub row, by each row's actual screen box.
export async function paintedItemIds(scope: Locator): Promise<string[]> {
  const rows = scope.locator('[data-item-id]');
  const observed = await Promise.all(
    Array.from({ length: await rows.count() }, async (_, i) => ({
      id: await rows.nth(i).getAttribute('data-item-id'),
      y: (await paintedBoxOf(rows.nth(i))).y,
    })),
  );
  return observed.sort((a, b) => a.y - b.y).map(row => row.id ?? '');
}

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
  const answered = successfulWrite(page, 'PATCH', `/api/items/${id}/move`);
  await box.click();
  await answered;
  await expect(itemRow(scope, id)).toHaveCount(1);
  await expect(itemRow(scope, id)).not.toHaveAttribute('data-pending');
}

// Holds a 400 refusal of item `id`'s next move until it's released; the server never sees the move
// (`requestHarness.ts::holdNextWrite`).
export function refuseMoveOf(page: Page, id: string) {
  return holdNextWrite(page, { method: 'PATCH', url: `**/api/items/${id}/move`, outcome: 'refuse' });
}

// How far a press is moved, past the drag's activation distance, to show it starts no drag.
export const PAST_ACTIVATION = { x: 60, y: 80 };

// Presses at `target`'s centre and moves the press `PAST_ACTIVATION` away, holding it: no drag starts, so there's no
// drag machine and no carried copy. Two frames pass before the reads, so a drag the move started has drawn. Returns
// the point the press started at; the caller lets it go.
export async function expectPressStartsNoDrag(page: Page, target: Locator): Promise<Point> {
  const start = await pickUp(page, target);
  await hoverTo(page, { x: start.x + PAST_ACTIVATION.x, y: start.y + PAST_ACTIVATION.y });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(dragMachine(page), 'no drag starts').toHaveCount(0);
  await expect(dragOverlay(page), 'no carried copy is drawn').toHaveCount(0);
  return start;
}

// Asserts the item Sheet is closed: the panel stays in the page, slid out of view (`boardLocators.ts::itemPanel`).
export const expectSheetClosed = (page: Page) => expect(itemPanel(page)).toHaveClass(/(^|\s)translate-x-full(\s|$)/);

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
// in the page, so a frame between two of the spec's reads isn't missed. Reads the input's checked state and the
// `data-done` attribute (`expectDrawnDone`).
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

// Exactly one move request, for item `id`, with `body`. Reads the requests `watchWrites` recorded.
export function expectOneMove(writes: readonly RecordedWrite[], id: string, body: Record<string, unknown>) {
  expect(writes).toEqual([{ method: 'PATCH', url: expect.stringMatching(new RegExp(`/api/items/${id}/move$`)), body }]);
}
