// Workphase rank/order helpers: a workflow's workphases in order, and the rank map derived
// from that order; and publicWorkphase, the row as the API returns it.

import { db, type Tx } from '../db/index.js';
import { workphases } from '../db/schema.js';
import { eq } from 'drizzle-orm';

type Workphase = typeof workphases.$inferSelect;

// ============================================================
// A workflow's workphases, ordered by position, plus the ordinal rank map
// derived from that order. Column-range math (columnRanges.ts) is the
// heaviest consumer, but ordering workphases isn't itself a column concern —
// workflows.ts GET /:id needs the same ordered list with no interest in
// columns at all — so it lives apart from columnRanges.ts.
// ============================================================

// Maps workphase id -> ordinal rank among workphases sorted by position.
// Ranks (not raw float positions) sidestep float-precision edge cases.
export function buildRankMap(orderedWorkphases: Workphase[]): Map<string, number> {
  const map = new Map<string, number>();
  orderedWorkphases.forEach((w, i) => map.set(w.id, i));
  return map;
}

// A workphase as the API returns it. The stored terminal flag is kept but never read or answered:
// whether an item is finished is its own status (wiki item-status §2.1).
export function publicWorkphase<T extends { isTerminal: number }>(row: T): Omit<T, 'isTerminal'> {
  const { isTerminal, ...rest } = row;
  void isTerminal;
  return rest;
}

// A workflow's workphases ordered by position: the one query every read of that
// order runs. Pass `client` (a transaction's `tx`, or `db`) to read inside a
// caller's transaction; omit it to read standalone, as `getOrderedWorkphases` does
// without a client, and as the routes that don't need the rank map do
// (`workphases.ts` POST, `workflows.ts` GET /:id, `boards.ts` POST).
export function workphasesInOrder(workflowId: string, client: Tx | typeof db = db): Workphase[] {
  return client
    .select()
    .from(workphases)
    .where(eq(workphases.workflowId, workflowId))
    .orderBy(workphases.position)
    .all();
}

// Fetches a workflow's workphases ordered by position plus the rank map
// derived from them — the query + buildRankMap pairing every caller needing
// column-range math wants. A caller that wants only the workphases calls
// `workphasesInOrder`. Pass `client` to read inside a caller's transaction.
export function getOrderedWorkphases(
  workflowId: string,
  client: Tx | typeof db = db,
): { workphases: Workphase[]; rankMap: Map<string, number> } {
  const ordered = workphasesInOrder(workflowId, client);
  return { workphases: ordered, rankMap: buildRankMap(ordered) };
}
