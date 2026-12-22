// Project request shapes, ordered compatibility errors, and serialized project responses. Whether an
// anchor can place a project, and legal-parent checks, remain domain behavior.
//
// A create's and an edit's fields are parsed one at a time (`common.ts::parseTypedField`), at the stage
// each one's 400 has always come at, since those 400s interleave with a lookup. A name is a string with
// something in it and a description a string or null, refused when sent as anything else
// (wiki api-standards §2.2).

import * as z from 'zod';
import { OBJECT_BODY_MESSAGE } from '../domain/fieldTypes.js';
import type { Placement } from '../domain/positioning.js';
import { workflowSchema } from './workflows.js';
import {
  anchorFieldSchema,
  anchorNeedsSideSchema,
  anchorWithoutSideError,
  placementIntentBranches,
  sideError,
  sideFieldSchema,
  toPlacement,
} from './placementFields.js';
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

// A placement's two fields, a move's and a create's (wiki project-tree §5, §6), read as `placementFields.ts`
// reads them.
const projectAnchorIdSchema = anchorFieldSchema.describe(
  'The sibling to place this project beside. Left out or null, it names none: a side alone places the project first or last among its siblings.',
);
const projectSideSchema = sideFieldSchema.describe(
  'before or after: which side of the anchor, or with no anchor, first or last among the siblings. Required with an anchor. Left out or null, it names none.',
);

export const projectMoveFieldsSchema = z.looseObject({
  parentId: optionalReferenceSchema,
  anchorId: projectAnchorIdSchema,
  side: projectSideSchema,
  position: forbiddenPositionSchema,
});
// A move names a parent, a placement or both (wiki project-tree §6). `parentId: null` names the top level;
// a placement's field names one only when it holds something other than null.
const projectMoveIntentSchema = z.union([z.looseObject({ parentId: z.unknown() }), ...placementIntentBranches]);
export const projectMoveSchema = z.intersection(
  projectMoveFieldsSchema,
  z.intersection(projectMoveIntentSchema, anchorNeedsSideSchema),
);

// A move's parent, present only when the move names one, and its placement. A `position` is refused
// first, then a move that names neither a parent nor a placement, then each field's type in turn.
export function parseProjectMove(
  input: unknown,
):
  | { error: string; data?: undefined }
  | { error?: undefined; data: { parentId?: string | null; placement: Placement } } {
  const positionError = forbiddenPositionError(
    input,
    'position is not accepted: name an anchorId and side to place the project instead',
  );
  if (positionError) return { error: positionError };
  // The route refuses any body that isn't an object before this runs; an array handed to it directly is
  // refused the same way, not read as an empty move.
  if (Array.isArray(input)) return { error: OBJECT_BODY_MESSAGE };
  if (!projectMoveIntentSchema.safeParse(input).success) {
    return { error: 'parentId and/or side (with or without anchorId) required' };
  }
  const result = projectMoveFieldsSchema.safeParse(input);
  if (!result.success) {
    return {
      error: firstFieldError(result.error, ['parentId', 'anchorId', 'side'], {
        side: sideError((input as { side?: unknown }).side),
      }),
    };
  }
  const anchorError = anchorWithoutSideError(result.data);
  if (anchorError) return { error: anchorError };
  const { parentId, anchorId, side } = result.data;
  const placement = toPlacement(anchorId, side);
  return { data: 'parentId' in result.data ? { parentId, placement } : { placement } };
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
  anchorId: projectAnchorIdSchema,
  side: projectSideSchema,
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
