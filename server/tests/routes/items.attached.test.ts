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
  it("ATT-1.19: a parent's moves, there and back, write nothing to its attached descendants or to a detached child", async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    const grandchild = await createItem({ projectId: project.id, parentId: child.id, title: 'Grandchild' });
    // D: a detached child of the Attached C1, Free and Active in W1.
    const detached = await createItem({
      projectId: project.id,
      parentId: child.id,
      title: 'Detached',
      isAttached: false,
      workphaseId: todo.id,
    });
    // Given: P is Free Active in W1, C1 and C2 are Attached with no workphase, and D is Free Active in W1.
    expect(getRow(parent.id)).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });
    expect(getRow(child.id)).toMatchObject({ parentId: parent.id, isAttached: 1, workphaseId: null });
    expect(getRow(grandchild.id)).toMatchObject({ parentId: child.id, isAttached: 1, workphaseId: null });
    expect(getRow(detached.id)).toMatchObject({
      parentId: child.id,
      isAttached: 0,
      status: 'active',
      workphaseId: todo.id,
    });
    const rows = () => [child, grandchild, detached].map(item => getRow(item.id));
    const before = rows();

    for (const workphaseId of [inProgress.id, todo.id]) {
      const res = await move(parent.id, { workphaseId });
      expect(res.status).toBe(200);
      // Each row, modification timestamp included, is exactly as it was, and C1 and C2 hold no workphase.
      expect(rows()).toEqual(before);
      expect(before.slice(0, 2).map(row => row.workphaseId)).toEqual([null, null]);
    }
  });

  it("TC-2.43, TC-6.15: a parent's workphase and status changes leave an attached child's position and row alone", async () => {
    const {
      project,
      phases: [todo, inProgress],
    } = await workflowWithPhases(['Todo', 'In Progress']);
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    // Off the 1.0 a re-placement among its siblings would give it, and the 2 among the workflow's items.
    setItemPosition(child.id, 0.37);
    const before = getRow(child.id);
    expect(before).toMatchObject({ position: 0.37, isAttached: 1 });
    // Given: the parent is Free and Active in Todo.
    expect(getRow(parent.id)).toMatchObject({ isAttached: 0, status: 'active', workphaseId: todo.id });

    for (const body of [{ workphaseId: inProgress.id }, { status: 'backlog' }, { status: 'done' }]) {
      const res = await move(parent.id, body);
      expect(res.status).toBe(200);
      // Its position is still p, and nothing else on its row changed.
      expect(getRow(child.id)).toEqual(before);
      expect((await request(app).get(`/api/items/${child.id}`)).body.position).toBe(0.37);
    }
  });

  it('ATT-1.20, TC-6.15, TC-6.16: an attached child keeps its position, scope and completion time when its parent is made Done, then Active', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child' });
    expect(child.position).toBe(1.0);
    expect(parent).toMatchObject({ status: 'active', workphaseId: todo.id });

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

    // Set back to active, the child still holds its position, its scope and no completion time, and its own
    // status never changed.
    expect((await move(parent.id, { status: 'active' })).status).toBe(200);
    const reopened = await request(app).get(`/api/items/${child.id}`);
    expect(reopened.body).toMatchObject({
      position: child.position,
      positionScope: 'attached-siblings',
      completedAt: null,
      status: 'backlog',
    });
  });

  it('ATT-1.21: a Stub reads done under a done parent and not done once it reopens, with nothing written to it', async () => {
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

  it("ATT-1.22: a parent's moves write nothing to a detached child or to the Stub under it", async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const detachedChild = (title: string, extra: Record<string, unknown>) =>
      createItem({ projectId: project.id, parentId: parent.id, title, isAttached: false, ...extra });
    // One Active (a workphase, a position, no completedAt) and one Done (completedAt, no position).
    const active = await detachedChild('Active', { workphaseId: inProgress.id });
    expect(active).toMatchObject({ status: 'active', workphaseId: inProgress.id, completedAt: null });
    expect(active.position).not.toBeNull();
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
  it('ATT-7.13: reparenting a Backlog Stub to null clears isAttached and keeps the status', async () => {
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

  it('ATT-7.13: a made-top-level Active child is filed in the workphase its Card was shown in, with a fresh workflow position, by edit and by move', async () => {
    for (const write of [put, move]) {
      const {
        project,
        phases: [, inProgress],
      } = await workflowWithPhases(['Todo', 'In Progress']);
      const parent = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'Parent' });
      const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child', status: 'active' });
      // Given: X is an Active Stub of a Free Active P in W1.
      expect(parent).toMatchObject({ status: 'active', workphaseId: inProgress.id, isAttached: 0 });
      expect(child).toMatchObject({ status: 'active', isAttached: 1, workphaseId: null });

      const res = await write(child.id, { parentId: null });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        parentId: null,
        isAttached: 0,
        status: 'active',
        workphaseId: inProgress.id,
        positionScope: 'workflow',
      });
      // Resolved afresh in the workflow, by the append fallback, not carried over from P's attached children.
      expect(res.body.position).toBe(parent.position + 1);
    }
  });

  it('ATT-7.13: a made-top-level Done child is Done with no workphase and no position, and keeps its completion time', async () => {
    for (const write of [put, move]) {
      const { project, todo } = await setupWorkflow();
      const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
      const child = await createItem({ projectId: project.id, parentId: parent.id, title: 'Child', status: 'done' });
      // Given: X's own status is done, with a completion time.
      expect(child).toMatchObject({ status: 'done', isAttached: 1, workphaseId: null });
      expect(child.completedAt).not.toBeNull();

      const res = await write(child.id, { parentId: null });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        parentId: null,
        isAttached: 0,
        status: 'done',
        workphaseId: null,
        position: null,
        positionScope: 'none',
        completedAt: child.completedAt,
      });
    }
  });
});
