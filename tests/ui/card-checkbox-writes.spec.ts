import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import { fetchDefaultBoard, fetchItem, pinItemPosition, seedDoneItem, seedItem } from '../helpers/seed';
import {
  article,
  column,
  dragOverlay,
  flashingRows,
  itemRow,
  stopBanner,
  stubBoxOf,
  titlesIn,
} from '../helpers/boardLocators';
import { atFraction, boardReload, dragMachine, hoverTo, seedDragTuning, NO_POP } from '../helpers/dragGesture';
import {
  answerHeldMove,
  holdMoveOf,
  pickUpTargetCard,
  popStubOutToColumn,
  refuseMoveOf,
  releaseHeld,
  seedMergedFirstColumnBoard,
  setSectionExpanded,
} from '../helpers/boardDragSurface';
import {
  CHECKED_BOX,
  clickHeld,
  expectBox,
  expectChecks,
  LOCKED_BOX,
  PLAIN_BOX,
  recordRowFrames,
  type BoxState,
} from '../helpers/checkboxSurface';
import { emptyBodyPoint } from '../helpers/boardDragScenario';
import { holdForcedStopCause } from '../helpers/forcedStopCause';
import {
  columnNames,
  dragReviewTowardFirst,
  expectBannerSays,
  expectDragOver,
  expectOnlyFlashing,
  landStop,
  recordStopCue,
  sentenceFor,
} from '../helpers/stopRun';
import { expectOneMove, movePath, settledWrites, watchWrites, type RecordedWrite } from '../helpers/requestHarness';
import { columnRegionKey, statusRegionKey } from '../../client/src/components/workflow/dragRegions';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';

// A click on a Card's box as a board write (wiki board-drag-interaction §10, wiki item-attachment §12): its preview
// from the click, with the Card where the write lands it, a second click before the answer, a refusal, with no drag
// running and landing mid-drag, and a click while the Card's detach is in flight. Each holds or refuses the click's
// write, and reads a box by its checked and disabled states (`checkboxSurface.ts::expectBox`), a Stub row's done look
// by its attribute, a Card's place by its column's Cards, and its pending mark by `data-pending`.

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

// DRAG-6.39's Given: the merged-first-column board, `A` rendering T1 (Todo, 1.0), Q (2.0) and D1 (Doing, 3.0), Q a
// Free Active item saved as Quick with no workphase, with Stubs Q1 (own status active) and Q2 (done); and the Done
// column listing Free Done item D. Every item is created before any is pinned. With `withX`, a Free Card X in Review,
// for DRAG-6.42's drag.
async function seedCardWritesBoard(request: APIRequestContext, name: string, { withX = false } = {}) {
  const board = await seedMergedFirstColumnBoard(request, name);
  const { project, todo, doing, review } = board;
  const t1 = await seedItem(request, { title: 'T1', projectId: project.id, workphaseId: todo.id });
  const q = await seedItem(request, { title: 'Q', projectId: project.id, status: 'active', trackingMode: 'quick' });
  const d1 = await seedItem(request, { title: 'D1', projectId: project.id, workphaseId: doing.id });
  const q1 = await seedItem(request, { title: 'Q1', parentId: q.id, status: 'active' });
  const q2 = await seedDoneItem(request, { title: 'Q2', parentId: q.id, status: 'active' });
  const d = await seedDoneItem(request, { title: 'D', projectId: project.id });
  const x = withX ? await seedItem(request, { title: 'X', projectId: project.id, workphaseId: review.id }) : null;
  for (const [item, position] of [
    [t1, 1],
    [q, 2],
    [d1, 3],
  ] as const)
    await pinItemPosition(request, item.id, position);
  return { ...board, t1, q, d1, q1, q2, d, x };
}
type CardWritesBoard = Awaited<ReturnType<typeof seedCardWritesBoard>>;

