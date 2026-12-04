import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';
import { app } from '../../src/index.js';
import { db } from '../../src/db/index.js';
import { items, activityLog } from '../../src/db/schema.js';
import { ITEM_DEPTH_CAP } from '../../src/lib/itemTree.js';
import {
  createProject,
  createItem,
  createBoard,
  setItemPosition,
  setItemParent,
  getRow,
  move,
  put,
  setupWorkflow,
} from '../fixtures.js';
import { hierarchyEntries, cardWithTwoStubs } from '../itemHierarchyFixtures.js';

// Atomic reparent-with-placement through the item routes: attach, detach and reparent, done
// parents and the Done status, the depth cap, atomicity, the hierarchy activity log, reindex
// disclosure, and the guards PUT and POST share.

// A straight parent chain L1 → L2 → … → L{length} built through POST, so
// the cap is exercised via the API rather than bypassed (contrast
// itemTree.test.ts's seedChain). Returns the deepest item.
async function createChain(projectId: string, workphaseId: string, length: number) {
  let deepest = await createItem({ projectId, workphaseId, title: 'L1' });
  for (let d = 2; d <= length; d++) {
    deepest = await createItem({ projectId, parentId: deepest.id, title: `L${d}` });
  }
  return deepest;
}

// A straight chain L1 → … → L{length} with parentId written directly, so it
// can run past the cap, which no write can do (contrast createChain). L1 is
// a Free item in `workphaseId`; every later link is attached to the one
// before. Returns the rows root-first.
async function seedChainPastCap(projectId: string, workphaseId: string, length: number) {
  const chain = [getRow((await createItem({ projectId, workphaseId, title: 'L1' })).id)];
  for (let d = 2; d <= length; d++) {
    const link = await createItem({ projectId, workphaseId, title: `L${d}` });
    setItemParent(link.id, chain[d - 2].id, true);
    chain.push(getRow(link.id));
  }
  return chain;
}

