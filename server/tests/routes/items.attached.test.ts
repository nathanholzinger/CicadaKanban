import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index.js';
import {
  createItem,
  setItemPosition,
  setItemWorkphase,
  workflowWithPhases,
  setupWorkflow,
  getRow,
  countItems,
  move,
  put,
} from '../fixtures.js';

// Attached and detached children through the item routes: what a parent's status and workphase do to its
// children, and what a create, an edit and a reparent do to the flag.

const statusOf = async (id: string) => {
  const { status, effectiveStatus } = (await request(app).get(`/api/items/${id}`)).body;
  return { status, effectiveStatus };
};

describe('attached children', () => {
  it('ATT-1.3: moving a parent writes nothing to its attached children and grandchildren', async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    const grandchild = await createItem({ projectId: project.id, parentId: child.id, title: 'Grandchild' });
    const before = [getRow(child.id), getRow(grandchild.id)];

    const res = await move(parent.id, { workphaseId: inProgress.id });
    expect(res.status).toBe(200);

    // An Attached item holds no workphase, and nothing is written to it: its row is exactly as it was.
    expect([getRow(child.id), getRow(grandchild.id)]).toEqual(before);
    expect(before.map(row => row.workphaseId)).toEqual([null, null]);
  });

  it("TC-2.25: a parent's workphase change leaves an attached child's position untouched", async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    // Off the 1.0 a re-placement among its siblings would give it, and the 2 among the workflow's items.
    setItemPosition(child.id, 0.37);

    const res = await move(parent.id, { workphaseId: inProgress.id });
    expect(res.status).toBe(200);

    const updatedChild = await request(app).get(`/api/items/${child.id}`);
    expect(updatedChild.body.position).toBe(0.37);
  });

  it('ATT-1.4, ATT-1.5, TC-6.5, TC-6.15, TC-6.6, TC-6.16: an attached child keeps its position when its parent is made Done', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    expect(child.position).toBe(1.0);

    const res = await move(parent.id, { status: 'done' });
    expect(res.status).toBe(200);
    // The parent itself goes through the Free Active -> Done transition...
    expect(res.body).toMatchObject({ status: 'done', position: null, workphaseId: null });
    expect(res.body.completedAt).toBeGreaterThan(0);

    // ...but the attached child's own scope is (parentId, isAttached), and its completedAt follows its own
    // status, so its position and completedAt are untouched even though it now reads Done.
    const updatedChild = await request(app).get(`/api/items/${child.id}`);
    expect(updatedChild.body.position).toBe(child.position);
    expect(updatedChild.body.completedAt).toBeNull();
    expect(updatedChild.body.positionScope).toBe('attached-siblings');
    expect(updatedChild.body).toMatchObject({ status: 'backlog', effectiveStatus: 'done' });
  });

  it('ATT-1.5, ATT-1.21: a Stub reads done under a done parent and not done once it reopens, with nothing written to it', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child', status: 'active' });
    const before = getRow(child.id);
    // Given: the Stub is Active, with no completion time.
    expect(before).toMatchObject({ status: 'active', completedAt: null });

    for (const [status, effectiveStatus] of [
      ['done', 'done'],
      ['active', 'active'],
    ] as const) {
      expect((await move(parent.id, { status })).status).toBe(200);
      expect(getRow(child.id)).toEqual(before);
      expect(await statusOf(child.id)).toEqual({ status: 'active', effectiveStatus });
    }
  });

  it("ATT-1.3, ATT-1.6, ATT-1.22: a parent's moves write nothing to a detached child or to the Stub under it", async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const detachedChild = (title: string, extra: Record<string, unknown>) =>
      createItem({ projectId: project.id, parentId: parent.id, title, isAttached: false, ...extra });
    // One Active (a workphase, a position, no completedAt) and one Done (completedAt, no position).
    const active = await detachedChild('Active', { workphaseId: inProgress.id });
    const finished = await detachedChild('Finished', { status: 'done' });
    expect(finished).toMatchObject({ status: 'done', workphaseId: null, position: null });
    expect(finished.completedAt).not.toBeNull();
    // A Stub attached under the detached child: it follows that child, not the root.
    const stub = await createItem({ projectId: project.id, parentId: active.id, title: 'Stub' });
    const before = [active, finished, stub].map(item => getRow(item.id));
    const effective = async () => [await statusOf(active.id), await statusOf(finished.id)];
    const effectiveBefore = await effective();

    for (const body of [
      { workphaseId: inProgress.id },
      { status: 'done' },
      { status: 'active', workphaseId: todo.id },
    ]) {
      expect((await move(parent.id, body)).status).toBe(200);
      expect([active, finished, stub].map(item => getRow(item.id))).toEqual(before);
      expect(await effective()).toEqual(effectiveBefore);
    }
  });

  it('attaching clears the workphase of the item and writes nothing to its attached descendants', async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'Parent' });
    const child = await createItem({
      projectId: project.id,
      parentId: parent.id,
      title: 'Child',
      isAttached: false,
      workphaseId: todo.id,
    });
    const grandchild = await createItem({ projectId: project.id, parentId: child.id, title: 'Grandchild' });
    expect(grandchild.workphaseId).toBeNull();
    const before = getRow(grandchild.id);

    const res = await put(child.id, { isAttached: true });
    expect(res.status).toBe(200);
    // Attached, it holds none; its own status stays Active.
    expect(res.body).toMatchObject({ workphaseId: null, status: 'active', isAttached: 1 });
    expect(getRow(grandchild.id)).toEqual(before);
  });

  it('reparenting an attached item leaves it and its attached descendants with no workphase', async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent1 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent 1' });
    const parent2 = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'Parent 2' });
    const item = await createItem({ projectId: project.id, parentId: parent1.id, title: 'Item' });
    const itemChild = await createItem({ projectId: project.id, parentId: item.id, title: 'Item Child' });

    const res = await put(item.id, { parentId: parent2.id });
    expect(res.status).toBe(200);
    expect(res.body.workphaseId).toBeNull();

    expect((await request(app).get(`/api/items/${itemChild.id}`)).body.workphaseId).toBeNull();
  });

  it('a title-only PUT does not rewrite or relocate an attached child, even if it holds a stale workphase', async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    const grandchild = await createItem({ projectId: project.id, parentId: child.id, title: 'Grandchild' });
    // A workphase an Attached item holds means nothing, and no write but a hierarchy one touches it.
    setItemWorkphase(child.id, inProgress.id);
    setItemWorkphase(grandchild.id, inProgress.id);

    const res = await put(child.id, { title: 'Renamed' });
    expect(res.status).toBe(200);
    expect(res.body.workphaseId).toBe(inProgress.id);
    expect((await request(app).get(`/api/items/${grandchild.id}`)).body.workphaseId).toBe(inProgress.id);
  });

  it('a detached child keeps its explicitly passed workphase, and is Active there', async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });

    const child = await createItem({
      projectId: project.id,
      parentId: parent.id,
      title: 'Child',
      isAttached: false,
      workphaseId: inProgress.id,
    });
    expect(child).toMatchObject({ workphaseId: inProgress.id, isAttached: 0, status: 'active' });
  });

  it('ATT-1.14: a create cannot set the flag without a parent, and a parentless create stores it clear', async () => {
    const {
      project,
      phases: [todo],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const before = countItems();
    const refused = await request(app)
      .post('/api/items')
      .send({ title: 'Solo Root', projectId: project.id, workphaseId: todo.id, isAttached: true });
    expect(refused.status).toBe(400);
    expect(refused.body.error).toMatch(/requires a parentId/);
    expect(countItems()).toBe(before);

    const unflagged = await request(app)
      .post('/api/items')
      .send({ title: 'Solo Root', projectId: project.id, workphaseId: todo.id });
    expect(unflagged.status).toBe(201);
    expect(unflagged.body.parentId).toBeNull();
    expect(unflagged.body.isAttached).toBe(0);
    // No parent to override it — the given workphaseId is used as-is.
    expect(unflagged.body.workphaseId).toBe(todo.id);
  });

  // "Attached ⇒ has a parent" holds in the stored row: clearing the parent
  // clears the flag.
  it('ATT-7.7: reparenting to null while attached clears isAttached and keeps the status', async () => {
    const {
      project,
      phases: [todo],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' }); // attached, Backlog
    expect(child.isAttached).toBe(1);

    const res = await put(child.id, { parentId: null });
    expect(res.status).toBe(200);
    expect(res.body.parentId).toBeNull();
    expect(res.body.isAttached).toBe(0);
    // Free now, it keeps its own status, and a Backlog item holds no workphase.
    expect(res.body).toMatchObject({ status: 'backlog', workphaseId: null });
    expect(res.body.positionScope).toBe('workflow'); // now a Free item, freshly positioned
    expect(res.body.position).not.toBeNull();
  });

  it('ATT-7.7: a made-top-level Active child is filed in the workphase its Card was shown in', async () => {
    const {
      project,
      phases: [, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child', status: 'active' });

    const res = await put(child.id, { parentId: null });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'active', workphaseId: inProgress.id, isAttached: 0 });
  });
});
