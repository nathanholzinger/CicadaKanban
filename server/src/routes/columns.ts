import { Router } from 'express';
import { db } from '../db/index.js';
import { boards, columns } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { validateColumnRange } from '../lib/columnRanges.js';
import { getOrderedWorkphases } from '../lib/workphaseOrder.js';
import { getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { leftOut } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';
import { applyReorderEntries, validateReorder } from '../lib/reorder.js';
import { nextPosition } from '../lib/positionResolver.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseField, parseTypedField } from '../schemas/common.js';
import { columnCreateSchema, columnUpdateSchema } from '../schemas/columns.js';

const router = Router();

// A create's reference, read through its schema: the typed id, or the 400's message.
const referenceOf = (field: 'boardId' | 'startWorkphaseId' | 'endWorkphaseId', value: unknown) =>
  parseField(columnCreateSchema, field, value, referenceShapeMessage(field, false));

// Create a column on a board — start/end define a contiguous workphase range
router.post('/', requireObjectBody, (req, res) => {
  const { boardId: boardInput, startWorkphaseId: startInput, endWorkphaseId: endInput } = req.body;

  if (leftOut(boardInput) || leftOut(startInput) || leftOut(endInput)) {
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

  // The board is a reference in the body, so one that names no row is a 400, not a 404 (wiki api-standards §2.4).
  const board = db.select().from(boards).where(eq(boards.id, boardId)).get();
  if (!board) return refuse(res, 'boardId does not reference an existing board');

  const { workphases: orderedWorkphases, rankMap } = getOrderedWorkphases(board.workflowId);

  const siblingColumns = db.select().from(columns).where(eq(columns.boardId, boardId)).all();
  const range = { startWorkphaseId, endWorkphaseId };
  const validation = validateColumnRange(range, rankMap, siblingColumns, orderedWorkphases);
  if (!validation.ok) {
    res.status(validation.status).json(validation.body);
    return;
  }

  const modeField = parseTypedField(columnCreateSchema, 'displayMode', req.body.displayMode);
  if ('error' in modeField) return refuse(res, modeField.error);
  const nameField = parseTypedField(columnCreateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);

  const id = randomUUID();

  db.insert(columns)
    .values({
      id,
      boardId,
      name: nameField.value || null,
      startWorkphaseId,
      endWorkphaseId,
      // `merged` unless the create asks for `expanded` (wiki boards-columns-unsorted §4).
      displayMode: modeField.value === 'expanded' ? 'expanded' : 'merged',
      position: nextPosition(siblingColumns),
      createdAt: Date.now(),
    })
    .run();

  const created = db.select().from(columns).where(eq(columns.id, id)).get();
  res.status(201).json(created);
});

// Update a column's range, display mode, or name override
router.put('/:id', requireObjectBody, (req, res) => {
  const column = getByIdOrNotFound(columns, req.params.id, res, 'Column not found');
  if (!column) return;

  // A range end is a reference: left out keeps the column's, and one that isn't a string is refused as
  // mistyped, where a string that isn't a workphase of the board is the range check's (wiki api-standards §2.2).
  const startField = parseField(
    columnUpdateSchema,
    'startWorkphaseId',
    req.body.startWorkphaseId,
    referenceShapeMessage('startWorkphaseId', false),
  );
  if ('error' in startField) return refuse(res, startField.error);
  const endField = parseField(
    columnUpdateSchema,
    'endWorkphaseId',
    req.body.endWorkphaseId,
    referenceShapeMessage('endWorkphaseId', false),
  );
  if ('error' in endField) return refuse(res, endField.error);
  const nextStart = startField.value ?? column.startWorkphaseId;
  const nextEnd = endField.value ?? column.endWorkphaseId;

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

  const modeField = parseTypedField(columnUpdateSchema, 'displayMode', req.body.displayMode);
  if ('error' in modeField) return refuse(res, modeField.error);
  const nameField = parseTypedField(columnUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);

  let nextDisplayMode = column.displayMode;
  if (modeField.value === 'expanded') nextDisplayMode = 'expanded';
  else if (modeField.value === 'merged') nextDisplayMode = 'merged';

  db.update(columns)
    .set({
      name: nameField.value !== undefined ? nameField.value : column.name,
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
router.patch('/reorder', requireObjectBody, (req, res) => {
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
