import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, moveItem, seedItem, type SeededItem } from '../helpers/seed';
import {
  article,
  column,
  dragOverlay,
  dragRegion,
  itemRow,
  itemRowButton,
  stubBox,
  stubBoxOf,
} from '../helpers/boardLocators';
import {
  awaitDragContext,
  awaitDragState,
  awaitPoppedOut,
  bottomQuarter,
  cancel,
  center,
  clocksMargin,
  dragMachine,
  hoverTo,
  pickUp,
  release,
  seedDragTuning,
  CARD_ZOOM,
  POP_OUT_ONLY_NO_SNAP,
  type Point,
} from '../helpers/dragGesture';
import {
  dragBoxOf,
  expectBox,
  CHECKED_BOX,
  LOCKED_BOX,
  PLAIN_BOX,
  type BoxState,
  expectDoneLook,
  expectDrawnDone,
  seedBoardFixture,
  recordRowFrames,
  releaseHeld,
  pickUpTargetCard,
  answerHeldMove,
  holdMoveOf,
} from '../helpers/boardDragSurface';
import type { WriteHold } from '../helpers/requestHarness';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import { columnKeyOf, emptyBodyPoint, gapBeside, settleOnBandOf } from '../helpers/boardDragScenario';
import { dropLineOn, holdAt, placementShown, sectionRows } from '../helpers/overflowTree';
import { descendantsRegionKey, statusRegionKey } from '../../client/src/components/workflow/dragRegions';
import type { DragTuning } from '../../client/src/components/workflow/dragTuning';
import { SHORT_CARD_HEIGHT_PX, STUB_ROW_HEIGHT_PX } from '../../client/src/components/cardMetrics';
import type { ProjectSidebarPage } from '../pages/ProjectSidebarPage';

// A Stub drawn as done by its effective status (wiki item-attachment §12), and the box a drag's Stub-row copies draw
// beside it. The done look and the box's look are open, so these read which rows carry the look, never how it's
// drawn: through `boardDragSurface.ts::expectDoneLook`, and for a drag's ghost and carried copy through
// `expectDrawnDone`, which reads the same attribute. A box is read by its checked and disabled states (`expectBox`).

test.use({ viewport: BOARD_VIEWPORT });

test('ATT-1.24: Stubs whose effective status is Done are drawn as done, and Backlog and Active ones are drawn alike, plain', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Done Look';
  const s = await seedBoardFixture(request, name);
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const s1 = await seedItem(request, { title: 'S1', parentId: a.id, status: 'active' });
  const s2 = await seedItem(request, { title: 'S2', parentId: a.id, status: 'active' });
  const s1a = await seedItem(request, { title: 'S1a', parentId: s1.id, status: 'active' });
  await moveItem(request, s1.id, { status: 'done' });
  const k = await seedItem(request, { title: 'K', projectId: s.project.id });
  const k1 = await seedItem(request, { title: 'K1', parentId: k.id, status: 'active' });
  const k2 = await seedItem(request, { title: 'K2', parentId: k.id, status: 'backlog' });
  // D's Stubs are made before D is completed, so each keeps the own status it's given.
  const d = await seedItem(request, { title: 'D', projectId: s.project.id });
  const d1 = await seedItem(request, { title: 'D1', parentId: d.id, status: 'backlog' });
  const d2 = await seedItem(request, { title: 'D2', parentId: d.id, status: 'active' });
  await moveItem(request, d.id, { status: 'done' });

  // Given: each row's own status, and each Card in its column.
  const own = async (row: { id: string }) => (await fetchItem(request, row.id)).status;
  expect(await Promise.all([a, s1, s2, s1a, k, k1, k2, d, d1, d2].map(own))).toEqual([
    'active',
    'done',
    'active',
    'active',
    'backlog',
    'active',
    'backlog',
    'done',
    'backlog',
    'active',
  ]);
  await projectSidebar.openBoard(name);
  const cardA = article(column(page, 'Todo'), 'A');
  const cardK = article(column(page, 'Backlog'), 'K');
  const cardD = article(column(page, 'Done'), 'D');
  for (const card of [cardA, cardK, cardD]) await expect(card).toBeVisible();

  // S1 by its own status, S1a through S1, and D1 and D2 through D; S2 and K1 read Active and K2 Backlog.
  await expectDoneLook(cardA, [s1, s1a, s2], { S1: true, S1a: true, S2: false });
  await expectDoneLook(cardK, [k1, k2], { K1: false, K2: false });
  await expectDoneLook(cardD, [d1, d2], { D1: true, D2: true });
});

