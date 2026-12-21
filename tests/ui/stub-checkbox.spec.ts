import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, moveItem, seedDoneItem, seedItem, type SeededItem } from '../helpers/seed';
import {
  article,
  column,
  dragOverlay,
  dragRegion,
  itemRow,
  itemRowButton,
  sheetHeading,
  stubBox,
  stubBoxOf,
  titlesIn,
} from '../helpers/boardLocators';
import {
  awaitDragContext,
  awaitPoppedOut,
  boxOf,
  cancel,
  center,
  dragMachine,
  hoverTo,
  paintedBoxOf,
  pickUp,
  release,
  seedDragTuning,
  POP_OUT_ONLY_NO_SNAP,
} from '../helpers/dragGesture';
import {
  checkAndAnswer,
  CHECKED_BOX,
  clickLockedBoxes,
  expectChecks,
  expectDoneLook,
  expectPressStartsNoDrag,
  expectSheetClosed,
  LOCKED_BOX,
  PAST_ACTIVATION,
  paintedItemIds,
  pickUpTargetCard,
  PLAIN_BOX,
  releaseMove,
  seedBoardFixture,
} from '../helpers/boardDragSurface';
import { gapBeside } from '../helpers/boardDragScenario';
import { settledLoads, watchBoardLoads } from '../helpers/requestHarness';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import type { ProjectSidebarPage } from '../pages/ProjectSidebarPage';
import { descendantsRegionKey } from '../../client/src/components/workflow/dragRegions';

// A Stub's checkbox (wiki item-attachment §12): what it shows, what a click on it sets, the box that can't be
// changed, and the box as a control. The box's look is open, so these read its checked and disabled states
// (`boardDragSurface.ts::expectBox`) and a row's done look by its attribute (`expectDoneLook`), never how either is
// drawn. A stored status is read through the API.

test.use({ viewport: BOARD_VIEWPORT });

// The ATT-13 cases' board: Card A, Active in Todo, with S, T and U, S with S1 and S2, S1 with S1a; Card K in the
// Backlog column with K1, K2 and K3; Card D in the Done column with D1, D2 and D3, D1 with D1a. The own statuses:
// Backlog for T, S1a, K1 and D1; Done for U, S2, K2 and D3; Active for every other Stub. A Stub made Done is created,
// then completed by a move, as a user completes one, and D's Stubs are made before D is completed, so each keeps the
// own status it's given.
async function seedCheckboxBoard(request: APIRequestContext, name: string) {
  const s = await seedBoardFixture(request, name);
  const stub = (title: string, parent: { id: string }, status: 'backlog' | 'active') =>
    seedItem(request, { title, parentId: parent.id, status });
  const doneStub = (title: string, parent: { id: string }) =>
    seedDoneItem(request, { title, parentId: parent.id, status: 'active' });
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const sStub = await stub('S', a, 'active');
  const t = await stub('T', a, 'backlog');
  const u = await doneStub('U', a);
  const s1 = await stub('S1', sStub, 'active');
  const s2 = await doneStub('S2', sStub);
  const s1a = await stub('S1a', s1, 'backlog');
  const k = await seedItem(request, { title: 'K', projectId: s.project.id });
  const k1 = await stub('K1', k, 'backlog');
  const k2 = await doneStub('K2', k);
  const k3 = await stub('K3', k, 'active');
  const d = await seedItem(request, { title: 'D', projectId: s.project.id });
  const d1 = await stub('D1', d, 'backlog');
  const d2 = await stub('D2', d, 'active');
  const d3 = await doneStub('D3', d);
  const d1a = await stub('D1a', d1, 'active');
  await moveItem(request, d.id, { status: 'done' });
  // Every item, in the order the Given's statuses are listed.
  const all = [a, sStub, t, u, s1, s2, s1a, k, k1, k2, k3, d, d1, d2, d3, d1a];
  return { ...s, a, s: sStub, t, u, s1, s2, s1a, k, k1, k2, k3, d, d1, d2, d3, d1a, all };
}
type CheckboxBoard = Awaited<ReturnType<typeof seedCheckboxBoard>>;

const ownStatus = async (request: APIRequestContext, item: { id: string }) =>
  (await fetchItem(request, item.id)).status;

