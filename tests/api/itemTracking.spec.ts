import { test, expect, type APIRequestContext } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson, readApiState, readBoardItems } from '../helpers/apiSurfaceState';
import {
  entriesSince,
  fetchDefaultBoard,
  fetchItem,
  seedDoneItem,
  seedItem,
  setWorkphaseNotifies,
} from '../helpers/seed';
import {
  KINDS,
  countWorkflowItems,
  createItemRaw,
  editItemRaw,
  expectEmptyWorkflow,
  expectNoWorkflow,
  moveItemRaw,
  seedActiveInDoing,
  seedEmptyWorkflowProject,
  seedStatusSetup,
  writeBy,
} from '../helpers/itemStatusSetup';

// An item's Tracking choice, `trackingMode`, and what a create, an edit and a move take for it (wiki item-status
// §2.2, §3.2–§3.4), driven through the API alone. The setup: WF with Todo, Doing and Review, project P1 using it,
// and X a Free Active item in Doing, saved as Workflow.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

const trackingOf = async (request: APIRequestContext, id: string) => (await fetchItem(request, id)).trackingMode;

// The entries a write recorded that name a change of tracking: wiki item-status §7.1 words one
// `Tracking changed from … to …`.
async function trackingEntriesSince(
  request: APIRequestContext,
  id: string,
  known: Awaited<ReturnType<typeof fetchItem>>,
) {
  return (await entriesSince(request, id, known.activity)).filter(entry =>
    entry.content.startsWith('Tracking changed'),
  );
}

test('STAT-2.2: an item’s trackingMode reads its saved Tracking choice, whatever its tracking in effect', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-2.2');
  const { pe, we } = await seedEmptyWorkflowProject(request, 'STAT-2.2');
  await expectEmptyWorkflow(request, we.id);
  const f = await seedItem(request, { title: 'F', projectId: setup.p1.id, trackingMode: 'workflow' });
  const q = await seedItem(request, { title: 'Q', projectId: setup.p1.id, trackingMode: 'quick' });
  const a = await seedItem(request, { title: 'A', parentId: f.id, trackingMode: 'workflow' });
  const b = await seedItem(request, { title: 'B', parentId: f.id, trackingMode: 'quick' });
  const e = await seedItem(request, { title: 'E', projectId: pe.id });
  // Given: A and B are Attached under F, and E is Free in PE.
  for (const child of [a, b]) {
    expect(await fetchItem(request, child.id)).toMatchObject({ parentId: f.id, isAttached: 1 });
  }
  expect(await fetchItem(request, e.id)).toMatchObject({ projectId: pe.id, parentId: null });

  const expected = { F: [f, 'workflow'], Q: [q, 'quick'], A: [a, 'workflow'], B: [b, 'quick'], E: [e, 'workflow'] };
  for (const [name, [item, mode]] of Object.entries(expected) as [string, [{ id: string }, string]][]) {
    expect(await trackingOf(request, item.id), name).toBe(mode);
  }
});

test('STAT-2.3: a create that names no tracking saves Workflow, wherever the item is made', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-2.3');
  const { pe, we } = await seedEmptyWorkflowProject(request, 'STAT-2.3');
  const parent = await seedItem(request, { title: 'Parent', projectId: setup.p1.id });
  await expectEmptyWorkflow(request, we.id);
  await expectNoWorkflow(request, setup.p0.id);

  const creates: Record<string, Record<string, unknown>> = {
    'P1 backlog': { projectId: setup.p1.id, status: 'backlog' },
    'P1 active': { projectId: setup.p1.id, status: 'active' },
    'P1 done': { projectId: setup.p1.id, status: 'done' },
    'child, Attached': { parentId: parent.id },
    'child, detached': { parentId: parent.id, isAttached: false },
    'PE top level': { projectId: pe.id },
    'P0 top level': { projectId: setup.p0.id },
    'no project': {},
  };
  for (const [name, data] of Object.entries(creates)) {
    const created = await createItemRaw(request, { title: name, ...data });
    expect(created.status, `${name}: ${JSON.stringify(created.body)}`).toBe(201);
    expect(created.body.trackingMode, name).toBe('workflow');
    expect(await trackingOf(request, created.body.id), name).toBe('workflow');
  }
  // The two children are the When's: one created Attached, one detached.
  const children = (await readApiJson(request, `/items/${parent.id}`)).children;
  expect(
    Object.fromEntries(children.map((child: { title: string; isAttached: number }) => [child.title, child.isAttached])),
  ).toEqual({
    'child, Attached': 1,
    'child, detached': 0,
  });
});

