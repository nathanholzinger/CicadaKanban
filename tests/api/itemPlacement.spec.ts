import { test, expect, type APIRequestContext } from '@playwright/test';
import { API } from '../helpers/api';
import { resetAndSeedDb } from '../helpers/db';
import { expectRefusal, readApiJson, readApiState } from '../helpers/apiSurfaceState';
import { KINDS, createItemRaw, writeOk } from '../helpers/itemStatusSetup';
import {
  addWorkphases,
  fetchItem,
  pinItemPosition,
  seedBareWorkflow,
  seedDoneItem,
  seedItem,
  seedPositionedItems,
} from '../helpers/seed';

// The placement an item move or create names (wiki positioning §2, wiki item-positioning §2.2,
// wiki item-positioning §3), driven through the API alone: what it refuses and accepts, where a new Attached child lands under
// a parent with no workphase, and what an edit or a move that names none keeps: the item's position, with no reindex
// (wiki item-positioning §2.1).

test.beforeEach(async () => {
  await resetAndSeedDb();
});

async function refusedMove(request: APIRequestContext, id: string, data: Record<string, unknown>) {
  return expectRefusal(await request.patch(`${API}/items/${id}/move`, { data }), 400);
}

test('TC-2.56: a move naming an anchor with no side is refused, with or without a workphase beside it', async ({
  request,
}) => {
  const { project, workflow } = await seedBareWorkflow(request, 'Anchor with no side');
  const [w1, w2] = await addWorkphases(request, workflow.id, ['W1', 'W2']);
  const { x, a } = await seedPositionedItems(request, [
    { key: 'x', title: 'X', projectId: project.id, workphaseId: w1.id, position: 2.0 },
    { key: 'a', title: 'A', projectId: project.id, workphaseId: w1.id, position: 5.0 },
  ]);
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: w1.id, position: 2.0 });
  expect(await fetchItem(request, a.id)).toMatchObject({
    status: 'active',
    parentId: null,
    workphaseId: w1.id,
    position: 5.0,
  });

  const before = await readApiState(request);
  for (const move of [{ anchorId: a.id }, { workphaseId: w2.id, anchorId: a.id }]) {
    await refusedMove(request, x.id, move);
    expect(await fetchItem(request, x.id)).toMatchObject({ workphaseId: w1.id, position: 2.0 });
    expect(await readApiState(request)).toEqual(before);
  }
});

test('TC-2.57: an anchor with no position, outside the moved item’s scope, is refused naming anchorId', async ({
  request,
}) => {
  const p = await seedBareWorkflow(request, 'P');
  const [pw] = await addWorkphases(request, p.workflow.id, ['Todo']);
  const r = await seedBareWorkflow(request, 'R');
  const [rw] = await addWorkphases(request, r.workflow.id, ['Todo']);
  const x = await seedItem(request, { title: 'X', projectId: p.project.id, workphaseId: pw.id });
  const e = await seedDoneItem(request, { title: 'E', projectId: r.project.id, workphaseId: rw.id });
  expect(r.workflow.id).not.toBe(p.workflow.id);
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    parentId: null,
    isAttached: 0,
    projectId: p.project.id,
  });
  expect(await fetchItem(request, e.id)).toMatchObject({
    status: 'done',
    parentId: null,
    projectId: r.project.id,
    position: null,
  });

  const before = await readApiState(request);
  expect(await refusedMove(request, x.id, { anchorId: e.id, side: 'after' })).toContain('anchorId');
  expect(await readApiState(request)).toEqual(before);
});

