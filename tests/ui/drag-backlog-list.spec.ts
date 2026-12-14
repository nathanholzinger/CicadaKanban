import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, seedDoneItem, seedItem, seedPositionedItems, seedUnknownWorkphaseItem } from '../helpers/seed';
import { article, column, dragOverlay, dragRegion, itemRow, titlesIn, zoomCue } from '../helpers/boardLocators';
import {
  awaitDragContext,
  awaitDragState,
  awaitPoppedOut,
  boxOf,
  cancel,
  center,
  clocksMargin,
  dragMachine,
  hoverTo,
  pickUp,
  release,
  seedDragTuning,
  topQuarter,
  NO_POP,
  NO_POP_NO_SNAP,
  POP_OUT_ONLY_NO_SNAP,
} from '../helpers/dragGesture';
import {
  carveDivider,
  carveZone,
  expectOneZone,
  settleOnBand,
  columnKeyOf,
  gapBeside,
} from '../helpers/boardDragScenario';
import {
  dragBoxOf,
  expectOneMove,
  leanAtGhost,
  mergeRange,
  paintedCardOrder,
  releaseMove,
  seedBoardFixture,
  releaseHeld,
  paintedItemIds,
} from '../helpers/boardDragSurface';
import { dropLineOn } from '../helpers/overflowTree';
import { settledWrites, watchWrites } from '../helpers/requestHarness';
import {
  columnRegionKey,
  statusRegionKey,
  subrowRegionKey,
  descendantsRegionKey,
} from '../../client/src/components/workflow/dragRegions';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';

// The Backlog list's drops (wiki board-drag-interaction §2 and §5, wiki item-positioning §7.4 and §7.5,
// wiki boards-columns-unsorted §3b), beside the Done list's in drag-band-contracts.spec.ts. With cards, the list is a
// positional region. At Board layer its top band places an item first and its bottom band last, each a
// `status: backlog` write naming an anchor, and its middle band writes `status: backlog` alone, which keeps the
// item's position, or lands it last when it holds none. Popped in, a release is placed by the ghost's named neighbor,
// as in any column. Empty, the list is one zone.
test.use({ viewport: BOARD_VIEWPORT });

// A board with Backlog items `B1` (1) and `B2` (3), a Free Active Card `X` in Todo at position 2, so X's place in the
// workflow's order is between them, and a Free Done Card `D`, which holds no position. Every positioned item is
// created before any is pinned.
async function seedBacklogBoard(request: APIRequestContext, name: string) {
  const s = await seedBoardFixture(request, name);
  const {
    X: x,
    B1: b1,
    B2: b2,
  } = await seedPositionedItems(request, [
    { key: 'X', projectId: s.project.id, workphaseId: s.todo.id, position: 2, title: 'X' },
    { key: 'B1', projectId: s.project.id, position: 1, title: 'B1' },
    { key: 'B2', projectId: s.project.id, position: 3, title: 'B2' },
  ]);
  const d = await seedDoneItem(request, { title: 'D', projectId: s.project.id });
  return { s, x, b1, b2, d };
}

// Given, on `seedBacklogBoard`'s open board: X is Active in Todo at position 2, D is Done with no position, and the
// Backlog list reads B1, B2. Reads the API and the Backlog column's titles.
async function expectBacklogBoardGiven(
  page: Page,
  request: APIRequestContext,
  { s, x, d }: Awaited<ReturnType<typeof seedBacklogBoard>>,
) {
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id, position: 2 });
  expect(await fetchItem(request, d.id)).toMatchObject({
    status: 'done',
    position: null,
    completedAt: expect.any(Number),
  });
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2']);
}

// An Active Card's release in the bottom band is the smoke test for the Backlog list's seam: a status write that
// names an anchor.
for (const origin of ['Todo', 'Done'] as const) {
  for (const band of ['top', 'bottom'] as const) {
    const end = band === 'top' ? 'first' : 'last';
    test(
      `DRAG-3.36, DRAG-6.34: ${origin === 'Todo' ? 'an Active' : 'a Done'} Card released in the Backlog list's ${band} band previews and lands ${end}, anchored on the ${end} item`,
      { tag: origin === 'Todo' && band === 'bottom' ? ['@smoke'] : [] },
      async ({ page, request, projectSidebar }) => {
        const board = await seedBacklogBoard(request, 'Backlog End Bands');
        const { b1, b2 } = board;
        const item = origin === 'Todo' ? board.x : board.d;
        const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
        await projectSidebar.openBoard('Backlog End Bands');
        await expectBacklogBoardGiven(page, request, board);
        const writes = watchWrites(page);
        await pickUp(page, itemRow(page, item.id));
        await hoverTo(page, await gapBeside(page, origin));
        await awaitPoppedOut(page, tuning);
        const region = dragRegion(column(page, 'Backlog'));
        await settleOnBand(page, region, band);
        const order = band === 'top' ? [item.title, 'B1', 'B2'] : ['B1', 'B2', item.title];
        await expect.poll(() => paintedCardOrder(region)).toEqual(order);
        await releaseHeld(page, item.id, () => expect.poll(() => paintedCardOrder(region)).toEqual(order), region);

        const anchor = band === 'top' ? { anchorId: b1.id, side: 'before' } : { anchorId: b2.id, side: 'after' };
        expectOneMove(await settledWrites(page, writes), item.id, { status: 'backlog', ...anchor });
        const saved = await fetchItem(request, item.id);
        expect(saved).toMatchObject({ status: 'backlog', workphaseId: null });
        if (origin === 'Done') expect(saved.completedAt).toBeNull();
        await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(order);
      },
    );
  }
}