test('STAT-3.10: an edit that names trackingMode is checked and applied as a move that names it is: all or nothing', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.10');
  const x = await seedActiveInDoing(request, setup);
  const q = await seedDoneItem(request, { title: 'Q', projectId: setup.p1.id });
  const q1 = await seedItem(request, { title: 'Q1', parentId: q.id, isAttached: false });
  // Given: X is saved as Workflow in Doing, and Q is Done, saved as Workflow, with Q1 a detached child.
  expect(await fetchItem(request, x.id)).toMatchObject({
    trackingMode: 'workflow',
    status: 'active',
    workphaseId: setup.doing.id,
  });
  expect(await fetchItem(request, q.id)).toMatchObject({ trackingMode: 'workflow', status: 'done', parentId: null });
  expect(await fetchItem(request, q1.id)).toMatchObject({ parentId: q.id, isAttached: 0 });

  // The edit leaves X as a move naming quick does (STAT-11.2): saved as Quick, Active, with no workphase.
  const edited = await editItemRaw(request, x.id, { trackingMode: 'quick' });
  expect(edited.status).toBe(200);
  expect(await fetchItem(request, x.id)).toMatchObject({ trackingMode: 'quick', status: 'active', workphaseId: null });

  // quick with a descendant as the parent is refused, as an edit and as a move, and Q is as it was.
  const qBefore = await fetchItem(request, q.id);
  for (const kind of KINDS) {
    const refused = await writeBy(kind, request, q.id, { trackingMode: 'quick', parentId: q1.id });
    expect(refused.status, kind).toBe(400);
    expect(await fetchItem(request, q.id), kind).toEqual(qBefore);
  }

  // quick with a workphase is refused as the move is (STAT-3.17), and X is as it was.
  const xBefore = await fetchItem(request, x.id);
  for (const kind of KINDS) {
    const refused = await writeBy(kind, request, x.id, { trackingMode: 'quick', workphaseId: setup.review.id });
    expect(refused.status, kind).toBe(400);
    expect(await fetchItem(request, x.id), kind).toEqual(xBefore);
  }
});

test('STAT-3.11: a move that names only trackingMode is valid', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.11');
  const x = await seedActiveInDoing(request, setup);
  // Given: X is saved as Workflow.
  expect(await trackingOf(request, x.id)).toBe('workflow');

  const toQuick = await moveItemRaw(request, x.id, { trackingMode: 'quick' });
  expect(toQuick.status, JSON.stringify(toQuick.body)).toBe(200);
  expect(await trackingOf(request, x.id)).toBe('quick');
  const toWorkflow = await moveItemRaw(request, x.id, { trackingMode: 'workflow' });
  expect(toWorkflow.status, JSON.stringify(toWorkflow.body)).toBe(200);
  expect(await trackingOf(request, x.id)).toBe('workflow');
});

