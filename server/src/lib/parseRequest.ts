// Two ways a handler answers a malformed request with a 400.
//
// parseRequest sends a compatible 400 for schema failures and returns a typed successful parse.
// Exceptions deliberately left outside it retain the global error pipeline's behavior. Object
// schemas only: `undefined` means "400 already sent", so a successful parse must never be falsy,
// and an object always is truthy.
//
// refuse sends a 400 with the message it is given, for a handler whose refusals come one at a time,
// in an order that interleaves with its row lookups. It sends and returns nothing, so the handler
// writes `return refuse(res, message)` and ends there.

import type { Response } from 'express';
import * as z from 'zod';
import { schemaErrorMessage } from '../schemas/common.js';

export function parseRequest<S extends z.ZodObject>(schema: S, input: unknown, res: Response): z.output<S> | undefined {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  res.status(400).json({ error: schemaErrorMessage(result.error) });
  return undefined;
}

export function refuse(res: Response, error: string): void {
  res.status(400).json({ error });
}
