# STAT-3 — The status field, and what an edit and a move take

**Next ID:** STAT-3.21

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`. In `P1`, `X` is a Free Active item in `Doing` at position `p`.

A refusal here is a 400 that writes nothing: no item is created, and no row, activity entry, notification or position changes.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-3.1 | A create, an edit and a move each accept `backlog`, `active` and `done` | P0 | Automated |
| STAT-3.2 | A status that isn't one of the three values is refused | P0 | Automated |
| STAT-3.3 | A status of another type, or `null`, is refused and isn't read as left out | P0 | Automated |
| STAT-3.4 | An edit or a move that leaves the status out keeps it | P0 | Automated |
| STAT-3.6 | An edit that names any of parent, attachment, status and workphase is applied as a move that names them is: all or nothing | P1 | Automated |
| STAT-3.7 | A move that names only a status is valid | P0 | Automated |
| STAT-3.8 | Every answer that returns an item carries its `status` and its `effectiveStatus` | P0 | Automated |
| STAT-3.9 | An edit that names none of parent, attachment, status, workphase and tracking changes only descriptive values | P1 | Automated |
| STAT-3.10 | An edit that names `trackingMode` is checked and applied as a move that names it is: all or nothing | P1 | Automated |
| STAT-3.11 | A move that names only `trackingMode` is valid | P0 | Automated |
| STAT-3.12 | Every answer that returns an item carries its saved `trackingMode` wherever it carries its `status` | P0 | Automated |
| STAT-3.13 | A `trackingMode` that isn't `quick` or `workflow` is refused | P0 | Automated |
| STAT-3.14 | A `trackingMode` of another type, or `null`, is refused and isn't read as left out | P0 | Automated |
| STAT-3.15 | An edit or a move that leaves `trackingMode` out keeps the saved choice | P0 | Automated |
| STAT-3.16 | The MCP tools take the tracking as `tracking_mode` | P2 | Open |
| STAT-3.17 | `quick` with a workphase is refused, and `quick` with `workphaseId: null` is accepted | P0 | Automated |
| STAT-3.18 | `workflow` is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase | P0 | Automated |
| STAT-3.19 | An edit or a move that names `workflow` for an item already saved as Workflow isn't refused where Workflow can't track it | P1 | Automated |
| STAT-3.20 | `workflow` is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase | P0 | Planned, replaces STAT-3.18 |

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

## STAT-3.6 — An edit that names any of parent, attachment, status and workphase is applied as a move that names them is: all or nothing

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §3.2, wiki item-attachment §6

*Given* the setup, Free Done item `Y`, and Free Done item `Q` with a detached child `Q1`, *when* an edit of `Q` names `status: active` and `parentId` `Q1`, a descendant of `Q`, *then* it is refused with a 400, as a move naming the same would be, and `Q` is still Done, with the same parent. *When* an edit of `Y` names `status: backlog` and `workphaseId` `Doing`, *then* it is refused with a 400, and `Y` is still Done. *When* an edit of `Y` names `status: active` and a legal `parentId`, *then* it is accepted, and `Y` is Active with the new parent in the one change. An edit that names `trackingMode` is [STAT-3.10](stat-3-status-field-and-writes.md)'s.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.7 — A move that names only a status is valid

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.2, wiki item-positioning §2.2

*Given* the setup, *when* a move names only `status: backlog` for `X`, *then* it is accepted with a 200, and `X` is Backlog, with no workphase and position `p`. *When* a move then names only `status: done`, *then* `X` is Done, with `completedAt` set and no position. A move that names none of a workphase, a parent, the attachment flag, a status, a tracking and a placement is [TC-2.58](../item-positioning/part-2-anchor-resolution.md)'s.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.8 — Every answer that returns an item carries its `status` and its `effectiveStatus`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.3, wiki item-status §5

*Given* the setup, with `X` Free and Active, and `C`, attached to `X`, whose own status is `backlog`, *when* a create answers 201, an edit answers 200 and a move answers 200, *then* each answer carries `status` and `effectiveStatus`. *When* `GET /api/items/:id` reads `X`, and then `C`, *then* each carries both, and `C`'s `status` is `backlog` with `effectiveStatus` `active`. `X`'s detail and its children, the board's items and `GET /api/workflows/:id/items` each carry both on every item they return, and an item returned without its ancestors still carries its `effectiveStatus`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts`

## STAT-3.9 — An edit that names none of parent, attachment, status, workphase and tracking changes only descriptive values

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §3.2

*Given* the setup, `X`, Free Done item `Y`, and `S`, attached to `X` and saved as Quick, *when* each is edited with a title, a description and an assignment, *then* each is accepted, and only those values change. Its `status`, workphase, parent, attachment flag, `trackingMode`, `position` and `completedAt` are as they were, and no hierarchy, status, workphase or Tracking entry is recorded in its activity.

