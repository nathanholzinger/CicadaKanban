// Table-generic anchor+side position resolution, coarsest-fit, lazy reindex — shared by
// items and projects. Resolution against a fresh query, with its append and bootstrap
// fallbacks: wiki positioning §3. Both reindex triggers, and every reindex, run
// through reindexPositionsInScope: wiki positioning §6.
// resolvePlacedPosition — a placement's position, by its side or else the append;
// anchorRefusal — whether a named anchor can place a write (wiki positioning §2);
// withReindexDisclosure — a write's response body with the reindex it triggered
// (wiki positioning §7).
// Also home to nextPosition: simple append-at-end math for workphases/boards/columns
// (non-nullable fields, no anchor/reindex needed).

import { eq, gt, lt, asc, desc, and, isNotNull, type SQL } from 'drizzle-orm';
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core';
import { db, type Tx } from '../db/index.js';
import { coarsestFit } from './coarsestFit.js';
import type { Placement, Side } from '../domain/positioning.js';
export type { Side } from '../domain/positioning.js';

const MAX_REINDEX_TRIES = 1; // Reindexing should always allow for a new position to be placed. If it doesn't then something else went wrong that retries shouldn't fix
const SOFT_MAX_POSITION = 1000; // A candidate below this soft max never reindexes; at or above it, the row count is also checked
const MAX_OVER_POSITION = 100; // A candidate at or above SOFT_MAX_POSITION also has to reach (rows + MAX_OVER_POSITION) to reindex, so the trigger is max(SOFT_MAX_POSITION, rows + MAX_OVER_POSITION): the row count raises it only above 900 rows

// Table Generic that defines a minimum structure for a table that can be ordered by 'position'
export type PositionedTable = SQLiteTable & {
  id: SQLiteColumn;
  position: SQLiteColumn;
  createdAt: SQLiteColumn;
};

// One renumbered row from a reindex — `{id, position}` and nothing more: a reindex changes
// only positions (wiki positioning §6, §7).
export type ReindexedPosition = { id: string; position: number };

// Used to bundle the query context so functions have fewer params to handoff
type PositionQueryContext = {
  table: PositionedTable;
  scopeWhere: SQL;
  tx: Tx;
  // Where a reindex reports the rows it renumbered. Optional: the item and project
  // writes pass one, to disclose the reindex in their response.
  reindexed?: ReindexedPosition[];
};

/**
 * finds a postion as it relates to an anchor
 *
 * @param table - the table that defines what type of list we're ordering (items, projects, etc)
 * @param scopeWhere - the SQL that scopes the list appropriately (position relative to fellow siblings, postion relative to all items in project, etc)
 * @param tx - the transaction handler
 * @param side - whether the new id will be placed immediately 'before' or 'after' the anchor. if anchorId is null then side functions as "before all" or "after all"
 * @param anchorId - nullable. the targetId that the new id will be placed alongside
 * @param reindexed - optional collector; if a reindex fires, every renumbered `{id, position}` is pushed here so the caller can disclose it (wiki positioning §7)

 * @returns number value of the position
 */
export function resolvePositionByAnchorAndSide(
  table: PositionedTable,
  scopeWhere: SQL,
  tx: Tx,
  side: Side,
  anchorId?: string,
  reindexed?: ReindexedPosition[],
): number {
  const context: PositionQueryContext = { table, scopeWhere, tx, reindexed };

  if (anchorId) {
    if (side === 'before') return resolveBeforeTarget(anchorId, context);
    if (side === 'after') return resolveAfterTarget(anchorId, context);
  } else {
    if (side === 'before') return resolvePrependAsFirst(context);
    if (side === 'after') return resolveAppendAsLast(context);
  }

  throw new Error(`positionResolver: failed to parse anchor + side`);
}

// Kept as its own named export rather than folded away: a caller of it puts an
// entry at the end and has no anchor/side to express (an item or project create, or a
// scope change, that names no placement), so spelling it as `resolvePositionByAnchorAndSide(table,
// scope, tx, 'after')` would read as if a side/anchor choice were actually being made.
export function resolveAppendPosition(
  table: PositionedTable,
  scopeWhere: SQL,
  tx: Tx,
  reindexed?: ReindexedPosition[],
): number {
  const context: PositionQueryContext = { table, scopeWhere, tx, reindexed };
  return resolveAppendAsLast(context);
}

// The position a placement gives an entry of `scopeWhere`: by its side, beside the anchor or, with none,
// at the start or end; with no side, after the scope's true last (wiki positioning §2, §3).
export function resolvePlacedPosition(
  table: PositionedTable,
  scopeWhere: SQL,
  tx: Tx,
  placement: Placement,
  reindexed?: ReindexedPosition[],
): number {
  if (placement.side === undefined) return resolveAppendPosition(table, scopeWhere, tx, reindexed);
  return resolvePositionByAnchorAndSide(table, scopeWhere, tx, placement.side, placement.anchorId, reindexed);
}