// The workflow's order interleaves Backlog and Active items: Z (1, Active), B1 (2, Backlog), A (2.5, Active),
// B2 (3, Backlog) and Y (4, Active), with X Active at 5. The Backlog list renders B1, B2, so placing X first or last
// in it lands X just before B1 or just after B2 in the workflow's order, not at either end of it.
for (const band of ['top', 'bottom'] as const) {
  test(`TC-7.25: X released on the Backlog list's ${band} band is anchored ${band === 'top' ? 'before B1 and saved at 1.5' : 'after B2 and saved at 3.5'}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Backlog Ends Interleaved ${band}`;
    const s = await seedBoardFixture(request, name);
    const projectId = s.project.id;
    const rows = await seedPositionedItems(request, [
      { key: 'Z', projectId, workphaseId: s.todo.id, position: 1, title: 'Z' },
      { key: 'B1', projectId, position: 2, title: 'B1' },
      { key: 'A', projectId, workphaseId: s.todo.id, position: 2.5, title: 'A' },
      { key: 'B2', projectId, position: 3, title: 'B2' },
      { key: 'Y', projectId, workphaseId: s.todo.id, position: 4, title: 'Y' },
      { key: 'X', projectId, workphaseId: s.todo.id, position: 5, title: 'X' },
    ]);
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    await projectSidebar.openBoard(name);
    // Given: the seeded order and statuses, and the Backlog list reading B1, B2.
    for (const [key, status, position] of [
      ['Z', 'active', 1],
      ['B1', 'backlog', 2],
      ['A', 'active', 2.5],
      ['B2', 'backlog', 3],
      ['Y', 'active', 4],
      ['X', 'active', 5],
    ] as const) {
      expect(await fetchItem(request, rows[key].id)).toMatchObject({ status, position });
    }
    await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2']);
    const writes = watchWrites(page);
    await pickUp(page, itemRow(page, rows.X.id));
    await hoverTo(page, await gapBeside(page, 'Todo'));
    await awaitPoppedOut(page, tuning);
    const region = dragRegion(column(page, 'Backlog'));
    await settleOnBand(page, region, band);
    const order = band === 'top' ? ['X', 'B1', 'B2'] : ['B1', 'B2', 'X'];
    await expect.poll(() => paintedCardOrder(region)).toEqual(order);
    await releaseMove(page, rows.X.id);

    const anchor = band === 'top' ? { anchorId: rows.B1.id, side: 'before' } : { anchorId: rows.B2.id, side: 'after' };
    expectOneMove(await settledWrites(page, writes), rows.X.id, { status: 'backlog', ...anchor });
    expect(await fetchItem(request, rows.X.id)).toMatchObject({
      status: 'backlog',
      workphaseId: null,
      position: band === 'top' ? 1.5 : 3.5,
    });
    await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(order);
  });
}

for (const origin of ['Todo', 'Done'] as const) {
  test(
    origin === 'Todo'
      ? "DRAG-3.37, DRAG-6.34: an Active Card released in the Backlog list's middle band keeps its position, between B1 and B2"
      : "DRAG-3.37, DRAG-6.34: a Done Card released in the Backlog list's middle band previews and lands last, after B2",
    async ({ page, request, projectSidebar }) => {
      const board = await seedBacklogBoard(request, 'Backlog Middle Band');
      const { b2 } = board;
      const item = origin === 'Todo' ? board.x : board.d;
      const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
      await projectSidebar.openBoard('Backlog Middle Band');
      await expectBacklogBoardGiven(page, request, board);
      const writes = watchWrites(page);
      await pickUp(page, itemRow(page, item.id));
      await hoverTo(page, await gapBeside(page, origin));
      await awaitPoppedOut(page, tuning);
      const region = dragRegion(column(page, 'Backlog'));
      await hoverTo(page, await center(region));
      await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
      await awaitDragState(page, 'popped-out');
      // X previews where its kept position falls, and D, which holds none, where the append fallback will land it.
      const order = origin === 'Todo' ? ['B1', 'X', 'B2'] : ['B1', 'B2', 'D'];
      await expect.poll(() => paintedCardOrder(region)).toEqual(order);
      await releaseHeld(page, item.id, () => expect.poll(() => paintedCardOrder(region)).toEqual(order), region);

      expectOneMove(await settledWrites(page, writes), item.id, { status: 'backlog' });
      const saved = await fetchItem(request, item.id);
      expect(saved).toMatchObject({ status: 'backlog', workphaseId: null });
      if (origin === 'Todo') expect(saved.position).toBe(2);
      else expect(saved.position).toBeGreaterThan((await fetchItem(request, b2.id)).position);
      await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(order);
    },
  );
}