test('STAT-3.12: every answer that returns an item carries its saved trackingMode wherever it carries its status', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.12');
  const x = await seedActiveInDoing(request, setup);
  const c = await seedItem(request, { title: 'C', parentId: x.id, trackingMode: 'quick' });
  // Given: C is attached to X.
  expect(await fetchItem(request, c.id)).toMatchObject({ parentId: x.id, isAttached: 1 });
  const carries = (item: Record<string, unknown>, what: string) => {
    expect(item.status, `${what} status`).toEqual(expect.any(String));
    expect(['quick', 'workflow'], `${what} trackingMode`).toContain(item.trackingMode);
  };

  const created = await createItemRaw(request, { title: 'Created', projectId: setup.p1.id });
  expect(created.status).toBe(201);
  carries(created.body, 'create');
  const edited = await editItemRaw(request, x.id, { title: 'X edited' });
  expect(edited.status).toBe(200);
  carries(edited.body, 'edit');
  const moved = await moveItemRaw(request, x.id, { status: 'active' });
  expect(moved.status).toBe(200);
  carries(moved.body, 'move');

  // X, then C, read alone, each with its own saved choice; X's children carry theirs.
  const readX = await readApiJson(request, `/items/${x.id}`);
  expect(readX.trackingMode).toBe('workflow');
  expect(readX.children).toHaveLength(1);
  for (const child of readX.children) carries(child, 'X child');
  expect((await readApiJson(request, `/items/${c.id}`)).trackingMode).toBe('quick');

  const { items } = await readBoardItems(request, (await fetchDefaultBoard(request, setup.workflow.id)).id);
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) carries(item, 'board item');
  const listed = await readApiJson(request, `/workflows/${setup.workflow.id}/items`);
  expect(listed.length).toBeGreaterThan(0);
  for (const item of listed) carries(item, 'workflow item');
});

test('STAT-3.13: a trackingMode that is not quick or workflow is refused', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.13');
  const x = await seedActiveInDoing(request, setup);
  const before = await fetchItem(request, x.id);
  expect(before.trackingMode).toBe('workflow');
  const count = await countWorkflowItems(request, setup.workflow.id);

  for (const trackingMode of ['Quick', 'WORKFLOW', 'manual', '', ' quick']) {
    const answers = [
      await createItemRaw(request, { title: 'Refused', projectId: setup.p1.id, trackingMode }),
      await editItemRaw(request, x.id, { trackingMode }),
      await moveItemRaw(request, x.id, { trackingMode }),
    ];
    for (const answer of answers) {
      expect(answer.status, `trackingMode ${JSON.stringify(trackingMode)}`).toBe(400);
      for (const word of ['trackingMode', 'quick', 'workflow']) {
        expect(answer.body.error).toEqual(expect.stringContaining(word));
      }
    }
  }
  // Nothing is written: no item is created, and X is exactly as before, still saved as Workflow.
  expect(await countWorkflowItems(request, setup.workflow.id)).toBe(count);
  expect(await fetchItem(request, x.id)).toEqual(before);
});

test('STAT-3.14: a trackingMode of another type, or null, is refused and is not read as left out', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.14');
  const x = await seedActiveInDoing(request, setup);
  const before = await fetchItem(request, x.id);
  expect(before.trackingMode).toBe('workflow');
  const count = await countWorkflowItems(request, setup.workflow.id);

  for (const trackingMode of [7, true, {}, ['quick'], null]) {
    const answers = [
      await createItemRaw(request, { title: 'Refused', projectId: setup.p1.id, trackingMode }),
      await editItemRaw(request, x.id, { trackingMode }),
      await moveItemRaw(request, x.id, { trackingMode }),
    ];
    for (const answer of answers) {
      expect(answer.status, `trackingMode ${JSON.stringify(trackingMode)}`).toBe(400);
      expect(answer.body.error).toBe('trackingMode must be a string');
    }
  }
  // A create with `trackingMode: null` made no item saved as Workflow, and an edit or a move with it kept X as it was.
  expect(await countWorkflowItems(request, setup.workflow.id)).toBe(count);
  expect(await fetchItem(request, x.id)).toEqual(before);
});

