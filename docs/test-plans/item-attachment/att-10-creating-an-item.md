# ATT-10 — Creating an item

**Next ID:** ATT-10.17

The rules every write is held to hold for a create too. A parentless create's attachment flag is [ATT-1.14](att-1-free-attached-state.md)'s, a create's workphase is [ATT-9](att-9-workphase-a-write-leaves.md)'s, a child's project is [ATT-5.6](att-5-cross-project-reparenting.md)'s and [ATT-5.7](att-5-cross-project-reparenting.md)'s, a parent's legality is [ATT-4.10](att-4-legal-parent-depth-cap.md)'s, and the activity entry is [ATT-8.3](att-8-hierarchy-changes-logged.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-10.4 | A create naming a project that doesn't exist is refused, and nothing is stored | P2 | Automated |
| ATT-10.5 | A create whose project is an empty string is refused, and nothing is stored | P2 | Automated |
| ATT-10.7 | The Sheet's add-child control stays drawn but disabled at or past the item cap | P1 | Automated |
| ATT-10.8 | After a reparent, the add-child control follows the item's new depth | P1 | Automated |
| ATT-10.9 | An older depth read cannot enable adding a child after a later reparent reaches the cap | P1 | Automated |
| ATT-10.10 | A create names its project, its parent, both or neither, and is accepted in each case | P1 | Automated |
| ATT-10.11 | A child is created Attached unless the create clears the flag, and an Attached child holds no workphase | P1 | Automated |
| ATT-10.12 | The Sheet allows adding a child that reaches exactly the item cap | P1 | Automated |
| ATT-10.13 | The add form of the column covering the first workphase has a Quick option, off by default, that creates an Active item saved as Quick | P1 | Automated |
| ATT-10.14 | No other column's add form has a Quick option, and none does when no column covers the first workphase | P2 | Automated |
| ATT-10.15 | The Sheet's add-child form has a Quick option, off by default, that saves the new child as Quick | P1 | Automated |
| ATT-10.16 | Where its project's workflow can't track it, the add-child form's child is saved as Quick, with the Quick option on or off | P2 | Automated |

---

## ATT-10.4 — A create naming a project that doesn't exist is refused, and nothing is stored

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §14

*Given* project `P1` holding item `P`, and an id `Z` that names no project, *when* a create names `Z` and no parent, *then* it's refused with a 400, and no item is created. *When* a create names `Z` and `P` as the parent, *then* it's refused with a 400 the same way. A parent that doesn't exist is [ATT-4.10](att-4-legal-parent-depth-cap.md)'s.

**Automation test:** `server/tests/routes/items.test.ts`

## ATT-10.5 — A create whose project is an empty string is refused, and nothing is stored

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki row-references §1

*Given* project `P1` holding item `P`, *when* a create names `projectId: ""` and no parent, *then* it's refused with a 400, and no item is created. *When* a create names `projectId: ""` and `P` as the parent, *then* it's refused with a 400 the same way: an empty string names no project, not the parent's. A create naming only its parent takes the parent's project ([ATT-5.6](att-5-cross-project-reparenting.md)), and a project that doesn't exist is [ATT-10.4](att-10-creating-an-item.md)'s.

**Automation test:** `server/tests/routes/items.test.ts`

## ATT-10.7 — The Sheet's add-child control stays drawn but disabled at or past the item cap

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §8, wiki hierarchy-placement §6

*Given* parent item `P` at absolute depth `CAP`, with root items at depth 1 and `CAP` the board's item cap, *when* its Sheet is opened, *then* the add-child control remains present but disabled. Hovering it gives exactly `At the depth cap (N levels)`, with `N = CAP`. It takes no keyboard focus and cannot open a child-create input or send a create request by pointer or keyboard activation.

*Given* instead existing `P` is at depth `CAP + 1` in data the API did not create, *then* the control behaves the same way, and the reason names the item cap, not `P`'s depth or the project cap. `P` remains readable in its Sheet. The disabled control's color, opacity and cursor are not assertions of this case.

