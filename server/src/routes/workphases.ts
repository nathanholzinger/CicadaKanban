import { Router } from 'express';
import { db } from '../db/index.js';
import { workflows, workphases } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { shrinkColumnsForDeletedWorkphase } from '../lib/columnRanges.js';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { leftOut } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';
import { workphasesInOrder } from '../lib/workphaseOrder.js';
import { applyReorderEntries, validateReorder } from '../lib/reorder.js';
import { nextPosition } from '../lib/positionResolver.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseField, parseTypedField } from '../schemas/common.js';
import { workphaseCreateSchema, workphaseUpdateSchema } from '../schemas/workphases.js';

const router = Router();

// Create a workphase on a workflow
router.post('/', requireObjectBody, (req, res) => {
  const { workflowId: workflowInput, name: nameInput } = req.body;

  if (leftOut(workflowInput) || leftOut(nameInput)) return refuse(res, 'workflowId and name are required');
  // The workflow's shape is its schema's, asked where its 400 has always come.
  const workflow = parseField(
    workphaseCreateSchema,
    'workflowId',
    workflowInput,
    referenceShapeMessage('workflowId', false),
  );
  if ('error' in workflow) return refuse(res, workflow.error);
  const workflowId = workflow.value;
  // A bogus workflowId would otherwise surface as an opaque FK-violation 500.
  if (!existsById(workflows, workflowId)) return refuse(res, 'workflowId does not reference an existing workflow');

  const nameField = parseTypedField(workphaseCreateSchema, 'name', nameInput);
  if ('error' in nameField) return refuse(res, nameField.error);
  const notifyField = parseTypedField(workphaseCreateSchema, 'triggersNotification', req.body.triggersNotification);
  if ('error' in notifyField) return refuse(res, notifyField.error);

  const existing = workphasesInOrder(workflowId);

  const id = randomUUID();

  // Appended after every other workphase, so no column covers it (wiki boards-columns-unsorted §8).
  db.insert(workphases)
    .values({
      id,
      workflowId,
      name: nameField.value,
      position: nextPosition(existing),
      triggersNotification: notifyField.value ? 1 : 0,
      createdAt: Date.now(),
    })
    .run();

  const created = db.select().from(workphases).where(eq(workphases.id, id)).get()!;
  res.status(201).json(created);
});

// Update a workphase (name, notification flag)
router.put('/:id', requireObjectBody, (req, res) => {
  const workphase = getByIdOrNotFound(workphases, req.params.id, res, 'Workphase not found');
  if (!workphase) return;

  const nameField = parseTypedField(workphaseUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const notifyField = parseTypedField(workphaseUpdateSchema, 'triggersNotification', req.body.triggersNotification);
  if ('error' in notifyField) return refuse(res, notifyField.error);
  const { value: name } = nameField;
  const { value: triggersNotification } = notifyField;

  db.update(workphases)
    .set({
      name: name ?? workphase.name,
      triggersNotification:
        triggersNotification !== undefined ? (triggersNotification ? 1 : 0) : workphase.triggersNotification,
    })
    .where(eq(workphases.id, req.params.id))
    .run();

  const updated = db.select().from(workphases).where(eq(workphases.id, req.params.id)).get()!;
  res.json(updated);
});

// Reorder workphases — accepts an array of { id, position } pairs
router.patch('/reorder', requireObjectBody, (req, res) => {
  const { workphaseOrders } = req.body;

  const validation = validateReorder(workphases, workphaseOrders, 'workphase');
  if (!validation.ok) {
    res.status(validation.status).json(validation.body);
    return;
  }

  db.transaction(tx => applyReorderEntries(workphases, validation.entries, tx));
  res.json({ success: true });
});

// Delete a workphase. Items in it are not blocked or deleted — the FK nulls
// their workphaseId (ON DELETE SET NULL), so they survive and, when Active,
// surface in the board's unsorted bucket, under "Unknown workphase", or under
// "Active (no workphases)" when it was the workflow's last, until re-filed.
router.delete('/:id', (req, res) => {
  const workphase = getByIdOrNotFound(workphases, req.params.id, res, 'Workphase not found');
  if (!workphase) return;

  const { shrunkColumns, deletedColumns } = db.transaction(tx => {
    const result = shrinkColumnsForDeletedWorkphase(tx, req.params.id, workphase.workflowId);
    tx.delete(workphases).where(eq(workphases.id, req.params.id)).run();
    return result;
  });

  if (shrunkColumns.length > 0 || deletedColumns.length > 0) {
    res.status(200).json({ shrunkColumns, deletedColumns });
    return;
  }
  res.status(204).send();
});

export default router;
