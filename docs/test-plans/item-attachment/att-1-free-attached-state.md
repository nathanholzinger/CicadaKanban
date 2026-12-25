# ATT-1 — Free / Attached state model, and what a Card and a Stub show

**Next ID:** ATT-1.29

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-1.8 | A move or an edit that would leave the attachment flag on a parentless item is refused | P0 | Automated |
| ATT-1.9 | A Card shows its descendant Stubs; a Stub shows a title snippet and has no board position of its own | P2 | Automated |
| ATT-1.10 | A Card shows its tags | P2 | Planned |
| ATT-1.14 | A create can't set the attachment flag without a parent, and a parentless create stores it clear | P0 | Automated |
| ATT-1.16 | A Card's list keeps the user's choice until the page reloads | P1 | Open |
| ATT-1.17 | A top-level item is always Free | P1 | Automated |
| ATT-1.18 | A detached child is Free, exactly as Free as a top-level item | P0 | Automated |
| ATT-1.19 | An Attached child holds no workphase, and a parent's workphase change writes nothing to its descendants | P0 | Automated |
| ATT-1.20 | An Attached child keeps its position and its scope when its parent's status changes | P0 | Automated |
| ATT-1.21 | A Stub under a Done parent reads as Done by derivation, with nothing stored | P1 | Automated |
| ATT-1.22 | A detached child is not affected by its parent moving or changing status | P0 | Automated |
| ATT-1.23 | The state consequences always move together | P0 | Automated |
| ATT-1.24 | A Stub whose effective status is Done is drawn as done, and a Backlog or Active one is drawn plain | P1 | Automated |
| ATT-1.25 | A parent's status write shows on its Stubs when its answer lands, with no reload | P1 | Automated |
| ATT-1.26 | An older answer for a Stub can't undo the look a later parent status write gives it | P0 | Automated |
| ATT-1.27 | Before an answer, a previewed item counts with the status its preview shows | P1 | Automated |
| ATT-1.28 | A Card's status write by its checkbox shows on its Stubs when its answer lands, with no reload | P1 | Automated |

---

## ATT-1.8 — A move or an edit that would leave the attachment flag on a parentless item is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1

*Given* top-level item `X`, and item `Y` attached to `P`, *when* a move or an edit sets `X`'s attachment flag without giving it a parent, or sets `Y.parentId` to null and sets the flag, *then* each is refused with a 400, and nothing is stored: `X` and `Y` are exactly as before. *When* a write sets `Y.parentId` to null and doesn't mention the flag, *then* it's accepted, and `Y`'s flag is clear ([ATT-7.13](att-7-detach-preserves-parent.md)). A create is [ATT-1.14](att-1-free-attached-state.md)'s.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`

## ATT-1.9 — A Card shows its descendant Stubs; a Stub shows a title snippet and has no board position of its own

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §12

*Given* Free item `P` with attached descendants `S1` and `S1a` (a child of `S1`), *when* the board renders, *then* `P` is a Card showing its title, a snippet of its description, and a collapsible list of its descendant Stubs, `S1` and `S1a` among them. Its tags are [ATT-1.10](att-1-free-attached-state.md)'s. Each Stub shows a snippet of its title, enough to identify it, and neither `S1` nor `S1a` appears anywhere on the board outside `P`'s Card.

**Automation test:** `tests/ui/attached-children.spec.ts`

## ATT-1.10 — A Card shows its tags

**Priority:** P2 · **Status:** Planned · **Rule:** wiki item-attachment §12

*Given* Free item `P` with tags, *when* the board renders, *then* `P`'s Card shows each of its tags.

**Automation test:** —

## ATT-1.14 — A create can't set the attachment flag without a parent, and a parentless create stores it clear

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1

*Given* project `P1`, *when* a create makes a top-level item in `P1` and sets the attachment flag, *then* it's refused with a 400, and no item is created. *When* a create makes a top-level item in `P1` and doesn't mention the flag, *then* the new item's flag is clear, as every top-level item's is.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.16 — A Card's list keeps the user's choice until the page reloads

