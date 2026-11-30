// What a board shows, asserted from what the fixture put where, and not from a captured response: which
// workphases a column covers and in what order, which items fill each sub-row, what falls into Unsorted
// and why, and the board's membership by project, not by where an item is stored. The snapshots
// record what the routes answer; a shape-valid board with the wrong items or order would pass them
// and the response schemas alike, so these checks stand beside them.

import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { ITEM_DEPTH_CAP } from '../../src/lib/itemTree.js';
import { createItem, createProject } from '../fixtures.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';
import { connect } from '../http.js';

type SubRow = { workphase: { id: string }; items: { id: string; positionScope: string }[] };
type Board = {
  columns: { id: string; displayName: string; broken: boolean; entryWorkphaseId: string; subRows: SubRow[] }[];
  unsorted: {
    uncovered: SubRow[];
    invalidItems: { id: string; positionScope: string; title?: string }[];
    needsAttention: boolean;
  };
  backlog: { id: string; positionScope: string }[];
  done: { id: string; positionScope: string }[];
  attached: { id: string; positionScope: string }[];
  itemDepthCap: number;
};

async function readBoard(id: string): Promise<Board> {
  const response = await connect(app).get(`/api/boards/${id}`).expect(200);
  return response.body;
}

const idsOf = (rows: { id: string }[]) => rows.map(row => row.id).sort();
const workphasesOf = (rows: SubRow[]) => rows.map(row => row.workphase.id);

