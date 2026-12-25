import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import {
  addWorkphases,
  awaitClockPast,
  deleteColumn,
  deleteWorkphase,
  entriesSince,
  expectStamp,
  fetchItem,
  fetchStatus,
  moveItem,
  seedDoneItem,
  seedItem,
  updateColumn,
  type ActivityEntry,
  type SeededItem,
} from '../helpers/seed';
import {
  article,
  column,
  dragOverlay,
  dragRegion,
  expectSheetClosed,
  itemRow,
  sheetHeading,
  stubBoxOf,
  titlesIn,
  unsortedGroup,
} from '../helpers/boardLocators';
import {
  boxOf,
  cancel,
  dragMachine,
  hoverTo,
  release,
  seedDragTuning,
  POP_OUT_ONLY_NO_SNAP,
} from '../helpers/dragGesture';
import {
  paintedItemIds,
  pickUpTargetCard,
  seedMergedFirstColumnBoard,
  setSectionExpanded,
} from '../helpers/boardDragSurface';
import {
  boardBoxes,
  expectBoxesIn,
  checkAndAnswer,
  CHECKED_BOX,
  clickLockedBoxes,
  expectBox,
  expectChecks,
  expectPressStartsNoDrag,
  expectSameBoxes,
  LOCKED_BOX,
  PAST_ACTIVATION,
  PLAIN_BOX,
} from '../helpers/checkboxSurface';
import { seedEmptyWorkflowProject, seedWorkflowItemWithNoWorkphase } from '../helpers/itemStatusSetup';
import { settledLoads, watchBoardLoads } from '../helpers/requestHarness';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import type { ProjectSidebarPage } from '../pages/ProjectSidebarPage';
import { subrowRegionKey } from '../../client/src/components/workflow/dragRegions';

// A Card's checkbox (wiki item-attachment §12, wiki boards-columns-unsorted §3): which Cards draw one, what a click on
// it sets and where the Card goes, what the write records, the Card's Stubs drawn by it, and the box as a control.
// These read the box's checked and disabled states (`checkboxSurface.ts::expectBox`), a Stub row's done look by its
// attribute (`expectDoneLook`), and the Cards' order as drawn (`boardLocators.ts::titlesIn`). A stored status is read
// through the API.

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

const QUICK = { trackingMode: 'quick' } as const;

// The ATT-14 board: workphases Todo, Doing and Review; merged column A over Todo and Doing, drawn as "Todo – Doing",
// and column B over Review. Q, a Free Active item saved as Quick, with Stubs Q1 (own status active), Q2 (done) and
// Q1a (backlog, under Q1); K, a Free Backlog item saved as Quick; D, a Free Done item saved as Quick, with Stub D1
// (active); and, saved as Workflow, W Active in Doing, R Active in Review, WB in Backlog and WD Done, completed after
// D. A Stub made Done is created, then completed by a move, and D1 is made before D is completed, so each keeps the
// own status it's given. Q is created before W, so A draws Q first.
async function seedCardBoxBoard(request: APIRequestContext, name: string) {
  const s = await seedMergedFirstColumnBoard(request, name);
  const at = { projectId: s.project.id };
  const q = await seedItem(request, { title: 'Q', ...at, ...QUICK, status: 'active' });
  const q1 = await seedItem(request, { title: 'Q1', parentId: q.id, status: 'active' });
  const q2 = await seedDoneItem(request, { title: 'Q2', parentId: q.id, status: 'active' });
  const q1a = await seedItem(request, { title: 'Q1a', parentId: q1.id, status: 'backlog' });
  const w = await seedItem(request, { title: 'W', ...at, workphaseId: s.doing.id });
  const k = await seedItem(request, { title: 'K', ...at, ...QUICK });
  const r = await seedItem(request, { title: 'R', ...at, workphaseId: s.review.id });
  const wb = await seedItem(request, { title: 'WB', ...at });
  const d = await seedItem(request, { title: 'D', ...at, ...QUICK });
  const d1 = await seedItem(request, { title: 'D1', parentId: d.id, status: 'active' });
  const { completedAt } = await moveItem(request, d.id, { status: 'done' });
  await awaitClockPast(completedAt);
  const wd = await seedDoneItem(request, { title: 'WD', ...at });
  const cards = { q, k, d, w, r, wb, wd };
  const stubs = { q1, q2, q1a, d1 };
  return { ...s, ...cards, ...stubs, cards: Object.values(cards), stubs: Object.values(stubs) };
}
type CardBoxBoard = Awaited<ReturnType<typeof seedCardBoxBoard>>;

