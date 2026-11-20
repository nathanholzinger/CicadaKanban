// Workphase wire contracts: the serialized row. The workflow's responses carry it, and the workphase
// routes' own requests and responses join it here.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';

export const workphaseSchema = z.strictObject({
  id: idSchema,
  workflowId: idSchema,
  name: z.string(),
  position: z.number(),
  triggersNotification: z.number().int(),
  isTerminal: z.number().int(),
  createdAt: timestampSchema,
});
