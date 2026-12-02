import { test, expect } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { fetchItem, moveItem, seedDoneItem, seedItem, updateItem } from '../helpers/seed';
import {
  createItemRaw,
  editItemRaw,
  moveItemRaw,
  seedActiveInDoing,
  seedStatusSetup,
} from '../helpers/itemStatusSetup';

// When `completedAt` is set, kept and cleared (wiki item-status §6). An item's `completedAt` is the time of the write
// that made it Done, so a test brackets a write with the clock and expects the stamp between. The setup: project P1
// using workflow WF with Todo, Doing and Review.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

// Sends a write and returns its answer with the times, in ms, either side of it.
async function timed<T>(send: () => Promise<T>) {
  const before = Date.now();
  const answer = await send();
  return { answer, before, after: Date.now() };
}

// A later clock reading than `t`, so a write after it can't stamp the same millisecond.
const after = (t: number) => expect.poll(() => Date.now()).toBeGreaterThan(t);

// The server reads its own clock, and the two processes' readings can differ by a millisecond, so each side of the
// window is widened by CLOCK_SKEW_MS. That margin is wider than the skew: it tells the time of the write from a
// stored or a much older stamp, but not from one taken a few tens of milliseconds earlier. The Then names no precision.
const CLOCK_SKEW_MS = 50;
const expectStamp = (completedAt: unknown, window: { before: number; after: number }) => {
  expect(completedAt).toEqual(expect.any(Number));
  expect(completedAt as number).toBeGreaterThanOrEqual(window.before - CLOCK_SKEW_MS);
  expect(completedAt as number).toBeLessThanOrEqual(window.after + CLOCK_SKEW_MS);
};

test('STAT-8.1: a write that makes an item Done sets its completedAt', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-8.1');
  const x = await seedActiveInDoing(request, setup);
  const z = await seedItem(request, { title: 'Z', projectId: setup.p1.id });
  const w = await seedItem(request, { title: 'W', projectId: setup.p1.id, workphaseId: setup.todo.id });
  // Given: X is Active in a workphase, Z is Backlog, W is Active in Todo, and none holds a completedAt.
  for (const [item, status, workphaseId] of [
    [x, 'active', setup.doing.id],
    [z, 'backlog', null],
    [w, 'active', setup.todo.id],
  ] as const) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({ status, workphaseId, completedAt: null });
  }

  const create = await timed(() => createItemRaw(request, { title: 'Done', projectId: setup.p1.id, status: 'done' }));
  expect(create.answer.status).toBe(201);
  expectStamp(create.answer.body.completedAt, create);

  const edit = await timed(() => editItemRaw(request, x.id, { status: 'done' }));
  expect(edit.answer.status).toBe(200);
  expectStamp((await fetchItem(request, x.id)).completedAt, edit);

  const move = await timed(() => moveItemRaw(request, z.id, { status: 'done' }));
  expect(move.answer.status).toBe(200);
  expectStamp((await fetchItem(request, z.id)).completedAt, move);

  // An item in a workphase, dropped on a Done column: a move naming only the status.
  const drop = await timed(() => moveItemRaw(request, w.id, { status: 'done' }));
  expect(drop.answer.status).toBe(200);
  expectStamp((await fetchItem(request, w.id)).completedAt, drop);
});

test('STAT-8.2: a write that takes an item out of Done clears its completedAt', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-8.2');
  const toActive = await seedDoneItem(request, { title: 'To active', projectId: setup.p1.id });
  const toBacklog = await seedDoneItem(request, { title: 'To backlog', projectId: setup.p1.id });
  const toWorkphase = await seedDoneItem(request, { title: 'To workphase', projectId: setup.p1.id });
  for (const item of [toActive, toBacklog, toWorkphase]) {
    expect((await fetchItem(request, item.id)).completedAt).toEqual(expect.any(Number));
  }

  await moveItem(request, toActive.id, { status: 'active' });
  await moveItem(request, toBacklog.id, { status: 'backlog' });
  await moveItem(request, toWorkphase.id, { workphaseId: setup.doing.id });
  for (const item of [toActive, toBacklog, toWorkphase]) {
    expect((await fetchItem(request, item.id)).completedAt).toBeNull();
  }
  expect((await fetchItem(request, toWorkphase.id)).status).toBe('active');
});

test('STAT-8.3: a write that leaves an item Done keeps its completedAt', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-8.3');
  const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id });
  const host = await seedItem(request, { title: 'Host', projectId: setup.p1.id });
  const t = y.completedAt;
  await after(t);

  await updateItem(request, y.id, { title: 'Y edited' });
  expect((await fetchItem(request, y.id)).completedAt).toBe(t);
  await moveItem(request, y.id, { status: 'done' });
  expect((await fetchItem(request, y.id)).completedAt).toBe(t);
  await moveItem(request, y.id, { parentId: host.id, isAttached: false });
  expect(await fetchItem(request, y.id)).toMatchObject({ status: 'done', parentId: host.id, completedAt: t });
});

test("STAT-8.4: an Attached item's completedAt follows its own status", async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-8.4');
  const p = await seedActiveInDoing(request, setup, 'P');
  const c = await seedItem(request, { title: 'C', parentId: p.id });
  expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, completedAt: null });

  const done = await moveItemRaw(request, c.id, { status: 'done' });
  expect(done.status).toBe(200);
  const t = (await fetchItem(request, c.id)).completedAt;
  expect(t).toEqual(expect.any(Number));
  await after(t);

  await moveItem(request, c.id, { isAttached: false });
  expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 0, status: 'done', completedAt: t });
  // Set to active, the stamp is cleared.
  await moveItem(request, c.id, { status: 'active' });
  expect((await fetchItem(request, c.id)).completedAt).toBeNull();

  // An item created attached to P with status done has a completedAt from the time of the create.
  const created = await timed(() => createItemRaw(request, { title: 'Created done', parentId: p.id, status: 'done' }));
  expect(created.answer.status).toBe(201);
  expect(created.answer.body).toMatchObject({ isAttached: 1, status: 'done' });
  expectStamp(created.answer.body.completedAt, created);
});

test('STAT-8.5: attaching or detaching an item, and a change to its parent status, leave its completedAt alone', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-8.5');
  const x = await seedDoneItem(request, { title: 'X', projectId: setup.p1.id });
  const p = await seedActiveInDoing(request, setup, 'P');
  const t = x.completedAt;
  await after(t);

  const attached = await moveItemRaw(request, x.id, { parentId: p.id, isAttached: true });
  expect(attached.status).toBe(200);
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'done',
    completedAt: t,
    workphaseId: null,
    positionScope: 'attached-siblings',
  });
  expect((await fetchItem(request, x.id)).position).toEqual(expect.any(Number));

  for (const status of ['done', 'active']) {
    await moveItem(request, p.id, { status });
    expect((await fetchItem(request, x.id)).completedAt, `after P is ${status}`).toBe(t);
  }
  await moveItem(request, x.id, { isAttached: false });
  expect((await fetchItem(request, x.id)).completedAt).toBe(t);

  // An Active item attached to a Done one reads Done by derivation, with no completedAt of its own.
  const q = await seedDoneItem(request, { title: 'Q', projectId: setup.p1.id });
  const w = await seedItem(request, { title: 'W', parentId: q.id, status: 'active' });
  expect(await fetchItem(request, w.id)).toMatchObject({
    status: 'active',
    effectiveStatus: 'done',
    completedAt: null,
  });
});