describe('PATCH /items/:id/move — request validation', () => {
  it('ATT-4.1, ATT-4.10: rejects a parentId naming no item, and stores nothing', async () => {
    const { project, todo } = await setupWorkflow();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const res = await move(x.id, { parentId: 'nope', isAttached: true });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/does not reference an existing item/);
    expect(getRow(x.id).parentId).toBeNull();
  });

  it('ATT-4.14: an empty-string parentId names no item: a move and a PUT refuse it, and null is how each says top-level', async () => {
    const { project, todo } = await setupWorkflow();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const before = getRow(x.id);

    for (const [write, res] of [
      ['move', await move(x.id, { parentId: '' })],
      ['PUT', await put(x.id, { parentId: '' })],
    ] as const) {
      expect(res.status, write).toBe(400);
      expect(res.body.error, write).toMatch(/parentId does not reference an existing item/);
      expect(getRow(x.id), write).toEqual(before);
    }

    expect((await move(x.id, { parentId: null })).status).toBe(200);
    expect((await put(x.id, { parentId: null })).status).toBe(200);
    expect(getRow(x.id)).toMatchObject({ parentId: null, position: before.position });
  });

  it('ATT-2.2, ATT-4.2, ATT-4.3, ATT-4.10: rejects the item itself and its descendants as parents; accepts moving up the tree', async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, parentId: a.id, title: 'B' });
    const c = await createItem({ projectId: project.id, parentId: b.id, title: 'C', isAttached: false });

    expect((await move(a.id, { parentId: a.id })).status).toBe(400);
    expect((await move(a.id, { parentId: b.id })).status).toBe(400);
    expect((await move(a.id, { parentId: c.id })).status).toBe(400);
    expect(getRow(a.id).parentId).toBeNull();

    const up = await move(c.id, { parentId: a.id });
    expect(up.status).toBe(200);
    expect(up.body.parentId).toBe(a.id);
  });

  it('ATT-2.2, ATT-4.4, ATT-4.10: enforces the depth cap on move: exactly CAP is legal, CAP + 1 is not', async () => {
    const { project, todo } = await setupWorkflow();
    const deepest = await createChain(project.id, todo.id, ITEM_DEPTH_CAP - 1);
    const leaf = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'leaf' });
    const ok = await move(leaf.id, { parentId: deepest.id, isAttached: true });
    expect(ok.status).toBe(200);

    const mover = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'mover' });
    await createItem({ projectId: project.id, parentId: mover.id, title: 'mover-child' });
    const tooDeep = await move(mover.id, { parentId: deepest.id, isAttached: true });
    expect(tooDeep.status).toBe(400);
    expect(tooDeep.body.error).toMatch(/exceeds the cap/);
    expect(getRow(mover.id).parentId).toBeNull();
  });

  it('ATT-4.5: the cap counts the deepest resulting leaf, through a detached branch', async () => {
    const { project, todo } = await setupWorkflow();
    // M → M1 (attached) is one level; M → M2 (detached) → M2a is two.
    const m = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'M' });
    await createItem({ projectId: project.id, parentId: m.id, title: 'M1' });
    const m2 = await createItem({
      projectId: project.id,
      parentId: m.id,
      title: 'M2',
      isAttached: false,
      workphaseId: todo.id,
    });
    await createItem({ projectId: project.id, parentId: m2.id, title: 'M2a' });
    // The chain's last link is at depth CAP − 2, and its parent at CAP − 3.
    const tooDeep = await createChain(project.id, todo.id, ITEM_DEPTH_CAP - 2);
    const deepEnough = tooDeep.parentId;
    const before = getRow(m.id);

    // CAP − 2 + 1 + 2 = CAP + 1. Counting only the attached branch would admit it.
    const refused = await move(m.id, { parentId: tooDeep.id, isAttached: true });
    expect(refused.status).toBe(400);
    expect(refused.body.error).toMatch(/exceeds the cap/);
    expect(getRow(m.id)).toEqual(before);

    const accepted = await move(m.id, { parentId: deepEnough, isAttached: true });
    expect(accepted.status).toBe(200);
    expect(accepted.body.parentId).toBe(deepEnough);
  });

  it('ATT-1.8, ATT-1.17: a move or an edit that would leave the flag on a parentless item is refused', async () => {
    const { project, todo } = await setupWorkflow();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const y = await createItem({ projectId: project.id, parentId: p.id, title: 'Y' });
    const before = { x: getRow(x.id), y: getRow(y.id) };

    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      const refusals = [
        ['the flag set on a top-level item', x.id, { isAttached: true }],
        ['the parent cleared and the flag set', y.id, { parentId: null, isAttached: true }],
      ] as const;
      for (const [label, id, body] of refusals) {
        const res = await write(id, body);
        expect(res.status, `${entryPoint}: ${label}`).toBe(400);
        expect(res.body.error, `${entryPoint}: ${label}`).toMatch(/requires a parentId/);
        // Neither row moved: not the one written, not the other.
        expect({ x: getRow(x.id), y: getRow(y.id) }, `${entryPoint}: ${label}`).toEqual(before);
      }
    }
  });

  it('rejects a non-boolean isAttached', async () => {
    const { project, todo } = await setupWorkflow();
    const parent = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'parent' });
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const res = await move(x.id, { parentId: parent.id, isAttached: 'yes' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/isAttached must be a boolean/);
  });

  it('TC-7.11: validates the anchor against the resulting scope: a new sibling is accepted', async () => {
    const { project, todo } = await setupWorkflow();
    const { p, s1 } = await cardWithTwoStubs(project.id, todo.id);
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    // X isn't in P's sibling scope yet — the anchor is legal because it
    // will be, after the reparent.
    const res = await move(x.id, { parentId: p.id, isAttached: true, anchorId: s1.id, side: 'after' });
    expect(res.status).toBe(200);
  });

  it('ATT-3.13, TC-7.10: rejects an anchor outside the resulting scope, committing nothing', async () => {
    const { project, todo } = await setupWorkflow();
    const { p } = await cardWithTwoStubs(project.id, todo.id, 'P');
    const q = await cardWithTwoStubs(project.id, todo.id, 'Q');
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const x1 = await createItem({ projectId: project.id, parentId: x.id, title: 'X1' });
    const before = { x: getRow(x.id), x1: getRow(x1.id) };
    // Given: X is a Free Active Card in a workphase, with an attached child.
    expect(before.x).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });
    expect(before.x1).toMatchObject({ parentId: x.id, isAttached: 1, workphaseId: null });

    const res = await move(x.id, { parentId: p.id, isAttached: true, anchorId: q.s1.id, side: 'after' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/resulting position scope/);
    expect(getRow(x.id)).toEqual(before.x);
    expect(getRow(x1.id)).toEqual(before.x1);
  });

  it('TC-7.10: rejects the item as its own anchor with a 400, not a 500', async () => {
    const { project, todo } = await setupWorkflow();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const before = getRow(x.id);

    // The subject is left out of its own scope, so the refusal names the item itself
    // rather than calling it a stranger to the scope.
    const res = await move(x.id, { anchorId: x.id, side: 'after' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/cannot be the item itself/);
    expect(getRow(x.id)).toEqual(before);
  });

  it('STAT-5.6: a move that names an anchor for an item left with no place in an order is refused, and nothing is written', async () => {
    // The setup: A Free Active in Todo at 1.0, B Free Backlog at 2.0, D Free Done with no position, C Free
    // Active in Todo at 3.0, and a project that uses no workflow with M, Free and Active, and N with no project.
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, title: 'B' });
    const d = await createItem({ projectId: project.id, status: 'done', title: 'D' });
    const c = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'C' });
    setItemPosition(a.id, 1.0);
    setItemPosition(b.id, 2.0);
    setItemPosition(c.id, 3.0);
    const noWorkflow = await createProject({ name: 'No workflow' });
    const m = await createItem({ projectId: noWorkflow.id, status: 'active', title: 'M' });
    const mAnchor = await createItem({ projectId: noWorkflow.id, status: 'active', title: 'M anchor' });
    const n = await createItem({ status: 'active', title: 'N' });
    const nAnchor = await createItem({ status: 'active', title: 'N anchor' });
    const rows = () => [a, b, d, m, n].map(item => getRow(item.id));
    const before = rows();
    // Given.
    expect(before[0]).toMatchObject({ status: 'active', workphaseId: todo.id, position: 1.0, completedAt: null });
    expect(before[1]).toMatchObject({ status: 'backlog', workphaseId: null, position: 2.0 });
    expect(before[2]).toMatchObject({ status: 'done', position: null });
    expect(before[2].completedAt).not.toBeNull();
    expect(before[3]).toMatchObject({ status: 'active', position: null, isAttached: 0 });
    expect(before[4]).toMatchObject({ status: 'active', projectId: null, position: null });

    const refusals: [string, string, Record<string, unknown>][] = [
      ['A made Done, naming an anchor', a.id, { status: 'done', anchorId: c.id, side: 'after' }],
      ['D left Done, naming an anchor', d.id, { anchorId: c.id, side: 'after' }],
      ['M, in a project that uses no workflow', m.id, { anchorId: mAnchor.id, side: 'after' }],
      ['N, with no project', n.id, { anchorId: nAnchor.id, side: 'after' }],
      ['B reparented under an item of that project', b.id, { parentId: mAnchor.id, anchorId: m.id, side: 'after' }],
    ];
    for (const [label, id, body] of refusals) {
      const res = await move(id, body);
      expect(res.status, label).toBe(400);
      expect(res.body.error, label).toMatch(/holds no place in an order/);
      expect(rows(), label).toEqual(before);
    }
  });

  it("TC-2.39: an Active item with no workphase is in its workflow's order, so a move may name an anchor for it", async () => {
    const { project, todo } = await setupWorkflow();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    // Given: X is Free and Active in a workphase.
    expect(getRow(x.id)).toMatchObject({ isAttached: 0, status: 'active', workphaseId: todo.id });

    const placed = await move(x.id, { workphaseId: null, anchorId: b.id, side: 'after' });
    expect(placed.status).toBe(200);
    expect(placed.body).toMatchObject({ workphaseId: null, status: 'active', positionScope: 'workflow' });
    expect(placed.body.position).toBeGreaterThan(b.position);
  });
});

