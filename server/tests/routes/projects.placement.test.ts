import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index.js';
import { resetTestDb } from '../../src/db/resetTestDb.js';
import { createProject, setProjectPosition } from '../fixtures.js';

// A placement a project's create or move names: an anchor and a side, or a side alone, first or last
// among the project's resulting siblings, with `null` read as left out; what a move that names no
// placement does; and what each refuses.

type ProjectBody = { id: string; name: string; parentId: string | null; position: number | null };

const listProjects = async () => (await request(app).get('/api/projects')).body as ProjectBody[];
// Every project's parent and position, for asserting that a write moved no one, or no one but its own.
const placesOf = async () =>
  Object.fromEntries((await listProjects()).map(({ id, parentId, position }) => [id, { parentId, position }]));
const placeOf = async (id: string) => (await placesOf())[id];
const postProject = (body: Record<string, unknown>) => request(app).post('/api/projects').send(body);
const moveProject = (id: string, body: Record<string, unknown>) =>
  request(app).patch(`/api/projects/${id}/move`).send(body);

// Top-level A (1.0), B (2.0) and C (3.0), A's child X and B's child Q, from a fresh database.
async function abc() {
  resetTestDb();
  const [a, b, c] = [
    await createProject({ name: 'A' }),
    await createProject({ name: 'B' }),
    await createProject({ name: 'C' }),
  ];
  const x = await createProject({ name: 'X', parentId: a.id });
  const q = await createProject({ name: 'Q', parentId: b.id });
  expect([a.position, b.position, c.position]).toEqual([1, 2, 3]);
  return { a, b, c, x, q };
}

// Top-level A and X, P with children P1 and P2, and N, a top-level project with no position, which only a
// direct database edit gives.
async function refusalTree() {
  const a = await createProject({ name: 'A' });
  const x = await createProject({ name: 'X' });
  const p = await createProject({ name: 'P' });
  const p1 = await createProject({ name: 'P1', parentId: p.id });
  await createProject({ name: 'P2', parentId: p.id });
  const n = await createProject({ name: 'N' });
  setProjectPosition(n.id, null);
  return { a, x, p, p1, n };
}

describe('a create that names a placement', () => {
  it('TREE-5.6: a create can place the new project by an anchor and a side, or a side alone', async () => {
    // Top-level A (1.0) and B (2.0); A's children A1 (1.0) and A2 (2.0); B has none.
    const tree = async () => {
      resetTestDb();
      const a = await createProject({ name: 'A' });
      const b = await createProject({ name: 'B' });
      const a1 = await createProject({ name: 'A1', parentId: a.id });
      await createProject({ name: 'A2', parentId: a.id });
      return { a, b, a1, before: await placesOf() };
    };
    const cases: [string, (t: Awaited<ReturnType<typeof tree>>) => Record<string, unknown>, string | null, number][] = [
      ['after A', t => ({ anchorId: t.a.id, side: 'after' }), null, 1.5],
      ['before A', t => ({ anchorId: t.a.id, side: 'before' }), null, 0.5],
      ['before alone', () => ({ side: 'before' }), null, 0.5],
      ['a null anchor and before', () => ({ anchorId: null, side: 'before' }), null, 0.5],
      ['after alone', () => ({ side: 'after' }), null, 3],
      ['a null side alone', () => ({ side: null }), null, 3],
      ['under A, after A1', t => ({ parentId: t.a.id, anchorId: t.a1.id, side: 'after' }), 'a', 1.5],
      ['under B, before alone', t => ({ parentId: t.b.id, side: 'before' }), 'b', 1],
    ];
    for (const [label, body, parent, position] of cases) {
      const t = await tree();
      const res = await postProject({ name: 'New', ...body(t) });
      expect(res.status, label).toBe(201);
      const parentId = parent === 'a' ? t.a.id : parent === 'b' ? t.b.id : null;
      expect({ parentId: res.body.parentId, position: res.body.position }, label).toEqual({ parentId, position });
      // No other project's position changes.
      const after = await placesOf();
      delete after[res.body.id];
      expect(after, label).toEqual(t.before);
    }
  });

  it('TREE-5.7: a create’s anchor or side that can’t be used is refused, and nothing is created', async () => {
    const { a, p, p1, n } = await refusalTree();
    const before = await placesOf();
    const refusedForAnchor: [string, Record<string, unknown>][] = [
      ['under P, an id that is no project', { parentId: p.id, anchorId: 'does-not-exist' }],
      ['under P, an empty string', { parentId: p.id, anchorId: '' }],
      ['under P, A, not among P’s children', { parentId: p.id, anchorId: a.id }],
      ['top level, P1', { parentId: null, anchorId: p1.id }],
      ['top level, N, with no position', { anchorId: n.id }],
    ];
    for (const [label, body] of refusedForAnchor) {
      for (const side of ['before', 'after']) {
        const res = await postProject({ name: 'New', ...body, side });
        expect(res.status, `${label}, ${side}`).toBe(400);
        expect(res.body.error, `${label}, ${side}`).toMatch(/anchorId/);
      }
    }

    const noSide = await postProject({ name: 'New', parentId: p.id, anchorId: p1.id });
    expect(noSide.status).toBe(400);
    for (const body of [{ side: 'middle' }, { parentId: p.id, anchorId: p1.id, side: 'middle' }]) {
      const res = await postProject({ name: 'New', ...body });
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error, JSON.stringify(body)).toMatch(/\bside\b/);
    }
    expect(await placesOf()).toEqual(before);
  });
});

