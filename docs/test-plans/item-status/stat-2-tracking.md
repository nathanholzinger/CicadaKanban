# STAT-2 — Tracking

**Next ID:** STAT-2.10

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-2.1 | An item keeps its type and what it holds when its tracking in effect changes | P2 | Automated |
| STAT-2.2 | An item's `trackingMode` reads its saved Tracking choice, `quick` or `workflow`, whatever its tracking in effect | P1 | Automated |
| STAT-2.3 | A create that names no tracking saves Workflow, wherever the item is made | P0 | Automated |
| STAT-2.4 | A Free item is tracked by its saved choice, and by Quick, whatever it's saved as, where Workflow can't track it | P0 | Automated |
| STAT-2.5 | An item keeps its type and what it holds when its saved Tracking choice changes | P2 | Automated |
| STAT-2.6 | An item's `trackingMode` reads its saved Tracking choice, `quick` or `workflow`, whatever its tracking in effect | P1 | Planned, replaces STAT-2.2 |
| STAT-2.7 | A create that names no tracking saves Workflow where its project uses a workflow with a workphase, and Quick everywhere else | P0 | Planned, replaces STAT-2.3 |
| STAT-2.8 | A child that names no tracking takes its choice by its parent's project, and keeps it once detached | P1 | Planned |
| STAT-2.9 | The choice a create saves is kept when its project's workflow changes, or it moves to another project | P1 | Planned |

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

## STAT-2.6 — An item's `trackingMode` reads its saved Tracking choice, `quick` or `workflow`, whatever its tracking in effect

**Priority:** P1 · **Status:** Planned, replaces STAT-2.2 · **Rule:** wiki item-status §2.2, wiki item-status §3.3

*Given* workflow `WF` with workphase `Todo`, and project `P1` using it, *when* these are created, and each is then read with `GET /api/items/:id`: in `P1`, Free item `F` naming `trackingMode: workflow` and Free item `Q` naming `quick`; and under `F`, Attached child `A` naming `workflow` and Attached child `B` naming `quick`, *then* `F`'s `trackingMode` is `workflow`, `Q`'s is `quick`, `A`'s is `workflow` and `B`'s is `quick`. Each reads the saved choice, not the tracking in effect: `A` reads `workflow`, though it's tracked by Quick while Attached. No other value is returned. A Free item whose saved choice differs from its tracking in effect is [STAT-2.9](stat-2-tracking.md)'s.

**Automation test:** —

## STAT-2.7 — A create that names no tracking saves Workflow where its project uses a workflow with a workphase, and Quick everywhere else

**Priority:** P0 · **Status:** Planned, replaces STAT-2.3 · **Rule:** wiki item-status §2.2, wiki item-status §3.4, wiki item-status §4.1, wiki item-status §4.7

*Given* workflow `WF` with workphase `Todo`; project `P1` using it, and its child project `PC`, which has no workflow of its own; project `PE` using workflow `WE`, which has no workphase, and its child project `PF`, which has no workflow of its own; and project `P0`, which uses no workflow, *when* creates that name no `trackingMode` make a top-level item in `P1` with each status, `backlog`, `active` and `done`; a top-level item in `PC`, in `PE`, in `PF` and in `P0`; and an item with no project, *then* each is accepted with a 201. The `P1` items' and the `PC` item's `trackingMode` is `workflow`: each project uses `WF`, its own or inherited. The `PE`, `PF` and `P0` items' and the item with no project's is `quick`. None is refused for want of a workflow with a workphase ([STAT-3.20](stat-3-status-field-and-writes.md)). A create that names a workphase is saved as Workflow ([STAT-11.1](stat-11-a-change-of-tracking.md)), and one that names a choice saves that choice ([STAT-4.10](stat-4-a-create.md)). A child's choice is [STAT-2.8](stat-2-tracking.md)'s, and the board's add forms without their Quick option are [ATT-10.13](../item-attachment/att-10-creating-an-item.md)'s, [ATT-10.15](../item-attachment/att-10-creating-an-item.md)'s and [ATT-10.16](../item-attachment/att-10-creating-an-item.md)'s.

**Automation test:** —

## STAT-2.8 — A child that names no tracking takes its choice by its parent's project, and keeps it once detached

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §2.2, wiki item-status §4.5, wiki item-attachment §14

*Given* workflow `WF` with workphases `Todo` and `Doing`, project `P1` using it, project `P0`, which uses no workflow, Free item `R` in `P1`, Active in `Doing`, and Free Backlog item `N` in `P0`, *when* creates that name no `trackingMode` make child `RA` under `R`, created Attached, and child `RD` under `R`, created detached; and child `NA` under `N`, created Attached, and child `ND` under `N`, created detached, *then* each is accepted with a 201. `RA` and `RD` are saved as Workflow, and `NA` and `ND` as Quick: each child is created in its parent's project. *When* `RA` and `NA` are each detached, naming no tracking, *then* `RA` is still saved as Workflow and `NA` as Quick.

**Automation test:** —

## STAT-2.9 — The choice a create saves is kept when its project's workflow changes, or it moves to another project

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §2.2, wiki item-status §2.3, wiki item-status §4.7

*Given* workflow `WF` with workphase `Todo`, project `P1` using it, project `PE` using workflow `WE`, which has no workphase, and project `P0`, which uses no workflow, *when* creates naming no tracking make Free Backlog items `X` in `P1`, `Z` in `PE` and `Y` in `P0`, *then* `X` is saved as Workflow, and `Z` and `Y` as Quick. *When* `Todo` is deleted, and a workphase `Next` is created in `WE`, *then* `X`'s `trackingMode` is still `workflow`, though it's now tracked by Quick, and `Z`'s is still `quick`, though Workflow could now track it. *Starting again from the creates, when* `X` is reparented under an item of `P0`, and `Y` under an item of `P1`, each staying Free and naming no tracking, *then* each is accepted, `X` is in `P0`, still saved as Workflow, and `Y` is in `P1`, still saved as Quick.

**Automation test:** —
