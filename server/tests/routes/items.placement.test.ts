import { describe, it, expect } from 'vitest';
import { inArray } from 'drizzle-orm';
import { db } from '../../src/db/index.js';
import { items } from '../../src/db/schema.js';
import {
  countItems,
  createItem,
  createProject,
  getRow,
  move,
  postItem,
  setItemPosition,
  setupWorkflow,
  workflowWithPhases,
} from '../fixtures.js';

// A placement an item's create or move names: an anchor and a side, or a side alone, the start or end of
// the item's whole order, with `null` read as left out; what each refuses; and what a reindex it sets off
// writes.

// Each row's position, for asserting that a write moved no one but its own item.
const positionsOf = (ids: string[]) =>
  Object.fromEntries(
    db
      .select({ id: items.id, position: items.position })
      .from(items)
      .where(inArray(items.id, ids))
      .all()
      .map(row => [row.id, row.position]),
  );

// A workflow whose Free Backlog and Active items are A at 1.0, a Backlog item with no workphase, and B at
// 2.0, Active in Todo.
async function twoInOrder() {
  const { project, todo } = await setupWorkflow();
  const a = await createItem({ projectId: project.id, title: 'A' });
  const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
  expect([a.position, b.position]).toEqual([1, 2]);
  return { project, todo, a, b };
}