test('ATT-1.27: P released on the Done column draws its Stubs S1 and S2 as done from the release, while P is pending, and after its answer lands', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Previewed Done Parent';
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const s1 = await seedItem(request, { title: 'S1', parentId: p.id, status: 'active' });
  const s2 = await seedItem(request, { title: 'S2', parentId: p.id, status: 'backlog' });
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await projectSidebar.openBoard(name);
  // Given: P is Active in Todo, S1's own status is active and S2's backlog, and both are drawn plain.
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  expect((await fetchItem(request, s1.id)).status).toBe('active');
  expect((await fetchItem(request, s2.id)).status).toBe('backlog');
  await expect(article(column(page, 'Todo'), 'P')).toBeVisible();
  await expectDoneLook(itemRow(page, p.id), [s1, s2], { S1: false, S2: false });
  await pickUpTargetCard(page, p);
  await hoverTo(page, await gapBeside(page, 'Todo'));
  await awaitPoppedOut(page, tuning);
  await hoverTo(page, await center(dragRegion(column(page, 'Done'))));
  await awaitDragState(page, 'popped-out');

  await releaseHeld(page, p.id, async () => {
    await expect(article(column(page, 'Done'), 'P')).toBeVisible();
    await expectDoneLook(itemRow(page, p.id), [s1, s2], { S1: true, S2: true });
  });
  await expectDoneLook(itemRow(page, p.id), [s1, s2], { S1: true, S2: true });
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'done', workphaseId: null });
});

test('ATT-1.27: E released from the Done column in a workphase column’s middle band draws its Stub W plain from the release, while E is pending, and after its answer lands', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Previewed Active Parent';
  const s = await seedBoardFixture(request, name);
  await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.doing.id });
  await seedItem(request, { title: 'C', projectId: s.project.id, workphaseId: s.doing.id });
  // W is made before E is completed, so it keeps the own status it's given.
  const e = await seedItem(request, { title: 'E', projectId: s.project.id });
  const w = await seedItem(request, { title: 'W', parentId: e.id, status: 'active' });
  await moveItem(request, e.id, { status: 'done' });
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await projectSidebar.openBoard(name);
  // Given: E is in the Done column, W's own status is active, and W is drawn as done.
  expect((await fetchItem(request, e.id)).status).toBe('done');
  expect((await fetchItem(request, w.id)).status).toBe('active');
  await expect(article(column(page, 'Done'), 'E')).toBeVisible();
  await expectDoneLook(itemRow(page, e.id), [w], { W: true });
  await pickUpTargetCard(page, e);
  await hoverTo(page, await gapBeside(page, 'Done'));
  await awaitPoppedOut(page, tuning);
  await hoverTo(page, await center(dragRegion(column(page, 'In Progress'))));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');

  await releaseHeld(page, e.id, async () => {
    await expect(article(column(page, 'In Progress'), 'E')).toBeVisible();
    await expectDoneLook(itemRow(page, e.id), [w], { W: false });
  });
  await expectDoneLook(itemRow(page, e.id), [w], { W: false });
  expect(await fetchItem(request, e.id)).toMatchObject({ status: 'active', workphaseId: s.doing.id });
});

