import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index.js';
import {
  createBoard,
  createProject,
  createItem,
  setItemParent,
  setItemWorkphase,
  getRow,
  move,
  put,
  countItems,
  setupWorkflow,
  postItem,
} from '../fixtures.js';

// The workphase a write gives an item (ATT-9): an Attached item holds none, a detach files an Active
// item tracked by Workflow in the one it was shown in, and a Free item can only be given a workphase
// its project's workflow uses.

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
    const res = await postItem({ title: 'Y', workphaseId, ...body });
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
  it('ATT-9.14: a write that leaves an item Attached cannot name a workphase, and null is accepted', async () => {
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
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      for (const body of [{ workphaseId: null }, { isAttached: true }]) {
        const res = await write(x.id, body);
        expect(res.status, `${entryPoint} ${JSON.stringify(body)}`).toBe(200);
        expect(res.body.workphaseId).toBeNull();
      }
    }

    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      // The item that counts is the one after the write: a Free F naming a workphase while it's attached is refused,
      // W2 (A's) or W1 (its own), and F is unchanged...
      for (const workphaseId of [w2.id, w1.id]) {
        const f = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'F' });
        const fBefore = getRow(f.id);
        const own = await write(f.id, { parentId: a.id, isAttached: true, workphaseId });
        expect(own.status, `${entryPoint} F naming ${workphaseId}`).toBe(400);
        expect(getRow(f.id)).toEqual(fBefore);
      }
      // ...one naming null or no workphase is accepted, attached with none and still Active...
      for (const body of [{ workphaseId: null }, {}]) {
        const f = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'F' });
        const res = await write(f.id, { parentId: a.id, isAttached: true, ...body });
        expect(res.status, `${entryPoint} F naming ${JSON.stringify(body)}`).toBe(200);
        expect(res.body).toMatchObject({ parentId: a.id, isAttached: 1, workphaseId: null, status: 'active' });
      }
      // ...and one that detaches is Free, so it may name one.
      const fresh = await setupShownWithChain(`${entryPoint} detach`);
      const detached = await write(fresh.x.id, { isAttached: false, workphaseId: fresh.w3.id });
      expect(detached.status, entryPoint).toBe(200);
      expect(detached.body, entryPoint).toMatchObject({ isAttached: 0, workphaseId: fresh.w3.id, status: 'active' });
    }
  });

  it('ATT-9.14: attaching a Free item clears its workphase, so an attach naming the new parent’s one is refused', async () => {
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

  it('ATT-9.15: a create that makes an Attached child cannot name a workphase, and null is accepted', async () => {
    const { a, w2, w3, project } = await setupShownWithChain();
    const before = countItems();

    for (const extra of [{}, { isAttached: true }]) {
      for (const workphaseId of [w3.id, w2.id]) {
        const res = await postItem({ title: 'Y', parentId: a.id, workphaseId, ...extra });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/an attached item holds no workphase; omit workphaseId or send null/);
      }
    }
    expect(countItems()).toBe(before);

    for (const extra of [{ workphaseId: null }, {}]) {
      const created = await createItem({ projectId: project.id, parentId: a.id, title: 'Y', ...extra });
      expect(created, JSON.stringify(extra)).toMatchObject({ parentId: a.id, isAttached: 1, workphaseId: null });
    }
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

  it('ATT-9.17: a detach that names no workphase files an Active item, tracked by Workflow, in the one its nearest Free ancestor was shown in', async () => {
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
      const aBefore = getRow(a.id);
      expect((await move(d.id, { workphaseId: w1.id })).status).toBe(200);
      expect(getRow(a.id)).toEqual(aBefore);
      expect(getRow(x.id).workphaseId).toBe(w2.id);

      // A stored copy a legacy row holds means nothing: the item still leaves where it was shown.
      const drifted = await setupShownWithChain(`${entryPoint} drifted`);
      setItemWorkphase(drifted.x.id, drifted.w3.id);
      const left = await write(drifted.x.id, { isAttached: false });
      expect(left.status, entryPoint).toBe(200);
      expect(left.body.workphaseId, entryPoint).toBe(drifted.w2.id);
    }
  });

  it('ATT-9.17, ATT-1.23: a detach files an item by its own status, so a Backlog or Done one holds no workphase', async () => {
    const { project, w2, d } = await setupShownWithChain();
    for (const [status, positionScope] of [
      ['backlog', 'workflow'],
      ['done', 'none'],
    ] as const) {
      const s = await createItem({ projectId: project.id, parentId: d.id, title: status, status });
      const res = await put(s.id, { isAttached: false });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status, workphaseId: null, isAttached: 0, positionScope });
    }
    // Active, it takes D's.
    const active = await createItem({ projectId: project.id, parentId: d.id, title: 'active', status: 'active' });
    expect((await put(active.id, { isAttached: false })).body.workphaseId).toBe(w2.id);
  });

  it('ATT-9.18: a reparent to root of an Attached item that names no workphase files it as a detach does', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      const { w2, x } = await setupShownWithChain(entryPoint);
      const res = await write(x.id, { parentId: null });
      expect(res.status, entryPoint).toBe(200);
      expect(res.body, entryPoint).toMatchObject({
        parentId: null,
        isAttached: 0,
        status: 'active',
        workphaseId: w2.id,
      });

      const drifted = await setupShownWithChain(`${entryPoint} drifted`);
      setItemWorkphase(drifted.x.id, drifted.w3.id);
      const left = await write(drifted.x.id, { parentId: null });
      expect(left.status, entryPoint).toBe(200);
      expect(left.body.workphaseId, entryPoint).toBe(drifted.w2.id);
    }
  });

  it('STAT-4.8: a child created detached is a Free create: it takes no workphase from its parent', async () => {
    const { project, w1, w2, w3, r, d, a } = await setupShownWithChain();
    // R moves to W3, so its workphase is neither the first nor D's, and a create filed by R's would show it.
    expect((await move(r.id, { workphaseId: w3.id })).status).toBe(200);
    // Given: R is top-level in W3, D a detached child of R in W2, and A is attached to D.
    expect(getRow(r.id)).toMatchObject({ parentId: null, workphaseId: w3.id });
    expect(getRow(d.id)).toMatchObject({ parentId: r.id, isAttached: 0, workphaseId: w2.id });
    expect(getRow(a.id)).toMatchObject({ parentId: d.id, isAttached: 1 });
    const create = (parentId: string, extra: Record<string, unknown> = {}) =>
      createItem({ projectId: project.id, parentId, title: 'Y', isAttached: false, ...extra });

    for (const parentId of [a.id, d.id]) {
      // A Free create like any other: Backlog, with no workphase, wherever its parent is shown.
      expect(await create(parentId)).toMatchObject({
        parentId,
        isAttached: 0,
        status: 'backlog',
        workphaseId: null,
        positionScope: 'workflow',
      });
      // Active alone starts at the workflow's first workphase, not its parent's.
      expect(await create(parentId, { status: 'active' })).toMatchObject({ status: 'active', workphaseId: w1.id });
    }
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

  it('ATT-9.19: no detach is refused for want of a workphase: when the former ancestor shows none, the first applies', async () => {
    // D shows no workphase: made Backlog, made Done, or left Active with none. A and X, which hold none, follow it.
    const showsNone = {
      Backlog: (d: { id: string }) => move(d.id, { status: 'backlog' }),
      Done: (d: { id: string }) => move(d.id, { status: 'done' }),
      'Active with no workphase': (d: { id: string }) => move(d.id, { workphaseId: null }),
    };
    for (const [dState, makeD] of Object.entries(showsNone)) {
      const { w1, w2, w3, r, d, a, x, project } = await setupShownWithChain(`D ${dState}`);
      // R moves to W3, so the first workphase isn't the root's, and a walk to the root can't pass for "the first".
      expect((await move(r.id, { workphaseId: w3.id })).status, dState).toBe(200);
      expect((await makeD(d)).status, dState).toBe(200);
      const stub = () => createItem({ projectId: project.id, parentId: a.id, title: 'S', status: 'active' });
      const b = await createItem({ projectId: project.id, workphaseId: w3.id, title: 'B' });
      // Given: R is in W3, and D, A and X show no workphase.
      expect(getRow(r.id).workphaseId, dState).toBe(w3.id);
      for (const id of [d.id, a.id, x.id]) expect(getRow(id).workphaseId, dState).toBeNull();

      for (const [label, write] of [
        ['detach by move', (id: string) => move(id, { isAttached: false })],
        ['detach by PUT', (id: string) => put(id, { isAttached: false })],
        ['reparent to root by move', (id: string) => move(id, { parentId: null })],
        ['reparent to root by PUT', (id: string) => put(id, { parentId: null })],
        ['detach under B by move', (id: string) => move(id, { parentId: b.id, isAttached: false })],
        ['detach under B by PUT', (id: string) => put(id, { parentId: b.id, isAttached: false })],
      ] as const) {
        const res = await write((await stub()).id);
        expect(res.status, `${dState}: ${label}`).toBe(200);
        expect(res.body, `${dState}: ${label}`).toMatchObject({ isAttached: 0, status: 'active', workphaseId: w1.id });
      }
      // A detach that names W3 leaves X Free there; one that names null leaves it Free and Active with none.
      const namesW3 = await move((await stub()).id, { isAttached: false, workphaseId: w3.id });
      expect(namesW3.status, dState).toBe(200);
      expect(namesW3.body, dState).toMatchObject({ isAttached: 0, status: 'active', workphaseId: w3.id });
      const namesNull = await move((await stub()).id, { isAttached: false, workphaseId: null });
      expect(namesNull.status, dState).toBe(200);
      expect(namesNull.body, dState).toMatchObject({ isAttached: 0, status: 'active', workphaseId: null });

      if (dState !== 'Active with no workphase') continue;
      // A create under A, with the flag clear, isn't one of these writes.
      const created = await postItem({ title: 'Y', parentId: a.id, isAttached: false, status: 'active' });
      expect(created.status).toBe(201);
      expect(created.body.workphaseId).toBe(w1.id);

      // D filed again, in a workphase that is neither R's nor the first: a Stub detached after that is filed where D
      // is shown.
      expect((await move(d.id, { workphaseId: w2.id })).status).toBe(200);
      expect((await put((await stub()).id, { isAttached: false })).body.workphaseId).toBe(w2.id);
    }
  });

  it('ATT-9.20: a detach that also reparents, naming no workphase, files the item by the workphase it was shown in before the write', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      // X, shown in D's Card in W2, is given B as its parent, B being in W3. Once as the setup has it, and once with
      // X's own workphase changed to W1 by a direct database edit: the filing follows D, not X's own value.
      for (const drifted of [false, true]) {
        const label = `${entryPoint} ${drifted ? 'drifted' : 'as set up'}`;
        const shown = await setupShownWithChain(label);
        const b = await createItem({ projectId: shown.project.id, workphaseId: shown.w3.id, title: 'B' });
        if (drifted) setItemWorkphase(shown.x.id, shown.w1.id);
        const res = await write(shown.x.id, { parentId: b.id, isAttached: false });
        expect(res.status, label).toBe(200);
        // D's workphase, whose Card it was shown in, not B's and not W1.
        expect(res.body, label).toMatchObject({
          parentId: b.id,
          isAttached: 0,
          status: 'active',
          workphaseId: shown.w2.id,
        });
      }

      // D has no workphase, so there is none to take: the first workphase applies, and the write is
      // accepted as any detach is. R is moved to W3, so the first workphase isn't the root's.
      const bare = await setupShownWithChain(`${entryPoint} bare`);
      expect((await move(bare.r.id, { workphaseId: bare.w3.id })).status).toBe(200);
      expect((await move(bare.d.id, { workphaseId: null })).status).toBe(200);
      expect(getRow(bare.r.id).workphaseId).toBe(bare.w3.id);
      expect(getRow(bare.d.id).workphaseId).toBeNull();
      const bareB = await createItem({ projectId: bare.project.id, workphaseId: bare.w3.id, title: 'B' });
      const accepted = await write(bare.x.id, { parentId: bareB.id, isAttached: false });
      expect(accepted.status, entryPoint).toBe(200);
      expect(accepted.body, entryPoint).toMatchObject({ isAttached: 0, status: 'active', workphaseId: bare.w1.id });
    }
  });

  it('ATT-9.21: naming workphaseId: null leaves an item Free and Active with no workphase, whatever it was shown in, and the board lists it as invalid', async () => {
    // X is shown in D's Card, and D is in W2.
    const { project, workflow, w2, d, x, a } = await setupShownWithChain();
    expect(getRow(d.id).workphaseId).toBe(w2.id);
    const detached = await move(x.id, { isAttached: false, workphaseId: null });
    expect(detached.status).toBe(200);
    expect(detached.body).toMatchObject({ isAttached: 0, status: 'active', workphaseId: null });
    // A board lists it in Unsorted's invalidItems.
    const board = await createBoard(workflow.id);
    const read = await request(app).get(`/api/boards/${board.id}`);
    expect(read.status).toBe(200);
    expect(read.body.unsorted.invalidItems.map((i: { id: string }) => i.id)).toContain(x.id);

    // A create under A, which is shown in the same Card, is no different.
    const y = await createItem({
      projectId: project.id,
      parentId: a.id,
      title: 'Y',
      isAttached: false,
      status: 'active',
      workphaseId: null,
    });
    expect(y).toMatchObject({ parentId: a.id, isAttached: 0, status: 'active', workphaseId: null });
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
      const res = await postItem({ ...body, workphaseId: v });
      expect(res.status, label).toBe(400);
      expect(res.body.error, label).toMatch(/workflow this item's project does not use/);
    }
    expect(countItems()).toBe(before);

    // A workphase of its own project's workflow is fine.
    const ok = await createItem({ projectId: a.project.id, title: 'T', workphaseId: a.inProgress.id });
    expect(ok.workphaseId).toBe(a.inProgress.id);
  });

  it('ATT-9.22: a write that names a workphase for an item with no project, or whose project uses no workflow, is refused, and one that names none is accepted', async () => {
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

    // A create is refused the same way, with a project that uses no workflow and with none, and for a detached
    // child of an item there.
    for (const [projectId, parentId] of [
      [bare.id, undefined],
      [undefined, undefined],
      [bare.id, inBare.id],
      [undefined, projectless.id],
    ]) {
      const res = await postItem({
        title: 'C',
        projectId,
        parentId,
        isAttached: parentId ? false : undefined,
        workphaseId: w1.id,
      });
      expect(res.status, `${projectId} ${parentId}`).toBe(400);
      expect(res.body.error).toMatch(refused);
    }
    expect(countItems()).toBe(count);

    // The same writes that also reparent the item are refused too, and write nothing: F under an item of its
    // project, N under one with no project.
    const parentOfF = await createItem({ projectId: bare.id, title: 'Parent of F' });
    const parentOfN = await createItem({ title: 'Parent of N' });
    const reparents = [
      [inBare, parentOfF],
      [projectless, parentOfN],
    ] as const;
    const beforeReparent = reparents.map(([item]) => getRow(item.id));
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      for (const [item, parent] of reparents) {
        const res = await write(item.id, { parentId: parent.id, isAttached: false, workphaseId: w1.id });
        expect(res.status, entryPoint).toBe(400);
        expect(res.body.error, entryPoint).toMatch(refused);
      }
      expect(
        reparents.map(([item]) => getRow(item.id)),
        entryPoint,
      ).toEqual(beforeReparent);
    }

    // `null` names none, and so does leaving the workphase out: each write is accepted, with or without a reparent.
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      for (const [item, parent] of reparents) {
        expect((await write(item.id, { workphaseId: null })).status, entryPoint).toBe(200);
        expect(
          (await write(item.id, { parentId: parent.id, isAttached: false, workphaseId: null })).status,
          entryPoint,
        ).toBe(200);
        expect((await write(item.id, { parentId: null })).status, entryPoint).toBe(200);
        expect((await write(item.id, { parentId: parent.id, isAttached: false })).status, entryPoint).toBe(200);
        expect((await write(item.id, { parentId: null })).status, entryPoint).toBe(200);
      }
    }
    const detachedNull = await postItem({
      title: 'D',
      projectId: bare.id,
      parentId: inBare.id,
      isAttached: false,
      workphaseId: null,
    });
    expect(detachedNull.status).toBe(201);
    const detachedBare = await postItem({ title: 'D2', projectId: bare.id, parentId: inBare.id, isAttached: false });
    expect(detachedBare.status).toBe(201);
    const nullCreate = await postItem({ title: 'C', projectId: bare.id, workphaseId: null });
    expect(nullCreate.status).toBe(201);
    // A create with no project naming null is accepted too.
    const projectlessNull = await postItem({ title: 'N0', workphaseId: null });
    expect(projectlessNull.status).toBe(201);
    expect(projectlessNull.body).toMatchObject({ projectId: null, workphaseId: null });
  });
  it('ATT-9.23: a detach of an item saved as Quick leaves it with no workphase', async () => {
    for (const [label, write] of [
      ['detach', (id: string) => move(id, { isAttached: false })],
      ['reparent to root', (id: string) => move(id, { parentId: null })],
      ['detach that also reparents', (id: string, b: string) => move(id, { parentId: b, isAttached: false })],
    ] as const) {
      const { project, workflow, w1, w3, x } = await setupShownWithChain(`ATT-9.23 ${label}`);
      const b = await createItem({ projectId: project.id, workphaseId: w3.id, title: 'B' });
      expect((await move(x.id, { trackingMode: 'quick' })).status, label).toBe(200);
      const res = await write(x.id, b.id);
      expect(res.status, label).toBe(200);
      expect(res.body, label).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: null,
        trackingMode: 'quick',
      });
      const board = await createBoard(workflow.id);
      const read = (await request(app).get(`/api/boards/${board.id}`)).body;
      const inW1 = read.columns.find((c: { startWorkphaseId: string }) => c.startWorkphaseId === w1.id);
      expect(
        inW1.subRows[0].items.map((i: { id: string }) => i.id),
        label,
      ).toContain(x.id);
    }
  });

  it('ATT-9.24: a detached item saved as Workflow, under a Free ancestor tracked by Quick, is filed in the first workphase', async () => {
    for (const [label, write] of [
      ['detach', (id: string) => move(id, { isAttached: false })],
      ['reparent to root', (id: string) => move(id, { parentId: null })],
      ['detach that also reparents', (id: string, b: string) => move(id, { parentId: b, isAttached: false })],
    ] as const) {
      const { project, w1, w3, r, d, x } = await setupShownWithChain(`ATT-9.24 ${label}`);
      expect((await move(r.id, { workphaseId: w3.id })).status, label).toBe(200);
      expect((await move(d.id, { trackingMode: 'quick' })).body, label).toMatchObject({ workphaseId: null });
      const b = await createItem({ projectId: project.id, workphaseId: w3.id, title: 'B' });
      const res = await write(x.id, b.id);
      expect(res.status, label).toBe(200);
      expect(res.body, label).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: w1.id,
        trackingMode: 'workflow',
      });
    }
  });
});

