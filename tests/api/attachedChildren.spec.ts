import { test, expect } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { API as BASE } from '../helpers/api';
import {
  seedTemplatedWorkflow,
  pickWorkphases,
  seedItem,
  moveItem,
  fetchItem,
  updateItem,
  pinItemPosition,
} from '../helpers/seed';

test.beforeAll(async () => {
  await resetAndSeedDb();
});

test(
  "an attached child holds no workphase on create and a parent's move writes nothing to it; a detached child keeps its own",
  { tag: ['@area-item-attachment'] },
  async ({ request }) => {
    const { project, workflow } = await seedTemplatedWorkflow(request, 'Cascade Move Project');
    const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');

    const parent = await seedItem(request, { title: 'Parent', projectId: project.id, workphaseId: todo.id });

    const attachedChild = await seedItem(request, { title: 'Attached Child', parentId: parent.id });
    expect(attachedChild.workphaseId).toBeNull();
    expect(attachedChild.isAttached).toBe(1);

    const detachedChild = await seedItem(request, {
      title: 'Detached Child',
      parentId: parent.id,
      isAttached: false,
      workphaseId: todo.id,
    });
    expect(detachedChild.isAttached).toBe(0);

    // Move the parent — it writes nothing to either child.
    await moveItem(request, parent.id, { workphaseId: inProgress.id });

    const movedAttached = await fetchItem(request, attachedChild.id);
    expect(movedAttached.workphaseId).toBeNull();

    const movedDetached = await fetchItem(request, detachedChild.id);
    expect(movedDetached.workphaseId).toBe(todo.id);
  },
);

test('reattaching a child clears the workphase it held', { tag: ['@area-item-attachment'] }, async ({ request }) => {
  const { project, workflow } = await seedTemplatedWorkflow(request, 'Reattach Project');
  const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');

  const parent = await seedItem(request, { title: 'Parent', projectId: project.id, workphaseId: inProgress.id });
  const child = await seedItem(request, {
    title: 'Child',
    parentId: parent.id,
    isAttached: false,
    workphaseId: todo.id,
  });

  const reattached = await updateItem(request, child.id, { isAttached: true });
  expect(reattached.workphaseId).toBeNull();
});

test('rejects reparenting an item to its own descendant', { tag: ['@area-item-attachment'] }, async ({ request }) => {
  const { project } = await seedTemplatedWorkflow(request, 'Cycle Guard Project');

  const root = await seedItem(request, { title: 'Root', projectId: project.id });
  const child = await seedItem(request, { title: 'Child', parentId: root.id });
  const grandchild = await seedItem(request, { title: 'Grandchild', parentId: child.id });

  const res = await request.put(`${BASE}/items/${root.id}`, { data: { parentId: grandchild.id } });
  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(body.error).toMatch(/descendant/i);
});

test('rejects an item being its own parent', { tag: ['@area-item-attachment'] }, async ({ request }) => {
  const { project } = await seedTemplatedWorkflow(request, 'Self Parent Project');
  const item = await seedItem(request, { title: 'Solo', projectId: project.id });

  const res = await request.put(`${BASE}/items/${item.id}`, { data: { parentId: item.id } });
  expect(res.status()).toBe(400);
});

test(
  'TC-6.20: an Attached child keeps its position whatever its own status',
  { tag: ['@area-item-attachment'] },
  async ({ request }) => {
    const { project } = await seedTemplatedWorkflow(request, 'Attached Status Position Project');
    const parent = await seedItem(request, { title: 'Parent', projectId: project.id });
    await seedItem(request, { title: 'First sibling', parentId: parent.id });
    const child = await seedItem(request, { title: 'Child', parentId: parent.id });
    // Given: the child is Attached, with a place among its siblings, pinned off the one a re-placement at the end of
    // its siblings would give.
    expect(child.isAttached).toBe(1);
    expect(child.position).not.toBeNull();
    const p = 0.37;
    await pinItemPosition(request, child.id, p);
    expect(p).not.toBe(child.position);
    expect(await fetchItem(request, child.id)).toMatchObject({ position: p, positionScope: 'attached-siblings' });

    for (const status of ['done', 'backlog', 'active']) {
      const written = await moveItem(request, child.id, { status });
      expect(written.status).toBe(status);
      expect(written.position).toBe(p);
      expect(written.positionScope).toBe('attached-siblings');
      expect((await fetchItem(request, child.id)).position).toBe(p);
    }
  },
);
