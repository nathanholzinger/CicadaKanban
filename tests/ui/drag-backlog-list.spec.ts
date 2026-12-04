import { test, expect } from '../fixtures';
import {
  columnForWorkphase,
  fetchItem,
  pinItemPosition,
  seedDoneItem,
  seedItem,
  seedUnknownWorkphaseItem,
} from '../helpers/seed';
import { article, column, dragOverlay, dragRegion, itemRow, titlesIn } from '../helpers/boardLocators';
import {
  awaitDragContext,
  awaitDragState,
  awaitPoppedOut,
  boxOf,
  cancel,
  center,
  clocksMargin,
  dragMachine,
  gapBetween,
  hoverTo,
  pickUp,
  release,
  seedDragTuning,
  POP_OUT_ONLY,
  NO_POP,
} from '../helpers/dragGesture';
import { carveZone, stableBoxOf } from '../helpers/boardDragScenario';
import {
  dragBoxOf,
  expectOneMove,
  mergeRange,
  paintedCardOrder,
  releaseMove,
  seedBoardFixture,
} from '../helpers/boardDragSurface';
import { settledWrites, watchWrites } from '../helpers/requestHarness';
import { columnRegionKey, statusRegionKey, subrowRegionKey } from '../../client/src/components/workflow/dragRegions';

// The Backlog list's drops (wiki board-drag-interaction §5, wiki item-positioning §7.4, wiki boards-columns-unsorted §3b), beside
// the Done list's in drag-band-contracts.spec.ts. The list is a single band: a release anywhere in it writes
// `status: backlog`, names no anchor, and leaves the item at the position it holds, or last when it holds none.
test.use({ viewport: { width: 2400, height: 1100 } });

// A board with Backlog items `B1` (1) and `B2` (3), and a Free Active Card `X` in Todo at position 2, so X's place in the
// workflow's order is between them. Every item is created before any is pinned.
async function seedBacklogBoard(request: Parameters<typeof seedBoardFixture>[0], name: string) {
  const s = await seedBoardFixture(request, name);
  const x = await seedItem(request, { title: 'X', projectId: s.project.id, workphaseId: s.todo.id });
  const b1 = await seedItem(request, { title: 'B1', projectId: s.project.id });
  const b2 = await seedItem(request, { title: 'B2', projectId: s.project.id });
  await pinItemPosition(request, b1.id, 1);
  await pinItemPosition(request, x.id, 2);
  await pinItemPosition(request, b2.id, 3);
  return { s, x, b1, b2 };
}

// The release at the bottom is the smoke test for the Backlog and Done lists' seam: a status write with no anchor.
for (const aim of ['top', 'bottom', 'B1', 'B2'] as const) {
  test(
    `DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at ${aim} of the Backlog list has no positional bands or anchor and keeps the item's position`,
    { tag: aim === 'bottom' ? ['@smoke'] : [] },
    async ({ page, request, projectSidebar }) => {
      const { s, x, b1, b2 } = await seedBacklogBoard(request, 'Backlog Band Contract');
      const ids = { B1: b1.id, B2: b2.id };
      // Given: X is Active in Todo at position 2, and the Backlog list holds B1 and B2.
      expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id, position: 2 });
      const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
      await projectSidebar.openBoard('Backlog Band Contract');
      await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2']);
      const writes = watchWrites(page);
      await pickUp(page, itemRow(page, x.id));
      await hoverTo(page, await gapBetween(column(page, 'Todo'), column(page, 'In Progress')));
      await awaitPoppedOut(page, tuning);
      const region = dragRegion(column(page, 'Backlog'));
      await expect(region.locator('[data-carve-divider]')).toHaveCount(0);
      await expect(region.locator('[data-carve-zone]')).toHaveCount(1);
      // The one zone is at the bottom, below the last card.
      const zone = await boxOf(carveZone(region, 'single'));
      const last = await boxOf(itemRow(page, b2.id));
      expect(zone.y).toBeGreaterThanOrEqual(last.y + last.height);
      const b = await stableBoxOf(region);
      await hoverTo(
        page,
        aim === 'B1' || aim === 'B2'
          ? await center(itemRow(page, ids[aim]))
          : { x: b.x + b.width / 2, y: aim === 'top' ? b.y + 2 : b.y + b.height - 2 },
      );
      await awaitDragState(page, 'popped-out');
      await releaseMove(page, x.id);
      expectOneMove(await settledWrites(page, writes), x.id, { status: 'backlog' });
      expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', workphaseId: null, position: 2 });
      await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'X', 'B2']);
    },
  );
}