// Given: every item's own status is as seeded (`seedCheckboxBoard`), each Card is in its column with its list
// expanded, and the board has drawn.
async function openCheckboxBoard(
  page: Page,
  request: APIRequestContext,
  b: CheckboxBoard,
  projectSidebar: ProjectSidebarPage,
  name: string,
) {
  expect(await Promise.all(b.all.map(item => ownStatus(request, item)))).toEqual([
    'active',
    'active',
    'backlog',
    'done',
    'active',
    'done',
    'backlog',
    'backlog',
    'backlog',
    'done',
    'active',
    'done',
    'backlog',
    'active',
    'done',
    'active',
  ]);
  await projectSidebar.openBoard(name);
  await expect(article(column(page, 'Todo'), 'A')).toBeVisible();
  await expect(article(column(page, 'Backlog'), 'K')).toBeVisible();
  await expect(article(column(page, 'Done'), 'D')).toBeVisible();
  expect(await paintedItemIds(itemRow(page, b.a.id))).toEqual([b.s.id, b.s1.id, b.s1a.id, b.s2.id, b.t.id, b.u.id]);
  expect(await paintedItemIds(itemRow(page, b.k.id))).toEqual([b.k1.id, b.k2.id, b.k3.id]);
  expect(await paintedItemIds(itemRow(page, b.d.id))).toEqual([b.d1.id, b.d1a.id, b.d2.id, b.d3.id]);
}

// How row `item` is drawn, for comparing two rows: its box's checked and disabled states, and its title's computed
// color, text decoration and opacity. Reads the input's states and the title's computed style.
async function drawnAs(page: Page, item: SeededItem) {
  const box = stubBoxOf(page, item);
  const title = itemRow(page, item.id).getByText(item.title, { exact: true });
  return {
    checked: await box.isChecked(),
    disabled: await box.isDisabled(),
    title: await title.evaluate(el => {
      const style = getComputedStyle(el);
      return { color: style.color, decoration: style.textDecorationLine, opacity: style.opacity };
    }),
  };
}

type Rect = { x: number; y: number; width: number; height: number };

// Each of `items`' rows' painted boxes on the board, by item id, for telling that no row moved. Reads
// `dragGesture.ts::paintedBoxOf`, so a row shifted by a transform reads as moved.
async function boardBoxes(page: Page, items: readonly SeededItem[]) {
  return Object.fromEntries(
    await Promise.all(items.map(async item => [item.id, await paintedBoxOf(itemRow(page, item.id))])),
  ) as Record<string, Rect>;
}

// Each of `items`' boxes in `after` is where `before` had it, within 1 px, so each row reads as in the same place.
function expectSameBoxes(before: Record<string, Rect>, after: Record<string, Rect>, items: readonly SeededItem[]) {
  for (const { id, title } of items) {
    for (const axis of ['x', 'y', 'width', 'height'] as const)
      expect(Math.abs(after[id][axis] - before[id][axis]), `${title}'s ${axis} is as before`).toBeLessThanOrEqual(1);
  }
}
// An item's activity entry, as the item read returns it.
type ActivityEntry = { id: string; content: string };

test('ATT-1.25: C set Done and back by its box draws C1 and C2 by it once each answer lands, with no reload', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Parent Write';
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'active' });
  const c1 = await seedItem(request, { title: 'C1', parentId: c.id, status: 'backlog' });
  const c2 = await seedDoneItem(request, { title: 'C2', parentId: c.id, status: 'active' });
  const storedC1 = await fetchItem(request, c1.id);
  const storedC2 = await fetchItem(request, c2.id);

  // Given: P Active in Todo, C's own status active, C1's backlog and C2's done; C1 drawn plain and C2 as done.
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  expect([storedC1.status, storedC2.status, await ownStatus(request, c)]).toEqual(['backlog', 'done', 'active']);
  await projectSidebar.openBoard(name);
  await expect(article(column(page, 'Todo'), 'P')).toBeVisible();
  await expectDoneLook(itemRow(page, p.id), [c, c1, c2], { C: false, C1: false, C2: true });
  const loads = watchBoardLoads(page);

  await checkAndAnswer(page, stubBoxOf(page, c), c.id);
  await expectDoneLook(itemRow(page, p.id), [c, c1, c2], { C: true, C1: true, C2: true });
  expect(await ownStatus(request, c)).toBe('done');

  await checkAndAnswer(page, stubBoxOf(page, c), c.id);
  await expectDoneLook(itemRow(page, p.id), [c, c1, c2], { C: false, C1: false, C2: true });
  expect(await ownStatus(request, c)).toBe('active');

  expect(await settledLoads(page, loads), 'no board reload after the writes or their answers').toEqual([]);
  expect(await fetchItem(request, c1.id)).toEqual(storedC1);
  expect(await fetchItem(request, c2.id)).toEqual(storedC2);
});