**Priority:** P1 · **Status:** Open · **Rule:** wiki item-attachment §12, wiki board-drag-interaction §10

*Given* one selected board with Free Cards `C`, `E` and `U`, each with one attached child, and Free Card `Y`, with none, and the user has explicitly collapsed `C`'s list and expanded `E`'s but has not set `U`'s, *when* `C` moves to another column and `E` moves to another sub-row on that same board, *then* after each move `C`'s list is collapsed with its child hidden, and `E`'s is expanded with its child drawn, at their respective places. *When* a column editor's save reloads that board with no drag active, *then* those same two choices and child visibilities remain. *When* instead a reload lands while `Y` is being dragged and stops the drag ([DRAG-6.15](../board-drag-interaction/drag-6-preview-reconciliation.md)), *then* the reloaded board draws those same two choices and child visibilities too: the stop opens no list the user closed and closes none they opened.

*Given* `U`'s list starts from the board's "Show attached children by default" setting, *when* that setting changes in either direction, *then* `C` stays collapsed and `E` stays expanded, both when the setting changes and after the board's next load. `U` keeps the state from the last load until the next load, then starts from the new setting:

| Setting change | `U` at the first load and before the next load | `U` at the next load |
|---|---|---|
| On → off | Expanded, child drawn | Collapsed, child hidden |
| Off → on | Collapsed, child hidden | Expanded, child drawn |

*When* the page is reloaded while staying on that board, *then* every list starts again from the board's current setting, including `C` and `E`: with the setting on, all three lists are expanded and their children drawn; with it off, all three are collapsed and their children hidden. Neither explicit choice survives the page reload.

**Automation test:** —

## ATT-1.17 — A top-level item is always Free

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §1, wiki item-positioning §2, wiki item-status §5

*Given* an item with no item-parent (`parentId` empty), *when* its state is read, *then* it is Free in every consequence: its own status governs it, so its `effectiveStatus` equals its `status`. Its `positionScope` is `"workflow"` when it is Backlog or Active in a project that uses a workflow, and `"none"` when it is Done, has no project, or its project uses no workflow. It renders as a Card. Free isn't a state it can leave while it has no parent.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.positioning.test.ts`, `tests/ui/attached-children.spec.ts`

## ATT-1.18 — A detached child is Free, exactly as Free as a top-level item

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1, wiki item-positioning §2, wiki item-status §5

*Given* a child item whose `parentId` names a parent and whose attachment flag is clear, *when* its state is read, *then* it behaves exactly as a top-level item does ([ATT-1.17](att-1-free-attached-state.md)): its own status governs it, its `positionScope` follows its status and project as a top-level item's does, and it renders as a Card on the board, not as a Stub inside its parent. Only its place in the hierarchy differs.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.positioning.test.ts`, `tests/ui/attached-children.spec.ts`

## ATT-1.19 — An Attached child holds no workphase, and a parent's workphase change writes nothing to its descendants

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §2, wiki item-status §2.1, wiki item-status §4.4

*Given* Free Active item `P` in `W1`, with attached child `C1`, `C1` with attached child `C2`, and `C1` also with a detached child `D` in `W1`, *when* `P` moves to `W2`, and then to `W1` again, *then* `C1` and `C2` hold no workphase before and after, at every depth. The rows of `C1`, `C2` and `D` are exactly as they were: their workphase, status, position, `completedAt` and modification timestamp. `D` is unaffected for its own reason ([ATT-1.22](att-1-free-attached-state.md)).

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.20 — An Attached child keeps its position and its scope when its parent's status changes

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §2, wiki item-positioning §6, wiki item-status §5

