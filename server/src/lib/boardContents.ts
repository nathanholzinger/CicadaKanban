// getBoardContents — what GET /boards/:id answers: the board's columns resolved to sub-rows, its
// Unsorted bucket, and the Backlog, Done and Attached lists of the items of its workflow;
// partitionActiveItems — the one rule that puts a Free Active item in a workphase's sub-row, among the
// invalid ones or among those of a workflow with no workphase, which the sub-rows, Unsorted's two item lists
// and its "needs attention" flag all read.

import { db } from '../db/index.js';
import type { TrackingMode } from '../domain/itemStatus.js';
import { columns, type boards, type workphases } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { computeUncovered, getCoveredWorkphases, isColumnBroken } from './columnRanges.js';
import { isAttachedChild } from './attachedChild.js';
import { itemFactsReader, type ItemWithFacts } from './itemFacts.js';
import { ITEM_DEPTH_CAP } from './itemTree.js';
import { trackingInEffect } from './itemWriteRules.js';
import { getBoardScopeItems } from './workflowItems.js';
import { getOrderedWorkphases, publicWorkphase } from './workphaseOrder.js';

type Workphase = typeof workphases.$inferSelect;
type BoardRow = typeof boards.$inferSelect;

// A column with no name of its own is named for what it covers, on every read
// (wiki boards-columns-unsorted §4).
function displayNameFor(name: string | null, covered: Workphase[]): string {
  if (name) return name;
  if (covered.length === 0) return '(empty range)';
  if (covered.length === 1) return covered[0].name;
  return `${covered[0].name} – ${covered[covered.length - 1].name}`;
}

function subRowsFor(phases: Workphase[], itemsByWorkphase: Map<string, ItemWithFacts[]>) {
  return phases.map(w => ({ workphase: publicWorkphase(w), items: itemsByWorkphase.get(w.id) ?? [] }));
}

// Each Free Active item is in one place, by how it's tracked in effect (wiki boards-columns-unsorted §3, §10).
// In a workflow with no workphase, every one is among those `noWorkphase` holds, each tracked by Quick there.
// Otherwise one tracked by Quick is in the first workphase's sub-row, where the board shows its items, and
// any workphase it holds is never read; one tracked by Workflow is in the sub-row of the workphase it holds,
// when the workflow has that workphase, and otherwise among the invalid ones (a workphase the workflow
// doesn't have, or none), which Unsorted lists. One pass answers all three, so no item is in two places or
// in none.
export function partitionActiveItems<T extends { workphaseId: string | null; trackingMode: TrackingMode }>(
  orderedWorkphases: Workphase[],
  activeItems: T[],
): { byWorkphase: Map<string, T[]>; invalid: T[]; noWorkphase: T[] } {
  const workphaseIds = new Set(orderedWorkphases.map(w => w.id));
  const first = orderedWorkphases[0];
  const byWorkphase = new Map<string, T[]>();
  const invalid: T[] = [];
  const noWorkphase: T[] = [];
  const fileUnder = (workphaseId: string, item: T) => {
    const list = byWorkphase.get(workphaseId) ?? [];
    list.push(item);
    byWorkphase.set(workphaseId, list);
  };
  for (const item of activeItems) {
    const tracking = trackingInEffect({ endsAttached: false, trackingMode: item.trackingMode }, first !== undefined);
    if (!first) noWorkphase.push(item);
    else if (tracking === 'quick') fileUnder(first.id, item);
    else if (item.workphaseId && workphaseIds.has(item.workphaseId)) fileUnder(item.workphaseId, item);
    else invalid.push(item);
  }
  return { byWorkphase, invalid, noWorkphase };
}

// The board as GET /boards/:id answers it: `board` with its columns resolved to sub-rows, Unsorted, and
// the lists of the workflow's items.
export function getBoardContents(board: BoardRow) {
  const { workphases: workflowWorkphases, rankMap } = getOrderedWorkphases(board.workflowId);

  const boardColumns = db.select().from(columns).where(eq(columns.boardId, board.id)).orderBy(columns.position).all();

  // Every item whose project's effective workflow is this one — scoped by
  // project (not by workphase membership) so that an Active item with a null/misaligned
  // workphase is surfaced as "Unknown workphase" instead of silently dropped.
  // Per-project narrowing for inherited/read-only views is left to the client.
  const scopedItems = getBoardScopeItems(board.workflowId).map(itemFactsReader());

  // Each item is in one place. An Attached item is in `attached`, whatever its status, and shows with its
  // nearest Free ancestor. A Free Backlog or Done item is in the list of its status, and a Free Active
  // item stays in a workphase's sub-row, `uncovered`, `invalidItems` or `noWorkphaseItems`
  // (wiki boards-columns-unsorted §3b).
  const attached = scopedItems.filter(item => isAttachedChild(item));
  const free = scopedItems.filter(item => !isAttachedChild(item));
  const backlog = free.filter(item => item.status === 'backlog');
  const done = free.filter(item => item.status === 'done');
  const { byWorkphase, invalid, noWorkphase } = partitionActiveItems(
    workflowWorkphases,
    free.filter(item => item.status === 'active'),
  );

  const resolvedColumns = boardColumns.map(col => {
    const covered = getCoveredWorkphases(col, workflowWorkphases, rankMap);
    return {
      ...col,
      displayName: displayNameFor(col.name, covered),
      broken: isColumnBroken(col, rankMap),
      entryWorkphaseId: covered[0]?.id ?? col.startWorkphaseId,
      subRows: subRowsFor(covered, byWorkphase),
    };
  });

  const uncovered = computeUncovered(workflowWorkphases, boardColumns, rankMap);

  return {
    ...board,
    columns: resolvedColumns,
    unsorted: {
      uncovered: subRowsFor(uncovered, byWorkphase),
      invalidItems: invalid,
      noWorkphaseItems: noWorkphase,
      // Any of the three lists holding anything (wiki boards-columns-unsorted §10).
      needsAttention: uncovered.length > 0 || invalid.length > 0 || noWorkphase.length > 0,
    },
    backlog,
    done,
    attached,
    // The board's drag-target classification needs the same depth cap the
    // API enforces (wiki hierarchy-placement §6). Carried on the board response
    // rather than a shared client/server module, so the client never
    // hard-codes it.
    itemDepthCap: ITEM_DEPTH_CAP,
  };
}