test('STAT-3.15: an edit or a move that leaves trackingMode out keeps the saved choice', async ({ request }) => {
  const setup = await seedStatusSetup(request, 'STAT-3.15');
  const x = await seedActiveInDoing(request, setup);
  const z = await seedItem(request, { title: 'Z', projectId: setup.p1.id, workphaseId: setup.doing.id });
  const q = await seedItem(request, { title: 'Q', projectId: setup.p1.id, trackingMode: 'quick' });
  const s = await seedItem(request, { title: 'S', parentId: x.id, trackingMode: 'quick' });
  const s2 = await seedItem(request, { title: 'S2', parentId: x.id });
  // Given: Q is Free Backlog, saved as Quick; S is attached to X, saved as Quick; X, saved as Workflow, and Z are in
  // Doing.
  expect(await fetchItem(request, x.id)).toMatchObject({ trackingMode: 'workflow', workphaseId: setup.doing.id });
  expect(await fetchItem(request, q.id)).toMatchObject({ trackingMode: 'quick', status: 'backlog', parentId: null });
  expect(await fetchItem(request, s.id)).toMatchObject({ trackingMode: 'quick', parentId: x.id, isAttached: 1 });
  expect(await fetchItem(request, s2.id)).toMatchObject({ parentId: x.id, isAttached: 1 });
  expect(await fetchItem(request, z.id)).toMatchObject({ status: 'active', workphaseId: setup.doing.id });

  const steps: [string, () => Promise<{ status: number }>, string, string][] = [
    ['Q edited', () => editItemRaw(request, q.id, { title: 'Q edited' }), q.id, 'quick'],
    ['Q active', () => moveItemRaw(request, q.id, { status: 'active' }), q.id, 'quick'],
    ['Q done', () => moveItemRaw(request, q.id, { status: 'done' }), q.id, 'quick'],
    [
      'Q active, no workphase',
      () => moveItemRaw(request, q.id, { status: 'active', workphaseId: null }),
      q.id,
      'quick',
    ],
    ['S among siblings', () => moveItemRaw(request, s.id, { anchorId: s2.id, side: 'after' }), s.id, 'quick'],
    ['S detached', () => moveItemRaw(request, s.id, { isAttached: false }), s.id, 'quick'],
    ['X by anchor', () => moveItemRaw(request, x.id, { anchorId: z.id, side: 'before' }), x.id, 'workflow'],
    ['X backlog', () => moveItemRaw(request, x.id, { status: 'backlog' }), x.id, 'workflow'],
  ];
  for (const [name, write, id, mode] of steps) {
    const answer = await write();
    expect(answer.status, name).toBe(200);
    expect(await trackingOf(request, id), name).toBe(mode);
  }
});

test('STAT-3.17: quick with a workphase is refused, and quick with workphaseId: null is accepted', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.17');
  await setWorkphaseNotifies(request, setup.review.id);
  const x = await seedActiveInDoing(request, setup);
  const s = await seedItem(request, { title: 'S', parentId: x.id });
  // Given: S is attached to X, and Review raises notifications.
  expect(await fetchItem(request, s.id)).toMatchObject({ parentId: x.id, isAttached: 1 });
  const phases = (await readApiJson(request, `/workflows/${setup.workflow.id}`)).workphases;
  expect(phases.find((phase: { id: string }) => phase.id === setup.review.id).triggersNotification).toBeTruthy();
  const xBefore = await fetchItem(request, x.id);
  const sBefore = await fetchItem(request, s.id);
  const count = await countWorkflowItems(request, setup.workflow.id);
  const notifications = (await readApiJson(request, '/notifications')).length;

  const quickInReview = { trackingMode: 'quick', workphaseId: setup.review.id };
  const answers = {
    'create, no status': await createItemRaw(request, { title: 'Refused', projectId: setup.p1.id, ...quickInReview }),
    'create, active': await createItemRaw(request, {
      title: 'Refused',
      projectId: setup.p1.id,
      status: 'active',
      ...quickInReview,
    }),
    'edit X': await editItemRaw(request, x.id, quickInReview),
    'move X': await moveItemRaw(request, x.id, quickInReview),
    'detach S': await moveItemRaw(request, s.id, { isAttached: false, ...quickInReview }),
  };
  for (const [name, answer] of Object.entries(answers)) {
    expect(answer.status, name).toBe(400);
    expect(answer.body.error, name).toEqual(expect.stringContaining('trackingMode'));
    expect(answer.body.error, name).toEqual(expect.stringContaining('workphaseId'));
  }
  // Nothing is written: no item, no notification, and X and S exactly as before.
  expect(await countWorkflowItems(request, setup.workflow.id)).toBe(count);
  expect((await readApiJson(request, '/notifications')).length).toBe(notifications);
  expect(await fetchItem(request, x.id)).toEqual(xBefore);
  expect(await fetchItem(request, s.id)).toEqual(sBefore);

  const quickActiveNone = { trackingMode: 'quick', status: 'active', workphaseId: null };
  const created = await createItemRaw(request, { title: 'Quick', projectId: setup.p1.id, ...quickActiveNone });
  expect(created.status, JSON.stringify(created.body)).toBe(201);
  expect(await fetchItem(request, created.body.id)).toMatchObject(quickActiveNone);
  const moved = await moveItemRaw(request, x.id, { trackingMode: 'quick', workphaseId: null });
  expect(moved.status, JSON.stringify(moved.body)).toBe(200);
  expect(await fetchItem(request, x.id)).toMatchObject(quickActiveNone);
});