test('DRAG-3.28: popping into the Backlog column commits a status write with no anchor, keeping the position', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { s, x } = await seedBacklogBoard(request, 'Locked Backlog Commit');
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id, position: 2 });
  const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 200, popInDelayMs: 250, popSnapMs: 0 });
  await projectSidebar.openBoard('Locked Backlog Commit');
  const writes = watchWrites(page);
  await pickUp(page, itemRow(page, x.id));
  await hoverTo(page, await gapBetween(column(page, 'Todo'), column(page, 'In Progress')));
  await awaitPoppedOut(page, tuning);
  await hoverTo(page, await center(dragRegion(column(page, 'Backlog'))));
  await awaitDragContext(page, statusRegionKey('backlog'), clocksMargin(tuning.popInDelayMs));
  await releaseMove(page, x.id);
  expectOneMove(await settledWrites(page, writes), x.id, { status: 'backlog' });
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', workphaseId: null, position: 2 });
});

test('DRAG-3.29: an own Backlog-list ghost stays B1/X/B2 through up/down moves and a set-down writes nothing', async ({
  page,
  request,
  projectSidebar,
}) => {
  const s = await seedBoardFixture(request, 'Backlog Own Slot');
  const rows: Record<string, { id: string }> = {};
  for (const title of ['B1', 'X', 'B2']) rows[title] = await seedItem(request, { title, projectId: s.project.id });
  await pinItemPosition(request, rows.B1.id, 1);
  await pinItemPosition(request, rows.X.id, 2);
  await pinItemPosition(request, rows.B2.id, 3);
  await seedDragTuning(page, { ...NO_POP, popSnapMs: 0 });
  await projectSidebar.openBoard('Backlog Own Slot');
  // Given: the list reads B1, X, B2 in the workflow's order, and X is a Free Backlog item.
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'X', 'B2']);
  const before = await Promise.all(Object.values(rows).map(item => fetchItem(request, item.id)));
  expect((await fetchItem(request, rows.X.id)).status).toBe('backlog');
  const writes = watchWrites(page);
  const region = dragRegion(column(page, 'Backlog'));
  await pickUp(page, itemRow(page, rows.X.id));
  const neighbors = await Promise.all([rows.B1, rows.B2].map(item => dragBoxOf(itemRow(page, item.id))));
  for (const target of [rows.B2, rows.B1, rows.B2]) {
    await hoverTo(page, await center(itemRow(page, target.id)));
    await expect.poll(() => paintedCardOrder(region)).toEqual(['B1', 'X', 'B2']);
    expect(await Promise.all([rows.B1, rows.B2].map(item => dragBoxOf(itemRow(page, item.id))))).toEqual(neighbors);
  }
  await release(page);
  expect(await settledWrites(page, writes)).toEqual([]);
  expect(await Promise.all(Object.values(rows).map(item => fetchItem(request, item.id)))).toEqual(before);
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'X', 'B2']);
});

test('DRAG-3.31: the Backlog list names its single zone "Move to Backlog"', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { x } = await seedBacklogBoard(request, 'Backlog Band Label');
  const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
  await projectSidebar.openBoard('Backlog Band Label');
  await pickUp(page, itemRow(page, x.id));
  await hoverTo(page, await gapBetween(column(page, 'Todo'), column(page, 'In Progress')));
  await awaitPoppedOut(page, tuning);
  const region = dragRegion(column(page, 'Backlog'));
  await expect(carveZone(region, 'single')).toHaveText('Move to Backlog');
  await expect(region.getByText(/^Move /)).toHaveCount(1);
});

