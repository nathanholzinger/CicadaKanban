# DRAG-7 — Depth overflow and the hierarchy modal

**Next ID:** DRAG-7.39

**Terms.** `L` is `sectionLevels`, the tunable number of levels a Card's section shows. A row's *level* is its depth below Card `P`: `P`'s children are at level 1, so the section shows levels 1 to `L`, and an overflow row sits at the level of the children it stands for. *The tree* is `P`'s hierarchy, with `P` top-level, `L` at least 2, and `CAP` deep enough for every state a case names, unless a case says otherwise:
- `A`, at level 1, heads a chain of attached Stubs, one per level, down to `Q`, at level `L − 1`. When `L` is 2, `Q` is `A`.
- `Q` has two attached children at level `L`: `R`, then `T`.
- `R` has attached children `R1`, then `R2`, at level `L + 1`, and `R1` has an attached child, `R1a`, at level `L + 2`. `R` also has a Free child, `F`.
- `T` has no attached children, and one Free child, `G`.
- `B`, at level 1, comes after `A`'s subtree, with no children.

So the section's rows are `A` … `Q`, `R`, `R`'s overflow row, `T` and `B`, and the modal's are `A` … `Q`, `R`, `R1`, `R1a`, `R2`, `T` and `B`. Where a case drags `X`, it's an item with no children at `P`'s Descendants layer: a Free Card from elsewhere on the board, zoomed directly into `P`'s Descendants ([DRAG-1.35](drag-1-contexts-and-popping.md)), or a Stub of `P`'s outside the tree, picked up in the section ([DRAG-5.21](drag-5-detach-and-overflow.md)). Placement at the layer is the same for both, so a case holds for either, unless it names one. *The modal hold* is the hold that opens the modal during a drag: a dwell, `modalHoldDwellMs`, then a cue, `modalHoldCueMs`, each tunable. Placement by gap and depth is [DRAG-4](drag-4-attach-and-stub-placement.md)'s; cases here assert what the overflow row and the modal add to it.

| ID | Case | Priority | Status |
|---|---|---|---|
| DRAG-7.1 | A Card's section shows `L` levels below the Card, and an overflow row stands for a row's hidden children | P1 | Automated |
| DRAG-7.2 | An overflow row counts its row's attached children, not their descendants or Free children, and leaves out one being dragged | P1 | Automated |
| DRAG-7.3 | Between a row and its overflow row, the one state is the row's first child | P0 | Open |
| DRAG-7.4 | Below an overflow row, the states run from Bottom's depth to the hidden children's level, and none lies right of it | P0 | Automated |
| DRAG-7.5 | Below a last-level row with no attached children, one tab right makes the item its only attached child | P1 | Automated |
| DRAG-7.6 | Back in the section, a Stub whose own slot is hidden starts as the Card's last child | P1 | Automated |
| DRAG-7.7 | Clicking an overflow row opens the hierarchy modal, centered, with the Card's attached descendants at every level | P1 | Automated |
| DRAG-7.8 | With no drag or Sheet open, the modal closes by its X, a click outside it, or Escape, and nothing is written | P1 | Automated |
| DRAG-7.9 | A drag in the modal starts at the Card's Descendants layer and places by gap and depth at any level | P0 | Automated |
| DRAG-7.10 | Leaving the modal closes it and pops directly to the Card's column or sub-row | P1 | Open |
| DRAG-7.11 | While the modal is open, the Card and its section under the backdrop take no part in the drag | P1 | Automated |
| DRAG-7.12 | The modal's rows keep the drag's classification and Full, Mid or Low tier | P2 | Automated |
| DRAG-7.13 | A hold beside an overflow row is a silent dwell, then a cue on the row, ending in the modal opening | P1 | Automated |
| DRAG-7.14 | The modal hold resets on a gap or level change or leaving the Card, and runs on in its padding | P1 | Automated |
| DRAG-7.15 | A hold opens the modal with the ghost's spot under the cursor, so a release right after commits the same placement | P1 | Automated |
| DRAG-7.16 | A modal kept inside the window at an edge reads the ghost afresh from the cursor | P1 | Automated |
| DRAG-7.17 | When the rows before the ghost's spot run longer than the modal, its list scrolls to put the spot under the cursor | P2 | Automated |
| DRAG-7.18 | After leaving the modal, a hold beside an overflow row opens it again in the same drag | P2 | Open |
| DRAG-7.19 | After a drag ends in the modal, by a release or a cancel, the modal stays open where it is | P1 | Automated |
| DRAG-7.20 | The modal hold feels deliberate, and the ghost doesn't jump as the modal opens | P2 | Manual |
| DRAG-7.21 | An over-cap state beside an overflow row doesn't start the modal hold | P2 | Automated |
| DRAG-7.22 | A press on an overflow row's count starts no drag, and a click on it opens the modal, not the Card's Sheet | P2 | Automated |
| DRAG-7.23 | A board reload leaves an open modal open while its Card still has attached descendants | P2 | Automated |
| DRAG-7.24 | A press on an overflow row's indent is the Card's | P2 | Automated |
| DRAG-7.25 | After a reload, a modal a hold opened is centered | P2 | Automated |
| DRAG-7.26 | The modal closes when its Card is gone or has no attached descendants left | P2 | Automated |
| DRAG-7.27 | The carried item's overflow and its branch's overflow rows are absent during the drag | P2 | Automated |
| DRAG-7.28 | A click on a modal row opens its Sheet above the modal | P2 | Automated |
| DRAG-7.29 | The side highlight can name an overflow row, and a release still places by gap and depth | P2 | Open |
| DRAG-7.31 | A hidden Stub returned to its pickup slot after reopening the modal writes nothing | P1 | Automated |
| DRAG-7.32 | Closing the Sheet returns to the unchanged modal, and only the next Escape closes the modal | P1 | Automated |
| DRAG-7.33 | Child links replace the Sheet over the same modal | P1 | Automated |
| DRAG-7.34 | An edit in the Sheet appears in the open modal | P1 | Automated |
| DRAG-7.35 | An empty hierarchy modal closes immediately while its Sheet stays open | P2 | Automated |
| DRAG-7.36 | The hierarchy modal draws a Stub as done as a Card's section does, and the overflow row draws no done look | P1 | Automated |
| DRAG-7.37 | The modal's rows carry each Stub's box as a Card's section does, and a click on one leaves the modal as it is | P1 | Automated |
| DRAG-7.38 | The modal closes when the board draws its Card as a Stub | P2 | Automated |

