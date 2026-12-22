import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import { placeOnBoard, readApiJson } from '../helpers/apiSurfaceState';
import { article, column, dragRegion, itemRow, titlesIn, unsortedGroup } from '../helpers/boardLocators';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import {
  expectEmptyWorkflow,
  expectNoWorkflow,
  seedEmptyWorkflowProject,
  seedNoWorkphaseBoard,
  seedStatusSetup,
} from '../helpers/itemStatusSetup';
import { settledWrites, successfulWrite, watchWrites } from '../helpers/requestHarness';
import {
  addWorkphases,
  columnForWorkphase,
  deleteColumn,
  entriesSince,
  fetchDefaultBoard,
  fetchItem,
  moveProject,
  pinItemPosition,
  pinItemWorkphase,
  seedBareWorkflow,
  seedColumn,
  seedDoneItem,
  seedItem,
  seedProject,
  seedTemplatedWorkflow,
  seedWorkflowWithColumns,
  updateColumn,
} from '../helpers/seed';
import { subrowRegionKey } from '../../client/src/components/workflow/dragRegions';

// Where the board shows an item tracked by Quick, and what it offers to make one: a Free Active item saved as Quick
// is drawn where the first workphase's items are, the add form of the column covering that workphase offers the
// Quick option, and a workflow with no workphase gathers its Active items in Unsorted. Each clause that names an
// answer of the board's API is read from it here, beside what the page draws.

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

const idsOf = (list: Array<{ id: string }>) => list.map(item => item.id).sort();

const QUICK_ACTIVE = { status: 'active', trackingMode: 'quick' } as const;

test('STAT-1.6: an item tracked by Quick holds no workphase, and one it holds is never read', async ({
  page,
  request,
  projectSidebar,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-1.6');
  const { id: boardId } = await fetchDefaultBoard(request, setup.workflow.id);
  const other = await seedTemplatedWorkflow(request, 'STAT-1.6 Other');
  const q = await seedItem(request, { title: 'Q', projectId: setup.p1.id, ...QUICK_ACTIVE });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, isAttached: 0 });

  for (const [what, workphaseId] of [
    ['Doing', setup.doing.id],
    ['a workphase of another workflow', other.workflow.workphases[0].id],
  ] as const) {
    await pinItemWorkphase(request, q.id, workphaseId);
    const board = await readApiJson(request, `/boards/${boardId}`);
    expect(await placeOnBoard(request, boardId, q.id), what).toEqual([`column:${setup.todo.id}`]);
    expect(idsOf(board.unsorted.invalidItems), what).not.toContain(q.id);
    expect(board.unsorted.needsAttention, what).toBe(false);
    expect(await fetchItem(request, q.id), what).toMatchObject(QUICK_ACTIVE);

    await projectSidebar.openBoard(setup.p1.name);
    await expect(article(column(page, 'Todo'), 'Q'), what).toBeVisible();
    await expect(article(column(page, 'Doing'), 'Q'), what).toHaveCount(0);
  }
});

test('BCU-1.13: a Free Active item tracked by Quick shows where the board shows its first workphase’s items', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { project, workflow } = await seedBareWorkflow(request, 'BCU-1.13');
  const [todo, doing, review] = await addWorkphases(request, workflow.id, ['Todo', 'Doing', 'Review']);
  const a = await seedColumn(request, workflow.id, todo.id, doing.id);
  await seedColumn(request, workflow.id, review.id);
  const { id: boardId } = await fetchDefaultBoard(request, workflow.id);
  const q = await seedItem(request, { title: 'Q', projectId: project.id, ...QUICK_ACTIVE });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, isAttached: 0 });
  const invalidIds = async () => idsOf((await readApiJson(request, `/boards/${boardId}`)).unsorted.invalidItems);

  // Read and drawn: Q is in A, and not in B or Unsorted.
  expect(await placeOnBoard(request, boardId, q.id)).toEqual([`column:${todo.id}`]);
  expect(await invalidIds()).not.toContain(q.id);
  await projectSidebar.openBoard(project.name);
  await expect(article(column(page, 'Todo – Doing'), 'Q')).toBeVisible();
  await expect(article(column(page, 'Review'), 'Q')).toHaveCount(0);
  await expect(article(column(page, 'Unsorted'), 'Q')).toHaveCount(0);

  // A expanded: Q is in its Todo sub-row.
  await updateColumn(request, a.id, { displayMode: 'expanded' });
  expect(await placeOnBoard(request, boardId, q.id)).toEqual([`column:${todo.id}`]);
  expect(await invalidIds()).not.toContain(q.id);
  await projectSidebar.openBoard(project.name);
  await expect(article(dragRegion(page, subrowRegionKey(a.id, todo.id)), 'Q')).toBeVisible();
  await expect(article(dragRegion(page, subrowRegionKey(a.id, doing.id)), 'Q')).toHaveCount(0);

  // A deleted, so no column covers Todo: Unsorted shows Q in its row for Todo, and not under Unknown workphase.
  await deleteColumn(request, a.id);
  expect(await placeOnBoard(request, boardId, q.id)).toEqual([`uncovered:${todo.id}`]);
  expect(await invalidIds()).not.toContain(q.id);
  await projectSidebar.openBoard(project.name);
  await expect(article(unsortedGroup(page, 'Todo'), 'Q')).toBeVisible();
  await expect(article(unsortedGroup(page, 'Unknown workphase'), 'Q')).toHaveCount(0);
  await expect(article(page, 'Q')).toHaveCount(1);
});

