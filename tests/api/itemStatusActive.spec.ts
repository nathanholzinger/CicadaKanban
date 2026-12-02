import { test, expect } from '@playwright/test';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson } from '../helpers/apiSurfaceState';
import { seedDoneItem, seedItem, seedUnknownWorkphaseItem, fetchItem } from '../helpers/seed';
import {
  seedActiveInDoing,
  seedEmptyWorkflowProject,
  seedStatusSetup,
  KINDS,
  writeBy,
  writeOk,
} from '../helpers/itemStatusSetup';

// Entering and leaving Active, attaching and detaching (wiki item-status §4.3–§4.5, §5). The setup:
// WF with Todo, Doing and Review, project P1 using it, P0 using no workflow, PE using a workflow with no workphase.
// Each case holds for an edit and for a move that names the same values, so each runs once for both.

test.beforeAll(async () => {
  await resetAndSeedDb();
});

test('STAT-6.1: an item that enters Active with no workphase named, tracked by Workflow, starts at the first workphase', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.1 ${kind}`);
    const x = await seedItem(request, { title: 'X', projectId: setup.p1.id, workphaseId: setup.review.id });
    const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id });
    expect((await fetchItem(request, x.id)).workphaseId).toBe(setup.review.id);

    await writeOk(kind, request, x.id, { status: 'backlog' });
    expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', workphaseId: null });
    await writeOk(kind, request, x.id, { status: 'active' });
    // Todo, the first workphase, not Review, the one X held before.
    expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: setup.todo.id });

    await writeOk(kind, request, y.id, { status: 'active' });
    expect(await fetchItem(request, y.id)).toMatchObject({ status: 'active', workphaseId: setup.todo.id });
  }
});

test('STAT-6.2: an item that enters Active with no workphase named, tracked by Quick, holds none', async ({
  request,
}) => {
  const setup = await seedStatusSetup(request, 'STAT-6.2');
  const { pe } = await seedEmptyWorkflowProject(request, 'STAT-6.2');
  for (const kind of KINDS) {
    for (const projectId of [pe.id, setup.p0.id, undefined]) {
      const backlog = await seedItem(request, { title: 'Backlog', ...(projectId ? { projectId } : {}) });
      const done = await seedDoneItem(request, { title: 'Done', ...(projectId ? { projectId } : {}) });
      // Given: one Free Backlog item and one Free Done item.
      expect(await fetchItem(request, backlog.id)).toMatchObject({ status: 'backlog', isAttached: 0 });
      expect(await fetchItem(request, done.id)).toMatchObject({ status: 'done', isAttached: 0 });
      for (const item of [backlog, done]) {
        await writeOk(kind, request, item.id, { status: 'active' });
        expect(await fetchItem(request, item.id)).toMatchObject({ status: 'active', workphaseId: null });
      }
      expect((await fetchItem(request, done.id)).completedAt).toBeNull();
    }
  }
});

test('STAT-6.3: an item that is already Active keeps the workphase it holds when a write names active', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.3 ${kind}`);
    const x = await seedActiveInDoing(request, setup);
    const u = await seedUnknownWorkphaseItem(request, { title: 'U', projectId: setup.p1.id });
    expect((await fetchItem(request, u.id)).workphaseId).toBeNull();

    for (const item of [x, u]) await writeOk(kind, request, item.id, { status: 'active' });
    expect(await fetchItem(request, x.id)).toMatchObject({ status: 'active', workphaseId: setup.doing.id });
    // None is moved to Todo.
    expect(await fetchItem(request, u.id)).toMatchObject({ status: 'active', workphaseId: null });
  }
});

