// Shared wire primitives. Storage rows remain Drizzle-owned; these definitions describe
// serialized API values: ids, timestamps, the position scope and side enums, the reindexed
// pair, the error envelope, the id path parameters, the forbidden-position guard and the
// message helpers for a schema's failure: schemaErrorMessage, forbiddenPositionError and
// firstFieldError.

import * as z from 'zod';
import { positionScopes, sides } from '../domain/positioning.js';
import { referenceShapeError } from '../domain/references.js';

export const idSchema = z.string();
export const optionalReferenceSchema = idSchema.nullable().optional();
export const timestampSchema = z.number().int();
export const positionScopeSchema = z.enum(positionScopes);
export const sideSchema = z.enum(sides);
export const reindexedPositionSchema = z.strictObject({ id: idSchema, position: z.number() });
export const errorSchema = z.strictObject({ error: z.string() });
export const idParamsSchema = z.object({ id: idSchema });
export const forbiddenPositionSchema = z.never().optional();

export function schemaErrorMessage(error: z.ZodError): string {
  return error.issues.map(issue => issue.message).join('; ');
}

/**
 * The message for a body that names `position`, or null when it doesn't. A write names a neighbor
 * instead (wiki positioning §2), and the refusal comes before any other shape check. Destructuring
 * keeps the missing-body TypeError that reaches the global error handler.
 */
export function forbiddenPositionError(input: unknown, message: string): string | null {
  const { position } = input as Record<string, unknown>;
  return forbiddenPositionSchema.safeParse(position).success ? null : message;
}

/**
 * The message for the first of `fields`, in that order, that `error` failed on. A reference field's
 * message is `referenceShapeError`'s (a string or null, wiki row-references §1); `messages` names
 * the ones that read otherwise. A failure that no listed field matches means a schema field is
 * missing from the list: it is rethrown, a defect for the global handler and `parseParity.test.ts`
 * to surface rather than a client error with a message made up for it.
 */
export function firstFieldError(
  error: z.ZodError,
  fields: readonly string[],
  messages: Record<string, string> = {},
): string {
  for (const field of fields) {
    if (error.issues.some(issue => issue.path[0] === field)) {
      return messages[field] ?? referenceShapeError(field, undefined, { nullable: true })!;
    }
  }
  throw error;
}
