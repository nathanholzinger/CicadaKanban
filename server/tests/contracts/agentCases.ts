// Characterizes the agent create, edit and delete routes, and the list, as they behaved before their
// checks moved to schemas (M4 Batch 1). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. It is captured to what the batch changes: each success
// variant and refusal once, the input forms of the one field whose check moves (the surface), the
// order pairs a parse change could flip, and one probe of each open question's class per route. These
// cases carry no test-plan IDs, so none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const base = { name: 'New agent', claudeProjectId: 'project-1', surface: 'chat' };

const create = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/agents',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 200,
  target: FixtureName | 'missing' = 'agent',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/agents/${target === 'missing' ? 'missing' : ids[target]}`,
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
  path: ids => `/api/agents/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

export const agentCases: CompatibilityCase[] = [
  // ── List ──
  { name: 'list: every agent, oldest first', method: 'get', path: () => '/api/agents', status: 200 },

  // ── Create: what it stores ──
  create('a name, a project and a surface; the rest is null', () => base, 201),
  create(
    'a repo path and notes are stored',
    () => ({ ...base, surface: 'code', repoPath: 'C:\\Dev\\Repo', notes: 'Works on the backend' }),
    201,
  ),
  create('the cowork surface', () => ({ ...base, surface: 'cowork' }), 201),
  create('an empty repo path and empty notes are stored as null', () => ({ ...base, repoPath: '', notes: '' }), 201),
  create(
    'an id, a timestamp and an unknown field are ignored',
    () => ({ ...base, id: 'chosen-id', createdAt: 1, updatedAt: 1, surprise: true }),
    201,
  ),
  create('a numeric name is refused as mistyped', () => ({ ...base, name: 7 })),
  create('a null name is refused as mistyped', () => ({ ...base, name: null })),
  create('a repo path that is a number is refused as mistyped', () => ({ ...base, repoPath: 7 })),

  // ── Create: refusals ──
  create('an empty body names all three required fields', () => ({})),
  create('OQ18: an empty name is as good as none', () => ({ ...base, name: '' })),
  create('a project missing', () => ({ name: 'New agent', surface: 'chat' })),
  create('a surface missing', () => ({ name: 'New agent', claudeProjectId: 'project-1' })),
  create('an empty surface is as good as none', () => ({ ...base, surface: '' })),
  create('a surface that is not one of the three', () => ({ ...base, surface: 'other' })),
  create('a surface in another case', () => ({ ...base, surface: 'Chat' })),
  create('a surface that is a number', () => ({ ...base, surface: 7 })),
  create('a surface that is an object', () => ({ ...base, surface: {} })),
  create('a surface that is an array holding a surface', () => ({ ...base, surface: ['chat'] })),
  create('a missing name wins over a surface that is not one of the three', () => ({
    claudeProjectId: 'project-1',
    surface: 'other',
  })),
  create('an array body is refused as not an object', () => []),
  create('an object name is refused as mistyped', () => ({ ...base, name: {} })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/agents',
    status: 400,
  },

  // ── Edit: what it stores ──
  edit('a name alone keeps the rest', () => ({ name: 'Renamed' })),
  edit('every field', () => ({
    name: 'Renamed',
    claudeProjectId: 'project-2',
    surface: 'cowork',
    repoPath: 'C:\\Dev\\Other',
    notes: 'New notes',
  })),
  edit('an empty body only touches the timestamp', () => ({})),
  edit('a surface alone', () => ({ surface: 'code' })),
  edit('an empty repo path and empty notes are stored as null', () => ({ repoPath: '', notes: '' })),
  edit('null clears the repo path and the notes', () => ({ repoPath: null, notes: null })),
  edit('a null name is refused as mistyped', () => ({ name: null }), 400),
  edit('a null project is refused as mistyped', () => ({ claudeProjectId: null }), 400),
  edit('a null surface is refused as mistyped', () => ({ surface: null }), 400),
  edit('an id, a timestamp and an unknown field are ignored', () => ({
    name: 'Renamed',
    id: 'chosen-id',
    createdAt: 1,
    updatedAt: 1,
    surprise: true,
  })),
  edit('OQ18: an empty name is stored', () => ({ name: '' })),
  edit('a numeric name is refused as mistyped', () => ({ name: 7 }), 400),
  edit('an array body is refused as not an object', () => [], 400),
  edit('OQ18: an empty surface is stored, where a create refuses it', () => ({ surface: '' })),

  // ── Edit: refusals and failures ──
  edit('a surface that is not one of the three', () => ({ surface: 'other' }), 400),
  edit('a surface that is a number', () => ({ surface: 7 }), 400),
  edit('a surface that is an object', () => ({ surface: {} }), 400),
  edit('a surface that is an empty array', () => ({ surface: [] }), 400),
  edit('a surface that is an array holding a surface', () => ({ surface: ['chat'] }), 400),
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit(
    'a missing target wins over a surface that is not one of the three',
    () => ({ surface: 'other' }),
    404,
    'missing',
  ),
  edit('a surface of 0 is refused as mistyped', () => ({ surface: 0 }), 400),
  edit('a surface of false is refused as mistyped', () => ({ surface: false }), 400),
  edit('a notes value that is an object is refused as mistyped', () => ({ notes: {} }), 400),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/agents/${f.agent}`,
    status: 400,
  },

  // ── Delete ──
  remove('an agent no item names', 'agent'),
  remove('an agent an item names: the item is left unassigned', 'agent', 204, 'agent-assigned'),
  remove('a missing agent', 'missing', 404),
];
