// Workphase wire contracts: the serialized row and the routes' requests and answers.
//
// A create reads its workflow through its schema, at the stage its 400 has always come at: that 400
// interleaves with a lookup. A name and the two flags are `z.unknown()`: the routes read a name by
// truthiness and store it as it comes, and read a flag by truthiness too, so the document claims no
// type they don't enforce.

import * as z from 'zod';
import { idSchema, reorderEntrySchema, timestampSchema } from './common.js';
import { columnRowSchema } from './columns.js';

export const workphaseSchema = z.strictObject({
  id: idSchema,
  workflowId: idSchema,
  name: z.string(),
  position: z.number(),
  triggersNotification: z.number().int(),
  isTerminal: z.number().int(),
  createdAt: timestampSchema,
});

const flag = 'Any truthy value turns it on, anything else (null included) off.';

// POST /workphases. The workphase is appended after the workflow's others, so no column covers it.
export const workphaseCreateSchema = z.looseObject({
  workflowId: idSchema.describe('Required: an existing workflow.'),
  name: z.unknown().describe('Required: a missing or empty name is refused. A string.'),
  triggersNotification: z.unknown().optional().describe(`${flag} Left out, it is off.`),
  isTerminal: z.unknown().optional().describe(`${flag} Left out, it is off.`),
});

// PUT /workphases/:id. A field left out keeps its value.
export const workphaseUpdateSchema = z.looseObject({
  name: z.unknown().optional().describe('A string. Null keeps the name; an empty one is stored.'),
  triggersNotification: z.unknown().optional().describe(flag),
  isTerminal: z
    .unknown()
    .optional()
    .describe(
      `${flag} A change of status re-files the workphase's items as done or active, and is refused when a column would then span a terminal and a non-terminal workphase.`,
    ),
});

// PATCH /workphases/reorder.
export const workphaseReorderSchema = z.looseObject({
  workphaseOrders: z.array(reorderEntrySchema).describe('Each workphase and the position it takes.'),
});

// The 400 of an edit that would leave a column spanning a terminal and a non-terminal workphase.
export const workphaseConflictSchema = z.strictObject({ error: z.string(), conflictingColumnId: idSchema });

// The 200 of a delete that changed columns: the ones it shrank and the ones it deleted.
export const workphaseDeleteReportSchema = z.strictObject({
  shrunkColumns: z.array(columnRowSchema),
  deletedColumns: z.array(columnRowSchema),
});