**Automation test:** `tests/api/itemStatusWrites.spec.ts`, `server/tests/routes/items.status.test.ts`

## STAT-3.10 — An edit that names `trackingMode` is checked and applied as a move that names it is: all or nothing

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §3.2, wiki item-attachment §6

*Given* the setup, with `X` saved as Workflow, and Free Done item `Q`, saved as Workflow, with a detached child `Q1`, *when* an edit of `X` names `trackingMode: quick`, *then* it is accepted, and `X` is what a move naming the same leaves: saved as Quick, Active, with no workphase ([STAT-11.2](stat-11-a-change-of-tracking.md)). *When* an edit of `Q` names `trackingMode: quick` and `parentId` `Q1`, a descendant of `Q`, *then* it is refused with a 400, as a move naming the same would be, and `Q` is still saved as Workflow, with the same parent. *When* an edit of `X` names `trackingMode: quick` and `workphaseId` `Review`, *then* it is refused as the move is ([STAT-3.17](stat-3-status-field-and-writes.md)).

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.11 — A move that names only `trackingMode` is valid

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.2, wiki item-positioning §2.2

*Given* the setup, with `X` saved as Workflow, *when* a move names only `trackingMode: quick` for `X`, *then* it is accepted with a 200, and `X` is saved as Quick. *When* a move then names only `trackingMode: workflow`, *then* it is accepted with a 200, and `X` is saved as Workflow. What each does to `X`'s workphase is [STAT-11.2](stat-11-a-change-of-tracking.md)'s, and a move that names none of the six things a move can change is [TC-2.58](../item-positioning/part-2-anchor-resolution.md)'s.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.12 — Every answer that returns an item carries its saved `trackingMode` wherever it carries its `status`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.3

*Given* the setup, with `X` saved as Workflow, and `C`, attached to `X` and saved as Quick, *when* a create answers 201, an edit answers 200 and a move answers 200, *then* each answer carries `trackingMode`. *When* `GET /api/items/:id` reads `X`, and then `C`, *then* each carries it, `workflow` for `X` and `quick` for `C`. `X`'s detail and its children, the board's items and `GET /api/workflows/:id/items` each carry `trackingMode` on every item they return, a child nested in another item's answer included. Which value each item reads is [STAT-2.2](stat-2-tracking.md)'s.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.13 — A `trackingMode` that isn't `quick` or `workflow` is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.4, wiki api-standards §2.5

*Given* the setup, with `X` saved as Workflow, *when* a create in `P1`, an edit of `X` and a move of `X` each name `trackingMode` as `"Quick"`, `"WORKFLOW"`, `"manual"`, `""` or `" quick"`, *then* each is refused with a 400 whose `error` names `trackingMode` and the two values it takes, and nothing is written. No item is created, and `X` is exactly as before, still saved as Workflow.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.14 — A `trackingMode` of another type, or `null`, is refused and isn't read as left out

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.4, wiki api-standards §2.2

*Given* the setup, with `X` saved as Workflow, *when* a create in `P1`, an edit of `X` and a move of `X` each name `trackingMode` as `7`, `true`, `{}`, `["quick"]` or `null`, *then* each is refused with a 400 whose `error` is `trackingMode must be a string`, and nothing is written. No item is created, and `X` is exactly as before. The `null` isn't read as a field left out: a create with `trackingMode: null` creates no item saved as Workflow, and an edit or a move with it doesn't keep `X`'s choice as if the field were absent.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.15 — An edit or a move that leaves `trackingMode` out keeps the saved choice

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.4, wiki item-status §4.7

*Given* the setup, with `X` saved as Workflow, Free Backlog item `Q` in `P1`, saved as Quick, and `S`, attached to `X` and saved as Quick, *when* `Q` is edited with a new title, then moved with only `status: active`, then with only `status: done`, then with `status: active` and `workphaseId: null`, *then* after each write `Q` is still saved as Quick. *When* `S` is moved among its siblings by an anchor and a side, and then detached, each write naming no tracking, *then* `S` is still saved as Quick. *When* `X` is moved by an anchor and a side, and then made Backlog, *then* it is still saved as Workflow. A write that names a workphase is [STAT-11.1](stat-11-a-change-of-tracking.md)'s.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.16 — The MCP tools take the tracking as `tracking_mode`

**Priority:** P2 · **Status:** Open · **Rule:** wiki item-status §3.4

*Given* the setup, *when* the MCP tool `create_item` makes an item in `P1` with `tracking_mode: quick`, *then* the item is saved as Quick. *When* `update_item` then names `tracking_mode: workflow` for it, *then* it is saved as Workflow, and *when* `move_item` names `tracking_mode: quick`, *then* it is saved as Quick again. The default, the refusals and the filing hold through the tools as through the API, so they're the API's cases.

**Automation test:** —

## STAT-3.17 — `quick` with a workphase is refused, and `quick` with `workphaseId: null` is accepted

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.4, wiki api-standards §2.3a, wiki item-attachment §2a

