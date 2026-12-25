# ATT-13 — A Stub's checkbox

**Next ID:** ATT-13.10

**The board,** for the cases that name it: one board of a project that uses a workflow, with these Cards, each with its list of Stubs expanded:

- Card `A`, Active in a workphase column, with attached Stubs `S`, `T` and `U`, in that sibling order. `S`'s own status is `active`, `T`'s `backlog` and `U`'s `done`. `S` has attached Stubs `S1`, `active`, and `S2`, `done`, and `S1` has attached Stub `S1a`, `backlog`.
- Card `K`, in the Backlog column, with attached Stubs `K1`, `backlog`, `K2`, `done`, and `K3`, `active`.
- Card `D`, in the Done column, with attached Stubs `D1`, `backlog`, `D2`, `active`, and `D3`, `done`, and `D1` has attached Stub `D1a`, `active`.

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-13.1 | A Stub's box is checked when its effective status is Done, and unchecked, drawn the same, when it reads Backlog or Active | P1 | Automated |
| ATT-13.2 | Under an Active Card, checking a Stub sets its own status to `done`, and unchecking sets it to `active` | P0 | Automated |
| ATT-13.3 | Under a Backlog Card, unchecking a Stub sets its own status to `backlog` | P1 | Automated |
| ATT-13.4 | Checking or unchecking a Stub leaves it where it is | P1 | Automated |
| ATT-13.5 | A check sets or clears the Stub's `completedAt` and records an activity entry, as any status write does | P1 | Automated |
| ATT-13.6 | Checking a Stub draws its Attached descendants checked, and their boxes can't be changed until it's unchecked | P1 | Automated |
| ATT-13.7 | Under a Done Card every Stub's box is checked and can't be changed, until the Card leaves Done | P1 | Automated |
| ATT-13.8 | A Stub's box is a control: a press on it starts no drag, and a click on it opens no Sheet | P1 | Automated |
| ATT-13.9 | A Stub's box and a Card's are the browser's own checkbox, and a Stub's that can't be changed is its disabled checkbox, greyed | P2 | Manual |

---

## ATT-13.1 — A Stub's box is checked when its effective status is Done, and unchecked, drawn the same, when it reads Backlog or Active

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5

*Given* the board, *when* it renders, *then* every Stub row in a Card's list has a box. `U`, `S2`, `K2`, `D1`, `D1a`, `D2` and `D3` are checked, each beside its row's done look: `U`, `S2` and `K2` by their own status, and `D`'s Stubs through `D`, whatever their own. `S`, `T`, `S1`, `S1a`, `K1` and `K3` are unchecked, with no done look: `K1` reads Backlog and the others Active, and a row that reads Backlog and one that reads Active are drawn the same, box and text. How the box looks is [ATT-13.9](att-13-a-stubs-checkbox.md)'s; the case asserts which boxes are checked. The hierarchy modal's boxes are [DRAG-7.37](../board-drag-interaction/drag-7-overflow-and-hierarchy-modal.md)'s, and a drag's copies' [DRAG-3.45](../board-drag-interaction/drag-3-card-column-bands.md)'s.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.2 — Under an Active Card, checking a Stub sets its own status to `done`, and unchecking sets it to `active`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §4.6, wiki item-status §5

*Given* the board, *when* `S`'s box is clicked, *then* `S`'s own `status` and its `effectiveStatus` are `done`, and its box is checked, beside the row's done look. *When* it's clicked again, *then* `S`'s own `status` is `active`, `A`'s effective status, and its box is unchecked, with no done look. *When* `T`'s box is clicked, *then* `T`'s own `status` goes from `backlog` to `done`; *when* it's clicked again, *then* `T`'s own `status` is `active`, not the `backlog` it held before: the board never offers it a status earlier than `A`'s. No click changes another item's stored status: `A`'s, `S`'s descendants' and `U`'s are as before.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.3 — Under a Backlog Card, unchecking a Stub sets its own status to `backlog`

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §4.6

*Given* the board, *when* `K2`'s box is clicked, *then* `K2`'s own `status` is `backlog`, `K`'s effective status, and its box is unchecked, with no done look, drawn as `K1`'s and `K3`'s are. *When* `K3`'s box is clicked, *then* `K3`'s own `status` goes from `active` to `done`; *when* it's clicked again, *then* `K3`'s own `status` is `backlog`, not the `active` it held before. `K` stays in the Backlog column, with its status unchanged.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.4 — Checking or unchecking a Stub leaves it where it is

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-positioning §6

