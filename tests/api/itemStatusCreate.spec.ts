import { test, expect } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson } from '../helpers/apiSurfaceState';
import { fetchDefaultBoard, fetchItem, seedItem, setWorkphaseNotifies } from '../helpers/seed';
import {
  countWorkflowItems,
  createItemRaw,
  placeOnBoard,
  seedActiveInDoing,
  seedEmptyWorkflowProject,
  seedStatusSetup,
} from '../helpers/itemStatusSetup';

// What a create makes for each status and workphase it names (wiki item-status §4.1). The setup:
// WF with Todo, Doing and Review, project P1 using it, P0 using no workflow, PE using a workflow with no workphase.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

test('STAT-4.1: a create that names neither a status nor a workphase makes a Backlog item with no workphase', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-4.1');
  const board = await fetchDefaultBoard(request, setup.workflow.id);

  const inP1 = await createItemRaw(request, { title: 'In P1', projectId: setup.p1.id });
  expect(inP1.status).toBe(201);
  expect(inP1.body).toMatchObject({
    status: 'backlog',
    workphaseId: null,
    completedAt: null,
    positionScope: 'workflow',
  });
  // The board shows it in the Backlog column, and not in Unsorted.
  expect(await placeOnBoard(request, board.id, inP1.body.id)).toEqual(['backlog']);

  const inP0 = await createItemRaw(request, { title: 'In P0', projectId: setup.p0.id });
  expect(inP0.status).toBe(201);
  expect(inP0.body).toMatchObject({ status: 'backlog', workphaseId: null, positionScope: 'none' });

  // A detached child of either, naming neither, is the same, and its positionScope follows the project it takes
  // from its parent: the workflow in P1, none in P0.
  for (const [parent, positionScope] of [
    [inP0.body, 'none'],
    [inP1.body, 'workflow'],
  ] as const) {
    const child = await createItemRaw(request, { title: 'Child', parentId: parent.id, isAttached: false });
    expect(child.status).toBe(201);
    expect(child.body).toMatchObject({
      status: 'backlog',
      workphaseId: null,
      completedAt: null,
      isAttached: 0,
      positionScope,
    });
  }
});

test('STAT-4.2: a create that names a workphase makes an Active item in it', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-4.2');
  const inTodo = await seedItem(request, { title: 'In Todo', projectId: setup.p1.id, workphaseId: setup.todo.id });

  for (const status of [undefined, 'active']) {
    const created = await createItemRaw(request, {
      title: 'In Doing',
      projectId: setup.p1.id,
      workphaseId: setup.doing.id,
      ...(status ? { status } : {}),
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      status: 'active',
      workphaseId: setup.doing.id,
      completedAt: null,
      positionScope: 'workflow',
    });
  }
  // A detached child of an item shown in Todo, naming Doing and no status, is Active in Doing.
  const child = await createItemRaw(request, {
    title: 'Child',
    parentId: inTodo.id,
    isAttached: false,
    workphaseId: setup.doing.id,
  });
  expect(child.status).toBe(201);
  expect(child.body).toMatchObject({ status: 'active', workphaseId: setup.doing.id });
});

test("STAT-4.4: a create that names active and no workphase files the item in the workflow's first workphase", async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-4.4');
  const d = await seedActiveInDoing(request, setup, 'D');
  const a = await seedItem(request, { title: 'A', parentId: d.id });
  // Given: A is a Stub of D, and D is Active in Doing.
  expect(a.isAttached).toBe(1);
  expect((await fetchItem(request, d.id)).workphaseId).toBe(setup.doing.id);

  const top = await createItemRaw(request, { title: 'Top', projectId: setup.p1.id, status: 'active' });
  expect(top.status).toBe(201);
  expect(top.body).toMatchObject({ status: 'active', workphaseId: setup.todo.id });
  // A detached child of A is in Todo too, not in Doing, where its parent is shown.
  const child = await createItemRaw(request, { title: 'Child', parentId: a.id, isAttached: false, status: 'active' });
  expect(child.status).toBe(201);
  expect(child.body).toMatchObject({ status: 'active', workphaseId: setup.todo.id });
});

test('STAT-4.5: a create that names active for an item tracked by Quick makes it Active with no workphase', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-4.5');
  const { pe } = await seedEmptyWorkflowProject(request, 'STAT-4.5');
  const inPe = await createItemRaw(request, { title: 'In PE', projectId: pe.id, status: 'active' });
  const inP0 = await createItemRaw(request, { title: 'In P0', projectId: setup.p0.id, status: 'active' });
  const loose = await createItemRaw(request, { title: 'No project', status: 'active' });

  for (const created of [inPe, inP0, loose]) {
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ status: 'active', workphaseId: null });
  }
  expect([inPe, inP0, loose].map(created => created.body.positionScope)).toEqual(['workflow', 'none', 'none']);
});

