// Workphase wire contracts: the serialized row and the routes' requests and answers.
//
// A create reads its workflow through its schema, at the stage its 400 has always come at: that 400
// interleaves with a lookup. A name is a string and the flag a boolean, refused when sent as anything
// else (wiki api-standards §2.2). A workphase has no done setting (wiki item-status §2.1).

import * as z from 'zod';
import { booleanField, idSchema, reorderEntrySchema, stringField, timestampSchema } from './common.js';
import { columnRowSchema } from './columns.js';

export const workphaseSchema = z.strictObject({
  id: idSchema,
  workflowId: idSchema,
  name: z.string(),
  position: z.number(),
  triggersNotification: z.number().int(),
  createdAt: timestampSchema,
});

const flag = 'A boolean.';

// POST /workphases. The workphase is appended after the workflow's others, so no column covers it.
export const workphaseCreateSchema = z.looseObject({
  workflowId: idSchema.describe('Required: an existing workflow.'),
  name: stringField('name', 'workflowId and name are required').describe(
    'Required: a missing or empty name is refused. A string.',
  ),
  triggersNotification: booleanField('triggersNotification').optional().describe(`${flag} Left out, it is off.`),
});

// PUT /workphases/:id. A field left out keeps its value.
export const workphaseUpdateSchema = z.looseObject({
  name: stringField('name').optional().describe('A string; an empty one is stored.'),
  triggersNotification: booleanField('triggersNotification').optional().describe(flag),
});

// PATCH /workphases/reorder.
export const workphaseReorderSchema = z.looseObject({
  workphaseOrders: z.array(reorderEntrySchema).describe('Each workphase and the position it takes.'),
});

// The 200 of a delete that changed columns: the ones it shrank and the ones it deleted.
export const workphaseDeleteReportSchema = z.strictObject({
  shrunkColumns: z.array(columnRowSchema),
  deletedColumns: z.array(columnRowSchema),
});
