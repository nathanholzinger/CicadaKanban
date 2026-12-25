import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { API } from '../helpers/api';
import { placeOnBoard, readApiJson } from '../helpers/apiSurfaceState';
import {
  addWorkphases,
  assignLabel,
  deleteWorkphase,
  fetchDefaultBoard,
  fetchItem,
  fetchItemTypes,
  moveItem,
  seedAttachment,
  seedBareWorkflow,
  seedItem,
  seedLabel,
  seedProject,
  seedWorkflowWithColumns,
  updateItem,
} from '../helpers/seed';

// What an item's status is, and what a workphase means beside it (wiki item-status §1, §2). Every read and write
// goes through the API; the board is read to see where an item sits.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

test('STAT-1.1: every item holds exactly one status, and it is never null', async ({ request }) => {
  const { project: p1, workflow } = await seedBareWorkflow(request, 'STAT-1.1 P1');
  await addWorkphases(request, workflow.id, ['Todo', 'Doing', 'Review']);
  const p0 = await seedProject(request, { name: 'STAT-1.1 P0' });
  const a = await seedItem(request, { title: 'A', projectId: p1.id });
  const b = await seedItem(request, { title: 'B', projectId: p1.id });
  const detached = await seedItem(request, { title: 'Detached child', parentId: a.id, isAttached: false });
  const c = await seedItem(request, { title: 'C', parentId: a.id });
  const d = await seedItem(request, { title: 'D', projectId: p0.id });
  const e = await seedItem(request, { title: 'E' });
  // Given: C is Attached, the rest Free, P0 uses no workflow, and E has no project.
  expect([c, a, b, detached, d].map(item => item.isAttached)).toEqual([1, 0, 0, 0, 0]);
  expect(e.projectId).toBeNull();

  for (const item of [a, b, detached, c, d, e]) {
    const read = await fetchItem(request, item.id);
    expect(['backlog', 'active', 'done'], `status of ${item.title}`).toContain(read.status);
  }
});

test('STAT-1.3: a workphase named Backlog or Done is an ordinary workphase', async ({ request }) => {
  const { project, workflow, phases } = await seedWorkflowWithColumns(request, 'STAT-1.3 Named Phases', [
    'Backlog',
    'Doing',
    'Done',
  ]);
  const [backlogPhase, , donePhase] = phases;
  const board = await fetchDefaultBoard(request, workflow.id);
  const x = await seedItem(request, { title: 'X', projectId: project.id });
  // Given: X is a Free Backlog item, on the board's own Backlog list.
  expect((await fetchItem(request, x.id)).status).toBe('backlog');
  expect(await placeOnBoard(request, board.id, x.id)).toEqual(['backlog']);

  const intoDone = await moveItem(request, x.id, { workphaseId: donePhase.id });
  expect(intoDone).toMatchObject({ status: 'active', workphaseId: donePhase.id, completedAt: null });
  expect(await placeOnBoard(request, board.id, x.id)).toEqual([`column:${donePhase.id}`]);

  await updateItem(request, x.id, { title: 'X renamed' });
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: donePhase.id });

  const done = await moveItem(request, x.id, { status: 'done' });
  expect(done).toMatchObject({ status: 'done', workphaseId: null });
  expect(done.completedAt).toEqual(expect.any(Number));
  expect(await placeOnBoard(request, board.id, x.id)).toEqual(['done']);

  const intoBacklog = await moveItem(request, x.id, { workphaseId: backlogPhase.id });
  expect(intoBacklog).toMatchObject({ status: 'active', workphaseId: backlogPhase.id });
  expect(await placeOnBoard(request, board.id, x.id)).toEqual([`column:${backlogPhase.id}`]);
});

test('STAT-1.5: a workflow with no workphase leaves its Active items Active', async ({ request }) => {
  const {
    project,
    workflow,
    phases: [todo],
  } = await seedWorkflowWithColumns(request, 'STAT-1.5 Empty Workflow', ['Todo']);
  const board = await fetchDefaultBoard(request, workflow.id);
  const x = await seedItem(request, { title: 'X', projectId: project.id, workphaseId: todo.id, status: 'active' });
  // Given: X is Active in Todo, the workflow's only workphase.
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: todo.id });

  await deleteWorkphase(request, todo.id);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: null });

  const named = await moveItem(request, x.id, { status: 'active' });
  expect(named).toMatchObject({ status: 'active', workphaseId: null });

  await addWorkphases(request, workflow.id, ['Doing']);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: null });
  expect(await placeOnBoard(request, board.id, x.id)).toEqual(['invalid']);
});