test('BCU-1.14: a project that comes to use a workflow, having used none, brings its items to the workflow’s boards', async ({
  page,
  request,
  projectSidebar,
}) => {
  const {
    project: u,
    workflow,
    phases: [w1],
  } = await seedWorkflowWithColumns(request, 'BCU-1.14 U', ['W1', 'W2']);
  const { id: boardId } = await fetchDefaultBoard(request, workflow.id);
  const n = await seedProject(request, { name: 'BCU-1.14 N' });
  const n1 = await seedProject(request, { name: 'BCU-1.14 N1', parentId: n.id });
  await expectNoWorkflow(request, n.id);
  await expectNoWorkflow(request, n1.id);
  const b = await seedItem(request, { title: 'B', projectId: n.id });
  const d = await seedDoneItem(request, { title: 'D', projectId: n.id });
  const q = await seedItem(request, { title: 'Q', projectId: n.id, ...QUICK_ACTIVE });
  const x = await seedItem(request, { title: 'X', projectId: n.id, status: 'active' });
  const y = await seedItem(request, { title: 'Y', projectId: n1.id, status: 'active' });
  const free = { parentId: null, isAttached: 0, workphaseId: null };
  expect(await fetchItem(request, b.id)).toMatchObject({ ...free, status: 'backlog' });
  expect(await fetchItem(request, d.id)).toMatchObject({ ...free, status: 'done' });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...free, ...QUICK_ACTIVE });
  expect(await fetchItem(request, x.id)).toMatchObject({ ...free, status: 'active', trackingMode: 'workflow' });
  expect(await fetchItem(request, y.id)).toMatchObject({ ...free, status: 'active', trackingMode: 'workflow' });

  await moveProject(request, n.id, { parentId: u.id });

  expect(await placeOnBoard(request, boardId, b.id)).toEqual(['backlog']);
  expect(await placeOnBoard(request, boardId, d.id)).toEqual(['done']);
  expect(await placeOnBoard(request, boardId, q.id)).toEqual([`column:${w1.id}`]);
  expect(await placeOnBoard(request, boardId, x.id)).toEqual(['invalid']);
  expect(await placeOnBoard(request, boardId, y.id)).toEqual(['invalid']);
  expect(idsOf((await readApiJson(request, `/boards/${boardId}`)).unsorted.invalidItems)).toEqual(idsOf([x, y]));

  await projectSidebar.openBoard(u.name);
  await expect(article(column(page, 'Backlog'), 'B')).toBeVisible();
  await expect(article(column(page, 'Done'), 'D')).toBeVisible();
  await expect(article(column(page, 'W1'), 'Q')).toBeVisible();
  const unknown = unsortedGroup(page, 'Unknown workphase');
  await expect(article(unknown, 'X')).toBeVisible();
  await expect(article(unknown, 'Y')).toBeVisible();
  await expect(article(unknown, 'Q')).toHaveCount(0);
});

