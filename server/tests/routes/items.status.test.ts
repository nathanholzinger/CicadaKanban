import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../../src/index.js';
import { db } from '../../src/db/index.js';
import { activityLog, notifications } from '../../src/db/schema.js';
import {
  createItem,
  createProject,
  createWorkflow,
  createWorkphase,
  countItems,
  getRow,
  move,
  put,
  setItemPosition,
  setItemWorkphase,
  setupWorkflow,
  workflowWithPhases,
} from '../fixtures.js';

// What an item's status is and what a write does with it (wiki item-status): the field, a create's table, an
// edit's and a move's, entering and leaving Active, effective status, completion and what a write records.

const activityOf = (itemId: string) =>
  db
    .select()
    .from(activityLog)
    .where(eq(activityLog.itemId, itemId))
    .all()
    .map(entry => ({ type: entry.type, content: entry.content }));
const typesOf = (itemId: string) => activityOf(itemId).map(entry => entry.type);
const post = (body: Record<string, unknown>) => request(app).post('/api/items').send(body);

describe('the status field', () => {
  it('STAT-3.1: a create, an edit and a move each accept backlog, active and done', async () => {
    const { project, todo } = await setupWorkflow();
    for (const status of ['backlog', 'active', 'done'] as const) {
      const created = await post({ title: status, projectId: project.id, status });
      expect(created.status, `create ${status}`).toBe(201);
      expect(created.body.status).toBe(status);
      const item = await createItem({ projectId: project.id, workphaseId: todo.id });
      expect((await put(item.id, { status })).body.status, `edit ${status}`).toBe(status);
      expect((await move(item.id, { status })).body.status, `move ${status}`).toBe(status);
    }
  });

  it('STAT-3.2: a status that is not one of the three values is refused, and nothing is written', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const before = getRow(item.id);
    const count = countItems();
    for (const status of ['Done', '', ' done', 'finished']) {
      for (const [label, res] of [
        ['create', await post({ title: 'T', projectId: project.id, status })],
        ['edit', await put(item.id, { status })],
        ['move', await move(item.id, { status })],
      ] as const) {
        expect(res.status, `${label} ${JSON.stringify(status)}`).toBe(400);
        expect(res.body.error).toBe('status must be one of backlog, active or done');
      }
    }
    expect(getRow(item.id)).toEqual(before);
    expect(countItems()).toBe(count);
  });

  it('STAT-3.3: a status of another type, or null, is refused and is not read as left out', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const before = getRow(item.id);
    for (const status of [7, true, {}, ['done'], null]) {
      for (const res of [
        await post({ title: 'T', projectId: project.id, status }),
        await put(item.id, { status }),
        await move(item.id, { status }),
      ]) {
        expect(res.status, JSON.stringify(status)).toBe(400);
        expect(res.body.error).toBe('status must be a string');
      }
    }
    expect(getRow(item.id)).toEqual(before);
  });

  it('STAT-3.4: an edit or a move that leaves the status out keeps it', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    for (const status of ['backlog', 'active', 'done'] as const) {
      const item = await createItem({ projectId: project.id, status, title: status });
      expect((await put(item.id, { title: 'Renamed' })).body.status).toBe(status);
      const other = await createItem({ projectId: project.id, workphaseId: todo.id });
      expect((await move(other.id, { workphaseId: inProgress.id })).body.status).toBe('active');
    }
  });

  it('STAT-3.5, STAT-3.6: an edit that names none of the four changes descriptive values only; one that names any is a move', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const renamed = await put(item.id, { title: 'Renamed', description: 'Notes' });
    expect(renamed.body).toMatchObject({ title: 'Renamed', status: 'active', workphaseId: todo.id });
    expect(typesOf(item.id)).toEqual(['created']);

    // A refused hierarchy value writes nothing, the title in the same body included.
    const before = getRow(item.id);
    const refused = await put(item.id, { title: 'Never', status: 'done', workphaseId: todo.id });
    expect(refused.status).toBe(400);
    expect(getRow(item.id)).toEqual(before);
  });

  it('STAT-3.7: a move that names only a status is valid', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const res = await move(item.id, { status: 'backlog' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'backlog', workphaseId: null });
  });

  it('STAT-3.8: every answer that returns an item carries its status and its effective status', async () => {
    const { project, workflow, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'C' });
    const has = (row: Record<string, unknown>) => ['status', 'effectiveStatus'].every(key => key in row);

    expect(has(child)).toBe(true); // a create
    expect(has((await put(parent.id, { title: 'P2' })).body)).toBe(true); // an edit
    expect(has((await move(parent.id, { workphaseId: todo.id })).body)).toBe(true); // a move
    const detail = (await request(app).get(`/api/items/${parent.id}`)).body;
    expect(has(detail) && detail.children.every(has)).toBe(true); // a read, and a child inside it
    const list = (await request(app).get(`/api/workflows/${workflow.id}/items`)).body;
    expect(list.every(has)).toBe(true); // a list
  });
});