// A reorder of Stub C after S in P's section, then a drag of P across the Done line, each saved with its answer
// held. C's older answer carries the effective status C had when it was saved, and P's answer is let through first:
// the board draws C, G and S by the statuses it holds, not by C's older answer.
for (const { start, end } of [
  { start: 'active', end: 'done' },
  { start: 'done', end: 'active' },
] as const) {
  const startsIn = start === 'active' ? 'Todo' : 'Done';
  const endsIn = end === 'done' ? 'Done' : 'In Progress';
  test(`ATT-1.26: P ${start === 'active' ? 'Active in Todo' : 'Done'}, its Stub C reordered after S and P then moved to ${endsIn}, both answers held and P’s let through first: S then C with G under it, all drawn ${end === 'done' ? 'as done' : 'plain'}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Stale Stub answer ${start}`;
    const s = await seedBoardFixture(request, name);
    const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
    const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'active' });
    const st = await seedItem(request, { title: 'S', parentId: p.id, status: 'active' });
    const g = await seedItem(request, { title: 'G', parentId: c.id, status: 'active' });
    // The Stubs are made before P is completed, so each keeps the own status it's given.
    if (start === 'done') await moveItem(request, p.id, { status: 'done' });
    const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
    await projectSidebar.openBoard(name);
    // Given: P in its column, C then S in P's section with G under C, each own status active.
    expect(await fetchItem(request, p.id)).toMatchObject(
      start === 'active' ? { status: 'active', workphaseId: s.todo.id } : { status: 'done', workphaseId: null },
    );
    for (const stub of [c, st, g])
      expect(await fetchItem(request, stub.id)).toMatchObject({ status: 'active', isAttached: 1 });
    expect((await fetchItem(request, g.id)).parentId).toBe(c.id);
    expect((await fetchItem(request, c.id)).position).toBeLessThan((await fetchItem(request, st.id)).position);
    await expect(article(column(page, startsIn), 'P')).toBeVisible();
    await expect.poll(() => sectionRows(page, p.id)).toEqual([c.id, g.id, st.id]);
    const startLook = start === 'done';
    await expectDoneLook(itemRow(page, p.id), [c, g, st], { C: startLook, G: startLook, S: startLook });

    const reorder = await holdMoveOf(page, c.id);
    const statusWrite = await holdMoveOf(page, p.id);
    try {
      // C, carrying G, down to the gap below S at its own depth, aimed at S's lower quarter: after S among P's
      // attached children.
      await holdAt(page, c, p, () => bottomQuarter(itemRow(page, st.id)), 0);
      expect(await placementShown(itemRow(page, p.id), c.id)).toEqual({
        parentId: null,
        prevId: st.id,
        nextId: null,
      });
      await release(page);
      const reordered = await reorder.arrived();
      expect(reordered.status).toBe(200);
      expect(reordered.body).toMatchObject({ id: c.id, effectiveStatus: start });
      await expect(itemRow(page, c.id)).toHaveAttribute('data-pending', 'true');

      // Saved second: P across the Done line, while C's answer is still held.
      await pickUpTargetCard(page, p);
      await hoverTo(page, await gapBeside(page, startsIn));
      await awaitPoppedOut(page, tuning);
      await hoverTo(page, await center(dragRegion(column(page, endsIn))));
      if (end === 'done') await awaitDragState(page, 'popped-out');
      else await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
      await release(page);
      expect((await statusWrite.arrived()).status).toBe(200);

      // P's answer, then C's older one.
      const endLook = end === 'done';
      for (const [held, item] of [
        [statusWrite, p],
        [reorder, c],
      ] as const) {
        await expect(itemRow(page, item.id)).toHaveAttribute('data-pending', 'true');
        await answerHeldMove(page, held, item.id);
        // The row's pending mark clears once the board has applied this answer.
        await expect(itemRow(page, item.id)).not.toHaveAttribute('data-pending');
        await expect(article(column(page, endsIn), 'P')).toBeVisible();
        await expect.poll(() => sectionRows(page, p.id)).toEqual([st.id, c.id, g.id]);
        expect((await placementShown(itemRow(page, p.id), g.id)).parentId).toBe(c.id);
        await expectDoneLook(itemRow(page, p.id), [st, c, g], { S: endLook, C: endLook, G: endLook });
      }
      for (const item of [p, c]) await expect(itemRow(page, item.id)).not.toHaveAttribute('data-pending');
    } finally {
      await reorder.dispose();
      await statusWrite.dispose();
    }
    expect((await fetchItem(request, p.id)).status).toBe(end);
    expect((await fetchItem(request, c.id)).position).toBeGreaterThan((await fetchItem(request, st.id)).position);
  });
}