test('ATT-13.1: every Stub row has a box, checked when it reads Done, and a Backlog row and an Active one are drawn the same', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Shows';
  const b = await seedCheckboxBoard(request, name);
  await openCheckboxBoard(page, request, b, projectSidebar, name);

  // Every Stub row in a Card's list has one box.
  for (const card of [b.a, b.k, b.d]) {
    const rows = itemRow(page, card.id).locator('[data-item-id]');
    const count = await rows.count();
    for (let i = 0; i < count; i++) await expect(rows.nth(i).getByRole('checkbox')).toHaveCount(1);
  }
  await expectChecks(itemRow(page, b.a.id), [b.s, b.s1, b.s1a, b.s2, b.t, b.u], {
    S: PLAIN_BOX,
    S1: PLAIN_BOX,
    S1a: PLAIN_BOX,
    S2: CHECKED_BOX,
    T: PLAIN_BOX,
    U: CHECKED_BOX,
  });
  await expectChecks(itemRow(page, b.k.id), [b.k1, b.k2, b.k3], {
    K1: PLAIN_BOX,
    K2: CHECKED_BOX,
    K3: PLAIN_BOX,
  });
  // D's Stubs read Done through D, whatever their own status.
  await expectChecks(itemRow(page, b.d.id), [b.d1, b.d1a, b.d2, b.d3], {
    D1: LOCKED_BOX,
    D1a: LOCKED_BOX,
    D2: LOCKED_BOX,
    D3: LOCKED_BOX,
  });

  // Three pairs, each drawn alike: K1, which reads Backlog, and K3, which reads Active; S1a, its own Backlog, which
  // reads Active under Active S1, and S1; and K1 and S, which reads Active.
  expect(await drawnAs(page, b.k1)).toEqual(await drawnAs(page, b.k3));
  expect(await drawnAs(page, b.s1a)).toEqual(await drawnAs(page, b.s1));
  expect(await drawnAs(page, b.k1)).toEqual(await drawnAs(page, b.s));
});

test('ATT-13.2: under Active A, a click checks S and T to done, and a second unchecks them to active', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Under Active';
  const b = await seedCheckboxBoard(request, name);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const others = [b.a, b.s1, b.s1a, b.s2, b.u];
  const othersBefore = await Promise.all(others.map(item => ownStatus(request, item)));
  // No click changes another item's stored status: checked after each one.
  const expectOthersKept = async () =>
    expect(await Promise.all(others.map(item => ownStatus(request, item)))).toEqual(othersBefore);
  const card = itemRow(page, b.a.id);

  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  expect(await fetchItem(request, b.s.id)).toMatchObject({ status: 'done', effectiveStatus: 'done' });
  await expectChecks(card, [b.s], { S: CHECKED_BOX });
  await expectOthersKept();

  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  expect(await ownStatus(request, b.s)).toBe('active');
  await expectChecks(card, [b.s], { S: PLAIN_BOX });
  await expectOthersKept();

  // T's own backlog goes to done, and back to A's active, not the backlog it held.
  await checkAndAnswer(page, stubBoxOf(page, b.t), b.t.id);
  expect(await ownStatus(request, b.t)).toBe('done');
  await expectOthersKept();
  await checkAndAnswer(page, stubBoxOf(page, b.t), b.t.id);
  expect(await ownStatus(request, b.t)).toBe('active');
  await expectChecks(card, [b.t], { T: PLAIN_BOX });
  await expectOthersKept();
});

test('ATT-13.3: under Backlog K, unchecking K2 and K3 sets their own status to backlog, and K stays in Backlog', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Under Backlog';
  const b = await seedCheckboxBoard(request, name);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const card = itemRow(page, b.k.id);

  await checkAndAnswer(page, stubBoxOf(page, b.k2), b.k2.id);
  expect(await ownStatus(request, b.k2)).toBe('backlog');
  await expectChecks(card, [b.k2], { K2: PLAIN_BOX });
  expect(await drawnAs(page, b.k2)).toEqual(await drawnAs(page, b.k1));
  expect(await drawnAs(page, b.k2)).toEqual(await drawnAs(page, b.k3));

  // K3's own active goes to done, and back to K's backlog, not the active it held.
  await checkAndAnswer(page, stubBoxOf(page, b.k3), b.k3.id);
  expect(await ownStatus(request, b.k3)).toBe('done');
  await checkAndAnswer(page, stubBoxOf(page, b.k3), b.k3.id);
  expect(await ownStatus(request, b.k3)).toBe('backlog');

  await expect(article(column(page, 'Backlog'), 'K')).toBeVisible();
  expect(await ownStatus(request, b.k)).toBe('backlog');
});

