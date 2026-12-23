import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { placeOnBoard } from '../helpers/apiSurfaceState';
import { expectNoWorkflow, moveItemRaw, seedWorkflowItemIn } from '../helpers/itemStatusSetup';
import {
  fetchDefaultBoard,
  fetchItem,
  moveItem,
  moveProject,
  pinItemCreatedAt,
  pinItemPosition,
  seedDoneItem,
  seedItem,
  seedPositionedItems,
  seedProject,
  seedWorkflow,
  seedWorkflowWithColumns,
  updateProject,
} from '../helpers/seed';

// A Free item reparented between a project that uses no workflow and one that uses a workflow (wiki item-attachment
// §9, wiki item-positioning §7.3): what it holds after the write, and where it enters or leaves a workflow's order.
// Every item move below leaves the item Free: `isAttached: false`, with the new parent. The last tests move a project
// instead, so that it comes to use a workflow, and read where its items enter the order.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

// A project on a workflow with phases `w1` and `w2`, one column over each.
async function seedWorkflowProject(request: APIRequestContext, name: string) {
  const { project, workflow, phases } = await seedWorkflowWithColumns(request, name, ['w1', 'w2']);
  return { project, workflow, w1: phases[0], w2: phases[1] };
}

const under = (parentId: string) => ({ parentId, isAttached: false });

test('ATT-5.11: a Free item reparented from a project with no workflow into one that uses a workflow', async ({
  request,
}) => {
  const wf2 = await seedWorkflowProject(request, 'ATT-5.11 P2');
  const p0 = await seedProject(request, { name: 'ATT-5.11 P0' });
  const b = await seedItem(request, {
    title: 'B',
    projectId: wf2.project.id,
    workphaseId: wf2.w2.id,
    status: 'active',
  });
  const x = await seedWorkflowItemIn(request, p0.id, { title: 'X', status: 'active' });
  const y = await seedItem(request, { title: 'Y', projectId: p0.id });
  const z = await seedDoneItem(request, { title: 'Z', projectId: p0.id });
  const v = await seedItem(request, { title: 'V' });
  const x2 = await seedWorkflowItemIn(request, p0.id, { title: 'X2', status: 'active' });
  // Given: B is Active in w2; P0 holds no workflow, and the four items are Free, with the statuses the case names. X
  // is saved as Workflow, so it's tracked by Workflow once it arrives, and so is X2, its twin for the write naming w2.
  expect(await fetchItem(request, b.id)).toMatchObject({ status: 'active', workphaseId: wf2.w2.id });
  await expectNoWorkflow(request, p0.id);
  for (const item of [x, x2]) {
    expect(item, item.title).toMatchObject({
      projectId: p0.id,
      parentId: null,
      isAttached: 0,
      status: 'active',
      workphaseId: null,
      trackingMode: 'workflow',
    });
  }
  expect([x, y, z, v].map(item => item.workphaseId)).toEqual([null, null, null, null]);
  expect([x, y, z, v].map(item => item.isAttached)).toEqual([0, 0, 0, 0]);
  expect([(await fetchItem(request, x.id)).status, (await fetchItem(request, y.id)).status]).toEqual([
    'active',
    'backlog',
  ]);
  expect((await fetchItem(request, z.id)).status).toBe('done');
  expect(await fetchItem(request, v.id)).toMatchObject({ projectId: null, status: 'backlog' });
  const last = (await fetchItem(request, b.id)).position as number;

  // Each is accepted with no workphase named.
  const moved: Record<string, Awaited<ReturnType<typeof moveItem>>> = {};
  for (const item of [x, y, z, v]) moved[item.id] = await moveItem(request, item.id, under(b.id));

  expect([x, y, z, v].map(item => moved[item.id].projectId)).toEqual(Array(4).fill(wf2.project.id));
  expect([x, y, z, v].map(item => moved[item.id].status)).toEqual(['active', 'backlog', 'done', 'backlog']);
  expect([x, y, z, v].map(item => moved[item.id].workphaseId)).toEqual([null, null, null, null]);

  // A Backlog or Active item takes a place at the end of WF2's order, and a Done item holds none.
  const [px, py, pv] = [x, y, v].map(item => moved[item.id].position as number);
  expect(px).toBeGreaterThan(last);
  expect(py).toBeGreaterThan(px);
  expect(pv).toBeGreaterThan(py);
  expect(moved[z.id].position).toBeNull();

  // The board of WF2 lists the Active item in Unsorted, the Backlog item in Backlog and the Done item in Done.
  const board = await fetchDefaultBoard(request, wf2.workflow.id);
  expect(await placeOnBoard(request, board.id, x.id)).toEqual(['invalid']);
  expect(await placeOnBoard(request, board.id, y.id)).toEqual(['backlog']);
  expect(await placeOnBoard(request, board.id, z.id)).toEqual(['done']);

  // Naming w2 instead, the Active item is Active in w2.
  const named = await moveItem(request, x2.id, { ...under(b.id), workphaseId: wf2.w2.id });
  expect(named).toMatchObject({ status: 'active', workphaseId: wf2.w2.id });
  expect(await fetchItem(request, x2.id)).toMatchObject({
    projectId: wf2.project.id,
    parentId: b.id,
    isAttached: 0,
    status: 'active',
    workphaseId: wf2.w2.id,
    trackingMode: 'workflow',
  });
});

