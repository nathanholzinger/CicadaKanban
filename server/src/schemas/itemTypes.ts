// Item type wire contracts: the serialized row and the routes' requests.
//
// An edit reads a name through its schema (`common.ts::parseField`) when it names one. A create reads
// its name by truthiness and trims it, so a name that isn't a string ends at the global handler's 500,
// and the document claims no type it doesn't enforce: it is `z.unknown()`, as a color is on both routes.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';

// A name is a string with something in it. `\S` and `trim()` read the same set of whitespace.
const itemTypeNameSchema = z.string().regex(/\S/);

export const itemTypeSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  color: z.string().nullable(),
  createdAt: timestampSchema,
});
export const itemTypeListSchema = z.array(itemTypeSchema);

// POST /item-types. The name is stored trimmed.
export const itemTypeCreateSchema = z.looseObject({
  name: z.unknown().describe('Required: a missing, empty or blank name is refused. A string.'),
  color: z.unknown().optional().describe('A string or null; left out is null.'),
});

// PUT /item-types/:id. A field left out keeps its value; a name that is named is stored trimmed.
export const itemTypeUpdateSchema = z.looseObject({
  name: itemTypeNameSchema.optional().describe('A string with something in it.'),
  color: z.unknown().optional().describe('A string; null clears it.'),
});