test('ATT-13.4: checking and unchecking T leaves it where it is, and no row on the board moves', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Keeps Place';
  const b = await seedCheckboxBoard(request, name);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const order = [b.s.id, b.s1.id, b.s1a.id, b.s2.id, b.t.id, b.u.id];
  const placeOf = async () => {
    const { parentId, isAttached, position, positionScope, workphaseId } = await fetchItem(request, b.t.id);
    return { parentId, isAttached, position, positionScope, workphaseId };
  };
  const storedPlace = await placeOf();
  expect(storedPlace).toMatchObject({ parentId: b.a.id, positionScope: 'attached-siblings', workphaseId: null });
  const todoBefore = await titlesIn(column(page, 'Todo'));
  const others = b.all.filter(item => item.id !== b.t.id);
  const boxesBefore = await boardBoxes(page, others);

  for (const checked of [true, false]) {
    await checkAndAnswer(page, stubBoxOf(page, b.t), b.t.id);
    await expectChecks(itemRow(page, b.a.id), [b.t], { T: checked ? CHECKED_BOX : PLAIN_BOX });
    expect(await paintedItemIds(itemRow(page, b.a.id))).toEqual(order);
    expect(await placeOf()).toEqual(storedPlace);
    expect(await titlesIn(column(page, 'Todo'))).toEqual(todoBefore);
    expectSameBoxes(boxesBefore, await boardBoxes(page, others), others);
  }
});

test('ATT-13.5: a check sets S’s completedAt and an uncheck clears it, each with an activity entry, and S’s descendants are untouched', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Completion';
  const b = await seedCheckboxBoard(request, name);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const below = [b.s1, b.s1a, b.s2];
  const belowBefore = await Promise.all(below.map(item => fetchItem(request, item.id)));
  const rowOf = ({ status, completedAt, updatedAt, activity }: Awaited<ReturnType<typeof fetchItem>>) => ({
    status,
    completedAt,
    updatedAt,
    activity,
  });
  const entriesOf = async () => (await fetchItem(request, b.s.id)).activity as ActivityEntry[];
  const known = await entriesOf();
  expect((await fetchItem(request, b.s.id)).completedAt).toBeNull();

  // The server stamps by its own clock, which runs apart from this one, so 50 ms of skew is allowed on either side.
  const SKEW_MS = 50;
  const before = Date.now();
  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  const after = Date.now();
  const checked = await fetchItem(request, b.s.id);
  expect(checked.completedAt).toEqual(expect.any(Number));
  expect(checked.completedAt).toBeGreaterThanOrEqual(before - SKEW_MS);
  expect(checked.completedAt).toBeLessThanOrEqual(after + SKEW_MS);
  const toDone = (checked.activity as ActivityEntry[]).filter(entry => !known.some(seen => seen.id === entry.id));
  expect(toDone).toHaveLength(1);
  expect(toDone[0].content).toMatch(/active.*done/);

  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  const unchecked = await fetchItem(request, b.s.id);
  expect(unchecked.completedAt).toBeNull();
  const toActive = (unchecked.activity as ActivityEntry[]).filter(
    entry => !known.some(seen => seen.id === entry.id) && !toDone.some(seen => seen.id === entry.id),
  );
  expect(toActive).toHaveLength(1);
  expect(toActive[0].content).toMatch(/done.*active/);

  const belowAfter = await Promise.all(below.map(item => fetchItem(request, item.id)));
  expect(belowAfter.map(rowOf)).toEqual(belowBefore.map(rowOf));
});

test('ATT-13.6: checking S checks S1, S1a and S2 so their boxes can’t be changed, until S is unchecked', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Descendants';
  const b = await seedCheckboxBoard(request, name);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const card = itemRow(page, b.a.id);
  const below = [b.s1, b.s1a, b.s2];
  const storedBelow = await Promise.all(below.map(item => ownStatus(request, item)));

  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  await expectChecks(card, below, { S1: LOCKED_BOX, S1a: LOCKED_BOX, S2: LOCKED_BOX });

  // A click on each box that can't be changed sends no write, opens no Sheet, and leaves it checked.
  await clickLockedBoxes(
    page,
    below.map(item => stubBoxOf(page, item)),
  );
  await expectChecks(card, below, { S1: LOCKED_BOX, S1a: LOCKED_BOX, S2: LOCKED_BOX });
  expect(await Promise.all(below.map(item => ownStatus(request, item)))).toEqual(storedBelow);

  // Unchecked, S1 and S1a read Active again, and S2 Done by its own status. Each box can be changed.
  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  await expectChecks(card, below, { S1: PLAIN_BOX, S1a: PLAIN_BOX, S2: CHECKED_BOX });
  await checkAndAnswer(page, stubBoxOf(page, b.s1), b.s1.id);
  expect(await ownStatus(request, b.s1)).toBe('done');
});