test('ATT-5.17: a reparent between two places that use no workflow changes no status or workphase', async ({
  request,
}) => {
  const p0 = await seedProject(request, { name: 'ATT-5.17 P0' });
  const p3 = await seedProject(request, { name: 'ATT-5.17 P3' });
  const x = await seedItem(request, { title: 'X', projectId: p0.id, status: 'active' });
  const z = await seedDoneItem(request, { title: 'Z', projectId: p0.id });
  const b = await seedItem(request, { title: 'B', projectId: p3.id });
  const inP0 = await seedItem(request, { title: 'In P0', projectId: p0.id });
  const v = await seedItem(request, { title: 'V' });
  // Given: X holds no workphase, Z is Done with a completion time, and V has no project.
  expect(x.workphaseId).toBeNull();
  expect((await fetchItem(request, z.id)).status).toBe('done');
  expect(z.completedAt).toEqual(expect.any(Number));
  expect(v.projectId).toBeNull();

  const movedX = await moveItem(request, x.id, under(b.id));
  const movedZ = await moveItem(request, z.id, under(b.id));
  const movedV = await moveItem(request, v.id, under(inP0.id));

  expect([movedX.projectId, movedZ.projectId, movedV.projectId]).toEqual([p3.id, p3.id, p0.id]);
  expect([movedX.status, movedZ.status, movedV.status]).toEqual(['active', 'done', 'backlog']);
  for (const item of [movedX, movedZ, movedV]) {
    expect(item.workphaseId).toBeNull();
    expect(item.position).toBeNull();
  }
  expect(movedZ.completedAt).toBe(z.completedAt);
});

test('TC-7.21: a Free item moved from a project that uses no workflow under an item of one that uses a workflow enters the order', async ({
  request,
}) => {
  const wf = await seedWorkflowProject(request, 'TC-7.21 P1');
  const p0 = await seedProject(request, { name: 'TC-7.21 P0' });
  const first = await seedItem(request, { title: 'First', projectId: wf.project.id });
  const b = await seedItem(request, { title: 'B', projectId: wf.project.id });
  const x = await seedItem(request, { title: 'X', projectId: p0.id });
  const y = await seedItem(request, { title: 'Y', projectId: p0.id, status: 'active' });
  const x2 = await seedItem(request, { title: 'X2', projectId: p0.id });
  await pinItemPosition(request, first.id, 3);
  await pinItemPosition(request, b.id, 6);
  // Given: the workflow's true last Free item is at 6, and X and Y hold no position.
  expect((await fetchItem(request, b.id)).position).toBe(6);
  expect([x.position, y.position]).toEqual([null, null]);

  const intoX = await moveItem(request, x.id, under(b.id));
  expect(intoX.position).toBe(7);
  expect(intoX.positionScope).toBe('workflow');
  expect((await moveItem(request, y.id, under(b.id))).position).toBe(8);

  // A write that names an anchor and a side places the item there: between `first` and `b`.
  const placed = await moveItem(request, x2.id, { ...under(b.id), anchorId: first.id, side: 'after' });
  expect(placed.position).toBeGreaterThan(3);
  expect(placed.position).toBeLessThan(6);
});

