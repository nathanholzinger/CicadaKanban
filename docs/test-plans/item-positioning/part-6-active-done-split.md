# TC-6 — Active/done split

**Next ID:** TC-6.21

| ID      | Case                                                                              | Priority | Status     |
| ------- | --------------------------------------------------------------------------------- | -------- | ---------- |
| TC-6.1  | `completedAt` is set when a Free item enters a terminal workphase                 | P0       | Automated  |
| TC-6.2  | `completedAt` is cleared when a done item is reopened                             | P0       | Automated  |
| TC-6.3  | A done Free item has no stored position                                           | P0       | Automated  |
| TC-6.4  | Done items are ordered by completion, the newest last                             | P0       | Automated  |
| TC-6.5  | Attached children keep their positions under a terminal cascade                   | P0       | Automated  |
| TC-6.6  | `positionScope` stays `"attached-siblings"` under a terminal cascade              | P0       | Automated  |
| TC-6.9  | A reopened done item takes the append fallback                                    | P1       | Automated  |
| TC-6.10 | Done items completed at the same moment read in creation order                    | P2       | Automated  |
| TC-6.11 | Changing a workphase's terminal flag applies the split to the items already in it | P1       | Open       |
| TC-6.13 | Several Free items made done, or reopened, by one flag change                     | P2       | Pending PO |
| TC-6.14 | A Free Done item has no stored position                                           | P0       | Planned, replaces TC-6.3 |
| TC-6.15 | Attached children keep their positions when their parent's status changes         | P0       | Planned, replaces TC-6.5 |
| TC-6.16 | `positionScope` stays `"attached-siblings"` when a parent's status changes        | P0       | Planned, replaces TC-6.6 |
| TC-6.17 | A Free item that leaves Done takes the append fallback, or the anchor's place      | P1       | Planned, replaces TC-6.9 |
| TC-6.18 | A write that moves a Free item between Backlog and Active keeps its position       | P0       | Planned |
| TC-6.19 | A Free item that enters Done drops its position, and no other position changes     | P1       | Planned |
| TC-6.20 | An Attached child keeps its position whatever its own status                        | P1       | Planned |

---

## TC-6.1 — `completedAt` is set when a Free item enters a terminal workphase

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §6

*Given* a Free item, *when* it is created in a terminal workphase, or moves to one from a non-terminal workphase, *then* its `completedAt` is set to the time of that write.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-6.2 — `completedAt` is cleared when a done item is reopened

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §6

*Given* a done Free item with `completedAt` set, *when* it moves to a non-terminal workphase, *then* its `completedAt` is `null`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-6.3 — A done Free item has no stored position

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §6

*Given* an item, *when* it becomes a Free item in a terminal workphase, whether it's created there, moved there or detached there, *then* its `position` is `null`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-6.4 — Done items are ordered by completion, the newest last

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §6, wiki board-drag-interaction §10

*Given* done Free items `D1`, `D2` and `D3`, created in that order but completed at distinct times in the order `D2`, `D3`, `D1`, *when* their done list is sorted, *then* it reads `D2, D3, D1`: by `completedAt`, oldest first, regardless of their creation order. They have no stored positions. When completion times tie, creation order breaks the tie ([TC-6.10](part-6-active-done-split.md)).

**Automation test:** `tests/ui/item-positioning.spec.ts`

## TC-6.5 — Attached children keep their positions under a terminal cascade

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §6

*Given* attached child `X` of `P` at position `p`, *when* `P` moves to a terminal workphase and the move cascades to `X`, *then* `X.position` is still `p`, and `X.completedAt` stays `null`. Only a Free item loses its position on entering a terminal workphase.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## TC-6.6 — `positionScope` stays `"attached-siblings"` under a terminal cascade

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §6, wiki item-positioning §2

*Given* attached child `X` of `P`, *when* `P` moves to a terminal workphase and the move cascades to `X`, *then* `X`'s `positionScope` is still `"attached-siblings"`, not `"none"`.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## TC-6.9 — A reopened done item takes the append fallback

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki item-positioning §6

*Given* a done Free item with no position, in a workflow whose true last Free item is at `6.0`, *when* it moves to a non-terminal workphase with no anchor, *then* its position is `7`, by the append fallback. No earlier position comes back.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-6.10 — Done items completed at the same moment read in creation order

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-positioning §6

*Given* done Free items `A`, completed at 10:00, and `B` and `C`, both completed at 10:05, with `B` created before `C`, *when* their done list is sorted, *then* it reads `A, B, C`. *And given* `C` was created before `B`, *then* it reads `A, C, B`. An item previewed into a done list reads last ([DRAG-6.11](../board-drag-interaction/drag-6-preview-reconciliation.md)).

**Automation test:** `client/src/components/workflow/itemListOps.test.ts`

## TC-6.11 — Changing a workphase's terminal flag applies the split to the items already in it

**Priority:** P1 · **Status:** Open · **Rule:** wiki item-positioning §6