test('DRAG-1.38, DRAG-3.37: B1, popped out of the Backlog list and released in its middle band, is set back down and writes nothing', async ({
  page,
  request,
  projectSidebar,
}) => {
  const board = await seedBacklogBoard(request, 'Backlog Middle Setdown');
  const { b1 } = board;
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await projectSidebar.openBoard('Backlog Middle Setdown');
  await expectBacklogBoardGiven(page, request, board);
  const before = await fetchItem(request, b1.id);
  const writes = watchWrites(page);
  await pickUp(page, itemRow(page, b1.id));
  await awaitDragContext(page, statusRegionKey('backlog'));
  await hoverTo(page, await gapBeside(page, 'Backlog'));
  await awaitPoppedOut(page, tuning);
  const region = dragRegion(column(page, 'Backlog'));
  await hoverTo(page, await center(region));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
  await awaitDragState(page, 'popped-out');
  await release(page);

  expect(await settledWrites(page, writes)).toEqual([]);
  expect(await fetchItem(request, b1.id)).toEqual(before);
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2']);
});

// Where the ghost goes once the Card is popped into the Backlog list. The cursor first rests on the row the ghost
// should arrive from, then on the aimed row, whose slot the ghost takes (dragGesture.ts::topQuarter), so the ghost
// reaches it from a known side whichever slot it entered in. Below the last row, the cursor rests past the row
// instead, in the list's body. A lean of the carried Card then names a neighbor where the ghost has two.
const NEIGHBOR_AIMS = [
  {
    aim: "between B1 and B2, the carried Card above the ghost's middle",
    via: 'B1',
    row: 'B2',
    lean: 'up',
    anchor: 'B1',
    side: 'after',
    slot: 1,
  },
  {
    aim: "between B1 and B2, the carried Card below the ghost's middle",
    via: 'B1',
    row: 'B2',
    lean: 'down',
    anchor: 'B2',
    side: 'before',
    slot: 1,
  },
  { aim: 'above B1', via: 'B3', row: 'B1', lean: null, anchor: 'B1', side: 'before', slot: 0 },
  { aim: 'below B3', via: 'B1', row: 'B3', lean: null, anchor: 'B3', side: 'after', slot: 3 },
] as const;

// The aimed row's top quarter, or, `past` it, a point half the row's height below its bottom edge.
async function aimAt(row: Locator, past: boolean) {
  if (!past) return topQuarter(row);
  const box = await boxOf(row);
  return { x: box.x + box.width / 2, y: box.y + box.height * 1.5 };
}

for (const origin of ['Todo', 'Done'] as const) {
  for (const { aim, via, row, lean, anchor, side, slot } of NEIGHBOR_AIMS) {
    test(`DRAG-3.39: ${origin === 'Todo' ? 'an Active' : 'a Done'} Card popped into the Backlog list, its ghost ${aim}, is placed ${side} ${anchor}`, async ({
      page,
      request,
      projectSidebar,
    }) => {
      const s = await seedBoardFixture(request, 'Backlog Pop In');
      const rows = await seedPositionedItems(request, [
        { key: 'B1', projectId: s.project.id, position: 1, title: 'B1' },
        { key: 'B2', projectId: s.project.id, position: 2, title: 'B2' },
        { key: 'B3', projectId: s.project.id, position: 3, title: 'B3' },
        { key: 'X', projectId: s.project.id, workphaseId: s.todo.id, position: 4, title: 'X' },
      ]);
      const item = origin === 'Todo' ? rows.X : await seedDoneItem(request, { title: 'D', projectId: s.project.id });
      const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 200, popInDelayMs: 250, popSnapMs: 0 });
      await projectSidebar.openBoard('Backlog Pop In');
      // Given: the Backlog list reads B1, B2, B3, and the Card is Active in Todo or Done.
      await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2', 'B3']);
      expect((await fetchItem(request, item.id)).status).toBe(origin === 'Todo' ? 'active' : 'done');
      const writes = watchWrites(page);
      await pickUp(page, itemRow(page, item.id));
      await hoverTo(page, await gapBeside(page, origin));
      await awaitPoppedOut(page, tuning);
      await hoverTo(page, await gapBeside(page, 'Backlog'));
      const region = dragRegion(column(page, 'Backlog'));
      await hoverTo(page, await center(region));
      await awaitDragContext(page, statusRegionKey('backlog'), clocksMargin(tuning.popInDelayMs));

      const order = ['B1', 'B2', 'B3'];
      order.splice(slot, 0, item.title);
      await hoverTo(page, await center(itemRow(page, rows[via].id)));
      let point = await aimAt(itemRow(page, rows[row].id), row === 'B3');
      await hoverTo(page, point);
      point = await aimAt(itemRow(page, rows[row].id), row === 'B3');
      await hoverTo(page, point);
      await expect.poll(() => paintedCardOrder(region)).toEqual(order);
      if (lean) await leanAtGhost(page, itemRow(page, item.id), point, lean);
      await expect.poll(() => dropLineOn(page)).toEqual({ row: rows[anchor].id, side });
      await awaitDragContext(page, statusRegionKey('backlog'));
      await releaseMove(page, item.id);

      expectOneMove(await settledWrites(page, writes), item.id, { status: 'backlog', anchorId: rows[anchor].id, side });
      const saved = await fetchItem(request, item.id);
      expect(saved).toMatchObject({ status: 'backlog', workphaseId: null });
      if (origin === 'Done') expect(saved.completedAt).toBeNull();
      await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(order);
    });
  }
}