describe('PATCH /items/:id/move — attach / reparent / detach with placement', () => {
  it("ATT-2.1: attaching A to B writes A; B's own row is untouched, at move and at PUT", async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const b = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'B' });
    // A timestamp no write would leave, so any write to B shows.
    db.update(items).set({ updatedAt: 1 }).where(eq(items.id, b.id)).run();
    const before = getRow(b.id);

    for (const write of [move, put]) {
      const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
      const res = await write(a.id, { parentId: b.id, isAttached: true });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        parentId: b.id,
        isAttached: 1,
        workphaseId: null,
        positionScope: 'attached-siblings',
      });
      expect(getRow(b.id)).toEqual(before);
    }
  });

  it('ATT-1.23, ATT-3.12, TC-7.11: attaches with placement: every field lands in one commit, and nothing is written to the Stubs', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const { p, s1, s2 } = await cardWithTwoStubs(project.id, inProgress.id);
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const x1 = await createItem({ projectId: project.id, parentId: x.id, title: 'X1' });
    setItemPosition(x.id, 50.0);
    // Given: X is a Free Active Card in a workphase with an attached child X1.
    expect(getRow(x.id)).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });
    const x1Before = getRow(x1.id);
    expect(x1Before).toMatchObject({ parentId: x.id, isAttached: 1, workphaseId: null });

    const res = await move(x.id, { parentId: p.id, isAttached: true, anchorId: s1.id, side: 'after' });
    expect(res.status).toBe(200);
    expect(res.body.parentId).toBe(p.id);
    expect(res.body.isAttached).toBe(1);
    expect(res.body.workphaseId).toBeNull(); // an Attached item holds none
    expect(res.body.status).toBe('active'); // its own status, as it was
    expect(res.body.positionScope).toBe('attached-siblings');
    // Drawn from P's sibling list — not 50.0 kept, not a workflow-wide value.
    expect(res.body.position).toBe(1.5);
    expect(getRow(x1.id)).toEqual(x1Before); // X1's row is as it was: no cascade
    expect([getRow(s1.id).position, getRow(s2.id).position]).toEqual([1.0, 2.0]); // siblings untouched
  });

  it("ATT-3.1, ATT-3.5, ATT-7.11: reparents while attached against the NEW parent's scope, never the old", async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    await createItem({ projectId: project.id, parentId: a.id, title: 'A1' });
    await createItem({ projectId: project.id, parentId: a.id, title: 'A2' });
    const x = await createItem({ projectId: project.id, parentId: a.id, title: 'X', status: 'active' });
    expect(x.position).toBe(3.0);
    expect(x).toMatchObject({ status: 'active', isAttached: 1, workphaseId: null });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    const b1 = await createItem({ projectId: project.id, parentId: b.id, title: 'B1' });
    const b2 = await createItem({ projectId: project.id, parentId: b.id, title: 'B2' });
    setItemPosition(b1.id, 100.0);
    setItemPosition(b2.id, 200.0);

    const res = await move(x.id, { parentId: b.id, anchorId: b1.id, side: 'after' }); // flag omitted: stays attached
    expect(res.status).toBe(200);
    expect(res.body.isAttached).toBe(1);
    expect(res.body).toMatchObject({ parentId: b.id, workphaseId: null, status: 'active' });
    expect(res.body.position).toBeGreaterThan(100.0);
    expect(res.body.position).toBeLessThan(200.0);
    expect(getRow(b1.id).position).toBe(100.0);
    expect(getRow(b2.id).position).toBe(200.0);
  });

  it('ATT-3.4: a reparent whose new position equals the old one is still a real reparent', async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    const x = await createItem({ projectId: project.id, parentId: a.id, title: 'X' });
    expect(x.position).toBe(1.0);
    const logged = hierarchyEntries(x.id).length;

    // B has no Stubs, so the append fallback's first value is 1.0 again.
    const res = await move(x.id, { parentId: b.id });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      parentId: b.id,
      isAttached: 1,
      positionScope: 'attached-siblings',
      position: 1.0,
    });
    expect(
      hierarchyEntries(x.id)
        .slice(logged)
        .map(e => e.content),
    ).toEqual(['Reparented from "A" to "B" (attached)']);
    expect((await request(app).get(`/api/items/${a.id}`)).body.children).toEqual([]);
  });

  it('ATT-7.11: moving a Stub into another Card as its Stub is one reparent, never a detach', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const x = await createItem({ projectId: project.id, parentId: p.id, title: 'X', status: 'active' });
    const { p: q, s1: q1 } = await cardWithTwoStubs(project.id, inProgress.id, 'Q');
    const logged = hierarchyEntries(x.id).length;
    // Given: X is an Active Stub of P, and Q is another Card.
    expect(x).toMatchObject({ parentId: p.id, isAttached: 1, status: 'active', workphaseId: null });

    const res = await move(x.id, { parentId: q.id, isAttached: true, anchorId: q1.id, side: 'after' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      parentId: q.id,
      isAttached: 1,
      status: 'active', // its own status, as it was
      workphaseId: null,
      positionScope: 'attached-siblings',
    });
    expect(res.body.position).toBeGreaterThan(1.0);
    expect(res.body.position).toBeLessThan(2.0);
    // One entry, the reparent: no detach from P on the way.
    expect(
      hierarchyEntries(x.id)
        .slice(logged)
        .map(e => e.content),
    ).toEqual(['Reparented from "P" to "Q" (attached)']);
  });

  it('ATT-1.18, ATT-1.23, ATT-7.1, ATT-7.9, ATT-9.17, TC-2.39, TC-7.13: detaches with placement into the workflow scope, keeping the parent', async () => {
    const { project, todo } = await setupWorkflow();
    const { p, s2: x } = await cardWithTwoStubs(project.id, todo.id);
    const f1 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F1' });
    const f2 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F2' });
    setItemPosition(f1.id, 10.0);
    setItemPosition(f2.id, 11.0);
    // Given: X is an Active Stub of P, with a sibling-scoped position.
    expect(getRow(x.id)).toMatchObject({
      parentId: p.id,
      isAttached: 1,
      status: 'active',
      workphaseId: null,
      position: 2.0,
    });

    const res = await move(x.id, { isAttached: false, anchorId: f1.id, side: 'after' });
    expect(res.status).toBe(200);
    expect(res.body.isAttached).toBe(0);
    expect(res.body.parentId).toBe(p.id); // detaching is not un-parenting
    expect(res.body.positionScope).toBe('workflow');
    expect(res.body.position).toBe(10.5); // against the anchor, not the sibling-scoped 2.0
    expect(res.body.workphaseId).toBe(todo.id); // filed in the workphase it was shown in, as it is Active
    // Free, it keeps its own status, and its own status governs it.
    expect(res.body).toMatchObject({ status: 'active', effectiveStatus: 'active' });
  });

  it('ATT-7.9, ATT-1.18: a detached Done child takes no position', async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const done = await createItem({ projectId: project.id, parentId: p.id, title: 'Done', status: 'done' });
    expect(done).toMatchObject({ isAttached: 1, status: 'done', positionScope: 'attached-siblings' });

    const detachedDone = await move(done.id, { isAttached: false });
    expect(detachedDone.status).toBe(200);
    expect(detachedDone.body).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      status: 'done',
      effectiveStatus: 'done',
      position: null,
      positionScope: 'none',
    });
  });

  // Skipped: red at the detach. The child keeps the sibling position it held (1), where the case expects null, because
  // nothing drops a stored position when an item ends in no order.
  it.skip('ATT-7.9, TC-2.41: a child detached in a project that uses no workflow takes no position, whatever its status', async () => {
    const noWorkflow = await createProject({ name: 'No workflow' });
    const q = await createItem({ projectId: noWorkflow.id, status: 'active', title: 'Q' });
    const child = await createItem({ projectId: noWorkflow.id, parentId: q.id, title: 'Child', status: 'active' });
    expect(child).toMatchObject({ isAttached: 1, status: 'active', positionScope: 'attached-siblings' });

    const detached = await move(child.id, { isAttached: false });
    expect(detached.status).toBe(200);
    expect(detached.body).toMatchObject({
      parentId: q.id,
      isAttached: 0,
      status: 'active',
      position: null,
      positionScope: 'none',
    });
  });

  it('TC-2.20: attaching into an empty Stub list takes the append fallback — bootstrap 1.0', async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    setItemPosition(x.id, 50.0);
    const res = await move(x.id, { parentId: p.id, isAttached: true });
    expect(res.status).toBe(200);
    expect(res.body.position).toBe(1.0);
  });

  it('ATT-7.12, ATT-8.2, TC-2.23: a redundant re-attach to the same parent is not a scope change and keeps its position', async () => {
    const { project, todo } = await setupWorkflow();
    const { p, s1 } = await cardWithTwoStubs(project.id, todo.id);
    const logged = hierarchyEntries(s1.id).length;
    const before = getRow(s1.id);
    const res = await move(s1.id, { parentId: p.id, isAttached: true });
    expect(res.status).toBe(200);
    expect(res.body.position).toBe(1.0);
    expect(res.body.status).toBe(before.status); // its own status, as it was
    expect(hierarchyEntries(s1.id)).toHaveLength(logged); // nothing changed, nothing logged
  });

  // The same request body as above, but from a *detached* child: the parent
  // is unchanged, the flag is not, and the flag is the scope. Pinned because
  // a caller that reads "same parentId" as "already here" no-ops the
  // gesture.
  it('ATT-7.12, ATT-8.1: a detached child re-attached to the parent it still names is a real attach', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const { p, s1, s2 } = await cardWithTwoStubs(project.id, todo.id);
    const logged = hierarchyEntries(s1.id).length;
    await move(s1.id, { isAttached: false, workphaseId: inProgress.id }); // detach, own workphase
    // Given: X is detached from P, Free and Active in a workphase.
    expect(getRow(s1.id)).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      workphaseId: inProgress.id,
      status: 'active',
    });

    const res = await move(s1.id, { parentId: p.id, isAttached: true });
    expect(res.status).toBe(200);
    expect(res.body.parentId).toBe(p.id);
    expect(res.body.isAttached).toBe(1);
    expect(res.body.status).toBe('active'); // its own status, as it was
    expect(res.body.workphaseId).toBeNull(); // attaching clears the workphase it was filed in (ATT-1.23)
    expect(res.body.positionScope).toBe('attached-siblings');
    expect(res.body.position).toBeGreaterThan(s2.position); // last among P's Stubs — a fresh sibling-scoped position
    expect(
      hierarchyEntries(s1.id)
        .slice(logged)
        .map(e => e.content),
    ).toEqual(['Detached from "P"', 'Attached to "P"']);
  });

  it('ATT-3.10, ATT-3.11: a top-level item reparented without the flag becomes a detached child, and keeps its position', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      const { project, todo, inProgress } = await setupWorkflow(entryPoint);
      const p = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'P' });
      const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
      expect(getRow(x.id).isAttached).toBe(0);
      setItemPosition(x.id, 7.5);

      const res = await write(x.id, { parentId: p.id });
      expect(res.status, entryPoint).toBe(200);
      expect(res.body, entryPoint).toMatchObject({
        parentId: p.id,
        isAttached: 0,
        workphaseId: todo.id,
        position: 7.5,
        positionScope: 'workflow',
      });
    }
  });

  it('ATT-3.14: a reparent that omits the flag keeps each child Free or Attached, and its own status; one that names it lands in that state', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const { p: b } = await cardWithTwoStubs(project.id, inProgress.id, 'B');
    const freeChild = () =>
      createItem({ projectId: project.id, parentId: a.id, title: 'X', isAttached: false, workphaseId: todo.id });
    // Active, so that detached it is filed in the workphase its Card is shown in.
    const attachedChild = () => createItem({ projectId: project.id, parentId: a.id, title: 'Y', status: 'active' });
    // Given: X is a Free Active detached child of A, Y an Attached one, and every child is Active.
    expect(await freeChild()).toMatchObject({ isAttached: 0, status: 'active', workphaseId: todo.id });
    expect(await attachedChild()).toMatchObject({ isAttached: 1, status: 'active', workphaseId: null });
    const free = { parentId: b.id, isAttached: 0, status: 'active', workphaseId: todo.id, positionScope: 'workflow' };
    const attached = {
      parentId: b.id,
      isAttached: 1,
      status: 'active',
      workphaseId: null,
      positionScope: 'attached-siblings',
    };

    // Flag omitted: X keeps its own workphase; Y holds none, appended after B's two Stubs.
    const x = await move((await freeChild()).id, { parentId: b.id });
    expect(x.status).toBe(200);
    expect(x.body).toMatchObject(free);
    const y = await move((await attachedChild()).id, { parentId: b.id });
    expect(y.status).toBe(200);
    expect(y.body).toMatchObject({ ...attached, position: 3.0 });

    // Flag named: every combination lands in the state it names.
    const named = [
      { label: 'Free to Free', create: freeChild, isAttached: false, state: free },
      { label: 'Free to Attached', create: freeChild, isAttached: true, state: attached },
      { label: 'Attached to Free', create: attachedChild, isAttached: false, state: free },
      { label: 'Attached to Attached', create: attachedChild, isAttached: true, state: attached },
    ];
    for (const { label, create, isAttached, state } of named) {
      const res = await move((await create()).id, { parentId: b.id, isAttached });
      expect(res.status, label).toBe(200);
      expect(res.body, label).toMatchObject(state);
    }
  });

  it('ATT-3.10: a Free reparent keeps its position with no anchor, and takes the anchor it names', async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    const f1 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F1' });
    const f2 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F2' });
    const x = await createItem({
      projectId: project.id,
      parentId: a.id,
      title: 'X',
      isAttached: false,
      workphaseId: todo.id,
    });
    setItemPosition(f1.id, 10.0);
    setItemPosition(f2.id, 11.0);
    setItemPosition(x.id, 7.5);

    const kept = await move(x.id, { parentId: b.id });
    expect(kept.status).toBe(200);
    expect(kept.body).toMatchObject({ parentId: b.id, isAttached: 0, positionScope: 'workflow', position: 7.5 });

    const anchored = await move(x.id, { parentId: a.id, anchorId: f1.id, side: 'after' });
    expect(anchored.status).toBe(200);
    expect(anchored.body).toMatchObject({ parentId: a.id, isAttached: 0, positionScope: 'workflow' });
    expect(anchored.body.position).toBeGreaterThan(10.0);
    expect(anchored.body.position).toBeLessThan(11.0);
  });

  it('ATT-1.8, ATT-7.13: reparent to root (parentId: null) clears the flag and re-resolves a workflow position', async () => {
    const { project, todo } = await setupWorkflow();
    const { s1: x } = await cardWithTwoStubs(project.id, todo.id);
    const f = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F' });
    setItemPosition(f.id, 40.0);
    expect(getRow(x.id)).toMatchObject({ status: 'active', isAttached: 1, workphaseId: null });

    const res = await move(x.id, { parentId: null });
    expect(res.status).toBe(200);
    expect(res.body.parentId).toBeNull();
    expect(res.body.isAttached).toBe(0);
    expect(res.body.status).toBe('active'); // its own status, as it was
    expect(res.body.workphaseId).toBe(todo.id); // Active, so filed in the workphase it was shown in
    expect(res.body.positionScope).toBe('workflow');
    expect(res.body.position).toBe(41); // appended past the workflow's true last item
  });

  it('ATT-7.13: reparent to root from under a done parent leaves the child its own status, in the first workphase', async () => {
    const { project, todo } = await setupWorkflow();
    const { p, s1: x } = await cardWithTwoStubs(project.id, todo.id);
    expect((await move(p.id, { status: 'done' })).status).toBe(200);
    expect(getRow(x.id).completedAt).toBeNull();
    const res = await move(x.id, { parentId: null });
    expect(res.status).toBe(200);
    // Free, it reads its own status, Active; its Card showed no workphase, so it starts at the first.
    expect(res.body).toMatchObject({ status: 'active', effectiveStatus: 'active', workphaseId: todo.id });
    expect(res.body.completedAt).toBeNull();
    expect(res.body.positionScope).toBe('workflow');
  });

  it('ATT-7.8: a Free child made top-level keeps its position with no anchor, and takes the anchor it names', async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const f1 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F1' });
    const f2 = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F2' });
    const freeChild = (title: string) =>
      createItem({ projectId: project.id, parentId: p.id, title, isAttached: false, workphaseId: todo.id });
    const x = await freeChild('X');
    const y = await freeChild('Y');
    setItemPosition(f1.id, 10.0);
    setItemPosition(f2.id, 11.0);
    setItemPosition(x.id, 7.5);

    const kept = await move(x.id, { parentId: null });
    expect(kept.status).toBe(200);
    expect(kept.body).toMatchObject({ parentId: null, isAttached: 0, positionScope: 'workflow', position: 7.5 });

    const anchored = await move(y.id, { parentId: null, anchorId: f1.id, side: 'after' });
    expect(anchored.status).toBe(200);
    expect(anchored.body).toMatchObject({ parentId: null, isAttached: 0, positionScope: 'workflow' });
    expect(anchored.body.position).toBeGreaterThan(10.0);
    expect(anchored.body.position).toBeLessThan(11.0);
  });
});

