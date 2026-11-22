import { Router } from 'express';
import { db } from '../db/index.js';
import { items, labels, itemLabels } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { leftOut } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseField, parseTypedField } from '../schemas/common.js';
import { labelAssignSchema, labelCreateSchema } from '../schemas/labels.js';

const router = Router();

router.get('/', (_req, res) => {
  const rows = db.select().from(labels).all();
  res.json(rows);
});

router.post('/', requireObjectBody, (req, res) => {
  const { name, color } = req.body;
  if (leftOut(name) || leftOut(color)) return refuse(res, 'name and color are required');
  const nameField = parseTypedField(labelCreateSchema, 'name', name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const colorField = parseTypedField(labelCreateSchema, 'color', color);
  if ('error' in colorField) return refuse(res, colorField.error);
  const id = randomUUID();
  db.insert(labels).values({ id, name: nameField.value, color: colorField.value, createdAt: Date.now() }).run();
  const created = db.select().from(labels).where(eq(labels.id, id)).get();
  res.status(201).json(created);
});

router.delete('/:id', (req, res) => {
  if (!getByIdOrNotFound(labels, req.params.id, res, 'Label not found')) return;
  // itemLabels join rows cascade on label delete (FK ON DELETE CASCADE)
  db.delete(labels).where(eq(labels.id, req.params.id)).run();
  res.status(204).send();
});

// Item label assignments
// An item's labels. An item that names no row is a 404, and one that has none is an empty list
// (wiki api-standards §3).
router.get('/item/:itemId', (req, res) => {
  if (!getByIdOrNotFound(items, req.params.itemId, res, 'Item not found')) return;
  const rows = db
    .select({ label: labels })
    .from(itemLabels)
    .innerJoin(labels, eq(itemLabels.labelId, labels.id))
    .where(eq(itemLabels.itemId, req.params.itemId))
    .all()
    .map(r => r.label);
  res.json(rows);
});

router.post('/item/:itemId', requireObjectBody, (req, res) => {
  if (!getByIdOrNotFound(items, req.params.itemId, res, 'Item not found')) return;

  // The label is a reference in the body: present, a string, then naming a label, or a 400, where the
  // item in the path that names no row is a 404 (wiki api-standards §2.4, §3).
  const { labelId: labelInput } = req.body;
  if (leftOut(labelInput)) return refuse(res, 'labelId is required');
  const labelField = parseField(labelAssignSchema, 'labelId', labelInput, referenceShapeMessage('labelId', false));
  if ('error' in labelField) return refuse(res, labelField.error);
  const labelId = labelField.value;
  if (!existsById(labels, labelId)) return refuse(res, 'labelId does not reference an existing label');
  try {
    db.insert(itemLabels).values({ itemId: req.params.itemId, labelId }).run();
  } catch (err) {
    if ((err as { code?: string }).code !== 'SQLITE_CONSTRAINT_PRIMARYKEY') {
      console.error('Failed to assign label:', err);
      res.status(500).json({ error: 'Failed to assign label' });
      return;
    }
    // already assigned — idempotent success
  }
  res.status(201).json({ success: true });
});

// Removing a link that isn't there is a 204 when the item and the label both exist; either one that
// names no row is a 404 (wiki api-standards §3).
router.delete('/item/:itemId/:labelId', (req, res) => {
  if (!getByIdOrNotFound(items, req.params.itemId, res, 'Item not found')) return;
  if (!getByIdOrNotFound(labels, req.params.labelId, res, 'Label not found')) return;
  db.delete(itemLabels)
    .where(and(eq(itemLabels.itemId, req.params.itemId), eq(itemLabels.labelId, req.params.labelId)))
    .run();
  res.status(204).send();
});

export default router;
