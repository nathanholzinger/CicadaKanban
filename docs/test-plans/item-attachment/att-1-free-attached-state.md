# ATT-1 — Free / Attached state model

**Next ID:** ATT-1.24

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-1.1 | A top-level item is always Free | P1 | Automated |
| ATT-1.2 | A detached child is Free, exactly as Free as a top-level item | P0 | Automated |
| ATT-1.3 | An Attached child inherits its parent's workphase, and the cascade reaches every attached descendant | P0 | Automated |
| ATT-1.4 | An Attached child never receives `completedAt` and keeps its position under a terminal inheritance | P0 | Automated |
| ATT-1.5 | A Stub under a done parent reads as done by derivation, with nothing stored | P1 | Automated |
| ATT-1.6 | A detached child is not affected by its parent moving | P0 | Automated |
| ATT-1.7 | The three state consequences always move together | P0 | Automated |
| ATT-1.8 | A move or an edit that would leave the attachment flag on a parentless item is refused | P0 | Automated |
| ATT-1.9 | A Card shows its descendant Stubs; a Stub shows a title snippet and has no board position of its own | P2 | Automated |
| ATT-1.10 | A Card shows its tags | P2 | Planned |
| ATT-1.12 | Attaching a done Free item clears its `completedAt` and gives it a sibling position | P1 | Automated |
| ATT-1.14 | A create can't set the attachment flag without a parent, and a parentless create stores it clear | P0 | Automated |
| ATT-1.15 | An older child answer cannot undo a later parent workphase cascade | P0 | Open |
| ATT-1.16 | A Card's list keeps the user's choice until the page reloads | P1 | Open |
| ATT-1.17 | A top-level item is always Free | P1 | Planned, replaces ATT-1.1 |
| ATT-1.18 | A detached child is Free, exactly as Free as a top-level item | P0 | Planned, replaces ATT-1.2 |
| ATT-1.19 | An Attached child holds no workphase, and a parent's workphase change writes nothing to its descendants | P0 | Planned, replaces ATT-1.3 |
| ATT-1.20 | An Attached child keeps its position and its scope when its parent's status changes | P0 | Planned, replaces ATT-1.4 |
| ATT-1.21 | A Stub under a Done parent reads as Done by derivation, with nothing stored | P1 | Planned, replaces ATT-1.5 |
| ATT-1.22 | A detached child is not affected by its parent moving or changing status | P0 | Planned, replaces ATT-1.6 |
| ATT-1.23 | The state consequences always move together | P0 | Planned, replaces ATT-1.7 |

---

## ATT-1.1 — A top-level item is always Free

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §1

*Given* an item with no item-parent (`parentId` empty), *when* its state is read, *then* it is Free in every consequence: its own workphase governs it, its position compares against the whole workflow (`positionScope = "workflow"`), and it renders as a Card. Free isn't a state it can leave while it has no parent.

**Automation test:** `server/tests/routes/items.positioning.test.ts`, `tests/ui/attached-children.spec.ts`

## ATT-1.2 — A detached child is Free, exactly as Free as a top-level item

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1

*Given* a child item whose `parentId` names a parent and whose attachment flag is clear, *when* its state is read, *then* it behaves exactly as a top-level item does: its own workphase governs it, its position compares against the whole workflow (`positionScope = "workflow"`), and it renders as a Card on the board, not as a Stub inside its parent. Only its place in the hierarchy differs.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `tests/ui/attached-children.spec.ts`

## ATT-1.3 — An Attached child inherits its parent's workphase, and the cascade reaches every attached descendant

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §2

*Given* `P` with attached child `C1`, `C1` with attached child `C2`, and `C1` also with a detached child `D`, *when* `P`'s workphase changes, *then* `C1` and `C2` take the new workphase, at every depth, and `D` doesn't ([ATT-1.6](att-1-free-attached-state.md)). An attached child's effective workphase is always its parent's.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.4 — An Attached child never receives `completedAt` and keeps its position under a terminal inheritance

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §2

*Given* an attached child with a sibling-scoped position, *when* its parent moves to a terminal workphase and the cascade applies, *then* the child's `completedAt` stays `null`, its `position` is unchanged, and its `positionScope` stays `"attached-siblings"`. The position half is also item-positioning's ([TC-6.5](../item-positioning/part-6-active-done-split.md), [TC-6.6](../item-positioning/part-6-active-done-split.md)).

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.5 — A Stub under a done parent reads as done by derivation, with nothing stored

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §2

