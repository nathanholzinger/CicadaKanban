// The board resource's contract: its schemas and the operations that carry them.

import {
  boardCreateSchema,
  boardDetailSchema,
  boardListSchema,
  boardQuerySchema,
  boardSchema,
  boardUnsortedSchema,
  boardUpdateSchema,
  boardWorkflowFilterSchema,
  columnSubRowSchema,
  resolvedColumnSchema,
} from '../boards.js';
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
    method: 'get',
    path: '/api/boards',
    operationId: 'listBoards',
    query: 'BoardQuery',
    parameters: [
      {
        name: 'workflowId',
        in: 'query',
        required: false,
        schema: 'BoardWorkflowFilter',
        style: 'form',
        explode: true,
      },
    ],
    responses: { 200: okResponse('BoardList'), 500: errorResponse },
  },
  {
    method: 'get',
    path: '/api/boards/{id}',
    operationId: 'getBoard',
    parameters: [idPathParameter],
    responses: { 200: okResponse('BoardDetail'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/boards',
    operationId: 'createBoard',
    body: 'BoardCreate',
    parameters: [],
    responses: { 201: okResponse('Board'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/boards/{id}',
    operationId: 'updateBoard',
    body: 'BoardUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('Board'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/boards/{id}',
    operationId: 'deleteBoard',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The board and its columns are deleted' },
      404: errorResponse,
      409: errorResponse,
      500: errorResponse,
    },
  },
];

export const boardContract = {
  schemas: {
    BoardWorkflowFilter: boardWorkflowFilterSchema,
    BoardQuery: boardQuerySchema,
    BoardCreate: boardCreateSchema,
    BoardUpdate: boardUpdateSchema,
    Board: boardSchema,
    BoardList: boardListSchema,
    ColumnSubRow: columnSubRowSchema,
    ResolvedColumn: resolvedColumnSchema,
    BoardUnsorted: boardUnsortedSchema,
    BoardDetail: boardDetailSchema,
  },
  inputOnly: ['BoardQuery'],
  operations,
} satisfies ContractModule;
