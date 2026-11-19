// The project resource's contract: its schemas and the operations that carry them.

import { projectMoveFieldsSchema, projectMoveSchema, projectSchema, projectWriteSchema } from '../projects.js';
import { errorResponse, idPathParameter, okResponse, type ContractModule, type Operation } from './types.js';

const operations: Operation[] = [
  {
    method: 'patch',
    path: '/api/projects/{id}/move',
    operationId: 'moveProject',
    body: 'ProjectMove',
    parameters: [idPathParameter],
    responses: { 200: okResponse('ProjectWrite'), 400: errorResponse, 404: errorResponse, 500: errorResponse },
  },
];

export const projectContract = {
  schemas: {
    ProjectMoveFields: projectMoveFieldsSchema,
    ProjectMove: projectMoveSchema,
    Project: projectSchema,
    ProjectWrite: projectWriteSchema,
  },
  inputOnly: ['ProjectMoveFields'],
  operations,
} satisfies ContractModule;
