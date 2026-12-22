# STAT-6 — Entering and leaving Active, attaching and detaching

**Next ID:** STAT-6.12

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`. Project `P0` uses no workflow, its own or an ancestor's. Project `PE` uses workflow `WE`, which has no workphase.

Each case holds for both kinds of write: an edit (`PUT /api/items/:id`) and a move (`PATCH /api/items/:id/move`) that names the same values give the same outcome, and both are part of the case unless it names one kind. Which workphase a detach files an Active item in, when the write names none, is [ATT-9](../item-attachment/att-9-workphase-a-write-leaves.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-6.1 | An item that enters Active with no workphase named, tracked by Workflow, starts at the first workphase | P0 | Automated |
| STAT-6.2 | An item that enters Active with no workphase named, tracked by Quick, holds none | P1 | Automated |
| STAT-6.3 | An item that is already Active keeps the workphase it holds when a write names `active` | P1 | Automated |
| STAT-6.4 | Leaving Active clears the workphase | P0 | Automated |
| STAT-6.5 | Attaching an item clears its workphase and keeps its own status | P0 | Automated |
| STAT-6.6 | A detach that changes only the attachment keeps the child's own status | P0 | Automated |
| STAT-6.7 | A detach of a Done item leaves it Done, with no workphase and no place in an order | P1 | Automated |
| STAT-6.8 | An Attached item's own status may be earlier than its parent's, and is stored as sent | P0 | Automated |
| STAT-6.9 | An item saved as Quick that enters Active with no workphase named holds none, though its workflow has workphases | P0 | Automated |
| STAT-6.10 | An attach and a detach keep the saved Tracking choice, and a write that attaches or detaches may set it | P0 | Automated |
| STAT-6.11 | A child created Attached is filed by its saved choice once detached | P1 | Automated |

---

## STAT-6.1 — An item that enters Active with no workphase named, tracked by Workflow, starts at the first workphase

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.3, wiki item-status §4.4

*Given* the setup, and Free Active item `X` in `Review`, *when* a write names `status: backlog` for `X`, *then* `X` is Backlog with no workphase. *When* a write then names only `status: active`, *then* `X` is Active in `Todo`, the first workphase of `WF`'s order, not in `Review`, the workphase it held before. *Starting again from Done, when* a write names only `status: active` for a Free Done item `Y`, *then* `Y` is Active in `Todo` too.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.2 — An item that enters Active with no workphase named, tracked by Quick, holds none

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.3, wiki item-status §2.3

*Given* the setup, and a Free Backlog item and a Free Done item in `PE`, in `P0` and with no project, *when* a write names only `status: active` for each, *then* each is accepted, and each item is Active with no workphase. The Done item's `completedAt` is null.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.3 — An item that is already Active keeps the workphase it holds when a write names `active`

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.3

*Given* the setup, Free Active item `X` in `Doing`, Free Active item `U` with no workphase, and Free Active item `V` holding a workphase of another workflow, by a direct database edit, *when* a write names only `status: active` for each, *then* `X` is still in `Doing`, `U` still has no workphase, and `V` still holds the other workflow's workphase. None is moved to `Todo`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.4 — Leaving Active clears the workphase

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.4

*Given* the setup, and Free Active items `X` and `Y` in `Doing`, *when* a write names `status: backlog` for `X`, and `status: done` for `Y`, *then* each item holds no workphase. This holds when the write is a move that names only the status.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.5 — Attaching an item clears its workphase and keeps its own status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.4, wiki item-status §4.5, wiki item-attachment §2a

*Given* the setup, Free items `X`, Active in `Doing`, `Z`, Backlog, and `Y`, Done, and Free item `P` in `Todo`, *when* each of `X`, `Z` and `Y` is attached to `P`, *then* each is accepted, and each is attached, with no workphase, with its own `status` as it was, `active`, `backlog` and `done`, and with `positionScope` `"attached-siblings"`. Its `effectiveStatus` is the later of its own and `P`'s ([STAT-7.2](stat-7-effective-status.md)).

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.6 — A detach that changes only the attachment keeps the child's own status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.5, wiki item-status §5, wiki item-attachment §11

*Given* the setup, Free Active item `P` in `Doing`, and `C`, attached to `P`, with own status `active`, *when* a write sets `C`'s status to `backlog`, *then* the answer to that write carries `status` `backlog` and `effectiveStatus` `active`, and so does a direct read of `C`. `C` carries the same pair when it's nested in `P`'s detail. *When* a write then changes only `C`'s attachment, from attached to Free, *then* `C`'s `status` and `effectiveStatus` are both `backlog`, and its workphase is null: its own status is Backlog, so it holds no workphase.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.7 — A detach of a Done item leaves it Done, with no workphase and no place in an order

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.5, wiki item-status §6, wiki item-attachment §11

*Given* the setup, Free Active item `P` in `Todo`, and `C`, attached to `P`, whose own status is `done` and whose `completedAt` is `t`, *when* a write changes only `C`'s attachment, *then* `C` is Free and still Done, with no workphase, `completedAt` still `t`, `positionScope` `"none"` and no position.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.8 — An Attached item's own status may be earlier than its parent's, and is stored as sent

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.6, wiki item-status §5

*Given* the setup, Free Done item `P`, and `C`, attached to `P`, whose own status is `active`, *when* an API write sets `C`'s status to `backlog`, *then* it is accepted, and `C`'s `status` is `backlog` while its `effectiveStatus` is `done`. *When* `P` is then set to `active`, *then* `C`'s `status` is still `backlog`, and its `effectiveStatus` is `active`. *When* `C` is then detached, *then* its `status` is `backlog`, the value it was stored with.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts`

