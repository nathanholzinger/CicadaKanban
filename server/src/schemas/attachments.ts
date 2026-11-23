// Attachment wire contracts: the serialized row and the create's request. A create's type, label, link
// and file path are strings (a link and a file path may be null), refused when sent as anything else
// (wiki api-standards §2.2). Its metadata is any JSON value.

import * as z from 'zod';
import { idSchema, nullableStringField, stringField, timestampSchema } from './common.js';

export const attachmentSchema = z.strictObject({
  id: idSchema,
  itemId: idSchema,
  type: z.string(),
  label: z.string(),
  externalUrl: z.string().nullable(),
  filePath: z.string().nullable(),
  metadata: z.string().nullable(),
  createdAt: timestampSchema,
});
export const attachmentListSchema = z.array(attachmentSchema);

// POST /attachments/item/:itemId. The item is looked up first; one that names no row is a 404.
const typeAndLabelMissing = 'type and label are required';
export const attachmentCreateSchema = z.looseObject({
  type: stringField('type', typeAndLabelMissing).describe(
    'Required: a missing or empty type is refused. A string; any is stored, though the UI offers four.',
  ),
  label: stringField('label', typeAndLabelMissing).describe('Required: a missing or empty label is refused. A string.'),
  externalUrl: nullableStringField('externalUrl')
    .optional()
    .describe('A string or null; an empty one is stored as null.'),
  filePath: nullableStringField('filePath').optional().describe('A string or null; an empty one is stored as null.'),
  metadata: z
    .unknown()
    .optional()
    .describe('Any JSON value. A falsy one (null, false, 0 or "") is stored as null, anything else as its JSON text.'),
});
