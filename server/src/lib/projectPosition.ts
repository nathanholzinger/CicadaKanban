// projectPositionScope, resolveProjectPosition, projectPositionAfter, projectAnchorRefusal: where a
// project goes among its siblings. The counterpart of `itemPositionScope.ts::positionScopeFor` and the
// item hierarchy's placement handling, over the shared `positionResolver.ts`.

import { and, eq, isNull, not, type SQL } from 'drizzle-orm';
import type { Tx } from '../db/index.js';
import { projects } from '../db/schema.js';
import type { Placement } from '../domain/positioning.js';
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

// The position a write gives a project in the sibling group it ends with: by its placement's side,
// beside the anchor or, with none, first or last among the siblings; or, with no placement, after the
// group's true last, never trusting that the group is empty. One resolution for a create, a move and an
// edit that changes the parent, so they can't disagree (wiki project-tree §5, §6, §7; wiki positioning
// §4). `projectId` is null for a create, which has no row yet. Siblings a reindex renumbers are pushed
// to `reindexed`.
export function resolveProjectPosition(
  tx: Tx,
  projectId: string | null,
  parentId: string | null,
  placement: Placement,
  reindexed: ReindexedPosition[],
): number {
  const scope = projectPositionScope(parentId, projectId ?? undefined);
  if (placement.side !== undefined) {
    return resolvePositionByAnchorAndSide(projects, scope, tx, placement.side, placement.anchorId, reindexed);
  }
  return resolveAppendPosition(projects, scope, tx, reindexed);
}

// The position an edit or a move gives an existing project that ends under `parentId`: its own, kept,
// when it keeps its parent and names no placement; otherwise `resolveProjectPosition`'s
// (wiki project-tree §6, §7). An edit names no placement, so it keeps the place unless the parent changes.
export function projectPositionAfter(
  tx: Tx,
  project: { id: string; parentId: string | null; position: number | null },
  parentId: string | null,
  placement: Placement,
  reindexed: ReindexedPosition[],
): number | null {
  if (placement.side === undefined && parentId === project.parentId) return project.position;
  return resolveProjectPosition(tx, project.id, parentId, placement, reindexed);
}

// The 400's message for each way an anchor can fail (wiki project-tree §6).
const ANCHOR_ERRORS: Record<AnchorRefusal, string> = {
  self: 'anchorId names the project itself: name a sibling to place it next to',
  missing: 'anchorId does not reference an existing project',
  'outside-scope': 'anchorId is not a sibling in the target scope',
  'no-position': 'anchorId has no position to anchor against',
};

// Why the anchor a placement names is no real, current sibling in the group the project ends up in, or
// null when it is, or when the placement names none (wiki positioning §2). An empty string names no
// project, and is refused (wiki row-references §1). `projectId` is null for a create. Checked against
// plain `db`, before the write's transaction opens. What's checked can't change between this check and
// the writes that use it because the handler is synchronous on better-sqlite3, so nothing can interleave
// a write in between.
export function projectAnchorRefusal(
  projectId: string | null,
  targetParentId: string | null,
  placement: Placement,
): string | null {
  if (placement.anchorId === undefined) return null;
  const subjectId = projectId ?? undefined;
  const refusal = anchorRefusal(
    projects,
    projectPositionScope(targetParentId, subjectId),
    placement.anchorId,
    subjectId,
  );
  return refusal ? ANCHOR_ERRORS[refusal] : null;
}