// Every clock a Stub's carry between two Cards' sections waits out, each short: the pop-outs, the pop-in, and the
// zoom's dwell and cue. The pop's travel is off.
const CARRY: Partial<DragTuning> = { ...CARD_ZOOM, popDelayMs: 350, popInDelayMs: 350 };

// Picks up the Stub `stub` in the section of its Card `card`, and waits for the drag to start there. Returns the
// point the press started at.
async function pickUpStub(page: Page, stub: SeededItem, card: SeededItem): Promise<Point> {
  const start = await pickUp(page, itemRowButton(page, stub.id, stub.title));
  await awaitDragContext(page, descendantsRegionKey(card.id));
  return start;
}

// From a Stub's pickup in a Done Card's section, out to the Done list's empty body, where the drag holds over no Card.
async function popOutToDoneList(page: Page, tuning: DragTuning) {
  await hoverTo(page, await emptyBodyPoint(page, 'Done'));
  await awaitDragContext(page, statusRegionKey('done'), clocksMargin(tuning.popDelayMs));
  await hoverTo(page, await emptyBodyPoint(page, 'Done'));
  await awaitDragContext(page, statusRegionKey('done'));
}

// Holds the live drag over Card `card`'s title until it pops into `card`'s list and zooms into its section. In the
// Done list the zoom keys on the Card under the cursor; in a workphase column on the Card the side highlight names.
async function zoomInto(page: Page, card: SeededItem, listKey: string, tuning: DragTuning) {
  const title = itemRow(page, card.id).getByText(card.title, { exact: true });
  await hoverTo(page, await center(title));
  await awaitDragContext(page, listKey, clocksMargin(tuning.popInDelayMs));
  await hoverTo(page, await center(title));
  if (listKey !== statusRegionKey('done')) await expect.poll(() => dropLineOn(page)).toMatchObject({ row: card.id });
  await awaitDragContext(
    page,
    descendantsRegionKey(card.id),
    clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
  );
}

// The two copies of the carried item `item`: its ghost, the item's live row, drawn once on the board and inside
// `scope`, and the carried copy. Both are drawn in `form`, a Stub row or a shortCard, and both are drawn as done if
// `done`, else neither is. The ghost's form is whether its row is a Card's article and its height, the Stub row's or
// the shortCard's; the copy's is its `data-drag-overlay-form`.
async function expectCopies(page: Page, item: SeededItem, scope: Locator, form: 'stub' | 'short-card', done: boolean) {
  const ghost = itemRow(scope, item.id);
  const copy = dragOverlay(page);
  await expect(copy).toHaveAttribute('data-drag-overlay-form', form);
  await expect(itemRow(page, item.id), 'the ghost is drawn once').toHaveCount(1);
  await expect(ghost, 'the ghost is drawn in its scope').toHaveCount(1);
  expect(await ghost.evaluate(element => element.matches('article,[role="article"]')), 'the ghost is a Card').toBe(
    form === 'short-card',
  );
  expect((await dragBoxOf(ghost)).height, "the ghost's height").toBe(
    form === 'stub' ? STUB_ROW_HEIGHT_PX : SHORT_CARD_HEIGHT_PX,
  );
  await expectDrawnDone(ghost, done, 'the ghost');
  await expectDrawnDone(copy, done, 'the carried copy');
}

