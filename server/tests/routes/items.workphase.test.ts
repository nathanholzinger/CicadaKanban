import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index.js';
import {
  createProject,
  createItem,
  setItemParent,
  setItemWorkphase,
  getRow,
  move,
  put,
  countItems,
  setupWorkflow,
} from '../fixtures.js';

// The workphase a write gives an item (ATT-9): an Attached item holds none, a detach files an Active
// item in the one it was shown in, and a Free item can only be given a workphase its project's workflow
// uses.

// P1's workflow has workphases w1 (Todo), w2 (In Progress) and w3 (Review). `r` is top-level in w1,
// `d` is a detached child of `r` in w2, `a` is attached to `d` and `x` to `a`, each with its own status
// Active. So `a` and `x` are Stubs in d's Card, and `d` is the nearest Free ancestor of each.
async function setupShownWithChain(name = 'P1') {
  const { project, workflow, todo: w1, inProgress: w2, review: w3 } = await setupWorkflow(name);
  const r = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'R' });
  const d = await createItem({
    projectId: project.id,
    parentId: r.id,
    title: 'D',
    isAttached: false,
    workphaseId: w2.id,
  });
  const a = await createItem({ projectId: project.id, parentId: d.id, title: 'A', status: 'active' });
  const x = await createItem({ projectId: project.id, parentId: a.id, title: 'X', status: 'active' });
  expect([a.workphaseId, x.workphaseId]).toEqual([null, null]);
  return { project, workflow, w1, w2, w3, r, d, a, x };
}

// Every write that can name a workphase, naming `workphaseId` where no workphase has that id
// (ATT-9.12, ATT-9.13): each is refused with the one message, whether it leaves the item Free
// or Attached, and nothing is created or changed. Returns the setup for a test to go on from.
async function expectEveryWriteRefusesWorkphase(workphaseId: string) {
  const chain = await setupShownWithChain();
  const { project, r, a, x } = chain;
  const rBefore = getRow(r.id);
  const xBefore = getRow(x.id);
  const before = countItems();
  const refused = /workphaseId does not reference an existing workphase/;

  const creates = [
    ['a create of a top-level item', { projectId: project.id }],
    ['a create of a child attached to A', { parentId: a.id }],
    ['a create of a detached child of A', { parentId: a.id, isAttached: false }],
  ] as const;
  for (const [label, body] of creates) {
    const res = await request(app)
      .post('/api/items')
      .send({ title: 'Y', workphaseId, ...body });
    expect(res.status, label).toBe(400);
    expect(res.body.error, label).toMatch(refused);
  }

  const moves = [
    ['a move of R, which leaves it Free', r.id, {}],
    ['a move that leaves X attached to A', x.id, { parentId: a.id, isAttached: true }],
  ] as const;
  for (const [label, id, body] of moves) {
    const res = await move(id, { ...body, workphaseId });
    expect(res.status, label).toBe(400);
    expect(res.body.error, label).toMatch(refused);
  }

  expect(countItems()).toBe(before);
  expect(getRow(r.id)).toEqual(rBefore);
  expect(getRow(x.id)).toEqual(xBefore);
  return chain;
}