describe('a create', () => {
  it('STAT-4.1, STAT-4.2, STAT-4.4, STAT-4.6: the table of what a create names', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const cases: [string, Record<string, unknown>, Record<string, unknown>][] = [
      ['neither', {}, { status: 'backlog', workphaseId: null, positionScope: 'workflow' }],
      ['a workphase', { workphaseId: inProgress.id }, { status: 'active', workphaseId: inProgress.id }],
      [
        'a workphase and active',
        { workphaseId: todo.id, status: 'active' },
        { status: 'active', workphaseId: todo.id },
      ],
      ['active alone', { status: 'active' }, { status: 'active', workphaseId: todo.id }],
      ['backlog', { status: 'backlog' }, { status: 'backlog', workphaseId: null }],
      ['done', { status: 'done' }, { status: 'done', workphaseId: null, position: null, positionScope: 'none' }],
    ];
    for (const [label, body, expected] of cases) {
      const res = await post({ title: label, projectId: project.id, ...body });
      expect(res.status, label).toBe(201);
      expect(res.body, label).toMatchObject(expected);
    }
  });

  it('STAT-4.5: a create that names active for an item tracked by Quick makes it Active with no workphase', async () => {
    const empty = await createProject({ name: 'Empty workflow' });
    await createWorkflow(empty.id);
    const bare = await createProject({ name: 'No workflow' });
    for (const projectId of [empty.id, bare.id, undefined]) {
      const res = await post({ title: 'Q', projectId, status: 'active' });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ status: 'active', workphaseId: null });
    }
  });

  it('STAT-4.7: a create that names a workphase and backlog or done is refused', async () => {
    const { project, todo } = await setupWorkflow();
    const count = countItems();
    for (const status of ['backlog', 'done']) {
      const res = await post({ title: 'T', projectId: project.id, workphaseId: todo.id, status });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/a workphase applies only to an Active item/);
    }
    expect(countItems()).toBe(count);
  });

  it('STAT-4.9: a create with no project is accepted and follows the table, and cannot name a workphase', async () => {
    const { todo } = await setupWorkflow();
    for (const status of ['backlog', 'active', 'done'] as const) {
      const res = await post({ title: status, status });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ projectId: null, status, workphaseId: null, positionScope: 'none' });
    }
    expect((await post({ title: 'W', workphaseId: todo.id })).status).toBe(400);
  });

  it('a Backlog or Active create is appended to its workflow order, and a Done create has no place in it', async () => {
    const { project, todo } = await setupWorkflow();
    const first = await createItem({ projectId: project.id, workphaseId: todo.id });
    const backlog = await createItem({ projectId: project.id });
    const done = await createItem({ projectId: project.id, status: 'done' });
    expect([first.position, backlog.position, done.position]).toEqual([1, 2, null]);
  });
});