---

## DRAG-7.1 — A Card's section shows `L` levels below the Card, and an overflow row stands for a row's hidden children

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9, wiki item-attachment §12

*Given* the tree, *when* the board renders, *then* `P`'s section shows `A` … `Q`, `R`, an overflow row one level under `R`, at level `L + 1`, then `T` and `B`, each at its level. `R1`, `R2` and `R1a` aren't in the section: they're the modal's ([DRAG-7.7](drag-7-overflow-and-hierarchy-modal.md)). Every row above level `L` shows its attached children, so only a row at level `L` can have an overflow row. *Given* instead `P` is a detached child at depth `d` in the workflow, *then* the section shows the same rows, at depths `d + 1` to `d + L`: the levels count from the Card, not from the top of the tree. *Given* instead `L` is one higher, *then* `R1` and `R2` show at the new last level, `R1` with an overflow row under it for `R1a`, and `R` has none.

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`, `client/src/components/workflow/descendantsSection.test.ts`

## DRAG-7.2 — An overflow row counts its row's attached children, not their descendants or Free children, and leaves out one being dragged

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the tree, *then* `R`'s overflow row reads "2 children", for `R1` and `R2`. It doesn't count `R1a`, a grandchild: the overflow row sits at `R`'s children's level and stands for them. Nor does it count `F`, `R`'s Free child, which shows on the board as a Card of its own. `T`, whose only child `G` is Free, has no overflow row. *Given* instead `R`'s only attached child is `R1`, *then* it reads "1 child".

*When* an item is dropped beside `R`'s overflow row, as `R`'s first or last child ([DRAG-7.3](drag-7-overflow-and-hierarchy-modal.md), [DRAG-7.4](drag-7-overflow-and-hierarchy-modal.md)), *then* from the release on it reads "3 children". *When* `R1` is picked up in the modal, pulled out to the column and zoomed back into `P` ([DRAG-7.6](drag-7-overflow-and-hierarchy-modal.md)), *then* while it's dragged in the section the overflow row reads "1 child", leaving `R1` out, since the ghost shows it. *And given* `R1` is `R`'s only attached child, *then* `R` has no overflow row while `R1` is dragged.

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`, `tests/ui/drag-7-hierarchy-modal.spec.ts`, `client/src/components/workflow/descendantsSection.test.ts`

## DRAG-7.3 — Between a row and its overflow row, the one state is the row's first child

**Priority:** P0 · **Status:** Open · **Rule:** wiki board-drag-interaction §7.1, wiki hierarchy-placement §1

*Given* the tree, *when* the ghost of `X` is in the gap between `R` and `R`'s overflow row, *then* the overflow row slides aside below the ghost, as any row does, and exactly one state is offered, at level `L + 1`: `R`'s first child. A release there commits `X.parentId = R`, attached, first among `R`'s attached children, before `R1`. From the release on, the section doesn't show `X`, which is at a hidden level, and the overflow row reads "3 children" ([DRAG-7.2](drag-7-overflow-and-hierarchy-modal.md)). This is the gap under any row whose child is below it ([DRAG-4.8](drag-4-attach-and-stub-placement.md)), with the overflow row standing for `R`'s children.

**Automation test:** —

## DRAG-7.4 — Below an overflow row, the states run from Bottom's depth to the hidden children's level, and none lies right of it

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.1, wiki hierarchy-placement §1, wiki hierarchy-placement §2

*Given* the tree, with the ghost of `X` in the gap between `R`'s overflow row (Top) and `T` (Bottom), *then* exactly two states are offered:
- level `L + 1`, aligned with the overflow row: `R`'s last child. A release commits `X.parentId = R`, attached, last among `R`'s attached children, after `R2`, and the overflow row then reads "3 children";
- level `L`, aligned with `R`: `R`'s next sibling, after `R`'s whole subtree, its hidden levels included. A release commits `X.parentId = Q`, attached, between `R` and `T`.