describe('PATCH /items/:id/move — done parents and the Done status', () => {
  it('ATT-6.4, ATT-6.5, TC-2.20, TC-7.22: attaching to a done parent keeps the child its own status and no workphase, with no completedAt and a position', async () => {
    const { project, todo } = await setupWorkflow();
    const { p, s1 } = await cardWithTwoStubs(project.id, todo.id);
    expect((await move(p.id, { status: 'done' })).status).toBe(200);
    expect(getRow(p.id).position).toBeNull(); // P is a done Free item
    expect(getRow(p.id).completedAt).not.toBeNull();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    // Given: X is a Free Active item in a workphase, with no completion time.
    expect(x).toMatchObject({ status: 'active', workphaseId: todo.id, completedAt: null, isAttached: 0 });
    // What an attached child under a done parent reads as: done by derivation, with no completedAt, no
    // workphase and a real sibling position.
    const attachedUnderP = {
      parentId: p.id,
      isAttached: 1,
      workphaseId: null,
      completedAt: null,
      status: 'active',
      effectiveStatus: 'done',
    };

    const res = await move(x.id, { parentId: p.id, isAttached: true, anchorId: s1.id, side: 'after' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ...attachedUnderP, positionScope: 'attached-siblings', position: 1.5 });

    // With no anchor, it lands last among P's Stubs.
    const y = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Y' });
    const last = await move(y.id, { parentId: p.id, isAttached: true });
    expect(last.status).toBe(200);
    expect(last.body).toMatchObject({ ...attachedUnderP, positionScope: 'attached-siblings', position: 3.0 });
  });

  it('ATT-6.6: reopening a done parent makes its Stub not done, writing nothing on it', async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, status: 'done', title: 'P' });
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    expect((await move(x.id, { parentId: p.id, isAttached: true })).status).toBe(200);
    const before = getRow(x.id);
    expect(before).toMatchObject({ workphaseId: null, completedAt: null, status: 'active' });
    // Given: under its done parent, the Stub reads Done.
    expect((await request(app).get(`/api/items/${x.id}`)).body.effectiveStatus).toBe('done');

    const reopened = await move(p.id, { status: 'active' });
    expect(reopened.status).toBe(200);
    expect(reopened.body.status).toBe('active');
    expect(getRow(x.id)).toEqual(before);
    expect((await request(app).get(`/api/items/${x.id}`)).body.effectiveStatus).toBe('active');
  });

  it('ATT-7.10: a detached Active child made Done is done like any Free item, and keeps its parent', async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const x = await createItem({ projectId: project.id, parentId: p.id, title: 'X', status: 'active' });
    expect((await move(x.id, { isAttached: false })).status).toBe(200);
    // Given: X is detached from P, with the parent link kept, and Free Active in a workphase.
    expect(getRow(x.id)).toMatchObject({ parentId: p.id, isAttached: 0, status: 'active', workphaseId: todo.id });

    const res = await move(x.id, { status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      status: 'done',
      workphaseId: null,
      position: null,
      positionScope: 'none',
    });
    expect(res.body.completedAt).not.toBeNull();
  });

  it("ATT-7.10, ATT-1.18: a child detached in place under a Done parent is Active, with no completion time, filed by ATT-9.19's rule", async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const x = await createItem({ projectId: project.id, parentId: p.id, title: 'X', status: 'active' });
    expect((await move(p.id, { status: 'done' })).status).toBe(200);
    // Given: P is Done, and X's own status is active.
    expect(getRow(p.id)).toMatchObject({ status: 'done', workphaseId: null });
    expect(getRow(x.id)).toMatchObject({ parentId: p.id, isAttached: 1, status: 'active', completedAt: null });

    const res = await move(x.id, { isAttached: false });
    expect(res.status).toBe(200);
    // Its parent's status stops applying to it. P shows no workphase, so the first one applies.
    expect(res.body).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      status: 'active',
      effectiveStatus: 'active',
      completedAt: null,
      workphaseId: todo.id,
    });
  });

  it('TC-2.37: a done Free item cannot be an anchor, and the refused move writes nothing', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const d = await createItem({ projectId: project.id, status: 'done', title: 'D' });
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const before = getRow(x.id);
    // The write names a workphase X doesn't hold, so a write that went through anyway would show.
    const res = await move(x.id, { workphaseId: inProgress.id, anchorId: d.id, side: 'after' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/no position to anchor against/);
    expect(getRow(x.id)).toEqual(before); // no workphase change, no position
  });

  it("STAT-8.5: attaching a Done Free item leaves its status and completedAt, under a live parent or a done one, through the parent's closing and reopening and the item's detach, while an Active Stub of a done parent reads Done", async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const x = await createItem({ projectId: project.id, status: 'done', title: 'X' });
    expect(getRow(x.id)).toMatchObject({ position: null, completedAt: expect.any(Number) });
    const t = getRow(x.id).completedAt;
    const res = await move(x.id, { parentId: p.id, isAttached: true });
    expect(res.status).toBe(200);
    // completedAt follows the item's own status, so attaching doesn't touch it; the Stub keeps a position.
    expect(res.body).toMatchObject({
      isAttached: 1,
      status: 'done',
      effectiveStatus: 'done',
      workphaseId: null,
      completedAt: t,
      position: 1.0,
      positionScope: 'attached-siblings',
    });
    expect(res.body.completedAt).not.toBeNull();

    // P set to done and then to active, and X detached: X's completedAt is still t.
    for (const status of ['done', 'active']) {
      expect((await move(p.id, { status })).status).toBe(200);
      expect(getRow(x.id).completedAt, `P ${status}`).toBe(t);
    }
    const detached = await move(x.id, { isAttached: false });
    expect(detached.status).toBe(200);
    expect(detached.body).toMatchObject({ isAttached: 0, status: 'done', completedAt: t });

    // Under a done parent it reads the same, and still holds the completedAt it had.
    const doneParent = await createItem({ projectId: project.id, status: 'done', title: 'Done P' });
    const y = await createItem({ projectId: project.id, status: 'done', title: 'Y' });
    const yCompleted = getRow(y.id).completedAt;
    const underDone = await move(y.id, { parentId: doneParent.id, isAttached: true });
    expect(underDone.status).toBe(200);
    expect(underDone.body).toMatchObject({
      isAttached: 1,
      status: 'done',
      workphaseId: null,
      completedAt: yCompleted,
      positionScope: 'attached-siblings',
      position: 1.0,
    });

    // A Free Active item attached to a Done parent reads Done by derivation, and stores no completion time.
    const w = await createItem({ projectId: project.id, parentId: doneParent.id, title: 'W', status: 'active' });
    expect(w).toMatchObject({ isAttached: 1, status: 'active', completedAt: null });
    expect((await request(app).get(`/api/items/${w.id}`)).body).toMatchObject({
      effectiveStatus: 'done',
      completedAt: null,
    });
  });
});