**Automation test:** `tests/ui/item-create-cap.spec.ts`

## ATT-10.8 — After a reparent, the add-child control follows the item's new depth

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §8, wiki hierarchy-placement §6

*Given* item cap `CAP >= 3`, root items at absolute depth 1, a leaf `X` at depth `CAP`, and legal parents `S` at `CAP - 2` and `T` at `CAP - 1`, *when* `X` is shown in its Sheet, *then* its add-child control is disabled with `At the depth cap (N levels)`, `N = CAP`.

*When* `X` is successfully reparented from its Sheet under `S`, so its new depth is `CAP - 1`, *then* the control for the updated item is enabled and offers a child create under `X`; the old depth does not leave it disabled. No child is created by the reparent itself. *When* `X` is successfully reparented under `T`, returning to depth `CAP`, *then* the control is drawn disabled again, with the same item-cap reason. It takes no click or keyboard focus and cannot start a child create. In both directions the control follows the current saved parent and depth, not a depth cached before the write. If the Sheet remains open through either write, the control updates there without closing and reopening the Sheet. This case does not prescribe whether the Sheet stays open after a reparent.

**Automation test:** `client/src/components/ItemDetailPanel.test.tsx`

## ATT-10.9 — An older depth read cannot enable adding a child after a later reparent reaches the cap

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §8, wiki hierarchy-placement §6

*Given* item cap `CAP >= 3`, root items at absolute depth 1, leaf `X` at depth `CAP` under `T` at `CAP - 1`, and legal parent `S` at `CAP - 2`, with `X` shown in its Sheet and its add-child control disabled, *when* `X` is successfully reparented from its Sheet under `S`, the ensuing depth read captures `X` at `CAP - 1` but its answer is held, and `X` is then successfully reparented back under `T`, *then*, when the second reparent's depth read arrives first, the add-child control is drawn disabled, with hover reason exactly `At the depth cap (N levels)`, `N = CAP`.

*When* the held shallower answer then arrives, *then* `X`'s current saved parent remains `T` at resulting depth `CAP`, and the control stays drawn and disabled with the same reason. It takes no click or keyboard focus, and cannot open a child-create input or send a create request. No child is created by either reparent or by applying either read. If the Sheet remains open, this holds there without closing and reopening it; the case does not prescribe whether a reparent keeps it open. Answering the reads in their original order ends with the same disabled control after the second reparent's read.

**Automation test:** `tests/ui/item-create-cap.spec.ts`, `client/src/components/ItemDetailPanel.test.tsx`

## ATT-10.10 — A create names its project, its parent, both or neither, and is accepted in each case

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki row-references §2

*Given* project `P1` holding item `P`, *when* a create names:

- `P1` and no parent, *then* the new item is top-level in `P1`, with `parentId` null;
- `P1` and `P`, *then* it's accepted, and the new item is a child of `P` in `P1`;
- neither a project nor a parent, *then* it's accepted, and the new item is top-level, with `projectId` null, as a create naming `projectId: null` makes. Its status and workphase follow [STAT-4.9](../item-status/stat-4-a-create.md).

A parent alone is [ATT-5.6](att-5-cross-project-reparenting.md)'s, and a project other than the parent's is [ATT-5.7](att-5-cross-project-reparenting.md)'s.

**Automation test:** `server/tests/routes/items.test.ts`

## ATT-10.11 — A child is created Attached unless the create clears the flag, and an Attached child holds no workphase

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §2a, wiki item-status §4.1