test('ATT-13.7: under Done D every box is checked and can’t be changed, until D is dropped Active in a workphase column', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Under Done';
  const b = await seedCheckboxBoard(request, name);
  const tuning = await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const rows = [b.d1, b.d1a, b.d2, b.d3];
  const card = () => itemRow(page, b.d.id);
  const allLocked = { D1: LOCKED_BOX, D1a: LOCKED_BOX, D2: LOCKED_BOX, D3: LOCKED_BOX };
  await expectChecks(card(), rows, allLocked);
  const stored = await Promise.all([b.d, ...rows].map(item => ownStatus(request, item)));

  await clickLockedBoxes(
    page,
    rows.map(item => stubBoxOf(page, item)),
  );
  expect(await Promise.all([b.d, ...rows].map(item => ownStatus(request, item)))).toEqual(stored);
  await expectChecks(card(), rows, allLocked);

  // D is carried out of the Done column and dropped in In Progress's middle band, where it ends Active.
  await pickUpTargetCard(page, b.d);
  await hoverTo(page, await gapBeside(page, 'Done'));
  await awaitPoppedOut(page, tuning);
  await hoverTo(page, await center(dragRegion(column(page, 'In Progress'))));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');
  await releaseMove(page, b.d.id);
  await expect(article(column(page, 'In Progress'), 'D')).toBeVisible();
  await expect(card()).not.toHaveAttribute('data-pending');
  expect(await fetchItem(request, b.d.id)).toMatchObject({ status: 'active', workphaseId: b.doing.id });

  await expectChecks(card(), rows, { D1: PLAIN_BOX, D1a: PLAIN_BOX, D2: PLAIN_BOX, D3: CHECKED_BOX });
  await checkAndAnswer(page, stubBoxOf(page, b.d2), b.d2.id);
  expect(await ownStatus(request, b.d2)).toBe('done');
});

test('ATT-13.8: a press on S’s box starts no drag and a click opens no Sheet, where the rest of S’s row does both', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Box Control';
  const b = await seedCheckboxBoard(request, name);
  await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await openCheckboxBoard(page, request, b, projectSidebar, name);
  const order = await paintedItemIds(itemRow(page, b.a.id));
  const todoBefore = await titlesIn(column(page, 'Todo'));
  const boxesBefore = await boardBoxes(page, b.all);

  // A press on the box that moves well past the distance that starts a drag anywhere else starts none, of S or of A,
  // and no row moves.
  await expectPressStartsNoDrag(page, stubBoxOf(page, b.s));
  expect(await paintedItemIds(itemRow(page, b.a.id))).toEqual(order);
  expect(await titlesIn(column(page, 'Todo'))).toEqual(todoBefore);
  expectSameBoxes(boxesBefore, await boardBoxes(page, b.all), b.all);
  // The case says nothing of where the press ends. It's let go below A, outside its Card: a press let go inside the
  // Card ends in a click on the Card, which opens the Card's Sheet.
  const cardA = await boxOf(itemRow(page, b.a.id));
  await hoverTo(page, { x: cardA.x + cardA.width / 2, y: cardA.y + cardA.height + 40 });
  await release(page);
  await expectSheetClosed(page);

  // A click on the box opens neither S's Sheet nor A's, and sets S's status.
  await checkAndAnswer(page, stubBoxOf(page, b.s), b.s.id);
  await expectSheetClosed(page);
  expect(await ownStatus(request, b.s)).toBe('done');

  // The same press on the rest of S's row starts S's drag, at A's Descendants layer. `pickUp`'s own short move starts
  // it; the press is then moved as far as the box's was.
  const rowStart = await pickUp(page, itemRowButton(page, b.s.id, 'S'));
  await hoverTo(page, { x: rowStart.x + PAST_ACTIVATION.x, y: rowStart.y + PAST_ACTIVATION.y });
  await awaitDragContext(page, descendantsRegionKey(b.a.id));
  await expect(dragOverlay(page)).toHaveAttribute('data-drag-overlay-form', 'stub');
  await expect(stubBox(dragOverlay(page), 'S')).toHaveCount(1);
  await cancel(page);

  // A click on the rest of S's row opens S's Sheet.
  await itemRowButton(page, b.s.id, 'S').click();
  await expect(sheetHeading(page, 'S')).toBeVisible();
  await expect(sheetHeading(page, 'A')).toHaveCount(0);
});