test('TC-2.58: an unread scope field or a null placement supplies no move intent, and a move names at least one of six things', async ({
  request,
}) => {
  const { project, workflow } = await seedBareWorkflow(request, 'No move intent');
  const [w1, w2] = await addWorkphases(request, workflow.id, ['W1', 'W2']);
  // X, Free and Active in W1 at 2.37: a fresh one for each accepted move, so each starts there.
  const seedX = async () => {
    const x = await seedItem(request, { title: 'X', projectId: project.id, workphaseId: w1.id });
    await pinItemPosition(request, x.id, 2.37);
    expect(await fetchItem(request, x.id)).toMatchObject({
      status: 'active',
      parentId: null,
      workphaseId: w1.id,
      position: 2.37,
    });
    return x;
  };

  const x = await seedX();
  const before = await readApiState(request);
  for (const move of [
    { scopeWorkphaseIds: [null] },
    { anchorId: null },
    { side: null },
    { anchorId: null, side: null },
  ]) {
    const error = await refusedMove(request, x.id, move);
    for (const field of ['workphaseId', 'parentId', 'isAttached', 'status', 'trackingMode', 'anchorId', 'side']) {
      expect(error, `${JSON.stringify(move)} names ${field}`).toContain(field);
    }
    expect(await readApiState(request)).toEqual(before);
  }

  for (const extra of [
    { scopeWorkphaseIds: [null] },
    { scopeWorkphaseIds: [] },
    { scopeWorkphaseIds: 'W1' },
    { scopeWorkphaseIds: 9 },
    { anchorId: null },
  ]) {
    const item = await seedX();
    await writeOk('move', request, item.id, { workphaseId: w2.id, ...extra });
    expect(await fetchItem(request, item.id), JSON.stringify(extra)).toMatchObject({
      workphaseId: w2.id,
      position: 2.37,
    });
  }
});

test('TC-3.6: a new Attached child of a parent with no workphase goes after its parent’s last child, or first at 1', async ({
  request,
}) => {
  const { project, workflow } = await seedBareWorkflow(request, 'Parent with no workphase');
  const [w1] = await addWorkphases(request, workflow.id, ['W1']);
  const p = await seedItem(request, { title: 'P', projectId: project.id });
  const empty = await seedItem(request, { title: 'P2', projectId: project.id });
  const c1 = await seedItem(request, { title: 'C1', projectId: project.id, parentId: p.id });
  const c2 = await seedItem(request, { title: 'C2', projectId: project.id, parentId: p.id });
  const q = await seedItem(request, { title: 'Q', projectId: project.id, workphaseId: w1.id });
  const q1 = await seedItem(request, { title: 'Q1', projectId: project.id, parentId: q.id });
  const q2 = await seedItem(request, { title: 'Q2', projectId: project.id, parentId: q.id });
  const free = await seedItem(request, { title: 'F', projectId: project.id, workphaseId: w1.id });
  // Every Free item, the two parents included, and Q's children sit past P's last child, so a create that read the
  // workflow's order or another parent's children would land past them.
  const pinned = [
    [q, 5],
    [free, 6],
    [q1, 7],
    [q2, 8],
    [p, 9],
    [empty, 10],
  ] as const;
  for (const [item, position] of pinned) await pinItemPosition(request, item.id, position);
  for (const [item, position] of pinned) expect((await fetchItem(request, item.id)).position).toBe(position);
  for (const child of [q1, q2])
    expect(await fetchItem(request, child.id)).toMatchObject({ parentId: q.id, isAttached: 1 });
  for (const parent of [p, empty])
    expect(await fetchItem(request, parent.id)).toMatchObject({ status: 'backlog', workphaseId: null, parentId: null });
  for (const [child, position] of [
    [c1, 1],
    [c2, 2],
  ] as const)
    expect(await fetchItem(request, child.id)).toMatchObject({ parentId: p.id, isAttached: 1, position });

  for (const [parent, position] of [
    [p, 3],
    [empty, 1],
  ] as const) {
    const created = await seedItem(request, {
      title: `New under ${parent.title}`,
      projectId: project.id,
      parentId: parent.id,
    });
    const expected = {
      parentId: parent.id,
      isAttached: 1,
      workphaseId: null,
      positionScope: 'attached-siblings',
      position,
    };
    expect(created).toMatchObject(expected);
    expect(await fetchItem(request, created.id)).toMatchObject(expected);
  }
});

// Every item GET /workflows/:id/items lists, by id, with the position the API answers for it.
async function positionsIn(request: APIRequestContext, workflowId: string): Promise<Record<string, number | null>> {
  const listed: Array<{ id: string; position: number | null }> = await readApiJson(
    request,
    `/workflows/${workflowId}/items`,
  );
  return Object.fromEntries(listed.map(item => [item.id, item.position]));
}