No state lies right of the overflow row: an offset past level `L + 1` clamps to it, so no release here makes `X` a child of `R2`, or places it anywhere else inside `R`'s hidden subtree. *Given* instead `T` isn't there, so `B` is Bottom, *then* the states run from level 1 to level `L + 1`, the shallower ones walking `R`'s ancestors as in any gap ([DRAG-4.10](drag-4-attach-and-stub-placement.md)). No gap in the section places `X` between `R1` and `R2`: that's the modal's ([DRAG-7.9](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`

## DRAG-7.5 — Below a last-level row with no attached children, one tab right makes the item its only attached child

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.1, wiki board-drag-interaction §9

*Given* the tree, with the ghost of `X` in the gap between `T` (Top, level `L`) and `B` (Bottom, level 1), *when* `X` is tabbed once right of `T`, to level `L + 1`, *then* that state is offered, and a release commits `X.parentId = T`, attached, `T`'s only attached child, one level deeper than the section shows. `G` is unchanged, still `T`'s Free child. From the release on, the section doesn't show `X`, and an overflow row under `T` reads "1 child". The gap offers every level from 1 to `L + 1`, and `L + 1` is its deepest ([DRAG-4.8](drag-4-attach-and-stub-placement.md)).

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`, `client/src/lib/hierarchyPlacement.test.ts`

## DRAG-7.6 — Back in the section, a Stub whose own slot is hidden starts as the Card's last child

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7, wiki board-drag-interaction §7.3

*Given* the tree, with the modal open by a click ([DRAG-7.7](drag-7-overflow-and-hierarchy-modal.md)), *when* `R1` is picked up in the modal and pulled out of it past the pop-out threshold, so the modal closes and the drag is in `P`'s column/sub-row ([DRAG-7.10](drag-7-overflow-and-hierarchy-modal.md)), the side highlight names `P` for the full zoom-in hold, and the cursor hasn't moved since that zoom, *then* the ghost is in the last gap, below `B`, at level 1, as `P`'s last child. `R1`'s own slot, under `R`, is behind `R`'s overflow row, which reads "1 child" meanwhile ([DRAG-7.2](drag-7-overflow-and-hierarchy-modal.md)). A release then commits `R1.parentId = P`, attached, last among `P`'s attached children, after `B`, with `R1a` still its child. Released in the column instead, before zooming back in, `R1` becomes Free with `parentId = R`, placed by the column's within-action ([DRAG-5.17](drag-5-detach-and-overflow.md)).

*Given* instead `R`, whose slot the section shows, is picked up in the modal and pulled out the same way, *then* back in the section its ghost starts in its own slot, between `Q` and `T`, at level `L`, and a release there writes nothing ([DRAG-4.30](drag-4-attach-and-stub-placement.md), [DRAG-4.29](drag-4-attach-and-stub-placement.md)).

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.7 — Clicking an overflow row opens the hierarchy modal, centered, with the Card's attached descendants at every level

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9, wiki item-attachment §12

*Given* the tree, with no drag running, *when* `R`'s overflow row is clicked, *then* the hierarchy modal opens, centered in the window, with `P` at its root. It lists `P`'s attached descendants at every level, each at its level, in the order the section draws them: `A` … `Q`, `R`, `R1`, `R1a`, `R2`, `T`, `B`. It has no overflow rows. `F` and `G` aren't in it: they're Free, and show on the board as Cards of their own. Nothing is written. *Given* `P`'s section has more than one overflow row, *then* clicking any of them opens the same modal, `P`'s whole hierarchy. The modal's size, and how it shows `P` at its root, are open, and aren't asserted.

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.8 — With no drag or Sheet open, the modal closes by its X, a click outside it, or Escape, and nothing is written

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the modal open by a click, with no drag running and no Sheet open above it, *when* its X button is clicked, *when* a click lands anywhere outside it, or *when* Escape is pressed, *then* each closes the modal, and nothing is written: the board is as it was before the modal opened, `P`'s section and its overflow row included. During a drag, Escape cancels the drag instead, and the modal stays open ([DRAG-7.19](drag-7-overflow-and-hierarchy-modal.md)). Closing a Sheet above the modal leaves the modal open ([DRAG-7.32](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.9 — A drag in the modal starts at the Card's Descendants layer and places by gap and depth at any level

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3, wiki board-drag-interaction §7.1, wiki board-drag-interaction §7.2, wiki hierarchy-placement §1, wiki hierarchy-placement §5, wiki item-attachment §2

*Given* the tree, with the modal open by a click, *when* `R2` is picked up from its row in the modal, *then* its drag starts at `P`'s Descendants layer, with no pop, as any Stub's does ([DRAG-5.21](drag-5-detach-and-overflow.md)). *When* it's released:
- in the gap between `R1` and `R1a` → one state, `R1`'s first child: `R2.parentId = R1`, attached, before `R1a`;
- in the gap between `R1a` and `T`, with `R2` itself passed over, aligned with `R1a` at level `L + 2` → `R2.parentId = R1`, attached, after `R1a`;
- in that gap at level `L + 1`, its own gap and depth → nothing is written ([DRAG-4.29](drag-4-attach-and-stub-placement.md)): the modal shows every level, so nothing between Top and Bottom is unseen;
- in a tab state whose resulting depth exceeds `CAP` → marked invalid, and a release writes nothing ([DRAG-4.18](drag-4-attach-and-stub-placement.md));

*then* each saved placement leaves `R2` attached, holding no workphase. The first two gaps place `R2` among rows hidden by the section's overflow row ([DRAG-7.4](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.10 — Leaving the modal closes it and pops directly to the Card's column or sub-row

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §7.3, wiki board-drag-interaction §8

*Given* a drag in the modal, opened by a click or by a hold, with Card `P` in column or expanded sub-row `K`, *when* the cursor satisfies `popDelayMs` or the enabled `popDistancePx` outside the modal's box while remaining inside `K`, *then* exactly one pop closes the modal and takes the drag directly to `K`, Free, bounded by `K` and shown as shortCard. No further exit from `P`'s box is required. A release with the ghost after Card `Q` commits `K`'s placement, `{anchorId: Q, side: after}`: a Stub picked up attached has `isAttached: false` with its original `parentId` preserved; an item brought in Free stays Free with its original `parentId`. No attach into `P` is committed. From an expanded sub-row, reaching Board or a sibling sub-row requires another pop out of `K`.

*When* the cursor instead leaves the modal's box without satisfying either pop-out threshold and comes back, *then* the modal stays open, and the drag stays at its Descendants layer. *When* it leaves a second time, with each excursion shorter than `popDelayMs` but their combined time longer than `popDelayMs`, and neither satisfies enabled `popDistancePx`, *then* the modal stays open through both excursions: returning to the box restarts the pop-out clock from zero. The modal's box includes its header: *when* the cursor rests over the header for well past `popDelayMs`, *then* no pop happens, and the modal stays open.

**Automation test:** —

## DRAG-7.11 — While the modal is open, the Card and its section under the backdrop take no part in the drag

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3

*Given* a drag in the modal, *when* the cursor rests over `P`'s Card or its section, outside the modal's box, behind the backdrop, *then* none of the section's rows is Top or Bottom: the ghost doesn't move to a gap in the section, the carried copy stays inside the modal's list, and the pop-out clock runs as it does anywhere outside the modal's box ([DRAG-7.10](drag-7-overflow-and-hierarchy-modal.md)). While the modal is open, only its rows place the item.

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`, `client/src/components/workflow/popSession.test.ts`

