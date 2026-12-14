import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, seedDoneItem, seedItem, awaitClockPast } from '../helpers/seed';
import { dragOverlay, dragRegion, itemRow, zoomCue } from '../helpers/boardLocators';
import { observeTargetAbsence } from '../helpers/dragTargetScenario';
import {
  awaitDragContext,
  awaitPoppedOut,
  cancel,
  center,
  clocksMargin,
  dragMachine,
  gapBetween,
  hoverTo,
  pickUp,
  seedDragTuning,
  topQuarter,
  NO_POP,
  CARD_ZOOM,
  release,
} from '../helpers/dragGesture';
import {
  dragBoxOf,
  expectOneMove,
  leanAtGhost,
  mergeRange,
  paintedCardOrder,
  paintedItemIds,
  releaseMove,
  seedBoardFixture,
} from '../helpers/boardDragSurface';
import { settledWrites, watchWrites } from '../helpers/requestHarness';
import { dropLineOn, placementShown } from '../helpers/overflowTree';
import { descendantsRegionKey, statusRegionKey } from '../../client/src/components/workflow/dragRegions';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import { columnKeyOf, gapBeside } from '../helpers/boardDragScenario';
import type { DragTuning } from '../../client/src/components/workflow/dragTuning';

test.use({ viewport: BOARD_VIEWPORT });

// Item `before.id`'s own fields are as `before` holds them, and its children are now exactly `childIds`, in any order.
// Reads the API.
async function expectOnlyChildrenChanged(
  request: APIRequestContext,
  before: { id: string; children: { id: string }[] },
  childIds: string[],
) {
  const current = await fetchItem(request, before.id);
  expect({ ...current, children: undefined }).toEqual({ ...before, children: undefined });
  expect(current.children.map((child: { id: string }) => child.id).sort()).toEqual([...childIds].sort());
}

// Resting on Card `cardId` in the Done list: the dwell shows nothing new (the list still paints `order`, with no side
// highlight and no cue), then the cue runs on `cardId`, and the zoom lands in its Descendants. Reads the drag machine's
// attributes, the Cards' painted boxes and the cue.
async function expectDwellThenZoom(page: Page, cardId: string, order: string[], tuning: DragTuning) {
  await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-candidate', descendantsRegionKey(cardId));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'dwell');
  expect(await paintedCardOrder(dragRegion(page, statusRegionKey('done')))).toEqual(order);
  expect(await dropLineOn(page)).toBeNull();
  await expect(zoomCue(page)).toHaveCount(0);
  await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'cue', {
    timeout: clocksMargin(tuning.cardZoomDwellMs),
  });
  await expect(zoomCue(itemRow(page, cardId))).toBeVisible();
  await awaitDragContext(
    page,
    descendantsRegionKey(cardId),
    clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
  );
}

test(
  'DRAG-4.36: B02 a detached child already parented to P reattaches last, holding no workphase',
  { tag: ['@area-item-attachment', '@area-item-positioning'] },
  async ({ page, request, projectSidebar }) => {
    const name = 'B02 Detached Child Return';
    const s = await seedBoardFixture(request, name);
    const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.doing.id });
    const s1 = await seedItem(request, { title: 'S1', parentId: p.id });
    const s2 = await seedItem(request, { title: 'S2', parentId: p.id });
    const x = await seedItem(request, { title: 'X', parentId: p.id, isAttached: false, workphaseId: s.todo.id });
    // Given: X is a Free Active detached child of P, in a workphase.
    expect(await fetchItem(request, x.id)).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      status: 'active',
      workphaseId: s.todo.id,
    });
    const beforeP = await fetchItem(request, p.id);
    const beforeS1 = await fetchItem(request, s1.id);
    const beforeS2 = await fetchItem(request, s2.id);
    await mergeRange(request, s.board, s.todo.id, s.doing.id, 'merged');
    const tuning = await seedDragTuning(page, { ...NO_POP, ...CARD_ZOOM });
    await projectSidebar.openBoard(name);
    const writes = watchWrites(page);
    await pickUp(page, itemRow(page, x.id));
    await hoverTo(page, await center(itemRow(page, p.id)));
    await awaitDragContext(
      page,
      descendantsRegionKey(p.id),
      clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
    );
    await releaseMove(page, x.id);
    expectOneMove(await settledWrites(page, writes), x.id, {
      parentId: p.id,
      isAttached: true,
      anchorId: s2.id,
      side: 'after',
    });
    const saved = await fetchItem(request, x.id);
    expect(saved).toMatchObject({ parentId: p.id, isAttached: 1, status: 'active', workphaseId: null });
    expect(saved.position).toBeGreaterThan(beforeS2.position);
    expect(beforeP.children.map((child: { id: string }) => child.id).sort()).toEqual([s1.id, s2.id, x.id].sort());
    await expectOnlyChildrenChanged(request, beforeP, [s1.id, s2.id, x.id]);
    expect(await fetchItem(request, s1.id)).toEqual(beforeS1);
    expect(await fetchItem(request, s2.id)).toEqual(beforeS2);
    expect(await paintedItemIds(itemRow(page, p.id))).toEqual([s1.id, s2.id, x.id]);
    await expect(itemRow(page, p.id).getByRole('button', { name: 'X', exact: true })).toBeVisible();
  },
);