export type AnchorRefusal = 'self' | 'missing' | 'outside-scope' | 'no-position';

// Why `anchorId` can't place `subjectId` in the scope `scopeWhere` describes, or null when it
// can (wiki positioning §2). The checks run in the order of `AnchorRefusal`'s members, and
// `scopeWhere` is the predicate the resolver itself queries, so a write is refused for exactly
// the anchors the resolution would fail to find. Pass the scope the subject ends up in, which
// differs from its current one when the same write changes it. The subject is no neighbor of
// itself: a scope that leaves it out, as the resolver's does, never holds it, so 'self' is told
// apart before that is asked. A create's subject has no row yet, so it passes none.
export function anchorRefusal(
  table: PositionedTable,
  scopeWhere: SQL,
  anchorId: string,
  subjectId: string | undefined,
  tx?: Tx,
): AnchorRefusal | null {
  if (anchorId === subjectId) return 'self';
  const e = tx ?? db;
  const anchor = e.select({ position: table.position }).from(table).where(eq(table.id, anchorId)).get() as
    { position: number | null } | undefined;
  if (!anchor) return 'missing';
  const inScope = e
    .select({ id: table.id })
    .from(table)
    .where(and(scopeWhere, eq(table.id, anchorId)))
    .get();
  if (!inScope) return 'outside-scope';
  return anchor.position === null ? 'no-position' : null;
}

// A write's response body: the written row, plus the renumbered `{id, position}` pairs when a
// reindex fired, the row's own pair appended so a caller applies every pair (wiki positioning
// §7). The row itself when none fired, so the common case adds nothing. A row with no position
// has no pair of its own to add.
export function withReindexDisclosure<T extends { id: string; position: number | null }>(
  row: T,
  reindexed: ReindexedPosition[],
): T | (T & { reindexed: ReindexedPosition[] }) {
  if (reindexed.length === 0) return row;
  const own = row.position === null ? [] : [{ id: row.id, position: row.position }];
  return { ...row, reindexed: [...reindexed, ...own] };
}

function getTargetPosition(targetId: string, context: PositionQueryContext): number {
  const { table, scopeWhere, tx } = context;
  const row = tx
    .select({ position: table.position })
    .from(table)
    .where(and(scopeWhere, eq(table.id, targetId)))
    .get() as { position: number | null } | undefined;
  if (row === undefined) {
    throw new Error(`positionResolver: could not find id ${targetId} at table ${table} within scope ${scopeWhere}`);
  } else if (!row?.position) {
    throw new Error(`positionResolver: id ${targetId} at table ${table} does not have a position`);
  }
  return row.position;
}

function getLastPositionInScope(context: PositionQueryContext): number | null {
  const { table, scopeWhere, tx } = context;
  // isNotNull guard: a scope can legitimately contain rows with a null position (a Free item
  // of a project that has only just come to use a workflow), and SQLite sorts NULLs first in
  // ASC / last in DESC — so a real position always outranks a null one here *unless every
  // row in scope happens to be null*, in which case an unguarded DESC query would
  // return a null-positioned row instead of falling through to the "no rows"
  // case below.
  const row = tx
    .select({ position: table.position })
    .from(table)
    .where(and(scopeWhere, isNotNull(table.position)))
    .orderBy(desc(table.position))
    .limit(1)
    .get() as { position: number | null } | undefined;
  if (row === undefined) {
    return null;
  } else if (!row?.position) {
    throw new Error(`positionResolver: a row was found with no position. (this shouldn't happen)`);
  }
  return row.position;
}

function getFirstIdInScope(context: PositionQueryContext): string | null {
  const { table, scopeWhere, tx } = context;
  // Same isNotNull guard as getLastPositionInScope above, mirrored for ASC.
  const row = tx
    .select({ id: table.id })
    .from(table)
    .where(and(scopeWhere, isNotNull(table.position)))
    .orderBy(asc(table.position))
    .limit(1)
    .get() as { id: string | null } | undefined;
  if (row === undefined) {
    return null;
  } else if (!row?.id) {
    throw new Error(`positionResolver: a row was found with no id. (this shouldn't happen)`);
  }
  return row.id;
}

