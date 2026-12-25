import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { placeOnBoard } from '../helpers/apiSurfaceState';
import {
  addWorkphases,
  deleteWorkphase,
  entriesSince,
  fetchDefaultBoard,
  fetchItem,
  moveItem,
  pinItemTracking,
  seedDoneItem,
  seedItem,
  seedPositionedItems,
  seedWorkflowWithColumns,
} from '../helpers/seed';
import {
  KINDS,
  createItemRaw,
  expectNoWorkflow,
  moveItemRaw,
  seedStatusSetup,
  seedWorkflowItemIn,
  writeBy,
  writeOk,
} from '../helpers/itemStatusSetup';

// A change of an item's saved Tracking choice, and what it files the item in, records and keeps (wiki item-status
// §2.3, §4.1, §4.3, §4.5, §4.7, §7.1, wiki item-attachment §2a, wiki item-positioning §2.1), driven through the API
// alone. The setup: WF with Todo, Doing and Review, a column over each, and project P1 using it. Where a case says a
// board of WF shows an item where it shows Todo's items, the board's answer places it as it places an item in Todo.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

// The setup, with Free Active item `T` in Todo: where the default board places T is where it shows Todo's items.
async function seedSetupWithTodoItem(request: APIRequestContext, name: string) {
  const setup = await seedStatusSetup(request, name);
  const board = await fetchDefaultBoard(request, setup.workflow.id);
  const t = await seedItem(request, { title: 'T', projectId: setup.p1.id, workphaseId: setup.todo.id });
  const todoPlace = await placeOnBoard(request, board.id, t.id);
  expect(todoPlace).toEqual([`column:${setup.todo.id}`]);
  return { ...setup, board, todoPlace };
}

const activeIn = (workphaseId: string | null) => ({ status: 'active', workphaseId });

// The entries an item's activity gained since `known`, by their words.
async function wordsSince(request: APIRequestContext, id: string, known: Awaited<ReturnType<typeof fetchItem>>) {
  return (await entriesSince(request, id, known.activity)).map(entry => entry.content);
}

test('STAT-2.4: a Free item is tracked by its saved choice, and by Quick, whatever it is saved as, where Workflow cannot track it', async ({
  request,
}) => {
  const {
    project: p1,
    workflow,
    phases: [todo, doing],
  } = await seedWorkflowWithColumns(request, 'STAT-2.4 P1', ['Todo', 'Doing']);
  const w = await seedItem(request, { title: 'W', projectId: p1.id });
  const q = await seedItem(request, { title: 'Q', projectId: p1.id, trackingMode: 'quick' });
  // Given: W and Q are Free Backlog, W saved as Workflow and Q as Quick.
  expect(await fetchItem(request, w.id)).toMatchObject({ status: 'backlog', parentId: null, trackingMode: 'workflow' });
  expect(await fetchItem(request, q.id)).toMatchObject({ status: 'backlog', parentId: null, trackingMode: 'quick' });

  const activate = async () => {
    for (const item of [w, q]) await moveItem(request, item.id, { status: 'active' });
  };
  const toBacklog = async () => {
    for (const item of [w, q]) await moveItem(request, item.id, { status: 'backlog' });
  };

  await activate();
  expect(await fetchItem(request, w.id)).toMatchObject(activeIn(todo.id));
  expect(await fetchItem(request, q.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });

  // With no workphase left, each is Active with none, and keeps its saved choice.
  await toBacklog();
  await deleteWorkphase(request, todo.id);
  await deleteWorkphase(request, doing.id);
  await activate();
  expect(await fetchItem(request, w.id)).toMatchObject({ ...activeIn(null), trackingMode: 'workflow' });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });

  // With a workphase again, W is filed in it, and Q is not.
  await toBacklog();
  const [next] = await addWorkphases(request, workflow.id, ['Next']);
  await activate();
  expect(await fetchItem(request, w.id)).toMatchObject({ ...activeIn(next.id), trackingMode: 'workflow' });
  expect(await fetchItem(request, q.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });

  // An item in a project that uses no workflow, and one with no project, each saved as Workflow. A create of
  // either that names no tracking saves Quick (wiki item-status §2.2): N is moved into P0 saved as Workflow, and V's
  // choice is written through the test route.
  const setup = await seedStatusSetup(request, 'STAT-2.4');
  const n = await seedWorkflowItemIn(request, setup.p0.id, { title: 'N' });
  const v = await seedItem(request, { title: 'V' });
  await pinItemTracking(request, v.id, 'workflow');
  await expectNoWorkflow(request, setup.p0.id);
  // Given: N is Free Backlog in P0, and V is Free Backlog with no project, each saved as Workflow.
  expect(await fetchItem(request, n.id), 'N').toMatchObject({ projectId: setup.p0.id, parentId: null });
  expect(await fetchItem(request, v.id), 'V').toMatchObject({ projectId: null, parentId: null });
  for (const item of [n, v]) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({
      status: 'backlog',
      workphaseId: null,
      trackingMode: 'workflow',
    });
    await moveItem(request, item.id, { status: 'active' });
    expect(await fetchItem(request, item.id), item.title).toMatchObject(activeIn(null));
  }
});

