// isAttachedChild — whether an item row is an Attached child, and attachedChildSql, the same
// test as a SQL condition on `items`. isFreeActive and heldWorkphaseId — whether a row is Free and
// Active, and the workphase it holds.
//
// An item is Attached only with a parent: the flag and the parent together are the test, never the
// flag alone (wiki item-attachment §1). Both forms of the test live here so a server site calls one rather
// than writing the pair.

import { and, eq, isNotNull, type SQL } from 'drizzle-orm';
import { items } from '../db/schema.js';

/** The flag is set and the item has a parent. Narrows `parentId` to the parent's id. */
export function isAttachedChild<T extends { isAttached: number | boolean; parentId: string | null }>(
  row: T,
): row is T & { parentId: string } {
  return Boolean(row.isAttached) && row.parentId !== null;
}

/** `isAttachedChild` for a query: the rows of `items` that are Attached children. */
export const attachedChildSql: SQL = and(eq(items.isAttached, 1), isNotNull(items.parentId))!;

type StatusRow = { isAttached: number | boolean; parentId: string | null; status: string };
type HoldingRow = StatusRow & { workphaseId: string | null; trackingMode: string };

/** Free and Active: the state in which an item saved as Workflow holds a workphase (wiki item-status §2.1). */
export function isFreeActive(row: StatusRow): boolean {
  return !isAttachedChild(row) && row.status === 'active';
}

/**
 * The workphase a row holds, as far as anything reads it: a Free Active item's own when it's saved as
 * Workflow, possibly none. One that a Backlog, Done or Attached item, or one saved as Quick, still carries
 * means nothing (wiki item-status §2.1).
 */
export function heldWorkphaseId(row: HoldingRow): string | null {
  return isFreeActive(row) && row.trackingMode === 'workflow' ? row.workphaseId : null;
}
