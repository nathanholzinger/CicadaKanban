# STAT-8 — Completion

**Next ID:** STAT-8.6

**The setup,** for the cases that name it: project `P1` using workflow `WF`, with workphases `Todo` and `Doing`. An item's `completedAt` is the time of the write that made it Done.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-8.1 | A write that makes an item Done sets its `completedAt` | P0 | Automated |
| STAT-8.2 | A write that takes an item out of Done clears its `completedAt` | P0 | Automated |
| STAT-8.3 | A write that leaves an item Done keeps its `completedAt` | P1 | Automated |
| STAT-8.4 | An Attached item's `completedAt` follows its own status | P0 | Automated |
| STAT-8.5 | Attaching or detaching an item, and a change to its parent's status, leave its `completedAt` alone | P0 | Automated |

---

## STAT-8.1 — A write that makes an item Done sets its `completedAt`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §6

*Given* the setup, *when* a create makes a Free item in `P1` with `status: done`, *then* its `completedAt` is set to the time of that write. *When* an edit makes Free Active item `X` Done, and a move makes Free Backlog item `Z` Done, *then* each one's `completedAt` is set to the time of its write. *When* a move names `status: done` for an item in a workphase, as a drop on a Done column does, *then* the same holds.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusCompletion.spec.ts`

## STAT-8.2 — A write that takes an item out of Done clears its `completedAt`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §6

*Given* the setup, and Free Done item `Y` with `completedAt` set, *when* a write names `status: active` for `Y`, *then* its `completedAt` is null. *Starting again with another Done item, when* a write names `status: backlog`, *then* its `completedAt` is null. *And when* a write names a workphase for a Done item, making it Active there ([STAT-5.1](stat-5-an-edit-or-a-move.md)), *then* its `completedAt` is null.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusCompletion.spec.ts`

## STAT-8.3 — A write that leaves an item Done keeps its `completedAt`

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §6

*Given* the setup, and Free Done item `Y` with `completedAt` `t`, *when* its title is edited, *then* `completedAt` is still `t`. *When* a write names `status: done` for it again, *then* `completedAt` is still `t`: it isn't reset to the time of that write. *When* a write reparents it and leaves it Free, *then* it is still `t`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusCompletion.spec.ts`

## STAT-8.4 — An Attached item's `completedAt` follows its own status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §6

*Given* the setup, Free Active item `P`, and `C`, attached to `P`, *when* `C`'s status is set to `done`, *then* `C` has a `completedAt`. *When* `C` is then detached, *then* it is still Done, and its `completedAt` is unchanged. *When* `C`'s status is then set to `active`, *then* its `completedAt` is cleared. *When* an item is created attached to `P` with `status: done`, *then* it has a `completedAt` from the time of the create.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusCompletion.spec.ts`

## STAT-8.5 — Attaching or detaching an item, and a change to its parent's status, leave its `completedAt` alone

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §6, wiki item-status §4.5

*Given* the setup, Free Done item `X` with `completedAt` `t`, and Free Active item `P`, *when* `X` is attached to `P`, *then* it is Done, with `completedAt` `t`, no workphase, and a position among `P`'s attached children (`positionScope` `"attached-siblings"`). *When* `P` is set to `done` and then to `active`, *then* `X`'s `completedAt` is still `t`. *When* `X` is detached, *then* it is still `t`. *Given* Free Active item `W` attached to Free Done item `Q`, *then* `W` reads Done by derivation, and its `completedAt` is null.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusCompletion.spec.ts`
