import { Router } from 'express';
import { db } from '../db/index.js';
import { itemTypes } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseTypedField } from '../schemas/common.js';
import { itemTypeCreateSchema, itemTypeUpdateSchema } from '../schemas/itemTypes.js';

const router = Router();

// List all item types
router.get('/', (_req, res) => {
  const types = db.select().from(itemTypes).all();
  res.json(types);
});

// Create an item type
router.post('/', requireObjectBody, (req, res) => {
  const nameField = parseTypedField(itemTypeCreateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const colorField = parseTypedField(itemTypeCreateSchema, 'color', req.body.color);
  if ('error' in colorField) return refuse(res, colorField.error);

  const id = randomUUID();
  const now = Date.now();

  db.insert(itemTypes)
    .values({
      id,
      name: nameField.value.trim(),
      color: colorField.value ?? null,
      createdAt: now,
    })
    .run();

  const created = db.select().from(itemTypes).where(eq(itemTypes.id, id)).get();
  res.status(201).json(created);
});

// Update an item type
router.put('/:id', requireObjectBody, (req, res) => {
  const existing = getByIdOrNotFound(itemTypes, req.params.id, res, 'Item type not found');
  if (!existing) return;

  const updates: Record<string, unknown> = {};
  // Rejects an empty or whitespace name, as POST does, and a name that isn't a string.
  const nameField = parseTypedField(itemTypeUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const colorField = parseTypedField(itemTypeUpdateSchema, 'color', req.body.color);
  if ('error' in colorField) return refuse(res, colorField.error);
  if (nameField.value !== undefined) updates.name = nameField.value.trim();
  if (colorField.value !== undefined) updates.color = colorField.value;

  if (Object.keys(updates).length === 0) {
    res.json(existing);
    return;
  }

  db.update(itemTypes).set(updates).where(eq(itemTypes.id, req.params.id)).run();

  const updated = db.select().from(itemTypes).where(eq(itemTypes.id, req.params.id)).get();
  res.json(updated);
});

// Delete an item type. Items using it are not blocked — the FK nulls their
// `type` (ON DELETE SET NULL), leaving them typeless.
router.delete('/:id', (req, res) => {
  const existing = getByIdOrNotFound(itemTypes, req.params.id, res, 'Item type not found');
  if (!existing) return;

  db.delete(itemTypes).where(eq(itemTypes.id, req.params.id)).run();
  res.status(204).send();
});

export default router;
