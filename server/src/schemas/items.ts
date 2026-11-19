// Item request shapes, ordered compatibility errors, and serialized item/detail responses.
// Entity existence, hierarchy policy, positioning and writes remain in the hierarchy primitive.

import * as z from 'zod';
import {
  firstFieldError,
  forbiddenPositionError,
  forbiddenPositionSchema,
  idSchema,
  optionalReferenceSchema,
  positionScopeSchema,
  reindexedPositionSchema,
  sideSchema,
  schemaErrorMessage,
  timestampSchema,
} from './common.js';

export const hierarchyFieldsSchema = z.looseObject({
  /** undefined = unchanged, so a detach keeps its parent; null = reparent to root (wiki item-attachment §11). */
  parentId: optionalReferenceSchema,
  /** undefined = keep the current state — nothing attaches by default (wiki item-attachment §4). */
  isAttached: z.boolean().optional(),
  /** undefined = unchanged, except that an item leaving attachment takes the one it was shown in (wiki item-attachment §2a). Rejected with a 400 when the resulting state is attached and it disagrees with the parent's. */
  workphaseId: optionalReferenceSchema,
  anchorId: z.unknown().optional(),
  side: z.unknown().optional(),
});

export type HierarchyInput = z.output<typeof hierarchyFieldsSchema>;
export const itemMoveFieldsSchema = hierarchyFieldsSchema.extend({
  position: forbiddenPositionSchema,
  scopeWorkphaseIds: z.unknown().optional(),
});
// An intent branch needs its key present, whatever the value: `z.unknown()` without `.optional()`
// fails a missing key and passes `null`, and in memory an `undefined` value. JSON can't carry the
// last, so no request tells it from a missing key. `conversionEdges.test.ts` pins that behavior,
// so a Zod change that alters it fails there.
const intentFields = ['workphaseId', 'anchorId', 'parentId', 'isAttached'] as const;
export const itemMoveIntentSchema = z.union([
  ...intentFields.map(field => z.looseObject({ [field]: z.unknown() })),
  z.looseObject({ scopeWorkphaseIds: z.array(z.unknown()).min(1) }),
]);
const anchorSideSchema = z.union([
  z.looseObject({ anchorId: z.never().optional() }),
  z.looseObject({ anchorId: z.unknown(), side: sideSchema }),
]);
export const itemMoveSchema = z.intersection(
  itemMoveFieldsSchema,
  z.intersection(itemMoveIntentSchema, anchorSideSchema),
);

export function parseHierarchyShape(input: unknown) {
  const result = hierarchyFieldsSchema.safeParse(input);
  if (!result.success) {
    return {
      error: firstFieldError(result.error, ['parentId', 'isAttached', 'workphaseId'], {
        isAttached: 'isAttached must be a boolean',
      }),
    };
  }
  if (result.data.anchorId !== undefined && !sideSchema.safeParse(result.data.side).success) {
    return { error: "side must be 'before' or 'after' when anchorId is given" };
  }
  return { data: result.data };
}

export function parseItemMove(input: unknown) {
  // A missing body throws here, after the target lookup. JSON syntax and primitive-body errors
  // belong to Express's existing parser/error pipeline.
  const positionError = forbiddenPositionError(
    input,
    'position is not accepted: name an anchorId and side to place the item instead',
  );
  if (positionError) return { error: positionError };
  if (!itemMoveIntentSchema.safeParse(input).success) {
    return { error: 'workphaseId, parentId, isAttached, and/or anchorId+side required' };
  }
  const hierarchy = parseHierarchyShape(input);
  if (hierarchy.error) return { error: hierarchy.error };
  const result = itemMoveSchema.safeParse(input);
  return result.success ? { data: result.data } : { error: schemaErrorMessage(result.error) };
}

export function hasExplicitItemIntent(input: HierarchyInput): boolean {
  return intentFields.some(field => input[field] !== undefined);
}

export const itemSchema = z.strictObject({
  id: idSchema,
  type: idSchema.nullable(),
  parentId: idSchema.nullable(),
  projectId: idSchema.nullable(),
  workphaseId: idSchema.nullable(),
  title: z.string(),
  description: z.string().nullable(),
  position: z.number().nullable(),
  isAttached: z.number().int(),
  assigneeType: z.string().nullable(),
  agentId: idSchema.nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  completedAt: timestampSchema.nullable(),
  positionScope: positionScopeSchema,
});
export const itemWriteSchema = itemSchema.extend({ reindexed: z.array(reindexedPositionSchema).optional() });
export const activitySchema = z.strictObject({
  id: idSchema,
  itemId: idSchema,
  type: z.string(),
  content: z.string(),
  metadata: z.string().nullable(),
  createdAt: timestampSchema,
});
export const itemChildSchema = itemSchema.extend({ depth: z.number().int() });
export const itemDetailSchema = itemChildSchema.extend({
  workflowId: idSchema.nullable(),
  children: z.array(itemChildSchema),
  activity: z.array(activitySchema),
});