test('STAT-4.10: a create that names quick saves the item as Quick, and files it by that', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-4.10');
  const last = await seedItem(request, { title: 'Last', projectId: setup.p1.id });
  // Given: an item already in WF's order.
  expect(await fetchItem(request, last.id)).toMatchObject({ positionScope: 'workflow', position: expect.any(Number) });
  const lastPosition = (await fetchItem(request, last.id)).position;

  const quickActive = await createItemRaw(request, {
    title: 'Quick active',
    projectId: setup.p1.id,
    trackingMode: 'quick',
    status: 'active',
  });
  expect(quickActive.status).toBe(201);
  const readActive = await fetchItem(request, quickActive.body.id);
  expect(readActive).toMatchObject({ trackingMode: 'quick', ...activeIn(null), positionScope: 'workflow' });
  // It takes the end of WF's order.
  expect(readActive.position).toBeGreaterThan(lastPosition);

  const quickNoStatus = await createItemRaw(request, { title: 'Quick', projectId: setup.p1.id, trackingMode: 'quick' });
  expect(quickNoStatus.status).toBe(201);
  expect(await fetchItem(request, quickNoStatus.body.id)).toMatchObject({
    status: 'backlog',
    trackingMode: 'quick',
    workphaseId: null,
  });

  const quickDone = await createItemRaw(request, {
    title: 'Quick done',
    projectId: setup.p1.id,
    trackingMode: 'quick',
    status: 'done',
  });
  expect(quickDone.status).toBe(201);
  expect(await fetchItem(request, quickDone.body.id)).toMatchObject({
    status: 'done',
    trackingMode: 'quick',
    completedAt: expect.any(Number),
  });

  const workflowActive = await createItemRaw(request, {
    title: 'Workflow active',
    projectId: setup.p1.id,
    trackingMode: 'workflow',
    status: 'active',
  });
  expect(workflowActive.status).toBe(201);
  expect(await fetchItem(request, workflowActive.body.id)).toMatchObject({
    trackingMode: 'workflow',
    ...activeIn(setup.todo.id),
  });
});

for (const kind of KINDS) {
  test(`STAT-6.9: an item saved as Quick that enters Active with no workphase named holds none, though its workflow has workphases (${kind})`, async ({
    request,
  }) => {
    const setup = await seedSetupWithTodoItem(request, `STAT-6.9 ${kind}`);
    const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, trackingMode: 'quick' });
    const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id, trackingMode: 'quick' });
    // Given: X is Free Backlog and Y Free Done, each saved as Quick.
    expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', parentId: null, trackingMode: 'quick' });
    expect(await fetchItem(request, y.id)).toMatchObject({ status: 'done', parentId: null, trackingMode: 'quick' });

    for (const item of [x, y]) {
      const answer = await writeBy(kind, request, item.id, { status: 'active' });
      expect(answer.status, item.title).toBe(200);
      expect(await fetchItem(request, item.id), item.title).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
      expect(await placeOnBoard(request, setup.board.id, item.id), item.title).toEqual(setup.todoPlace);
    }
    expect((await fetchItem(request, y.id)).completedAt).toBeNull();
  });
}

