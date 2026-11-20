// Workflow wire contracts. Query values are described before the handler's existing
// truthiness/String conversion, so repeated query keys retain their behavior.
//
// A create's references are parsed one at a time (`common.ts::parseField`), at the stage each one's
// 400 has always come at: its 400s interleave with row lookups and a 409. A name and a description are
// `z.unknown()`, the way the items' free text is: the route reads a name by truthiness and stores either
// as it comes, so the document claims no type the route doesn't enforce.

import * as z from 'zod';
import { idSchema, optionalReferenceSchema, timestampSchema } from './common.js';
import { itemChildSchema } from './items.js';
import { workphaseSchema } from './workphases.js';

export const workflowProjectFilterSchema = z.union([z.string(), z.array(z.string())]);
export const workflowQuerySchema = z.looseObject({ projectId: workflowProjectFilterSchema.optional() });
export const workflowSchema = z.strictObject({
  id: idSchema,
  projectId: idSchema.nullable(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
export const workflowListSchema = z.array(workflowSchema);

// POST /workflows. The workflow starts from a template's workphases, or another workflow's, or none.
export const workflowCreateSchema = z.looseObject({
  name: z.unknown().describe('Required: a missing or empty name is refused. A string.'),
  description: z.unknown().optional().describe('A string; an empty one is stored as null.'),
  projectId: idSchema.describe('Required: an existing project that owns no workflow yet.'),
  templateId: optionalReferenceSchema.describe(
    'A template whose workphases the workflow starts with; null names none.',
  ),
  sourceWorkflowId: optionalReferenceSchema.describe(
    'A workflow whose workphases the workflow starts with; null names none. Naming a template as well is refused.',
  ),
});

// PUT /workflows/:id. A field left out keeps its value.
export const workflowUpdateSchema = z.looseObject({
  name: z.unknown().optional().describe('A string. Null keeps the name; an empty one is stored.'),
  description: z.unknown().optional().describe('A string or null.'),
});

export const workflowCreatedSchema = workflowSchema.extend({ workphases: z.array(workphaseSchema) });
export const workflowDetailSchema = workflowCreatedSchema.extend({ items: z.array(itemChildSchema) });