function resolveAfterTarget(prevId: string, context: PositionQueryContext): number {
  const { table, scopeWhere, tx } = context;
  const prevPosition = getTargetPosition(prevId, context);

  const nextRow = tx
    .select({ position: table.position })
    .from(table)
    .where(and(scopeWhere, gt(table.position, prevPosition)))
    .orderBy(asc(table.position))
    .limit(1)
    .get() as { position: number | null } | undefined;

  if (nextRow === undefined) return resolveAppendAsLast(context, prevPosition);

  const resolveBounds = () => {
    const prev = getTargetPosition(prevId, context);
    const next = tx
      .select({ position: table.position })
      .from(table)
      .where(and(scopeWhere, gt(table.position, prev)))
      .orderBy(asc(table.position))
      .limit(1)
      .get() as { position: number | null } | undefined;
    if (next === undefined) {
      throw new Error(
        `positionResolver: expected a next neighbor after reindex but found none (this shouldn't happen)`,
      );
    }
    return { prev, next: next.position! };
  };

  return fitOrReindexAndRetry(resolveBounds, context);
}

function resolveBeforeTarget(nextId: string, context: PositionQueryContext): number {
  const { table, scopeWhere, tx } = context;

  const resolveBounds = () => {
    const nextPos = getTargetPosition(nextId, context);
    const prev = tx
      .select({ position: table.position })
      .from(table)
      .where(and(scopeWhere, lt(table.position, nextPos)))
      .orderBy(desc(table.position))
      .limit(1)
      .get() as { position: number | null } | undefined;
    return { prev: prev?.position ?? 0.0, next: nextPos };
  };
  return fitOrReindexAndRetry(resolveBounds, context);
}

function resolveAppendAsLast(context: PositionQueryContext, lastPosition?: number): number {
  lastPosition = lastPosition ?? getLastPositionInScope(context) ?? 0.0;
  return appendOrReindexAndRetry(lastPosition, context);
}

function resolvePrependAsFirst(context: PositionQueryContext): number {
  const firstId = getFirstIdInScope(context);
  if (!firstId) {
    return resolveAppendAsLast(context, 0.0);
  }
  return resolveBeforeTarget(firstId, context);
}

function fitOrReindexAndRetry(
  resolveBounds: () => { prev: number; next: number },
  context: PositionQueryContext,
  retryCount: number = 0,
): number {
  const { prev, next } = resolveBounds();
  const fit = coarsestFit(prev, next);
  if (fit !== null) return fit;

  if (retryCount >= MAX_REINDEX_TRIES) {
    throw new Error('positionResolver: precision exhausted even after a reindex - this should not happen');
  }
  reindexPositionsInScope(context);
  return fitOrReindexAndRetry(resolveBounds, context, retryCount + 1);
}

function appendOrReindexAndRetry(lastPosition: number, context: PositionQueryContext, retryCount: number = 0): number {
  const candidate = Math.round(lastPosition + 1.0);
  if (exceedsMagnitudeThreshold(candidate, context)) {
    if (retryCount >= MAX_REINDEX_TRIES) {
      throw new Error(
        'positionResolver: new position exceeded threshold even after a reindex - this should not happen',
      );
    }
    reindexPositionsInScope(context);
    const newLast = getLastPositionInScope(context);
    if (!newLast) {
      throw new Error(`positionResolver: last position was ${newLast} after a reindex - this should not happen`);
    }
    return appendOrReindexAndRetry(newLast, context, retryCount + 1);
  }
  return candidate;
}

function reindexPositionsInScope(queryContext: PositionQueryContext): void {
  const { table, scopeWhere, tx, reindexed } = queryContext;
  const rows = tx
    .select({ id: table.id, position: table.position, createdAt: table.createdAt })
    .from(table)
    .where(and(scopeWhere, isNotNull(table.position)))
    .orderBy(asc(table.position), asc(table.createdAt))
    .all() as { id: string; position: number | null; createdAt: number }[];

  // Only the position: a renumbered row keeps its order and its data, so its `updatedAt` stays
  // (wiki positioning §6).
  rows.forEach((row, index) => {
    const position = index + 1;
    tx.update(table).set({ position }).where(eq(table.id, row.id)).run();
    reindexed?.push({ id: row.id, position });
  });
}

function exceedsMagnitudeThreshold(candidate: number, context: PositionQueryContext): boolean {
  if (candidate >= SOFT_MAX_POSITION) {
    const { table, scopeWhere, tx } = context;
    const rows = tx.select({ id: table.id }).from(table).where(scopeWhere).all().length;
    if (candidate >= rows + MAX_OVER_POSITION) {
      return true;
    }
  }
  return false;
}

// "Append at end" position math — max(existing positions) + 1.0, with an
// empty-list base case of 1.0. A null position counts as 0 for the max.

export function nextPosition(rows: { position: number | null }[]): number {
  if (rows.length === 0) return 1.0;
  return Math.max(...rows.map(r => r.position ?? 0)) + 1.0;
}
