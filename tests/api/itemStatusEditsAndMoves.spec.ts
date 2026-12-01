import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson } from '../helpers/apiSurfaceState';
import {
  fetchDefaultBoard,
  fetchItem,
  moveItem,
  pinItemPosition,
  seedDoneItem,
  seedItem,
  setWorkphaseNotifies,
} from '../helpers/seed';
import { placeOnBoard, seedStatusSetup, KINDS, writeBy, writeOk, moveItemRaw } from '../helpers/itemStatusSetup';

// What an edit (PUT /items/:id) and a move (PATCH /items/:id/move) make of an item that names a workphase or a status
// (wiki item-status §4.2). The setup: WF with Todo, Doing and Review, and in P1, A a Free Active item
// in Todo at 1.0, B a Free Backlog item at 2.0, D a Free Done item with completedAt t, and C a Free Active item in Todo
// at 3.0. Each case holds for an edit and for a move that names the same values, so each runs once for both, except
// STAT-5.6 and STAT-5.7, which name a move, and STAT-5.8, which mixes the two.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

async function seedAtoD(request: APIRequestContext, name: string) {
  const setup = await seedStatusSetup(request, name);
  const a = await seedItem(request, { title: 'A', projectId: setup.p1.id, workphaseId: setup.todo.id });
  const b = await seedItem(request, { title: 'B', projectId: setup.p1.id });
  const c = await seedItem(request, { title: 'C', projectId: setup.p1.id, workphaseId: setup.todo.id });
  const d = await seedDoneItem(request, { title: 'D', projectId: setup.p1.id });
  await pinItemPosition(request, a.id, 1);
  await pinItemPosition(request, b.id, 2);
  await pinItemPosition(request, c.id, 3);
  // Given: each item holds what the setup says.
  expect(await fetchItem(request, a.id)).toMatchObject({
    status: 'active',
    workphaseId: setup.todo.id,
    position: 1,
  });
  expect(await fetchItem(request, b.id)).toMatchObject({ status: 'backlog', workphaseId: null, position: 2 });
  expect(await fetchItem(request, d.id)).toMatchObject({
    status: 'done',
    completedAt: d.completedAt,
    position: null,
  });
  expect(await fetchItem(request, c.id)).toMatchObject({
    status: 'active',
    workphaseId: setup.todo.id,
    position: 3,
  });
  return { setup, a, b, c, d, t: d.completedAt, board: await fetchDefaultBoard(request, setup.workflow.id) };
}

test('STAT-5.1: a write that names a workphase makes the item Active in it, whatever status it held', async ({
  request,
}) => {
  for (const kind of KINDS) {
    for (const withStatus of [false, true]) {
      const { setup, a, b, d } = await seedAtoD(request, `STAT-5.1 ${kind} ${withStatus}`);
      for (const item of [b, d, a]) {
        const answer = await writeBy(kind, request, item.id, {
          workphaseId: setup.review.id,
          ...(withStatus ? { status: 'active' } : {}),
        });
        expect(answer.status, `${kind} ${item.title}`).toBe(200);
        expect(await fetchItem(request, item.id)).toMatchObject({ status: 'active', workphaseId: setup.review.id });
      }
      expect((await fetchItem(request, d.id)).completedAt).toBeNull();
      // B and A keep their positions, and D takes one by the append fallback.
      expect((await fetchItem(request, b.id)).position).toBe(2);
      expect((await fetchItem(request, a.id)).position).toBe(1);
      expect((await fetchItem(request, d.id)).position).toBe(4);
    }
  }
});

test('STAT-5.2: a write that names a workphase and backlog or done is refused', async ({ request }) => {
  for (const kind of KINDS) {
    const { setup, a, b, d } = await seedAtoD(request, `STAT-5.2 ${kind}`);
    await setWorkphaseNotifies(request, setup.review.id);
    const notificationsBefore = (await readApiJson(request, '/notifications')).length;
    for (const item of [b, d, a]) {
      for (const status of ['backlog', 'done']) {
        const before = await fetchItem(request, item.id);
        const answer = await writeBy(kind, request, item.id, { workphaseId: setup.review.id, status });
        expect(answer.status, `${kind} ${item.title} ${status}`).toBe(400);
        expect(answer.body.error).toEqual(expect.stringMatching(/status/));
        expect(answer.body.error).toEqual(expect.stringMatching(/workphase/i));
        expect(answer.body.error).toEqual(expect.stringMatching(/active/i));
        expect(await fetchItem(request, item.id)).toEqual(before);
      }
    }
    expect((await readApiJson(request, '/notifications')).length).toBe(notificationsBefore);
  }
});

test('STAT-5.3: a write that names workphaseId null and no status clears the workphase and keeps the status', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const { a, b, d, t, board } = await seedAtoD(request, `STAT-5.3 ${kind}`);
    for (const item of [a, b, d]) {
      expect((await writeBy(kind, request, item.id, { workphaseId: null })).status, `${kind} ${item.title}`).toBe(200);
    }
    expect(await fetchItem(request, a.id)).toMatchObject({ status: 'active', workphaseId: null });
    expect(await placeOnBoard(request, board.id, a.id)).toEqual(['invalid']);
    // A null names no workphase, and it doesn't make B or D Active.
    expect(await fetchItem(request, b.id)).toMatchObject({ status: 'backlog', workphaseId: null });
    expect(await fetchItem(request, d.id)).toMatchObject({ status: 'done', completedAt: t });
  }
});

