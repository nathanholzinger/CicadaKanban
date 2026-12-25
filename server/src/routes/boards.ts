import { Router } from 'express';
import { db } from '../db/index.js';
import { boards, workflows } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { createDefaultBoard } from '../lib/defaultBoard.js';
import { workphasesInOrder } from '../lib/workphaseOrder.js';
import { getBoardContents } from '../lib/boardContents.js';
import { deleteBoardsById } from '../lib/boardCascade.js';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseField, parseTypedField } from '../schemas/common.js';
import { boardCreateSchema, boardUpdateSchema } from '../schemas/boards.js';
import { leftOut } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';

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
  res.json(getBoardContents(board));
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