// DRAG-3.44's board: Card P in the Done list with attached Stubs S, its own status active, and T, done; and Card A,
// Active in Todo, with attached Stub V, active. P's Stubs are made before P is completed, so each keeps the own status
// it's given. Checks the Given against the saved rows and the board.
async function seedCarriedStubs(
  request: APIRequestContext,
  page: Page,
  projectSidebar: ProjectSidebarPage,
  name: string,
) {
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id });
  const stubS = await seedItem(request, { title: 'S', parentId: p.id, status: 'active' });
  const stubT = await seedItem(request, { title: 'T', parentId: p.id, status: 'active' });
  await moveItem(request, stubT.id, { status: 'done' });
  await moveItem(request, p.id, { status: 'done' });
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const v = await seedItem(request, { title: 'V', parentId: a.id, status: 'active' });
  const tuning = await seedDragTuning(page, CARRY);
  await projectSidebar.openBoard(name);
  // Given: P is Done and A Active in Todo; S and T are P's Stubs and V is A's; S's and V's own status is active and
  // T's done.
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'done', workphaseId: null });
  expect(await fetchItem(request, a.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  for (const [row, parent, own] of [
    [stubS, p, 'active'],
    [stubT, p, 'done'],
    [v, a, 'active'],
  ] as const) {
    expect(await fetchItem(request, row.id)).toMatchObject({ parentId: parent.id, isAttached: 1, status: own });
  }
  await expect(article(column(page, 'Done'), 'P')).toBeVisible();
  await expect(article(column(page, 'Todo'), 'A')).toBeVisible();
  await expectDoneLook(itemRow(page, p.id), [stubS, stubT], { S: true, T: true });
  await expectDoneLook(itemRow(page, a.id), [v], { V: false });
  return { s, p, stubS, stubT, a, v, tuning, todoKey: columnKeyOf(s.board, s.todo.id) };
}

// The two copies of the carried item `item`, as `expectCopies` reads them, and the box each draws. With `box`, both
// are Stub rows inside `scope` drawing that box, and drawn as done exactly when it's checked; with `box` null, both are
// shortCards and draw no box. Each copy's box is asserted on its own, so the two are drawn alike.
async function expectCopyBoxes(page: Page, item: SeededItem, scope: Locator, box: BoxState | null) {
  await expectCopies(page, item, scope, box ? 'stub' : 'short-card', box?.checked ?? false);
  const boxes = [
    ['ghost', stubBox(itemRow(scope, item.id), item.title)],
    ['carried copy', stubBox(dragOverlay(page), item.title)],
  ] as const;
  for (const [copy, locator] of boxes) {
    if (box) await expectBox(locator, box, `${item.title}'s ${copy}`);
    else await expect(locator, `${item.title}'s ${copy} draws no box`).toHaveCount(0);
  }
}

for (const { carried, own, inA } of [
  { carried: 'S', own: 'active', inA: PLAIN_BOX },
  { carried: 'T', own: 'done', inA: CHECKED_BOX },
] as const) {
  test(`DRAG-3.44, DRAG-3.45: ${carried}, own status ${own}, carried out of Done Card P's section, through the Done list and Board into Active Card A's section, has both copies drawn as done with a checked box that can't be changed in P's section, as shortCards with no done look and no box in the Done list, and ${inA.checked ? 'as done with a checked' : 'with no done look and an unchecked'} box that can be changed in A's section`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const c = await seedCarriedStubs(request, page, projectSidebar, `Carried ${carried}`);
    const stub = carried === 'S' ? c.stubS : c.stubT;

    await pickUpStub(page, stub, c.p);
    await expectCopyBoxes(page, stub, itemRow(page, c.p.id), LOCKED_BOX);

    await popOutToDoneList(page, c.tuning);
    await expectCopyBoxes(page, stub, column(page, 'Done'), null);

    await hoverTo(page, await gapBeside(page, 'Done'));
    await awaitDragContext(page, null, clocksMargin(c.tuning.popDelayMs));
    await zoomInto(page, c.a, c.todoKey, c.tuning);
    await expectCopyBoxes(page, stub, itemRow(page, c.a.id), inA);
    await cancel(page);
  });
}

