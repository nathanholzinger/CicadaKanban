import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import { article, column, dragRegion, itemRow, itemRowButton, titlesIn, unsortedGroup } from '../helpers/boardLocators';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import { settleOnBandOf, singleBandPoint } from '../helpers/boardDragScenario';
import { leanAtGhost, releaseMove, setSectionExpanded } from '../helpers/boardDragSurface';
import {
  atFraction,
  awaitDragContext,
  awaitDragState,
  awaitPoppedOut,
  boxOf,
  center,
  clocksMargin,
  dragMachine,
  gapBetween,
  hoverTo,
  pickUp,
  release,
  seedDragTuning,
  NO_POP,
  NO_POP_NO_SNAP,
  POP_OUT_ONLY_NO_SNAP,
  SUSTAINED,
} from '../helpers/dragGesture';
import { seedNoWorkphaseBoard } from '../helpers/itemStatusSetup';
import { dropLineOn } from '../helpers/overflowTree';
import { expectOneMove, settledWrites, watchWrites } from '../helpers/requestHarness';
import {
  addWorkphases,
  fetchItem,
  pinItemPosition,
  seedBareWorkflow,
  seedColumn,
  seedItem,
  updateColumn,
} from '../helpers/seed';
import {
  columnRegionKey,
  descendantsRegionKey,
  subrowRegionKey,
} from '../../client/src/components/workflow/dragRegions';

// A Quick Card's drags (wiki board-drag-interaction §5 and §8, wiki item-status §4.7): it's carried as in the first
// workphase, where the board draws it. Set back down or repositioned in that workphase's region it names no
// workphase and stays Quick; dropped in another workphase's region it takes that workphase and is saved as
// Workflow; dropped on the Backlog or Done column it keeps its saved choice. A Stub of a Quick Card is detached into
// the first workphase, and an item dragged out of Unsorted's Active (no workphases) group to a status column keeps
// its saved choice. Each test is one gesture, the gesture of the case its case cites.

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

const QUICK_ACTIVE = { status: 'active', trackingMode: 'quick' } as const;

// DRAG-3.47's board: workphases Todo, Doing and Review; merged column `A` over Todo and Doing, rendering T1 (Todo,
// 1.0), Q (2.0) and D1 (Doing, 3.0), Q a Free Active item saved as Quick with no workphase; and column `B` over
// Review, rendering R1. Every item is created before any is pinned. `expanded` draws A expanded. Asserts the Given
// through the API, and A's drawn order once the board is open.
async function seedQuickCardBoard(
  page: Page,
  request: APIRequestContext,
  openBoard: (name: string) => Promise<void>,
  name: string,
  expanded = false,
) {
  const { project, workflow } = await seedBareWorkflow(request, name);
  const [todo, doing, review] = await addWorkphases(request, workflow.id, ['Todo', 'Doing', 'Review']);
  const a = await seedColumn(request, workflow.id, todo.id, doing.id);
  await seedColumn(request, workflow.id, review.id);
  if (expanded) await updateColumn(request, a.id, { displayMode: 'expanded' });
  const t1 = await seedItem(request, { title: 'T1', projectId: project.id, workphaseId: todo.id });
  const q = await seedItem(request, { title: 'Q', projectId: project.id, ...QUICK_ACTIVE });
  const d1 = await seedItem(request, { title: 'D1', projectId: project.id, workphaseId: doing.id });
  const r1 = await seedItem(request, { title: 'R1', projectId: project.id, workphaseId: review.id });
  for (const [item, position] of [
    [t1, 1],
    [q, 2],
    [d1, 3],
    [r1, 4],
  ] as const) {
    await pinItemPosition(request, item.id, position);
  }
  expect(await fetchItem(request, t1.id)).toMatchObject({ status: 'active', workphaseId: todo.id, position: 1 });
  expect(await fetchItem(request, q.id)).toMatchObject({
    ...QUICK_ACTIVE,
    workphaseId: null,
    isAttached: 0,
    position: 2,
  });
  expect(await fetchItem(request, d1.id)).toMatchObject({ status: 'active', workphaseId: doing.id, position: 3 });
  expect(await fetchItem(request, r1.id)).toMatchObject({ status: 'active', workphaseId: review.id });

  await openBoard(name);
  const colA = column(page, 'Todo – Doing');
  const todoRow = dragRegion(page, subrowRegionKey(a.id, todo.id));
  const doingRow = dragRegion(page, subrowRegionKey(a.id, doing.id));
  await expect(article(colA, 'Q')).toBeVisible();
  if (expanded) {
    expect(await titlesIn(todoRow)).toEqual(['T1', 'Q']);
    expect(await titlesIn(doingRow)).toEqual(['D1']);
  } else {
    expect(await titlesIn(colA)).toEqual(['T1', 'Q', 'D1']);
  }
  return { todo, doing, review, a, t1, q, d1, r1, colA, colB: column(page, 'Review'), todoRow, doingRow };
}