// Given: each item as `seedCardBoxBoard` made it, read through the API, then the board drawn with each Card in its
// column, A reading Q, W, the Done column WD, D, and Q's and D's lists of Stubs expanded.
async function openCardBoxBoard(
  page: Page,
  request: APIRequestContext,
  b: CardBoxBoard,
  projectSidebar: ProjectSidebarPage,
  name: string,
) {
  const given: [SeededItem, Record<string, unknown>][] = [
    [b.q, { status: 'active', trackingMode: 'quick', workphaseId: null, parentId: null }],
    [b.k, { status: 'backlog', trackingMode: 'quick', parentId: null }],
    [b.d, { status: 'done', trackingMode: 'quick', parentId: null }],
    [b.w, { status: 'active', trackingMode: 'workflow', workphaseId: b.doing.id }],
    [b.r, { status: 'active', trackingMode: 'workflow', workphaseId: b.review.id }],
    [b.wb, { status: 'backlog', trackingMode: 'workflow', parentId: null }],
    [b.wd, { status: 'done', trackingMode: 'workflow', parentId: null }],
    [b.q1, { status: 'active', parentId: b.q.id, isAttached: 1 }],
    [b.q2, { status: 'done', parentId: b.q.id, isAttached: 1 }],
    [b.q1a, { status: 'backlog', parentId: b.q1.id, isAttached: 1 }],
    [b.d1, { status: 'active', parentId: b.d.id, isAttached: 1 }],
  ];
  for (const [item, fields] of given) expect(await fetchItem(request, item.id), item.title).toMatchObject(fields);
  await projectSidebar.openBoard(name);
  await expectDrawnIn(page, b);
}

// The board as the Given draws it: A reads Q, W, B reads R, the Backlog column K, WB and the Done column WD, D, with
// Q's and D's lists of Stubs expanded.
async function expectDrawnIn(page: Page, b: CardBoxBoard) {
  await expect.poll(() => titlesIn(colA(page))).toEqual(['Q', 'W']);
  expect(await titlesIn(column(page, 'Review'))).toEqual(['R']);
  expect(await titlesIn(column(page, 'Backlog'))).toEqual(['K', 'WB']);
  expect(await titlesIn(column(page, 'Done'))).toEqual(['WD', 'D']);
  await setSectionExpanded(itemRow(page, b.q.id), true);
  await setSectionExpanded(itemRow(page, b.d.id), true);
  expect(await paintedItemIds(itemRow(page, b.q.id))).toEqual([b.q1.id, b.q1a.id, b.q2.id]);
  expect(await paintedItemIds(itemRow(page, b.d.id))).toEqual([b.d1.id]);
}

const colA = (page: Page) => column(page, 'Todo – Doing');

// Card `card`'s own box, in its live row (`boardLocators.ts::stubBoxOf`, by the Card's title).
const cardBox = (page: Page, card: SeededItem) => stubBoxOf(page, card);

// Each Stub row in `card`'s row has one box of its own.
async function expectOneBoxPerStubRow(page: Page, card: SeededItem) {
  const rows = itemRow(page, card.id).locator('[data-item-id]');
  const count = await rows.count();
  for (let i = 0; i < count; i++) await expect(rows.nth(i).getByRole('checkbox')).toHaveCount(1);
}

// The checked and disabled states of `box`, for telling that two boxes are drawn the same. Reads the input's states.
async function boxStates(box: Locator) {
  return { checked: await box.isChecked(), disabled: await box.isDisabled() };
}

