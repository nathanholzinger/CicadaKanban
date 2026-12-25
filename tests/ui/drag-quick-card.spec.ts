import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import {
  article,
  column,
  dragOverlay,
  dragRegion,
  itemRow,
  itemRowButton,
  stubBoxOf,
  titlesIn,
  unsortedGroup,
} from '../helpers/boardLocators';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import { emptyBodyPoint, settleOnBandOf, singleBandPoint } from '../helpers/boardDragScenario';
import {
  expectBoxesIn,
  expectCopyBoxes,
  CHECKED_BOX,
  expectBox,
  PLAIN_BOX,
  type BoxState,
} from '../helpers/checkboxSurface';
import {
  dragBoxOf,
  leanAtGhost,
  paintedCardOrder,
  pickUpTargetCard,
  popStubOutToColumn,
  releaseHeld,
  releaseMove,
  seedMergedFirstColumnBoard,
  setSectionExpanded,
} from '../helpers/boardDragSurface';
import {
  atFraction,
  awaitDragContext,
  awaitDragState,
  awaitPoppedOut,
  boxOf,
  cancel,
  center,
  CARD_ZOOM,
  CARD_ZOOM_CARRY,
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
  type Point,
} from '../helpers/dragGesture';
import { zoomTarget } from '../helpers/dragTargetScenario';
import { seedNoWorkphaseBoard } from '../helpers/itemStatusSetup';
import { dropLineOn } from '../helpers/overflowTree';
import { expectOneMove, movePath, settledWrites, watchWrites, type RecordedWrite } from '../helpers/requestHarness';
import { fetchItem, pinItemPosition, seedDoneItem, seedItem, type SeededItem } from '../helpers/seed';
import {
  columnRegionKey,
  descendantsRegionKey,
  statusRegionKey,
  subrowRegionKey,
} from '../../client/src/components/workflow/dragRegions';
import type { DragTuning } from '../../client/src/components/workflow/dragTuning';

// A Quick Card's drags (wiki board-drag-interaction §5 and §8, wiki item-status §4.7): it's carried as in the first
// workphase, where the board draws it. Set back down or repositioned in that workphase's region it names no
// workphase and stays Quick; dropped in another workphase's region it takes that workphase and is saved as
// Workflow; dropped on the Backlog or Done column it keeps its saved choice. A Quick Card brought from the Backlog or
// Done column lands the same way. A Stub of a Quick Card is detached into the first workphase. A Stub saved as Quick,
// detached in place or set down in another column, keeps its choice where a Quick Card would, and is saved as Workflow
// elsewhere. A Quick Card's pending drop draws it, box and all, with the choice the drop leaves, and a re-drag before
// the answer starts from that choice. A drag's two copies draw the box the item would draw where its ghost is: a
// shortCard a Card's box only for an item saved as Quick, and a Stub row a Stub's. An item dragged out of Unsorted's
// Active (no workphases) group to a status column keeps its saved choice. Each test is one gesture, the gesture of
// the case its case cites.

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

const QUICK_ACTIVE = { status: 'active', trackingMode: 'quick' } as const;

