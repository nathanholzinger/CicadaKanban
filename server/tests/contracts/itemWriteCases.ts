// Characterizes the item create, edit, comment and delete routes as they behaved before their
// request checks moved to schemas (M2 Batch 1). Like `compatibilityCases.ts` it records exact
// outcomes, refusals included, without turning them into product rules: a name that starts with
// `OQn` is behavior that looks wrong, kept as it is until a later story rules on it, and
// changing its snapshot is that story's deliberate act. These cases carry no test-plan IDs, so
// none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const create = (name: string, body: Body, status = 400, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/items',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 400,
  target: FixtureName | 'missing' = 'movingItem',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/items/${target === 'missing' ? 'missing' : ids[target]}`,
  body,
  status,
  fixture,
});

const comment = (
  name: string,
  body: Body,
  status = 400,
  target: FixtureName | 'missing' = 'movingItem',
): CompatibilityCase => ({
  name: `comment: ${name}`,
  method: 'post',
  path: ids => `/api/items/${target === 'missing' ? 'missing' : ids[target]}/comments`,
  body,
  status,
});

const remove = (
  name: string,
  target: FixtureName | 'missing',
  status = 204,
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/items/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

// Request bodies the harness sends as they are, for a body Express parses differently.
const rawCreate = (name: string, rawBody: string, status: number): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/items',
  rawBody,
  status,
});

export const itemWriteCases: CompatibilityCase[] = [
  // ── Create: what it stores ──
  create('root item in a workphase', f => ({ projectId: f.project, title: 'New', workphaseId: f.todo }), 201),
  create('root item without a workphase is Backlog', f => ({ projectId: f.project, title: 'New' }), 201),
  create(
    'root item in the phase named Done is Active there, with no completion',
    f => ({ projectId: f.project, title: 'New', workphaseId: f.done }),
    201,
  ),
  create(
    'root item that is Done takes completion, no position and no workphase',
    f => ({ projectId: f.project, title: 'New', status: 'done' }),
    201,
  ),
  create(
    'root item that is Active alone starts at the first workphase',
    f => ({ projectId: f.project, title: 'New', status: 'active' }),
    201,
  ),
  create(
    'root item naming a null workphase and a false attachment flag',
    f => ({ projectId: f.project, title: 'New', workphaseId: null, isAttached: false }),
    201,
  ),
  create(
    "child attaches by default and takes its parent's project, and no workphase",
    f => ({ parentId: f.parentItem, title: 'New' }),
    201,
  ),
  create(
    'child with a null project inherits its parent project',
    f => ({ parentId: f.parentItem, projectId: null, title: 'New' }),
    201,
  ),
  create('child naming its parent project', f => ({ parentId: f.parentItem, projectId: f.project, title: 'New' }), 201),
  create(
    'detached child takes no workphase from its parent, and is Backlog',
    f => ({ parentId: f.movingItem, isAttached: false, title: 'New' }),
    201,
  ),
  create(
    "detached child that is Active alone starts at the first workphase, not its parent's",
    f => ({ parentId: f.movingItem, isAttached: false, status: 'active', title: 'New' }),
    201,
  ),
  create(
    'detached child naming another workphase of the workflow',
    f => ({ parentId: f.parentItem, isAttached: false, workphaseId: f.active, title: 'New' }),
    201,
  ),
  create(
    'attached child naming its parent workphase is refused, as an Attached item holds none',
    f => ({ parentId: f.parentItem, workphaseId: f.todo, title: 'New' }),
    400,
  ),
  create('attached child under a parent with no workphase', f => ({ parentId: f.unsortedItem, title: 'New' }), 201),
  create(
    'attached child naming null under a parent with no workphase',
    f => ({ parentId: f.unsortedItem, workphaseId: null, title: 'New' }),
    201,
  ),
  create(
    'type, agent, description and assignee are stored',
    f => ({
      projectId: f.project,
      title: 'New',
      workphaseId: f.todo,
      type: f.itemType,
      agentId: f.agent,
      description: 'Some text',
      assigneeType: 'agent',
    }),
    201,
  ),
  create(
    'empty description and assignee store null, null type and agent store null',
    f => ({
      projectId: f.project,
      title: 'New',
      description: '',
      assigneeType: '',
      type: null,
      agentId: null,
    }),
    201,
  ),
  create(
    'a position, legacy scope, id, timestamp and unknown field are ignored',
    f => ({
      projectId: f.project,
      title: 'New',
      workphaseId: f.todo,
      position: 5,
      scopeWorkphaseIds: [f.todo],
      id: 'chosen-id',
      createdAt: 1,
      surprise: true,
    }),
    201,
  ),
  create(
    'append past a large position discloses its reindex',
    f => ({ projectId: f.project, title: 'New', workphaseId: f.todo }),
    201,
    'item-reindex',
  ),
  create(
    'an anchor and a side place the new item beside the anchor',
    f => ({ projectId: f.project, title: 'New', anchorId: f.prevItem, side: 'after' }),
    201,
  ),
  create('a side alone places the new item first', f => ({ projectId: f.project, title: 'New', side: 'before' }), 201),
  create(
    'a null anchor and a null side are left out',
    f => ({ projectId: f.project, title: 'New', anchorId: null, side: null }),
    201,
  ),
  create(
    'a null anchor with a side is a side alone',
    f => ({ projectId: f.project, title: 'New', anchorId: null, side: 'before' }),
    201,
  ),
  create(
    'an attached child placed by a side alone is first among its siblings',
    f => ({ parentId: f.parentItem, title: 'New', side: 'before' }),
    201,
  ),
  create(
    'a side alone past a large position discloses its reindex',
    f => ({ projectId: f.project, title: 'New', side: 'after' }),
    201,
    'item-reindex',
  ),
  create('an anchor with no side is refused', f => ({ projectId: f.project, title: 'New', anchorId: f.prevItem })),
  create('a side that is neither value is refused', f => ({ projectId: f.project, title: 'New', side: 'middle' })),
  create('a numeric side is refused as mistyped', f => ({ projectId: f.project, title: 'New', side: 7 })),
  create('a numeric anchor is refused as mistyped', f => ({
    projectId: f.project,
    title: 'New',
    anchorId: 7,
    side: 'after',
  })),
  create('an empty anchor is a missing row', f => ({
    projectId: f.project,
    title: 'New',
    anchorId: '',
    side: 'after',
  })),
  create("an anchor outside the new item's order is refused", f => ({
    projectId: f.project,
    title: 'New',
    anchorId: f.foreignItem,
    side: 'after',
  })),
  create('a placement for an item created Done is refused', f => ({
    projectId: f.project,
    title: 'New',
    status: 'done',
    side: 'after',
  })),
  create('a numeric title is refused as mistyped', f => ({ projectId: f.project, title: 7 })),
  create('a numeric-looking title is a string and stays one', f => ({ projectId: f.project, title: '7' }), 201),
  create(
    'a null description and a null assignee type are stored as null',
    f => ({
      projectId: f.project,
      title: 'New',
      description: null,
      assigneeType: null,
    }),
    201,
  ),
  create('a description that is a number is refused as mistyped', f => ({
    projectId: f.project,
    title: 'New',
    description: 7,
  })),
  create('an assignee type that is an object is refused as mistyped', f => ({
    projectId: f.project,
    title: 'New',
    assigneeType: {},
  })),

  // ── Create: the attachment flag, a boolean ──
  create('string "false" is refused as mistyped', f => ({ parentId: f.parentItem, isAttached: 'false', title: 'New' })),
  create('string "true" is refused as mistyped', f => ({ parentId: f.parentItem, isAttached: 'true', title: 'New' })),
  create('a null flag is refused as mistyped', f => ({ parentId: f.parentItem, isAttached: null, title: 'New' })),
  create('zero is refused as mistyped', f => ({ parentId: f.parentItem, isAttached: 0, title: 'New' })),
  create('one is refused as mistyped', f => ({ parentId: f.parentItem, isAttached: 1, title: 'New' })),
  create('a string flag with no parent is refused as mistyped', f => ({
    projectId: f.project,
    isAttached: 'false',
    title: 'New',
  })),
  create('an empty string flag is refused as mistyped', f => ({ projectId: f.project, isAttached: '', title: 'New' })),
  create('a true flag with no parent is refused', f => ({ projectId: f.project, isAttached: true, title: 'New' })),
  create(
    'a false flag with no parent is stored clear',
    f => ({ projectId: f.project, isAttached: false, title: 'New' }),
    201,
  ),

  // ── Create: refusals, one field at a time ──
  create('title missing', f => ({ projectId: f.project })),
  create('title empty', f => ({ projectId: f.project, title: '' })),
  create('title null', f => ({ projectId: f.project, title: null })),
  create('title zero', f => ({ projectId: f.project, title: 0 })),
  create('an object title is refused as mistyped', f => ({ projectId: f.project, title: {} })),
  create('a one-element array title is refused as mistyped', f => ({ projectId: f.project, title: ['a'] })),
  create('a longer array title is refused as mistyped', f => ({ projectId: f.project, title: ['a', 'b'] })),
  create('an array body is refused as not an object', () => []),
  create('parentId is a number', f => ({ projectId: f.project, title: 'New', parentId: 4 })),
  create('parentId is an object', f => ({ projectId: f.project, title: 'New', parentId: {} })),
  create('parentId is an array holding an id', f => ({ projectId: f.project, title: 'New', parentId: [f.parentItem] })),
  create('parentId is empty', f => ({ projectId: f.project, title: 'New', parentId: '' })),
  create('parentId names no row', f => ({ projectId: f.project, title: 'New', parentId: 'missing' })),
  create('no project and no parent makes an item with no project', () => ({ title: 'New' }), 201),
  create('null project and no parent makes an item with no project', () => ({ title: 'New', projectId: null }), 201),
  create('projectId names no row', () => ({ title: 'New', projectId: 'missing' })),
  create('projectId is empty', () => ({ title: 'New', projectId: '' })),
  create('projectId is a number', () => ({ title: 'New', projectId: 7 })),
  create('projectId is an object', () => ({ title: 'New', projectId: {} })),
  create('projectId disagrees with the parent', f => ({
    parentId: f.parentItem,
    projectId: f.foreignProject,
    title: 'New',
  })),
  create('type names no row', f => ({ projectId: f.project, title: 'New', type: 'missing' })),
  create('type is a number', f => ({ projectId: f.project, title: 'New', type: 7 })),
  create('type is empty', f => ({ projectId: f.project, title: 'New', type: '' })),
  create('agentId names no row', f => ({ projectId: f.project, title: 'New', agentId: 'missing' })),
  create('agentId is a number', f => ({ projectId: f.project, title: 'New', agentId: 7 })),
  create('agentId is empty', f => ({ projectId: f.project, title: 'New', agentId: '' })),
  create('workphaseId names no row', f => ({ projectId: f.project, title: 'New', workphaseId: 'missing' })),
  create('workphaseId is a number', f => ({ projectId: f.project, title: 'New', workphaseId: 7 })),
  create('workphaseId is an object', f => ({ projectId: f.project, title: 'New', workphaseId: {} })),
  create('workphaseId is empty', f => ({ projectId: f.project, title: 'New', workphaseId: '' })),
  create('workphaseId belongs to another workflow', f => ({
    projectId: f.project,
    title: 'New',
    workphaseId: f.foreignPhase,
  })),
  create(
    'workphaseId of another project workflow, in that project',
    f => ({ projectId: f.foreignProject, title: 'New', workphaseId: f.foreignPhase }),
    201,
  ),
  create('attached child naming another workphase', f => ({
    parentId: f.parentItem,
    workphaseId: f.active,
    title: 'New',
  })),
  create(
    'attached child naming null under a parent in a workphase',
    f => ({
      parentId: f.parentItem,
      workphaseId: null,
      title: 'New',
    }),
    201,
  ),
  create(
    'detached child under a parent with no workphase',
    f => ({
      parentId: f.unsortedItem,
      isAttached: false,
      title: 'New',
    }),
    201,
  ),
  create('a workphase with Backlog is refused as contradicting', f => ({
    projectId: f.project,
    workphaseId: f.todo,
    status: 'backlog',
    title: 'New',
  })),
  create('a workphase with Done is refused as contradicting', f => ({
    projectId: f.project,
    workphaseId: f.todo,
    status: 'done',
    title: 'New',
  })),
  create('a status of a wrong type is refused', f => ({ projectId: f.project, status: 7, title: 'New' })),
  create('a null status is refused as another type', f => ({ projectId: f.project, status: null, title: 'New' })),
  create('a status that is not one of the three is refused', f => ({
    projectId: f.project,
    status: 'Done',
    title: 'New',
  })),
  create('a workphase for an item with no project is refused', f => ({ workphaseId: f.todo, title: 'New' })),
  create('detached child naming a foreign workphase', f => ({
    parentId: f.parentItem,
    isAttached: false,
    workphaseId: f.foreignPhase,
    title: 'New',
  })),

  // ── Create: which refusal wins ──
  create('title wins over a parent shape', () => ({ parentId: 4, projectId: 5 })),
  create('parent shape wins over a project shape', () => ({ title: 'New', parentId: 4, projectId: 5 })),
  create('missing parent wins over a missing project', () => ({
    title: 'New',
    parentId: 'missing',
    projectId: 'missing',
  })),
  create('missing project row wins over the project shape of a type', () => ({
    title: 'New',
    projectId: 'missing',
    type: 7,
  })),
  create('project mismatch wins over a type shape', f => ({
    parentId: f.parentItem,
    projectId: f.foreignProject,
    title: 'New',
    type: 7,
  })),
  create('type shape wins over an agent shape', f => ({ projectId: f.project, title: 'New', type: 7, agentId: 7 })),
  create('agent shape wins over a missing type row', f => ({
    projectId: f.project,
    title: 'New',
    type: 'missing',
    agentId: 7,
  })),
  create('missing type row wins over a missing agent row', f => ({
    projectId: f.project,
    title: 'New',
    type: 'missing',
    agentId: 'missing',
  })),
  create('missing agent row wins over a workphase shape', f => ({
    projectId: f.project,
    title: 'New',
    agentId: 'missing',
    workphaseId: 7,
  })),
  create('workphase shape wins over a parentless attach', f => ({
    projectId: f.project,
    title: 'New',
    workphaseId: 7,
    isAttached: true,
  })),
  create('missing workphase row wins over a parentless attach', f => ({
    projectId: f.project,
    title: 'New',
    workphaseId: 'missing',
    isAttached: true,
  })),
  create('parentless attach wins over a foreign workphase', f => ({
    projectId: f.project,
    title: 'New',
    workphaseId: f.foreignPhase,
    isAttached: true,
  })),

  create('missing parent row wins over a project shape', () => ({ title: 'New', parentId: 'missing', projectId: 5 })),
  create('missing parent row wins over a type shape', () => ({ title: 'New', parentId: 'missing', type: 7 })),
  create('missing project row wins over an agent shape', () => ({ title: 'New', projectId: 'missing', agentId: 7 })),
  create('agent shape wins over a missing workphase row', f => ({
    projectId: f.project,
    title: 'New',
    agentId: 7,
    workphaseId: 'missing',
  })),
  create('missing type row wins over a workphase shape', f => ({
    projectId: f.project,
    title: 'New',
    type: 'missing',
    workphaseId: 7,
  })),

  // ── Create: the body itself ──
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/items',
    status: 400,
  },
  rawCreate('JSON null rejected by the body parser', 'null', 400),
  rawCreate('malformed JSON rejected by the body parser', '{', 400),

  // ── Edit: what it stores ──
  edit('title alone', () => ({ title: 'Renamed' }), 200),
  edit('description alone', () => ({ description: 'Some text' }), 200),
  edit('description null', () => ({ description: null }), 200),
  edit('description empty is kept as empty', () => ({ description: '' }), 200),
  edit('assignee type logs an assignment', () => ({ assigneeType: 'agent' }), 200),
  edit('assignee type null logs unassigned', () => ({ assigneeType: null }), 200),
  edit('assignee type empty is kept as empty', () => ({ assigneeType: '' }), 200),
  edit('agent logs an assignment', f => ({ agentId: f.agent }), 200),
  edit('agent null', () => ({ agentId: null }), 200),
  edit('agent and assignee together log once', f => ({ agentId: f.agent, assigneeType: 'agent' }), 200),
  edit('empty body only touches updatedAt', () => ({}), 200),
  edit('an array body is refused as not an object', () => [], 400),
  edit('an array body wins over a missing target', () => [], 400, 'missing'),
  edit(
    'unknown fields, an anchor, a position and a project are ignored, and a workphase files the item',
    f => ({
      title: 'Renamed',
      workphaseId: f.active,
      anchorId: f.nextItem,
      side: 'after',
      position: 9,
      projectId: f.foreignProject,
      surprise: true,
    }),
    200,
  ),
  edit('a numeric title is refused as mistyped', () => ({ title: 7 }), 400),
  edit('a numeric-looking title is a string and stays one', () => ({ title: '7' }), 200),
  edit('a description that is a number is refused as mistyped', () => ({ description: 7 })),
  edit('an assignee type that is a number is refused as mistyped', () => ({ assigneeType: 7 })),

  // ── Edit: the hierarchy fields, through the one primitive ──
  edit('detach keeps the parent and takes the shown workphase', () => ({ isAttached: false }), 200, 'attachedChild'),
  edit('attach a detached child', () => ({ isAttached: true }), 200, 'detachedChild'),
  edit('a null parent makes the item top-level', () => ({ parentId: null }), 200, 'attachedChild'),
  edit('a parent without the flag stays free', f => ({ parentId: f.parentItem }), 200),
  edit('reparent and attach', f => ({ parentId: f.parentItem, isAttached: true }), 200, 'detachedChild'),
  edit(
    'detach appends past a large position and discloses its reindex',
    () => ({ isAttached: false }),
    200,
    'attachedChild',
    'item-reindex',
  ),
  edit('an anchor is not part of an edit', f => ({ parentId: f.parentItem, anchorId: 'missing' }), 200),
  edit('a workphase that names no row is refused by an edit', () => ({ workphaseId: 'missing' })),
  edit('a workphase names the item Active there', f => ({ workphaseId: f.active }), 200, 'detachedChild'),
  edit('a status alone is an edit of the hierarchy values', () => ({ status: 'done' }), 200),
  edit('a status of a wrong type is refused', () => ({ status: ['done'] })),
  edit('a workphase with Done is refused as contradicting', f => ({ workphaseId: f.active, status: 'done' })),
  edit(
    'a rename and a move into a notifying workphase name the new title',
    f => ({ title: 'Renamed', workphaseId: f.active }),
    200,
    'detachedChild',
  ),
  edit('parentId is a number', () => ({ parentId: 4 })),
  edit('parentId is an object', () => ({ parentId: {} })),
  edit('parentId names no row', () => ({ parentId: 'missing' })),
  edit('parentId is empty', () => ({ parentId: '' })),
  edit('parentId is the item itself', f => ({ parentId: f.movingItem })),
  edit('parentId is a descendant', f => ({ parentId: f.attachedChild })),
  edit('isAttached is a string', () => ({ isAttached: 'yes' })),
  edit('isAttached is null', () => ({ isAttached: null })),
  edit('isAttached with no parent', () => ({ isAttached: true })),
  edit('a reparent that crosses workflows with a free item in the subtree', f => ({ parentId: f.foreignItem })),

  // ── Edit: refusals and which wins ──
  edit('title empty', () => ({ title: '' })),
  edit('title null', () => ({ title: null })),
  edit('title zero', () => ({ title: 0 })),
  edit('an object title is refused as mistyped', () => ({ title: {} })),
  edit('agentId names no row', () => ({ agentId: 'missing' })),
  edit('agentId is a number', () => ({ agentId: 7 })),
  edit('agentId is empty', () => ({ agentId: '' })),
  edit('title wins over a parent shape', () => ({ title: '', parentId: 4 })),
  edit('parent shape wins over a flag shape', () => ({ parentId: 4, isAttached: 'yes' })),
  edit('hierarchy refusal wins over an agent refusal', () => ({ isAttached: 'yes', agentId: 7 })),
  edit('a refused hierarchy change writes no field edit', () => ({
    title: 'Renamed',
    description: 'Text',
    parentId: 'missing',
  })),
  edit('a refused agent writes no hierarchy change', f => ({ parentId: f.parentItem, agentId: 'missing' })),
  edit('missing parent row wins over an agent shape', () => ({ parentId: 'missing', agentId: 7 })),
  edit('missing parent row wins over a missing agent row', () => ({ parentId: 'missing', agentId: 'missing' })),
  edit('empty title wins over an agent shape', () => ({ title: '', agentId: 7 })),
  edit('parentless attach wins over an agent shape', () => ({ isAttached: true, agentId: 7 })),
  edit('missing target wins over malformed fields', () => ({ title: '', parentId: 4, agentId: 7 }), 404, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/items/${f.movingItem}`,
    status: 400,
  },
  {
    name: 'edit: JSON null rejected by the body parser',
    method: 'put',
    path: f => `/api/items/${f.movingItem}`,
    rawBody: 'null',
    status: 400,
  },

  // ── Comments ──
  comment('content is stored trimmed', () => ({ content: '  Looks good  ' }), 201),
  comment('unknown fields are ignored', f => ({ content: 'Note', type: 'status_change', itemId: f.parentItem }), 201),
  comment('comment on a child', () => ({ content: 'Note' }), 201, 'attachedChild'),
  comment('content missing', () => ({})),
  comment('content empty', () => ({ content: '' })),
  comment('content only whitespace', () => ({ content: '   ' })),
  comment('content null', () => ({ content: null })),
  comment('numeric content is refused as mistyped', () => ({ content: 7 })),
  comment('zero content is refused as mistyped', () => ({ content: 0 })),
  comment('false content is refused as mistyped', () => ({ content: false })),
  comment('object content is refused as mistyped', () => ({ content: {} })),
  comment('array content is refused as mistyped', () => ({ content: ['a'] })),
  comment('an array body is refused as not an object', () => []),
  comment('an array body wins over a missing target', () => [], 400, 'missing'),
  comment('missing target wins over malformed content', () => ({ content: 7 }), 404, 'missing'),
  {
    name: 'comment: a missing body is a 400',
    method: 'post',
    path: f => `/api/items/${f.movingItem}/comments`,
    status: 400,
  },
  {
    name: 'comment: JSON null rejected by the body parser',
    method: 'post',
    path: f => `/api/items/${f.movingItem}/comments`,
    rawBody: 'null',
    status: 400,
  },

  // ── Delete ──
  remove('a leaf item', 'unsortedItem'),
  remove('an item and its attached and detached descendants', 'movingItem'),
  remove('a done item', 'doneItem'),
  remove('an item with a notification, a label, an attachment and activity', 'movingItem', 204, 'item-dependents'),
  remove('a child leaves its parent in place', 'attachedChild'),
  remove('a missing item', 'missing', 404),
];