test('STAT-3.18: workflow is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.18');
  const x = await seedActiveInDoing(request, setup);
  const { pe, we } = await seedEmptyWorkflowProject(request, 'STAT-3.18');
  await expectEmptyWorkflow(request, we.id);
  await expectNoWorkflow(request, setup.p0.id);
  const k = await seedItem(request, { title: 'K', projectId: setup.p1.id, trackingMode: 'quick' });
  const e = await seedItem(request, { title: 'E', projectId: pe.id, trackingMode: 'quick' });
  const n = await seedItem(request, { title: 'N', projectId: setup.p0.id, trackingMode: 'quick' });
  const g = await seedItem(request, { title: 'G', parentId: n.id, trackingMode: 'quick' });
  const v = await seedItem(request, { title: 'V', trackingMode: 'quick' });
  // Given: each is saved as Quick; K and N are Free Backlog, G is attached to N, and V has no project.
  expect(await fetchItem(request, k.id)).toMatchObject({ trackingMode: 'quick', status: 'backlog', parentId: null });
  expect(await fetchItem(request, e.id)).toMatchObject({ trackingMode: 'quick', projectId: pe.id, parentId: null });
  expect(await fetchItem(request, n.id)).toMatchObject({
    trackingMode: 'quick',
    status: 'backlog',
    projectId: setup.p0.id,
    parentId: null,
  });
  expect(await fetchItem(request, g.id)).toMatchObject({ trackingMode: 'quick', parentId: n.id, isAttached: 1 });
  expect(await fetchItem(request, v.id)).toMatchObject({ trackingMode: 'quick', projectId: null });

  const named = [k, e, n, g, v];
  const before = await readApiState(request);
  const itemsBefore = await Promise.all(named.map(item => fetchItem(request, item.id)));

  const creates: Record<string, Record<string, unknown>> = {
    'in PE': { projectId: pe.id },
    'in P0': { projectId: setup.p0.id },
    'under N': { parentId: n.id },
    'with no project': {},
  };
  const refusals: [string, Awaited<ReturnType<typeof createItemRaw>>][] = [];
  for (const [name, data] of Object.entries(creates)) {
    refusals.push([`create ${name}`, await createItemRaw(request, { title: name, trackingMode: 'workflow', ...data })]);
  }
  for (const [name, item] of [
    ['E', e],
    ['N', n],
    ['G', g],
    ['V', v],
  ] as const) {
    for (const kind of KINDS) {
      refusals.push([`${kind} ${name}`, await writeBy(kind, request, item.id, { trackingMode: 'workflow' })]);
    }
  }
  refusals.push([
    'K under N',
    await moveItemRaw(request, k.id, { parentId: n.id, isAttached: false, trackingMode: 'workflow' }),
  ]);
  for (const [name, answer] of refusals) {
    expect(answer.status, `${name}: ${JSON.stringify(answer.body)}`).toBe(400);
    expect(answer.body.error, name).toEqual(expect.any(String));
  }
  // Nothing is written: each named item, N's children among them, and everything the API lists are as before.
  expect(await Promise.all(named.map(item => fetchItem(request, item.id)))).toEqual(itemsBefore);
  expect(await readApiState(request)).toEqual(before);

  // The same creates, naming no tracking, are accepted and saved as Workflow (STAT-2.3).
  for (const [name, data] of Object.entries(creates)) {
    const created = await createItemRaw(request, { title: name, ...data });
    expect(created.status, `${name}: ${JSON.stringify(created.body)}`).toBe(201);
    expect(await trackingOf(request, created.body.id), name).toBe('workflow');
  }

  // N reparented under X, staying Free, naming workflow: it lands in P1, where WF tracks it.
  const reparented = await moveItemRaw(request, n.id, { parentId: x.id, isAttached: false, trackingMode: 'workflow' });
  expect(reparented.status, JSON.stringify(reparented.body)).toBe(200);
  expect(await fetchItem(request, n.id)).toMatchObject({
    projectId: setup.p1.id,
    parentId: x.id,
    isAttached: 0,
    trackingMode: 'workflow',
  });
});