// DRAG-3.47's board: workphases Todo, Doing and Review; merged column `A` over Todo and Doing, rendering T1 (Todo,
// 1.0), Q (2.0) and D1 (Doing, 3.0), Q a Free Active item saved as Quick with no workphase; and column `B` over
// Review, rendering R1 (Review, 4.0). Every item is created before any is pinned. `expanded` draws A expanded.
// Asserts the Given through the API, and A's drawn order once the board is open.
async function seedQuickCardBoard(
  page: Page,
  request: APIRequestContext,
  openBoard: (name: string) => Promise<void>,
  name: string,
  expanded = false,
) {
  const { project, todo, doing, review, a } = await seedMergedFirstColumnBoard(request, name, expanded);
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
  expect(await fetchItem(request, r1.id)).toMatchObject({ status: 'active', workphaseId: review.id, position: 4 });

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
    const { project, todo, a } = await seedMergedFirstColumnBoard(request, name, expanded);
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
    await popStubOutToColumn(page, tuning, { card: q.id, stub: x, rest: itemRow(page, t1.id) }, key);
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

// Exactly one move, for item `id`, whose body holds `fields`, and names no anchor or side unless `fields` does. For
// a case that names part of a request, such as its workphase and placement and not its status. Reads the requests
// `watchWrites` recorded.
function expectOneMoveNaming(writes: readonly RecordedWrite[], id: string, fields: Record<string, unknown>) {
  expect(writes).toHaveLength(1);
  expect(writes[0]).toMatchObject({ method: 'PATCH', url: expect.stringMatching(new RegExp(`${movePath(id)}$`)) });
  expect(writes[0].body).toMatchObject(fields);
  for (const key of ['anchorId', 'side']) if (!(key in fields)) expect(writes[0].body).not.toHaveProperty(key);
}

// The request names no workphase: the field is left out.
function expectNoWorkphaseNamed(writes: readonly RecordedWrite[]) {
  expect(writes[0].body).not.toHaveProperty('workphaseId');
}

// DRAG-3.51's board: the merged-first-column board, `A` rendering T1 (Todo, 1.0) and D1 (Doing, 3.0), and `B` R1
// (Review, 4.0), and the Free Card `mover`: K, Backlog at 2.0, saved as `trackingMode`; or, `from: 'done'`, E, Done
// and saved as `trackingMode`. With `withQ`, also Free Card Q in `A`, Active and saved as Quick with no workphase, at 2.5
// (DRAG-6.44). With `withW`, Free Card W, Active in Doing and saved as Workflow, at 3.5; with `withP`, Free Card P,
// Active in Todo, at 1.5, with attached Stubs X, saved as Quick, and Y, saved as Workflow, each with own status active,
// and P's Stubs shown (DRAG-3.53, DRAG-3.54). Every item is created before any is pinned. `expanded` draws A expanded.
// Asserts the Given through the API, and the board's lists once it's open.
async function seedLandingBoard(
  page: Page,
  request: APIRequestContext,
  openBoard: (name: string) => Promise<void>,
  name: string,
  {
    expanded = false,
    from = 'backlog',
    trackingMode = 'quick',
    withQ = false,
    withW = false,
    withP = false,
  }: LandingOptions = {},
) {
  const board = await seedMergedFirstColumnBoard(request, name, expanded);
  const { project, todo, doing, review, a } = board;
  const t1 = await seedItem(request, { title: 'T1', projectId: project.id, workphaseId: todo.id });
  const mover =
    from === 'backlog'
      ? await seedItem(request, { title: 'K', projectId: project.id, trackingMode })
      : await seedDoneItem(request, { title: 'E', projectId: project.id, trackingMode });
  const d1 = await seedItem(request, { title: 'D1', projectId: project.id, workphaseId: doing.id });
  const r1 = await seedItem(request, { title: 'R1', projectId: project.id, workphaseId: review.id });
  const q = withQ ? await seedItem(request, { title: 'Q', projectId: project.id, ...QUICK_ACTIVE }) : null;
  const w = withW
    ? await seedItem(request, { title: 'W', projectId: project.id, workphaseId: doing.id, trackingMode: 'workflow' })
    : null;
  const p = withP ? await seedItem(request, { title: 'P', projectId: project.id, workphaseId: todo.id }) : null;
  const stubOf = (title: string, card: SeededItem, choice: 'quick' | 'workflow') =>
    seedItem(request, { title, parentId: card.id, status: 'active', trackingMode: choice });
  const x = p ? await stubOf('X', p, 'quick') : null;
  const y = p ? await stubOf('Y', p, 'workflow') : null;
  const pins: [SeededItem, number][] = [
    [t1, 1],
    [d1, 3],
    [r1, 4],
  ];
  if (from === 'backlog') pins.push([mover, 2]);
  if (q) pins.push([q, 2.5]);
  if (w) pins.push([w, 3.5]);
  if (p) pins.push([p, 1.5]);
  for (const [item, position] of pins) await pinItemPosition(request, item.id, position);
  expect(await fetchItem(request, t1.id)).toMatchObject({ status: 'active', workphaseId: todo.id, position: 1 });
  expect(await fetchItem(request, d1.id)).toMatchObject({ status: 'active', workphaseId: doing.id, position: 3 });
  expect(await fetchItem(request, r1.id)).toMatchObject({ status: 'active', workphaseId: review.id, position: 4 });
  const stored = await fetchItem(request, mover.id);
  expect(stored).toMatchObject({ parentId: null, trackingMode, workphaseId: null });
  if (from === 'backlog') expect(stored).toMatchObject({ status: 'backlog', position: 2 });
  else expect(stored).toMatchObject({ status: 'done', completedAt: expect.any(Number) });
  if (q) {
    expect(await fetchItem(request, q.id)).toMatchObject({
      ...QUICK_ACTIVE,
      parentId: null,
      workphaseId: null,
      position: 2.5,
    });
  }
  if (w) {
    expect(await fetchItem(request, w.id)).toMatchObject({
      status: 'active',
      trackingMode: 'workflow',
      parentId: null,
      workphaseId: doing.id,
      position: 3.5,
    });
  }
  if (p) {
    expect(await fetchItem(request, p.id)).toMatchObject({
      status: 'active',
      parentId: null,
      workphaseId: todo.id,
      position: 1.5,
    });
    for (const [stub, choice] of [
      [x!, 'quick'],
      [y!, 'workflow'],
    ] as const) {
      expect(await fetchItem(request, stub.id), stub.title).toMatchObject({
        parentId: p.id,
        isAttached: 1,
        status: 'active',
        trackingMode: choice,
      });
    }
  }

  await openBoard(name);
  const list = from === 'backlog' ? 'Backlog' : 'Done';
  const colA = column(page, 'Todo – Doing');
  const todoRow = dragRegion(page, subrowRegionKey(a.id, todo.id));
  const doingRow = dragRegion(page, subrowRegionKey(a.id, doing.id));
  await expect(article(column(page, list), mover.title)).toBeVisible();
  const inTodo = ['T1', ...(p ? ['P'] : []), ...(q ? ['Q'] : [])];
  const inDoing = ['D1', ...(w ? ['W'] : [])];
  if (expanded) {
    expect(await titlesIn(todoRow)).toEqual(inTodo);
    expect(await titlesIn(doingRow)).toEqual(inDoing);
  } else {
    expect(await titlesIn(colA)).toEqual([...inTodo, ...inDoing]);
  }
  expect(await titlesIn(column(page, 'Review'))).toEqual(['R1']);
  if (p) await setSectionExpanded(itemRow(page, p.id), true);
  return {
    ...board,
    t1,
    d1,
    r1,
    q,
    w,
    p,
    x,
    y,
    mover,
    list,
    colA,
    colB: column(page, 'Review'),
    todoRow,
    doingRow,
  } as const;
}

type LandingOptions = {
  expanded?: boolean;
  from?: 'backlog' | 'done';
  trackingMode?: 'quick' | 'workflow';
  withQ?: boolean;
  withW?: boolean;
  withP?: boolean;
};
type LandingBoard = Awaited<ReturnType<typeof seedLandingBoard>>;

// The gap beside a status list on the merged-first-column board, over no region: Backlog's is before A, Done's after B.
function gapBesideList(page: Page, list: 'Backlog' | 'Done') {
  return list === 'Backlog'
    ? gapBetween(column(page, 'Backlog'), column(page, 'Todo – Doing'))
    : gapBetween(column(page, 'Review'), column(page, 'Done'));
}

// Picks the mover up in its list, and pops it out to Board layer over the gap beside the list.
async function popOutOfList(page: Page, board: LandingBoard, tuning: Awaited<ReturnType<typeof seedDragTuning>>) {
  await pickUpTargetCard(page, board.mover);
  await hoverTo(page, await gapBesideList(page, board.list));
  await awaitPoppedOut(page, tuning);
}

// Rests on `region`'s band at Board layer, until the machine names the band and the drag is still popped out.
async function aimAtBand(page: Page, region: Locator, band: 'top' | 'middle' | 'bottom') {
  await settleOnBandOf(page, region, band);
  await expect(dragMachine(page)).toHaveAttribute('data-drag-band', band);
  await awaitDragState(page, 'popped-out');
}

// Rests in A until the drag pops back into it, then names T1, after it: the carried copy's middle is brought between
// T1's and D1's, so the ghost takes the slot between them, and then leaned above the ghost's middle (DRAG-3.4).
async function aimAfterT1(page: Page, board: LandingBoard, tuning: Awaited<ReturnType<typeof seedDragTuning>>) {
  const region = dragRegion(board.colA);
  await hoverTo(page, await center(region));
  await awaitDragContext(page, columnRegionKey(board.a.id), clocksMargin(tuning.popInDelayMs));
  await awaitDragState(page, 'locked');
  let point = await center(region);
  for (let pass = 0; pass < 3; pass++) {
    const t1 = await dragBoxOf(itemRow(region, board.t1.id));
    const d1 = await dragBoxOf(itemRow(region, board.d1.id));
    const copy = await dragBoxOf(dragOverlay(page));
    const between = (t1.y + t1.height / 2 + d1.y + d1.height / 2) / 2;
    point = { x: point.x, y: point.y + between - copy.y - copy.height / 2 };
    await hoverTo(page, point);
  }
  await expect.poll(() => paintedCardOrder(region)).toEqual(['T1', 'K', 'D1']);
  await leanAtGhost(page, itemRow(region, board.mover.id), point, 'up');
  await expect.poll(() => dropLineOn(page)).toEqual({ row: board.t1.id, side: 'after' });
}

// The mover once its answer lands: Active, still saved as Quick, with no workphase, a Card with its box unchecked.
async function expectLandedQuick(page: Page, request: APIRequestContext, board: LandingBoard) {
  expect(await fetchItem(request, board.mover.id)).toMatchObject({
    status: 'active',
    trackingMode: 'quick',
    workphaseId: null,
    completedAt: null,
  });
  await expectBox(stubBoxOf(page, board.mover), PLAIN_BOX, board.mover.title);
}

// DRAG-3.51's drops on the region holding Todo, each with its request and the region's order once its answer lands.
const QUICK_LANDINGS = [
  {
    how: 'released in A’s top band',
    expanded: false,
    aim: 'top',
    body: (b: LandingBoard) => ({ status: 'active', anchorId: b.t1.id, side: 'before' }),
    order: ['K', 'T1', 'D1'],
  },
  {
    how: 'released in A’s bottom band',
    expanded: false,
    aim: 'bottom',
    body: (b: LandingBoard) => ({ status: 'active', anchorId: b.d1.id, side: 'after' }),
    order: ['T1', 'D1', 'K'],
  },
  {
    how: 'released in A’s middle band without popping in',
    expanded: false,
    aim: 'middle',
    body: () => ({ status: 'active' }),
    order: ['T1', 'K', 'D1'],
  },
  {
    how: 'popped into A and released with the side highlight on T1, after it',
    expanded: false,
    aim: 'beside',
    body: (b: LandingBoard) => ({ status: 'active', anchorId: b.t1.id, side: 'after' }),
    order: ['T1', 'K', 'D1'],
  },
  {
    how: 'released in the Todo sub-row’s top band, A expanded',
    expanded: true,
    aim: 'top',
    body: (b: LandingBoard) => ({ status: 'active', anchorId: b.t1.id, side: 'before' }),
    order: ['K', 'T1'],
  },
] as const;

for (const { how, expanded, aim, body, order } of QUICK_LANDINGS) {
  test(`DRAG-3.51: a Quick Card from the Backlog column, dropped on the region holding the first workphase, names active and no workphase, and stays Quick: ${how}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, aim === 'beside' ? { ...SUSTAINED, popSnapMs: 0 } : POP_OUT_ONLY_NO_SNAP);
    const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-3.51 ${how}`, {
      expanded,
    });
    const region = expanded ? board.todoRow : dragRegion(board.colA);
    const writes = watchWrites(page);
    await popOutOfList(page, board, tuning);
    if (aim === 'beside') await aimAfterT1(page, board, tuning);
    else await aimAtBand(page, region, aim);
    await releaseMove(page, board.mover.id);

    expectOneMove(await settledWrites(page, writes), board.mover.id, body(board));
    await expectLandedQuick(page, request, board);
    await expect.poll(() => titlesIn(region)).toEqual([...order]);
    if (aim === 'middle') expect((await fetchItem(request, board.mover.id)).position).toBe(2);
  });
}