for (const kind of KINDS) {
  test(`STAT-6.10: an attach and a detach keep the saved Tracking choice, and a write that attaches or detaches may set it (${kind})`, async ({
    request,
  }) => {
    const setup = await seedStatusSetup(request, `STAT-6.10 ${kind}`);
    const p = await seedItem(request, { title: 'P', projectId: setup.p1.id, workphaseId: setup.doing.id });
    const seedPair = async (suffix: string) => {
      const x = await seedItem(request, {
        title: `X${suffix}`,
        projectId: setup.p1.id,
        trackingMode: 'quick',
        status: 'active',
      });
      const y = await seedItem(request, { title: `Y${suffix}`, projectId: setup.p1.id, workphaseId: setup.todo.id });
      // Given: P is Active in Doing; X is Quick, Active with no workphase; Y is Workflow, Active in Todo.
      expect(await fetchItem(request, x.id)).toMatchObject({
        ...activeIn(null),
        parentId: null,
        trackingMode: 'quick',
      });
      expect(await fetchItem(request, y.id)).toMatchObject({
        ...activeIn(setup.todo.id),
        parentId: null,
        trackingMode: 'workflow',
      });
      return { x, y };
    };
    expect(await fetchItem(request, p.id)).toMatchObject(activeIn(setup.doing.id));
    const attach = (id: string, extra: Record<string, unknown> = {}) =>
      writeOk(kind, request, id, { parentId: p.id, isAttached: true, ...extra });
    const detach = (id: string) => writeOk(kind, request, id, { isAttached: false });

    // Naming no tracking, an attach and a detach keep each choice.
    const kept = await seedPair('');
    await attach(kept.x.id);
    await attach(kept.y.id);
    expect(await fetchItem(request, kept.x.id)).toMatchObject({ isAttached: 1, trackingMode: 'quick' });
    expect(await fetchItem(request, kept.y.id)).toMatchObject({ isAttached: 1, trackingMode: 'workflow' });
    await detach(kept.x.id);
    await detach(kept.y.id);
    expect(await fetchItem(request, kept.x.id)).toMatchObject({
      isAttached: 0,
      ...activeIn(null),
      trackingMode: 'quick',
    });
    expect(await fetchItem(request, kept.y.id)).toMatchObject({
      isAttached: 0,
      ...activeIn(setup.doing.id),
      trackingMode: 'workflow',
    });

    // An attach naming a choice saves it, and the detach files each by it.
    const set = await seedPair(' again');
    await attach(set.x.id, { trackingMode: 'workflow' });
    await attach(set.y.id, { trackingMode: 'quick' });
    expect(await fetchItem(request, set.x.id)).toMatchObject({
      isAttached: 1,
      workphaseId: null,
      trackingMode: 'workflow',
    });
    expect(await fetchItem(request, set.y.id)).toMatchObject({
      isAttached: 1,
      workphaseId: null,
      trackingMode: 'quick',
    });
    await detach(set.x.id);
    await detach(set.y.id);
    expect(await fetchItem(request, set.x.id)).toMatchObject(activeIn(setup.doing.id));
    expect(await fetchItem(request, set.y.id)).toMatchObject(activeIn(null));

    // A detach naming quick, of an attached item saved as Workflow.
    const z = await seedItem(request, { title: 'Z', parentId: p.id, status: 'active' });
    expect(await fetchItem(request, z.id)).toMatchObject({ isAttached: 1, trackingMode: 'workflow' });
    await writeOk(kind, request, z.id, { isAttached: false, trackingMode: 'quick' });
    expect(await fetchItem(request, z.id)).toMatchObject({ isAttached: 0, ...activeIn(null), trackingMode: 'quick' });
  });
}

for (const kind of KINDS) {
  test(`STAT-6.11: a child created Attached is filed by its saved choice once detached (${kind})`, async ({
    request,
  }) => {
    const setup = await seedSetupWithTodoItem(request, `STAT-6.11 ${kind}`);
    const p = await seedItem(request, { title: 'P', projectId: setup.p1.id, workphaseId: setup.doing.id });
    expect(await fetchItem(request, p.id)).toMatchObject({ ...activeIn(setup.doing.id), parentId: null });

    const c = await seedItem(request, { title: 'C', parentId: p.id, trackingMode: 'quick', status: 'active' });
    expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, trackingMode: 'quick' });
    await writeOk(kind, request, c.id, { isAttached: false });
    expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 0, ...activeIn(null), trackingMode: 'quick' });
    expect(await placeOnBoard(request, setup.board.id, c.id)).toEqual(setup.todoPlace);

    const d = await seedItem(request, { title: 'D', parentId: p.id, status: 'active' });
    expect(await fetchItem(request, d.id)).toMatchObject({ isAttached: 1 });
    await writeOk(kind, request, d.id, { isAttached: false });
    expect(await fetchItem(request, d.id)).toMatchObject({
      isAttached: 0,
      ...activeIn(setup.doing.id),
      trackingMode: 'workflow',
    });
  });
}

