// Project request shapes, ordered compatibility errors, and serialized project responses. Neighbor
// selection and legal-parent checks remain domain behavior.
//
// A create's and an edit's fields are parsed one at a time (`common.ts::parseTypedField`), at the stage
// each one's 400 has always come at, since those 400s interleave with a lookup. A name is a string with
// something in it and a description a string or null, refused when sent as anything else
// (wiki api-standards §2.2).

import * as z from 'zod';
import { OBJECT_BODY_MESSAGE } from '../domain/fieldTypes.js';
import { workflowSchema } from './workflows.js';
import {
  firstFieldError,
  forbiddenPositionError,
  forbiddenPositionSchema,
  idSchema,
  nullableStringField,
  optionalReferenceSchema,
  reindexedPositionSchema,
  stringField,
  timestampSchema,
} from './common.js';

export const projectMoveSchema = z.looseObject({
  parentId: optionalReferenceSchema,
  prevId: optionalReferenceSchema,
  nextId: optionalReferenceSchema,
  position: forbiddenPositionSchema,
});

export function parseProjectMove(input: unknown) {
  const positionError = forbiddenPositionError(
    input,
    'position is not accepted: name a prevId or nextId to place the project instead',
  );
  if (positionError) return { error: positionError };
  // The route refuses any body that isn't an object before this runs; an array that reaches it anyway is
  // refused the same way, not read as an empty move.
  if (Array.isArray(input)) return { error: OBJECT_BODY_MESSAGE };
  const result = projectMoveSchema.safeParse(input);
  if (!result.success) return { error: firstFieldError(result.error, ['prevId', 'nextId', 'parentId']) };
  return { data: result.data };
}

// A name is a string with something in it: no name, an empty one or one of only spaces is no name
// (wiki project-tree §8). `\S` and `trim()` read the same set of whitespace.
const projectNameSchema = (missing: string) => stringField('name', missing).regex(/\S/, missing);

// POST /projects. A parent left out or null is the top level.
export const projectCreateSchema = z.looseObject({
  name: projectNameSchema('name is required'),
  description: nullableStringField('description')
    .optional()
    .describe('A string or null; an empty one is stored as null.'),
  parentId: optionalReferenceSchema,
});

// PUT /projects/:id. A field left out keeps its value; a parent left out keeps the parent.
export const projectUpdateSchema = z.looseObject({
  name: projectNameSchema('name cannot be empty').optional(),
  description: nullableStringField('description').optional().describe('A string or null.'),
  parentId: optionalReferenceSchema,
});

export const projectSchema = z.strictObject({
  id: idSchema,
  parentId: idSchema.nullable(),
  name: z.string(),
  description: z.string().nullable(),
  position: z.number().nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
export const projectWriteSchema = projectSchema.extend({ reindexed: z.array(reindexedPositionSchema).optional() });
export const projectListSchema = z.array(projectSchema);
export const projectDetailSchema = projectSchema.extend({ workflows: z.array(workflowSchema) });
export const projectDepthCapSchema = z.strictObject({ projectDepthCap: z.number().int() });
