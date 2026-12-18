# STAT-5 — An edit or a move that names a workphase or a status

**Next ID:** STAT-5.10

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`. In `P1`, `A` is a Free Active item in `Todo` at position `1.0`, `B` is a Free Backlog item at `2.0`, `D` is a Free Done item with `completedAt` `t` and no position, and `C` is a Free Active item in `Todo` at `3.0`.

Each case holds for both kinds of write: an edit (`PUT /api/items/:id`) and a move (`PATCH /api/items/:id/move`) that names the same values give the same outcome, and both are part of the case unless it names one kind. A refusal here is a 400 that writes nothing: no row, activity entry, notification or position changes.

What a write that leaves an item Attached may name is [ATT-9.14](../item-attachment/att-9-workphase-a-write-leaves.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-5.1 | A write that names a workphase makes the item Active in it, whatever status it held | P0 | Automated |
| STAT-5.2 | A write that names a workphase and `backlog` or `done` is refused | P0 | Automated |
| STAT-5.3 | A write that names `workphaseId: null` and no status clears the workphase and keeps the status | P1 | Automated |
| STAT-5.4 | A write that names `active` and `workphaseId: null` leaves the item Active with no workphase | P1 | Automated |
| STAT-5.5 | A write that names `backlog` or `done` and `workphaseId: null` makes the item that status with no workphase | P2 | Automated |
| STAT-5.6 | A move that names an anchor for an item left with no place in an order is refused | P0 | Automated |
| STAT-5.7 | An Attached item made Done can still be placed among its siblings | P2 | Automated |
| STAT-5.8 | A write that detaches an item and names a workphase leaves a Free item, so the table applies | P1 | Automated |
| STAT-5.9 | A move that names a side alone for an item left with no place in an order is refused | P0 | Automated |

---

## STAT-5.1 — A write that names a workphase makes the item Active in it, whatever status it held

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.2

*Given* the setup, *when* a write names `workphaseId` `Review` for `B`, then for `D`, and then for `A`, each with no status, *then* each is accepted with a 200, and each item is Active in `Review`. `D`'s `completedAt` is null. `B` and `A` keep their positions, `2.0` and `1.0`, and `D` takes a position by the append fallback, `4` ([TC-6.17](../item-positioning/part-6-active-done-split.md)). *When* the same write also names `status: active`, *then* the outcome is the same.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.2 — A write that names a workphase and `backlog` or `done` is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki api-standards §2.3a, wiki api-standards §2.5

*Given* the setup, with `Review` set to raise notifications, *when* a write names `workphaseId` `Review` with `status: backlog` for `B`, `D` and `A` in turn, and then with `status: done` for each, *then* each is refused with a 400, and nothing is written. The `error` names both fields and says a workphase applies only to an Active item, in words the case leaves open. `B` is still Backlog at `2.0`, `D` is still Done with `completedAt` `t`, `A` is still Active in `Todo` at `1.0`, and no notification is raised.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.3 — A write that names `workphaseId: null` and no status clears the workphase and keeps the status

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki row-references §2

*Given* the setup, *when* a write names `workphaseId: null` and no status for `A`, *then* `A` is Active with no workphase, and a board of `WF` lists it in Unsorted's `invalidItems`. *When* the same write is made for `B` and for `D`, *then* `B` is still Backlog with no workphase, and `D` is still Done with `completedAt` `t`: a `null` names no workphase, and it doesn't make either item Active.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.4 — A write that names `active` and `workphaseId: null` leaves the item Active with no workphase

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki item-status §4.3

*Given* the setup, *when* a write names `status: active` and `workphaseId: null` for `D`, *then* `D` is Active with no workphase, its `completedAt` is null, and a board of `WF` lists it in Unsorted's `invalidItems`. *When* the same write is made for `B`, *then* `B` is Active with no workphase, listed there too. *When* a write names only `status: active` for `D` or `B`, instead, *then* the item is Active in `Todo`, the first workphase ([STAT-6.1](stat-6-entering-and-leaving-active.md)).

**Automation test:** `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.5 — A write that names `backlog` or `done` and `workphaseId: null` makes the item that status with no workphase

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §4.2

*Given* the setup, *when* a write names `status: backlog` and `workphaseId: null` for `A`, *then* `A` is Backlog with no workphase. *When* a write names `status: done` and `workphaseId: null` for `C`, *then* `C` is Done with no workphase, `completedAt` set and no position.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.6 — A move that names an anchor for an item left with no place in an order is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki item-positioning §2.1, wiki api-standards §2.3a

*Given* the setup, item `N` with no project, Free Active item `M` in project `P0`, which uses no workflow, and `A`, *when* a move names `status: done` and `{anchorId: C, side: after}` for `A`, *then* it is refused with a 400, and `A` is still Active in `Todo` at `1.0`, with `completedAt` null. *When* a move names `{anchorId: C, side: after}` for `D`, leaving it Done, *then* it is refused the same way, and `D` is unchanged. *When* a move names an anchor for `N`, or for `M`, *then* each is refused with a 400, and nothing is written. *When* a move names `parentId` of an item in `P0` and an anchor for `B`, leaving it Free, *then* it is refused, and `B` is unchanged.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.7 — An Attached item made Done can still be placed among its siblings

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki item-positioning §2.1, wiki item-positioning §6

*Given* the setup, and `A` with attached children `S1` at `1.0`, `S2` at `2.0` and `X` at `3.0`, *when* a move names `status: done` and `{anchorId: S1, side: after}` for `X`, *then* it is accepted with a 200, and `X` is Done with `completedAt` set, at position `1.5`, and its `positionScope` is still `"attached-siblings"`. The refusal of an anchor for an item that ends Done is a Free item's ([STAT-5.6](stat-5-an-edit-or-a-move.md)): an Attached item is never refused for it.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.8 — A write that detaches an item and names a workphase leaves a Free item, so the table applies

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki item-attachment §2a

*Given* the setup, and Stub `X` attached to `A`, *when* a write detaches `X` and names `workphaseId` `Review`, *then* it is accepted, and `X` is Free, Active in `Review`. *Given* `X` attached again, *when* a write detaches it and names `Review` with `status: backlog`, *then* it is refused with a 400, and `X` is still attached to `A`, with its status as it was.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts`

## STAT-5.9 — A move that names a side alone for an item left with no place in an order is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.2, wiki item-positioning §2.1

*Given* the setup, item `N` with no project, and Free Active item `M` in project `P0`, which uses no workflow, *when* a move names `status: done` and `side: 'after'` alone for `A`, *then* it is refused with a 400, and `A` is still Active in `Todo` at `1.0`, with `completedAt` null. *When* a move names `side: 'before'` alone for `D`, leaving it Done, *then* it is refused the same way, and `D` is unchanged. *When* a move names a side alone for `N`, or for `M`, *then* each is refused with a 400, and nothing is written. *When* a move names `parentId` of an item in `P0` and `side: 'after'` alone for `B`, leaving it Free, *then* it is refused, and `B` is unchanged. *And given* `A`'s attached children `S1` at `1.0` and `X` at `2.0`, *when* a move names `status: done` and `side: 'before'` alone for `X`, *then* it is accepted with a 200, and `X` is Done at `0.5`, first among `A`'s attached children. An anchor in the same writes is [STAT-5.6](stat-5-an-edit-or-a-move.md)'s and [STAT-5.7](stat-5-an-edit-or-a-move.md)'s.

**Automation test:** `server/tests/routes/items.status.test.ts`
