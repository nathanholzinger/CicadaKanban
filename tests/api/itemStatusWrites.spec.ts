import { test, expect } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { readBoardItems, readApiJson } from '../helpers/apiSurfaceState';
import {
  fetchDefaultBoard,
  pinItemPosition,
  seedAgent,
  seedDoneItem,
  seedItem,
  seedPositionedItems,
  fetchItem,
} from '../helpers/seed';
import {
  countWorkflowItems,
  createItemRaw,
  editItemRaw,
  moveItemRaw,
  seedActiveInDoing,
  seedStatusSetup,
} from '../helpers/itemStatusSetup';

// The status field, and what a create, an edit and a move take (wiki item-status §3). The setup:
// WF with Todo, Doing and Review, project P1 using it, and X a Free Active item in Doing.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

test('STAT-3.1: a create, an edit and a move each accept backlog, active and done', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.1');
  const x = await seedActiveInDoing(request, setup);

  for (const status of ['backlog', 'active', 'done']) {
    const created = await createItemRaw(request, { title: `New ${status}`, projectId: setup.p1.id, status });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe(status);
  }
  for (const status of ['backlog', 'active', 'done']) {
    const edited = await editItemRaw(request, x.id, { status });
    expect(edited.status).toBe(200);
    expect((await fetchItem(request, x.id)).status).toBe(status);
  }
  // The move names a status the item doesn't hold, so each write changes it.
  for (const status of ['backlog', 'active', 'done']) {
    const moved = await moveItemRaw(request, x.id, { status });
    expect(moved.status).toBe(200);
    expect((await fetchItem(request, x.id)).status).toBe(status);
  }
});

test('STAT-3.2: a status that is not one of the three values is refused', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.2');
  const x = await seedActiveInDoing(request, setup);
  const before = await fetchItem(request, x.id);
  const count = await countWorkflowItems(request, setup.workflow.id);

  for (const status of ['Done', 'DONE', 'complete', '', ' done']) {
    const answers = [
      await createItemRaw(request, { title: 'Refused', projectId: setup.p1.id, status }),
      await editItemRaw(request, x.id, { status }),
      await moveItemRaw(request, x.id, { status }),
    ];
    for (const answer of answers) {
      expect(answer.status, `status ${JSON.stringify(status)}`).toBe(400);
      expect(answer.body.error).toEqual(expect.stringContaining('status'));
      for (const value of ['backlog', 'active', 'done'])
        expect(answer.body.error).toEqual(expect.stringContaining(value));
    }
  }
  // Nothing is written: no item is created, and X is exactly as before.
  expect(await countWorkflowItems(request, setup.workflow.id)).toBe(count);
  expect(await fetchItem(request, x.id)).toEqual(before);
});

test('STAT-3.3: a status of another type, or null, is refused and is not read as left out', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.3');
  const x = await seedActiveInDoing(request, setup);
  const before = await fetchItem(request, x.id);
  const count = await countWorkflowItems(request, setup.workflow.id);

  for (const status of [7, true, {}, ['done'], null]) {
    const answers = [
      await createItemRaw(request, { title: 'Refused', projectId: setup.p1.id, status }),
      await editItemRaw(request, x.id, { status }),
      await moveItemRaw(request, x.id, { status }),
    ];
    for (const answer of answers) {
      expect(answer.status, `status ${JSON.stringify(status)}`).toBe(400);
      expect(answer.body.error).toBe('status must be a string');
    }
  }
  // A create with `status: null` made no Backlog item, and an edit or a move with it kept X as it was.
  expect(await countWorkflowItems(request, setup.workflow.id)).toBe(count);
  expect(await fetchItem(request, x.id)).toEqual(before);
});

test('STAT-3.4: an edit or a move that leaves the status out keeps it', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.4');
  const { X: x, Z: z } = await seedPositionedItems(request, [
    { key: 'X', projectId: setup.p1.id, workphaseId: setup.doing.id, position: 2, title: 'X' },
    { key: 'Z', projectId: setup.p1.id, position: 1, title: 'Z' },
  ]);
  const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id });
  const host = await seedItem(request, { title: 'Host', projectId: setup.p1.id });
  expect([(await fetchItem(request, z.id)).position, (await fetchItem(request, x.id)).position]).toEqual([1, 2]);
  // Given: the statuses and what each holds.
  expect(await fetchItem(request, z.id)).toMatchObject({ status: 'backlog', workphaseId: null });
  expect(y.completedAt).toEqual(expect.any(Number));

  for (const item of [x, z, y]) {
    expect((await editItemRaw(request, item.id, { title: `${item.title} edited` })).status).toBe(200);
  }
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: setup.doing.id });
  expect(await fetchItem(request, z.id)).toMatchObject({ status: 'backlog', workphaseId: null });
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'done', completedAt: y.completedAt });

  // A move that names only an anchor and a side keeps the status, and X is still in Doing.
  expect((await moveItemRaw(request, x.id, { anchorId: z.id, side: 'before' })).status).toBe(200);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: setup.doing.id });
  expect((await moveItemRaw(request, z.id, { anchorId: x.id, side: 'after' })).status).toBe(200);
  expect(await fetchItem(request, z.id)).toMatchObject({ status: 'backlog', workphaseId: null });

  // A move that names only a new parent, leaving Y Free, keeps it Done.
  expect((await moveItemRaw(request, y.id, { parentId: host.id, isAttached: false })).status).toBe(200);
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'done', parentId: host.id, isAttached: 0 });
});