*Given* the board, *when* `T`'s box is clicked, and then clicked again, *then* after each click `A`'s list reads as before: `S`, with `S1`, `S1a` and `S2` under it, then `T`, then `U`. `T` is checked and drawn as done after the first click, and unchecked after the second, in the same place. `T`'s `parentId`, attachment flag, `position` and `positionScope` (`"attached-siblings"`) are as before, and it holds no workphase. `A` stays where it is in its column, and no other row on the board moves.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.5 — A check sets or clears the Stub's `completedAt` and records an activity entry, as any status write does

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §6, wiki item-status §7.1

*Given* the board, *when* `S`'s box is clicked, *then* `S`'s `completedAt` is set, to the time of that write, and `S`'s activity has a new entry naming `active` as the status it left and `done` as the one it entered. *When* it's clicked again, *then* `S`'s `completedAt` is null, and a second new entry names `done` as the status it left and `active` as the one it entered. Neither write records an entry on `S1`, `S1a` or `S2`, or changes their rows: each one's `status`, `completedAt` and modification timestamp are as before.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.6 — Checking a Stub draws its Attached descendants checked, and their boxes can't be changed until it's unchecked

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5

*Given* the board, *when* `S`'s box is clicked, *then* `S1`, `S1a` and `S2` are checked, each with the done look, and none of their boxes can be changed: a click on `S1`'s, `S1a`'s or `S2`'s box sends no write, opens no Sheet, and leaves the box checked. *When* `S`'s box is clicked again, *then* `S1` and `S1a` are unchecked, with no done look, and `S2` is still checked, since its own status is Done. Each of the three boxes can be changed again: a click on `S1`'s box sets `S1`'s own status to `done`. How a box that can't be changed looks is [ATT-13.9](att-13-a-stubs-checkbox.md)'s; the case asserts what a click on it does.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.7 — Under a Done Card every Stub's box is checked and can't be changed, until the Card leaves Done

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §4.6, wiki item-status §5

*Given* the board, *then* `D1`, `D1a`, `D2` and `D3` are checked. *When* each of their boxes is clicked, *then* each click sends no write and opens no Sheet: no item's stored status changes, and each box is still checked, its row drawn as done. *When* `D` is then dropped in a workphase column, ending Active there, *then* `D3` is still checked, since its own status is Done, and `D1`, `D1a` and `D2` are unchecked, with no done look. Each of the four boxes can be changed again: a click on `D2`'s box sets `D2`'s own status to `done`. How a box that can't be changed looks is [ATT-13.9](att-13-a-stubs-checkbox.md)'s; the case asserts what a click on it does.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.8 — A Stub's box is a control: a press on it starts no drag, and a click on it opens no Sheet

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12

*Given* the board, with no drag running, *when* a press on `S`'s box moves well past the distance that starts a drag anywhere else, *then*, while the press is held, no drag starts: not of `S`, and not of `A`. No carried copy shows, and no row moves. *When* `S`'s box is clicked, *then* no Sheet opens, neither `S`'s nor `A`'s, and the click sets `S`'s status ([ATT-13.2](att-13-a-stubs-checkbox.md)). *When* instead a press on the rest of `S`'s row moves the same distance, *then* `S`'s drag starts, at `A`'s Descendants layer; *when* the rest of `S`'s row is clicked, *then* `S`'s Sheet opens.

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-13.9 — A Stub's box and a Card's are the browser's own checkbox, and a Stub's that can't be changed is its disabled checkbox, greyed

**Priority:** P2 · **Status:** Manual · **Rule:** wiki item-attachment §12

*Given* the board, *when* a person looks at the Stub rows in `A`'s, `K`'s and `D`'s lists, *then* each box is drawn as the browser's own checkbox, checked or unchecked as [ATT-13.1](att-13-a-stubs-checkbox.md) asserts. `D`'s Stubs' boxes, which can't be changed ([ATT-13.7](att-13-a-stubs-checkbox.md)), are drawn as the browser's disabled checkbox, greyed, and so are `S1`'s, `S1a`'s and `S2`'s once `S` is checked ([ATT-13.6](att-13-a-stubs-checkbox.md)). The same look holds wherever the board draws a Stub row: in the hierarchy modal, and on a drag's ghost and carried copy. *Given* the board of [ATT-14](att-14-a-cards-checkbox.md), *when* a person looks at `Q`'s, `K`'s and `D`'s Cards, *then* each Card's box is drawn as the browser's own checkbox, as a Stub's is, checked or unchecked as [ATT-14.1](att-14-a-cards-checkbox.md) asserts, and so is the box a drag's shortCard copies draw ([DRAG-3.53](../board-drag-interaction/drag-3-card-column-bands.md)). Which boxes are checked and which can be changed are the other cases' assertions; this case checks how they're painted.

**Automation test:** none — manual: a person judges that each box, a Stub's or a Card's, is painted as the browser's own checkbox, and a Stub's as its disabled checkbox, greyed, where it can't be changed; which boxes are checked and which can be changed are separate assertions.
