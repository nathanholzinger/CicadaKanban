import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index.js';
import {
  createProject,
  createWorkflow,
  createWorkphase,
  createItem,
  createColumn,
  readBoard,
  columnOn,
  covers,
  getRow,
  move,
  reorderWorkphases,
  workflowWithPhases,
} from '../fixtures.js';

// A workflow with non-terminal workphases W1 to W4, in that order, and a board with
// two columns: `a`, from W1 to W3, and `b`, covering W4 alone.
async function setupAB() {
  const { project, workflow, board, phases: w } = await workflowWithPhases(['W1', 'W2', 'W3', 'W4']);
  const a = await createColumn(board.id, w[0].id, w[2].id);
  const b = await createColumn(board.id, w[3].id, w[3].id);
  return { project, workflow, board, w, a, b };
}

const ends = (column: { startWorkphaseId: string; endWorkphaseId: string }) => [
  column.startWorkphaseId,
  column.endWorkphaseId,
];

describe('POST /api/workphases', () => {
  it('returns 400 when workflowId or name is missing', async () => {
    const missingWorkflowId = await request(app).post('/api/workphases').send({ name: 'Todo' });
    expect(missingWorkflowId.status).toBe(400);

    const project = await createProject();
    const workflow = await createWorkflow(project.id);
    const missingName = await request(app).post('/api/workphases').send({ workflowId: workflow.id });
    expect(missingName.status).toBe(400);
  });

  it('returns 400 with a specific message when workflowId does not reference an existing workflow', async () => {
    const res = await request(app).post('/api/workphases').send({ workflowId: 'does-not-exist', name: 'Todo' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/workflowId/);
  });

  // A workflowId that isn't a string can't name a workflow. better-sqlite3 throws on binding most of
  // them (a 500), and flattens an array to the one id it holds, so that creates the workphase
  // (wiki row-references §1).
  it('returns 400, and creates nothing, when workflowId is not a string', async () => {
    const project = await createProject();
    const workflow = await createWorkflow(project.id);
    for (const value of [true, false, 7, 0, {}, [], [workflow.id]]) {
      const res = await request(app).post('/api/workphases').send({ workflowId: value, name: 'Todo' });
      expect(res.status, JSON.stringify(value)).toBe(400);
      expect(res.body.error, JSON.stringify(value)).toContain('workflowId');
    }
    expect((await request(app).get(`/api/workflows/${workflow.id}`)).body.workphases).toEqual([]);
  });

  it('places the first workphase at position 1.0 and appends the next at max + 1.0', async () => {
    const project = await createProject();
    const workflow = await createWorkflow(project.id);

    const first = await request(app).post('/api/workphases').send({ workflowId: workflow.id, name: 'Todo' });
    expect(first.body.position).toBe(1.0);

    const second = await request(app).post('/api/workphases').send({ workflowId: workflow.id, name: 'Done' });
    expect(second.body.position).toBe(2.0);
  });

  it('BCU-4.1: a new workphase goes last, and no column covers it until one is given it', async () => {
    const { workflow, board, w, a, b } = await setupAB();
    const w5 = await createWorkphase(workflow.id, { name: 'W5' });

    const workflowRead = await request(app).get(`/api/workflows/${workflow.id}`);
    expect(workflowRead.body.workphases.map((p: { id: string }) => p.id)).toEqual([...w.map(p => p.id), w5.id]);
    const read = await readBoard(board.id);
    expect(covers(read.columns.find(c => c.id === a.id)!)).toEqual([w[0].id, w[1].id, w[2].id]);
    expect(covers(read.columns.find(c => c.id === b.id)!)).toEqual([w[3].id]);
    expect(read.unsorted.uncovered.map(r => r.workphase.id)).toEqual([w5.id]);

    const extended = await request(app).put(`/api/columns/${b.id}`).send({ endWorkphaseId: w5.id });
    expect(extended.status).toBe(200);
    const after = await readBoard(board.id);
    expect(covers(after.columns.find(c => c.id === b.id)!)).toEqual([w[3].id, w5.id]);
    expect(after.unsorted.uncovered).toEqual([]);
  });
});

describe('PUT /api/workphases/:id', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).put('/api/workphases/does-not-exist').send({ name: 'X' });
    expect(res.status).toBe(404);
  });

  it('updates name and coerces the notification flag to 1/0', async () => {
    const {
      phases: [phase],
    } = await workflowWithPhases(['Todo']);

    const res = await request(app).put(`/api/workphases/${phase.id}`).send({
      name: 'In Progress',
      triggersNotification: true,
    });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('In Progress');
    expect(res.body.triggersNotification).toBe(1);
    // A workphase has no done setting, so none is answered (wiki item-status §2.1).
    expect(res.body).not.toHaveProperty('isTerminal');
  });

  it('preserves existing fields when they are omitted from the body', async () => {
    const {
      phases: [phase],
    } = await workflowWithPhases([{ name: 'Todo', triggersNotification: true }]);

    const res = await request(app).put(`/api/workphases/${phase.id}`).send({});
    expect(res.body.name).toBe('Todo');
    expect(res.body.triggersNotification).toBe(1);
  });

  // Whether an item is finished is its own status, so a workphase has no setting for it: a write that
  // carries one ignores it, as it does any field it doesn't read (wiki item-status §2.1).
  describe('a done setting', () => {
    it('STAT-1.4: is ignored by a create and an edit, which re-file no item and refuse no column', async () => {
      const { project, workflow, board } = await workflowWithPhases([]);
      const created = await request(app)
        .post('/api/workphases')
        .send({ workflowId: workflow.id, name: 'Review', isTerminal: true });
      expect(created.status).toBe(201);
      expect(created.body).not.toHaveProperty('isTerminal');
      const review = created.body;
      // Every later read of the workphase carries no Done setting.
      const workflowRead = await request(app).get(`/api/workflows/${workflow.id}`);
      expect(workflowRead.body.workphases.map((p: { id: string }) => p.id)).toContain(review.id);
      for (const p of workflowRead.body.workphases) expect(p).not.toHaveProperty('isTerminal');

      const other = await createWorkphase(workflow.id, { name: 'Next' });
      const both = await createColumn(board.id, review.id, other.id, { name: 'Both' });
      // A Free item moved into that workphase is Active, completedAt null, and the board shows it in the column.
      const mover = await createItem({ projectId: project.id, workphaseId: other.id, title: 'Mover' });
      expect(getRow(mover.id)).toMatchObject({ isAttached: 0, status: 'active', workphaseId: other.id });
      const moved = await move(mover.id, { workphaseId: review.id });
      expect(moved.status).toBe(200);
      expect(moved.body).toMatchObject({ status: 'active', workphaseId: review.id, completedAt: null });
      const reviewRow = (await columnOn(board.id, both.id)).subRows.find(r => r.workphase.id === review.id)!;
      expect(reviewRow.items.map(i => i.id)).toEqual([mover.id]);

      const items = [
        await createItem({ projectId: project.id, workphaseId: review.id, title: 'A' }),
        await createItem({ projectId: project.id, workphaseId: review.id, title: 'B' }),
      ];
      const itemsRead = async () =>
        Promise.all([mover, ...items].map(async i => (await request(app).get(`/api/items/${i.id}`)).body));
      const before = await itemsRead();
      expect(before.map(i => [i.status, i.completedAt, i.workphaseId])).toEqual([
        ['active', null, review.id],
        ['active', null, review.id],
        ['active', null, review.id],
      ]);

      // An edit that holds the field as true, false, 7, null or an array is accepted as the same edit without it
      // would be, changes no item and is refused by no column.
      for (const isTerminal of [true, false, 7, null, ['x'], true]) {
        const res = await request(app).put(`/api/workphases/${review.id}`).send({ isTerminal });
        expect(res.status, JSON.stringify(isTerminal)).toBe(200);
        expect(res.body, JSON.stringify(isTerminal)).not.toHaveProperty('isTerminal');
        expect(res.body.name).toBe('Review');
      }
      expect(await itemsRead()).toEqual(before);
    });
  });
});

