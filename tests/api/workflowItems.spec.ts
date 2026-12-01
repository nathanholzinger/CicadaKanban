import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { API } from '../helpers/api';
import { readApiJson, readBoardItems } from '../helpers/apiSurfaceState';
import { holdsRowOf } from '../helpers/itemStatusSetup';
import {
  addWorkphases,
  fetchDefaultBoard,
  seedBareWorkflow,
  seedDoneItem,
  seedItem,
  seedProject,
  seedWorkflowWithColumns,
} from '../helpers/seed';

test.beforeAll(async () => {
  await resetAndSeedDb();
});

interface ListedItem {
  id: string;
  status: string;
  effectiveStatus: string;
  positionScope: string;
  depth: number;
}

// Reads the API's answer to GET /workflows/:id/items, as the server returned it. The list's order isn't promised.
const readWorkflowItems = (request: APIRequestContext, workflowId: string): Promise<ListedItem[]> =>
  readApiJson(request, `/workflows/${workflowId}/items`);

// The statuses, earliest first (wiki item-status §5): an Attached item reads as the later of its own status and
// its parent's.
const STATUS_ORDER = ['backlog', 'active', 'done'];
const later = (a: string, b: string) => (STATUS_ORDER.indexOf(a) >= STATUS_ORDER.indexOf(b) ? a : b);

// BCU-7's setup: project `P` owns workflow `WF` (workphases Todo, Doing), and its child `Q` has none, so uses `WF`.
// In `P`: `a` Free Backlog, `b` Free Active in Todo, `c` Free Done and `d` attached to `b`. In `Q`: `e` Free Backlog.
// Project `R` owns another workflow, `WF2`.
async function seedReadsSetup(request: APIRequestContext, name: string) {
  const {
    project: p,
    workflow: wf,
    phases: [todo, doing],
  } = await seedWorkflowWithColumns(request, `${name} P`, ['Todo', 'Doing']);
  const q = await seedProject(request, { name: `${name} Q`, parentId: p.id });
  const { project: r, workflow: wf2 } = await seedBareWorkflow(request, `${name} R`);
  await addWorkphases(request, wf2.id, ['Todo']);
  const a = await seedItem(request, { title: 'a', projectId: p.id });
  const b = await seedItem(request, { title: 'b', projectId: p.id, workphaseId: todo.id });
  const c = await seedDoneItem(request, { title: 'c', projectId: p.id });
  const d = await seedItem(request, { title: 'd', parentId: b.id, status: 'backlog' });
  const e = await seedItem(request, { title: 'e', projectId: q.id });
  return { p, q, r, wf, wf2, todo, doing, a, b, c, d, e };
}

test('BCU-7.1: a workflow read returns the workflow and its workphases, and no items', async ({ request }) => {
  const s = await seedReadsSetup(request, 'BCU-7.1');
  // Given: the projects that use WF hold five items.
  expect(await readWorkflowItems(request, s.wf.id)).toHaveLength(5);

  const res = await request.get(`${API}/workflows/${s.wf.id}`);
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.id).toBe(s.wf.id);
  expect(body.workphases.map((phase: { name: string }) => phase.name)).toEqual(['Todo', 'Doing']);
  expect(body).not.toHaveProperty('items');
  for (const item of [s.a, s.b, s.c, s.d, s.e]) expect(holdsRowOf(body, item.id), `item ${item.id}`).toBe(false);
});

test('BCU-7.2: a workflow item list returns every item of every project that uses it, in every status', async ({
  request,
}) => {
  const s = await seedReadsSetup(request, 'BCU-7.2');
  const list = await readWorkflowItems(request, s.wf.id);

  // Given: the statuses the setup made, read back from the answer's own items.
  const byId = new Map(list.map(item => [item.id, item]));
  expect([s.a, s.b, s.c].map(item => byId.get(item.id)?.status)).toEqual(['backlog', 'active', 'done']);

  // Each of the five once: the Backlog, Active and Done items, the Attached item, and the inheriting project's item.
  expect(list.map(item => item.id).sort()).toEqual([s.a.id, s.b.id, s.c.id, s.d.id, s.e.id].sort());

  const row = (id: string) => byId.get(id)!;
  expect(row(s.a.id).positionScope).toBe('workflow');
  expect(row(s.c.id).positionScope).toBe('none');
  expect(row(s.d.id).positionScope).toBe('attached-siblings');
  expect(row(s.d.id).effectiveStatus).toBe(later(row(s.d.id).status, row(s.b.id).status));

  // Each row carries its status, effective status, position scope and depth, the same depth its own read reports.
  for (const item of list) {
    expect(STATUS_ORDER, `status of ${item.id}`).toContain(item.status);
    expect(STATUS_ORDER, `effectiveStatus of ${item.id}`).toContain(item.effectiveStatus);
    expect(item.positionScope, `positionScope of ${item.id}`).toEqual(expect.any(String));
    expect(item.depth, `depth of ${item.id}`).toEqual(expect.any(Number));
    expect(item.depth, `depth of ${item.id}`).toBe((await readApiJson(request, `/items/${item.id}`)).depth);
  }
});

test('BCU-7.4: an item with no project, or whose project uses no workflow, is in no workflow list', async ({
  request,
}) => {
  const s = await seedReadsSetup(request, 'BCU-7.4');
  const g = await seedItem(request, { title: 'g' });
  const p0 = await seedProject(request, { name: 'BCU-7.4 P0' });
  const h = await seedItem(request, { title: 'h', projectId: p0.id });
  // Given: g holds no project, and h's project holds no workflow of its own.
  expect(g.projectId).toBeNull();
  expect(await readApiJson(request, `/workflows?projectId=${p0.id}`)).toEqual([]);

  for (const workflowId of [s.wf.id, s.wf2.id]) {
    const ids = (await readWorkflowItems(request, workflowId)).map(item => item.id);
    expect(ids).not.toContain(g.id);
    expect(ids).not.toContain(h.id);
  }
});

test("BCU-7.5: a board's items are its workflow's list", async ({ request }) => {
  const s = await seedReadsSetup(request, 'BCU-7.5');
  const board = await fetchDefaultBoard(request, s.wf.id);
  const listed = (await readWorkflowItems(request, s.wf.id)).map(item => item.id).sort();
  // Given: the list holds the five items of the setup.
  expect(listed).toEqual([s.a.id, s.b.id, s.c.id, s.d.id, s.e.id].sort());

  expect((await readBoardItems(request, board.id)).items.map(item => item.id).sort()).toEqual(listed);
});
