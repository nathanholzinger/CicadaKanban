// Project move transport and response contracts. Array bodies retain their empty-move
// semantics; neighbor selection and legal-parent checks remain domain behavior.

import * as z from 'zod';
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