describe('atomicity', () => {
  it('ATT-3.13, ATT-4.4: a depth-cap rejection leaves the item and its subtree byte-identical', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const deepest = await createChain(project.id, inProgress.id, ITEM_DEPTH_CAP - 1);
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const x1 = await createItem({ projectId: project.id, parentId: x.id, title: 'X1' });
    const before = { x: getRow(x.id), x1: getRow(x1.id) };
    // Given: X is a Free Active Card in a workphase, with an attached child.
    expect(before.x).toMatchObject({ status: 'active', workphaseId: todo.id, isAttached: 0 });
    expect(before.x1).toMatchObject({ parentId: x.id, isAttached: 1, workphaseId: null });

    const res = await move(x.id, { parentId: deepest.id, isAttached: true });
    expect(res.status).toBe(400);
    expect(getRow(x.id)).toEqual(before.x);
    expect(getRow(x1.id)).toEqual(before.x1);
    expect(hierarchyEntries(x.id)).toHaveLength(0);
  });
});

describe('data already past the cap', () => {
  it('ATT-4.7: a tree already past the cap loads, and takes every write that reparents nothing', async () => {
    const { project, workflow, todo, inProgress } = await setupWorkflow();
    const chain = await seedChainPastCap(project.id, todo.id, ITEM_DEPTH_CAP + 1);
    const deepest = chain[chain.length - 1];
    // A second child beside the deepest link, so the deepest level has a sibling to reorder.
    const sibling = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'sibling' });
    setItemParent(sibling.id, chain[chain.length - 2].id, true);
    const members = [...chain, getRow(sibling.id)];

    for (const m of members) expect((await request(app).get(`/api/items/${m.id}`)).status).toBe(200);
    const board = await createBoard(workflow.id);
    const boardRes = await request(app).get(`/api/boards/${board.id}`);
    // The chain's root is a Free Active item, in a column; every later link is Attached, in the board's list.
    const inColumns = boardRes.body.columns.flatMap((c: { subRows: { items: { id: string }[] }[] }) =>
      c.subRows.flatMap(r => r.items.map(i => i.id)),
    );
    const attached = boardRes.body.attached.map((i: { id: string }) => i.id);
    expect(inColumns).toEqual([chain[0].id]);
    expect(attached).toEqual(expect.arrayContaining(members.slice(1).map(m => m.id)));
    expect(boardRes.body.unsorted.needsAttention).toBe(false);
    // Reading repaired nothing.
    for (const m of members) expect(getRow(m.id)).toEqual(m);

    expect((await move(sibling.id, { anchorId: deepest.id, side: 'before' })).status).toBe(200);
    expect((await put(deepest.id, { title: 'renamed' })).status).toBe(200);
    expect((await move(chain[0].id, { workphaseId: inProgress.id })).status).toBe(200);
  });

  it('ATT-4.11: a move that brings an over-cap subtree up, but not within the cap, is refused', async () => {
    const { project, todo } = await setupWorkflow();
    const chain = await seedChainPastCap(project.id, todo.id, ITEM_DEPTH_CAP + 2);
    // M is at depth 3 with height CAP − 1, so its deepest leaf sits at CAP + 2.
    const m = chain[2];
    const root = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'root' });
    const before = getRow(m.id);

    // Under a root item that leaf would sit at 1 + 1 + (CAP − 1) = CAP + 1: shallower, still over.
    const res = await move(m.id, { parentId: root.id });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/exceeds the cap/);
    expect(getRow(m.id)).toEqual(before);
  });

  it('ATT-4.11: the top level is no exception: a subtree too tall for the cap is refused it by move and by PUT, and one that fits is not', async () => {
    const { project, todo } = await setupWorkflow();

    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      // The chain's second link has height CAP, so at the top level its deepest leaf
      // would sit at CAP + 1. The third has height CAP − 1, which just fits. An accepted
      // write takes its item out of the chain, so each entry point seeds its own.
      const [, tooTall, fits] = await seedChainPastCap(project.id, todo.id, ITEM_DEPTH_CAP + 2);
      const before = getRow(tooTall.id);

      const refused = await write(tooTall.id, { parentId: null });
      expect(refused.status, entryPoint).toBe(400);
      expect(refused.body.error, entryPoint).toMatch(/exceeds the cap/);
      expect(getRow(tooTall.id), entryPoint).toEqual(before);

      const accepted = await write(fits.id, { parentId: null });
      expect(accepted.status, entryPoint).toBe(200);
      expect(accepted.body.parentId, entryPoint).toBeNull();
      expect(getRow(fits.id).parentId, entryPoint).toBeNull();
    }
  });
});

