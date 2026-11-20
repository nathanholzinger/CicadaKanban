// The health check's answer: that the server is up, and its time.

import * as z from 'zod';
import { timestampSchema } from './common.js';

export const healthSchema = z.strictObject({ status: z.literal('ok'), timestamp: timestampSchema });
