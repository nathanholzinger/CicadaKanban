// Board wire contracts: the serialized row, the board a read resolves, and the routes' requests.
//
// A create reads its workflow through its schema, at the stage its 400 has always come at: that 400
// interleaves with a lookup. A name and the flag are `z.unknown()`: the routes store a name as it comes
// and read the flag by truthiness, so the document claims no type they don't enforce. A read's items are
// `Item`s, which carry the position scope; a board's membership is by project, not by where an item is
// stored, so an item with no workphase, or one of another workflow's, is an invalid item here.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';
import { columnRowSchema } from './columns.js';
import { itemSchema } from './items.js';
import { workphaseSchema } from './workphases.js';

// Raw query values, described before the handler's `String()` conversion, as the workflow list's are.
export const boardWorkflowFilterSchema = z.union([z.string(), z.array(z.string())]);
export const boardQuerySchema = z.looseObject({ workflowId: boardWorkflowFilterSchema.optional() });

export const boardSchema = z.strictObject({
  id: idSchema,
  workflowId: idSchema,
  name: z.string(),
  position: z.number(),
  showAttachedChildren: z.number().int(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
export const boardListSchema = z.array(boardSchema);

export const columnSubRowSchema = z.strictObject({ workphase: workphaseSchema, items: z.array(itemSchema) });
export const resolvedColumnSchema = columnRowSchema.extend({
  displayName: z.string(),
  broken: z.boolean(),
  entryWorkphaseId: idSchema,
  subRows: z.array(columnSubRowSchema),
});
export const boardUnsortedSchema = z.strictObject({
  uncovered: z.array(columnSubRowSchema),
  invalidItems: z.array(itemSchema),
  needsAttention: z.boolean(),
});
export const boardDetailSchema = boardSchema.extend({
  columns: z.array(resolvedColumnSchema),
  unsorted: boardUnsortedSchema,
  itemDepthCap: z.number().int(),
});

// POST /boards. The board starts with a column for each of the workflow's workphases.
export const boardCreateSchema = z.looseObject({
  workflowId: idSchema.describe('Required: an existing workflow.'),
  name: z.unknown().describe('Required: a missing or empty name is refused. A string.'),
});

// PUT /boards/:id. A field left out keeps its value.
export const boardUpdateSchema = z.looseObject({
  name: z.unknown().optional().describe('A string. Null keeps the name; an empty one is stored.'),
  showAttachedChildren: z
    .unknown()
    .optional()
    .describe('Left out keeps it; otherwise any truthy value turns it on and anything else, null included, off.'),
});
