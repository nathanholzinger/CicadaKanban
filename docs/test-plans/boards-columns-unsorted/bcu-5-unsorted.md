# BCU-5 — Unsorted

**Next ID:** BCU-5.19

| ID      | Case                                                                                              | Priority | Status    |
| ------- | ------------------------------------------------------------------------------------------------- | -------- | --------- |
| BCU-5.1 | `uncovered` lists each of the workflow's workphases that no column on the board covers            | P1       | Automated |
| BCU-5.8 | `invalidItems` lists each Free, Active item tracked by Workflow whose workphase is missing or isn't the workflow's | P1 | Automated |
| BCU-5.9 | `needsAttention` is true when `uncovered` or `invalidItems` holds anything | P1 | Automated |
| BCU-5.10 | An Attached item is never in `invalidItems`, whatever its own stored workphase says | P2 | Automated |
| BCU-5.11 | An Attached item is in Unsorted only inside its Free ancestor's Card | P2 | Automated |
| BCU-5.12 | Filing an Active parent that has no workphase clears its attention without a reload, its Stubs going with it | P1 | Automated |
| BCU-5.13 | An Active detached descendant with no workphase keeps attention when its ancestor is filed | P1 | Automated |
| BCU-5.14 | Unsorted heads its group of unplaceable items Unknown workphase | P2 | Automated |
| BCU-5.15 | `noWorkphaseItems` lists each Free, Active item when the workflow has no workphase, whatever it's saved as | P0 | Automated |
| BCU-5.16 | `needsAttention` is true when `noWorkphaseItems` holds anything | P1 | Automated |
| BCU-5.17 | Unsorted heads its group for a workflow with no workphase Active (no workphases), and the attention badge shows | P2 | Automated |
| BCU-5.18 | An item dragged out of the Active (no workphases) group to the Backlog or Done column takes that status, and keeps its saved choice | P1 | Automated |

---

## BCU-5.1 — `uncovered` lists each of the workflow's workphases that no column on the board covers

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10

*Given* workflow `WF` with workphases `W1`, `W2` and `W3`, and a board of `WF` with one column, covering `W1` alone, *when* the board is read with `GET /api/boards/:id`, *then* its `unsorted.uncovered` lists `W2` and `W3`, and not `W1`. *When* the column is edited to cover `W2` alone, *then* `uncovered` lists `W1` and `W3`.

**Automation test:** `server/tests/routes/boards.test.ts`

## BCU-5.8 — `invalidItems` lists each Free, Active item tracked by Workflow whose workphase is missing or isn't the workflow's

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki boards-columns-unsorted §3, wiki item-status §2.3

*Given* project `P` on workflow `WF`, which has workphases, holding Free items:
- Active `X`, with no workphase;
- Active `Y`, holding `V1`, a workphase of another workflow, `WF2`, after a project move ([TC-7.20](../item-positioning/part-7-board-placement-intents.md)) or a direct database edit;
- Active `Z`, in a workphase of `WF`;
- Backlog `B1`, with no workphase, and Done `D1`;

and project `Q` on `WF2`, holding Free Active item `Q1` with no workphase, *when* a board of `WF` is read, *then* its `unsorted.invalidItems` lists `X` and `Y`, and not `Z`, `B1`, `D1` or `Q1`. `B1` is in the board's Backlog column and `D1` in its Done column. `Q1` isn't on `WF`'s board at all ([BCU-1.5](bcu-1-boards-and-what-they-show.md)). An item tracked by Quick is never listed: [BCU-1.13](bcu-1-boards-and-what-they-show.md)'s and [BCU-5.15](bcu-5-unsorted.md)'s.

**Automation test:** `server/tests/routes/boards.test.ts`

## BCU-5.9 — `needsAttention` is true when `uncovered` or `invalidItems` holds anything

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki item-status §4.1

*Given* a board of a workflow that has workphases, whose columns cover every one of them, and no item the board shows that is Free, Active, tracked by Workflow and has a missing workphase or one that isn't the workflow's, *when* it's read, *then* `unsorted.needsAttention` is `false`. *When* a column is deleted, so a workphase is in `uncovered`, *then* it's `true`. *Starting again, when* an item is created with no workphase in a project that uses the workflow, *then* it's Backlog, and `needsAttention` is still `false`. *Starting again, when* a write names `status: active` and `workphaseId: null` for an item in a project that uses the workflow, *then* `needsAttention` is `true`, with `uncovered` empty. The third list, `noWorkphaseItems`, is [BCU-5.16](bcu-5-unsorted.md)'s.

**Automation test:** `server/tests/routes/boards.test.ts`

## BCU-5.10 — An Attached item is never in `invalidItems`, whatever its own stored workphase says

**Priority:** P2 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki item-attachment §2a

*Given* [ATT-9](../item-attachment/att-9-workphase-a-write-leaves.md)'s setup from ATT-9.14 on, with a board of `WF` whose columns cover every workphase, and `X`, attached to `A` in `D`'s Card, given workphase `V1` of another workflow by a direct database edit, *when* the board is read, *then* `unsorted.invalidItems` doesn't list `X`, and `needsAttention` is `false`. *And given* `X`'s workphase is instead set to none, *then* the same holds. That the board shows `X` in `D`'s Card is [ATT-9.16](../item-attachment/att-9-workphase-a-write-leaves.md)'s.

**Automation test:** `server/tests/routes/boards.test.ts`

## BCU-5.11 — An Attached item is in Unsorted only inside its Free ancestor's Card

**Priority:** P2 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10

