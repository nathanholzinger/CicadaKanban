import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';
import { app } from '../../src/index.js';
import { db } from '../../src/db/index.js';
import {
  items,
  activityLog,
  attachments,
  notifications,
  itemLabels,
  labels,
  chatThreads,
  chatMessages,
} from '../../src/db/schema.js';
import {
  createProject,
  createWorkflow,
  createWorkphase,
  createItem,
  createBoard,
  setItemPosition,
  workflowWithPhases,
  setItemParent,
  createAgent,
  createItemType,
  getRow,
  countItems,
} from '../fixtures.js';

// Item CRUD through the item routes: read, create, update, move, comments and delete.

describe('GET /api/items/:id', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).get('/api/items/does-not-exist');
    expect(res.status).toBe(404);
  });

  it("computes depth via the parent chain and reads the item's effectiveWorkflowId from its project", async () => {
    const project = await createProject();
    const workflow = await createWorkflow(project.id);
    const phase = await createWorkphase(workflow.id);
    const root = await createItem({ projectId: project.id, workphaseId: phase.id, title: 'Root' });
    // Attached by default, so it holds no workphase of its own.
    const child = await createItem({ projectId: project.id, parentId: root.id, title: 'Child' });

    const rootRes = await request(app).get(`/api/items/${root.id}`);
    expect(rootRes.body.depth).toBe(0);
    expect(rootRes.body.effectiveWorkflowId).toBe(workflow.id);

    const childRes = await request(app).get(`/api/items/${child.id}`);
    expect(childRes.body.depth).toBe(1);
    expect(childRes.body.workphaseId).toBeNull();
    expect(childRes.body.effectiveWorkflowId).toBe(workflow.id);
  });

  it("TREE-10.16: an item's read returns the workflow its project uses as effectiveWorkflowId, and no workflowId", async () => {
    const p = await createProject({ name: 'P' });
    const wf = await createWorkflow(p.id);
    const phase = await createWorkphase(wf.id);
    const q = await createProject({ name: 'Q', parentId: p.id });
    const r = await createProject({ name: 'R' });
    const wf2 = await createWorkflow(r.id);
    const phase2 = await createWorkphase(wf2.id);
    const p0 = await createProject({ name: 'P0' });
    const i = await createItem({ projectId: p.id, workphaseId: phase.id, title: 'i' });
    const j = await createItem({ projectId: q.id, workphaseId: phase.id, title: 'j' });
    const k = await createItem({ projectId: r.id, workphaseId: phase2.id, title: 'k' });
    const m = await createItem({ projectId: p0.id, title: 'm' });
    const n = await createItem({ title: 'n' });
    const s = await createItem({ projectId: q.id, parentId: j.id, title: 's' });
    // Given: Q has no workflow of its own and sits under P, and S is a Stub in Q.
    expect(await request(app).get(`/api/projects/${q.id}`)).toMatchObject({ body: { parentId: p.id, workflows: [] } });
    expect(getRow(s.id)).toMatchObject({ projectId: q.id, isAttached: 1 });

    const read = async (id: string) => (await request(app).get(`/api/items/${id}`)).body;
    for (const [item, expected] of [
      [i, wf.id],
      [j, wf.id],
      [s, wf.id],
      [k, wf2.id],
      [m, null],
      [n, null],
    ] as const) {
      const body = await read(item.id);
      expect(body.effectiveWorkflowId, item.title).toBe(expected);
      expect(body, item.title).not.toHaveProperty('workflowId');
    }

    // The value is the same whatever an item's status, and whatever workphase it holds or lacks.
    for (const [label, fields] of [
      ['Backlog with no workphase', { status: 'backlog' }],
      ['Active with no workphase', { status: 'active', workphaseId: null }],
      ['Active in a workphase', { status: 'active', workphaseId: phase.id }],
      ['Done', { status: 'done' }],
    ] as const) {
      const item = await createItem({ projectId: q.id, title: label, ...fields });
      expect(await read(item.id), label).toMatchObject({ effectiveWorkflowId: wf.id });
    }
  });

  it('reads a null effectiveWorkflowId for an item with no project, and for one whose project uses no workflow', async () => {
    const bare = await createProject();
    const inBare = await createItem({ projectId: bare.id });
    const projectless = await createItem({});

    expect((await request(app).get(`/api/items/${inBare.id}`)).body.effectiveWorkflowId).toBeNull();
    expect((await request(app).get(`/api/items/${projectless.id}`)).body.effectiveWorkflowId).toBeNull();
  });

  it('a detached child created with workphaseId: null has no workphase, whatever its parent holds', async () => {
    const project = await createProject();
    const workflow = await createWorkflow(project.id);
    const phase = await createWorkphase(workflow.id);
    const root = await createItem({ projectId: project.id, workphaseId: phase.id, title: 'Root' });
    const child = await createItem({
      projectId: project.id,
      parentId: root.id,
      title: 'Child',
      isAttached: false,
      workphaseId: null,
    });

    const childRes = await request(app).get(`/api/items/${child.id}`);
    expect(childRes.body.workphaseId).toBeNull();
    expect(childRes.body.effectiveWorkflowId).toBe(workflow.id);
  });

  it('returns a bounded depth instead of hanging when the data contains a parentId cycle', async () => {
    const project = await createProject();
    const a = await createItem({ projectId: project.id, title: 'A' });
    const b = await createItem({ projectId: project.id, title: 'B' });
    setItemParent(a.id, b.id);
    setItemParent(b.id, a.id);

    const res = await request(app).get(`/api/items/${a.id}`);
    expect(res.status).toBe(200);
    expect(typeof res.body.depth).toBe('number');
  });
});

