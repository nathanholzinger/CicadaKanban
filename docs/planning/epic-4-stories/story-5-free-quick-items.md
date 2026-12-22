# Epic 4 Story 5 — Free Quick Items

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned from 2026-12-21 by the Architect · **Status:** Phase 2's cases are written (the Test Planner); Nathan's review of them is next. Phase 0's D1–D16 are ruled (Nathan, 2026-12-21; D9–D16, the Architect's, approved as written) · **Sequenced:** after Stories 1–3, and before Story 5.1 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Free item can be a Quick Item. Its tracking choice is stored. On a board with workphases it shows as a Card in the first workphase's column. The board and the Sheet offer creation (D4), and the Sheet offers conversion (D5). The roadmap's Story 5 entry holds the scope.

Story 1's wiki page defines Quick and Workflow tracking and works out the tracking in effect from an item's attachment and its workflow (wiki item-status §2.2, §2.3). This story stores the choice and puts a control on it. It also takes the Inbound deferrals: the clear on the way out of a workflow, which Story 1 left unbuilt, and the audits' findings in the create and move rules this story rewrites.

**Out of scope: the Quick Card's checkbox (D3) and the drop rules (D2).** They're [Story 5.1](story-5-1-quick-cards-on-the-board.md)'s, split out of this story by Nathan, 2026-12-21, so this story's rewrite of the create and move rules is reviewed and audited before the drag work builds on it. This story takes the board's minimum, as Story 1 did for Story 2: the board draws a Quick Card where G13 puts it, and D6's Unsorted group, so no item this story stores is drawn nowhere.

**Also out of scope:**
- **A project that leaves a workflow, or changes from one to another,** and what its items then hold. This story builds the clear for an item reparented out of a workflow (wiki item-attachment §9) and D8's placement for a project that comes to use one. The rest is [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md)' ("A project changes effective workflow").
- **Items outside any board's scope,** in a project that uses no workflow: the Inbox epic designs their controls.
- **A read-only effective tracking field** beside `effectiveStatus` (D10).
- **Retiring the seeded quick workflow template:** [its own story](../tech-debt-stories/retire-quick-workflow-template.md), which follows this one.
- **The Sheet's design.** The Tracking control is part of its working placeholder (D5). The Work Item Detail & Chat UI epic designs it.

## Wiki rulings carried here

Each is ruled in the roadmap or in Story 1's plan. Story 1's wiki passages leave these for this story.

- **The stored choice and its control.** An item stores its Tracking choice as `trackingMode`, and a Free item can change it. Choosing Quick clears its workphase. Choosing Workflow requires an effective workflow with at least one workphase, and an Active item then starts at the first workphase (Q17). Replaces wiki item-status §2.3's rule that a Free item is tracked by Workflow whenever its workflow has a workphase.
- **The choice survives attachment (G10, Q17).** An attached item behaves as Quick and keeps its saved choice. A detached Workflow item resumes Workflow tracking when its project owns or inherits a workflow with at least one workphase. Touches wiki item-attachment §2 and item-status §4.5.
- **A saved choice and an empty workflow (G21).** An item with a saved Workflow choice behaves as Quick while its workflow has no workphase, and the choice is kept. If the project loses access to a workflow entirely, Nathan favors Quick behavior. This story owns that fallback and its recovery.
- **Where an Active Quick Item shows (G13).** When the project's effective workflow has workphases, a board shows it as a Card in the first workphase's column. Touches wiki boards-columns-unsorted §3 and §10. This story settles how it's presented with no first workphase (D6), which answers wiki item-status' second Open question. G13's checkbox is Story 5.1's (D3).
- **A Quick Item keeps every feature (G18).** Already in item-status §2.2 as the definition. This story confirms it at the surface.
- **The Sheet's Tracking control.** Touches wiki item-sheet's Open questions.

Nathan's 2026-11-29 rule for a Stub dragged out and set down in a column went to [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) at the split, with D2, which confirms it.

## Scope

- **Wiki passages** *(the PO, Phase 1; each a `**Planned:**` passage)*. Written 2026-12-21. The Architect's list, confirmed, with the PO's additions marked *(added)*:
  - **wiki item-status:**
    - §2.1 *(added)*: an item holds a workphase only while it's tracked by Workflow.
    - §2.2: the stored choice and D1's default. The Planned passage on the label and the field is built here too.
    - §2.3: the tracking in effect (D11), and its example rewritten (D7).
    - §3.2 *(added)*: tracking is a fifth value an edit and a move take.
    - §3.3 *(added)*: every answer carries `trackingMode`, and no field carries the tracking in effect (D10).
    - §3.4 *(new)*: the field, its type, the MCP tools' `tracking_mode`, and D11's two refusals.
    - §4.1, §4.2, §4.3 and §4.5: filing by tracking. §4.3 also says where a board shows a Quick item.
    - §4.7 *(new)*: a change of tracking. It covers the choice a write leaves, filing, position, an Attached item's choice, an example, and the Sheet's Tracking control (D5, D15).
    - §7.1: the Tracking entry (D11).
    - Its second Open question is removed, answered by D6 and D13.
  - **wiki item-attachment:**
    - §2: the choice survives an attach and a detach (G10, Q17), and an Attached item's choice can be set.
    - §2a: a detached Quick item holds no workphase, a Quick ancestor is shown in the first workphase, and a named workphase saves Workflow.
    - §9 *(added)*: an arriving Active item is tracked by its saved choice. §9's two Planned passages stand as written, and this story builds them.
    - §14: the two forms' Quick option (D4, D15).
  - **wiki item-positioning:**
    - §2.1: a change of tracking keeps the position (from Story 3's grooming).
    - §2.2 *(added)*: a move can name only `trackingMode`, and the refusal names six things.
    - §4 *(added)*: a Quick item counts as a member of the first workphase's covered set (D13). The drop-resolution rule lives here, so board-drag-interaction points to it.
    - §7.3: D8's placement, with an example. §7.3's Planned sentence is built here.
  - **wiki boards-columns-unsorted:**
    - §3: where a Quick item shows (D13), with an example, and a project that comes to use a workflow.
    - §8: D7.
    - §10: `noWorkphaseItems` and its heading (D6), `invalidItems` and `needsAttention` (D13), and the drag out to Backlog or Done.
    - Its Open question on a Quick item with no workphase is removed.
  - **wiki board-drag-interaction §5:** a Quick Card counts as in the first workphase for a drop's resolution (D13). D14's interim isn't written.
  - **wiki item-sheet's Open questions:** the add-child form's Quick option, and the Tracking control. Their rules are in item-attachment §14 and item-status §4.7. Their look is part of the placeholder.
- **Test-plan cases** *(the Test Planner, Phase 2)*. Written 2026-12-21. Each new case is `Planned`, from the passages above:
  - **item-status:**
    - STAT-1.6: an item tracked by Quick holds no workphase.
    - STAT-2.2, reworded to name each value as the saved choice (Inbound, D10). STAT-2.3: D1's default. STAT-2.4: the tracking in effect. STAT-2.5: a change of choice keeps what the item holds (G18).
    - STAT-3.9, which replaces STAT-3.5. STAT-3.10–3.12: what an edit and a move take, and `trackingMode` on every answer. STAT-3.13–3.16: the field's values, a field left out, and the MCP tools' `tracking_mode`. STAT-3.17 and STAT-3.18: D11's two refusals.
    - STAT-4.10: a create that names `quick`.
    - STAT-6.9–6.11: entering Active saved as Quick, and the choice through an attach and a detach.
    - STAT-9.7–9.9: the Tracking entry.
    - STAT-11.1–11.8, a new suite: a change of tracking, with the Sheet's Tracking control (D5, D15).
  - **item-attachment:**
    - ATT-5.19: an Active item arriving in a workflow.
    - ATT-9.23 and ATT-9.24: a detach filed by the saved choice, and under a Quick ancestor.
    - ATT-10.13–10.15: the two forms' Quick option (D4, D15).
  - **item-positioning:**
    - TC-2.58, which replaces TC-2.55: a move's six things.
    - TC-2.59: a change of tracking keeps the position.
    - TC-4.6: where a Quick item sorts.
    - TC-7.26 and TC-7.27: D8's placement.
  - **boards-columns-unsorted:**
    - BCU-1.13: where a Quick item shows (D13).
    - BCU-1.14: a project that comes to use a workflow.
    - BCU-4.9: D7.
    - BCU-5.15–5.18: D6's list, flag, group and drag out.
  - **board-drag-interaction:**
    - DRAG-3.47–3.50: a Quick Card's drops that both stories settle.
    - DRAG-5.25: a Quick Card's Stub.
  - **The clear** (Inbound):
    - ATT-5.16, `Planned` and unchanged.
    - TC-7.21's third clause and ATT-7.9's last clause, both `Open`, with their tests skipped until the clear is built. ATT-7.9's last clause now names its Backlog, Active and Done variants.
  - **Live cases deleted at close:** STAT-3.5 → STAT-3.9, and TC-2.55 → TC-2.58. The QA Engineer re-titles their tests.
  - **Revised at close:** STAT-3.7's pointer to a move that names nothing goes to TC-2.58.
  - **Not given cases here:** the first-column drops D14 leaves for Story 5.1, a drop from Backlog or Done and a Stub saved as Quick detached in place, which get their cases in its plan.

## Inbound deferrals

Moved here from the roadmap's Story 5 entry when the plan was written (2026-12-21). **Checked against the current code, 2026-12-21.** Each still stands. Their line numbers have moved since they were routed, so each names symbols. One is smaller than when it was routed: Story 3's #31.

From Story 1's Triage (Nathan, 2026-11-30). Each is about what a Free item holds when its project has no usable workflow, or gains one.

- **The clear on the way out of a workflow.**
  - **Where:** `server/src/lib/itemHierarchy.ts::resultingWorkphaseId` keeps a Free Active item's workphase when it's reparented into a project that uses no workflow (its comment: "the clear on the way out isn't built yet"). `applyHierarchyRequest`'s Free branch leaves its position, and says so in the comment that closes the branch. The moved subtree's Free descendants keep theirs too. Such an item's `positionScope` is `none`, and the board ignores it, but the API and the MCP tools show it holding another workflow's workphase.
  - **The rule is written:** wiki item-attachment §9's two Planned passages, and item-positioning §7.3's Planned sentence, with ATT-5.16. Two tests wait for it:
    - TC-7.21's third clause, an item moved back out reading a null `position` (`tests/api/itemReparenting.spec.ts`, its skipped test "a Free item moved back under an item of a project that uses no workflow leaves the order");
    - ATT-7.9's last clause, a child detached in a project that uses no workflow reading a null `position` (`server/tests/routes/items.hierarchy.test.ts`, its skipped "ATT-7.9, TC-2.41" test). This story adds its Backlog and Done variants.
  - **Fix:** a Free item that ends in a project with no workflow holds no workphase and no position, and so does each Free descendant in the moved subtree. It's built with Story 1's audit entry below, so a create and a write read one rule. D9's data migration clears the rows written in the meantime. **Phase 4.**
  - **Level:** the code and its tests. **Owner:** the Coder; the QA Engineer for TC-7.21's test.
- **An Active item in a workflow with no workphase is drawn nowhere.** `server/src/lib/boardContents.ts::getBoardContents` lists it in `unsorted.invalidItems` and doesn't raise `needsAttention` when the workflow has no workphase. The client's Unknown-workphase list reads only a workflow that has workphases (`client/src/components/workflow/itemListOps.ts::getUnknownWorkphaseItemsFrom`), so no column, list or group draws it. **Ruled by D6. Fix:** D13's new list and group. **Phases 4 and 5.**
- **A Free item of a project that gains a workflow holds no position.** A create in a project that uses no workflow answers `position: null` (`server/src/lib/itemCreate.ts::resolveCreatePlacement`), and no write places it when its project comes to use one, so it can't be an anchor. **Ruled by D8. Fix:** D16. **Phase 4.**
- **STAT-2.2's Then names no item's tracking.** It accepts `quick` or `workflow` for every item, so a build that answered `quick` for all would pass. **Fix:** the Test Planner names each value. When it was routed, the entry named §2.3's tracking in effect: `workflow` for the Free item in a project whose workflow has a workphase, and `quick` for the Attached one. Under D10 the field reads the saved choice instead, so the Attached item saved as Workflow reads `workflow`, though it behaves as Quick. **Phase 2.** **Owner:** the Test Planner.

From Story 1's code quality audit (Nathan, 2026-12-03).

- **"Where a Free item that holds no place in an order is placed" is written three times, and the copies disagree.**
  - **Where:**
    - A create answers `position: null` for a Free item that's Done or in a project with no workflow (`itemCreate.ts::resolveCreatePlacement`, through `itemPositionScope.ts::classifyPositionScope`).
    - A write nulls the position only for Done, and leaves a no-workflow item's alone (`itemHierarchy.ts::applyHierarchyRequest`'s Free branch, with its `wasInOrder` test).
  - **Scenario:** child C, created Attached under Q in a project with no workflow, holds position 1. `PATCH /items/C/move {isAttached: false}` answers `position: 1, positionScope: 'none'`, where a create of the same detached child answers `position: null`.
  - **Fix:** build the clear and the decision together, so a create and a write read one rule (D12). **Phase 4.** **Level:** code. **Owner:** the Coder.
