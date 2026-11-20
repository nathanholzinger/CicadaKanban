// The health check's contract. The handler reads nothing and answers in one way, so only its 200 is registered.

import { healthSchema } from '../health.js';
import { okResponse, type ContractModule, type Operation } from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/health',
    operationId: 'getHealth',
    parameters: [],
    responses: { 200: okResponse('Health') },
  },
];

export const healthContract = {
  schemas: { Health: healthSchema },
  inputOnly: [],
  operations,
} satisfies ContractModule;