test('STAT-9.7: a write that changes an item’s saved Tracking choice records an entry naming the choice it left and the one it entered', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-9.7');
  const x = await seedItem(request, { title: 'X', projectId: setup.p1.id });
  expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', parentId: null, trackingMode: 'workflow' });

  for (const [mode, words] of [
    ['quick', ['Tracking changed from Workflow to Quick']],
    ['workflow', ['Tracking changed from Quick to Workflow']],
    ['workflow', []],
  ] as const) {
    const known = await fetchItem(request, x.id);
    await moveItem(request, x.id, { trackingMode: mode });
    expect(await wordsSince(request, x.id, known), mode).toEqual(words);
  }

  const host = await seedItem(request, { title: 'Host', projectId: setup.p1.id });
  const s = await seedItem(request, { title: 'S', parentId: host.id });
  const known = await fetchItem(request, s.id);
  expect(known).toMatchObject({ isAttached: 1, trackingMode: 'workflow' });
  await moveItem(request, s.id, { trackingMode: 'quick' });
  expect(await wordsSince(request, s.id, known)).toContain('Tracking changed from Workflow to Quick');
});

test('STAT-9.8: a write that changes the tracking with the status or the workphase records the Tracking entry first', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-9.8');
  const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, workphaseId: setup.todo.id });
  const q = await seedItem(request, { title: 'Q', projectId: setup.p1.id, trackingMode: 'quick' });
  const xKnown = await fetchItem(request, x.id);
  const qKnown = await fetchItem(request, q.id);
  expect(xKnown).toMatchObject({ ...activeIn(setup.todo.id), trackingMode: 'workflow' });
  expect(qKnown).toMatchObject({ status: 'backlog', trackingMode: 'quick' });

  await moveItem(request, x.id, { trackingMode: 'quick' });
  expect(await wordsSince(request, x.id, xKnown)).toEqual([
    'Tracking changed from Workflow to Quick',
    'Moved from "Todo" to no workphase',
  ]);

  await moveItem(request, q.id, { workphaseId: setup.review.id });
  const gained = await wordsSince(request, q.id, qKnown);
  expect(gained).toHaveLength(3);
  expect(gained[0]).toBe('Tracking changed from Quick to Workflow');
  expect(gained[1]).toMatch(/backlog.*active/);
  expect(gained[2]).toEqual(expect.stringContaining('Review'));
  expect(gained[2]).toEqual(expect.stringContaining('no workphase'));
});

test('STAT-9.9: a create records no entry for the Tracking choice it starts with', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-9.9');
  const created = await createItemRaw(request, {
    title: 'Quick',
    projectId: setup.p1.id,
    trackingMode: 'quick',
    status: 'active',
  });
  expect(created.status).toBe(201);
  const activity = (await fetchItem(request, created.body.id)).activity;
  expect(activity).toHaveLength(1);
  expect(activity[0].content).toMatch(/created/i);
});