describe('a create that names a placement', () => {
  it('TC-2.47: a create can place a Free item by an anchor and a side', async () => {
    const cases = [
      { body: (a: string) => ({ anchorId: a, side: 'after' }), position: 1.5 },
      { body: (a: string) => ({ anchorId: a, side: 'before' }), position: 0.5 },
    ];
    for (const { body, position } of cases) {
      const { project, a, b } = await twoInOrder();
      const res = await postItem({ title: 'New', projectId: project.id, ...body(a.id) });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ status: 'backlog', position, positionScope: 'workflow' });
      expect(positionsOf([a.id, b.id])).toEqual({ [a.id]: 1, [b.id]: 2 });
    }

    // An Active item created in one of the workflow's workphases, after the true last.
    const { project, todo, a, b } = await twoInOrder();
    const active = await postItem({
      title: 'New',
      projectId: project.id,
      workphaseId: todo.id,
      anchorId: b.id,
      side: 'after',
    });
    expect(active.status).toBe(201);
    expect(active.body).toMatchObject({ status: 'active', position: 3, positionScope: 'workflow' });
    expect(positionsOf([a.id, b.id])).toEqual({ [a.id]: 1, [b.id]: 2 });

    // B in another project that uses the same workflow is in the new item's scope, though not in its project.
    const shared = await setupWorkflow();
    const inherits = await createProject({ name: 'Q', parentId: shared.project.id });
    const inP = await createItem({ projectId: shared.project.id, title: 'A' });
    const inQ = await createItem({ projectId: inherits.id, title: 'B' });
    const across = await postItem({ title: 'New', projectId: shared.project.id, anchorId: inQ.id, side: 'before' });
    expect(across.status).toBe(201);
    expect(across.body.position).toBe(1.5);
    expect(positionsOf([inP.id, inQ.id])).toEqual({ [inP.id]: 1, [inQ.id]: 2 });
  });

  it("TC-2.48: a create with a side alone places a Free item first or last in its workflow's order", async () => {
    const cases: [Record<string, unknown>, number][] = [
      [{ side: 'before' }, 0.5],
      [{ side: 'after' }, 3],
      [{ anchorId: null, side: 'before' }, 0.5],
      [{ side: null }, 3],
      [{ anchorId: null, side: null }, 3],
    ];
    for (const [placement, position] of cases) {
      const { project, a, b } = await twoInOrder();
      const res = await postItem({ title: 'New', projectId: project.id, ...placement });
      expect(res.status, JSON.stringify(placement)).toBe(201);
      expect(res.body.position, JSON.stringify(placement)).toBe(position);
      expect(positionsOf([a.id, b.id])).toEqual({ [a.id]: 1, [b.id]: 2 });
    }

    // A workflow with no positioned Free item starts at 1.0, whichever side.
    for (const side of ['before', 'after']) {
      const { project } = await setupWorkflow();
      const res = await postItem({ title: 'First', projectId: project.id, side });
      expect(res.status, side).toBe(201);
      expect(res.body.position, side).toBe(1);
    }
  });

  it("TC-2.49: a create's anchor the new item can't be placed against is refused, and nothing is created", async () => {
    const { project } = await setupWorkflow('P');
    const a = await createItem({ projectId: project.id, title: 'A' });
    const d = await createItem({ projectId: project.id, status: 'done', title: 'D' });
    const f = await createItem({ projectId: project.id, title: 'F' });
    const s = await createItem({ projectId: project.id, parentId: f.id, title: 'S' });
    const other = await setupWorkflow('R');
    const e = await createItem({ projectId: other.project.id, title: 'E' });
    const ids = [a.id, d.id, f.id, s.id, e.id];
    const positions = positionsOf(ids);
    const count = countItems();

    for (const anchorId of ['no-such-item', '', d.id, e.id, s.id]) {
      for (const side of ['before', 'after']) {
        const res = await postItem({ title: 'New', projectId: project.id, anchorId, side });
        expect(res.status, `${anchorId} ${side}`).toBe(400);
        expect(res.body.error).toMatch(/anchorId/);
      }
    }
    // A child of F created Free is in the workflow's order, as its flag settles it, not F's attached children.
    const freeChild = await postItem({
      title: 'New',
      parentId: f.id,
      isAttached: false,
      anchorId: s.id,
      side: 'after',
    });
    expect(freeChild.status).toBe(400);

    expect(countItems()).toBe(count);
    expect(positionsOf(ids)).toEqual(positions);
  });

  it("TC-2.50: a create naming an anchor with no side, or a side that's neither before nor after, is refused", async () => {
    const { project } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, title: 'A' });
    const count = countItems();

    const noSide = await postItem({ title: 'New', projectId: project.id, anchorId: a.id });
    expect(noSide.status).toBe(400);
    for (const placement of [{ side: 'middle' }, { anchorId: a.id, side: 'middle' }]) {
      const res = await postItem({ title: 'New', projectId: project.id, ...placement });
      expect(res.status, JSON.stringify(placement)).toBe(400);
      expect(res.body.error).toMatch(/side/);
    }
    expect(countItems()).toBe(count);
    expect(getRow(a.id).position).toBe(1);
  });

  it("TC-2.51: a create's placement for an item that ends in no order is refused", async () => {
    const { project } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, title: 'A' });
    const f = await createItem({ projectId: project.id, title: 'F' });
    const s1 = await createItem({ projectId: project.id, parentId: f.id, title: 'S1' });
    const s2 = await createItem({ projectId: project.id, parentId: f.id, title: 'S2' });
    const noWorkflow = await createProject({ name: 'P0' });
    const positions = positionsOf([a.id, f.id, s1.id, s2.id]);
    const count = countItems();

    // Each refusal names the field the placement came by: its anchor when it names one, else its side.
    const refused: [RegExp, Record<string, unknown>][] = [
      [/\banchorId\b/, { projectId: project.id, status: 'done', anchorId: a.id, side: 'after' }],
      [/\bside\b/, { projectId: project.id, status: 'done', side: 'after' }],
      [/\bside\b/, { side: 'before' }],
      [/\bside\b/, { projectId: noWorkflow.id, side: 'before' }],
    ];
    for (const [field, body] of refused) {
      const res = await postItem({ title: 'New', ...body });
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error, JSON.stringify(body)).toMatch(field);
    }
    expect(countItems()).toBe(count);
    expect(positionsOf([a.id, f.id, s1.id, s2.id])).toEqual(positions);

    // An Attached item is always in its siblings' order, so its placement is never refused for this.
    const attached = await postItem({ title: 'New', parentId: f.id, status: 'done', side: 'before' });
    expect(attached.status).toBe(201);
    expect(attached.body).toMatchObject({ status: 'done', position: 0.5, positionScope: 'attached-siblings' });
  });

  it('TC-3.7: a create can place an attached child by an anchor and a side, or a side alone', async () => {
    async function setup() {
      const { project } = await setupWorkflow();
      const p = await createItem({ projectId: project.id, title: 'P' });
      const q = await createItem({ projectId: project.id, title: 'Q' });
      const f = await createItem({ projectId: project.id, title: 'F' });
      setItemPosition(f.id, 1.2);
      const a = await createItem({ projectId: project.id, parentId: p.id, title: 'A' });
      const b = await createItem({ projectId: project.id, parentId: p.id, title: 'B' });
      const s = await createItem({ projectId: project.id, parentId: q.id, title: 'S' });
      expect([a.position, b.position]).toEqual([1, 2]);
      const ids = [p.id, q.id, f.id, a.id, b.id, s.id];
      return { p, f, a, s, ids, positions: positionsOf(ids) };
    }

    const placed: [(a: string) => Record<string, unknown>, number][] = [
      [a => ({ anchorId: a, side: 'after' }), 1.5],
      [() => ({ side: 'before' }), 0.5],
      [() => ({ side: 'after' }), 3],
    ];
    for (const [placement, position] of placed) {
      const { p, a, ids, positions } = await setup();
      const res = await postItem({ title: 'New', parentId: p.id, ...placement(a.id) });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ position, positionScope: 'attached-siblings' });
      expect(positionsOf(ids)).toEqual(positions);
    }

    // Neither F, a Free item, nor S, Q's attached child, is among P's attached children.
    const { p, f, s, ids, positions } = await setup();
    const count = countItems();
    for (const anchorId of [f.id, s.id]) {
      for (const side of ['before', 'after']) {
        const res = await postItem({ title: 'New', parentId: p.id, anchorId, side });
        expect(res.status, side).toBe(400);
      }
    }
    expect(countItems()).toBe(count);
    expect(positionsOf(ids)).toEqual(positions);
  });
});

