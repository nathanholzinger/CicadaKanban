import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../../src/index.js';
import { db } from '../../src/db/index.js';
import { activityLog, items, notifications } from '../../src/db/schema.js';
import { callMcpTool, type ApiCaller } from '../../src/lib/mcpTools.js';
import { connect } from '../http.js';
import {
  type BoardBody,
  countItems,
  createBoard,
  createItem,
  createProject,
  createWorkflow,
  createWorkphase,
  getRow,
  move,
  postItem,
  put,
  readBoard,
  setItemPosition,
  setItemWorkphase,
  setupWorkflow,
  workflowWithPhases,
} from '../fixtures.js';

// An item's saved Tracking choice and what a write does with it (wiki item-status §2.2, §2.3, §3.4, §4.7): the
// field, its default and its refusals, the filing a change of tracking makes, what it keeps, and what it records.

// The setup most cases name: P1 using WF, with Todo, Doing and Review, and a board of WF with a column covering
// each. `X` is Free, saved as Workflow, Active in Doing.
async function setupTracking(name = 'P1') {
  const { project, workflow, todo, inProgress: doing, review } = await setupWorkflow(name);
  const board = await createBoard(workflow.id);
  const x = await createItem({ projectId: project.id, workphaseId: doing.id, title: 'X' });
  return { project, workflow, board, todo, doing, review, x };
}

// A project using a workflow with no workphase.
async function emptyWorkflowProject(name = 'PE') {
  const project = await createProject({ name });
  const workflow = await createWorkflow(project.id);
  return { project, workflow };
}

const trackingOf = (id: string) => getRow(id).trackingMode;
const readItem = async (id: string) => (await request(app).get(`/api/items/${id}`)).body;
// The column whose sub-rows hold the item, by the first workphase it covers, or null when none does.
const columnHolding = (board: BoardBody, id: string) =>
  board.columns.find(column => column.subRows.some(row => row.items.some(item => item.id === id)))?.startWorkphaseId ??
  null;
const entriesOf = (id: string) =>
  db
    .select()
    .from(activityLog)
    .where(eq(activityLog.itemId, id))
    .all()
    .map(entry => ({ type: entry.type, content: entry.content }));
// The Tracking, status and workphase entries, in the order they were recorded.
const filingEntries = (id: string) =>
  entriesOf(id).filter(e => ['tracking_change', 'item_status_change', 'workphase_change'].includes(e.type));

describe('the saved Tracking choice', () => {
  it('STAT-2.2: an item’s trackingMode reads its saved choice, whatever its tracking in effect', async () => {
    const { project: p1 } = await workflowWithPhases(['Todo']);
    const { project: pe } = await emptyWorkflowProject();
    const f = await createItem({ projectId: p1.id, status: 'active', trackingMode: 'workflow', title: 'F' });
    const q = await createItem({ projectId: p1.id, status: 'active', trackingMode: 'quick', title: 'Q' });
    const a = await createItem({ projectId: p1.id, parentId: f.id, trackingMode: 'workflow', title: 'A' });
    const b = await createItem({ projectId: p1.id, parentId: f.id, trackingMode: 'quick', title: 'B' });
    const e = await createItem({ projectId: pe.id, status: 'active', title: 'E' });
    expect([a.isAttached, b.isAttached]).toEqual([1, 1]);

    const read = Object.fromEntries(
      await Promise.all(
        Object.entries({ f, q, a, b, e }).map(async ([key, item]) => [key, (await readItem(item.id)).trackingMode]),
      ),
    );
    // A, Attached, and E, whose workflow has no workphase, are tracked by Quick, and read the choice they're saved as.
    expect(read).toEqual({ f: 'workflow', q: 'quick', a: 'workflow', b: 'quick', e: 'workflow' });
  });

  it('STAT-2.3: a create that names no tracking saves Workflow, wherever the item is made', async () => {
    const { project: p1 } = await workflowWithPhases(['Todo']);
    const { project: pe } = await emptyWorkflowProject();
    const p0 = await createProject({ name: 'P0' });
    const parent = await createItem({ projectId: p1.id, title: 'Parent' });
    const bodies = [
      ...['backlog', 'active', 'done'].map(status => ({ projectId: p1.id, status })),
      { projectId: p1.id, parentId: parent.id },
      { projectId: p1.id, parentId: parent.id, isAttached: false },
      { projectId: pe.id },
      { projectId: p0.id },
      {},
    ];
    for (const body of bodies) {
      const res = await postItem({ title: 'T', ...body });
      expect(res.status, JSON.stringify(body)).toBe(201);
      expect(res.body.trackingMode, JSON.stringify(body)).toBe('workflow');
    }
  });

  it('STAT-2.4: a Free item is tracked by its saved choice, and by Quick where Workflow can’t track it', async () => {
    const {
      project,
      workflow,
      phases: [todo, doing],
    } = await workflowWithPhases(['Todo', 'Doing']);
    const w = await createItem({ projectId: project.id, title: 'W' });
    const q = await createItem({ projectId: project.id, trackingMode: 'quick', title: 'Q' });
    const activate = async () => {
      for (const item of [w, q]) expect((await move(item.id, { status: 'active' })).status).toBe(200);
    };
    const backlog = async () => {
      for (const item of [w, q]) expect((await move(item.id, { status: 'backlog' })).status).toBe(200);
    };

    await activate();
    expect(getRow(w.id)).toMatchObject({ status: 'active', workphaseId: todo.id, trackingMode: 'workflow' });
    expect(getRow(q.id)).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'quick' });

    await backlog();
    for (const phase of [todo, doing])
      expect((await request(app).delete(`/api/workphases/${phase.id}`)).status).toBeLessThan(300);
    await activate();
    expect(getRow(w.id)).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'workflow' });
    expect(getRow(q.id)).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'quick' });

    await backlog();
    const next = await createWorkphase(workflow.id, { name: 'Next' });
    await activate();
    expect(getRow(w.id)).toMatchObject({ status: 'active', workphaseId: next.id, trackingMode: 'workflow' });
    expect(getRow(q.id)).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'quick' });

    const p0 = await createProject({ name: 'P0' });
    const n = await createItem({ projectId: p0.id, title: 'N' });
    const v = await createItem({ title: 'V' });
    for (const item of [n, v]) {
      const res = await move(item.id, { status: 'active' });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'workflow' });
    }
  });
});

