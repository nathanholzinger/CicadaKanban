// Column wire contracts: the serialized row and the routes' requests and answers.
//
// A create reads its three references through its schema, each at the stage its 400 has always come
// at: all three shape checks come before the board lookup. An edit reads its range ends the same way,
// strings or left out; one that isn't a workphase of the board is refused by the range check. A name and
// a display mode are strings, a name or null, refused when sent as anything else (wiki api-standards §2.2).

import * as z from 'zod';
import { displayModes } from '../domain/columns.js';
import { idSchema, nullableStringField, reorderEntrySchema, stringField, timestampSchema } from './common.js';

export const displayModeSchema = z.enum(displayModes);
export const columnRowSchema = z.strictObject({
  id: idSchema,
  boardId: idSchema,
  name: z.string().nullable(),
  startWorkphaseId: idSchema,
  endWorkphaseId: idSchema,
  displayMode: displayModeSchema,
  position: z.number(),
  createdAt: timestampSchema,
});

// POST /columns. The column goes after the board's others, and its range must be a contiguous one of
// the board's workflow, not overlapping a column, and not spanning a terminal and a non-terminal workphase.
export const columnCreateSchema = z.looseObject({
  boardId: idSchema.describe('Required: an existing board.'),
  startWorkphaseId: idSchema.describe("Required: a workphase of the board's workflow."),
  endWorkphaseId: idSchema.describe("Required: a workphase of the board's workflow, not before the start."),
  displayMode: stringField('displayMode')
    .optional()
    .describe("A string: 'expanded' for an expanded column; anything else is merged."),
  name: nullableStringField('name').optional().describe('A string or null; an empty one is stored as null.'),
});

// PUT /columns/:id. A field left out keeps its value.
export const columnUpdateSchema = z.looseObject({
  startWorkphaseId: idSchema.optional().describe("A workphase of the board's workflow."),
  endWorkphaseId: idSchema.optional().describe("A workphase of the board's workflow."),
  displayMode: stringField('displayMode')
    .optional()
    .describe("A string: 'expanded' or 'merged'; anything else keeps the mode."),
  name: nullableStringField('name').optional().describe('A string or null; an empty one is stored as it is.'),
});

// PATCH /columns/reorder.
export const columnReorderSchema = z.looseObject({
  columnOrders: z.array(reorderEntrySchema).describe('Each column and the position it takes.'),
});

// The 400 of a range the board can't take. An overlap names the column it overlaps.
export const columnRangeErrorSchema = z.strictObject({ error: z.string(), conflictingColumnId: idSchema.optional() });
