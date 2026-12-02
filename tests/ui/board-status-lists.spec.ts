import type { Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson, readBoardItems } from '../helpers/apiSurfaceState';
import { article, column, itemRow, titlesIn } from '../helpers/boardLocators';
import {
  addWorkphases,
  deleteColumn,
  fetchDefaultBoard,
  fetchItem,
  pinItemPosition,
  reorderColumns,
  seedBareWorkflow,
  seedColumn,
  seedDoneItem,
  seedItem,
  seedProject,
  seedUnknownWorkphaseItem,
  seedWorkflowWithColumns,
  updateColumn,
} from '../helpers/seed';

// The board's own Backlog and Done lists (wiki boards-columns-unsorted §3b), and where a board places each item
// (wiki boards-columns-unsorted §3). The lists add two columns to every board, which a window of the default width would scroll out of view.
test.use({ viewport: { width: 1900, height: 720 } });

test.beforeAll(async () => {
  await resetAndSeedDb();
});

// The aria-labels of the board's column groups, left to right, as the screen draws them. Unsorted is left out: it's
// the bucket for workphases no column covers, drawn after the Done list, and not one of the board's columns.
const columnOrderOf = async (page: Page) =>
  (await page.locator('main [role="group"]').evaluateAll(els => els.map(e => e.getAttribute('aria-label')))).filter(
    label => label !== 'Unsorted',
  );

test('BCU-1.11: a board places each item by its status first, then how it is tracked, then its workphase', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'BCU-1.11 Placement';
  const { project, workflow } = await seedBareWorkflow(request, name);
  const [todo, doing] = await addWorkphases(request, workflow.id, ['Todo', 'Doing', 'Review']);
  await seedColumn(request, workflow.id, todo.id);
  await seedColumn(request, workflow.id, doing.id);
  const b = await seedItem(request, { title: 'B', projectId: project.id });
  const d = await seedDoneItem(request, { title: 'D', projectId: project.id });
  const x = await seedItem(request, { title: 'X', projectId: project.id, workphaseId: doing.id, status: 'active' });
  const u = await seedUnknownWorkphaseItem(request, { title: 'U', projectId: project.id });
  const s = await seedItem(request, { title: 'S', parentId: x.id });
  const board = await fetchDefaultBoard(request, workflow.id);

  // The read: all five items, each once, with both status fields.
  const { board: read, items } = await readBoardItems(request, board.id);
  expect(items.map(item => item.id).sort()).toEqual([b.id, d.id, x.id, u.id, s.id].sort());
  const byId = new Map(items.map(item => [item.id, item]));
  expect([b, d, x, u, s].map(item => byId.get(item.id)?.status)).toEqual([
    'backlog',
    'done',
    'active',
    'active',
    'backlog',
  ]);
  expect([b, d, x, u, s].map(item => byId.get(item.id)?.effectiveStatus)).toEqual([
    'backlog',
    'done',
    'active',
    'active',
    'active',
  ]);
  expect(read.unsorted.invalidItems.map((item: { id: string }) => item.id)).toEqual([u.id]);

  // The draw.
  await projectSidebar.openBoard(name);
  await expect(article(column(page, 'Backlog'), 'B')).toBeVisible();
  await expect(article(column(page, 'Done'), 'D')).toBeVisible();
  const doingCard = article(column(page, 'Doing'), 'X');
  await expect(doingCard).toBeVisible();
  await expect(itemRow(doingCard, s.id)).toBeVisible();
  await expect(article(page.getByRole('group', { name: 'Unsorted' }), 'U')).toBeVisible();
  // No other list holds any of them.
  for (const title of ['B', 'D', 'U']) await expect(article(page, title)).toHaveCount(1);
});

test('BCU-8.1: every board shows a Backlog column before its columns and a Done column after them', async ({
  page,
  request,
  projectSidebar,
}) => {
  await seedWorkflowWithColumns(request, 'BCU-8.1 Columns', ['Todo', 'Doing']);
  await seedBareWorkflow(request, 'BCU-8.1 No Columns');

  await projectSidebar.openBoard('BCU-8.1 Columns');
  await expect(column(page, 'Doing')).toBeVisible();
  expect(await columnOrderOf(page)).toEqual(['Backlog', 'Todo', 'Doing', 'Done']);

  await projectSidebar.openBoard('BCU-8.1 No Columns');
  await expect(column(page, 'Backlog')).toBeVisible();
  expect(await columnOrderOf(page)).toEqual(['Backlog', 'Done']);
});

