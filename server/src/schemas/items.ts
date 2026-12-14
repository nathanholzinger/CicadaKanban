// Item request shapes, ordered compatibility errors, and serialized item/detail responses.
// Row existence is mostly the route's: the parent, project, type and agent a request names. The
// hierarchy checks, positioning and the hierarchy write are the hierarchy primitive's.
//
// A create's and an edit's fields are parsed one at a time (`common.ts::parseTypedField`, and
// `parseReferenceField` for a reference), at the stage each one's 400 has always come at: those 400s
// interleave with row lookups, and a refusal's order is part of the behavior. A field is the JSON type
// its description says, a string, a boolean or, where it clears or files, null, and is refused when sent
// as another (wiki api-standards §2.2).

import * as z from 'zod';
import type { HierarchyRequest, Placement } from '../domain/hierarchyRequest.js';
import { itemStatuses } from '../domain/itemStatus.js';
import { fieldTypeMessage } from '../domain/fieldTypes.js';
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
  parseField,
  parseReferenceField,
  schemaErrorMessage,
  stringField,
  timestampSchema,
} from './common.js';

// An item's status: one of the three values, or a 400 that says which of the two ways it failed. Another
// JSON type, `null` included, is the wrong type (wiki api-standards §2.2), and a string that isn't one of
// the three is a value the field refuses (wiki api-standards §2.5), with the message naming them. The
// field's rules are wiki item-status §3.1.
export const itemStatusSchema = z.enum(itemStatuses, {
  error: issue =>
    typeof issue.input === 'string'
      ? `status must be one of ${itemStatuses.slice(0, -1).join(', ')} or ${itemStatuses.at(-1)}`
      : fieldTypeMessage('status', 'string'),
});

// A placement's two fields, a move's and a create's (wiki item-positioning §2.2). Each takes null as left
// out, since a placement has a none (wiki api-standards §2.2).
export const anchorIdSchema = optionalReferenceSchema.describe(
  'The item to place this one beside. Left out or null, it names none: a side alone places the item at the start or end of its whole order.',
);
export const placementSideSchema = sideSchema
  .nullable()
  .optional()
  .describe(
    "before or after: which side of the anchor, or with no anchor, the start or end of the item's whole order. Required with an anchor. Left out or null, it names none.",
  );
// A string that's neither side is refused by naming the two; any other type by the shared type message.
const sideError = (value: unknown) =>
  typeof value === 'string' ? "side must be 'before' or 'after'" : fieldTypeMessage('side', 'string', true);
const ANCHOR_WITHOUT_SIDE_ERROR = "side must be 'before' or 'after' when anchorId is given";

export const hierarchyFieldsSchema = z.looseObject({
  /** undefined = unchanged, so a detach keeps its parent; null = reparent to root (wiki item-attachment §11). */
  parentId: optionalReferenceSchema,
  /** undefined = keep the current state — nothing attaches by default (wiki item-attachment §4). */
  isAttached: booleanField('isAttached').optional(),
  /** undefined = unchanged, except where the write's status files the item (wiki item-status §4); null names none. A name is refused with a 400 when the item stays attached (wiki item-attachment §2a). */
  workphaseId: optionalReferenceSchema,
  /** undefined = the item's own status, unless the write names a workphase, which makes a Free item Active (wiki item-status §4.2). */
  status: itemStatusSchema.optional(),
  anchorId: anchorIdSchema,
  side: placementSideSchema,
});

export type HierarchyInput = z.output<typeof hierarchyFieldsSchema>;
export const itemMoveFieldsSchema = hierarchyFieldsSchema.extend({
  position: forbiddenPositionSchema,
});
// An intent branch needs its key present, whatever the value: `z.unknown()` without `.optional()`
// fails a missing key and passes `null`, and in memory an `undefined` value. JSON can't carry the
// last, so no request tells it from a missing key. `conversionEdges.test.ts` pins that behavior,
// so a Zod change that alters it fails there.
const intentFields = ['workphaseId', 'parentId', 'isAttached', 'status'] as const;
// A placement's field names one only when it holds something other than null (wiki item-positioning §2.2):
// every JSON value but null, as a union of types, since the contract document can't carry a refinement.
const presentValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.unknown()),
  z.record(z.string(), z.unknown()),
]);
export const itemMoveIntentSchema = z.union([
  ...intentFields.map(field => z.looseObject({ [field]: z.unknown() })),
  z.looseObject({ anchorId: presentValueSchema }),
  z.looseObject({ side: presentValueSchema }),
]);
const anchorSideSchema = z.union([
  z.looseObject({ anchorId: z.null().optional() }),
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
      error: firstFieldError(result.error, ['parentId', 'isAttached', 'workphaseId', 'status', 'anchorId', 'side'], {
        isAttached: fieldTypeMessage('isAttached', 'boolean'),
        status: result.error.issues.find(issue => issue.path[0] === 'status')?.message ?? '',
        side: sideError((input as { side?: unknown }).side),
      }),
    };
  }
  if (anchorWithoutSide(result.data)) return { error: ANCHOR_WITHOUT_SIDE_ERROR };
  return { data: result.data };
}

