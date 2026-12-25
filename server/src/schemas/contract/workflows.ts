// The workflow resource's contract: its schemas and the operations that carry them.

import {
  workflowCreatedSchema,
  workflowCreateSchema,
  workflowDetailSchema,
  workflowItemListSchema,
  workflowListSchema,
  workflowProjectFilterSchema,
  workflowQuerySchema,
  workflowSchema,
  workflowUpdateSchema,
} from '../workflows.js';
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
    path: '/api/workflows',
    operationId: 'listWorkflows',
    query: 'WorkflowQuery',
    parameters: [
      {
        name: 'projectId',
        in: 'query',
        required: false,
        schema: 'WorkflowProjectFilter',
        style: 'form',
        explode: true,
      },
    ],
    responses: { 200: okResponse('WorkflowList'), 400: errorResponse, 500: errorResponse },
  },
  {
    method: 'get',
    path: '/api/workflows/{id}',
    operationId: 'getWorkflow',
    parameters: [idPathParameter],
    responses: { 200: okResponse('WorkflowDetail'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'get',
    path: '/api/workflows/{id}/items',
    operationId: 'listWorkflowItems',
    parameters: [idPathParameter],
    responses: { 200: okResponse('WorkflowItemList'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/workflows',
    operationId: 'createWorkflow',
    body: 'WorkflowCreate',
    parameters: [],
    responses: {
      201: okResponse('WorkflowCreated'),
      400: errorResponse,
      409: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'put',
    path: '/api/workflows/{id}',
    operationId: 'updateWorkflow',
    body: 'WorkflowUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('Workflow'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/workflows/{id}',
    operationId: 'deleteWorkflow',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The workflow, its boards, columns and workphases are deleted' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const workflowContract = {
  schemas: {
    WorkflowProjectFilter: workflowProjectFilterSchema,
    WorkflowQuery: workflowQuerySchema,
    WorkflowCreate: workflowCreateSchema,
    WorkflowUpdate: workflowUpdateSchema,
    Workflow: workflowSchema,
    WorkflowList: workflowListSchema,
    WorkflowCreated: workflowCreatedSchema,
    WorkflowDetail: workflowDetailSchema,
    WorkflowItemList: workflowItemListSchema,
  },
  inputOnly: ['WorkflowQuery'],
  operations,
} satisfies ContractModule;
