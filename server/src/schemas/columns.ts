// Column wire contracts: the serialized row and the routes' requests and answers.
//
// A create reads its three references through its schema, each at the stage its 400 has always come
// at: all three shape checks come before the board lookup. An edit reads none: a range end that isn't
// a workphase of the board is refused by the range check, not by a shape. A name and a display mode
// are `z.unknown()`: the routes read them by truthiness or equality and store a name as it comes, so
// the document claims no type they don't enforce.

import * as z from 'zod';
import { displayModes } from '../domain/columns.js';
import { idSchema, reorderEntrySchema, timestampSchema } from './common.js';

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
  displayMode: z.unknown().optional().describe("'expanded' for an expanded column; anything else is merged."),
  name: z.unknown().optional().describe('A string; an empty one is stored as null.'),
});

// PUT /columns/:id. A field left out, or a range end that is null, keeps its value.
export const columnUpdateSchema = z.looseObject({
  startWorkphaseId: z.unknown().optional().describe("A workphase of the board's workflow. Null keeps it."),
  endWorkphaseId: z.unknown().optional().describe("A workphase of the board's workflow. Null keeps it."),
  displayMode: z.unknown().optional().describe("'expanded' or 'merged'; anything else keeps the mode."),
  name: z.unknown().optional().describe('A string or null; an empty one is stored as it is.'),
});

// PATCH /columns/reorder.
export const columnReorderSchema = z.looseObject({
  columnOrders: z.array(reorderEntrySchema).describe('Each column and the position it takes.'),
});

// The 400 of a range the board can't take. An overlap names the column it overlaps.
export const columnRangeErrorSchema = z.strictObject({ error: z.string(), conflictingColumnId: idSchema.optional() });