## DRAG-7.12 — The modal's rows keep the drag's classification and Full, Mid or Low tier

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3, wiki board-drag-interaction §4, wiki board-drag-interaction §4.1, wiki hierarchy-placement §7

*Given* a drag of `X`, with subtree height `H`, where `R` and `R1` are Valid for `X`, `R1a` is Depth-capped, and `R1a` has an attached child `Y`, all existing rows within `CAP`, *when* the modal opens during the drag, *then* `R` and `R1` are assigned Full. `R1a` is assigned Mid, since its parent `R1` is Valid, while `Y` is assigned Low, since its parent `R1a` is not. The rows keep their drag-start classification and tiers; opening the modal does not recompute them or copy an ancestor's tier onto a descendant. The static section rows under the backdrop take no target tier ([DRAG-2.20](drag-2-target-classification.md)).

The painted strengths and absence of compounded dimming are [DRAG-2.24](drag-2-target-classification.md)'s.

**Automation test:** `tests/ui/drag-target-classification.spec.ts`, `tests/ui/drag-7-modal-hold.spec.ts`, `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.13 — A hold beside an overflow row is a silent dwell, then a cue on the row, ending in the modal opening

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3, wiki board-drag-interaction §9

*Given* the tree, with the ghost of `X`, a Free Card zoomed in from outside `P`, in the gap between `R` and `R`'s overflow row, as `R`'s first child ([DRAG-7.3](drag-7-overflow-and-hierarchy-modal.md)), held there:
- *during* the modal hold's dwell, *then* nothing new is shown;
- *then* a visible cue shows on `R`'s overflow row, for the cue's length;
- *when* the cue completes, *then* the hierarchy modal opens, with the drag at `P`'s Descendants layer in it ([DRAG-7.15](drag-7-overflow-and-hierarchy-modal.md)).

*When* the user releases before the cue completes, *then* the modal doesn't open, and the release commits `X` as `R`'s first child. The same holds below the overflow row, with the ghost at level `L + 1`, as `R`'s last child ([DRAG-7.4](drag-7-overflow-and-hierarchy-modal.md)). Any item at the Descendants layer can open the modal: *given* instead a drag of `B`, `P`'s own Stub, picked up in the section, *then* the same hold opens it. The cue's look is open; this case asserts only that it's there.

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`, `client/src/components/workflow/popSession.test.ts`

## DRAG-7.14 — The modal hold resets on a gap or level change or leaving the Card, and runs on in its padding

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3

