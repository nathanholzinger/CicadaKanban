import { Router } from 'express';
import { db } from '../db/index.js';
import { boards, columns, workflows, workphases } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { createDefaultBoard } from '../lib/defaultBoard.js';
import { isColumnBroken, getCoveredWorkphases, computeUnsorted } from '../lib/columnRanges.js';
import { getOrderedWorkphases, publicWorkphase, workphasesInOrder } from '../lib/workphaseOrder.js';
import { getBoardScopeItems } from '../lib/workflowItems.js';
import { deleteBoardsById } from '../lib/boardCascade.js';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseField, parseTypedField } from '../schemas/common.js';
import { boardCreateSchema, boardUpdateSchema } from '../schemas/boards.js';
import { leftOut } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';
import { ITEM_DEPTH_CAP } from '../lib/itemTree.js';
import { itemFactsReader, type ItemWithFacts } from '../lib/itemFacts.js';

type Workphase = typeof workphases.$inferSelect;

// A column with no name of its own is named for what it covers, on every read
// (wiki boards-columns-unsorted §4).
function displayNameFor(name: string | null, covered: Workphase[]): string {
  if (name) return name;
  if (covered.length === 0) return '(empty range)';
  if (covered.length === 1) return covered[0].name;
  return `${covered[0].name} – ${covered[covered.length - 1].name}`;
}

function subRowsFor(phases: Workphase[], itemsByWorkphase: Map<string, ItemWithFacts[]>) {
  return phases.map(w => ({ workphase: publicWorkphase(w), items: itemsByWorkphase.get(w.id) ?? [] }));
}

const router = Router();

// List all boards, optionally filtered by workflow
router.get('/', (req, res) => {
  const { workflowId } = req.query;
  const allBoards = workflowId
    ? db
        .select()
        .from(boards)
        .where(eq(boards.workflowId, String(workflowId)))
        .all()
    : db.select().from(boards).all();
  res.json(allBoards);
});

// Get a board with its columns (resolved to sub-rows) and unsorted bucket
router.get('/:id', (req, res) => {
  const board = getByIdOrNotFound(boards, req.params.id, res, 'Board not found');
  if (!board) return;

  const { workphases: workflowWorkphases, rankMap } = getOrderedWorkphases(board.workflowId);

  const boardColumns = db.select().from(columns).where(eq(columns.boardId, board.id)).orderBy(columns.position).all();

  // Every item whose project's effective workflow is this one — scoped by
  // project (not by workphase membership) so that an Active item with a null/misaligned
  // workphase is surfaced as "Unknown workphase" instead of silently dropped.
  // Per-project narrowing for inherited/read-only views is left to the client.
  const scopedItems = getBoardScopeItems(board.workflowId).map(itemFactsReader());

  // Each item is in one place. An Attached item is in `attached`, whatever its status, and shows with its
  // nearest Free ancestor. A Free Backlog or Done item is in the list of its status, and a Free Active
  // item stays in a workphase's sub-row, `uncovered` or `invalidItems` (wiki boards-columns-unsorted §3b).
  const isAttached = (item: ItemWithFacts) => Boolean(item.isAttached) && item.parentId !== null;
  const attached = scopedItems.filter(isAttached);
  const free = scopedItems.filter(item => !isAttached(item));
  const backlog = free.filter(item => item.status === 'backlog');
  const done = free.filter(item => item.status === 'done');
  const activeItems = free.filter(item => item.status === 'active');

  const workphaseIdSet = new Set(workflowWorkphases.map(w => w.id));
  const itemsByWorkphase = new Map<string, ItemWithFacts[]>();
  for (const item of activeItems) {
    if (item.workphaseId && workphaseIdSet.has(item.workphaseId)) {
      const list = itemsByWorkphase.get(item.workphaseId) ?? [];
      list.push(item);
      itemsByWorkphase.set(item.workphaseId, list);
    }
  }

  const resolvedColumns = boardColumns.map(col => {
    const covered = getCoveredWorkphases(col, workflowWorkphases, rankMap);
    return {
      ...col,
      displayName: displayNameFor(col.name, covered),
      broken: isColumnBroken(col, rankMap),
      entryWorkphaseId: covered[0]?.id ?? col.startWorkphaseId,
      subRows: subRowsFor(covered, itemsByWorkphase),
    };
  });

  const { uncovered, invalidItems } = computeUnsorted(workflowWorkphases, boardColumns, rankMap, activeItems);

  res.json({
    ...board,
    columns: resolvedColumns,
    unsorted: {
      uncovered: subRowsFor(uncovered, itemsByWorkphase),
      invalidItems,
      // Only an item tracked by Workflow needs attention: in a workflow with no workphase, an Active item with none
      // is tracked by Quick (wiki item-status §2.3).
      needsAttention: uncovered.length > 0 || (workflowWorkphases.length > 0 && invalidItems.length > 0),
    },
    backlog,
    done,
    attached,
    // The board's drag-target classification needs the same depth cap the
    // API enforces (wiki hierarchy-placement §6). Carried on the board response
    // rather than a shared client/server module, so the client never
    // hard-codes it.
    itemDepthCap: ITEM_DEPTH_CAP,
  });
});

