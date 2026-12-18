# STAT-3 — The status field, and what an edit and a move take

**Next ID:** STAT-3.9

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`. In `P1`, `X` is a Free Active item in `Doing` at position `p`.

A refusal here is a 400 that writes nothing: no item is created, and no row, activity entry, notification or position changes.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-3.1 | A create, an edit and a move each accept `backlog`, `active` and `done` | P0 | Automated |
| STAT-3.2 | A status that isn't one of the three values is refused | P0 | Automated |
| STAT-3.3 | A status of another type, or `null`, is refused and isn't read as left out | P0 | Automated |
| STAT-3.4 | An edit or a move that leaves the status out keeps it | P0 | Automated |
| STAT-3.5 | An edit that names none of parent, attachment, status and workphase changes only descriptive values | P1 | Automated |
| STAT-3.6 | An edit that names any of the four is applied as a move that names them is: all or nothing | P1 | Automated |
| STAT-3.7 | A move that names only a status is valid | P0 | Automated |
| STAT-3.8 | Every answer that returns an item carries its `status` and its `effectiveStatus` | P0 | Automated |

---

## STAT-3.1 — A create, an edit and a move each accept `backlog`, `active` and `done`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.1

*Given* the setup, *when* a create in `P1` names `status` `backlog`, then `active`, then `done`, with no workphase, *then* each is accepted with a 201, and the new item's `status` is the value named. *When* an edit of `X` names each of the three in turn, and then a move of `X` names each in turn, *then* each is accepted with a 200, and `X` reads the status named after each write.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.2 — A status that isn't one of the three values is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.1, wiki api-standards §2.5

*Given* the setup, *when* a create in `P1`, an edit of `X` and a move of `X` each name `status` as `"Done"`, `"DONE"`, `"complete"`, `""` or `" done"`, *then* each is refused with a 400 whose `error` names `status` and the three values it takes, and nothing is written. No item is created, and `X` is exactly as before.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.3 — A status of another type, or `null`, is refused and isn't read as left out

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.1, wiki api-standards §2.2

*Given* the setup, *when* a create in `P1`, an edit of `X` and a move of `X` each name `status` as `7`, `true`, `{}`, `["done"]` or `null`, *then* each is refused with a 400 whose `error` is `status must be a string`, and nothing is written. No item is created, and `X` is exactly as before. The `null` isn't read as a status left out: a create with `status: null` makes no Backlog item, and an edit or a move with it doesn't keep `X`'s status as if the field were absent.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.4 — An edit or a move that leaves the status out keeps it

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.1

*Given* the setup, Free Backlog item `Z` at position `q`, Free Done item `Y` with `completedAt` `t`, and `X`, *when* each is edited with a new title only, *then* its `status` is as it was, and `X` is still in `Doing`, `Z` has no workphase, and `Y` still has `completedAt` `t`. *When* a move names only an anchor and a side for `X`, and then for `Z`, *then* each keeps its status, and `X` is still in `Doing`. *When* a move names only a new parent for `Y`, leaving it Free, *then* `Y` is still Done.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.5 — An edit that names none of parent, attachment, status and workphase changes only descriptive values

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §3.2

*Given* the setup, `X`, Free Done item `Y`, and `S`, attached to `X`, *when* each is edited with a title, a description and an assignment, *then* each is accepted, and only those values change. Its `status`, workphase, parent, attachment flag, `position` and `completedAt` are as they were, and no hierarchy, status or workphase entry is recorded in its activity.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.6 — An edit that names any of the four is applied as a move that names them is: all or nothing

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §3.2, wiki item-attachment §6

*Given* the setup, Free Done item `Y`, and Free Done item `Q` with a detached child `Q1`, *when* an edit of `Q` names `status: active` and `parentId` `Q1`, a descendant of `Q`, *then* it is refused with a 400, as a move naming the same would be, and `Q` is still Done, with the same parent. *When* an edit of `Y` names `status: backlog` and `workphaseId` `Doing`, *then* it is refused with a 400, and `Y` is still Done. *When* an edit of `Y` names `status: active` and a legal `parentId`, *then* it is accepted, and `Y` is Active with the new parent in the one change.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.7 — A move that names only a status is valid

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.2, wiki item-positioning §2.2

*Given* the setup, *when* a move names only `status: backlog` for `X`, *then* it is accepted with a 200, and `X` is Backlog, with no workphase and position `p`. *When* a move then names only `status: done`, *then* `X` is Done, with `completedAt` set and no position. A move that names none of a workphase, a parent, the attachment flag, a status and a placement is [TC-2.55](../item-positioning/part-2-anchor-resolution.md)'s.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.8 — Every answer that returns an item carries its `status` and its `effectiveStatus`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.3, wiki item-status §5

*Given* the setup, with `X` Free and Active, and `C`, attached to `X`, whose own status is `backlog`, *when* a create answers 201, an edit answers 200 and a move answers 200, *then* each answer carries `status` and `effectiveStatus`. *When* `GET /api/items/:id` reads `X`, and then `C`, *then* each carries both, and `C`'s `status` is `backlog` with `effectiveStatus` `active`. `X`'s detail and its children, the board's items and `GET /api/workflows/:id/items` each carry both on every item they return, and an item returned without its ancestors still carries its `effectiveStatus`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`