// Every item `readApiState` reaches (every workflow's items, every board's, and their children), by id, with the
// position GET /items/:id answers for it.
async function everyItemPosition(request: APIRequestContext): Promise<Record<string, number | null>> {
  const { details } = (await readApiState(request)) as { details: Record<string, { position: number | null }> };
  return Object.fromEntries(
    Object.entries(details)
      .filter(([key]) => key.startsWith('item/'))
      .map(([key, item]) => [key.slice('item/'.length), item.position]),
  );
}

test('TC-6.23: a write that keeps a Free item’s position reindexes nothing, though the next append would cross the magnitude threshold', async ({
  request,
}) => {
  // The case's first write names a move. The other three name a write, so they run once as edits and once as moves.
  for (const kind of KINDS) {
    const { project, workflow } = await seedBareWorkflow(request, `TC-6.23 ${kind}`);
    const [todo, doing] = await addWorkphases(request, workflow.id, ['Todo', 'Doing']);
    // Four items in the order, so the threshold is max(1000, 4 + 100) = 1000, and the next append, past B at 1200,
    // would cross it (wiki positioning §6).
    const { a, x, y, b } = await seedPositionedItems(request, [
      { key: 'a', title: 'A', projectId: project.id, workphaseId: todo.id, position: 1100 },
      { key: 'x', title: 'X', projectId: project.id, workphaseId: todo.id, position: 1150 },
      { key: 'y', title: 'Y', projectId: project.id, position: 1175 },
      { key: 'b', title: 'B', projectId: project.id, position: 1200 },
    ]);
    // Given: each Free and saved as Workflow, A and X Active in Todo, Y and B Backlog, and nothing else in WF.
    const free = { parentId: null, isAttached: 0, projectId: project.id, trackingMode: 'workflow' };
    for (const [item, status, workphaseId] of [
      [a, 'active', todo.id],
      [x, 'active', todo.id],
      [y, 'backlog', null],
      [b, 'backlog', null],
    ] as const) {
      const expected = { ...free, status, workphaseId, position: item.position };
      expect(await fetchItem(request, item.id), `${kind}: ${item.title}`).toMatchObject(expected);
    }
    expect(await positionsIn(request, workflow.id)).toEqual({
      [a.id]: 1100,
      [x.id]: 1150,
      [y.id]: 1175,
      [b.id]: 1200,
    });

    for (const { label, kind: writeKind, id, data, lands } of [
      { label: 'X to Doing', kind: 'move', id: x.id, data: { workphaseId: doing.id }, lands: {} },
      { label: 'X to Backlog', kind, id: x.id, data: { status: 'backlog' }, lands: {} },
      { label: 'Y to Active', kind, id: y.id, data: { status: 'active' }, lands: { workphaseId: todo.id } },
      { label: 'Y to Quick', kind, id: y.id, data: { trackingMode: 'quick' }, lands: { workphaseId: null } },
    ] as const) {
      const step = `${kind}: ${label}`;
      const before = await everyItemPosition(request);
      const answer = await writeOk(writeKind, request, id, data);
      // The write did what the case names, and the written item's position is as it was.
      expect(answer, step).toMatchObject({ ...data, ...lands, position: before[id] });
      // The answer discloses no reindex: absent or empty.
      if ('reindexed' in answer) expect(answer.reindexed, step).toEqual([]);
      // No other item's position changes, in WF or anywhere else.
      expect(await everyItemPosition(request), step).toEqual(before);
    }

    // The order still sits where its next append crosses the threshold: a create that names no placement reindexes
    // it, and discloses the reindex.
    const appended = await createItemRaw(request, { title: 'Appended', projectId: project.id });
    expect(appended.status, `${kind}: the append`).toBe(201);
    expect(appended.body.reindexed?.map((entry: { id: string }) => entry.id)).toEqual(
      expect.arrayContaining([a.id, x.id, y.id, b.id]),
    );
  }
});
