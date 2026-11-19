// The workflow resource's contract: its schemas and the operations that carry them.

import { workflowListSchema, workflowProjectFilterSchema, workflowQuerySchema, workflowSchema } from '../workflows.js';
import { errorResponse, okResponse, type ContractModule, type Operation } from './types.js';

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
];

export const workflowContract = {
  schemas: {
    WorkflowProjectFilter: workflowProjectFilterSchema,
    WorkflowQuery: workflowQuerySchema,
    Workflow: workflowSchema,
    WorkflowList: workflowListSchema,
  },
  inputOnly: ['WorkflowQuery'],
  operations,
} satisfies ContractModule;