// Given: each item as `seedCardWritesBoard` made it, read through the API, then the board: `A` reads T1, Q, D1, the
// Done column D, and Q's box is unchecked. With `stubs`, Q's section is expanded, Q1's box is unchecked and can be
// changed, and Q2's is checked.
async function openCardWritesBoard(
  page: Page,
  request: APIRequestContext,
  openBoard: (name: string) => Promise<void>,
  b: CardWritesBoard,
  name: string,
  { stubs = true } = {},
) {
  expect(await fetchItem(request, b.t1.id)).toMatchObject({ status: 'active', workphaseId: b.todo.id, position: 1 });
  expect(await fetchItem(request, b.q.id)).toMatchObject({
    parentId: null,
    status: 'active',
    trackingMode: 'quick',
    workphaseId: null,
    position: 2,
  });
  expect(await fetchItem(request, b.d1.id)).toMatchObject({ status: 'active', workphaseId: b.doing.id, position: 3 });
  expect(await fetchItem(request, b.q1.id)).toMatchObject({ parentId: b.q.id, isAttached: 1, status: 'active' });
  expect(await fetchItem(request, b.q2.id)).toMatchObject({ parentId: b.q.id, isAttached: 1, status: 'done' });
  expect(await fetchItem(request, b.d.id)).toMatchObject({ parentId: null, status: 'done' });

  await openBoard(name);
  await expectPlaces(page, { A: ['T1', 'Q', 'D1'], Done: ['D'] });
  await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
  if (stubs) await expectStubs(page, b, PLAIN_BOX);
}

// The Cards `A` and the Done column draw, in order.
async function expectPlaces(page: Page, expected: { A: string[]; Done: string[] }) {
  await expect.poll(() => titlesIn(column(page, 'Todo – Doing'))).toEqual(expected.A);
  await expect.poll(() => titlesIn(column(page, 'Done'))).toEqual(expected.Done);
}

// Q's Stubs, its section expanded wherever Q's Card is drawn: Q1's box, `q1`, with its row drawn as done exactly when
// its box is checked (`checkboxSurface.ts::expectChecks`), and Q2's box checked.
async function expectStubs(page: Page, b: CardWritesBoard, q1: BoxState) {
  const row = itemRow(page, b.q.id);
  await setSectionExpanded(row, true);
  await expectChecks(row, [b.q1], { Q1: q1 });
  await expect(stubBoxOf(row, b.q2), 'Q2’s box is checked').toBeChecked();
}

// The moves the page sent for item `id`, in the order sent. Reads the requests `watchWrites` recorded.
const movesOf = (writes: readonly RecordedWrite[], id: string) =>
  writes.filter(write => write.method === 'PATCH' && write.url.endsWith(movePath(id)));

test('DRAG-6.39: a click on a Card’s box is drawn from the click, before the request reaches the server, with the Card where the write lands it', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Preview';
  const b = await seedCardWritesBoard(request, name);
  await openCardWritesBoard(page, request, n => projectSidebar.openBoard(n), b, name);

  // The check, held before the server sees it: the server still has Q active, so what's drawn is the click's.
  await clickHeld(
    page,
    stubBoxOf(page, b.q),
    b.q.id,
    async () => {
      await expectBox(stubBoxOf(page, b.q), CHECKED_BOX, 'Q');
      await expectPlaces(page, { A: ['T1', 'D1'], Done: ['Q', 'D'] });
      await expectStubs(page, b, LOCKED_BOX);
      expect((await fetchItem(request, b.q.id)).status).toBe('active');
    },
    { heldAt: 'request' },
  );

  // Once the answer is applied, Q's mark has cleared, and the board draws the same boxes, looks and order.
  await expectBox(stubBoxOf(page, b.q), CHECKED_BOX, 'Q');
  await expectPlaces(page, { A: ['T1', 'D1'], Done: ['Q', 'D'] });
  await expectStubs(page, b, LOCKED_BOX);

  // The uncheck, held the same way: Q is drawn last in A, Q1 plain and able to be changed, Q2 still checked.
  await clickHeld(
    page,
    stubBoxOf(page, b.q),
    b.q.id,
    async () => {
      await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
      await expectPlaces(page, { A: ['T1', 'D1', 'Q'], Done: ['D'] });
      await expectStubs(page, b, PLAIN_BOX);
      expect((await fetchItem(request, b.q.id)).status).toBe('done');
    },
    { heldAt: 'request' },
  );

  // Once that answer is applied, Q is still last in A, where the server's append puts it.
  await expectPlaces(page, { A: ['T1', 'D1', 'Q'], Done: ['D'] });
  expect(await fetchItem(request, b.q.id)).toMatchObject({ status: 'active', workphaseId: null });
});