test('STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow is not refused where Workflow cannot track it', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-3.19');
  const x = await seedActiveInDoing(request, setup);
  const { pe, we } = await seedEmptyWorkflowProject(request, 'STAT-3.19');
  await expectEmptyWorkflow(request, we.id);
  await expectNoWorkflow(request, setup.p0.id);
  const w = await seedItem(request, { title: 'W', projectId: pe.id, status: 'active' });
  const n = await seedItem(request, { title: 'N', projectId: setup.p0.id, trackingMode: 'quick' });
  const g = await seedItem(request, { title: 'G', parentId: n.id });
  const u = await seedItem(request, { title: 'U' });
  // Given: W is Free, Active with no workphase in PE; N is Free Backlog in P0, saved as Quick, with G attached;
  // U has no project; W, G, U and X are saved as Workflow.
  expect(await fetchItem(request, w.id)).toMatchObject({
    trackingMode: 'workflow',
    status: 'active',
    workphaseId: null,
    parentId: null,
  });
  expect(await fetchItem(request, n.id)).toMatchObject({ trackingMode: 'quick', status: 'backlog', parentId: null });
  expect(await fetchItem(request, g.id)).toMatchObject({ trackingMode: 'workflow', parentId: n.id, isAttached: 1 });
  expect(await fetchItem(request, u.id)).toMatchObject({ trackingMode: 'workflow', projectId: null });
  expect(await trackingOf(request, x.id)).toBe('workflow');

  for (const [name, item] of [
    ['W', w],
    ['G', g],
    ['U', u],
  ] as const) {
    const before = await fetchItem(request, item.id);
    const edited = await editItemRaw(request, item.id, { title: `${name} edited`, trackingMode: 'workflow' });
    expect(edited.status, `edit ${name}: ${JSON.stringify(edited.body)}`).toBe(200);
    expect((await fetchItem(request, item.id)).title).toBe(`${name} edited`);
    const moved = await moveItemRaw(request, item.id, { trackingMode: 'workflow' });
    expect(moved.status, `move ${name}: ${JSON.stringify(moved.body)}`).toBe(200);
    const after = await fetchItem(request, item.id);
    for (const field of ['trackingMode', 'status', 'workphaseId', 'parentId', 'isAttached']) {
      expect(after[field], `${name}.${field}`).toEqual(before[field]);
    }
    expect(await trackingEntriesSince(request, item.id, before), name).toEqual([]);
  }

  // X reparented under N, staying Free, naming workflow: accepted, in P0, still saved as Workflow.
  const xBefore = await fetchItem(request, x.id);
  const reparented = await moveItemRaw(request, x.id, { parentId: n.id, isAttached: false, trackingMode: 'workflow' });
  expect(reparented.status, JSON.stringify(reparented.body)).toBe(200);
  expect(await fetchItem(request, x.id)).toMatchObject({
    projectId: setup.p0.id,
    parentId: n.id,
    trackingMode: 'workflow',
  });
  expect(await trackingEntriesSince(request, x.id, xBefore)).toEqual([]);

  // Made Quick there, X can't be named workflow again.
  const toQuick = await moveItemRaw(request, x.id, { trackingMode: 'quick' });
  expect(toQuick.status, JSON.stringify(toQuick.body)).toBe(200);
  expect(await trackingOf(request, x.id)).toBe('quick');
  for (const kind of KINDS) {
    const refused = await writeBy(kind, request, x.id, { trackingMode: 'workflow' });
    expect(refused.status, kind).toBe(400);
    expect(await trackingOf(request, x.id), kind).toBe('quick');
  }
});