for (const kind of KINDS) {
  test(`STAT-11.1: a write that names a workphase for an item that ends Free saves it as Workflow, and workphaseId: null changes no choice (${kind})`, async ({
    request,
  }) => {
    const setup = await seedSetupWithTodoItem(request, `STAT-11.1 ${kind}`);
    const quickActive = (title: string) =>
      seedItem(request, { title, projectId: setup.p1.id, trackingMode: 'quick', status: 'active' });
    const a = await quickActive('A');
    const b = await seedItem(request, { title: 'B', projectId: setup.p1.id, trackingMode: 'quick' });
    const d = await seedDoneItem(request, { title: 'D', projectId: setup.p1.id, trackingMode: 'quick' });
    const host = await seedItem(request, { title: 'Host', projectId: setup.p1.id, workphaseId: setup.doing.id });
    const s = await seedItem(request, { title: 'S', parentId: host.id, trackingMode: 'quick' });
    // Given: each saved as Quick; A Active with no workphase, B Backlog, D Done, S attached to Host, Active in Doing.
    expect(await fetchItem(request, a.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
    expect(await fetchItem(request, b.id)).toMatchObject({ status: 'backlog', trackingMode: 'quick' });
    expect(await fetchItem(request, d.id)).toMatchObject({ status: 'done', trackingMode: 'quick' });
    expect(await fetchItem(request, host.id)).toMatchObject(activeIn(setup.doing.id));
    expect(await fetchItem(request, s.id)).toMatchObject({ isAttached: 1, parentId: host.id, trackingMode: 'quick' });

    for (const item of [a, b, d]) {
      await writeOk(kind, request, item.id, { workphaseId: setup.review.id });
      expect(await fetchItem(request, item.id), item.title).toMatchObject({
        ...activeIn(setup.review.id),
        trackingMode: 'workflow',
      });
    }
    await writeOk(kind, request, s.id, { isAttached: false, workphaseId: setup.review.id });
    expect(await fetchItem(request, s.id)).toMatchObject({
      isAttached: 0,
      ...activeIn(setup.review.id),
      trackingMode: 'workflow',
    });

    // Starting again: workphaseId: null changes no choice.
    const a2 = await quickActive('A2');
    const b2 = await seedItem(request, { title: 'B2', projectId: setup.p1.id, trackingMode: 'quick' });
    expect(await fetchItem(request, a2.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
    expect(await fetchItem(request, b2.id)).toMatchObject({ status: 'backlog', trackingMode: 'quick' });
    await writeOk(kind, request, a2.id, { workphaseId: null });
    await writeOk(kind, request, b2.id, { status: 'active', workphaseId: null });
    for (const item of [a2, b2]) {
      expect(await fetchItem(request, item.id), item.title).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
    }
    const w = await seedItem(request, { title: 'W', projectId: setup.p1.id, workphaseId: setup.doing.id });
    expect(await fetchItem(request, w.id)).toMatchObject({ ...activeIn(setup.doing.id), trackingMode: 'workflow' });
    await writeOk(kind, request, w.id, { workphaseId: null });
    expect(await fetchItem(request, w.id)).toMatchObject({ ...activeIn(null), trackingMode: 'workflow' });
    expect(await placeOnBoard(request, setup.board.id, w.id)).toEqual(['invalid']);

    // A create naming Doing and no tracking.
    const created = await createItemRaw(request, {
      title: 'Created',
      projectId: setup.p1.id,
      workphaseId: setup.doing.id,
    });
    expect(created.status).toBe(201);
    expect(await fetchItem(request, created.body.id)).toMatchObject({
      ...activeIn(setup.doing.id),
      trackingMode: 'workflow',
    });
  });
}

for (const kind of KINDS) {
  test(`STAT-11.2: a change of tracking files a Free Active item by its new tracking (${kind})`, async ({
    request,
  }) => {
    const setup = await seedSetupWithTodoItem(request, `STAT-11.2 ${kind}`);
    const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, workphaseId: setup.doing.id });
    expect(await fetchItem(request, x.id)).toMatchObject({
      ...activeIn(setup.doing.id),
      parentId: null,
      trackingMode: 'workflow',
    });

    await writeOk(kind, request, x.id, { trackingMode: 'quick' });
    expect(await fetchItem(request, x.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
    expect(await placeOnBoard(request, setup.board.id, x.id)).toEqual(setup.todoPlace);
    await writeOk(kind, request, x.id, { trackingMode: 'workflow' });
    expect(await fetchItem(request, x.id)).toMatchObject({ ...activeIn(setup.todo.id), trackingMode: 'workflow' });

    // Starting again from X saved as Quick with no workphase, each time.
    const fromQuick = async (title: string) => {
      const item = await seedItem(request, { title, projectId: setup.p1.id, trackingMode: 'quick', status: 'active' });
      expect(await fetchItem(request, item.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
      return item;
    };
    const named = await fromQuick('X named');
    await writeOk(kind, request, named.id, { trackingMode: 'workflow', workphaseId: setup.review.id });
    expect(await fetchItem(request, named.id)).toMatchObject({
      ...activeIn(setup.review.id),
      trackingMode: 'workflow',
    });
    const cleared = await fromQuick('X cleared');
    await writeOk(kind, request, cleared.id, { trackingMode: 'workflow', workphaseId: null });
    expect(await fetchItem(request, cleared.id)).toMatchObject({ ...activeIn(null), trackingMode: 'workflow' });
    expect(await placeOnBoard(request, setup.board.id, cleared.id)).toEqual(['invalid']);
  });
}

for (const kind of KINDS) {
  test(`STAT-11.3: a change of tracking leaves the status and completedAt as they were, and a Backlog or Done item holds no workphase either way (${kind})`, async ({
    request,
  }) => {
    const setup = await seedStatusSetup(request, `STAT-11.3 ${kind}`);
    const b = await seedItem(request, { title: 'B', projectId: setup.p1.id });
    const d = await seedDoneItem(request, { title: 'D', projectId: setup.p1.id });
    const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, workphaseId: setup.doing.id });
    const expected: [{ id: string; title: string }, Record<string, unknown>][] = [
      [b, { status: 'backlog', workphaseId: null }],
      [d, { status: 'done', workphaseId: null, completedAt: d.completedAt }],
      [x, { status: 'active', completedAt: null }],
    ];
    // Given: each saved as Workflow; B Backlog, D Done at t, X Active in Doing.
    for (const [item, state] of expected) {
      expect(await fetchItem(request, item.id), item.title).toMatchObject({ ...state, trackingMode: 'workflow' });
    }
    expect(d.completedAt).toEqual(expect.any(Number));
    expect((await fetchItem(request, x.id)).workphaseId).toBe(setup.doing.id);

    for (const mode of ['quick', 'workflow']) {
      for (const [item, state] of expected) {
        await writeOk(kind, request, item.id, { trackingMode: mode });
        expect(await fetchItem(request, item.id), `${item.title} ${mode}`).toMatchObject({
          ...state,
          trackingMode: mode,
        });
      }
    }
  });
}

for (const kind of KINDS) {
  test(`STAT-11.4: a write that names the choice an item already holds files nothing (${kind})`, async ({
    request,
  }) => {
    const setup = await seedStatusSetup(request, `STAT-11.4 ${kind}`);
    const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, workphaseId: setup.doing.id });
    const q = await seedItem(request, { title: 'Q', projectId: setup.p1.id, trackingMode: 'quick', status: 'active' });
    const xKnown = await fetchItem(request, x.id);
    const qKnown = await fetchItem(request, q.id);
    expect(xKnown).toMatchObject({ ...activeIn(setup.doing.id), trackingMode: 'workflow' });
    expect(qKnown).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });

    expect((await writeBy(kind, request, x.id, { trackingMode: 'workflow' })).status).toBe(200);
    expect((await writeBy(kind, request, q.id, { trackingMode: 'quick' })).status).toBe(200);
    expect(await fetchItem(request, x.id)).toMatchObject(activeIn(setup.doing.id));
    expect(await fetchItem(request, q.id)).toMatchObject(activeIn(null));
    expect(await wordsSince(request, x.id, xKnown)).toEqual([]);
    expect(await wordsSince(request, q.id, qKnown)).toEqual([]);
  });
}

