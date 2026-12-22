# STAT-2 — Tracking

**Next ID:** STAT-2.6

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-2.1 | An item keeps its type and what it holds when its tracking in effect changes | P2 | Automated |
| STAT-2.2 | An item's `trackingMode` reads its saved Tracking choice, `quick` or `workflow`, whatever its tracking in effect | P1 | Automated |
| STAT-2.3 | A create that names no tracking saves Workflow, wherever the item is made | P0 | Automated |
| STAT-2.4 | A Free item is tracked by its saved choice, and by Quick, whatever it's saved as, where Workflow can't track it | P0 | Automated |
| STAT-2.5 | An item keeps its type and what it holds when its saved Tracking choice changes | P2 | Automated |

---

## STAT-2.1 — An item keeps its type and what it holds when its tracking in effect changes

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §2.2, wiki item-status §2.3

*Given* project `P` using workflow `WF` with the single workphase `Todo`, item `Q` in `P`, and Free Active item `X`, of type Task, in `Todo`, holding a description, a label, a comment and an attachment, *when* `X` is attached to `Q` (tracked by Quick), then detached (tracked by Workflow again), then `Todo` is deleted (tracked by Quick), and a workphase is created in `WF` again (tracked by Workflow), *then* after each step `X`'s type is Task, and its description, label, comment and attachment are exactly as they were. The same holds for a Story: its type is independent of how it's tracked.

**Automation test:** `tests/api/itemStatus.spec.ts`

## STAT-2.2 — An item's `trackingMode` reads its saved Tracking choice, `quick` or `workflow`, whatever its tracking in effect

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §2.2, wiki item-status §3.3

*Given* workflow `WF` with workphase `Todo`, project `P1` using it, and project `PE` using workflow `WE`, which has no workphase, *when* these are created, and each is then read with `GET /api/items/:id`: in `P1`, Free item `F` naming `trackingMode: workflow` and Free item `Q` naming `quick`; under `F`, Attached child `A` naming `workflow` and Attached child `B` naming `quick`; and in `PE`, Free item `E` naming no tracking, *then* `F`'s `trackingMode` is `workflow`, `Q`'s is `quick`, `A`'s is `workflow`, `B`'s is `quick` and `E`'s is `workflow`. Each reads the saved choice, not the tracking in effect: `A` and `E` read `workflow`, though each is tracked by Quick. No other value is returned.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-2.3 — A create that names no tracking saves Workflow, wherever the item is made

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §2.2, wiki item-status §3.4

*Given* workflow `WF` with workphase `Todo`, project `P1` using it, project `PE` using workflow `WE`, which has no workphase, and project `P0`, which uses no workflow, *when* creates that name no `trackingMode` make a top-level item in `P1` with each status, `backlog`, `active` and `done`; a child of a `P1` item created Attached, and one created detached; a top-level item in `PE`, and one in `P0`; and an item with no project, *then* each is accepted with a 201, and each item's `trackingMode` is `workflow`. None is refused for want of a workflow with a workphase ([STAT-3.18](stat-3-status-field-and-writes.md)). How each is tracked in effect is [STAT-2.4](stat-2-tracking.md)'s, and the board's add forms without their Quick option are [ATT-10.13](../item-attachment/att-10-creating-an-item.md)'s and [ATT-10.15](../item-attachment/att-10-creating-an-item.md)'s.

**Automation test:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-2.4 — A Free item is tracked by its saved choice, and by Quick, whatever it's saved as, where Workflow can't track it

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §2.3, wiki item-status §4.3

*Given* workflow `WF` with workphases `Todo` and `Doing`, project `P1` using it, and in `P1` Free Backlog items `W`, saved as Workflow, and `Q`, saved as Quick, *when* a write names only `status: active` for each, *then* `W` is Active in `Todo`, tracked by Workflow, and `Q` is Active with no workphase, tracked by Quick. *When* each is made Backlog again, both workphases are deleted, and a write names only `status: active` for each, *then* each is Active with no workphase, and each keeps its saved choice: `W`'s `trackingMode` is still `workflow`. *When* each is made Backlog again, a workphase `Next` is created in `WF`, and a write names only `status: active` for each, *then* `W` is Active in `Next`, tracked by Workflow again, and `Q` is Active with no workphase. *And given* Free Backlog item `N` in a project that uses no workflow, and Free Backlog item `V` with no project, each saved as Workflow, *when* a write names only `status: active` for each, *then* each is Active with no workphase.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-2.5 — An item keeps its type and what it holds when its saved Tracking choice changes

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §2.2, wiki item-status §4.7

*Given* project `P1` using a workflow with workphase `Todo`, and Free Active item `X`, of type Task, saved as Workflow, in `Todo`, holding a description, a label, a comment and an attachment, *when* a write names `trackingMode: quick` for `X`, and then one names `trackingMode: workflow`, *then* after each write `X`'s type is Task, and its description, label, comment and attachment are exactly as they were. The same holds for a Story.

**Automation test:** `tests/api/itemStatus.spec.ts`
