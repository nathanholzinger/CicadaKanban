# BCU-7 — A workflow's reads

**Next ID:** BCU-7.6

**The setup,** for the cases that name it: project `P` owns workflow `WF`, which has workphases `Todo` and `Doing`, and its child project `Q` has no workflow of its own, so it uses `WF`. In `P`, `a` is a top-level Free Backlog item, `b` is a Free Active item in `Todo`, `c` is a Free Done item, and `d` is attached to `b`. In `Q`, `e` is a top-level Free Backlog item. Project `R` owns another workflow, `WF2`.

| ID | Case | Priority | Status |
|---|---|---|---|
| BCU-7.1 | A workflow's read returns the workflow and its workphases, and no items | P0 | Automated |
| BCU-7.2 | A workflow's item list returns every item of every project that uses it, in every status | P0 | Automated |
| BCU-7.3 | An item filed in a workflow's workphases from a project on another workflow isn't in its list | P1 | Automated |
| BCU-7.4 | An item with no project, or whose project uses no workflow, is in no workflow's list | P1 | Automated |
| BCU-7.5 | A board's items are its workflow's list | P1 | Automated |

---

## BCU-7.1 — A workflow's read returns the workflow and its workphases, and no items

**Priority:** P0 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3a

*Given* the setup, *when* `GET /api/workflows/:id` reads `WF`, *then* the answer holds the workflow and its workphases, `Todo` and `Doing`, in order, and holds no items, though the projects that use `WF` hold five.

**Automation test:** `tests/api/workflowItems.spec.ts`

## BCU-7.2 — A workflow's item list returns every item of every project that uses it, in every status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3a, wiki item-status §3.3, wiki item-positioning §2

*Given* the setup, *when* `GET /api/workflows/:id/items` reads `WF`, *then* the list holds `a`, `b`, `c`, `d` and `e`, each once: the Backlog, Active and Done items, the Attached item, and the item of the project that inherits `WF`. Each carries its `status`, its `effectiveStatus`, its `positionScope` and its `depth`, the same `depth` a read of that item reports. `a`'s `positionScope` is `"workflow"`, `c`'s is `"none"` and `d`'s is `"attached-siblings"`, and `d`'s `effectiveStatus` is the later of its own status and `b`'s. The list isn't filtered, and the order of its items isn't asserted.

**Automation test:** `tests/api/workflowItems.spec.ts`

## BCU-7.3 — An item filed in a workflow's workphases from a project on another workflow isn't in its list

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3a

*Given* the setup, and in `R` a Free Active item `f` holding `Todo`, a workphase of `WF`, by a direct database edit, *when* `GET /api/workflows/:id/items` reads `WF`, *then* `f` isn't in the list: it belongs to its own project's workflow. *When* it reads `WF2`, *then* `f` is.

**Automation test:** `server/tests/routes/workflows.test.ts`

## BCU-7.4 — An item with no project, or whose project uses no workflow, is in no workflow's list

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3a

*Given* the setup, Free item `g` with no project, and Free item `h` in project `P0`, which uses no workflow, *when* `GET /api/workflows/:id/items` reads `WF` and `WF2`, *then* neither list holds `g` or `h`.

**Automation test:** `tests/api/workflowItems.spec.ts`

## BCU-7.5 — A board's items are its workflow's list

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §3a, wiki boards-columns-unsorted §3

*Given* the setup, and a board of `WF`, *when* the board is read, *then* the items it returns are `a`, `b`, `c`, `d` and `e`, the same items as `WF`'s list. Where each one shows is [BCU-1.11](bcu-1-boards-and-what-they-show.md)'s.

**Automation test:** `tests/api/workflowItems.spec.ts`