describe('PATCH /api/workphases/reorder', () => {
  it('returns 400 when workphaseOrders is not an array', async () => {
    const res = await request(app).patch('/api/workphases/reorder').send({});
    expect(res.status).toBe(400);
  });

  it('reorders multiple workphases', async () => {
    const {
      phases: [a, b],
    } = await workflowWithPhases(['A', 'B']);

    const res = await request(app)
      .patch('/api/workphases/reorder')
      .send({
        workphaseOrders: [
          { id: a.id, position: 5 },
          { id: b.id, position: 1 },
        ],
      });
    expect(res.status).toBe(200);
  });

  it('rejects an entry without a string id and finite numeric position', async () => {
    const {
      phases: [a],
    } = await workflowWithPhases(['A']);

    const res = await request(app)
      .patch('/api/workphases/reorder')
      .send({
        workphaseOrders: [{ id: a.id, position: 'first' }],
      });
    expect(res.status).toBe(400);
  });

  it('returns 400 with missingIds when any workphase does not exist', async () => {
    const {
      phases: [a],
    } = await workflowWithPhases(['A']);

    const res = await request(app)
      .patch('/api/workphases/reorder')
      .send({
        workphaseOrders: [
          { id: a.id, position: 1 },
          { id: 'ghost', position: 2 },
        ],
      });
    expect(res.status).toBe(400);
    expect(res.body.missingIds).toEqual(['ghost']);
  });

  it('BCU-4.5: after a workphase reorder, what each column covers follows the new order', async () => {
    // W2 moves out of A's range: A still runs from W1 to W3, and now covers W1 and W3.
    const first = await setupAB();
    expect((await reorderWorkphases([first.w[1], first.w[0], first.w[2], first.w[3]])).status).toBe(200);
    const moved = await readBoard(first.board.id);
    const a = moved.columns.find(c => c.id === first.a.id)!;
    expect(ends(a)).toEqual([first.w[0].id, first.w[2].id]);
    expect(covers(a)).toEqual([first.w[0].id, first.w[2].id]);
    expect(moved.unsorted.uncovered.map(r => r.workphase.id)).toEqual([first.w[1].id]);

    // A runs from W1 to W2, so W3 is uncovered; reordered, W3 sits between them.
    const second = await setupAB();
    const edited = await request(app).put(`/api/columns/${second.a.id}`).send({ endWorkphaseId: second.w[1].id });
    expect(edited.status).toBe(200);
    expect((await readBoard(second.board.id)).unsorted.uncovered.map(r => r.workphase.id)).toEqual([second.w[2].id]);
    expect((await reorderWorkphases([second.w[0], second.w[2], second.w[1], second.w[3]])).status).toBe(200);
    const joined = await readBoard(second.board.id);
    expect(covers(joined.columns.find(c => c.id === second.a.id)!)).toEqual([
      second.w[0].id,
      second.w[2].id,
      second.w[1].id,
    ]);
    expect(joined.unsorted.uncovered).toEqual([]);
  });

  it('BCU-4.6: a reorder that puts a column’s start after its end leaves it broken, worked out on every read', async () => {
    const { board, w, a, b } = await setupAB();

    expect((await reorderWorkphases([w[2], w[1], w[0], w[3]])).status).toBe(200);
    expect((await columnOn(board.id, a.id)).broken).toBe(true);
    expect((await columnOn(board.id, b.id)).broken).toBe(false);

    // Reordered back, with no column written, it isn't broken.
    expect((await reorderWorkphases(w)).status).toBe(200);
    const restored = await columnOn(board.id, a.id);
    expect(restored.broken).toBe(false);
    expect(ends(restored)).toEqual([w[0].id, w[2].id]);
  });

  it('BCU-4.8: a workphase reorder isn’t checked against a board’s columns', async () => {
    const { board, phases } = await workflowWithPhases(['W1', 'W2', 'W3', 'W4', 'Done']);
    const w = phases.slice(0, 4);
    const d1 = phases[4];
    const a = await createColumn(board.id, w[0].id, w[1].id);
    const c = await createColumn(board.id, w[2].id, w[3].id);

    // Both columns now cover W3 and W2.
    expect((await reorderWorkphases([w[0], w[2], w[1], w[3], d1])).status).toBe(200);
    const overlapping = await readBoard(board.id);
    expect(covers(overlapping.columns.find(col => col.id === a.id)!)).toEqual([w[0].id, w[2].id, w[1].id]);
    expect(covers(overlapping.columns.find(col => col.id === c.id)!)).toEqual([w[2].id, w[1].id, w[3].id]);

    // A now covers D1, which is a workphase like the others.
    expect((await reorderWorkphases([w[0], d1, w[1], w[2], w[3]])).status).toBe(200);
    const mixed = await readBoard(board.id);
    expect(covers(mixed.columns.find(col => col.id === a.id)!)).toEqual([w[0].id, d1.id, w[1].id]);
  });
});