*Given* the modal hold running beside `R`'s overflow row:
- *when* the ghost moves to another gap, such as the one below `T`, *then* the hold resets: any cue showing disappears at once, and the modal doesn't open;
- *when* the ghost, in the gap below the overflow row, is tabbed from level `L + 1` to level `L`, *then* the hold resets the same way, and tabbing back starts a fresh dwell;
- *when* the cursor leaves the whole Card's box while the ghost stays in its gap, *then* the hold resets the same way, and no dwell runs until the cursor is back inside it;
- *when* the cursor moves into the Card's title or padding, outside the section's smaller box, while the ghost stays in the same gap and level, *then* the dwell or cue runs on without restarting; completing the hold there opens the modal. Given room to place the modal inside the window with the ghost's spot under the cursor, it opens with the ghost in that same gap and at that same level, as `R`'s first or last child ([DRAG-7.15](drag-7-overflow-and-hierarchy-modal.md)); if the window edge shifts the modal, [DRAG-7.16](drag-7-overflow-and-hierarchy-modal.md) governs the fresh reading;
- *when* the carried copy moves within the gap without the ghost changing gap or level, such as crossing the ghost's middle, *then* the hold runs on. It holds the gap and the level steady, where a Card's zoom-in resets when the named relation changes ([DRAG-4.22](drag-4-attach-and-stub-placement.md)).

This case asserts the clock's logic, with its thresholds as parameters; its pass never depends on the tuned values. Whether they feel right is [DRAG-7.20](drag-7-overflow-and-hierarchy-modal.md).

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`, `client/src/components/workflow/popSession.test.ts`

## DRAG-7.15 — A hold opens the modal with the ghost's spot under the cursor, so a release right after commits the same placement

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3

*Given* the modal hold beside `R`'s overflow row completes with the cursor still, where a modal placed under the cursor fits inside the window, *then* the modal opens with the ghost's spot under the cursor: from the gap above the overflow row, the gap before `R1`, at `R1`'s level; from the gap below it, the gap after `R2`, at `R2`'s level. The ghost is there, and it's the gap and the depth the cursor reads over the modal's rows. A release without moving the cursor commits what it would have before the modal opened: `X` first among `R`'s attached children, before `R1`, or last, after `R2` ([DRAG-7.3](drag-7-overflow-and-hierarchy-modal.md), [DRAG-7.4](drag-7-overflow-and-hierarchy-modal.md)). No pop happened: the drag is still at `P`'s Descendants layer.

The same holds whichever way the cursor came to the gap: moving down to it, from the rows above, or moving up to it, from those below. *And given* the item held carries a subtree, such as a Stub of `P`'s with an attached child of its own, *then* the same holds: the modal opens with the item's spot under the cursor. Its attached child is absent while it is carried (wiki board-drag-interaction §7.2), and a release right after commits the item there, with its child still attached and drawn under it again.

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`

## DRAG-7.16 — A modal kept inside the window at an edge reads the ghost afresh from the cursor

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3

*Given* `R`'s overflow row near an edge of the window, top, bottom, left or right, so that a modal placed with the ghost's spot under the cursor ([DRAG-7.15](drag-7-overflow-and-hierarchy-modal.md)) would cross that edge, *when* the modal hold completes, *then* the modal lies wholly inside the window, the cursor lies inside the modal's box, and the ghost is at the gap and the depth the cursor reads over the modal's rows, which needn't be `R`'s first or last child. A release without moving the cursor commits that placement. Opening the modal reads the ghost afresh from the cursor, where a zoom into the Card seeds it independently ([DRAG-4.30](drag-4-attach-and-stub-placement.md)).

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`, `client/src/components/workflow/modalPlacement.test.ts`

## DRAG-7.17 — When the rows before the ghost's spot run longer than the modal, its list scrolls to put the spot under the cursor

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3

*Given* a tree whose modal rows before the ghost's spot ([DRAG-7.15](drag-7-overflow-and-hierarchy-modal.md)) run longer than the modal can show at once, and the spot is within the modal list's scroll reach beneath the cursor after the modal is kept inside the window, *when* the modal hold completes beside `R`'s overflow row, *then* the modal's list is scrolled so that the spot sits under the cursor, and a release without moving the cursor commits it. From the gap below the overflow row, that's `R` with many attached children, and the release commits `X` last among them. From the gap above it, the spot is just under `R`, so it's many rows before `R`, such as a sibling of `R`'s before it with many attached children of its own, and the release commits `X` first among `R`'s attached children. When the spot cannot be brought under the cursor, [DRAG-7.16](drag-7-overflow-and-hierarchy-modal.md) governs the fresh reading instead.

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`

## DRAG-7.18 — After leaving the modal, a hold beside an overflow row opens it again in the same drag

**Priority:** P2 · **Status:** Open · **Rule:** wiki board-drag-interaction §7.3

*Given* a drag that opened the modal by a hold and then popped out of it to `P`'s column/sub-row ([DRAG-7.10](drag-7-overflow-and-hierarchy-modal.md)), *when* the side highlight names `P` for the full zoom-in hold, the drag re-enters `P`'s Descendants, and the ghost is moved beside an overflow row for the modal hold again ([DRAG-7.13](drag-7-overflow-and-hierarchy-modal.md)), *then* the modal opens again at the same Descendants layer. *When* the drag pops out, zooms back into `P`, and completes another modal hold in the same drag, *then* the modal opens a second time, still at `P`'s Descendants layer. No write occurs during either exit, re-entry or modal opening; only a release in the final opening commits `X` at the selected gap and depth ([DRAG-7.9](drag-7-overflow-and-hierarchy-modal.md)). The number of earlier openings does not limit a later one.