for (const moved of [false, true]) {
  test(
    `DRAG-4.42, DRAG-4.38: B04 the Done Card under the cursor, not beside the ghost, zooms in with no side highlight, and its ${moved ? 'first-child' : 'immediate last-child'} attach preserves sibling positions`,
    { tag: ['@area-item-attachment', '@area-item-positioning'] },
    async ({ page, request, projectSidebar }, testInfo) => {
      const name = 'B04 Done Parent';
      const s = await seedBoardFixture(request, name);
      const p = await seedDoneItem(request, { title: 'P', projectId: s.project.id });
      const s1 = await seedItem(request, { title: 'S1', parentId: p.id });
      const s2 = await seedItem(request, { title: 'S2', parentId: p.id });
      await awaitClockPast(p.completedAt);
      const newer = await seedDoneItem(request, { title: 'Newer', projectId: s.project.id });
      const x = await seedItem(request, { title: 'X', projectId: s.project.id, workphaseId: s.todo.id });
      const beforeP = await fetchItem(request, p.id);
      const beforeS1 = await fetchItem(request, s1.id);
      const beforeS2 = await fetchItem(request, s2.id);
      const doneKey = statusRegionKey('done');
      const tuning = await seedDragTuning(page, {
        ...NO_POP,
        popDelayMs: 650,
        popInDelayMs: 350,
        cardZoomDwellMs: 650,
        // Long enough for the cue to be seen running before the zoom.
        cardPopInDelayMs: 1600,
        popSnapMs: 0,
      });
      await projectSidebar.openBoard(name);
      const writes = watchWrites(page);
      await pickUp(page, itemRow(page, x.id));
      await hoverTo(
        page,
        await gapBetween(
          dragRegion(page, columnKeyOf(s.board, s.todo.id)),
          dragRegion(page, columnKeyOf(s.board, s.doing.id)),
        ),
      );
      await awaitPoppedOut(page, tuning);
      await hoverTo(page, await center(dragRegion(page, doneKey)));
      await awaitDragContext(page, doneKey, clocksMargin(tuning.popInDelayMs));
      // The ghost rests first, so P, below Newer, isn't its neighbor.
      expect(await paintedCardOrder(dragRegion(page, doneKey))).toEqual(['X', 'Newer', 'P']);
      await testInfo.attach('B04-done-column-observation', {
        body: JSON.stringify(
          {
            ids: { P: p.id, X: x.id, S1: s1.id, S2: s2.id },
            context: await dragRegion(page, doneKey).getAttribute('data-active-context'),
            line: await dropLineOn(page),
          },
          null,
          2,
        ),
        contentType: 'application/json',
      });
      await hoverTo(page, await center(itemRow(page, newer.id)));
      expect(await paintedCardOrder(dragRegion(page, doneKey))).toEqual(['X', 'Newer', 'P']);
      expect(await dropLineOn(page)).toBeNull();
      const point = await center(itemRow(page, p.id));
      await hoverTo(page, point);
      const held = await dragBoxOf(dragOverlay(page));
      expect(point.x).toBeGreaterThanOrEqual(held.x);
      expect(point.x).toBeLessThanOrEqual(held.x + held.width);
      expect(point.y).toBeGreaterThanOrEqual(held.y);
      expect(point.y).toBeLessThanOrEqual(held.y + held.height);
      // The dwell on P shows nothing new: no card shuffles, no side highlight and no cue.
      await expectDwellThenZoom(page, p.id, ['X', 'Newer', 'P'], tuning);
      if (moved) {
        await hoverTo(page, await topQuarter(itemRow(page, s1.id)));
        await hoverTo(page, await topQuarter(itemRow(page, s1.id)));
        expect(await placementShown(itemRow(page, p.id), x.id)).toEqual({
          parentId: null,
          prevId: null,
          nextId: s1.id,
        });
      }
      await releaseMove(page, x.id);
      expectOneMove(await settledWrites(page, writes), x.id, {
        parentId: p.id,
        isAttached: true,
        anchorId: moved ? s1.id : s2.id,
        side: moved ? 'before' : 'after',
      });
      const saved = await fetchItem(request, x.id);
      expect(saved).toMatchObject({
        parentId: p.id,
        isAttached: 1,
        workphaseId: null,
        completedAt: null,
        positionScope: 'attached-siblings',
      });
      if (moved) expect(saved.position).toBeLessThan(beforeS1.position);
      else expect(saved.position).toBeGreaterThan(beforeS2.position);
      expect(await fetchItem(request, s1.id)).toEqual(beforeS1);
      expect(await fetchItem(request, s2.id)).toEqual(beforeS2);
      expect(beforeP.children.map((child: { id: string }) => child.id)).toEqual([s1.id, s2.id]);
      await expectOnlyChildrenChanged(request, beforeP, [s1.id, s2.id, x.id]);
      const savedSiblings = await Promise.all([x, s1, s2].map(row => fetchItem(request, row.id)));
      for (const row of savedSiblings)
        expect(row).toMatchObject({
          parentId: p.id,
          isAttached: 1,
          workphaseId: null,
          completedAt: null,
          positionScope: 'attached-siblings',
        });
      const expectedOrder = moved ? [x.id, s1.id, s2.id] : [s1.id, s2.id, x.id];
      expect(savedSiblings.sort((left, right) => left.position - right.position).map(row => row.id)).toEqual(
        expectedOrder,
      );
      await expect.poll(() => paintedItemIds(itemRow(page, p.id))).toEqual(expectedOrder);
    },
  );
}