*Given* an attached child whose parent is in a terminal workphase, *when* the child is read, *then* its effective workphase is terminal, so it reads as done, purely because of the workphase it inherited: no `completedAt`, no flag, nothing else is written on the child. *And when* the parent is later reopened (moved to a non-terminal workphase), *then* the child reads as not done again. Neither change writes anything on the child that records whether it's done: `completedAt` is null throughout, and its position is unchanged. The only field either change sets is the cascaded `workphaseId`, along with the modification timestamp any write updates.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.6 — A detached child is not affected by its parent moving

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §2

*Given* a detached child `D` of `P` with its own workphase `W_D`, position `p_D`, and `completedAt` (null or set), *when* `P` moves to a different workphase, including a terminal one and back out of a terminal one, *then* `D`'s `workphaseId`, `position` and `completedAt` are all exactly unchanged.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.7 — The three state consequences always move together

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1, wiki item-attachment §2a

*Given* a Free item, *when* it becomes Attached (it acquires a parent with the attachment flag set), *then* in the same change its effective workphase becomes its parent's, its `positionScope` becomes `"attached-siblings"` with a fresh sibling-scoped position ([TC-2.20](../item-positioning/part-2-anchor-resolution.md)), and it renders as a Stub inside the Card of its nearest Free ancestor, not as a Card.

*And given* an Attached item, *when* it becomes Free (a detach), *then* in the same change it keeps the workphase it was shown in, now as its own ([ATT-9.4](att-9-workphase-a-write-leaves.md)), its `positionScope` becomes `"workflow"` with a fresh workflow-scoped position ([TC-2.19](../item-positioning/part-2-anchor-resolution.md)), and it renders as a Card.

No read shows one consequence flipped and another not.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`, `tests/ui/attached-children.spec.ts`

## ATT-1.8 — A move or an edit that would leave the attachment flag on a parentless item is refused

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1

*Given* top-level item `X`, and item `Y` attached to `P`, *when* a move or an edit sets `X`'s attachment flag without giving it a parent, or sets `Y.parentId` to null and sets the flag, *then* each is refused with a 400, and nothing is stored: `X` and `Y` are exactly as before. *When* a write sets `Y.parentId` to null and doesn't mention the flag, *then* it's accepted, and `Y`'s flag is clear ([ATT-7.7](att-7-detach-preserves-parent.md)). A create is [ATT-1.14](att-1-free-attached-state.md)'s.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`

## ATT-1.9 — A Card shows its descendant Stubs; a Stub shows a title snippet and has no board position of its own

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §12

*Given* Free item `P` with attached descendants `S1` and `S1a` (a child of `S1`), *when* the board renders, *then* `P` is a Card showing its title, a snippet of its description, and a collapsible list of its descendant Stubs, `S1` and `S1a` among them. Its tags are [ATT-1.10](att-1-free-attached-state.md)'s. Each Stub shows a snippet of its title, enough to identify it, and neither `S1` nor `S1a` appears anywhere on the board outside `P`'s Card.

**Automation test:** `tests/ui/attached-children.spec.ts`

## ATT-1.10 — A Card shows its tags

**Priority:** P2 · **Status:** Planned · **Rule:** wiki item-attachment §12

*Given* Free item `P` with tags, *when* the board renders, *then* `P`'s Card shows each of its tags.

**Automation test:** —

## ATT-1.12 — Attaching a done Free item clears its `completedAt` and gives it a sibling position

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §2, wiki item-attachment §1

*Given* Free item `X` in a terminal workphase (`completedAt` set, `position` null), and item `P` in a non-terminal workphase, *when* `X` is attached to `P`, *then* `X` is attached, with `P`'s workphase, `completedAt` null, and a position among `P`'s attached children (`positionScope = "attached-siblings"`). *And given* `P` is in a terminal workphase too, *then* `X` takes `P`'s terminal workphase, and its `completedAt` is still cleared: an attached child never holds one.

**Automation test:** `server/tests/routes/items.hierarchy.test.ts`

## ATT-1.14 — A create can't set the attachment flag without a parent, and a parentless create stores it clear

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-attachment §1

