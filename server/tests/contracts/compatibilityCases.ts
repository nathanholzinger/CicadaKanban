// Transport examples shared by route characterization (`apiCompatibility.test.ts`) and contract
// validation (`apiContracts.test.ts`). Bodies stay independent of a schema library.

export type FixtureName =
  | 'project'
  | 'foreignProject'
  | 'movingProject'
  | 'prevProject'
  | 'nextProject'
  | 'childProject'
  | 'workflow'
  | 'foreignWorkflow'
  | 'todo'
  | 'active'
  | 'done'
  | 'foreignPhase'
  | 'prevItem'
  | 'movingItem'
  | 'nextItem'
  | 'parentItem'
  | 'attachedChild'
  | 'detachedChild'
  | 'anchorChild'
  | 'unsortedItem'
  | 'doneItem'
  | 'foreignItem'
  | 'agent'
  | 'itemType'
  | 'attachment'
  | 'label'
  | 'secondLabel'
  | 'notification'
  | 'olderNotification'
  | 'readNotification'
  | 'cappedProject'
  | 'belowCapProject'
  | 'quickTemplate'
  | 'flowTemplate'
  | 'templatedWorkflow'
  | 'board'
  | 'secondBoard'
  | 'emptyBoard'
  | 'foreignBoard'
  | 'workColumn'
  | 'secondTodoColumn'
  | 'secondActiveColumn'
  | 'secondDoneColumn';

export type FixtureIds = Record<FixtureName, string>;
export type FixtureVariant =
  | 'ordinary'
  | 'item-reindex'
  | 'project-reindex'
  | 'project-null-anchor'
  | 'foreign-item'
  | 'parent-in-active'
  | 'item-dependents'
  | 'project-depth-cap'
  | 'workflow-templated'
  | 'workflow-columns'
  | 'board-columns'
  | 'board-broken'
  | 'agent-assigned'
  | 'item-typed'
  | 'item-attachments'
  | 'labels'
  | 'notifications';
type JsonBody = Record<string, unknown> | unknown[];

export interface CompatibilityCase {
  name: string;
  method: 'get' | 'post' | 'put' | 'patch' | 'delete';
  path: (ids: FixtureIds) => string;
  body?: (ids: FixtureIds) => JsonBody;
  rawBody?: string;
  fixture?: FixtureVariant;
  status: number;
}

const itemMove = (
  name: string,
  body: (ids: FixtureIds) => JsonBody,
  status = 400,
  target: FixtureName | 'missing' = 'movingItem',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name,
  method: 'patch',
  path: ids => `/api/items/${target === 'missing' ? 'missing' : ids[target]}/move`,
  body,
  status,
  fixture,
});

const projectMove = (
  name: string,
  body: (ids: FixtureIds) => JsonBody,
  status = 400,
  target: FixtureName | 'missing' = 'movingProject',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name,
  method: 'patch',
  path: ids => `/api/projects/${target === 'missing' ? 'missing' : ids[target]}/move`,
  body,
  status,
  fixture,
});

