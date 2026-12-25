// The project resource's contract: its schemas and the operations that carry them.

import {
  projectCreateSchema,
  projectDepthCapSchema,
  projectDetailSchema,
  projectListSchema,
  projectMoveFieldsSchema,
  projectMoveSchema,
  projectSchema,
  projectUpdateSchema,
  projectWriteSchema,
} from '../projects.js';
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
    path: '/api/projects',
    operationId: 'listProjects',
    parameters: [],
    responses: { 200: okResponse('ProjectList'), 500: errorResponse },
  },
  {
    method: 'get',
    path: '/api/projects/depth-cap',
    operationId: 'getProjectDepthCap',
    parameters: [],
    responses: { 200: okResponse('ProjectDepthCap'), 500: errorResponse },
  },
  {
    method: 'get',
    path: '/api/projects/{id}',
    operationId: 'getProject',
    parameters: [idPathParameter],
    responses: { 200: okResponse('ProjectDetail'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/projects',
    operationId: 'createProject',
    body: 'ProjectCreate',
    parameters: [],
    responses: { 201: okResponse('ProjectWrite'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/projects/{id}',
    operationId: 'updateProject',
    body: 'ProjectUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('ProjectWrite'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'patch',
    path: '/api/projects/{id}/move',
    operationId: 'moveProject',
    body: 'ProjectMove',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('ProjectWrite'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/projects/{id}',
    operationId: 'deleteProject',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The project and its subtree are deleted' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const projectContract = {
  schemas: {
    ProjectMoveFields: projectMoveFieldsSchema,
    ProjectMove: projectMoveSchema,
    ProjectCreate: projectCreateSchema,
    ProjectUpdate: projectUpdateSchema,
    Project: projectSchema,
    ProjectList: projectListSchema,
    ProjectDetail: projectDetailSchema,
    ProjectDepthCap: projectDepthCapSchema,
    ProjectWrite: projectWriteSchema,
  },
  inputOnly: ['ProjectMoveFields'],
  operations,
} satisfies ContractModule;