*Given* project `P` on workflow `WF`, which has workphases, with top-level Free Active item `D`, which has no workphase, and item `A`, attached to `D`, *when* `P`'s board renders, *then* the Unsorted bucket shows `D`'s Card, with `A` as a Stub inside it, and doesn't show `A` by itself.

**Automation test:** `tests/ui/attached-children.spec.ts`

## BCU-5.12 — Filing an Active parent that has no workphase clears its attention without a reload, its Stubs going with it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki item-attachment §2a

*Given* a board whose columns cover every workphase of its workflow, Free Active parent `P` with no workphase, attached child `A` of `P`, and attached child `G` of `A`, and no other invalid item, with `P`'s section expanded and showing at least two levels, *when* the board is read, *then* `unsorted.invalidItems` contains exactly `P`, `uncovered` is empty and `needsAttention` is `true`. The board shows `P` in Unsorted, with `A` and `G` inside its expanded Card, and the attention badge is present.

*When* `P` is filed into workphase `W1` and the successful write's answer lands, *then*, without a page or board reload, `P` appears in `W1`'s column, with `A` and `G` still attached beneath it, and the attention badge disappears. A fresh board read has empty `invalidItems` and `uncovered`, and `needsAttention` is `false`. `A` and `G` hold no workphase before or after, and nothing is written to them.

**Automation test:** `tests/ui/unsorted-filing.spec.ts`

## BCU-5.13 — An Active detached descendant with no workphase keeps attention when its ancestor is filed

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki item-attachment §2

*Given* a board whose columns cover every workphase, Free Active parent `P` with no workphase, attached child `A` of `P`, detached child `D` of `P`, Free and Active, and attached child `D1` of `D`, with `D` having no workphase and no other invalid item, with `P`'s and `D`'s sections expanded, *when* `P` is filed into workphase `W1` and the successful answer lands, *then*, without a page or board reload, `P` and `A` appear together in `W1`'s column. `D` stays Free in Unsorted with `D1` inside its expanded Card, and still has no workphase. The attention badge remains present. A fresh board read has `invalidItems` containing exactly `D`, empty `uncovered`, and `needsAttention` `true`. `D.parentId` remains `P`: filing a parent writes nothing to its descendants, so the detached link and the hierarchy are both untouched.

**Automation test:** `tests/ui/unsorted-filing.spec.ts`

## BCU-5.14 — Unsorted heads its group of unplaceable items Unknown workphase

**Priority:** P2 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10

*Given* a board whose `unsorted.invalidItems` holds a Free Active item with no workphase, *when* Unsorted is drawn, *then* the group that holds the item is headed with the text `Unknown workphase`. The heading's look isn't asserted.

**Automation test:** `tests/ui/unsorted-unknown-status.spec.ts`

## BCU-5.15 — `noWorkphaseItems` lists each Free, Active item when the workflow has no workphase, whatever it's saved as

**Priority:** P0 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki item-status §2.3

*Given* workflow `WE`, with no workphase, project `PE` using it, and in `PE` Free Active items `X`, saved as Workflow, and `Q`, saved as Quick, each with no workphase; Free Backlog item `B`; Free Done item `D`; and `S`, attached to `X`, *when* a board of `WE` is read, *then* its `unsorted.noWorkphaseItems` lists `X` and `Q`, and not `B`, `D` or `S`, and `invalidItems` and `uncovered` are empty. `B` is in the Backlog column, `D` in the Done column, and `S` is a Stub in `X`'s Card. *When* a board of a workflow that has a workphase is read, whatever its items hold, *then* its `noWorkphaseItems` is empty.

**Automation test:** `tests/api/boards.spec.ts`, `server/tests/routes/boards.test.ts`

## BCU-5.16 — `needsAttention` is true when `noWorkphaseItems` holds anything

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10

*Given* the board of [BCU-5.15](bcu-5-unsorted.md), *when* it's read, *then* `unsorted.needsAttention` is `true`, with `invalidItems` and `uncovered` empty. *When* `X` and `Q` are then both made Backlog, *then* `noWorkphaseItems` is empty, and `needsAttention` is `false`.

**Automation test:** `tests/api/boards.spec.ts`, `server/tests/routes/boards.test.ts`

## BCU-5.17 — Unsorted heads its group for a workflow with no workphase Active (no workphases), and the attention badge shows

**Priority:** P2 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10

*Given* the board of [BCU-5.15](bcu-5-unsorted.md), *when* it's drawn, *then* Unsorted shows `X`'s and `Q`'s Cards in a group headed with the text `Active (no workphases)`, with `S` as a Stub in `X`'s Card, and the board's attention badge is present. The heading's look isn't asserted.

**Automation test:** `tests/ui/quick-items-board.spec.ts`

## BCU-5.18 — An item dragged out of the Active (no workphases) group to the Backlog or Done column takes that status, and keeps its saved choice

**Priority:** P1 · **Status:** Automated · **Rule:** wiki boards-columns-unsorted §10, wiki item-status §4.7

*Given* the board of [BCU-5.15](bcu-5-unsorted.md), *when* `Q`'s Card is dragged from Unsorted's Active (no workphases) group and released on the Backlog column, *then* the write names `status: backlog` and no workphase, and once its answer lands `Q` is in the Backlog column, Backlog, and still saved as Quick. *When* `X`'s Card is dragged from the group and released on the Done column, *then* the write names `status: done` and no workphase, and once its answer lands `X` is in the Done column, Done, and still saved as Workflow.

**Automation test:** `tests/ui/drag-quick-card.spec.ts`
