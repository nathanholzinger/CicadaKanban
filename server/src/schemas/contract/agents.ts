// The agent resource's contract: its schemas and the operations that carry them.

import { agentCreateSchema, agentListSchema, agentSchema, agentUpdateSchema } from '../agents.js';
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
    path: '/api/agents',
    operationId: 'listAgents',
    parameters: [],
    responses: { 200: okResponse('AgentList'), 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/agents',
    operationId: 'createAgent',
    body: 'AgentCreate',
    parameters: [],
    responses: { 201: okResponse('Agent'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/agents/{id}',
    operationId: 'updateAgent',
    body: 'AgentUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('Agent'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/agents/{id}',
    operationId: 'deleteAgent',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The agent is deleted, and the items assigned to it are left unassigned' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const agentContract = {
  schemas: {
    AgentCreate: agentCreateSchema,
    AgentUpdate: agentUpdateSchema,
    Agent: agentSchema,
    AgentList: agentListSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
