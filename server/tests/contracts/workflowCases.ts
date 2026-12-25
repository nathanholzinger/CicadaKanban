// Characterizes the workflow detail, create, edit and delete routes as they behaved before their
// checks moved to schemas (M3 Batch 1). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. The collection read is characterized in
// `compatibilityCases.ts` and stays the regression control. These cases carry no test-plan IDs, so
// none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

// The workflow's items, which are a read of their own (wiki boards-columns-unsorted §3a).
const items = (
  name: string,
  target: FixtureName | 'missing',
  status = 200,
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `items: ${name}`,
  method: 'get',
  path: ids => `/api/workflows/${target === 'missing' ? 'not-a-uuid' : ids[target]}/items`,
  status,
  fixture,
});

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
  status: 400,
});

// The project every create below names: it owns no workflow, so the create isn't refused for that.
const named = (f: FixtureIds) => ({ name: 'New', projectId: f.movingProject });

export const workflowCases: CompatibilityCase[] = [
  // ── Detail ──
  read('a workflow with its workphases, and no items', 'workflow'),
  read('a workflow of another project holds only its own workphases', 'foreignWorkflow'),
  read('a workflow made from a template', 'templatedWorkflow', 200, 'workflow-templated'),
  read('a missing workflow, with no id format check', 'missing', 404),

  // ── Items ──
  items('every item of the projects that use the workflow, in every status, attached ones included', 'workflow'),
  items('a workflow of another project lists only the items of that project', 'foreignWorkflow'),
  items(
    "an item filed in another workflow's workphase belongs to its own project's workflow",
    'foreignWorkflow',
    200,
    'foreign-item',
  ),
  items('a workflow with no item of any project that uses it', 'templatedWorkflow', 200, 'workflow-templated'),
  items('a missing workflow, with no id format check', 'missing', 404),

  // ── Create: what it stores ──
  create('a name and a project make a bare workflow with a default board', named, 201),
  create('a description is stored', f => ({ ...named(f), description: 'Some text' }), 201),
  create('an empty description is stored as null', f => ({ ...named(f), description: '' }), 201),
  create('a null description is stored as null', f => ({ ...named(f), description: null }), 201),
  create('a name is stored as it came, spaces included', f => ({ ...named(f), name: '  Padded  ' }), 201),
  create('OQ18: a name of only spaces is stored', f => ({ ...named(f), name: '   ' }), 201),
  create(
    'a template copies its phases, and the default board gets a column for each',
    f => ({ ...named(f), templateId: f.flowTemplate }),
    201,
  ),
  create('the other template', f => ({ ...named(f), templateId: f.quickTemplate }), 201),
  create(
    'a source workflow copies its phases, and the default board gets a column for each',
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
  create('an array body is refused as not an object', () => []),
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
  create('a template shape wins over an owned project', f => ({ name: 'New', projectId: f.project, templateId: 7 })),
  create('a description shape wins over an owned project', f => ({
    name: 'New',
    projectId: f.project,
    description: 7,
  })),
  create('naming both references wins over an owned project', f => ({
    name: 'New',
    projectId: f.project,
    templateId: f.flowTemplate,
    sourceWorkflowId: f.workflow,
  })),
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
  create('a numeric name is refused as mistyped', f => ({ ...named(f), name: 7 })),
  create('a one-element array name is refused as mistyped', f => ({ ...named(f), name: ['a'] })),
  create('an object name is refused as mistyped', f => ({ ...named(f), name: {} })),
  create('a true name is refused as mistyped', f => ({ ...named(f), name: true })),
  create('a numeric description is refused as mistyped', f => ({ ...named(f), description: 7 })),
  create('a one-element array description is refused as mistyped', f => ({ ...named(f), description: ['a'] })),
  create('an object description is refused as mistyped', f => ({ ...named(f), description: {} })),
  create('a false description is refused as mistyped', f => ({ ...named(f), description: false })),
  create('a project that names no row wins over a description that is mistyped', () => ({
    name: 'New',
    projectId: 'missing',
    description: 7,
  })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/workflows',
    status: 400,
  },
  raw('create: JSON null rejected by the body parser', 'post', '/api/workflows', 'null'),
  raw('create: malformed JSON rejected by the body parser', 'post', '/api/workflows', '{'),

  // ── Edit: what it stores ──
  edit('a name alone', () => ({ name: 'Renamed' }), 200),
  edit('a description alone', () => ({ description: 'Some text' }), 200),
  edit('a null description is stored as null', () => ({ description: null }), 200),
  edit('an empty description is kept as empty', () => ({ description: '' }), 200),
  edit('a null name is refused as mistyped', () => ({ name: null }), 400),
  edit('OQ18: an empty name is kept as empty', () => ({ name: '' }), 200),
  edit('OQ18: a name of only spaces is stored', () => ({ name: '   ' }), 200),
  edit('a name is stored as it came, spaces included', () => ({ name: '  Padded  ' }), 200),
  edit('an empty body only touches updatedAt', () => ({}), 200),
  edit('an array body is refused as not an object', () => [], 400),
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
  edit('a numeric name is refused as mistyped', () => ({ name: 7 }), 400),
  edit('a one-element array name is refused as mistyped', () => ({ name: ['a'] }), 400),
  edit('a numeric description is refused as mistyped', () => ({ description: 7 }), 400),
  edit('a one-element array description is refused as mistyped', () => ({ description: ['a'] }), 400),
  edit('a workflow made from a template', () => ({ name: 'Renamed' }), 200, 'templatedWorkflow', 'workflow-templated'),

  // ── Edit: refusals and failures ──
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit('a missing target wins over a body that would fail', () => ({ name: {} }), 404, 'missing'),
  edit('an object name is refused as mistyped', () => ({ name: {} }), 400),
  edit('a longer array name is refused as mistyped', () => ({ name: ['a', 'b'] }), 400),
  edit('a true name is refused as mistyped', () => ({ name: true }), 400),
  edit('an object description is refused as mistyped', () => ({ description: {} }), 400),
  edit('a false description is refused as mistyped', () => ({ description: false }), 400),
  edit(
    'a refused edit writes nothing, a name that is valid included',
    () => ({ name: 'Renamed', description: {} }),
    400,
  ),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/workflows/${f.workflow}`,
    status: 400,
  },
  raw('edit: JSON null rejected by the body parser', 'put', '/api/workflows/{workflow}', 'null'),

  // ── Delete ──
  remove('a workflow with items filed in its phases and a default board', 'workflow'),
  remove('a workflow made from a template, with its columns', 'templatedWorkflow', 204, 'workflow-templated'),
  remove('a workflow with a notification, which goes with it', 'workflow', 204, 'item-dependents'),
  remove('a workflow of another project leaves the first in place', 'foreignWorkflow'),
  remove('a missing workflow', 'missing', 404),
];
