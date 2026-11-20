// Attachment wire contracts: the serialized row and the create's request. Nothing checks a create's
// values beyond a type and a label being present, so each is `z.unknown()`: the route reads them by
// truthiness and stores them as they come, and the document claims no type it doesn't enforce.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';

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

// POST /attachments/item/:itemId. The item is not looked up: one that names no row ends at the foreign key.
export const attachmentCreateSchema = z.looseObject({
  type: z
    .unknown()
    .describe('Required: a missing or empty type is refused. A string; any is stored, though the UI offers four.'),
  label: z.unknown().describe('Required: a missing or empty label is refused. A string.'),
  externalUrl: z.unknown().optional().describe('A string; an empty one is stored as null.'),
  filePath: z.unknown().optional().describe('A string; an empty one is stored as null.'),
  metadata: z.unknown().optional().describe('Any JSON value; stored as its JSON text, or as null when empty.'),
});
