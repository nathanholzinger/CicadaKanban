// The registration a request path stands for, worked out from the fixture's own ids and the spellings
// the cases use for a missing row, so it never reads the document it checks. Each row id becomes `{id}`,
// except under the two nested paths named below, which keep their routes' own parameter names.
// Kept apart from the harness, which opens the application, so the route-discovery test can check
// it against the real routes without one.

import type { FixtureIds } from './compatibilityCases.js';

// A row id is `{id}` unless the path nests it under a literal that names it: a route written
// `/attachments/item/:itemId` names its item, and `/labels/item/:itemId/:labelId` names two. The names
// are the routes' own, which `routeDiscovery.test.ts` checks against the mounted routes.
const nestedIdNames: Record<string, string[]> = {
  '/api/attachments/item/': ['itemId'],
  '/api/labels/item/': ['itemId', 'labelId'],
};

export function scopeOf(path: string, ids: FixtureIds) {
  const rowIds = new Set<string>([...Object.values(ids), 'missing', 'not-a-uuid']);
  const route = path.split('?')[0];
  const names = Object.entries(nestedIdNames).find(([prefix]) => route.startsWith(prefix))?.[1] ?? [];
  let named = 0;
  return route
    .split('/')
    .map(segment => (rowIds.has(segment) ? `{${names[named++] ?? 'id'}}` : segment))
    .join('/');
}