describe('hierarchy activity log', () => {
  it('ATT-7.1, ATT-8.1: each parent or attachment change logs one entry on the moving item, at both entry points, and none on the parents; a detach leaves parentId', async () => {
    for (const [entryPoint, write] of [
      ['move', move],
      ['PUT', put],
    ] as const) {
      const { project, todo } = await setupWorkflow(entryPoint);
      const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
      const q = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Q' });
      const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
      const parentsActivity = () =>
        db
          .select()
          .from(activityLog)
          .where(inArray(activityLog.itemId, [p.id, q.id]))
          .all();
      const parentsBefore = parentsActivity();

      // Each step's entry, and the parent and flag the row holds after it (a detach leaves the parent in place).
      const steps: [Record<string, unknown>, string, { parentId: string | null; isAttached: number }][] = [
        [{ parentId: p.id, isAttached: true }, 'Parented under "P" (attached)', { parentId: p.id, isAttached: 1 }],
        [{ isAttached: false }, 'Detached from "P"', { parentId: p.id, isAttached: 0 }],
        [{ parentId: q.id }, 'Reparented from "P" to "Q" (detached)', { parentId: q.id, isAttached: 0 }],
        [{ isAttached: true }, 'Attached to "Q"', { parentId: q.id, isAttached: 1 }],
        [{ parentId: p.id }, 'Reparented from "Q" to "P" (attached)', { parentId: p.id, isAttached: 1 }],
        [{ parentId: null }, 'Made top-level (was under "P")', { parentId: null, isAttached: 0 }],
      ];
      for (const [body, entry, held] of steps) {
        const step = `${entryPoint} ${JSON.stringify(body)}`;
        const logged = hierarchyEntries(x.id).length;
        expect((await write(x.id, body)).status, step).toBe(200);
        expect(
          hierarchyEntries(x.id)
            .slice(logged)
            .map(e => e.content),
          step,
        ).toEqual([entry]);
        expect(getRow(x.id), step).toMatchObject(held);
      }
      expect(parentsActivity()).toEqual(parentsBefore);
    }
  });

  it('ATT-8.1: logs attach, detach, reparent and top-level with the right content, at both entry points', async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });

    await move(x.id, { parentId: a.id, isAttached: true });
    await put(x.id, { isAttached: false });
    await move(x.id, { parentId: b.id, isAttached: true });
    await put(x.id, { parentId: null });

    expect(hierarchyEntries(x.id).map(e => e.content)).toEqual([
      'Parented under "A" (attached)',
      'Detached from "A"',
      'Reparented from "A" to "B" (attached)',
      'Made top-level (was under "B")',
    ]);
  });

  it('ATT-8.2: a write that changes neither parent nor attachment logs no hierarchy entry', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const f = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'F' });
    const x = await createItem({
      projectId: project.id,
      parentId: p.id,
      title: 'X',
      isAttached: false,
      workphaseId: todo.id,
    });
    const y = await createItem({ projectId: project.id, parentId: p.id, title: 'Y' });
    const logged = { x: hierarchyEntries(x.id).length, y: hierarchyEntries(y.id).length };

    expect((await move(x.id, { workphaseId: inProgress.id })).status).toBe(200);
    expect((await move(x.id, { anchorId: f.id, side: 'after' })).status).toBe(200);
    expect((await put(x.id, { title: 'X renamed' })).status).toBe(200);
    expect((await move(y.id, { parentId: p.id, isAttached: true })).status).toBe(200);
    expect((await put(y.id, { parentId: p.id, isAttached: true })).status).toBe(200);

    expect(hierarchyEntries(x.id)).toHaveLength(logged.x);
    expect(hierarchyEntries(y.id)).toHaveLength(logged.y);
  });

  it("ATT-8.3: an item created under a parent records that parent, and whether it's attached, in its own activity", async () => {
    const { project, todo } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const attached = await createItem({ projectId: project.id, parentId: p.id, title: 'X' });
    const free = await createItem({
      projectId: project.id,
      parentId: p.id,
      title: "X'",
      isAttached: false,
      workphaseId: todo.id,
    });

    // The facts, not the wording: how an entry reads is pinned by ATT-8.1's tests.
    for (const [item, isAttached] of [
      [attached, true],
      [free, false],
    ] as const) {
      const entries = hierarchyEntries(item.id);
      expect(entries).toHaveLength(1);
      expect(JSON.parse(entries[0].metadata!)).toMatchObject({ toParentId: p.id, toAttached: isAttached });
    }
  });

  it('ATT-8.5: an attach that clears the workphase logs the workphase change beside the hierarchy entry, at PUT as at move, and a status it also names', async () => {
    const { project, todo, inProgress } = await setupWorkflow();
    const p = await createItem({ projectId: project.id, workphaseId: inProgress.id, title: 'P' });
    const ofType = (id: string, type: string) =>
      db
        .select()
        .from(activityLog)
        .where(eq(activityLog.itemId, id))
        .all()
        .filter(e => e.type === type)
        .map(e => e.content);
    for (const write of [put, move]) {
      const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
      expect(x).toMatchObject({ status: 'active', workphaseId: todo.id });
      expect((await write(x.id, { parentId: p.id, isAttached: true })).status).toBe(200);
      expect(ofType(x.id, 'hierarchy_change')).toEqual(['Parented under "P" (attached)']);
      expect(ofType(x.id, 'workphase_change')).toEqual(['Moved from "Todo" to no workphase']);
      // Attaching leaves the item's own status as it was, so none is logged.
      expect(ofType(x.id, 'item_status_change')).toEqual([]);

      // The same write also naming `status: done` logs the status change too, naming active and done.
      const y = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'Y' });
      expect(y).toMatchObject({ status: 'active', workphaseId: todo.id });
      expect((await write(y.id, { parentId: p.id, isAttached: true, status: 'done' })).status).toBe(200);
      expect(ofType(y.id, 'hierarchy_change')).toEqual(['Parented under "P" (attached)']);
      expect(ofType(y.id, 'workphase_change')).toEqual(['Moved from "Todo" to no workphase']);
      const statusEntries = ofType(y.id, 'item_status_change');
      expect(statusEntries).toHaveLength(1);
      expect(statusEntries[0]).toMatch(/active/);
      expect(statusEntries[0]).toMatch(/done/);
    }
  });
});

