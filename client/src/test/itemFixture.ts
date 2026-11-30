// makeItem: the one Item factory for tests. Never hand-write an Item literal.

import type { Item } from '../types';

// positionScope is server-computed in production (never hand-set by a caller). The
// fixture derives it from isAttached/parentId, so a test doesn't track two things that
// always agree: an attached item with a parent is 'attached-siblings', any other
// 'workflow'. It is never 'none', which the API gives a Free Done item and one whose project
// uses no workflow (`itemPositionScope.ts::classifyPositionScope`), since the fixture knows neither.
// `effectiveStatus` is the item's own status unless a test says otherwise: it differs only for an
// Attached item under a parent that is later than it (wiki item-status §3).
// isAttached defaults to a child's state: set with a parent, clear without
// (wiki item-attachment §1, §14). An explicit override still wins, for tests about
// the field itself.
export function makeItem(id: string, overrides: Partial<Item> = {}): Item {
  const parentId = overrides.parentId ?? null;
  const isAttached = overrides.isAttached ?? (parentId ? 1 : 0);
  const status = overrides.status ?? 'active';
  return {
    id,
    type: null,
    parentId,
    projectId: 'p1',
    workphaseId: 'todo',
    title: `Item ${id}`,
    description: null,
    position: null,
    assigneeType: null,
    agentId: null,
    isAttached,
    status,
    effectiveStatus: status,
    createdAt: 0,
    updatedAt: 0,
    completedAt: null,
    positionScope: isAttached && parentId ? 'attached-siblings' : 'workflow',
    ...overrides,
  };
}