*Given* non-terminal workphase `W` holding Free item `X` at `4.0`, with attached child `S` at `1.0`, in a workflow whose true last Free item outside `W` is at `6.0`, *when* `W` is made terminal, *then* `X`'s `completedAt` is set to the time of that write, and its `position` is `null`, as if it had moved into a terminal workphase ([TC-6.1](part-6-active-done-split.md), [TC-6.3](part-6-active-done-split.md)). `S` keeps `1.0`, and its `completedAt` stays `null` ([TC-6.5](part-6-active-done-split.md)). *And when* `W` is made non-terminal again, *then* `X`'s `completedAt` is `null`, and its position is `7`, by the append fallback: `4.0` doesn't come back ([TC-6.9](part-6-active-done-split.md)). `S` still has `1.0`.

**Automation test:** —

## TC-6.13 — Several Free items made done, or reopened, by one flag change

**Priority:** P2 · **Status:** Pending PO

*Given* workphase `W` holding Free items `X1` (`1.0`) and `X2` (`2.0`), with `X2` created first, *when* `W` is made terminal and later non-terminal again ([TC-6.11](part-6-active-done-split.md)), *then* — **question for the PO:** making `W` terminal completes both in one write. Should both receive the same `completedAt`, making the done list read `X2, X1` by creation order ([TC-6.10](part-6-active-done-split.md)), or should the write preserve their former position order through different completion times? Clearing the flag reopens both, and wiki item-positioning §2 gives each a fresh position by the append fallback, but doesn't say in which order. Do they come back as `X1, X2`, their order before, or as `X2, X1`, if that is the done list's order?

**Automation test:** —

## TC-6.14 — A Free Done item has no stored position

**Priority:** P0 · **Status:** Planned, replaces TC-6.3 · **Rule:** wiki item-positioning §6, wiki item-positioning §2.1

*Given* an item, *when* it becomes a Free Done item, whether it's created Done, made Done by a write or detached while Done, *then* its `position` is `null`, and its `positionScope` is `"none"`.

**Automation test:** —

## TC-6.15 — Attached children keep their positions when their parent's status changes

**Priority:** P0 · **Status:** Planned, replaces TC-6.5 · **Rule:** wiki item-positioning §6, wiki item-positioning §2.1

*Given* attached child `X` of `P` at position `p`, *when* `P` is made Done, *then* `X.position` is still `p`, and `X.completedAt` stays `null`. Only a Free item loses its position on entering Done.

**Automation test:** —

## TC-6.16 — `positionScope` stays `"attached-siblings"` when a parent's status changes

**Priority:** P0 · **Status:** Planned, replaces TC-6.6 · **Rule:** wiki item-positioning §6, wiki item-positioning §2

*Given* attached child `X` of `P`, *when* `P` is made Done, *then* `X`'s `positionScope` is still `"attached-siblings"`, not `"none"`.

**Automation test:** —

## TC-6.17 — A Free item that leaves Done takes the append fallback, or the anchor's place

**Priority:** P1 · **Status:** Planned, replaces TC-6.9 · **Rule:** wiki item-positioning §2, wiki item-positioning §2.1, wiki item-positioning §6

*Given* a Free Done item with no position, in a workflow whose true last Free Backlog or Active item is at `6.0`, *when* a write names `status: active`, or `status: backlog`, with no anchor, *then* its position is `7`, by the append fallback. No earlier position comes back. *When* the write names an anchor and a side instead, *then* the item is placed there, in the workflow's order.

**Automation test:** —

## TC-6.18 — A write that moves a Free item between Backlog and Active keeps its position

**Priority:** P0 · **Status:** Planned · **Rule:** wiki item-positioning §2.1

*Given* Free Backlog item `X` at a position the append fallback wouldn't produce, such as `2.37`, with no workphase, in a project that uses a workflow, *when* a write names only `status: active`, so `X` is filed in the first workphase, *then* `X.position` is exactly `2.37`. *When* a write names only `status: backlog`, *then* it is still `2.37`. *When* a write names only a workphase for the Backlog item, making it Active there, *then* it is still `2.37`. *When* a write names an anchor and a side as well, *then* `X` is placed there instead.

**Automation test:** —

## TC-6.19 — A Free item that enters Done drops its position, and no other position changes

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-positioning §2.1, wiki item-positioning §5.1, wiki positioning §6

*Given* a workflow whose Free Backlog and Active items sit where the next append would cross the magnitude threshold, and Free Active item `X` among them, *when* a write makes `X` Done, *then* `X.position` is `null`, no other item's position changes, and the write discloses no reindex. A write that places nothing triggers neither of a reindex's two causes, an insert or an append, so the scope's next append having crossed the threshold changes nothing.

**Automation test:** —

## TC-6.20 — An Attached child keeps its position whatever its own status

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-positioning §6

*Given* attached child `X` of `P` at sibling-scoped position `p`, *when* `X`'s own status is set to `done`, then `backlog`, then `active`, *then* after each write `X.position` is still `p` and its `positionScope` is still `"attached-siblings"`.

**Automation test:** —
