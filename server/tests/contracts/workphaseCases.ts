// Characterizes the workphase create, edit, reorder and delete routes as they behaved before their
// checks moved to schemas (M3 Batch 2). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. It is captured to what the batch changes: each success
// variant and refusal once, the input forms of the fields whose checks move (the create's workflow
// and the reorder's list), the order pairs a parse change could flip, and one probe of each open
// question's class per route. These cases carry no test-plan IDs, so none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const create = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/workphases',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 200,
  target: FixtureName | 'missing' = 'todo',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/workphases/${target === 'missing' ? 'missing' : ids[target]}`,
  body,
  status,
  fixture,
});

const reorder = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `reorder: ${name}`,
  method: 'patch',
  path: () => '/api/workphases/reorder',
  body,
  status,
  fixture,
});

const remove = (
  name: string,
  target: FixtureName | 'missing',
  status = 204,
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/workphases/${target === 'missing' ? 'missing' : ids[target]}`,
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
): CompatibilityCase => ({ name, method, path, rawBody, status });

const entry = (id: unknown, position: unknown) => ({ id, position });

export const workphaseCases: CompatibilityCase[] = [
  // ── Create: what it stores ──
  create(
    'a name alone is appended after the last workphase, with both flags off',
    f => ({
      workflowId: f.workflow,
      name: 'New',
    }),
    201,
  ),
  create(
    'both flags on',
    f => ({ workflowId: f.workflow, name: 'New', triggersNotification: true, isTerminal: true }),
    201,
  ),
  create('a string "false" is refused as mistyped', f => ({
    workflowId: f.workflow,
    name: 'New',
    triggersNotification: 'false',
  })),
  create('a number for a flag is refused as mistyped', f => ({ workflowId: f.workflow, name: 'New', isTerminal: 1 })),
  create('a null flag is refused as mistyped', f => ({ workflowId: f.workflow, name: 'New', isTerminal: null })),
  create('a numeric name is refused as mistyped', f => ({ workflowId: f.workflow, name: 7 })),
  create(
    'an id, a position, a timestamp and an unknown field are ignored',
    f => ({ workflowId: f.workflow, name: 'New', id: 'chosen-id', position: 5, createdAt: 1, surprise: true }),
    201,
  ),
  create('no column covers a new workphase', f => ({ workflowId: f.workflow, name: 'New' }), 201, 'workflow-columns'),

  // ── Create: refusals ──
  create('name missing', f => ({ workflowId: f.workflow })),
  create('workflowId missing', () => ({ name: 'New' })),
  create('workflowId empty', () => ({ workflowId: '', name: 'New' })),
  create('workflowId a number', () => ({ workflowId: 4, name: 'New' })),
  create('workflowId an object', () => ({ workflowId: {}, name: 'New' })),
  create('workflowId an array holding an id', f => ({ workflowId: [f.workflow], name: 'New' })),
  create('workflowId true', () => ({ workflowId: true, name: 'New' })),
  create('workflowId names no row', () => ({ workflowId: 'missing', name: 'New' })),
  create('name wins over a workflowId shape', () => ({ workflowId: 4 })),
  create('a workflowId that names no row wins over a name that is mistyped', () => ({
    workflowId: 'missing',
    name: 7,
  })),
  create('an array body is refused as not an object', () => []),
  create('an object name is refused as mistyped', f => ({ workflowId: f.workflow, name: {} })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/workphases',
    status: 400,
  },
  raw('create: JSON null rejected by the body parser', 'post', () => '/api/workphases', 'null', 400),

  // ── Edit: what it stores ──
  edit('a name alone keeps the flags', () => ({ name: 'Renamed' }), 200, 'active'),
  edit('a notification flag alone', () => ({ triggersNotification: true })),
  edit('a string "false" is refused as mistyped', () => ({ triggersNotification: 'false' }), 400),
  edit('a null flag is refused as mistyped', () => ({ triggersNotification: null }), 400, 'active'),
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
  edit('a flag set to its current value is not a flip', () => ({ isTerminal: true }), 200, 'done'),
  edit('a flip to terminal gives its items a completion, in position order, and clears their position', () => ({
    isTerminal: true,
  })),
  edit('a flip to active appends each done item, in completion order', () => ({ isTerminal: false }), 200, 'done'),
  edit('a flip that no column spans across is allowed', () => ({ isTerminal: false }), 200, 'done', 'workflow-columns'),

  // ── Edit: refusals and failures ──
  edit(
    'a flip that would leave a column spanning a terminal and a non-terminal workphase writes nothing, a name included',
    () => ({ name: 'Renamed', isTerminal: true }),
    400,
    'active',
    'workflow-columns',
  ),
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit('a missing target wins over a body that would fail', () => ({ name: {} }), 404, 'missing'),
  edit('an object name is refused as mistyped', () => ({ name: {} }), 400),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/workphases/${f.todo}`,
    status: 400,
  },
  raw('edit: JSON null rejected by the body parser', 'put', f => `/api/workphases/${f.todo}`, 'null', 400),

  // ── Reorder: what it stores ──
  reorder('two workphases swap positions', f => ({ workphaseOrders: [entry(f.todo, 3), entry(f.done, 1)] }), 200),
  reorder('an empty list is a successful no-op', () => ({ workphaseOrders: [] }), 200),
  reorder(
    'a workphase of another workflow is reordered too',
    f => ({ workphaseOrders: [entry(f.foreignPhase, 9)] }),
    200,
  ),
  reorder(
    'a list ignores unknown keys, and applies a repeated id in order',
    f => ({ workphaseOrders: [{ ...entry(f.todo, 5), surprise: true }, entry(f.todo, 7)], surprise: true }),
    200,
  ),
  reorder(
    'a column is not checked against the new order',
    f => ({ workphaseOrders: [entry(f.todo, 9), entry(f.active, 1)] }),
    200,
    'workflow-columns',
  ),

  // ── Reorder: refusals ──
  reorder('workphaseOrders missing', () => ({})),
  reorder('workphaseOrders null', () => ({ workphaseOrders: null })),
  reorder('workphaseOrders an object', f => ({ workphaseOrders: entry(f.todo, 1) })),
  reorder('workphaseOrders a string', () => ({ workphaseOrders: 'todo' })),
  reorder('an array body is refused as not an object', () => []),
  reorder('an entry with an id that is a number', () => ({ workphaseOrders: [entry(4, 1)] })),
  reorder('an entry with no id', () => ({ workphaseOrders: [{ position: 1 }] })),
  reorder('an entry with a position that is a string', f => ({ workphaseOrders: [entry(f.todo, '1')] })),
  reorder('an entry with no position', f => ({ workphaseOrders: [{ id: f.todo }] })),
  reorder('an entry with a null position', f => ({ workphaseOrders: [entry(f.todo, null)] })),
  reorder('an entry that is null', () => ({ workphaseOrders: [null] })),
  reorder('an entry that is a bare id', f => ({ workphaseOrders: [f.todo] })),
  raw(
    'reorder: a position beyond the number range is not finite',
    'patch',
    () => '/api/workphases/reorder',
    '{"workphaseOrders":[{"id":"x","position":1e999}]}',
    400,
  ),
  reorder('a malformed entry wins over an id that names no row', f => ({
    workphaseOrders: [entry('missing', 1), entry(f.todo, 'x')],
  })),
  reorder('one id names no row, a 400 as every body reference is', f => ({
    workphaseOrders: [entry(f.todo, 3), entry('missing', 1)],
  })),
  reorder('the ids that name no row are listed in request order, a repeat included', f => ({
    workphaseOrders: [entry('b', 1), entry(f.todo, 2), entry('a', 3), entry('b', 4)],
  })),
  {
    name: 'reorder: a missing body is a 400',
    method: 'patch',
    path: () => '/api/workphases/reorder',
    status: 400,
  },
  raw('reorder: JSON null rejected by the body parser', 'patch', () => '/api/workphases/reorder', 'null', 400),

  // ── Delete ──
  remove('a workphase with items: they lose it', 'todo'),
  remove('a terminal workphase: its done items lose it and keep their completion', 'done'),
  remove(
    'a boundary workphase shrinks the column that covered it, and answers with it',
    'todo',
    200,
    'workflow-columns',
  ),
  remove("a column's only workphase deletes that column, and answers with it", 'done', 200, 'workflow-columns'),
  remove('a workphase shrinks one column and deletes another', 'active', 200, 'workflow-columns'),
  remove('a missing workphase', 'missing', 404),
];