test('STAT-3.9: an edit that names none of parent, attachment, status, workphase and tracking changes only descriptive values', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.9');
  const x = await seedActiveInDoing(request, setup);
  const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id });
  const s = await seedItem(request, { title: 'S', parentId: x.id, trackingMode: 'quick' });
  const agent = await seedAgent(request, { name: 'STAT-3.9 agent', claudeProjectId: 'p', surface: 'chat' });
  // Given: S is attached to X and saved as Quick, and Y is Done.
  expect(await fetchItem(request, s.id)).toMatchObject({ parentId: x.id, isAttached: 1, trackingMode: 'quick' });
  expect((await fetchItem(request, y.id)).status).toBe('done');

  for (const item of [x, y, s]) {
    const before = await fetchItem(request, item.id);
    const edited = await editItemRaw(request, item.id, {
      title: `${item.title} retitled`,
      description: 'A description',
      assigneeType: 'agent',
      agentId: agent.id,
    });
    expect(edited.status).toBe(200);
    const after = await fetchItem(request, item.id);
    expect(after).toMatchObject({ title: `${item.title} retitled`, description: 'A description' });
    for (const field of [
      'status',
      'workphaseId',
      'parentId',
      'isAttached',
      'trackingMode',
      'position',
      'completedAt',
    ]) {
      expect(after[field], `${item.title}.${field}`).toEqual(before[field]);
    }
    // No hierarchy, status, workphase or Tracking entry is recorded: the assignment is the one new entry.
    const known = new Set(before.activity.map((entry: { id: string }) => entry.id));
    const added = after.activity.filter((entry: { id: string }) => !known.has(entry.id));
    expect(added.map((entry: { type: string }) => entry.type)).toEqual(['assignment']);
  }
});

test('STAT-3.6: an edit that names any of parent, attachment, status and workphase is applied as a move that names them is: all or nothing', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.6');
  const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id });
  const q = await seedDoneItem(request, { title: 'Q', projectId: setup.p1.id });
  const q1 = await seedItem(request, { title: 'Q1', parentId: q.id, isAttached: false });
  const host = await seedItem(request, { title: 'Host', projectId: setup.p1.id });
  const qBefore = await fetchItem(request, q.id);
  const yBefore = await fetchItem(request, y.id);

  // An edit naming active and a descendant as the parent is refused, as the same move is, and Q is as it was.
  const refusedMove = await moveItemRaw(request, q.id, { status: 'active', parentId: q1.id });
  const refusedEdit = await editItemRaw(request, q.id, { status: 'active', parentId: q1.id });
  expect(refusedMove.status).toBe(400);
  expect(refusedEdit.status).toBe(400);
  expect(await fetchItem(request, q.id)).toEqual(qBefore);

  // Backlog beside a workphase contradicts, and Y is still Done.
  const contradicting = await editItemRaw(request, y.id, { status: 'backlog', workphaseId: setup.doing.id });
  expect(contradicting.status).toBe(400);
  expect(await fetchItem(request, y.id)).toEqual(yBefore);

  // Active with a legal parent is accepted, and Y is Active with the new parent in the one change.
  const accepted = await editItemRaw(request, y.id, { status: 'active', parentId: host.id, isAttached: false });
  expect(accepted.status).toBe(200);
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'active', parentId: host.id });
});

test('STAT-3.7: a move that names only a status is valid', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.7');
  const x = await seedActiveInDoing(request, setup);
  await pinItemPosition(request, x.id, 4);
  // Given: X is Active in Doing at position 4.
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    workphaseId: setup.doing.id,
    position: 4,
  });

  const toBacklog = await moveItemRaw(request, x.id, { status: 'backlog' });
  expect(toBacklog.status).toBe(200);
  expect(toBacklog.body).toMatchObject({ status: 'backlog', workphaseId: null, position: 4 });
  const toDone = await moveItemRaw(request, x.id, { status: 'done' });
  expect(toDone.status).toBe(200);
  expect(toDone.body).toMatchObject({ status: 'done', position: null });
  expect(toDone.body.completedAt).toEqual(expect.any(Number));
});

test('STAT-3.8: every answer that returns an item carries its status and its effectiveStatus', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.8');
  const x = await seedActiveInDoing(request, setup);
  const c = await seedItem(request, { title: 'C', parentId: x.id, status: 'backlog' });
  const carries = (item: Record<string, unknown>, what: string) => {
    expect(item.status, `${what} status`).toEqual(expect.any(String));
    expect(item.effectiveStatus, `${what} effectiveStatus`).toEqual(expect.any(String));
  };

  const created = await createItemRaw(request, { title: 'Created', projectId: setup.p1.id });
  expect(created.status).toBe(201);
  carries(created.body, 'create');
  const edited = await editItemRaw(request, x.id, { title: 'X edited' });
  expect(edited.status).toBe(200);
  carries(edited.body, 'edit');
  const moved = await moveItemRaw(request, x.id, { status: 'active' });
  expect(moved.status).toBe(200);
  carries(moved.body, 'move');

  // X, then C, read alone: C is Backlog and reads Active.
  const readX = await readApiJson(request, `/items/${x.id}`);
  carries(readX, 'X detail');
  expect(readX.children).toHaveLength(1);
  for (const child of readX.children) carries(child, 'X child');
  const readC = await readApiJson(request, `/items/${c.id}`);
  expect(readC).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });

  const { items } = await readBoardItems(request, (await fetchDefaultBoard(request, setup.workflow.id)).id);
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) carries(item, 'board item');
  const listed = await readApiJson(request, `/workflows/${setup.workflow.id}/items`);
  expect(listed.length).toBeGreaterThan(0);
  for (const item of listed) carries(item, 'workflow item');
});
