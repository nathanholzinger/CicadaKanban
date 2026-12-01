import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { seedItem, fetchItem } from '../helpers/seed';
import { createItemRaw, moveItemRaw, seedStatusSetup } from '../helpers/itemStatusSetup';

// What a status change, a workphase change and a create leave in an item's activity (wiki item-status §7.1). The words
// of an entry are the case's: it names the status or workphase an item left and the one it entered, and the one
// sentence the wiki words, `Moved from "Doing" to no workphase`. The setup: project P1 using WF with
// Todo, Doing and Review.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

interface Entry {
  id: string;
  type: string;
  content: string;
}

// The entries an item's activity gained since `known`, in the order the API lists them.
async function entriesSince(request: APIRequestContext, id: string, known: Entry[]): Promise<Entry[]> {
  const seen = new Set(known.map(entry => entry.id));
  return ((await fetchItem(request, id)).activity as Entry[]).filter(entry => !seen.has(entry.id));
}
const activityOf = async (request: APIRequestContext, id: string): Promise<Entry[]> =>
  (await fetchItem(request, id)).activity;

test('STAT-9.1: a write that changes an item status records an entry naming the status it left and the one it entered', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-9.1');
  const x = await seedItem(request, { title: 'X', projectId: setup.p1.id });
  const known = await activityOf(request, x.id);

  expect((await moveItemRaw(request, x.id, { status: 'done' })).status).toBe(200);
  const toDone = await entriesSince(request, x.id, known);
  // One entry, and it names the two statuses, not a workphase.
  expect(toDone).toHaveLength(1);
  // It reads from the status it left to the one it entered.
  expect(toDone[0].content).toMatch(/backlog.*done/);
  expect(toDone[0].content).not.toMatch(/"/);

  const afterFirst = await activityOf(request, x.id);
  expect((await moveItemRaw(request, x.id, { status: 'backlog' })).status).toBe(200);
  const toBacklog = await entriesSince(request, x.id, afterFirst);
  expect(toBacklog).toHaveLength(1);
  expect(toBacklog[0].content).toMatch(/done.*backlog/);
});

test('STAT-9.2: a write that changes an item workphase records an entry naming both, and no workphase for none', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-9.2');
  const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, workphaseId: setup.todo.id });
  let known = await activityOf(request, x.id);

  expect((await moveItemRaw(request, x.id, { workphaseId: setup.doing.id })).status).toBe(200);
  const toDoing = await entriesSince(request, x.id, known);
  expect(toDoing).toHaveLength(1);
  expect(toDoing[0].content).toEqual(expect.stringContaining('Todo'));
  expect(toDoing[0].content).toEqual(expect.stringContaining('Doing'));
  expect(toDoing[0].content).not.toMatch(/backlog|active|done/);

  known = await activityOf(request, x.id);
  expect((await moveItemRaw(request, x.id, { workphaseId: null })).status).toBe(200);
  const cleared = await entriesSince(request, x.id, known);
  expect(cleared.map(entry => entry.content)).toEqual(['Moved from "Doing" to no workphase']);

  // Filed in Review again: the entry names Review, and writes no workphase for the side that was none.
  known = await activityOf(request, x.id);
  expect((await moveItemRaw(request, x.id, { workphaseId: setup.review.id })).status).toBe(200);
  const filed = await entriesSince(request, x.id, known);
  expect(filed).toHaveLength(1);
  expect(filed[0].content).toEqual(expect.stringContaining('Review'));
  expect(filed[0].content).toEqual(expect.stringContaining('no workphase'));
});

test('STAT-9.3: a write that changes both records both entries, the status entry first', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-9.3');
  const x = await seedItem(request, { title: 'X', projectId: setup.p1.id });
  const z = await seedItem(request, { title: 'Z', projectId: setup.p1.id });
  for (const [item, write] of [
    [x, { workphaseId: setup.todo.id }],
    [z, { status: 'active' }],
  ] as const) {
    const known = await activityOf(request, item.id);
    expect((await moveItemRaw(request, item.id, write)).status).toBe(200);
    const gained = await entriesSince(request, item.id, known);
    expect(gained, item.title).toHaveLength(2);
    // The status entry, naming backlog and active, then the workphase entry, naming Todo.
    expect(gained[0].content).toMatch(/backlog.*active/);
    expect(gained[1].content).toEqual(expect.stringContaining('Todo'));
  }
});

test('STAT-9.4: a create records one entry, that the item was created', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-9.4');
  const created = await createItemRaw(request, {
    title: 'Created Active',
    projectId: setup.p1.id,
    workphaseId: setup.doing.id,
    status: 'active',
  });
  expect(created.status).toBe(201);
  const activity = await activityOf(request, created.body.id);
  // One entry, recording the creation and nothing for the status or the workphase it starts with.
  expect(activity).toHaveLength(1);
  expect(activity[0].content).toMatch(/created/i);
});

test("STAT-9.5: a parent's status change records nothing on its Attached descendants", async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-9.5');
  const p = await seedItem(request, { title: 'P', projectId: setup.p1.id, workphaseId: setup.todo.id });
  const c = await seedItem(request, { title: 'C', parentId: p.id });
  expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, parentId: p.id });
  const noted = await activityOf(request, c.id);

  expect((await moveItemRaw(request, p.id, { status: 'done' })).status).toBe(200);
  expect(await activityOf(request, c.id)).toEqual(noted);
});