test('ATT-14.1: a Card saved as Quick has a box in any status, checked when the Card is drawn as Done, and a Card saved as Workflow has none', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Shows';
  const b = await seedCardBoxBoard(request, name);
  await openCardBoxBoard(page, request, b, projectSidebar, name);

  await expectBox(cardBox(page, b.q), PLAIN_BOX, 'Q');
  await expectBox(cardBox(page, b.k), PLAIN_BOX, 'K');
  await expectBox(cardBox(page, b.d), CHECKED_BOX, 'D');
  // K reads Backlog and Q Active, and their boxes are drawn the same.
  expect(await boxStates(cardBox(page, b.k))).toEqual(await boxStates(cardBox(page, b.q)));
  for (const card of [b.w, b.r, b.wb, b.wd]) await expectBoxesIn(page, card.id, 0, card.title);
  // Q's row holds its box and its three Stubs' boxes, D's its box and D1's, and each Stub row one box of its own.
  await expectBoxesIn(page, b.q.id, 4);
  await expectBoxesIn(page, b.d.id, 2);
  await expectOneBoxPerStubRow(page, b.q);
  await expectOneBoxPerStubRow(page, b.d);

  // A expanded: Q, in the Todo sub-row, has its box, and W, in the Doing sub-row, has none.
  await updateColumn(request, b.a.id, { displayMode: 'expanded' });
  await projectSidebar.openBoard(name);
  const todoRow = dragRegion(page, subrowRegionKey(b.a.id, b.todo.id));
  const doingRow = dragRegion(page, subrowRegionKey(b.a.id, b.doing.id));
  await expect(article(todoRow, 'Q')).toBeVisible();
  await expect(article(doingRow, 'W')).toBeVisible();
  await expectBox(cardBox(page, b.q), PLAIN_BOX, 'Q');
  await expectBoxesIn(page, b.w.id, 0);
});

test('ATT-14.2: a Card’s box follows its saved choice in Unsorted and on a board whose workflow has no workphase, and a change to the workflow’s workphases changes no box', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Unsorted';
  const b = await seedCardBoxBoard(request, name);
  await openCardBoxBoard(page, request, b, projectSidebar, name);

  // A deleted, so no column covers Todo or Doing.
  await deleteColumn(request, b.a.id);
  await projectSidebar.openBoard(name);
  await expect(article(unsortedGroup(page, 'Todo'), 'Q')).toBeVisible();
  await expect(article(unsortedGroup(page, 'Doing'), 'W')).toBeVisible();
  await expectBox(cardBox(page, b.q), PLAIN_BOX, 'Q');
  await expectBoxesIn(page, b.w.id, 0);

  // A workflow with no workphase.
  const { pe, we } = await seedEmptyWorkflowProject(request, `${name} E`);
  const qe = await seedItem(request, { title: 'QE', projectId: pe.id, status: 'active', ...QUICK });
  const xe = await seedWorkflowItemWithNoWorkphase(request, we.id, { title: 'XE', projectId: pe.id, status: 'active' });
  const ke = await seedItem(request, { title: 'KE', projectId: pe.id, ...QUICK });
  const de = await seedDoneItem(request, { title: 'DE', projectId: pe.id, ...QUICK });
  // Given: WE has no workphase, QE and XE are Active with none, QE saved as Quick and XE as Workflow, and KE and DE
  // are saved as Quick.
  expect(await fetchItem(request, qe.id)).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'quick' });
  expect(xe).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'workflow' });
  expect(await fetchItem(request, ke.id)).toMatchObject({ status: 'backlog', trackingMode: 'quick' });
  expect(await fetchItem(request, de.id)).toMatchObject({ status: 'done', trackingMode: 'quick' });

  const expectBoxes = async (what: string) => {
    await expectBox(cardBox(page, qe), PLAIN_BOX, `${what}: QE`);
    await expectBox(cardBox(page, ke), PLAIN_BOX, `${what}: KE`);
    await expectBox(cardBox(page, de), CHECKED_BOX, `${what}: DE`);
    await expectBoxesIn(page, xe.id, 0, `${what}: XE`);
  };
  await projectSidebar.openBoard(pe.name);
  const noWorkphases = unsortedGroup(page, 'Active (no workphases)');
  await expect(article(noWorkphases, 'QE')).toBeVisible();
  await expect(article(noWorkphases, 'XE')).toBeVisible();
  await expect(article(column(page, 'Backlog'), 'KE')).toBeVisible();
  await expect(article(column(page, 'Done'), 'DE')).toBeVisible();
  await expectBoxes('no workphase');

  // Wherever the board shows them once WE has a workphase, and once it has none again.
  const [next] = await addWorkphases(request, we.id, ['Next']);
  await projectSidebar.openBoard(pe.name);
  await expect(article(unsortedGroup(page, 'Next'), 'QE')).toBeVisible();
  await expectBoxes('with Next');
  await deleteWorkphase(request, next.id);
  await projectSidebar.openBoard(pe.name);
  await expect(article(noWorkphases, 'QE')).toBeVisible();
  await expectBoxes('Next deleted');
});

