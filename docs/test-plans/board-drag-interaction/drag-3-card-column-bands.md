# DRAG-3 — Board-layer drop bands, and the dragged card's shape

**Next ID:** DRAG-3.45

**Terms.** Cases are at Board layer unless they say otherwise. `h` is shortCard's height, and `gap` is the card lists' shared gap: fixed facts about the card component, not tunable values. *Released without popping in* means a release at Board layer before the region's pop in has fired. Each band produces a request shape catalogued in [`../item-positioning/part-7-board-placement-intents.md`](../item-positioning/part-7-board-placement-intents.md); cases here assert which request a release produces.

| ID        | Case                                                                                                               | Priority | Status    |
| --------- | ------------------------------------------------------------------------------------------------------------------ | -------- | --------- |
| DRAG-3.1  | Top band → `{anchorId: first item in the region, side: before}`                                                    | P0       | Automated |
| DRAG-3.2  | Bottom band → `{anchorId: last item in the region, side: after}`                                                   | P0       | Automated |
| DRAG-3.3  | Middle band, released without popping in → a workphase-only move that keeps the position                           | P0       | Automated |
| DRAG-3.4  | Middle band, held for `popInDelayMs` → pop in, then placement by the ghost's named neighbor                        | P0       | Open      |
| DRAG-3.6  | A drop into a merged column from outside its covered set takes the entry workphase                                 | P0       | Open      |
| DRAG-3.7  | A drop into a merged column by a covered-set member leaves the workphase alone                                     | P0       | Open      |
| DRAG-3.8  | Expanded column: a sub-row drop takes exactly that sub-row's workphase, with first and last of the sub-row         | P0       | Open      |
| DRAG-3.11 | The ghost's placement is ordinal and follows the band's meaning                                                    | P1       | Automated |
| DRAG-3.12 | Middle band, item already in this region → nothing is written                                                      | P0       | Automated |
| DRAG-3.15 | Exactly one card: the divider halves, so the card keeps a middle band                                              | P1       | Automated |
| DRAG-3.16 | Bands are measured against the real content, not the visible slice                                                 | P1       | Open      |
| DRAG-3.19 | At Board and Column layers, both copies of a dragged Card are shortCard, and its attached children are unrendered  | P2       | Automated |
| DRAG-3.21 | A band reads the region's live content on every sample                                                             | P1       | Automated |
| DRAG-3.22 | At the Descendants layer, both copies of the dragged item are Stub rows                                            | P2       | Automated |
| DRAG-3.25 | Every Stub-sized row has one fixed height, with a type pill or without                                             | P1       | Automated |
| DRAG-3.26 | The Done column is a single band; any release is a `status: done` write with no anchor | P0 | Automated |
| DRAG-3.27 | The Backlog column is a single band; any release is a `status: backlog` write that keeps the item's position | P0 | Automated |
| DRAG-3.28 | A Card popped into the Done or Backlog column is released as a status write with no anchor | P0 | Automated |
| DRAG-3.29 | A card set back down inside its own Done or Backlog column: the ghost stays in its slot, and nothing is written | P1 | Automated |
| DRAG-3.30 | The reservation is exact: a region's height never changes with hovering, and the reservation collapses when locked | P2 | Automated |
| DRAG-3.31 | Band labels name the within-action: "Move Top", "Move Bottom", "Move to {name}" | P2 | Automated |
| DRAG-3.32 | Band guides show only at Board layer | P2 | Automated |
| DRAG-3.33 | An empty region is a single band; any release is a workphase-only move | P1 | Automated |
| DRAG-3.34 | A Card from the Backlog or Done column, dropped in a workphase column, ends Active there | P1 | Automated |
| DRAG-3.35 | With two or more cards, a workphase column's dividers sit `h` in from each edge, derived rather than tuned | P1 | Automated |
| DRAG-3.36 | The Backlog column's top band places an item first and its bottom band last, as `status: backlog` writes with an anchor | P0 | Planned, replaces DRAG-3.27 |
| DRAG-3.37 | The Backlog column's middle band is a `status: backlog` write with no anchor, which keeps the item's position | P0 | Planned |
| DRAG-3.38 | An empty Backlog column is a single band, "Move to Backlog": a `status: backlog` write with no anchor | P1 | Planned |
| DRAG-3.39 | A Card popped into the Backlog column is placed by the ghost's named neighbor, as in any column | P0 | Planned |
| DRAG-3.40 | Within its own Backlog list a card is placed by the named neighbor, and set back down it saves the anchor; only a card alone writes nothing | P0 | Planned |
| DRAG-3.41 | The Done column is a single band, its one zone at the top; any release is a `status: done` write with no anchor | P0 | Planned, replaces DRAG-3.26 |
| DRAG-3.42 | The Backlog column with cards is carved and reserved as a positional region, and the Done column's one zone is reserved at the top | P2 | Planned |
| DRAG-3.43 | The Backlog column's zones read "Move Top" and "Move Bottom", or "Move to Backlog" when it's empty | P2 | Planned |
| DRAG-3.44 | Both Stub-row copies are drawn as done whenever the item would read Done where the ghost is | P1 | Planned |