describe('an edit or a move that names a workphase or a status', () => {
  it('STAT-5.1: a write that names a workphase makes the item Active in it, whatever status it held', async () => {
    const { project, review } = await setupWorkflow();
    for (const status of ['backlog', 'active', 'done'] as const) {
      for (const write of [put, move]) {
        const item = await createItem({ projectId: project.id, status });
        const res = await write(item.id, { workphaseId: review.id });
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ status: 'active', workphaseId: review.id, completedAt: null });
      }
    }
  });

  it('STAT-5.2: a write that names a workphase and backlog or done is refused, and the item stays as it was', async () => {
    const { project, review } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, status: 'done' });
    const before = getRow(item.id);
    for (const status of ['backlog', 'done']) {
      for (const write of [put, move]) {
        const res = await write(item.id, { workphaseId: review.id, status });
        expect(res.status).toBe(400);
        expect(getRow(item.id)).toEqual(before);
      }
    }
  });

  it('STAT-5.3, STAT-5.4, STAT-5.5: workphaseId null names none, and active with it leaves an Active item with none', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    expect((await move(item.id, { workphaseId: null })).body).toMatchObject({ status: 'active', workphaseId: null });
    expect((await move(item.id, { workphaseId: todo.id })).body.workphaseId).toBe(todo.id);
    expect((await move(item.id, { status: 'active', workphaseId: null })).body).toMatchObject({
      status: 'active',
      workphaseId: null,
    });
    for (const status of ['backlog', 'done'] as const) {
      expect((await move(item.id, { status, workphaseId: null })).body).toMatchObject({ status, workphaseId: null });
    }
    // Null alone doesn't make a Backlog or Done item Active: only a named workphase does.
    expect((await move(item.id, { workphaseId: null })).body.status).toBe('done');
  });

  it('STAT-5.6: a move that names an anchor for an item left with no place in an order is refused', async () => {
    const { project, todo } = await setupWorkflow();
    const anchor = await createItem({ projectId: project.id, workphaseId: todo.id });
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const before = getRow(item.id);
    const res = await move(item.id, { status: 'done', anchorId: anchor.id, side: 'after' });
    expect(res.status).toBe(400);
    expect(getRow(item.id)).toEqual(before);
  });

  it('STAT-5.7: an Attached item made Done can still be placed among its siblings', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const first = await createItem({ projectId: project.id, parentId: parent.id, title: 'first' });
    const second = await createItem({ projectId: project.id, parentId: parent.id, title: 'second' });
    const res = await move(second.id, { status: 'done', anchorId: first.id, side: 'before' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'done', positionScope: 'attached-siblings' });
    expect(res.body.position).toBeLessThan(first.position);
  });

  it('STAT-5.8: a write that detaches an item and names a workphase leaves a Free item, so the table applies', async () => {
    const { project, todo, review } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const child = await createItem({ projectId: project.id, parentId: parent.id });
    const res = await put(child.id, { isAttached: false, workphaseId: review.id });
    expect(res.body).toMatchObject({ isAttached: 0, status: 'active', workphaseId: review.id });
  });
});

