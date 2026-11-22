// validateReorder/applyReorderEntries — the shared PATCH /reorder implementation for
// workphases and columns.

import { eq, inArray } from 'drizzle-orm';
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core';
import { db, type Tx } from '../db/index.js';
import { parseReorderOrders } from '../schemas/common.js';

interface ReorderEntry {
  id: string;
  position: number;
}

type ReorderableTable = SQLiteTable & { id: SQLiteColumn; position: SQLiteColumn };

export type ReorderValidation =
  { ok: true; entries: ReorderEntry[] } | { ok: false; status: number; body: { error: string; missingIds?: string[] } };

// Shared validation step for the two `PATCH /reorder` endpoints (workphases,
// columns). Reads the list's shape through `schemas/common.ts::parseReorderOrders`, and checks that
// every id exists, a 400 for each that names no row since the ids are in the body, not the path
// (wiki api-standards §2.4) — against plain `db`, deliberately *not* a transaction.
//
// A db.transaction callback in better-sqlite3 only rolls back on *throw*,
// so a bail-out after a write had already run would still commit it.
// Validating *before* the transaction opens keeps every bail-out outside it.
// None of these routes' reorder transactions insert or delete rows, only
// update existing ones' `position`, so an id's existence here can't change
// between this call and the transaction that applies it (single-threaded,
// synchronous better-sqlite3 — nothing else can interleave a write in
// between).
export function validateReorder(table: ReorderableTable, orders: unknown, entityLabel: string): ReorderValidation {
  const parsed = parseReorderOrders(orders, entityLabel);
  if ('error' in parsed) return { ok: false, status: 400, body: { error: parsed.error } };

  const entries: ReorderEntry[] = parsed.entries;
  const existingIds = new Set(
    db
      .select({ id: table.id })
      .from(table)
      .where(
        inArray(
          table.id,
          entries.map(o => o.id),
        ),
      )
      .all()
      .map(r => r.id),
  );
  const missingIds = entries.map(o => o.id).filter(id => !existingIds.has(id));
  if (missingIds.length > 0) {
    return { ok: false, status: 400, body: { error: `One or more ${entityLabel}s not found`, missingIds } };
  }

  return { ok: true, entries };
}

// Applies already-validated entries inside the caller's transaction — call
// only after validateReorder returns `{ ok: true }`.
export function applyReorderEntries(table: ReorderableTable, entries: ReorderEntry[], tx: Tx): void {
  for (const { id, position } of entries) {
    tx.update(table).set({ position }).where(eq(table.id, id)).run();
  }
}
