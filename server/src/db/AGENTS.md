# Database — Working Notes

How a table or a relationship is designed. `schema.ts` is the source of truth for columns and
types; root `AGENTS.md` holds the data model's shape.

**Every schema change lands with its migration:** generate it with `npm run db:generate` and
apply it with `npm run db:migrate`, in `server/`. A migration is never hand-edited once it's
applied.

- **The generator diffs against the newest snapshot in `drizzle/meta/`.** Migrations 0001–0010 have
  no snapshots of their own, so `0011_snapshot.json` stands in for the schema they left, and each
  generated migration adds its own. A data backfill is appended to the generated file before it's
  applied, as `0012_item_status.sql` does. A change to data alone has no diff, so
  `npm run db:generate -- --custom --name=<name>` writes it an empty file and a snapshot equal to
  the last, as `0013_done_items_hold_no_position.sql` has.
- **A rename needs a terminal.** `db:generate` stops to ask whether a column or table was renamed
  or is new, and can't be answered from a script.

## The database owns referential integrity, the app owns behavior

- **The database** declares referential integrity with FK on-delete actions (`ON DELETE
  CASCADE` for a true dependent, `ON DELETE SET NULL` for an entity that outlives the
  reference) plus `NOT NULL` and `UNIQUE`. It holds whatever the code path: Express, MCP,
  scripts or Drizzle Studio.
- **The app** owns behavior: policy decisions (reparent or delete), side effects (activity
  logging), rich validation and messages, and orchestration.
- **Which side a rule goes on:** pure referential cleanup goes to the database; anything with
  a decision, a side effect or a user-facing message goes to the app.
- `notifications.workflowId` has no on-delete action on purpose: the notifications rework in
  the roadmap's Dashboard, Navigation & Notifications epic replaces that table.

## Four tools, matched to what a relationship means

1. **`ON DELETE CASCADE`:** a true dependent, meaningless without its parent: `item_labels`,
   `activity_log`, `notifications` by item, `attachments`, `chat_threads` and
   `chat_messages`. Boards, columns and workphases are dependents too, deleted by hand-rolled
   cascades (`server/AGENTS.md`).
2. **`ON DELETE SET NULL`:** a first-class entity that outlives the reference:
   `items.workphaseId`, `items.type`, `items.agentId`. `items.projectId` is due to join them
   once a surface shows an item with no project; until then a project's delete removes its
   items.
3. **Snapshot at write:** a historical fact, whose value must survive its source's deletion,
   such as an event's actor or a chat message's author.
4. **App policy:** decisions and side effects, such as the `parentId` subtree delete,
   activity logging and validation.

## An entity outlives everything it references

None of an item's outbound references may delete or block the item; each degrades to null or
stays soft.
- **`items.parentId` is a soft reference** (no `.references()`), walked in app code. SQLite
  neither refuses a write that orphans an item nor cascades. Deleting a subtree is a
  deliberate hard delete behind an "are you sure", not orphaning.
- **`projects.parentId` is a real FK with no on-delete action,** declared through an
  `AnySQLiteColumn` callback. SQLite refuses a parent that doesn't exist, and refuses to
  delete a project that still has children, so a project's delete removes its descendants
  first, deepest first.
- **`items.workphaseId` is a tolerated reference:** a foreign key that nulls on delete. An
  item's workphase is view state, and its home is its project. Deleting a workphase or a
  workflow never deletes or blocks items. A misaligned workphase is computed at read time,
  never stored, so it heals if the configuration reverts. Boards read items by project, not
  by workphase, so an item with a null or misaligned workphase stays visible.

## Assignment vs authorship

The same column type (`→ agents.id`) gets opposite treatment, depending on whether the
relationship is current or historical:
- **Assignment** ("who is responsible now") → `SET NULL`. Deleting an agent unassigns its
  items (`items.agentId`).
- **Authorship** ("who did this") → a snapshot. `chatThreads.agentId` is `SET NULL` for now,
  which keeps agents deletable while chat has no UI; the lasting fix snapshots the author, so
  attribution survives the agent's deletion.

## An inline FK column or a link table

Default a to-one relationship to an inline FK column. Promote it to a link table only when:
1. its cardinality is, or becomes, to-many;
2. the relationship carries data of its own;
3. its history is needed; or
4. it's a peripheral, cross-cutting association (tags, watchers) rather than part of the
   entity's identity.

Identity is inline; association is a link table. Don't decide on performance at this
single-user SQLite scale. A later promotion is a mechanical migration, so lean inline now.

**Watch:** `items.agentId` with `assigneeType` is a small current-assignee. If assignment
grows to several assignees, or gains attributes such as when and by whom, promote it to an
`assignments` link table.
