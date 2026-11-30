// Item request shapes, ordered compatibility errors, and serialized item/detail responses.
// Entity existence, hierarchy policy, positioning and writes remain in the hierarchy primitive.
//
// A create's and an edit's fields are parsed one at a time (`common.ts::parseTypedField`, and
// `parseReferenceField` for a reference), at the stage each one's 400 has always come at: those 400s
// interleave with row lookups, and a refusal's order is part of the behavior. A field is the JSON type
// its description says, a string, a boolean or, where it clears or files, null, and is refused when sent
// as another (wiki api-standards §2.2).

import * as z from 'zod';
import type { HierarchyRequest } from '../domain/hierarchyRequest.js';
import { itemStatuses } from '../domain/itemStatus.js';
import type { Side } from '../domain/positioning.js';
import { fieldTypeMessage } from '../domain/fieldTypes.js';
import { referenceShapeMessage } from '../domain/references.js';
import {
  firstFieldError,
  forbiddenPositionError,
  forbiddenPositionSchema,
  booleanField,
  idSchema,
  nullableStringField,
  optionalReferenceSchema,
  positionScopeSchema,
  reindexedPositionSchema,
  sideSchema,
  schemaErrorMessage,
  stringField,
  timestampSchema,
} from './common.js';

export const hierarchyFieldsSchema = z.looseObject({
  /** undefined = unchanged, so a detach keeps its parent; null = reparent to root (wiki item-attachment §11). */
  parentId: optionalReferenceSchema,
  /** undefined = keep the current state — nothing attaches by default (wiki item-attachment §4). */
  isAttached: booleanField('isAttached').optional(),
  /** undefined = unchanged, except that an item leaving attachment takes the one it was shown in (wiki item-attachment §2a). Rejected with a 400 when the resulting state is attached and it disagrees with the parent's. */
  workphaseId: optionalReferenceSchema,
  /** The neighbor to place the item beside. Leaving the field out names none; null is refused as another type. */
  anchorId: idSchema.optional(),
  side: z.unknown().optional(),
});

export type HierarchyInput = z.output<typeof hierarchyFieldsSchema>;
export const itemMoveFieldsSchema = hierarchyFieldsSchema.extend({
  position: forbiddenPositionSchema,
});
// An intent branch needs its key present, whatever the value: `z.unknown()` without `.optional()`
// fails a missing key and passes `null`, and in memory an `undefined` value. JSON can't carry the
// last, so no request tells it from a missing key. `conversionEdges.test.ts` pins that behavior,
// so a Zod change that alters it fails there.
const intentFields = ['workphaseId', 'anchorId', 'parentId', 'isAttached'] as const;
export const itemMoveIntentSchema = z.union(intentFields.map(field => z.looseObject({ [field]: z.unknown() })));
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
      error: firstFieldError(result.error, ['parentId', 'isAttached', 'workphaseId', 'anchorId'], {
        isAttached: fieldTypeMessage('isAttached', 'boolean'),
        anchorId: referenceShapeMessage('anchorId', false),
      }),
    };
  }
  if (result.data.anchorId !== undefined && !sideSchema.safeParse(result.data.side).success) {
    return { error: "side must be 'before' or 'after' when anchorId is given" };
  }
  return { data: result.data };
}

// A move names at least one of four fields, and refuses a `position` before that check
// (wiki item-positioning §2.2).
export function parseItemMove(input: unknown) {
  // The route has refused a body that isn't an object before the target lookup
  // (`lib/requestBody.ts::requireObjectBody`), so none reaches here.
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

// The domain request for a parsed hierarchy shape. A side is only read with an anchor, where
// `parseHierarchyShape` has already checked it, so the cast to the domain's side is the one place that
// stays narrow.
export function toHierarchyRequest(input: HierarchyInput): HierarchyRequest {
  const { parentId, isAttached, workphaseId, anchorId, side } = input;
  if (anchorId === undefined) return { parentId, isAttached, workphaseId };
  return { parentId, isAttached, workphaseId, anchorId, side: side as Side };
}

// POST /items. A title is required: a missing or empty one is refused.
export const itemCreateSchema = z.looseObject({
  title: stringField('title', 'title is required')
    .min(1, 'title is required')
    .describe('Required: a missing or empty title is refused. A string.'),
  description: nullableStringField('description')
    .optional()
    .describe('A string or null; an empty one is stored as null.'),
  assigneeType: nullableStringField('assigneeType')
    .optional()
    .describe('A string or null; an empty one is stored as null.'),
  type: optionalReferenceSchema,
  parentId: optionalReferenceSchema,
  /** Left out or null, the create takes its parent's project (wiki item-attachment §14). */
  projectId: optionalReferenceSchema,
  agentId: optionalReferenceSchema,
  workphaseId: optionalReferenceSchema,
  isAttached: booleanField('isAttached')
    .optional()
    .describe(
      'A boolean. Left out, a child is attached (wiki item-attachment §14). True attaches a child; without a parent it is refused.',
    ),
});

// PUT /items/:id: the fields of an edit, and the two hierarchy fields it shares with a move. A
// workphase and an anchor are not part of an edit and are ignored.
export const itemUpdateSchema = z.looseObject({
  title: stringField('title')
    .min(1, 'title is required')
    .optional()
    .describe('A string. When present, an empty title is refused.'),
  description: nullableStringField('description').optional().describe('A string or null.'),
  assigneeType: nullableStringField('assigneeType').optional().describe('A string or null.'),
  agentId: optionalReferenceSchema,
  parentId: hierarchyFieldsSchema.shape.parentId,
  isAttached: hierarchyFieldsSchema.shape.isAttached,
});

// POST /items/:id/comments. The text is trimmed before it is stored.
export const commentCreateSchema = z.looseObject({
  content: stringField('content', 'content is required')
    .regex(/\S/, 'content is required')
    .describe('Required: a string with something in it. Whitespace alone is refused.'),
});
export const commentCreatedSchema = z.strictObject({ success: z.literal(true) });

export const itemStatusSchema = z.enum(itemStatuses);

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
  status: itemStatusSchema,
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