test('STAT-6.4: leaving Active clears the workphase', async ({ request }) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.4 ${kind}`);
    const x = await seedActiveInDoing(request, setup, 'X');
    const y = await seedActiveInDoing(request, setup, 'Y');
    await writeOk(kind, request, x.id, { status: 'backlog' });
    await writeOk(kind, request, y.id, { status: 'done' });
    expect(await fetchItem(request, x.id)).toMatchObject({ status: 'backlog', workphaseId: null });
    expect(await fetchItem(request, y.id)).toMatchObject({ status: 'done', workphaseId: null });
  }
});

test('STAT-6.5: attaching an item clears its workphase and keeps its own status', async ({ request }) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.5 ${kind}`);
    const x = await seedActiveInDoing(request, setup);
    const z = await seedItem(request, { title: 'Z', projectId: setup.p1.id });
    const y = await seedDoneItem(request, { title: 'Y', projectId: setup.p1.id });
    const p = await seedItem(request, { title: 'P', projectId: setup.p1.id, workphaseId: setup.todo.id });

    // P is Active, so the later of each item's own status and P's is active, active and done.
    const expected: Array<[typeof x, string, string]> = [
      [x, 'active', 'active'],
      [z, 'backlog', 'active'],
      [y, 'done', 'done'],
    ];
    for (const [item, own, effective] of expected) {
      await writeOk(kind, request, item.id, { parentId: p.id, isAttached: true });
      expect(await fetchItem(request, item.id)).toMatchObject({
        parentId: p.id,
        isAttached: 1,
        workphaseId: null,
        status: own,
        effectiveStatus: effective,
        positionScope: 'attached-siblings',
      });
    }
  }
});

test("STAT-6.6: a detach that changes only the attachment keeps the child's own status", async ({ request }) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.6 ${kind}`);
    const p = await seedActiveInDoing(request, setup, 'P');
    const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'active' });
    // Given: C is attached, with its own status active.
    expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, status: 'active' });

    const answer = await writeBy(kind, request, c.id, { status: 'backlog' });
    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });
    expect(await fetchItem(request, c.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });
    const nested = (await readApiJson(request, `/items/${p.id}`)).children.find(
      (child: { id: string }) => child.id === c.id,
    );
    expect(nested).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });

    await writeOk(kind, request, c.id, { isAttached: false });
    expect(await fetchItem(request, c.id)).toMatchObject({
      isAttached: 0,
      status: 'backlog',
      effectiveStatus: 'backlog',
      workphaseId: null,
    });
  }
});

test('STAT-6.7: a detach of a Done item leaves it Done, with no workphase and no place in an order', async ({
  request,
}) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.7 ${kind}`);
    const p = await seedItem(request, { title: 'P', projectId: setup.p1.id, workphaseId: setup.todo.id });
    const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'done' });
    // Given: C is attached, Done, with a completion time.
    const t = (await fetchItem(request, c.id)).completedAt;
    expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, status: 'done' });
    expect(t).toEqual(expect.any(Number));

    await writeOk(kind, request, c.id, { isAttached: false });
    expect(await fetchItem(request, c.id)).toMatchObject({
      isAttached: 0,
      status: 'done',
      workphaseId: null,
      completedAt: t,
      positionScope: 'none',
      position: null,
    });
  }
});

test("STAT-6.8: an Attached item's own status may be earlier than its parent's, and is stored as sent", async ({
  request,
}) => {
  for (const kind of KINDS) {
    const setup = await seedStatusSetup(request, `STAT-6.8 ${kind}`);
    const p = await seedDoneItem(request, { title: 'P', projectId: setup.p1.id });
    const c = await seedItem(request, { title: 'C', parentId: p.id, status: 'active' });
    expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 1, status: 'active' });

    await writeOk(kind, request, c.id, { status: 'backlog' });
    expect(await fetchItem(request, c.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'done' });
    await writeOk(kind, request, p.id, { status: 'active' });
    expect(await fetchItem(request, c.id)).toMatchObject({ status: 'backlog', effectiveStatus: 'active' });
    await writeOk(kind, request, c.id, { isAttached: false });
    expect(await fetchItem(request, c.id)).toMatchObject({ isAttached: 0, status: 'backlog' });
  }
});