*Given* project `P1`, *when* a create makes a top-level item in `P1` and sets the attachment flag, *then* it's refused with a 400, and no item is created. *When* a create makes a top-level item in `P1` and doesn't mention the flag, *then* the new item's flag is clear, as every top-level item's is.

**Automation test:** `server/tests/routes/items.attached.test.ts`

## ATT-1.15 — An older child answer cannot undo a later parent workphase cascade

**Priority:** P0 · **Status:** Open · **Rule:** wiki item-attachment §2, wiki boards-columns-unsorted §10

*Given* Free parent `P`, attached children `C` and `S` in that sibling order, and attached grandchild `G` under `C`, all holding non-terminal workphase `W1`, another non-terminal workphase `W2` of the same workflow, and a board whose columns cover every workphase of that workflow, *when* these writes are sent and saved in this order, with their successful answers held:

- reorder `C` after `S` among `P`'s attached children, returning `C` with `workphaseId = W1`;
- move `P` to a different workphase `W2`, cascading `W2` to its attached descendants;

*then*, when `P`'s answer is applied first, `P`, `C` and `G` each hold `workphaseId = W2` in the board's item state. Applying `C`'s older answer second leaves all three at `W2`, matching their saved workphases. `P`'s Card stays in `W2`'s column with `C` and `G` as Stubs inside it. Neither `C`'s workphase nor the workphase cascaded from it to `G` returns to `W1`. Answering the same writes in their saved order ends with the same workphases and placement.

*Given* instead the same hierarchy starts with no workphase on any item, so Unsorted's `invalidItems` includes `P`, `C`, `G` and `S` and `needsAttention` is true, *when* the same writes are saved and answered in either order, with the reorder's answer carrying `C.workphaseId = null`, *then* after `P`'s answer is applied every item in that hierarchy holds `W2`, `invalidItems` is empty and `needsAttention` is false. The older reorder answer cannot restore a missing workphase or raise attention again. There are no other items or uncovered workphases in this setup. Badge appearance is not prescribed.

**Automation test:** —

## ATT-1.16 — A Card's list keeps the user's choice until the page reloads

**Priority:** P1 · **Status:** Open · **Rule:** wiki item-attachment §12

*Given* one selected board with Free Cards `C`, `E` and `U`, each with one attached child, and the user has explicitly collapsed `C`'s list and expanded `E`'s but has not set `U`'s, *when* `C` moves to another column and `E` moves to another sub-row on that same board, *then* after each move `C`'s list is collapsed with its child hidden, and `E`'s is expanded with its child drawn, at their respective places. *When* a column editor's save reloads that board with no drag active, *then* those same two choices and child visibilities remain.

*Given* `U`'s list starts from the board's "Show attached children by default" setting, *when* that setting changes in either direction, *then* `C` stays collapsed and `E` stays expanded, both when the setting changes and after the board's next load. `U` keeps the state from the last load until the next load, then starts from the new setting:

| Setting change | `U` at the first load and before the next load | `U` at the next load |
|---|---|---|
| On → off | Expanded, child drawn | Collapsed, child hidden |
| Off → on | Collapsed, child hidden | Expanded, child drawn |

*When* the page is reloaded while staying on that board, *then* every list starts again from the board's current setting, including `C` and `E`: with the setting on, all three lists are expanded and their children drawn; with it off, all three are collapsed and their children hidden. Neither explicit choice survives the page reload.

**Automation test:** —

## ATT-1.17 — A top-level item is always Free

**Priority:** P1 · **Status:** Planned, replaces ATT-1.1 · **Rule:** wiki item-attachment §1, wiki item-positioning §2, wiki item-status §5

*Given* an item with no item-parent (`parentId` empty), *when* its state is read, *then* it is Free in every consequence: its own status governs it, so its `effectiveStatus` equals its `status`. Its `positionScope` is `"workflow"` when it is Backlog or Active in a project that uses a workflow, and `"none"` when it is Done, has no project, or its project uses no workflow. It renders as a Card. Free isn't a state it can leave while it has no parent.

**Automation test:** —

## ATT-1.18 — A detached child is Free, exactly as Free as a top-level item

**Priority:** P0 · **Status:** Planned, replaces ATT-1.2 · **Rule:** wiki item-attachment §1, wiki item-positioning §2, wiki item-status §5