// DRAG-3.51's drops on a region that doesn't hold Todo: the Doing sub-row, A expanded, and each of B's bands.
const WORKFLOW_LANDINGS = [
  {
    region: 'doingRow',
    aim: 'top',
    workphase: 'doing',
    placement: (b: LandingBoard) => ({ anchorId: b.d1.id, side: 'before' }),
  },
  {
    region: 'colB',
    aim: 'top',
    workphase: 'review',
    placement: (b: LandingBoard) => ({ anchorId: b.r1.id, side: 'before' }),
  },
  { region: 'colB', aim: 'middle', workphase: 'review', placement: () => ({}) },
  {
    region: 'colB',
    aim: 'bottom',
    workphase: 'review',
    placement: (b: LandingBoard) => ({ anchorId: b.r1.id, side: 'after' }),
  },
] as const;

for (const { region: where, aim, workphase, placement } of WORKFLOW_LANDINGS) {
  const how = where === 'doingRow' ? 'the Doing sub-row’s top band, A expanded' : `B’s ${aim} band`;
  test(`DRAG-3.51: a Quick Card from the Backlog column, dropped on a region that doesn’t hold the first workphase, takes its workphase and is saved as Workflow: ${how}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-3.51 ${how}`, {
      expanded: where === 'doingRow',
    });
    const region = where === 'doingRow' ? board.doingRow : dragRegion(board.colB);
    const writes = watchWrites(page);
    await popOutOfList(page, board, tuning);
    await aimAtBand(page, region, aim);
    await releaseMove(page, board.mover.id);

    const workphaseId = board[workphase].id;
    expectOneMoveNaming(await settledWrites(page, writes), board.mover.id, { workphaseId, ...placement(board) });
    expect(await fetchItem(request, board.mover.id)).toMatchObject({
      status: 'active',
      trackingMode: 'workflow',
      workphaseId,
    });
    await expect(article(region, 'K')).toBeVisible();
    await expectBoxesIn(page, board.mover.id, 0);
  });
}

