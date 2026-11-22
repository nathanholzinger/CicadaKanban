// The body as a whole (wiki api-standards §2.1, §7). `requireObjectBody` is the first thing a route that
// takes a body runs, so a body that isn't an object is refused whether or not the row the path names
// exists. `bodyParserRefusal` is the error handler's half: what the JSON parser itself refuses, which runs
// before every route, is answered with the parser's own status, 400 for a body it can't read and 413 for
// one over its size limit.

import type { NextFunction, Request, Response } from 'express';
import { OBJECT_BODY_MESSAGE } from '../domain/fieldTypes.js';

// Refuses a body that is an array, or nothing at all (a Content-Type that isn't JSON leaves the body
// unset). The parser's strict mode already refuses `null`, a string, a number and a boolean. Generic in the
// route's parameters so that, in a route's handler chain, `req.params` keeps the types its path gives it.
export function requireObjectBody<Params>(req: Request<Params>, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    res.status(400).json({ error: OBJECT_BODY_MESSAGE });
    return;
  }
  next();
}

// The error types body-parser raises for a request it can't take, each carrying the 4xx it answers.
// Anything else it raises (a stream failure) is the server's own, and stays a 500.
const refusalTypes = new Set([
  'entity.parse.failed',
  'entity.too.large',
  'entity.verify.failed',
  'encoding.unsupported',
  'charset.unsupported',
  'request.aborted',
  'request.size.invalid',
  'parameters.too.many',
]);

// The status and message the parser's refusal answers with, or null for an error that isn't one.
export function bodyParserRefusal(err: unknown): { status: number; error: string } | null {
  const { type, status, message } = (err ?? {}) as { type?: unknown; status?: unknown; message?: unknown };
  if (typeof type !== 'string' || !refusalTypes.has(type)) return null;
  if (typeof status !== 'number' || status < 400 || status > 499) return null;
  if (type === 'entity.parse.failed') return { status, error: OBJECT_BODY_MESSAGE };
  if (type === 'entity.too.large') return { status, error: 'Request body is too large' };
  return { status, error: typeof message === 'string' ? message : 'Request body could not be read' };
}