---

## DRAG-3.1 — Top band → `{anchorId: first item in the region, side: before}`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* Card `X` at Board layer over a region rendering `A, B, C`, *when* the cursor is above the top divider and the user releases without popping in, *then* the request is `{anchorId: A, side: before}`, plus a change to the region's workphase if `X` isn't already a covered member ([DRAG-3.6](drag-3-card-column-bands.md), [DRAG-3.7](drag-3-card-column-bands.md)). `A` is first in the client's rendered order under the tie-break ([TC-7.3](../item-positioning/part-7-board-placement-intents.md)). The server's result is [TC-7.1](../item-positioning/part-7-board-placement-intents.md).

**Automation test:** `tests/ui/drag-column-bands.spec.ts`, `client/src/components/workflow/dragRequest.test.ts`

## DRAG-3.2 — Bottom band → `{anchorId: last item in the region, side: after}`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* the same region rendering `A, B, C`, *when* the cursor is below the bottom divider and the user releases without popping in, *then* the request is `{anchorId: C, side: after}`, plus the workphase change if it applies. The server's result is [TC-7.2](../item-positioning/part-7-board-placement-intents.md).

**Automation test:** `tests/ui/drag-column-bands.spec.ts`, `client/src/components/workflow/dragRequest.test.ts`

## DRAG-3.3 — Middle band, released without popping in → a workphase-only move that keeps the position

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.5

