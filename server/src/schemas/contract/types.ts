// What each resource's contract module is made of: its schemas, its operations, and the pieces
// they share. `openapi.ts` assembles the modules into the one document.

import type * as z from 'zod';

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete' | 'head' | 'options' | 'trace';
export type Parameter = {
  name: string;
  in: 'path' | 'query';
  required: boolean;
  schema: string;
  style?: 'form';
  explode?: boolean;
};
export type Operation = {
  method: HttpMethod;
  path: string;
  operationId: string;
  body?: string;
  query?: string;
  parameters: Parameter[];
  responses: Record<number, { schema?: string; description: string }>;
};

/** A resource's part of the catalog: its schemas by contract name, its operations, and which of those schemas are only ever read as input. */
export type ContractModule = {
  schemas: Record<string, z.ZodType>;
  operations: Operation[];
  inputOnly: string[];
};

/** The `{id}` of every `/{resource}/{id}` path. */
export const idPathParameter: Parameter = { name: 'id', in: 'path', required: true, schema: 'Id' };
/** The `{labelId}` of an item's label assignment path, after its `{itemId}`. */
export const labelIdPathParameter: Parameter = { name: 'labelId', in: 'path', required: true, schema: 'Id' };
/** The `{itemId}` of a nested `/{resource}/item/{itemId}` path, which names the item the resource's rows belong to. */
export const itemIdPathParameter: Parameter = { name: 'itemId', in: 'path', required: true, schema: 'Id' };
export const errorResponse = { schema: 'Error', description: 'Existing error response' };
export const okResponse = (schema: string) => ({ schema, description: 'Existing success response' });