// A Done list rendering X, P1 and P2, newest completion first, so X's ghost rests first and only P1 is beside it. P2
// holds the Stubs S1 and S2. Each item is completed after the last one's stamp, so the list's order is the
// completions'.
async function seedDoneList(request: APIRequestContext, name: string) {
  const s = await seedBoardFixture(request, name);
  const p2 = await seedDoneItem(request, { title: 'P2', projectId: s.project.id });
  const s1 = await seedItem(request, { title: 'S1', parentId: p2.id });
  const s2 = await seedItem(request, { title: 'S2', parentId: p2.id });
  await awaitClockPast(p2.completedAt);
  const p1 = await seedDoneItem(request, { title: 'P1', projectId: s.project.id });
  await awaitClockPast(p1.completedAt);
  const x = await seedDoneItem(request, { title: 'X', projectId: s.project.id });
  return { s, x, p1, p2, s1, s2 };
}

// The zoom clocks run long enough for each stage to be seen; the pop clocks never run unless a test sets one.
const DONE_LIST_ZOOM = { ...NO_POP, cardZoomDwellMs: 650, cardPopInDelayMs: 1600, popSnapMs: 0 };

test(
  'DRAG-4.42: a Card already in the Done list, picked up there, zooms into the Card under the cursor with no shuffle or side highlight, and attaches last among its Stubs',
  { tag: ['@area-item-attachment'] },
  async ({ page, request, projectSidebar }) => {
    const name = 'Done List Pickup Zoom';
    const { x, p1, p2, s1, s2 } = await seedDoneList(request, name);
    const beforeS2 = await fetchItem(request, s2.id);
    const doneKey = statusRegionKey('done');
    const tuning = await seedDragTuning(page, DONE_LIST_ZOOM);
    await projectSidebar.openBoard(name);
    // Given: the Done list reads X, P1, P2, and P2's Stubs are S1, S2.
    await expect.poll(() => paintedCardOrder(dragRegion(page, doneKey))).toEqual(['X', 'P1', 'P2']);
    expect(await paintedItemIds(itemRow(page, p2.id))).toEqual([s1.id, s2.id]);
    const writes = watchWrites(page);
    await pickUp(page, itemRow(page, x.id));
    await awaitDragContext(page, doneKey);
    // Moving over the list shuffles no card and draws no side highlight.
    await hoverTo(page, await center(itemRow(page, p1.id)));
    expect(await paintedCardOrder(dragRegion(page, doneKey))).toEqual(['X', 'P1', 'P2']);
    expect(await dropLineOn(page)).toBeNull();
    // Resting over P2, which isn't the ghost's neighbor: the dwell shows nothing new, then the cue runs on P2.
    await hoverTo(page, await center(itemRow(page, p2.id)));
    await expectDwellThenZoom(page, p2.id, ['X', 'P1', 'P2'], tuning);
    // Released at once: the attach, last among P2's Stubs.
    await releaseMove(page, x.id);
    expectOneMove(await settledWrites(page, writes), x.id, {
      parentId: p2.id,
      isAttached: true,
      anchorId: s2.id,
      side: 'after',
    });
    const saved = await fetchItem(request, x.id);
    expect(saved).toMatchObject({ parentId: p2.id, isAttached: 1, positionScope: 'attached-siblings' });
    expect(saved.position).toBeGreaterThan(beforeS2.position);
    await expect.poll(() => paintedItemIds(itemRow(page, p2.id))).toEqual([s1.id, s2.id, x.id]);
  },
);