test('STAT-5.4: a write that names active and workphaseId null leaves the item Active with no workphase', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const { b, d, board } = await seedAtoD(request, `STAT-5.4 ${kind}`);
    for (const item of [d, b]) {
      const answer = await writeBy(kind, request, item.id, { status: 'active', workphaseId: null });
      expect(answer.status, `${kind} ${item.title}`).toBe(200);
      expect(await fetchItem(request, item.id)).toMatchObject({
        status: 'active',
        workphaseId: null,
        completedAt: null,
      });
      expect(await placeOnBoard(request, board.id, item.id)).toEqual(['invalid']);
    }
    // Naming only active, for a Done or a Backlog item, files it in Todo, the first workphase.
    const fresh = await seedAtoD(request, `STAT-5.4 only ${kind}`);
    for (const item of [fresh.d, fresh.b]) {
      await writeOk(kind, request, item.id, { status: 'active' });
      expect(await fetchItem(request, item.id)).toMatchObject({
        status: 'active',
        workphaseId: fresh.setup.todo.id,
      });
    }
  }
});

test('STAT-5.5: a write that names backlog or done and workphaseId null makes the item that status with no workphase', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const { a, c } = await seedAtoD(request, `STAT-5.5 ${kind}`);
    await writeOk(kind, request, a.id, { status: 'backlog', workphaseId: null });
    expect(await fetchItem(request, a.id)).toMatchObject({ status: 'backlog', workphaseId: null });
    await writeOk(kind, request, c.id, { status: 'done', workphaseId: null });
    const done = await fetchItem(request, c.id);
    expect(done).toMatchObject({ status: 'done', workphaseId: null, position: null });
    expect(done.completedAt).toEqual(expect.any(Number));
  }
});

test('STAT-5.6: a move that names an anchor for an item left with no place in an order is refused', async ({
  request,
}) => {
  const { setup, a, b, c, d } = await seedAtoD(request, 'STAT-5.6');
  const n = await seedItem(request, { title: 'N' });
  const m = await seedItem(request, { title: 'M', projectId: setup.p0.id, status: 'active' });
  const anchor = { anchorId: c.id, side: 'after' };
  const refuse = async (id: string, data: Record<string, unknown>) => {
    const before = await fetchItem(request, id);
    expect((await moveItemRaw(request, id, data)).status).toBe(400);
    expect(await fetchItem(request, id)).toEqual(before);
  };

  await refuse(a.id, { status: 'done', ...anchor });
  expect(await fetchItem(request, a.id)).toMatchObject({
    status: 'active',
    workphaseId: setup.todo.id,
    position: 1,
    completedAt: null,
  });
  await refuse(d.id, anchor);
  await refuse(n.id, anchor);
  await refuse(m.id, anchor);
  await refuse(b.id, { parentId: m.id, isAttached: false, ...anchor });
});

test('STAT-5.7: an Attached item made Done can still be placed among its siblings', async ({ request }) => {
  const { a } = await seedAtoD(request, 'STAT-5.7');
  const s1 = await seedItem(request, { title: 'S1', parentId: a.id });
  const s2 = await seedItem(request, { title: 'S2', parentId: a.id });
  const x = await seedItem(request, { title: 'X', parentId: a.id });
  // Given: the Stubs sit at 1, 2 and 3 among A's attached children.
  expect([s1.position, s2.position, x.position]).toEqual([1, 2, 3]);

  const answer = await moveItemRaw(request, x.id, { status: 'done', anchorId: s1.id, side: 'after' });
  expect(answer.status).toBe(200);
  expect(answer.body).toMatchObject({ status: 'done', position: 1.5, positionScope: 'attached-siblings' });
  expect(answer.body.completedAt).toEqual(expect.any(Number));
});

test('STAT-5.8: a write that detaches an item and names a workphase leaves a Free item, so the table applies', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const { setup, a } = await seedAtoD(request, `STAT-5.8 ${kind}`);
    const x = await seedItem(request, { title: 'X', parentId: a.id });
    expect(x.isAttached).toBe(1);

    await writeOk(kind, request, x.id, { isAttached: false, workphaseId: setup.review.id });
    expect(await fetchItem(request, x.id)).toMatchObject({
      isAttached: 0,
      status: 'active',
      workphaseId: setup.review.id,
    });

    // Attached again, a detach that names Review with backlog is refused, and X is as it was.
    await moveItem(request, x.id, { parentId: a.id, isAttached: true });
    const attached = await fetchItem(request, x.id);
    expect(attached).toMatchObject({ parentId: a.id, isAttached: 1 });
    const refused = await writeBy(kind, request, x.id, {
      isAttached: false,
      workphaseId: setup.review.id,
      status: 'backlog',
    });
    expect(refused.status).toBe(400);
    expect(await fetchItem(request, x.id)).toMatchObject({
      parentId: a.id,
      isAttached: 1,
      status: attached.status,
    });
  }
});
