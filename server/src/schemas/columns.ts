// Column wire contracts: the serialized row. A workphase's delete reports the columns it changed with
// it, and the column routes' own requests and responses join it here.

import * as z from 'zod';
import { displayModes } from '../domain/columns.js';
import { idSchema, timestampSchema } from './common.js';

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
