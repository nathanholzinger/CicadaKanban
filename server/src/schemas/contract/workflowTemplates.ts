// The workflow template resource's contract: its schemas and the read-only operations that carry them.

import {
  workflowTemplateListSchema,
  workflowTemplatePhaseSchema,
  workflowTemplateSchema,
} from '../workflowTemplates.js';
import { errorResponse, idPathParameter, okResponse, type ContractModule, type Operation } from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/workflow-templates',
    operationId: 'listWorkflowTemplates',
    parameters: [],
    responses: { 200: okResponse('WorkflowTemplateList'), 500: errorResponse },
  },
  {
    method: 'get',
    path: '/api/workflow-templates/{id}',
    operationId: 'getWorkflowTemplate',
    parameters: [idPathParameter],
    responses: { 200: okResponse('WorkflowTemplate'), 404: errorResponse, 500: errorResponse },
  },
];

export const workflowTemplateContract = {
  schemas: {
    WorkflowTemplatePhase: workflowTemplatePhaseSchema,
    WorkflowTemplate: workflowTemplateSchema,
    WorkflowTemplateList: workflowTemplateListSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
