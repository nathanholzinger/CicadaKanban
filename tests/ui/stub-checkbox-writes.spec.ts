import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, seedItem } from '../helpers/seed';
import { article, column, dragOverlay, flashingRows, itemRow, stopBanner, stubBoxOf } from '../helpers/boardLocators';
import { atFraction, boardReload, dragMachine, hoverTo, seedDragTuning, NO_POP } from '../helpers/dragGesture';
import {
  answerHeldMove,
  CHECKED_BOX,
  expectChecks,
  expectOneMove,
  holdMoveOf,
  LOCKED_BOX,
  paintedItemIds,
  pickUpTargetCard,
  PLAIN_BOX,
  recordRowFrames,
  refuseMoveOf,
  seedBoardFixture,
  type BoxState,
} from '../helpers/boardDragSurface';
import { holdForcedStopCause } from '../helpers/forcedStopCause';
import {
  columnNames,
  dragReviewTowardFirst,
  expectDragOver,
  landStop,
  recordStopCue,
  WRITE_FAILED_SENTENCE,
} from '../helpers/stopRun';
import { holdNextDeferredWrite, settledWrites, watchWrites, type RecordedWrite } from '../helpers/requestHarness';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';

// A click on a Stub's box as a board write (wiki board-drag-interaction §10): its preview from the click, a second
// click before the answer, and a refusal, with no drag running and landing mid-drag. Each holds or refuses the
// click's write, and reads the box by its checked and disabled states (`boardDragSurface.ts::expectBox`), a row's
// done look by its attribute, and its pending mark by `data-pending`.

test.use({ viewport: BOARD_VIEWPORT });

// DRAG-6.35's Given: Card A, Active in Todo, with S then T, and S1 under S, each with own status active. With `withX`,
// a Free Card X in In Progress, for DRAG-6.38's drag.
async function seedPreviewBoard(request: APIRequestContext, name: string, { withX = false } = {}) {
  const s = await seedBoardFixture(request, name);
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const sStub = await seedItem(request, { title: 'S', parentId: a.id, status: 'active' });
  const t = await seedItem(request, { title: 'T', parentId: a.id, status: 'active' });
  const s1 = await seedItem(request, { title: 'S1', parentId: sStub.id, status: 'active' });
  const x = withX ? await seedItem(request, { title: 'X', projectId: s.project.id, workphaseId: s.doing.id }) : null;
  return { ...s, a, s: sStub, t, s1, x };
}
type PreviewBoard = Awaited<ReturnType<typeof seedPreviewBoard>>;

// Given: A Active in Todo, S, T and S1 each own status active, A's list reading S, S1, T, every box unchecked and
// able to be changed, and no row drawn as done.
async function expectGiven(page: Page, request: APIRequestContext, b: PreviewBoard) {
  expect(await fetchItem(request, b.a.id)).toMatchObject({ status: 'active', workphaseId: b.todo.id });
  for (const item of [b.s, b.t, b.s1]) expect((await fetchItem(request, item.id)).status, item.title).toBe('active');
  await expect(article(column(page, 'Todo'), 'A')).toBeVisible();
  expect(await paintedItemIds(itemRow(page, b.a.id))).toEqual([b.s.id, b.s1.id, b.t.id]);
  await expectRows(page, b, { S: PLAIN_BOX, S1: PLAIN_BOX, T: PLAIN_BOX });
}

// Each of `expected`'s rows of A's list, by title: its box, and its row drawn as done exactly when its box is checked
// (`boardDragSurface.ts::expectChecks`).
function expectRows(page: Page, b: PreviewBoard, expected: Readonly<Record<string, BoxState>>) {
  const rows = [b.s, b.s1, b.t].filter(row => row.title in expected);
  return expectChecks(itemRow(page, b.a.id), rows, expected);
}

// The moves the page sent for item `id`, in the order sent. Reads the requests `watchWrites` recorded.
const movesOf = (writes: readonly RecordedWrite[], id: string) =>
  writes.filter(write => write.method === 'PATCH' && write.url.endsWith(`/api/items/${id}/move`));

