import { test, expect, type APIRequestContext } from '@playwright/test';
import { API } from '../helpers/api';
import { resetAndSeedDb } from '../helpers/db';
import { expectRefusal, readApiState } from '../helpers/apiSurfaceState';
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
// wiki item-positioning §3), driven through the API alone: what it refuses and accepts, and where a new Attached child lands under
// a parent with no workphase.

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
    const response = await request.patch(`${API}/items/${item.id}/move`, { data: { workphaseId: w2.id, ...extra } });
    expect(response.status(), JSON.stringify(extra)).toBe(200);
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