*Given* attached child `X` of Free Active item `P`, with a sibling-scoped position `p`, *when* `P` is set to `done`, and then to `active`, *then* `X`'s `position` is still `p`, its `positionScope` is still `"attached-siblings"`, and its `completedAt` is still null: its own status didn't change. The position half is also item-positioning's ([TC-6.15](../item-positioning/part-6-active-done-split.md), [TC-6.16](../item-positioning/part-6-active-done-split.md)).

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.21 — A Stub under a Done parent reads as Done by derivation, with nothing stored

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §2, wiki item-status §5

*Given* attached child `C`, whose own status is `active`, of Free Done item `P`, *when* `C` is read, *then* its `effectiveStatus` is `done`, so it reads as Done, purely because of its parent's status: its own `status` is still `active`, its `completedAt` is null, and nothing else on `C` records that it's Done. *When* `P` is later set to `active`, *then* `C` reads Active again. Neither change writes anything on `C`: its row, modification timestamp included, is exactly as it was.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.22 — A detached child is not affected by its parent moving or changing status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §2, wiki item-status §5

*Given* a detached child `D` of `P`, Active in workphase `W_D` at position `p_D`, *when* `P` moves to a different workphase, is set to `done`, and is set to `active` again, *then* `D`'s `status`, `effectiveStatus`, `workphaseId`, `position` and `completedAt` are all exactly unchanged. *And given* `D` is Done with `completedAt` set, *then* the same holds.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.23 — The state consequences always move together

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1, wiki item-attachment §2a, wiki item-status §4.4, wiki item-status §4.5

*Given* a Free item, *when* it becomes Attached (it acquires a parent with the attachment flag set), *then* in the same change its workphase is cleared, its own status is as it was, its `positionScope` becomes `"attached-siblings"` with a fresh sibling-scoped position ([TC-2.20](../item-positioning/part-2-anchor-resolution.md)), and it renders as a Stub inside the Card of its nearest Free ancestor, not as a Card.

*And given* an Attached item, *when* it becomes Free (a detach), *then* in the same change it keeps its own status, and is filed in a workphase only when it is Active and tracked by Workflow ([ATT-9.17](att-9-workphase-a-write-leaves.md)). Its `positionScope` becomes `"workflow"`, with a fresh workflow-scoped position ([TC-2.19](../item-positioning/part-2-anchor-resolution.md)), when it is Backlog or Active in a project that uses a workflow, and `"none"` otherwise. It renders as a Card.