// A create and a move check a named workphase by one set of rules, so the same inputs get the same
// refusal from each, in the same order: Attached, then a status that contradicts, then the workflow.
describe('a named workphase on a create and on a move', () => {
  it('is refused with the same message by both', async () => {
    const { project, todo } = await setupWorkflow('P1');
    const { todo: foreign } = await setupWorkflow('Other');
    const bare = await createProject({ name: 'No workflow' });
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Parent' });
    const free = await createItem({ projectId: project.id, title: 'Free in P1' });
    const inBare = await createItem({ projectId: bare.id, title: 'Free in the bare project' });
    const projectless = await createItem({ title: 'No project' });

    // `create` is the body of a create and `move` the body of a move of `mover`, both with the same
    // workphase, status, attachment and project outcome.
    const cases = [
      {
        label: 'an Attached child',
        create: { parentId: parent.id, workphaseId: todo.id },
        mover: free,
        move: { parentId: parent.id, isAttached: true, workphaseId: todo.id },
        message: /an attached item holds no workphase/,
      },
      {
        label: 'an Attached child naming a status that contradicts, which Attached beats',
        create: { parentId: parent.id, workphaseId: todo.id, status: 'backlog' },
        mover: free,
        move: { parentId: parent.id, isAttached: true, workphaseId: todo.id, status: 'backlog' },
        message: /an attached item holds no workphase/,
      },
      {
        label: 'a Backlog status',
        create: { projectId: project.id, workphaseId: todo.id, status: 'backlog' },
        mover: free,
        move: { workphaseId: todo.id, status: 'backlog' },
        message: /a workphase applies only to an Active item/,
      },
      {
        label: 'a Done status, which beats a workphase of another workflow',
        create: { projectId: project.id, workphaseId: foreign.id, status: 'done' },
        mover: free,
        move: { workphaseId: foreign.id, status: 'done' },
        message: /a workphase applies only to an Active item/,
      },
      {
        label: "a workphase of a workflow the item's project does not use",
        create: { projectId: project.id, workphaseId: foreign.id },
        mover: free,
        move: { workphaseId: foreign.id },
        message: /belongs to a workflow this item's project does not use/,
      },
      {
        label: 'a project that uses no workflow',
        create: { projectId: bare.id, workphaseId: todo.id },
        mover: inBare,
        move: { workphaseId: todo.id },
        message: /has no workflow to take a workphase from/,
      },
      {
        label: 'no project',
        create: { workphaseId: todo.id },
        mover: projectless,
        move: { workphaseId: todo.id },
        message: /has no workflow to take a workphase from/,
      },
    ];

    for (const { label, create, mover, move: moveBody, message } of cases) {
      const created = await postItem({ title: 'New', ...create });
      const moved = await move(mover.id, moveBody);
      expect(created.status, label).toBe(400);
      expect(moved.status, label).toBe(400);
      expect(created.body.error, label).toMatch(message);
      expect(created.body.error, label).toBe(moved.body.error);
    }
  });
});
