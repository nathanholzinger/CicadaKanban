// projectPositionScope, resolveProjectPosition, projectNeighborRefusal: where a project goes among its
// siblings. The counterpart of `itemPositionScope.ts::positionScopeFor` and the item hierarchy's
// anchor handling, over the shared `positionResolver.ts`.

import { and, eq, isNull, not, type SQL } from 'drizzle-orm';
import type { Tx } from '../db/index.js';
import { projects } from '../db/schema.js';
import { existsById } from './getOrNotFound.js';
import {
  anchorRefusal,
  resolveAppendPosition,
  resolvePositionByAnchorAndSide,
  type AnchorRefusal,
  type ReindexedPosition,
} from './positionResolver.js';

// A project's position-comparison scope: its siblings — same parentId, or
// every root project when parentId is null (wiki project-tree §4). Simpler than
// `itemPositionScope.ts::positionScopeFor` since projects have no
// attach/workphase dimension, just one flat "children of X" bucket per parent.
export function projectPositionScope(parentId: string | null, excludeId?: string): SQL {
  const base: SQL = parentId ? eq(projects.parentId, parentId) : isNull(projects.parentId);
  return excludeId ? and(base, not(eq(projects.id, excludeId)))! : base;
}

// Whether a neighbor field names a project. An empty string does: it is checked and refused,
// never read as naming none (wiki row-references §1).
const isNamed = (id: string | null | undefined): id is string => typeof id === 'string';

// The position a write gives a project in the sibling group it ends with: after
// the sibling `prevId` names, before the one `nextId` names, or, naming none,
// after the group's true last, never trusting that the group is empty. One
// resolution for a create, a move and an edit that changes the parent, so they
// can't disagree (wiki project-tree §7, wiki positioning §4). Siblings a reindex
// renumbers are pushed to `reindexed`.
export function resolveProjectPosition(
  tx: Tx,
  projectId: string | null,
  parentId: string | null,
  neighbor: { prevId?: string | null; nextId?: string | null },
  reindexed: ReindexedPosition[],
): number {
  const scope = projectPositionScope(parentId, projectId ?? undefined);
  if (isNamed(neighbor.prevId)) {
    return resolvePositionByAnchorAndSide(projects, scope, tx, 'after', neighbor.prevId, reindexed);
  }
  if (isNamed(neighbor.nextId)) {
    return resolvePositionByAnchorAndSide(projects, scope, tx, 'before', neighbor.nextId, reindexed);
  }
  return resolveAppendPosition(projects, scope, tx, reindexed);
}

// The 400's message for each way the neighbor a move names can fail, given the field that
// carried it.
const ANCHOR_ERRORS: Record<AnchorRefusal, (field: string) => string> = {
  self: field => `${field} names the project itself: name a sibling to place it next to`,
  missing: field => `${field} does not reference an existing project`,
  'outside-scope': field => `${field} is not a sibling in the target scope`,
  'no-position': field => `${field} has no position to anchor against`,
};

// Why the neighbor a move names is no real, current sibling in the group the project ends up in, or
// null when it is, or when the move names none. When both fields name a project `prevId` is the
// neighbor: it alone is checked as a sibling, and `nextId` only has to name a project
// (wiki api-standards §2.4). Checked against plain `db`, before the move's transaction opens, so what's
// checked can't change between this check and the writes that use it.
export function projectNeighborRefusal(
  projectId: string,
  targetParentId: string | null,
  neighbor: { prevId?: string | null; nextId?: string | null },
): string | null {
  const named = isNamed(neighbor.prevId)
    ? { id: neighbor.prevId, field: 'prevId' }
    : isNamed(neighbor.nextId)
      ? { id: neighbor.nextId, field: 'nextId' }
      : null;
  if (!named) return null;
  const refusal = anchorRefusal(projects, projectPositionScope(targetParentId, projectId), named.id, projectId);
  if (refusal) return ANCHOR_ERRORS[refusal](named.field);
  // The neighbor the move doesn't use is still a reference it carries, so it names a project too.
  if (named.field === 'prevId' && isNamed(neighbor.nextId) && !existsById(projects, neighbor.nextId)) {
    return ANCHOR_ERRORS.missing('nextId');
  }
  return null;
}