// With the cue running on P1, a cancel ends the drag, and a pop-out leaves X at Board layer. Either way the cue goes,
// and no hold is left to zoom X in: none shows over a whole hold afterward.
for (const end of ['cancel', 'pop-out'] as const) {
  test(
    `${end === 'cancel' ? 'DRAG-4.43: a cancel' : 'DRAG-1.38, DRAG-4.43: a pop-out of the Done column'} while the cue runs on P1 clears it, and nothing is left counting`,
    { tag: ['@area-item-attachment'] },
    async ({ page, request, projectSidebar }) => {
      const name = `Done List Cue ${end}`;
      const { x, p1 } = await seedDoneList(request, name);
      const before = await fetchItem(request, x.id);
      const doneKey = statusRegionKey('done');
      const tuning = await seedDragTuning(page, {
        ...DONE_LIST_ZOOM,
        popDelayMs: end === 'pop-out' ? 650 : NO_POP.popDelayMs,
      });
      await projectSidebar.openBoard(name);
      // Given: X is in the Done list with P1 and P2, and the cue runs on P1.
      await expect.poll(() => paintedCardOrder(dragRegion(page, doneKey))).toEqual(['X', 'P1', 'P2']);
      const writes = watchWrites(page);
      await pickUp(page, itemRow(page, x.id));
      await awaitDragContext(page, doneKey);
      await hoverTo(page, await center(itemRow(page, p1.id)));
      await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'cue', {
        timeout: clocksMargin(tuning.cardZoomDwellMs),
      });
      await expect(zoomCue(itemRow(page, p1.id))).toBeVisible();
      // A whole hold, observed from when the cue goes: a hold left counting would zoom X in within it.
      const hold = tuning.cardZoomDwellMs + tuning.cardPopInDelayMs + 500;
      if (end === 'cancel') {
        await cancel(page);
        await observeTargetAbsence(page, hold, async () => {
          await expect(zoomCue(page)).toHaveCount(0);
          await expect(dragMachine(page)).toHaveCount(0);
        });
      } else {
        await hoverTo(page, await gapBeside(page, 'Done'));
        await awaitPoppedOut(page, tuning);
        await observeTargetAbsence(page, hold, async () => {
          await expect(zoomCue(page)).toHaveCount(0);
          await expect(dragMachine(page)).not.toHaveAttribute('data-drag-zoom-phase');
          await expect(dragMachine(page)).toHaveAttribute('data-drag-state', 'popped-out');
        });
        await cancel(page);
      }
      expect(await settledWrites(page, writes)).toEqual([]);
      expect(await fetchItem(request, x.id)).toEqual(before);
    },
  );
}