// A named anchor needs a side: none is taken by default (wiki positioning §2).
function anchorWithoutSide({ anchorId, side }: { anchorId?: string | null; side?: unknown }): boolean {
  return anchorId != null && side == null;
}

// A placement's domain form, null read as left out (wiki item-positioning §2.2). An anchor without a
// side has been refused before this.
function toPlacement(anchorId: string | null | undefined, side: Placement['side'] | null): Placement {
  return side == null ? {} : { anchorId: anchorId ?? undefined, side };
}

// A move names at least one of five fields, and refuses a `position` before that check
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
    return { error: 'workphaseId, parentId, isAttached, status, and/or side (with or without anchorId) required' };
  }
  const hierarchy = parseHierarchyShape(input);
  if (hierarchy.error) return { error: hierarchy.error };
  const result = itemMoveSchema.safeParse(input);
  return result.success ? { data: result.data } : { error: schemaErrorMessage(result.error) };
}

// The domain request for a parsed hierarchy shape.
export function toHierarchyRequest(input: HierarchyInput): HierarchyRequest {
  const { parentId, isAttached, workphaseId, status, anchorId, side } = input;
  return { parentId, isAttached, workphaseId, status, ...toPlacement(anchorId, side) };
}

// A create's placement, its two fields read where the route reads them: the anchor's type, the side's,
// then an anchor without a side. Whether the anchor can place the new item is the create's check
// (`itemCreate.ts::resolveCreate`).
export function parseCreatePlacement(body: { anchorId?: unknown; side?: unknown }): { error: string } | Placement {
  const anchorField = parseReferenceField(itemCreateSchema, 'anchorId', body.anchorId);
  if ('error' in anchorField) return anchorField;
  const sideField = parseField(itemCreateSchema, 'side', body.side, sideError(body.side));
  if ('error' in sideField) return sideField;
  const fields = { anchorId: anchorField.value, side: sideField.value };
  if (anchorWithoutSide(fields)) return { error: ANCHOR_WITHOUT_SIDE_ERROR };
  return toPlacement(fields.anchorId, fields.side ?? null);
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
  /** Left out or null, the create takes its parent's project, or has none (wiki item-attachment §14). */
  projectId: optionalReferenceSchema,
  agentId: optionalReferenceSchema,
  workphaseId: optionalReferenceSchema,
  status: itemStatusSchema
    .optional()
    .describe('Left out, the create is Backlog, or Active when it names a workphase (wiki item-status §4.1).'),
  isAttached: booleanField('isAttached')
    .optional()
    .describe(
      'A boolean. Left out, a child is attached (wiki item-attachment §14). True attaches a child; without a parent it is refused.',
    ),
  anchorId: anchorIdSchema,
  side: placementSideSchema,
});

// PUT /items/:id: the fields of an edit, and the four hierarchy fields it shares with a move. A
// placement, an anchor or a side, is not part of an edit and is ignored.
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
  workphaseId: hierarchyFieldsSchema.shape.workphaseId,
  status: hierarchyFieldsSchema.shape.status,
});

// POST /items/:id/comments. The text is trimmed before it is stored.
export const commentCreateSchema = z.looseObject({
  content: stringField('content', 'content is required')
    .regex(/\S/, 'content is required')
    .describe('Required: a string with something in it. Whitespace alone is refused.'),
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
  status: itemStatusSchema,
  effectiveStatus: itemStatusSchema,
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
  effectiveWorkflowId: idSchema.nullable(),
  children: z.array(itemChildSchema),
  activity: z.array(activitySchema),
});