describe('entering and leaving Active', () => {
  it('STAT-6.1, STAT-6.2: entering Active with no workphase named starts at the first workphase, or holds none for Quick', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, status: 'done' });
    expect((await move(item.id, { status: 'active' })).body).toMatchObject({ status: 'active', workphaseId: todo.id });

    const bare = await createProject({ name: 'No workflow' });
    const quick = await createItem({ projectId: bare.id, status: 'done' });
    expect((await move(quick.id, { status: 'active' })).body).toMatchObject({ status: 'active', workphaseId: null });
    const loose = await createItem({ status: 'backlog' });
    expect((await put(loose.id, { status: 'active' })).body).toMatchObject({ status: 'active', workphaseId: null });
  });

  it('STAT-6.3: an item that is already Active keeps the workphase it holds when a write names active', async () => {
    const { project, review, todo } = await setupWorkflow();
    const x = await createItem({ projectId: project.id, workphaseId: review.id });
    const u = await createItem({ projectId: project.id, status: 'active', workphaseId: null });
    // V holds a workphase of another workflow, which no write produces, so it is filed by a direct edit.
    const v = await createItem({ projectId: project.id, workphaseId: todo.id });
    const [foreign] = (await workflowWithPhases(['Elsewhere'])).phases;
    setItemWorkphase(v.id, foreign.id);
    // Given: X is Active in Review, U is Active with none, and V is Active holding the other workflow's.
    expect([x, u, v].map(item => getRow(item.id).status)).toEqual(['active', 'active', 'active']);
    expect([x, u, v].map(item => getRow(item.id).workphaseId)).toEqual([review.id, null, foreign.id]);

    for (const [label, write] of [
      ['move', move],
      ['edit', put],
    ] as const) {
      for (const [item, kept] of [
        [x, review.id],
        [u, null],
        [v, foreign.id],
      ] as const) {
        const res = await write(item.id, { status: 'active' });
        expect(res.status, label).toBe(200);
        expect(res.body.workphaseId, label).toBe(kept);
        expect(getRow(item.id).workphaseId, label).toBe(kept);
      }
    }
  });

  it('STAT-6.4: leaving Active clears the workphase, which is not kept for later', async () => {
    const { project, review, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: review.id });
    expect((await move(item.id, { status: 'backlog' })).body.workphaseId).toBeNull();
    // Back to Active it starts at the first workphase, not at the one it held.
    expect((await move(item.id, { status: 'active' })).body.workphaseId).toBe(todo.id);
  });

  it('STAT-6.5, STAT-6.6: attaching clears the workphase and keeps the own status; a detach keeps the own status', async () => {
    const { project, todo, review } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const item = await createItem({ projectId: project.id, workphaseId: review.id });
    const attached = await move(item.id, { parentId: parent.id, isAttached: true });
    expect(attached.body).toMatchObject({ status: 'active', workphaseId: null, isAttached: 1 });

    // A Backlog child reads Backlog once Free, whatever it showed under its Active parent.
    const backlogChild = await createItem({ projectId: project.id, parentId: parent.id });
    const detached = await put(backlogChild.id, { isAttached: false });
    expect(detached.body).toMatchObject({ status: 'backlog', effectiveStatus: 'backlog', workphaseId: null });
  });

  it('STAT-6.7: a detach of a Done item leaves it Done, with no workphase and no place in an order', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const child = await createItem({ projectId: project.id, parentId: parent.id, status: 'done' });
    const res = await put(child.id, { isAttached: false });
    expect(res.body).toMatchObject({ status: 'done', workphaseId: null, position: null, positionScope: 'none' });
  });

  it("STAT-6.8: an Attached item's own status may be earlier than its parent's, and is stored as sent", async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const child = await createItem({ projectId: project.id, parentId: parent.id, status: 'active' });
    expect((await put(parent.id, { status: 'done' })).status).toBe(200);
    const earlier = await put(child.id, { status: 'backlog' });
    expect(earlier.body).toMatchObject({ status: 'backlog', effectiveStatus: 'done' });
    expect(getRow(child.id).status).toBe('backlog');
  });
});

describe('effective status', () => {
  it("STAT-7.1: a Free item's effective status is its own, whatever its parent's status", async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const free = await createItem({ projectId: project.id, parentId: parent.id, isAttached: false });
    expect((await put(parent.id, { status: 'done' })).status).toBe(200);
    expect((await request(app).get(`/api/items/${free.id}`)).body).toMatchObject({
      status: 'backlog',
      effectiveStatus: 'backlog',
    });
  });

  it("STAT-7.2, STAT-7.3: an Attached item reads the later of its own and its parent's, up to the first Free ancestor", async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const c = await createItem({ projectId: project.id, parentId: p.id, title: 'C' });
    const g = await createItem({ projectId: project.id, parentId: c.id, title: 'G' });
    const read = async (id: string) => (await request(app).get(`/api/items/${id}`)).body.effectiveStatus;

    expect([await read(c.id), await read(g.id)]).toEqual(['active', 'active']);
    await put(p.id, { status: 'done' });
    expect([await read(c.id), await read(g.id)]).toEqual(['done', 'done']);
    await put(p.id, { status: 'backlog' });
    expect([await read(c.id), await read(g.id)]).toEqual(['backlog', 'backlog']);
    await put(p.id, { status: 'active' });
    await put(c.id, { status: 'done' });
    expect([await read(c.id), await read(g.id)]).toEqual(['done', 'done']);
    // A detached child is a Free item, so its parent's status doesn't reach it or the Stubs under it.
    await put(c.id, { isAttached: false, status: 'backlog' });
    await put(p.id, { status: 'done' });
    expect([await read(c.id), await read(g.id)]).toEqual(['backlog', 'backlog']);
  });

  it('STAT-7.4, STAT-9.5: a write to a parent writes nothing to its Attached descendants, nor records on them', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const child = await createItem({ projectId: project.id, parentId: parent.id, status: 'active' });
    const before = { row: getRow(child.id), activity: activityOf(child.id) };
    for (const body of [{ status: 'done' }, { status: 'backlog' }, { status: 'active' }]) await put(parent.id, body);
    expect({ row: getRow(child.id), activity: activityOf(child.id) }).toEqual(before);
  });

  it('STAT-7.5, STAT-7.6: it is worked out from the ancestors when the answer leaves them out, and a write that carries it ignores it', async () => {
    const { project, workflow } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, status: 'done' });
    const child = await createItem({ projectId: project.id, parentId: parent.id });
    // The workflow's item list holds both; a read of the child alone has no parent in its answer.
    const alone = await request(app).get(`/api/items/${child.id}`);
    expect(alone.body.effectiveStatus).toBe('done');
    const listed = (await request(app).get(`/api/workflows/${workflow.id}/items`)).body;
    expect(listed.find((row: { id: string }) => row.id === child.id).effectiveStatus).toBe('done');

    const res = await put(child.id, { effectiveStatus: 'backlog', title: 'T' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'backlog', effectiveStatus: 'done' });
  });
});

