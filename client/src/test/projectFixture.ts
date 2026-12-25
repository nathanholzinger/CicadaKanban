// makeProject: the one Project factory for tests, so a field added to `Project` lands here
// and nowhere else. A top-level project named after its id, with no position; override
// whatever the case is about. projectTree: a tree of them from rows.

import type { Project } from '../types';

export function makeProject(id: string, overrides: Partial<Project> = {}): Project {
  return {
    id,
    parentId: null,
    name: id,
    description: null,
    position: null,
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  };
}

// A tree from `[id, parentId, position?]` rows, created in the order given. A row with no position takes
// its place in the list, from 1, so rows given in sibling order, a parent before its children, draw in
// that order.
export function projectTree(
  ...rows: Array<readonly [id: string, parentId: string | null, position?: number]>
): Project[] {
  return rows.map(([id, parentId, position], i) =>
    makeProject(id, { parentId, position: position ?? i + 1, createdAt: i }),
  );
}
