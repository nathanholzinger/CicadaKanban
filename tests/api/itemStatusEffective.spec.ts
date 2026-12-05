import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { fetchItem, moveItem, seedItem } from '../helpers/seed';
import { holdsRowOf } from '../helpers/apiSurfaceState';
import { createItemRaw, editItemRaw, moveItemRaw, seedStatusSetup } from '../helpers/itemStatusSetup';

// Effective status (wiki item-status §5): an Attached item reads as the later of its own status and its parent's
// effective status. The setup: project P1 using a workflow with Todo, Doing and Review, in it P a Free Active
// item in Todo, C attached to P with own status backlog, and G attached to C with own status backlog.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

async function seedChain(request: APIRequestContext, name: string) {
  const setup = await seedStatusSetup(request, name);
  const p = await seedItem(request, { title: 'Parent P', projectId: setup.p1.id, workphaseId: setup.todo.id });
  const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'backlog' });
  const g = await seedItem(request, { title: 'G', parentId: c.id, status: 'backlog' });
  // Given: C and G are attached, each with its own status backlog, and P is Active.
  expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, status: 'backlog' });
  expect(await fetchItem(request, g.id)).toMatchObject({ isAttached: 1, status: 'backlog' });
  expect((await fetchItem(request, p.id)).status).toBe('active');
  return { setup, p, c, g };
}

test("STAT-7.1: a Free item's effective status is its own, whatever its parent's status", async ({ request }) => {
  const { setup, p } = await seedChain(request, 'STAT-7.1');
  const d = await seedItem(request, {
    title: 'D',
    parentId: p.id,
    isAttached: false,
    status: 'active',
    workphaseId: setup.todo.id,
  });
  expect(await fetchItem(request, d.id)).toMatchObject({ isAttached: 0, status: 'active' });

  for (const status of ['done', 'backlog']) {
    await moveItem(request, p.id, { status: status });
    expect(await fetchItem(request, d.id)).toMatchObject({ status: 'active', effectiveStatus: 'active' });
    // A top-level item's two are equal too.
    const parent = await fetchItem(request, p.id);
    expect(parent.effectiveStatus).toBe(parent.status);
  }
});

test("STAT-7.2: an Attached item's effective status is the later of its own and its parent's effective status", async ({
  request,
}) => {
  const { p, c } = await seedChain(request, 'STAT-7.2');
  expect(await fetchItem(request, c.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });

  await moveItem(request, p.id, { status: 'done' });
  expect(await fetchItem(request, c.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'done' });
  await moveItem(request, p.id, { status: 'backlog' });
  expect(await fetchItem(request, c.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'backlog' });
  await moveItem(request, p.id, { status: 'active' });
  await moveItem(request, c.id, { status: 'done' });
  expect(await fetchItem(request, c.id)).toMatchObject({ status: 'done', effectiveStatus: 'done' });
});

test('STAT-7.3: the chain reaches up through Attached ancestors to the first Free one', async ({ request }) => {
  const { p, c, g } = await seedChain(request, 'STAT-7.3');
  await moveItem(request, p.id, { status: 'done' });
  for (const item of [c, g]) {
    expect(await fetchItem(request, item.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'done' });
  }

  // D is Free, so P's status doesn't reach its attached child E.
  const d = await seedItem(request, { title: 'D', parentId: p.id, isAttached: false, status: 'backlog' });
  const e = await seedItem(request, { title: 'E', parentId: d.id, status: 'backlog' });
  expect(await fetchItem(request, d.id)).toMatchObject({ isAttached: 0, status: 'backlog' });
  expect(await fetchItem(request, e.id)).toMatchObject({ isAttached: 1, effectiveStatus: 'backlog' });
});

test('STAT-7.4: a write to a parent writes nothing to its Attached descendants', async ({ request }) => {
  const { p, c, g } = await seedChain(request, 'STAT-7.4');
  const noted = async () =>
    Promise.all(
      [c, g].map(async item => {
        const row = await fetchItem(request, item.id);
        return {
          status: row.status,
          workphaseId: row.workphaseId,
          position: row.position,
          completedAt: row.completedAt,
          updatedAt: row.updatedAt,
          activity: row.activity,
        };
      }),
    );
  const before = await noted();

  for (const status of ['done', 'backlog', 'active']) {
    await moveItem(request, p.id, { status: status });
    expect(await noted(), `after P is ${status}`).toEqual(before);
  }
});

test("STAT-7.5: an item's effective status is worked out from its ancestors when the answer leaves them out", async ({
  request,
}) => {
  const { p, c, g } = await seedChain(request, 'STAT-7.5');
  await moveItem(request, p.id, { status: 'done' });
  for (const item of [c, g]) {
    const answer = await fetchItem(request, item.id);
    expect(answer.effectiveStatus).toBe('done');
    // The answer holds no row of P, the item above it.
    expect(holdsRowOf(answer, p.id)).toBe(false);
  }
});

test('STAT-7.6: a write that carries effectiveStatus ignores it', async ({ request }) => {
  const { setup, c } = await seedChain(request, 'STAT-7.6');
  for (const value of ['done', 7, null]) {
    const created = await createItemRaw(request, { title: 'Created', projectId: setup.p1.id, effectiveStatus: value });
    expect(created.status, `create ${value}`).toBe(201);
    expect(created.body).toMatchObject({ status: 'backlog', effectiveStatus: 'backlog' });

    const edited = await editItemRaw(request, c.id, { title: 'C edited', effectiveStatus: value });
    expect(edited.status, `edit ${value}`).toBe(200);
    expect(edited.body).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });

    const moved = await moveItemRaw(request, c.id, { status: 'backlog', effectiveStatus: value });
    expect(moved.status, `move ${value}`).toBe(200);
    expect(moved.body).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });
  }
});