for (const kind of KINDS) {
  test(`STAT-11.5: an Attached item’s change of saved choice files nothing until it is detached (${kind})`, async ({
    request,
  }) => {
    const setup = await seedStatusSetup(request, `STAT-11.5 ${kind}`);
    const board = await fetchDefaultBoard(request, setup.workflow.id);
    const p = await seedItem(request, { title: 'P', projectId: setup.p1.id, workphaseId: setup.doing.id });
    const s = await seedItem(request, { title: 'S', parentId: p.id, status: 'active' });
    const t = await seedItem(request, { title: 'T', parentId: p.id, status: 'active', trackingMode: 'quick' });
    // Given: S and T attached to P, own status active, S saved as Workflow and T as Quick; P Active in Doing.
    expect(await fetchItem(request, p.id)).toMatchObject(activeIn(setup.doing.id));
    expect(await fetchItem(request, s.id)).toMatchObject({ isAttached: 1, status: 'active', trackingMode: 'workflow' });
    expect(await fetchItem(request, t.id)).toMatchObject({ isAttached: 1, status: 'active', trackingMode: 'quick' });

    for (const [item, mode] of [
      [s, 'quick'],
      [t, 'workflow'],
    ] as const) {
      expect((await writeBy(kind, request, item.id, { trackingMode: mode })).status, item.title).toBe(200);
      expect(await fetchItem(request, item.id), item.title).toMatchObject({
        trackingMode: mode,
        parentId: p.id,
        isAttached: 1,
        workphaseId: null,
        status: 'active',
      });
      // Still a Stub in P's Card: the board lists it among the attached, and P in Doing's column.
      expect(await placeOnBoard(request, board.id, item.id), item.title).toEqual(['attached']);
    }
    expect(await placeOnBoard(request, board.id, p.id)).toEqual([`column:${setup.doing.id}`]);

    await writeOk(kind, request, s.id, { isAttached: false });
    await writeOk(kind, request, t.id, { isAttached: false });
    expect(await fetchItem(request, s.id)).toMatchObject({ isAttached: 0, ...activeIn(null) });
    expect(await fetchItem(request, t.id)).toMatchObject({ isAttached: 0, ...activeIn(setup.doing.id) });
  });
}