describe('the trackingMode field on a write', () => {
  it('STAT-3.10: an edit that names trackingMode is checked and applied as a move that names it is', async () => {
    const { project, review, x } = await setupTracking();
    const edited = await put(x.id, { trackingMode: 'quick' });
    expect(edited.status).toBe(200);
    expect(edited.body).toMatchObject({ trackingMode: 'quick', status: 'active', workphaseId: null });

    const q = await createItem({ projectId: project.id, status: 'done', title: 'Q' });
    const q1 = await createItem({ projectId: project.id, parentId: q.id, isAttached: false, title: 'Q1' });
    const qBefore = getRow(q.id);
    const cycle = await put(q.id, { trackingMode: 'quick', parentId: q1.id });
    expect(cycle.status).toBe(400);
    expect(getRow(q.id)).toEqual(qBefore);

    const xBefore = getRow(x.id);
    const quickInReview = await put(x.id, { trackingMode: 'quick', workphaseId: review.id });
    expect(quickInReview.status).toBe(400);
    expect(quickInReview.body.error).toMatch(/trackingMode/);
    expect(getRow(x.id)).toEqual(xBefore);
  });

  it('STAT-3.11: a move that names only trackingMode is valid', async () => {
    const { x } = await setupTracking();
    for (const trackingMode of ['quick', 'workflow']) {
      const res = await move(x.id, { trackingMode });
      expect(res.status, trackingMode).toBe(200);
      expect(trackingOf(x.id)).toBe(trackingMode);
    }
  });

  it('STAT-3.12: every answer that returns an item carries its saved trackingMode', async () => {
    const { project, workflow, board, x } = await setupTracking();
    const created = await postItem({ title: 'C', projectId: project.id, parentId: x.id, trackingMode: 'quick' });
    expect(created.status).toBe(201);
    expect(created.body.trackingMode).toBe('quick');
    expect((await put(x.id, { title: 'X2' })).body.trackingMode).toBe('workflow');
    expect((await move(x.id, { side: 'after' })).body.trackingMode).toBe('workflow');

    const detail = await readItem(x.id);
    expect(detail.trackingMode).toBe('workflow');
    expect(detail.children.map((c: { trackingMode: string }) => c.trackingMode)).toEqual(['quick']);
    expect((await readItem(created.body.id)).trackingMode).toBe('quick');

    const listed = (await request(app).get(`/api/workflows/${workflow.id}/items`)).body as Record<string, unknown>[];
    expect(listed.length).toBeGreaterThan(0);
    for (const item of listed) expect(item.trackingMode, String(item.id)).toMatch(/^(quick|workflow)$/);
    const raw = (await request(app).get(`/api/boards/${board.id}`)).body;
    const onBoard = [
      ...raw.columns.flatMap((c: { subRows: { items: unknown[] }[] }) => c.subRows.flatMap(r => r.items)),
      ...raw.attached,
    ] as Record<string, unknown>[];
    expect(onBoard.map(item => item.id)).toEqual(expect.arrayContaining([x.id, created.body.id]));
    for (const item of onBoard) expect(item.trackingMode, String(item.id)).toMatch(/^(quick|workflow)$/);
  });

  it('STAT-3.13: a trackingMode that isn’t quick or workflow is refused', async () => {
    const { project, x } = await setupTracking();
    const before = getRow(x.id);
    const count = countItems();
    for (const trackingMode of ['Quick', 'WORKFLOW', 'manual', '', ' quick']) {
      for (const [label, res] of [
        ['create', await postItem({ title: 'T', projectId: project.id, trackingMode })],
        ['edit', await put(x.id, { trackingMode })],
        ['move', await move(x.id, { trackingMode })],
      ] as const) {
        expect(res.status, `${label} ${JSON.stringify(trackingMode)}`).toBe(400);
        expect(res.body.error).toBe('trackingMode must be one of quick or workflow');
      }
    }
    expect(getRow(x.id)).toEqual(before);
    expect(countItems()).toBe(count);
  });

  it('STAT-3.14: a trackingMode of another type, or null, is refused and isn’t read as left out', async () => {
    const { project, x } = await setupTracking();
    const before = getRow(x.id);
    const count = countItems();
    for (const trackingMode of [7, true, {}, ['quick'], null]) {
      for (const [label, res] of [
        ['create', await postItem({ title: 'T', projectId: project.id, trackingMode })],
        ['edit', await put(x.id, { trackingMode })],
        ['move', await move(x.id, { trackingMode })],
      ] as const) {
        expect(res.status, `${label} ${JSON.stringify(trackingMode)}`).toBe(400);
        expect(res.body.error).toBe('trackingMode must be a string');
      }
    }
    expect(getRow(x.id)).toEqual(before);
    expect(countItems()).toBe(count);
  });

  it('STAT-3.15: an edit or a move that leaves trackingMode out keeps the saved choice', async () => {
    const { project, x } = await setupTracking();
    const q = await createItem({ projectId: project.id, trackingMode: 'quick', title: 'Q' });
    const s = await createItem({ projectId: project.id, parentId: x.id, trackingMode: 'quick', title: 'S' });
    const s2 = await createItem({ projectId: project.id, parentId: x.id, title: 'S2' });
    for (const write of [
      () => put(q.id, { title: 'Q2' }),
      () => move(q.id, { status: 'active' }),
      () => move(q.id, { status: 'done' }),
      () => move(q.id, { status: 'active', workphaseId: null }),
    ]) {
      expect((await write()).status).toBe(200);
      expect(trackingOf(q.id)).toBe('quick');
    }
    for (const write of [
      () => move(s.id, { anchorId: s2.id, side: 'after' }),
      () => move(s.id, { isAttached: false }),
    ]) {
      expect((await write()).status).toBe(200);
      expect(trackingOf(s.id)).toBe('quick');
    }
    for (const write of [
      () => move(x.id, { anchorId: q.id, side: 'before' }),
      () => move(x.id, { status: 'backlog' }),
    ]) {
      expect((await write()).status).toBe(200);
      expect(trackingOf(x.id)).toBe('workflow');
    }
  });

  it('STAT-3.16: the MCP tools take the tracking as tracking_mode', async () => {
    const { project } = await setupTracking();
    const api: ApiCaller = async (requestPath, options) => {
      const method = (options?.method ?? 'GET').toLowerCase() as 'get' | 'post' | 'put' | 'patch';
      let call = connect(app)[method](`/api${requestPath}`);
      if (options?.body !== undefined) call = call.set('Content-Type', 'application/json').send(String(options.body));
      const response = await call;
      if (response.status >= 400) throw new Error(response.body.error);
      return response.body;
    };
    const itemIn = (result: Awaited<ReturnType<typeof callMcpTool>>) =>
      JSON.parse(result.content[0].text.replace(/^\w+ item: /, '')) as { id: string; trackingMode: string };

    const created = itemIn(
      await callMcpTool('create_item', { title: 'Tool', project_id: project.id, tracking_mode: 'quick' }, api),
    );
    expect(trackingOf(created.id)).toBe('quick');
    await callMcpTool('update_item', { item_id: created.id, tracking_mode: 'workflow' }, api);
    expect(trackingOf(created.id)).toBe('workflow');
    await callMcpTool('move_item', { item_id: created.id, tracking_mode: 'quick' }, api);
    expect(trackingOf(created.id)).toBe('quick');
  });

  it('STAT-3.17: quick with a workphase is refused, and quick with workphaseId: null is accepted', async () => {
    const {
      project,
      phases: [, doing, review],
    } = await workflowWithPhases(['Todo', 'Doing', { name: 'Review', triggersNotification: true }]);
    const x = await createItem({ projectId: project.id, workphaseId: doing.id, title: 'X' });
    const s = await createItem({ projectId: project.id, parentId: x.id, status: 'active', title: 'S' });
    const [xBefore, sBefore] = [getRow(x.id), getRow(s.id)];
    const count = countItems();
    const notified = () => db.select().from(notifications).all().length;
    const notes = notified();

    const named = { trackingMode: 'quick', workphaseId: review.id };
    for (const [label, res] of [
      ['create', await postItem({ title: 'T', projectId: project.id, ...named })],
      ['create, Active', await postItem({ title: 'T', projectId: project.id, status: 'active', ...named })],
      ['edit', await put(x.id, named)],
      ['move', await move(x.id, named)],
      ['detach', await move(s.id, { isAttached: false, ...named })],
    ] as const) {
      expect(res.status, label).toBe(400);
      expect(res.body.error, label).toMatch(/trackingMode/);
      expect(res.body.error, label).toMatch(/workphaseId/);
    }
    expect(countItems()).toBe(count);
    expect(notified()).toBe(notes);
    expect(getRow(x.id)).toEqual(xBefore);
    expect(getRow(s.id)).toEqual(sBefore);

    const created = await postItem({
      title: 'T',
      projectId: project.id,
      status: 'active',
      trackingMode: 'quick',
      workphaseId: null,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ trackingMode: 'quick', status: 'active', workphaseId: null });
    const moved = await move(x.id, { trackingMode: 'quick', workphaseId: null });
    expect(moved.status).toBe(200);
    expect(moved.body).toMatchObject({ trackingMode: 'quick', status: 'active', workphaseId: null });
  });

  it('STAT-3.18: workflow is refused for an item that, after the write, has no workflow with a workphase', async () => {
    const { project: p1, x } = await setupTracking();
    const k = await createItem({ projectId: p1.id, trackingMode: 'quick', title: 'K' });
    const { project: pe } = await emptyWorkflowProject();
    const p0 = await createProject({ name: 'P0' });
    const e = await createItem({ projectId: pe.id, trackingMode: 'quick', status: 'active', title: 'E' });
    const n = await createItem({ projectId: p0.id, trackingMode: 'quick', title: 'N' });
    const g = await createItem({ projectId: p0.id, parentId: n.id, trackingMode: 'quick', title: 'G' });
    const v = await createItem({ trackingMode: 'quick', title: 'V' });
    const rows = () => db.select().from(items).all();
    const before = rows();
    const noWorkflow = /no workflow with a workphase/;

    const creates = [{ projectId: pe.id }, { projectId: p0.id }, { projectId: p0.id, parentId: n.id }, {}];
    for (const body of creates) {
      const res = await postItem({ title: 'T', trackingMode: 'workflow', ...body });
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error).toMatch(noWorkflow);
    }
    for (const item of [e, n, g, v]) {
      for (const write of [put, move]) {
        const res = await write(item.id, { trackingMode: 'workflow' });
        expect(res.status, item.title).toBe(400);
        expect(res.body.error).toMatch(noWorkflow);
      }
    }
    const reparent = await move(k.id, { parentId: n.id, isAttached: false, trackingMode: 'workflow' });
    expect(reparent.status).toBe(400);
    expect(reparent.body.error).toMatch(noWorkflow);
    expect(rows()).toEqual(before);

    for (const body of creates) {
      const res = await postItem({ title: 'T', ...body });
      expect(res.status, JSON.stringify(body)).toBe(201);
      expect(res.body.trackingMode).toBe('workflow');
    }
    const arrives = await move(n.id, { parentId: x.id, isAttached: false, trackingMode: 'workflow' });
    expect(arrives.status).toBe(200);
    expect(arrives.body).toMatchObject({ projectId: p1.id, trackingMode: 'workflow' });
  });

  it('STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow isn’t refused where Workflow can’t track it', async () => {
    const { x } = await setupTracking();
    const { project: pe } = await emptyWorkflowProject();
    const p0 = await createProject({ name: 'P0' });
    const w = await createItem({ projectId: pe.id, status: 'active', title: 'W' });
    const n = await createItem({ projectId: p0.id, trackingMode: 'quick', title: 'N' });
    const g = await createItem({ projectId: p0.id, parentId: n.id, title: 'G' });
    const u = await createItem({ title: 'U' });
    const tracking = (id: string) => entriesOf(id).filter(e => e.type === 'tracking_change');
    const held = (id: string) => {
      const { status, workphaseId, isAttached, parentId, trackingMode } = getRow(id);
      return { status, workphaseId, isAttached, parentId, trackingMode };
    };
    expect(getRow(w.id)).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'workflow' });
    expect(getRow(g.id)).toMatchObject({ isAttached: 1, trackingMode: 'workflow' });
    expect(trackingOf(u.id)).toBe('workflow');

    for (const item of [w, g, u]) {
      const before = held(item.id);
      const edited = await put(item.id, { title: `${item.title}2`, trackingMode: 'workflow' });
      expect(edited.status, item.title).toBe(200);
      expect(getRow(item.id).title, item.title).toBe(`${item.title}2`);
      const moved = await move(item.id, { trackingMode: 'workflow' });
      expect(moved.status, item.title).toBe(200);
      expect(held(item.id), item.title).toEqual(before);
      expect(tracking(item.id), item.title).toEqual([]);
    }

    const reparent = await move(x.id, { parentId: n.id, isAttached: false, trackingMode: 'workflow' });
    expect(reparent.status).toBe(200);
    expect(reparent.body).toMatchObject({ projectId: p0.id, trackingMode: 'workflow' });
    expect(tracking(x.id)).toEqual([]);

    expect((await move(x.id, { trackingMode: 'quick' })).status).toBe(200);
    expect(trackingOf(x.id)).toBe('quick');
    const before = getRow(x.id);
    const refused = await move(x.id, { trackingMode: 'workflow' });
    expect(refused.status).toBe(400);
    expect(refused.body.error).toMatch(/no workflow with a workphase/);
    expect(getRow(x.id)).toEqual(before);
  });
});

