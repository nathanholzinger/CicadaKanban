// Label wire contracts: the serialized row and the routes' requests. A label is global, not scoped to a
// workflow. A create's name and color are strings, and an assignment's label is a reference (a string
// naming a label), each refused when sent as anything else (wiki api-standards §2.2, §2.4).

import * as z from 'zod';
import { idSchema, stringField, timestampSchema } from './common.js';

export const labelSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  color: z.string(),
  createdAt: timestampSchema,
});
export const labelListSchema = z.array(labelSchema);

// POST /labels.
const nameAndColorMissing = 'name and color are required';
export const labelCreateSchema = z.looseObject({
  name: stringField('name', nameAndColorMissing).describe('Required: a missing or empty name is refused. A string.'),
  color: stringField('color', nameAndColorMissing).describe('Required: a missing or empty color is refused. A string.'),
});

// POST /labels/item/:itemId. A label the item already has is a success that writes nothing.
export const labelAssignSchema = z.looseObject({
  labelId: idSchema.describe('Required: an existing label. A missing or empty one is refused.'),
});