// A Backlog list reading B1, X, B2, B3, and a Free Active item U in Todo, whose position falls between B1's and X's in
// the workflow's order. Every item is created before any is pinned.
async function seedOwnListBoard(request: APIRequestContext, name: string) {
  const s = await seedBoardFixture(request, name);
  const rows = await seedPositionedItems(request, [
    { key: 'B1', projectId: s.project.id, position: 1, title: 'B1' },
    { key: 'U', projectId: s.project.id, workphaseId: s.todo.id, position: 1.5, title: 'U' },
    { key: 'X', projectId: s.project.id, position: 2, title: 'X' },
    { key: 'B2', projectId: s.project.id, position: 3, title: 'B2' },
    { key: 'B3', projectId: s.project.id, position: 4, title: 'B3' },
  ]);
  return { s, rows };
}

type OwnListBoard = Awaited<ReturnType<typeof seedOwnListBoard>>;

// Given, on `seedOwnListBoard`'s open board: the Backlog list reads B1, X, B2, B3, and U is Active in Todo, between B1
// and X in the workflow's order. Reads the API and the Backlog column's titles.
async function expectOwnListGiven(page: Page, request: APIRequestContext, { s, rows }: OwnListBoard) {
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'X', 'B2', 'B3']);
  const [b1, u, x] = await Promise.all([rows.B1, rows.U, rows.X].map(row => fetchItem(request, row.id)));
  expect(u).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  expect(u.position).toBeGreaterThan(b1.position);
  expect(u.position).toBeLessThan(x.position);
}

test('DRAG-3.40: within its own Backlog list, X moved to between B2 and B3 with the side highlight on B2 is placed after B2', async ({
  page,
  request,
  projectSidebar,
}) => {
  const board = await seedOwnListBoard(request, 'Backlog Reorder');
  const { rows } = board;
  await seedDragTuning(page, NO_POP_NO_SNAP);
  await projectSidebar.openBoard('Backlog Reorder');
  await expectOwnListGiven(page, request, board);
  const writes = watchWrites(page);
  const region = dragRegion(column(page, 'Backlog'));
  await pickUp(page, itemRow(page, rows.X.id));
  let point = await topQuarter(itemRow(page, rows.B2.id));
  await hoverTo(page, point);
  point = await topQuarter(itemRow(page, rows.B2.id));
  await hoverTo(page, point);
  await expect.poll(() => paintedCardOrder(region)).toEqual(['B1', 'B2', 'X', 'B3']);
  await leanAtGhost(page, itemRow(page, rows.X.id), point, 'up');
  await expect.poll(() => dropLineOn(page)).toEqual({ row: rows.B2.id, side: 'after' });
  await releaseMove(page, rows.X.id);

  expectOneMove(
    await settledWrites(page, writes),
    rows.X.id,
    expect.objectContaining({ anchorId: rows.B2.id, side: 'after' }),
  );
  expect(await fetchItem(request, rows.X.id)).toMatchObject({ status: 'backlog', workphaseId: null });
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2', 'X', 'B3']);
});

test('DRAG-3.40: X set back down in its own Backlog slot with the side highlight on B1 saves B1/after, so it now sorts before U', async ({
  page,
  request,
  projectSidebar,
}) => {
  const board = await seedOwnListBoard(request, 'Backlog Own Slot');
  const { rows } = board;
  await seedDragTuning(page, NO_POP_NO_SNAP);
  await projectSidebar.openBoard('Backlog Own Slot');
  await expectOwnListGiven(page, request, board);
  const writes = watchWrites(page);
  const from = await pickUp(page, itemRow(page, rows.X.id));
  await hoverTo(page, from);
  await expect.poll(() => paintedCardOrder(dragRegion(column(page, 'Backlog')))).toEqual(['B1', 'X', 'B2', 'B3']);
  await leanAtGhost(page, itemRow(page, rows.X.id), from, 'up');
  await expect.poll(() => dropLineOn(page)).toEqual({ row: rows.B1.id, side: 'after' });
  await releaseMove(page, rows.X.id);

  expectOneMove(
    await settledWrites(page, writes),
    rows.X.id,
    expect.objectContaining({ anchorId: rows.B1.id, side: 'after' }),
  );
  const saved = await fetchItem(request, rows.X.id);
  expect(saved.position).toBeGreaterThan((await fetchItem(request, rows.B1.id)).position);
  expect(saved.position).toBeLessThan((await fetchItem(request, rows.U.id)).position);
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'X', 'B2', 'B3']);
});