describe('a create that names the tracking', () => {
  it('STAT-4.10: a create that names quick saves the item as Quick, and files it by that', async () => {
    const { project, todo, x } = await setupTracking();
    setItemPosition(x.id, 4.0);
    const active = await postItem({ title: 'A', projectId: project.id, trackingMode: 'quick', status: 'active' });
    expect(active.status).toBe(201);
    expect(active.body).toMatchObject({
      trackingMode: 'quick',
      status: 'active',
      workphaseId: null,
      positionScope: 'workflow',
    });
    expect(active.body.position).toBeGreaterThan(4.0);

    const backlog = await postItem({ title: 'B', projectId: project.id, trackingMode: 'quick' });
    expect(backlog.body).toMatchObject({ trackingMode: 'quick', status: 'backlog', workphaseId: null });
    const done = await postItem({ title: 'D', projectId: project.id, trackingMode: 'quick', status: 'done' });
    expect(done.body).toMatchObject({ trackingMode: 'quick', status: 'done', workphaseId: null });
    expect(done.body.completedAt).not.toBeNull();
    const workflow = await postItem({ title: 'W', projectId: project.id, trackingMode: 'workflow', status: 'active' });
    expect(workflow.body).toMatchObject({ trackingMode: 'workflow', status: 'active', workphaseId: todo.id });
  });
});

