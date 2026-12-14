// An item's position scope: classifyPositionScope labels what its `position` is comparable against
// for API consumers, and positionScopeFor is the resolver's comparison-bucket query: the rows a
// position is compared against. A Free item's scope is its project's workflow's order, whichever
// workphase it holds (wiki item-positioning §2), so both follow the item's project and status, never
// a stored workphase. appendToWorkflowOrder appends a Free item to that order. Distinct from
// positionResolver.ts, which computes and writes the position value itself.
//
// Items-only vocabulary (isAttached/parentId/projectId/status), not table-generic the way
// positionResolver.ts is, so this doesn't apply to projects or any other PositionedTable.
// positionScopeFor is an items query over `items`, so it lives here rather than in
// positionResolver.ts. This module is read by itemHierarchy.ts, itemCreate.ts,
// `itemFacts.ts::itemFactsReader` (the classification, for every item answer) and the deep seed
// (the append).
import { and, eq, inArray, ne, not, type SQL } from 'drizzle-orm';
import type { Tx } from '../db/index.js';
import { items } from '../db/schema.js';
import type { ItemStatus } from '../domain/itemStatus.js';
import type { PositionScope } from '../domain/positioning.js';
import { attachedChildSql, isAttachedChild } from './attachedChild.js';
import { resolveAppendPosition, type ReindexedPosition } from './positionResolver.js';
import { effectiveWorkflowIdForProject, getProjectsUsingWorkflow } from './workflowItems.js';
export type { PositionScope } from '../domain/positioning.js';

// `usesWorkflow` is whether the item's project owns or inherits a workflow (a project with none, and an
// item with no project, hold no place in an order).
export function classifyPositionScope(
  item: { isAttached: boolean; parentId: string | null; status: ItemStatus },
  usesWorkflow: boolean,
): PositionScope {
  if (isAttachedChild(item)) return 'attached-siblings';
  // A Free Done item is ordered by completedAt, and one with no workflow has no order to be in: the
  // same practical bucket though the reasons differ.
  if (item.status === 'done' || !usesWorkflow) return 'none';
  // Comparable against every other Backlog or Active item of the workflow, whatever workphase either holds.
  return 'workflow';
}

// The position-comparison scope for an item: parent-scoped (parentId, isAttached) for an attached
// child, its true siblings (wiki item-positioning §3), or the order of its project's workflow for
// everything else (wiki item-positioning §2): every Free Backlog or Active item of every project that
// uses that workflow, so a Free item with no project or no workflow has an empty scope. Attached
// children are always left out, since they render nested under their parent rather than as flat list
// members (the same filter as the client's `itemListOps.ts::selectBoardItems`). A reindex renumbers the
// workflow-order scope as one (wiki item-positioning §5). `excludeId` keeps the
// subject's own (possibly just-updated) row out of its own scope query.
export function positionScopeFor(
  subject: { isAttached: boolean; parentId: string | null; projectId: string | null },
  excludeId?: string,
  tx?: Tx,
): SQL {
  const base: SQL = isAttachedChild(subject)
    ? and(eq(items.parentId, subject.parentId), eq(items.isAttached, 1))!
    : and(
        inArray(items.projectId, projectsInOrderWith(subject.projectId, tx)),
        ne(items.status, 'done'),
        not(attachedChildSql),
      )!;
  return excludeId ? and(base, not(eq(items.id, excludeId)))! : base;
}

// The position that puts a Free Backlog or Active item of `projectId` after the true last of its
// workflow's order (wiki item-positioning §2). `excludeId` leaves the item's own row out, for one
// that already exists. A reindex it sets off is recorded in `reindexed`.
export function appendToWorkflowOrder(
  projectId: string | null,
  tx: Tx,
  reindexed?: ReindexedPosition[],
  excludeId?: string,
): number {
  const scope = positionScopeFor({ isAttached: false, parentId: null, projectId }, excludeId, tx);
  return resolveAppendPosition(items, scope, tx, reindexed);
}

// The projects whose items share a Free item's order: the ones that use its project's workflow, none
// when it has no project or no workflow.
function projectsInOrderWith(projectId: string | null, tx?: Tx): string[] {
  const workflowId = effectiveWorkflowIdForProject(projectId, tx);
  return workflowId ? [...getProjectsUsingWorkflow(workflowId, tx)] : [];
}