// DRAG-4.43's releases before a zoom: X popped into the Done list from Todo, or already in it, released at the dwell or
// the cue on P1. The list's own within-action commits either way: `status: done` for X from Todo, and nothing for X
// already there. The stage the release comes in runs long, so the release always comes before it ends.
for (const { origin, at } of [
  { origin: 'Todo', at: 'dwell' },
  { origin: 'Done', at: 'dwell' },
  { origin: 'Todo', at: 'cue' },
  { origin: 'Done', at: 'cue' },
] as const) {
  test(
    `DRAG-4.43: X ${origin === 'Todo' ? 'popped into the Done list from Todo' : 'already in the Done list'}, released at the ${at} on P1 before a zoom, ${origin === 'Todo' ? 'writes status done and attaches nothing' : 'writes nothing'}`,
    { tag: ['@area-item-attachment'] },
    async ({ page, request, projectSidebar }) => {
      const name = `Done List ${origin} ${at} Release`;
      const s = await seedBoardFixture(request, name);
      const p2 = await seedDoneItem(request, { title: 'P2', projectId: s.project.id });
      await awaitClockPast(p2.completedAt);
      const p1 = await seedDoneItem(request, { title: 'P1', projectId: s.project.id });
      if (origin === 'Done') await awaitClockPast(p1.completedAt);
      const x =
        origin === 'Todo'
          ? await seedItem(request, { title: 'X', projectId: s.project.id, workphaseId: s.todo.id })
          : await seedDoneItem(request, { title: 'X', projectId: s.project.id });
      const doneKey = statusRegionKey('done');
      const region = dragRegion(page, doneKey);
      const tuning = await seedDragTuning(page, {
        ...NO_POP,
        ...(origin === 'Todo' ? { popDelayMs: 200, popInDelayMs: 250 } : {}),
        ...(at === 'dwell' ? { cardZoomDwellMs: 4000 } : { cardZoomDwellMs: 650, cardPopInDelayMs: 4000 }),
        popSnapMs: 0,
      });
      await projectSidebar.openBoard(name);
      // Given: X is Active in Todo and the Done list reads P1, P2, or the Done list reads X, P1, P2.
      const before = await fetchItem(request, x.id);
      if (origin === 'Todo') {
        expect(before).toMatchObject({ status: 'active', workphaseId: s.todo.id });
        await expect.poll(() => paintedCardOrder(region)).toEqual(['P1', 'P2']);
      } else {
        expect(before.status).toBe('done');
        await expect.poll(() => paintedCardOrder(region)).toEqual(['X', 'P1', 'P2']);
      }
      const writes = watchWrites(page);
      await pickUp(page, itemRow(page, x.id));
      if (origin === 'Todo') {
        await hoverTo(page, await gapBeside(page, 'Todo'));
        await awaitPoppedOut(page, tuning);
        await hoverTo(page, await center(region));
        await awaitDragContext(page, doneKey, clocksMargin(tuning.popInDelayMs));
      } else {
        await awaitDragContext(page, doneKey);
      }
      await hoverTo(page, await center(itemRow(page, p1.id)));
      await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-candidate', descendantsRegionKey(p1.id));
      if (at === 'dwell') {
        await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'dwell');
      } else {
        await expect(dragMachine(page)).toHaveAttribute('data-drag-zoom-phase', 'cue', {
          timeout: clocksMargin(tuning.cardZoomDwellMs),
        });
        await expect(zoomCue(itemRow(page, p1.id))).toBeVisible();
      }

      if (origin === 'Todo') {
        await releaseMove(page, x.id);
        expectOneMove(await settledWrites(page, writes), x.id, { status: 'done' });
        expect(await fetchItem(request, x.id)).toMatchObject({
          parentId: null,
          status: 'done',
          workphaseId: null,
          position: null,
        });
      } else {
        await release(page);
        expect(await settledWrites(page, writes)).toEqual([]);
        expect(await fetchItem(request, x.id)).toEqual(before);
      }
      await expect.poll(() => paintedCardOrder(region)).toEqual(['X', 'P1', 'P2']);
    },
  );
}