describe('the workphase a write gives an item', () => {
  it('ATT-9.1: a write that leaves an item Attached cannot name a workphase, and null is accepted', async () => {
    const { project, w1, w2, w3, a, x } = await setupShownWithChain();
    const before = getRow(x.id);

    // Any workphase, the parent's own included: an Attached item holds none.
    for (const body of [
      { workphaseId: w3.id },
      { workphaseId: w2.id },
      { isAttached: true, workphaseId: w3.id },
      { isAttached: true, workphaseId: w2.id },
    ]) {
      for (const [entryPoint, write] of [
        ['move', move],
        ['PUT', put],
      ] as const) {
        const res = await write(x.id, body);
        expect(res.status, `${entryPoint} ${JSON.stringify(body)}`).toBe(400);
        expect(res.body.error).toMatch(/an attached item holds no workphase; omit workphaseId or send null/);
        expect(getRow(x.id)).toEqual(before);
      }
    }
    for (const body of [{ workphaseId: null }, { isAttached: true }]) {
      const res = await move(x.id, body);
      expect(res.status).toBe(200);
      expect(res.body.workphaseId).toBeNull();
    }

    // The item that counts is the one after the write: a Free F naming a workphase while it's attached is refused...
    const f = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'F' });
    const own = await move(f.id, { parentId: a.id, isAttached: true, workphaseId: w1.id });
    expect(own.status).toBe(400);
    expect(getRow(f.id).parentId).toBeNull();
    // ...and one that detaches is Free, so it may.
    const detached = await move(x.id, { isAttached: false, workphaseId: w3.id });
    expect(detached.status).toBe(200);
    expect(detached.body).toMatchObject({ isAttached: 0, workphaseId: w3.id, status: 'active' });
  });

  it('ATT-9.1: attaching a Free item clears its workphase, so an attach naming the new parent’s one is refused', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'parent' });
    const x = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'X' });

    const contradicting = await move(x.id, { parentId: parent.id, isAttached: true, workphaseId: todo.id });
    expect(contradicting.status).toBe(400);
    expect(contradicting.body.error).toMatch(/an attached item holds no workphase/);
    expect(getRow(x.id).workphaseId).toBe(inProgress.id);

    const attached = await move(x.id, { parentId: parent.id, isAttached: true });
    expect(attached.status).toBe(200);
    expect(attached.body.workphaseId).toBeNull();
  });

  it('ATT-9.2: a create that makes an Attached child cannot name a workphase, and null is accepted', async () => {
    const { a, w2, w3, project } = await setupShownWithChain();
    const before = countItems();

    for (const extra of [{}, { isAttached: true }]) {
      for (const workphaseId of [w3.id, w2.id]) {
        const res = await request(app)
          .post('/api/items')
          .send({ title: 'Y', parentId: a.id, workphaseId, ...extra });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/an attached item holds no workphase; omit workphaseId or send null/);
      }
    }
    expect(countItems()).toBe(before);

    const none = await createItem({ projectId: project.id, parentId: a.id, title: 'Y', workphaseId: null });
    expect(none).toMatchObject({ isAttached: 1, workphaseId: null });
  });

  it("ATT-9.12: a write that names a workphase that doesn't exist is refused, whether it leaves the item Free or Attached", async () => {
    await expectEveryWriteRefusesWorkphase('no-such-workphase');
  });

  it('ATT-9.13: a workphase given as an empty string names no workphase, and is refused, where null leaves the item with none', async () => {
    const { r } = await expectEveryWriteRefusesWorkphase('');

    const cleared = await move(r.id, { workphaseId: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.workphaseId).toBeNull();
  });

  it('ATT-9.4: a detach that names no workphase files an Active item in the one it was shown in', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      const { w1, w2, d, a, x } = await setupShownWithChain(entryPoint);
      const res = await write(x.id, { isAttached: false });
      expect(res.status, entryPoint).toBe(200);
      // D's workphase, whose Card it was shown in, not R's.
      expect(res.body, entryPoint).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: w2.id,
        positionScope: 'workflow',
      });

      // D moves, and writes nothing to A; X, now detached, stays.
      expect((await move(d.id, { workphaseId: w1.id })).status).toBe(200);
      expect(getRow(a.id).workphaseId).toBeNull();
      expect(getRow(x.id).workphaseId).toBe(w2.id);

      // A stored copy a legacy row holds means nothing: the item still leaves where it was shown.
      const drifted = await setupShownWithChain(`${entryPoint} drifted`);
      setItemWorkphase(drifted.x.id, drifted.w3.id);
      const left = await write(drifted.x.id, { isAttached: false });
      expect(left.status, entryPoint).toBe(200);
      expect(left.body.workphaseId, entryPoint).toBe(drifted.w2.id);
    }
  });

  it('ATT-9.4: a detach files an item by its own status, so a Backlog or Done one holds no workphase', async () => {
    const { project, w2, d } = await setupShownWithChain();
    for (const status of ['backlog', 'done'] as const) {
      const s = await createItem({ projectId: project.id, parentId: d.id, title: status, status });
      const res = await put(s.id, { isAttached: false });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status, workphaseId: null, isAttached: 0 });
    }
    // Active, it takes D's.
    const active = await createItem({ projectId: project.id, parentId: d.id, title: 'active', status: 'active' });
    expect((await put(active.id, { isAttached: false })).body.workphaseId).toBe(w2.id);
  });

  it('ATT-9.5: a reparent to root of an Attached item that names no workphase files it as a detach does', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      const { w2, x } = await setupShownWithChain(entryPoint);
      const res = await write(x.id, { parentId: null });
      expect(res.status, entryPoint).toBe(200);
      expect(res.body, entryPoint).toMatchObject({ parentId: null, isAttached: 0, workphaseId: w2.id });

      const drifted = await setupShownWithChain(`${entryPoint} drifted`);
      setItemWorkphase(drifted.x.id, drifted.w3.id);
      const left = await write(drifted.x.id, { parentId: null });
      expect(left.status, entryPoint).toBe(200);
      expect(left.body.workphaseId, entryPoint).toBe(drifted.w2.id);
    }
  });

  it('ATT-9.6: a detached child created with no workphase takes none from its parent', async () => {
    const { project, w1, d, a } = await setupShownWithChain();
    const create = (parentId: string, extra: Record<string, unknown> = {}) =>
      createItem({ projectId: project.id, parentId, title: 'Y', isAttached: false, ...extra });

    // A Free create like any other: Backlog, with no workphase, wherever its parent is shown.
    for (const parentId of [a.id, d.id]) {
      expect(await create(parentId)).toMatchObject({
        parentId,
        isAttached: 0,
        status: 'backlog',
        workphaseId: null,
        positionScope: 'workflow',
      });
    }
    // Active alone starts at the workflow's first workphase, not its parent's.
    expect(await create(d.id, { status: 'active' })).toMatchObject({ status: 'active', workphaseId: w1.id });
  });

  it('a detach under a parentId cycle still resolves its workphase, instead of walking forever', async () => {
    const { w1, a, x } = await setupShownWithChain();
    // A is attached to D, so closing the loop makes A and X each other's ancestor.
    setItemParent(a.id, x.id);

    const res = await move(x.id, { isAttached: false });
    expect(res.status).toBe(200);
    // The walk ends at the revisit; A shows no workphase, so the workflow's first applies.
    expect(res.body).toMatchObject({ isAttached: 0, status: 'active', workphaseId: w1.id });
  });

  it('ATT-9.7: no detach is refused for want of a workphase: when the former ancestor shows none, the first applies', async () => {
    const { w1, w3, d, a, project } = await setupShownWithChain();
    // D leaves every workphase, and A and X, which hold none, follow it.
    expect((await move(d.id, { workphaseId: null })).status).toBe(200);
    const stub = () => createItem({ projectId: project.id, parentId: a.id, title: 'S', status: 'active' });

    for (const [label, write] of [
      ['detach by move', (id: string) => move(id, { isAttached: false })],
      ['detach by PUT', (id: string) => put(id, { isAttached: false })],
      ['reparent to root by move', (id: string) => move(id, { parentId: null })],
      ['reparent to root by PUT', (id: string) => put(id, { parentId: null })],
    ] as const) {
      const res = await write((await stub()).id);
      expect(res.status, label).toBe(200);
      expect(res.body, label).toMatchObject({ isAttached: 0, status: 'active', workphaseId: w1.id });
    }
    // A create under A, with the flag clear, isn't one of these writes.
    const created = await request(app)
      .post('/api/items')
      .send({ title: 'Y', parentId: a.id, isAttached: false, status: 'active' });
    expect(created.status).toBe(201);
    expect(created.body.workphaseId).toBe(w1.id);

    // D filed again: a Stub detached after that is filed where D is shown.
    expect((await move(d.id, { workphaseId: w3.id })).status).toBe(200);
    expect((await put((await stub()).id, { isAttached: false })).body.workphaseId).toBe(w3.id);
  });

  it('ATT-9.10: a detach that also reparents, naming no workphase, files the item by the workphase it was shown in before the write', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      // X, shown in D's Card in W2, is given B as its parent, B being in W3.
      const shown = await setupShownWithChain(entryPoint);
      const b = await createItem({ projectId: shown.project.id, workphaseId: shown.w3.id, title: 'B' });
      const res = await write(shown.x.id, { parentId: b.id, isAttached: false });
      expect(res.status, entryPoint).toBe(200);
      // D's workphase, whose Card it was shown in, not B's.
      expect(res.body, entryPoint).toMatchObject({ parentId: b.id, isAttached: 0, workphaseId: shown.w2.id });

      // D has no workphase, so there is none to take: the first workphase applies, and the write is
      // accepted as any detach is.
      const bare = await setupShownWithChain(`${entryPoint} bare`);
      expect((await move(bare.d.id, { workphaseId: null })).status).toBe(200);
      const bareB = await createItem({ projectId: bare.project.id, workphaseId: bare.w3.id, title: 'B' });
      const accepted = await write(bare.x.id, { parentId: bareB.id, isAttached: false });
      expect(accepted.status, entryPoint).toBe(200);
      expect(accepted.body, entryPoint).toMatchObject({ isAttached: 0, workphaseId: bare.w1.id });
    }
  });

  it('ATT-9.11: naming workphaseId: null leaves an item Free and Active with no workphase, whatever it was shown in', async () => {
    // X is shown in D's Card, and D is in W2.
    const { project, x, a } = await setupShownWithChain();
    const detached = await move(x.id, { isAttached: false, workphaseId: null });
    expect(detached.status).toBe(200);
    expect(detached.body).toMatchObject({ isAttached: 0, status: 'active', workphaseId: null });

    // A create under A, which is shown in the same Card, is no different.
    const y = await createItem({
      projectId: project.id,
      parentId: a.id,
      title: 'Y',
      isAttached: false,
      workphaseId: null,
    });
    expect(y).toMatchObject({ parentId: a.id, isAttached: 0, workphaseId: null });
  });

  it("ATT-9.8: a move can't leave a Free item in a workphase its project's workflow doesn't use", async () => {
    const a = await setupWorkflow('P1');
    const other = await setupWorkflow('Other');
    const f = await createItem({ projectId: a.project.id, workphaseId: a.todo.id, title: 'F' });
    const b = await createItem({ projectId: a.project.id, workphaseId: a.todo.id, title: 'B' });
    const before = getRow(f.id);

    // v belongs to a workflow P1 doesn't use.
    const v = other.inProgress.id;
    for (const [label, body] of [
      ['no reparent', { workphaseId: v }],
      ['reparented under B, left Free', { parentId: b.id, isAttached: false, workphaseId: v }],
    ] as const) {
      const res = await move(f.id, body);
      expect(res.status, label).toBe(400);
      expect(res.body.error, label).toMatch(/workflow this item's project does not use; name a workphase of that/);
      expect(getRow(f.id), label).toEqual(before);
    }
  });

  it("ATT-9.9: a create can't name a workphase its project's workflow doesn't use", async () => {
    const a = await setupWorkflow('P1');
    const other = await setupWorkflow('Other');
    const b = await createItem({ projectId: a.project.id, workphaseId: a.todo.id, title: 'B' });
    const v = other.inProgress.id;
    const before = countItems();

    for (const [label, body] of [
      ['top-level', { title: 'T', projectId: a.project.id }],
      ['detached child of B', { title: 'C', parentId: b.id, isAttached: false }],
    ] as const) {
      const res = await request(app)
        .post('/api/items')
        .send({ ...body, workphaseId: v });
      expect(res.status, label).toBe(400);
      expect(res.body.error, label).toMatch(/workflow this item's project does not use/);
    }
    expect(countItems()).toBe(before);

    // A workphase of its own project's workflow is fine.
    const ok = await createItem({ projectId: a.project.id, title: 'T', workphaseId: a.inProgress.id });
    expect(ok.workphaseId).toBe(a.inProgress.id);
  });

  it('ATT-9.22: a write that names a workphase for an item with no project, or whose project uses no workflow, is refused', async () => {
    const { w1 } = await setupShownWithChain();
    const bare = await createProject({ name: 'No workflow' });
    const inBare = await createItem({ projectId: bare.id, title: 'In a project with no workflow' });
    const projectless = await createItem({ title: 'Projectless' });
    const before = [getRow(inBare.id), getRow(projectless.id)];
    const count = countItems();
    const refused = /no workflow to take a workphase from/;

    for (const item of [inBare, projectless]) {
      for (const [entryPoint, write] of [
        ['move', move],
        ['PUT', put],
      ] as const) {
        const res = await write(item.id, { workphaseId: w1.id });
        expect(res.status, entryPoint).toBe(400);
        expect(res.body.error, entryPoint).toMatch(refused);
      }
    }
    expect([getRow(inBare.id), getRow(projectless.id)]).toEqual(before);

    // A create is refused the same way, with a project that uses no workflow and with none.
    for (const projectId of [bare.id, undefined]) {
      const res = await request(app).post('/api/items').send({ title: 'C', projectId, workphaseId: w1.id });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(refused);
    }
    expect(countItems()).toBe(count);

    // `null` names none, and is accepted.
    expect((await move(inBare.id, { workphaseId: null })).status).toBe(200);
  });
});