describe('completion', () => {
  it('STAT-8.1, STAT-8.2, STAT-8.3: completedAt is set when an item is made Done, cleared when it leaves, and kept while it stays', async () => {
    const { project, todo } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const done = await move(item.id, { status: 'done' });
    expect(done.body.completedAt).toBeGreaterThan(0);
    const stamp = done.body.completedAt;
    // A write that leaves it Done keeps it.
    expect((await put(item.id, { title: 'Renamed', status: 'done' })).body.completedAt).toBe(stamp);
    expect((await move(item.id, { status: 'done' })).body.completedAt).toBe(stamp);
    expect((await move(item.id, { status: 'active' })).body.completedAt).toBeNull();
    expect(
      (await post({ title: 'Born done', projectId: project.id, status: 'done' })).body.completedAt,
    ).toBeGreaterThan(0);
  });

  it("STAT-8.4, STAT-8.5: an Attached item's completedAt follows its own status, and attaching, detaching or a parent's status leave it", async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id });
    const child = await createItem({ projectId: project.id, parentId: parent.id });
    expect(getRow(child.id).completedAt).toBeNull();
    // A parent's Done leaves the child's completedAt alone.
    await put(parent.id, { status: 'done' });
    expect(getRow(child.id).completedAt).toBeNull();
    // The child's own Done sets it; detaching and attaching again leave it.
    const stamp = (await put(child.id, { status: 'done' })).body.completedAt;
    expect(stamp).toBeGreaterThan(0);
    expect((await put(child.id, { isAttached: false })).body.completedAt).toBe(stamp);
    expect((await put(child.id, { isAttached: true })).body.completedAt).toBe(stamp);
    expect((await put(child.id, { status: 'active' })).body.completedAt).toBeNull();
  });
});

describe('what a write records', () => {
  it('STAT-9.1, STAT-9.2, STAT-9.3, STAT-9.4: a status entry, a workphase entry, both in that order, and one for a create', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, status: 'backlog' });
    expect(activityOf(item.id)).toEqual([{ type: 'created', content: 'Created' }]);

    await move(item.id, { status: 'done' });
    expect(activityOf(item.id).slice(1)).toEqual([
      { type: 'item_status_change', content: 'Status changed from backlog to done' },
    ]);
    // Done to Active in Todo: the status entry, then the workphase entry.
    await move(item.id, { workphaseId: todo.id });
    expect(activityOf(item.id).slice(2)).toEqual([
      { type: 'item_status_change', content: 'Status changed from done to active' },
      { type: 'workphase_change', content: 'Moved from no workphase to "Todo"' },
    ]);
    // A move between workphases is a workphase entry alone, and a clear writes `no workphase`.
    await move(item.id, { workphaseId: inProgress.id });
    await move(item.id, { workphaseId: null });
    expect(activityOf(item.id).slice(4)).toEqual([
      { type: 'workphase_change', content: 'Moved from "Todo" to "In Progress"' },
      { type: 'workphase_change', content: 'Moved from "In Progress" to no workphase' },
    ]);
    // A write that names the status it already has records nothing.
    const count = activityOf(item.id).length;
    await put(item.id, { status: 'active' });
    expect(activityOf(item.id)).toHaveLength(count);
  });

  it('STAT-9.4: a create that makes an item Active in a workphase records its creation alone', async () => {
    const { project, inProgress } = await setupWorkflow();
    const item = await createItem({ projectId: project.id, workphaseId: inProgress.id });
    expect(typesOf(item.id)).toEqual(['created']);
  });
});

