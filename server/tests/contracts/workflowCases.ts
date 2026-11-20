// Characterizes the workflow detail, create, edit and delete routes as they behaved before their
// checks moved to schemas (M3 Batch 1). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. The collection read is characterized in
// `compatibilityCases.ts` and stays the regression control. These cases carry no test-plan IDs, so
// none claims coverage of a case.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const read = (
  name: string,
  target: FixtureName | 'missing',
  status = 200,
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `read: ${name}`,
  method: 'get',
  path: ids => `/api/workflows/${target === 'missing' ? 'not-a-uuid' : ids[target]}`,
  status,
  fixture,
});

// A create's target is a project that owns no workflow unless the case says otherwise.
const create = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/workflows',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 400,
  target: FixtureName | 'missing' = 'workflow',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/workflows/${target === 'missing' ? 'missing' : ids[target]}`,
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
  path: ids => `/api/workflows/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

// A request body the harness sends as it is, for a body Express parses differently.
const raw = (name: string, method: 'post' | 'put', path: string, rawBody: string): CompatibilityCase => ({
  name,
  method,
  path: ids => path.replace('{workflow}', ids.workflow),
  rawBody,
  status: 500,
});

// The project every create below names: it owns no workflow, so the create isn't refused for that.
const named = (f: FixtureIds) => ({ name: 'New', projectId: f.movingProject });