test('DRAG-3.51: a Card from the Backlog column saved as Workflow, dropped in A’s middle band, takes A’s entry workphase', async ({
  page,
  request,
  projectSidebar,
}) => {
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), 'DRAG-3.51 Workflow', {
    trackingMode: 'workflow',
  });
  const writes = watchWrites(page);
  await popOutOfList(page, board, tuning);
  await aimAtBand(page, dragRegion(board.colA), 'middle');
  await releaseMove(page, board.mover.id);

  expectOneMoveNaming(await settledWrites(page, writes), board.mover.id, { workphaseId: board.todo.id });
  expect(await fetchItem(request, board.mover.id)).toMatchObject({
    status: 'active',
    trackingMode: 'workflow',
    workphaseId: board.todo.id,
  });
});

// DRAG-3.52's drops from the Done column on the region holding Todo, each with its request and the region's order
// once its answer lands. The middle band's release is held, so the preview is read before the answer.
const DONE_LANDINGS = [
  {
    how: 'released in A’s top band',
    expanded: false,
    aim: 'top',
    body: (b: LandingBoard) => ({ status: 'active', anchorId: b.t1.id, side: 'before' }),
    order: ['E', 'T1', 'D1'],
  },
  {
    how: 'released in A’s bottom band',
    expanded: false,
    aim: 'bottom',
    body: (b: LandingBoard) => ({ status: 'active', anchorId: b.d1.id, side: 'after' }),
    order: ['T1', 'D1', 'E'],
  },
  {
    how: 'released in A’s middle band without popping in',
    expanded: false,
    aim: 'middle',
    body: () => ({ status: 'active' }),
    order: ['T1', 'D1', 'E'],
  },
  {
    how: 'released in the Todo sub-row’s middle band, A expanded',
    expanded: true,
    aim: 'middle',
    body: () => ({ status: 'active' }),
    order: ['T1', 'E'],
  },
] as const;

for (const { how, expanded, aim, body, order } of DONE_LANDINGS) {
  test(`DRAG-3.52: a Quick Card from the Done column, dropped on the region holding the first workphase, names active and no workphase, stays Quick, and is placed last by the middle band: ${how}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-3.52 ${how}`, {
      expanded,
      from: 'done',
    });
    const region = expanded ? board.todoRow : dragRegion(board.colA);
    const writes = watchWrites(page);
    await popOutOfList(page, board, tuning);
    await aimAtBand(page, region, aim);
    if (aim === 'middle') {
      // Before the answer, E previews last in the region, by the append.
      await releaseHeld(page, board.mover.id, async () => expect.poll(() => titlesIn(region)).toEqual([...order]));
    } else {
      await releaseMove(page, board.mover.id);
    }

    expectOneMove(await settledWrites(page, writes), board.mover.id, body(board));
    await expectLandedQuick(page, request, board);
    await expect.poll(() => titlesIn(region)).toEqual([...order]);
  });
}