test("BCU-8.2: the Backlog and Done columns aren't among a board's columns, and no column write changes them", async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'BCU-8.2 Column Writes';
  const { workflow } = await seedBareWorkflow(request, name);
  const [a, b, c, d] = await addWorkphases(request, workflow.id, ['A', 'B', 'C', 'D']);
  const colA = await seedColumn(request, workflow.id, a.id);
  const colC = await seedColumn(request, workflow.id, c.id);
  const board = await fetchDefaultBoard(request, workflow.id);

  // After each write the board is read again, and it holds its two lists around its columns.
  const expectLists = async (columns: number) => {
    await projectSidebar.openBoard(name);
    await expect(page.locator('main [role="group"]').first()).toBeVisible();
    const order = await columnOrderOf(page);
    expect(order).toHaveLength(columns + 2);
    expect(order[0]).toBe('Backlog');
    expect(order[order.length - 1]).toBe('Done');
  };

  // Given: the board's two columns and its two lists.
  await expectLists(2);

  const colD = await seedColumn(request, workflow.id, d.id);
  await expectLists(3);

  await updateColumn(request, colA.id, { startWorkphaseId: a.id, endWorkphaseId: b.id });
  await expectLists(3);

  await reorderColumns(request, [
    { id: colD.id, position: 1 },
    { id: colA.id, position: 2 },
    { id: colC.id, position: 3 },
  ]);
  await expectLists(3);

  for (const col of [colA, colC, colD]) await deleteColumn(request, col.id);
  await expectLists(0);
  // The two lists are the board's own: the read holds no column at all.
  expect((await readApiJson(request, `/boards/${board.id}`)).columns).toEqual([]);
});

test("BCU-8.3: the Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items by completion", async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'BCU-8.3 Lists';
  const {
    project: p,
    phases: [todo],
  } = await seedWorkflowWithColumns(request, name, ['Todo']);
  const q = await seedProject(request, { name: 'BCU-8.3 Q', parentId: p.id });
  const { project: r } = await seedBareWorkflow(request, 'BCU-8.3 R');

  const b1 = await seedItem(request, { title: 'b1', projectId: p.id });
  const b3 = await seedItem(request, { title: 'b3', projectId: p.id });
  const b2 = await seedItem(request, { title: 'b2', projectId: q.id });
  // Completion order: d1, then d3, then d2.
  const d1 = await seedDoneItem(request, { title: 'd1', projectId: p.id });
  await expect.poll(() => Date.now()).toBeGreaterThan(d1.completedAt);
  const d3 = await seedDoneItem(request, { title: 'd3', projectId: p.id });
  await expect.poll(() => Date.now()).toBeGreaterThan(d3.completedAt);
  const d2 = await seedDoneItem(request, { title: 'd2', projectId: p.id });
  const card = await seedItem(request, { title: 'Card', projectId: p.id, workphaseId: todo.id, status: 'active' });
  const stub = await seedItem(request, { title: 's', parentId: card.id });
  await seedItem(request, { title: 'r', projectId: r.id });
  await pinItemPosition(request, b2.id, 1);
  await pinItemPosition(request, b1.id, 2);
  await pinItemPosition(request, b3.id, 3);
  // Given: the three completions are in the order the case names, and the Stub is Backlog, attached to the Card.
  expect(d1.completedAt).toBeLessThan(d3.completedAt);
  expect(d3.completedAt).toBeLessThan(d2.completedAt);
  expect(await fetchItem(request, stub.id)).toMatchObject({ parentId: card.id, isAttached: 1, status: 'backlog' });

  await projectSidebar.openBoard(name);
  await expect(article(column(page, 'Backlog'), 'b1')).toBeVisible();
  expect(await titlesIn(column(page, 'Backlog'))).toEqual(['b2', 'b1', 'b3']);
  expect(await titlesIn(column(page, 'Done'))).toEqual(['d1', 'd3', 'd2']);
  // The Stub is inside its Card, and the other workflow's item is on no board of this one.
  await expect(itemRow(article(column(page, 'Todo'), 'Card'), stub.id)).toBeVisible();
  await expect(article(page, 's')).toHaveCount(0);
  await expect(article(page, 'r')).toHaveCount(0);
});

test("STAT-4.3: the board's add form in a workphase column makes an Active item in that workphase", async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'STAT-4.3 Add Form';
  const {
    workflow,
    phases: [, doing],
  } = await seedWorkflowWithColumns(request, name, ['Todo', 'Doing']);
  await projectSidebar.openBoard(name);

  const doingColumn = column(page, 'Doing');
  await doingColumn.getByRole('button', { name: '+ Add item' }).click();
  await doingColumn.getByPlaceholder('Item title...').fill('Added by form');
  await doingColumn.getByRole('button', { name: 'Add' }).click();
  await expect(article(doingColumn, 'Added by form')).toBeVisible();

  // A fresh read of the new item shows it Active in Doing.
  const listed = await readApiJson(request, `/workflows/${workflow.id}/items`);
  const added = listed.find((item: { title: string }) => item.title === 'Added by form');
  expect(added).toMatchObject({ status: 'active', workphaseId: doing.id });
});