describe('a move and its placement', () => {
  it('TREE-6.9: with no placement named, a move to a new parent appends, and one naming only its current parent keeps the project’s place', async () => {
    let t = await abc();
    expect((await moveProject(t.x.id, { parentId: null })).status).toBe(200);
    expect(await placeOf(t.x.id)).toEqual({ parentId: null, position: 4 });

    t = await abc();
    expect((await moveProject(t.x.id, { parentId: t.q.id })).status).toBe(200);
    expect(await placeOf(t.x.id)).toEqual({ parentId: t.q.id, position: 1 });

    t = await abc();
    let before = await placesOf();
    expect((await moveProject(t.b.id, { parentId: null })).status).toBe(200);
    expect(await placesOf()).toEqual(before);
    expect(await placeOf(t.b.id)).toEqual({ parentId: null, position: 2 });

    t = await abc();
    before = await placesOf();
    expect((await moveProject(t.x.id, { parentId: t.a.id })).status).toBe(200);
    expect(await placesOf()).toEqual(before);
  });

  it('TREE-6.10: a move with a side alone places the project first or last among its siblings', async () => {
    const cases: [string, (t: Awaited<ReturnType<typeof abc>>) => [string, Record<string, unknown>], number][] = [
      ['B after alone', t => [t.b.id, { side: 'after' }], 4],
      ['B before alone', t => [t.b.id, { side: 'before' }], 0.5],
      ['B with a null anchor, after', t => [t.b.id, { anchorId: null, side: 'after' }], 4],
      // C's own place isn't counted, so it lands after B.
      ['C after alone', t => [t.c.id, { side: 'after' }], 3],
      ['X to the top level, before alone', t => [t.x.id, { parentId: null, side: 'before' }], 0.5],
    ];
    for (const [label, move, position] of cases) {
      const t = await abc();
      const [id, body] = move(t);
      expect((await moveProject(id, body)).status, label).toBe(200);
      expect(await placeOf(id), label).toEqual({ parentId: null, position });
    }
  });

  it('TREE-6.11: a move names a parent, a placement or both, and one that names neither is refused', async () => {
    const a = await createProject({ name: 'A' });
    const x = await createProject({ name: 'X' });
    const q = await createProject({ name: 'Q' });
    await createProject({ name: 'Q1', parentId: q.id });
    const before = await placesOf();

    const namesNeither = [
      {},
      { anchorId: null },
      { side: null },
      { prevId: a.id },
      { nextId: 'does-not-exist' },
      { nextId: '' },
    ];
    for (const body of namesNeither) {
      const res = await moveProject(x.id, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      for (const field of ['parentId', 'anchorId', 'side']) {
        expect(res.body.error, `${JSON.stringify(body)} names ${field}`).toContain(field);
      }
      expect(await placesOf(), JSON.stringify(body)).toEqual(before);
    }

    // A field the move doesn't read changes nothing beside one it does.
    const res = await moveProject(x.id, { parentId: q.id, prevId: a.id, nextId: 'does-not-exist' });
    expect(res.status).toBe(200);
    expect(await placeOf(x.id)).toEqual({ parentId: q.id, position: 2 });
  });

  it('TREE-6.12: an anchor the move can’t use is refused, and nothing changes', async () => {
    const { a, x, p, p1, n } = await refusalTree();
    const before = await placesOf();
    const refused: [string, Record<string, unknown>][] = [
      ['under P, an id that is no project', { parentId: p.id, anchorId: 'does-not-exist' }],
      ['under P, A, a sibling in X’s current group but not the resulting one', { parentId: p.id, anchorId: a.id }],
      ['to the top level, P1', { parentId: null, anchorId: p1.id }],
      ['to the top level, N, with no position', { parentId: null, anchorId: n.id }],
      // N has no position and isn't among P's children: which fault the message describes is open.
      ['under P, N, with two faults', { parentId: p.id, anchorId: n.id }],
    ];
    for (const [label, body] of refused) {
      for (const side of ['before', 'after']) {
        const res = await moveProject(x.id, { ...body, side });
        expect(res.status, `${label}, ${side}`).toBe(400);
        expect(res.body.error, `${label}, ${side}`).toMatch(/anchorId/);
        expect(await placesOf(), `${label}, ${side}`).toEqual(before);
      }
    }
  });

  it('TREE-6.13: a move naming the project itself as its anchor is refused', async () => {
    await createProject({ name: 'A' });
    const x = await createProject({ name: 'X' });
    const before = await placesOf();

    for (const side of ['before', 'after']) {
      const res = await moveProject(x.id, { anchorId: x.id, side });
      expect(res.status, side).toBe(400);
      expect(res.body.error, side).toMatch(/anchorId/);
      expect(res.body.error, side).toMatch(/itself/i);
    }
    expect(await placesOf()).toEqual(before);
  });

  it('TREE-6.14: an anchor given as an empty string names no project, and is refused', async () => {
    const { x, p } = await refusalTree();
    const before = await placesOf();

    for (const side of ['before', 'after']) {
      const res = await moveProject(x.id, { parentId: p.id, anchorId: '', side });
      expect(res.status, side).toBe(400);
      expect(res.body.error, side).toMatch(/anchorId/);
      expect(await placesOf(), side).toEqual(before);
    }
  });

  it('TREE-6.15: a move can’t name a position', async () => {
    const x = await createProject({ name: 'X' });
    const a = await createProject({ name: 'A' });
    setProjectPosition(x.id, 2.0);
    setProjectPosition(a.id, 4.0);

    for (const body of [
      { position: 3.0 },
      { position: 3.0, anchorId: a.id, side: 'after' },
      { position: 3.0, parentId: null },
    ]) {
      const res = await moveProject(x.id, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error, JSON.stringify(body)).toMatch(/anchorId and side/);
    }
    expect((await placeOf(x.id)).position).toBe(2.0);
  });

  it('TREE-6.16: a move naming an anchor with no side, or a side that’s neither before nor after, is refused', async () => {
    const a = await createProject({ name: 'A' });
    const x = await createProject({ name: 'X' });
    const p = await createProject({ name: 'P' });
    const p1 = await createProject({ name: 'P1', parentId: p.id });
    const before = await placesOf();

    for (const body of [{ anchorId: a.id }, { parentId: p.id, anchorId: p1.id }]) {
      const res = await moveProject(x.id, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
    }
    for (const body of [{ side: 'middle' }, { anchorId: a.id, side: 'middle' }]) {
      const res = await moveProject(x.id, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error, JSON.stringify(body)).toMatch(/\bside\b/);
    }
    expect(await placesOf()).toEqual(before);
  });
});