test("DRAG-3.44, DRAG-3.45: V, own status active, carried out of Active Card A's section into Done Card P's, has both copies with no done look and an unchecked box that can be changed in A's section, and drawn as done with a checked box that can't be changed from the zoom into P", async ({
  page,
  request,
  projectSidebar,
}) => {
  const c = await seedCarriedStubs(request, page, projectSidebar, 'Carried V');

  await pickUpStub(page, c.v, c.a);
  await expectCopyBoxes(page, c.v, itemRow(page, c.a.id), PLAIN_BOX);

  // Out of A's section and then out of Todo, with the cursor resting beside Todo.
  await hoverTo(page, await gapBeside(page, 'Todo'));
  await awaitDragContext(page, c.todoKey, clocksMargin(c.tuning.popDelayMs));
  await awaitDragContext(page, null, clocksMargin(c.tuning.popDelayMs));
  await zoomInto(page, c.p, statusRegionKey('done'), c.tuning);
  await expectCopyBoxes(page, c.v, itemRow(page, c.p.id), LOCKED_BOX);
  await cancel(page);
});

test("DRAG-3.45: V's box clicked, and V picked up and carried within A's section before that write's answer lands, has both copies draw a checked box and the done look from the pickup", async ({
  page,
  request,
  projectSidebar,
}) => {
  const c = await seedCarriedStubs(request, page, projectSidebar, 'Carried Pending Box V');
  // Both copies are Stub rows in A's section drawn as done, with a checked box that can be changed, as a row there
  // reading Done by its own status is drawn.
  const expectCheckedCopies = () => expectCopyBoxes(page, c.v, itemRow(page, c.a.id), CHECKED_BOX);

  // The check reaches the server, and its answer is held, so V is pending through the drag.
  const held = await holdMoveOf(page, c.v.id);
  try {
    await stubBoxOf(page, c.v).click();
    await held.arrived();
    await expect(itemRow(page, c.v.id)).toHaveAttribute('data-pending', 'true');

    const start = await pickUpStub(page, c.v, c.a);
    await expectCheckedCopies();
    // Along V's own row, so the drag stays at A's section.
    await hoverTo(page, { x: start.x + 40, y: start.y });
    await awaitDragContext(page, descendantsRegionKey(c.a.id));
    await expectCheckedCopies();
    await cancel(page);

    await answerHeldMove(page, held, c.v.id);
    await expect(itemRow(page, c.v.id)).not.toHaveAttribute('data-pending');
  } finally {
    await held.dispose();
  }
  expect((await fetchItem(request, c.v.id)).status).toBe('done');
});

