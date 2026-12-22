# TC-7 — Placement intents from the board gesture

**Next ID:** TC-7.28

Which gesture or band produces which request is [`../board-drag-interaction/`](../board-drag-interaction/INDEX.md)'s. These cases hold the request's form and what the server resolves it to. A placement that takes a path wiki item-positioning §2 already has, as an empty region, the Done column and the middle band do, is asserted with the DRAG case that makes the request: [DRAG-3.3](../board-drag-interaction/drag-3-card-column-bands.md), [DRAG-3.41](../board-drag-interaction/drag-3-card-column-bands.md), [DRAG-3.33](../board-drag-interaction/drag-3-card-column-bands.md) and [DRAG-4.12](../board-drag-interaction/drag-4-attach-and-stub-placement.md). What a legal parent is, and what attaching means, is [`../item-attachment/`](../item-attachment/INDEX.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| TC-7.1 | "First in list" is an ordinary before-anchor request on the first rendered item | P0 | Automated |
| TC-7.2 | "Last in list" is an ordinary after-anchor request on the last rendered item | P0 | Automated |
| TC-7.3 | First and last are read off the rendered order, with ties broken by creation time | P1 | Automated |
| TC-7.4 | The first visible item is the right anchor under a narrow view | P0 | Automated |
| TC-7.10 | An anchor outside the resulting scope is rejected, and nothing commits | P1 | Automated |
| TC-7.11 | An attach with a placement resolves among the new parent's children, after the reparent | P0 | Automated |
| TC-7.13 | A detach with a placement resolves in the workflow scope, against the anchor | P0 | Automated |
| TC-7.14 | A cross-project reparent is positioned like any other | P1 | Automated |
| TC-7.19 | The cross-workflow reparent that's allowed nulls no position | P1 | Automated |
| TC-7.20 | An item a project move leaves in another workflow's workphase shows in Unsorted | P1 | Automated |
| TC-7.21 | A Free item moved between a project that uses no workflow and one that uses a workflow enters or leaves the order | P1 | Automated |
| TC-7.22 | A Done Card's Stubs are anchorable and place normally | P0 | Automated |
| TC-7.23 | An item holding a workphase its project's workflow doesn't use is in that workflow's order | P1 | Automated |
| TC-7.24 | A status-only move to Backlog keeps the item's position, and gives one with none the append fallback | P0 | Automated |
| TC-7.25 | First and last in the Backlog list are anchor requests on its first and last rendered items | P0 | Automated |
| TC-7.26 | A project that comes to use a workflow, having used none, places its Free Backlog and Active items that hold no position at the end of the order, oldest first | P1 | Automated |
| TC-7.27 | The items of a project's descendants that come to use the workflow through it join one oldest-first order with its own | P1 | Automated |

---

## TC-7.1 — "First in list" is an ordinary before-anchor request on the first rendered item

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.1

*Given* a target context (a merged column, an expanded sub-row, or a parent's Stub list) rendering `A` (`2.0`), `B` (`3.0`) and `C` (`4.0`), with `A` the true first item of its scope, *when* item `X` is placed first in the list, *then* the request is `{anchorId: A, side: before}`, with nothing else to mark it as first, and `X`'s position is `1`: the floor-bounded prepend any placement before `A` gets ([TC-2.5](part-2-anchor-resolution.md)).

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `client/src/components/workflow/dragRequest.test.ts`

## TC-7.2 — "Last in list" is an ordinary after-anchor request on the last rendered item

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.1

*Given* the same target context rendering `A`, `B` and `C` (`4.0`), *when* `X` is placed last in the list, *then* the request is `{anchorId: C, side: after}`. `X`'s position is `5` if `C` is the true last item of its scope ([TC-2.4](part-2-anchor-resolution.md)), or `4.2` if an item the view doesn't show follows `C` at `4.4`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `client/src/components/workflow/dragRequest.test.ts`

## TC-7.3 — First and last are read off the rendered order, with ties broken by creation time

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.1, wiki positioning §1

*Given* a target context whose two leading items, `A` and `B`, have the same `position`, with `A` created first, *when* an item is placed first in the list, *then* the request's anchor is `A`, the item the tie-break sorts first ([TC-5a.5](part-5a-client-reconciliation.md)). *And given* its two trailing items tie, *when* an item is placed last, *then* the anchor is the one of them created later.

**Automation test:** `client/src/components/workflow/dragRequest.test.ts`

## TC-7.4 — The first visible item is the right anchor under a narrow view

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.1

*Given* the true order `Z` (`1.0`), `A` (`2.0`), `B` (`3.0`), in a view that shows only `A` and `B`, *when* `X` is placed first in the list, *then* the request is `{anchorId: A, side: before}`, `X`'s position is `1.5`, between `Z` and `A`, and the view reads `X, A, B`: first in the list the user was looking at. `X` isn't placed ahead of `Z`, an item the user never saw.

**Automation test:** `tests/api/itemRepositioningCrossColumn.spec.ts`, `client/src/components/workflow/dragRequest.test.ts`

## TC-7.10 — An anchor outside the resulting scope is rejected, and nothing commits

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §2, wiki item-positioning §7.1

*Given* Free Card `X`, Card `P` with attached children `S1` and `S2`, and Card `Q` with attached child `T1`, *when* one request attaches `X` to `P` but names `T1` as its anchor, *then* it is rejected with a 400, and `X` is unchanged: still Free, with the same parent, workphase and position ([ATT-3.13](../item-attachment/att-3-reparent-placement-atomicity.md)). Each of these is rejected the same way, and changes nothing:

- a move of Free item `F` that reparents nothing, naming `T1`, which is scoped to `Q`'s attached children, not the workflow;
- a move naming an anchor in another workflow;
- a move naming the moving item itself, which is never in its own scope ([TC-X.6](cross-cutting-regression.md)).

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `server/tests/routes/items.hierarchy.test.ts`

## TC-7.11 — An attach with a placement resolves among the new parent's children, after the reparent

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.1, wiki item-positioning §7.2

*Given* Free Card `X` at workflow position `50.0`, and Card `P` with attached children `S1` (`1.0`) and `S2` (`2.0`), *when* one request attaches `X` to `P` with `{anchorId: S1, side: after}`, *then* it's accepted, though `S1` isn't in `X`'s scope when the request arrives: the anchor is checked against where `X` will be. `X`'s position is `1.5`, drawn from `P`'s children. It isn't `50.0` kept, or a value resolved among `X`'s old workflow neighbors.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`

## TC-7.13 — A detach with a placement resolves in the workflow scope, against the anchor

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.2

*Given* attached child `X` of `P` at sibling-scoped `2.0`, and Free Cards `F1` (`10.0`) and `F2` (`11.0`) in the same workflow, *when* one request detaches `X` with `{anchorId: F1, side: after}`, *then* `X` is Free, still naming `P` as its parent ([ATT-7.1](../item-attachment/att-7-detach-preserves-parent.md)), and its position is `10.5`, not `2.0`.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`

## TC-7.14 — A cross-project reparent is positioned like any other

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.3

*Given* projects `P1` and `P2` on the same workflow, Free Card `X` in `P1` at `5.0`, Card `Q` in `P2` with attached children `Q1` (`1.0`) and `Q2` (`2.0`), and Free item `B` in `P2`, *when* `X` is attached to `Q` with `{anchorId: Q1, side: after}`, *then* `X`'s position is `1.5`, as for the same attach within one project ([TC-7.11](part-7-board-placement-intents.md)). *And given* `X` is a detached child of an item in `P1`, *when* it is instead reparented to `B` with no placement and stays Free, *then* its position is still `5.0`: the project change doesn't re-resolve it ([ATT-3.10](../item-attachment/att-3-reparent-placement-atomicity.md)). The project cascade is [ATT-5](../item-attachment/att-5-cross-project-reparenting.md)'s.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## TC-7.19 — The cross-workflow reparent that's allowed nulls no position

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.3, wiki item-positioning §2.1

*Given* project `P1` on workflow `WF1` and project `P2` on `WF2`; Free item `X` in `P1` at `5.0`, with attached child `X1` at sibling-scoped `1.0` and no detached descendant; and Card `B` in `P2`, with attached children `B1` (`1.0`) and `B2` (`2.0`), *when* `X` is attached to `B` with `{anchorId: B1, side: after}`, *then* `X`'s position is `1.5`, among `B`'s attached children, and `X1`'s is still `1.0`, scoped to `X`. No moved item's position is `null`. *When* `X` is attached to `B` with no placement instead, *then* its position is `3`, by the append fallback among `B`'s children. The cross-workflow reparents that are refused are [ATT-5.9](../item-attachment/att-5-cross-project-reparenting.md)'s.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## TC-7.20 — An item a project move leaves in another workflow's workphase shows in Unsorted

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.3, wiki project-tree §6, wiki boards-columns-unsorted §3, wiki boards-columns-unsorted §10

*Given* project `P1`, which has no workflow of its own, under project `Q1` on workflow `WF1`; Free item `X` in `P1` at workphase `w1` of `WF1`; and project `Q2` on workflow `WF2`, which has workphases, *when* `P1` is moved under `Q2`, *then* the move is accepted, `X.workphaseId` is still `w1`, and a board of `WF2` lists `X` under Unsorted.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## TC-7.21 — A Free item moved between a project that uses no workflow and one that uses a workflow enters or leaves the order

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.3, wiki item-positioning §2.1, wiki item-attachment §9

*Given* project `P0`, which uses no workflow, holding Free Backlog item `X` and Free Active item `Y`, each with no position, and project `P1` on a workflow whose true last Free Backlog or Active item is at `6.0`, with item `B` in `P1`, *when* `X` is reparented under `B` and stays Free, with no placement, *then* `X`'s position is `7`, by the append fallback, and its `positionScope` is `"workflow"`. *When* `Y` is reparented the same way, *then* its position is `8`. *When* `X` is reparented back under an item in `P0`, *then* its position is `null` and its `positionScope` is `"none"`. *When* the first write names an anchor and a side for `X`, *then* `X` is placed there.

**Automation test:** `tests/api/itemReparenting.spec.ts`

## TC-7.22 — A Done Card's Stubs are anchorable and place normally

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.4

*Given* Free Done Card `P`, with no position and `completedAt` set, and attached children `S1` (`1.0`) and `S2` (`2.0`), *when* an item is attached to `P` with `{anchorId: S1, side: after}`, *then* it's accepted, and the item's position is `1.5`, among `P`'s attached children. `P` itself can't be an anchor ([TC-2.37](part-2-anchor-resolution.md)); its Stubs can. The rest of the attach is [ATT-6.4](../item-attachment/att-6-attaching-to-done-parent.md)'s.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`

## TC-7.23 — An item holding a workphase its project's workflow doesn't use is in that workflow's order

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* Free Active item `X`, left in workphase `w1` of `WF1` in a project now on `WF2` by [TC-7.20](part-7-board-placement-intents.md)'s project move, *when* `X` is read through the API, *then* its `positionScope` is `"workflow"`, and it is in `WF2`'s order: a placement for another item may name `X` as its anchor, and a reindex of `WF2`'s scope renumbers it. What the move does to its `position` isn't asserted.

**Automation test:** `server/tests/routes/items.crossProject.test.ts`

## TC-7.24 — A status-only move to Backlog keeps the item's position, and gives one with none the append fallback

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.4, wiki item-positioning §7.5, wiki item-positioning §2.1

*Given* Free Active item `X` in a workphase at position `2.37`, and Free Done item `D` with no position, in a workflow whose true last Free Backlog or Active item is at `6.0`, *when* a move names only `status: backlog` for `X`, as a release in the Backlog column's middle band or in an empty Backlog column does, *then* `X` is Backlog, with no workphase, and its position is exactly `2.37`. *When* a move names only `status: backlog` for `D`, *then* `D` is Backlog, and its position is `7`, by the append fallback. A move that names only `status: done` is [TC-6.14](part-6-active-done-split.md)'s.

**Automation test:** `server/tests/routes/items.status.test.ts`

## TC-7.25 — First and last in the Backlog list are anchor requests on its first and last rendered items

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §7.1, wiki item-positioning §7.4, wiki item-positioning §2

*Given* a workflow whose Free Backlog and Active items are, in its order: `Z` (`1.0`, Active), `B1` (`2.0`, Backlog), `A` (`2.5`, Active), `B2` (`3.0`, Backlog) and `Y` (`4.0`, Active), so its Backlog list renders `B1, B2`, and Free Active item `X` at `5.0`, *when* `X` is placed first in the Backlog list, *then* the request is `status: backlog` with `{anchorId: B1, side: before}`, and `X` is Backlog, with no workphase, at position `1.5`: between `Z` and `B1`, first in the list the user was looking at, and not ahead of `Z`. *When* `X` is placed last in the Backlog list instead, *then* the request is `status: backlog` with `{anchorId: B2, side: after}`, and `X`'s position is `3.5`, between `B2` and `Y`. A placement in an empty Backlog list is a status write with no anchor ([TC-7.24](part-7-board-placement-intents.md)).

**Automation test:** `tests/ui/drag-backlog-list.spec.ts`

## TC-7.26 — A project that comes to use a workflow, having used none, places its Free Backlog and Active items that hold no position at the end of the order, oldest first

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.3, wiki project-tree §6, wiki project-tree §10

*Given* workflow `W`, whose order holds Free items `A` at `1.0` and `B` at `2.0`, project `U` using `W`, and project `N`, which uses no workflow, holding Free items `X`, Backlog, created at 10:00, `Y`, Active, created at 09:00, and `Z`, Done, each with no position, and `S`, attached to `X` at sibling position `s`, *when* `N` is moved under `U`, by whichever project write reparents it, *then* `Y`'s position is `3` and `X`'s is `4`, each by the append fallback, the oldest placed first. `Z` holds no position, and `S` is still at `s`. *Starting again, when* a workflow is created for `N` instead, an order with no item yet, *then* `Y`'s position is `1.0` and `X`'s is `2`. *Given* two such items created at the same moment, *then* the one whose id sorts first is placed first.

**Automation test:** `tests/api/itemReparenting.spec.ts`, `server/tests/routes/projects.test.ts`

## TC-7.27 — The items of a project's descendants that come to use the workflow through it join one oldest-first order with its own

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §7.3

*Given* the workflow `W` and project `U` of [TC-7.26](part-7-board-placement-intents.md), and project `N`, which uses no workflow, with child project `N1`, which has no workflow of its own, and child project `N2`, which owns workflow `W2`; in `N` Free Backlog item `X`, created at 10:00; in `N1` Free Backlog item `Y`, created at 09:00, and Free Active item `V`, created at 11:00, each with no position; and in `N2` Free Backlog item `Q` at `5.0` of `W2`'s order, *when* `N` is moved under `U`, *then* `Y`'s position is `3`, `X`'s is `4` and `V`'s is `5`: one order across `N` and `N1`, oldest first, not `N`'s items before `N1`'s. `Q` is still at `5.0`, in `W2`'s order, since `N2` doesn't come to use `W`.

**Automation test:** `tests/api/itemReparenting.spec.ts`, `server/tests/routes/projects.test.ts`
