# STAT-11 — A change of tracking

**Next ID:** STAT-11.10

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`.

Each API case holds for both kinds of write: an edit (`PUT /api/items/:id`) and a move (`PATCH /api/items/:id/move`) that names the same values give the same outcome, and both are part of the case unless it names one kind. The values `trackingMode` takes, and the writes it's refused for, are [STAT-3](stat-3-status-field-and-writes.md)'s. The entry a change records is [STAT-9](stat-9-what-a-write-records.md)'s, and what it does to a position is [TC-2.59](../item-positioning/part-2-anchor-resolution.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-11.1 | A write that names a workphase for an item that ends Free saves it as Workflow, and `workphaseId: null` changes no choice | P0 | Automated |
| STAT-11.2 | A change of tracking files a Free Active item by its new tracking | P0 | Automated |
| STAT-11.3 | A change of tracking leaves the status and `completedAt` as they were, and a Backlog or Done item holds no workphase either way | P1 | Automated |
| STAT-11.4 | A write that names the choice an item already holds files nothing | P2 | Automated |
| STAT-11.5 | An Attached item's change of saved choice files nothing until it's detached | P1 | Automated |
| STAT-11.6 | The Sheet's Tracking control writes the item's `trackingMode` alone, and the board shows the item where its new tracking places it | P1 | Automated |
| STAT-11.7 | A Tracking change the API refuses shows the API's message in the Sheet | P2 | Automated |
| STAT-11.8 | The Tracking control is shown for a Free item, and not for an Attached one | P2 | Automated |
| STAT-11.9 | A Free Active item made Workflow as it arrives in a workflow is filed in its first workphase, and one already saved as Workflow arrives with none | P1 | Automated |

---

## STAT-11.1 — A write that names a workphase for an item that ends Free saves it as Workflow, and `workphaseId: null` changes no choice

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki item-status §4.2, wiki item-attachment §2a

*Given* the setup, and in `P1`, each saved as Quick: Free item `A`, Active with no workphase; Free Backlog item `B`; Free Done item `D`; and `S`, attached to a Free item Active in `Doing`, *when* a write names only `workphaseId` `Review` for each of `A`, `B` and `D`, *then* each is accepted, and each is Active in `Review`, saved as Workflow. *When* a detach of `S` names `Review`, *then* `S` is Free, Active in `Review`, saved as Workflow. *Starting again, when* a write names `workphaseId: null` for `A`, and `status: active` with `workphaseId: null` for `B`, *then* each is Active with no workphase, still saved as Quick. *When* a write names `workphaseId: null` for Free item `W`, saved as Workflow and Active in `Doing`, *then* `W` is Active with no workphase, still saved as Workflow, and in Unsorted. *When* a create in `P1` names `Doing` and no tracking, *then* the item is saved as Workflow, and Active in `Doing`.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-11.2 — A change of tracking files a Free Active item by its new tracking

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.7

*Given* the setup, and Free item `X`, saved as Workflow, Active in `Doing`, *when* a write names `trackingMode: quick` for `X`, *then* `X` is saved as Quick, Active, with no workphase, and a board of `WF` shows it where it shows `Todo`'s items. *When* a write then names `trackingMode: workflow`, *then* `X` is saved as Workflow, and Active in `Todo`, the first workphase, not `Doing`. *Starting again from `X` saved as Quick with no workphase, when* a write names `trackingMode: workflow` and `workphaseId` `Review`, *then* `X` is Active in `Review`. *When* it names `trackingMode: workflow` and `workphaseId: null` instead, *then* `X` is saved as Workflow, and Active with no workphase, in Unsorted. What a change does to the position is [TC-2.59](../item-positioning/part-2-anchor-resolution.md)'s.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-11.3 — A change of tracking leaves the status and `completedAt` as they were, and a Backlog or Done item holds no workphase either way

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki item-status §2.1

*Given* the setup, and in `P1`, each saved as Workflow, Free Backlog item `B`, Free Done item `D` with `completedAt` `t`, and Free item `X`, Active in `Doing`, *when* a write names `trackingMode: quick` for each, and then one names `trackingMode: workflow`, *then* after each write `B` is Backlog and `D` is Done with `completedAt` `t`, each with no workphase, and `X` is Active with `completedAt` null.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-11.4 — A write that names the choice an item already holds files nothing

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki item-status §7.1

*Given* the setup, Free item `X`, saved as Workflow, Active in `Doing`, and Free item `Q`, saved as Quick, Active with no workphase, *when* a write names `trackingMode: workflow` for `X`, and one names `trackingMode: quick` for `Q`, *then* each is accepted. `X` is still Active in `Doing`, not filed in `Todo`, and `Q` is still Active with no workphase. Neither records an entry ([STAT-9.7](stat-9-what-a-write-records.md)).

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-11.5 — An Attached item's change of saved choice files nothing until it's detached

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki item-status §4.5, wiki item-attachment §2

*Given* the setup, Free item `P`, Active in `Doing`, and `S` and `T`, attached to `P`, each with own status `active`, `S` saved as Workflow and `T` as Quick, *when* a write names `trackingMode: quick` for `S`, and one names `trackingMode: workflow` for `T`, *then* each is accepted and stored as sent, and each is still attached, with no workphase and its own status as it was. A board of `WF` still shows both as Stubs in `P`'s Card. *When* each is then detached, naming no tracking or workphase, *then* `S` is Free and Active with no workphase, and `T` is Free and Active in `Doing`.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-11.6 — The Sheet's Tracking control writes the item's `trackingMode` alone, and the board shows the item where its new tracking places it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki boards-columns-unsorted §3

*Given* the setup, a board of `WF` with a column covering each workphase, and Free item `X`, saved as Workflow, Active in `Doing`, *when* `X`'s Sheet is opened, *then* it shows the Tracking control, set to Workflow. *When* the control is set to Quick, *then* one write is sent for `X`, naming `trackingMode: quick` and no other field. Once its answer lands, without a reload, `X`'s Card is in the column covering `Todo`, and not in the one covering `Doing`, and a fresh read shows `X` saved as Quick, Active with no workphase. *When* the control is then set to Workflow, *then* the write names `trackingMode: workflow` alone. Once its answer lands, `X`'s Card is in the column covering `Todo`, and a fresh read shows `X` saved as Workflow, Active in `Todo`. How the control looks, and where it sits in the Sheet, are open.

**Automation test:** `tests/ui/item-sheet-tracking.spec.ts`

## STAT-11.7 — A Tracking change the API refuses shows the API's message in the Sheet

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki item-status §3.4

*Given* project `PE`, using workflow `WE`, which has no workphase, a board of `WE`, and Free item `Q` in `PE`, saved as Quick, Active, in Unsorted's Active (no workphases) group, *when* `Q`'s Sheet is opened and its Tracking control is set to Workflow, *then* the write is refused, and the Sheet shows the `error` message of the API's answer. A fresh read shows `Q` still saved as Quick, and the board still shows it in the same group. How the message is drawn is open.

**Automation test:** `tests/ui/item-sheet-tracking.spec.ts`

## STAT-11.8 — The Tracking control is shown for a Free item, and not for an Attached one

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §4.7

*Given* the setup, a board of `WF`, Free item `P`, Active in `Doing`, and `S`, attached to `P`, *when* `P`'s Sheet is opened, *then* it shows the Tracking control. *When* `S`'s Sheet is opened, *then* it shows no Tracking control.

**Automation test:** `tests/ui/item-sheet-tracking.spec.ts`

## STAT-11.9 — A Free Active item made Workflow as it arrives in a workflow is filed in its first workphase, and one already saved as Workflow arrives with none

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.7, wiki item-attachment §9, wiki boards-columns-unsorted §10

*Given* the setup, Free item `R` in `P1`, Active in `Doing`, and project `P0`, which uses no workflow, holding Free Active items `Q`, saved as Quick, and `W`, saved as Workflow, each with no workphase, *when* a move reparents `Q` under `R`, staying Free, naming `trackingMode: workflow` and no workphase, *then* it is accepted, and `Q` is in `P1`, saved as Workflow, and Active in `Todo`, the first workphase of `WF`'s order: not `Doing`, where `R` is, and not in Unsorted. *When* a move reparents `W` under `R` the same way, naming `trackingMode: workflow`, *then* it is accepted, and `W` is in `P1`, still saved as Workflow, Active with no workphase, and in Unsorted: the write names the choice `W` already holds, so it files nothing. An item that arrives naming no tracking is [ATT-5.19](../item-attachment/att-5-cross-project-reparenting.md)'s.

**Automation test:** `server/tests/routes/items.tracking.test.ts`, `tests/api/itemTrackingChanges.spec.ts`
