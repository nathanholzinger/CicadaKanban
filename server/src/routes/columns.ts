import { Router } from 'express';
import { db } from '../db/index.js';
import { boards, columns } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { validateColumnRange } from '../lib/columnRanges.js';
import { getOrderedWorkphases } from '../lib/workphaseOrder.js';
import { getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { referenceShapeMessage } from '../domain/references.js';
import { applyReorderEntries, validateReorder } from '../lib/reorder.js';
import { nextPosition } from '../lib/positionResolver.js';
import { refuse } from '../lib/parseRequest.js';
import { parseField } from '../schemas/common.js';
import { columnCreateSchema } from '../schemas/columns.js';

const router = Router();

// A create's reference, read through its schema: the typed id, or the 400's message.
const referenceOf = (field: 'boardId' | 'startWorkphaseId' | 'endWorkphaseId', value: unknown) =>
  parseField(columnCreateSchema, field, value, referenceShapeMessage(field, false));

// Create a column on a board — start/end define a contiguous workphase range
router.post('/', (req, res) => {
  const { boardId: boardInput, startWorkphaseId: startInput, endWorkphaseId: endInput, displayMode, name } = req.body;

  if (!boardInput || !startInput || !endInput) {
    return refuse(res, 'boardId, startWorkphaseId and endWorkphaseId are required');
  }
  // Each reference's shape is its schema's, asked in the order its 400 has always come.
  const boardRef = referenceOf('boardId', boardInput);
  if ('error' in boardRef) return refuse(res, boardRef.error);
  const startRef = referenceOf('startWorkphaseId', startInput);
  if ('error' in startRef) return refuse(res, startRef.error);
  const endRef = referenceOf('endWorkphaseId', endInput);
  if ('error' in endRef) return refuse(res, endRef.error);
  const boardId = boardRef.value;
  const startWorkphaseId = startRef.value;
  const endWorkphaseId = endRef.value;

  const board = getByIdOrNotFound(boards, boardId, res, 'Board not found');
  if (!board) return;

  const { workphases: orderedWorkphases, rankMap } = getOrderedWorkphases(board.workflowId);

  const siblingColumns = db.select().from(columns).where(eq(columns.boardId, boardId)).all();
  const range = { startWorkphaseId, endWorkphaseId };
  const validation = validateColumnRange(range, rankMap, siblingColumns, orderedWorkphases);
  if (!validation.ok) {
    res.status(validation.status).json(validation.body);
    return;
  }

  const id = randomUUID();

  db.insert(columns)
    .values({
      id,
      boardId,
      name: name || null,
      startWorkphaseId,
      endWorkphaseId,
      // `merged` unless the create asks for `expanded` (wiki boards-columns-unsorted §4).
      displayMode: displayMode === 'expanded' ? 'expanded' : 'merged',
      position: nextPosition(siblingColumns),
      createdAt: Date.now(),
    })
    .run();

  const created = db.select().from(columns).where(eq(columns.id, id)).get();
  res.status(201).json(created);
});

// Update a column's range, display mode, or name override
router.put('/:id', (req, res) => {
  const column = getByIdOrNotFound(columns, req.params.id, res, 'Column not found');
  if (!column) return;

  const { startWorkphaseId, endWorkphaseId, displayMode, name } = req.body;
  const nextStart = startWorkphaseId ?? column.startWorkphaseId;
  const nextEnd = endWorkphaseId ?? column.endWorkphaseId;

  const board = db.select().from(boards).where(eq(boards.id, column.boardId)).get()!;
  const { workphases: orderedWorkphases, rankMap } = getOrderedWorkphases(board.workflowId);

  const siblingColumns = db
    .select()
    .from(columns)
    .where(eq(columns.boardId, column.boardId))
    .all()
    .filter(c => c.id !== column.id);
  const range = { startWorkphaseId: nextStart, endWorkphaseId: nextEnd };
  const validation = validateColumnRange(range, rankMap, siblingColumns, orderedWorkphases);
  if (!validation.ok) {
    res.status(validation.status).json(validation.body);
    return;
  }

  let nextDisplayMode = column.displayMode;
  if (displayMode === 'expanded') nextDisplayMode = 'expanded';
  else if (displayMode === 'merged') nextDisplayMode = 'merged';

  db.update(columns)
    .set({
      name: name !== undefined ? name : column.name,
      startWorkphaseId: nextStart,
      endWorkphaseId: nextEnd,
      displayMode: nextDisplayMode,
    })
    .where(eq(columns.id, req.params.id))
    .run();

  const updated = db.select().from(columns).where(eq(columns.id, req.params.id)).get();
  res.json(updated);
});

// Reorder columns — accepts an array of { id, position } pairs
router.patch('/reorder', (req, res) => {
  const { columnOrders } = req.body;

  const validation = validateReorder(columns, columnOrders, 'column');
  if (!validation.ok) {
    res.status(validation.status).json(validation.body);
    return;
  }

  db.transaction(tx => applyReorderEntries(columns, validation.entries, tx));
  res.json({ success: true });
});

// Delete a column — always safe, items never reference columns directly
// (wiki boards-columns-unsorted §4)
router.delete('/:id', (req, res) => {
  const column = getByIdOrNotFound(columns, req.params.id, res, 'Column not found');
  if (!column) return;

  db.delete(columns).where(eq(columns.id, req.params.id)).run();
  res.status(204).send();
});

export default router;