// What an item holds, read from the API: its type and description, its labels, comments and attachments.
async function holdingsOf(request: APIRequestContext, id: string) {
  const detail = await readApiJson(request, `/items/${id}`);
  return {
    type: detail.type,
    description: detail.description,
    labels: await readApiJson(request, `/labels/item/${id}`),
    comments: detail.activity
      .filter((entry: { type: string }) => entry.type === 'comment')
      .map((entry: { content: string }) => entry.content),
    attachments: await readApiJson(request, `/attachments/item/${id}`),
  };
}

// An item X of the named type in `projectId`, Free and Active in `workphaseId`, holding a description, a label, a
// comment and an attachment.
async function seedHoldingItem(
  request: APIRequestContext,
  {
    projectId,
    workphaseId,
    typeName,
    labelName,
  }: Record<'projectId' | 'workphaseId' | 'typeName' | 'labelName', string>,
) {
  const type = (await fetchItemTypes(request)).find(t => t.name === typeName)!;
  const x = await seedItem(request, {
    title: 'X',
    projectId,
    workphaseId,
    status: 'active',
    type: type.id,
    description: 'What X holds',
  });
  const label = await seedLabel(request, { name: labelName, color: '#336699' });
  await assignLabel(request, x.id, label.id);
  expect((await request.post(`${API}/items/${x.id}/comments`, { data: { content: 'A comment' } })).status()).toBe(201);
  await seedAttachment(request, x.id, { label: 'A link', type: 'link', url: 'https://example.com' });
  const before = await holdingsOf(request, x.id);
  // Given: X is of the named type, holding all four.
  expect(before.type).toBe(type.id);
  expect(before.description).toBe('What X holds');
  expect(before.labels).toHaveLength(1);
  expect(before.comments).toEqual(['A comment']);
  expect(before.attachments).toHaveLength(1);
  return { x, before };
}

for (const typeName of ['Task', 'Story']) {
  test(`STAT-2.1: an item keeps its type and what it holds when its tracking in effect changes (${typeName})`, async ({
    request,
  }) => {
    const {
      project,
      workflow,
      phases: [todo],
    } = await seedWorkflowWithColumns(request, `STAT-2.1 ${typeName}`, ['Todo']);
    const q = await seedItem(request, { title: 'Q', projectId: project.id });
    const { x, before } = await seedHoldingItem(request, {
      projectId: project.id,
      workphaseId: todo.id,
      typeName,
      labelName: `STAT-2.1 ${typeName}`,
    });
    const holdings = () => holdingsOf(request, x.id);

    await moveItem(request, x.id, { parentId: q.id, isAttached: true });
    expect(await holdings()).toEqual(before);
    await moveItem(request, x.id, { isAttached: false });
    expect(await holdings()).toEqual(before);
    await deleteWorkphase(request, todo.id);
    expect(await holdings()).toEqual(before);
    await addWorkphases(request, workflow.id, ['Doing']);
    expect(await holdings()).toEqual(before);
  });

  test(`STAT-2.5: an item keeps its type and what it holds when its saved Tracking choice changes (${typeName})`, async ({
    request,
  }) => {
    const {
      project,
      phases: [todo],
    } = await seedWorkflowWithColumns(request, `STAT-2.5 ${typeName}`, ['Todo']);
    const { x, before } = await seedHoldingItem(request, {
      projectId: project.id,
      workphaseId: todo.id,
      typeName,
      labelName: `STAT-2.5 ${typeName}`,
    });
    expect(await fetchItem(request, x.id)).toMatchObject({
      parentId: null,
      status: 'active',
      workphaseId: todo.id,
      trackingMode: 'workflow',
    });

    for (const trackingMode of ['quick', 'workflow']) {
      await moveItem(request, x.id, { trackingMode });
      expect((await fetchItem(request, x.id)).trackingMode).toBe(trackingMode);
      expect(await holdingsOf(request, x.id), trackingMode).toEqual(before);
    }
  });
}
