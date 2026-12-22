import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import { placeOnBoard } from '../helpers/apiSurfaceState';
import {
  article,
  closeSheet,
  column,
  expectSheetClosed,
  itemPanel,
  itemRowButton,
  sheetHeading,
  unsortedGroup,
} from '../helpers/boardLocators';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import {
  expectEmptyWorkflow,
  seedActiveInDoing,
  seedEmptyWorkflowProject,
  seedStatusSetup,
} from '../helpers/itemStatusSetup';
import { settledLoads, settledWrites, successfulWrite, watchBoardLoads, watchWrites } from '../helpers/requestHarness';
import { fetchDefaultBoard, fetchItem, seedItem, seedWorkflowWithColumns } from '../helpers/seed';

// The Sheet's Tracking control and its add-child form's Quick option: what each writes, what the board shows once
// the answer lands, and where the Sheet offers the control.

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

// The Sheet of the Card or Stub row `opener` opens, once its heading names `title`.
async function openSheet(page: Page, opener: Locator, title: string) {
  await opener.click();
  await expect(sheetHeading(page, title)).toBeVisible();
  return itemPanel(page);
}

const trackingControl = (page: Page) => itemPanel(page).getByRole('combobox', { name: 'Tracking', exact: true });

test('ATT-10.15: the Sheet’s add-child form has a Quick option, off by default, that saves the new child as Quick', async ({
  page,
  request,
  projectSidebar,
}) => {
  const {
    project,
    phases: [w1],
  } = await seedWorkflowWithColumns(request, 'ATT-10.15', ['W1']);
  const p = await seedItem(request, { title: 'P', projectId: project.id, workphaseId: w1.id });
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'active', workphaseId: w1.id, isAttached: 0 });

  await projectSidebar.openBoard(project.name);
  const sheet = await openSheet(page, article(column(page, 'W1'), 'P'), 'P');
  const add = sheet
    .getByText(/^Children/)
    .locator('..')
    .getByRole('button', { name: '+ Add', exact: true });
  const quick = sheet.getByRole('checkbox', { name: 'Quick', exact: true });

  // Each child is added, the option as given, and read fresh: Attached to P, with no workphase.
  for (const [title, on, trackingMode] of [
    ['Quick child', true, 'quick'],
    ['Workflow child', false, 'workflow'],
  ] as const) {
    await add.click();
    await expect(sheet.getByPlaceholder('Child title...')).toBeVisible();
    await expect(quick, title).not.toBeChecked();
    await sheet.getByPlaceholder('Child title...').fill(title);
    if (on) await quick.check();
    const created = successfulWrite(page, 'POST', '/api/items');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    const child = await (await created).json();
    expect(await fetchItem(request, child.id), title).toMatchObject({
      title,
      parentId: p.id,
      isAttached: 1,
      workphaseId: null,
      trackingMode,
    });
    await expect(sheet.getByPlaceholder('Child title...')).toHaveCount(0);
  }
});

