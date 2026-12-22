import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../../src/index.js';
import { db } from '../../src/db/index.js';
import { activityLog } from '../../src/db/schema.js';
import {
  createProject,
  createItem,
  createBoard,
  setItemPosition,
  setItemWorkphase,
  readBoard,
  getRow,
  move,
  put,
  setupWorkflow,
  postItem,
} from '../fixtures.js';
import { hierarchyEntries, cardWithTwoStubs } from '../itemHierarchyFixtures.js';

// Reparenting across projects through the item routes: what a move or an edit carries to the
// new project, and what it refuses when the two projects use different workflows.

describe('cross-project reparenting', () => {
  // Root project R owns the workflow; P1 and P2 inherit it, so a board of
  // R's workflow shows both — the scenario a cross-project board drag
  // comes from.
  async function setupSiblingProjects() {
    const { project: root, workflow, todo, inProgress } = await setupWorkflow('R');
    const p1 = await createProject({ name: 'P1', parentId: root.id });
    const p2 = await createProject({ name: 'P2', parentId: root.id });
    return { root, workflow, todo, inProgress, p1, p2 };
  }

  it('ATT-2.2, ATT-3.12, ATT-5.13, ATT-5.14, TC-7.14: cascades projectId to the whole subtree, detached descendants included, and places normally', async () => {
    const { todo, inProgress, p1, p2 } = await setupSiblingProjects();
    const { p: q, s1: q1 } = await cardWithTwoStubs(p2.id, inProgress.id, 'Q');
    const x = await createItem({ projectId: p1.id, workphaseId: todo.id, title: 'X' });
    const x1 = await createItem({ projectId: p1.id, parentId: x.id, title: 'X1' });
    const x2 = await createItem({
      projectId: p1.id,
      parentId: x.id,
      title: 'X2',
      isAttached: false,
      workphaseId: todo.id,
    });
    // X2a is a detached child of X2, Free and Active in the same workphase.
    const x2a = await createItem({
      projectId: p1.id,
      parentId: x2.id,
      title: 'X2a',
      isAttached: false,
      workphaseId: todo.id,
    });
    const x2Position = getRow(x2.id).position;
    // Given: X is Free and Active in a workphase; X1 is attached, holding none; X2 and X2a are Free and Active in it.
    expect(getRow(x.id)).toMatchObject({ projectId: p1.id, status: 'active', workphaseId: todo.id, isAttached: 0 });
    expect(getRow(x2.id)).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });
    expect(getRow(x2a.id)).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });
    expect(getRow(x1.id)).toMatchObject({ isAttached: 1, workphaseId: null });
    // What the cascade must leave alone, for every descendant: its status, workphase and completion time.
    const kept = (id: string) => {
      const { status, workphaseId, completedAt } = getRow(id);
      return { status, workphaseId, completedAt };
    };
    const descendants = [x1.id, x2.id, x2a.id];
    const keptBefore = descendants.map(kept);
    const x1Before = getRow(x1.id);

    const res = await move(x.id, { parentId: q.id, isAttached: true, anchorId: q1.id, side: 'after' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ parentId: q.id, isAttached: 1, workphaseId: null, status: 'active' });
    expect(res.body.projectId).toBe(p2.id);
    for (const id of descendants) expect(getRow(id).projectId).toBe(p2.id);
    // No cross-project positioning rule: same anchor + true-neighbor math.
    expect(res.body.position).toBe(1.5);
    // Same workflow on both sides — nothing is foreign, nothing is nulled, and no status changes.
    expect(descendants.map(kept)).toEqual(keptBefore);
    expect(getRow(x2.id).workphaseId).toBe(todo.id);
    expect(getRow(x2.id).position).toBe(x2Position);
    expect(getRow(x2a.id).workphaseId).toBe(todo.id); // Free, it keeps its own workphase
    // Attached: it holds none, and nothing but the project reaches it (the cascade stamps its modification time).
    expect(getRow(x1.id)).toEqual({ ...x1Before, projectId: p2.id, updatedAt: getRow(x1.id).updatedAt });
  });

  it('ATT-8.1: records the project change in the hierarchy activity entry', async () => {
    const { todo, p1, p2 } = await setupSiblingProjects();
    const q = await createItem({ projectId: p2.id, workphaseId: todo.id, title: 'Q' });
    const x = await createItem({ projectId: p1.id, workphaseId: todo.id, title: 'X' });
    await move(x.id, { parentId: q.id, isAttached: true });
    const [entry] = hierarchyEntries(x.id);
    expect(entry.content).toBe('Parented under "Q" (attached)');
    expect(JSON.parse(entry.metadata!)).toMatchObject({ fromProjectId: p1.id, toProjectId: p2.id, toAttached: true });
  });

  it('TC-7.14: a Free item reparented across projects with no anchor keeps its position', async () => {
    const { todo, p1, p2 } = await setupSiblingProjects();
    const a = await createItem({ projectId: p1.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: p2.id, workphaseId: todo.id, title: 'B' });
    const x = await createItem({
      projectId: p1.id,
      parentId: a.id,
      title: 'X',
      isAttached: false,
      workphaseId: todo.id,
    });
    setItemPosition(x.id, 5.0);

    const res = await move(x.id, { parentId: b.id });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ parentId: b.id, isAttached: 0, projectId: p2.id, position: 5.0 });
  });

  it('PUT accepts reparenting under a parent in a different project, on no workflow, and adopts its projectId', async () => {
    const projectA = await createProject();
    const projectB = await createProject();
    const itemA = await createItem({ projectId: projectA.id, title: 'Item A' });
    const parentB = await createItem({ projectId: projectB.id, title: 'Parent B' });

    const res = await put(itemA.id, { parentId: parentB.id });
    expect(res.status).toBe(200);
    expect(res.body.parentId).toBe(parentB.id);
    expect(res.body.projectId).toBe(projectB.id);
  });

  it('ATT-5.14: PUT cascades projectId to detached descendants on a cross-project reparent, and changes no status or workphase', async () => {
    const projectA = await createProject({ name: 'A' });
    const projectB = await createProject({ name: 'B' });
    const q = await createItem({ projectId: projectB.id, title: 'Q' });
    const x = await createItem({ projectId: projectA.id, title: 'X' });
    const x2 = await createItem({
      projectId: projectA.id,
      parentId: x.id,
      title: 'X2',
      isAttached: false,
      workphaseId: null,
    });
    const before = getRow(x2.id);
    const res = await put(x.id, { parentId: q.id });
    expect(res.status).toBe(200);
    expect(getRow(x2.id).projectId).toBe(projectB.id);
    expect(getRow(x2.id)).toMatchObject({ status: before.status, workphaseId: before.workphaseId });
  });

  it('ATT-5.12: a Free item reparented to a sibling project on one workflow may name a workphase of that workflow', async () => {
    const { todo, inProgress, p1, p2 } = await setupSiblingProjects();
    const b = await createItem({ projectId: p2.id, workphaseId: todo.id, title: 'B' });
    const x = await createItem({ projectId: p1.id, workphaseId: todo.id, title: 'X' });
    // Sibling projects share the root's workflow: not a workflow change.
    const res = await move(x.id, { parentId: b.id, isAttached: false, workphaseId: inProgress.id });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ parentId: b.id, isAttached: 0, projectId: p2.id, workphaseId: inProgress.id });
  });

  describe('into a project that uses a workflow, from one that uses none', () => {
    const entriesOf = (id: string) => db.select().from(activityLog).where(eq(activityLog.itemId, id)).all();
    const workphaseEntries = (id: string) =>
      entriesOf(id)
        .filter(e => e.type === 'workphase_change')
        .map(e => e.content);

    it('ATT-5.18: the moving item’s detached descendants arrive as the item does, whether it ends Free or Attached', async () => {
      for (const ends of ['Free', 'Attached'] as const) {
        const w = await setupWorkflow(`W ${ends}`);
        const v = await setupWorkflow(`V ${ends}`);
        const n = await createProject({ name: `N ${ends}` });
        const b = await createItem({ projectId: v.project.id, workphaseId: v.todo.id, title: 'B' });
        const q = await createItem({ projectId: v.project.id, status: 'backlog', title: 'Q' });
        setItemPosition(b.id, 5.0);
        setItemPosition(q.id, 6.0);

        const x = await createItem({ projectId: n.id, title: 'X', status: 'active' });
        const s = await createItem({ projectId: n.id, parentId: x.id, title: 'S' });
        const detached = (parentId: string, title: string, fields: Record<string, unknown> = { status: 'active' }) =>
          createItem({ projectId: n.id, parentId, isAttached: false, title, ...fields });
        const c1 = await detached(x.id, 'C1');
        const c2 = await detached(x.id, 'C2', { status: 'backlog' });
        const c3 = await detached(x.id, 'C3', { status: 'done' });
        const g1 = await detached(c1.id, 'G1');
        const g2 = await detached(c1.id, 'G2', { status: 'backlog' });
        // C1 and G1 are given a workphase of a workflow N doesn't use by writing the rows, since a write can't name one there.
        setItemWorkphase(c1.id, w.todo.id);
        setItemWorkphase(g1.id, w.todo.id);
        setItemPosition(c2.id, 2.0);
        setItemPosition(g2.id, 3.0);
        const sPosition = getRow(s.id).position;
        const c3Row = getRow(c3.id);
        expect(c3Row).toMatchObject({ status: 'done', workphaseId: null, position: null });
        // Given: X, C1 and G1 are Active, C1 and G1 holding the workphase of a workflow N doesn't use; C2 and G2 are Backlog.
        expect([x, c1, g1].map(i => getRow(i.id).status)).toEqual(['active', 'active', 'active']);
        expect(getRow(x.id).workphaseId).toBeNull();
        expect([c1, g1].map(i => getRow(i.id).workphaseId)).toEqual([w.todo.id, w.todo.id]);
        expect([c2, g2].map(i => getRow(i.id).status)).toEqual(['backlog', 'backlog']);
        expect(getRow(s.id)).toMatchObject({ isAttached: 1, status: 'backlog', workphaseId: null });
        const entriesBefore = Object.fromEntries([c1, c2, c3, g1, g2, s].map(i => [i.id, entriesOf(i.id).length]));

        const res = await move(x.id, { parentId: b.id, isAttached: ends === 'Attached' });
        expect(res.status, ends).toBe(200);

        expect(getRow(x.id), ends).toMatchObject({
          parentId: b.id,
          isAttached: ends === 'Attached' ? 1 : 0,
          status: 'active',
          workphaseId: null,
        });
        for (const id of [x, s, c1, c2, c3, g1, g2].map(i => i.id)) expect(getRow(id).projectId, id).toBe(v.project.id);
        for (const id of [c1.id, g1.id]) expect(getRow(id), id).toMatchObject({ status: 'active', workphaseId: null });
        // The order among X, C2 and G2 isn't a rule: each is after Q, and none keeps the place it held. An Attached X
        // holds a place among B's attached children instead, not in the workflow's order.
        const placed = ends === 'Free' ? [x.id, c2.id, g2.id] : [c2.id, g2.id];
        const appended = placed.map(id => getRow(id).position!);
        expect(new Set(appended).size).toBe(placed.length);
        for (const position of appended) expect(position).toBeGreaterThan(6.0);
        expect([getRow(b.id).position, getRow(q.id).position]).toEqual([5.0, 6.0]);
        // C1 and G1 hold a place in the order too, as Active items always do.
        for (const id of [c1.id, g1.id]) expect(getRow(id).position, id).toBeGreaterThan(6.0);
        expect(getRow(c3.id)).toMatchObject({
          status: 'done',
          completedAt: c3Row.completedAt,
          workphaseId: null,
          position: null,
        });
        expect(getRow(s.id)).toMatchObject({
          parentId: x.id,
          isAttached: 1,
          status: 'backlog',
          workphaseId: null,
          position: sPosition,
        });
        for (const id of [c2.id, g2.id]) expect(getRow(id).status, id).toBe('backlog');
        const read = async (id: string) => (await request(app).get(`/api/items/${id}`)).body;
        expect(await read(c3.id)).toMatchObject({ status: 'done', positionScope: 'none' });
        expect(await read(s.id)).toMatchObject({ status: 'backlog', positionScope: 'attached-siblings' });

        // C1 and G1 gain one entry each, the workphase's; C2, G2, C3 and S gain no workphase or status entry.
        expect(workphaseEntries(c1.id)).toEqual(['Moved from "Todo" to no workphase']);
        expect(workphaseEntries(g1.id)).toEqual(['Moved from "Todo" to no workphase']);
        for (const id of [c1.id, g1.id]) expect(entriesOf(id).length - entriesBefore[id], id).toBe(1);
        for (const id of [c2.id, g2.id, c3.id, s.id]) {
          expect(workphaseEntries(id), id).toEqual([]);
          expect(
            entriesOf(id).filter(e => e.type === 'item_status_change'),
            id,
          ).toEqual([]);
        }

        const board = await createBoard(v.workflow.id);
        const listed = (await readBoard(board.id)).unsorted.invalidItems.map(i => i.id);
        // A Free X is listed beside C1 and G1. An Attached X holds no workphase by rule, so it never is.
        if (ends === 'Free') expect(listed).toEqual(expect.arrayContaining([x.id, c1.id, g1.id]));
        else {
          expect(listed).toEqual(expect.arrayContaining([c1.id, g1.id]));
          expect(listed).not.toContain(x.id);
        }
      }
    });

    it('a reindex that a detached descendant’s place triggers is disclosed in the write’s response', async () => {
      const v = await setupWorkflow('V');
      const n = await createProject({ name: 'N' });
      const b = await createItem({ projectId: v.project.id, workphaseId: v.todo.id, title: 'B' });
      // X takes 999, so C's place would be 1000, the soft maximum, where the order renumbers instead.
      setItemPosition(b.id, 998.0);
      const x = await createItem({ projectId: n.id, title: 'X', status: 'active' });
      const c = await createItem({ projectId: n.id, parentId: x.id, isAttached: false, title: 'C', status: 'active' });

      const res = await move(x.id, { parentId: b.id, isAttached: false });
      expect(res.status).toBe(200);
      const pairs = res.body.reindexed as { id: string; position: number }[];
      expect(pairs.map(p => p.id)).toEqual(expect.arrayContaining([b.id, x.id]));
      for (const { id, position } of pairs) expect(getRow(id).position, id).toBe(position);
      expect(getRow(c.id).position).toBeGreaterThan(getRow(x.id).position!);
    });
  });

  describe('between a project that uses a workflow and one that uses none', () => {
    it('ATT-5.16: a Free item reparented out into a project that uses no workflow keeps its status and loses its workphase and its place', async () => {
      const { project: p1, todo: w1 } = await setupWorkflow('P1');
      const p0 = await createProject({ name: 'P0' });
      const x = await createItem({ projectId: p1.id, workphaseId: w1.id, title: 'X' });
      const x2 = await createItem({
        projectId: p1.id,
        parentId: x.id,
        isAttached: false,
        workphaseId: w1.id,
        title: 'X2',
      });
      const y = await createItem({ projectId: p1.id, title: 'Y' });
      const z = await createItem({ projectId: p1.id, status: 'done', title: 'Z' });
      const b = await createItem({ projectId: p0.id, title: 'B' });
      setItemPosition(x.id, 2.0);
      setItemPosition(y.id, 3.0);
      const t = getRow(z.id).completedAt;
      const read = async (id: string) => (await request(app).get(`/api/items/${id}`)).body;

      expect((await move(x.id, { parentId: b.id, isAttached: false })).status).toBe(200);
      for (const id of [x.id, x2.id]) {
        expect(getRow(id), id).toMatchObject({ projectId: p0.id, status: 'active', workphaseId: null, position: null });
        expect((await read(id)).positionScope, id).toBe('none');
      }
      expect((await move(y.id, { parentId: b.id, isAttached: false })).status).toBe(200);
      expect(getRow(y.id)).toMatchObject({ projectId: p0.id, status: 'backlog', position: null });
      expect((await move(z.id, { parentId: b.id, isAttached: false })).status).toBe(200);
      expect(getRow(z.id)).toMatchObject({ projectId: p0.id, status: 'done', completedAt: t, position: null });

      for (const item of [x, x2, y, z])
        expect((await move(item.id, { workphaseId: w1.id })).status, item.title).toBe(400);
    });

    it('ATT-5.19: an Active item that arrives in a project that uses a workflow is tracked by its saved choice', async () => {
      const p0 = await createProject({ name: 'P0' });
      const x = await createItem({ projectId: p0.id, status: 'active', trackingMode: 'quick', title: 'X' });
      const y = await createItem({ projectId: p0.id, status: 'active', title: 'Y' });
      const c = await createItem({
        projectId: p0.id,
        parentId: x.id,
        isAttached: false,
        status: 'active',
        trackingMode: 'quick',
        title: 'C',
      });
      const { project: p2, workflow, todo: w1, inProgress: w2 } = await setupWorkflow('P2');
      const b = await createItem({ projectId: p2.id, workphaseId: w2.id, title: 'B' });
      const board = await createBoard(workflow.id);

      for (const item of [x, y]) expect((await move(item.id, { parentId: b.id, isAttached: false })).status).toBe(200);
      expect(getRow(x.id)).toMatchObject({
        projectId: p2.id,
        status: 'active',
        workphaseId: null,
        trackingMode: 'quick',
      });
      expect(getRow(c.id)).toMatchObject({
        projectId: p2.id,
        status: 'active',
        workphaseId: null,
        trackingMode: 'quick',
      });
      expect(getRow(y.id)).toMatchObject({
        projectId: p2.id,
        status: 'active',
        workphaseId: null,
        trackingMode: 'workflow',
      });
      const read = await readBoard(board.id);
      const inW1 = read.columns.find(column => column.startWorkphaseId === w1.id)!.subRows.flatMap(r => r.items);
      expect(inW1.map(i => i.id)).toEqual(expect.arrayContaining([x.id, c.id]));
      const invalid = read.unsorted.invalidItems.map(i => i.id);
      expect(invalid).toContain(y.id);
      expect(invalid).not.toContain(x.id);
      expect(invalid).not.toContain(c.id);
    });
  });

  describe('across workflows', () => {
    // P1 (`a`) on one workflow and P2 (`b`) on another, with `bItem` in P2's Todo (`w2`).
    async function setupAcrossWorkflows() {
      const a = await setupWorkflow('P1');
      const b = await setupWorkflow('P2');
      const bItem = await createItem({ projectId: b.project.id, workphaseId: b.todo.id, title: 'B' });
      return { a, b, bItem, w1: a.todo, w2: b.todo };
    }

    it('ATT-5.9: a cross-workflow reparent that would leave a Free item in the moved subtree is refused', async () => {
      const { a, bItem, w1, w2 } = await setupAcrossWorkflows();
      const p1 = a.project.id;
      const detached = (parentId: string, title: string) =>
        createItem({ projectId: p1, parentId, title, isAttached: false, workphaseId: w1.id });
      const x = await createItem({ projectId: p1, workphaseId: w1.id, title: 'X' });
      const x1 = await createItem({ projectId: p1, parentId: x.id, title: 'X1' });
      const holder = await createItem({ projectId: p1, workphaseId: w1.id, title: 'A' });
      const y = await createItem({ projectId: p1, parentId: holder.id, title: 'Y' });
      const y2 = await detached(y.id, 'Y2');
      const z = await createItem({ projectId: p1, workphaseId: w1.id, title: 'Z' });
      const z2 = await detached(z.id, 'Z2');
      const subtree = [x, x1, y, y2, z, z2].map(i => i.id);
      const before = subtree.map(id => getRow(id));

      const refusals = [
        // X is reparented to B and stays Free, naming no workphase or, in a move, naming w2.
        ['X by PUT', () => put(x.id, { parentId: bItem.id }), /"X"/],
        ['X by move', () => move(x.id, { parentId: bItem.id }), /"X"/],
        ['X by move naming w2', () => move(x.id, { parentId: bItem.id, workphaseId: w2.id }), /"X"/],
        // Y is reparented to B and stays attached, with a detached descendant.
        ['Y by PUT', () => put(y.id, { parentId: bItem.id }), /"Y2"/],
        ['Y by move', () => move(y.id, { parentId: bItem.id }), /"Y2"/],
        // Z is attached to B, with a detached descendant.
        ['Z by PUT', () => put(z.id, { parentId: bItem.id, isAttached: true }), /"Z2"/],
        ['Z by move', () => move(z.id, { parentId: bItem.id, isAttached: true }), /"Z2"/],
      ] as const;
      for (const [label, write, mentions] of refusals) {
        const res = await write();
        expect(res.status, label).toBe(400);
        expect(res.body.error, label).toMatch(/crosses workflows/);
        expect(res.body.error, label).toMatch(mentions);
        expect(
          subtree.map(id => getRow(id)),
          label,
        ).toEqual(before);
      }
    });

    it('ATT-5.15: a cross-workflow reparent that leaves every moved item Attached is accepted, and changes no status', async () => {
      const { a, b, bItem, w1 } = await setupAcrossWorkflows();
      const p1 = a.project.id;

      for (const [entryPoint, write] of [
        ['move', move],
        ['PUT', put],
      ] as const) {
        // Free Active X at w1 with an attached child is attached to B.
        const x = await createItem({ projectId: p1, workphaseId: w1.id, title: `X ${entryPoint}` });
        const x1 = await createItem({ projectId: p1, parentId: x.id, title: 'X1' });
        expect(getRow(x.id), entryPoint).toMatchObject({ status: 'active', workphaseId: w1.id, isAttached: 0 });
        const x1Status = getRow(x1.id).status;
        const res = await write(x.id, { parentId: bItem.id, isAttached: true });
        expect(res.status, entryPoint).toBe(200);
        expect(res.body, entryPoint).toMatchObject({
          parentId: bItem.id,
          isAttached: 1,
          projectId: b.project.id,
          workphaseId: null,
          status: 'active', // its status, as it was
        });
        expect(getRow(x1.id), entryPoint).toMatchObject({
          projectId: b.project.id,
          workphaseId: null,
          status: x1Status,
        });

        // An attached Y with an attached child stays attached when reparented to B.
        const holder = await createItem({ projectId: p1, workphaseId: w1.id, title: `A ${entryPoint}` });
        const y = await createItem({ projectId: p1, parentId: holder.id, title: `Y ${entryPoint}` });
        const y1 = await createItem({ projectId: p1, parentId: y.id, title: 'Y1' });
        const [yStatus, y1Status] = [getRow(y.id).status, getRow(y1.id).status];
        const stub = await write(y.id, { parentId: bItem.id });
        expect(stub.status, entryPoint).toBe(200);
        expect(stub.body, entryPoint).toMatchObject({
          parentId: bItem.id,
          isAttached: 1,
          projectId: b.project.id,
          workphaseId: null,
          status: yStatus,
          positionScope: 'attached-siblings',
        });
        expect(getRow(y1.id), entryPoint).toMatchObject({
          projectId: b.project.id,
          workphaseId: null,
          status: y1Status,
        });
      }
    });

    it('TC-7.19: the cross-workflow reparent that is allowed nulls no position', async () => {
      const { a, bItem, w1, b } = await setupAcrossWorkflows();
      const p1 = a.project.id;
      const b1 = await createItem({ projectId: b.project.id, parentId: bItem.id, title: 'B1' });
      const b2 = await createItem({ projectId: b.project.id, parentId: bItem.id, title: 'B2' });
      expect([b1.position, b2.position]).toEqual([1.0, 2.0]);
      const freeWithChild = async (title: string) => {
        const x = await createItem({ projectId: p1, workphaseId: w1.id, title });
        setItemPosition(x.id, 5.0);
        const x1 = await createItem({ projectId: p1, parentId: x.id, title: `${title}1` });
        return { x, x1 };
      };

      const anchored = await freeWithChild('X');
      const after = await move(anchored.x.id, { parentId: bItem.id, isAttached: true, anchorId: b1.id, side: 'after' });
      expect(after.status).toBe(200);
      expect(after.body.position).toBe(1.5); // among B's attached children
      expect(getRow(anchored.x1.id).position).toBe(1.0); // scoped to X
      expect(after.body.reindexed).toBeUndefined();

      const appended = await freeWithChild('W');
      const last = await move(appended.x.id, { parentId: bItem.id, isAttached: true });
      expect(last.status).toBe(200);
      expect(last.body.position).toBe(3); // the append fallback among B's children
      for (const id of [anchored.x.id, anchored.x1.id, appended.x.id, appended.x1.id]) {
        expect(getRow(id).position, id).not.toBeNull();
      }
    });

    it('TC-7.20, TC-7.23: an item a project move leaves in another workflow’s workphase shows in Unsorted, and is in the order of the workflow its project uses', async () => {
      const q1 = await setupWorkflow('Q1');
      const q2 = await setupWorkflow('Q2');
      // P1 has no workflow of its own, so it uses Q1's.
      const p1 = await createProject({ name: 'P1', parentId: q1.project.id });
      const x = await createItem({ projectId: p1.id, workphaseId: q1.todo.id, title: 'X' });
      expect(getRow(x.id)).toMatchObject({ status: 'active', workphaseId: q1.todo.id });

      const res = await request(app).patch(`/api/projects/${p1.id}/move`).send({ parentId: q2.project.id });
      expect(res.status).toBe(200);
      expect(getRow(x.id).workphaseId).toBe(q1.todo.id);

      const board = await createBoard(q2.workflow.id);
      const invalid = (await readBoard(board.id)).unsorted.invalidItems;
      expect(invalid.map(i => i.id)).toContain(x.id);

      // It still holds a workphase of Q1's workflow, but a stored workphase doesn't say which workflow an item
      // belongs to: it's Active in a project that uses Q2's, so it's in Q2's order wherever it's read.
      expect(invalid.find(i => i.id === x.id)?.positionScope).toBe('workflow');
      expect((await request(app).get(`/api/items/${x.id}`)).body.positionScope).toBe('workflow');

      // A placement for another item may name X as its anchor.
      const other = await createItem({ projectId: q2.project.id, workphaseId: q2.todo.id, title: 'Other' });
      const placed = await move(other.id, { anchorId: x.id, side: 'after' });
      expect(placed.status).toBe(200);

      // A reindex of Q2's workflow's scope renumbers it: X and the other item are far apart, so the next append crosses
      // the magnitude threshold.
      setItemPosition(x.id, 1100);
      setItemPosition(other.id, 1200);
      const created = await postItem({ title: 'N', projectId: q2.project.id, workphaseId: q2.todo.id });
      expect(created.status).toBe(201);
      expect(created.body.reindexed).toEqual([
        { id: x.id, position: 1 },
        { id: other.id, position: 2 },
        { id: created.body.id, position: 3 },
      ]);
    });
  });
});