// The order the two answers reach the page in: as sent, or write 2's first.
for (const order of ['in the order sent', 'write 2’s first'] as const) {
  test(`DRAG-6.40: a second click on a Card’s box before the answer sends a second write, and with the answers ${order} Q ends unchecked, last in A`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Card Box Second Click ${order === 'in the order sent' ? 'sent' : 'reversed'}`;
    const b = await seedCardWritesBoard(request, name);
    // Q's section stays collapsed, so the recorder reads Q's own box.
    await openCardWritesBoard(page, request, n => projectSidebar.openBoard(n), b, name, { stubs: false });
    const writes = watchWrites(page);

    // Each write is saved before the next click, so the server saves them in the order sent; each answer is held.
    const first = await holdMoveOf(page, b.q.id);
    await stubBoxOf(page, b.q).click();
    expect((await first.arrived()).status, 'write 1 is saved').toBe(200);
    const second = await holdMoveOf(page, b.q.id);
    await stubBoxOf(page, b.q).click();
    expect((await second.arrived()).status, 'write 2 is saved').toBe(200);
    expect(movesOf(writes, b.q.id).map(write => write.body)).toEqual([{ status: 'done' }, { status: 'active' }]);
    await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
    await expectPlaces(page, { A: ['T1', 'D1', 'Q'], Done: ['D'] });

    // The answers, in `order`. From write 2's answer on, Q is never drawn checked or in the Done column: a recorder
    // samples it on every frame, from just before write 2's answer is let through until the last answer has been
    // applied.
    const sent = order === 'in the order sent';
    if (sent) {
      await answerHeldMove(page, first, b.q.id);
      await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
    }
    const frames = await recordRowFrames(page, b.q.id, { inRegion: statusRegionKey('done') });
    await answerHeldMove(page, second, b.q.id);
    if (!sent) {
      await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
      await answerHeldMove(page, first, b.q.id);
    }
    await expect(itemRow(page, b.q.id)).not.toHaveAttribute('data-pending');
    const seen = await frames.stop();
    expect(seen.seen, 'the recorder found Q’s row').toBeGreaterThan(0);
    expect(seen, 'Q is never drawn checked or in the Done column from write 2’s answer on').toMatchObject({
      checked: 0,
      inRegion: 0,
    });
    await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
    await expectPlaces(page, { A: ['T1', 'D1', 'Q'], Done: ['D'] });
    expect((await fetchItem(request, b.q.id)).status).toBe('active');
    expect(await settledWrites(page, writes)).toHaveLength(2);
  });
}

test('DRAG-6.41: a refused check of a Card’s box with no drag running resyncs the board silently, and keeps nothing from the preview', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Refused';
  const cue = await recordStopCue(page);
  const b = await seedCardWritesBoard(request, name);
  await openCardWritesBoard(page, request, n => projectSidebar.openBoard(n), b, name);

  const held = await refuseMoveOf(page, b.q.id);
  await stubBoxOf(page, b.q).click();
  await held.arrived();
  await expectBox(stubBoxOf(page, b.q), CHECKED_BOX, 'Q');
  await expectPlaces(page, { A: ['T1', 'D1'], Done: ['Q', 'D'] });
  const reloaded = boardReload(page);
  held.release();
  await reloaded;

  // Q is where it's stored, between T1 and D1, unchecked, and Q1's box is unchecked and can be changed.
  await expectPlaces(page, { A: ['T1', 'Q', 'D1'], Done: ['D'] });
  await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
  await expectStubs(page, b, PLAIN_BOX);
  expect((await fetchItem(request, b.q.id)).status).toBe('active');
  await expect(stopBanner(page)).toHaveCount(0);
  await expect(flashingRows(page)).toHaveCount(0);
  expect(await cue.added()).toEqual([]);
  expect(await cue.flashed()).toEqual([]);
  await held.dispose();
});

for (const drag of ['an item drag', 'a column drag'] as const) {
  test(`DRAG-6.42: a refused check of a Card’s box that lands during ${drag} stops it, with the failed write’s banner`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Card Box Refused Mid-Drag ${drag === 'an item drag' ? 'item' : 'column'}`;
    const cue = await recordStopCue(page);
    const b = await seedCardWritesBoard(request, name, { withX: true });
    const x = b.x!;
    await seedDragTuning(page, NO_POP);
    await openCardWritesBoard(page, request, n => projectSidebar.openBoard(n), b, name, { stubs: false });
    await expect(article(column(page, 'Review'), 'X')).toBeVisible();
    const columnsBefore = await columnNames(page);
    const { id: boardId } = await fetchDefaultBoard(request, b.workflow.id);
    const writes = watchWrites(page);

    // Q's check is refused, held the way a refused drop's is: the next item move, refused. The drag starts while
    // the refusal is held, and the refusal lands with it live.
    const refusal = await holdForcedStopCause(page, 'failed-item-drop');
    await stubBoxOf(page, b.q).click();
    const read = await landStop(page, refusal, boardId, async () => {
      if (drag === 'an item drag') {
        await pickUpTargetCard(page, x);
        await hoverTo(page, await atFraction(column(page, 'Todo – Doing'), 0.5));
        // X's drag is live when the refusal lands.
        await expect(dragMachine(page)).toHaveCount(1);
        await expect(dragOverlay(page)).toHaveCount(1);
      } else await dragReviewTowardFirst(page);
    });

    // The drag ends at once, and the banner says the write failed, over "Loading board…" and on the reloaded board.
    await expectDragOver(page);
    await expectBannerSays(page, 'failed-item-drop');
    read.release();
    await expect(article(column(page, 'Review'), 'X')).toBeVisible();
    await expectDragOver(page);
    await expectBannerSays(page, 'failed-item-drop');
    expect(await cue.added()).toEqual([sentenceFor('failed-item-drop')]);
    await expectBox(stubBoxOf(page, b.q), PLAIN_BOX, 'Q');
    expect((await fetchItem(request, x.id)).workphaseId).toBe(b.review.id);

    if (drag === 'an item drag') {
      // X, where the reloaded board has it, is the one row with the stopped-item flash.
      await expectOnlyFlashing(page, itemRow(page, x.id));
    } else {
      // The server's column order, and no flash.
      expect(await columnNames(page)).toEqual(columnsBefore);
      await expect(flashingRows(page)).toHaveCount(0);
      expect(await cue.flashed()).toEqual([]);
    }

    // The only write is Q's check: nothing for X and no column reorder, then or once the pointer is let go.
    expectOneMove(writes, b.q.id, { status: 'done' });
    await page.mouse.up();
    expectOneMove(await settledWrites(page, writes), b.q.id, { status: 'done' });
    await refusal.dispose();
  });
}