test('BCU-4.9: a workflow that gains its first workphase files no item into it', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { pe, we } = await seedEmptyWorkflowProject(request, 'BCU-4.9');
  const { id: boardId } = await fetchDefaultBoard(request, we.id);
  await expectEmptyWorkflow(request, we.id);
  const x = await seedItem(request, { title: 'X', projectId: pe.id, status: 'active' });
  const q = await seedItem(request, { title: 'Q', projectId: pe.id, ...QUICK_ACTIVE });
  const xBefore = await fetchItem(request, x.id);
  const qBefore = await fetchItem(request, q.id);
  expect(xBefore).toMatchObject({ status: 'active', trackingMode: 'workflow', workphaseId: null, isAttached: 0 });
  expect(qBefore).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, isAttached: 0 });

  const [w1] = await addWorkphases(request, we.id, ['W1']);

  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    trackingMode: 'workflow',
    workphaseId: null,
  });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null });
  expect(await entriesSince(request, x.id, xBefore.activity)).toEqual([]);
  expect(await entriesSince(request, q.id, qBefore.activity)).toEqual([]);
  const board = await readApiJson(request, `/boards/${boardId}`);
  expect(idsOf(board.unsorted.invalidItems)).toEqual([x.id]);
  expect(board.unsorted.noWorkphaseItems).toEqual([]);
  expect(await placeOnBoard(request, boardId, q.id)).toEqual([`uncovered:${w1.id}`]);
  await projectSidebar.openBoard(pe.name);
  await expect(article(unsortedGroup(page, 'Unknown workphase'), 'X')).toBeVisible();
  await expect(article(unsortedGroup(page, 'W1'), 'Q')).toBeVisible();

  // A column covering W1 is created: Q is in it, and X is still invalid.
  await seedColumn(request, we.id, w1.id);
  expect(await placeOnBoard(request, boardId, q.id)).toEqual([`column:${w1.id}`]);
  expect(await placeOnBoard(request, boardId, x.id)).toEqual(['invalid']);
  await projectSidebar.openBoard(pe.name);
  await expect(article(column(page, 'W1'), 'Q')).toBeVisible();
  await expect(article(unsortedGroup(page, 'Unknown workphase'), 'X')).toBeVisible();
});

test('BCU-5.17: Unsorted heads its group for a workflow with no workphase Active (no workphases), and the attention badge shows', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { pe, s } = await seedNoWorkphaseBoard(request, 'BCU-5.17');
  await projectSidebar.openBoard(pe.name);
  const group = unsortedGroup(page, 'Active (no workphases)');
  await expect(article(group, 'X')).toBeVisible();
  await expect(article(group, 'Q')).toBeVisible();
  await expect(itemRow(article(group, 'X'), s.id)).toBeVisible();
  await expect(column(page, 'Unsorted').getByText('needs attention', { exact: true })).toBeVisible();
});

test('TC-4.6: a Free Active item tracked by Quick is sorted among the first workphase’s region by the workflow’s order', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { project, workflow } = await seedBareWorkflow(request, 'TC-4.6');
  const [w1, w2] = await addWorkphases(request, workflow.id, ['W1', 'W2', 'W3']);
  const merged = await seedColumn(request, workflow.id, w1.id, w2.id);
  // Every item is created before any is pinned, so no create renumbers a pinned one.
  const one = await seedItem(request, { title: 'One', projectId: project.id, workphaseId: w1.id });
  const three = await seedItem(request, { title: 'Three', projectId: project.id, workphaseId: w2.id });
  const q = await seedItem(request, { title: 'Q', projectId: project.id, ...QUICK_ACTIVE });
  await pinItemPosition(request, one.id, 1);
  await pinItemPosition(request, three.id, 3);
  await pinItemPosition(request, q.id, 2);
  expect(await fetchItem(request, one.id)).toMatchObject({ workphaseId: w1.id, position: 1 });
  expect(await fetchItem(request, three.id)).toMatchObject({ workphaseId: w2.id, position: 3 });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, position: 2 });

  await projectSidebar.openBoard(project.name);
  const col = column(page, 'W1 – W2');
  await expect(article(col, 'Three')).toBeVisible();
  expect(await titlesIn(col)).toEqual(['One', 'Q', 'Three']);

  await updateColumn(request, merged.id, { displayMode: 'expanded' });
  await projectSidebar.openBoard(project.name);
  const w1Row = dragRegion(page, subrowRegionKey(merged.id, w1.id));
  const w2Row = dragRegion(page, subrowRegionKey(merged.id, w2.id));
  await expect(article(w2Row, 'Three')).toBeVisible();
  expect(await titlesIn(w1Row)).toEqual(['One', 'Q']);
  expect(await titlesIn(w2Row)).toEqual(['Three']);
});