describe('what a board shows, from the fixture', () => {
  it('fills a column from the workphases it covers, in the workflow order, and the rest is Unsorted', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    const board = await readBoard(ids.board);
    // One column, over Todo and Active, named by the board: its name is its own, and it enters at Todo.
    expect(board.columns.map(column => column.id)).toEqual([ids.workColumn]);
    const [work] = board.columns;
    expect([work.displayName, work.broken, work.entryWorkphaseId]).toEqual(['Work', false, ids.todo]);
    expect(workphasesOf(work.subRows)).toEqual([ids.todo, ids.active]);
    // The Free Active items filed in them: those of the project in Todo, its detached child included, and none in
    // Active. The moving item is filed outside the workflow, so it isn't here, and an Attached item is in the
    // board's attached list, whatever its Card shows.
    const [todoRow, activeRow] = work.subRows;
    expect(idsOf(todoRow.items)).toEqual(
      idsOf([ids.prevItem, ids.nextItem, ids.parentItem, ids.detachedChild].map(id => ({ id }))),
    );
    expect(activeRow.items).toEqual([]);
    expect(idsOf(board.attached)).toEqual([ids.attachedChild, ids.anchorChild].sort());
    // The phase named Done is covered by no column, so it is Unsorted, and holds nothing: the completed item
    // is Done, so it's in the board's done list, with no workphase.
    expect(workphasesOf(board.unsorted.uncovered)).toEqual([ids.done]);
    expect(board.unsorted.uncovered[0].items).toEqual([]);
    expect(board.done.map(item => item.id)).toEqual([ids.doneItem]);
    expect(board.backlog).toEqual([]);
    // An Active item with no workphase, and one filed in another workflow's, are invalid: "Unknown workphase".
    expect(idsOf(board.unsorted.invalidItems)).toEqual([ids.movingItem, ids.unsortedItem].sort());
    expect(board.unsorted.needsAttention).toBe(true);
    expect(board.itemDepthCap).toBe(ITEM_DEPTH_CAP);
  });

  it('gives each item the scope its place implies', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    const board = await readBoard(ids.board);
    const scopes = new Map(
      [
        ...board.columns.flatMap(column => column.subRows.flatMap(row => row.items)),
        ...board.unsorted.uncovered.flatMap(row => row.items),
        ...board.unsorted.invalidItems,
        ...board.backlog,
        ...board.done,
        ...board.attached,
      ].map(item => [item.id, item.positionScope]),
    );
    expect(Object.fromEntries(scopes)).toEqual({
      // Free Active items are ordered against the workflow's, whatever workphase each holds, or lacks: a stored
      // workphase doesn't say which workflow an item belongs to.
      [ids.prevItem]: 'workflow',
      [ids.nextItem]: 'workflow',
      [ids.parentItem]: 'workflow',
      [ids.detachedChild]: 'workflow',
      [ids.unsortedItem]: 'workflow',
      [ids.movingItem]: 'workflow',
      [ids.anchorChild]: 'attached-siblings',
      // An attached child is ordered among its siblings, wherever its parent is filed.
      [ids.attachedChild]: 'attached-siblings',
      // A completed item has no order to compare: it is ordered by completedAt.
      [ids.doneItem]: 'none',
    });
  });

  it('shows one column for each phase, named for what it covers, in position order', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    const board = await readBoard(ids.secondBoard);
    expect(board.columns.map(column => column.id)).toEqual([
      ids.secondTodoColumn,
      ids.secondActiveColumn,
      ids.secondDoneColumn,
    ]);
    expect(board.columns.map(column => column.displayName)).toEqual(['Todo', 'Active', 'Done']);
    expect(board.columns.map(column => workphasesOf(column.subRows))).toEqual([[ids.todo], [ids.active], [ids.done]]);
    expect(board.unsorted.uncovered).toEqual([]);
    // Still needing attention: the two invalid items are what is left, not an uncovered phase.
    expect(idsOf(board.unsorted.invalidItems)).toEqual([ids.movingItem, ids.unsortedItem].sort());
    expect(board.unsorted.needsAttention).toBe(true);
  });

  it('puts every workphase in Unsorted, in the workflow order, when a board has no column', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    const board = await readBoard(ids.emptyBoard);
    expect(board.columns).toEqual([]);
    expect(workphasesOf(board.unsorted.uncovered)).toEqual([ids.todo, ids.active, ids.done]);
  });

  it('flags a column whose start comes after its end as broken, and covers by its bounds', async () => {
    const { ids } = await createCompatibilityFixture('board-broken');
    const [work] = (await readBoard(ids.board)).columns;
    // Active was moved before Todo, so the column reaches from its start (Todo) back to its end (Active).
    expect(work.broken).toBe(true);
    expect(workphasesOf(work.subRows)).toEqual([ids.active, ids.todo]);
    expect(work.entryWorkphaseId).toBe(ids.active);
    // The other board's columns keep their own order and are not broken.
    const second = await readBoard(ids.secondBoard);
    expect(second.columns.map(column => column.broken)).toEqual([false, false, false]);
    expect(second.columns.map(column => workphasesOf(column.subRows)[0])).toEqual([ids.todo, ids.active, ids.done]);
  });

  it('names an unnamed column for its range, and a named one by its own name', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    const create = async (body: Record<string, unknown>) =>
      (
        await connect(app)
          .post('/api/columns')
          .send({ boardId: ids.emptyBoard, ...body })
          .expect(201)
      ).body.id as string;
    const span = await create({ startWorkphaseId: ids.todo, endWorkphaseId: ids.active });
    const finished = await create({ startWorkphaseId: ids.done, endWorkphaseId: ids.done, name: 'Finished' });
    const board = await readBoard(ids.emptyBoard);
    expect(board.columns.map(column => [column.id, column.displayName])).toEqual([
      [span, 'Todo – Active'],
      [finished, 'Finished'],
    ]);
    expect(board.unsorted.uncovered).toEqual([]);
  });

  it('follows the board of a workflow by project: an inheriting project is on it, one with its own workflow is not', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    // The child project owns no workflow, so it uses the main one: an item it files in Todo is on the board.
    const inheriting = await createItem({ projectId: ids.childProject, workphaseId: ids.todo, title: 'Inheriting' });
    // A project outside this workflow's subtree has its item on no board of it, even one with no workphase.
    const own = await createProject({ name: 'Own workflow project' });
    await createItem({ projectId: own.id, title: 'No workphase', status: 'active', workphaseId: null });
    const board = await readBoard(ids.board);
    expect(board.columns[0].subRows[0].items.map(item => item.id)).toContain(inheriting.id);
    expect(board.unsorted.invalidItems.map(item => item.title ?? '')).not.toContain('No workphase');
    // The foreign project's item is on the foreign board and not here.
    const everyId = [
      ...board.columns.flatMap(column => column.subRows.flatMap(row => row.items)),
      ...board.unsorted.uncovered.flatMap(row => row.items),
      ...board.unsorted.invalidItems,
      ...board.backlog,
      ...board.done,
      ...board.attached,
    ].map(item => item.id);
    expect(everyId).not.toContain(ids.foreignItem);
    const foreign = await readBoard(ids.foreignBoard);
    expect(workphasesOf(foreign.unsorted.uncovered)).toEqual([ids.foreignPhase]);
    expect(foreign.unsorted.uncovered[0].items.map(item => item.id)).toEqual([ids.foreignItem]);
  });

  it('makes an item whose workphase was deleted an invalid item, and shrinks the column', async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    await connect(app).delete(`/api/workphases/${ids.todo}`).expect(200);
    const board = await readBoard(ids.board);
    const [work] = board.columns;
    // The column now starts at Active, the next workphase it covered.
    expect(workphasesOf(work.subRows)).toEqual([ids.active]);
    expect(work.entryWorkphaseId).toBe(ids.active);
    // Every Free Active item that was filed in Todo lost its workphase, and is still the board's by its project.
    // An Attached item held none, so it's where it was, in the attached list.
    expect(idsOf(board.unsorted.invalidItems)).toEqual(
      [ids.movingItem, ids.unsortedItem, ids.prevItem, ids.nextItem, ids.parentItem, ids.detachedChild].sort(),
    );
    expect(idsOf(board.attached)).toEqual([ids.attachedChild, ids.anchorChild].sort());
  });

  it("lists a workflow's boards in the order they were made, and a column's order follows a reorder", async () => {
    const { ids } = await createCompatibilityFixture('board-columns');
    const boards = (await connect(app).get(`/api/boards?workflowId=${ids.workflow}`).expect(200)).body as {
      id: string;
    }[];
    expect(boards.map(board => board.id)).toEqual([ids.board, ids.secondBoard, ids.emptyBoard]);
    await connect(app)
      .patch('/api/columns/reorder')
      .send({ columnOrders: [{ id: ids.secondTodoColumn, position: 9 }] })
      .expect(200);
    const second = await readBoard(ids.secondBoard);
    expect(second.columns.map(column => column.id)).toEqual([
      ids.secondActiveColumn,
      ids.secondDoneColumn,
      ids.secondTodoColumn,
    ]);
  });
});