test('DRAG-6.35: a click on S’s box is drawn from the click, before the request reaches the server, and S keeps its place', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Preview';
  const b = await seedPreviewBoard(request, name);
  await projectSidebar.openBoard(name);
  await expectGiven(page, request, b);

  // The request is held before the server sees it: the server still has S active, so what's drawn is the click's.
  const held = await holdNextDeferredWrite(page, 'PATCH', `**/api/items/${b.s.id}/move`);
  await stubBoxOf(page, b.s).click();
  await held.arrived();
  await expectRows(page, b, { S: CHECKED_BOX, S1: LOCKED_BOX, T: PLAIN_BOX });
  expect(await paintedItemIds(itemRow(page, b.a.id))).toEqual([b.s.id, b.s1.id, b.t.id]);
  await expect(itemRow(page, b.s.id)).toHaveAttribute('data-pending', 'true');
  expect((await fetchItem(request, b.s.id)).status).toBe('active');

  // Once the answer is applied, S's mark clears, and the board draws the same boxes, looks and order.
  await answerHeldMove(page, held, b.s.id);
  await expect(itemRow(page, b.s.id)).not.toHaveAttribute('data-pending');
  await expectRows(page, b, { S: CHECKED_BOX, S1: LOCKED_BOX, T: PLAIN_BOX });
  expect(await paintedItemIds(itemRow(page, b.a.id))).toEqual([b.s.id, b.s1.id, b.t.id]);
});

// The order the two answers reach the page in: as sent, or write 2's first.
for (const order of ['in the order sent', 'write 2’s first'] as const) {
  test(`DRAG-6.36: a second click before the answer sends a second write, and with the answers ${order} S ends unchecked`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = 'Stub Box Second Click';
    const b = await seedPreviewBoard(request, name);
    await projectSidebar.openBoard(name);
    await expectGiven(page, request, b);
    const writes = watchWrites(page);

    // Each write is saved before the next click, so the server saves them in the order sent; each answer is held.
    const first = await holdMoveOf(page, b.s.id);
    await stubBoxOf(page, b.s).click();
    expect((await first.arrived()).status, 'write 1 is saved').toBe(200);
    const second = await holdMoveOf(page, b.s.id);
    await stubBoxOf(page, b.s).click();
    expect((await second.arrived()).status, 'write 2 is saved').toBe(200);
    expect(movesOf(writes, b.s.id).map(write => write.body)).toEqual([{ status: 'done' }, { status: 'active' }]);
    await expectRows(page, b, { S: PLAIN_BOX });

    // The answers, in `order`. From write 2's answer on, S is never drawn checked: a recorder samples it on every
    // frame, from just before write 2's answer is let through until the last answer has been applied.
    const sent = order === 'in the order sent';
    if (sent) {
      await answerHeldMove(page, first, b.s.id);
      await expectRows(page, b, { S: PLAIN_BOX });
    }
    const frames = await recordRowFrames(page, b.s.id);
    await answerHeldMove(page, second, b.s.id);
    if (!sent) {
      await expectRows(page, b, { S: PLAIN_BOX });
      await answerHeldMove(page, first, b.s.id);
    }
    await expect(itemRow(page, b.s.id)).not.toHaveAttribute('data-pending');
    const seen = await frames.stop();
    expect(seen.seen, 'the recorder found S’s row').toBeGreaterThan(0);
    expect(seen, 'S is never drawn checked from write 2’s answer on').toMatchObject({ checked: 0, done: 0 });
    await expectRows(page, b, { S: PLAIN_BOX });
    expect((await fetchItem(request, b.s.id)).status).toBe('active');
    expect(await settledWrites(page, writes)).toHaveLength(2);
  });
}