describe('POST /api/items', () => {
  it('returns 400 when title is missing', async () => {
    const project = await createProject();
    const res = await request(app).post('/api/items').send({ projectId: project.id });
    expect(res.status).toBe(400);
  });

  it('creates a root item given an explicit projectId', async () => {
    const project = await createProject();
    const res = await request(app).post('/api/items').send({ title: 'Task', projectId: project.id });
    expect(res.status).toBe(201);
    expect(res.body.projectId).toBe(project.id);
  });

  it('ATT-5.6: inherits projectId from parentId when projectId is omitted', async () => {
    const project = await createProject();
    const parent = await createItem({ projectId: project.id, title: 'Parent' });
    const res = await request(app).post('/api/items').send({ title: 'Child', parentId: parent.id });
    expect(res.status).toBe(201);
    expect(res.body.projectId).toBe(project.id);
  });

  it('creates an item with no project when neither projectId nor a parentId is given', async () => {
    const res = await request(app).post('/api/items').send({ title: 'Orphan' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ projectId: null, status: 'backlog', workphaseId: null, positionScope: 'none' });
  });

  it('returns 400 for a non-existent workphaseId rather than an opaque FK 500', async () => {
    const project = await createProject();
    const res = await request(app)
      .post('/api/items')
      .send({ title: 'Task', projectId: project.id, workphaseId: 'no-such-workphase' });
    expect(res.status).toBe(400);
  });

  it('ATT-10.4: returns 400, not an opaque FK 500, for a projectId, type or agentId that names no row', async () => {
    const project = await createProject();
    const parent = await createItem({ projectId: project.id, title: 'P' });
    const type = await createItemType();
    const agent = await createAgent();
    const before = countItems();

    const refusals = [
      ['projectId', { projectId: 'no-such-project' }, /projectId does not reference an existing project/],
      [
        'projectId, with a parent',
        { projectId: 'no-such-project', parentId: parent.id },
        /projectId does not reference an existing project/,
      ],
      ['type', { projectId: project.id, type: 'no-such-type' }, /type does not reference an existing item type/],
      ['agentId', { projectId: project.id, agentId: 'no-such-agent' }, /agentId does not reference an existing agent/],
    ] as const;
    for (const [field, body, message] of refusals) {
      const res = await request(app)
        .post('/api/items')
        .send({ title: 'T', ...body });
      expect(res.status, field).toBe(400);
      expect(res.body.error, field).toMatch(message);
    }
    expect(countItems()).toBe(before);

    // A type and an agent that exist are stored.
    const created = await request(app)
      .post('/api/items')
      .send({ title: 'T', projectId: project.id, type: type.id, agentId: agent.id });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ type: type.id, agentId: agent.id });
  });

  // A reference that isn't a string can't name a row. better-sqlite3 throws on binding most of them (a
  // 500), and flattens an array to the one id it holds, so that creates the item (wiki row-references §1).
  it.each(['parentId', 'projectId', 'type', 'agentId', 'workphaseId'])(
    'returns 400, and creates nothing, when %s is not a string',
    async field => {
      const project = await createProject();
      const workflow = await createWorkflow(project.id);
      const phase = await createWorkphase(workflow.id);
      const parent = await createItem({ projectId: project.id, workphaseId: phase.id, title: 'P' });
      const named = {
        parentId: parent.id,
        projectId: project.id,
        type: (await createItemType()).id,
        agentId: (await createAgent()).id,
        workphaseId: phase.id,
      };
      const before = countItems();
      // The array holds an id the field would name, which is the value that would pass the lookup.
      for (const value of [true, false, 7, 0, {}, [], [named[field as keyof typeof named]]]) {
        const res = await request(app)
          .post('/api/items')
          .send({ title: 'T', projectId: project.id, [field]: value });
        expect(res.status, JSON.stringify(value)).toBe(400);
        expect(res.body.error, JSON.stringify(value)).toContain(field);
      }
      expect(countItems()).toBe(before);
    },
  );

  it('ATT-10.5: a create whose projectId is an empty string is refused, with a parent or without, and nothing is stored', async () => {
    const project = await createProject();
    const parent = await createItem({ projectId: project.id, title: 'P' });
    const before = countItems();

    for (const [label, body] of [
      ['no parent', {}],
      ['a parent', { parentId: parent.id }],
    ] as const) {
      const res = await request(app)
        .post('/api/items')
        .send({ title: 'T', projectId: '', ...body });
      expect(res.status, label).toBe(400);
    }
    expect(countItems()).toBe(before);

    // A create naming only its parent takes the parent's project, and null says the same.
    for (const body of [{}, { projectId: null }]) {
      const res = await request(app)
        .post('/api/items')
        .send({ title: 'T', parentId: parent.id, ...body });
      expect(res.status, JSON.stringify(body)).toBe(201);
      expect(res.body.projectId).toBe(project.id);
    }
  });

  it('ATT-4.14: returns 400 for an empty-string parentId or agentId, which names no row, and creates nothing', async () => {
    const project = await createProject();
    const before = countItems();

    const refusals = [
      ['parentId', { projectId: project.id, parentId: '' }, /parentId does not reference an existing item/],
      ['parentId, with no projectId', { parentId: '' }, /parentId does not reference an existing item/],
      ['agentId', { projectId: project.id, agentId: '' }, /agentId does not reference an existing agent/],
    ] as const;
    for (const [field, body, message] of refusals) {
      const res = await request(app)
        .post('/api/items')
        .send({ title: 'T', ...body });
      expect(res.status, field).toBe(400);
      expect(res.body.error, field).toMatch(message);
    }
    expect(countItems()).toBe(before);

    // null is how a create says "none".
    const created = await request(app)
      .post('/api/items')
      .send({ title: 'T', projectId: project.id, parentId: null, agentId: null });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ parentId: null, agentId: null });
  });

  it('ATT-4.10: returns 400 for a non-existent parentId instead of storing an invisible orphan', async () => {
    const project = await createProject();
    const res = await request(app)
      .post('/api/items')
      .send({ title: 'Child', projectId: project.id, parentId: 'no-such-parent' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/parentId/i);
  });

  it('ATT-5.7: rejects creating a child whose projectId differs from its parent, even on one workflow', async () => {
    const projectA = await createProject();
    await createWorkflow(projectA.id);
    // A sub-project with no workflow of its own uses its parent's.
    const projectB = await createProject({ name: 'B', parentId: projectA.id });
    const parent = await createItem({ projectId: projectA.id, title: 'Parent A' });
    const before = countItems();

    const res = await request(app)
      .post('/api/items')
      .send({ title: 'Child', projectId: projectB.id, parentId: parent.id });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/different project/i);
    expect(countItems()).toBe(before);
  });

  it('ATT-10.10: a create names its project, its parent, or both, and makes an item with no project with neither', async () => {
    const project = await createProject();
    const parent = await createItem({ projectId: project.id, title: 'P' });
    const before = countItems();

    const alone = await request(app).post('/api/items').send({ title: 'Top', projectId: project.id });
    expect(alone.status).toBe(201);
    expect(alone.body).toMatchObject({ parentId: null, projectId: project.id });

    const both = await request(app)
      .post('/api/items')
      .send({ title: 'Child', projectId: project.id, parentId: parent.id });
    expect(both.status).toBe(201);
    expect(both.body).toMatchObject({ parentId: parent.id, projectId: project.id });

    const neither = await request(app).post('/api/items').send({ title: 'Orphan' });
    expect(neither.status).toBe(201);
    expect(neither.body).toMatchObject({ parentId: null, projectId: null });
    expect(countItems()).toBe(before + 3);
  });

  it('ATT-10.11: a child is created Attached unless the create clears the flag, and an Attached child holds no workphase', async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    // Given: P is Free and Active in a workphase.
    expect(parent).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });

    const attached = await createItem({ projectId: project.id, parentId: parent.id, title: 'Attached' });
    expect(attached).toMatchObject({
      isAttached: 1,
      workphaseId: null,
      status: 'backlog',
      positionScope: 'attached-siblings',
    });

    const detached = await createItem({
      projectId: project.id,
      parentId: parent.id,
      title: 'Detached',
      isAttached: false,
      workphaseId: inProgress.id,
    });
    expect(detached).toMatchObject({
      parentId: parent.id,
      isAttached: 0,
      status: 'active',
      workphaseId: inProgress.id,
      positionScope: 'workflow',
    });
  });

  it('STAT-4.1: a create may omit the workphase and the status, and makes a Backlog item with no workphase', async () => {
    const {
      project,
      workflow,
      phases: [todo],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const board = await createBoard(workflow.id);
    const bare = await createProject({ name: 'No workflow' });
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });

    // No workphase and no status makes a Backlog item, which is in the workflow's order and in the
    // board's Backlog list, not Unsorted.
    const top = await createItem({ projectId: project.id, title: 'No workphase' });
    expect(top).toMatchObject({ workphaseId: null, status: 'backlog', completedAt: null, positionScope: 'workflow' });
    const boardRes = await request(app).get(`/api/boards/${board.id}`);
    expect(boardRes.body.backlog.map((i: { id: string }) => i.id)).toContain(top.id);
    expect(boardRes.body.unsorted.invalidItems).toEqual([]);

    const inBare = await createItem({ projectId: bare.id, title: 'In a project with no workflow' });
    expect(inBare).toMatchObject({ workphaseId: null, status: 'backlog', completedAt: null, positionScope: 'none' });

    // A detached child of either, naming neither, is the same: its scope follows the project it takes from its parent.
    for (const [item, positionScope] of [
      [top, 'workflow'],
      [inBare, 'none'],
    ] as const) {
      const child = await createItem({ parentId: item.id, isAttached: false, title: 'Detached child' });
      expect(child).toMatchObject({
        isAttached: 0,
        status: 'backlog',
        workphaseId: null,
        completedAt: null,
        positionScope,
      });
    }

    // An attached child holds no workphase, named or not.
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    expect(child.workphaseId).toBeNull();
    const named = await request(app)
      .post('/api/items')
      .send({ title: 'Child', projectId: project.id, parentId: parent.id, workphaseId: todo.id });
    expect(named.status).toBe(400);
  });

  it('positions the first item in a workphase at 1.0 and the next at max + 1.0', async () => {
    const project = await createProject();
    const workflow = await createWorkflow(project.id);
    const phase = await createWorkphase(workflow.id);

    const first = await createItem({ projectId: project.id, workphaseId: phase.id, title: 'First' });
    expect(first.position).toBe(1.0);

    const second = await createItem({ projectId: project.id, workphaseId: phase.id, title: 'Second' });
    expect(second.position).toBe(2.0);
  });

  it('logs a "Created" activity entry', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const res = await request(app).get(`/api/items/${item.id}`);
    expect(res.body.activity.some((a: { type: string; content: string }) => a.content === 'Created')).toBe(true);
  });
});