*Given* Free Active item `P` in workphase `W1` of workflow `WF`, and workphase `W2` of `WF`, *when* a create names `P` as the parent and doesn't mention the attachment flag, *then* the new item is attached to `P`, with no workphase, with its own status `backlog` and with `positionScope` `"attached-siblings"`. *When* the create instead clears the flag and names `W2`, *then* the new item is a detached child of `P`: Free, Active in `W2`, with `positionScope` `"workflow"`. A detached child created with no workphase is [STAT-4.8](../item-status/stat-4-a-create.md)'s, and an Attached child that names one is [ATT-9.15](att-9-workphase-a-write-leaves.md)'s.

**Automation test:** `server/tests/routes/items.test.ts`

## ATT-10.12 — The Sheet allows adding a child that reaches exactly the item cap

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-attachment §8, wiki hierarchy-placement §6

*Given* parent item `P` at absolute depth `CAP - 1`, with root items at depth 1 and `CAP` the board's item cap, *when* its Sheet is opened, *then* the add-child control is present and enabled. Activating it offers a child create under `P`; submitting a valid title creates the child at exactly `CAP`. It is Attached to `P` and holds no workphase, as in [ATT-10.11](att-10-creating-an-item.md). A legal final level is not disabled by counting the root one level too deep. The control uses the server's item cap, not the project cap.

**Automation test:** `tests/ui/item-create-cap.spec.ts`

## ATT-10.13 — The add form of the column covering the first workphase has a Quick option, off by default, that creates an Active item saved as Quick

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-status §2.2, wiki boards-columns-unsorted §3

*Given* workflow `WF` with workphases `W1` and `W2`, project `P` using it, and a board of `WF` with column `A` covering `W1` and column `B` covering `W2`, each holding Free Active items, *when* `A`'s add form is opened, *then* it offers a Quick option, and the option is off. *When* a title is added with the option on, *then* the create names `status: active` and `trackingMode: quick`, and no workphase. A Card with that title appears in `A`, as its last Card, and a fresh read shows the item saved as Quick, Active, with no workphase, at a position after every other Free Backlog or Active item of `WF`'s order. *When* a title is added with the option off, *then* the item is saved as Workflow, and Active in `W1` ([STAT-4.3](../item-status/stat-4-a-create.md)).

**Automation test:** `tests/ui/quick-item-create.spec.ts`

## ATT-10.14 — No other column's add form has a Quick option, and none does when no column covers the first workphase

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §14

*Given* the board of [ATT-10.13](att-10-creating-an-item.md), *when* `B`'s add form is opened, *then* it offers no Quick option. *When* `A` is deleted, so no column covers `W1`, and `B`'s add form is opened, *then* it offers none either.

**Automation test:** `tests/ui/quick-item-create.spec.ts`

## ATT-10.15 — The Sheet's add-child form has a Quick option, off by default, that saves the new child as Quick

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-status §4.5

*Given* a board of a workflow with workphase `W1`, and Free item `P`, Active in `W1`, *when* `P`'s Sheet is opened and its add-child form is shown, *then* the form offers a Quick option, and the option is off. *When* a child is added with the option on, *then* it's created Attached to `P`, with no workphase, and a fresh read shows it saved as Quick. *When* a child is added with the option off, *then* it's created the same way, saved as Workflow. What each child is filed by once detached is [STAT-6.11](../item-status/stat-6-entering-and-leaving-active.md)'s.

**Automation test:** `tests/ui/quick-item-create.spec.ts`

## ATT-10.16 — Where its project's workflow can't track it, the add-child form's child is saved as Quick, with the Quick option on or off

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-attachment §14, wiki item-status §2.2

*Given* workflow `WE`, with no workphase, project `PE` using it, a board of `WE`, and Free item `P` in `PE`, Active with no workphase, *when* `P`'s Sheet is opened and a child is added with the form's Quick option off, and another with it on, *then* each is created Attached to `P`, with no workphase, and a fresh read shows each saved as Quick. How the form shows the option there isn't a rule yet (wiki item-sheet, Open questions), so the case asserts only what each create saves.

**Automation test:** `tests/ui/quick-item-create.spec.ts`
