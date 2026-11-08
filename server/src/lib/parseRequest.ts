// Sends a compatible 400 for schema failures and returns a typed successful parse. Exceptions
// deliberately left outside this helper retain the global error pipeline's behavior.
// Object schemas only: `undefined` means "400 already sent", so a successful parse must never
// be falsy, and an object always is truthy.

import type { Response } from 'express';
import * as z from 'zod';
import { schemaErrorMessage } from '../schemas/common.js';

export function parseRequest<S extends z.ZodObject>(schema: S, input: unknown, res: Response): z.output<S> | undefined {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  res.status(400).json({ error: schemaErrorMessage(result.error) });
  return undefined;
}
