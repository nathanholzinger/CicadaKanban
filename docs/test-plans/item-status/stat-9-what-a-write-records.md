# STAT-9 — What a write records

**Next ID:** STAT-9.10

**The setup,** for the cases that name it: project `P1` using workflow `WF`, with workphases `Todo`, `Doing` and `Review`, in that order.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-9.1 | A write that changes an item's status records an entry naming the status it left and the one it entered | P1 | Automated |
| STAT-9.2 | A write that changes an item's workphase records an entry naming both, and `no workphase` for none | P1 | Automated |
| STAT-9.3 | A write that changes both records both entries, the status entry first | P1 | Automated |
| STAT-9.4 | A create records one entry, that the item was created | P1 | Automated |
| STAT-9.5 | A parent's status change records nothing on its Attached descendants | P1 | Automated |
| STAT-9.6 | An entry recorded before items had a status reads as it was recorded | P1 | Automated |
| STAT-9.7 | A write that changes an item's saved Tracking choice records an entry naming the choice it left and the one it entered | P1 | Automated |
| STAT-9.8 | A write that changes the tracking with the status or the workphase records the Tracking entry first | P1 | Automated |
| STAT-9.9 | A create records no entry for the Tracking choice it starts with | P2 | Automated |

---

## STAT-9.1 — A write that changes an item's status records an entry naming the status it left and the one it entered

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, and Free Backlog item `X` with no workphase, *when* a write makes `X` Done, *then* `X`'s activity gains one entry, naming `backlog` as the status it left and `done` as the one it entered, and no workphase entry. *When* a write then makes `X` Backlog, *then* its activity gains one entry naming `done` and `backlog`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActivity.spec.ts`

## STAT-9.2 — A write that changes an item's workphase records an entry naming both, and `no workphase` for none

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, and Free Active item `X` in `Todo`, *when* a write moves `X` to `Doing`, *then* its activity gains one entry naming `Todo` and `Doing`, and no status entry. *When* a write names `workphaseId: null` for `X`, *then* the entry reads `Moved from "Doing" to no workphase`. *When* a write then files `X` in `Review`, *then* the entry names `Review` and writes `no workphase` for the side that was none.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActivity.spec.ts`

## STAT-9.3 — A write that changes both records both entries, the status entry first

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, and Free Backlog item `X`, *when* a write names `workphaseId` `Todo` for `X`, making it Active there, *then* its activity gains two entries, in this order: the status entry, naming `backlog` and `active`, then the workphase entry, naming `Todo`. *When* a write names only `status: active` for a Free Backlog item `Z` in the same project, *then* its activity gains the same two entries, since it is filed in `Todo`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActivity.spec.ts`

## STAT-9.4 — A create records one entry, that the item was created

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, *when* a create makes an item Active in `Doing`, *then* its activity holds exactly one entry, recording that the item was created, and none for the status or the workphase it starts with.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActivity.spec.ts`

## STAT-9.5 — A parent's status change records nothing on its Attached descendants

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1, wiki item-status §5

*Given* the setup, Free Active item `P` and a descendant `C`, attached to `P`, with `C`'s activity noted, *when* `P` is set to `done`, *then* `C`'s activity is exactly as noted.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActivity.spec.ts`

## STAT-9.6 — An entry recorded before items had a status reads as it was recorded

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* a database as it stood before items had a status, holding an item whose activity has a creation entry and an entry for a move from workphase `Todo` to workphase `Doing`, *when* the database is upgraded and the item's activity is read, *then* the first entry still reads as a creation, and the second still reads as a move from `Todo` to `Doing`. Neither reads as a status change.

**Automation test:** `server/tests/lib/statusMigration.test.ts`

## STAT-9.7 — A write that changes an item's saved Tracking choice records an entry naming the choice it left and the one it entered

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, and Free Backlog item `X`, saved as Workflow, *when* a write names `trackingMode: quick` for `X`, *then* its activity gains one entry, `Tracking changed from Workflow to Quick`, and no status or workphase entry. *When* a write then names `trackingMode: workflow`, *then* it gains one entry, `Tracking changed from Quick to Workflow`. *When* a write names `workflow` again, the choice `X` already holds, *then* its activity gains no entry. *When* `S`, attached to an item and saved as Workflow, is made Quick, *then* its activity gains `Tracking changed from Workflow to Quick` too.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-9.8 — A write that changes the tracking with the status or the workphase records the Tracking entry first

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, Free item `X`, saved as Workflow, Active in `Todo`, and Free Backlog item `Q`, saved as Quick, *when* a write names `trackingMode: quick` for `X`, *then* its activity gains two entries, in this order: `Tracking changed from Workflow to Quick`, then `Moved from "Todo" to no workphase`. *When* a write names only `workphaseId` `Review` for `Q`, *then* its activity gains three entries, in this order: `Tracking changed from Quick to Workflow`, then the status entry naming `backlog` and `active`, then the workphase entry naming `Review` and writing `no workphase` for the side that was none.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`

## STAT-9.9 — A create records no entry for the Tracking choice it starts with

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §7.1

*Given* the setup, *when* a create makes an item in `P1` naming `trackingMode: quick` and `status: active`, *then* its activity holds exactly one entry, recording that the item was created, and no Tracking, status or workphase entry.

**Automation test:** `tests/api/itemTrackingChanges.spec.ts`, `server/tests/routes/items.tracking.test.ts`