test('DRAG-3.40: a card alone in the Backlog list, picked up and set back down in its own slot, writes nothing', async ({
  page,
  request,
  projectSidebar,
}) => {
  const s = await seedBoardFixture(request, 'Backlog Alone');
  const x = await seedItem(request, { title: 'X', projectId: s.project.id });
  await seedDragTuning(page, NO_POP_NO_SNAP);
  await projectSidebar.openBoard('Backlog Alone');
  // Given: X is the Backlog list's one card.
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['X']);
  const before = await fetchItem(request, x.id);
  expect(before.status).toBe('backlog');
  const writes = watchWrites(page);
  const from = await pickUp(page, itemRow(page, x.id));
  await hoverTo(page, from);
  await awaitDragContext(page, statusRegionKey('backlog'));
  await release(page);

  expect(await settledWrites(page, writes)).toEqual([]);
  expect(await fetchItem(request, x.id)).toEqual(before);
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['X']);
});

// X, picked up in its own Backlog list between B1 and B2, leans up to name B1 (after) or down to name B2 (before).
// The cursor stays on X's own ghost, never on the Card named.
const NAMED_LEANS = [
  { named: 'B1', side: 'after', lean: 'up' },
  { named: 'B2', side: 'before', lean: 'down' },
] as const;

// Picks X up in its own Backlog list and leans it until the side highlight names `named` on `side`. Checks the
// cursor isn't over `named`, and returns where it rests. Reads the drop line and the painted boxes.
async function leanToName(page: Page, rows: OwnListBoard['rows'], { named, side, lean }: (typeof NAMED_LEANS)[number]) {
  const from = await pickUp(page, itemRow(page, rows.X.id));
  await awaitDragContext(page, statusRegionKey('backlog'));
  const point = await leanAtGhost(page, itemRow(page, rows.X.id), from, lean);
  await expect.poll(() => dropLineOn(page)).toEqual({ row: rows[named].id, side });
  const namedBox = await dragBoxOf(itemRow(page, rows[named].id));
  expect(point.y < namedBox.y || point.y > namedBox.y + namedBox.height).toBe(true);
  return point;
}

for (const aim of NAMED_LEANS) {
  test(`DRAG-4.41: X in its own Backlog list, the side highlight held on ${aim.named} (${aim.side}) with the cursor off ${aim.named}, enters ${aim.named}'s Descendants after the cue runs on ${aim.named}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Backlog Zoom ${aim.named}`;
    const board = await seedOwnListBoard(request, name);
    const { rows } = board;
    const named = rows[aim.named];
    // The zoom clocks run long enough for each stage to be seen, the dwell outlasting the lean that names the Card;
    // the pop clocks never run.
    const tuning = await seedDragTuning(page, {
      ...NO_POP,
      cardZoomDwellMs: 2000,
      cardPopInDelayMs: 1600,
      popSnapMs: 0,
    });
    await projectSidebar.openBoard(name);
    await expectOwnListGiven(page, request, board);
    const writes = watchWrites(page);
    await leanToName(page, rows, aim);
    // The dwell shows nothing beyond the side highlight.
    await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-candidate', descendantsRegionKey(named.id));
    await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'dwell');
    await expect(zoomCue(page)).toHaveCount(0);
    await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'cue', {
      timeout: clocksMargin(tuning.cardZoomDwellMs),
    });
    const cue = zoomCue(itemRow(page, named.id));
    await expect(cue).toBeVisible();
    await expect(zoomCue(page)).toHaveCount(1);
    // Through the cue nothing moves or resizes, and the same Card stays named.
    const observedBoxes = async () =>
      Promise.all(
        [rows.B1, rows.X, rows.B2, rows.B3]
          .map(row => dragBoxOf(itemRow(page, row.id)))
          .concat([dragBoxOf(dragOverlay(page)), dragBoxOf(page.locator('[data-drop-side]'))]),
      );
    const started = await observedBoxes();
    await expect
      .poll(() => cue.evaluate(el => el.getAnimations()[0]?.effect?.getComputedTiming().progress ?? -1), {
        intervals: [16],
        timeout: clocksMargin(tuning.cardPopInDelayMs),
      })
      .toBeGreaterThan(0.8);
    await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'cue');
    expect(await observedBoxes()).toEqual(started);
    expect(await dropLineOn(page)).toEqual({ row: named.id, side: aim.side });
    // The named Card takes the locked outline and opens with X in its section.
    await awaitDragContext(page, descendantsRegionKey(named.id), clocksMargin(tuning.cardPopInDelayMs));
    await expect(itemRow(page, named.id)).toHaveAttribute('data-active-context', 'true');
    expect(await paintedItemIds(itemRow(page, named.id))).toEqual([rows.X.id]);
    await expect(dragOverlay(page)).toHaveAttribute('data-drag-overlay-form', 'stub');
    await cancel(page);
    expect(await settledWrites(page, writes)).toEqual([]);
  });
}