No read shows one consequence flipped and another not.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.workphase.test.ts`, `tests/ui/attached-children.spec.ts`

## ATT-1.24 — A Stub whose effective status is Done is drawn as done, and a Backlog or Active one is drawn plain

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5

*Given* these Cards on one board, each with its list of Stubs expanded:

- Card `A`, Active in a workphase column, with attached Stubs `S1`, whose own status is `done`, and `S2`, `active`, and `S1a`, `active`, attached to `S1`;
- Card `K`, in the Backlog column, with attached Stubs `K1`, `active`, and `K2`, `backlog`;
- Card `D`, in the Done column, with attached Stubs `D1`, `backlog`, and `D2`, `active`;

*when* the board renders, *then* `S1`, `S1a`, `D1` and `D2` are drawn as done: their effective status is Done, `S1a`'s through `S1` and `D1`'s and `D2`'s through `D`, whatever their own. `S2`, `K1` and `K2` aren't: `S2` and `K1` read Active and `K2` Backlog, and the three are drawn alike. The done look itself is open; the case asserts which Stubs carry it, and that a Backlog Stub and an Active Stub can't be told apart by it. The hierarchy modal's rows are [DRAG-7.36](../board-drag-interaction/drag-7-overflow-and-hierarchy-modal.md)'s, and a drag's copies are [DRAG-3.44](../board-drag-interaction/drag-3-card-column-bands.md)'s.

**Automation test:** `tests/ui/stub-done-look.spec.ts`

## ATT-1.25 — A parent's status write shows on its Stubs when its answer lands, with no reload

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5

*Given* Card `P`, Active in a workphase column, with attached Stub `C`, whose own status is `active`, and `C1`, `backlog`, and `C2`, `done`, both attached to `C`, *when* `C` is set to `done` by its checkbox, a write that isn't a drag ([ATT-13.2](att-13-a-stubs-checkbox.md)), *then* once `C`'s answer lands, `C1` and `C2` are drawn as done, `C1` through `C` and `C2` by its own status, with no board reload between the write and that moment. *When* `C` is then set to `active` the same way, *then* once its answer lands `C1` is drawn plain again, and `C2` is still drawn as done. Neither write changes `C1` or `C2` on the server ([ATT-1.21](att-1-free-attached-state.md)).

**Automation test:** `tests/ui/stub-checkbox.spec.ts`

## ATT-1.26 — An older answer for a Stub can't undo the look a later parent status write gives it

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5, wiki board-drag-interaction §10

*Given* Card `P`, Active in a workphase column, with attached Stubs `C` and `S` in that sibling order, and `G` attached to `C`, each with own status `active`, *when* these writes are sent and saved in this order, with their successful answers held:

- reorder `C` after `S` among `P`'s attached children, whose answer carries `C` with `effectiveStatus` `active`;
- set `P` to `done`;

*then*, when `P`'s answer is applied first and `C`'s older answer second, `P` is in the Done column, `S` then `C` in its list, with `G` under `C`, and `C`, `G` and `S` are drawn as done. `C`'s answer leaves `C` and `G` drawn as done: the board draws `C` by the statuses it holds, not by the `effectiveStatus` the answer carried. Applying the answers in their saved order ends the same.

*Given* instead `P` starts Done and the second write sets it to `active`, with the reorder's answer carrying `C` with `effectiveStatus` `done`, *when* the answers are applied in either order, *then* `P` ends Active, in a workphase column, and `C`, `G` and `S` are drawn plain.

**Automation test:** `client/src/components/workflow/itemWriteReconciliation.test.ts`, `tests/ui/stub-done-look.spec.ts`

## ATT-1.27 — Before an answer, a previewed item counts with the status its preview shows

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki board-drag-interaction §10, wiki item-status §5

*Given* Card `P`, Active in a workphase column, with attached Stubs `S1`, whose own status is `active`, and `S2`, `backlog`, *when* `P` is released on the Done column, *then* from the release, while `P` is still pending, `S1` and `S2` are drawn as done, and they stay drawn as done when the answer lands. *Given* Card `D` in the Done column, and Card `A`, Active in a workphase column, with attached Stub `V`, whose own status is `active`, *when* `V` is released under `D`, in `D`'s list of Stubs, *then* from the release `V` is drawn as done, and it stays drawn as done when the answer lands. *Given* Card `E` in the Done column, with attached Stub `W`, whose own status is `active`, *when* `E` is released in a workphase column's middle band, *then* from the release `W` is drawn plain, and it stays plain when the answer lands.

**Automation test:** `tests/ui/stub-done-look.spec.ts`

## ATT-1.28 — A Card's status write by its checkbox shows on its Stubs when its answer lands, with no reload

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §12, wiki item-status §5

*Given* Card `P`, a Free Active item saved as Quick, with no workphase, shown where the board shows its first workphase's items, with attached Stubs `C`, whose own status is `active`, and `C2`, `done`, and `C1`, `backlog`, attached to `C`, *when* `P` is set to `done` by its checkbox, a write that isn't a drag ([ATT-14.3](att-14-a-cards-checkbox.md)), *then* once `P`'s answer lands, `C`, `C1` and `C2` are drawn as done, `C` and `C1` through `P` and `C2` by its own status, with no board reload between the write and that moment. *When* `P` is then set to `active` the same way ([ATT-14.4](att-14-a-cards-checkbox.md)), *then* once its answer lands `C` and `C1` are drawn plain again, and `C2` is still drawn as done. Neither write changes `C`, `C1` or `C2` on the server ([ATT-1.21](att-1-free-attached-state.md)). The done look itself is open; the case asserts which rows carry it.

**Automation test:** `tests/ui/card-checkbox.spec.ts`
