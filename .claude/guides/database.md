# Database

The rules for judging code that reads or writes through Drizzle: queries and writes under `server/src/`, `server/src/db/schema.ts`, and the migrations in `server/drizzle/`. SQLite through better-sqlite3, with `PRAGMA foreign_keys = ON`. How a table or a relationship is designed is `server/src/db/AGENTS.md`'s. Each rule's labeled lines say what each tier does with it (`.claude/guides/documentation-standards.md`, "Domain guides").

**A multi-step write runs in one `db.transaction()`.** A sequence that a failure partway through would leave half-written, such as a delete with its cascade, a move with its reindex, or a create with its related rows, never runs as separate `.run()` calls. A refusal inside a transaction doesn't undo a write before it, since the transaction commits when its callback returns. So every check runs before the transaction opens (`.claude/guides/routes-and-errors.md`, "Refusing a request").
- **Write:** wrap the sequence. A helper that may join a caller's transaction takes `tx?` (`server/AGENTS.md`).
- **Review:** a write the diff adds outside the transaction its siblings run in, or a check placed after a write.
- **Audit (correctness):** a multi-step mutation outside a transaction. A read that decides a later write in the same operation (read-modify-write, as in reposition logic) belongs inside it too; at this single-user scale, its absence is Watch List.

**A set is fetched with one query, not one per row.** A loop that queries once per iteration, such as fetching each child's data on its own, becomes one `WHERE … IN (…)`, a join, or Drizzle's relational query API.
- **Write:** batch the fetch.
- **Audit (correctness):** a query inside a loop over rows, or nested relations fetched by repeated round trips.

**A query shape that repeats becomes a shared helper** in `lib/`: the same `where`/`join` shape in two or more handlers, such as "fetch the item and check its project". An existence check is `getOrNotFound.ts::getByIdOrNotFound` for a path id, or `existsById` for a body reference (`server/AGENTS.md`).
- **Write:** read the `lib/` module headers for a helper before writing a query shape again.
- **Audit (duplication):** a query shape or an existence check repeated across handlers.

**A delete or a reparent walks the whole tree.** `projects.parentId` is a real FK that doesn't cascade, and `items.parentId` is a soft reference SQLite never checks (`server/src/db/AGENTS.md`). So the app walks both trees, and nothing relies on SQLite refusing an `items.parentId` write that orphans an item.
- **Write:** walk every descendant level, not one level of children, deepest first for a project's delete.
- **Audit (correctness):** a walk that stops at one level, or code that counts on SQLite rejecting an orphaning `items.parentId` write.

**Every schema change has its generated migration, and an applied migration is never hand-edited** (`server/src/db/AGENTS.md`). A nullable column added for a migration period has a plan to become `NOT NULL` once it's backfilled, or a stated reason it stays nullable.
- **Write:** generate the migration, and never edit one that's applied.
- **Audit (drift):** a schema change with no migration, a diff that edits an applied migration, or a migration-period nullable column with neither a plan nor a reason.