describe('entering Active, attaching and detaching', () => {
  it('STAT-6.9: an item saved as Quick that enters Active with no workphase named holds none', async () => {
    const { project, workflow, todo } = await setupTracking();
    const x = await createItem({ projectId: project.id, trackingMode: 'quick', title: 'QX' });
    const y = await createItem({ projectId: project.id, trackingMode: 'quick', status: 'done', title: 'QY' });
    for (const item of [x, y]) {
      const res = await move(item.id, { status: 'active' });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status: 'active', workphaseId: null, trackingMode: 'quick', completedAt: null });
    }
    const board = await readBoard((await createBoard(workflow.id)).id);
    for (const item of [x, y]) expect(columnHolding(board, item.id), item.title).toBe(todo.id);
  });

  it('STAT-6.10: an attach and a detach keep the saved choice, and a write that attaches or detaches may set it', async () => {
    const { project, todo, doing } = await setupTracking();
    const setup = async () => {
      const p = await createItem({ projectId: project.id, workphaseId: doing.id, title: 'P' });
      const x = await createItem({ projectId: project.id, status: 'active', trackingMode: 'quick', title: 'X' });
      const y = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Y' });
      return { p, x, y };
    };

    const kept = await setup();
    for (const item of [kept.x, kept.y])
      expect((await move(item.id, { parentId: kept.p.id, isAttached: true })).status).toBe(200);
    expect([trackingOf(kept.x.id), trackingOf(kept.y.id)]).toEqual(['quick', 'workflow']);
    for (const item of [kept.x, kept.y]) expect((await move(item.id, { isAttached: false })).status).toBe(200);
    expect(getRow(kept.x.id)).toMatchObject({
      isAttached: 0,
      status: 'active',
      workphaseId: null,
      trackingMode: 'quick',
    });
    expect(getRow(kept.y.id)).toMatchObject({
      isAttached: 0,
      status: 'active',
      workphaseId: doing.id,
      trackingMode: 'workflow',
    });

    const set = await setup();
    expect((await move(set.x.id, { parentId: set.p.id, isAttached: true, trackingMode: 'workflow' })).status).toBe(200);
    expect((await move(set.y.id, { parentId: set.p.id, isAttached: true, trackingMode: 'quick' })).status).toBe(200);
    expect(getRow(set.x.id)).toMatchObject({ isAttached: 1, workphaseId: null, trackingMode: 'workflow' });
    expect(getRow(set.y.id)).toMatchObject({ isAttached: 1, workphaseId: null, trackingMode: 'quick' });
    for (const item of [set.x, set.y]) expect((await move(item.id, { isAttached: false })).status).toBe(200);
    expect(getRow(set.x.id)).toMatchObject({ status: 'active', workphaseId: doing.id });
    expect(getRow(set.y.id)).toMatchObject({ status: 'active', workphaseId: null });

    const s = await createItem({ projectId: project.id, parentId: set.p.id, status: 'active', title: 'S' });
    const detached = await move(s.id, { isAttached: false, trackingMode: 'quick' });
    expect(detached.status).toBe(200);
    expect(detached.body).toMatchObject({ isAttached: 0, trackingMode: 'quick', status: 'active', workphaseId: null });
  });

  it('STAT-6.11: a child created Attached is filed by its saved choice once detached', async () => {
    const { project, workflow, todo, doing, x: p } = await setupTracking();
    const c = await createItem({
      projectId: project.id,
      parentId: p.id,
      trackingMode: 'quick',
      status: 'active',
      title: 'C',
    });
    const d = await createItem({ projectId: project.id, parentId: p.id, status: 'active', title: 'D' });
    for (const item of [c, d]) expect((await move(item.id, { isAttached: false })).status).toBe(200);
    expect(getRow(c.id)).toMatchObject({ isAttached: 0, status: 'active', workphaseId: null, trackingMode: 'quick' });
    expect(getRow(d.id)).toMatchObject({
      isAttached: 0,
      status: 'active',
      workphaseId: doing.id,
      trackingMode: 'workflow',
    });
    const board = await readBoard((await createBoard(workflow.id)).id);
    expect(columnHolding(board, c.id)).toBe(todo.id);
  });
});