**Automation test:** —

## DRAG-7.19 — After a drag ends in the modal, by a release or a cancel, the modal stays open where it is

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3, wiki board-drag-interaction §10

*Given* the modal open during a drag, *when* `X` is released in it as `R1`'s first child, *then* the modal stays open, in the same place on screen, and shows `X` there, under `R1` and before `R1a`, marked pending until the response lands, as the section would ([DRAG-6.2](drag-6-preview-reconciliation.md)). Once the response lands, `X` is unmarked, in the same place. `X` can be picked up again from its row in the modal ([DRAG-7.9](drag-7-overflow-and-hierarchy-modal.md)). *When* instead Escape is pressed during the drag, *then* the drag is cancelled, nothing is written, `X` is back where it was picked up, and the modal stays open in the same place. With no drag running, Escape then closes it ([DRAG-7.8](drag-7-overflow-and-hierarchy-modal.md)). A modal opened by a click stays open after a drag ends in it the same way, and so does one whose release writes nothing.

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`, `tests/ui/drag-7-modal-hold.spec.ts`

## DRAG-7.20 — The modal hold feels deliberate, and the ghost doesn't jump as the modal opens

**Priority:** P2 · **Status:** Manual · **Rule:** wiki board-drag-interaction §7.3

*Given* ordinary use at a natural pace, *when* a person drags an item beside an overflow row, *then* an ordinary pause there, to drop as `R`'s first or last child, doesn't open the modal, and a deliberate hold opens it without feeling sluggish. The cue's progress says how long to keep holding, and that letting go still drops where the ghost is. Away from the window's edges, the ghost stays about where it was on screen as the modal opens, with no visible jump. This is the judgment the modal hold's values are set by.

**Automation test:** none — manual: feel, whose pass depends on the tuned values of the modal hold's dwell and cue

## DRAG-7.21 — An over-cap state beside an overflow row doesn't start the modal hold

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7.3, wiki board-drag-interaction §7.2

*Given* `X` with subtree height `H`, where level `L + 1` is past `CAP` for `X`, so both states beside `R`'s overflow row are marked invalid ([DRAG-4.18](drag-4-attach-and-stub-placement.md)), *when* the ghost is held in either, the gap between `R` and its overflow row or the gap below it at level `L + 1`, for well past the modal hold's dwell and cue, *then* no dwell runs, no cue shows on the overflow row, and the modal doesn't open. A release commits nothing, as in any over-cap state. *When* the ghost, still below the overflow row, is tabbed to level `L`, where `X` fits, *then* it's a valid state, and no hold runs there either: the hold runs only at the overflow row's level ([DRAG-7.13](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`, `client/src/components/workflow/descendantsProjection.test.ts`

## DRAG-7.22 — A press on an overflow row's count starts no drag, and a click on it opens the modal, not the Card's Sheet

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the tree, with no drag running, *when* a press on the count of `R`'s overflow row moves well past the distance that starts a drag anywhere else, *then* no drag starts: not of `P`, and not of any item. No carried copy shows, no row moves, and nothing is written. *When* the count is clicked instead, *then* the hierarchy modal opens ([DRAG-7.7](drag-7-overflow-and-hierarchy-modal.md)), and `P`'s Sheet doesn't open. The overflow row is a control, not an item.

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`

## DRAG-7.23 — A board reload leaves an open modal open while its Card still has attached descendants

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9, wiki board-drag-interaction §10

*Given* the modal open, *when* the board reloads from the server after a release in the modal whose write failed ([DRAG-6.6](drag-6-preview-reconciliation.md)), *then* the modal stays open, and lists `P`'s attached descendants as the reloaded board has them: the released item back where the server has it. *When* instead a reload lands mid-drag in the modal, *then* the drag stops ([DRAG-6.15](drag-6-preview-reconciliation.md)), nothing is written, and the modal stays open the same way. Where the modal sits after the reload is [DRAG-7.25](drag-7-overflow-and-hierarchy-modal.md)'s. When the reloaded board leaves `P` with nothing to show, the modal closes ([DRAG-7.26](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.24 — A press on an overflow row's indent is the Card's

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the tree, with no drag running, *when* a press on the indent of `R`'s overflow row, left of its count, moves past the distance that starts a drag, *then* `P`'s drag starts, as from a press on the indent beside a Stub row, and `P` is the item carried. *When* the indent is clicked instead, *then* `P`'s Sheet opens, as a click on `P` does, and the modal doesn't open. Only the count is the overflow row's control ([DRAG-7.22](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`

## DRAG-7.25 — After a reload, a modal a hold opened is centered

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the modal opened by a hold during a drag, under the cursor and away from the window's center ([DRAG-7.15](drag-7-overflow-and-hierarchy-modal.md)), *when* the board reloads, mid-drag or after a release in the modal whose write failed, and the modal stays open ([DRAG-7.23](drag-7-overflow-and-hierarchy-modal.md)), *then* the modal is centered in the window, as one opened by a click is ([DRAG-7.7](drag-7-overflow-and-hierarchy-modal.md)). A modal opened by a click stays centered across the reload.