type QuickBoard = Awaited<ReturnType<typeof seedQuickCardBoard>>;

// Picks Q up and pops it out to Board layer, over the gap between A and B.
async function popOutQ(page: Page, board: QuickBoard, tuning: Awaited<ReturnType<typeof seedDragTuning>>) {
  await pickUp(page, article(board.colA, 'Q'));
  await hoverTo(page, await gapBetween(board.colA, board.colB));
  await awaitPoppedOut(page, tuning);
}

// Q is still saved as Quick, Active, with no workphase.
async function expectStillQuick(request: APIRequestContext, board: QuickBoard) {
  expect(await fetchItem(request, board.q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null });
}

for (const expanded of [false, true]) {
  test(`DRAG-3.47: a Quick Card set back down in the middle band of the region holding the first workphase writes nothing (${expanded ? 'expanded' : 'merged'})`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedQuickCardBoard(
      page,
      request,
      n => projectSidebar.openBoard(n),
      `DRAG-3.47 ${expanded ? 'expanded' : 'merged'}`,
      expanded,
    );
    const writes = watchWrites(page);
    await popOutQ(page, board, tuning);
    await settleOnBandOf(page, expanded ? board.todoRow : dragRegion(board.colA), 'middle');
    await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
    await awaitDragState(page, 'popped-out');
    await release(page);

    expect(await settledWrites(page, writes)).toEqual([]);
    expect(await fetchItem(request, board.q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, position: 2 });
  });
}

// DRAG-3.48's releases in A, each with the request it sends and A's drawn order once its answer lands: a band at
// Board layer (DRAG-3.1, DRAG-3.2), or beside D1 once popped back into A (DRAG-3.4).
const REPOSITIONS = [
  {
    how: 'released in A’s top band',
    expanded: false,
    aim: 'top',
    anchor: 't1',
    side: 'before',
    order: ['Q', 'T1', 'D1'],
  },
  {
    how: 'released in A’s bottom band',
    expanded: false,
    aim: 'bottom',
    anchor: 'd1',
    side: 'after',
    order: ['T1', 'D1', 'Q'],
  },
  {
    how: 'popped into A and released with the side highlight on D1, after it',
    expanded: false,
    aim: 'beside',
    anchor: 'd1',
    side: 'after',
    order: ['T1', 'D1', 'Q'],
  },
  {
    how: 'released in the Todo sub-row’s top band, A expanded',
    expanded: true,
    aim: 'top',
    anchor: 't1',
    side: 'before',
    order: ['Q', 'T1'],
  },
] as const;

