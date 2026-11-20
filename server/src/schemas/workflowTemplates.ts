// Workflow template wire contracts: the serialized rows of the system's read-only blueprints. A template
// is seeded, never written by a request, so no request schema is here.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';

export const workflowTemplatePhaseSchema = z.strictObject({
  id: idSchema,
  templateId: idSchema,
  name: z.string(),
  position: z.number(),
  triggersNotification: z.number().int(),
  isTerminal: z.number().int(),
  createdAt: timestampSchema,
});

// A template and its workphases, in position order.
export const workflowTemplateSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  description: z.string().nullable(),
  createdAt: timestampSchema,
  workphases: z.array(workflowTemplatePhaseSchema),
});
export const workflowTemplateListSchema = z.array(workflowTemplateSchema);