// ATT-10.13's board: workflow `WF` with workphases W1 and W2, project `P` using it, and a board with column `A`
// covering W1 and `B` covering W2, each holding a Free Active item. `P` also holds a Free Backlog item, the other
// part of the order a new item comes after.
async function seedQuickFormBoard(request: APIRequestContext, name: string) {
  const {
    project,
    workflow,
    phases: [w1, w2],
  } = await seedWorkflowWithColumns(request, name, ['W1', 'W2']);
  const board = await fetchDefaultBoard(request, workflow.id);
  const a = columnForWorkphase(board, w1.id);
  const inA = await seedItem(request, { title: 'In A', projectId: project.id, workphaseId: w1.id });
  const inB = await seedItem(request, { title: 'In B', projectId: project.id, workphaseId: w2.id });
  const waiting = await seedItem(request, { title: 'Waiting', projectId: project.id });
  expect(await fetchItem(request, inA.id)).toMatchObject({ status: 'active', workphaseId: w1.id, isAttached: 0 });
  expect(await fetchItem(request, inB.id)).toMatchObject({ status: 'active', workphaseId: w2.id, isAttached: 0 });
  expect(await fetchItem(request, waiting.id)).toMatchObject({ status: 'backlog', isAttached: 0 });
  return { project, workflow, w1, w2, a };
}

test('ATT-10.13: the add form of the column covering the first workphase has a Quick option, off by default, that creates an Active item saved as Quick', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { project, workflow, w1 } = await seedQuickFormBoard(request, 'ATT-10.13');
  await projectSidebar.openBoard(project.name);
  const a = column(page, 'W1');
  await expect(article(a, 'In A')).toBeVisible();

  // Opened, the form offers the option, off.
  await a.getByRole('button', { name: '+ Add item', exact: true }).click();
  const quick = a.getByRole('checkbox', { name: 'Quick', exact: true });
  await expect(quick).toBeVisible();
  await expect(quick).not.toBeChecked();

  // Added with the option on: the create names Active and Quick, and no workphase.
  await a.getByPlaceholder('Item title...').fill('Quick one');
  await quick.check();
  const writes = watchWrites(page);
  const created = successfulWrite(page, 'POST', '/api/items');
  await a.getByRole('button', { name: 'Add', exact: true }).click();
  const quickOne = await (await created).json();
  const [create] = await settledWrites(page, writes);
  expect(writes).toHaveLength(1);
  expect(create).toMatchObject({ method: 'POST', body: { title: 'Quick one', ...QUICK_ACTIVE } });
  // It names no workphase: the field is left out, or `null` (wiki row-references §2).
  expect((create.body as { workphaseId?: unknown }).workphaseId ?? null).toBeNull();
  await expect(article(a, 'Quick one')).toBeVisible();
  expect((await titlesIn(a)).at(-1)).toBe('Quick one');

  // A fresh read: saved as Quick, Active, with no workphase, after every other Free Backlog or Active item.
  const stored = await fetchItem(request, quickOne.id);
  expect(stored).toMatchObject({ ...QUICK_ACTIVE, workphaseId: null, isAttached: 0 });
  const others = (
    (await readApiJson(request, `/workflows/${workflow.id}/items`)) as Array<{
      id: string;
      status: string;
      isAttached: number;
      position: number | null;
    }>
  ).filter(item => item.id !== quickOne.id && item.isAttached === 0 && item.status !== 'done');
  expect(others).toHaveLength(3);
  for (const item of others) expect(item.position).toBeLessThan(stored.position);

  // Added with the option off: saved as Workflow, Active in W1.
  await a.getByRole('button', { name: '+ Add item', exact: true }).click();
  await expect(quick).not.toBeChecked();
  await a.getByPlaceholder('Item title...').fill('Workflow one');
  const second = successfulWrite(page, 'POST', '/api/items');
  await a.getByRole('button', { name: 'Add', exact: true }).click();
  const workflowOne = await (await second).json();
  expect(await fetchItem(request, workflowOne.id)).toMatchObject({
    status: 'active',
    trackingMode: 'workflow',
    workphaseId: w1.id,
  });
});

test('ATT-10.14: no other column’s add form has a Quick option, and none does when no column covers the first workphase', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { project, a } = await seedQuickFormBoard(request, 'ATT-10.14');
  const formOf = async (name: string) => {
    const col = column(page, name);
    await col.getByRole('button', { name: '+ Add item', exact: true }).click();
    await expect(col.getByPlaceholder('Item title...')).toBeVisible();
    return col.getByRole('checkbox', { name: 'Quick', exact: true });
  };

  await projectSidebar.openBoard(project.name);
  await expect(article(column(page, 'W2'), 'In B')).toBeVisible();
  // A's form offers the option, so the lookup finds one where one is drawn.
  await expect(await formOf('W1')).toBeVisible();
  await expect(await formOf('W2')).toHaveCount(0);

  // A deleted, so no column covers W1: B's form offers none either.
  await deleteColumn(request, a.id);
  await projectSidebar.openBoard(project.name);
  await expect(article(column(page, 'W2'), 'In B')).toBeVisible();
  await expect(column(page, 'W1')).toHaveCount(0);
  await expect(await formOf('W2')).toHaveCount(0);
});