test('DRAG-4.41: X in its own Backlog list, released while the cue runs on B2 (before), is placed before B2 and attaches nothing', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Backlog Zoom Cue Release';
  const board = await seedOwnListBoard(request, name);
  const { rows } = board;
  // The cue runs long, so the release always comes before it completes.
  const tuning = await seedDragTuning(page, { ...NO_POP, cardZoomDwellMs: 650, cardPopInDelayMs: 4000, popSnapMs: 0 });
  await projectSidebar.openBoard(name);
  await expectOwnListGiven(page, request, board);
  const writes = watchWrites(page);
  await leanToName(page, rows, NAMED_LEANS[1]);
  await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'cue', {
    timeout: clocksMargin(tuning.cardZoomDwellMs),
  });
  await expect(zoomCue(itemRow(page, rows.B2.id))).toBeVisible();
  await releaseMove(page, rows.X.id);

  expectOneMove(
    await settledWrites(page, writes),
    rows.X.id,
    expect.objectContaining({ anchorId: rows.B2.id, side: 'before' }),
  );
  const saved = await fetchItem(request, rows.X.id);
  expect(saved).toMatchObject({ parentId: null, isAttached: 0, status: 'backlog', workphaseId: null });
  expect(saved.position).toBeLessThan((await fetchItem(request, rows.B2.id)).position);
  await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'X', 'B2', 'B3']);
});

test("DRAG-1.39: X zoomed into B1's Descendants from its own Backlog list, then popped out, lands in the Backlog list at Column layer", async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Backlog Zoom Pop Out';
  const board = await seedOwnListBoard(request, name);
  const { rows } = board;
  // The dwell runs long enough that, popped back into the list, X can't zoom in again before it's checked.
  const tuning = await seedDragTuning(page, {
    ...NO_POP,
    cardZoomDwellMs: 1500,
    cardPopInDelayMs: 350,
    popDelayMs: 1200,
    popSnapMs: 0,
  });
  await projectSidebar.openBoard(name);
  await expectOwnListGiven(page, request, board);
  const before = await fetchItem(request, rows.X.id);
  const writes = watchWrites(page);
  await leanToName(page, rows, NAMED_LEANS[0]);
  await awaitDragContext(
    page,
    descendantsRegionKey(rows.B1.id),
    clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
  );
  await expect(dragOverlay(page)).toHaveAttribute('data-drag-overlay-form', 'stub');
  // Out of B1's box, onto B3 in the same list: the pop-out lands in the list, not at Board layer.
  await hoverTo(page, await center(itemRow(page, rows.B3.id)));
  await awaitDragContext(page, statusRegionKey('backlog'), clocksMargin(tuning.popDelayMs));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-state', 'locked');
  await expect(dragOverlay(page)).toHaveAttribute('data-drag-overlay-form', 'short-card');
  await expect(itemRow(dragRegion(column(page, 'Backlog')), rows.X.id)).toBeVisible();
  await cancel(page);

  expect(await settledWrites(page, writes)).toEqual([]);
  expect(await fetchItem(request, rows.X.id)).toEqual(before);
});

// With cards, both lists hold some; empty, neither does. The carried Card comes from Unsorted, so neither list holds it.
for (const filled of [true, false]) {
  test(`DRAG-3.43: ${filled ? 'a Backlog list with cards reads "Move Top" and "Move Bottom"' : 'an empty Backlog list reads "Move to Backlog"'}, the Done list "Move to Done", and each gives way to the ghost`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const s = await seedBoardFixture(request, 'Backlog Band Labels');
    const x = await seedUnknownWorkphaseItem(request, { title: 'X', projectId: s.project.id });
    if (filled) {
      for (const title of ['B1', 'B2']) await seedItem(request, { title, projectId: s.project.id });
      await seedDoneItem(request, { title: 'D', projectId: s.project.id });
    }
    await seedDragTuning(page, NO_POP_NO_SNAP);
    await projectSidebar.openBoard('Backlog Band Labels');
    // Given: the Backlog list reads B1, B2 and the Done list D, or both are empty.
    await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(filled ? ['B1', 'B2'] : []);
    expect(await titlesIn(column(page, 'Done'))).toEqual(filled ? ['D'] : []);
    await pickUp(page, itemRow(page, x.id));
    const backlog = dragRegion(column(page, 'Backlog'));
    if (filled) {
      await expect(carveZone(backlog, 'top')).toHaveText('Move Top');
      await expect(carveZone(backlog, 'bottom')).toHaveText('Move Bottom');
      // The middle band has no label: the two zones' labels are the only ones the list shows.
      await expect(backlog.getByText(/^Move /)).toHaveCount(2);
    } else {
      await expect(carveZone(backlog, 'single')).toHaveText('Move to Backlog');
      await expect(backlog.getByText(/^Move /)).toHaveCount(1);
    }
    const done = dragRegion(column(page, 'Done'));
    await expect(carveZone(done, 'single')).toHaveText('Move to Done');
    for (const region of [backlog, done]) {
      await hoverTo(page, await center(region));
      await expect(itemRow(region, x.id)).toBeVisible();
      await expect(region.getByText(/^Move /)).toHaveCount(0);
      await hoverTo(page, { x: 100, y: 80 });
    }
    await cancel(page);
  });
}