export const compatibilityCases: CompatibilityCase[] = [
  itemMove('item empty body', () => ({})),
  itemMove('item unknown fields alone do not express intent', () => ({ surprise: true })),
  itemMove('item unknown fields ignored alongside workphase', f => ({ workphaseId: f.active, surprise: true }), 200),
  itemMove('item workphase-only writes nothing to its descendants and notifies', f => ({ workphaseId: f.active }), 200),
  itemMove('item explicit null workphase clears it', () => ({ workphaseId: null }), 200),
  itemMove('item done status clears position and workphase and sets completion', () => ({ status: 'done' }), 200),
  itemMove('item status alone is intent', () => ({ status: 'backlog' }), 200),
  itemMove('item status null is refused as another type', () => ({ status: null })),
  itemMove('item status of a wrong type is refused', () => ({ status: 7 })),
  itemMove('item status that is not one of the three is refused', () => ({ status: 'finished' })),
  itemMove('item workphase with Backlog is refused as contradicting', f => ({
    workphaseId: f.active,
    status: 'backlog',
  })),
  itemMove('item done with an anchor is refused, since it holds no place in an order', f => ({
    status: 'done',
    anchorId: f.prevItem,
    side: 'after',
  })),
  itemMove('item reopening appends and clears completion', f => ({ workphaseId: f.todo }), 200, 'doneItem'),
  itemMove('item attached child accepts explicit null workphase', () => ({ workphaseId: null }), 200, 'attachedChild'),
  itemMove('item attached child rejects a named workphase', f => ({ workphaseId: f.todo }), 400, 'attachedChild'),
  itemMove('item detach keeps parent and takes shown workphase', () => ({ isAttached: false }), 200, 'attachedChild'),
  itemMove('item null parent clears attachment', () => ({ parentId: null }), 200, 'attachedChild'),
  itemMove('item reparent without flag stays free', f => ({ parentId: f.parentItem }), 200),
  itemMove(
    'item attach and anchor use resulting sibling scope',
    f => ({
      parentId: f.parentItem,
      isAttached: true,
      anchorId: f.anchorChild,
      side: 'after',
    }),
    200,
  ),
  itemMove('item anchor-only intent requires side', f => ({ anchorId: f.prevItem })),
  itemMove('item anchor with a null side is refused', f => ({ anchorId: f.prevItem, side: null })),
  itemMove('item side alone places it last in its order', () => ({ side: 'after' }), 200),
  itemMove('item side alone places it first in its order', () => ({ side: 'before' }), 200),
  itemMove('item invalid side refused without anchor', f => ({ workphaseId: f.todo, side: 'sideways' })),
  itemMove('item empty anchor is a missing row', () => ({ anchorId: '', side: 'after' })),
  itemMove('item null anchor is omission', () => ({ anchorId: null, side: 'after' }), 200),
  itemMove('item null anchor alone is not intent', () => ({ anchorId: null })),
  itemMove('item null side alone is not intent', () => ({ side: null })),
  itemMove('item side alone for an item made Done is refused', () => ({ status: 'done', side: 'after' })),
  itemMove('item numeric anchor is refused as mistyped', () => ({ anchorId: 42, side: 'after' })),
  itemMove('item object anchor is refused as mistyped', () => ({ anchorId: {}, side: 'after' })),
  itemMove('item array anchor is refused as mistyped', f => ({ anchorId: [f.prevItem], side: 'after' })),
  itemMove('item self anchor refused', f => ({ anchorId: f.movingItem, side: 'before' })),
  itemMove('item foreign anchor refused by scope', f => ({ anchorId: f.foreignItem, side: 'after' })),
  itemMove('item Done anchor refused for missing position', f => ({ anchorId: f.doneItem, side: 'after' })),
  itemMove('item before anchor resolves position', f => ({ anchorId: f.prevItem, side: 'before' }), 200),
  itemMove(
    'item append after large anchor discloses reindex',
    f => ({ anchorId: f.nextItem, side: 'after' }),
    200,
    'movingItem',
    'item-reindex',
  ),
  itemMove('item legacy scope array holding a null names no intent', () => ({ scopeWorkphaseIds: [null] })),
  itemMove('item legacy scope array holding an id names no intent', f => ({ scopeWorkphaseIds: [f.todo] })),
  itemMove(
    'item legacy scope array beside a workphase changes nothing',
    f => ({ workphaseId: f.active, scopeWorkphaseIds: [null] }),
    200,
  ),
  itemMove('item empty legacy scope array does not provide intent', () => ({ scopeWorkphaseIds: [] })),
  itemMove('item legacy scope string does not provide intent', f => ({ scopeWorkphaseIds: f.todo })),
  itemMove(
    'item invalid legacy scope ignored with explicit intent',
    f => ({ workphaseId: f.todo, scopeWorkphaseIds: 9 }),
    200,
  ),
  itemMove('item explicit position wins over other faults', () => ({
    position: null,
    parentId: 4,
    isAttached: 'yes',
  })),
  itemMove('item parent shape wins over flag and phase shapes', () => ({
    parentId: 4,
    isAttached: 'yes',
    workphaseId: 9,
  })),
  itemMove('item flag shape wins over phase shape', () => ({ isAttached: null, workphaseId: 9 })),
  itemMove('item phase shape wins over missing side', f => ({ workphaseId: 9, anchorId: f.prevItem })),
  itemMove('item missing side wins over nonexistent phase', f => ({ workphaseId: 'missing', anchorId: f.prevItem })),
  itemMove('item nonexistent phase wins over nonexistent parent', () => ({
    workphaseId: 'missing',
    parentId: 'missing',
  })),
  itemMove('item nonexistent parent wins over parentless attach', () => ({ parentId: 'missing', isAttached: true })),
  itemMove('item parentless attach refused', () => ({ isAttached: true })),
  itemMove('item foreign workphase refused', f => ({ workphaseId: f.foreignPhase })),
  itemMove('item missing target wins over malformed fields', () => ({ position: 4, isAttached: null }), 404, 'missing'),
  itemMove('item array body is refused as not an object', () => []),
  itemMove('item array body wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'item a missing body is a 400',
    method: 'patch',
    path: f => `/api/items/${f.movingItem}/move`,
    status: 400,
  },
  {
    name: 'item JSON null rejected by body parser',
    method: 'patch',
    path: f => `/api/items/${f.movingItem}/move`,
    rawBody: 'null',
    status: 400,
  },
  {
    name: 'item malformed JSON rejected by body parser',
    method: 'patch',
    path: f => `/api/items/${f.movingItem}/move`,
    rawBody: '{',
    status: 400,
  },
  {
    name: 'item JSON string rejected by body parser',
    method: 'patch',
    path: f => `/api/items/${f.movingItem}/move`,
    rawBody: '"move"',
    status: 400,
  },
  projectMove('project empty body is not intent', () => ({})),
  projectMove('project unknown fields alone are not intent', () => ({ surprise: true })),
  projectMove('project array body is refused as not an object', () => []),
  projectMove('project array body wins over a missing target', () => [], 400, 'missing'),
  projectMove('project null anchor and null side are not intent', () => ({ anchorId: null, side: null })),
  projectMove('project old neighbor fields alone are not intent', f => ({ prevId: f.prevProject, nextId: 'missing' })),
  projectMove(
    'project old neighbor fields are ignored beside a parent',
    f => ({ parentId: f.project, prevId: f.prevProject, nextId: 'missing' }),
    200,
  ),
  projectMove('project anchor after places it', f => ({ anchorId: f.prevProject, side: 'after' }), 200),
  projectMove('project anchor before places it', f => ({ anchorId: f.nextProject, side: 'before' }), 200),
  projectMove('project side alone places it first', () => ({ side: 'before' }), 200),
  projectMove('project side alone places it last', () => ({ side: 'after' }), 200),
  projectMove('project null anchor with a side is a side alone', () => ({ anchorId: null, side: 'after' }), 200),
  projectMove('project anchor with no side is refused', f => ({ anchorId: f.prevProject })),
  projectMove('project anchor with a null side is refused', f => ({ anchorId: f.prevProject, side: null })),
  projectMove('project invalid side refused without anchor', () => ({ side: 'middle' })),
  projectMove('project invalid side refused with anchor', f => ({ anchorId: f.prevProject, side: 'middle' })),
  projectMove('project numeric side refused as mistyped', () => ({ side: 7 })),
  projectMove('project empty anchor names no row', () => ({ anchorId: '', side: 'after' })),
  projectMove('project missing anchor refused', () => ({ anchorId: 'missing', side: 'after' })),
  projectMove('project explicit null parent makes root', () => ({ parentId: null }), 200, 'childProject'),
  projectMove('project reparent appends in resulting sibling group', f => ({ parentId: f.project }), 200),
  projectMove(
    'project naming only its current parent keeps its place',
    f => ({ parentId: f.project }),
    200,
    'childProject',
  ),
  projectMove('project explicit position wins over all field shapes', () => ({
    position: null,
    anchorId: 3,
    side: 4,
    parentId: 5,
  })),
  projectMove('project parent shape wins over anchor and side', () => ({ anchorId: false, side: 4, parentId: 5 })),
  projectMove('project anchor shape wins over side', () => ({ anchorId: false, side: 4 })),
  projectMove('project missing parent wins over missing anchor', () => ({
    parentId: 'missing',
    anchorId: 'missing',
    side: 'after',
  })),
  projectMove('project empty parent names missing row', () => ({ parentId: '' })),
  projectMove('project self anchor refused', f => ({ anchorId: f.movingProject, side: 'after' })),
  projectMove('project anchor outside resulting scope refused', f => ({
    parentId: f.project,
    anchorId: f.prevProject,
    side: 'after',
  })),
  projectMove(
    'project anchor without position refused',
    f => ({ anchorId: f.prevProject, side: 'after' }),
    400,
    'movingProject',
    'project-null-anchor',
  ),
  projectMove(
    'project append after large anchor discloses reindex',
    f => ({ anchorId: f.nextProject, side: 'after' }),
    200,
    'movingProject',
    'project-reindex',
  ),
  projectMove(
    'project side alone past a large position discloses reindex',
    () => ({ side: 'after' }),
    200,
    'movingProject',
    'project-reindex',
  ),
  projectMove(
    'project missing target wins over malformed fields',
    () => ({ position: null, anchorId: false }),
    404,
    'missing',
  ),
  {
    name: 'project a missing body is a 400',
    method: 'patch',
    path: f => `/api/projects/${f.movingProject}/move`,
    status: 400,
  },
  {
    name: 'item detail includes children activity workflow and depths',
    method: 'get',
    path: f => `/api/items/${f.movingItem}`,
    status: 200,
  },
  {
    name: 'attached item detail has sibling scope and depth',
    method: 'get',
    path: f => `/api/items/${f.attachedChild}`,
    status: 200,
  },
  {
    name: "an Active item with no workphase reads its project's workflow and the workflow scope",
    method: 'get',
    path: f => `/api/items/${f.unsortedItem}`,
    status: 200,
  },
  {
    name: 'done item detail has completion and no scope',
    method: 'get',
    path: f => `/api/items/${f.doneItem}`,
    status: 200,
  },
  {
    name: "an item filed in a foreign workphase reads its project's workflow and the workflow scope",
    method: 'get',
    path: f => `/api/items/${f.movingItem}`,
    fixture: 'foreign-item',
    status: 200,
  },
  {
    name: 'missing item detail returns 404 without ID format validation',
    method: 'get',
    path: () => '/api/items/not-a-uuid',
    status: 404,
  },
  { name: 'workflow list without filter', method: 'get', path: () => '/api/workflows', status: 200 },
  {
    name: 'workflow list filters by project',
    method: 'get',
    path: f => `/api/workflows?projectId=${f.project}`,
    status: 200,
  },
  {
    name: 'workflow list empty filter means no filter',
    method: 'get',
    path: () => '/api/workflows?projectId=',
    status: 200,
  },
  {
    name: 'workflow list nonexistent project returns empty list',
    method: 'get',
    path: () => '/api/workflows?projectId=missing',
    status: 200,
  },
  {
    name: 'workflow list repeated project filter stringifies array',
    method: 'get',
    path: f => `/api/workflows?projectId=${f.project}&projectId=${f.foreignProject}`,
    status: 200,
  },
  {
    name: 'workflow list bracket key is an unknown parameter',
    method: 'get',
    path: f => `/api/workflows?projectId[x]=${f.project}`,
    status: 200,
  },
  {
    name: 'workflow list ignores unknown query parameter',
    method: 'get',
    path: () => '/api/workflows?surprise=1',
    status: 200,
  },
];
