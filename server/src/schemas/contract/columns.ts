// The column resource's contract: its schemas and the operations that carry them.

import { columnRowSchema, displayModeSchema } from '../columns.js';
import type { ContractModule, Operation } from './types.js';

const operations: Operation[] = [];

export const columnContract = {
  schemas: { ColumnDisplayMode: displayModeSchema, ColumnRow: columnRowSchema },
  inputOnly: [],
  operations,
} satisfies ContractModule;