test('ATT-1.27: V, an Active Stub carried out of Active Card A’s section and released under Done Card D, in D’s list of Stubs, is drawn as done from the release, while V is pending, and after its answer lands', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Previewed Done Parent of V';
  const s = await seedBoardFixture(request, name);
  const d = await seedItem(request, { title: 'D', projectId: s.project.id });
  await moveItem(request, d.id, { status: 'done' });
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const v = await seedItem(request, { title: 'V', parentId: a.id, status: 'active' });
  const tuning = await seedDragTuning(page, CARRY);
  await projectSidebar.openBoard(name);
  // Given: D is in the Done list, A is Active in Todo, and V, A's Stub, has own status active and is drawn plain.
  expect(await fetchItem(request, d.id)).toMatchObject({ status: 'done', workphaseId: null });
  expect(await fetchItem(request, a.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  expect(await fetchItem(request, v.id)).toMatchObject({ parentId: a.id, isAttached: 1, status: 'active' });
  await expect(article(column(page, 'Done'), 'D')).toBeVisible();
  await expect(article(column(page, 'Todo'), 'A')).toBeVisible();
  await expectDoneLook(itemRow(page, a.id), [v], { V: false });

  await pickUpStub(page, v, a);
  await hoverTo(page, await gapBeside(page, 'Todo'));
  await awaitDragContext(page, columnKeyOf(s.board, s.todo.id), clocksMargin(tuning.popDelayMs));
  await awaitDragContext(page, null, clocksMargin(tuning.popDelayMs));
  await zoomInto(page, d, statusRegionKey('done'), tuning);

  await releaseHeld(page, v.id, async () => {
    await expectDoneLook(itemRow(page, d.id), [v], { V: true });
  });
  await expectDoneLook(itemRow(page, d.id), [v], { V: true });
  expect(await fetchItem(request, v.id)).toMatchObject({ parentId: d.id, isAttached: 1 });
});

test('DRAG-3.46: F released on the Done column and, before that answer lands, picked up again and zoomed into Active Card A’s section, has both copies drawn as done from the zoom, and is drawn as done in A’s section from the release and after both answers land', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Re-drag Before Answer';
  const s = await seedBoardFixture(request, name);
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const f = await seedItem(request, { title: 'F', projectId: s.project.id, workphaseId: s.todo.id });
  const tuning = await seedDragTuning(page, CARRY);
  await projectSidebar.openBoard(name);
  // Given: F is a Free Card, own status active, in Todo, and A is Active in Todo.
  expect(await fetchItem(request, f.id)).toMatchObject({
    status: 'active',
    workphaseId: s.todo.id,
    parentId: null,
    isAttached: 0,
  });
  expect(await fetchItem(request, a.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  await expect(article(column(page, 'Todo'), 'F')).toBeVisible();
  await expect(article(column(page, 'Todo'), 'A')).toBeVisible();

  // The drop's answer is held throughout, and so is the re-drag's, once it's released.
  const drop = await holdMoveOf(page, f.id);
  let reDrag: WriteHold | undefined;
  try {
    // F released on the Done list, where the write previews Done.
    await pickUpTargetCard(page, f);
    await hoverTo(page, await gapBeside(page, 'Todo'));
    await awaitDragContext(page, null, clocksMargin(tuning.popDelayMs));
    await hoverTo(page, await center(dragRegion(column(page, 'Done'))));
    await awaitDragContext(page, statusRegionKey('done'), clocksMargin(tuning.popInDelayMs));
    await release(page);
    expect((await drop.arrived()).request.body, 'the drop writes Done').toEqual({ status: 'done' });
    await expect(article(column(page, 'Done'), 'F')).toBeVisible();
    await expect(itemRow(page, f.id)).toHaveAttribute('data-pending', 'true');

    // Picked up again in the Done list, out to Board, and zoomed into A's section. At Board layer F's ghost is drawn
    // above A, so A's title lies in Todo's top band, where the drag doesn't pop in: it pops into Todo from the middle
    // band first.
    const todoKey = columnKeyOf(s.board, s.todo.id);
    await pickUpTargetCard(page, f);
    await awaitDragContext(page, statusRegionKey('done'));
    await hoverTo(page, await gapBeside(page, 'Done'));
    await awaitDragContext(page, null, clocksMargin(tuning.popDelayMs));
    await settleOnBandOf(page, dragRegion(column(page, 'Todo')), 'middle');
    await awaitDragContext(page, todoKey, clocksMargin(tuning.popInDelayMs));
    await zoomInto(page, a, todoKey, tuning);
    await expectCopies(page, f, itemRow(page, a.id), 'stub', true);

    // Released there. From just before the release, every frame draws F's row in A's section, as done.
    reDrag = await holdMoveOf(page, f.id);
    const frames = await recordRowFrames(page, f.id, a.id);
    await release(page);
    expect((await reDrag.arrived()).status, 'the re-drag is saved').toBe(200);
    await expectDoneLook(itemRow(page, a.id), [f], { F: true });

    // The drop's answer, now stale, then the re-drag's.
    await answerHeldMove(page, drop, f.id);
    await expect(itemRow(page, f.id)).toHaveAttribute('data-pending', 'true');
    await expectDoneLook(itemRow(page, a.id), [f], { F: true });
    await answerHeldMove(page, reDrag, f.id);
    await expect(itemRow(page, f.id)).not.toHaveAttribute('data-pending');
    const seen = await frames.stop();
    expect(seen.frames, 'the recorder sampled frames').toBeGreaterThan(0);
    expect(seen.seen, "every frame draws F's row in A's section").toBe(seen.frames);
    expect(seen.done, "F's row in A's section is drawn as done on every frame").toBe(seen.frames);
    await expectDoneLook(itemRow(page, a.id), [f], { F: true });
  } finally {
    await drop.dispose();
    await reDrag?.dispose();
  }
  expect(await fetchItem(request, f.id)).toMatchObject({ parentId: a.id, isAttached: 1, status: 'done' });
});