describe('a move that names a side alone', () => {
  it("TC-2.52: a move with a side alone places a Free item first or last in its workflow's order", async () => {
    // X at 2.0 in W1, between A at 1.0 and C at 3.0, held in W2.
    async function setup() {
      const {
        project,
        phases: [w1, w2],
      } = await workflowWithPhases(['W1', 'W2']);
      const a = await createItem({ projectId: project.id, workphaseId: w2.id, title: 'A' });
      const x = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'X' });
      const c = await createItem({ projectId: project.id, workphaseId: w2.id, title: 'C' });
      expect([a.position, x.position, c.position]).toEqual([1, 2, 3]);
      return { w1, w2, a, x, c };
    }

    const cases: [(w2: string) => Record<string, unknown>, number, 'w1' | 'w2'][] = [
      [() => ({ side: 'before' }), 0.5, 'w1'],
      [() => ({ side: 'after' }), 4, 'w1'],
      [() => ({ anchorId: null, side: 'after' }), 4, 'w1'],
      [w2 => ({ workphaseId: w2, side: 'before' }), 0.5, 'w2'],
    ];
    for (const [body, position, phase] of cases) {
      const setupState = await setup();
      const { a, x, c } = setupState;
      const res = await move(x.id, body(setupState.w2.id));
      expect(res.status, JSON.stringify(body('W2'))).toBe(200);
      expect(res.body).toMatchObject({ position, workphaseId: setupState[phase].id });
      expect(positionsOf([a.id, c.id])).toEqual({ [a.id]: 1, [c.id]: 3 });
    }

    // X as the true first: its own place isn't counted, so it lands before A by the prepend fallback.
    const {
      project,
      phases: [w1],
    } = await workflowWithPhases(['W1']);
    const first = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'X' });
    await createItem({ projectId: project.id, workphaseId: w1.id, title: 'A' });
    await createItem({ projectId: project.id, workphaseId: w1.id, title: 'C' });
    const res = await move(first.id, { side: 'before' });
    expect(res.status).toBe(200);
    expect(res.body.position).toBe(1);
  });

  it("TC-2.53: a write that changes an item's scope places it by a side alone in its new scope", async () => {
    async function setup() {
      const { project, todo } = await setupWorkflow();
      const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
      const y = await createItem({ projectId: project.id, title: 'Y' });
      for (const title of ['3', '4', '5', '6', '7']) await createItem({ projectId: project.id, title });
      const x = await createItem({ projectId: project.id, parentId: p.id, title: 'X' });
      const s = await createItem({ projectId: project.id, parentId: p.id, title: 'S' });
      const z = await createItem({ projectId: project.id, status: 'done', title: 'Z' });
      expect([p.position, y.position, x.position, s.position, z.position]).toEqual([1, 2, 1, 2, null]);
      return { p, x, y, z };
    }

    const detached = await setup();
    const detach = await move(detached.x.id, { isAttached: false, side: 'before' });
    expect(detach.status).toBe(200);
    expect(detach.body).toMatchObject({ position: 0.5, positionScope: 'workflow' });

    const attaching = await setup();
    const attach = await move(attaching.y.id, { parentId: attaching.p.id, isAttached: true, side: 'before' });
    expect(attach.status).toBe(200);
    expect(attach.body).toMatchObject({ parentId: attaching.p.id, position: 0.5, positionScope: 'attached-siblings' });

    const reopening = await setup();
    const reopen = await move(reopening.z.id, { status: 'active', side: 'before' });
    expect(reopen.status).toBe(200);
    expect(reopen.body).toMatchObject({ status: 'active', position: 0.5, positionScope: 'workflow' });
  });

  it("TC-2.54: a move naming a side that's neither before nor after is refused, with an anchor or without", async () => {
    const {
      project,
      phases: [w1, w2],
    } = await workflowWithPhases(['W1', 'W2']);
    const a = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'A' });
    const x = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'X' });
    const before = getRow(x.id);
    expect(before.position).toBe(2);

    for (const body of [
      { side: 'middle' },
      { workphaseId: w2.id, side: 'middle' },
      { anchorId: a.id, side: 'middle' },
    ]) {
      const res = await move(x.id, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      // The side's own refusal, not a move that names none, whose message names the six things a move can name.
      expect(res.body.error, JSON.stringify(body)).toMatch(/\bside\b/);
      expect(res.body.error, JSON.stringify(body)).not.toContain('workphaseId');
      expect(getRow(x.id)).toEqual(before);
    }
  });

  it('TC-2.58: an unread scope field or a null placement supplies no move intent, and a move names at least one of six things', async () => {
    async function setup() {
      const {
        project,
        phases: [w1, w2],
      } = await workflowWithPhases(['W1', 'W2']);
      const x = await createItem({ projectId: project.id, workphaseId: w1.id, title: 'X' });
      setItemPosition(x.id, 2.37);
      return { w2, x };
    }

    const { x } = await setup();
    const rows = db.select().from(items).all();
    for (const body of [
      { scopeWorkphaseIds: [null] },
      { anchorId: null },
      { side: null },
      { anchorId: null, side: null },
    ]) {
      const res = await move(x.id, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      for (const field of ['workphaseId', 'parentId', 'isAttached', 'status', 'trackingMode', 'anchorId', 'side']) {
        expect(res.body.error).toContain(field);
      }
      expect(db.select().from(items).all()).toEqual(rows);
    }

    for (const extra of [
      { scopeWorkphaseIds: [null] },
      { scopeWorkphaseIds: [] },
      { scopeWorkphaseIds: 'W1' },
      { scopeWorkphaseIds: 9 },
      { anchorId: null },
    ]) {
      const { w2, x: item } = await setup();
      const res = await move(item.id, { workphaseId: w2.id, ...extra });
      expect(res.status, JSON.stringify(extra)).toBe(200);
      expect(res.body).toMatchObject({ workphaseId: w2.id, position: 2.37 });
    }
  });

  it('TC-3.8: a move with a side alone places an attached child first or last among its siblings', async () => {
    async function setup() {
      const { project } = await setupWorkflow();
      const p = await createItem({ projectId: project.id, title: 'P' });
      const q = await createItem({ projectId: project.id, title: 'Q' });
      const a = await createItem({ projectId: project.id, parentId: p.id, title: 'A' });
      await createItem({ projectId: project.id, parentId: p.id, title: 'B' });
      const c = await createItem({ projectId: project.id, parentId: p.id, title: 'C' });
      const x = await createItem({ projectId: project.id, parentId: q.id, title: 'X' });
      expect([a.position, c.position]).toEqual([1, 3]);
      return { p, q, a, c, x, free: positionsOf([p.id, q.id]) };
    }

    const first = await setup();
    expect((await move(first.c.id, { side: 'before' })).body.position).toBe(0.5);
    expect(positionsOf([first.p.id, first.q.id])).toEqual(first.free);

    const last = await setup();
    expect((await move(last.a.id, { side: 'after' })).body.position).toBe(4);
    expect(positionsOf([last.p.id, last.q.id])).toEqual(last.free);

    const reparent = await setup();
    const res = await move(reparent.x.id, { parentId: reparent.p.id, side: 'before' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ parentId: reparent.p.id, position: 0.5, positionScope: 'attached-siblings' });
    expect(positionsOf([reparent.p.id, reparent.q.id])).toEqual(reparent.free);
  });
});

