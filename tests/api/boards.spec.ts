import { test, expect } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { API as BASE } from '../helpers/api';
import { placeOnBoard, readApiJson } from '../helpers/apiSurfaceState';
import { seedNoWorkphaseBoard } from '../helpers/itemStatusSetup';
import {
  fetchDefaultBoard,
  fetchItem,
  moveItem,
  seedItem,
  seedTemplatedWorkflow,
  seedWorkflowWithColumns,
  pickWorkphases,
} from '../helpers/seed';

test.beforeAll(async () => {
  await resetAndSeedDb();
});

test(
  'creating a workflow bootstraps one board with 1:1 merged columns',
  { tag: ['@area-boards-columns-unsorted'] },
  async ({ request }) => {
    const { workflow } = await seedTemplatedWorkflow(request, 'Board Bootstrap Project');

    const res = await request.get(`${BASE}/boards?workflowId=${workflow.id}`);
    expect(res.ok()).toBeTruthy();
    const boards = await res.json();
    expect(boards.length).toBe(1);

    const detail = await (await request.get(`${BASE}/boards/${boards[0].id}`)).json();
    expect(detail.columns.map((c: { displayName: string }) => c.displayName)).toEqual([
      'Todo',
      'In Progress',
      'Review',
    ]);
    expect(detail.columns.every((c: { displayMode: string }) => c.displayMode === 'merged')).toBe(true);
  },
);

test(
  'GET /api/boards/:id returns the resolved column shape with items and unsorted state',
  { tag: ['@smoke', '@area-boards-columns-unsorted'] },
  async ({ request }) => {
    const { project, workflow } = await seedTemplatedWorkflow(request, 'Board Shape Project');
    const [todo] = pickWorkphases(workflow, 'Todo');

    const item = await (
      await request.post(`${BASE}/items`, {
        data: { title: 'Shape Item', projectId: project.id, workphaseId: todo.id },
      })
    ).json();

    const boards = await (await request.get(`${BASE}/boards?workflowId=${workflow.id}`)).json();
    const board = await (await request.get(`${BASE}/boards/${boards[0].id}`)).json();

    const todoCol = board.columns.find((c: { displayName: string }) => c.displayName === 'Todo');
    expect(todoCol.broken).toBe(false);
    expect(todoCol.entryWorkphaseId).toBe(todo.id);
    expect(todoCol.subRows[0].workphase.id).toBe(todo.id);
    expect(todoCol.subRows[0].items.map((i: { id: string }) => i.id)).toEqual([item.id]);
    expect(board.unsorted.needsAttention).toBe(false);
    expect(board.unsorted.uncovered).toEqual([]);
  },
);

test(
  'deleting the last remaining board is rejected; a non-last board deletes cleanly',
  { tag: ['@area-boards-columns-unsorted'] },
  async ({ request }) => {
    const { workflow } = await seedTemplatedWorkflow(request, 'Board Delete Project');
    const boards = await (await request.get(`${BASE}/boards?workflowId=${workflow.id}`)).json();

    const last = await request.delete(`${BASE}/boards/${boards[0].id}`);
    expect(last.status()).toBe(409);

    const second = await (
      await request.post(`${BASE}/boards`, {
        data: { workflowId: workflow.id, name: 'Second Board' },
      })
    ).json();
    const del = await request.delete(`${BASE}/boards/${second.id}`);
    expect(del.status()).toBe(204);

    const remaining = await (await request.get(`${BASE}/boards?workflowId=${workflow.id}`)).json();
    expect(remaining.map((b: { id: string }) => b.id)).not.toContain(second.id);
  },
);

test(
  'PUT /api/boards/:id persists rename and the showAttachedChildren toggle',
  { tag: ['@area-boards-columns-unsorted'] },
  async ({ request }) => {
    const { workflow } = await seedTemplatedWorkflow(request, 'Board Update Project');
    const boards = await (await request.get(`${BASE}/boards?workflowId=${workflow.id}`)).json();
    expect(boards[0].showAttachedChildren).toBe(1); // migration 0007 default

    const res = await request.put(`${BASE}/boards/${boards[0].id}`, {
      data: { name: 'Renamed View', showAttachedChildren: false },
    });
    expect(res.ok()).toBeTruthy();

    const updated = await (await request.get(`${BASE}/boards/${boards[0].id}`)).json();
    expect(updated.name).toBe('Renamed View');
    expect(updated.showAttachedChildren).toBe(0);
  },
);

const idsOf = (list: Array<{ id: string }>) => list.map(item => item.id).sort();

test('BCU-5.15: noWorkphaseItems lists each Free, Active item when the workflow has no workphase, whatever it is saved as', async ({
  request,
}) => {
  const { board, x, q, b, d, s } = await seedNoWorkphaseBoard(request, 'BCU-5.15');
  const { unsorted, attached } = await readApiJson(request, `/boards/${board.id}`);
  expect(idsOf(unsorted.noWorkphaseItems)).toEqual(idsOf([x, q]));
  expect(unsorted.invalidItems).toEqual([]);
  expect(unsorted.uncovered).toEqual([]);
  expect(await placeOnBoard(request, board.id, b.id)).toEqual(['backlog']);
  expect(await placeOnBoard(request, board.id, d.id)).toEqual(['done']);
  // S is a Stub in X's Card: listed among the attached, with X as its parent.
  expect(await placeOnBoard(request, board.id, s.id)).toEqual(['attached']);
  expect(attached.find((item: { id: string }) => item.id === s.id).parentId).toBe(x.id);

  // A workflow that has a workphase, whatever its items hold.
  const {
    project: p1,
    workflow,
    phases: [todo],
  } = await seedWorkflowWithColumns(request, 'BCU-5.15 WF', ['Todo']);
  await seedItem(request, { title: 'In Todo', projectId: p1.id, workphaseId: todo.id });
  await seedItem(request, { title: 'Quick', projectId: p1.id, status: 'active', trackingMode: 'quick' });
  await seedItem(request, { title: 'Backlog', projectId: p1.id });
  const cleared = await seedItem(request, { title: 'Cleared', projectId: p1.id, workphaseId: todo.id });
  await moveItem(request, cleared.id, { workphaseId: null });
  expect(await fetchItem(request, cleared.id)).toMatchObject({ status: 'active', workphaseId: null });
  const withPhases = await readApiJson(request, `/boards/${(await fetchDefaultBoard(request, workflow.id)).id}`);
  expect(withPhases.unsorted.noWorkphaseItems).toEqual([]);
});

test('BCU-5.16: needsAttention is true when noWorkphaseItems holds anything', async ({ request }) => {
  const { board, x, q } = await seedNoWorkphaseBoard(request, 'BCU-5.16');
  const before = (await readApiJson(request, `/boards/${board.id}`)).unsorted;
  expect(idsOf(before.noWorkphaseItems)).toEqual(idsOf([x, q]));
  expect(before.invalidItems).toEqual([]);
  expect(before.uncovered).toEqual([]);
  expect(before.needsAttention).toBe(true);

  for (const item of [x, q]) await moveItem(request, item.id, { status: 'backlog' });
  const after = (await readApiJson(request, `/boards/${board.id}`)).unsorted;
  expect(after.noWorkphaseItems).toEqual([]);
  expect(after.needsAttention).toBe(false);
});
