// An item's position scope: classifyPositionScope labels what its `position` is comparable against
// for API consumers, and positionScopeFor is the resolver's comparison-bucket query: the rows a
// position is compared against. A Free item's scope is its project's workflow's order, whichever
// workphase it holds (wiki item-positioning §2), so both follow the item's project and status, never
// a stored workphase. workflowOrderAppender appends Free items to that order, one after another.
// Distinct from positionResolver.ts, which computes and writes the position value itself.
//
// Items-only vocabulary (isAttached/parentId/projectId/status), not table-generic the way
// positionResolver.ts is, so this doesn't apply to projects or any other PositionedTable.
// positionScopeFor is an items query over `items`, so it lives here rather than in
// positionResolver.ts. This module is read by itemHierarchy.ts, itemCreate.ts,
// `itemFacts.ts::itemFactsReader` (the classification, for every item answer),
// projectWorkflowArrival.ts (the append of a project's items arriving in a workflow) and the deep
// seed (the append).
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
    : workflowOrderScope(projectsInOrderWith(subject.projectId, tx));
  return withoutItem(base, excludeId);
}

// Places Free Backlog or Active items of `projectId` at the end of its workflow's order, one after
// another (wiki item-positioning §2). The projects that share the order are looked up once, and each call
// gives the position after the order's true last, so the caller writes each position before it asks for
// the next: the item it placed is then the last. `itemId` leaves an existing item's own row out. A reindex
// a call sets off is recorded in `reindexed`.
export function workflowOrderAppender(
  projectId: string | null,
  tx: Tx,
  reindexed?: ReindexedPosition[],
): (itemId?: string) => number {
  const scope = workflowOrderScope(projectsInOrderWith(projectId, tx));
  return itemId => resolveAppendPosition(items, withoutItem(scope, itemId), tx, reindexed);
}

// The rows of a workflow's order, given the projects that use the workflow: their Free Backlog and Active
// items.
function workflowOrderScope(projectIds: string[]): SQL {
  return and(inArray(items.projectId, projectIds), ne(items.status, 'done'), not(attachedChildSql))!;
}

function withoutItem(scope: SQL, itemId: string | undefined): SQL {
  return itemId ? and(scope, not(eq(items.id, itemId)))! : scope;
}

// The projects whose items share a Free item's order: the ones that use its project's workflow, none
// when it has no project or no workflow.
function projectsInOrderWith(projectId: string | null, tx?: Tx): string[] {
  const workflowId = effectiveWorkflowIdForProject(projectId, tx);
  return workflowId ? [...getProjectsUsingWorkflow(workflowId, tx)] : [];
}