**Automation test:** `tests/ui/drag-7-modal-hold.spec.ts`, `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.26 — The modal closes when its Card is gone or has no attached descendants left

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the modal open, with no drag running, *when* the board reloads and `P` has been deleted, *then* the modal closes. *When* instead the board reloads and `P` still exists and still has children, but none of them is attached, so it has no attached descendants left, *then* the modal closes, and `P`'s section has no rows. *Given* the reloaded board still shows `P` with at least one attached descendant, *then* the modal stays open ([DRAG-7.23](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.27 — The carried item's overflow and its branch's overflow rows are absent during the drag

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9, wiki board-drag-interaction §7.2, wiki board-drag-interaction §4.1, wiki hierarchy-placement §8

*Given* the tree, *when* `R` is picked up in the section, *then* its overflow row is absent for the whole drag, not drawn at Low. The gap after `Q` runs to `T`, with neither `R`'s hidden branch nor its overflow row offered as Top, Bottom or the named neighbor. Unrelated overflow rows remain drawn and keep their ordinary counts. *When* `R` is released as `B`'s next sibling, at level 1 ([DRAG-4.10](drag-4-attach-and-stub-placement.md)), *then* `R.parentId = P`, after `B`, with `R1` and `R2` still its attached children. At level 1, `R` is no longer at the last shown level, so it has no overflow row, and `R1` and `R2` show in the section below it, at level 2.

*Given* instead `Q` is picked up, *then* `R` and `T` are in its attached branch: both rows and `R`'s overflow row are absent. The same holds when Card `P` is picked up and zoomed into another section: no overflow row belonging to `P` or its attached branch is drawn there. On a cancel, the original section and its overflow rows return, with `R`'s overflow reading "2 children".

**Automation test:** `tests/ui/drag-7-overflow-row.spec.ts`

## DRAG-7.28 — A click on a modal row opens its Sheet above the modal

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the modal open, with no drag running, *when* `R1`'s row in it is clicked, *then* `R1`'s Sheet opens above the modal and is available for interaction. The modal stays open at the same place with the same hierarchy, and opening the Sheet writes nothing. The Sheet belongs to `R1`, not the root Card `P` or another row.

*When* instead a press on `R1` starts its drag in the modal, *then* carrying that row opens no Sheet. The drag still places by gap and depth, as in [DRAG-7.9](drag-7-overflow-and-hierarchy-modal.md).

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`, `tests/ui/drag-7-modal-sheet.spec.ts`, `client/src/components/HierarchyModal.test.tsx`

## DRAG-7.29 — The side highlight can name an overflow row, and a release still places by gap and depth

**Priority:** P2 · **Status:** Open · **Rule:** wiki board-drag-interaction §7.1, wiki board-drag-interaction §7

*Given* the tree, with the ghost of `X` in a gap beside `R`'s overflow row, *when* the side highlight names the overflow row as the ghost's neighbor, *then* it's drawn on the overflow row, as it is on any row it names. A release commits what the gap and the depth say, never `X` as a child of the overflow row: from the gap between `R` and the overflow row, `R`'s first child ([DRAG-7.3](drag-7-overflow-and-hierarchy-modal.md)); from the gap below it at level `L + 1`, `R`'s last child ([DRAG-7.4](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** —

## DRAG-7.31 — A hidden Stub returned to its pickup slot after reopening the modal writes nothing

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7, wiki board-drag-interaction §7.1, wiki board-drag-interaction §7.3, wiki hierarchy-placement §5, wiki item-attachment §2

*Given* `R2` picked up in the modal at its original position `p`, *when* it pops out to `P`'s column, zooms back into `P`, starts as `P`'s last child because its pickup slot is hidden in the section ([DRAG-7.6](drag-7-overflow-and-hierarchy-modal.md)), then reopens the modal by a hold, and the user moves the ghost back to `R2`'s original gap after `R1a` and before `T`, at level `L + 1`, and releases, *then* no item write request is sent from pickup through release. `R2.parentId = R`, it remains attached with position `p`, holding no workphase, and the modal stays open showing it in that original slot. The modal shows the full hierarchy, so the section's hidden-slot seed doesn't turn this set-down into a move.

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.32 — Closing the Sheet returns to the unchanged modal, and only the next Escape closes the modal

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* `R1`'s Sheet open above the hierarchy modal, no drag running, and `P` still present with attached descendants, each of these from that state:

- *when* the Sheet's X is clicked, *then* only the Sheet closes;
- *when* the Sheet's backdrop is clicked, *then* only the Sheet closes; the click does not dismiss the modal underneath;
- *when* Escape is pressed, *then* only the Sheet closes, not both surfaces in the same keypress.

The Escape rule also holds once the Sheet has begun opening and is visible above the modal, before its entrance motion finishes: that keypress closes only the Sheet, leaving the modal open.

After each, the same modal remains at its prior place, with the same list order, depths and scroll position, and nothing is written. While the Sheet is open, the modal cannot be dismissed by its own X, its backdrop or Escape. Once the Sheet has closed, another Escape closes the modal. This hold applies only to those dismissal gestures: an automatic close because the Card is gone or its hierarchy is empty does not wait for the Sheet ([DRAG-7.26](drag-7-overflow-and-hierarchy-modal.md), [DRAG-7.35](drag-7-overflow-and-hierarchy-modal.md)).

