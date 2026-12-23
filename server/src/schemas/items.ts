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
import type { HierarchyRequest } from '../domain/hierarchyRequest.js';
import { itemStatuses, trackingModes } from '../domain/itemStatus.js';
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
  schemaErrorMessage,
  stringField,
  timestampSchema,
} from './common.js';
import {
  anchorFieldSchema,
  anchorNeedsSideSchema,
  anchorWithoutSideError,
  placementIntentBranches,
  sideError,
  sideFieldSchema,
  toPlacement,
} from './placementFields.js';

// A field that takes one of a fixed set of strings, or a 400 that says which of the two ways it failed.
// Another JSON type, `null` included, is the wrong type (wiki api-standards §2.2), and a string that isn't
// one of them is a value the field refuses (wiki api-standards §2.5), with the message naming them.
function oneOfField<const T extends readonly [string, ...string[]]>(field: string, values: T) {
  return z.enum(values, {
    error: issue =>
      typeof issue.input === 'string'
        ? `${field} must be one of ${values.slice(0, -1).join(', ')} or ${values.at(-1)}`
        : fieldTypeMessage(field, 'string'),
  });
}

// An item's status; the field's rules are wiki item-status §3.1.
export const itemStatusSchema = oneOfField('status', itemStatuses);
// An item's saved Tracking choice; the field's rules are wiki item-status §3.4.
export const trackingModeSchema = oneOfField('trackingMode', trackingModes);

// A placement's two fields, a move's and a create's (wiki item-positioning §2.2), read as `placementFields.ts`
// reads them.
export const anchorIdSchema = anchorFieldSchema.describe(
  'The item to place this one beside. Left out or null, it names none: a side alone places the item at the start or end of its whole order.',
);
export const placementSideSchema = sideFieldSchema.describe(
  "before or after: which side of the anchor, or with no anchor, the start or end of the item's whole order. Required with an anchor. Left out or null, it names none.",
);

export const hierarchyFieldsSchema = z.looseObject({
  /** undefined = unchanged, so a detach keeps its parent; null = reparent to root (wiki item-attachment §11). */
  parentId: optionalReferenceSchema,
  /** undefined = keep the current state — nothing attaches by default (wiki item-attachment §4). */
  isAttached: booleanField('isAttached').optional(),
  /** undefined = unchanged, except where the write's status files the item (wiki item-status §4); null names none. A name is refused with a 400 when the item stays attached (wiki item-attachment §2a). */
  workphaseId: optionalReferenceSchema,
  /** undefined = the item's own status, unless the write names a workphase, which makes a Free item Active (wiki item-status §4.2). */
  status: itemStatusSchema.optional(),
  /** undefined = the saved choice, unless the write names a workphase for an item that ends Free, which saves Workflow (wiki item-status §4.7). Quick with a workphase is refused, and so is Workflow where no workflow with a workphase can track the item (wiki item-status §3.4), unless the item is already saved as Workflow, which changes no choice. */
  trackingMode: trackingModeSchema.optional(),
  anchorId: anchorIdSchema,
  side: placementSideSchema,
});

export type HierarchyInput = z.output<typeof hierarchyFieldsSchema>;

// The values a hierarchy write changes besides a placement, in the order a move's refusal names them
// (wiki item-positioning §2.2). The move's intent and that refusal, an edit's hierarchy fields, the domain
// request and the adapters of the MCP tools `create_item` and `update_item` read this list, so a field
// added to `hierarchyFieldsSchema` is added here too. A request's type errors come in the schema's own
// order.
export const hierarchyValueFields = [
  'workphaseId',
  'parentId',
  'isAttached',
  'status',
  'trackingMode',
] as const satisfies readonly (keyof typeof hierarchyFieldsSchema.shape)[];
type HierarchyValueField = (typeof hierarchyValueFields)[number];

