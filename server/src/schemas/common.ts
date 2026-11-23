// Shared wire primitives. Storage rows remain Drizzle-owned; these definitions describe
// serialized API values: ids, timestamps, the position scope and side enums, the reindexed
// pair, the error envelope, the id path parameters, the forbidden-position guard and the
// message helpers for a schema's failure: schemaErrorMessage, forbiddenPositionError,
// firstFieldError, parseField, parseReferenceField and parseTypedField, the typed fields a write reads
// (stringField, nullableStringField and booleanField: wiki api-standards §2.2), and the reorder list the
// workphase and column routes share: its entry, its answers and parseReorderOrders.

import * as z from 'zod';
import { positionScopes, sides } from '../domain/positioning.js';
import { fieldTypeMessage } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';

export const idSchema = z.string();
export const optionalReferenceSchema = idSchema.nullable().optional();
export const timestampSchema = z.number().int();
export const positionScopeSchema = z.enum(positionScopes);
export const sideSchema = z.enum(sides);
export const reindexedPositionSchema = z.strictObject({ id: idSchema, position: z.number() });
export const errorSchema = z.strictObject({ error: z.string() });
export const idParamsSchema = z.object({ id: idSchema });
export const forbiddenPositionSchema = z.never().optional();
// An entry of a reorder list: the row and the position it takes. Unknown keys are ignored.
export const reorderEntrySchema = z.looseObject({ id: idSchema, position: z.number() });
export const reorderedSchema = z.strictObject({ success: z.literal(true) });
// The answer of a write that returns nothing but that it happened.
export const successSchema = z.strictObject({ success: z.literal(true) });
// The 400 of a reorder: the error, and the ids that name no row when that is what it refuses.
export const missingIdsErrorSchema = z.strictObject({ error: z.string(), missingIds: z.array(idSchema).optional() });

// The fields a write reads, each refused when sent as another JSON type, with the message of
// `domain/fieldTypes.ts` and nothing converted (wiki api-standards §2.2). `missing` is the message of a
// field a route requires when it is left out, which each route words its own way; `null` is another type
// except for the fields that take it.
export const stringField = (field: string, missing?: string) =>
  z.string({
    error: issue => (issue.input === undefined && missing ? missing : fieldTypeMessage(field, 'string')),
  });
export const nullableStringField = (field: string) =>
  z.string({ error: fieldTypeMessage(field, 'string', true) }).nullable();
export const booleanField = (field: string) => z.boolean({ error: fieldTypeMessage(field, 'boolean') });

export function schemaErrorMessage(error: z.ZodError): string {
  return error.issues.map(issue => issue.message).join('; ');
}

/**
 * The message for a body that names `position`, or null when it doesn't. A write names a neighbor
 * instead (wiki positioning §2), and the refusal comes before any other shape check. Both callers run
 * behind `requireObjectBody`, so a body that isn't an object never gets here. Destructuring keeps the
 * TypeError a direct call with a missing one raises, which `parseParity.test.ts` pins.
 */
export function forbiddenPositionError(input: unknown, message: string): string | null {
  const { position } = input as Record<string, unknown>;
  return forbiddenPositionSchema.safeParse(position).success ? null : message;
}

/**
 * The message for the first of `fields`, in that order, that `error` failed on. A reference field's
 * message is `domain/references.ts`'s (a string or null, wiki row-references §1); `messages` names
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
      return messages[field] ?? referenceShapeMessage(field, true);
    }
  }
  throw error;
}

/**
 * One field of an object schema, parsed on its own value: the typed value, or the 400's message,
 * which the caller names since only it knows what the field must be. A handler whose 400s interleave
 * with its row lookups asks at the stage each has always come at, so the order of a request's
 * refusals stays what it was while the field's shape has the one source the contract document is
 * generated from.
 */
export function parseField<S extends z.ZodObject, K extends keyof S['shape'] & string>(
  schema: S,
  field: K,
  value: unknown,
  message: string,
): { error: string } | { value: S['shape'][K] extends z.ZodType ? z.output<S['shape'][K]> : never } {
  const result = (schema.shape[field] as z.ZodType).safeParse(value);
  return result.success ? { value: result.data as never } : { error: message };
}

/**
 * One field of an object schema, parsed on its own value with the message its own schema words (a typed
 * field's, from `stringField` and its siblings): the typed value, or the 400's message.
 */
export function parseTypedField<S extends z.ZodObject, K extends keyof S['shape'] & string>(
  schema: S,
  field: K,
  value: unknown,
): { error: string } | { value: S['shape'][K] extends z.ZodType ? z.output<S['shape'][K]> : never } {
  const result = (schema.shape[field] as z.ZodType).safeParse(value);
  return result.success ? { value: result.data as never } : { error: result.error.issues[0].message };
}

/** A reference field of an object schema, a string or null (wiki row-references §1): its message is `domain/references.ts`'s. */
export function parseReferenceField<S extends z.ZodObject, K extends keyof S['shape'] & string>(
  schema: S,
  field: K,
  value: unknown,
) {
  return parseField(schema, field, value, referenceShapeMessage(field, true));
}

/**
 * A reorder list's shape: the entries, or the 400's message. The list must be an array, and each entry
 * a string id with a finite number as its position (a JSON number always is one, except one past the
 * range, which parses as Infinity); the two refusals have messages of their own, the first naming the
 * list `<entityLabel>Orders`. The entries are `reorderEntrySchema`'s, so the document and the route
 * read them one way. Whether each id names a row is the route's lookup.
 */
export function parseReorderOrders(
  orders: unknown,
  entityLabel: string,
): { error: string } | { entries: z.output<typeof reorderEntrySchema>[] } {
  if (!Array.isArray(orders)) return { error: `${entityLabel}Orders array is required` };
  const result = z.array(reorderEntrySchema).safeParse(orders);
  return result.success
    ? { entries: result.data }
    : { error: 'Each entry must have a string id and a finite numeric position' };
}