for (const fraction of [0.03, 0.5, 0.97]) {
  test(`DRAG-3.33, DRAG-3.35: an empty Backlog list's one-zone height equals the carried Card and a release at ${fraction} writes only its status`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const s = await seedBoardFixture(request, 'Empty Backlog Contract');
    const x = await seedItem(request, { title: 'X', projectId: s.project.id, workphaseId: s.todo.id });
    const before = await fetchItem(request, x.id);
    const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
    await projectSidebar.openBoard('Empty Backlog Contract');
    // Given: the Backlog list holds no card.
    await expect(article(column(page, 'Todo'), 'X')).toBeVisible();
    expect(await titlesIn(column(page, 'Backlog'))).toEqual([]);
    const writes = watchWrites(page);
    await pickUp(page, itemRow(page, x.id));
    const h = (await dragBoxOf(dragOverlay(page))).height;
    await hoverTo(page, await gapBetween(column(page, 'Todo'), column(page, 'In Progress')));
    await awaitPoppedOut(page, tuning);
    const region = dragRegion(column(page, 'Backlog'));
    await expect(region.locator('[data-carve-divider]')).toHaveCount(0);
    await expect(region.locator('[data-carve-zone]')).toHaveCount(1);
    const b = await boxOf(carveZone(region, 'single'));
    expect(b.height).toBe(h);
    await hoverTo(page, { x: b.x + b.width / 2, y: b.y + b.height * fraction });
    await expect(itemRow(region, x.id)).toBeVisible();
    await releaseMove(page, x.id);
    expectOneMove(await settledWrites(page, writes), x.id, { status: 'backlog' });
    expect(await fetchItem(request, x.id)).toMatchObject({
      status: 'backlog',
      workphaseId: null,
      position: before.position,
    });
  });
}

// A column of one workphase, and a column of two, merged and expanded: in a merged column such an item takes the
// column's entry workphase, since it holds no workphase to be a member of its covered set, and in an expanded one the
// exact sub-row's.
for (const origin of ['Backlog', 'Done'] as const) {
  for (const mode of ['column', 'merged', 'expanded'] as const) {
    test(`DRAG-3.34: a Card from the ${origin} list, dropped in the middle of a ${mode === 'column' ? 'workphase column' : `${mode} column`}, ends Active there`, async ({
      page,
      request,
      projectSidebar,
    }) => {
      const name = `${origin} To ${mode}`;
      const s = await seedBoardFixture(request, name);
      // The items the region holds are in its own workphase, or in Review, which the two-workphase columns cover.
      const inside = mode === 'column' ? s.doing.id : s.review.id;
      const merged = mode === 'column' ? null : await mergeRange(request, s.board, s.doing.id, s.review.id, mode);
      const expectedWorkphase = mode === 'merged' ? s.doing.id : inside;
      const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: inside });
      const c = await seedItem(request, { title: 'C', projectId: s.project.id, workphaseId: inside });
      const card =
        origin === 'Backlog'
          ? await seedItem(request, { title: 'Card', projectId: s.project.id })
          : await seedDoneItem(request, { title: 'Card', projectId: s.project.id });
      await pinItemPosition(request, a.id, 1);
      await pinItemPosition(request, c.id, 3);
      if (origin === 'Backlog') await pinItemPosition(request, card.id, 1.5);
      const before = await fetchItem(request, card.id);
      // Given: the Card holds the status of the list it's in, and a Backlog item holds a position.
      expect(before.status).toBe(origin.toLowerCase());
      expect(before.position).toBe(origin === 'Backlog' ? 1.5 : null);
      // A Done Card holds the completion time the drop must clear.
      if (origin === 'Done') expect(before.completedAt).toEqual(expect.any(Number));
      const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
      await projectSidebar.openBoard(name);
      await expect.poll(() => titlesIn(column(page, origin))).toEqual(['Card']);
      await pickUp(page, itemRow(page, card.id));
      await hoverTo(
        page,
        origin === 'Backlog'
          ? await gapBetween(column(page, 'Backlog'), column(page, 'Todo'))
          : await gapBetween(column(page, 'Shipped'), column(page, 'Done')),
      );
      await awaitPoppedOut(page, tuning);
      const region =
        merged === null
          ? dragRegion(column(page, 'In Progress'))
          : dragRegion(page, mode === 'merged' ? columnRegionKey(merged) : subrowRegionKey(merged, s.review.id));
      await hoverTo(page, await center(region));
      await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
      // A Done Card previews last in the column, where the append fallback will land it.
      if (origin === 'Done') await expect.poll(() => paintedCardOrder(region)).toEqual(['A', 'C', 'Card']);
      await releaseMove(page, card.id);

      const saved = await fetchItem(request, card.id);
      expect(saved).toMatchObject({ status: 'active', workphaseId: expectedWorkphase, completedAt: null });
      if (origin === 'Backlog') {
        expect(saved.position).toBe(1.5);
      } else {
        // A Done item holds no position, so it lands by the append fallback: last in the workflow's order.
        expect(saved.position).toBeGreaterThan((await fetchItem(request, c.id)).position);
      }
      if (mode === 'column') {
        const order = origin === 'Backlog' ? ['A', 'Card', 'C'] : ['A', 'C', 'Card'];
        await expect.poll(() => titlesIn(column(page, 'In Progress'))).toEqual(order);
      }
    });
  }
}