test('DRAG-6.37: a refused check with no drag running resyncs the board silently, and keeps nothing from the preview', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Refused';
  const cue = await recordStopCue(page);
  const b = await seedPreviewBoard(request, name);
  await projectSidebar.openBoard(name);
  await expectGiven(page, request, b);

  const held = await refuseMoveOf(page, b.s.id);
  await stubBoxOf(page, b.s).click();
  await held.arrived();
  await expectRows(page, b, { S: CHECKED_BOX, S1: LOCKED_BOX });
  const reloaded = boardReload(page);
  held.release();
  await reloaded;

  await expect(article(column(page, 'Todo'), 'A')).toBeVisible();
  await expectRows(page, b, { S: PLAIN_BOX, S1: PLAIN_BOX, T: PLAIN_BOX });
  expect((await fetchItem(request, b.s.id)).status).toBe('active');
  await expect(stopBanner(page)).toHaveCount(0);
  await expect(flashingRows(page)).toHaveCount(0);
  expect(await cue.added()).toEqual([]);
  expect(await cue.flashed()).toEqual([]);
  await held.dispose();
});

for (const drag of ['an item drag', 'a column drag'] as const) {
  test(`${drag === 'a column drag' ? 'DRAG-6.25, DRAG-6.26, DRAG-6.38' : 'DRAG-6.38'}: a refused check that lands during ${drag} stops it, with the failed write’s banner`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = 'Stub Box Refused Mid-Drag';
    const cue = await recordStopCue(page);
    const b = await seedPreviewBoard(request, name, { withX: true });
    const x = b.x!;
    await seedDragTuning(page, NO_POP);
    await projectSidebar.openBoard(name);
    await expectGiven(page, request, b);
    await expect(article(column(page, 'In Progress'), 'X')).toBeVisible();
    const columnsBefore = await columnNames(page);
    const writes = watchWrites(page);

    // S's check is refused, held the way a refused drop's is: the next item move, refused. The drag starts while
    // the refusal is held, and the refusal lands with it live.
    const refusal = await holdForcedStopCause(page, 'failed-item-drop');
    await stubBoxOf(page, b.s).click();
    const read = await landStop(page, refusal, b.board.id, async () => {
      if (drag === 'an item drag') {
        await pickUpTargetCard(page, x);
        await hoverTo(page, await atFraction(column(page, 'Review'), 0.5));
        // X's drag is live when the refusal lands.
        await expect(dragMachine(page)).toHaveCount(1);
        await expect(dragOverlay(page)).toHaveCount(1);
      } else await dragReviewTowardFirst(page);
    });

    // The drag ends at once, and the banner says the write failed, over "Loading board…" and on the reloaded board.
    await expectDragOver(page);
    await expect(stopBanner(page)).toHaveText(WRITE_FAILED_SENTENCE);
    read.release();
    await expect(article(column(page, 'In Progress'), 'X')).toBeVisible();
    await expectDragOver(page);
    await expect(stopBanner(page)).toHaveText(WRITE_FAILED_SENTENCE);
    expect(await cue.added()).toEqual([WRITE_FAILED_SENTENCE]);
    await expectRows(page, b, { S: PLAIN_BOX, S1: PLAIN_BOX, T: PLAIN_BOX });
    expect((await fetchItem(request, x.id)).workphaseId).toBe(b.doing.id);

    if (drag === 'an item drag') {
      // X, where the reloaded board has it, is the one row with the stopped-item flash.
      await expect(flashingRows(page)).toHaveCount(1);
      await expect(itemRow(page, x.id)).toHaveAttribute('data-stop-flash', 'true');
    } else {
      // The server's column order, and no flash.
      expect(await columnNames(page)).toEqual(columnsBefore);
      await expect(flashingRows(page)).toHaveCount(0);
      expect(await cue.flashed()).toEqual([]);
    }

    // The only write is S's check: nothing for X and no column reorder, then or once the pointer is let go.
    expectOneMove(writes, b.s.id, { status: 'done' });
    await page.mouse.up();
    expectOneMove(await settledWrites(page, writes), b.s.id, { status: 'done' });
    await refusal.dispose();
  });
}
