// The column resource's contract: its schemas and the operations that carry them.

import {
  columnCreateSchema,
  columnRangeErrorSchema,
  columnReorderSchema,
  columnRowSchema,
  columnUpdateSchema,
  displayModeSchema,
} from '../columns.js';
import { errorResponse, idPathParameter, okResponse, type ContractModule, type Operation } from './types.js';

const rangeError = {
  schema: 'ColumnRangeError',
  description: 'The range is refused, or a field is missing or mistyped',
};

const operations: Operation[] = [
  {
    method: 'post',
    path: '/api/columns',
    operationId: 'createColumn',
    body: 'ColumnCreate',
    parameters: [],
    responses: { 201: okResponse('ColumnRow'), 400: rangeError, 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/columns/{id}',
    operationId: 'updateColumn',
    body: 'ColumnUpdate',
    parameters: [idPathParameter],
    responses: { 200: okResponse('ColumnRow'), 400: rangeError, 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'patch',
    path: '/api/columns/reorder',
    operationId: 'reorderColumns',
    body: 'ColumnReorder',
    parameters: [],
    responses: {
      200: okResponse('Reordered'),
      400: errorResponse,
      404: { schema: 'MissingIdsError', description: 'One or more columns not found' },
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/columns/{id}',
    operationId: 'deleteColumn',
    parameters: [idPathParameter],
    responses: { 204: { description: 'The column is deleted' }, 404: errorResponse, 500: errorResponse },
  },
];

export const columnContract = {
  schemas: {
    ColumnDisplayMode: displayModeSchema,
    ColumnCreate: columnCreateSchema,
    ColumnUpdate: columnUpdateSchema,
    ColumnReorder: columnReorderSchema,
    ColumnRow: columnRowSchema,
    ColumnRangeError: columnRangeErrorSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