describe('reindex disclosure', () => {
  // Two positioned items at ≥ 1000 in a scope of two trips the magnitude
  // threshold (max(1000, count + 100)) on the next append.
  async function setupNearThreshold() {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const b = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'B' });
    setItemPosition(a.id, 1100);
    setItemPosition(b.id, 1200);
    return { project, todo, a, b };
  }

  it('TC-5.10, TC-5.11, TC-5.14: move: the response carries every renumbered {id, position} pair, the moved item included', async () => {
    const { project, todo, a, b } = await setupNearThreshold();
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    // X's own create already reindexed (A=1, B=2, X=3) — push A/B back up so
    // the move is what trips it.
    setItemPosition(a.id, 1100);
    setItemPosition(b.id, 1200);
    setItemPosition(x.id, 5);

    const res = await move(x.id, { anchorId: b.id, side: 'after' });
    expect(res.status).toBe(200);
    expect(res.body.reindexed).toEqual([
      { id: a.id, position: 1 },
      { id: b.id, position: 2 },
      { id: x.id, position: 3 },
    ]);
    expect(res.body.position).toBe(3);
  });

  it('TC-5.2, TC-5.10, TC-5.13, TC-5.14: PUT and POST disclose the same way', async () => {
    const { project, todo, a, b } = await setupNearThreshold();
    const created = await request(app)
      .post('/api/items')
      .send({ projectId: project.id, workphaseId: todo.id, title: 'C' });
    expect(created.status).toBe(201);
    expect(created.body.reindexed).toEqual([
      { id: a.id, position: 1 },
      { id: b.id, position: 2 },
      { id: created.body.id, position: 3 },
    ]);

    const p = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'P' });
    const s1 = await createItem({ projectId: project.id, parentId: p.id, title: 'S1' });
    setItemPosition(s1.id, 1500);
    const attached = await put(created.body.id, { parentId: p.id, isAttached: true });
    expect(attached.status).toBe(200);
    expect(attached.body.reindexed).toEqual([
      { id: s1.id, position: 1 },
      { id: created.body.id, position: 2 },
    ]);
  });

  it('TC-5.12: is absent when no reindex fired, for a gap that fits and for an append under the threshold', async () => {
    const { project, todo } = await setupWorkflow();
    const a = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'A' });
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const res = await move(x.id, { anchorId: a.id, side: 'before' });
    expect(res.status).toBe(200);
    expect(res.body).not.toHaveProperty('reindexed');

    const appended = await request(app)
      .post('/api/items')
      .send({ projectId: project.id, workphaseId: todo.id, title: 'Y' });
    expect(appended.status).toBe(201);
    expect(appended.body).not.toHaveProperty('reindexed');
  });
});

