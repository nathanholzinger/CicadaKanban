# ATT-5 — Cross-project and cross-workflow reparenting

**Next ID:** ATT-5.19

What a cross-project or cross-workflow reparent does to positions is item-positioning's ([TC-7.14](../item-positioning/part-7-board-placement-intents.md) and [TC-7.19](../item-positioning/part-7-board-placement-intents.md), and wiki item-positioning §7.3).

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-5.1 | Reparenting across two projects on the same workflow is accepted | P0 | Automated |
| ATT-5.2 | The new project cascades to the entire descendant subtree, detached descendants included | P0 | Automated |
| ATT-5.6 | An item created under a parent takes the parent's project | P1 | Automated |
| ATT-5.7 | A create naming a project other than its parent's is refused | P2 | Automated |
| ATT-5.9 | A cross-workflow reparent that would leave a Free item in the moved subtree is refused | P1 | Automated |
| ATT-5.10 | A cross-workflow reparent that leaves every moved item Attached is accepted | P1 | Automated |
| ATT-5.11 | A Free item reparented into a project that uses a workflow, from one that uses none or from no project, arrives with no workphase unless the write names one | P1 | Planned |
| ATT-5.12 | A cross-project reparent on one workflow that leaves the item Free may name a workphase of that workflow | P2 | Automated |
| ATT-5.13 | Reparenting across two projects on the same workflow is accepted | P0 | Planned, replaces ATT-5.1 |
| ATT-5.14 | The new project cascades to the entire descendant subtree, detached descendants included, and changes no workphase or status | P0 | Planned, replaces ATT-5.2 |
| ATT-5.15 | A cross-workflow reparent that leaves every moved item Attached is accepted | P1 | Planned, replaces ATT-5.10 |
| ATT-5.16 | A Free item reparented out into a project that uses no workflow keeps its status and loses its workphase and its place in an order | P1 | Planned |
| ATT-5.17 | A reparent between two places that use no workflow changes no status or workphase | P2 | Planned |
| ATT-5.18 | The moving item's detached descendants arrive in a project that uses a workflow as the item does | P1 | Planned |

---

## ATT-5.1 — Reparenting across two projects on the same workflow is accepted

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §9, wiki item-attachment §7

*Given* projects `P1` and `P2`, both on workflow `W`, Free Card `X` in `P1`, and Card `B` in `P2`, *when* `X` is attached to `B`, *then* it is accepted: `X.parentId = B`, `X` attached, `X.projectId = P2`, and `X.workphaseId = B.workphaseId`, a workphase of `W`. A different project doesn't disqualify a parent.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## ATT-5.2 — The new project cascades to the entire descendant subtree, detached descendants included

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §9

*Given* `X` in `P1` with attached child `X1`, detached child `X2`, and `X2`'s own child `X2a`, *when* `X` is reparented under `B` in `P2`, *then* `X`, `X1`, `X2` and `X2a` all read `projectId = P2` after the one commit ([ATT-3.6](att-3-reparent-placement-atomicity.md)). The cascade follows the hierarchy, not the attachment flag: no descendant is left in `P1` under a parent now in `P2`.

The project cascade changes no workphase: `X1`, attached, takes `B`'s workphase through the ordinary cascade, and `X2` and `X2a`, detached, keep their own.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## ATT-5.6 — An item created under a parent takes the parent's project

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §9

*Given* item `P` in project `P1`, *when* item `X` is created under `P` by a write that names no project, *then* `X.projectId = P1`. A hierarchy can't straddle two projects.

**Automation test:** `server/tests/routes/items.test.ts`

## ATT-5.7 — A create naming a project other than its parent's is refused

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §9

*Given* item `P` in project `P1`, and project `P2` on the same workflow, *when* item `X` is created under `P` by a write that names project `P2`, *then* it's refused with a 400, and no item is created. A hierarchy can't straddle two projects, even two on one workflow.

**Automation test:** `server/tests/routes/items.test.ts`

## ATT-5.9 — A cross-workflow reparent that would leave a Free item in the moved subtree is refused

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §9, wiki item-attachment §7

*Given* project `P1` on workflow `WF1` and project `P2` on `WF2`, item `B` in `P2` at workphase `w2` of `WF2`, and, in `P1`:

- Free item `X` at `w1` of `WF1`, with attached child `X1`;
- item `Y` attached to `A`, with detached child `Y2`;
- Free item `Z` at `w1`, with detached child `Z2`;

*when* any of these writes is made, by editing the item or by moving it, *then* it's refused with a 400, and nothing in `X`'s, `Y`'s or `Z`'s subtree changes:

- `X` is reparented to `B` and stays Free, naming no workphase or, in a move, naming `w2`;
- `Y` is reparented to `B` and stays attached;
- `Z` is attached to `B`.