test('TC-2.59: a change of tracking keeps the item’s position, and reindexes nothing', async ({ request }) => {
  const {
    project,
    phases: [todo, doing],
  } = await seedWorkflowWithColumns(request, 'TC-2.59', ['Todo', 'Doing']);
  const { a, x, b } = await seedPositionedItems(request, [
    { key: 'a', title: 'A', projectId: project.id, position: 1.0 },
    { key: 'x', title: 'X', projectId: project.id, workphaseId: doing.id, position: 2.37 },
    { key: 'b', title: 'B', projectId: project.id, position: 3.0 },
  ]);
  // Given: each Free and saved as Workflow; A and B Backlog, X Active in Doing.
  expect(await fetchItem(request, a.id)).toMatchObject({ status: 'backlog', position: 1.0, trackingMode: 'workflow' });
  expect(await fetchItem(request, x.id)).toMatchObject({
    ...activeIn(doing.id),
    position: 2.37,
    trackingMode: 'workflow',
  });
  expect(await fetchItem(request, b.id)).toMatchObject({ status: 'backlog', position: 3.0, trackingMode: 'workflow' });

  const change = (id: string, data: Record<string, unknown>) => writeOk('move', request, id, data);
  const toQuick = await change(x.id, { trackingMode: 'quick' });
  expect(toQuick).toMatchObject({ workphaseId: null, position: 2.37 });
  expect(toQuick.reindexed ?? []).toEqual([]);
  const toWorkflow = await change(x.id, { trackingMode: 'workflow' });
  expect(toWorkflow).toMatchObject({ workphaseId: todo.id, position: 2.37 });
  expect(toWorkflow.reindexed ?? []).toEqual([]);

  for (const mode of ['quick', 'workflow']) {
    await change(b.id, { trackingMode: mode });
    expect((await fetchItem(request, b.id)).position, mode).toBe(3.0);
  }

  await change(b.id, { trackingMode: 'quick', anchorId: a.id, side: 'before' });
  expect((await fetchItem(request, b.id)).position).toBeLessThan(1.0);
});

// The setup from ATT-9.14 on: WF with W1, W2 and W3; R top-level Free Active in W1; D a detached child of R, Free
// Active in W2; A attached to D, and X attached to A, each own status active.
async function seedAtt914(request: APIRequestContext, name: string, xTracking: 'quick' | 'workflow') {
  const {
    project,
    workflow,
    phases: [w1, w2, w3],
  } = await seedWorkflowWithColumns(request, name, ['W1', 'W2', 'W3']);
  const board = await fetchDefaultBoard(request, workflow.id);
  const r = await seedItem(request, { title: 'R', projectId: project.id, workphaseId: w1.id });
  const d = await seedItem(request, { title: 'D', parentId: r.id, isAttached: false, workphaseId: w2.id });
  const a = await seedItem(request, { title: 'A', parentId: d.id, status: 'active' });
  const x = await seedItem(request, { title: 'X', parentId: a.id, status: 'active', trackingMode: xTracking });
  const b = await seedItem(request, { title: 'B', projectId: project.id, workphaseId: w3.id });
  expect(await fetchItem(request, r.id)).toMatchObject({ ...activeIn(w1.id), parentId: null });
  expect(await fetchItem(request, d.id)).toMatchObject({ ...activeIn(w2.id), parentId: r.id, isAttached: 0 });
  expect(await fetchItem(request, a.id)).toMatchObject({ parentId: d.id, isAttached: 1, status: 'active' });
  expect(await fetchItem(request, x.id)).toMatchObject({
    parentId: a.id,
    isAttached: 1,
    status: 'active',
    trackingMode: xTracking,
  });
  expect(await fetchItem(request, b.id)).toMatchObject({ ...activeIn(w3.id), parentId: null });
  return { board, r, d, x, b, w1, w2, w3 };
}

