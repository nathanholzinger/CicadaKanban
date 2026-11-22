// Characterizes the board collection, detail, create, edit and delete routes as they behaved before
// their checks moved to schemas (M3 Batch 3). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. It is captured to what the batch changes: each success
// variant and refusal once, the input forms of the one field whose check moves (the create's
// workflow), the order pairs a parse change could flip, one case per status of the handlers that are
// only registered, and one probe of each open question's class per route. These cases carry no
// test-plan IDs, so none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const read = (
  name: string,
  path: (ids: FixtureIds) => string,
  status = 200,
  fixture: FixtureVariant = 'board-columns',
): CompatibilityCase => ({ name: `read: ${name}`, method: 'get', path, status, fixture });

const detail = (
  name: string,
  target: FixtureName | 'missing',
  status = 200,
  fixture: FixtureVariant = 'board-columns',
) => read(name, ids => `/api/boards/${target === 'missing' ? 'not-a-uuid' : ids[target]}`, status, fixture);

const create = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/boards',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 200,
  target: FixtureName | 'missing' = 'board',
  fixture: FixtureVariant = 'board-columns',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/boards/${target === 'missing' ? 'missing' : ids[target]}`,
  body,
  status,
  fixture,
});

const remove = (
  name: string,
  target: FixtureName | 'missing',
  status = 204,
  fixture: FixtureVariant = 'board-columns',
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/boards/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

// A request body the harness sends as it is, for a body Express parses differently.
const raw = (
  name: string,
  method: CompatibilityCase['method'],
  path: (ids: FixtureIds) => string,
  rawBody: string,
  status: number,
  fixture: FixtureVariant = 'board-columns',
): CompatibilityCase => ({ name, method, path, rawBody, status, fixture });

export const boardCases: CompatibilityCase[] = [
  // ── Reads: the collection ──
  read('the whole collection', () => '/api/boards'),
  read('the collection filtered to a workflow', f => `/api/boards?workflowId=${f.workflow}`),
  read('an empty filter means no filter', () => '/api/boards?workflowId='),

  // ── Reads: the detail ──
  detail('a board with an expanded column, an uncovered phase and invalid items', 'board'),
  detail('a board with a column for each phase', 'secondBoard'),
  detail('a board with no columns has every phase uncovered', 'emptyBoard'),
  detail('the board of another workflow holds only what its projects file in it', 'foreignBoard'),
  detail(
    'a column whose start comes after its end is broken, and still covers by its bounds',
    'board',
    200,
    'board-broken',
  ),
  detail('a missing board, with no id format check', 'missing', 404),

  // ── Create: what it stores ──
  create(
    'a name and a workflow make a board with a column for each phase',
    f => ({ workflowId: f.workflow, name: 'New' }),
    201,
  ),
  create('a workflow with one phase gets one column', f => ({ workflowId: f.foreignWorkflow, name: 'New' }), 201),
  create(
    'an id, a position, a timestamp and an unknown field are ignored',
    f => ({ workflowId: f.workflow, name: 'New', id: 'chosen-id', position: 5, createdAt: 1, surprise: true }),
    201,
  ),
  create('a numeric name is refused as mistyped', f => ({ workflowId: f.workflow, name: 7 })),
  create('a null name is refused as mistyped', f => ({ workflowId: f.workflow, name: null })),

  // ── Create: refusals ──
  create('name missing', f => ({ workflowId: f.workflow })),
  create('workflowId missing', () => ({ name: 'New' })),
  create('workflowId empty', () => ({ workflowId: '', name: 'New' })),
  create('workflowId a number', () => ({ workflowId: 4, name: 'New' })),
  create('workflowId an object', () => ({ workflowId: {}, name: 'New' })),
  create('workflowId an array holding an id', f => ({ workflowId: [f.workflow], name: 'New' })),
  create('workflowId true', () => ({ workflowId: true, name: 'New' })),
  create('name wins over a workflowId shape', () => ({ workflowId: 4 })),
  create('workflowId names no row, a 400 as every body reference is', () => ({ workflowId: 'missing', name: 'New' })),
  create('a workflowId that names no row wins over a name that is mistyped', () => ({
    workflowId: 'missing',
    name: 7,
  })),
  create('an array body is refused as not an object', () => []),
  create('an object name is refused as mistyped', f => ({ workflowId: f.workflow, name: {} })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/boards',
    status: 400,
  },
  raw('create: JSON null rejected by the body parser', 'post', () => '/api/boards', 'null', 400, 'ordinary'),
  raw('create: malformed JSON rejected by the body parser', 'post', () => '/api/boards', '{', 400, 'ordinary'),

  // ── Edit ──
  edit('a name alone', () => ({ name: 'Renamed' })),
  edit('false turns attached children off', () => ({ showAttachedChildren: false })),
  edit('null for attached children is refused as mistyped', () => ({ showAttachedChildren: null }), 400),
  edit('a number for attached children is refused as mistyped', () => ({ showAttachedChildren: 1 }), 400),
  edit('OQ18: an empty name is kept as empty', () => ({ name: '' })),
  edit('a null name is refused as mistyped', () => ({ name: null }), 400),
  edit('a numeric name is refused as mistyped', () => ({ name: 7 }), 400),
  edit('an array body is refused as not an object', () => [], 400),
  edit('an id, a workflow, a position, a timestamp and an unknown field are ignored', f => ({
    name: 'Renamed',
    id: 'chosen-id',
    workflowId: f.foreignWorkflow,
    position: 5,
    createdAt: 1,
    surprise: true,
  })),
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit('a missing target wins over a body that would fail', () => ({ name: {} }), 404, 'missing'),
  edit('an object name is refused as mistyped', () => ({ name: {} }), 400),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/boards/${f.board}`,
    fixture: 'board-columns',
    status: 400,
  },
  raw('edit: JSON null rejected by the body parser', 'put', f => `/api/boards/${f.board}`, 'null', 400),

  // ── Delete ──
  remove('a board with columns takes them with it', 'board'),
  remove('a board made for a workflow with its own columns', 'secondBoard'),
  remove("a workflow's only board is refused", 'foreignBoard', 409),
  remove('a missing board', 'missing', 404),
];