// DRAG-3.53's carry: the pop out to Board on its own short clock, so a drag there pops into no column, its own
// included, and, for an item saved as Quick, the zoom into a Card's section. For one saved as Workflow the case
// states no box for its Stub-row copies, so its carry skips the zoom.
const BOARD_TOUR: Partial<DragTuning> = { ...POP_OUT_ONLY_NO_SNAP, ...CARD_ZOOM };

// DRAG-3.53's and DRAG-3.54's copies, as `checkboxSurface.ts::expectCopyBoxes` reads them in a shortCard: the Card's
// box where an item saved as Quick draws one, and none for one saved as Workflow.
const cardBoxOf = (quick: boolean, box: BoxState | null) => (quick ? box : null);

for (const carried of ['Q', 'W'] as const) {
  const quick = carried === 'Q';
  test(`DRAG-3.53: ${carried}, saved as ${quick ? 'Quick' : 'Workflow'}, picked up in A, ${quick ? 'zoomed into T1’s section, ' : ''}and carried at Board over the Backlog column, the Done column, B and A, has both copies draw ${quick ? 'its box unchecked in A and over the Backlog column, checked over the Done column, and none over B' : 'no box'} as shortCards${quick ? ', and a Stub’s box in the section' : ''}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, quick ? BOARD_TOUR : POP_OUT_ONLY_NO_SNAP);
    const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-3.53 ${carried}`, {
      withQ: true,
      withW: true,
    });
    const item = quick ? board.q! : board.w!;

    await pickUpTargetCard(page, item);
    await expectCopyBoxes(page, item, board.colA, 'short-card', cardBoxOf(quick, PLAIN_BOX));
    if (quick) {
      await zoomTarget(page, board.t1, tuning);
      await expectCopyBoxes(page, item, itemRow(page, board.t1.id), 'stub', PLAIN_BOX);
    }

    // Out of A (and T1's section, if zoomed into), to Board, by the gap beside the Backlog column.
    await hoverTo(page, await gapBesideList(page, 'Backlog'));
    const popOuts = quick ? [tuning.popDelayMs, tuning.popDelayMs] : [tuning.popDelayMs];
    await awaitDragContext(page, null, clocksMargin(...popOuts));
    for (const [name, box] of [
      ['Backlog', PLAIN_BOX],
      ['Done', CHECKED_BOX],
      ['Review', null],
      ['Todo – Doing', PLAIN_BOX],
    ] as const) {
      const over = column(page, name);
      await hoverTo(page, await center(dragRegion(over)));
      await awaitDragState(page, 'popped-out');
      await expectCopyBoxes(page, item, over, 'short-card', cardBoxOf(quick, box));
    }
    await cancel(page);
  });

  test(`DRAG-3.53: ${carried}, saved as ${quick ? 'Quick' : 'Workflow'}, with A expanded, picked up and carried at Board over A’s Todo and Doing sub-rows, has both copies draw ${quick ? 'its box unchecked over the Todo sub-row and none over the Doing sub-row' : 'no box over either'}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedLandingBoard(
      page,
      request,
      n => projectSidebar.openBoard(n),
      `DRAG-3.53 ${carried} expanded`,
      { expanded: true, withQ: true, withW: true },
    );
    const item = quick ? board.q! : board.w!;

    await pickUpTargetCard(page, item);
    await expectCopyBoxes(
      page,
      item,
      quick ? board.todoRow : board.doingRow,
      'short-card',
      cardBoxOf(quick, PLAIN_BOX),
    );
    await hoverTo(page, await gapBetween(board.colA, board.colB));
    await awaitPoppedOut(page, tuning);
    for (const [row, box] of [
      [board.todoRow, PLAIN_BOX],
      [board.doingRow, null],
    ] as const) {
      await hoverTo(page, await center(row));
      await awaitDragState(page, 'popped-out');
      await expectCopyBoxes(page, item, row, 'short-card', cardBoxOf(quick, box));
    }
    await cancel(page);
  });
}

for (const carried of ['X', 'Y'] as const) {
  const quick = carried === 'X';
  test(`DRAG-3.54: Stub ${carried}, saved as ${quick ? 'Quick' : 'Workflow'}, carried out of P’s section to A, out to Board and into the Done column and B, and zoomed into R1’s section, has both copies draw a Stub’s box as Stub rows, and ${quick ? 'a Card’s box, unchecked in A, checked in the Done column and none in B,' : 'no box'} as shortCards`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, CARD_ZOOM_CARRY);
    const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-3.54 ${carried}`, {
      withP: true,
    });
    const p = board.p!;
    const stub = quick ? board.x! : board.y!;
    const done = column(page, 'Done');

    await pickUp(page, itemRowButton(page, stub.id, stub.title));
    await awaitDragContext(page, descendantsRegionKey(p.id));
    await expectCopyBoxes(page, stub, itemRow(page, p.id), 'stub', PLAIN_BOX);

    // Out of P's section to A, resting in A's empty body, outside P, which is its own Descendants region.
    await hoverTo(page, await emptyBodyPoint(page, 'Todo – Doing'));
    await awaitDragContext(page, columnRegionKey(board.a.id), clocksMargin(tuning.popDelayMs));
    await expectCopyBoxes(page, stub, board.colA, 'short-card', cardBoxOf(quick, PLAIN_BOX));

    // Out of A to Board, and over the Done column, which it pops into.
    await hoverTo(page, await gapBetween(board.colA, board.colB));
    await awaitDragContext(page, null, clocksMargin(tuning.popDelayMs));
    await hoverTo(page, await singleBandPoint(dragRegion(done)));
    await expectCopyBoxes(page, stub, done, 'short-card', cardBoxOf(quick, CHECKED_BOX));
    await awaitDragContext(page, statusRegionKey('done'), clocksMargin(tuning.popInDelayMs));

    // Out of the Done column by the gap beside it, and over B, which it pops into.
    await hoverTo(page, await gapBesideList(page, 'Done'));
    await awaitDragContext(page, null, clocksMargin(tuning.popDelayMs));
    await hoverTo(page, await center(dragRegion(board.colB)));
    await expectCopyBoxes(page, stub, board.colB, 'short-card', null);
    await awaitDragContext(page, columnRegionKey(board.b.id), clocksMargin(tuning.popInDelayMs));

    await zoomTarget(page, board.r1, tuning);
    await expectCopyBoxes(page, stub, itemRow(page, board.r1.id), 'stub', PLAIN_BOX);
    await cancel(page);
  });
}

