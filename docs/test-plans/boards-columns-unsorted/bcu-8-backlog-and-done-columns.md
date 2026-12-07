# BCU-8 — The Backlog and Done columns

**Next ID:** BCU-8.5

What a drop on either column writes is [DRAG-3.26](../board-drag-interaction/drag-3-card-column-bands.md)'s and [DRAG-3.27](../board-drag-interaction/drag-3-card-column-bands.md)'s, and what the server does with it is [TC-7.24](../item-positioning/part-7-board-placement-intents.md)'s and [TC-6.14](../item-positioning/part-6-active-done-split.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| BCU-8.1 | Every board shows a Backlog column before its columns and a Done column after them | P0 | Automated |
| BCU-8.2 | The Backlog and Done columns aren't among a board's columns, and no column write changes them | P1 | Automated |
| BCU-8.3 | The Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items by completion | P0 | Automated |
| BCU-8.4 | The Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items newest completion first | P0 | Planned, replaces BCU-8.3 |

---

## BCU-8.1 — Every board shows a Backlog column before its columns and a Done column after them

**Priority:** P0 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3b, wiki boards-columns-unsorted §10

*Given* a board of a workflow with workphases `Todo` and `Doing`, with columns covering `Todo` and `Doing`, *when* the board is drawn, *then* of its columns, left to right, it reads Backlog, the column covering `Todo`, the column covering `Doing` and Done. *Given* a board with no columns, *then* of its columns it shows only the Backlog column and the Done column. Unsorted isn't a column anyone creates, so it isn't one of the board's columns, and has no place in this order.

**Automation test:** `tests/ui/board-status-lists.spec.ts`

## BCU-8.2 — The Backlog and Done columns aren't among a board's columns, and no column write changes them

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3b, wiki boards-columns-unsorted §10

*Given* a board with columns `A` and `C`, *when* a column is created, `A`'s range is edited, the board's columns are reordered, and then every column is deleted, *then* after each write, of its columns, the board still shows its Backlog column first and its Done column last, and after the last it shows only those two. No write makes, edits, reorders or deletes either. Unsorted isn't one of the board's columns ([BCU-8.1](bcu-8-backlog-and-done-columns.md)), so it is neither counted nor placed here.

**Automation test:** `tests/ui/board-status-lists.spec.ts`

## BCU-8.3 — The Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items by completion

**Priority:** P0 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3b, wiki item-positioning §2, wiki item-positioning §6

*Given* project `P`, which owns workflow `WF`, and its child `Q`, which uses it, Free Backlog items `b1` (`2.0`) and `b3` (`3.0`) in `P` and `b2` (`1.0`) in `Q`, Free Done items `d1` (completed `10:00`), `d2` (`10:05`) and `d3` (`10:02`) in `P`, a Backlog Stub `s` attached to a Free Active Card, and a Free Backlog item `r` in project `R` on another workflow, *when* a board of `WF` is drawn, *then* its Backlog column lists `b2`, `b1`, `b3`, in the workflow's order across both projects, and its Done column lists `d1`, `d3`, `d2`, oldest completion first. `s` is in neither: it is a Stub inside its Card. `r` is on no board of `WF`.

**Automation test:** `tests/ui/board-status-lists.spec.ts`

## BCU-8.4 — The Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items newest completion first

**Priority:** P0 · **Status:** Planned, replaces BCU-8.3 · **Rule:** wiki boards-columns-unsorted §3b, wiki item-positioning §2, wiki item-positioning §6

*Given* project `P`, which owns workflow `WF`, and its child `Q`, which uses it, Free Backlog items `b1` (`2.0`) and `b3` (`3.0`) in `P` and `b2` (`1.0`) in `Q`, Free Done items `d1` (completed `10:00`), `d2` (`10:05`) and `d3` (`10:02`) in `P`, a Backlog Stub `s` attached to a Free Active Card, and a Free Backlog item `r` in project `R` on another workflow, *when* a board of `WF` is drawn, *then* its Backlog column lists `b2`, `b1`, `b3`, in the workflow's order across both projects, and its Done column lists `d2`, `d3`, `d1`, newest completion first. `s` is in neither: it is a Stub inside its Card. `r` is on no board of `WF`.

**Automation test:** —
