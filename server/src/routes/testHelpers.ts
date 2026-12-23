// Routes for test setup. Mounted only when ENABLE_TEST_ROUTES=true, so none is ever
// exposed in production.

import { Router, type Response } from 'express';
import { eq } from 'drizzle-orm';
import type { SQLiteColumn, SQLiteTable, SQLiteUpdateSetSource } from 'drizzle-orm/sqlite-core';
import { db } from '../db/index.js';
import { items, projects, workphases } from '../db/schema.js';
import { resetTestDb } from '../db/resetTestDb.js';
import { referenceShapeError } from '../domain/references.js';
import { existsById } from '../lib/getOrNotFound.js';
import { trackingModeSchema } from '../schemas/items.js';

const router = Router();

type IdTable = SQLiteTable & { id: SQLiteColumn };

// Writes `values` straight to the row `id` names, or answers 404 with `notFound` when there's none.
function writeOrNotFound<T extends IdTable>(
  res: Response,
  table: T,
  id: string,
  values: SQLiteUpdateSetSource<T>,
  notFound: string,
): void {
  const result = db.update(table).set(values).where(eq(table.id, id)).run();
  if (result.changes === 0) {
    res.status(404).json({ error: notFound });
    return;
  }
  res.json({ ok: true });
}

// Truncate all user data and re-seed via the standard migration seed logic.
router.post('/reset', (_req, res) => {
  resetTestDb();
  res.json({ ok: true });
});

// Pin an item to an exact position, for scenarios that need a layout no
// request can produce. The item API takes no final position from any caller
// (wiki positioning §2), so this writes the row directly.
router.patch('/items/:id/position', (req, res) => {
  const { position } = req.body;
  if (typeof position !== 'number' || !Number.isFinite(position)) {
    res.status(400).json({ error: 'position must be a finite number' });
    return;
  }
  writeOrNotFound(res, items, req.params.id, { position }, 'Item not found');
});

// The same for an item's workphase, an id or `null`, for an item no write could
// leave there: one tracked by Quick that holds a workphase, or one in a workphase
// of another workflow. The workphase must exist: the column is a foreign key.
router.patch('/items/:id/workphase', (req, res) => {
  const { workphaseId } = req.body;
  const shapeError = referenceShapeError('workphaseId', workphaseId, { nullable: true });
  if (shapeError) {
    res.status(400).json({ error: shapeError });
    return;
  }
  if (workphaseId !== null && !existsById(workphases, workphaseId)) {
    res.status(400).json({ error: 'workphaseId names no workphase' });
    return;
  }
  writeOrNotFound(res, items, req.params.id, { workphaseId }, 'Item not found');
});

// The same for an item's saved Tracking choice, `quick` or `workflow`, for an item
// no write could leave saved as it: one with no project saved as Workflow, which a
// create refuses or saves as Quick (wiki item-status §2.2, §3.4).
router.patch('/items/:id/tracking-mode', (req, res) => {
  const parsed = trackingModeSchema.safeParse(req.body.trackingMode);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  writeOrNotFound(res, items, req.params.id, { trackingMode: parsed.data }, 'Item not found');
});

// The same for an item's creation time, so a test of an order by creation time,
// then id, can tell the two apart and build a tie: ids are random.
router.patch('/items/:id/created-at', (req, res) => {
  const { createdAt } = req.body;
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) {
    res.status(400).json({ error: 'createdAt must be a finite number' });
    return;
  }
  writeOrNotFound(res, items, req.params.id, { createdAt }, 'Item not found');
});

// The same for a project, which no request gives a chosen position, or none
// (`null`).
router.patch('/projects/:id/position', (req, res) => {
  const { position } = req.body;
  if (position !== null && (typeof position !== 'number' || !Number.isFinite(position))) {
    res.status(400).json({ error: 'position must be a finite number or null' });
    return;
  }
  writeOrNotFound(res, projects, req.params.id, { position }, 'Project not found');
});

// The same for a project's creation time, so a test of the tie-break (the order
// by position, then creation time) doesn't rest on two creates landing in
// different milliseconds.
router.patch('/projects/:id/created-at', (req, res) => {
  const { createdAt } = req.body;
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) {
    res.status(400).json({ error: 'createdAt must be a finite number' });
    return;
  }
  writeOrNotFound(res, projects, req.params.id, { createdAt }, 'Project not found');
});

// The same for a project's parent, to build a tree deeper than the project cap,
// which no project write produces.
router.patch('/projects/:id/parent', (req, res) => {
  const { parentId } = req.body;
  const shapeError = referenceShapeError('parentId', parentId, { nullable: true });
  if (shapeError) {
    res.status(400).json({ error: shapeError });
    return;
  }
  writeOrNotFound(res, projects, req.params.id, { parentId }, 'Project not found');
});

export default router;
