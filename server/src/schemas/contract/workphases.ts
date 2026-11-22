// The workphase resource's contract: its schemas and the operations that carry them.

import {
  workphaseConflictSchema,
  workphaseCreateSchema,
  workphaseDeleteReportSchema,
  workphaseReorderSchema,
  workphaseSchema,
  workphaseUpdateSchema,
} from '../workphases.js';
import {
  errorResponse,
  idPathParameter,
  okResponse,
  sizeRefusal,
  type ContractModule,
  type Operation,
} from './types.js';

const operations: Operation[] = [
  {
    method: 'post',
    path: '/api/workphases',
    operationId: 'createWorkphase',
    body: 'WorkphaseCreate',
    parameters: [],
    responses: { 201: okResponse('Workphase'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/workphases/{id}',
    operationId: 'updateWorkphase',
    body: 'WorkphaseUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('Workphase'),
      400: {
        schema: 'WorkphaseConflict',
        description: 'The body is refused, or the flip would leave a column spanning both kinds, which it names',
      },
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'patch',
    path: '/api/workphases/reorder',
    operationId: 'reorderWorkphases',
    body: 'WorkphaseReorder',
    parameters: [],
    responses: {
      200: okResponse('Reordered'),
      400: {
        schema: 'MissingIdsError',
        description: 'The body or its list is refused, or one or more workphases name no row, which it lists',
      },
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/workphases/{id}',
    operationId: 'deleteWorkphase',
    parameters: [idPathParameter],
    responses: {
      200: { schema: 'WorkphaseDeleteReport', description: 'The workphase is deleted, and columns were changed' },
      204: { description: 'The workphase is deleted, and no column changed' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const workphaseContract = {
  schemas: {
    WorkphaseCreate: workphaseCreateSchema,
    WorkphaseUpdate: workphaseUpdateSchema,
    WorkphaseReorder: workphaseReorderSchema,
    Workphase: workphaseSchema,
    WorkphaseConflict: workphaseConflictSchema,
    WorkphaseDeleteReport: workphaseDeleteReportSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
