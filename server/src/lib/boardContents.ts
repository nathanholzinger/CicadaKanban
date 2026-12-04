// getBoardContents — what GET /boards/:id answers: the board's columns resolved to sub-rows, its
// Unsorted bucket, and the Backlog, Done and Attached lists of the items of its workflow;
// partitionActiveItems — the one rule that puts a Free Active item in a workphase's sub-row or among the
// invalid ones, which the sub-rows, Unsorted's invalid items and its "needs attention" flag all read.

import { db } from '../db/index.js';
import { columns, type boards, type workphases } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { computeUncovered, getCoveredWorkphases, isColumnBroken } from './columnRanges.js';
import { isAttachedChild } from './attachedChild.js';
import { itemFactsReader, type ItemWithFacts } from './itemFacts.js';
import { ITEM_DEPTH_CAP } from './itemTree.js';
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

// Each Free Active item is in one place: the sub-row of the workphase it holds, when the workflow has that
// workphase, and otherwise among the invalid ones (a workphase the workflow doesn't have, or none), which
// Unsorted lists (wiki boards-columns-unsorted §10). One pass answers both, so the two can't leave an item
// in both places or in neither.
export function partitionActiveItems<T extends { workphaseId: string | null }>(
  orderedWorkphases: Workphase[],
  activeItems: T[],
): { byWorkphase: Map<string, T[]>; invalid: T[] } {
  const workphaseIds = new Set(orderedWorkphases.map(w => w.id));
  const byWorkphase = new Map<string, T[]>();
  const invalid: T[] = [];
  for (const item of activeItems) {
    if (item.workphaseId && workphaseIds.has(item.workphaseId)) {
      const list = byWorkphase.get(item.workphaseId) ?? [];
      list.push(item);
      byWorkphase.set(item.workphaseId, list);
    } else {
      invalid.push(item);
    }
  }
  return { byWorkphase, invalid };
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
  // item stays in a workphase's sub-row, `uncovered` or `invalidItems` (wiki boards-columns-unsorted §3b).
  const attached = scopedItems.filter(item => isAttachedChild(item));
  const free = scopedItems.filter(item => !isAttachedChild(item));
  const backlog = free.filter(item => item.status === 'backlog');
  const done = free.filter(item => item.status === 'done');
  const { byWorkphase, invalid } = partitionActiveItems(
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
      // Only an item tracked by Workflow needs attention: in a workflow with no workphase, an Active item with none
      // is tracked by Quick (wiki item-status §2.3).
      needsAttention: uncovered.length > 0 || (workflowWorkphases.length > 0 && invalid.length > 0),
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