test('ATT-14.3: checking a Card’s box sets its item Done, from Active or from Backlog, and the Card goes first in the Done column', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Check';
  const b = await seedCardBoxBoard(request, name);
  await openCardBoxBoard(page, request, b, projectSidebar, name);
  const others = [...b.cards, ...b.stubs];
  const statusesOf = (items: SeededItem[]) => Promise.all(items.map(item => fetchStatus(request, item.id)));

  const notQ = others.filter(item => item !== b.q);
  const notQBefore = await statusesOf(notQ);
  await checkAndAnswer(page, cardBox(page, b.q), b.q.id);
  expect(await fetchItem(request, b.q.id)).toMatchObject({ status: 'done', trackingMode: 'quick', position: null });
  expect(await titlesIn(column(page, 'Done'))).toEqual(['Q', 'WD', 'D']);
  await expectBox(cardBox(page, b.q), CHECKED_BOX, 'Q');
  expect(await statusesOf(notQ)).toEqual(notQBefore);

  const notK = others.filter(item => item !== b.q && item !== b.k);
  const notKBefore = await statusesOf(notK);
  await checkAndAnswer(page, cardBox(page, b.k), b.k.id);
  expect(await fetchItem(request, b.k.id)).toMatchObject({ status: 'done', trackingMode: 'quick', position: null });
  expect(await titlesIn(column(page, 'Done'))).toEqual(['K', 'Q', 'WD', 'D']);
  await expectBox(cardBox(page, b.k), CHECKED_BOX, 'K');
  expect(await statusesOf(notK)).toEqual(notKBefore);
  expect(await fetchStatus(request, b.q.id)).toBe('done');
});

test('ATT-14.4: unchecking a Card’s box sets its item Active, never Backlog, and the Card is drawn last where the first workphase’s items are', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Uncheck';
  const b = await seedCardBoxBoard(request, name);
  await openCardBoxBoard(page, request, b, projectSidebar, name);
  // The Free Backlog and Active items of WF's order besides D, and their positions.
  const ordered = [b.q, b.k, b.w, b.r, b.wb];
  const positionsBesides = async (item: SeededItem) =>
    Promise.all(
      ordered.filter(other => other !== item).map(async other => (await fetchItem(request, other.id)).position),
    );

  await checkAndAnswer(page, cardBox(page, b.d), b.d.id);
  const readD = await fetchItem(request, b.d.id);
  expect(readD).toMatchObject({ status: 'active', trackingMode: 'quick', workphaseId: null });
  for (const position of await positionsBesides(b.d)) expect(readD.position).toBeGreaterThan(position);
  expect(await titlesIn(colA(page))).toEqual(['Q', 'W', 'D']);
  await expectBox(cardBox(page, b.d), PLAIN_BOX, 'D');

  // K, Backlog, checked and then unchecked: Active, not Backlog.
  await checkAndAnswer(page, cardBox(page, b.k), b.k.id);
  await checkAndAnswer(page, cardBox(page, b.k), b.k.id);
  expect(await fetchItem(request, b.k.id)).toMatchObject({
    status: 'active',
    trackingMode: 'quick',
    workphaseId: null,
  });
  expect(await titlesIn(colA(page))).toEqual(['Q', 'W', 'D', 'K']);
  await expectBox(cardBox(page, b.k), PLAIN_BOX, 'K');

  await updateColumn(request, b.a.id, { displayMode: 'expanded' });
  await projectSidebar.openBoard(name);
  const todoRow = dragRegion(page, subrowRegionKey(b.a.id, b.todo.id));
  await expect(article(todoRow, 'Q')).toBeVisible();
  expect((await titlesIn(todoRow)).slice(-2)).toEqual(['D', 'K']);
});