## STAT-6.9 — An item saved as Quick that enters Active with no workphase named holds none, though its workflow has workphases

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.3, wiki item-status §2.3

*Given* the setup, and in `P1` Free Backlog item `X` and Free Done item `Y`, each saved as Quick, *when* a write names only `status: active` for each, *then* each is accepted, and each is Active with no workphase, still saved as Quick. `Y`'s `completedAt` is null. A board of `WF` shows each where it shows `Todo`'s items ([BCU-1.13](../boards-columns-unsorted/bcu-1-boards-and-what-they-show.md)). An item saved as Workflow is [STAT-6.1](stat-6-entering-and-leaving-active.md)'s.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-6.10 — An attach and a detach keep the saved Tracking choice, and a write that attaches or detaches may set it

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §4.5, wiki item-attachment §2

*Given* the setup, and in `P1` Free item `P`, Active in `Doing`; Free item `X`, saved as Quick, Active with no workphase; and Free item `Y`, saved as Workflow, Active in `Todo`, *when* `X` and `Y` are each attached to `P`, naming no tracking, *then* `X` is still saved as Quick and `Y` as Workflow. *When* each is then detached, naming no tracking or workphase, *then* each keeps its choice: `X` is Free and Active with no workphase, and `Y` is Free and Active in `Doing`, where `P` is shown ([ATT-9.17](../item-attachment/att-9-workphase-a-write-leaves.md)). *Starting again, when* `X` is attached to `P` naming `trackingMode: workflow`, and `Y` naming `quick`, *then* each is attached, with no workphase, saved as the value named. *When* each is then detached, naming no tracking or workphase, *then* `X` is Active in `Doing`, and `Y` is Active with no workphase. *And when* an attached item saved as Workflow is detached naming `trackingMode: quick`, *then* it is Free, saved as Quick, and Active with no workphase.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-6.11 — A child created Attached is filed by its saved choice once detached

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §4.5, wiki item-status §2.2

*Given* the setup, and Free item `P` in `P1`, Active in `Doing`, *when* child `C` is created Attached under `P` with `trackingMode: quick` and `status: active`, and is then detached, naming no workphase, *then* `C` is Free and Active with no workphase, saved as Quick, and a board of `WF` shows it where it shows `Todo`'s items. *When* child `D` is created the same way with no tracking named, and detached, *then* `D` is saved as Workflow, and Free and Active in `Doing`.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`