**Automation test:** `tests/ui/drag-7-modal-sheet.spec.ts`, `client/src/components/HierarchyModal.test.tsx`

## DRAG-7.33 — Child links replace the Sheet over the same modal

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* `R`'s Sheet open over `P`'s hierarchy modal, *when* the link to child `R1` is followed, *then* `R1`'s Sheet replaces `R`'s in the foreground. *When* the link to its child `R1a` is followed, *then* `R1a`'s Sheet replaces it in turn. No second Sheet is left open underneath. The same modal stays open beneath every replacement, at its prior place, with the same hierarchy and scroll position. Following these links writes nothing; closing the last Sheet returns to that modal.

**Automation test:** `tests/ui/drag-7-modal-sheet.spec.ts`

## DRAG-7.34 — An edit in the Sheet appears in the open modal

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* `R1`'s Sheet open over the modal, with title `First child`, *when* its title is successfully changed to `Renamed child`, *then* the modal's row for `R1` shows `Renamed child`, not `First child`, without closing and reopening the modal. `R1` remains under `R` with `R1a` beneath it, at the same position in the hierarchy; unrelated rows keep their titles and places. Closing the Sheet returns to that updated modal, not an older snapshot of the item.

**Automation test:** `tests/ui/drag-7-modal-sheet.spec.ts`

## DRAG-7.35 — An empty hierarchy modal closes immediately while its Sheet stays open

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* Card `P`'s hierarchy modal is open and its only attached descendant `X` has its Sheet open above it, *when* a successful edit detaches `X`, leaving `P` with no attached descendants, *then* the modal closes as soon as that empty hierarchy is reflected on the board, without waiting for the Sheet to close. `X`'s Sheet remains open and available for interaction; the automatic modal close does not dismiss it.

*When* the Sheet is then closed by its X, its backdrop or Escape, each from that state, *then* the board is shown with no hierarchy modal. The old modal is not restored or reopened, and no additional hierarchy write is caused by closing either surface. The Sheet-open hold on dismissal gestures does not postpone this automatic close.

**Automation test:** `tests/ui/drag-7-modal-sheet.spec.ts`

## DRAG-7.36 — The hierarchy modal draws a Stub as done as a Card's section does, and the overflow row draws no done look

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9, wiki item-attachment §12, wiki item-status §5

*Given* the tree, with `P` Active and every row's own status `active` except `R`'s, which is `done`, *when* the board renders, *then* in `P`'s section `R` is drawn as done and `A` … `Q`, `T` and `B` aren't, and `R`'s overflow row draws no done look. *When* the modal is opened, *then* `R`, `R1`, `R1a` and `R2` are drawn as done, since their effective status is Done, and `A` … `Q`, `T` and `B` aren't. *Given* instead `P` is in the Done column, *then* every row of the section and of the modal is drawn as done, whatever its own status, and the overflow row still draws none. The done look itself is open; the case asserts which rows carry it.

**Automation test:** `tests/ui/drag-7-hierarchy-modal.spec.ts`

## DRAG-7.37 — The modal's rows carry each Stub's box as a Card's section does, and a click on one leaves the modal as it is

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9, wiki item-attachment §12

*Given* the tree, with `P` Active and every row's own status `active` except `R`'s, which is `done`, and the modal open by a click, with no drag running, *then* every row in the modal has a box: `R`, `R1`, `R1a` and `R2` are checked, and `R1`'s, `R1a`'s and `R2`'s can't be changed, since `R` is Done, while `A` … `Q`, `T` and `B` are unchecked. In `P`'s section, `R`'s overflow row draws no box. *When* `B`'s box in the modal is clicked, *then* `B`'s own status is `done`, `B` is checked and drawn as done in the modal and in `P`'s section, no Sheet opens, and the modal stays open at the same place, with the same hierarchy. *When* `R1`'s box is clicked, *then* no write is sent, no Sheet opens, and the modal stays as it is. *When* a press on `T`'s box moves well past the distance that starts a drag anywhere else, *then*, while the press is held, no drag starts. How a box looks, one that can't be changed included, is [ATT-13.9](../item-attachment/att-13-a-stubs-checkbox.md)'s.

**Automation test:** `tests/ui/drag-7-modal-checkbox.spec.ts`

## DRAG-7.38 — The modal closes when the board draws its Card as a Stub

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §9

*Given* the modal open, with no drag running, *when* the board reloads and `P` is now attached to Free item `Z`, so the board draws `P` as a Stub in `Z`'s Card, *then* the modal closes. *Given* instead `R1`'s Sheet open above the modal ([DRAG-7.28](drag-7-overflow-and-hierarchy-modal.md)), *when* the same happens, *then* the modal closes as soon as the board draws `P` as a Stub, without waiting for the Sheet to close. `R1`'s Sheet stays open and available, and closing it returns to the board, with no modal. Closing either writes nothing.

**Automation test:** `tests/ui/drag-7-modal-checkbox.spec.ts`