test('STAT-4.6: a create that names backlog or done and no workphase makes an item with that status and no workphase', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-4.6');
  const board = await fetchDefaultBoard(request, setup.workflow.id);

  const backlog = await createItemRaw(request, { title: 'Backlog', projectId: setup.p1.id, status: 'backlog' });
  expect(backlog.status).toBe(201);
  expect(backlog.body).toMatchObject({
    status: 'backlog',
    workphaseId: null,
    completedAt: null,
    positionScope: 'workflow',
  });
  expect(await placeOnBoard(request, board.id, backlog.body.id)).toEqual(['backlog']);

  const done = await createItemRaw(request, { title: 'Done', projectId: setup.p1.id, status: 'done' });
  expect(done.status).toBe(201);
  expect(done.body).toMatchObject({ status: 'done', workphaseId: null, positionScope: 'none' });
  expect(done.body.completedAt).toEqual(expect.any(Number));
});

test('STAT-4.7: a create that names a workphase and backlog or done is refused', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-4.7');
  await setWorkphaseNotifies(request, setup.doing.id);
  const count = await countWorkflowItems(request, setup.workflow.id);
  const notifications = (await readApiJson(request, '/notifications')).length;

  for (const status of ['backlog', 'done']) {
    const refused = await createItemRaw(request, {
      title: 'Refused',
      projectId: setup.p1.id,
      workphaseId: setup.doing.id,
      status,
    });
    expect(refused.status, status).toBe(400);
    // The error names both fields, and a reindex isn't disclosed.
    expect(refused.body.error).toEqual(expect.stringMatching(/status/));
    expect(refused.body.error).toEqual(expect.stringMatching(/workphase/i));
    expect(refused.body.error).toEqual(expect.stringMatching(/active/i));
    expect(refused.body).not.toHaveProperty('reindexed');
  }
  expect(await countWorkflowItems(request, setup.workflow.id)).toBe(count);
  expect((await readApiJson(request, '/notifications')).length).toBe(notifications);

  // The same create naming active, or no status, is accepted and Active in Doing.
  for (const status of ['active', undefined]) {
    const accepted = await createItemRaw(request, {
      title: 'Accepted',
      projectId: setup.p1.id,
      workphaseId: setup.doing.id,
      ...(status ? { status } : {}),
    });
    expect(accepted.status).toBe(201);
    expect(accepted.body).toMatchObject({ status: 'active', workphaseId: setup.doing.id });
  }
});

test('STAT-4.8: a child created detached is a Free create: it takes no workphase from its parent', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-4.8');
  // R is in Review, so its workphase is neither the first nor D's, and a create filed by R's would show it.
  const r = await seedItem(request, { title: 'R', projectId: setup.p1.id, workphaseId: setup.review.id });
  const d = await seedItem(request, {
    title: 'D',
    parentId: r.id,
    isAttached: false,
    workphaseId: setup.doing.id,
  });
  const a = await seedItem(request, { title: 'A', parentId: d.id });
  // Given: R is top-level in Review, D a detached child of R in Doing, and A is attached to D.
  expect(await fetchItem(request, r.id)).toMatchObject({ parentId: null, workphaseId: setup.review.id });
  expect(await fetchItem(request, d.id)).toMatchObject({ parentId: r.id, isAttached: 0, workphaseId: setup.doing.id });
  expect(a.isAttached).toBe(1);

  for (const parent of [a, d]) {
    const bare = await createItemRaw(request, { title: 'Y', parentId: parent.id, isAttached: false });
    expect(bare.status).toBe(201);
    expect(bare.body).toMatchObject({ parentId: parent.id, isAttached: 0, status: 'backlog', workphaseId: null });
    const active = await createItemRaw(request, {
      title: 'Y',
      parentId: parent.id,
      isAttached: false,
      status: 'active',
    });
    expect(active.status).toBe(201);
    expect(active.body).toMatchObject({ status: 'active', workphaseId: setup.todo.id });
  }
});

test('STAT-4.9: a create with no project is accepted, and follows the same table', async ({ request }) => {
  const backlog = await createItemRaw(request, { title: 'No project' });
  expect(backlog.status).toBe(201);
  expect(backlog.body).toMatchObject({
    parentId: null,
    projectId: null,
    status: 'backlog',
    workphaseId: null,
    positionScope: 'none',
  });
  const active = await createItemRaw(request, { title: 'No project active', status: 'active' });
  expect(active.status).toBe(201);
  expect(active.body).toMatchObject({ projectId: null, status: 'active', workphaseId: null });
  const done = await createItemRaw(request, { title: 'No project done', status: 'done' });
  expect(done.status).toBe(201);
  expect(done.body).toMatchObject({ projectId: null, status: 'done' });
  expect(done.body.completedAt).toEqual(expect.any(Number));
});