test('ATT-14.5: a check sets or clears the Card’s completedAt and records an activity entry, as any status write does', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Completion';
  const b = await seedCardBoxBoard(request, name);
  await openCardBoxBoard(page, request, b, projectSidebar, name);
  const below = [b.q1, b.q1a, b.q2];
  const rowOf = ({ status, completedAt, updatedAt, activity }: Awaited<ReturnType<typeof fetchItem>>) => ({
    status,
    completedAt,
    updatedAt,
    activity,
  });
  const belowBefore = await Promise.all(below.map(item => fetchItem(request, item.id)));
  const known = (await fetchItem(request, b.q.id)).activity as ActivityEntry[];
  expect((await fetchItem(request, b.q.id)).completedAt).toBeNull();

  // The stamp is read against the click's window (`seed.ts::expectStamp`).
  const before = Date.now();
  await checkAndAnswer(page, cardBox(page, b.q), b.q.id);
  const after = Date.now();
  expectStamp((await fetchItem(request, b.q.id)).completedAt, { before, after });
  const toDone = await entriesSince(request, b.q.id, known);
  expect(toDone).toHaveLength(1);
  expect(toDone[0].content).toMatch(/active.*done/);

  await checkAndAnswer(page, cardBox(page, b.q), b.q.id);
  expect((await fetchItem(request, b.q.id)).completedAt).toBeNull();
  const toActive = await entriesSince(request, b.q.id, [...known, ...toDone]);
  expect(toActive).toHaveLength(1);
  expect(toActive[0].content).toMatch(/done.*active/);

  const belowAfter = await Promise.all(below.map(item => fetchItem(request, item.id)));
  expect(belowAfter.map(rowOf)).toEqual(belowBefore.map(rowOf));
});

test('ATT-14.6: checking a Card’s box draws its Stubs checked, with boxes that can’t be changed, and unchecking draws a Stub that isn’t Done on its own unchecked', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Stubs';
  const b = await seedCardBoxBoard(request, name);
  await openCardBoxBoard(page, request, b, projectSidebar, name);
  const below = [b.q1, b.q1a, b.q2];
  const storedBelow = await Promise.all(below.map(item => fetchStatus(request, item.id)));
  const card = () => itemRow(page, b.q.id);

  await checkAndAnswer(page, cardBox(page, b.q), b.q.id);
  await expectChecks(card(), below, { Q1: LOCKED_BOX, Q1a: LOCKED_BOX, Q2: LOCKED_BOX });
  // A click on each box that can't be changed sends no write, opens no Sheet, and leaves it checked.
  await clickLockedBoxes(
    page,
    below.map(item => stubBoxOf(page, item)),
  );
  await expectChecks(card(), below, { Q1: LOCKED_BOX, Q1a: LOCKED_BOX, Q2: LOCKED_BOX });
  expect(await Promise.all(below.map(item => fetchStatus(request, item.id)))).toEqual(storedBelow);
  await expectBox(cardBox(page, b.q), CHECKED_BOX, 'Q');

  await checkAndAnswer(page, cardBox(page, b.q), b.q.id);
  await expectChecks(card(), below, { Q1: PLAIN_BOX, Q1a: PLAIN_BOX, Q2: CHECKED_BOX });
  await checkAndAnswer(page, stubBoxOf(page, b.q1), b.q1.id);
  expect(await fetchStatus(request, b.q1.id)).toBe('done');

  // Under Done D, D1's box is checked and can't be changed, and D's own box can.
  await expectChecks(itemRow(page, b.d.id), [b.d1], { D1: LOCKED_BOX });
  await expectBox(cardBox(page, b.d), CHECKED_BOX, 'D');
});