// DRAG-5.26's board: the merged-first-column board, `A` rendering Card P (Todo), Card R (Doing) and Card Q, a Free
// Active item saved as Quick with no workphase; Stubs X under P, Y under R and Z under Q; and in `B` Card S (Review),
// with Stub V (DRAG-5.27). Each Stub is saved as Quick, with own status active. `expanded` draws A expanded. Asserts
// the Given through the API, and opens the board with each Card's Stubs shown.
async function seedQuickStubBoard(
  page: Page,
  request: APIRequestContext,
  openBoard: (name: string) => Promise<void>,
  name: string,
  expanded = false,
) {
  const board = await seedMergedFirstColumnBoard(request, name, expanded);
  const { project, todo, doing, review } = board;
  const p = await seedItem(request, { title: 'P', projectId: project.id, workphaseId: todo.id });
  const r = await seedItem(request, { title: 'R', projectId: project.id, workphaseId: doing.id });
  const q = await seedItem(request, { title: 'Q', projectId: project.id, ...QUICK_ACTIVE });
  const s = await seedItem(request, { title: 'S', projectId: project.id, workphaseId: review.id });
  const stubOf = (title: string, card: SeededItem) =>
    seedItem(request, { title, parentId: card.id, status: 'active', trackingMode: 'quick' });
  const x = await stubOf('X', p);
  const y = await stubOf('Y', r);
  const z = await stubOf('Z', q);
  const v = await stubOf('V', s);
  for (const [card, workphaseId] of [
    [p, todo.id],
    [r, doing.id],
    [s, review.id],
  ] as const) {
    expect(await fetchItem(request, card.id), card.title).toMatchObject({ status: 'active', workphaseId });
  }
  expect(await fetchItem(request, q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, parentId: null });
  for (const [stub, card] of [
    [x, p],
    [y, r],
    [z, q],
    [v, s],
  ] as const) {
    expect(await fetchItem(request, stub.id), stub.title).toMatchObject({
      parentId: card.id,
      isAttached: 1,
      status: 'active',
      trackingMode: 'quick',
    });
  }

  await openBoard(name);
  const colA = column(page, 'Todo – Doing');
  await expect(article(colA, 'P')).toBeVisible();
  // A draws P first, in the order made; expanded, its Todo sub-row holds P and Q, and its Doing sub-row R.
  expect(await titlesIn(colA)).toEqual(expanded ? ['P', 'Q', 'R'] : ['P', 'R', 'Q']);
  expect(await titlesIn(column(page, 'Review'))).toEqual(['S']);
  for (const card of [p, r, q, s]) await setSectionExpanded(itemRow(page, card.id), true);
  return { ...board, p, r, q, s, x, y, z, v, colA, colB: column(page, 'Review') } as const;
}

type QuickStubBoard = Awaited<ReturnType<typeof seedQuickStubBoard>>;

// The pop's clock only, so the Stub leaves its Card's Descendants for the column by resting outside the Card.
const POP_OUT_BY_CLOCK = { ...NO_POP, popDelayMs: 650, popSnapMs: 0 };

// A point inside `region`, below its last Card: where a pop rests in a region that holds only the Stub's own Card.
async function belowCardsIn(region: Locator): Promise<Point> {
  const box = await boxOf(region);
  return { x: box.x + box.width / 2, y: box.y + box.height - 3 };
}

// DRAG-5.26's detaches in place: each Stub, its Card, where it rests to pop out into the Card's region, and whether
// it lands tracked by Quick or, in the Doing sub-row, by Workflow.
const IN_PLACE = [
  { stub: 'x', card: 'p', expanded: false, rest: 'r', lands: 'quick' },
  { stub: 'y', card: 'r', expanded: false, rest: 'p', lands: 'quick' },
  { stub: 'z', card: 'q', expanded: false, rest: 'p', lands: 'quick' },
  { stub: 'x', card: 'p', expanded: true, rest: 'q', lands: 'quick' },
  { stub: 'y', card: 'r', expanded: true, rest: 'below', lands: 'workflow' },
] as const;