test('DRAG-6.32: a Done Card released on the Backlog list previews last, after B2, and the answer leaves it there', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { s, b1, b2 } = await seedBacklogBoard(request, 'Backlog Done Card');
  const d = await seedDoneItem(request, { title: 'D', projectId: s.project.id });
  // Given: D is Done with no position, and the Backlog list holds B1 (1) and B2 (3).
  expect(await fetchItem(request, d.id)).toMatchObject({ status: 'done', position: null });
  const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
  await projectSidebar.openBoard('Backlog Done Card');
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2']);
  const writes = watchWrites(page);
  await pickUp(page, itemRow(page, d.id));
  await hoverTo(page, await gapBetween(column(page, 'Shipped'), column(page, 'Done')));
  await awaitPoppedOut(page, tuning);
  const region = dragRegion(column(page, 'Backlog'));
  await hoverTo(page, await center(region));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
  // The preview is where the append fallback will land D: after B2.
  await expect.poll(() => paintedCardOrder(region)).toEqual(['B1', 'B2', 'D']);
  await releaseMove(page, d.id);

  expectOneMove(await settledWrites(page, writes), d.id, { status: 'backlog' });
  const saved = await fetchItem(request, d.id);
  expect(saved).toMatchObject({ status: 'backlog', workphaseId: null });
  expect(saved.position).toBeGreaterThan((await fetchItem(request, b2.id)).position);
  expect((await fetchItem(request, b1.id)).position).toBe(1);
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2', 'D']);
});

test('DRAG-3.30: the Backlog list reserves one bottom zone of h + gap, which hovering never changes and a lock collapses', async ({
  page,
  request,
  projectSidebar,
}) => {
  const s = await seedBoardFixture(request, 'Backlog Reservation');
  const x = await seedUnknownWorkphaseItem(request, { title: 'X', projectId: s.project.id });
  const b1 = await seedItem(request, { title: 'B1', projectId: s.project.id });
  const b2 = await seedItem(request, { title: 'B2', projectId: s.project.id });
  await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 450, popInDelayMs: 450, popSnapMs: 0 });
  await projectSidebar.openBoard('Backlog Reservation');
  await expect(itemRow(page, b2.id)).toBeVisible();
  const region = dragRegion(column(page, 'Backlog'));
  const baseline = await boxOf(region);
  const first = await boxOf(itemRow(page, b1.id));
  const second = await boxOf(itemRow(page, b2.id));
  const gap = second.y - first.y - first.height;

  // Not hovered: no dividers, and one zone below the cards, h + gap tall.
  await pickUp(page, itemRow(page, x.id));
  const h = (await dragBoxOf(dragOverlay(page))).height;
  await expect(region.locator('[data-carve-divider]')).toHaveCount(0);
  expect((await boxOf(carveZone(region, 'single'))).height).toBe(h + gap);
  const reserved = (await boxOf(region)).height;

  // Hovered: the ghost takes the zone's place, and the list's height is as it was.
  await hoverTo(page, await center(region));
  await expect(itemRow(region, x.id)).toBeVisible();
  expect((await boxOf(region)).height).toBe(reserved);
  await expect(region.getByText(/^Move /)).toHaveCount(0);

  // Locked in a column: the reservation is gone, and the list is as tall as it was before the drag.
  await hoverTo(page, { x: 100, y: 90 });
  const todo = dragRegion(column(page, 'Todo'));
  await hoverTo(page, await center(todo));
  await awaitDragContext(
    page,
    columnRegionKey(columnForWorkphase(s.board, s.todo.id).id),
    clocksMargin(tuning.popInDelayMs),
  );
  expect((await boxOf(region)).height).toBe(baseline.height);

  // Popping back out to Board restores it.
  await hoverTo(page, { x: 100, y: 90 });
  await awaitPoppedOut(page, tuning);
  expect((await boxOf(carveZone(region, 'single'))).height).toBe(h + gap);
  expect((await boxOf(region)).height).toBe(reserved);
  await cancel(page);
});