describe('GET /api/items/:id activity order', () => {
  it('lists entries written in the same millisecond in the order they were inserted', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    db.delete(activityLog).run();
    // Ids that sort against the insertion order, so only the insertion order can produce this answer.
    for (const id of ['z', 'm', 'a']) {
      db.insert(activityLog).values({ id, itemId: item.id, type: 'comment', content: id, createdAt: 1000 }).run();
    }
    const res = await request(app).get(`/api/items/${item.id}`);
    expect(res.body.activity.map((a: { content: string }) => a.content)).toEqual(['z', 'm', 'a']);
  });
});

describe('PUT /api/items/:id', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).put('/api/items/does-not-exist').send({ title: 'X' });
    expect(res.status).toBe(404);
  });

  it('updates only the provided fields', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id, title: 'Original', description: 'Original desc' });

    const res = await request(app).put(`/api/items/${item.id}`).send({ title: 'Renamed' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Renamed');
    expect(res.body.description).toBe('Original desc');
  });

  // PUT rejects an empty title, as POST does.
  it('returns 400 and leaves the title unchanged when title is set to an empty string', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id, title: 'Keep Me' });

    const res = await request(app).put(`/api/items/${item.id}`).send({ title: '' });
    expect(res.status).toBe(400);

    const stillThere = await request(app).get(`/api/items/${item.id}`);
    expect(stillThere.body.title).toBe('Keep Me');
  });

  it('logs an assignment activity entry only when assigneeType or agentId is touched', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });

    await request(app).put(`/api/items/${item.id}`).send({ title: 'No assignment change' });
    const afterTitle = await request(app).get(`/api/items/${item.id}`);
    expect(afterTitle.body.activity.some((a: { type: string }) => a.type === 'assignment')).toBe(false);

    await request(app).put(`/api/items/${item.id}`).send({ assigneeType: 'human' });
    const afterAssign = await request(app).get(`/api/items/${item.id}`);
    expect(afterAssign.body.activity.some((a: { type: string }) => a.type === 'assignment')).toBe(true);
  });

  it('returns 400, not an opaque FK 500, for an agentId that names no agent, and changes nothing', async () => {
    const project = await createProject();
    const agent = await createAgent();
    const item = await createItem({ projectId: project.id, title: 'Keep Me' });
    const before = (await request(app).get(`/api/items/${item.id}`)).body;

    // The other fields in the same edit are not applied either. An empty string names no agent
    // any more than an unknown id does.
    for (const missing of ['no-such-agent', '']) {
      const refused = await request(app)
        .put(`/api/items/${item.id}`)
        .send({ title: 'Changed', assigneeType: 'agent', agentId: missing });
      expect(refused.status).toBe(400);
      expect(refused.body.error).toMatch(/agentId does not reference an existing agent/);
      expect((await request(app).get(`/api/items/${item.id}`)).body).toEqual(before);
    }

    // An agent that exists is stored, and null still clears it.
    const assigned = await request(app).put(`/api/items/${item.id}`).send({ assigneeType: 'agent', agentId: agent.id });
    expect(assigned.status).toBe(200);
    expect(assigned.body.agentId).toBe(agent.id);
    const cleared = await request(app).put(`/api/items/${item.id}`).send({ assigneeType: null, agentId: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.agentId).toBeNull();
  });

  // As a create's agentId: a value that isn't a string can't name an agent, and an array holding an agent's
  // id would otherwise pass the lookup (wiki row-references §1).
  it('returns 400, and changes nothing, when agentId is not a string', async () => {
    const project = await createProject();
    const agent = await createAgent();
    const item = await createItem({ projectId: project.id, title: 'Keep Me' });
    const before = (await request(app).get(`/api/items/${item.id}`)).body;

    for (const value of [true, false, 7, 0, {}, [], [agent.id]]) {
      const res = await request(app).put(`/api/items/${item.id}`).send({ title: 'Changed', agentId: value });
      expect(res.status, JSON.stringify(value)).toBe(400);
      expect(res.body.error, JSON.stringify(value)).toContain('agentId');
      expect((await request(app).get(`/api/items/${item.id}`)).body).toEqual(before);
    }
  });
});

