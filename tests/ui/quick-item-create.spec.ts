import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson } from '../helpers/apiSurfaceState';
import { article, column, openSheet, titlesIn, unsortedGroup } from '../helpers/boardLocators';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';
import { seedEmptyWorkflowProject } from '../helpers/itemStatusSetup';
import { settledWrites, successfulWrite, watchWrites } from '../helpers/requestHarness';
import {
  columnForWorkphase,
  deleteColumn,
  fetchDefaultBoard,
  fetchItem,
  seedItem,
  seedWorkflowWithColumns,
} from '../helpers/seed';

// What the board's add forms offer for an item tracked by Quick, and what each create saves: the Quick option of the
// add form of the column covering the first workphase, and of the Sheet's add-child form (wiki item-attachment §14).

test.use({ viewport: BOARD_VIEWPORT });

test.beforeEach(async () => {
  await resetAndSeedDb();
});

const QUICK_ACTIVE = { status: 'active', trackingMode: 'quick' } as const;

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

// Adds a child titled `title` by `sheet`'s add-child form, with its Quick option on if `quick`, once the form shows the
// option off. Returns the create's answer, and waits for the form to close.
async function addChild(page: Page, sheet: Locator, title: string, quick: boolean) {
  const option = sheet.getByRole('checkbox', { name: 'Quick', exact: true });
  await sheet
    .getByText(/^Children/)
    .locator('..')
    .getByRole('button', { name: '+ Add', exact: true })
    .click();
  await expect(sheet.getByPlaceholder('Child title...')).toBeVisible();
  await expect(option, title).not.toBeChecked();
  await sheet.getByPlaceholder('Child title...').fill(title);
  if (quick) await option.check();
  const created = successfulWrite(page, 'POST', '/api/items');
  await sheet.getByRole('button', { name: 'Add', exact: true }).click();
  const child = await (await created).json();
  await expect(sheet.getByPlaceholder('Child title...')).toHaveCount(0);
  return child as { id: string };
}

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

  // Each child is added, the option as given, and read fresh: Attached to P, with no workphase.
  for (const [title, on, trackingMode] of [
    ['Quick child', true, 'quick'],
    ['Workflow child', false, 'workflow'],
  ] as const) {
    const child = await addChild(page, sheet, title, on);
    expect(await fetchItem(request, child.id), title).toMatchObject({
      title,
      parentId: p.id,
      isAttached: 1,
      workphaseId: null,
      trackingMode,
    });
  }
});

test('ATT-10.16: where its project’s workflow can’t track it, the add-child form’s child is saved as Quick, with the Quick option on or off', async ({
  page,
  request,
  projectSidebar,
}) => {
  const { pe } = await seedEmptyWorkflowProject(request, 'ATT-10.16');
  const p = await seedItem(request, { title: 'P', projectId: pe.id, status: 'active' });
  // Given: P is Free and Active in PE, with no workphase.
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'active', workphaseId: null, parentId: null });

  await projectSidebar.openBoard(pe.name);
  const sheet = await openSheet(page, article(unsortedGroup(page, 'Active (no workphases)'), 'P'), 'P');

  // Each child is added, the option as given, and read fresh: Attached to P, with no workphase, saved as Quick.
  for (const [title, on] of [
    ['Option off', false],
    ['Option on', true],
  ] as const) {
    const child = await addChild(page, sheet, title, on);
    expect(await fetchItem(request, child.id), title).toMatchObject({
      title,
      parentId: p.id,
      isAttached: 1,
      workphaseId: null,
      trackingMode: 'quick',
    });
  }
});