describe('what a change of tracking records', () => {
  it('STAT-9.7: a write that changes the saved choice records an entry naming the choice it left and the one it entered', async () => {
    const { project, x: p } = await setupTracking();
    const x = await createItem({ projectId: project.id, title: 'BX' });
    const tracking = (id: string) => entriesOf(id).filter(e => e.type === 'tracking_change');
    const logged = entriesOf(x.id).length;

    await move(x.id, { trackingMode: 'quick' });
    expect(entriesOf(x.id).slice(logged)).toEqual([
      { type: 'tracking_change', content: 'Tracking changed from Workflow to Quick' },
    ]);
    await move(x.id, { trackingMode: 'workflow' });
    expect(entriesOf(x.id).slice(logged + 1)).toEqual([
      { type: 'tracking_change', content: 'Tracking changed from Quick to Workflow' },
    ]);
    await move(x.id, { trackingMode: 'workflow' });
    expect(entriesOf(x.id)).toHaveLength(logged + 2);

    const s = await createItem({ projectId: project.id, parentId: p.id, title: 'S' });
    await put(s.id, { trackingMode: 'quick' });
    expect(tracking(s.id)).toEqual([{ type: 'tracking_change', content: 'Tracking changed from Workflow to Quick' }]);
  });

  it('STAT-9.8: a write that changes the tracking with the status or the workphase records the Tracking entry first', async () => {
    const { project, todo, review } = await setupTracking();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'TX' });
    const q = await createItem({ projectId: project.id, trackingMode: 'quick', title: 'Q' });
    const [xLogged, qLogged] = [filingEntries(x.id).length, filingEntries(q.id).length];

    await move(x.id, { trackingMode: 'quick' });
    expect(filingEntries(x.id).slice(xLogged)).toEqual([
      { type: 'tracking_change', content: 'Tracking changed from Workflow to Quick' },
      { type: 'workphase_change', content: 'Moved from "Todo" to no workphase' },
    ]);
    await move(q.id, { workphaseId: review.id });
    expect(filingEntries(q.id).slice(qLogged)).toEqual([
      { type: 'tracking_change', content: 'Tracking changed from Quick to Workflow' },
      { type: 'item_status_change', content: 'Status changed from backlog to active' },
      { type: 'workphase_change', content: 'Moved from no workphase to "Review"' },
    ]);
  });

  it('STAT-9.9: a create records no entry for the Tracking choice it starts with', async () => {
    const { project } = await setupTracking();
    const created = await createItem({ projectId: project.id, trackingMode: 'quick', status: 'active', title: 'C' });
    expect(entriesOf(created.id)).toHaveLength(1);
    expect(filingEntries(created.id)).toEqual([]);
  });
});

