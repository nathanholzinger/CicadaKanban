# DRAG-5 — Stub → out: detach

**Next ID:** DRAG-5.28

**Terms.** *The full zoom-in hold* is as in [DRAG-1](drag-1-contexts-and-popping.md). A column is merged unless a case says expanded. The attachment side of a detach is [ATT-7](../item-attachment/att-7-detach-preserves-parent.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| DRAG-5.5 | A momentary excursion out of the Card's box doesn't detach | P0 | Automated |
| DRAG-5.10 | A detached Stub is shown as a Card from the column layer on | P1 | Open |
| DRAG-5.13 | A nested Stub starts in its containing Card's Descendants and pops to that Card's column | P1 | Automated |
| DRAG-5.16 | A detached item picked up again drags as a Free Card from its column, not as a Stub of its former parent | P1 | Automated |
| DRAG-5.17 | A Stub popped out to the column becomes Free, and is placed by the column's within-action | P0 | Automated |
| DRAG-5.18 | Detaching in place files the Stub in the workphase its Card is shown in, even a merged column's non-entry workphase | P0 | Automated |
| DRAG-5.19 | Detaching into a different column goes through Board and takes that column's status by its band | P0 | Automated |
| DRAG-5.20 | A Stub zoomed into a different Card is reparented, as that Card's last child | P0 | Automated |
| DRAG-5.21 | A Stub drag's within-action is hierarchy placement: reorder and reparent inside the Card need no detach | P0 | Automated |
| DRAG-5.22 | A Stub detached in place inside the Done column becomes a Done Free item | P1 | Automated |
| DRAG-5.23 | Title and padding stay inside Descendants, and a release there commits gap and depth | P0 | Automated |
| DRAG-5.24 | A Stub set down in a column ends in that column's status, whatever its own status was | P0 | Automated |
| DRAG-5.25 | A Stub of a Quick Card counts as in the first workphase, so detached in place it's filed there | P1 | Automated |
| DRAG-5.26 | A Stub saved as Quick, detached in place in the region that holds the first workphase, names no workphase and lands as a Quick Card | P0 | Automated |
| DRAG-5.27 | A Stub saved as Quick, set down in another column, keeps its choice on the region that holds the first workphase, the Backlog column and the Done column, and is saved as Workflow on any other workphase's region | P0 | Automated |

---

## DRAG-5.5 — A momentary excursion out of the Card's box doesn't detach

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §3.1, wiki board-drag-interaction §8

*Given* Stub `X` attached to `P`, with siblings `S1, S2`, at `P`'s Descendants layer, *when* the cursor briefly leaves the whole Card's box without satisfying either `popDelayMs` or the enabled `popDistancePx`, comes back during a sibling reorder, and the user releases with the ghost below `S2` at `S2`'s depth, *then* no pop happened, and the commit is a sibling reorder within `P`, `{anchorId: S2, side: after}` ([TC-3.1](../item-positioning/part-3-attached-sibling-reorder.md), [DRAG-4.9](drag-4-attach-and-stub-placement.md)), with `X` still attached to `P`. Returning inside the Card resets the pop-out clock: the next excursion starts at zero.

This case asserts the clock's logic, with its threshold as a parameter; its pass never depends on the tuned values. Whether they feel right is [DRAG-1.32](drag-1-contexts-and-popping.md).

**Automation test:** `client/src/components/workflow/popSession.test.ts`, `client/src/components/workflow/dragRequest.test.ts`

## DRAG-5.10 — A detached Stub is shown as a Card from the column layer on

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §5a, wiki board-drag-interaction §8

*Given* Stub `X` attached to `P`, *when* `X` pops out to `P`'s column ([DRAG-5.17](drag-5-detach-and-overflow.md)), *then* from that moment both its carried copy and its ghost are shortCard in the column's list, no longer Stub rows, and `X` is absent from `P`'s descendants section while outside `P`. *When* `X` then zooms into a Card `Q` ([DRAG-5.20](drag-5-detach-and-overflow.md)), *then* both copies are Stub rows again, inside `Q` ([DRAG-3.22](drag-3-card-column-bands.md)). This also holds on zooming back into `P` during the same drag. *When* the drag is cancelled, or released where nothing is written ([DRAG-1.9](drag-1-contexts-and-popping.md)), after `X` has popped out, *then* `X` renders back as `P`'s Stub, unchanged.

**Automation test:** —

## DRAG-5.13 — A nested Stub starts in its containing Card's Descendants and pops to that Card's column

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §1, wiki board-drag-interaction §8, wiki board-drag-interaction §10

*Given* Card `P` with Stub `S1`, whose child `S1a` has a child of its own, `S1b`, *when* `S1a` is picked up, *then* its drag starts in `P`'s Descendants layer, bounded by `P`'s whole box, the same context `S1`'s drag would start in, not a list of `S1`'s children. *When* the cursor then stays outside `P`'s box but inside its column for `popDelayMs`, *then* one pop takes `S1a` directly to that column, never to `S1` or another nested context. Both copies are shortCard, and `P`'s section shows neither `S1a` nor its carried subtree. A release with the ghost after Card `Q` writes `S1a.isAttached: false`, `S1a.parentId = S1`, and `{anchorId: Q, side: after}`, with `S1b` still attached beneath `S1a`.

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`

## DRAG-5.16 — A detached item picked up again drags as a Free Card from its column, not as a Stub of its former parent

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §1, wiki board-drag-interaction §8

*Given* Stub `X` of Card `P`, in a column rendering `P, Q`, detached by a release in the column ([DRAG-5.17](drag-5-detach-and-overflow.md)), so `X.isAttached` is false and `X.parentId` is still `P`, *when* `X` is picked up again at once, *then* it drags as a Free Card: the drag starts in the Column layer, with the column's list box as its context ([DRAG-1.1](drag-1-contexts-and-popping.md)), and not in `P`'s Descendants layer. Its former parent doesn't make it a Stub. *When* it is released with the ghost after `Q`, *then* `X` is placed by `{anchorId: Q, side: after}` in the column's within-action, and is still Free, with `X.parentId` still `P`.

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`

## DRAG-5.17 — A Stub popped out to the column becomes Free, and is placed by the column's within-action

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8

*Given* Stub `X`, saved as Workflow, attached to Card `P`, in a column rendering `P, Q`, *when* `X` is dragged and the cursor stays outside `P`'s whole box but inside the column for `popDelayMs`, *then* exactly one pop takes `X` directly to the column, Free and bounded by that column. *When* the user releases with the ghost after `Q` and the side highlight on `Q`, *then* the request writes `isAttached: false`, names `status: active` and the workphase `P` is shown in, and leaves `parentId` alone: `X.parentId` is still `P` ([ATT-7.1](../item-attachment/att-7-detach-preserves-parent.md)), and `X` is placed in the workflow-wide scope by `{anchorId: Q, side: after}` ([TC-7.13](../item-positioning/part-7-board-placement-intents.md)). `X` now renders as a Card ([DRAG-5.10](drag-5-detach-and-overflow.md)). Moving a Stub out of its Card is a detach, never a reparent. In an expanded column, that one pop lands in the sub-row that contains `P`, never the whole column or a sibling sub-row. A Stub saved as Quick, set down in the region that holds the first workphase, names no workphase ([DRAG-5.26](drag-5-detach-and-overflow.md)).

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`

## DRAG-5.18 — Detaching in place files the Stub in the workphase its Card is shown in, even a merged column's non-entry workphase

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki item-positioning §4

*Given* a merged column covering `W2, W3`, with `W2` its entry workphase, Card `P` in `W3`, and Stub `X`, saved as Workflow, attached to `P`, *when* `X` is detached by popping out to `P`'s column and releasing there ([DRAG-5.17](drag-5-detach-and-overflow.md)), *then* the request names `status: active` and `W3`, the workphase `P` is shown in, and `X` is Active in `W3` afterwards. `X` counts as a member of the column's covered set, so this is a position-only move ([DRAG-3.7](drag-3-card-column-bands.md)). The entry workphase applies only to a drop into a column the item wasn't already in, and `X` must not be moved back to `W2`. A Stub saved as Quick, detached in place in the region that holds the first workphase, is filed in no workphase ([DRAG-5.26](drag-5-detach-and-overflow.md)).

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`

## DRAG-5.19 — Detaching into a different column goes through Board and takes that column's status by its band

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki board-drag-interaction §5

*Given* Stub `X`, saved as Workflow, attached to `P` in column `C1`, and a different workphase column `C2` whose covered set doesn't include the workphase `P` is shown in, *when* `X` pops out to `C1` ([DRAG-5.17](drag-5-detach-and-overflow.md)), then out of `C1` to Board ([DRAG-1.3](drag-1-contexts-and-popping.md)), and is released in one of `C2`'s bands, *then* the commit is a detach plus that band's meaning in `C2` ([DRAG-3.1](drag-3-card-column-bands.md), [DRAG-3.2](drag-3-card-column-bands.md), [DRAG-3.3](drag-3-card-column-bands.md)): `status: active` with `C2`'s entry workphase (or the sub-row's own workphase in an expanded column), with the band's anchor and side, or no anchor for the middle band. `X.parentId` is still `P`. *When* the cursor instead stays in `C2`'s middle band for `popInDelayMs` before the release, *then* `X` is locked in `C2`, and the release is `C2`'s reposition. *When* `X` is released in one of the Backlog column's bands, *then* the commit is a detach naming `status: backlog` and no workphase, with the band's anchor and side, or no anchor for the middle band ([DRAG-3.36](drag-3-card-column-bands.md), [DRAG-3.37](drag-3-card-column-bands.md)). *When* it is released on the Done column, *then* the commit is a detach naming `status: done`, with no anchor and no workphase ([DRAG-3.41](drag-3-card-column-bands.md)). A Stub saved as Quick, set down in another column, is [DRAG-5.27](drag-5-detach-and-overflow.md)'s.

**Automation test:** `tests/ui/drag-stub-column-drops.spec.ts`, `client/src/components/workflow/placement.test.ts`

## DRAG-5.20 — A Stub zoomed into a different Card is reparented, as that Card's last child

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki board-drag-interaction §6

*Given* Stub `X` attached to `P`, and a different Valid Card `Q` in the same column, *when* `X` pops out to the column ([DRAG-5.17](drag-5-detach-and-overflow.md)), the side highlight names `Q` for the full zoom-in hold, and the user releases immediately after the zoom without moving the cursor, *then* the commit is a reparent: `X.parentId = Q`, attached, holding no workphase, with its own status as it was, and last among `Q`'s children, since `X` arrived from outside `Q` ([DRAG-4.36](drag-4-attach-and-stub-placement.md), [ATT-7.11](../item-attachment/att-7-detach-preserves-parent.md)). It never passes through a committed detach that leaves `parentId = P`. Moving the cursor after the zoom places `X` precisely at the same Descendants layer ([DRAG-4.40](drag-4-attach-and-stub-placement.md)). A `Q` in another column is reached the same way, after Board and that column's pop in ([DRAG-4.39](drag-4-attach-and-stub-placement.md)).

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`, `tests/ui/drag-descendants-placement.spec.ts`

## DRAG-5.21 — A Stub drag's within-action is hierarchy placement: reorder and reparent inside the Card need no detach

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki hierarchy-placement §1, wiki hierarchy-placement §2

*Given* Stub `X` attached to Card `P`, whose Stubs are `S1, X, S2`, where `S1` has a child `S1a`, *when* `X` is picked up and, without ever leaving `P`'s descendants section, released with the ghost:

- in the gap above `S1` → `{anchorId: S1, side: before}`, `X.parentId = P`, still attached;
- in the gap below `S2`, at `S2`'s depth → `{anchorId: S2, side: after}`, `X.parentId = P`;
- in the gap below `S1a`, one tab right of `S1a` → `X.parentId = S1a`, attached, as its first child: a reparent within `P`'s hierarchy with no detach;
- in a tab state past `CAP` → marked invalid, and a release writes nothing ([DRAG-4.18](drag-4-attach-and-stub-placement.md));

*then* in every case `X` stays attached and never passes through a Free state, and `X` holds no workphase. The common case, reordering among siblings, costs no pop.

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`, `tests/ui/drag-descendants-placement.spec.ts`

## DRAG-5.22 — A Stub detached in place inside the Done column becomes a Done Free item

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki item-attachment §11, wiki item-positioning §7.4

*Given* Card `P` in the Done column, with Stub `X`, whose own status is `active`, attached to it, *when* `X` is detached by popping out to the Done column and released there, *then* the request writes `isAttached: false` and names `status: done`, with no workphase and no anchor, since a Free Done item can't be named as an anchor. `X.parentId` is still `P`. As a Free Done item, `X` gets `completedAt` in the same change and has no position ([ATT-7.10](../item-attachment/att-7-detach-preserves-parent.md)), and it previews and lands as the newest completion ([DRAG-6.33](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`

## DRAG-5.23 — Title and padding stay inside Descendants, and a release there commits gap and depth

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §7, wiki board-drag-interaction §8

*Given* Stub `X` picked up from between siblings `S1` and `S2` inside Card `P`, *when* the cursor moves outside the section's rows but remains over `P`'s title or padding for longer than `popDelayMs`, *then* the drag stays at `P`'s Descendants layer, both copies remain Stub rows, and no pop-out clock runs. Distance from the section's smaller box doesn't satisfy `popDistancePx` either: only the whole Card bounds the layer. *When* the user releases there with the ghost above `S1`, at depth 0, *then* the request places `X` as `P`'s first child, before `S1`, still attached and holding no workphase. It doesn't restore the pickup slot between `S1` and `S2`. A release in its own gap and depth is the separate no-write case ([DRAG-4.29](drag-4-attach-and-stub-placement.md)).

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`

## DRAG-5.24 — A Stub set down in a column ends in that column's status, whatever its own status was

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki item-status §4.5

*Given* Stub `X`, saved as Workflow, whose own status is `backlog`, attached to Card `P`, which is shown in the column covering `W2`, *when* `X` is detached by popping out to that column and released there, *then* `X` ends Free and Active in `W2`, the workphase `P` is shown in: the gesture names that workphase, so it doesn't keep `X`'s own status. *When* `X` is released on the Backlog column instead, *then* it ends Backlog, and on the Done column it ends Done. *When* it is released in another workphase column `C2`, *then* it ends Active in `C2`'s entry workphase. A detach through the Sheet's attachment toggle keeps the child's own status ([STAT-6.6](../item-status/stat-6-entering-and-leaving-active.md)). A Stub saved as Quick is [DRAG-5.26](drag-5-detach-and-overflow.md)'s and [DRAG-5.27](drag-5-detach-and-overflow.md)'s.

**Automation test:** `tests/ui/drag-5-stub-detach.spec.ts`, `tests/ui/drag-stub-column-drops.spec.ts`

## DRAG-5.25 — A Stub of a Quick Card counts as in the first workphase, so detached in place it's filed there

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §5, wiki board-drag-interaction §8, wiki item-positioning §4

*Given* a workflow with workphases `Todo`, `Doing` and `Review`, merged column `A` covering `Todo` and `Doing`, Free Active Card `Q`, saved as Quick, with no workphase, shown in `A`, and Stub `X`, saved as Workflow, attached to `Q`, *when* `X` is detached by popping out to `A` and releasing there ([DRAG-5.17](drag-5-detach-and-overflow.md)), *then* the request names `status: active` and `Todo`, the workphase `Q` is shown in, and `X` is Free, Active in `Todo`, and saved as Workflow. *When* `A` is expanded and `X` is detached in place in the `Todo` sub-row, *then* the request names `Todo` too.

**Automation test:** `tests/ui/drag-quick-card.spec.ts`

## DRAG-5.26 — A Stub saved as Quick, detached in place in the region that holds the first workphase, names no workphase and lands as a Quick Card

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki board-drag-interaction §5, wiki item-positioning §4, wiki item-status §4.3, wiki item-status §4.7

*Given* a workflow with workphases `Todo`, `Doing` and `Review`, merged column `A` covering `Todo` and `Doing`, column `B` covering `Review`, and in `A` Card `P`, Active in `Todo`, Card `R`, Active in `Doing`, and Card `Q`, a Free Active item saved as Quick, with no workphase; and Stubs `X` attached to `P`, `Y` attached to `R` and `Z` attached to `Q`, each saved as Quick, with own status `active`, *when* `X` is detached by popping out to `A` and releasing there ([DRAG-5.17](drag-5-detach-and-overflow.md)), *then* the request writes `isAttached: false` and names `status: active` and no workphase, with the release's placement, and `X.parentId` is still `P`. Once its answer lands, `X` is Free, Active, still saved as Quick, with no workphase, and its Card is in `A`, with its box unchecked. *When* `Y` is detached in place the same way, *then* the request names no workphase either, and `Y` ends as `X` does: it isn't filed in `Doing`, where `R` is shown. *When* `Z` is detached in place, *then* it ends the same way. *When* `A` is expanded, *then* `X`, detached in place in the `Todo` sub-row, ends the same way, while `Y`, detached in place in the `Doing` sub-row, is in a region that doesn't hold the first workphase: the request names `Doing`, and `Y` ends Active in `Doing`, saved as Workflow, its Card with no box. A Stub saved as Workflow, detached in place, is filed in the workphase its Card is shown in ([DRAG-5.18](drag-5-detach-and-overflow.md), [DRAG-5.25](drag-5-detach-and-overflow.md)).

**Automation test:** `tests/ui/drag-quick-card.spec.ts`

## DRAG-5.27 — A Stub saved as Quick, set down in another column, keeps its choice on the region that holds the first workphase, the Backlog column and the Done column, and is saved as Workflow on any other workphase's region

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §8, wiki board-drag-interaction §5, wiki item-status §4.7, wiki item-attachment §12

*Given* the board of [DRAG-5.26](drag-5-detach-and-overflow.md), and Card `S`, Active in `Review`, in `B`, with attached Stub `V`, saved as Quick, with own status `active`, *when* `V` is detached in place in `B`, *then* the request names `status: active` and `Review`, and `V` ends Free, Active in `Review`, saved as Workflow, its Card with no box. *Starting again each time, when* `V` pops out to `B`, then out to Board ([DRAG-5.19](drag-5-detach-and-overflow.md)), and is:

- released in `A`'s top band, *then* the request writes `isAttached: false` and names `status: active`, `side: before` and the first Card in `A` as its anchor, and no workphase. `V` ends Free, Active, still saved as Quick, with no workphase, first in `A`, its Card with its box unchecked;
- released in `A`'s middle band without popping in, *then* the request names `status: active` with no anchor and no workphase, and `V` ends saved as Quick, with no workphase, its Card in `A` with its box unchecked;
- released in one of the Backlog column's bands, *then* the request names `status: backlog` and no workphase, and `V` ends Backlog, still saved as Quick, its Card with its box unchecked;
- released on the Done column, *then* the request names `status: done` and no workphase, and `V` ends Done, still saved as Quick, its Card with its box checked.

**Automation test:** `tests/ui/drag-quick-card.spec.ts`
