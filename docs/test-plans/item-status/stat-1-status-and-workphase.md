# STAT-1 — Every item holds one status, and workphases subdivide Active

**Next ID:** STAT-1.7

**The setup,** for the cases that name it: workflow `WF` with workphases `Todo`, `Doing` and `Review`, in that order, and project `P1` using `WF`. Project `P0` uses no workflow, its own or an ancestor's.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-1.1 | Every item holds exactly one status, and it is never null | P0 | Automated |
| STAT-1.2 | A workphase held by a Backlog, Done or Attached item means nothing | P1 | Automated |
| STAT-1.3 | A workphase named Backlog or Done is an ordinary workphase | P1 | Automated |
| STAT-1.4 | A workphase write that carries a Done setting ignores it | P2 | Automated |
| STAT-1.5 | A workflow with no workphase leaves its Active items Active | P1 | Automated |
| STAT-1.6 | An item tracked by Quick holds no workphase, and one it holds is never read | P1 | Automated |

---

## STAT-1.1 — Every item holds exactly one status, and it is never null

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §1

*Given* the setup, and in `P1` top-level item `A`, `B`, a detached child of `A`, and `C`, attached to `A`; top-level item `D` in `P0`; and item `E` with no project, *when* each is read with `GET /api/items/:id`, *then* each carries a `status` that is exactly one of `backlog`, `active` and `done`. None is null, and none is missing, whether the item is Free or Attached, and whether or not its project uses a workflow.

**Automation test:** `tests/api/itemStatus.spec.ts`

## STAT-1.2 — A workphase held by a Backlog, Done or Attached item means nothing

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §2.1, wiki boards-columns-unsorted §10

*Given* the setup, a board of `WF` with a column covering each workphase, Free Active item `A` in `Todo`, and in `P1` Free Backlog item `X`, Free Done item `Y` and Stub `Z`, attached to `A`, *when* `X`, `Y` and `Z` are each given, by a direct database edit, first `Doing`, then a workphase of another workflow, then none, and the board and `GET /api/workflows/:id/items` are read after each edit, *then* after each edit `X` is in the board's Backlog column, `Y` is in its Done column and `Z` is a Stub inside `A`'s Card. `unsorted.invalidItems` holds none of the three, `needsAttention` is `false`, and the `Doing` column doesn't show `X`, `Y` or `Z`. Each item's `status` is as it was. What the wire holds for the stored workphase is not asserted.

**Automation test:** `server/tests/routes/boards.test.ts`

## STAT-1.3 — A workphase named Backlog or Done is an ordinary workphase

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §2.1, wiki boards-columns-unsorted §3b

*Given* workflow `W` with workphases `Backlog`, `Doing` and `Done`, in that order, project `P` using it, a board of `W` with a column covering each, and Free Backlog item `X` in `P`, *when* a move names `workphaseId` `Done` for `X`, *then* `X` is Active: its `status` is `active`, its workphase is `Done`, and its `completedAt` is null. The board shows it in the column covering `Done`, not in its own Done column. *When* `X`'s title is edited, *then* it is still Active in `Done`. *When* a move then names `status: done` for `X`, *then* `X` is Done with no workphase and `completedAt` set, and the board shows it in its Done column. *And when* a move names `workphaseId` `Backlog` for `X`, *then* `X` is Active in the workphase `Backlog`, and the board shows it in the column covering it, not in its own Backlog column.

**Automation test:** `tests/api/itemStatus.spec.ts`

## STAT-1.4 — A workphase write that carries a Done setting ignores it

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §2.1, wiki api-standards §2.2

*Given* the setup, *when* a workphase is created in `WF` with `isTerminal: true`, *then* the create is accepted, and the answer and every later read of the workphase carry no Done setting. A Free item moved into that workphase is Active, with `completedAt` null, and the board shows it in the column covering the workphase. *When* an existing workphase is edited with `isTerminal` holding `true`, `7`, `null` or an array, *then* each edit is accepted as the same edit without the field would be, and no item in that workphase changes: its `status`, `completedAt` and `position` are as they were.

**Automation test:** `server/tests/routes/workphases.test.ts`

## STAT-1.5 — A workflow with no workphase leaves its Active items Active

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §2.3, wiki item-status §4.3, wiki boards-columns-unsorted §10

*Given* workflow `WF1` with the single workphase `Todo`, project `P` using it, a board of `WF1`, and Free Active item `X` in `Todo`, *when* `Todo` is deleted, *then* `X` is still Active, with no workphase. *When* a write names `status: active` for `X`, *then* it is accepted, and `X` is still Active with no workphase. *When* a workphase is then created in `WF1`, *then* `X` is still Active with no workphase, and the board lists it under Unsorted in `unsorted.invalidItems`, since a project whose workflow has a workphase tracks it by Workflow again. The position `X` keeps is [TC-2.45](../item-positioning/part-2-anchor-resolution.md)'s.

**Automation test:** `tests/api/itemStatus.spec.ts`

## STAT-1.6 — An item tracked by Quick holds no workphase, and one it holds is never read

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §2.1, wiki boards-columns-unsorted §3, wiki boards-columns-unsorted §10

*Given* the setup, a board of `WF` with a column covering each workphase, and in `P1` Free Active item `Q`, saved as Quick, with no workphase, *when* `Q` is given, by a direct database edit, first `Doing`, then a workphase of another workflow, and the board is read and drawn after each edit, *then* after each edit the board shows `Q` in the column covering `Todo`, the first workphase, and not in the column covering `Doing`. `unsorted.invalidItems` doesn't list `Q`, and `needsAttention` is `false`. `Q`'s `status` is `active` and its `trackingMode` is `quick` throughout. What the wire holds for the stored workphase is not asserted.

**Automation test:** `tests/ui/quick-items-board.spec.ts`, `server/tests/routes/items.tracking.test.ts`