Each would leave a Free item in the moved subtree: `X` itself, `Y2` or `Z2`. Naming `w2` for `X` doesn't help, since no write re-files items across workflows. The reparent that's accepted is [ATT-5.10](att-5-cross-project-reparenting.md)'s.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## ATT-5.10 — A cross-workflow reparent that leaves every moved item Attached is accepted

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §9

*Given* the projects and workflows of [ATT-5.9](att-5-cross-project-reparenting.md), item `B` in `P2` at `w2`, and, in `P1`, Free item `X` at `w1` with attached child `X1`, and item `Y` attached to `A`, with attached child `Y1`, neither with a detached descendant, *when* `X` is attached to `B`, or `Y` is reparented to `B` and stays attached, *then* it's accepted: the moving item is attached to `B`, and it and its attached child are in `w2` and in `P2`. Their positions are [TC-7.19](../item-positioning/part-7-board-placement-intents.md)'s.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## ATT-5.11 — A Free item reparented between a project with no workflow and one with a workflow

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-attachment §9, wiki item-status §4.2, wiki item-positioning §7.3

*Given* project `P0`, which uses no workflow, holding Free Active item `X`, Free Backlog item `Y` and Free Done item `Z`; item `V` with no project; and item `B` in project `P2` on workflow `WF2`, which has workphases `w1` and `w2`, at `w2`, *when* each of `X`, `Y`, `Z` and `V` is reparented under `B` and stays Free, naming no workphase, *then* each is accepted, takes project `P2`, keeps its status, and holds no workphase. The Active item, now tracked by Workflow, is listed in Unsorted's `invalidItems` on a board of `WF2`, the Backlog item is in the board's Backlog column, and the Done item in its Done column. A Backlog or Active item takes a place at the end of `WF2`'s order ([TC-7.21](../item-positioning/part-7-board-placement-intents.md)), and a Done item holds none. *When* the write instead names `w2` for `X`, *then* `X` is Active in `w2`. A detached descendant of the moving item is [ATT-5.18](att-5-cross-project-reparenting.md)'s.

**Automation test:** —

## ATT-5.12 — A cross-project reparent on one workflow that leaves the item Free may name a workphase of that workflow

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §9, wiki item-attachment §2a

*Given* projects `P1` and `P2`, both on workflow `W` with workphases `w1` and `w2`, Free item `X` in `P1` at `w1`, and item `B` in `P2` at `w1`, *when* `X` is reparented under `B`, stays Free, and names `w2`, *then* it's accepted: `X.parentId = B`, `X` is Free in `w2`, and `X.projectId = P2`. The workflow both projects use is the one `X`'s new project uses, so `w2` is a workphase `X` may name. Attaching `X` across the two projects is [ATT-5.1](att-5-cross-project-reparenting.md)'s, and a Free item naming a workphase its project's workflow doesn't use is [ATT-9.8](att-9-workphase-a-write-leaves.md)'s.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## ATT-5.13 — Reparenting across two projects on the same workflow is accepted

**Priority:** P0 · **Status:** Planned, replaces ATT-5.1 · **Rule:** wiki item-attachment §9, wiki item-attachment §7, wiki item-status §2.1

*Given* projects `P1` and `P2`, both on workflow `W`, Free Active Card `X` in `P1`, and Card `B` in `P2`, *when* `X` is attached to `B`, *then* it is accepted: `X.parentId = B`, `X` is attached, `X.projectId = P2`, `X` holds no workphase, and its own status is still `active`. A different project doesn't disqualify a parent.

**Automation test:** —

## ATT-5.14 — The new project cascades to the entire descendant subtree, detached descendants included, and changes no workphase or status

**Priority:** P0 · **Status:** Planned, replaces ATT-5.2 · **Rule:** wiki item-attachment §9, wiki item-status §2.1

*Given* projects `P1` and `P2`, both on workflow `W` with workphase `w1`, Free Active `X` in `P1` with attached child `X1`, detached child `X2` in workphase `w1`, and `X2`'s own child `X2a`, Free and Active in `w1`, *when* `X` is reparented under `B` in `P2`, *then* `X`, `X1`, `X2` and `X2a` all read `projectId = P2` after the one commit ([ATT-3.12](att-3-reparent-placement-atomicity.md)). The cascade follows the hierarchy, not the attachment flag: no descendant is left in `P1` under a parent now in `P2`.

The project cascade changes no workphase and no status. `X2` and `X2a`, Free, keep their own workphases and statuses, and `X1`, attached, still holds none. A subtree that arrives from a project that uses no workflow, in one that uses a workflow, is [ATT-5.11](att-5-cross-project-reparenting.md)'s and [ATT-5.18](att-5-cross-project-reparenting.md)'s.

**Automation test:** —

## ATT-5.15 — A cross-workflow reparent that leaves every moved item Attached is accepted