for (const held of [false, true]) {
  test(
    `DRAG-4.5: B05 the same B/before aim ${held ? 'held through zoom attaches last' : 'released quickly only repositions'}`,
    { tag: ['@area-item-attachment', '@area-item-positioning'] },
    async ({ page, request, projectSidebar }) => {
      const name = 'B05 Same Aim';
      const s = await seedBoardFixture(request, name);
      const oldParent = await seedItem(request, {
        title: 'Old parent',
        projectId: s.project.id,
        workphaseId: s.todo.id,
      });
      await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
      const x = await seedItem(request, {
        title: 'X',
        parentId: oldParent.id,
        isAttached: false,
        workphaseId: s.todo.id,
      });
      const b = await seedItem(request, { title: 'B', projectId: s.project.id, workphaseId: s.todo.id });
      const s1 = await seedItem(request, { title: 'S1', parentId: b.id });
      const s2 = await seedItem(request, { title: 'S2', parentId: b.id });
      const tuning = await seedDragTuning(page, {
        ...NO_POP,
        ...CARD_ZOOM,
      });
      await projectSidebar.openBoard(name);
      const writes = watchWrites(page);
      const from = await pickUp(page, itemRow(page, x.id));
      await leanAtGhost(page, itemRow(page, x.id), { x: from.x + 10, y: from.y + 10 }, 'down', 1);
      await expect.poll(() => dropLineOn(page)).toEqual({ row: b.id, side: 'before' });
      if (held)
        await awaitDragContext(
          page,
          descendantsRegionKey(b.id),
          clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
        );
      await releaseMove(page, x.id);
      expectOneMove(
        await settledWrites(page, writes),
        x.id,
        held
          ? { parentId: b.id, isAttached: true, anchorId: s2.id, side: 'after' }
          : { anchorId: b.id, side: 'before' },
      );
      const saved = await fetchItem(request, x.id);
      expect(saved).toMatchObject({
        parentId: held ? b.id : oldParent.id,
        isAttached: held ? 1 : 0,
        workphaseId: held ? null : s.todo.id,
      });
      if (held) {
        expect(saved.position).toBeGreaterThan((await fetchItem(request, s2.id)).position);
        expect(await paintedItemIds(itemRow(page, b.id))).toEqual([s1.id, s2.id, x.id]);
      }
    },
  );
}

test(
  'DRAG-4.17: B20 exiting P cancels the uncommitted attachment and repositions Free X after Q',
  { tag: ['@area-item-attachment', '@area-item-positioning'] },
  async ({ page, request, projectSidebar }) => {
    const name = 'B20 Exit Before Release';
    const s = await seedBoardFixture(request, name);
    const oldParent = await seedItem(request, { title: 'Old parent', projectId: s.project.id, workphaseId: s.todo.id });
    const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
    await seedItem(request, { title: 'S1', parentId: p.id });
    const x = await seedItem(request, {
      title: 'X',
      parentId: oldParent.id,
      isAttached: false,
      workphaseId: s.todo.id,
    });
    const q = await seedItem(request, { title: 'Q', projectId: s.project.id, workphaseId: s.todo.id });
    const key = columnKeyOf(s.board, s.todo.id);
    const tuning = await seedDragTuning(page, {
      ...NO_POP,
      popDelayMs: 650,
      cardZoomDwellMs: 1600,
      cardPopInDelayMs: 350,
      popSnapMs: 0,
    });
    await projectSidebar.openBoard(name);
    const writes = watchWrites(page);
    await pickUp(page, itemRow(page, x.id));
    await hoverTo(page, await center(itemRow(page, p.id)));
    await awaitDragContext(
      page,
      descendantsRegionKey(p.id),
      clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
    );
    await expect(dragOverlay(page)).toHaveAttribute('data-drag-overlay-form', 'stub');
    await hoverTo(page, await center(itemRow(page, q.id)));
    await awaitDragContext(page, key, clocksMargin(tuning.popDelayMs));
    await expect(itemRow(page, p.id).locator(`[data-item-id="${x.id}"]`)).toHaveCount(0);
    await expect(itemRow(dragRegion(page, key), x.id)).toHaveAttribute('role', 'article');
    await expect(dragOverlay(page)).toHaveAttribute('data-drag-overlay-form', 'short-card');
    expect((await dragBoxOf(dragOverlay(page))).height).toBe((await dragBoxOf(itemRow(page, x.id))).height);
    const point = await center(itemRow(page, q.id));
    await hoverTo(page, point);
    await leanAtGhost(page, itemRow(page, x.id), point, 'up');
    await expect.poll(() => dropLineOn(page)).toEqual({ row: q.id, side: 'after' });
    expect(writes).toEqual([]);
    await releaseMove(page, x.id);
    expectOneMove(await settledWrites(page, writes), x.id, { anchorId: q.id, side: 'after' });
    const saved = await fetchItem(request, x.id);
    expect(saved).toMatchObject({ parentId: oldParent.id, isAttached: 0, workphaseId: s.todo.id });
    expect(saved.position).toBeGreaterThan((await fetchItem(request, q.id)).position);
  },
);
