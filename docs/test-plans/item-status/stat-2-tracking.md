# STAT-2 — Tracking

**Next ID:** STAT-2.3

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-2.1 | An item keeps its type and what it holds when its tracking in effect changes | P2 | Automated |
| STAT-2.2 | An item's tracking reads as `quick` or `workflow` in the field `trackingMode` | P1 | Planned |

---

## STAT-2.1 — An item keeps its type and what it holds when its tracking in effect changes

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §2.2, wiki item-status §2.3

*Given* project `P` using workflow `WF` with the single workphase `Todo`, item `Q` in `P`, and Free Active item `X`, of type Task, in `Todo`, holding a description, a label, a comment and an attachment, *when* `X` is attached to `Q` (tracked by Quick), then detached (tracked by Workflow again), then `Todo` is deleted (tracked by Quick), and a workphase is created in `WF` again (tracked by Workflow), *then* after each step `X`'s type is Task, and its description, label, comment and attachment are exactly as they were. The same holds for a Story: its type is independent of how it's tracked.

**Automation test:** `tests/api/itemStatus.spec.ts`

## STAT-2.2 — An item's tracking reads as `quick` or `workflow` in the field `trackingMode`

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §2.2

*Given* a Free item in a project whose workflow has a workphase, and an item attached to it, *when* each is read, *then* each carries `trackingMode`, and its value is `quick` or `workflow`, nothing else.

**Automation test:** —