for (const { stub: stubKey, card: cardKey, expanded, rest, lands } of IN_PLACE) {
  const how = `${stubKey.toUpperCase()}${expanded ? `, A expanded, in the ${stubKey === 'x' ? 'Todo' : 'Doing'} sub-row` : ''}`;
  const ending =
    lands === 'quick'
      ? 'in the region that holds the first workphase, names no workphase and lands as a Quick Card'
      : 'in a region that doesn’t hold the first workphase, names Doing and lands saved as Workflow';
  test(`DRAG-5.26: a Stub saved as Quick, detached in place ${ending}: ${how}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_BY_CLOCK);
    const board = await seedQuickStubBoard(
      page,
      request,
      n => projectSidebar.openBoard(n),
      `DRAG-5.26 ${how}`,
      expanded,
    );
    const stub = board[stubKey];
    const card = board[cardKey];
    const workphase = stubKey === 'y' ? board.doing : board.todo;
    const key = expanded ? subrowRegionKey(board.a.id, workphase.id) : columnRegionKey(board.a.id);
    const region = dragRegion(page, key);
    const restAt =
      rest === 'below'
        ? await belowCardsIn(region)
        : itemRow(page, board[rest].id).getByText(board[rest].title, { exact: true });
    const writes = watchWrites(page);
    await popStubOutToColumn(page, tuning, { card: card.id, stub, rest: restAt }, key);
    // The release's placement, as the drop line shows it.
    const line = await dropLineOn(page);
    expect(line, 'the release shows a placement').not.toBeNull();
    const placement = { anchorId: line!.row, side: line!.side };
    await releaseMove(page, stub.id);

    const sent = await settledWrites(page, writes);
    if (lands === 'quick') {
      expectOneMoveNaming(sent, stub.id, { isAttached: false, status: 'active', ...placement });
      expectNoWorkphaseNamed(sent);
      expect(await fetchItem(request, stub.id)).toMatchObject({
        parentId: card.id,
        isAttached: 0,
        status: 'active',
        trackingMode: 'quick',
        workphaseId: null,
      });
      await expect(article(board.colA, stub.title)).toBeVisible();
      await expectBox(stubBoxOf(page, stub), PLAIN_BOX, stub.title);
    } else {
      expectOneMoveNaming(sent, stub.id, {
        isAttached: false,
        status: 'active',
        workphaseId: board.doing.id,
        ...placement,
      });
      expect(await fetchItem(request, stub.id)).toMatchObject({
        parentId: card.id,
        isAttached: 0,
        status: 'active',
        trackingMode: 'workflow',
        workphaseId: board.doing.id,
      });
      await expect(article(region, stub.title)).toBeVisible();
      await expectBoxesIn(page, stub.id, 0);
    }
  });
}

test('DRAG-5.27: a Stub saved as Quick, detached in place in another workphase’s column, is saved as Workflow there', async ({
  page,
  request,
  projectSidebar,
}) => {
  const tuning = await seedDragTuning(page, POP_OUT_BY_CLOCK);
  const board = await seedQuickStubBoard(page, request, n => projectSidebar.openBoard(n), 'DRAG-5.27 in place');
  const key = columnRegionKey(board.b.id);
  const writes = watchWrites(page);
  await popStubOutToColumn(
    page,
    tuning,
    { card: board.s.id, stub: board.v, rest: await emptyBodyPoint(page, 'Review') },
    key,
  );
  await releaseMove(page, board.v.id);

  expectOneMove(await settledWrites(page, writes), board.v.id, {
    isAttached: false,
    status: 'active',
    workphaseId: board.review.id,
  });
  expect(await fetchItem(request, board.v.id)).toMatchObject({
    parentId: board.s.id,
    isAttached: 0,
    status: 'active',
    trackingMode: 'workflow',
    workphaseId: board.review.id,
  });
  await expect(article(board.colB, 'V')).toBeVisible();
  await expectBoxesIn(page, board.v.id, 0);
});

// DRAG-5.27's set-downs at Board layer, once V has popped out to B and on out to Board. Each row holds where V is
// released, the move's body that release sends, and the status V ends with. V's Card ends in the Backlog or
// Done column its status names, or in A when it's Active, and first in A from A's top band.
const SET_DOWNS = [
  {
    where: 'A’s top band',
    body: (b: QuickStubBoard) => ({ isAttached: false, status: 'active', anchorId: b.p.id, side: 'before' }),
    status: 'active',
  },
  { where: 'A’s middle band', body: () => ({ isAttached: false, status: 'active' }), status: 'active' },
  { where: 'the Backlog column', body: () => ({ isAttached: false, status: 'backlog' }), status: 'backlog' },
  { where: 'the Done column', body: () => ({ isAttached: false, status: 'done' }), status: 'done' },
] as const;

for (const { where, body, status } of SET_DOWNS) {
  test(`DRAG-5.27: a Stub saved as Quick, set down in another column, keeps its choice on the region that holds the first workphase, the Backlog column and the Done column: ${where}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_BY_CLOCK);
    const board = await seedQuickStubBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-5.27 ${where}`);
    const originKey = columnRegionKey(board.b.id);
    const origin = dragRegion(page, originKey);
    const writes = watchWrites(page);
    await popStubOutToColumn(
      page,
      tuning,
      { card: board.s.id, stub: board.v, rest: await emptyBodyPoint(page, 'Review') },
      originKey,
    );
    const list = status === 'backlog' ? 'Backlog' : status === 'done' ? 'Done' : null;
    const target = list ? dragRegion(column(page, list)) : dragRegion(board.colA);
    // Out of B over the gap on the target's side, where no region is, so the way on doesn't cross B.
    await hoverTo(
      page,
      await (list === 'Done' ? gapBesideList(page, 'Done') : gapBetween(dragRegion(board.colA), origin)),
    );
    await awaitPoppedOut(page, tuning);
    await awaitDragContext(page, null);
    if (list) {
      await hoverTo(page, await singleBandPoint(target));
      await awaitDragState(page, 'popped-out');
    } else {
      await aimAtBand(page, target, where === 'A’s top band' ? 'top' : 'middle');
    }
    await releaseMove(page, board.v.id);

    expectOneMove(await settledWrites(page, writes), board.v.id, body(board));
    expect(await fetchItem(request, board.v.id)).toMatchObject({
      parentId: board.s.id,
      isAttached: 0,
      status,
      trackingMode: 'quick',
      workphaseId: null,
    });
    await expect(article(list ? column(page, list) : board.colA, 'V')).toBeVisible();
    if (where === 'A’s top band') expect((await titlesIn(board.colA))[0]).toBe('V');
    await expectBox(stubBoxOf(page, board.v), status === 'done' ? CHECKED_BOX : PLAIN_BOX, 'V');
  });
}

// No render of Q draws a box mid-drag: not its rows, its ghost included, and not the carried copy, which is drawn.
async function expectNoBoxOnQ(page: Page, q: SeededItem, where: string) {
  await expect(dragOverlay(page), `the carried copy is drawn over ${where}`).toHaveCount(1);
  await expect(dragOverlay(page).getByRole('checkbox'), `the carried copy draws no box over ${where}`).toHaveCount(0);
  await expect(itemRow(page, q.id).getByRole('checkbox'), `Q's rows draw no box over ${where}`).toHaveCount(0);
}