describe('a change of tracking', () => {
  it('STAT-11.1: a write that names a workphase for an item that ends Free saves it as Workflow, and null changes no choice', async () => {
    const setup = async (name: string) => {
      const tracked = await setupTracking(name);
      const { project, doing } = tracked;
      const quick = { projectId: project.id, trackingMode: 'quick' };
      const a = await createItem({ ...quick, status: 'active', title: 'A' });
      const b = await createItem({ ...quick, title: 'B' });
      const d = await createItem({ ...quick, status: 'done', title: 'D' });
      const parent = await createItem({ projectId: project.id, workphaseId: doing.id, title: 'Parent' });
      const s = await createItem({ ...quick, parentId: parent.id, status: 'active', title: 'S' });
      return { ...tracked, a, b, d, s };
    };

    const named = await setup('named');
    for (const item of [named.a, named.b, named.d]) {
      const res = await move(item.id, { workphaseId: named.review.id });
      expect(res.status, item.title).toBe(200);
      expect(res.body, item.title).toMatchObject({
        status: 'active',
        workphaseId: named.review.id,
        trackingMode: 'workflow',
      });
    }
    const detach = await move(named.s.id, { isAttached: false, workphaseId: named.review.id });
    expect(detach.body).toMatchObject({
      isAttached: 0,
      status: 'active',
      workphaseId: named.review.id,
      trackingMode: 'workflow',
    });

    const unnamed = await setup('null');
    expect((await move(unnamed.a.id, { workphaseId: null })).body).toMatchObject({
      status: 'active',
      workphaseId: null,
      trackingMode: 'quick',
    });
    expect((await move(unnamed.b.id, { status: 'active', workphaseId: null })).body).toMatchObject({
      status: 'active',
      workphaseId: null,
      trackingMode: 'quick',
    });
    expect((await move(unnamed.x.id, { workphaseId: null })).body).toMatchObject({
      status: 'active',
      workphaseId: null,
      trackingMode: 'workflow',
    });
    expect((await readBoard(unnamed.board.id)).unsorted.invalidItems.map(i => i.id)).toContain(unnamed.x.id);

    const created = await postItem({ title: 'C', projectId: unnamed.project.id, workphaseId: unnamed.doing.id });
    expect(created.body).toMatchObject({ trackingMode: 'workflow', status: 'active', workphaseId: unnamed.doing.id });
  });

  it('STAT-11.2: a change of tracking files a Free Active item by its new tracking', async () => {
    const { board, todo, review, x } = await setupTracking();
    const quick = await move(x.id, { trackingMode: 'quick' });
    expect(quick.body).toMatchObject({ trackingMode: 'quick', status: 'active', workphaseId: null });
    expect(columnHolding(await readBoard(board.id), x.id)).toBe(todo.id);
    const workflow = await move(x.id, { trackingMode: 'workflow' });
    expect(workflow.body).toMatchObject({ trackingMode: 'workflow', status: 'active', workphaseId: todo.id });

    await move(x.id, { trackingMode: 'quick' });
    expect((await move(x.id, { trackingMode: 'workflow', workphaseId: review.id })).body).toMatchObject({
      trackingMode: 'workflow',
      workphaseId: review.id,
    });
    await move(x.id, { trackingMode: 'quick' });
    expect((await move(x.id, { trackingMode: 'workflow', workphaseId: null })).body).toMatchObject({
      trackingMode: 'workflow',
      status: 'active',
      workphaseId: null,
    });
    expect((await readBoard(board.id)).unsorted.invalidItems.map(i => i.id)).toContain(x.id);
  });

  it('STAT-11.3: a change of tracking leaves the status and completedAt as they were', async () => {
    const { project, x } = await setupTracking();
    const b = await createItem({ projectId: project.id, title: 'B' });
    const d = await createItem({ projectId: project.id, status: 'done', title: 'D' });
    const t = getRow(d.id).completedAt;
    expect(t).not.toBeNull();
    for (const trackingMode of ['quick', 'workflow']) {
      for (const item of [b, d, x]) expect((await move(item.id, { trackingMode })).status).toBe(200);
      expect(getRow(b.id), trackingMode).toMatchObject({ status: 'backlog', workphaseId: null, trackingMode });
      expect(getRow(d.id), trackingMode).toMatchObject({ status: 'done', completedAt: t, workphaseId: null });
      expect(getRow(x.id), trackingMode).toMatchObject({ status: 'active', completedAt: null });
    }
  });

  it('STAT-11.4: a write that names the choice an item already holds files nothing', async () => {
    const { project, doing, x } = await setupTracking();
    const q = await createItem({ projectId: project.id, trackingMode: 'quick', status: 'active', title: 'Q' });
    const [xLogged, qLogged] = [entriesOf(x.id).length, entriesOf(q.id).length];
    expect((await move(x.id, { trackingMode: 'workflow' })).body).toMatchObject({ workphaseId: doing.id });
    expect((await move(q.id, { trackingMode: 'quick' })).body).toMatchObject({ status: 'active', workphaseId: null });
    expect([entriesOf(x.id).length, entriesOf(q.id).length]).toEqual([xLogged, qLogged]);
  });

  it('STAT-11.5: an Attached item’s change of saved choice files nothing until it’s detached', async () => {
    const { project, board, doing, x: p } = await setupTracking();
    const s = await createItem({ projectId: project.id, parentId: p.id, status: 'active', title: 'S' });
    const t = await createItem({
      projectId: project.id,
      parentId: p.id,
      status: 'active',
      trackingMode: 'quick',
      title: 'T',
    });
    expect((await move(s.id, { trackingMode: 'quick' })).status).toBe(200);
    expect((await move(t.id, { trackingMode: 'workflow' })).status).toBe(200);
    expect(getRow(s.id)).toMatchObject({ isAttached: 1, workphaseId: null, status: 'active', trackingMode: 'quick' });
    expect(getRow(t.id)).toMatchObject({
      isAttached: 1,
      workphaseId: null,
      status: 'active',
      trackingMode: 'workflow',
    });
    expect((await readBoard(board.id)).attached.map(i => i.id)).toEqual(expect.arrayContaining([s.id, t.id]));

    for (const item of [s, t]) expect((await move(item.id, { isAttached: false })).status).toBe(200);
    expect(getRow(s.id)).toMatchObject({ isAttached: 0, status: 'active', workphaseId: null });
    expect(getRow(t.id)).toMatchObject({ isAttached: 0, status: 'active', workphaseId: doing.id });
  });
});