describe('a placement that sets off a reindex', () => {
  // A at 1500, P at 1550 and B at 1600, with P holding attached child X.
  async function crowded() {
    const { project } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, title: 'A' });
    const p = await createItem({ projectId: project.id, title: 'P' });
    const b = await createItem({ projectId: project.id, title: 'B' });
    const x = await createItem({ projectId: project.id, parentId: p.id, title: 'X' });
    setItemPosition(a.id, 1500);
    setItemPosition(p.id, 1550);
    setItemPosition(b.id, 1600);
    return { project, a, p, b, x };
  }

  // A disclosure holds every renumbered pair, in no particular order (wiki positioning §7).
  const expectDisclosed = (reindexed: unknown[], pairs: { id: string; position: number }[]) => {
    expect(reindexed).toHaveLength(pairs.length);
    expect(reindexed).toEqual(expect.arrayContaining(pairs));
  };

  it('TC-5.18: a side alone can trigger a reindex, and discloses it', async () => {
    const created = await crowded();
    const res = await postItem({ title: 'New', projectId: created.project.id, side: 'after' });
    expect(res.status).toBe(201);
    expect(res.body.position).toBe(4);
    expectDisclosed(res.body.reindexed, [
      { id: created.a.id, position: 1 },
      { id: created.p.id, position: 2 },
      { id: created.b.id, position: 3 },
      { id: res.body.id, position: 4 },
    ]);

    const detached = await crowded();
    const detach = await move(detached.x.id, { isAttached: false, side: 'after' });
    expect(detach.status).toBe(200);
    expect(detach.body.position).toBe(4);
    expectDisclosed(detach.body.reindexed, [
      { id: detached.a.id, position: 1 },
      { id: detached.p.id, position: 2 },
      { id: detached.b.id, position: 3 },
      { id: detached.x.id, position: 4 },
    ]);
  });

  it("TC-5.19: a reindex leaves every renumbered item's updatedAt alone", async () => {
    const t0 = 1;
    const stamp = (ids: string[]) => db.update(items).set({ updatedAt: t0 }).where(inArray(items.id, ids)).run();
    const updatedAt = (id: string) => getRow(id).updatedAt;

    const { project, a, p, b, x } = await crowded();
    stamp([a.id, p.id, b.id]);
    const t1 = Date.now();
    const detach = await move(x.id, { isAttached: false, anchorId: b.id, side: 'after' });
    expect(detach.status).toBe(200);
    expect(positionsOf([a.id, p.id, b.id, x.id])).toEqual({ [a.id]: 1, [p.id]: 2, [b.id]: 3, [x.id]: 4 });
    for (const id of [a.id, p.id, b.id]) expect(updatedAt(id)).toBe(t0);
    expect(updatedAt(x.id)).toBeGreaterThanOrEqual(t1);

    // An attached-siblings reindex, set off by an attach with no placement.
    const q = await createItem({ projectId: project.id, title: 'Q' });
    const c1 = await createItem({ projectId: project.id, parentId: q.id, title: 'C1' });
    const c2 = await createItem({ projectId: project.id, parentId: q.id, title: 'C2' });
    const y = await createItem({ projectId: project.id, title: 'Y' });
    setItemPosition(c1.id, 1500);
    setItemPosition(c2.id, 1600);
    stamp([c1.id, c2.id]);
    const t2 = Date.now();
    const attach = await move(y.id, { parentId: q.id, isAttached: true });
    expect(attach.status).toBe(200);
    expect(positionsOf([c1.id, c2.id, y.id])).toEqual({ [c1.id]: 1, [c2.id]: 2, [y.id]: 3 });
    for (const id of [c1.id, c2.id]) expect(updatedAt(id)).toBe(t0);
    expect(updatedAt(y.id)).toBeGreaterThanOrEqual(t2);
  });
});