test('ATT-14.7: a Card’s box is a control: a press on it starts no drag of the Card, and a click on it opens no Sheet', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Control';
  const b = await seedCardBoxBoard(request, name);
  await seedDragTuning(page, POP_OUT_ONLY_NO_SNAP);
  await openCardBoxBoard(page, request, b, projectSidebar, name);

  // A press on each box that moves well past the distance that starts a drag anywhere else starts none, and no row
  // moves. The case says nothing of where the press ends: it's let go below the Card, outside it, where it ends in no
  // click on the Card.
  const rows = [...b.cards, ...b.stubs];
  const boxesBefore = await boardBoxes(page, rows);
  for (const card of [b.q, b.k, b.d]) {
    await expectPressStartsNoDrag(page, cardBox(page, card));
    expectSameBoxes(boxesBefore, await boardBoxes(page, rows), rows);
    const box = await boxOf(itemRow(page, card.id));
    await hoverTo(page, { x: box.x + box.width / 2, y: box.y + box.height + 40 });
    await release(page);
    await expectSheetClosed(page);
  }

  // A click on Q's box opens no Sheet, and sets Q's status.
  await checkAndAnswer(page, cardBox(page, b.q), b.q.id);
  await expectSheetClosed(page);
  expect(await fetchStatus(request, b.q.id)).toBe('done');

  // The same press on the rest of Q's Card, its title, starts Q's drag.
  const start = await pickUpTargetCard(page, b.q);
  await hoverTo(page, { x: start.x + PAST_ACTIVATION.x, y: start.y + PAST_ACTIVATION.y });
  await expect(dragMachine(page)).toHaveCount(1);
  await expect(dragOverlay(page)).toHaveCount(1);
  await cancel(page);

  // A click on the rest of Q's Card opens Q's Sheet.
  await itemRow(page, b.q.id).getByText('Q', { exact: true }).click();
  await expect(sheetHeading(page, 'Q')).toBeVisible();
});

test('ATT-1.28: a Card’s status write by its checkbox shows on its Stubs when its answer lands, with no reload', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Card Box Stub Look';
  const s = await seedMergedFirstColumnBoard(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, status: 'active', ...QUICK });
  const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'active' });
  const c2 = await seedDoneItem(request, { title: 'C2', parentId: p.id, status: 'active' });
  const c1 = await seedItem(request, { title: 'C1', parentId: c.id, status: 'backlog' });
  const stored = await Promise.all([c, c1, c2].map(item => fetchItem(request, item.id)));

  // Given: P is Free, Active, saved as Quick with no workphase, in A, where the board shows Todo's items; C's own
  // status is active, C1's backlog and C2's done.
  expect(await fetchItem(request, p.id)).toMatchObject({
    status: 'active',
    trackingMode: 'quick',
    workphaseId: null,
    parentId: null,
  });
  expect(stored.map(item => item.status)).toEqual(['active', 'backlog', 'done']);
  // C and C2 are attached to P, and C1 to C.
  expect(stored.map(item => [item.parentId, item.isAttached])).toEqual([
    [p.id, 1],
    [c.id, 1],
    [p.id, 1],
  ]);
  await projectSidebar.openBoard(name);
  await expect(article(colA(page), 'P')).toBeVisible();
  await setSectionExpanded(itemRow(page, p.id), true);
  const rows = [c, c1, c2];
  await expectChecks(itemRow(page, p.id), rows, { C: PLAIN_BOX, C1: PLAIN_BOX, C2: CHECKED_BOX });
  const loads = watchBoardLoads(page);

  await checkAndAnswer(page, cardBox(page, p), p.id);
  await expectChecks(itemRow(page, p.id), rows, { C: LOCKED_BOX, C1: LOCKED_BOX, C2: LOCKED_BOX });
  expect(await fetchStatus(request, p.id)).toBe('done');

  await checkAndAnswer(page, cardBox(page, p), p.id);
  await expectChecks(itemRow(page, p.id), rows, { C: PLAIN_BOX, C1: PLAIN_BOX, C2: CHECKED_BOX });
  expect(await fetchStatus(request, p.id)).toBe('active');

  expect(await settledLoads(page, loads), 'no board reload after the writes or their answers').toEqual([]);
  expect(await Promise.all([c, c1, c2].map(item => fetchItem(request, item.id)))).toEqual(stored);
});