for (const fraction of [0.03, 0.5, 0.97]) {
  test(`DRAG-3.33, DRAG-3.38: an empty Backlog list's one-zone height equals the carried Card and a release at ${fraction} writes only its status`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const s = await seedBoardFixture(request, 'Empty Backlog Contract');
    const x = await seedItem(request, { title: 'X', projectId: s.project.id, workphaseId: s.todo.id });
    const before = await fetchItem(request, x.id);
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    await projectSidebar.openBoard('Empty Backlog Contract');
    // Given: the Backlog list holds no card.
    await expect(article(column(page, 'Todo'), 'X')).toBeVisible();
    expect(await titlesIn(column(page, 'Backlog'))).toEqual([]);
    const writes = watchWrites(page);
    await pickUp(page, itemRow(page, x.id));
    const h = (await dragBoxOf(dragOverlay(page))).height;
    await hoverTo(page, await gapBeside(page, 'Todo'));
    await awaitPoppedOut(page, tuning);
    const region = dragRegion(column(page, 'Backlog'));
    const b = await expectOneZone(region, h);
    const old = await boxOf(region);
    await hoverTo(page, { x: b.x + b.width / 2, y: b.y + b.height * fraction });
    await expect(itemRow(region, x.id)).toBeVisible();
    expect((await boxOf(region)).height).toBe(old.height);
    await releaseMove(page, x.id);
    expectOneMove(await settledWrites(page, writes), x.id, { status: 'backlog' });
    expect(await fetchItem(request, x.id)).toMatchObject({
      status: 'backlog',
      workphaseId: null,
      position: before.position,
    });
  });
}

// D is Done and holds no position, so the same status-only release gives it the append fallback: one past the
// workflow's true last Free Backlog or Active item, X at 6 (TC-7.24).
test('DRAG-3.38: a Done Card with no position, released in the empty Backlog list, sends the same status-only request and lands by the append fallback', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Empty Backlog Done Card';
  const s = await seedBoardFixture(request, name);
  const { X: x } = await seedPositionedItems(request, [
    { key: 'X', projectId: s.project.id, workphaseId: s.todo.id, position: 6, title: 'X' },
  ]);
  const d = await seedDoneItem(request, { title: 'D', projectId: s.project.id });
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await projectSidebar.openBoard(name);
  // Given: D is Done with no position, X Active at 6, and the Backlog list holds no card.
  expect(await fetchItem(request, d.id)).toMatchObject({ status: 'done', position: null });
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id, position: 6 });
  await expect(article(column(page, 'Done'), 'D')).toBeVisible();
  expect(await titlesIn(column(page, 'Backlog'))).toEqual([]);
  const writes = watchWrites(page);
  await pickUp(page, itemRow(page, d.id));
  const h = (await dragBoxOf(dragOverlay(page))).height;
  await hoverTo(page, await gapBeside(page, 'Done'));
  await awaitPoppedOut(page, tuning);
  const region = dragRegion(column(page, 'Backlog'));
  await expect(region.locator('[data-carve-zone]')).toHaveCount(1);
  await expect(carveZone(region, 'single')).toHaveText('Move to Backlog');
  const zone = await boxOf(carveZone(region, 'single'));
  expect(zone.height).toBe(h);
  await hoverTo(page, { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 });
  await expect(itemRow(region, d.id)).toBeVisible();
  await releaseMove(page, d.id);
  expectOneMove(await settledWrites(page, writes), d.id, { status: 'backlog' });
  expect(await fetchItem(request, d.id)).toMatchObject({ status: 'backlog', workphaseId: null, position: 7 });
});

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
      const { C: c } = await seedPositionedItems(request, [
        { key: 'A', projectId: s.project.id, workphaseId: inside, position: 1, title: 'A' },
        { key: 'C', projectId: s.project.id, workphaseId: inside, position: 3, title: 'C' },
      ]);
      const backlogCard = { key: 'Card', projectId: s.project.id, position: 1.5, title: 'Card' };
      const card =
        origin === 'Backlog'
          ? (await seedPositionedItems(request, [backlogCard])).Card
          : await seedDoneItem(request, { title: 'Card', projectId: s.project.id });
      const before = await fetchItem(request, card.id);
      // Given: the Card holds the status of the list it's in, and a Backlog item holds a position.
      expect(before.status).toBe(origin.toLowerCase());
      expect(before.position).toBe(origin === 'Backlog' ? 1.5 : null);
      // A Done Card holds the completion time the drop must clear.
      if (origin === 'Done') expect(before.completedAt).toEqual(expect.any(Number));
      const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
      await projectSidebar.openBoard(name);
      await expect.poll(() => titlesIn(column(page, origin))).toEqual(['Card']);
      await pickUp(page, itemRow(page, card.id));
      await hoverTo(page, await gapBeside(page, origin));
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