describe('PATCH /api/items/:id/move', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).patch('/api/items/does-not-exist/move').send({ workphaseId: 'w' });
    expect(res.status).toBe(404);
  });

  it('returns 400 when no workphaseId, parentId, isAttached, status or anchorId is given', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const res = await request(app).patch(`/api/items/${item.id}/move`).send({});
    expect(res.status).toBe(400);
  });

  it('returns 400 when moving to a non-existent workphaseId', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const res = await request(app).patch(`/api/items/${item.id}/move`).send({ workphaseId: 'no-such-workphase' });
    expect(res.status).toBe(400);
  });

  it('TC-2.32: a move that names a final position is refused, and no endpoint sets several outright', async () => {
    const {
      project,
      phases: [todo],
    } = await workflowWithPhases(['Todo']);
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    setItemPosition(x.id, 2.0);
    setItemPosition(a.id, 4.0);
    const positionOf = async (id: string) => (await request(app).get(`/api/items/${id}`)).body.position;

    for (const body of [{ position: 3.0 }, { position: 3.0, anchorId: a.id, side: 'after' }, { position: 'later' }]) {
      const res = await request(app).patch(`/api/items/${x.id}/move`).send(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error).toMatch(/name an anchorId and side/);
    }
    expect(await positionOf(x.id)).toBe(2.0);

    // The batch endpoint is gone, so no request sets positions outright.
    const reorder = await request(app)
      .patch('/api/items/reorder')
      .send({
        itemOrders: [
          { id: x.id, position: 3 },
          { id: a.id, position: 1 },
        ],
      });
    expect(reorder.status).toBe(404);
    expect([await positionOf(x.id), await positionOf(a.id)]).toEqual([2.0, 4.0]);
  });

  it('a same-workphase move adds no workphase entry beyond the one a create has none for', async () => {
    const {
      project,
      phases: [todo],
    } = await workflowWithPhases(['Todo']);
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const before = await request(app).get(`/api/items/${item.id}`);
    const countBefore = before.body.activity.filter((a: { type: string }) => a.type === 'workphase_change').length;

    const res = await request(app).patch(`/api/items/${item.id}/move`).send({ workphaseId: todo.id });
    expect(res.status).toBe(200);

    const after = await request(app).get(`/api/items/${item.id}`);
    const countAfter = after.body.activity.filter((a: { type: string }) => a.type === 'workphase_change').length;
    expect(countAfter).toBe(countBefore);
  });

  it('a workphase move logs a workphase_change entry and creates a notification only when the target triggers one', async () => {
    const {
      project,
      phases: [quiet, noisy],
    } = await workflowWithPhases(['Todo', { name: 'Review', triggersNotification: true }]);
    const item = await createItem({ projectId: project.id, workphaseId: quiet.id });

    const toNoisy = await request(app).patch(`/api/items/${item.id}/move`).send({ workphaseId: noisy.id });
    expect(toNoisy.status).toBe(200);

    const afterNoisy = await request(app).get(`/api/items/${item.id}`);
    expect(
      afterNoisy.body.activity.some(
        (a: { type: string; content: string }) => a.type === 'workphase_change' && a.content.includes('Moved'),
      ),
    ).toBe(true);

    const notifications = await request(app).get('/api/notifications');
    expect(notifications.body.some((n: { itemId: string }) => n.itemId === item.id)).toBe(true);
  });

  it("TC-2.24: a workphaseId-only move with no anchor keeps the item's existing position exactly unchanged", async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const moving = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Moving' });
    // Pinned to a value the append fallback would never produce, so a pass here
    // can't be coincidental.
    setItemPosition(moving.id, 7.5);

    const res = await request(app).patch(`/api/items/${moving.id}/move`).send({ workphaseId: inProgress.id });
    expect(res.status).toBe(200);
    expect(res.body.workphaseId).toBe(inProgress.id);
    // Position is workflow-scoped, not workphase-scoped — an
    // existing value is already comparable against everything else in the
    // workflow, so a bare workphaseId change doesn't get a fresh one.
    expect(res.body.position).toBe(7.5);
  });
});