for (const { how, expanded, aim, anchor, side, order } of REPOSITIONS) {
  test(`DRAG-3.48: a Quick Card repositioned in the region holding the first workphase names no workphase, and stays Quick: ${how}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, aim === 'beside' ? { ...SUSTAINED, popSnapMs: 0 } : POP_OUT_ONLY_NO_SNAP);
    const board = await seedQuickCardBoard(
      page,
      request,
      n => projectSidebar.openBoard(n),
      `DRAG-3.48 ${aim}${expanded ? ' expanded' : ''}`,
      expanded,
    );
    const region = expanded ? board.todoRow : dragRegion(board.colA);
    const writes = watchWrites(page);
    await popOutQ(page, board, tuning);
    if (aim !== 'beside') {
      // Q's own row is in the region, so it draws its dividers and no top or bottom carve-out to aim at: the cursor
      // rests just inside the region's edge, and the machine names the band.
      const box = await boxOf(region);
      await hoverTo(page, { x: box.x + box.width / 2, y: aim === 'top' ? box.y + 2 : box.y + box.height - 2 });
      await expect(dragMachine(page)).toHaveAttribute('data-drag-band', aim);
      await awaitDragState(page, 'popped-out');
    } else {
      // Rested in A, the drag pops back into it; the ghost then takes D1's slot, and the carried copy, leaned above
      // the ghost's middle, names D1, after it.
      await hoverTo(page, await center(region));
      await awaitDragContext(page, columnRegionKey(board.a.id), clocksMargin(tuning.popInDelayMs));
      await awaitDragState(page, 'locked');
      const point = await atFraction(itemRow(region, board.d1.id), 0.85);
      await hoverTo(page, point);
      await leanAtGhost(page, itemRow(region, board.q.id), point, 'up');
      await expect.poll(() => dropLineOn(page)).toEqual({ row: board.d1.id, side: 'after' });
    }
    await releaseMove(page, board.q.id);

    expectOneMove(await settledWrites(page, writes), board.q.id, { anchorId: board[anchor].id, side });
    await expectStillQuick(request, board);
    await expect.poll(() => titlesIn(region)).toEqual([...order]);
  });
}

// DRAG-3.49's drops in another workphase's region, each with the request it sends: B's bands at Board layer
// (DRAG-3.1, DRAG-3.2 and DRAG-3.3, whose middle band keeps the position), and, A expanded, the Doing sub-row's
// middle band.
const OTHER_REGIONS = [
  { aim: 'top', expanded: false, placement: (b: QuickBoard) => ({ anchorId: b.r1.id, side: 'before' }) },
  { aim: 'middle', expanded: false, placement: () => ({}) },
  { aim: 'bottom', expanded: false, placement: (b: QuickBoard) => ({ anchorId: b.r1.id, side: 'after' }) },
  { aim: 'middle', expanded: true, placement: () => ({}) },
] as const;

for (const { aim, expanded, placement } of OTHER_REGIONS) {
  const where = expanded ? 'the Doing sub-row, A expanded' : `B’s ${aim} band`;
  test(`DRAG-3.49: a Quick Card dropped in another workphase’s region takes that workphase, and is saved as Workflow: ${where}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedQuickCardBoard(
      page,
      request,
      n => projectSidebar.openBoard(n),
      `DRAG-3.49 ${aim}${expanded ? ' expanded' : ''}`,
      expanded,
    );
    const target = expanded ? board.doingRow : dragRegion(board.colB);
    const workphase = expanded ? board.doing : board.review;
    const writes = watchWrites(page);
    await popOutQ(page, board, tuning);
    await settleOnBandOf(page, target, aim);
    await expect(dragMachine(page)).toHaveAttribute('data-drag-band', aim);
    await awaitDragState(page, 'popped-out');
    await releaseMove(page, board.q.id);

    expectOneMove(await settledWrites(page, writes), board.q.id, { workphaseId: workphase.id, ...placement(board) });
    expect(await fetchItem(request, board.q.id)).toMatchObject({
      status: 'active',
      trackingMode: 'workflow',
      workphaseId: workphase.id,
    });
    await expect(article(target, 'Q')).toBeVisible();
  });
}