// The three writes that free X naming no workphase: a detach, a reparent to root, and a detach that also reparents
// under B (ATT-9.20).
const FREEING_WRITES = ['detach', 'reparent to root', 'detach under B'] as const;
const freeingWrite = (name: (typeof FREEING_WRITES)[number], b: { id: string }) =>
  ({
    detach: { isAttached: false },
    'reparent to root': { parentId: null },
    'detach under B': { parentId: b.id, isAttached: false },
  })[name];

test('ATT-9.23: a detach of an item saved as Quick leaves it with no workphase', async ({ request }) => {
  for (const name of FREEING_WRITES) {
    const { board, r, x, b } = await seedAtt914(request, `ATT-9.23 ${name}`, 'quick');
    const answer = await moveItemRaw(request, x.id, freeingWrite(name, b));
    expect(answer.status, `${name}: ${JSON.stringify(answer.body)}`).toBe(200);
    expect(await fetchItem(request, x.id), name).toMatchObject({
      isAttached: 0,
      ...activeIn(null),
      trackingMode: 'quick',
    });
    // Where the board shows W1's items: R is Active in W1.
    expect(await placeOnBoard(request, board.id, x.id), name).toEqual(await placeOnBoard(request, board.id, r.id));
  }
});

test('ATT-9.24: a detached item saved as Workflow, under a Free ancestor tracked by Quick, is filed in the first workphase', async ({
  request,
}) => {
  for (const name of FREEING_WRITES) {
    const { board, r, d, x, b, w1, w3 } = await seedAtt914(request, `ATT-9.24 ${name}`, 'workflow');
    await moveItem(request, r.id, { workphaseId: w3.id });
    await moveItem(request, d.id, { trackingMode: 'quick' });
    // Given: R in W3, and D Quick, Active with no workphase, shown where the board shows W1's items.
    expect(await fetchItem(request, r.id)).toMatchObject(activeIn(w3.id));
    expect(await fetchItem(request, d.id)).toMatchObject({ ...activeIn(null), trackingMode: 'quick' });
    expect(await placeOnBoard(request, board.id, d.id)).toEqual([`column:${w1.id}`]);

    const answer = await moveItemRaw(request, x.id, freeingWrite(name, b));
    expect(answer.status, `${name}: ${JSON.stringify(answer.body)}`).toBe(200);
    expect(await fetchItem(request, x.id), name).toMatchObject({
      isAttached: 0,
      ...activeIn(w1.id),
      trackingMode: 'workflow',
    });
  }
});

test('STAT-11.9: a Free Active item made Workflow as it arrives in a workflow is filed in its first workphase, and one already saved as Workflow arrives with none', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-11.9');
  const board = await fetchDefaultBoard(request, setup.workflow.id);
  const r = await seedItem(request, {
    title: 'R',
    projectId: setup.p1.id,
    workphaseId: setup.doing.id,
    status: 'active',
  });
  const q = await seedItem(request, { title: 'Q', projectId: setup.p0.id, status: 'active', trackingMode: 'quick' });
  const w = await seedWorkflowItemIn(request, setup.p0.id, { title: 'W', status: 'active' });
  // Given: R is Free, Active in Doing; Q and W are Free and Active in P0, which uses no workflow, with no workphase,
  // Q saved as Quick and W as Workflow.
  await expectNoWorkflow(request, setup.p0.id);
  expect(await fetchItem(request, r.id)).toMatchObject({ ...activeIn(setup.doing.id), parentId: null });
  for (const [item, mode] of [
    [q, 'quick'],
    [w, 'workflow'],
  ] as const) {
    expect(await fetchItem(request, item.id), item.title).toMatchObject({
      ...activeIn(null),
      projectId: setup.p0.id,
      parentId: null,
      trackingMode: mode,
    });
  }

  const arrive = { parentId: r.id, isAttached: false, trackingMode: 'workflow' };
  await writeOk('move', request, q.id, arrive);
  expect(await fetchItem(request, q.id)).toMatchObject({
    projectId: setup.p1.id,
    parentId: r.id,
    isAttached: 0,
    ...activeIn(setup.todo.id),
    trackingMode: 'workflow',
  });
  expect(await placeOnBoard(request, board.id, q.id)).toEqual([`column:${setup.todo.id}`]);

  await writeOk('move', request, w.id, arrive);
  expect(await fetchItem(request, w.id)).toMatchObject({
    projectId: setup.p1.id,
    parentId: r.id,
    isAttached: 0,
    ...activeIn(null),
    trackingMode: 'workflow',
  });
  expect(await placeOnBoard(request, board.id, w.id)).toEqual(['invalid']);
});