describe('DELETE /api/workphases/:id', () => {
  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).delete('/api/workphases/does-not-exist');
    expect(res.status).toBe(404);
  });

  it('deletes an empty workphase', async () => {
    const project = await createProject();
    const workflow = await createWorkflow(project.id);
    const phase = await createWorkphase(workflow.id);

    const res = await request(app).delete(`/api/workphases/${phase.id}`);
    expect(res.status).toBe(204);
  });

  it('BCU-4.4: a deleted workphase’s items lose it, and show in Unsorted', async () => {
    const { project, board, w } = await setupAB();
    const items = [
      await createItem({ projectId: project.id, workphaseId: w[3].id, title: 'X1' }),
      await createItem({ projectId: project.id, workphaseId: w[3].id, title: 'X2' }),
    ];

    expect((await request(app).delete(`/api/workphases/${w[3].id}`)).status).toBe(200);

    // Not blocked or deleted — the FK nulls each item's workphaseId.
    for (const item of items) {
      const read = await request(app).get(`/api/items/${item.id}`);
      expect(read.status).toBe(200);
      expect(read.body.workphaseId).toBeNull();
    }
    const { unsorted } = await readBoard(board.id);
    expect(unsorted.invalidItems.map(i => i.id).sort()).toEqual(items.map(i => i.id).sort());
  });

  it('BCU-4.3: a workphase delete that leaves every column’s ends in place changes no column', async () => {
    const {
      board,
      phases: [todo, inProgress, done],
    } = await workflowWithPhases(['Todo', 'In Progress', 'Done']);
    const col = await createColumn(board.id, todo.id, done.id);

    const res = await request(app).delete(`/api/workphases/${inProgress.id}`);
    expect(res.status).toBe(204);

    const resolved = await columnOn(board.id, col.id);
    expect(resolved.startWorkphaseId).toBe(todo.id);
    expect(resolved.endWorkphaseId).toBe(done.id);
    expect(covers(resolved)).toEqual([todo.id, done.id]);
  });

  it('BCU-4.2: a workphase delete shrinks each column covering it, and deletes a column it was the only workphase of', async () => {
    const ids = (columns: { id: string }[]) => columns.map(c => c.id);

    // W1 is A's start: A runs from W2 to W3.
    const start = await setupAB();
    const deletedStart = await request(app).delete(`/api/workphases/${start.w[0].id}`);
    expect(deletedStart.status).toBe(200);
    expect(ids(deletedStart.body.shrunkColumns)).toEqual([start.a.id]);
    expect(deletedStart.body.deletedColumns).toEqual([]);
    expect(ends(await columnOn(start.board.id, start.a.id))).toEqual([start.w[1].id, start.w[2].id]);

    // W3 is A's end: A runs from W1 to W2.
    const end = await setupAB();
    const deletedEnd = await request(app).delete(`/api/workphases/${end.w[2].id}`);
    expect(deletedEnd.status).toBe(200);
    expect(ids(deletedEnd.body.shrunkColumns)).toEqual([end.a.id]);
    expect(deletedEnd.body.deletedColumns).toEqual([]);
    expect(ends(await columnOn(end.board.id, end.a.id))).toEqual([end.w[0].id, end.w[1].id]);

    // W4 is B's only workphase: B is deleted.
    const only = await setupAB();
    const deletedOnly = await request(app).delete(`/api/workphases/${only.w[3].id}`);
    expect(deletedOnly.status).toBe(200);
    expect(ids(deletedOnly.body.deletedColumns)).toEqual([only.b.id]);
    expect(ids((await readBoard(only.board.id)).columns)).toEqual([only.a.id]);
  });
});