export const workflowCases: CompatibilityCase[] = [
  // ── Detail ──
  read('a workflow with its workphases and every item filed in them', 'workflow'),
  read('a workflow of another project holds only what is filed in it', 'foreignWorkflow'),
  read('an item of a project that does not use the workflow has no scope', 'foreignWorkflow', 200, 'foreign-item'),
  read('a workflow made from a template, with no items', 'templatedWorkflow', 200, 'workflow-templated'),
  read('a missing workflow, with no id format check', 'missing', 404),

  // ── Create: what it stores ──
  create('a name and a project make a bare workflow with a default board', named, 201),
  create('a description is stored', f => ({ ...named(f), description: 'Some text' }), 201),
  create('an empty description is stored as null', f => ({ ...named(f), description: '' }), 201),
  create('a null description is stored as null', f => ({ ...named(f), description: null }), 201),
  create('a name is stored as it came, spaces included', f => ({ ...named(f), name: '  Padded  ' }), 201),
  create('OQ18: a name of only spaces is stored', f => ({ ...named(f), name: '   ' }), 201),
  create('OQ12: a numeric name is stored as text', f => ({ ...named(f), name: 7 }), 201),
  create('OQ12: a one-element array name is stored as its element', f => ({ ...named(f), name: ['a'] }), 201),
  create('OQ12: a numeric description is stored as text', f => ({ ...named(f), description: 7 }), 201),
  create(
    'OQ12: a one-element array description is stored as its element',
    f => ({ ...named(f), description: ['a'] }),
    201,
  ),
  create('a flag-like description of false is stored as null', f => ({ ...named(f), description: false }), 201),
  create(
    'a template copies its phases and flags, and the default board gets a column for each',
    f => ({ ...named(f), templateId: f.flowTemplate }),
    201,
  ),
  create('the other template', f => ({ ...named(f), templateId: f.quickTemplate }), 201),
  create(
    'a source workflow copies its phases and flags, and the default board gets a column for each',
    f => ({ ...named(f), sourceWorkflowId: f.workflow }),
    201,
  ),
  create(
    'a source workflow with one phase copies that phase',
    f => ({ ...named(f), sourceWorkflowId: f.foreignWorkflow }),
    201,
  ),
  create('a null template names none', f => ({ ...named(f), templateId: null }), 201),
  create('a null source workflow names none', f => ({ ...named(f), sourceWorkflowId: null }), 201),
  create(
    'a template with a null source workflow',
    f => ({ ...named(f), templateId: f.flowTemplate, sourceWorkflowId: null }),
    201,
  ),
  create(
    'a source workflow with a null template',
    f => ({ ...named(f), templateId: null, sourceWorkflowId: f.workflow }),
    201,
  ),
  create(
    'an id, a timestamp, workphases and an unknown field are ignored',
    f => ({ ...named(f), id: 'chosen-id', createdAt: 1, updatedAt: 1, workphases: [], surprise: true }),
    201,
  ),
  create(
    'a project that inherits a workflow can still own one',
    f => ({ name: 'New', projectId: f.childProject }),
    201,
  ),

  // ── Create: refusals ──
  create('name missing', f => ({ projectId: f.movingProject })),
  create('name empty', f => ({ ...named(f), name: '' })),
  create('name null', f => ({ ...named(f), name: null })),
  create('name zero', f => ({ ...named(f), name: 0 })),
  create('name false', f => ({ ...named(f), name: false })),
  create('array body has no name', () => []),
  create('projectId missing', () => ({ name: 'New' })),
  create('projectId empty', () => ({ name: 'New', projectId: '' })),
  create('projectId null', () => ({ name: 'New', projectId: null })),
  create('projectId zero', () => ({ name: 'New', projectId: 0 })),
  create('projectId a number', () => ({ name: 'New', projectId: 4 })),
  create('projectId an object', () => ({ name: 'New', projectId: {} })),
  create('projectId an array holding an id', f => ({ name: 'New', projectId: [f.movingProject] })),
  create('projectId true', () => ({ name: 'New', projectId: true })),
  create('projectId names no row', () => ({ name: 'New', projectId: 'missing' })),
  create('a project that owns a workflow', f => ({ name: 'New', projectId: f.project }), 409),
  create(
    'a project made an owner by an earlier create',
    f => ({ name: 'New', projectId: f.movingProject }),
    409,
    'workflow-templated',
  ),
  create('templateId a number', f => ({ ...named(f), templateId: 7 })),
  create('templateId an object', f => ({ ...named(f), templateId: {} })),
  create('templateId an array holding an id', f => ({ ...named(f), templateId: [f.flowTemplate] })),
  create('templateId false', f => ({ ...named(f), templateId: false })),
  create('templateId empty names no row', f => ({ ...named(f), templateId: '' })),
  create('templateId names no row', f => ({ ...named(f), templateId: 'missing' })),
  create('sourceWorkflowId a number', f => ({ ...named(f), sourceWorkflowId: 7 })),
  create('sourceWorkflowId an object', f => ({ ...named(f), sourceWorkflowId: {} })),
  create('sourceWorkflowId an array holding an id', f => ({ ...named(f), sourceWorkflowId: [f.workflow] })),
  create('sourceWorkflowId false', f => ({ ...named(f), sourceWorkflowId: false })),
  create('sourceWorkflowId empty names no row', f => ({ ...named(f), sourceWorkflowId: '' })),
  create('sourceWorkflowId names no row', f => ({ ...named(f), sourceWorkflowId: 'missing' })),
  create('a template and a source workflow together', f => ({
    ...named(f),
    templateId: f.flowTemplate,
    sourceWorkflowId: f.workflow,
  })),
  create('two empty references together name two rows', f => ({ ...named(f), templateId: '', sourceWorkflowId: '' })),
  create('naming both wins over either naming no row', f => ({
    ...named(f),
    templateId: 'missing',
    sourceWorkflowId: 'missing',
  })),
  create('name wins over a project', () => ({ name: '', projectId: 4 })),
  create('a missing name wins over a project shape', () => ({ projectId: 4 })),
  create('a project shape wins over a missing project row', () => ({ name: 'New', projectId: 4 })),
  create('a missing project row wins over a template shape', () => ({
    name: 'New',
    projectId: 'missing',
    templateId: 7,
  })),
  create(
    'an owned project wins over a template shape',
    f => ({ name: 'New', projectId: f.project, templateId: 7 }),
    409,
  ),
  create(
    'an owned project wins over both references being named',
    f => ({ name: 'New', projectId: f.project, templateId: f.flowTemplate, sourceWorkflowId: f.workflow }),
    409,
  ),
  create('a template shape wins over a source workflow shape', f => ({
    ...named(f),
    templateId: 7,
    sourceWorkflowId: 7,
  })),
  create('a template shape wins over naming both', f => ({
    ...named(f),
    templateId: 7,
    sourceWorkflowId: f.workflow,
  })),
  create('a source workflow shape wins over naming both', f => ({
    ...named(f),
    templateId: f.flowTemplate,
    sourceWorkflowId: 7,
  })),
  create('a missing template row wins over a null source workflow', f => ({
    ...named(f),
    templateId: 'missing',
    sourceWorkflowId: null,
  })),
  create('a refused create writes no workflow', f => ({ ...named(f), templateId: 'missing' })),
  create('OQ6: an object name reaches the database binding', f => ({ ...named(f), name: {} }), 500),
  create('OQ6: a longer array name reaches the database binding', f => ({ ...named(f), name: ['a', 'b'] }), 500),
  create('OQ6: a true name reaches the database binding', f => ({ ...named(f), name: true }), 500),
  create('OQ6: an object description reaches the database binding', f => ({ ...named(f), description: {} }), 500),
  create(
    'OQ6: a longer array description reaches the database binding',
    f => ({ ...named(f), description: ['a', 'b'] }),
    500,
  ),
  create('OQ6: a true description reaches the database binding', f => ({ ...named(f), description: true }), 500),
  {
    name: 'create: missing body reaches the global error handler',
    method: 'post',
    path: () => '/api/workflows',
    status: 500,
  },
  raw('create: JSON null rejected by the body parser', 'post', '/api/workflows', 'null'),
  raw('create: malformed JSON rejected by the body parser', 'post', '/api/workflows', '{'),

  // ── Edit: what it stores ──
  edit('a name alone', () => ({ name: 'Renamed' }), 200),
  edit('a description alone', () => ({ description: 'Some text' }), 200),
  edit('a null description is stored as null', () => ({ description: null }), 200),
  edit('an empty description is kept as empty', () => ({ description: '' }), 200),
  edit('a null name keeps the name', () => ({ name: null }), 200),
  edit('OQ18: an empty name is kept as empty', () => ({ name: '' }), 200),
  edit('OQ18: a name of only spaces is stored', () => ({ name: '   ' }), 200),
  edit('a name is stored as it came, spaces included', () => ({ name: '  Padded  ' }), 200),
  edit('an empty body only touches updatedAt', () => ({}), 200),
  edit('OQ16: an array body only touches updatedAt', () => [], 200),
  edit(
    'an id, a project, a timestamp, workphases and an unknown field are ignored',
    f => ({
      name: 'Renamed',
      id: 'chosen-id',
      projectId: f.foreignProject,
      createdAt: 1,
      updatedAt: 1,
      workphases: [],
      surprise: true,
    }),
    200,
  ),
  edit('a name and a description together', () => ({ name: 'Renamed', description: 'Some text' }), 200),
  edit('OQ12: a numeric name is stored as text', () => ({ name: 7 }), 200),
  edit('OQ12: a one-element array name is stored as its element', () => ({ name: ['a'] }), 200),
  edit('OQ12: a numeric description is stored as text', () => ({ description: 7 }), 200),
  edit('OQ12: a one-element array description is stored as its element', () => ({ description: ['a'] }), 200),
  edit('a workflow made from a template', () => ({ name: 'Renamed' }), 200, 'templatedWorkflow', 'workflow-templated'),

  // ── Edit: refusals and failures ──
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit('a missing target wins over a body that would fail', () => ({ name: {} }), 404, 'missing'),
  edit('OQ6: an object name reaches the database binding', () => ({ name: {} }), 500),
  edit('OQ6: a longer array name reaches the database binding', () => ({ name: ['a', 'b'] }), 500),
  edit('OQ6: a true name reaches the database binding', () => ({ name: true }), 500),
  edit('OQ6: an object description reaches the database binding', () => ({ description: {} }), 500),
  edit('OQ6: a false description reaches the database binding', () => ({ description: false }), 500),
  edit('a failed edit writes nothing, a name that binds included', () => ({ name: 'Renamed', description: {} }), 500),
  {
    name: 'edit: missing body reaches the global error handler',
    method: 'put',
    path: f => `/api/workflows/${f.workflow}`,
    status: 500,
  },
  raw('edit: JSON null rejected by the body parser', 'put', '/api/workflows/{workflow}', 'null'),

  // ── Delete ──
  remove('a workflow with items filed in its phases and a default board', 'workflow'),
  remove('a workflow made from a template, with its columns', 'templatedWorkflow', 204, 'workflow-templated'),
  remove('a workflow with a notification, which goes with it', 'workflow', 204, 'item-dependents'),
  remove('a workflow of another project leaves the first in place', 'foreignWorkflow'),
  remove('a missing workflow', 'missing', 404),
];
