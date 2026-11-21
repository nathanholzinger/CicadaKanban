// The health check's contract. The handler reads nothing and answers in one way. The JSON parser runs
// before it, as before every route, so a body the parser can't read ends at the global error handler's
// 500, which is registered with the 200.

import { healthSchema } from '../health.js';
import { errorResponse, okResponse, type ContractModule, type Operation } from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/health',
    operationId: 'getHealth',
    parameters: [],
    responses: { 200: okResponse('Health'), 500: errorResponse },
  },
];

export const healthContract = {
  schemas: { Health: healthSchema },
  inputOnly: [],
  operations,
} satisfies ContractModule;
