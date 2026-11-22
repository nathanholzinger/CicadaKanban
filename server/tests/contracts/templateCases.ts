// Characterizes the read-only workflow template routes and the health check as they behaved before they
// were registered in the contract (M4 Batch 2). The system's two templates are seeded with every
// database under new ids each time, so the fixture names them (`quickTemplate`, `flowTemplate`). None of
// these cases carries a test-plan ID, so none claims coverage of a case.

import type { CompatibilityCase, FixtureName } from './compatibilityCases.js';

const detail = (name: string, target: FixtureName | 'missing', status = 200): CompatibilityCase => ({
  name: `detail: ${name}`,
  method: 'get',
  path: ids => `/api/workflow-templates/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
});

export const templateCases: CompatibilityCase[] = [
  {
    name: 'list: both templates, each with its workphases in order',
    method: 'get',
    path: () => '/api/workflow-templates',
    status: 200,
  },
  detail('the quick template', 'quickTemplate'),
  detail('the flow template', 'flowTemplate'),
  detail('an id that names no template', 'missing', 404),
  { name: 'health: the status and the time', method: 'get', path: () => '/api/health', status: 200 },
  // The JSON parser runs before every route, so a body it can't read is refused with its own 400 even
  // here, where the handler reads nothing (wiki api-standards §2.1).
  {
    name: "health: a malformed JSON body is the body parser's 400",
    method: 'get',
    path: () => '/api/health',
    rawBody: '{',
    status: 400,
  },
];
