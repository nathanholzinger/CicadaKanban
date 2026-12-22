# TC-2 — Anchor and side resolution

**Next ID:** TC-2.60

The client cases (TC-2.11 and TC-2.27–2.30) hold for any client that keeps a locally ordered list. What the board adds is [DRAG-6](../board-drag-interaction/drag-6-preview-reconciliation.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| TC-2.1 | An item placed between two neighbors lands strictly between them | P0 | Automated |
| TC-2.2 | Coarsest-fit rounding | P0 | Automated |
| TC-2.4 | Append fallback: after the true last item | P0 | Automated |
| TC-2.5 | Prepend fallback: before the true first item, floor-bounded and never negative | P0 | Automated |
| TC-2.7 | Bootstrap: an empty scope starts at `1.0`, and an empty workphase isn't an empty scope | P0 | Automated |
| TC-2.9 | A narrow view can't leapfrog an unseen true neighbor | P0 | Automated |
| TC-2.11 | The client never computes a position: its requests carry relative intent only | P0 | Automated |
| TC-2.12 | Precision exhaustion reindexes the scope, then retries the insert | P0 | Automated |
| TC-2.13 | `positionScope` is `"attached-siblings"` for an attached child | P1 | Automated |
| TC-2.18 | `position` is a number or `null` | P2 | Automated |
| TC-2.19 | Detaching reassigns a fresh workflow-scoped position | P0 | Automated |
| TC-2.20 | Attaching reassigns a fresh position among the new siblings | P0 | Automated |
| TC-2.21 | Reparenting while staying attached reassigns a fresh position | P0 | Automated |
| TC-2.23 | A redundant re-attach to the same parent leaves the position alone | P1 | Automated |
| TC-2.24 | A workphase-only move with no placement keeps the position | P0 | Automated |
| TC-2.27 | Optimistic feedback is ordinal: an index, not a number | P0 | Automated |
| TC-2.28 | Under a narrow view, the server's answer renders exactly as the preview did | P0 | Automated |
| TC-2.29 | The preview holds when the anchor's own position is still in flight | P1 | Automated |
| TC-2.30 | A pending item is never represented as `position: null` | P0 | Automated |
| TC-2.31 | A move within the item's own workphase that names no placement appends it | P2 | Automated |
| TC-2.32 | A write can't name a final position | P1 | Automated |
| TC-2.33 | A Free item's true neighbor, or its anchor, can be in another project on the same workflow | P1 | Automated |
| TC-2.34 | An anchor given as an empty string names no item, and is refused | P2 | Automated |
| TC-2.36 | An item created with no placement is placed after the scope's true last item | P1 | Automated |
| TC-2.37 | An anchor with no position, or one that doesn't exist, is rejected | P1 | Automated |
| TC-2.38 | A Free item's comparison scope is its project's workflow, whatever workphase it holds or lacks | P0 | Automated |
| TC-2.39 | `positionScope` is `"workflow"` for a Free Backlog or Active item in a project that uses a workflow | P1 | Automated |
| TC-2.40 | `positionScope` is `"none"` for a Free Done item | P1 | Automated |
| TC-2.41 | `positionScope` is `"none"` for a Free item with no project, or whose project uses no workflow | P1 | Automated |
| TC-2.42 | `positionScope` is `"workflow"` for a parentless item that holds the attachment flag | P1 | Automated |
| TC-2.43 | A parent's workphase or status change leaves its attached children's positions alone | P0 | Automated |
| TC-2.45 | A workflow that loses its last workphase, or gains its first, leaves its Free items' positions alone | P1 | Automated |
| TC-2.46 | Projects that use one workflow share one order, and a project that owns another has its own | P0 | Automated |
| TC-2.47 | A create can place a Free item by an anchor and a side | P0 | Automated |
| TC-2.48 | A create with a side alone places a Free item first or last in its workflow's order | P0 | Automated |
| TC-2.49 | A create's anchor the new item can't be placed against is refused, and nothing is created | P1 | Automated |
| TC-2.50 | A create naming an anchor with no side, or a side that's neither `before` nor `after`, is refused | P1 | Automated |
| TC-2.51 | A create's placement for an item that ends in no order is refused | P0 | Automated |
| TC-2.52 | A move with a side alone places a Free item first or last in its workflow's order | P0 | Automated |
| TC-2.53 | A write that changes an item's scope places it by a side alone in its new scope | P1 | Automated |
| TC-2.54 | A move naming a side that's neither `before` nor `after` is refused, with an anchor or without | P1 | Automated |
| TC-2.55 | An unread scope field or a `null` placement supplies no move intent, and a move names at least one of five things | P1 | Automated |
| TC-2.56 | A move naming an anchor with no side is refused | P1 | Automated |
| TC-2.57 | A neighbor that fails two ways is refused, and the message names one of its faults | P2 | Automated |
| TC-2.58 | An unread scope field or a `null` placement supplies no move intent, and a move names at least one of six things | P1 | Planned, replaces TC-2.55 |
| TC-2.59 | A change of tracking keeps the item's position, and reindexes nothing | P0 | Planned |

---

## TC-2.1 — An item placed between two neighbors lands strictly between them

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §3

*Given* items at `1.0` and `2.0`, adjacent in a comparison scope, *when* an item is moved with the item at `1.0` as its anchor and side `after`, *then* its position is `1.5`: strictly between the two, and the coarsest value that fits ([TC-2.2](part-2-anchor-resolution.md)).

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `tests/api/itemRepositioningAttachedSiblings.spec.ts`

## TC-2.2 — Coarsest-fit rounding

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §3

*Given* neighbors at `1.5` and `2.0`, *when* an item is placed between them, *then* its position is `1.8`: the first value, searching 0 decimal places, then 1, then 2 and on, that falls strictly between them. The raw midpoint, `1.75`, isn't used.

**Automation test:** `server/tests/lib/positionResolver.test.ts`

## TC-2.4 — Append fallback: after the true last item

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §3

*Given* anchor `A` at `2.4`, the true last item in its comparison scope, *when* an item is placed after `A`, *then* its position is `3`: `A`'s position plus `1.0`, rounded. It isn't `3.4`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.5 — Prepend fallback: before the true first item, floor-bounded and never negative

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §3

*Given* anchor `A` at `1.0`, the true first item in its comparison scope, *when* an item is placed before `A`, *then* its position is `0.5`: the coarsest fit between a floor of `0.0` and `A`, not `A`'s position minus `1.0`. *And when* that prepend is repeated, each new item placed before the current true first item, *then* every position resolved is greater than `0.0`, however many times it repeats. A reindex may renumber the scope along the way ([TC-2.12](part-2-anchor-resolution.md)), but no position reaches `0.0` or below.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `tests/api/itemRepositioningAttachedSiblings.spec.ts`

## TC-2.7 — Bootstrap: an empty scope starts at `1.0`, and an empty workphase isn't an empty scope

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §3, wiki item-positioning §2

*Given* a workflow with no positioned item in any workphase, *when* an item is created in it with no placement, or moved in with no position to keep, *then* its position is `1.0`. The same holds for the first attached child of a parent that has none. *And given* a workflow whose workphase `W2` is empty while `W1` holds an item at `3.0`, *when* an item is created in `W2` with no placement, *then* its position is `4`, not `1.0`: the scope is the whole workflow, so an empty workphase never bootstraps on its own.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `server/tests/lib/positionResolver.test.ts`

## TC-2.9 — A narrow view can't leapfrog an unseen true neighbor

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §2, wiki positioning §3

*Given* the true order `A` (`1.0`), `B` (`2.8`), `C` (`3.0`), `D` (`4.0`), and a view that shows only `A`, `C` and `D`, *when* `D` is placed before `C`, *then* its position is `2.9`: between `C` and its true predecessor `B`. It's never below `2.8`, which would put `D` ahead of `B`, an item the view never saw.

**Automation test:** `tests/api/itemRepositioningCrossColumn.spec.ts`

## TC-2.11 — The client never computes a position: its requests carry relative intent only

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §2, wiki positioning §5

*Given* any client write that places an item (a board drop, a sibling reorder, or an inline create), *when* the request is sent, *then* it names what the placement is relative to (an anchor and a side, a workphase, a status, a parent, or a combination) and carries no `position` value. What the client shows meanwhile is [TC-2.27](part-2-anchor-resolution.md)'s and [TC-2.30](part-2-anchor-resolution.md)'s: an index, with the item's `position` left as it was.

**Automation test:** `tests/ui/item-positioning.spec.ts`, `client/src/components/workflow/dragRequest.test.ts`, `client/src/components/workflow/placement.test.ts`

## TC-2.12 — Precision exhaustion reindexes the scope, then retries the insert

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §3, wiki positioning §6

*Given* two adjacent items so close that no value at the search's maximum decimal depth falls strictly between them, *when* an item is placed between them, *then* the scope is first reindexed to clean sequential values in its current order ([TC-5.1](part-5-reindex.md)), and the item is then placed strictly between the same two neighbors' new values. The write succeeds.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.13 — `positionScope` is `"attached-siblings"` for an attached child

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* an item with a parent and the attachment flag set, *when* it is read through the API, *then* its `positionScope` is `"attached-siblings"`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.18 — `position` is a number or `null`

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-positioning §1, wiki item-positioning §2

*Given* any item, *when* it is read through the API, *then* its `position` is a number or `null`, and nothing else. `positionScope` sits beside it, and doesn't change its shape.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.19 — Detaching reassigns a fresh workflow-scoped position

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §4, wiki item-positioning §2.1

*Given* attached child `X` of `P` at sibling-scoped `1.0`, in a workflow whose true last Free item is at `7.0`, *when* `X` is detached with no placement, *then* its position is `8`, by the append fallback in the workflow scope, and its `positionScope` is `"workflow"`. The sibling-scoped `1.0` isn't kept.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.20 — Attaching reassigns a fresh position among the new siblings

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §4, wiki item-positioning §2.1

*Given* Free item `X` at workflow position `5.0`, and `P` whose attached children's true last is at `2.0`, *when* `X` is attached to `P` with no placement, *then* its position is `3`, by the append fallback among `P`'s attached children, and its `positionScope` is `"attached-siblings"`. *And given* `P` has no attached children, *then* it's `1.0` ([TC-2.7](part-2-anchor-resolution.md)). The workflow-scoped `5.0` isn't kept.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `server/tests/routes/items.hierarchy.test.ts`

## TC-2.21 — Reparenting while staying attached reassigns a fresh position

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §4, wiki item-positioning §2.1

*Given* attached child `X` of `A` at `1.0`, and `B` whose attached children's true last is at `4.0`, *when* `X` is reparented to `B` and stays attached, with no placement, *then* its position is `5`, among `B`'s attached children. `A`'s `1.0` isn't kept.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.23 — A redundant re-attach to the same parent leaves the position alone

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §4, wiki item-positioning §2.1

*Given* `X`, attached to `P` at position `p`, *when* a write attaches `X` to `P` again, *then* `X.position` is still `p`: its scope didn't change, so nothing is reassigned.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `server/tests/routes/items.hierarchy.test.ts`

## TC-2.24 — A workphase-only move with no placement keeps the position

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §4, wiki item-positioning §2, wiki item-positioning §2.1

*Given* Free item `X` at a position the append fallback wouldn't produce, such as `2.37`, *when* `X` moves to another workphase of the same workflow with no placement, *then* `X.position` is exactly `2.37`: its scope is the workflow either way. *And given* `X` has no position to keep, as a reopened done item has none ([TC-6.17](part-6-active-done-split.md)), *then* it takes the append fallback instead.

**Automation test:** `server/tests/routes/items.test.ts`, `server/tests/routes/items.positioning.test.ts`

## TC-2.27 — Optimistic feedback is ordinal: an index, not a number

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §5

*Given* a rendered list `A, C, E`, and item `X` placed after `A`, *when* the client shows the placement before the server responds, *then* `X` is rendered at index 1 (`A, X, C, E`), and `X.position` isn't given a value to put it there. The order comes from the placement, not from a sort by `position`.

**Automation test:** `client/src/components/workflow/itemListOps.test.ts`

## TC-2.28 — Under a narrow view, the server's answer renders exactly as the preview did

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §5

*Given* the true order `A, B, C, D, E`, and a client that has loaded only `A, C, E`, *when* the client places `X` after `A`, *then* the server resolves `X` between `A` and `B`, and the client's list, sorted with the server's value, reads `A, X, C, E`. *When* it instead places `X` before `C`, *then* the server resolves `X` between `B` and `C`, and the list again reads `A, X, C, E`. Either way, the order after the response is the one the preview drew ([TC-2.27](part-2-anchor-resolution.md)).

**Automation test:** `tests/api/itemRepositioningCrossColumn.spec.ts`, `client/src/components/workflow/itemWriteReconciliation.test.ts`

## TC-2.29 — The preview holds when the anchor's own position is still in flight

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §5

*Given* item `Y`, just placed, with its write still pending, *when* the client places `X` after `Y` at once, *then* the preview shows `X` directly after `Y`. *And when* both responses have landed and been reconciled ([TC-5a.1](part-5a-client-reconciliation.md)), *then* `X` is still directly after `Y`.

**Automation test:** `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/workflow/itemWriteReconciliation.test.ts`

## TC-2.30 — A pending item is never represented as `position: null`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* an item whose position write is in flight, *when* the client marks it pending, *then* its `position` is exactly what it was before the write, not `null`, and a separate marker shows that it's pending. *And when* the list re-sorts while the write is pending, for example because another item's response lands, *then* the pending item keeps its place. It doesn't jump to the front, as a `null` counted as `0` would ([TC-5a.5](part-5a-client-reconciliation.md)).

**Automation test:** `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/workflow/itemWriteReconciliation.test.ts`

## TC-2.31 — A move within the item's own workphase that names no placement appends it

**Priority:** P2 · **Status:** Automated · **Rule:** wiki positioning §3, wiki item-positioning §2

*Given* Free item `X` at `1.0` in workphase `W1`, in a workflow whose true last Free item other than `X` is at `2.0`, *when* a move names `X`'s own workphase and no placement, *then* `X.position` is `3`, by the append fallback, as for a create with no placement. Only a move to a different workphase keeps the position ([TC-2.24](part-2-anchor-resolution.md)).

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.32 — A write can't name a final position

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §2

*Given* Free items `X` at `2.0` and `A` at `4.0` in one workflow, *when* a move names `position: 3.0` for `X`, alone or with `{anchorId: A, side: after}`, *then* it's refused with a 400 whose message says to name an anchor and side instead, and `X.position` is still `2.0`. *And when* a request asks to set several items' positions outright, *then* no endpoint takes it: it gets a 404, and no position changes.

**Automation test:** `server/tests/routes/items.test.ts`

## TC-2.33 — A Free item's true neighbor, or its anchor, can be in another project on the same workflow

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §3, wiki item-positioning §2

*Given* projects `P1` and `P2` on one workflow, and, in one workphase, Free items `A` (`1.0`), `D` (`3.0`) and `C` (`5.0`) in `P1` and `B` (`2.0`) in `P2`, *when* `C` is placed after `A`, as `P1`'s board asks, since it doesn't show `B`, *then* `C`'s position is `1.5`: `A`'s true neighbor is `B`, whatever its project ([TC-2.9](part-2-anchor-resolution.md)). *And when* `C` is instead placed with `{anchorId: B, side: after}`, *then* it's accepted, and `C`'s position is `2.5`, between `B` and `D`: `B` is in `C`'s scope, though not in its project.

**Automation test:** `tests/api/itemRepositioningCrossProject.spec.ts`

## TC-2.34 — An anchor given as an empty string names no item, and is refused

**Priority:** P2 · **Status:** Automated · **Rule:** wiki positioning §2, wiki row-references §1

*Given* item `X` in workphase `W1`, and items `A`, `C` and `E` in `W2`, *when* a move of `X` into `W2` names `""` as its anchor, on either side, *then* it's refused with a 400, and nothing in it is written: `X` is still in `W1`, at the same position. No fallback reads the empty string as `anchorId: null`, which names no anchor and would move `X` into `W2` at its kept position ([TC-2.24](part-2-anchor-resolution.md)). An anchor that doesn't exist is [TC-2.37](part-2-anchor-resolution.md)'s.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.36 — An item created with no placement is placed after the scope's true last item

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §3, wiki item-positioning §2

*Given* a workflow whose true last Free Backlog or Active item is at `4.2`, in any of its workphases or in none, *when* a top-level Free item is created in a project that uses it, as Backlog or as Active in any workphase, with no placement, *then* its position is `5`, as if placed after that item ([TC-2.4](part-2-anchor-resolution.md)). A create that names nothing makes a Backlog item ([STAT-4.1](../item-status/stat-4-a-create.md)), which takes the same place.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.37 — An anchor with no position, or one that doesn't exist, is rejected

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §2, wiki item-positioning §7.1

*Given* a Free Done item `D`, with no position, *when* a move names `D` as its anchor, *then* the request is rejected with a 400, and nothing in it is written: no status change, no workphase change and no position. *And when* a move names an anchor id that no item has, *then* it's rejected the same way. No fallback ignores the anchor and appends instead.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.positioning.test.ts`

## TC-2.38 — A Free item's comparison scope is its project's workflow, whatever workphase it holds or lacks

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* a workflow with workphases `W1` and `W2`, and in a project that uses it Free Active items `A` (`1.0`) and `C` (`3.0`) in `W1`, `B` (`2.0`) in `W2`, Free Backlog item `E` (`4.0`) with no workphase, and Free Active item `F` (`5.0`) with no workphase, and an attached child of `A` at `1.2`, *when* an item is placed after `A` in `W1`, *then* its position is `1.5`: `A`'s true neighbor is `B`, in another workphase, whether the column shows `W1` alone or both. *When* an item is placed after `F`, *then* its position is `6`: `F` is the true last item of the scope though it holds no workphase, and a move may name `E` or `F` as its anchor. The attached child is scoped to its parent, so it's no neighbor of a Free item.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `tests/api/itemRepositioningCrossColumn.spec.ts`

## TC-2.39 — `positionScope` is `"workflow"` for a Free Backlog or Active item in a project that uses a workflow

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* Free items, top-level or detached children, in a project that uses a workflow: an Active item in one of its workphases, a Backlog item with no workphase, an Active item with no workphase, and an Active item holding a workphase of another workflow, *when* each is read through the API, *then* each one's `positionScope` is `"workflow"`.

**Automation test:** `server/tests/routes/boards.test.ts`, `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.positioning.test.ts`

## TC-2.40 — `positionScope` is `"none"` for a Free Done item

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki item-positioning §6

*Given* a Free Done item, in a project that uses a workflow, *when* it is read through the API, *then* its `positionScope` is `"none"`, and its `position` is `null`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.41 — `positionScope` is `"none"` for a Free item with no project, or whose project uses no workflow

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* a Backlog or Active Free item with no project, and one in a project that uses no workflow, its own or an ancestor's, *when* each is read through the API, *then* its `positionScope` is `"none"`, and its `position` is `null`: the same value as a Free Done item's, for a different reason. An Attached child instead remains in its parent's attached-sibling scope ([TC-2.13](part-2-anchor-resolution.md)), even when it has no project.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.42 — `positionScope` is `"workflow"` for a parentless item that holds the attachment flag

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2

*Given* a direct database edit has left a Backlog or Active item in a project that uses a workflow with no `parentId` and its attachment flag set, *when* its `positionScope` is computed, *then* it is `"workflow"`, not `"attached-siblings"`, which needs both the flag and a parent. A create, edit or move cannot make this stored state ([ATT-1.8](../item-attachment/att-1-free-attached-state.md), [ATT-1.14](../item-attachment/att-1-free-attached-state.md)).

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-2.43 — A parent's workphase or status change leaves its attached children's positions alone

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2.1, wiki item-status §5

*Given* attached child `X` of Free Active item `P` at position `p`, *when* `P` moves to another workphase, is set to `backlog`, and is set to `done`, *then* after each write `X.position` is still `p`, and `X`'s row is otherwise as it was: `X` is scoped to its parent either way, and nothing is written to it. The Done case is also [TC-6.15](part-6-active-done-split.md)'s.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## TC-2.45 — A workflow that loses its last workphase, or gains its first, leaves its Free items' positions alone

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki item-status §2.3

*Given* a workflow whose single workphase `Todo` holds Free Active items `A` (`1.0`) and `C` (`3.0`), and a Free Backlog item `B` (`2.0`), all in one project, *when* `Todo` is deleted, *then* `A`, `B` and `C` keep `1.0`, `2.0` and `3.0`, and each one's `positionScope` is still `"workflow"`. An item placed after `A` is at `1.5`, between `A` and `B`. *When* a workphase is then created in the workflow, *then* all three still have the same positions and scope.

**Automation test:** `server/tests/routes/items.status.test.ts`

## TC-2.46 — Projects that use one workflow share one order, and a project that owns another has its own

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki project-tree §10

*Given* project `P`, which owns workflow `W`, its child project `Q`, which inherits `W`, and project `R`, which owns workflow `W2`, and Free items: `A`, Backlog with no workphase, in `P`; `B`, Active in a workphase of `W`, in `Q`; `C`, Active in `P` and holding a workphase of `W2` by a direct database edit; and `E`, Active in a workphase of `W2`, in `R`, *when* a move names `B` as the anchor for `A`, *then* it is accepted, and `A` is placed beside `B`. *When* a move names `E` as the anchor for `A`, *then* it is refused with a 400, and `A` is unchanged. *When* a reindex fires in `W`'s scope, *then* `A`, `B` and `C` are renumbered together, in their combined order, and `E` is not. `C`'s `positionScope` is `"workflow"`. An Attached child's position is compared only with its parent's other attached children, whatever project they are in.

**Automation test:** `server/tests/routes/items.status.test.ts`

## TC-2.47 — A create can place a Free item by an anchor and a side

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki positioning §2, wiki positioning §3

*Given* a workflow whose Free Backlog and Active items are `A` (`1.0`) and `B` (`2.0`), in a project that uses it, each of these from that starting state:

- *when* a Backlog item is created with `{anchorId: A, side: after}`, *then* its position is `1.5`;
- *when* a Backlog item is created with `{anchorId: A, side: before}`, *then* it's `0.5` ([TC-2.5](part-2-anchor-resolution.md));
- *when* an Active item is created in one of the workflow's workphases with `{anchorId: B, side: after}`, *then* it's `3` ([TC-2.4](part-2-anchor-resolution.md)).

In each, `A` and `B` keep their positions, and the new item's `positionScope` is `"workflow"`. *And given* `B` is instead in another project that uses the same workflow, *when* an item is created in `A`'s project with `{anchorId: B, side: before}`, *then* it's accepted, at `1.5`: `B` is in the new item's scope, though not in its project ([TC-2.33](part-2-anchor-resolution.md)).

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.48 — A create with a side alone places a Free item first or last in its workflow's order

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki item-positioning §2.2, wiki positioning §2, wiki positioning §3

*Given* a workflow whose Free Backlog and Active items sit at `1.0` and `2.0`, in a project that uses it, each of these from that starting state:

- *when* a Backlog item is created with `side: 'before'` alone, *then* its position is `0.5`;
- *when* one is created with `side: 'after'` alone, *then* it's `3`;
- *when* one is created with `{anchorId: null, side: 'before'}`, *then* it's `0.5`, as with the side alone;
- *when* one is created with `side: null` alone, or with `{anchorId: null, side: null}`, *then* it's `3`, by the append fallback, as for a create that names neither ([TC-2.36](part-2-anchor-resolution.md)).

*And given* a workflow with no positioned Free item, *when* an item is created in it with either side alone, *then* its position is `1.0` ([TC-2.7](part-2-anchor-resolution.md)).

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.49 — A create's anchor the new item can't be placed against is refused, and nothing is created

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki positioning §2, wiki row-references §1

*Given* project `P` on workflow `W`, with Free Backlog item `A` (`1.0`), Free Done item `D` with no position, and Free item `F` with attached child `S`; and project `R` on workflow `W2`, with Free Backlog item `E`, *when* a Free item is created in `P` naming as its anchor, on either side:

- an id that no item has;
- `""`;
- `D`, which has no position;
- `E`, which is in `W2`'s order, not `W`'s;
- `S`, which is in `F`'s attached children's order, not the workflow's;

*then* each is refused with a 400, no item is created, and no item's position changes. *And when* a child of `F` is created with its attachment flag cleared, naming `S` as its anchor, *then* it's refused the same way: the new item's scope is its workflow's order, as its attachment flag settles it, not `F`'s attached children. No fallback ignores the anchor and appends instead. An attached child's create that names a Free item is [TC-3.7](part-3-attached-sibling-reorder.md)'s.

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.50 — A create naming an anchor with no side, or a side that's neither `before` nor `after`, is refused

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki positioning §2

*Given* Free Backlog item `A` in a project that uses a workflow, *when* an item is created in that project naming `anchorId: A` with no side, *then* it's refused with a 400. *When* one is created naming `side: 'middle'`, alone or with `anchorId: A`, *then* it's refused with a 400 whose `error` names `side`. In each, no item is created, and no item's position changes.

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.51 — A create's placement for an item that ends in no order is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki item-positioning §2.1

*Given* project `P` on a workflow, with Free Backlog item `A` (`1.0`) and Free item `F`, whose attached children are `S1` (`1.0`) and `S2` (`2.0`), and project `P0`, which uses no workflow, *when* an item is created in `P` as `status: done`, naming `{anchorId: A, side: after}` or `side: 'after'` alone, *then* each is refused with a 400, and no item is created. *When* an item is created with no project, or in `P0`, naming `side: 'before'` alone, *then* each is refused the same way. *And when* an attached child of `F` is created as `status: done` with `side: 'before'` alone, *then* it's accepted, Done, at `0.5`, first among `F`'s attached children: an Attached item is always in its siblings' order, so its placement is never refused for this.

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.52 — A move with a side alone places a Free item first or last in its workflow's order

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §2.2, wiki positioning §2, wiki positioning §3

*Given* Free Active item `X` at `2.0` in workphase `W1`, Free items `A` (`1.0`) and `C` (`3.0`) in the same workflow, and another workphase `W2`, each of these from that starting state:

- *when* a move names `side: 'before'` alone for `X`, *then* it's accepted, and `X` is at `0.5`, still in `W1`;
- *when* it names `side: 'after'` alone, *then* `X` is at `4`;
- *when* it names `{anchorId: null, side: 'after'}`, *then* `X` is at `4`, as with the side alone;
- *when* it names `{workphaseId: W2, side: 'before'}`, *then* `X` is in `W2` at `0.5`: the side places it, where `workphaseId` alone would keep its position ([TC-2.24](part-2-anchor-resolution.md)).

*And given* `X` is instead the true first, at `1.0`, before `A` (`2.0`) and `C` (`3.0`), *when* a move names `side: 'before'` alone for `X`, *then* `X` is at `1`: its own place isn't counted, so it lands before `A` by the prepend fallback.

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.53 — A write that changes an item's scope places it by a side alone in its new scope

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §4, wiki item-positioning §2.1, wiki item-positioning §6

*Given* a workflow whose Free Backlog and Active items sit at `1.0`, `2.0` and so on up to `7.0`, one of them `P`, whose attached children are `X` (`1.0`) and `S` (`2.0`), and another of them `Y`, and a Free Done item `Z` with no position, each of these from that starting state:

- *when* `X` is detached with `side: 'before'` alone, *then* its position is `0.5`, first in the workflow's order, and its `positionScope` is `"workflow"`;
- *when* `Y` is attached to `P` with `side: 'before'` alone, *then* its position is `0.5`, first among `P`'s attached children;
- *when* `Z` is set to `status: active` with `side: 'before'` alone, *then* its position is `0.5`, first in the workflow's order.

Without the side, each takes the append fallback instead ([TC-2.19](part-2-anchor-resolution.md), [TC-2.20](part-2-anchor-resolution.md), [TC-6.17](part-6-active-done-split.md)).

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.54 — A move naming a side that's neither `before` nor `after` is refused, with an anchor or without

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §2, wiki item-positioning §2.2

*Given* Free Active item `X` at `2.0` in workphase `W1`, Free item `A` in the same workflow, and another workphase `W2`, *when* a move of `X` names `side: 'middle'` alone, `{workphaseId: W2, side: 'middle'}`, or `{anchorId: A, side: 'middle'}`, *then* each is refused with a 400 whose `error` names `side`, and `X` is still in `W1` at `2.0`. A side with no anchor isn't ignored, and the move isn't read as one that names none.

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.55 — An unread scope field or a `null` placement supplies no move intent, and a move names at least one of five things

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2.2, wiki item-positioning §2, wiki api-standards §2.2

*Given* Free Active item `X` in workphase `W1` at position `2.37`, and another workphase `W2` of the same workflow, *when* a move carries only `scopeWorkphaseIds: [null]`, only `anchorId: null`, only `side: null`, or only `{anchorId: null, side: null}`, *then* each answers 400 with a JSON `error` identifying the missing move intent and naming `workphaseId`, `parentId`, `isAttached`, `status`, `anchorId` and `side`, and every stored row is unchanged. The message's other words are not pinned. *When* a move instead names `workphaseId: W2` alongside `scopeWorkphaseIds` holding `[null]`, `[]`, a string or `9`, or alongside `anchorId: null`, *then* each answers 200, `X.workphaseId` is `W2`, and `X.position` is still exactly `2.37`, as when the extra field is left out. A move that names a `side` alone isn't refused this way: it's a placement ([TC-2.52](part-2-anchor-resolution.md)).

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-2.56 — A move naming an anchor with no side is refused

**Priority:** P1 · **Status:** Automated · **Rule:** wiki positioning §2, wiki item-positioning §2.2

*Given* Free Active item `X` at `2.0` in workphase `W1`, Free item `A` in the same workflow, and another workphase `W2`, *when* a move of `X` names `anchorId: A` alone, or `{workphaseId: W2, anchorId: A}`, *then* each is refused with a 400, and `X` is still in `W1` at `2.0`. No side is taken by default.

**Automation test:** `tests/api/itemPlacement.spec.ts`

## TC-2.57 — A neighbor that fails two ways is refused, and the message names one of its faults

**Priority:** P2 · **Status:** Automated · **Rule:** wiki positioning §2, wiki api-standards §1

*Given* Free item `X` in project `P` on workflow `W`, and Free Done item `E`, with no position, in project `R` on workflow `W2`, *when* a move of `X` names `{anchorId: E, side: after}`, *then* it's refused with a 400, and `X` is unchanged. `E` has no position and is outside `X`'s scope: the `error` names `anchorId`, and which of the two faults it describes is open.

**Automation test:** `tests/api/itemPlacement.spec.ts`

## TC-2.58 — An unread scope field or a `null` placement supplies no move intent, and a move names at least one of six things

**Priority:** P1 · **Status:** Planned, replaces TC-2.55 · **Rule:** wiki item-positioning §2.2, wiki item-positioning §2, wiki api-standards §2.2

*Given* Free Active item `X` in workphase `W1` at position `2.37`, and another workphase `W2` of the same workflow, *when* a move carries only `scopeWorkphaseIds: [null]`, only `anchorId: null`, only `side: null`, or only `{anchorId: null, side: null}`, *then* each answers 400 with a JSON `error` identifying the missing move intent and naming `workphaseId`, `parentId`, `isAttached`, `status`, `trackingMode`, `anchorId` and `side`, and every stored row is unchanged. The message's other words are not pinned. *When* a move instead names `workphaseId: W2` alongside `scopeWorkphaseIds` holding `[null]`, `[]`, a string or `9`, or alongside `anchorId: null`, *then* each answers 200, `X.workphaseId` is `W2`, and `X.position` is still exactly `2.37`, as when the extra field is left out. A move that names a `side` alone isn't refused this way: it's a placement ([TC-2.52](part-2-anchor-resolution.md)). Nor is one that names only `trackingMode` ([STAT-3.11](../item-status/stat-3-status-field-and-writes.md)).

**Automation test:** —

## TC-2.59 — A change of tracking keeps the item's position, and reindexes nothing

**Priority:** P0 · **Status:** Planned · **Rule:** wiki item-positioning §2.1, wiki item-status §4.7

*Given* workflow `WF` with workphases `Todo` and `Doing`, a project using it, and Free items, each saved as Workflow: `A`, Backlog, at `1.0`; `X`, Active in `Doing`, at `2.37`; and `B`, Backlog, at `3.0`, *when* a write names `trackingMode: quick` for `X`, clearing its workphase, *then* `X` is still at `2.37`, and the answer discloses no reindex. *When* a write then names `trackingMode: workflow`, filing `X` in `Todo`, *then* it is still at `2.37`, and the answer discloses no reindex. *When* `B` is made Quick, and then Workflow, *then* it is still at `3.0` after each. *When* a move names `trackingMode: quick` for `B` with `{anchorId: A, side: before}`, *then* `B` is placed before `A`, at a position below `1.0`, instead of keeping `3.0`.

**Automation test:** —