// Two cards, and one, in the Backlog list. The carried Card comes from Unsorted, so no list holds it, and the card
// list's gap is read off Todo's two cards. h is the carried Card's height.
for (const count of [2, 1]) {
  test(`DRAG-3.42: a Backlog list of ${count} card${count === 1 ? '' : 's'} reserves two zones outside its list; hovering never changes its height, and a lock collapses the reservation`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const s = await seedBoardFixture(request, 'Backlog Reservation');
    const x = await seedUnknownWorkphaseItem(request, { title: 'X', projectId: s.project.id });
    const cards = [];
    for (const title of ['B1', 'B2'].slice(0, count))
      cards.push(await seedItem(request, { title, projectId: s.project.id }));
    const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
    const q = await seedItem(request, { title: 'Q', projectId: s.project.id, workphaseId: s.todo.id });
    const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 450, popInDelayMs: 450, popSnapMs: 0 });
    await projectSidebar.openBoard('Backlog Reservation');
    // Given: the Backlog list holds its cards, and Todo P and Q.
    await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(cards.map(card => card.title));
    await expect.poll(() => titlesIn(column(page, 'Todo'))).toEqual(['P', 'Q']);
    const region = dragRegion(column(page, 'Backlog'));
    const baseline = await boxOf(region);
    const pBox = await boxOf(itemRow(page, p.id));
    const gap = (await boxOf(itemRow(page, q.id))).y - pBox.y - pBox.height;

    // Not hovered: a zone above the first card and one below the last, and two dividers, each `edge` in from the
    // region's own edge, its zones included: h with two cards, so the top one cuts through the first card, and
    // (h + gap) / 2 with one.
    await pickUp(page, itemRow(page, x.id));
    const h = (await dragBoxOf(dragOverlay(page))).height;
    const edge = count === 1 ? (h + gap) / 2 : h;
    await expect(region.locator('[data-carve-divider]')).toHaveCount(2);
    const first = await boxOf(itemRow(page, cards[0].id));
    const last = await boxOf(itemRow(page, cards[count - 1].id));
    const top = await boxOf(carveZone(region, 'top'));
    const bottom = await boxOf(carveZone(region, 'bottom'));
    expect(top.y + top.height).toBeLessThanOrEqual(first.y + 0.5);
    expect(bottom.y).toBeGreaterThanOrEqual(last.y + last.height - 0.5);
    if (count === 2) {
      expect(top.height).toBe((h + gap) / 2);
      expect(bottom.height).toBe((h + gap) / 2);
    }
    // A divider is a line: the top one's top edge, and the bottom one's bottom edge, is where its band ends.
    const carved = await boxOf(region);
    expect((await boxOf(carveDivider(region, 'top'))).y - carved.y).toBeCloseTo(edge, 0);
    const bottomLine = await boxOf(carveDivider(region, 'bottom'));
    expect(carved.y + carved.height - (bottomLine.y + bottomLine.height)).toBeCloseTo(edge, 0);
    const reserved = carved.height;

    // Hovered: the zones collapse and the ghost row takes their place, and the list's height is as it was.
    await hoverTo(page, await center(region));
    await expect(itemRow(region, x.id)).toBeVisible();
    await expect(region.locator('[data-carve-zone]')).toHaveCount(0);
    expect((await boxOf(region)).height).toBe(reserved);

    // Locked in a column: the reservation is gone, and the list is as tall as it was before the drag.
    await hoverTo(page, { x: 100, y: 90 });
    const todo = dragRegion(column(page, 'Todo'));
    await hoverTo(page, await center(todo));
    await awaitDragContext(page, columnKeyOf(s.board, s.todo.id), clocksMargin(tuning.popDelayMs, tuning.popInDelayMs));
    expect((await boxOf(region)).height).toBe(baseline.height);

    // Popping back out to Board restores it.
    await hoverTo(page, { x: 100, y: 90 });
    await awaitPoppedOut(page, tuning);
    await expect(region.locator('[data-carve-zone]')).toHaveCount(2);
    expect((await boxOf(region)).height).toBe(reserved);
    await cancel(page);
  });
}