test('TC-7.21: a Free item moved back under an item of a project that uses no workflow leaves the order', async ({
  request,
}) => {
  const wf = await seedWorkflowProject(request, 'TC-7.21 P1 leaving');
  const p0 = await seedProject(request, { name: 'TC-7.21 P0 leaving' });
  const b = await seedItem(request, { title: 'B', projectId: wf.project.id });
  const x = await seedItem(request, { title: 'X', projectId: p0.id });
  const home = await seedItem(request, { title: 'In P0', projectId: p0.id });
  await pinItemPosition(request, b.id, 6);
  // Given: X holds a place in the workflow's order, after B.
  const intoX = await moveItem(request, x.id, under(b.id));
  expect(intoX).toMatchObject({ position: 7, positionScope: 'workflow' });

  const outX = await moveItem(request, x.id, under(home.id));
  expect(outX.position).toBeNull();
  expect(outX.positionScope).toBe('none');
});

test('ATT-5.16: a Free item reparented out into a project that uses no workflow keeps its status and loses its workphase and its place in an order', async ({
  request,
}) => {
  const wf1 = await seedWorkflowProject(request, 'ATT-5.16 P1');
  const p0 = await seedProject(request, { name: 'ATT-5.16 P0' });
  const x = await seedItem(request, { title: 'X', projectId: wf1.project.id, workphaseId: wf1.w1.id });
  const x2 = await seedItem(request, { title: 'X2', parentId: x.id, isAttached: false, workphaseId: wf1.w1.id });
  const y = await seedItem(request, { title: 'Y', projectId: wf1.project.id });
  const z = await seedDoneItem(request, { title: 'Z', projectId: wf1.project.id });
  const b = await seedItem(request, { title: 'B', projectId: p0.id });
  // Given: X and X2 Free and Active in w1, X2 a detached child of X; Y Free Backlog and Z Free Done, each in P1; P0
  // with no workflow.
  await expectNoWorkflow(request, p0.id);
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    workphaseId: wf1.w1.id,
    parentId: null,
    position: expect.any(Number),
  });
  expect(await fetchItem(request, x2.id)).toMatchObject({
    status: 'active',
    workphaseId: wf1.w1.id,
    parentId: x.id,
    isAttached: 0,
  });
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'backlog', position: expect.any(Number) });
  expect(z.completedAt).toEqual(expect.any(Number));

  await moveItem(request, x.id, under(b.id));
  for (const item of [x, x2]) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({
      projectId: p0.id,
      status: 'active',
      workphaseId: null,
      position: null,
      positionScope: 'none',
    });
  }
  await moveItem(request, y.id, under(b.id));
  expect(await fetchItem(request, y.id)).toMatchObject({ projectId: p0.id, status: 'backlog', position: null });
  await moveItem(request, z.id, under(b.id));
  expect(await fetchItem(request, z.id)).toMatchObject({
    projectId: p0.id,
    status: 'done',
    completedAt: z.completedAt,
  });

  // A workphase named for any of them is refused: the item has no workflow to take one from.
  for (const item of [x, x2, y, z]) {
    const refused = await moveItemRaw(request, item.id, { workphaseId: wf1.w1.id });
    expect(refused.status, item.title).toBe(400);
    expect(refused.body.error, item.title).toMatch(/no workflow to take a workphase from/);
  }
});

