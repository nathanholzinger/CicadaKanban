// The workphase resource's contract: its schemas and the operations that carry them.

import { workphaseSchema } from '../workphases.js';
import type { ContractModule, Operation } from './types.js';

const operations: Operation[] = [];

export const workphaseContract = {
  schemas: { Workphase: workphaseSchema },
  inputOnly: [],
  operations,
} satisfies ContractModule;