test('DRAG-6.43: a click on a Card’s box while its detach is in flight keeps the detach, and the Card lands first in the Done column, checked', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box During Detach';
  const { project, todo, a } = await seedMergedFirstColumnBoard(request, name);
  const p = await seedItem(request, { title: 'P', projectId: project.id, workphaseId: todo.id });
  const x = await seedItem(request, { title: 'X', parentId: p.id, status: 'active', trackingMode: 'quick' });
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'active', workphaseId: todo.id });
  expect(await fetchItem(request, x.id)).toMatchObject({
    parentId: p.id,
    isAttached: 1,
    status: 'active',
    trackingMode: 'quick',
  });
  const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 650, popSnapMs: 0 });
  await projectSidebar.openBoard(name);
  const colA = column(page, 'Todo – Doing');
  await expect(article(colA, 'P')).toBeVisible();
  await setSectionExpanded(itemRow(page, p.id), true);
  const writes = watchWrites(page);

  // DRAG-5.26's detach: X pops out of P's Descendants to A, resting in A's empty body, since A holds only P.
  const key = columnRegionKey(a.id);
  await popStubOutToColumn(
    page,
    tuning,
    { card: p.id, stub: x, rest: await emptyBodyPoint(page, 'Todo – Doing') },
    key,
  );
  await releaseHeld(page, x.id, async () => {
    await expect(article(colA, 'X')).toBeVisible();
    await stubBoxOf(page, x).click();
    // From the click, X is a Card first in the Done column, checked: not P's Stub again, and not in A.
    await expect.poll(async () => (await titlesIn(column(page, 'Done')))[0]).toBe('X');
    await expectBox(stubBoxOf(page, x), CHECKED_BOX, 'X');
    await expect(itemRow(itemRow(page, p.id), x.id)).toHaveCount(0);
    await expect(article(colA, 'X')).toHaveCount(0);
  });

  const sent = movesOf(await settledWrites(page, writes), x.id);
  expect(sent).toHaveLength(2);
  expect(sent[0].body).toMatchObject({ isAttached: false, status: 'active' });
  expect(sent[1].body).toEqual({ status: 'done' });
  expect(await fetchItem(request, x.id)).toMatchObject({
    parentId: p.id,
    isAttached: 0,
    status: 'done',
    trackingMode: 'quick',
  });
  await expect.poll(async () => (await titlesIn(column(page, 'Done')))[0]).toBe('X');
  await expectBox(stubBoxOf(page, x), CHECKED_BOX, 'X');
});
