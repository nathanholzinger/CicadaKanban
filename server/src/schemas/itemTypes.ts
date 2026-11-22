// Item type wire contracts: the serialized row and the routes' requests.
//
// A create and an edit read a name through its schema (`common.ts::parseTypedField`), an edit when it
// names one: a string with something in it. A color is a string or null. Anything else is refused
// (wiki api-standards §2.2).

import * as z from 'zod';
import { idSchema, nullableStringField, stringField, timestampSchema } from './common.js';

// A name is a string with something in it. `\S` and `trim()` read the same set of whitespace.
const itemTypeNameSchema = (field: string, missing: string, blank = missing) =>
  stringField(field, missing).regex(/\S/, blank);

export const itemTypeSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  color: z.string().nullable(),
  createdAt: timestampSchema,
});
export const itemTypeListSchema = z.array(itemTypeSchema);

// POST /item-types. The name is stored trimmed.
export const itemTypeCreateSchema = z.looseObject({
  name: itemTypeNameSchema('name', 'name is required').describe(
    'Required: a missing, empty or blank name is refused. A string.',
  ),
  color: nullableStringField('color').optional().describe('A string or null; left out is null.'),
});

// PUT /item-types/:id. A field left out keeps its value; a name that is named is stored trimmed.
export const itemTypeUpdateSchema = z.looseObject({
  name: itemTypeNameSchema('name', 'name must be a non-empty string')
    .optional()
    .describe('A string with something in it.'),
  color: nullableStringField('color').optional().describe('A string or null; null clears it.'),
});