*Given* the setup, with `Review` set to raise notifications, and `S`, attached to `X`, *when* a create in `P1` names `trackingMode: quick` and `workphaseId` `Review`, with no status and then with `status: active`; an edit and a move of `X` each name `quick` and `Review`; and a detach of `S` names `quick` and `Review`, *then* each is refused with a 400, and nothing is written: no item is created, no notification is raised, and `X` and `S` are exactly as before. The `error` names `trackingMode` and `workphaseId`, and says a workphase applies only to an item tracked by Workflow, in words the case leaves open. *When* a create in `P1` names `quick`, `status: active` and `workphaseId: null`, and a move of `X` names `quick` and `workphaseId: null`, *then* each is accepted, and the item is saved as Quick, Active with no workphase.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.18 — `workflow` is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §3.4, wiki item-status §2.3

*Given* the setup, and in `P1` Free Backlog item `K`, saved as Quick; project `PE`, using workflow `WE`, which has no workphase, holding Free item `E`, saved as Quick; project `P0`, which uses no workflow, holding Free Backlog item `N`, saved as Quick, with `G`, saved as Quick, attached to it; and item `V` with no project, saved as Quick, *when* any of these writes is made:
- a create names `trackingMode: workflow` in `PE`, in `P0`, under `N`, or with no project;
- an edit or a move names `workflow` for `E`, `N`, `G` or `V`;
- a move reparents `K` under `N`, staying Free, naming no workphase, and names `workflow`;

*then* each is refused with a 400, and nothing is written. The `error` says the item has no workflow with a workphase to be tracked by, in words the case leaves open. *When* the same creates name no tracking, *then* each is accepted, and the item is saved as Workflow ([STAT-2.3](stat-2-tracking.md)). *When* a move reparents `N` under `X`, staying Free, and names `workflow`, *then* it is accepted, and `N` is in `P1`, saved as Workflow. An edit or a move that names `workflow` for an item already saved as Workflow is [STAT-3.19](stat-3-status-field-and-writes.md)'s.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.19 — An edit or a move that names `workflow` for an item already saved as Workflow isn't refused where Workflow can't track it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §3.4, wiki item-status §4.7, wiki item-status §7.1

*Given* the setup; project `PE`, using workflow `WE`, which has no workphase, holding Free item `W`, saved as Workflow, Active with no workphase; project `P0`, which uses no workflow, holding Free Backlog item `N`, saved as Quick, with `G`, saved as Workflow, attached to it; and item `U` with no project, saved as Workflow, *when* an edit names a new title and `trackingMode: workflow` for each of `W`, `G` and `U`, and a move names only `trackingMode: workflow` for each, *then* each is accepted with a 200, and the edit's title is saved. Each item is still saved as Workflow, its status, workphase and attachment are as they were, and its activity gains no Tracking entry. *When* a move reparents `X` under `N`, staying Free, naming no workphase and `trackingMode: workflow`, *then* it is accepted, `X` is in `P0`, still saved as Workflow, and its activity gains no Tracking entry. *When* a write then names `trackingMode: quick` for `X`, *then* it is accepted, and `X` is saved as Quick. *When* one then names `workflow` for `X`, *then* it is refused with a 400, as [STAT-3.18](stat-3-status-field-and-writes.md)'s writes are, and `X` is still saved as Quick. A create that names `workflow` where no workflow with a workphase can track the item is still refused (STAT-3.18).

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-3.20 — `workflow` is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase

**Priority:** P0 · **Status:** Planned, replaces STAT-3.18 · **Rule:** wiki item-status §3.4, wiki item-status §2.3

*Given* the setup, and in `P1` Free Backlog item `K`, saved as Quick; project `PE`, using workflow `WE`, which has no workphase, holding Free item `E`, saved as Quick; project `P0`, which uses no workflow, holding Free Backlog item `N`, saved as Quick, with `G`, saved as Quick, attached to it; and item `V` with no project, saved as Quick, *when* any of these writes is made:
- a create names `trackingMode: workflow` in `PE`, in `P0`, under `N`, or with no project;
- an edit or a move names `workflow` for `E`, `N`, `G` or `V`;
- a move reparents `K` under `N`, staying Free, naming no workphase, and names `workflow`;

*then* each is refused with a 400, and nothing is written. The `error` says the item has no workflow with a workphase to be tracked by, in words the case leaves open. *When* the same creates name no tracking, *then* each is accepted, and the item is saved as Quick ([STAT-2.7](stat-2-tracking.md)). *When* a move reparents `N` under `X`, staying Free, and names `workflow`, *then* it is accepted, and `N` is in `P1`, saved as Workflow. An edit or a move that names `workflow` for an item already saved as Workflow is [STAT-3.19](stat-3-status-field-and-writes.md)'s.

**Automation test:** —
