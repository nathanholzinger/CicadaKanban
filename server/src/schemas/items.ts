// Item request shapes, ordered compatibility errors, and serialized item/detail responses.
// Entity existence, hierarchy policy, positioning and writes remain in the hierarchy primitive.
//
// A create's and an edit's fields are parsed one at a time (`common.ts::parseField`), at the stage
// each one's 400 has always come at: those 400s interleave with row lookups, and a refusal's order is
// part of the behavior. A field the handlers read by truthiness or hand to the database as it comes
// is `z.unknown()`, its description saying what a client should send, the way the move's `anchorId`
// is: the document doesn't claim a type the route doesn't enforce.

import * as z from 'zod';
import type { HierarchyRequest } from '../domain/hierarchyRequest.js';
import type { Side } from '../domain/positioning.js';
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

// The domain request for a parsed hierarchy shape. A named anchor reaches SQLite as the value the
// client sent, with its existing binding failures, so the cast to the domain's string is the one
// place that stays narrow: the wire schema leaves it unknown, and nothing else casts it. A side is
// only read with an anchor, where `parseHierarchyShape` has already checked it.
export function toHierarchyRequest(input: HierarchyInput): HierarchyRequest {
  const { parentId, isAttached, workphaseId, anchorId, side } = input;
  if (anchorId === undefined) return { parentId, isAttached, workphaseId };
  return { parentId, isAttached, workphaseId, anchorId: anchorId as string, side: side as Side };
}

export function hasExplicitItemIntent(input: HierarchyInput): boolean {
  return intentFields.some(field => input[field] !== undefined);
}

// POST /items. A title is required and a falsy one is refused, and `isAttached` is read by
// truthiness, so a string "false" attaches a child; the schema keeps those open rather than
// describe a stricter route than the one that runs.
export const itemCreateSchema = z.looseObject({
  title: z.unknown().describe('Required: a missing or empty title is refused. A string.'),
  description: z.unknown().optional().describe('A string; an empty one is stored as null.'),
  assigneeType: z.unknown().optional().describe('A string; an empty one is stored as null.'),
  type: optionalReferenceSchema,
  parentId: optionalReferenceSchema,
  /** Left out or null, the create takes its parent's project (wiki item-attachment §14). */
  projectId: optionalReferenceSchema,
  agentId: optionalReferenceSchema,
  workphaseId: optionalReferenceSchema,
  isAttached: z
    .unknown()
    .optional()
    .describe('A boolean. Any truthy value attaches a child; without a parent a truthy value is refused.'),
});

// How a create reads `isAttached`: by truthiness, as it always has, so a string "false" attaches a
// child and null or 0 detaches one. The domain takes a boolean, or undefined when the field is left out
// (the create's own default). Kept beside the field it reads; the `OQ1` cases in `itemWriteCases.ts` pin
// the outcomes, so a change here fails them.
export function createAttachedFlag(isAttached: unknown): boolean | undefined {
  return isAttached === undefined ? undefined : Boolean(isAttached);
}

// PUT /items/:id: the fields of an edit, and the two hierarchy fields it shares with a move. A
// workphase and an anchor are not part of an edit and are ignored.
export const itemUpdateSchema = z.looseObject({
  title: z.unknown().optional().describe('A string. When present, an empty title is refused.'),
  description: z.unknown().optional().describe('A string or null.'),
  assigneeType: z.unknown().optional().describe('A string or null.'),
  agentId: optionalReferenceSchema,
  parentId: hierarchyFieldsSchema.shape.parentId,
  isAttached: hierarchyFieldsSchema.shape.isAttached,
});

// POST /items/:id/comments. The text is trimmed before it is stored.
export const commentCreateSchema = z.looseObject({
  content: z.unknown().describe('Required: a string with something in it. Whitespace alone is refused.'),
});
export const commentCreatedSchema = z.strictObject({ success: z.literal(true) });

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
