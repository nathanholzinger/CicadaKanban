import { Router } from 'express';
import { db, type Tx } from '../db/index.js';
import { items, workflows, workphases } from '../db/schema.js';
import { and, asc, eq, isNull, or } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { findColumnsMixingTerminalAfterFlip, shrinkColumnsForDeletedWorkphase } from '../lib/columnRanges.js';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { leftOut } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';
import { workphasesInOrder } from '../lib/workphaseOrder.js';
import { applyReorderEntries, validateReorder } from '../lib/reorder.js';
import { nextPosition, resolveAppendPosition } from '../lib/positionResolver.js';
import { positionScopeFor } from '../lib/itemPositionScope.js';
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
  const terminalField = parseTypedField(workphaseCreateSchema, 'isTerminal', req.body.isTerminal);
  if ('error' in terminalField) return refuse(res, terminalField.error);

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
      isTerminal: terminalField.value ? 1 : 0,
      createdAt: Date.now(),
    })
    .run();

  const created = db.select().from(workphases).where(eq(workphases.id, id)).get();
  res.status(201).json(created);
});

// Update a workphase (name, notification/terminal flags)
router.put('/:id', requireObjectBody, (req, res) => {
  const workphase = getByIdOrNotFound(workphases, req.params.id, res, 'Workphase not found');
  if (!workphase) return;

  const nameField = parseTypedField(workphaseUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const notifyField = parseTypedField(workphaseUpdateSchema, 'triggersNotification', req.body.triggersNotification);
  if ('error' in notifyField) return refuse(res, notifyField.error);
  const terminalField = parseTypedField(workphaseUpdateSchema, 'isTerminal', req.body.isTerminal);
  if ('error' in terminalField) return refuse(res, terminalField.error);
  const { value: name } = nameField;
  const { value: triggersNotification } = notifyField;
  const { value: isTerminal } = terminalField;
  const isTerminalChanging = isTerminal !== undefined && Boolean(isTerminal) !== Boolean(workphase.isTerminal);

  // A flip can break the "no column spans both a terminal and a
  // non-terminal workphase" invariant validateColumnRange enforces at
  // column create/update time — re-check it here, before writing anything.
  if (isTerminalChanging) {
    const conflicts = findColumnsMixingTerminalAfterFlip(db, workphase.workflowId, req.params.id, Boolean(isTerminal));
    if (conflicts.length > 0) {
      res.status(400).json({
        error: `Would leave column "${conflicts[0].name ?? conflicts[0].id}" spanning both a terminal (done) and a non-terminal workphase`,
        conflictingColumnId: conflicts[0].id,
      });
      return;
    }
  }

  db.transaction(tx => {
    tx.update(workphases)
      .set({
        name: name ?? workphase.name,
        triggersNotification:
          triggersNotification !== undefined ? (triggersNotification ? 1 : 0) : workphase.triggersNotification,
        isTerminal: isTerminal !== undefined ? (isTerminal ? 1 : 0) : workphase.isTerminal,
      })
      .where(eq(workphases.id, req.params.id))
      .run();

    // A flip leaves items already sitting in this workphase stale — they
    // keep whichever of position/completedAt matched the *old* status.
    // Backfill only detached/root items (attached children never touch
    // position/completedAt regardless of their workphase's terminal status,
    // wiki item-attachment §2) so their order is preserved rather than
    // collapsing to an arbitrary tie.
    if (isTerminalChanging) {
      backfillItemsForTerminalFlip(tx, req.params.id, Boolean(isTerminal));
    }
  });

  const updated = db.select().from(workphases).where(eq(workphases.id, req.params.id)).get();
  res.json(updated);
});

// See the PUT handler above. Keeps the active/done split true when a
// workphase's own terminal flag flips (wiki item-positioning §6).
// `newIsTerminal` is the workphase's new status, already updated within the
// same transaction this runs in.
function backfillItemsForTerminalFlip(tx: Tx, workphaseId: string, newIsTerminal: boolean): void {
  const notAttachedWithParent = or(eq(items.isAttached, 0), isNull(items.parentId))!;

  if (newIsTerminal) {
    // Was active, now terminal: assign completedAt in the same relative
    // order as the existing position (ascending), so a done list's
    // completedAt-ascending order doesn't collapse every item to the same
    // "0" tie — position is cleared, as `itemHierarchy.ts::applyHierarchyRequest`
    // does for a single item's terminal transition.
    const activeItems = tx
      .select({ id: items.id })
      .from(items)
      .where(and(eq(items.workphaseId, workphaseId), notAttachedWithParent))
      .orderBy(asc(items.position))
      .all();
    const now = Date.now();
    activeItems.forEach((item, index) => {
      tx.update(items)
        .set({ position: null, completedAt: now + index, updatedAt: now })
        .where(eq(items.id, item.id))
        .run();
    });
  } else {
    // Was terminal, now active: give each item a fresh workflow-wide
    // position, appended one at a time in completedAt-ascending order (so
    // the item that "finished" first reopens at the front) — the same
    // append-and-clear-completedAt rule `itemHierarchy.ts::applyHierarchyRequest`
    // applies when reopening a single done item.
    const doneItems = tx
      .select({ id: items.id })
      .from(items)
      .where(and(eq(items.workphaseId, workphaseId), notAttachedWithParent))
      .orderBy(asc(items.completedAt))
      .all();
    for (const item of doneItems) {
      const position = resolveAppendPosition(
        items,
        positionScopeFor({ isAttached: false, parentId: null, workphaseId }, item.id, tx),
        tx,
      );
      tx.update(items).set({ position, completedAt: null, updatedAt: Date.now() }).where(eq(items.id, item.id)).run();
    }
  }
}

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
// their workphaseId (ON DELETE SET NULL), so they survive and surface as
// "Unknown status" in the board's unsorted bucket until re-filed.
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
