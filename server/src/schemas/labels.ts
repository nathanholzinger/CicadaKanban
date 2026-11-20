// Label wire contracts: the serialized row and the routes' requests. A label is global, not scoped to a
// workflow. Nothing checks a create's or an assignment's values beyond their presence, so each is
// `z.unknown()`: the routes read them by truthiness and hand them to the database as they come, and the
// document claims no type it doesn't enforce.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';

export const labelSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  color: z.string(),
  createdAt: timestampSchema,
});
export const labelListSchema = z.array(labelSchema);

// POST /labels.
export const labelCreateSchema = z.looseObject({
  name: z.unknown().describe('Required: a missing or empty name is refused. A string.'),
  color: z.unknown().describe('Required: a missing or empty color is refused. A string.'),
});

// POST /labels/item/:itemId. A label the item already has is a success that writes nothing.
export const labelAssignSchema = z.looseObject({
  labelId: z
    .unknown()
    .describe('Required: an existing label. A missing or empty one is refused; its type is not checked.'),
});
