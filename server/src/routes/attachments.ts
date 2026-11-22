import { Router } from 'express';
import { db } from '../db/index.js';
import { attachments, items } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { leftOut } from '../domain/fieldTypes.js';
import { getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseTypedField } from '../schemas/common.js';
import { attachmentCreateSchema } from '../schemas/attachments.js';

const router = Router();

// An item's attachments. An item that names no row is a 404, and one that has none is an empty list
// (wiki api-standards §3).
router.get('/item/:itemId', (req, res) => {
  if (!getByIdOrNotFound(items, req.params.itemId, res, 'Item not found')) return;
  const rows = db.select().from(attachments).where(eq(attachments.itemId, req.params.itemId)).all();
  res.json(rows);
});

router.post('/item/:itemId', requireObjectBody, (req, res) => {
  if (!getByIdOrNotFound(items, req.params.itemId, res, 'Item not found')) return;

  const { type, label, externalUrl, filePath, metadata } = req.body;
  if (leftOut(type) || leftOut(label)) return refuse(res, 'type and label are required');
  const typeField = parseTypedField(attachmentCreateSchema, 'type', type);
  if ('error' in typeField) return refuse(res, typeField.error);
  const labelField = parseTypedField(attachmentCreateSchema, 'label', label);
  if ('error' in labelField) return refuse(res, labelField.error);
  const urlField = parseTypedField(attachmentCreateSchema, 'externalUrl', externalUrl);
  if ('error' in urlField) return refuse(res, urlField.error);
  const pathField = parseTypedField(attachmentCreateSchema, 'filePath', filePath);
  if ('error' in pathField) return refuse(res, pathField.error);

  const id = randomUUID();
  db.insert(attachments)
    .values({
      id,
      itemId: req.params.itemId,
      type: typeField.value,
      label: labelField.value,
      externalUrl: urlField.value || null,
      filePath: pathField.value || null,
      metadata: metadata ? JSON.stringify(metadata) : null,
      createdAt: Date.now(),
    })
    .run();
  const created = db.select().from(attachments).where(eq(attachments.id, id)).get();
  res.status(201).json(created);
});

router.delete('/:id', (req, res) => {
  if (!getByIdOrNotFound(attachments, req.params.id, res, 'Attachment not found')) return;
  db.delete(attachments).where(eq(attachments.id, req.params.id)).run();
  res.status(204).send();
});

export default router;
