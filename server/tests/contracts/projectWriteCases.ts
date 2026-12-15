// Characterizes the project routes the migration's Batch 3 replaces checks in: the collection, detail
// and depth-cap reads, and create, edit and delete. It was captured before any of those handlers
// changed, and records exact outcomes, refusals included, without turning them into product rules.
// The project move is characterized in `compatibilityCases.ts`. A name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. These cases carry no test-plan IDs, so none claims
// coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const read = (name: string, path: (ids: FixtureIds) => string, status = 200): CompatibilityCase => ({
  name: `read: ${name}`,
  method: 'get',
  path,
  status,
});

const create = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/projects',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 400,
  target: FixtureName | 'missing' = 'movingProject',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/projects/${target === 'missing' ? 'missing' : ids[target]}`,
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
  path: ids => `/api/projects/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

// A request body the harness sends as it is, for a body Express parses differently.
const raw = (name: string, method: 'post' | 'put', path: string, rawBody: string): CompatibilityCase => ({
  name,
  method,
  path: ids => path.replace('{movingProject}', ids.movingProject),
  rawBody,
  status: 400,
});

export const projectWriteCases: CompatibilityCase[] = [
  // ── Reads ──
  read('the collection, by position then creation', () => '/api/projects'),
  read('the depth cap', () => '/api/projects/depth-cap'),
  read('a project with its workflows', f => `/api/projects/${f.project}`),
  read('a project with no workflow', f => `/api/projects/${f.movingProject}`),
  read('a child project', f => `/api/projects/${f.childProject}`),
  read('a missing project, with no id format check', () => '/api/projects/not-a-uuid', 404),
  read('the collection with a query parameter ignored', f => `/api/projects?parentId=${f.project}`),

  // ── Create: what it stores ──
  create('a name alone is appended to the top level', () => ({ name: 'New' }), 201),
  create('a name and a description', () => ({ name: 'New', description: 'Some text' }), 201),
  create('an empty description is stored as null', () => ({ name: 'New', description: '' }), 201),
  create('a null description is stored as null', () => ({ name: 'New', description: null }), 201),
  create('a name is stored as it came, spaces included', () => ({ name: '  Padded  ' }), 201),
  create('a parent places it after that parent’s true last child', f => ({ name: 'New', parentId: f.project }), 201),
  create('a null parent is the top level', () => ({ name: 'New', parentId: null }), 201),
  create(
    'an id, a position, a timestamp, workflows and an unknown field are ignored',
    () => ({
      name: 'New',
      id: 'chosen-id',
      position: 5,
      createdAt: 1,
      updatedAt: 1,
      workflows: [],
      surprise: true,
    }),
    201,
  ),
  create('appending past a large position discloses its reindex', () => ({ name: 'New' }), 201, 'project-reindex'),
  create(
    'a parent one short of the depth cap',
    f => ({ name: 'New', parentId: f.belowCapProject }),
    201,
    'project-depth-cap',
  ),
  create('a numeric description is refused as mistyped', () => ({ name: 'New', description: 7 })),
  create('a one-element array description is refused as mistyped', () => ({ name: 'New', description: ['a'] })),

  // ── Create: its placement ──
  create(
    'an anchor and after place it after the anchor',
    f => ({ name: 'New', anchorId: f.prevProject, side: 'after' }),
    201,
  ),
  create(
    'an anchor and before place it before the anchor',
    f => ({ name: 'New', anchorId: f.prevProject, side: 'before' }),
    201,
  ),
  create('a side alone of before places it first', () => ({ name: 'New', side: 'before' }), 201),
  create('a side alone of after places it last', () => ({ name: 'New', side: 'after' }), 201),
  create('a null anchor with a side is a side alone', () => ({ name: 'New', anchorId: null, side: 'before' }), 201),
  create('a null side alone names no placement', () => ({ name: 'New', side: null }), 201),
  create(
    'an anchor among the parent’s children',
    f => ({ name: 'New', parentId: f.project, anchorId: f.childProject, side: 'before' }),
    201,
  ),
  create(
    'a side alone past a large position discloses its reindex',
    () => ({ name: 'New', side: 'after' }),
    201,
    'project-reindex',
  ),
  create('anchorId a number', () => ({ name: 'New', anchorId: 7, side: 'after' })),
  create('anchorId empty', () => ({ name: 'New', anchorId: '', side: 'after' })),
  create('anchorId names no row', () => ({ name: 'New', anchorId: 'missing', side: 'after' })),
  create('an anchor that is not among the new siblings', f => ({
    name: 'New',
    parentId: f.project,
    anchorId: f.prevProject,
    side: 'after',
  })),
  create(
    'an anchor with no position',
    f => ({ name: 'New', anchorId: f.prevProject, side: 'after' }),
    400,
    'project-null-anchor',
  ),
  create('an anchor with no side', f => ({ name: 'New', anchorId: f.prevProject })),
  create('a side that is neither before nor after', () => ({ name: 'New', side: 'middle' })),
  create('a numeric side is refused as mistyped', () => ({ name: 'New', side: 7 })),
  create('a description shape wins over an anchor shape', () => ({ name: 'New', description: 7, anchorId: 7 })),
  create('a parent row wins over an anchor row', () => ({
    name: 'New',
    parentId: 'missing',
    anchorId: 'missing',
    side: 'after',
  })),

  // ── Create: refusals ──
  create('name missing', () => ({})),
  create('name empty', () => ({ name: '' })),
  create('name only spaces', () => ({ name: '   ' })),
  create('name only a tab and a newline', () => ({ name: '\t\n' })),
  create('name null', () => ({ name: null })),
  create('name a number', () => ({ name: 7 })),
  create('name an object', () => ({ name: {} })),
  create('name an array', () => ({ name: ['a'] })),
  create('an array body is refused as not an object', () => []),
  create('parentId a number', () => ({ name: 'New', parentId: 4 })),
  create('parentId an object', () => ({ name: 'New', parentId: {} })),
  create('parentId an array holding an id', f => ({ name: 'New', parentId: [f.project] })),
  create('parentId empty', () => ({ name: 'New', parentId: '' })),
  create('parentId names no row', () => ({ name: 'New', parentId: 'missing' })),
  create('a parent at the depth cap', f => ({ name: 'New', parentId: f.cappedProject }), 400, 'project-depth-cap'),
  create('an object description is refused as mistyped', () => ({ name: 'New', description: {} })),
  create('a longer array description is refused as mistyped', () => ({ name: 'New', description: ['a', 'b'] })),
  create('name wins over a parent shape', () => ({ name: '', parentId: 4 })),
  create('parent shape wins over a missing parent row', () => ({ name: 'New', parentId: 4 })),

  // ── Create: the body itself ──
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/projects',
    status: 400,
  },
  raw('create: JSON null rejected by the body parser', 'post', '/api/projects', 'null'),
  raw('create: malformed JSON rejected by the body parser', 'post', '/api/projects', '{'),

  // ── Edit: what it stores ──
  edit('a name alone', () => ({ name: 'Renamed' }), 200),
  edit('a description alone', () => ({ description: 'Some text' }), 200),
  edit('a null description remains null', () => ({ description: null }), 200, 'project'),
  edit('an empty description is kept as empty', () => ({ description: '' }), 200),
  edit('a name is stored as it came, spaces included', () => ({ name: '  Padded  ' }), 200),
  edit('an empty body only touches updatedAt', () => ({}), 200),
  edit('an array body is refused as not an object', () => [], 400),
  edit(
    'an id, a position, a timestamp, workflows and an unknown field are ignored',
    () => ({ name: 'Renamed', id: 'chosen-id', position: 5, createdAt: 1, workflows: [], surprise: true }),
    200,
  ),
  edit('a new parent places it after its new siblings’ true last', f => ({ parentId: f.project }), 200),
  edit('a null parent moves a child to the top level', () => ({ parentId: null }), 200, 'childProject'),
  edit('naming the current parent keeps the position', f => ({ parentId: f.project }), 200, 'childProject'),
  edit('naming no parent keeps the parent and the position', () => ({ name: 'Renamed' }), 200, 'childProject'),
  edit('a new name and a new parent together', f => ({ name: 'Renamed', parentId: f.project }), 200),
  edit(
    'a parent change past a large position discloses its reindex',
    () => ({ parentId: null }),
    200,
    'childProject',
    'project-reindex',
  ),
  edit(
    'a parent one short of the depth cap',
    f => ({ parentId: f.belowCapProject }),
    200,
    'movingProject',
    'project-depth-cap',
  ),
  edit('a numeric description is refused as mistyped', () => ({ description: 7 }), 400),

  // ── Edit: refusals ──
  edit('name empty', () => ({ name: '' })),
  edit('name only spaces', () => ({ name: '   ' })),
  edit('name null', () => ({ name: null })),
  edit('name a number', () => ({ name: 7 })),
  edit('name an object', () => ({ name: {} })),
  edit('parentId a number', () => ({ parentId: 4 })),
  edit('parentId an object', () => ({ parentId: {} })),
  edit('parentId an array holding an id', f => ({ parentId: [f.project] })),
  edit('parentId empty', () => ({ parentId: '' })),
  edit('parentId names no row', () => ({ parentId: 'missing' })),
  edit('parentId is the project itself', f => ({ parentId: f.movingProject })),
  edit('parentId is a descendant', f => ({ parentId: f.childProject }), 400, 'project'),
  edit('a parent at the depth cap', f => ({ parentId: f.cappedProject }), 400, 'movingProject', 'project-depth-cap'),
  edit(
    'a subtree that would pass the depth cap',
    f => ({ parentId: f.belowCapProject }),
    400,
    'project',
    'project-depth-cap',
  ),
  edit('an object description is refused as mistyped', () => ({ description: {} }), 400),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  edit('name wins over a parent shape', () => ({ name: '', parentId: 4 })),
  edit('parent shape wins over a missing parent row', () => ({ parentId: 4 })),
  edit('a refused parent writes no name edit', () => ({ name: 'Renamed', parentId: 'missing' })),
  edit('a missing target wins over malformed fields', () => ({ name: '', parentId: 4 }), 404, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/projects/${f.movingProject}`,
    status: 400,
  },
  raw('edit: JSON null rejected by the body parser', 'put', '/api/projects/{movingProject}', 'null'),

  // ── Delete ──
  remove('a leaf project', 'movingProject'),
  remove('a project with child projects, a workflow and its items', 'project'),
  remove('a child project leaves its parent in place', 'childProject'),
  remove('a project with a workflow of its own', 'foreignProject'),
  remove('a missing project', 'missing', 404),
];