test('ATT-5.19: an Active item that arrives in a project that uses a workflow is tracked by its saved choice', async ({
  request,
}) => {
  const wf2 = await seedWorkflowProject(request, 'ATT-5.19 P2');
  const board = await fetchDefaultBoard(request, wf2.workflow.id);
  const p0 = await seedProject(request, { name: 'ATT-5.19 P0' });
  const b = await seedItem(request, { title: 'B', projectId: wf2.project.id, workphaseId: wf2.w2.id });
  const x = await seedItem(request, { title: 'X', projectId: p0.id, status: 'active', trackingMode: 'quick' });
  const y = await seedWorkflowItemIn(request, p0.id, { title: 'Y', status: 'active' });
  const c = await seedItem(request, {
    title: 'C',
    parentId: x.id,
    isAttached: false,
    status: 'active',
    trackingMode: 'quick',
  });
  // Given: P0 uses no workflow; X, Y and C are Free and Active with no workphase, X and C saved as Quick and Y as
  // Workflow; C is X's detached child; B is in w2, and the board has a column over each workphase.
  await expectNoWorkflow(request, p0.id);
  const given = { x: 'quick', y: 'workflow', c: 'quick' } as const;
  for (const [item, mode] of [
    [x, given.x],
    [y, given.y],
    [c, given.c],
  ] as const) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({
      status: 'active',
      workphaseId: null,
      isAttached: 0,
      trackingMode: mode,
    });
  }
  expect(await placeOnBoard(request, board.id, b.id)).toEqual([`column:${wf2.w2.id}`]);

  for (const item of [x, y]) {
    expect((await moveItemRaw(request, item.id, under(b.id))).status, item.title).toBe(200);
  }
  for (const [item, mode] of [
    [x, given.x],
    [y, given.y],
    [c, given.c],
  ] as const) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({
      projectId: wf2.project.id,
      status: 'active',
      workphaseId: null,
      trackingMode: mode,
    });
  }
  // X and C where the board shows w1's items, Y in Unsorted's invalid items, and neither X nor C there.
  expect(await placeOnBoard(request, board.id, x.id)).toEqual([`column:${wf2.w1.id}`]);
  expect(await placeOnBoard(request, board.id, c.id)).toEqual([`column:${wf2.w1.id}`]);
  expect(await placeOnBoard(request, board.id, y.id)).toEqual(['invalid']);
});

// Moments on the hour, for the oldest-first order: `at(9)` is 09:00, `at(10)` 10:00 and `at(11)` 11:00.
const at = (hour: number) => Date.UTC(2026, 0, 1, hour);

// TC-7.26's workflow `W`, whose order holds Free items `A` at 1.0 and `B` at 2.0, and project `U` using it.
async function seedOrderedWorkflow(request: APIRequestContext, name: string) {
  const { project: u, workflow } = await seedWorkflowWithColumns(request, `${name} U`, ['Todo']);
  const { a, b } = await seedPositionedItems(request, [
    { key: 'a', title: 'A', projectId: u.id, position: 1.0 },
    { key: 'b', title: 'B', projectId: u.id, position: 2.0 },
  ]);
  expect(await fetchItem(request, a.id)).toMatchObject({ position: 1.0, parentId: null });
  expect(await fetchItem(request, b.id)).toMatchObject({ position: 2.0, parentId: null });
  return { u, workflow };
}

// TC-7.26's project `N`, which uses no workflow, holding X, Backlog, created at 10:00, Y, Active, created at 09:00,
// and Z, Done, each with no position, and S, attached to X.
async function seedArrivingProject(request: APIRequestContext, name: string) {
  const n = await seedProject(request, { name: `${name} N` });
  const x = await seedItem(request, { title: 'X', projectId: n.id });
  const y = await seedItem(request, { title: 'Y', projectId: n.id, status: 'active' });
  const z = await seedDoneItem(request, { title: 'Z', projectId: n.id });
  const s = await seedItem(request, { title: 'S', parentId: x.id });
  await pinItemCreatedAt(request, x.id, at(10));
  await pinItemCreatedAt(request, y.id, at(9));
  await expectNoWorkflow(request, n.id);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', position: null, createdAt: at(10) });
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'active', position: null, createdAt: at(9) });
  expect(await fetchItem(request, z.id)).toMatchObject({ status: 'done', position: null });
  const sGiven = await fetchItem(request, s.id);
  expect(sGiven).toMatchObject({ parentId: x.id, isAttached: 1, position: expect.any(Number) });
  return { n, x, y, z, s, sPosition: sGiven.position as number };
}

const reparentingWrites = {
  move: (request: APIRequestContext, id: string, parentId: string) => moveProject(request, id, { parentId }),
  edit: (request: APIRequestContext, id: string, parentId: string) => updateProject(request, id, { parentId }),
};

