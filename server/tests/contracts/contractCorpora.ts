// The characterization corpora the contract suites run over, in one place so response conformance
// (`apiContracts.test.ts`) and the operation inventory (`operationInventory.test.ts`) always see the
// same examples. A resource's corpus is added here once.

import { compatibilityCases } from './compatibilityCases.js';
import { itemWriteCases } from './itemWriteCases.js';
import { projectWriteCases } from './projectWriteCases.js';
import { workflowCases } from './workflowCases.js';
import { workphaseCases } from './workphaseCases.js';
import { boardCases } from './boardCases.js';
import { columnCases } from './columnCases.js';
import { agentCases } from './agentCases.js';
import { attachmentCases } from './attachmentCases.js';
import { itemTypeCases } from './itemTypeCases.js';
import { labelCases } from './labelCases.js';
import { notificationCases } from './notificationCases.js';
import { templateCases } from './templateCases.js';

/**
 * The resource corpora that accompany `compatibilityCases`: each resource's writes, and the reads and
 * operations without a body (a template list, health, a notification read) that its routes also register.
 */
export const writeCases = [
  ...itemWriteCases,
  ...projectWriteCases,
  ...workflowCases,
  ...workphaseCases,
  ...boardCases,
  ...columnCases,
  ...agentCases,
  ...attachmentCases,
  ...itemTypeCases,
  ...labelCases,
  ...notificationCases,
  ...templateCases,
];

/** Every corpus whose routes the document registers. */
export const allCases = [...compatibilityCases, ...writeCases];
