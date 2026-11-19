// Project request shapes, ordered compatibility errors, and serialized project responses. Array bodies
// on a move retain their empty-move semantics; neighbor selection and legal-parent checks remain
// domain behavior.
//
// A create's and an edit's fields are parsed one at a time (`common.ts::parseField`), at the stage each
// one's 400 has always come at, since those 400s interleave with a lookup. A description is
// `z.unknown()`, as the items' free text is: it is stored as it comes.

import * as z from 'zod';
import { workflowSchema } from './workflows.js';
import {
  firstFieldError,
  forbiddenPositionError,
  forbiddenPositionSchema,
  idSchema,
  optionalReferenceSchema,
  reindexedPositionSchema,
  timestampSchema,
} from './common.js';

export const projectMoveFieldsSchema = z.looseObject({
  parentId: optionalReferenceSchema,
  prevId: optionalReferenceSchema,
  nextId: optionalReferenceSchema,
  position: forbiddenPositionSchema,
});
export const projectMoveSchema = z.union([projectMoveFieldsSchema, z.array(z.unknown())]);

export function parseProjectMove(input: unknown) {
  const positionError = forbiddenPositionError(
    input,
    'position is not accepted: name a prevId or nextId to place the project instead',
  );
  if (positionError) return { error: positionError };
  const normalized = Array.isArray(input) ? {} : input;
  const result = projectMoveFieldsSchema.safeParse(normalized);
  if (!result.success) return { error: firstFieldError(result.error, ['prevId', 'nextId', 'parentId']) };
  return { data: result.data };
}

// A name is a string with something in it: no name, an empty one or one of only spaces is no name
// (wiki project-tree §8). `\S` and `trim()` read the same set of whitespace.
const projectNameSchema = z.string().regex(/\S/);

// POST /projects. A parent left out or null is the top level.
export const projectCreateSchema = z.looseObject({
  name: projectNameSchema,
  description: z.unknown().optional().describe('A string; an empty one is stored as null.'),
  parentId: optionalReferenceSchema,
});

// PUT /projects/:id. A field left out keeps its value; a parent left out keeps the parent.
export const projectUpdateSchema = z.looseObject({
  name: projectNameSchema.optional(),
  description: z.unknown().optional().describe('A string or null.'),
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