// The hierarchy value fields as an edit's body holds them, one it leaves out undefined, or null when it
// names none: an edit that names none takes no hierarchy path (wiki item-status §3.2). A placement isn't part
// of an edit, so its fields aren't taken.
export function editHierarchyFields(body: Record<string, unknown>): Record<HierarchyValueField, unknown> | null {
  if (!hierarchyValueFields.some(field => body[field] !== undefined)) return null;
  return Object.fromEntries(hierarchyValueFields.map(field => [field, body[field]])) as Record<
    HierarchyValueField,
    unknown
  >;
}

export const itemMoveFieldsSchema = hierarchyFieldsSchema.extend({
  position: forbiddenPositionSchema,
});
// An intent branch needs its key present, whatever the value: `z.unknown()` without `.optional()`
// fails a missing key and passes `null`, and in memory an `undefined` value. JSON can't carry the
// last, so no request tells it from a missing key. `conversionEdges.test.ts` pins that behavior,
// so a Zod change that alters it fails there.
export const itemMoveIntentSchema = z.union([
  ...hierarchyValueFields.map(field => z.looseObject({ [field]: z.unknown() })),
  // A placement's field names one only when it holds something other than null (wiki item-positioning §2.2).
  ...placementIntentBranches,
]);
export const itemMoveSchema = z.intersection(
  itemMoveFieldsSchema,
  z.intersection(itemMoveIntentSchema, anchorNeedsSideSchema),
);

export function parseHierarchyShape(input: unknown) {
  const result = hierarchyFieldsSchema.safeParse(input);
  if (!result.success) {
    // A field of fixed values words its own message, which says which way it failed.
    const ownMessage = (field: string) => result.error.issues.find(issue => issue.path[0] === field)?.message ?? '';
    return {
      error: firstFieldError(result.error, Object.keys(hierarchyFieldsSchema.shape), {
        isAttached: fieldTypeMessage('isAttached', 'boolean'),
        status: ownMessage('status'),
        trackingMode: ownMessage('trackingMode'),
        side: sideError((input as { side?: unknown }).side),
      }),
    };
  }
  const anchorError = anchorWithoutSideError(result.data);
  if (anchorError) return { error: anchorError };
  return { data: result.data };
}

// A move names at least one of the hierarchy values or a placement, and refuses a `position` before that
// check (wiki item-positioning §2.2).
export function parseItemMove(input: unknown) {
  // The route has refused a body that isn't an object before the target lookup
  // (`lib/requestBody.ts::requireObjectBody`), so none reaches here.
  const positionError = forbiddenPositionError(
    input,
    'position is not accepted: name an anchorId and side to place the item instead',
  );
  if (positionError) return { error: positionError };
  if (!itemMoveIntentSchema.safeParse(input).success) {
    return { error: `${hierarchyValueFields.join(', ')}, and/or side (with or without anchorId) required` };
  }
  const hierarchy = parseHierarchyShape(input);
  if (hierarchy.error) return { error: hierarchy.error };
  const result = itemMoveSchema.safeParse(input);
  return result.success ? { data: result.data } : { error: schemaErrorMessage(result.error) };
}

// The domain request for a parsed hierarchy shape.
export function toHierarchyRequest(input: HierarchyInput): HierarchyRequest {
  const values = Object.fromEntries(hierarchyValueFields.map(field => [field, input[field]]));
  return { ...(values as Pick<HierarchyInput, HierarchyValueField>), ...toPlacement(input.anchorId, input.side) };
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
  trackingMode: trackingModeSchema
    .optional()
    .describe(
      'quick or workflow: the saved Tracking choice. Left out, the item is saved as Workflow when its project owns or inherits a workflow with a workphase, and as Quick otherwise, with no project included (wiki item-status §2.2). Quick with a workphase is refused, and so is workflow where no workflow with a workphase can track the item (wiki item-status §3.4).',
    ),
  anchorId: anchorIdSchema,
  side: placementSideSchema,
});

// PUT /items/:id: the fields of an edit, and the five hierarchy fields it shares with a move. A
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
  trackingMode: hierarchyFieldsSchema.shape.trackingMode,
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
  /** The saved Tracking choice, which every item answer carries (wiki item-status §3.3). */
  trackingMode: trackingModeSchema,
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