*Given* a child item whose `parentId` names a parent and whose attachment flag is clear, *when* its state is read, *then* it behaves exactly as a top-level item does ([ATT-1.17](att-1-free-attached-state.md)): its own status governs it, its `positionScope` follows its status and project as a top-level item's does, and it renders as a Card on the board, not as a Stub inside its parent. Only its place in the hierarchy differs.

**Automation test:** —

## ATT-1.19 — An Attached child holds no workphase, and a parent's workphase change writes nothing to its descendants

**Priority:** P0 · **Status:** Planned, replaces ATT-1.3 · **Rule:** wiki item-attachment §2, wiki item-status §2.1, wiki item-status §4.4

*Given* Free Active item `P` in `W1`, with attached child `C1`, `C1` with attached child `C2`, and `C1` also with a detached child `D` in `W1`, *when* `P` moves to `W2`, and then to `W1` again, *then* `C1` and `C2` hold no workphase before and after, at every depth. The rows of `C1`, `C2` and `D` are exactly as they were: their workphase, status, position, `completedAt` and modification timestamp. `D` is unaffected for its own reason ([ATT-1.22](att-1-free-attached-state.md)).

**Automation test:** —

## ATT-1.20 — An Attached child keeps its position and its scope when its parent's status changes

**Priority:** P0 · **Status:** Planned, replaces ATT-1.4 · **Rule:** wiki item-attachment §2, wiki item-positioning §6, wiki item-status §5

*Given* attached child `X` of Free Active item `P`, with a sibling-scoped position `p`, *when* `P` is set to `done`, and then to `active`, *then* `X`'s `position` is still `p`, its `positionScope` is still `"attached-siblings"`, and its `completedAt` is still null: its own status didn't change. The position half is also item-positioning's ([TC-6.15](../item-positioning/part-6-active-done-split.md), [TC-6.16](../item-positioning/part-6-active-done-split.md)).

**Automation test:** —

## ATT-1.21 — A Stub under a Done parent reads as Done by derivation, with nothing stored

**Priority:** P1 · **Status:** Planned, replaces ATT-1.5 · **Rule:** wiki item-attachment §2, wiki item-status §5

*Given* attached child `C`, whose own status is `active`, of Free Done item `P`, *when* `C` is read, *then* its `effectiveStatus` is `done`, so it reads as Done, purely because of its parent's status: its own `status` is still `active`, its `completedAt` is null, and nothing else on `C` records that it's Done. *When* `P` is later set to `active`, *then* `C` reads Active again. Neither change writes anything on `C`: its row, modification timestamp included, is exactly as it was.

**Automation test:** —

## ATT-1.22 — A detached child is not affected by its parent moving or changing status

**Priority:** P0 · **Status:** Planned, replaces ATT-1.6 · **Rule:** wiki item-attachment §2, wiki item-status §5

*Given* a detached child `D` of `P`, Active in workphase `W_D` at position `p_D`, *when* `P` moves to a different workphase, is set to `done`, and is set to `active` again, *then* `D`'s `status`, `effectiveStatus`, `workphaseId`, `position` and `completedAt` are all exactly unchanged. *And given* `D` is Done with `completedAt` set, *then* the same holds.

**Automation test:** —

## ATT-1.23 — The state consequences always move together

**Priority:** P0 · **Status:** Planned, replaces ATT-1.7 · **Rule:** wiki item-attachment §1, wiki item-attachment §2a, wiki item-status §4.4, wiki item-status §4.5

*Given* a Free item, *when* it becomes Attached (it acquires a parent with the attachment flag set), *then* in the same change its workphase is cleared, its own status is as it was, its `positionScope` becomes `"attached-siblings"` with a fresh sibling-scoped position ([TC-2.20](../item-positioning/part-2-anchor-resolution.md)), and it renders as a Stub inside the Card of its nearest Free ancestor, not as a Card.

*And given* an Attached item, *when* it becomes Free (a detach), *then* in the same change it keeps its own status, and is filed in a workphase only when it is Active and tracked by Workflow ([ATT-9.17](att-9-workphase-a-write-leaves.md)). Its `positionScope` becomes `"workflow"`, with a fresh workflow-scoped position ([TC-2.19](../item-positioning/part-2-anchor-resolution.md)), when it is Backlog or Active in a project that uses a workflow, and `"none"` otherwise. It renders as a Card.

No read shows one consequence flipped and another not.

**Automation test:** —