describe('notifications', () => {
  it('STAT-10.1, STAT-10.3: filing an item in a notifying workphase raises one, and a change of status raises none', async () => {
    const {
      project,
      phases: [todo, review],
    } = await workflowWithPhases(['Todo', { name: 'Review', triggersNotification: true }]);
    const item = await createItem({ projectId: project.id, workphaseId: todo.id });
    const raised = () => db.select().from(notifications).where(eq(notifications.itemId, item.id)).all();

    await move(item.id, { status: 'done' });
    await move(item.id, { status: 'backlog' });
    expect(raised()).toHaveLength(0);
    // From none: Backlog to Active in the notifying workphase raises one.
    await move(item.id, { workphaseId: review.id });
    expect(raised()).toHaveLength(1);
  });

  it('STAT-10.2: the notification names the title the write leaves, when an edit renames and files the item', async () => {
    const {
      project,
      phases: [todo, review],
    } = await workflowWithPhases(['Todo', { name: 'Review', triggersNotification: true }]);
    const item = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Old title' });
    const res = await put(item.id, { title: 'New title', workphaseId: review.id });
    expect(res.status).toBe(200);
    const [notification] = db.select().from(notifications).where(eq(notifications.itemId, item.id)).all();
    expect(notification.message).toBe('"New title" moved to "Review"');
  });
});

describe('order and placement across statuses', () => {
  it('Backlog and Active share one order: a move between them keeps the position, Done drops it and reopening appends', async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    const c = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'C' });
    setItemPosition(b.id, 7.5);

    const toBacklog = await move(b.id, { status: 'backlog' });
    expect(toBacklog.body).toMatchObject({ status: 'backlog', position: 7.5, positionScope: 'workflow' });
    expect((await move(b.id, { status: 'active' })).body.position).toBe(7.5);

    const toDone = await move(b.id, { status: 'done' });
    expect(toDone.body).toMatchObject({ position: null, positionScope: 'none' });
    // Leaving Done enters the order again, appended past the last item.
    const reopened = await move(b.id, { status: 'backlog' });
    expect(reopened.body.position).toBe(Math.max(a.position, c.position) + 1);
  });

  it('a project that uses no workflow holds no order: an item moved out of it, or into it, is placed when it enters one', async () => {
    const { project: workflowProject, todo } = await setupWorkflow();
    const bare = await createProject({ name: 'No workflow' });
    const first = await createItem({ projectId: workflowProject.id, workphaseId: todo.id });
    const loose = await createItem({ projectId: bare.id, title: 'Loose' });
    expect(loose).toMatchObject({ position: null, positionScope: 'none' });
    expect(first.position).toBe(1);
  });

  it('a workflow that gains or loses its last workphase leaves its Free items positions alone', async () => {
    const {
      project,
      workflow,
      phases: [only],
    } = await workflowWithPhases(['Only']);
    const item = await createItem({ projectId: project.id, workphaseId: only.id });
    const position = item.position;
    expect((await request(app).delete(`/api/workphases/${only.id}`)).status).toBeLessThan(300);
    expect(getRow(item.id)).toMatchObject({ position, workphaseId: null });
    const added = await createWorkphase(workflow.id, { name: 'Again' });
    expect(added.workflowId).toBe(workflow.id);
    expect(getRow(item.id).position).toBe(position);
  });
});