- **The hierarchy fields are spelled out at each place that carries them, so a new one is edited in all.**
  - **Where:**
    - `server/src/schemas/items.ts`: `intentFields`, the order `parseHierarchyShape`'s error names them, `parseItemMove`'s "required" message, and `toHierarchyRequest`;
    - `routes/items.ts`: the `PUT`'s destructure, and the create, one field at a time into `resolveCreate`;
    - `lib/mcpTools.ts`: `create_item` and `update_item`.

    `trackingMode` joins each.
  - **Fix:** one field list in `schemas/items.ts` that the others read (D12). **Phase 3,** before `trackingMode` joins it. **Level:** code. **Owner:** the Coder.

From Story 2's code quality audit (Nathan, 2026-12-10). Each is in the create and move derivation this story rewrites for `trackingMode`.

- **A create picks its default workphase before its transaction opens** (#28). `itemCreate.ts::settleCreate` resolves the first workphase for a create that names none. `routes/items.ts`'s `POST /` opens the transaction after `resolveCreate` returns. **Scenario:** a workphase deleted between the two gives a foreign-key failure and a 500. **Fix:** re-derive the default inside the transaction when the request named none. **Phase 3.** **Level:** code. **Owner:** the Coder.
- **A create restates the move's status and workphase derivation** (#31). `itemCreate.ts::settleCreate` repeats three of the move's rules:
  - an Attached item holds no workphase;
  - naming a workphase makes the item Active;
  - entering Active with none named takes the first.

  `itemHierarchy.ts` also hosts the rules both share (`namedWorkphaseRefusal`, `firstWorkphaseFor`, `completedAtFor`, `placementRefusal`), so `itemCreate.ts` imports the move primitive to reach them. **Fix:** an `itemWriteRules.ts` with the shared rules, and one `workphaseFor` that both call (D12). **Phase 3.** **Level:** code. **Owner:** the Coder.
- **The workphase a Free Active item holds is computed three times in `itemHierarchy.ts`** (#33): in `resultingWorkphaseId`, `applyHierarchyRequest` (`heldWorkphaseId`) and `arriveDetachedDescendants`. The Free-descendants filter is written as the attachment flag alone (`eq(items.isAttached, 0)`) in `crossWorkflowError` and `arriveDetachedDescendants`. **Fix:** a `heldWorkphaseId(item)` beside `isAttachedChild`, and `not(attachedChildSql)` at both filters. **Phase 3.** **Level:** code. **Owner:** the Coder.
- **"A Free Done item holds no position" is tested inline twice in the client** (#41). `client/src/components/workflow/itemListOps.ts::drawnItem` and `itemWriteReconciliation.ts::freeItemOrder` each test it, both citing item-positioning §6. It's the client's half of Story 1's audit entry above. **Fix:** a `drawnHoldsNoPosition(item, placements)` in `itemListOps.ts`, used at both. **Phase 5.** **Level:** code. **Owner:** the Coder.

From Story 3's grooming (Nathan, 2026-12-14, Q25).

- **A change of tracking mode keeps a Free item's position.** It changes no scope, so it keeps the position, as a workphase change with no anchor does (wiki item-positioning §2.1). The wiki names no such write yet. **Fix:** the PO adds it to §2.1. **Phase 1.** **Level:** the wiki. **Owner:** the PO.

From Story 3's code quality audit (Nathan, 2026-12-17).

- **A cross-workflow reparent rebuilds the workflow order once per arriving descendant** (#26). `itemHierarchy.ts::arriveDetachedDescendants` calls `itemPositionScope.ts::appendToWorkflowOrder` for each Free descendant it moves: an ancestor walk and two full scans each, inside the transaction. `server/src/db/deepSeed.ts` does the same, dev-only. **Fix:** build the order's scope once, and place each row against it, each arriving row joining the scope before the next is placed. D16 places through it too. **Phase 3.** **Level:** code. **Owner:** the Coder.
- **"Place by side, or else append" is written in the create and in the project position** (#29). `itemCreate.ts::createPosition` and `projectPosition.ts::resolveProjectPosition` each choose between `resolvePositionByAnchorAndSide` and an append. `createPosition` also reaches one scope two ways: `createScope(false, …)` for a side, and `appendToWorkflowOrder` for an append. `applyHierarchyRequest`'s two appends stay as they are (Story 3's Triage). **Fix:** a table-generic `resolvePlacedPosition(table, scope, tx, placement, reindexed)` in `positionResolver.ts`, which both call. **Phase 3.** **Level:** code. **Owner:** the Coder.
- **The item and project move parsers run the same steps, built slightly differently** (#31). Smaller than when it was routed: `schemas/items.ts::parseHierarchyShape`, `schemas/projects.ts::parseProjectMove` and `placementFields.ts::parsePlacement` each already test `anchorWithoutSide` and return `ANCHOR_WITHOUT_SIDE_ERROR`. What's left are the differences: an array guard in the project's, and a closing aggregate parse in the item's. **Fix:** an `anchorWithoutSideError(fields)` the three return, and a shared move-parse step if the field list above makes one natural. **Phase 3.** **Level:** code. **Owner:** the Coder.

From Story 4's close (Nathan, 2026-12-21, [Story 4's close](../../archive/story-4-close.md), Triage). The Auditor found three tests that may not prove what they say, each checked at `2726daac`. No plan covers their code, so this story's coverage review takes them up by name.

- **`server/tests/routes/items.test.ts:527-532`,** "returns 400 when moving to a non-existent workphaseId". Its project has no workflow, so the 400 may come from the no-workflow refusal and not the unknown id. It carries no case ID.
- **DRAG-6.36, `tests/ui/stub-checkbox-writes.spec.ts:145`.** Its frame recorder checks only that it found S's row in some frame (`seen > 0`), so a frame without the row passes "S is never drawn checked". DRAG-3.46's recorder checks `seen === frames`.
- **`client/src/lib/hierarchy.test.ts:258`,** titled with TREE-4.12. It checks that the nodes and moves it's given aren't changed, and that a node that's gone is skipped. Whether the second half is TREE-4.12's, a drawn move that keeps the client's positions, is open.

**Fix:** the QA Engineer names the three in the coverage review's brief. The Test Reviewer judges each one, and a test it finds short goes to this story's Triage. **Phase 7.** **Level:** tests. **Owner:** the QA Engineer.

## Approach and phases

### Phase 0 — Decisions

D1–D8 are ruled by Nathan, 2026-12-21. They answer Q15 and Q21, and what G13 and G21 leave to this story. D2 and D3 are Story 5.1's to build, and its plan carries them. They stay here, where they were ruled, since D1 and D4 refer to them. D9–D16 are the Architect's, approved by Nathan as written, 2026-12-21.

- **D1. A create that names no tracking saves the item as Workflow** (Q21). It holds for the API, the MCP tools and the board alike. Every existing caller keeps today's behavior, and every existing item starts as Workflow, which is how each behaves today: an Attached item and an item whose workflow has no workphase behave as Quick whatever they're saved as (G10, G21). A child created Attached is saved as Workflow too, so detaching it gives a Workflow Card, as today.
- **D2. A drop keeps the item's saved tracking, except on a workphase column after the first, which makes it Workflow** (Q15, with Nathan's 2026-11-29 rule for a Stub dragged out). *Built by Story 5.1.* It holds for every drag, a Free Card's and a Stub's:
  - **the first workphase's column, Backlog and Done** can each hold a Quick or a Workflow item, so a drop there keeps the saved tracking. That's where a Stub saved as Quick lands as a Quick Card;
  - **a drop onto a Card** attaches the item, which then behaves as Quick whatever it's saved as (G10), so it keeps the saved tracking too;
  - **a workphase column after the first** holds only Workflow items, so a Quick item dropped there becomes Workflow, in that column's workphase.

  So a Free Quick Card can be dropped on any column. **While it's dragged, the item is drawn as it will land:** as a Card with its checkbox over a place where it stays Quick, and as one without over a column that makes it Workflow.
- **D3. Every Quick Card has a checkbox,** whether it's Backlog, Active or Done (G13). *Built by Story 5.1.* Checking it sets Done. Unchecking it sets Active, which shows the Card in the first workphase's column, at the end of the workflow's order (Q25). A Workflow Card has no checkbox.
- **D4. A Quick Item is created from two forms** (Q21): the add form of the column holding the first workphase, and the Sheet's add-child form. Each gets a Quick option, off by default (D1). A child created Attached behaves as Quick until it's detached (G10), so the add-child form's option sets the tracking it keeps when it's dragged out (D2).
- **D5. A Free item's tracking is changed in its Sheet, by a Tracking control** (Q21, Q17). It's the only way from Workflow to Quick. A drop also makes a Quick item Workflow (D2). The Sheet is a working placeholder until the Work Item Detail & Chat UI epic designs it, and the control is part of that placeholder.
- **D6. A board whose workflow has no workphase shows its Active items in Unsorted,** in a group of their own, and they raise its needs-attention flag (G13; wiki item-status's second Open question). Each behaves as Quick there, whatever it's saved as (G21). Unsorted holds what a board can't place in a column, and they can be dragged out of it to Backlog or Done. Today the board response lists them and the board draws them nowhere (Inbound, from Story 1's Triage).
- **D7. A workflow that gains its first workphase files no item into it** (G21's recovery). Its Active items saved as Workflow are tracked by Workflow again, with no workphase, so they're in Unsorted's Unknown workphase group until they're filed. That's how wiki item-attachment §9 treats an Active item reparented into a workflow. Its Active items saved as Quick show in the new workphase's column (G13).
- **D8. A project that comes to use a workflow, having used none, places its Free Backlog and Active items that hold no position at the end of the workflow's order, oldest first** (G21's recovery; Inbound, from Story 1's Triage, "A Free item of a project that gains a workflow holds no position"). Oldest first is by `createdAt`, then `id`, as Story 1's D3 placed items at the upgrade. The end of the order is where an item reparented into a workflow goes (wiki item-attachment §9). It holds for the project's descendants that come to use the workflow with it.
  - **Only the API and the MCP tools make such items.** The UI creates an item only on a board, from a column's add form or the Sheet's add-child form, and a project that uses no workflow has no board. Nor does the UI move an item into such a project: the Sheet's parent picker lists the item's own project. The UI can still bring a project into a workflow, through a workflow's setup or a project move in the sidebar.
  - So Nathan took the easiest answer, and [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md) revisits it, in its entry 2.
  - **Ruled, 2026-12-21 (Nathan): one order across the project and its descendants.** The project's items and those of the descendants that come to use the workflow with it are placed together, oldest first, not one project after another. It's the PO's reading, as item-positioning §7.3 is written.
- **D9. One stored field, `items.tracking_mode`, and two migrations.** *The Architect's.*
  - **The field:** text, not null, `quick` or `workflow`, default `workflow` (D1). The values and the default are a tuple in `server/src/domain/`, beside `itemStatus.ts`'s. The tracking in effect isn't stored: every read works it out from the saved choice, the attachment and the workflow (D11).
  - **The column's migration** is generated (`server/src/db/AGENTS.md`). A not-null column with a default gives every existing row `workflow`, which is D1's backfill, so nothing is appended to it.
  - **The clear's data migration** is a custom one after it (Inbound, "The clear on the way out"). Every Free item whose project uses no workflow, its own or an ancestor's, or that has no project, loses its workphase and its position. That's what wiki item-attachment §2a and §9 and the create rule say such an item holds. A workflow is inherited, so the query walks the project tree.
    - It also clears what a project's own move left, when the project came to use no workflow. Nothing clears that afterward: a project's change of workflow is Cross-Project Item Moves'.
    - **Before it runs on Nathan's database,** the Coder runs it on a copy and reports the rows it changes. The dev backend applies a new migration on its first save, so it's stopped first.
- **D10. The contract carries the saved choice, and no effective tracking.** *The Architect's.*
  - `trackingMode`, `quick` or `workflow`, is on every item read and write response, nested rows included. It's optional on `POST /items`, `PUT /items/:id` and `PATCH /items/:id/move`. The MCP tools' `create_item`, `update_item` and `move_item` take `tracking_mode`, and their descriptions say what it does.
  - **No read-only effective tracking field** beside `effectiveStatus`. A reader that needs it has what it takes: the item's attachment and its project's workflow. `effectiveStatus` was added for an Inbox that filters by it (Story 1's D5), and nothing filters by tracking. Adding it later is one more read-only field, with no data change.
  - **So STAT-2.2 names the saved choice** (Inbound). An Attached item saved as Workflow reads `workflow`, though it behaves as Quick.
  - The generated client types, the compatibility fixtures and snapshots, and `requestEnforcement.test.ts`'s list follow (`server/AGENTS.md`).
- **D11. What a write does with tracking.** *The Architect's,* for the PO to write as rules in Phase 1.
  - **The choice a write leaves** is the one it names. Otherwise it's Workflow when the write names a workphase for an item that ends Free, since only a Workflow item holds one, as naming a workphase makes a Free item Active (G14). Otherwise it's the saved choice, or D1's for a create.
    - **Why a named workphase decides:** a drop on a workphase column after the first then makes a Quick item Workflow just by naming the column's workphase, which every drop on a workphase column names today (D2). An MCP move that names one does the same. The alternative, a 400 unless the write also names `workflow`, would make every drop of a Quick Card name its tracking.
  - **Refused with a 400:**
    - `quick` with a named workphase, since the two contradict each other (G22);
    - `workflow` when the item's project, after the write, uses no workflow with a workphase (Q17). D1's default isn't a choice the write makes, so a create that names none there is saved as Workflow, and behaves as Quick (G21).
  - **An Attached item's choice can be set,** by a create (D4's add-child option) or a write, and is stored as sent. It behaves as Quick while Attached (G10), and its choice applies once it's detached. An API write may set an Attached item's own status the same way (wiki item-status §4.6).
  - **The tracking in effect** (wiki item-status §2.3, rewritten): an Attached item is tracked by Quick. A Free item is tracked by its saved choice, except by Quick when its project uses no workflow with a workphase, or it has no project (G21).
  - **Filing** (wiki item-status §4.3, item-attachment §2a):
    - a Free Active item tracked by Quick holds no workphase;
    - one tracked by Workflow is filed as today: entering Active, or detached, with no workphase named, it takes the one its nearest Free ancestor was shown in, or the first;
    - a write that makes an Active item Quick clears its workphase, and one that makes it Workflow files it in the first workphase, unless the write names one (Q17).
  - **Position:** a change of tracking keeps it (Q25).
  - **Activity:** a change of the saved choice records an entry that names the choice it left and the one it entered, as a change of status does (wiki item-status §7.1). A create records none for the choice it starts with.
    - **The order, confirmed by Nathan, 2026-12-21:** one write's entries go Tracking, then status, then workphase (the PO's wording, item-status §7.1). Insert order alone holds it. A write's entries go in in its own transaction (`itemWriteRecords.ts::logHierarchyWrite`), and `GET /items/:id` reads them by `createdAt`, then `rowid`, so the Tracking entry is logged before the status entry. No logic is added to order separate writes' entries, which read by `createdAt` as they do today.
- **D12. One module holds the write rules, and the groundwork comes first.** *The Architect's.* Four of the Inbound deferrals ask for the same thing in different places: one home for each rule a create and a move share.
  - **`server/src/lib/itemWriteRules.ts`** (Story 2's #31) takes the shared rules from `itemHierarchy.ts` (`namedWorkphaseRefusal`, `firstWorkphaseFor`, `completedAtFor`, `placementRefusal`), with one `workphaseFor` that a create and a move both call. D11's rules join it in Phase 4: the tracking in effect, the choice a write leaves, and its refusals. `itemCreate.ts` then imports the rules, not the move primitive, and its header can say so again.
  - **One field list** in `schemas/items.ts` (Story 1's audit), so `trackingMode` is added in one place.
  - **One rule for an item that holds no place** (Story 1's audit): `itemPositionScope.ts::classifyPositionScope`, read by a create and a write alike, built with the clear (Phase 4). The client's half is Story 2's #41 (Phase 5).
  - **The client mirrors the tracking in effect** in `client/src/lib/tracking.ts`, as it does the effective status (`client/src/lib/effectiveStatus.ts`).
  - **Phase 3 changes no behavior,** except #28's create inside its transaction, so the gate shows the move kept every answer. Phase 4 then changes each rule in its one place.
- **D13. Where the board shows an Active Quick item.** *The Architect's.*
  - **The server** places a Free Active item by its tracking in effect (`boardContents.ts::partitionActiveItems`):
    - **tracked by Quick,** it goes where the first workphase's items go: the sub-row of the column covering it, or `unsorted.uncovered`'s row for it when no column does (G13);
    - **in a workflow with no workphase,** it goes in a new list, `unsorted.noWorkphaseItems` (D6);
    - **`unsorted.invalidItems`** holds only items tracked by Workflow;
    - **`needsAttention`** counts all three lists, so D6's group raises it. Today an empty workflow's items don't.
  - **The client** reads it the same way, through one selector (`itemListOps.ts::selectBoardItems`): a Free Active item tracked by Quick counts as in the first workphase, and isn't in the Unknown-workphase list. D6's group is a new list in `UnsortedBucket.tsx`, drag-source only like the rest of Unsorted (wiki boards-columns-unsorted §10), and the needs-attention badge reads it.
  - **The drag reads it too.** A Quick Card counts, for a drop's resolution, as in the first workphase, as a Stub counts as in the workphase its Card is shown in (wiki board-drag-interaction §8). It's what `itemListOps.ts::drawnWorkphaseId` gives a drag. D14 says what that does to a drop.
  - **The group's heading** is the PO's (Phase 1).
- **D14. What a drag does to a Quick Card before Story 5.1.** *The Architect's.* It answers the Open question the split raised.
  - **Corrected, 2026-12-21 (approved by Nathan): two drops, not three.** It supersedes the drop at the end of the column below, and the cost that "What it costs" names.
    - **A drop at the end of the column names no workphase.** A Quick Card always holds a position, so a drop in the bottom band, or beside the last Card, is placed by an anchor. Under D13 the drag reads the Card as in the first workphase, so the drop is a position-only reorder, as the wiki says (board-drag-interaction §5, item-positioning §4).
    - **The append that names the column's workphase** (`dragRequest.ts::requestFor`) is the fallback for an item that holds no position, and for a Stub's detach (`placement.ts::noAnchorSlot`). It isn't a drop at the end of the column.
    - **So the interim is two drops into the first column:** one from Backlog or Done, and a Stub's detach.
    - **Its cost:** until Story 5.1, a Quick item dragged into the first column from Backlog or Done, or a Quick Stub detached into it, becomes Workflow, until it's changed back in its Sheet.
  - **This story changes no drop's request** (`dragRequest.ts::toRequest`). Under D13, a Quick Card set back where it was, or reordered by an anchor among the first column's Cards, sends what a Workflow Card there sends: no workphase. So it stays Quick.
  - **A drop that names a workphase makes it Workflow** (D11):
    - on another column, as D2 rules;
    - and, until Story 5.1, three drops into the first column: one at the end of the column, one from Backlog or Done, and a Stub's detach. Each names the column's workphase today (`dragRequest.ts::requestFor`).

    A drop on Backlog or Done names only a status, so the item stays Quick.
  - **Story 5.1** makes those first-column drops keep the saved choice (D2), and draws the dragged item as it will land.
  - **Why:** this story has no checkbox, so a Quick Card and a Workflow Card look the same on the board, and the interim shows only in the Sheet's Tracking control. Building D2's first-column drops here would move most of Story 5.1's drag work into this story, against the split's reason.
  - **What it costs:** until Story 5.1, a Quick Card created on the board (D4) and dropped at the end of its own column becomes Workflow, until it's changed back in its Sheet.
- **D15. The create forms and the Sheet's control.** *The Architect's.*
  - **The column holding the first workphase:** its add form's Quick option (D4) sends `{status: 'active', trackingMode: 'quick'}`, with no workphase, since D11 refuses `quick` with one. The item takes the end of the workflow's order, as any create does, and shows in that column (D13). A column that doesn't cover the first workphase has no Quick option, and nor does any column when no column covers it.
  - **The Sheet's add-child form:** its Quick option adds `trackingMode: 'quick'` to the create it sends (`item-detail/ChildrenSection.tsx`).
  - **The Sheet's Tracking control** (D5), shown for a Free item, sends a `PUT /items/:id` naming `trackingMode`, as the Sheet's attach does.
    - The answer is folded in as the Sheet's answers are (`useItemManagement.ts::foldSheetAnswer`), so the Card moves to where its new tracking shows it.
    - A refusal shows the API's message, as the parent picker's does (wiki item-sheet).
  - The PO writes each as a rule or as part of the Sheet's working placeholder (Phase 1).
- **D16. D8's placement, in the write that brings a project into a workflow.** *The Architect's.*
  - **The writes:** a project's reparent (`PUT /projects/:id` naming `parentId`, and `PATCH /projects/:id/move`), and a workflow's create for a project (`POST /workflows`). Phase 4 checks the routes for any other write that changes which workflow a project uses.
  - **In its transaction,** each finds the projects that come to use a workflow having used none: the project, and its descendants that inherit through it, stopping at one with its own workflow. Each one's Free Backlog and Active items that hold no position are appended in D8's order, one order across all of them (D8's ruling).
  - **The append** is Story 3's #26 fix: the order is built once, and each arriving row is placed against it and joins it before the next. `arriveDetachedDescendants` and `deepSeed.ts` use it too.
  - **A project that goes from one workflow to another** is left as it is today, for Cross-Project Item Moves (D8).
  - **What the board sees:** the items reach a board on its next read. A project write's response carries the projects' reindex, not the items'. Phase 4 checks whether the board reads again after a project write that changes a workflow, and a gap goes to Triage.

### Phase 1 — The wiki *(PO)*

The PO writes D1, D4–D8, D11, D13 and D15 in as `**Planned:**` passages, and fills in Scope's wiki passages. D2 and D3 are Story 5.1's, so they wait for its plan. Nothing in the code changes.

- **wiki item-status:** the stored choice and the tracking in effect (§2.2, §2.3), changing tracking (Q17, D11), the field and its refusals (§3), filing by tracking (§4.1–§4.5), the entry a change records (§7.1), and the second Open question, answered by D6.
- **wiki item-attachment:** §2, §2a, and §14's add-child option (D4). §9's Planned passages stand as written.
- **wiki item-positioning:** §2.1's change of tracking (Inbound, from Story 3's grooming) and §7.3's D8.
- **wiki boards-columns-unsorted:** §3 (D13), §8 (D7), §10 (D6, D13), and its Open question on a Quick item with no workphase.
- **wiki board-drag-interaction:** a Quick Card counts as in the first workphase for a drop's resolution (D13). D14's interim isn't a rule: Story 5.1's D2 is.
- **wiki item-sheet:** the Tracking control and the add-child option (D15).
- **For the PO:** D6's group's heading, and the wording of D11's activity entry.

**Stop:** Nathan reviews the passages.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes `Planned` cases for Phase 1's passages, and fills in Scope's cases.

- **STAT-2.2,** naming each value as the saved choice (Inbound, D10).
- **The stored choice:**
  - D1's default on a create, through the API and the MCP tools;
  - each of D11's refusals;
  - a change of tracking, with its filing and its position kept (D11, Q25);
  - an attach and detach that keep the choice, with the choice set while Attached (Q17, D11);
  - Quick behavior in an empty workflow with each saved choice;
  - D7, and D8's placement with its order.
- **The clear** (Inbound): ATT-5.16, TC-7.21's third clause, and ATT-7.9's last clause with its Backlog and Done variants.
- **The board:**
  - a Quick Card in the first workphase's column, in a merged and an expanded column, and in Unsorted's row when no column covers the first workphase (D13);
  - D6's group, its needs-attention flag, and a drag out of it to Backlog or Done;
  - the drops whose outcome D2 settles in both stories: a Quick Card reordered in its column or dropped on Backlog or Done stays Quick, and one dropped on a later column becomes Workflow. The first-column drops D14 leaves for Story 5.1 get their cases there.
- **The forms and the control** (D15).

**Stop:** Nathan reviews the cases.

### Phase 3 — Groundwork *(Coder)*

The Inbound deferrals that change no behavior, so existing tests stay green unchanged. #28's change is the one exception, and it only closes a race.

- **One field list** in `schemas/items.ts` that the routes and the MCP tools read (Story 1's audit).
- **`itemWriteRules.ts`** with the shared rules and one `workphaseFor` (Story 2's #31, D12).
- **`heldWorkphaseId(item)`** beside `isAttachedChild`, and `not(attachedChildSql)` at the two filters (Story 2's #33).
- **A create's default workphase, re-derived inside its transaction** (Story 2's #28).
- **`positionResolver.ts::resolvePlacedPosition`,** called by `createPosition` and `resolveProjectPosition` (Story 3's #29).
- **What's left of the move parsers' differences** (Story 3's #31).
- **The order built once for arriving rows,** in `arriveDetachedDescendants` and `deepSeed.ts` (Story 3's #26).

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 4 — Tracking on the server *(Coder)*

- **D9's column and its two migrations.** The dev backend is stopped first. The clear's migration runs on a copy of Nathan's database before his own, and the rows it changes go in the return.
- **D10's contract:** the schemas, `npm run contracts:generate`, the compatibility fixtures and the MCP tools.
- **D11's rules,** in `itemWriteRules.ts`, applied by the create and by the hierarchy-write primitive.
- **The clear** (Inbound), with the one rule for an item that holds no place (Story 1's audit). ATT-7.9's skipped Vitest test comes back unskipped, with its Backlog and Done variants.
- **D13's server half,** in `boardContents.ts` and `schemas/boards.ts`.
- **D16's placement** in the project and workflow writes, and the check of what the board reads after one.
- **Vitest and route tests:** each of D11's rules and refusals, the round trip through attach and detach, the clear, D7, D8's order, D13's lists, and the MCP tools' new field.

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 5 — Tracking on the board *(Coder)*

- **`client/src/lib/tracking.ts`,** the tracking in effect (D12).
- **D13's client half:** the selector, the Unknown-workphase list, D6's group and the badge, and `drawnWorkphaseId` for a Quick Card.
- **D15:** the column's Quick option, the add-child form's, and the Sheet's Tracking control.
- **`drawnHoldsNoPosition`** (Story 2's #41).
- **Vitest:** a Quick Card's place in each kind of column and in Unsorted, D6's group, a Quick Card picked up and set back sending nothing, each form's request, and the control's write and refusal.

**Stop:** the gate, the E2E run the stop takes, review and commit. A drag spec that fails once Quick items are placed goes to Nathan, and the test isn't changed to make it pass.

### Phase 6 — Handoff and verification *(Coder, PO, Test Planner, QA Engineer)*

Steps 1–5 of `.claude/guides/story-done-checklist.md`.
- **The Coder** writes the living-docs handoff.
- **The PO** clears the built passages' markers, item-attachment §9's and item-positioning §7.3's included.
- **The Test Planner** applies the handoff, and sets the Planned cases `Open`.
- **The QA Engineer** writes the Playwright tests for Phase 2's cases, API and board, and unskips TC-7.21's test.

Then the coverage review.

### Phase 7 — Close

Triage, the coverage review, the story's audit and its fix batches, and Nathan's sign-off (the checklist's steps 6–8). The coverage review's brief names the three tests from Story 4's close (Inbound). Every Inbound deferral is done, or re-routed to a destination that names it.

## Code map

| Symbol | Carries |
|---|---|
| `server/src/lib/itemWriteRules.ts` | D12: the rules a create and a move share. `statusFor` (naming a workphase makes a Free item Active), `workphaseFor` (an item that ends Attached, not Active or saved as Quick holds none, and a named one is the write's word), `firstWorkphaseFor`, `completedAtFor`, `namedWorkphaseRefusal` (with `quick` and a workphase, D11), `placementRefusal` (Story 2's #31) |
| `server/src/lib/itemWriteRules.ts::trackingInEffect`, `trackingModeFor`, `trackingRefusal` | D11: the tracking in effect, the choice a write leaves, and the refusal of `workflow` where no workflow with a workphase can track the item. `trackingInEffect` is read by `boardContents.ts::partitionActiveItems` |
| `server/src/domain/itemStatus.ts::trackingModes`, `defaultTrackingMode`; `server/src/db/schema.ts` `items.trackingMode` | D9's column and its values. `drizzle/0014_item_tracking_mode.sql` adds it, and `0015_free_items_outside_workflows_hold_no_place.sql` is the clear's data migration |
| `server/src/schemas/items.ts::trackingModeSchema`, `oneOfField` | D10's field and its message, shared with `itemStatusSchema`, registered as the contract's `TrackingMode` (`schemas/contract/items.ts`), which the client's `types.ts::TrackingMode` and `Item.trackingMode` read; `trackingMode` joins `hierarchyValueFields`, `itemCreateSchema`, `itemUpdateSchema` and `itemSchema`. `mcpTools.ts` takes it as `tracking_mode` on `create_item`, `update_item` and `move_item` |
| `server/src/lib/itemHierarchy.ts::applyHierarchyRequest` | The clear: its position reads `itemPositionScope.ts::classifyPositionScope`, so an item that ends in no order holds no position, as a create's does. A change of tracking keeps the position. `deriveResultingState` and `resultingWorkphaseId` apply D11's filing |
| `server/src/lib/itemHierarchy.ts::settleDetachedDescendants` | Was `arriveDetachedDescendants`: a moved subtree's Free descendants leave a workflow's workphases and, in a project that uses no workflow, hold no position (the clear); in one that uses a workflow they append |
| `server/src/lib/itemWriteRecords.ts::logHierarchyWrite` | D11's `tracking_change` entry, logged before the status and workphase entries |
| `server/src/lib/boardContents.ts::partitionActiveItems` | D13's server half: a Quick item under the first workphase, `noWorkphase` for a workflow with none, `invalid` for Workflow items alone. `schemas/boards.ts::boardUnsortedSchema` gains `noWorkphaseItems` |
| `server/src/lib/projectWorkflowArrival.ts::placeItemsArrivingInWorkflow` | D16: called by `routes/projects.ts`' PUT and move and `routes/workflows.ts`' POST, with the workflow the project used before the write. Reads `workflowItems.ts::projectsInheritingFrom` |
| `server/src/schemas/items.ts::hierarchyValueFields` | D12's one field list: the move's intent and its refusal's message, `editHierarchyFields` (the PUT's), `toHierarchyRequest`, and `mcpTools.ts::hierarchyValuesOf` for `create_item` and `update_item` (Story 1's audit) |
| `server/src/lib/attachedChild.ts::heldWorkphaseId`, `isFreeActive` | The workphase a row holds, none unless it's Free, Active and saved as Workflow, read by `itemHierarchy.ts`'s three sites; `not(attachedChildSql)` at its two Free-descendant filters (Story 2's #33) |
| `server/src/lib/itemCreate.ts::resolveCreatePlacement` | A create's workphase, read inside its transaction (Story 2's #28), with its position |
| `server/src/lib/positionResolver.ts::resolvePlacedPosition` | A placement by side, or else the append: `resolveCreatePlacement` and `projectPosition.ts::resolveProjectPosition` (Story 3's #29) |
| `server/src/schemas/placementFields.ts::anchorWithoutSideError` | The anchor-without-side refusal the three placement parses return (Story 3's #31) |
| `server/src/lib/itemPositionScope.ts::workflowOrderAppender` | The workflow order's projects looked up once for rows appended one after another: `itemHierarchy.ts::settleDetachedDescendants`, `projectWorkflowArrival.ts::placeItemsArrivingInWorkflow` (D16) and `deepSeed.ts` (Story 3's #26) |
| `client/src/lib/tracking.ts::trackingInEffect` | D12: the client's copy of the tracking in effect, read by `itemListOps.ts::renderedWorkphaseId` |
| `client/src/components/workflow/itemListOps.ts::renderedWorkphaseId`, `drawnWorkphaseId` | D13's client half: an item tracked by Quick is drawn under the first workphase (`firstWorkphaseId`, null for a workflow with none), so the selectors list it there and a drag counts it as there, its Stubs' detach included (`dragPickup.ts::dragStartFor`). So a Quick Card set back or reordered in that column names no workphase (D14). `BoardView.tsx` passes the first workphase to `useItemManagement` and `useBoardDnd` |
| `client/src/components/workflow/itemListOps.ts::getNoWorkphaseItemsFrom`, `listHolds`' `workflowWithout` | D6's list: a workflow with no workphase's Free Active items, drawn by `UnsortedBucket.tsx` under "Active (no workphases)", and counted by the badge (`useItemManagement.ts::hasNoWorkphaseItems`, `BoardView.tsx`'s `needsAttention`) |
| `client/src/components/workflow/itemWriteReconciliation.ts::withPlacedFields` | An older answer leaves the tracking a later-sent write set, with its status and workphase, since the tracking decides the list an item is drawn in |
| `client/src/components/workflow/itemListOps.ts::drawnHoldsNoPosition` | "A Free Done item holds no position", read by `drawnItem` and `itemWriteReconciliation.ts::freeItemOrder` (Story 2's #41) |
| `client/src/components/BoardColumn.tsx`'s `offerQuick`, `InlineItemForm.tsx`'s `offerQuick`, `useItemManagement.ts::handleCreateItem` | D15: the first workphase's column offers Quick, and its create sends `status: active` and `trackingMode: quick` with no workphase |
| `client/src/components/item-detail/ChildrenSection.tsx::handleCreate` | D15: the add-child form's Quick option adds `trackingMode: quick` |
| `client/src/components/item-detail/TrackingSection.tsx` | D15: the Sheet's Tracking control, shown by `ItemDetailPanel.tsx` for a Free item (`isStub`), writing `trackingMode` alone and showing a refusal's message |
| `client/src/components/item-detail/DetailSection.tsx::CheckboxField` | The labelled checkbox the Quick option and the Sheet's Attached checkbox share |

## Results

- **Phase 3, Groundwork (Coder, 2026-12-21):** the seven groundwork items are built, and no answer changes except #28's.
  - **Trees:** start `dcad247a` (HEAD `c18f3bee`); the code's end tree is `ee56df41`, which holds this doc's Code map rows and Triage entries but not these Results or the Review log.
  - **Files:** `server/src/lib/itemWriteRules.ts` (new), `itemHierarchy.ts`, `itemCreate.ts`, `attachedChild.ts`, `itemPositionScope.ts`, `positionResolver.ts`, `projectPosition.ts` and `mcpTools.ts`; `server/src/routes/items.ts`; `server/src/schemas/items.ts`, `placementFields.ts` and `projects.ts`; `server/src/db/deepSeed.ts`; and root `AGENTS.md`'s "One hierarchy-write primitive" (see the handoff).
  - **No test changed,** and no test was added: every item is a move of existing behavior, held by the existing suites.
  - **`npm run check`:** exit 0 on `ee56df41`. Server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed, and `check:docs` 656 files with 0 hits. The first run failed on one `check:docs` hit, a wiki citation split across a comment's lines, which was fixed.
  - **The E2E area run** (`npm run test:e2e:area -- STAT ATT TC TREE`): exit 0. Smoke, then 63 spec files: 449 passed, 10 skipped, none failed or flaky, in about 295 s.
- **Phase 4, Tracking on the server (Coder, 2026-12-21):** D9–D11, the clear, D13's server half and D16 are built.
  - **Trees:** start `5d9c476b` (HEAD `746eb459`); the code's end tree is `43055276`, which holds this doc's Code map, Triage, handoff and Review log entries but not these Results.
  - **The migrations:** 0014 adds `tracking_mode`, and 0015 clears the Free rows no workflow orders. Rehearsed on a copy of Nathan's database (93 items, 14 migrations applied): both applied, and **0 rows changed**. Every row reads `workflow`. Nathan's own database is untouched, still at 14.
  - **Files:**
    - **New:** `server/src/lib/projectWorkflowArrival.ts`, `server/drizzle/0014_item_tracking_mode.sql` and `0015_free_items_outside_workflows_hold_no_place.sql`, with their snapshots, and `server/tests/routes/items.tracking.test.ts`.
    - **Server:** `domain/itemStatus.ts` and `hierarchyRequest.ts`; `db/schema.ts`; `lib/itemWriteRules.ts`, `itemHierarchy.ts`, `itemCreate.ts`, `itemWriteRecords.ts`, `attachedChild.ts`, `boardContents.ts`, `columnRanges.ts`, `workflowItems.ts` and `mcpTools.ts`; `routes/items.ts`, `projects.ts` and `workflows.ts`; `schemas/items.ts`, `boards.ts` and `contract/items.ts`; and the generated `contracts/openapi.json`.
    - **Client:** the generated `api/generated.ts`, `types.ts` (`TrackingMode`, `Item.trackingMode`, `noWorkphaseItems`), `components/workflow/useBoardLoad.ts`, and `test/itemFixture.ts`.
  - **Tests:** 41 new server tests and one client test. The server's name their cases, across `items.tracking.test.ts`, `boards.test.ts`, `projects.test.ts`, `items.crossProject.test.ts`, `items.workphase.test.ts` and `statusMigration.test.ts`, except the migration's and one arrival test, and the client's is `useBoardLoad.test.ts`'s. ATT-7.9's test is unskipped. The changed tests are in the handoff. Three parts of the code were broken in turn (the clear, D13's filing of a Quick item, D16's placement), and the tests failed for each.
  - **`npm run check`:** exit 0 on `43055276`. Server 1709 passed, with none skipped; client 1256 passed; scripts 409 passed; and `check:docs` 658 files with 0 hits. Two earlier runs failed: once at the client's typecheck, and once on one `check:docs` hit (Review log).
  - **The E2E area run** (`npm run test:e2e:area -- STAT ATT TC BCU TREE`): exit 0. Smoke, then 69 spec files: 487 passed, 10 skipped, none failed or flaky, in about 315 s.
- **Phase 5, Tracking on the board (Coder, 2026-12-22):** D12's client copy, D13's and D6's client half, D15 and #41 are built.
  - **Trees:** start `457fb1be` (HEAD `9679af54`); the gate and the E2E run ran on `d98cb13e`, which holds this doc's Code map, Triage, handoff and Review log entries but not these Results. No code changed after it.
  - **Files:**
    - **New:** `client/src/lib/tracking.ts` and `tracking.test.ts`, and `components/item-detail/TrackingSection.tsx`.
    - **The board:** `components/workflow/itemListOps.ts`, `itemWriteReconciliation.ts`, `dragPickup.ts`, `useBoardDnd.ts` and `useItemManagement.ts`; `components/BoardView.tsx`, `BoardColumn.tsx`, `InlineItemForm.tsx` and `UnsortedBucket.tsx`.
    - **The Sheet:** `components/ItemDetailPanel.tsx`, and `item-detail/ChildrenSection.tsx`, `DetailSection.tsx` and `ParentSection.tsx`.
    - **Types:** `api/transportTypes.ts`.
    - **Notes:** `client/src/AGENTS.md`'s Writes bullet and `components/workflow/AGENTS.md`.
  - **Tests:** 33 new client tests. The ID-bearing ones carry the client half of BCU-1.13, TC-4.6, BCU-5.17, BCU-5.18, DRAG-3.47–3.50, DRAG-5.25, ATT-10.13–10.15 and STAT-11.6–11.8 (Triage), across `itemListOps.test.ts`, `placement.test.ts`, `useItemManagement.test.ts`, `BoardColumn.test.tsx`, `ItemDetailPanel.test.tsx` and `UnsortedBucket.test.tsx`. The rest, in `tracking.test.ts`, `itemListOps.test.ts` and `itemWriteReconciliation.test.ts`, name no case. The existing tests' changes are mechanical (the handoff). Three parts of the code were broken in turn (the Quick placement in `renderedWorkphaseId`, the `workflowWithout` rule, and each half of the fold's tracking), and the tests failed for each, with no existing test failing.
  - **`npm run check`:** exit 0 on `d98cb13e`. Server 1709 passed, client 1289 passed, scripts 409 passed, and `check:docs` 661 files with 0 hits. A first run went through a sleep of the machine, and two server contract tests failed after running for hours; it was stopped and run again.
  - **The E2E area run** (`npm run test:e2e:area -- DRAG BCU STAT ATT TC`): exit 0. Smoke, then 65 spec files: 578 passed, 21 skipped, none failed or flaky, in about 407 s. No drag spec failed once Quick items were placed.

## Review log

- **Phase 3 (Coder):**
  - **`/code-review` at medium,** on `62facc48`: no bugs, three nits.
    - The comment on `hierarchyValueFields` said the MCP tools' adapters read it, and `move_item`'s doesn't: narrowed to `create_item` and `update_item`.
    - `applyHierarchyRequest`'s two appends still choose side or append by hand: left, as Story 3's Triage keeps them (Triage).
    - `workflowOrderAppender` fixes the order's projects when it's made: left, since its comment says they're looked up once, and both callers write no project in between.
  - **The fresh Code Reviewer,** on `dcad247a` to `b0d0cbec`: two Fix and two Consider, all taken.
    - Fix: two comments in `routes/items.ts`'s create still said `resolveCreate` settles the workphase.
    - Consider: `positionResolver.ts`'s header split a sentence with the new entry, and `editHierarchyFields`' comment said "nothing else" where it returns all four fields.
  - **The confirming pass,** on `b0d0cbec` to `a0d9ea02`: all four fixed, nothing new.
- **Phase 4 (Coder):**
  - **`/code-review` at medium,** on `f25a2f58`: two important, one pre-existing and three nits.
    - Important: a project that leaves every workflow keeps its items' positions, so they aren't appended when it arrives in one again, and 0015's header said every write leaves such an item holding none. The header now names the item writes, and the project's move and the workflow's delete it clears after. The rest is Cross-Project Item Moves' (Triage).
    - Important: `workflow` is refused where Workflow can't track the item, even for an item already saved as Workflow. Left: item-status §3.4 reads that way (Triage, for Nathan or the PO).
    - Pre-existing: rows stored before D16 aren't placed. Nathan's database holds none (Triage).
    - Nit, fixed: a Free Active Quick item made Workflow as it arrived in a workflow got no workphase, where §4.7 files it in the first. `resultingWorkphaseId` now files a change of tracking first, with a test.
    - Nit, fixed: `update_item`'s description didn't say a detached item saved as Quick holds no workphase.
    - Nit: a reindex D16's appends set off isn't disclosed. Left (Triage).
  - **The gate's first run** failed at the client's typecheck: the client's `Item` had no `trackingMode`. The contract registers `TrackingMode`, the client's `Item` carries it, and `makeItem` defaults it (Triage).
  - **The fresh Code Reviewer,** on `5d9c476b` to `73381279`: two Fix and five Consider.
    - Fix, taken: `itemWriteRecords.ts`' header said only an arrival in a workflow leaves a descendant's workphase entry, where a departure for none does too.
    - Fix, taken: `useBoardLoad.ts`' comment said the load collects every list, and it didn't collect `noWorkphaseItems`. It does now, with a test (Triage).
    - Consider, handed off: BCU-5.8's and BCU-5.9's titles (the handoff).
    - Consider, taken: `projectWorkflowArrival.ts`' header named its callers as a complete set, and TC-2.58's test sat in a group about position.
    - Consider, handed off: root `AGENTS.md`'s primitive, create and Data Model lines don't name the Tracking choice (the handoff, for the Architect).
    - Consider, left: some `toMatchObject` objects in the new tests spread a line per field, as the nearby tests do.
  - **The confirming pass,** on `73381279` to `ead2dd84`: every fix confirmed, and one new Fix, taken: a comment line in `makeItem`'s header began with three slashes. It repeats that the client's badge doesn't count `noWorkphaseItems` (`BoardView.tsx`), which Triage holds for Phase 5.
  - **The gate's second run** had one `check:docs` hit, a wiki citation split across a comment's lines in `client/src/types.ts`, which was fixed.
- **Phase 5 (Coder):**
  - **`/code-review` at medium,** on `efcba193`: two important.
    - Important, left: a Quick item dragged into the first column from Backlog, or a Quick Stub detached into it, names the workphase and is saved as Workflow. It's D14's interim, which Nathan approved, until Story 5.1.
    - Important, fixed: an older answer kept the status and workphase a later-sent write set, but took its own `trackingMode`, which now decides the list an item is drawn in. So a drag's late answer, after the Sheet's change to Quick, drew a Workflow item with no workphase in the Unknown-workphase list. `itemWriteReconciliation.ts::withPlacedFields` holds the tracking with the other two, and counts a change of tracking alone as a change, with two tests, each of which fails when its half of the fix is taken out.
  - **The fresh Code Reviewer,** on `457fb1be` to `cb939910`: one Fix and two Consider, all taken.
    - Fix: `BoardColumn.test.tsx`'s comment said the Quick option is offered by the column covering the first workphase "alone", where a merged column covering it offers it too.
    - Consider: `itemWriteReconciliation.test.ts`' describe title named the status and workphase, not the tracking its new tests check; and `client/src/AGENTS.md`'s Writes bullet named only the workphase the fold holds.
  - **The confirming pass,** on `cb939910` to `7fcbe9e7`: all three fixed, nothing new.

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-11-30:** three items from Story 1's Triage are in the Inbound of the roadmap's Story 5 entry: the clear on the way out of a workflow (with ATT-5.16), an Active item in a workflow with no workphase, and a Free item of a project that gains a workflow. Whoever writes this plan moves them in.
- **2026-12-21:** Phase 0's D1–D7 ruled by Nathan, at grooming. They answer Q15 (D2), Q21 (D1, D4, D5) and the PO's question on how items are filed when a workflow gains its first workphase (D7), which leave Open questions. D3 and D6 settle G13's checkbox and its presentation with no first workphase. The Stub rule's first-column landing is confirmed by D2.
- **2026-12-21:** D8 ruled by Nathan: the easiest placement for a project's items when it comes to use a workflow, since only the API and the MCP tools make the items it places. Cross-Project Item Moves revisits it. The same day Nathan split the story: D2 and D3, G13's checkbox and the 2026-11-29 Stub rule went to Story 5.1, numbered so the later stories keep theirs. The Goal and the wiki rulings carried here are narrowed to match, and an Open question asks what a drag does to a Quick Card between the two stories.
- **2026-12-21:** the plan written by the Architect. The Inbound deferrals moved in from the roadmap, each checked against the current code. D9–D16 are proposed, for Nathan's approval, and D14 answers the Open question on a drag before Story 5.1, which leaves Open questions. Phases 1–7 follow.
- **2026-12-21:** D9–D16 approved by Nathan as written. Phase 1, the wiki, is next, with the PO.
- **2026-12-21, Phase 1 (PO):** D1, D4–D8, D11, D13 and D15 are written into the wiki as Planned passages, in the sections Scope lists.
  - **The PO's two answers:**
    - **D6's group is headed "Active (no workphases)"** (boards-columns-unsorted §10). It names what the items are, and why no column holds them.
    - **D11's entry reads `Tracking changed from Workflow to Quick`** (item-status §7.1). It uses §2.2's UI label and values. When the same write changes the status or the workphase too, the Tracking entry comes first, then the status entry, then the workphase entry, since the tracking decides what the workphase becomes. The order is the PO's choice, made as part of the wording. Nathan may rule otherwise.
  - **Deductions:**
    - **An item holds a workphase only while it's tracked by Workflow** (item-status §2.1). This follows from D11's filing ("a Free Active item tracked by Quick holds no workphase") and D13 (a held value is never read).
    - **An edit and a move take tracking as one of the values that place an item** (item-status §3.2, item-positioning §2.2). So a move that names only `trackingMode` is valid, and the refusal of a move that names nothing names six things. This follows from D10 (the field is optional on the move) and item-positioning §2.2's rule, which names what a move can change.
    - **`trackingMode` refuses `null` as the wrong type, with the messages `status` gets** (item-status §3.4). This follows from item-status §3.1 and api-standards §2.2: the value is never none.
    - **`quick` with `workphaseId: null` is accepted, and `workphaseId: null` changes no choice** (item-status §3.4, §4.7). `null` names no workphase (row-references §2), and D11's rules turn on a named workphase.
    - **Made Workflow with `workphaseId: null`, an Active item has no workphase** (item-status §4.7). This follows from §4.3's rule for `null`.
    - **An Attached item's change of choice files nothing until it's detached** (item-status §4.7). This follows from G10 and D11.
    - **The answer carries `trackingMode` wherever it carries `status`** (item-status §3.3). This is D10, and §3.3's list of where an item is returned.
    - **A Quick ancestor is shown in the first workphase, so a detached Workflow item under it is filed there** (item-attachment §2a). This follows from D13 and §2a's ancestor rule. The result is the same as §2a's fallback to the first workphase.
    - **An Active item reparented into a workflow is tracked by its saved choice** (item-attachment §9). This follows from D11's tracking in effect and D13.
    - **A Quick item is a member of the first workphase's covered set** (item-positioning §4, board-drag-interaction §5). This is D13's drop resolution, applied through §4's rule. The consequences are written out:
      - a set-down writes nothing;
      - a reorder in the region names no workphase, so the item stays Quick;
      - a drop on another workphase's region saves it as Workflow (D11);
      - a drop on Backlog or Done keeps its choice.

      The Stubs of a Quick Card count as in the first workphase, by §8's rule.
    - **A project that comes to use a workflow, having used none, brings its items** (boards-columns-unsorted §3). This follows from D8, item-attachment §9's clear, and §3's and §10's placement.
    - **`noWorkphaseItems`' items drag out only to Backlog or Done** (boards-columns-unsorted §10). A workflow with no workphase has no column that takes a drop (§8, §9).
  - **Not written:**
    - **D9's backfill,** every existing item saved as Workflow. It's a one-time migration, not a lasting rule. Each item behaves as it did, as D1 says.
    - **D14's interim.** With item-status §4.7, board-drag-interaction §8's detach in place makes a Stub saved as Quick Workflow until Story 5.1, and so does a drop from Backlog or Done into the first column (item-positioning §4). Both follow from the wiki's rules, and Story 5.1's D2 changes them.
  - **For the Architect:** root `AGENTS.md`'s "a workphase holds an item only while it is Free and Active" gains "and tracked by Workflow" (item-status §2.1). It goes with the handoff's root `AGENTS.md` line.
- **2026-12-21, Phase 2 (the Test Planner):** 54 `Planned` cases are written for Phase 1's passages, and Scope's case list is filled in.
  - **A new suite, STAT-11,** holds item-status §4.7, a change of tracking. It's a section of its own, apart from STAT-5's table and STAT-6's entering and leaving Active.
  - **Every live case still holds under the new rules.** Every existing item, and every create that names no tracking, is saved as Workflow (D1, D9). Only STAT-3.5 and TC-2.55 are replaced, since their Thens list the fields that place an item. The rest stay as written.
  - **Two cases follow passages the Open questions may change:**
    - DRAG-3.48's bottom-band drop follows board-drag-interaction §5, against D14 (the PO's first question).
    - TC-7.27's one order across a project and its descendants follows item-positioning §7.3 (the PO's second).

    Either answer rewords that case or holds it back.
  - **Phase 2's "D1's default … through the API and the MCP tools":** the MCP half isn't a case of its own. The catalog gives no case that differs only in being made through an MCP tool (test-plans README, "One standing exclusion"). STAT-3.16 asserts the tools' field name.
  - **Two check-backs to the PO,** in Open questions.
- **2026-12-21:** D14 corrected by the Architect, approved by Nathan. Its interim is two first-column drops, not three: a drop at the end of the column names no workphase, since a Quick Card holds a position and is placed by an anchor. That answers the PO's first Phase 1 question, which leaves Open questions.
  - The wiki and D14 agree, so board-drag-interaction §5's passage is built whole in this story.
  - DRAG-3.48 stands as written.
- **2026-12-21:** D8's order ruled by Nathan: one oldest-first order across the project and the descendants that come to use the workflow with it. That answers the PO's second Phase 1 question, which leaves Open questions. D16 says so. item-positioning §7.3 and TC-7.27 stand as written.
- **2026-12-21, the PO, on the Test Planner's STAT-11.4:** item-status §4.7 now says outright that a write naming the choice an item already holds changes no tracking and files nothing. A Workflow item Active in `Doing` stays there, and one Active with no workphase stays with none. This follows from §4.7's filing, which applies to a change of tracking, and §7.1, where such a write records no entry. STAT-11.4 stands, and its Beyond the wiki note can go.
- **2026-12-21:** STAT-11.8 ruled by Nathan: the Sheet's Tracking control isn't shown for an Attached item, and the API still sets an Attached item's choice. Why: on an Attached item the control would either change nothing the user sees, since the item is tracked by Quick while Attached, or, made Workflow, have to detach it, and the Sheet's Attached checkbox already detaches it, keeping its saved choice. The PO wrote it into item-status §4.7, with its reason, and item-sheet's Open questions say "shown only for a Free item". That answers the Test Planner's last Open question, which leaves Open questions. STAT-11.8 stands, and its Beyond the wiki note can go.
- **2026-12-21:** the PO's order for one write's activity entries (Tracking, status, workphase) confirmed by Nathan, since a write's entries go in in one transaction and insert order holds it. Nothing orders separate writes' entries beyond `createdAt`. D11's activity bullet says so for the Coder. The wiki and STAT-9.7–9.9 stand as written.

## Open questions

- **For the Architect:** retiring the seeded quick workflow template (the [deferred story](../tech-debt-stories/retire-quick-workflow-template.md)), which follows this story.
- **For the Inbox epic:** the controls for items outside any board's scope.

## Triage

- **Coder, Phase 3: the create still reads its hierarchy fields one at a time.** `POST /items` parses `workphaseId`, `status` and `isAttached` in that order, at the stage each one's 400 has always come at, and that isn't the list's order. Reading `hierarchyValueFields` would change which 400 a create with two malformed fields gets. So in Phase 4 `trackingMode` joins the create by hand: `itemCreateSchema`, the route's parse, and `CreateRequest`. `itemUpdateSchema` keeps its four lines too, since building it from the list would reorder the contract's properties. Left as implementation.
- **Coder, Phase 3: no shared move-parse step** (Story 3's #31). What's left of the two parsers differs, the project's array guard and the item's closing aggregate parse, so a shared step would need a switch for each. Only `anchorWithoutSideError` is taken.
- **Coder, Phase 3: #28's race needs a second writer.** The create's handler is synchronous on better-sqlite3, so within one server process nothing runs between the check and the transaction. The deletion it guards against needs another process writing the database file. The re-read is built as the plan says.
- **Coder, Phase 3: `applyHierarchyRequest`'s two appends still choose side or append by hand** (`/code-review`'s nit). Story 3's Triage keeps them as they are, so they don't call `resolvePlacedPosition`.
- **Coder, Phase 4: TREE-10.1's test now gives `W3` a workphase,** for the Test Planner. Under D13 an Active item of a workflow with no workphase is in `unsorted.noWorkphaseItems`, not `invalidItems`, so the case's Then holds only if `W3` has one. Its Given doesn't say. The Vitest test creates `W3` from the quick template (`server/tests/routes/workflows.test.ts`); the case's Given could say so. Listed in the handoff, for Nathan to accept or revert.
- **Coder, Phase 4: the client's `Item` gains `trackingMode`,** a type alone, since the generated write types require it and the gate's typecheck failed without it. Nothing reads it until Phase 5.
- **Coder, Phase 4: the client collects `noWorkphaseItems` and draws nothing new until Phase 5.** `useBoardLoad.ts` puts the list in the item state, as it put `invalidItems`, where those items were before. The client's own badge doesn't count them yet, so it can differ from the API's `needsAttention` for a workflow with no workphase, and `useItemManagement.ts`' comment that the two match holds again with D6's badge (Phase 5).
- **Coder, Phase 4: D16's placement isn't disclosed.** A project's write answers with the projects' reindex, and a workflow's create with the workflow, so neither carries the items D16 places, nor a reindex of the order their appends set off. No client holds the placed items at that moment, and a board shows them on its next read. An open board of the order that's reindexed holds its items' old positions until then, which only an order near the soft maximum can meet (`/code-review`'s nit).
- **Coder, Phase 4: a board on screen doesn't read again when another project's write brings items into its workflow.** The moved project's own board mounts when its workflow appears (`ProjectPage.tsx`), so it reads fresh. A board of the workflow it now uses, open for another project, shows the items on its next load. BCU-1.6's move behaves the same way already.
- **Coder, Phase 4: which refusal a write with two contradictions gets.** `namedWorkphaseRefusal` checks a workphase for an Attached item, then for a status other than Active, then for `quick`, so `status: backlog`, `trackingMode: quick` and a workphase get the status's message. The wiki names each refusal, not their order. Left as implementation.
- **Coder, Phase 4: a detach that names `trackingMode: workflow` is filed by the detach rule,** in the workphase the item was shown in (STAT-6.10), not in the first workphase. §4.7's filing in the first workphase is for an item that was Free and Active before the write, and an Attached item wasn't.
- **Coder, Phase 4: the test route's parent pin places nothing.** `PATCH /api/test/projects/:id/parent` writes the row directly, so a project it moves into a workflow brings its items' positions only on the next write that places them. It's a test fixture, which goes around the rules by design.
- **Coder, Phase 4: TC-2.55's Vitest test stands beside TC-2.58's.** The catalog still holds TC-2.55 until Phase 6, so its test keeps its ID and five fields. A new test asserts TC-2.58's sixth, `trackingMode`. Whoever retires TC-2.55 can fold the two.
- **Coder, Phase 4, for Nathan or the PO: `workflow` is refused where Workflow can't track the item, even when the item already holds it.** item-status §3.4 refuses `workflow` for an item that, after the write, has no workflow with a workphase, with no exception for a write that repeats the saved choice. Every existing item is saved as Workflow, so an edit that echoes an item back whole (`title` and `trackingMode: workflow`) in a project whose workflow has no workphase is refused, title included. §4.7 says naming the choice an item holds files nothing, and doesn't say whether it's still refused. Built as §3.4 reads (`/code-review`'s finding).
- **Coder, Phase 4: an item that arrives again keeps the position it left with.** D16 appends the items that hold no position. A project's move out of every workflow, and a workflow's delete, leave its Free items' positions, since a project's change of workflow is Cross-Project Item Moves'. So such an item, brought into a workflow later, keeps the number it held in the old order instead of taking the end. 0015 clears what such writes left before it runs (`/code-review`'s finding).
- **Coder, Phase 4: rows stored before D16 aren't placed.** A Free Backlog or Active item that a create left with no position, in a project that later came to use a workflow, keeps none until a write places it. Nathan's database holds no such row, checked on the copy (`/code-review`'s finding).
- **Coder, Phase 5: the first workphase is passed in.** The list reads, the two column selectors, the pickup and the two hooks take `firstWorkphaseId` (the workflow's first, from `BoardView.tsx`'s `workphases`, or null when it has none), so the Unknown-workphase and Active (no workphases) lists take it from the workflow's ids they already get, and a status list names none. The existing Vitest tests' calls gain the argument, with a non-null value, so an item saved as Workflow reads as it did: no assertion, Given or expected value changed (the handoff). Left as implementation.
- **Coder, Phase 5: an Attached item is drawn under the first workphase too,** since it's tracked by Quick. Nothing reads it: a Stub is in no list, and a Stub's drag takes its Card's drawn workphase (`dragPickup.ts`). Left as implementation.
- **Coder, Phase 5: a workphase created in an empty workflow is first at once.** `useWorkphaseManagement.ts` adds it to the list before the board's reload, so in that moment a Quick item is drawn under it, and no column or Unsorted row covers it yet, until the reload lands (D7). Left as implementation.
- **Coder, Phase 5: the forms' and the control's look.** The add forms' Quick option is a checkbox labelled "Quick" beside the type select, off when the form opens, and the Sheet's Attached checkbox now draws through the same component. The Tracking control is a select, Workflow or Quick, below the Parent section. The Unsorted group's and badge's hover texts are new wording. Each is the Sheet's or the board's working placeholder (wiki item-sheet).
- **Coder, Phase 5: the client's badge now counts the Active (no workphases) list,** so it matches the API's `needsAttention` again (Phase 4's entry above).
- **Coder, Phase 5: the Vitest tests carry the client half of Phase 2's board cases:** BCU-1.13, TC-4.6, BCU-5.17, BCU-5.18, DRAG-3.47–3.50, DRAG-5.25, ATT-10.13–10.15 and STAT-11.6–11.8. Each is drawn, picked up or sent in a pure module, a hook or a component; what the server answers is the API's half, and the board's whole gesture is the Playwright test's, Phase 6's.
- **Coder, Phase 3, for the doc's owner:** [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md) cites `itemHierarchy.ts:113-124` for `namedWorkphaseRefusal`, which is now in `server/src/lib/itemWriteRules.ts`, and its `crossWorkflowError` line numbers have moved.

## Living-docs handoff

- **Planned passages now built:** the server half of D9–D11, D13 and D16, and the clear (item-attachment §9's, item-positioning §7.3's): Phase 4. The board's half, Phase 5: boards-columns-unsorted §3's Quick item and §10's Active (no workphases) group, its badge and its drag out; board-drag-interaction §5's Quick Card; item-attachment §14's two forms' Quick option; item-status §4.7's Tracking control; and item-sheet's two Open questions, built as the placeholder.
- **Passages superseded:**
- **Implementation passages to place:** root `AGENTS.md` (the Architect): the `items` row gains `trackingMode`; the hierarchy-write primitive's reach, and what a create takes from `itemCreate.ts`, gain the Tracking choice; and the Data Model tree's "filed in a workphase only while Free and Active" gains "and saved as Workflow".
- **Root `AGENTS.md`, fixed by the Coder in Phase 3:** "One hierarchy-write primitive" now says a create takes its flag, status, workphase and placement from `itemCreate.ts` (`resolveCreate`, then `resolveCreatePlacement`), which applies the rules it shares with the primitive (`itemWriteRules.ts`).
- **Test-plan cases affected:**
  - TREE-10.1's Given could say `W3` has a workphase (Triage).
  - BCU-5.8's and BCU-5.9's titles, which their Vitest tests carry: `invalidItems` lists an Active item tracked by Workflow, never one saved as Quick, and `needsAttention` is also true when `noWorkphaseItems` holds anything (BCU-5.16).
- **Vitest tests whose assertions or setup changed:**
  - **TREE-10.1** (`server/tests/routes/workflows.test.ts`): its setup changed. `W3` is created from the quick template, so it has a workphase.
  - **ATT-7.9, TC-2.41** (`server/tests/routes/items.hierarchy.test.ts`): unskipped, and it detaches a Backlog, an Active and a Done child, where it detached an Active one.
  - **`server/tests/lib/partitionActiveItems.test.ts`,** which has no IDs: a row carries its saved choice, and the test of an empty workflow expects `noWorkphase`, not `invalid`.
  - **`server/tests/contracts/conversionEdges.test.ts`,** which has no IDs: the components used both as a request and as a response are `Id`, `ItemStatus` and now `TrackingMode`.
  - **`client/src/components/workflow/useBoardLoad.test.ts`,** which has no IDs: its board fixture carries `noWorkphaseItems`, and a new test collects it.
  - **`client/src/test/itemFixture.ts::makeItem`:** an item is saved as Workflow unless a test says otherwise, as the client's `Item` now carries `trackingMode`.
  - **`server/tests/contracts/mcpTools.test.ts` and `parseParity.test.ts`,** which have no IDs: the tools' table maps `tracking_mode`, and the parity counts grow with the new field's cases.
  - **Phase 5, the client's calls** (`client/src/components/`): `itemListOps.test.ts`, `placement.test.ts`, `dragPickup.test.ts`, `dragRequest.test.ts`, `itemWriteReconciliation.test.ts`, `useItemManagement.test.ts`, `useBoardDnd.test.ts`, `useBoardLoad.test.ts` and `HierarchyModalContext.test.ts` pass the first workphase to the reads, the column selectors, the pickup and the hooks (`'todo'`, or the test's own first), and `useItemManagement.test.ts` the Quick option's `false` to an inline create. `useBoardDnd.test.ts`' deps, `BoardColumn.test.tsx`'s column and `UnsortedBucket.test.tsx`'s bucket gain the new prop or field. No assertion, Given or expected value changed.
  - **Snapshots** (`server/tests/contracts/__snapshots__/`): every item gains `trackingMode`, every board's `unsorted` gains `noWorkphaseItems: []`, the move's missing-intent message names `trackingMode`, and the MCP tools advertise `tracking_mode`.
- **Wiki sections added, changed, moved or removed** (PO, at close):