describe('a change of tracking that arrives in a workflow', () => {
  it('a Free Active item made Workflow as it arrives in a workflow is filed in the first workphase', async () => {
    const { project, todo, x } = await setupTracking();
    const p0 = await createProject({ name: 'P0' });
    const quick = await createItem({ projectId: p0.id, status: 'active', trackingMode: 'quick', title: 'Q' });
    const kept = await createItem({ projectId: p0.id, status: 'active', trackingMode: 'quick', title: 'K' });

    const made = await move(quick.id, { parentId: x.id, isAttached: false, trackingMode: 'workflow' });
    expect(made.status).toBe(200);
    expect(made.body).toMatchObject({ projectId: project.id, trackingMode: 'workflow', workphaseId: todo.id });
    // Arriving with its choice kept, it holds none, and is tracked by Quick (wiki item-attachment §9).
    const arrived = await move(kept.id, { parentId: x.id, isAttached: false });
    expect(arrived.body).toMatchObject({ projectId: project.id, trackingMode: 'quick', workphaseId: null });
  });
});

describe('the board and a stored workphase a Quick item holds', () => {
  it('STAT-1.6: an item tracked by Quick is shown in the first workphase, whatever workphase its row holds', async () => {
    const { project, board, todo, doing } = await setupTracking();
    const other = await setupWorkflow('Other');
    const q = await createItem({ projectId: project.id, trackingMode: 'quick', status: 'active', title: 'Q' });
    for (const stored of [doing.id, other.todo.id]) {
      setItemWorkphase(q.id, stored);
      const read = await readBoard(board.id);
      expect(columnHolding(read, q.id), stored).toBe(todo.id);
      expect(read.unsorted.invalidItems.map(i => i.id)).not.toContain(q.id);
      expect(read.unsorted.needsAttention).toBe(false);
      expect(getRow(q.id)).toMatchObject({ status: 'active', trackingMode: 'quick' });
    }
  });
});