test('STAT-11.6: the Sheet’s Tracking control writes the item’s trackingMode alone, and the board shows the item where its new tracking places it', async ({
  page,
  request,
  projectSidebar,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-11.6');
  const x = await seedActiveInDoing(request, setup);
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    workphaseId: setup.doing.id,
    trackingMode: 'workflow',
    isAttached: 0,
  });

  await projectSidebar.openBoard(setup.p1.name);
  await openSheet(page, article(column(page, 'Doing'), 'X'), 'X');
  await expect(trackingControl(page)).toBeVisible();
  await expect(trackingControl(page)).toHaveValue('workflow');
  const writes = watchWrites(page);
  const loads = watchBoardLoads(page);
  const path = `/api/items/${x.id}`;
  const onePut = (trackingMode: string) => [
    { method: 'PUT', url: expect.stringMatching(new RegExp(`${path}$`)), body: { trackingMode } },
  ];

  // Set to Quick: one write, naming trackingMode alone. Once it lands, X is in Todo's column.
  let answer = successfulWrite(page, 'PUT', path);
  await trackingControl(page).selectOption('quick');
  await answer;
  expect(await settledWrites(page, writes)).toEqual(onePut('quick'));
  await expect(article(column(page, 'Todo'), 'X')).toBeVisible();
  await expect(article(column(page, 'Doing'), 'X')).toHaveCount(0);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', trackingMode: 'quick', workphaseId: null });

  // Set back to Workflow: the write names trackingMode alone, and X is Active in Todo.
  const mark = writes.length;
  answer = successfulWrite(page, 'PUT', path);
  await trackingControl(page).selectOption('workflow');
  await answer;
  expect((await settledWrites(page, writes)).slice(mark)).toEqual(onePut('workflow'));
  await expect(article(column(page, 'Todo'), 'X')).toBeVisible();
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    trackingMode: 'workflow',
    workphaseId: setup.todo.id,
  });
  // Neither change reloaded the board.
  expect(await settledLoads(page, loads)).toEqual([]);
});

test('STAT-11.7: a Tracking change the API refuses shows the API’s message in the Sheet', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { pe, we } = await seedEmptyWorkflowProject(request, 'STAT-11.7');
  await expectEmptyWorkflow(request, we.id);
  const { id: boardId } = await fetchDefaultBoard(request, we.id);
  const q = await seedItem(request, { title: 'Q', projectId: pe.id, status: 'active', trackingMode: 'quick' });
  expect(await fetchItem(request, q.id)).toMatchObject({ status: 'active', trackingMode: 'quick', isAttached: 0 });
  expect(await placeOnBoard(request, boardId, q.id)).toEqual(['noWorkphase']);

  await projectSidebar.openBoard(pe.name);
  const group = unsortedGroup(page, 'Active (no workphases)');
  const sheet = await openSheet(page, article(group, 'Q'), 'Q');
  const path = `/api/items/${q.id}`;
  const answered = page.waitForResponse(
    response => response.request().method() === 'PUT' && new URL(response.url()).pathname === path,
  );
  await trackingControl(page).selectOption('workflow');
  const answer = await answered;
  expect(answer.ok(), `PUT ${path} → ${answer.status()}`).toBe(false);
  const { error } = await answer.json();
  expect(error).toEqual(expect.any(String));
  expect(error.length).toBeGreaterThan(0);
  await expect(sheet.getByText(error, { exact: true })).toBeVisible();

  expect(await fetchItem(request, q.id)).toMatchObject({ trackingMode: 'quick' });
  expect(await placeOnBoard(request, boardId, q.id)).toEqual(['noWorkphase']);
  await expect(article(group, 'Q')).toBeVisible();
});

test('STAT-11.8: the Tracking control is shown for a Free item, and not for an Attached one', async ({
  page,
  request,
  projectSidebar,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-11.8');
  const p = await seedActiveInDoing(request, setup, 'P');
  const s = await seedItem(request, { title: 'S', parentId: p.id });
  expect(await fetchItem(request, p.id)).toMatchObject({
    status: 'active',
    workphaseId: setup.doing.id,
    isAttached: 0,
  });
  expect(await fetchItem(request, s.id)).toMatchObject({ parentId: p.id, isAttached: 1 });

  await projectSidebar.openBoard(setup.p1.name);
  await openSheet(page, article(column(page, 'Doing'), 'P'), 'P');
  await expect(trackingControl(page)).toBeVisible();
  await closeSheet(page);
  await expectSheetClosed(page);

  // S's Sheet is drawn from S's own read: its heading shows, and its Children section, drawn with the same read as
  // the control.
  const sheet = await openSheet(page, itemRowButton(page, s.id, 'S'), 'S');
  await expect(sheet.getByText(/^Children/)).toBeVisible();
  await expect(trackingControl(page)).toHaveCount(0);
});