*Given* Card `X` with position `p` at Board layer over a region `X` isn't a covered member of, *when* the cursor is between the dividers and the user releases without popping in, *then* the request is a workphase-only move, with no `anchorId` and no `side`. After the response, `X.workphaseId` is the region's workphase and `X.position` is exactly `p` ([TC-2.24](../item-positioning/part-2-anchor-resolution.md)). An `X` with no position gets one by the append fallback ([TC-6.17](../item-positioning/part-6-active-done-split.md)), and previews last ([DRAG-6.10](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/drag-column-bands.spec.ts`, `client/src/components/workflow/placement.test.ts`, `server/tests/routes/items.positioning.test.ts`

## DRAG-3.4 — Middle band, held for `popInDelayMs` → pop in, then placement by the ghost's named neighbor

**Priority:** P0 · **Status:** Open · **Rule:** wiki board-drag-interaction §5

*Given* the setup of [DRAG-3.3](drag-3-card-column-bands.md), over a region rendering `A, B, C`, *when* the cursor stays in the middle band for `popInDelayMs`, *then* `X` pops into the column, and from then on it is placed by anchor and side ([DRAG-1.2](drag-1-contexts-and-popping.md)), not by band. A release with the ghost between `B` and `C` and the side highlight on `B` commits `{anchorId: B, side: after}`, plus the workphase change if it applies. Releasing without holding, or after popping out but before popping in, commits the band's meaning instead.

**Automation test:** —

## DRAG-3.6 — A drop into a merged column from outside its covered set takes the entry workphase

**Priority:** P0 · **Status:** Open · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §4

*Given* a merged column covering `W2, W3`, with `W2` first in its range (the column's entry workphase), and Card `X` in `W1`, *when* `X` is released in the column at Board layer, in any band, *then* the request's workphase is `W2`, combined with the band's placement ([DRAG-3.1](drag-3-card-column-bands.md), [DRAG-3.2](drag-3-card-column-bands.md), [DRAG-3.3](drag-3-card-column-bands.md)).

**Automation test:** —

## DRAG-3.7 — A drop into a merged column by a covered-set member leaves the workphase alone

**Priority:** P0 · **Status:** Open · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §4

*Given* the same merged column, and Card `X` in `W3` (a covered member, not the entry workphase), *when* `X` is released in the column at Board layer in the top or bottom band, *then* the request carries the band's anchor and side and **no** workphase change: `X` stays in `W3`. Membership of the covered set decides it, not which workphase a neighboring card is in. A covered member in the middle band is [DRAG-3.12](drag-3-card-column-bands.md).

**Automation test:** —

## DRAG-3.8 — Expanded column: a sub-row drop takes exactly that sub-row's workphase, with first and last of the sub-row

**Priority:** P0 · **Status:** Open · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §4

*Given* an expanded column with sub-rows `W2` (rendering `A, B`) and `W3` (rendering `C, D`), and Card `X` at Board layer, *when* `X` is released above the `W3` sub-row's top divider, *then* the request is `{anchorId: C, side: before}` with workphase `W3`: the first item of that sub-row, in exactly that workphase. *When* it is released below the `W3` sub-row's bottom divider, *then* the request is `{anchorId: D, side: after}`, workphase `W3`. Each sub-row carves its own bands from its own content.

**Automation test:** —

## DRAG-3.11 — The ghost's placement is ordinal and follows the band's meaning

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* Card `X` with position `p` at Board layer over a region rendering `A, B, C`, where `p` falls between `A`'s and `B`'s positions, *when* the cursor is in the top band, *then* the ghost is at index 0; in the bottom band, at the end; in the middle band, at index 1, where `p` already falls in this region's order. The ghost's index comes from the rendered order and `X`'s existing position; no position value is invented ([TC-2.27](../item-positioning/part-2-anchor-resolution.md)). An `X` with no position previews at the end instead ([DRAG-6.10](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-column-bands.spec.ts`, `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/workflow/placement.test.ts`

## DRAG-3.12 — Middle band, item already in this region → nothing is written

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* a merged column covering `W2, W3`, and Card `X` in `W3`, a covered-set member, *when* `X` is popped out of the column to Board, brought back into its middle band and released without popping in, *then* **nothing is written**: no request is made, `X.workphaseId` stays `W3`, and `X.position` is unchanged. The item is simply being set back down.

*In an expanded column* the region is the sub-row, so "already in this region" means already in that sub-row's exact workphase: `X` from sub-row `W2`, released in sub-row `W3`'s middle band, is a workphase change to `W3` ([DRAG-3.3](drag-3-card-column-bands.md), [DRAG-3.8](drag-3-card-column-bands.md)), not a set-down.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`

## DRAG-3.15 — Exactly one card: the divider halves, so the card keeps a middle band

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* a region rendering exactly one card, `A`, *when* Card `X` at Board layer is released less than `(h + gap) / 2` below the content's top edge, *then* the request is `{anchorId: A, side: before}` ([DRAG-3.1](drag-3-card-column-bands.md)). Released further in, it is the middle band's meaning ([DRAG-3.3](drag-3-card-column-bands.md), or [DRAG-3.12](drag-3-card-column-bands.md) for a covered member). The bottom edge is the mirror image, `{anchorId: A, side: after}`. With the normal dividers `h` from each edge, the one card would be cut with nothing left in the middle. *And given* a second card joins the region, *then* the dividers go back to `h` from each edge ([DRAG-3.35](drag-3-card-column-bands.md)).

**Automation test:** `client/src/components/workflow/dragBands.test.ts`, `client/src/components/workflow/popSession.test.ts`

## DRAG-3.16 — Bands are measured against the real content, not the visible slice

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §5

*Given* a long region `R` whose content overflows its scroll box, scrolled so that the content's top edge, and the top divider with it, is out of view above, *when* Card `X` at Board layer is released at the very top of the visible slice, *then* it resolves by the **middle** band. The top divider sits `h` below the content's top edge, which is out of view, and the top band is neither drawn nor reachable until the region scrolls to it. *When* the region scrolls so that the content's top edge is in view, *then* a release within `h` of it resolves by the top band ([DRAG-3.1](drag-3-card-column-bands.md)). Whether the cursor is in `R` at all is [DRAG-1.10](drag-1-contexts-and-popping.md)'s rule.

**Automation test:** —

## DRAG-3.19 — At Board and Column layers, both copies of a dragged Card are shortCard, and its attached children are unrendered

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5a, wiki hierarchy-placement §8

*Given* Card `X` with a long description, an assignee and attached leaf children `S1, S2`, *when* `X` is dragged at Board or Column layer, *then* both its carried copy and its in-list ghost render as shortCard: one pills row, the title on one line, the description clamped to exactly one line (with the line kept even when `X` has no description), no assignee footer, and no ordinary attached-children indicator or count inside the box. Both copies' boxes are the same fixed height whatever `X` contains. The carried copy alone has a separate line below its box, reading "+ 2 children"; the ghost has none ([DRAG-8.8](drag-8-carried-branch.md)).

`S1` and `S2` aren't rendered anywhere for as long as `X` is being dragged: not inside `X`'s copies, not dimmed, simply absent. *When* `X` is dropped, *then* it returns to full height, and its list is restored collapsed or expanded as the user set it. An expanded list draws `S1` and `S2` inside it again; a collapsed one keeps them hidden.

**Automation test:** `tests/ui/drag-card-forms.spec.ts`

## DRAG-3.21 — A band reads the region's live content on every sample

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* Card `X` at Board layer over region `R`, *when* `R`'s content moves under a still cursor (the column scrolls, or a sibling region above it reflows), *then* a release resolves by the band the cursor is in relative to `R`'s content as it is now: where the dividers are drawn at that moment. The ghost appearing in `R` doesn't move `R`'s content, since it takes over `R`'s reservation without changing `R`'s height; that's [DRAG-3.30](drag-3-card-column-bands.md)'s rule.

**Automation test:** `client/src/components/workflow/popSession.test.ts`

## DRAG-3.22 — At the Descendants layer, both copies of the dragged item are Stub rows

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5a, wiki hierarchy-placement §8

*Given* Card `X` locked in a column, as shortCard, *when* `X` zooms into Card `P`'s Descendants layer, *then* both its carried copy and its ghost become Stub rows like `P`'s own rows. The carried copy is as wide as a row in `P`'s section and stays under the pointer through the switch. Both Stub copies' boxes share the fixed row height ([DRAG-3.25](drag-3-card-column-bands.md)), with a type pill or without. If `X` has an attached branch, its carried copy keeps the count line outside that box, and the ghost has none. *When* one pop takes `X` back out to the column, *then* both copies are shortCard again, still under the pointer, with the line on the carried copy alone. *And given* a Stub's own drag, *then* its copies are Stub rows from pickup, with the same carried-copy-only line when it has a branch ([DRAG-8.9](drag-8-carried-branch.md)).

The held shadow's painted appearance is checked in [DRAG-1.27](drag-1-contexts-and-popping.md).

**Automation test:** `tests/ui/drag-layer-transitions.spec.ts`, `tests/ui/drag-card-forms.spec.ts`

## DRAG-3.25 — Every Stub-sized row has one fixed height, with a type pill or without

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5a, wiki hierarchy-placement §8

*Given* a Card's expanded descendants section with typed and untyped Stubs, and an overflow row for hidden children, let `s` be the fixed Stub-row height. *When* those rows are drawn, *then* each typed row, each untyped row and the overflow row has total height `s`. A type pill fits within the title's line, so it is no taller than that line and does not grow its row. Longer titles and other row content do not change the fixed height.

*When* the hierarchy modal opens, *then* its typed and untyped rows also have height `s`, as do the static section rows still drawn under its backdrop. *When* a typed Stub is picked up from its section or the modal, *then* its in-list ghost and its carried copy each have a box of height `s`; the carried copy's border is inside that height. If the Stub has a branch, the carried copy's second line hangs outside that box and adds nothing to its height; the ghost has none. The same holds for an untyped Stub. No representation's box gains extra height from its pill, padding, content, carried border or branch line ([DRAG-8.10](drag-8-carried-branch.md)).

The case asserts one shared fixed height, without fixing its pixel value. The representation switch and pointer position when a Card zooms into Descendants remain [DRAG-3.22](drag-3-card-column-bands.md)'s assertions.

**Automation test:** `tests/ui/drag-stub-row-height.spec.ts`

## DRAG-3.26 — The Done column is a single band; any release is a `status: done` write with no anchor

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.4, wiki boards-columns-unsorted §3b

*Given* a board whose Done column lists Free Done items `D1, D2` by `completedAt`, and Free Card `X`, Active in a workphase column, *when* `X` at Board layer is released anywhere in the Done column's region (near the top, near the bottom, over `D1`, over `D2`), *then* every release sends the same write: `status: done`, with no `anchorId` and no workphase. The server sets `X.completedAt` and drops `X.position` ([STAT-8.1](../item-status/stat-8-completion.md), [TC-6.14](../item-positioning/part-6-active-done-split.md)). The Done column has no top or bottom band, whatever its card count: a Free Done item has no position to anchor against. Its one reserved zone is at the bottom, where the ghost previews as the newest completion ([DRAG-6.11](drag-6-preview-reconciliation.md)). A card already in it, set back down, is [DRAG-3.29](drag-3-card-column-bands.md)'s.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-column-bands.spec.ts`

## DRAG-3.27 — The Backlog column is a single band; any release is a `status: backlog` write that keeps the item's position

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.4, wiki item-positioning §2.1, wiki boards-columns-unsorted §3b

*Given* a board whose Backlog column lists Free Backlog items `B1, B2` in the workflow's order, and Free Card `X`, Active in a workphase column, at position `p`, *when* `X` at Board layer is released anywhere in the Backlog column's region, *then* every release sends the same write: `status: backlog`, with no `anchorId`. After the response `X` is Backlog, with no workphase, and `X.position` is exactly `p` ([TC-7.24](../item-positioning/part-7-board-placement-intents.md)). The column offers no placement by drag, so it has no top or bottom band, whatever its card count: its one reserved zone is at the bottom ([DRAG-3.30](drag-3-card-column-bands.md)). Where `X` previews is [DRAG-6.32](drag-6-preview-reconciliation.md)'s, and a card already in the list, set back down, is [DRAG-3.29](drag-3-card-column-bands.md)'s.

**Automation test:** `tests/ui/drag-backlog-list.spec.ts`

## DRAG-3.28 — A Card popped into the Done or Backlog column is released as a status write with no anchor

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.4

*Given* Card `X` in workphase `W1`, popped into the Done column, *when* the user releases anywhere in the column, *then* the request is `status: done`, with no anchor and no workphase: a Free Done item has no position, so it can't be named as an anchor. The server sets `X.completedAt` and drops `X.position`, and `X` previews and lands as the newest completion ([DRAG-6.11](drag-6-preview-reconciliation.md)). *Given* `X` popped into the Backlog column instead, *when* it is released anywhere in the column, *then* the request is `status: backlog`, with no anchor, and `X` keeps its position ([DRAG-3.27](drag-3-card-column-bands.md)).

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/placement.test.ts`

## DRAG-3.29 — A card set back down inside its own Done or Backlog column: the ghost stays in its slot, and nothing is written

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §2, wiki board-drag-interaction §5

*Given* a Done column rendering `D1, X, D2` by `completedAt`, where `X` is a Free Done item with no position, *when* `X` is picked up and the cursor moves up and down the column's list, *then* the ghost stays in `X`'s own slot, between `D1` and `D2`, and no card shuffles: a Done list has no slot to choose. *When* the user releases anywhere in the column, *then* `X` is being set back down, and no request is sent: its status, `completedAt` and place in the list are unchanged. *Given* a Backlog column rendering `B1, X, B2` in the workflow's order, where `X` is a Free Backlog item, *then* the same holds: the ghost stays in `X`'s slot, no card shuffles, and a release anywhere in the column sends no request.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`

## DRAG-3.30 — The reservation is exact: a region's height never changes with hovering, and the reservation collapses when locked

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* a drag at Board layer, *when* each region's total height is measured, first while the cursor is elsewhere and then while the region is the hover target, *then* the two heights are equal, for every shape:

- **a workphase column with one or more cards:** two zones of `(h + gap) / 2` outside the list when not hovered; when hovered, the zones collapse and the ghost row takes their place;
- **empty:** one zone of `h`; when hovered, the ghost alone;
- **the Done column and the Backlog column, with cards:** one bottom zone of `h + gap`.

*When* the drag locks into anything, a column, sub-row or Card, *then* every region's reservation is gone, collapsed and not merely hidden, and cards render next to each other with no reserved space. Popping back out to Board restores it.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `tests/ui/drag-column-bands.spec.ts`

## DRAG-3.31 — Band labels name the within-action: "Move Top", "Move Bottom", "Move to {name}"

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* a drag at Board layer:

- *given* a workphase column with one or more cards, not the hover target, *then* its top zone reads **"Move Top"** and its bottom zone **"Move Bottom"**, and the middle band has no label;
- *given* an empty workphase column, *then* its one zone reads **"Move to {name}"**, the region's name;
- *given* the Done column, with cards or none, *then* its zone reads **"Move to Done"**, and *given* the Backlog column, with cards or none, *then* its zone reads **"Move to Backlog"**;
- *given* a region that is the hover target, *then* its zones, and their labels, give way to the ghost.

The labels are asserted as text; their look is open.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`

## DRAG-3.32 — Band guides show only at Board layer

**Priority:** P2 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki board-drag-interaction §1.1

*Given* a drag at Board layer and workphase column and sub-row regions with real cards, *then* those positional regions show their two band dividers ([DRAG-3.35](drag-3-card-column-bands.md), [DRAG-3.15](drag-3-card-column-bands.md)). Empty regions and the Done and Backlog columns retain their single-band geometry ([DRAG-3.26](drag-3-card-column-bands.md), [DRAG-3.27](drag-3-card-column-bands.md), [DRAG-3.33](drag-3-card-column-bands.md)); the two-divider assertion concerns positional regions. Which band a release resolves by is shown by the ghost, not by the guides ([DRAG-3.11](drag-3-card-column-bands.md)). *When* the drag locks into a column, sub-row or a Card's Descendants, *then* no region shows any dividers. This case asserts where guides appear, not how they look.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`

## DRAG-3.33 — An empty region is a single band; any release is a workphase-only move

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.1

*Given* a workphase column region with no items, and Free Card `X` from a workphase outside its covered set, *when* `X` at Board layer is released anywhere in it, *then* the request is a workphase-only move with no anchor. There's no first or last to carve two zones around, so the region has one zone, `h` tall. The server keeps the item's position, or gives an item with none the append fallback ([TC-2.24](../item-positioning/part-2-anchor-resolution.md)). An empty Done or Backlog column has the same one-zone geometry, and writes its status as [DRAG-3.26](drag-3-card-column-bands.md) and [DRAG-3.27](drag-3-card-column-bands.md) say.

**Automation test:** `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `server/tests/routes/items.positioning.test.ts`, `tests/ui/drag-column-bands.spec.ts`

## DRAG-3.34 — A Card from the Backlog or Done column, dropped in a workphase column, ends Active there

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §4, wiki item-status §4.2, wiki board-drag-interaction §5

*Given* a board with a column covering workphase `Doing`, Free Backlog Card `B` at position `p`, and Free Done Card `D` with `completedAt` set, *when* `B` at Board layer is released in the middle band of `Doing`'s column, *then* after the response `B` is Active in `Doing`, and `B.position` is exactly `p`. *When* `D` is released the same way, *then* `D` is Active in `Doing`, its `completedAt` is null, and it previews last in the column and lands by the append fallback ([DRAG-6.10](drag-6-preview-reconciliation.md)). In a merged column such an item takes the column's entry workphase, since it holds no workphase to be a member of its covered set, and in an expanded column it takes the exact sub-row's.

**Automation test:** `tests/ui/drag-backlog-list.spec.ts`

## DRAG-3.35 — With two or more cards, a workphase column's dividers sit `h` in from each edge, derived rather than tuned

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5

*Given* a workphase column's region with two or more cards, not the hover target, *when* a release happens just above the top divider (less than `h` below the content's top edge) and just below it (more than `h` below), *then* they resolve by the top band ([DRAG-3.1](drag-3-card-column-bands.md)) and the middle band ([DRAG-3.3](drag-3-card-column-bands.md)) respectively, and the same holds mirrored at the bottom divider ([DRAG-3.2](drag-3-card-column-bands.md)). Each dead zone outside the list is `(h + gap) / 2` tall. Every divider position and dead-zone height comes from `h` and `gap`; no tunable value moves them. That the top divider cuts through the first card (and the bottom one through the last) is intended. The Done column and the Backlog column have no dividers, whatever their card count ([DRAG-3.26](drag-3-card-column-bands.md), [DRAG-3.27](drag-3-card-column-bands.md)).

**Automation test:** `client/src/components/workflow/dragBands.test.ts`, `tests/ui/drag-backlog-list.spec.ts`

## DRAG-3.36 — The Backlog column's top band places an item first and its bottom band last, as `status: backlog` writes with an anchor

**Priority:** P0 · **Status:** Planned, replaces DRAG-3.27 · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.1, wiki item-positioning §7.4, wiki boards-columns-unsorted §3b

*Given* a board whose Backlog column lists Free Backlog items `B1, B2` in the workflow's order, Free Card `X`, Active in a workphase column, and Free Done Card `D`, *when* `X` at Board layer is released in the Backlog column's top band, *then* the request is `status: backlog` with `{anchorId: B1, side: before}`, and no workphase. After the response `X` is Backlog, with no workphase, and the Backlog column reads `X, B1, B2`. *When* `X` is released in the bottom band instead, *then* the request is `status: backlog` with `{anchorId: B2, side: after}`, and the column reads `B1, B2, X`. *When* `D` is released in either band, *then* the request is the same, with `D`'s anchor and side, and after the response `D` is Backlog, at that end of the list, with `completedAt` null. Where the server places the item against an anchor is [TC-7.25](../item-positioning/part-7-board-placement-intents.md)'s.

**Automation test:** —

## DRAG-3.37 — The Backlog column's middle band is a `status: backlog` write with no anchor, which keeps the item's position

**Priority:** P0 · **Status:** Planned · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.5, wiki item-positioning §2.1

*Given* a board whose Backlog column lists Free Backlog items `B1` (`1.0`) and `B2` (`3.0`), Free Card `X`, Active in a workphase column at position `2.0`, and Free Done Card `D` with no position, *when* `X` at Board layer is released in the Backlog column's middle band without popping in, *then* the request is `status: backlog`, with no `anchorId` and no workphase. After the response `X` is Backlog, with no workphase, and `X.position` is exactly `2.0`, so the column reads `B1, X, B2`. *When* `D` is released the same way, *then* the request is the same, and `D` is Backlog, last in the column, by the append fallback ([TC-7.24](../item-positioning/part-7-board-placement-intents.md)). *When* `B1` is popped out of the Backlog column to Board, brought back into its middle band and released without popping in, *then* nothing is written: `B1` is being set back down, and its status and position are unchanged. Where each item previews is [DRAG-6.34](drag-6-preview-reconciliation.md)'s.

**Beyond the wiki:** the set-down of an item already in the Backlog list applies the middle-band row of wiki board-drag-interaction §5, "an item already in this column … released here is simply being set back down", to the Backlog column. The row names a covered-set member, which is a workphase column's term; the case reads an item already in the list as the Backlog column's counterpart.

**Automation test:** —

## DRAG-3.38 — An empty Backlog column is a single band, "Move to Backlog": a `status: backlog` write with no anchor

**Priority:** P1 · **Status:** Planned · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.1, wiki item-positioning §7.5

*Given* a board whose Backlog column holds no items, Free Card `X`, Active in a workphase column at position `p`, and Free Done Card `D` with no position, *when* `X` at Board layer is released anywhere in the Backlog column, *then* the request is `status: backlog`, with no `anchorId` and no workphase, and after the response `X` is Backlog, with `X.position` exactly `p`. *When* `D` is released the same way, *then* the request is the same, and `D` takes the append fallback ([TC-7.24](../item-positioning/part-7-board-placement-intents.md)). The column has one zone, `h` tall, labeled "Move to Backlog" ([DRAG-3.43](drag-3-card-column-bands.md)), as any empty region has ([DRAG-3.33](drag-3-card-column-bands.md)).

**Automation test:** —

## DRAG-3.39 — A Card popped into the Backlog column is placed by the ghost's named neighbor, as in any column

**Priority:** P0 · **Status:** Planned · **Rule:** wiki board-drag-interaction §2, wiki board-drag-interaction §3, wiki item-positioning §7.4, wiki boards-columns-unsorted §3b

*Given* a Backlog column rendering `B1, B2, B3`, and Card `X`, Active in a workphase column, popped into the Backlog column, *when* the cursor moves through the list, *then* the cards shuffle to open the ghost's gap wherever the carried card is, and the side highlight names a neighbor of the ghost. *When* the ghost is between `B1` and `B2` and the carried card is above the ghost's middle, *then* the side highlight is on `B1`, and a release commits `status: backlog` with `{anchorId: B1, side: after}`. *When* the carried card is below the ghost's middle, *then* the side highlight is on `B2`, and a release commits `status: backlog` with `{anchorId: B2, side: before}`. Either way `X` lands between `B1` and `B2`, where the ghost was, Backlog, with no workphase. *When* the ghost is above `B1`, *then* `B1` is the one neighbor, and a release commits `{anchorId: B1, side: before}`; below `B3`, `{anchorId: B3, side: after}`. *Given* `X` is a Free Done Card instead, *then* the same holds, and `X`'s `completedAt` is null after the response.

**Automation test:** —

## DRAG-3.40 — Within its own Backlog list a card is placed by the named neighbor, and set back down it saves the anchor; only a card alone writes nothing

**Priority:** P0 · **Status:** Planned · **Rule:** wiki board-drag-interaction §2, wiki item-positioning §2, wiki positioning §5

*Given* a Backlog column rendering `B1, X, B2, B3`, and Free Active item `U`, in a workphase column, whose position falls between `B1`'s and `X`'s in the workflow's order, *when* `X` is picked up and the ghost moves to between `B2` and `B3`, with the side highlight on `B2`, and `X` is released, *then* a request places `X` with `{anchorId: B2, side: after}`, and the column reads `B1, B2, X, B3`. `X` is still Backlog, with no workphase. *When* `X` is instead released in its own slot with the side highlight on `B1`, *then* a request is made with `{anchorId: B1, side: after}`, and `X`'s saved position lands directly after `B1`'s, so that it now also sorts before `U`. The column still reads `B1, X, B2, B3`.

*And given* `X` alone in the Backlog list, *when* it is picked up and set back down in its own slot, *then* nothing is written: there is no neighbor to name. A card set back down in the Done list is [DRAG-3.29](drag-3-card-column-bands.md)'s.

**Automation test:** —

## DRAG-3.41 — The Done column is a single band, its one zone at the top; any release is a `status: done` write with no anchor

**Priority:** P0 · **Status:** Planned, replaces DRAG-3.26 · **Rule:** wiki board-drag-interaction §5, wiki item-positioning §7.4, wiki boards-columns-unsorted §3b

*Given* a board whose Done column lists Free Done items `D2, D1`, newest completion first, and Free Card `X`, Active in a workphase column, *when* `X` at Board layer is released anywhere in the Done column's region (near the top, near the bottom, over `D1`, over `D2`), *then* every release sends the same write: `status: done`, with no `anchorId` and no workphase. The server sets `X.completedAt` and drops `X.position` ([STAT-8.1](../item-status/stat-8-completion.md), [TC-6.14](../item-positioning/part-6-active-done-split.md)). The Done column has no top or bottom band, whatever its card count: a Free Done item has no position to anchor against. Its one reserved zone is at the top, where the ghost previews as the newest completion ([DRAG-6.33](drag-6-preview-reconciliation.md)). An empty Done column has the empty region's one zone ([DRAG-3.33](drag-3-card-column-bands.md)). A card already in it, set back down, is [DRAG-3.29](drag-3-card-column-bands.md)'s.

**Automation test:** —

## DRAG-3.42 — The Backlog column with cards is carved and reserved as a positional region, and the Done column's one zone is reserved at the top

**Priority:** P2 · **Status:** Planned · **Rule:** wiki board-drag-interaction §5

*Given* a drag at Board layer, *when* the Backlog column holds two or more cards and isn't the hover target, *then* it has two zones of `(h + gap) / 2` outside the list, one above the first card and one below the last, and its dividers sit `h` in from each edge, as a workphase column's do ([DRAG-3.35](drag-3-card-column-bands.md)). *When* it holds exactly one card, *then* each divider sits `(h + gap) / 2` in from its edge ([DRAG-3.15](drag-3-card-column-bands.md)). *When* it is the hover target, *then* both zones collapse and the ghost row takes their place, and its total height is the same as when it isn't.

*When* the Done column holds cards, *then* it has one zone of `h + gap`, above its first card, and no dividers. *When* it is the hover target, *then* the zone gives way to the ghost, first in the list, and its total height is unchanged. *When* the drag locks into anything, *then* both columns' reservations collapse, as every region's does ([DRAG-3.30](drag-3-card-column-bands.md)).

**Automation test:** —

## DRAG-3.43 — The Backlog column's zones read "Move Top" and "Move Bottom", or "Move to Backlog" when it's empty

**Priority:** P2 · **Status:** Planned · **Rule:** wiki board-drag-interaction §5

*Given* a drag at Board layer, *when* the Backlog column holds one or more cards and isn't the hover target, *then* its top zone reads **"Move Top"** and its bottom zone **"Move Bottom"**, and the middle band has no label. *When* it holds no cards, *then* its one zone reads **"Move to Backlog"**. *Given* the Done column, with cards or none, *then* its one zone reads **"Move to Done"**. *When* either column is the hover target, *then* its zones, and their labels, give way to the ghost. The labels are asserted as text; their look is open.

**Automation test:** —

## DRAG-3.44 — Both Stub-row copies are drawn as done whenever the item would read Done where the ghost is

**Priority:** P1 · **Status:** Planned · **Rule:** wiki board-drag-interaction §5a, wiki item-attachment §12, wiki item-status §5

*Given* Card `P` in the Done column with attached Stubs `S`, whose own status is `active`, and `T`, whose own status is `done`, and Card `A`, Active in a workphase column, with attached Stub `V`, whose own status is `active`:

- *when* `S` is picked up, *then* its ghost and its carried copy, both Stub rows in `P`'s section, are drawn as done;
- *when* `S` pops out to the Done column, *then* both copies are shortCard, and draw no done look;
- *when* `S` then pops out to Board, pops into `A`'s column and zooms into `A`, *then* both copies are Stub rows again, and neither is drawn as done: at the ghost `S` would read Active;
- *when* `T` is carried into `A`'s section the same way, *then* both its copies are drawn as done there, since its own status is Done;
- *when* `V` is carried from `A`'s section into `P`'s, *then* both its copies have no done look in `A`'s section, and both are drawn as done from the zoom into `P`.

At every point the ghost and the carried copy are drawn alike. The done look itself is open; the case asserts which copies carry it.

**Automation test:** —