describe('the position a change of tracking keeps', () => {
  it('TC-2.59: a change of tracking keeps the item’s position, and reindexes nothing', async () => {
    const {
      project,
      phases: [todo, doing],
    } = await workflowWithPhases(['Todo', 'Doing']);
    const a = await createItem({ projectId: project.id, title: 'A' });
    const x = await createItem({ projectId: project.id, workphaseId: doing.id, title: 'X' });
    const b = await createItem({ projectId: project.id, title: 'B' });
    setItemPosition(a.id, 1.0);
    setItemPosition(x.id, 2.37);
    setItemPosition(b.id, 3.0);

    const quick = await move(x.id, { trackingMode: 'quick' });
    expect(quick.body).toMatchObject({ workphaseId: null, position: 2.37 });
    expect(quick.body.reindexed).toBeUndefined();
    const workflow = await move(x.id, { trackingMode: 'workflow' });
    expect(workflow.body).toMatchObject({ workphaseId: todo.id, position: 2.37 });
    expect(workflow.body.reindexed).toBeUndefined();
    for (const trackingMode of ['quick', 'workflow'])
      expect((await move(b.id, { trackingMode })).body.position, trackingMode).toBe(3.0);

    const placed = await move(b.id, { trackingMode: 'quick', anchorId: a.id, side: 'before' });
    expect(placed.status).toBe(200);
    expect(placed.body.position).toBeLessThan(1.0);
  });
});