describe('POST /api/items/:id/comments', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).post('/api/items/does-not-exist/comments').send({ content: 'hi' });
    expect(res.status).toBe(404);
  });

  it('returns 400 for empty or whitespace-only content', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const res = await request(app).post(`/api/items/${item.id}/comments`).send({ content: '   ' });
    expect(res.status).toBe(400);
  });

  it('adds a trimmed comment to the activity log', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const post = await request(app).post(`/api/items/${item.id}/comments`).send({ content: '  hello  ' });
    expect(post.status).toBe(201);

    const res = await request(app).get(`/api/items/${item.id}`);
    expect(
      res.body.activity.some((a: { type: string; content: string }) => a.type === 'comment' && a.content === 'hello'),
    ).toBe(true);
  });
});

describe('DELETE /api/items/:id', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).delete('/api/items/does-not-exist');
    expect(res.status).toBe(404);
  });

  it('deletes a leaf item', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const res = await request(app).delete(`/api/items/${item.id}`);
    expect(res.status).toBe(204);
    expect((await request(app).get(`/api/items/${item.id}`)).status).toBe(404);
  });

  it('ATT-11.1: cascades through a multi-level parent/child/grandchild chain', async () => {
    const project = await createProject();
    const parent = await createItem({ projectId: project.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    const grandchild = await createItem({ projectId: project.id, parentId: child.id, title: 'Grandchild' });

    const res = await request(app).delete(`/api/items/${parent.id}`);
    expect(res.status).toBe(204);

    expect((await request(app).get(`/api/items/${parent.id}`)).status).toBe(404);
    expect((await request(app).get(`/api/items/${child.id}`)).status).toBe(404);
    expect((await request(app).get(`/api/items/${grandchild.id}`)).status).toBe(404);
  });

  describe('ATT-11.1: deleting an item deletes every descendant, attached and detached, and nothing else', () => {
    // P holds an attached child A, whose detached child A1 sits in w3, and a detached child D in
    // w2, which holds an attached child D1. Q is top-level and unrelated.
    async function seedSubtree(name: string) {
      const {
        project,
        phases: [w1, w2, w3],
      } = await workflowWithPhases(['Todo', 'In Progress', 'Review'], { name });
      const p = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'P' });
      const a = await createItem({ projectId: project.id, parentId: p.id, title: 'A' });
      const a1 = await createItem({
        projectId: project.id,
        parentId: a.id,
        title: 'A1',
        isAttached: false,
        workphaseId: w3.id,
      });
      const d = await createItem({
        projectId: project.id,
        parentId: p.id,
        title: 'D',
        isAttached: false,
        workphaseId: w2.id,
      });
      const d1 = await createItem({ projectId: project.id, parentId: d.id, title: 'D1' });
      const q = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'Q' });
      return { project, p, a, a1, d, d1, q };
    }

    const idsIn = (projectId: string) =>
      db
        .select({ id: items.id })
        .from(items)
        .where(eq(items.projectId, projectId))
        .all()
        .map(row => row.id)
        .sort();

    it('deletes the whole subtree from its top', async () => {
      const { project, p, a, a1, d, d1, q } = await seedSubtree('From P');
      const qBefore = getRow(q.id);

      expect((await request(app).delete(`/api/items/${p.id}`)).status).toBe(204);

      for (const gone of [p, a, a1, d, d1]) {
        expect((await request(app).get(`/api/items/${gone.id}`)).status, gone.title).toBe(404);
      }
      expect(idsIn(project.id)).toEqual([q.id]);
      expect(getRow(q.id)).toEqual(qBefore);
    });

    it('deletes only the branch below the item, from the middle of the tree', async () => {
      const { project, p, a, a1, d, d1, q } = await seedSubtree('From A');
      const kept = [p, d, d1, q];
      const keptBefore = kept.map(item => getRow(item.id));

      expect((await request(app).delete(`/api/items/${a.id}`)).status).toBe(204);

      for (const gone of [a, a1]) {
        expect((await request(app).get(`/api/items/${gone.id}`)).status, gone.title).toBe(404);
      }
      expect(idsIn(project.id)).toEqual(kept.map(item => item.id).sort());
      expect(kept.map(item => getRow(item.id))).toEqual(keptBefore);
    });
  });

  it("cascades an item's dependent rows (labels, activity, notifications, attachments, chat) via ON DELETE CASCADE", async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id, title: 'Item' });
    await request(app).post(`/api/items/${item.id}/comments`).send({ content: 'a comment' }); // seeds activityLog

    // Seed the tables without a POST route directly, then assert the DB cascade.
    const label = { id: randomUUID(), name: 'bug', color: '#f00', createdAt: Date.now() };
    db.insert(labels).values(label).run();
    db.insert(itemLabels).values({ itemId: item.id, labelId: label.id }).run();
    db.insert(attachments)
      .values({
        id: randomUUID(),
        itemId: item.id,
        type: 'local_file',
        label: 'notes.txt',
        createdAt: Date.now(),
      })
      .run();
    db.insert(notifications)
      .values({
        id: randomUUID(),
        itemId: item.id,
        message: 'hi',
        type: 'item_in_workphase',
        createdAt: Date.now(),
      })
      .run();
    const thread = { id: randomUUID(), itemId: item.id, createdAt: Date.now() };
    db.insert(chatThreads).values(thread).run();
    db.insert(chatMessages)
      .values({
        id: randomUUID(),
        threadId: thread.id,
        role: 'user',
        content: 'hello',
        createdAt: Date.now(),
      })
      .run();

    expect((await request(app).delete(`/api/items/${item.id}`)).status).toBe(204);

    // Item's own dependent rows are gone; the global label survives.
    expect(db.select().from(activityLog).where(eq(activityLog.itemId, item.id)).all()).toHaveLength(0);
    expect(db.select().from(itemLabels).where(eq(itemLabels.itemId, item.id)).all()).toHaveLength(0);
    expect(db.select().from(attachments).where(eq(attachments.itemId, item.id)).all()).toHaveLength(0);
    expect(db.select().from(notifications).where(eq(notifications.itemId, item.id)).all()).toHaveLength(0);
    expect(db.select().from(chatThreads).where(eq(chatThreads.itemId, item.id)).all()).toHaveLength(0);
    expect(db.select().from(chatMessages).where(eq(chatMessages.threadId, thread.id)).all()).toHaveLength(0);
    expect(db.select().from(labels).where(eq(labels.id, label.id)).all()).toHaveLength(1);
  });
});

describe('deleting a referenced entity nulls the item FK (SET NULL, not blocked)', () => {
  it('deleting an item type leaves referencing items typeless', async () => {
    const project = await createProject();
    const type = await createItemType();
    const item = await createItem({ projectId: project.id, type: type.id });

    const del = await request(app).delete(`/api/item-types/${type.id}`);
    expect(del.status).toBe(204);

    const itemRes = await request(app).get(`/api/items/${item.id}`);
    expect(itemRes.status).toBe(200);
    expect(itemRes.body.type).toBeNull();
  });

  it('deleting an agent unassigns referencing items', async () => {
    const project = await createProject();
    const agent = await createAgent();
    const item = await createItem({ projectId: project.id, assigneeType: 'agent', agentId: agent.id });

    const del = await request(app).delete(`/api/agents/${agent.id}`);
    expect(del.status).toBe(204);

    const itemRes = await request(app).get(`/api/items/${item.id}`);
    expect(itemRes.status).toBe(200);
    expect(itemRes.body.agentId).toBeNull();
  });
});