test('DRAG-6.44: a Quick Card released in B’s middle band is drawn pending in B with no box, and a re-drag before the answer draws no box anywhere', async ({
  page,
  request,
  projectSidebar,
}) => {
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), 'DRAG-6.44 B', {
    withQ: true,
  });
  const q = board.q!;
  const regionA = dragRegion(board.colA);
  const regionB = dragRegion(board.colB);
  await pickUpTargetCard(page, q);
  await hoverTo(page, await gapBetween(regionA, regionB));
  await awaitPoppedOut(page, tuning);
  await aimAtBand(page, regionB, 'middle');
  await releaseHeld(page, q.id, async () => {
    // From the release, Q's pending Card is in B, with no box.
    await expect(article(board.colB, 'Q')).toBeVisible();
    await expectBoxesIn(page, q.id, 0);
    // Picked up again before the answer, and carried out of B over A, the Backlog column and the Done column.
    await pickUpTargetCard(page, q);
    await hoverTo(page, await gapBetween(regionA, regionB));
    await awaitPoppedOut(page, tuning);
    for (const [where, region] of [
      ['A', regionA],
      ['the Backlog column', dragRegion(column(page, 'Backlog'))],
      ['the Done column', dragRegion(column(page, 'Done'))],
    ] as const) {
      await hoverTo(page, await center(region));
      await awaitDragState(page, 'popped-out');
      await expectNoBoxOnQ(page, q, where);
    }
    await cancel(page);
  });

  expect(await fetchItem(request, q.id)).toMatchObject({
    status: 'active',
    trackingMode: 'workflow',
    workphaseId: board.review.id,
  });
  await expect(article(board.colB, 'Q')).toBeVisible();
  await expectBoxesIn(page, q.id, 0);
});

for (const list of ['Done', 'Backlog'] as const) {
  const where = list === 'Done' ? 'on the Done column' : 'in the Backlog column’s middle band';
  test(`DRAG-6.44: a Quick Card released ${where} is drawn pending there from the release, with its box ${list === 'Done' ? 'checked' : 'unchecked'}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    const board = await seedLandingBoard(page, request, n => projectSidebar.openBoard(n), `DRAG-6.44 ${list}`, {
      withQ: true,
    });
    const q = board.q!;
    const region = dragRegion(column(page, list));
    await pickUpTargetCard(page, q);
    await hoverTo(page, await gapBesideList(page, list));
    await awaitPoppedOut(page, tuning);
    if (list === 'Done') {
      // The Done column holds no item, so it's one zone (DRAG-3.41).
      await hoverTo(page, await singleBandPoint(region));
      await awaitDragState(page, 'popped-out');
    } else {
      await aimAtBand(page, region, 'middle');
    }
    await releaseHeld(page, q.id, async () => {
      if (list === 'Done') {
        await expect.poll(async () => (await titlesIn(column(page, 'Done')))[0]).toBe('Q');
        await expectBox(stubBoxOf(page, q), CHECKED_BOX, 'Q');
      } else {
        await expect(article(column(page, 'Backlog'), 'Q')).toBeVisible();
        await expectBox(stubBoxOf(page, q), PLAIN_BOX, 'Q');
      }
    });

    if (list === 'Done') {
      // It stays so once the answer lands.
      await expect.poll(async () => (await titlesIn(column(page, 'Done')))[0]).toBe('Q');
      await expectBox(stubBoxOf(page, q), CHECKED_BOX, 'Q');
    }
  });
}
