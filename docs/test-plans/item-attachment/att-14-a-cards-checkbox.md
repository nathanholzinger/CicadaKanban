# ATT-14 — A Card's checkbox

**Next ID:** ATT-14.8

**The board,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, a project using it, and a board of `WF` with merged column `A` covering `Todo` and `Doing`, and column `B` covering `Review`. Its Cards, each with its list of Stubs expanded:

- Card `Q`, a Free Active item saved as Quick, with no workphase, shown in `A`, with attached Stubs `Q1`, whose own status is `active`, and `Q2`, `done`, and `Q1a`, `backlog`, attached to `Q1`.
- Card `K`, a Free Backlog item saved as Quick, in the Backlog column.
- Card `D`, a Free Done item saved as Quick, in the Done column, with attached Stub `D1`, whose own status is `active`.
- Cards saved as Workflow: `W`, Active in `Doing`, shown in `A` after `Q`; `R`, Active in `Review`, in `B`; `WB`, in the Backlog column; and `WD`, in the Done column, completed after `D`, so the Done column reads `WD`, `D`.

What a Stub's box shows and sets is [ATT-13](att-13-a-stubs-checkbox.md)'s, and how both boxes look is [ATT-13.9](att-13-a-stubs-checkbox.md)'s. The preview of the box's write, and its failures, are [DRAG-6](../board-drag-interaction/drag-6-preview-reconciliation.md)'s, and the box on a drag's copies is [DRAG-3](../board-drag-interaction/drag-3-card-column-bands.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-14.1 | A Card saved as Quick has a box in any status, checked when the Card is drawn as Done, and a Card saved as Workflow has none | P1 | Automated |
| ATT-14.2 | A Card's box follows its saved choice in Unsorted and on a board whose workflow has no workphase, and a change to the workflow's workphases changes no box | P1 | Automated |
| ATT-14.3 | Checking a Card's box sets its item Done, from Active or from Backlog, and the Card goes first in the Done column | P0 | Automated |
| ATT-14.4 | Unchecking a Card's box sets its item Active, never Backlog, and the Card is drawn last where the first workphase's items are | P0 | Automated |
| ATT-14.5 | A check sets or clears the Card's `completedAt` and records an activity entry, as any status write does | P1 | Automated |
| ATT-14.6 | Checking a Card's box draws its Stubs checked, with boxes that can't be changed, and unchecking draws a Stub that isn't Done on its own unchecked | P1 | Automated |
| ATT-14.7 | A Card's box is a control: a press on it starts no drag of the Card, and a click on it opens no Sheet | P1 | Automated |

---

## ATT-14.1 — A Card saved as Quick has a box in any status, checked when the Card is drawn as Done, and a Card saved as Workflow has none

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki boards-columns-unsorted §3, wiki item-status §2.2

*Given* the board, *when* it renders, *then* `Q`'s, `K`'s and `D`'s Cards each have a box of their own. `D`'s is checked. `Q`'s and `K`'s are unchecked, and drawn the same: a Card that reads Backlog and one that reads Active have the same unchecked box. `W`'s, `R`'s, `WB`'s and `WD`'s Cards have none. Each Stub row has its Stub's box ([ATT-13.1](att-13-a-stubs-checkbox.md)), and no other. *When* `A` is expanded, *then* `Q`, in the `Todo` sub-row, has its box, unchecked, and `W`, in the `Doing` sub-row, has none.

**Automation test:** `tests/ui/card-checkbox.spec.ts`

## ATT-14.2 — A Card's box follows its saved choice in Unsorted and on a board whose workflow has no workphase, and a change to the workflow's workphases changes no box

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3, wiki boards-columns-unsorted §10, wiki item-attachment §12, wiki item-status §2.2

*Given* the board, *when* `A` is deleted, so no column covers `Todo` or `Doing`, *then* Unsorted's row for `Todo` shows `Q`'s Card with its box, unchecked, and Unsorted's row for `Doing` shows `W`'s Card with none.

*Given* workflow `WE`, with no workphase, a project using it, and a board of `WE`, holding Free Active items `QE`, saved as Quick, and `XE`, saved as Workflow, each with no workphase, Free Backlog item `KE` and Free Done item `DE`, each saved as Quick, *when* the board renders, *then* `QE`'s Card, in Unsorted's Active (no workphases) group, has its box, unchecked, and `XE`'s Card there has none, though `XE` is tracked by Quick. `KE`'s Card, in the Backlog column, has its box, unchecked, and `DE`'s, in the Done column, has its box, checked. *When* a workphase `Next` is created in `WE`, *then* wherever the board now shows them, `QE`'s, `KE`'s and `DE`'s Cards still have their boxes, and `XE`'s has none. *When* `Next` is deleted again, *then* the same holds.

**Automation test:** `tests/ui/card-checkbox.spec.ts`

## ATT-14.3 — Checking a Card's box sets its item Done, from Active or from Backlog, and the Card goes first in the Done column

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-positioning §6, wiki item-status §5

*Given* the board, *when* `Q`'s box is clicked, *then* `Q`'s `status` is `done`, it's still saved as Quick, and its Card is in the Done column, first, as the newest completion: the column reads `Q`, `WD`, `D`. Its box is checked. *When* `K`'s box is clicked, *then* `K` is Done the same way, and the Done column reads `K`, `Q`, `WD`, `D`. Neither `Q` nor `K` holds a position once Done ([TC-6.14](../item-positioning/part-6-active-done-split.md)). No click changes another item's stored status.

**Automation test:** `tests/ui/card-checkbox.spec.ts`

## ATT-14.4 — Unchecking a Card's box sets its item Active, never Backlog, and the Card is drawn last where the first workphase's items are

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-positioning §2.1, wiki item-status §4.3, wiki boards-columns-unsorted §3

*Given* the board, *when* `D`'s box is clicked, *then* `D`'s `status` is `active`, it's still saved as Quick, and it holds no workphase. Its Card is in `A`, last, after `W`, with its box unchecked, and its position is after every other Free Backlog or Active item of `WF`'s order. *When* `K`'s box is clicked, and once that answer lands clicked again, *then* `K` is Active, not the Backlog it was, with no workphase, and its Card is in `A`, last, after `D`. *When* `A` is then expanded, *then* `D` and `K` are the last two Cards of its `Todo` sub-row, in that order.

**Automation test:** `tests/ui/card-checkbox.spec.ts`

## ATT-14.5 — A check sets or clears the Card's `completedAt` and records an activity entry, as any status write does

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §6, wiki item-status §7.1

*Given* the board, *when* `Q`'s box is clicked, *then* `Q`'s `completedAt` is set, to the time of that write, and `Q`'s activity has a new entry naming `active` as the status it left and `done` as the one it entered. *When* it's clicked again, *then* `Q`'s `completedAt` is null, and a second new entry names `done` as the status it left and `active` as the one it entered. Neither write records an entry on `Q1`, `Q1a` or `Q2`, or changes their rows: each one's `status`, `completedAt` and modification timestamp are as before.

**Automation test:** `tests/ui/card-checkbox.spec.ts`

## ATT-14.6 — Checking a Card's box draws its Stubs checked, with boxes that can't be changed, and unchecking draws a Stub that isn't Done on its own unchecked

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5

*Given* the board, *when* `Q`'s box is clicked, *then* `Q1`, `Q1a` and `Q2` are checked, each drawn as done, and none of their boxes can be changed: a click on `Q1`'s, `Q1a`'s or `Q2`'s box sends no write, opens no Sheet, and leaves it checked. `Q`'s own box can still be changed. *When* `Q`'s box is clicked again, *then* `Q1` and `Q1a` are unchecked, with no done look, and `Q2` is still checked, since its own status is Done. Each of the three boxes can be changed again: a click on `Q1`'s box sets `Q1`'s own status to `done`. *Given* `D`, *then* `D1`'s box is checked and can't be changed, while `D`'s own box can be changed ([ATT-14.4](att-14-a-cards-checkbox.md)). The done look itself is open; the case asserts which rows carry it, which boxes are checked and what a click on each does.

**Automation test:** `tests/ui/card-checkbox.spec.ts`

## ATT-14.7 — A Card's box is a control: a press on it starts no drag of the Card, and a click on it opens no Sheet

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12

*Given* the board, with no drag running, *when* a press on `Q`'s box moves well past the distance that starts a drag anywhere else, *then*, while the press is held, no drag of `Q` starts: no carried copy shows, and no row moves. The same holds for `K`'s box and `D`'s. *When* `Q`'s box is clicked, *then* no Sheet opens, and the click sets `Q`'s status ([ATT-14.3](att-14-a-cards-checkbox.md)). *When* instead a press on the rest of `Q`'s Card moves the same distance, *then* `Q`'s drag starts; *when* the rest of `Q`'s Card is clicked, *then* `Q`'s Sheet opens.

**Automation test:** `tests/ui/card-checkbox.spec.ts`
