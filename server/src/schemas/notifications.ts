// Notification wire contract: the serialized row. A notification is made when an item moves into a
// workphase that triggers one, never by a request, so no request schema is here. `isRead` is 0 or 1.

import * as z from 'zod';
import { idSchema, timestampSchema } from './common.js';

export const notificationSchema = z.strictObject({
  id: idSchema,
  itemId: idSchema.nullable(),
  workflowId: idSchema.nullable(),
  message: z.string(),
  type: z.string(),
  isRead: z.number().int(),
  createdAt: timestampSchema,
});
export const notificationListSchema = z.array(notificationSchema);