for (const list of ['Backlog', 'Done'] as const) {
  const status = list === 'Backlog' ? 'backlog' : 'done';
  test(`DRAG-3.50: a Quick Card dropped on the Backlog or Done column keeps its saved choice (${list})`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedQuickCardBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-3.50 ${list}`);
    // The list holds no item, so it's one zone (DRAG-3.38, DRAG-3.41).
    const region = dragRegion(column(page, list));
    await expect(column(page, list).getByRole('article')).toHaveCount(0);
    const writes = watchWrites(page);
    await popOutQ(page, board, tuning);
    await hoverTo(page, await singleBandPoint(region));
    await awaitDragState(page, 'popped-out');
    await releaseMove(page, board.q.id);

    expectOneMove(await settledWrites(page, writes), board.q.id, { status });
    expect(await fetchItem(request, board.q.id)).toMatchObject({ status, trackingMode: 'quick', workphaseId: null });
    await expect(article(column(page, list), 'Q')).toBeVisible();
  });
}

for (const expanded of [false, true]) {
  test(`DRAG-5.25: a Stub of a Quick Card counts as in the first workphase, so detached in place it’s filed there (${expanded ? 'expanded' : 'merged'})`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `DRAG-5.25 ${expanded ? 'expanded' : 'merged'}`;
    const { project, workflow } = await seedBareWorkflow(request, name);
    const [todo, doing] = await addWorkphases(request, workflow.id, ['Todo', 'Doing', 'Review']);
    const a = await seedColumn(request, workflow.id, todo.id, doing.id);
    if (expanded) await updateColumn(request, a.id, { displayMode: 'expanded' });
    // T1, a Card beside Q in Todo, is where the detach rests to leave Q's Card.
    const t1 = await seedItem(request, { title: 'T1', projectId: project.id, workphaseId: todo.id });
    const q = await seedItem(request, { title: 'Q', projectId: project.id, ...QUICK_ACTIVE });
    const x = await seedItem(request, { title: 'X', parentId: q.id });
    expect(await fetchItem(request, q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, isAttached: 0 });
    expect(await fetchItem(request, x.id)).toMatchObject({ parentId: q.id, isAttached: 1, trackingMode: 'workflow' });
    const key = expanded ? subrowRegionKey(a.id, todo.id) : columnRegionKey(a.id);

    // DRAG-5.17's gesture: the Stub is picked up in Q's Descendants and popped out to A, then let go there.
    const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 650, popSnapMs: 0 });
    await projectSidebar.openBoard(name);
    await expect(article(column(page, 'Todo – Doing'), 'Q')).toBeVisible();
    await setSectionExpanded(itemRow(page, q.id), true);
    const writes = watchWrites(page);
    await pickUp(page, itemRowButton(page, x.id, 'X'));
    await awaitDragContext(page, descendantsRegionKey(q.id));
    await hoverTo(page, await atFraction(itemRow(page, t1.id), 0.5));
    await awaitDragContext(page, key, clocksMargin(tuning.popDelayMs));
    await releaseMove(page, x.id);

    const sent = await settledWrites(page, writes);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      method: 'PATCH',
      url: expect.stringMatching(new RegExp(`/api/items/${x.id}/move$`)),
      body: { isAttached: false, status: 'active', workphaseId: todo.id },
    });
    expect(await fetchItem(request, x.id)).toMatchObject({
      parentId: q.id,
      isAttached: 0,
      status: 'active',
      workphaseId: todo.id,
      trackingMode: 'workflow',
    });
  });
}

// BCU-5.18's drags out of the Active (no workphases) group: Q to the Backlog column, X to the Done column.
for (const { title, list, status, trackingMode } of [
  { title: 'Q', list: 'Backlog', status: 'backlog', trackingMode: 'quick' },
  { title: 'X', list: 'Done', status: 'done', trackingMode: 'workflow' },
] as const) {
  test(`BCU-5.18: an item dragged out of the Active (no workphases) group to the Backlog or Done column takes that status, and keeps its saved choice (${title} to ${list})`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const seeded = await seedNoWorkphaseBoard(request, `BCU-5.18 ${title}`);
    const item = title === 'Q' ? seeded.q : seeded.x;
    await seedDragTuning(page, NO_POP_NO_SNAP);
    await projectSidebar.openBoard(seeded.pe.name);
    const group = unsortedGroup(page, 'Active (no workphases)');
    await expect(article(group, title)).toBeVisible();
    const writes = watchWrites(page);

    // A drag out of Unsorted starts at Board layer, in no context.
    await pickUp(page, article(group, title));
    await awaitDragState(page, 'popped-out');
    await awaitDragContext(page, null);
    await hoverTo(page, await center(dragRegion(column(page, list))));
    await releaseMove(page, item.id);

    const sent = await settledWrites(page, writes);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      method: 'PATCH',
      url: expect.stringMatching(new RegExp(`/api/items/${item.id}/move$`)),
      body: { status },
    });
    // It names no workphase: the field is left out, or `null` (wiki row-references §2).
    expect((sent[0].body as { workphaseId?: unknown }).workphaseId ?? null).toBeNull();
    expect(await fetchItem(request, item.id)).toMatchObject({ status, trackingMode });
    await expect(article(column(page, list), title)).toBeVisible();
  });
}
