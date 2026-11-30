# STAT-4 — A create

**Next ID:** STAT-4.10

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`. Project `P0` uses no workflow, its own or an ancestor's. Project `PE` uses workflow `WE`, which has no workphase.

What a create that makes a child Attached may name is [ATT-9](../item-attachment/att-9-workphase-a-write-leaves.md)'s. A refusal here is a 400 that creates nothing and has no other effect.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-4.1 | A create that names neither a status nor a workphase makes a Backlog item with no workphase | P0 | Planned, replaces ATT-10.3 |
| STAT-4.2 | A create that names a workphase makes an Active item in it | P0 | Planned |
| STAT-4.3 | The board's add form in a workphase column makes an Active item in that workphase | P1 | Planned |
| STAT-4.4 | A create that names `active` and no workphase files the item in the workflow's first workphase | P0 | Planned |
| STAT-4.5 | A create that names `active` for an item tracked by Quick makes it Active with no workphase | P1 | Planned |
| STAT-4.6 | A create that names `backlog` or `done` and no workphase makes an item with that status and no workphase | P1 | Planned |
| STAT-4.7 | A create that names a workphase and `backlog` or `done` is refused | P0 | Planned |
| STAT-4.8 | A child created detached is a Free create: it takes no workphase from its parent | P1 | Planned, replaces ATT-9.6 |
| STAT-4.9 | A create with no project is accepted, and follows the same table | P1 | Planned |

---

## STAT-4.1 — A create that names neither a status nor a workphase makes a Backlog item with no workphase

**Priority:** P0 · **Status:** Planned, replaces ATT-10.3 · **Rule:** wiki item-status §4.1, wiki api-standards §2.3a, wiki item-attachment §14

*Given* the setup, *when* a create makes a top-level item in `P1` and names neither a status nor a workphase, *then* it is accepted with a 201, and the item's `status` is `backlog`, its `workphaseId` is null, its `completedAt` is null and its `positionScope` is `"workflow"`. A board of `WF` shows it in the Backlog column, and not in Unsorted. *When* a create makes a top-level item in `P0` the same way, *then* it is accepted, and the item is Backlog with no workphase and `positionScope` `"none"`. *When* a create makes a child of it detached, naming neither, *then* the child is the same.

**Automation test:** —

## STAT-4.2 — A create that names a workphase makes an Active item in it

**Priority:** P0 · **Status:** Planned · **Rule:** wiki item-status §4.1

*Given* the setup, *when* a create makes a top-level item in `P1` and names `workphaseId` `Doing` and no status, *then* it is accepted with a 201, and the item is Active in `Doing`, with `completedAt` null and `positionScope` `"workflow"`. *When* a create names `Doing` and `status: active`, *then* the item is the same. *When* a create makes a detached child of an item shown in `Todo` and names `Doing` and no status, *then* the child is Active in `Doing`.

**Automation test:** —

## STAT-4.3 — The board's add form in a workphase column makes an Active item in that workphase

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §4.1

*Given* a board of `WF` with a column covering `Doing` alone, *when* a title is added with that column's add form, *then* a Card with that title appears in the column, and a fresh read of the new item shows it Active in `Doing`.

**Automation test:** —

## STAT-4.4 — A create that names `active` and no workphase files the item in the workflow's first workphase

**Priority:** P0 · **Status:** Planned · **Rule:** wiki item-status §4.1, wiki item-status §4.3

*Given* the setup, and item `D`, Active in `Doing`, with a Stub `A` attached to it, *when* a create makes a top-level item in `P1` naming `status: active` and no workphase, *then* the item is Active in `Todo`, the first workphase of `WF`'s order. *When* a create makes a child of `A` detached, naming `status: active` and no workphase, *then* the child is Active in `Todo` too, not in `Doing`, where its parent is shown.

**Automation test:** —

## STAT-4.5 — A create that names `active` for an item tracked by Quick makes it Active with no workphase

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §4.3, wiki item-status §2.3

*Given* the setup, *when* a create naming `status: active` and no workphase makes a top-level item in `PE`, whose workflow has no workphase, in `P0`, and with no project, *then* each is accepted with a 201, and each item is Active with no workphase. Its `positionScope` is `"workflow"` in `PE` and `"none"` in `P0` and with no project.

**Automation test:** —

## STAT-4.6 — A create that names `backlog` or `done` and no workphase makes an item with that status and no workphase

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §4.1, wiki item-status §6

*Given* the setup, *when* a create makes a top-level item in `P1` naming `status: backlog` and no workphase, *then* the item is Backlog with no workphase, as in [STAT-4.1](stat-4-a-create.md). *When* a create naming `status: done` and no workphase makes one, *then* the item is Done with no workphase, with `completedAt` set and `positionScope` `"none"`.

**Automation test:** —

## STAT-4.7 — A create that names a workphase and `backlog` or `done` is refused

**Priority:** P0 · **Status:** Planned · **Rule:** wiki item-status §4.1, wiki api-standards §2.3a, wiki api-standards §2.5

*Given* the setup, with `Doing` set to raise notifications, *when* a create in `P1` names `workphaseId` `Doing` and `status: backlog`, and then `Doing` and `status: done`, *then* each is refused with a 400, and no item is created. The `error` names both fields and says a workphase applies only to an Active item, in words the case leaves open. No notification is raised and no reindex is disclosed. *When* the same create names `Doing` with `status: active`, or with no status, *then* it is accepted, and the item is Active in `Doing` ([STAT-4.2](stat-4-a-create.md)).

**Automation test:** —

## STAT-4.8 — A child created detached is a Free create: it takes no workphase from its parent

**Priority:** P1 · **Status:** Planned, replaces ATT-9.6 · **Rule:** wiki item-status §4.1, wiki item-attachment §2a, wiki item-attachment §14

*Given* the setup, top-level item `R` in `Todo`, a detached child `D` of `R` in `Doing`, and `A`, attached to `D`, shown in `D`'s Card, *when* a create makes item `Y` under `A` with the attachment flag clear and names neither a status nor a workphase, *then* `Y` is a detached child of `A`, Backlog, with no workphase: it takes nothing from `A` or `D`. *When* a create under `A` clears the flag and names `status: active`, *then* `Y` is Active in `Todo`, `WF`'s first workphase, not `Doing`. *When* the same creates are made under `D`, *then* the outcomes are the same.

**Automation test:** —

## STAT-4.9 — A create with no project is accepted, and follows the same table

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §4.1, wiki item-attachment §14

*Given* a create that names neither a project nor a parent, *when* it names no status, *then* it is accepted with a 201, and the item is top-level with `projectId` null, Backlog, with no workphase and `positionScope` `"none"`. *When* it names `status: active`, *then* the item is Active with no workphase. *When* it names `status: done`, *then* the item is Done with `completedAt` set. A workphase named for such an item is [ATT-9.22](../item-attachment/att-9-workphase-a-write-leaves.md)'s.

**Automation test:** —