// Create a board — bootstrapped with 1:1 columns from the workflow's current workphases
router.post('/', requireObjectBody, (req, res) => {
  const { workflowId: workflowInput, name: nameInput } = req.body;

  if (leftOut(workflowInput) || leftOut(nameInput)) return refuse(res, 'workflowId and name are required');
  // The workflow's shape is its schema's, asked where its 400 has always come. A workflow that names no
  // row is a 400: it is in the body, not the path (wiki api-standards §2.4).
  const parsed = parseField(boardCreateSchema, 'workflowId', workflowInput, referenceShapeMessage('workflowId', false));
  if ('error' in parsed) return refuse(res, parsed.error);
  const workflowId = parsed.value;
  if (!existsById(workflows, workflowId)) return refuse(res, 'workflowId does not reference an existing workflow');

  const nameField = parseTypedField(boardCreateSchema, 'name', nameInput);
  if ('error' in nameField) return refuse(res, nameField.error);

  const workflowWorkphases = workphasesInOrder(workflowId);
  const board = createDefaultBoard(workflowId, nameField.value, workflowWorkphases, Date.now());
  res.status(201).json(board);
});

// Rename a board and/or update its display settings
router.put('/:id', requireObjectBody, (req, res) => {
  const board = getByIdOrNotFound(boards, req.params.id, res, 'Board not found');
  if (!board) return;

  const nameField = parseTypedField(boardUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const showField = parseTypedField(boardUpdateSchema, 'showAttachedChildren', req.body.showAttachedChildren);
  if ('error' in showField) return refuse(res, showField.error);

  let nextShowAttachedChildren = board.showAttachedChildren;
  if (showField.value !== undefined) nextShowAttachedChildren = showField.value ? 1 : 0;

  db.update(boards)
    .set({
      name: nameField.value ?? board.name,
      showAttachedChildren: nextShowAttachedChildren,
      updatedAt: Date.now(),
    })
    .where(eq(boards.id, req.params.id))
    .run();

  const updated = db.select().from(boards).where(eq(boards.id, req.params.id)).get();
  res.json(updated);
});

// Delete a board and its columns — blocked if it's the workflow's last board
// (wiki boards-columns-unsorted §1)
router.delete('/:id', (req, res) => {
  const board = getByIdOrNotFound(boards, req.params.id, res, 'Board not found');
  if (!board) return;

  const siblingBoards = db.select().from(boards).where(eq(boards.workflowId, board.workflowId)).all();
  if (siblingBoards.length <= 1) {
    res.status(409).json({ error: "Cannot delete a workflow's last remaining board" });
    return;
  }

  deleteBoardsById([board.id]);
  res.status(204).send();
});

export default router;