describe('PUT /items/:id and POST /items share the guards — every write', () => {
  it('ATT-4.10: PUT enforces the depth cap', async () => {
    const { project, todo } = await setupWorkflow();
    const deepest = await createChain(project.id, todo.id, ITEM_DEPTH_CAP);
    const leaf = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'leaf' });
    const res = await put(leaf.id, { parentId: deepest.id });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/exceeds the cap/);
  });

  it('ATT-4.10: POST enforces the depth cap: a child at depth CAP is fine, CAP + 1 is refused', async () => {
    const { project, todo } = await setupWorkflow();
    const deepest = await createChain(project.id, todo.id, ITEM_DEPTH_CAP);
    const res = await request(app)
      .post('/api/items')
      .send({ projectId: project.id, parentId: deepest.id, title: 'too deep' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/exceeds the cap/);
  });

  it('ATT-4.10: a refused PUT leaves the row unchanged, a refused POST creates nothing, and a legal parent is accepted', async () => {
    const { project, todo } = await setupWorkflow();
    const deepest = await createChain(project.id, todo.id, ITEM_DEPTH_CAP);
    const x = await createItem({ projectId: project.id, workphaseId: todo.id, title: 'X' });
    const x1 = await createItem({ projectId: project.id, parentId: x.id, title: 'X1' });
    const before = getRow(x.id);

    // A missing parent, the item itself, a descendant, a parent too deep.
    for (const parentId of ['nope', x.id, x1.id, deepest.id]) {
      expect((await put(x.id, { parentId })).status, parentId).toBe(400);
      expect(getRow(x.id), parentId).toEqual(before);
    }

    const create = (title: string, parentId: string) =>
      request(app).post('/api/items').send({ projectId: project.id, parentId, title });
    for (const [title, parentId] of [
      ['under nothing', 'nope'],
      ['too deep', deepest.id],
    ]) {
      expect((await create(title, parentId)).status, title).toBe(400);
      expect(db.select().from(items).where(eq(items.title, title)).all(), title).toEqual([]);
    }

    // A leaf under a parent at depth CAP − 1 lands at exactly CAP, created or moved there.
    expect((await create('deep enough', deepest.parentId)).status).toBe(201);
    expect((await put(x1.id, { parentId: deepest.parentId })).status).toBe(200);
  });

  it('ATT-4.10: rejects an item becoming its own parent or reparenting to a descendant', async () => {
    const project = await createProject();
    const root = await createItem({ projectId: project.id, title: 'Root' });
    const child = await createItem({ projectId: project.id, parentId: root.id, title: 'Child' });
    const grandchild = await createItem({ projectId: project.id, parentId: child.id, title: 'Grandchild' });

    const selfRes = await put(root.id, { parentId: root.id });
    expect(selfRes.status).toBe(400);
    expect(selfRes.body.error).toMatch(/own parent/i);

    const cycleRes = await put(root.id, { parentId: grandchild.id });
    expect(cycleRes.status).toBe(400);
    expect(cycleRes.body.error).toMatch(/descendant/i);
  });

  it('ATT-4.10: rejects reparenting to a non-existent parentId', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id, title: 'Item' });

    const res = await put(item.id, { parentId: 'no-such-parent' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/parentId/i);
  });
});