**Priority:** P1 · **Status:** Planned, replaces ATT-5.10 · **Rule:** wiki item-attachment §9, wiki item-status §2.1

*Given* the projects and workflows of [ATT-5.9](att-5-cross-project-reparenting.md), item `B` in `P2` at `w2`, and, in `P1`, Free Active item `X` at `w1` with attached child `X1`, and item `Y` attached to `A`, with attached child `Y1`, neither with a detached descendant, *when* `X` is attached to `B`, or `Y` is reparented to `B` and stays attached, *then* it is accepted: the moving item is attached to `B` and in `P2`, and it and its attached child hold no workphase. Their statuses are as they were. Their positions are [TC-7.19](../item-positioning/part-7-board-placement-intents.md)'s.

**Automation test:** —

## ATT-5.16 — A Free item reparented out into a project that uses no workflow keeps its status and loses its workphase and its place in an order

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-attachment §9, wiki item-positioning §7.3

*Given* project `P1` on workflow `WF1`, with workphase `w1`; project `P0`, which uses no workflow; Free Active item `X` in `w1` at position `p`, with a detached child `X2`, Free and Active in `w1`; Free Backlog item `Y` at `q`; Free Done item `Z` with `completedAt` `t`; and item `B` in `P0`, *when* `X` is reparented under `B` and stays Free, naming no workphase, *then* it is accepted, and `X` and `X2` are in `P0`, Active, with no workphase, no position and `positionScope` `"none"`. *When* `Y` is reparented the same way, *then* it is still Backlog, with no position. *When* `Z` is, *then* it is still Done, with `completedAt` `t`. *When* a write names a workphase for any of them, *then* it is refused ([ATT-9.22](att-9-workphase-a-write-leaves.md)).

**Automation test:** —

## ATT-5.17 — A reparent between two places that use no workflow changes no status or workphase

**Priority:** P2 · **Status:** Planned · **Rule:** wiki item-attachment §9

*Given* projects `P0` and `P3`, neither of which uses a workflow, Free Active item `X` in `P0` with no workphase, Free Done item `Z` with `completedAt` `t`, and item `B` in `P3`, and item `V` with no project, *when* `X` and `Z` are reparented under `B`, and `V` is reparented under an item of `P0`, staying Free, *then* each is accepted, and each has the project of its new parent, its own status as it was, no workphase, and no position. `Z`'s `completedAt` is still `t`.

**Automation test:** —

## ATT-5.18 — The moving item's detached descendants arrive in a project that uses a workflow as the item does

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-attachment §9, wiki item-positioning §7.3, wiki item-status §7.1

*Given* workflow `W`, with workphase `Doing`; project `N`, which uses no workflow; and project `V`, on workflow `W2`, with workphases `v1` and `v2`, holding Free Active item `B` in `v1` at `5.0` and Free Backlog item `Q` at `6.0`, the last of `W2`'s order. In `N`, Free Active item `X` has no workphase, and:
- attached child `S`, with no workphase, at sibling position `s`;
- detached children `C1`, Free and Active, holding `Doing`, a workphase of `W`, which `N` doesn't use, set by a direct database edit (the reparent into `N` is [ATT-5.16](att-5-cross-project-reparenting.md)'s); `C2`, Free Backlog, at `2.0`; and `C3`, Free Done, with `completedAt` `t`;
- `C1`'s detached children `G1`, Free and Active, holding `Doing`, and `G2`, Free Backlog, at `3.0`.

*When* `X` is reparented under `B` and stays Free, naming no workphase, *then* it is accepted, every item of the subtree is in `V`, and:
- `C1` and `G1` are still Active and hold no workphase. A board of `W2` lists both in Unsorted's `invalidItems`, as it lists `X` ([ATT-5.11](att-5-cross-project-reparenting.md)).
- `C2` and `G2` are still Backlog, and each takes a place at the end of `W2`'s order, after `Q`'s `6.0`: neither keeps `2.0` or `3.0`. `B` and `Q` keep `5.0` and `6.0`. The order among `X`, `C2` and `G2` isn't stated, so the case asserts none.
- `C3` is still Done, with `completedAt` `t`, and holds no workphase and no position. Its `positionScope` is `"none"`.
- `S` is still attached to `X`, holds no workphase, and keeps its status, its position `s` and its `positionScope` `"attached-siblings"`.
- `C1`'s activity and `G1`'s each gain one entry, `Moved from "Doing" to no workphase`. `C2`, `G2`, `C3` and `S` gain no workphase or status entry.

**Beyond the wiki:** the activity entries on `C1` and `G1`. By wiki item-status §7.1, a write that changes an item's workphase records an entry, and the section says a parent's status change records nothing on an Attached descendant, since nothing is written to it. It doesn't say a descendant whose workphase the reparent clears counts as an item the write changed. The case reads it as one.

**Automation test:** —