test('TC-7.26: a project that comes to use a workflow, having used none, places its Free Backlog and Active items that hold no position at the end of the order, oldest first', async ({
  request,
}) => {
  for (const [label, write] of Object.entries(reparentingWrites)) {
    const { u } = await seedOrderedWorkflow(request, `TC-7.26 ${label}`);
    const { n, x, y, z, s, sPosition } = await seedArrivingProject(request, `TC-7.26 ${label}`);
    await write(request, n.id, u.id);
    expect((await fetchItem(request, y.id)).position, label).toBe(3);
    expect((await fetchItem(request, x.id)).position, label).toBe(4);
    expect((await fetchItem(request, z.id)).position, label).toBeNull();
    expect((await fetchItem(request, s.id)).position, label).toBe(sPosition);
  }

  // Starting again: a workflow created for N instead, an order with no item yet.
  const { n, x, y } = await seedArrivingProject(request, 'TC-7.26 own workflow');
  await seedWorkflow(request, n.id, 'TC-7.26 WN');
  expect((await fetchItem(request, y.id)).position).toBe(1.0);
  expect((await fetchItem(request, x.id)).position).toBe(2);

  // Two items created at the same moment: the one whose id sorts first is placed first.
  const { u } = await seedOrderedWorkflow(request, 'TC-7.26 tie');
  const tied = await seedProject(request, { name: 'TC-7.26 tie N' });
  const pair = [
    await seedItem(request, { title: 'P', projectId: tied.id }),
    await seedItem(request, { title: 'Q', projectId: tied.id }),
  ];
  for (const item of pair) await pinItemCreatedAt(request, item.id, at(9));
  for (const item of pair) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({ createdAt: at(9), position: null });
  }
  await moveProject(request, tied.id, { parentId: u.id });
  const [first, second] = [...pair].sort((p, q) => (p.id < q.id ? -1 : 1));
  expect((await fetchItem(request, first.id)).position).toBe(3);
  expect((await fetchItem(request, second.id)).position).toBe(4);
});

test('TC-7.27: the items of a project’s descendants that come to use the workflow through it join one oldest-first order with its own', async ({
  request,
}) => {
  const { u } = await seedOrderedWorkflow(request, 'TC-7.27');
  const n = await seedProject(request, { name: 'TC-7.27 N' });
  const n1 = await seedProject(request, { name: 'TC-7.27 N1', parentId: n.id });
  const n2 = await seedProject(request, { name: 'TC-7.27 N2', parentId: n.id });
  const w2 = await seedWorkflow(request, n2.id, 'TC-7.27 W2');
  const x = await seedItem(request, { title: 'X', projectId: n.id });
  const y = await seedItem(request, { title: 'Y', projectId: n1.id });
  const v = await seedItem(request, { title: 'V', projectId: n1.id, status: 'active' });
  const q = await seedItem(request, { title: 'Q', projectId: n2.id });
  await pinItemCreatedAt(request, x.id, at(10));
  await pinItemCreatedAt(request, y.id, at(9));
  await pinItemCreatedAt(request, v.id, at(11));
  await pinItemPosition(request, q.id, 5.0);
  // Given: N and N1 have no workflow, N2 owns W2; X, Y and V hold no position; Q is at 5.0 of W2's order.
  await expectNoWorkflow(request, n.id);
  await expectNoWorkflow(request, n1.id);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', position: null, createdAt: at(10) });
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'backlog', position: null, createdAt: at(9) });
  expect(await fetchItem(request, v.id)).toMatchObject({ status: 'active', position: null, createdAt: at(11) });
  expect(await fetchItem(request, q.id)).toMatchObject({ position: 5.0, effectiveWorkflowId: w2.id });

  await moveProject(request, n.id, { parentId: u.id });
  expect((await fetchItem(request, y.id)).position).toBe(3);
  expect((await fetchItem(request, x.id)).position).toBe(4);
  expect((await fetchItem(request, v.id)).position).toBe(5);
  expect(await fetchItem(request, q.id)).toMatchObject({ position: 5.0, effectiveWorkflowId: w2.id });
});
