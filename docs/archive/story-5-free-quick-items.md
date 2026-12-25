# Epic 4 Story 5 — Free Quick Items

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned from 2026-12-21 by the Architect · **Status:** Phases 3–6 are built and committed, and so is the coverage review (`88112590`). Triage is ruled (Nathan, 2026-12-22), the coverage review's items included, and the round it took is done (Open questions). The audit is in, and the close runs in [Story 5's close](story-5-close.md): its ranked list, fix batches 7.1–7.3 and the steps to sign-off. Phase 0's D1–D16 are ruled (Nathan, 2026-12-21; D9–D16, the Architect's, approved as written) · **Sequenced:** after Stories 1–3, and before Story 5.1 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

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
    - STAT-3.9, which replaces STAT-3.5. STAT-3.10–3.12: what an edit and a move take, and `trackingMode` on every answer. STAT-3.13–3.16: the field's values, a field left out, and the MCP tools' `tracking_mode`. STAT-3.17 and STAT-3.18: D11's two refusals. STAT-3.19 *(Phase 6, `Planned`)*: the Open questions' round, an edit or a move that names `workflow` for an item already saved as Workflow.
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
  - **Revised at close:** STAT-3.7's pointer to a move that names nothing goes to TC-2.58. Seven live cases' Givens now give the workflow their Active items reach a workphase, since under D13 a workflow with none lists them in `noWorkphaseItems`: TREE-10.1 (the Coder's handoff), TREE-10.2, TREE-9.2, BCU-1.6, BCU-1.12, TC-7.20 and BCU-5.9. BCU-5.8 and BCU-5.9 gain pointers to the cases that hold a Quick item and the third list. No Then changed, and each keeps its status.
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

The close's ranked list, its fix batches 7.1–7.3 and the steps left to sign-off are in [Story 5's close](story-5-close.md), since this plan passed 1,000 lines.

## Code map

| Symbol | Carries |
|---|---|
| `server/src/lib/itemWriteRules.ts` | D12: the rules a create and a move share. `statusFor` (naming a workphase makes a Free item Active), `workphaseFor` (an item that ends Attached, not Active or saved as Quick holds none, and a named one is the write's word), `firstWorkphaseFor`, `completedAtFor`, `namedWorkphaseRefusal` (with `quick` and a workphase, D11), `placementRefusal` (Story 2's #31) |
| `server/src/lib/itemWriteRules.ts::trackingInEffect`, `trackingModeFor`, `trackingRefusal` | D11: the tracking in effect, the choice a write leaves, and the refusal of `workflow` where no workflow with a workphase can track the item, unless the item is already saved as Workflow (the Open questions' round, step 3; a create passes no saved choice). `trackingInEffect` is read by `boardContents.ts::partitionActiveItems` |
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

- **Phase 6, the Playwright tests (QA Engineer, 2026-12-22):** the five families, approved by Nathan. All five are written.
  - **Tree:** see the Test Reviewer's brief for family 4 (HEAD `121ae488`).
  - **Since the families were written,** four cases changed:
    - STAT-3.16 is out (ruled below).
    - STAT-1.6, TC-7.26 and TC-7.27 waited for two test hooks. Nathan ruled that the QA Engineer builds them, since they serve only the suite: `PATCH /api/test/items/:id/workphase` and `/created-at` in `server/src/routes/testHelpers.ts`, with their cases in `server/tests/routes/testHelpers.test.ts`, the route list in `routeDiscovery.test.ts`, `server/AGENTS.md`'s route table, and `seed.ts::pinItemWorkphase` and `pinItemCreatedAt`. Built; the two server test files pass.
    - STAT-3.18 waited for the Open questions' round, and so did STAT-3.19, its new case (`Planned`). The Coder's step 3 is built, so neither waits now.
  - **Family 1, authored:** STAT-2.2, STAT-2.3, STAT-3.10–STAT-3.15, STAT-3.17, STAT-3.18 and STAT-3.19 in the new `tests/api/itemTracking.spec.ts`; STAT-3.9 in `itemStatusWrites.spec.ts`, re-titled from STAT-3.5 and extended to its Then; TC-2.58 new in `itemPlacement.spec.ts`. Each passed on its first run, 0.05–0.82 s.
    - **The Vitest re-titles:** `items.status.test.ts` STAT-3.5 → STAT-3.9 (its edit also checks `trackingMode`), and `items.placement.test.ts` TC-2.55 → TC-2.58 (its error check also names `trackingMode`). Phase 4's TC-2.58 test in `items.tracking.test.ts` is deleted, folded in as Triage rules (the handoff). `check:docs` has 0 hits.
    - **A limit:** STAT-3.18's refused creates in `P0` and with no project can't be shown to create nothing, since no list the API answers reaches such an item. The test checks every named item and `readApiState` before and after.
    - **Each change's row** (workflow §3): every family 1 test, Playwright and Vitest, is the last row, so the Test Reviewer. The test routes' own test has no case ID: the gate, and the Code Reviewer at the stop.
    - **The Test Reviewer's first pass** (`9f0a3a24`, Review log): five test gaps, each in a Given the test didn't read, now closed. STAT-2.2 and STAT-2.3 read that `WE` has no workphase, and STAT-2.3 that `P0` has no workflow and which child is Attached; STAT-3.15 reads `X` saved as Workflow; STAT-3.17 reads `Review`'s notification flag. STAT-3.18 and STAT-3.19 gained the same place checks, and STAT-2.4 in family 2, through two shared checks in `itemStatusSetup.ts` (`expectEmptyWorkflow`, `expectNoWorkflow`). All five files passed again (`qa-s5p6-f12-b.json`), STAT-3.18 the slowest at 1.0 s. They go to the reviewer's confirming pass.
  - **Family 2, authored:** STAT-2.4, STAT-4.10, STAT-6.9–STAT-6.11, STAT-9.7–STAT-9.9, STAT-11.1–STAT-11.5, TC-2.59, ATT-9.23 and ATT-9.24 in the new `tests/api/itemTrackingChanges.spec.ts`; STAT-2.5, for Task and for Story, in `itemStatus.spec.ts`, beside STAT-2.1. Each passed on its first run, 0.06–0.39 s.
    - **STAT-2.1's two tests** now share STAT-2.5's setup and read of what an item holds (`seedHoldingItem`, `holdingsOf`), with the same state and every clause asserted: the table's second row, a run against its last green. 0.16 s and 0.15 s, where the last full run (`qa-s4c-73-full.json`) took 0.12 s and 0.13 s.
    - **Each other change's row:** the last, so the Test Reviewer.
    - **The Test Reviewer's first pass on it** (`36532b72`, Review log): nine test gaps, now closed. STAT-6.9–6.11 and STAT-11.1–11.5 sent only the move, and their suites' preambles make the edit part of each case, so each now runs once per kind (`KINDS`, `writeOk`, `writeBy`), its title ending `(edit)` or `(move)`. STAT-11.1 reads `A2` and `B2` before their writes. It confirmed family 1's gaps closed, with no regression.
  - **Family 3, authored:** ATT-5.16, ATT-5.19, TC-7.26 and TC-7.27 new in `tests/api/itemReparenting.spec.ts`, and TC-7.21's leaving test unskipped there; BCU-5.15 and BCU-5.16 new in `tests/api/boards.spec.ts`. TC-7.26 runs over both project writes that reparent, the move and the edit, and pins creation times with `pinItemCreatedAt`. `apiSurfaceState.ts`'s `readBoardItems` and `placeOnBoard` read `unsorted.noWorkphaseItems` (`noWorkphase`), a shared-helper change, so `/code-review` at the stop. Each passed on its first run, TC-7.21's unskipped test included, 0.08–0.39 s (`qa-s5p6-f23-a.json`, 38 passed with family 2's corrected spec).
  - **Family 4, authored:** STAT-1.6, BCU-1.13, BCU-1.14, BCU-4.9, BCU-5.17, TC-4.6, ATT-10.13 and ATT-10.14 in the new `tests/ui/quick-items-board.spec.ts`; ATT-10.15 and STAT-11.6–STAT-11.8 in the new `tests/ui/item-sheet-tracking.spec.ts`. Each passed on its first run, 0.59–1.94 s (`qa-s5p6-f4-a.json`, 18 passed with `tests/api/boards.spec.ts`).
    - **Shared-helper changes,** so `/code-review` at the stop: `boardLocators.ts::unsortedGroup` finds one of Unsorted's groups by its heading, and `seedNoWorkphaseBoard` moved from `tests/api/boards.spec.ts` to `itemStatusSetup.ts`, for BCU-5.17, which takes BCU-5.15's board.
    - **A possible test hook, sent to the Coder, not a request:** Unsorted's groups have no accessible name, so `unsortedGroup` reads Unsorted's layout (its body, then each group). An `aria-label` on each group would let it find them by name.
    - **Each change's row:** the last, so the Test Reviewer.
    - **The Test Reviewer's first pass** (`d1433970`, Review log): eleven cases proved, and one case gap. ATT-10.13's "and no workphase" read two ways: the field left out, or `null`. The Test Planner desk ruled that both follow the Then (Review log), so the test now accepts either body and refuses only a workphase id. The reviewer's note on `unsortedGroup`: a Card titled like an Unsorted heading would match a second group. No test titles one so. It goes to the reviewer's confirming pass, with family 5.
  - **Family 5, authored:** DRAG-3.47 (merged and expanded), DRAG-3.48 (four gestures), DRAG-3.49 (four), DRAG-3.50 (Backlog and Done), DRAG-5.25 (merged and expanded) and BCU-5.18 (Q to Backlog, X to Done) in the new `tests/ui/drag-quick-card.spec.ts`, one test per gesture. 16 tests, 1.59–3.40 s (`qa-s5p6-f5-c.json`). DRAG-5.25 takes 2.4 s, under the 4 s its flag expected.
    - **A correction after a red run** (`qa-s5p6-f5-a.json`): three of DRAG-3.48's tests, the end bands of Q's own region, timed out in `settleOnBand`, which aims at a carve-out. A region that holds the carried Card's own row draws its dividers and no top or bottom carve-out (`BandGuides.tsx`). The aim now rests 2 px inside the region's edge and asserts the band the machine names, as `drag-layer-transitions.spec.ts` does. What each test asserts is unchanged. The four passed (`qa-s5p6-f5-b.json`), then the whole file (`qa-s5p6-f5-c.json`).
    - **Each change's row:** the last, so the Test Reviewer.
  - **The families,** in the order they're written, each with its specs and what proves its clauses:
    1. **The field and its refusals** (API): STAT-2.2, STAT-2.3, STAT-3.9–STAT-3.15, STAT-3.17, STAT-3.18, STAT-3.19 and TC-2.58. A new `tests/api/itemTracking.spec.ts`, and STAT-3.9 in `itemStatusWrites.spec.ts`. Every clause is proved through the API, with each value or write looped over one setup. No signal.
    2. **A change of tracking** (API): STAT-2.4, STAT-2.5, STAT-4.10, STAT-6.9–STAT-6.11, STAT-9.7–STAT-9.9, STAT-11.1–STAT-11.5, TC-2.59, ATT-9.23 and ATT-9.24. A new `tests/api/itemTrackingChanges.spec.ts`. Each "a board of `WF` shows it where it shows `Todo`'s items" is read from the board's answer (`placeOnBoard`), as the API specs' other board clauses are. BCU-1.13 draws it. No signal.
    3. **Coming to use a workflow, or leaving one** (API): ATT-5.16, ATT-5.19, TC-7.21's skipped test unskipped, TC-7.26, TC-7.27, BCU-5.15 and BCU-5.16, in `itemReparenting.spec.ts` and `boards.spec.ts`. TC-7.26 loops over both project writes that reparent. `apiSurfaceState.ts`'s board readers learn `noWorkphaseItems`. TC-7.26 and TC-7.27 pin their items' creation times (`pinItemCreatedAt`). No signal.
    4. **The board, drawn** (UI, no gesture): STAT-1.6, BCU-1.13, BCU-1.14, BCU-4.9, BCU-5.17, TC-4.6, ATT-10.13–ATT-10.15 and STAT-11.6–STAT-11.8. New `tests/ui/quick-items-board.spec.ts` and `tests/ui/item-sheet-tracking.spec.ts`. A clause that names a list in the board's answer (`invalidItems`, `noWorkphaseItems`, `needsAttention`) is read from the API in the same test. STAT-1.6 writes its item's workphase directly (`pinItemWorkphase`). No signal.
    5. **The board's drags** (UI): DRAG-3.47–DRAG-3.50, DRAG-5.25 and BCU-5.18. A new `tests/ui/drag-quick-card.spec.ts`. One test per gesture, each reusing the gesture of the case it cites (DRAG-3.1–3.3, DRAG-3.36, DRAG-3.37, DRAG-3.41, DRAG-5.17 and the Unsorted pickup). One per gesture keeps each test under 4 seconds, except DRAG-5.25's (flagged).
  - **Flagged, for Nathan:**
    - **STAT-3.16, the MCP tools' `tracking_mode`: no Playwright test can reach it.** `server/src/mcp.ts` sends every call to `localhost:3001`, the dev server, and a run's servers answer on 3010 and up.
      1. Which clause does each step buy? A test hook would buy all three of the tools' writes, through the real stdio transport.
      2. Would its failure tell something a cheaper test doesn't? Little. `server/tests/routes/items.tracking.test.ts`'s STAT-3.16 test drives the three tools' adapters (`callMcpTool`) against the app, and checks each saved choice.
      3. Is the precision in the Then? The Then names the field and three writes, not the transport.

      The options:
      - (a) no Playwright test, so the route test carries the case, and the coverage review judges whether it counts. *(lean)*
      - (b) a test hook that makes the MCP server's address configurable, and a Playwright test that starts it against a slot. That's app code for a P2 case whose rule is a field's name.
      - (c) defer the case.
      - (d) leave it as shipped, with no rule.

      **Ruled, 2026-12-22 (Nathan): (c), deferred to a new [MCP Hardening](../tech-debt-stories/hardening/mcp-hardening.md) story.**
      - No Playwright test.
      - STAT-3.16 stays `Open`, so the coverage review doesn't count the route test for it.
      - Nathan is unsure whether the MCP tools belong in the wiki and the test plan at all. What's there stays, and that story's Open question asks.
      - That story is planned for after the app is dogfoodable.

      `mcpStdio.test.ts` already reaches a test backend over the real stdio transport, so the story's fix needs no hook.
    - **DRAG-5.25 runs over 4 seconds.** Its gesture is DRAG-5.17's detach by popping a Stub out to its column, whose tests take 4.3–5.3 s.
      1. Each wait buys the detach the Then names.
      2. Its failure shows the drag counting the Stub in a Quick Card's drawn workphase, end to end. `placement.test.ts`'s DRAG-5.25 test proves the rule, but not that the gesture reaches it.
      3. The precision is the gesture's, not the Then's.

      The options: keep it, as two tests, merged and expanded *(lean)*; simplify it (nothing to drop); one gesture with the matrix inside (there's no matrix); defer it; or leave it as shipped, with no rule.

      **Ruled, 2026-12-22 (Nathan): keep it,** as two tests, merged and expanded.
  - **Not planned:** ATT-7.9's last clause, which `server/tests/routes/items.hierarchy.test.ts` carries (unskipped by the Coder). The coverage review judges it.
  - **In the Test Reviewer's first brief, with family 1:** the Coder's changed ID-bearing Vitest tests (the handoff): TREE-10.1's setup, ATT-7.9 and TC-2.41's unskip, with their variants, and the round's STAT-3.18 setup and new STAT-3.19 test.
  - **The checks:** each family gets the Test Reviewer's dissection as it's written. Then the Code Reviewer, and `/code-review` for the helper change, at the stop.
  - **The stop's reviews:**
    - **The Code Reviewer** (all of the QA Engineer's changes): four fixes and three to consider. Fixed: TC-2.54's comment now counts six things a move can name, `seed.ts::seedUnknownWorkphaseItem`'s comment says its project's workflow has a workphase, `itemReparenting.spec.ts`'s `at` comment lists `at(11)`, and `itemPlacement.spec.ts`'s header says what the API refuses and accepts. Two are for other owners, in Triage: `testing-strategy.md`'s list of test-route wrappers, and STAT-3.6's title. Not taken: sharing `idsOf` and `QUICK_ACTIVE`, one-liners in two specs each.
    - **`/code-review`** (the shared helpers and the test routes): six nits, no bug. Fixed: the workphase pin route answers 400 for a workphase that doesn't exist, where the foreign key gave a 500, with a case in `testHelpers.test.ts`; `unsortedGroup` matches a group's heading only, which also closes the Test Reviewer's note; and `expectNoWorkflow`'s comment says a child uses no workflow only when each ancestor owns none. Not taken: an integer-only creation time (the item route keeps the project route's check), the Unsorted groups' accessible name (sent to the Coder as a possible test hook), and finding the board through the project (the moved helper keeps the shared workflow lookup).
    - After the fixes, the three changed server test files passed (22 tests), and so did the three UI specs that use `unsortedGroup` (`qa-s5p6-fix-a.json`, 28 passed). The first `npm run check` passed before the fixes.
  - **The stop's runs, after the review fixes:**
    - `npm run check` passed: server 1709, client 1289, scripts 409, `check:docs` 0 hits, `check-e2e-areas` 0 findings.
    - `npm run test:e2e:area -- STAT ATT TC BCU DRAG` passed: smoke, then the areas' 70 spec files. The area report (`qa-s5p6-stop.json`) has 651 passed, 20 skipped, none failed and none flaky. None of the skips is a Phase 6 test; each was skipped before it.
  - **The close's green run** (Phase 7), on Nathan's commit `0166d12f`, tree `3558cd4d`: `npm run test:e2e` passed, 763 passed, 20 skipped, none failed and none flaky, in 480 s (`qa-s5-close-full.json`). The coverage report (`npm run report:catalog`, same tree) found no lost coverage, no stale Automation line, no `Manual` case a running test carries and no case with two statuses.
  - **The coverage review** ran on tree `7cc2d3d1`: `0166d12f` with the PO's removal of item-status §3.4's and §4.7's markers, the Test Planner's STAT-3.19 move to `Open`, and this packet. No test changed since the green run. Saved by the Reconciler as [`coverage-review-story-5.md`](../../audits/coverage-review-story-5.md).
    - **Its verdicts:** every Scope case with tests proved; no test gap, stamp, internal mapping, `Manual` or reopening. STAT-3.16 stays `Open` (MCP Hardening). Its items for Nathan are in Triage, "Coverage review (Phase 7)".
    - **The Reconciler's writes:** 55 cases `Open` → `Automated`, with their Automation lines. Not written: STAT-3.19, whose case line still says `Planned` where its table row says `Open`. The review routes the line to the Test Planner, and the Reconciler writes `Automated` once it's `Open`.
    - **The Reconciler's note:** the review's prose for STAT-2.2 and STAT-2.3 is swapped (each describes the other's Then). Its verdicts name the right tests, whose titles match their cases, so it wrote both. The saved report is unaltered.
    - **The coverage report after the writes:** no lost coverage, no stale Automation line, no `Manual` case carried; one case with two statuses, STAT-3.19. Totals: 635 `Automated`, 34 `Open`, 11 `Manual`, 4 `Planned` of 684. `check:docs` 0 hits.
  - **Next:** the Test Planner sets STAT-3.19's case line to `Open`; the Reconciler then writes it `Automated`, in a Follow-up section of the saved review. Nathan rules the review's Triage items. A taken test fix gets its check (a split of the TREE-4.12 test changes what it asserts, so it takes the reviewer's one confirming pass).
  - **JSON reports:** `tests/output/qa-s5p6-f1-a.json` (family 1's three files, 23 passed), `qa-s5p6-f2-a.json` (family 2's two files, 23 passed), `qa-s5p6-f12-b.json` (both families' five files after the fixes, 46 passed), `qa-s5p6-f23-a.json` (family 2's corrected spec and family 3's two files, 38 passed), `qa-s5p6-f4-a.json` (family 4's two files and `boards.spec.ts`, 18 passed), `qa-s5p6-f4-b.json` (`quick-items-board.spec.ts` after ATT-10.13's fix, 8 passed), `qa-s5p6-f5-a.json` (family 5's first run, 13 passed and 3 timed out), `qa-s5p6-f5-b.json` (DRAG-3.48 after the fix, 4 passed), `qa-s5p6-f5-c.json` (family 5 whole, 16 passed). **The reviewer's last pass:** `19a2048d`, ATT-10.13's confirmation and family 5's dissection: no gap, the aim correction accepted, and two cost verdicts, both Keep (DRAG-3.48's band aims, where a second correction would call for Simplify, and DRAG-3.49's three bands).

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
- **2026-12-22, Phase 6, the Test Reviewer's first pass on family 1** (tree `9f0a3a24`), word for word. Routed: the five test gaps (STAT-2.2, STAT-2.3 twice, STAT-3.15, STAT-3.17) are the QA Engineer's, and closed in the Results. STAT-3.12's "can't tell" is settled by the contract: only an item's own detail nests children (`ItemDetail.children`), and the board's lists and the workflow's item list don't, so the test's loops reach every item.

  > Test Reviewer: Story 5 Phase 6, family 1. First-pass dissections.
  >
  > **Tree:** 9f0a3a24f3a35fb54ac350bef45ee9666b823015 (working tree, HEAD 121ae488)
  >
  > Three corrections to the brief first:
  > - **The brief carried reasons.** "`W3` is created from the quick template so it has a workphase" gives a reason for a change. "which sent the same four bodies and checked the same seven fields, is deleted, folded into this one" argues that the deletion loses nothing. I judged every test from its code and the Then alone. I didn't see the deleted test, so I make no finding on that claim. TC-2.58 is proved by the two tests that remain (below).
  > - **The `server/tests/routes/` tests aren't internal tests.** Route tests go through a surface and count without approval (`docs/test-plans/README.md`, "Which tests count, and what's manual"). None of the Vitest tests in this pass needs a mapping approved.
  > - **Two titles in the brief don't match the code:** `items.tracking.test.ts`'s STAT-3.18 test is titled "STAT-3.18: workflow is refused for an item that, after the write, has no workflow with a workphase", and its STAT-3.19 test uses "isn’t refused where Workflow can’t track it".
  >
  > **Verdicts by case**
  >
  > **STAT-2.2: Test gap,** for the QA Engineer. `tests/api/itemTracking.spec.ts`, "STAT-2.2: an item’s trackingMode reads its saved Tracking choice, whatever its tracking in effect".
  > - Proved: F `workflow`, Q `quick`, A `workflow`, B `quick` and E `workflow`, each read with GET `/items/:id`. "No other value is returned" is proved by the five exact `toBe`s. The Given that A and B are Attached under F, and that E is in PE, is asserted.
  > - Gap, clause "A and E read `workflow`, though each is tracked by Quick", for E: E is tracked by Quick only because `WE` has no workphase, and the test never reads that before the When. If `WE` had a workphase, the test would still pass and E's half of the clause would go unproved. To close it, read GET `/workflows/<we.id>` and assert `workphases` is empty, before the creates.
  >
  > **STAT-2.3: Test gap,** for the QA Engineer. `tests/api/itemTracking.spec.ts`, "STAT-2.3: a create that names no tracking saves Workflow, wherever the item is made".
  > - Proved: all eight creates the When names are accepted with a 201, and each `trackingMode` is `workflow`, in the answer and on a read. "None is refused" follows from the 201s.
  > - Gap 1, the Given "project `PE` using workflow `WE`, which has no workphase, and project `P0`, which uses no workflow": neither is asserted. If either were wrong, the test would still pass, and "wherever the item is made" would go unproved for those two places. To close it: `WE` has no workphases, and GET `/workflows?projectId=<P0>` is empty.
  > - Gap 2, the When's "a child of a `P1` item created Attached, and one created detached": the first create sends `parentId` alone and never reads `isAttached`. If the default were detached, the Attached variant the Then names would be untested. To close it, assert `isAttached` 1 and 0 on the two created children.
  >
  > **STAT-3.10: Proves the case.** `tests/api/itemTracking.spec.ts`, "STAT-3.10: an edit that names trackingMode is checked and applied as a move that names it is: all or nothing".
  > - Given asserted: X is Workflow, Active, in Doing; Q is Done, Workflow, top-level; Q1 is a detached child of Q.
  > - An edit naming `quick` answers 200, and X reads `quick`, `active` and no workphase.
  > - `quick` with `parentId` Q1 is refused with a 400 as an edit and as a move, and Q `toEqual`s its earlier read, so it's still Workflow with the same parent.
  > - `quick` with `workphaseId` Review is refused with a 400 as an edit and as a move, and X `toEqual`s its earlier read.
  >
  > **STAT-3.11: Proves the case.** `tests/api/itemTracking.spec.ts`, "STAT-3.11: a move that names only trackingMode is valid". Given: X is `workflow`. A move naming only `quick` answers 200 and X reads `quick`. A move naming only `workflow` then answers 200 and X reads `workflow`.
  >
  > **STAT-3.12: Can't tell, for one clause. Every other clause is proved.** `tests/api/itemTracking.spec.ts`, "STAT-3.12: every answer that returns an item carries its saved trackingMode wherever it carries its status".
  > - Proved: the create (201), edit (200) and move (200) answers each carry `status` and a `trackingMode` in {quick, workflow}. GET X reads `workflow` and GET C reads `quick`. X's one child carries it. Every item in the board's lists (`readBoardItems`) and in GET `/workflows/:id/items` carries it. The Given that C is Attached to X is asserted.
  > - Can't tell, clause "on every item they return, a child nested in another item's answer included": `readBoardItems` and the list loop read only the top-level item rows. If the board's answer or the workflow's item list nests children inside an item row, those children aren't checked. What would settle it: the contract for GET `/boards/:id` and GET `/workflows/:id/items`. If either nests children, the test needs a walk over them.
  >
  > **STAT-3.13: Proves the case.** `tests/api/itemTracking.spec.ts`, "STAT-3.13: a trackingMode that is not quick or workflow is refused".
  > - Given: X is `workflow`.
  > - Each of the five values the Then names, sent on a create, an edit and a move, is refused with a 400 whose `error` contains `trackingMode`, `quick` and `workflow`.
  > - Nothing is written: WF's item count is unchanged, and X `toEqual`s its earlier read, still `workflow`.
  >
  > **STAT-3.14: Proves the case.** `tests/api/itemTracking.spec.ts`, "STAT-3.14: a trackingMode of another type, or null, is refused and is not read as left out".
  > - Each of the five values the Then names, sent on a create, an edit and a move, gets a 400 with `error` exactly `trackingMode must be a string`.
  > - Nothing is written: the count is unchanged and X equals its earlier read.
  > - The `null` clause is proved by its 400s and the unchanged count.
  >
  > **STAT-3.15: Test gap,** for the QA Engineer. `tests/api/itemTracking.spec.ts`, "STAT-3.15: an edit or a move that leaves trackingMode out keeps the saved choice".
  > - Proved: after each of Q's four writes (the title edit, `active`, `done`, then `active` with `workphaseId: null`), Q reads `quick`. After S's anchor-and-side move among its siblings, and after its detach, S reads `quick`. Each write answers 200. The Given that Q is Quick, Backlog and Free, and that S is Quick and Attached to X, is asserted.
  > - Gap, the Given "with `X` saved as Workflow", for the clause "*When* `X` is moved by an anchor and a side, and then made Backlog, *then* it is still saved as Workflow": X's `trackingMode` is never read before its writes. That half reads "after" without "before", so "keeps" isn't shown. To close it, assert `trackingOf(x) === 'workflow'` before the steps.
  >
  > **STAT-3.17: Test gap,** for the QA Engineer. `tests/api/itemTracking.spec.ts`, "STAT-3.17: quick with a workphase is refused, and quick with workphaseId: null is accepted".
  > - Proved: the five writes the Then names are each refused with a 400 whose `error` contains `trackingMode` and `workphaseId`: two creates, an edit of X, a move of X, and a detach of S. The item count and the notification count are unchanged, and X and S equal their earlier reads. A create naming `quick`, `active` and `workphaseId: null` answers 201 and reads Quick, Active with no workphase. So does X after a move naming `quick` and `workphaseId: null`, which answers 200. The Given that S is Attached to X is asserted.
  > - Gap, the Given "with `Review` set to raise notifications", for the clause "no notification is raised": `setWorkphaseNotifies` checks the status of its PUT, but the flag is never read back. If it weren't set, the notification check would pass whatever the app did. To close it, read Review's notification flag through GET `/workflows/:id` before the When.
  >
  > **STAT-3.18: Proves the case, with the two tests together.**
  > - `tests/api/itemTracking.spec.ts`, "STAT-3.18: workflow is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase":
  >   - The Given is asserted for K, E, N, G and V.
  >   - Each write the Then names answers 400: the four creates, an edit and a move of each of E, N, G and V, and K reparented under N.
  >   - Nothing is written, as far as the API shows: each of the five items equals its earlier read, including N's children, and `readApiState` is unchanged, including PE's workflow items and the notifications.
  >   - The same creates, naming no tracking, answer 201 and read `workflow`.
  >   - N reparented under X with `workflow` answers 200, and N reads `projectId` P1, `parentId` X, `isAttached` 0 and `workflow`.
  >   - What it leaves open: `error` is checked only as a string, so a 400 from some other check would pass. Nothing it reads would show an item created in P0 or with no project.
  > - `server/tests/routes/items.tracking.test.ts`, "STAT-3.18: workflow is refused for an item that, after the write, has no workflow with a workphase":
  >   - It closes both openings. Every refusal's `error` matches `/no workflow with a workphase/`, and the whole `items` table is unchanged after the refusals.
  >   - Its setup change matches the Then: the refused reparent is now of K, Free and saved as Quick, in P1.
  >   - It also asserts the accepted creates and N's arrival in P1 as `workflow`.
  >
  > **STAT-3.19: Proves the case, with each test alone and the two together.** The case is still `Planned`: the wiki's §3.4 and §4.7 passages still carry their markers, so it can't go to `Automated` until the PO lifts them and the Planner moves it to `Open`. That's a note, not a gap.
  > - `tests/api/itemTracking.spec.ts`, "STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow is not refused where Workflow cannot track it":
  >   - Given asserted: W is Workflow, Active, with no workphase, Free. N is Quick, Backlog, Free. G is Workflow and Attached to N. U is Workflow with no project. X is Workflow.
  >   - For W, G and U, an edit with a new title and `workflow` answers 200 and the title is saved. A move naming only `workflow` answers 200. `trackingMode`, `status`, `workphaseId`, `parentId` and `isAttached` all equal the read taken before the edit, and no new activity entry starts with "Tracking changed".
  >   - X reparented under N with `workflow` answers 200, and X reads P0, parent N, `workflow`, with no Tracking entry.
  >   - `quick` then answers 200, and X reads `quick`. `workflow` is then refused with a 400 as an edit and as a move, and X is still `quick`.
  >   - The "Tracking changed" filter matches the wording `items.tracking.test.ts`'s STAT-9.7 pins.
  > - `server/tests/routes/items.tracking.test.ts`, "STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow isn’t refused where Workflow can’t track it":
  >   - The same clauses, with the Tracking entries filtered by type (`tracking_change`).
  >   - The final refusal is the move's, matching `/no workflow with a workphase/`, with X's row unchanged.
  >
  > **STAT-3.9: Proves the case.** `tests/api/itemStatusWrites.spec.ts`, "STAT-3.9: an edit that names none of parent, attachment, status, workphase and tracking changes only descriptive values".
  > - Given asserted: S is Attached to X and Quick, and Y is Done.
  > - For each of X, Y and S, the edit with a title, a description and an assignment answers 200, and the title and description are saved.
  > - `status`, `workphaseId`, `parentId`, `isAttached`, `trackingMode`, `position` and `completedAt` each equal the earlier read.
  > - The only new activity entry is of type `assignment`. That rules out a hierarchy, status, workphase or Tracking entry, and shows the assignment was taken.
  > - Its other carrier, `server/tests/routes/items.status.test.ts`, "STAT-3.9, STAT-3.6: an edit that names none of the five changes descriptive values only; one that names any is a move", asserts part. One Active item, edited with a title and a description, keeps `status`, `workphaseId` and `trackingMode` `workflow`, and records no entry but `created`. It doesn't cover Y, S, the assignment, the parent, the attachment, `position` or `completedAt`. That's no gap: the Playwright test covers the whole Then.
  >
  > **STAT-3.6** (already `Automated`), through `server/tests/routes/items.status.test.ts`, "STAT-3.9, STAT-3.6: an edit that names none of the five changes descriptive values only; one that names any is a move": this test asserts a variant the Then doesn't name. An Active item's edit naming a title, `done` and `workphaseId` Todo is refused with a 400, and the row is unchanged, title included. The Then's three rows aren't in it: Q with a descendant as parent, Y Done with `backlog` and Doing, and Y made `active` with a legal parent. The case rests on its settled carriers, and this pass leaves it as it was. No gap.
  >
  > **TC-2.58: Proves the case.** `tests/api/itemPlacement.spec.ts`, "TC-2.58: an unread scope field or a null placement supplies no move intent, and a move names at least one of six things".
  > - Given asserted: X is Active, top-level, in W1, at 2.37, freshly seeded for each accepted move.
  > - Each of the four bodies is refused through `expectRefusal`, which checks the 400 and a JSON `error`. Each `error` contains all seven field names, and `readApiState` is unchanged after each.
  > - Each of the five extras beside `workphaseId` W2 answers 200, and X reads `workphaseId` W2 and `position` exactly 2.37.
  > - Its other carrier, `server/tests/routes/items.placement.test.ts` with the same title, asserts the same refusals and acceptances. Two differences, neither a gap given the Playwright test: "every stored row is unchanged" is read on the `items` table only, and X's Given isn't read before the When.
  >
  > **TREE-10.1: Proves the case.** `server/tests/routes/workflows.test.ts`, "TREE-10.1: a workflow given to a project makes it, and each descendant that used the ancestor’s through it, use the new one".
  > - Given: W1's board lists the items of P, C and E before the When. D's item is shown in W2 by the after-state, and was off W1's board before.
  > - W3 is created for C from the `quick` template and answers 201.
  > - W3's board lists exactly C's and E's items, and `unsorted.invalidItems` holds exactly those two.
  > - W1's board lists only P's item, and W2's board only D's.
  >
  > **ATT-7.9: Proves the clause this test carries.** `server/tests/routes/items.hierarchy.test.ts`, "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow takes no position, whatever its status".
  > - Clause "*And given* its project uses no workflow, *then* `X` has no position and `positionScope = "none"`, whether it's Backlog, Active or Done": proved. For each of the three statuses, the child starts Attached with a sibling-scoped, non-null position, and after its detach it reads `parentId` Q, `isAttached` 0, its status, `position: null` and `positionScope: "none"`.
  > - The Then's first two sentences, Backlog or Active in a workflow and Done in a workflow, aren't in this test. Their carriers (`items.hierarchy.test.ts` lines 393 and 420, `items.positioning.test.ts` lines 399 and 413) weren't in this pass, so whether ATT-7.9 is whole is for the coverage review.
  >
  > **TC-2.41** (already `Automated`), through the same test: it adds a carrier for part of the Then only. The Backlog and Active rows show a Free item in a project with no workflow reading `positionScope: "none"` and `position: null`. They're observed in the move's answer, not in a read, and the When is a read. The no-project item, the ancestor's-workflow variant and the Attached-child clause aren't in it. The case rests on its settled carrier, `server/tests/routes/items.positioning.test.ts`, "TC-2.41, ATT-1.18: GET returns positionScope = "none" …", which this pass doesn't reopen. No gap. The Done row is outside TC-2.41's Then and doesn't contradict it.
  >
  > **Corrections after a red run**
  >
  > None in the brief.
  >
  > **Held-off cases**
  >
  > STAT-3.16 is deferred by Nathan, and this pass doesn't weigh it.
  >
  > **Proposed mappings**
  >
  > None. Every test in this pass carries its case's ID, and the Vitest tests are route tests that count without approval.
  >
  > **Cost verdicts**
  >
  > None. From what I can read, no test shows a signal: no gesture, clock, precise aim or look. The brief gave no run times. One to watch: `itemTracking.spec.ts` seeds once in `beforeAll`, so STAT-3.18's two `readApiState` calls read every item the file's earlier tests made. If that test runs past about 4 s, it should be weighed. The Vitest STAT-3.18 already holds the whole-table check, so the Playwright test could drop to the named items plus PE's workflow items.
  >
  > **Deferred**
  >
  > None.
- **2026-12-22, Phase 6, the Test Reviewer's second pass: confirming family 1, dissecting family 2** (tree `36532b72`), word for word. Routed: the nine test gaps are the QA Engineer's, closed in the Results. STAT-6.9–6.11 and STAT-11.1–11.5 each run once as an edit and once as a move, and STAT-11.1 reads `A2` and `B2` before their writes.

  > Test Reviewer: Story 5 Phase 6. Part 1 confirms family 1's gaps; Part 2 dissects family 2 on its first pass.
  >
  > **Tree:** 36532b729fad9599653b5efc2da243e33ecf2f60
  >
  > Family 1's six gaps are closed with no regression. Family 2 has two test gaps: STAT-6.9–6.11 and STAT-11.1–11.5 never use the edit, and STAT-11.1 doesn't read its two new items before their writes.
  >
  > **Part 1: confirming pass (family 1)**
  >
  > **STAT-2.2, `WE` with no workphase: closed.** `tests/api/itemTracking.spec.ts`, "STAT-2.2: an item’s trackingMode reads its saved Tracking choice, whatever its tracking in effect". `expectEmptyWorkflow(request, we.id)` reads GET `/workflows/:id` and asserts `workphases` equals `[]` before the creates. So E's half of "A and E read `workflow`, though each is tracked by Quick" now starts from the Given.
  >
  > **STAT-2.3, gap 1 (`WE` and `P0`): closed.** `tests/api/itemTracking.spec.ts`, "STAT-2.3: a create that names no tracking saves Workflow, wherever the item is made". Before the creates, `expectEmptyWorkflow(we)` asserts `WE` has no workphase, and `expectNoWorkflow(p0)` asserts GET `/workflows?projectId=<P0>` is `[]`. P0 is top-level, so having no workflow of its own means it uses none.
  >
  > **STAT-2.3, gap 2 (`isAttached` of the two children): closed.** Same test. After the creates, the parent's `children`, read through GET `/items/:id`, map title to `isAttached` and equal `{'child, Attached': 1, 'child, detached': 0}`. Both variants the When names are now shown to be what the test made.
  >
  > **STAT-3.15, X's saved choice before its writes: closed.** `tests/api/itemTracking.spec.ts`, "STAT-3.15: an edit or a move that leaves trackingMode out keeps the saved choice". The Given now asserts X reads `trackingMode: 'workflow'` and `workphaseId` Doing before the steps. So "*then* it is still saved as Workflow" now reads a before and an after.
  >
  > **STAT-3.17, Review's notification flag: closed.** `tests/api/itemTracking.spec.ts`, "STAT-3.17: quick with a workphase is refused, and quick with workphaseId: null is accepted". Before the When, Review's `triggersNotification` is read through GET `/workflows/:id` and asserted truthy. "No notification is raised" can no longer pass from a workphase that doesn't raise one.
  >
  > **STAT-3.12, can't tell on nested children: resolved, on the brief's report of the contract.** `tests/api/itemTracking.spec.ts`, "STAT-3.12: every answer that returns an item carries its saved trackingMode wherever it carries its status". The brief reports that only `ItemDetail` carries `children`, and that the board's rows and the rows of `/workflows/:id/items` carry none. On that report, the only nested child the Then can mean is a child inside an item's detail, and the test reads X's. I may not read `client/src/api/generated.ts`, so this rests on the brief's reading. If the contract is ever found to nest children elsewhere, the clause reopens.
  >
  > **Changed without a gap.** STAT-3.18 and STAT-3.19 each gained `expectEmptyWorkflow(we)` and `expectNoWorkflow(p0)` in their Given. Both only add Given reads, and every clause my last pass found proved is still asserted.
  >
  > **Regressions:** none.
  >
  > **Part 2: dissection (family 2)**
  >
  > **STAT-2.4: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "STAT-2.4: a Free item is tracked by its saved choice, and by Quick, whatever it is saved as, where Workflow cannot track it".
  > - Given asserted: W and Q are Free Backlog, W saved as Workflow and Q as Quick.
  > - A move naming only `active` leaves W Active in Todo and Q Active with no workphase, read as `quick`.
  > - After a return to Backlog, the deletion of both workphases and `active` again, each is Active with no workphase, and W still reads `workflow`.
  > - After a return to Backlog, a new workphase Next and `active` again, W is Active in Next, read as `workflow`, and Q is Active with no workphase.
  > - N is in P0, which `expectNoWorkflow` asserts uses no workflow. V has no project. Each is read as Backlog and `workflow`, and after `active` each is Active with no workphase.
  > - The deletes aren't read back, but a failed delete would leave W in Todo and fail the test, so the outcome guards it.
  >
  > **STAT-4.10: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "STAT-4.10: a create that names quick saves the item as Quick, and files it by that".
  > - `quick` and `active` with no workphase: 201, read as Quick, Active, no workphase and `positionScope` `"workflow"`. Its `position` is greater than that of `Last`, the only earlier item in WF's order, which is asserted to be in the workflow scope with a number. That shows "takes the end of `WF`'s order".
  > - `quick` with no status: Backlog, Quick, no workphase.
  > - `quick` and `done`: Done, Quick, with a numeric `completedAt`.
  > - `workflow` and `active`: Workflow, Active in Todo.
  >
  > **STAT-6.9: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-6.9: an item saved as Quick that enters Active with no workphase named holds none, though its workflow has workphases".
  > - Proved, through a move:
  >   - Given asserted: X is Free Backlog and Y Free Done, each Quick.
  >   - Each answers 200 and reads Active with no workphase, still `quick`.
  >   - The board places each where it places T, which is asserted to be Todo's column.
  >   - Y's `completedAt` is null.
  > - Gap, the variant the suite's preamble names: STAT-6's preamble says the edit and the move are both part of each case unless it names one kind. The When, "a write names only `status: active`", names neither, so the edit is part of the case, and no test here sends one. To close it, loop the write over `KINDS` (`writeBy`/`writeOk` in `tests/helpers/itemStatusSetup.ts`), with fresh items for each kind.
  >
  > **STAT-6.10: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-6.10: an attach and a detach keep the saved Tracking choice, and a write that attaches or detaches may set it".
  > - Proved, through a move:
  >   - Given asserted: P is Active in Doing. In each pair, X is Quick and Active with no workphase, Y Workflow and Active in Todo.
  >   - Attached naming no tracking, X reads `quick` and Y `workflow`. Detached, X is Free and Active with no workphase, and Y is Free and Active in Doing.
  >   - Starting again, attached naming `workflow` and `quick`, each is attached with no workphase and saved as named. Detached, X is Active in Doing and Y Active with no workphase.
  >   - Z, attached and asserted as Workflow, detached naming `quick`, is Free, Quick, and Active with no workphase.
  > - Gap: the edit kind (STAT-6's preamble). Every attach and detach here is a move. An edit takes a parent and the attachment flag too (wiki item-status §3.2), so it's part of the case.
  >
  > **STAT-6.11: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-6.11: a child created Attached is filed by its saved choice once detached".
  > - Proved, through a move:
  >   - Given asserted: P is Free and Active in Doing.
  >   - C, created Attached with `quick` and `active`, asserted Attached and Quick, is detached naming no workphase. It's Free and Active with no workphase, Quick, and the board places it where it places T, in Todo's column.
  >   - D, created the same way with no tracking, asserted Attached, is detached. It's Free and Active in Doing, saved as Workflow.
  > - Gap: the edit kind (STAT-6's preamble) for the detach.
  >
  > **STAT-9.7: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "STAT-9.7: a write that changes an item’s saved Tracking choice records an entry naming the choice it left and the one it entered".
  > - Given asserted: X is Free Backlog, saved as Workflow.
  > - `quick` adds exactly `Tracking changed from Workflow to Quick`. The exact list rules out a status or workphase entry.
  > - `workflow` adds exactly `Tracking changed from Quick to Workflow`.
  > - `workflow` again adds nothing.
  > - S, asserted Attached and saved as Workflow, made Quick, gains `Tracking changed from Workflow to Quick`.
  >
  > **STAT-9.8: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "STAT-9.8: a write that changes the tracking with the status or the workphase records the Tracking entry first".
  > - Given asserted: X is Active in Todo and saved as Workflow. Q is Backlog and saved as Quick.
  > - X made `quick` gains exactly `Tracking changed from Workflow to Quick`, then `Moved from "Todo" to no workphase`.
  > - Q, moved with `workphaseId` Review alone, gains three entries in this order: `Tracking changed from Quick to Workflow`; then one matching `/backlog.*active/`; then one containing `Review` and `no workphase`.
  >
  > **STAT-9.9: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "STAT-9.9: a create records no entry for the Tracking choice it starts with". The create with `quick` and `active` answers 201, and the item's activity holds exactly one entry, matching `/created/i`. The length of 1 rules out a Tracking, status or workphase entry.
  >
  > **STAT-11.1: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-11.1: a write that names a workphase for an item that ends Free saves it as Workflow, and workphaseId: null changes no choice".
  > - Proved, through a move:
  >   - Given asserted for A, B, D, S and Host: each of A, B, D and S is Quick. A is Active with no workphase, B Backlog, D Done. S is Attached to Host, which is Active in Doing.
  >   - `workphaseId` Review alone leaves each of A, B and D Active in Review, saved as Workflow.
  >   - S, detached naming Review, is Free, Active in Review, saved as Workflow.
  >   - W, asserted Workflow and Active in Doing, given `workphaseId: null`, is Active with no workphase, still Workflow, and the board places it in `invalid`, which is Unsorted's.
  >   - A create naming Doing and no tracking reads Active in Doing, saved as Workflow.
  > - Gap 1, the Given for "*Starting again*, … *then* each is Active with no workphase, still saved as Quick": A2 and B2 are new items, and neither is read before its write. That half reads an after without a before, so "still" isn't shown. To close it, assert A2 reads Quick and Active with no workphase, and B2 Quick and Backlog, before the writes.
  > - Gap 2: the edit kind (STAT-11's preamble). Every write here except the create is a move.
  >
  > **STAT-11.2: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-11.2: a change of tracking files a Free Active item by its new tracking".
  > - Proved, through a move:
  >   - Given asserted: X is Free, Workflow, Active in Doing.
  >   - `quick` leaves X Quick, Active with no workphase, placed where T is in Todo's column.
  >   - `workflow` then files it in Todo, saved as Workflow.
  >   - From a fresh Quick item, asserted Active with no workphase, `workflow` with Review leaves it Active in Review.
  >   - From another fresh Quick item, `workflow` with `workphaseId: null` leaves it Workflow, Active with no workphase, placed in `invalid`.
  > - Gap: the edit kind (STAT-11's preamble).
  >
  > **STAT-11.3: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-11.3: a change of tracking leaves the status and completedAt as they were, and a Backlog or Done item holds no workphase either way".
  > - Proved, through a move:
  >   - Given asserted: each is Workflow. B is Backlog with no workphase. D is Done with a numeric `completedAt` `t`. X is Active in Doing with `completedAt` null.
  >   - After `quick`, and after `workflow`: B is Backlog with no workphase, D is Done with `completedAt` `t` and no workphase, and X is Active with `completedAt` null. Each reads the mode named.
  > - Gap: the edit kind (STAT-11's preamble).
  >
  > **STAT-11.4: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-11.4: a write that names the choice an item already holds files nothing".
  > - Proved, through a move:
  >   - Given asserted: X is Workflow, Active in Doing. Q is Quick, Active with no workphase.
  >   - `workflow` for X and `quick` for Q each answer 200. X is still in Doing and Q still has no workphase.
  >   - Neither gains an activity entry.
  > - Gap: the edit kind (STAT-11's preamble).
  >
  > **STAT-11.5: Test gap,** for the QA Engineer. `tests/api/itemTrackingChanges.spec.ts`, "STAT-11.5: an Attached item’s change of saved choice files nothing until it is detached".
  > - Proved, through a move:
  >   - Given asserted: P is Active in Doing. S and T are Attached to P with own status `active`, S Workflow and T Quick.
  >   - `quick` for S and `workflow` for T each answer 200 and are stored as sent. Each is still Attached to P, with no workphase and status `active`.
  >   - The board lists each in `attached` and P in Doing's column, which shows each still a Stub in P's Card.
  >   - Detached naming nothing more, S is Free and Active with no workphase, and T is Free and Active in Doing.
  > - Gap: the edit kind (STAT-11's preamble), for the change of choice and for the detach.
  >
  > **TC-2.59: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "TC-2.59: a change of tracking keeps the item’s position, and reindexes nothing".
  > - Given asserted: A is Backlog at 1.0, X Active in Doing at 2.37, B Backlog at 3.0, each Workflow.
  > - `quick` for X answers with no workphase and `position` 2.37, and discloses no reindex (`reindexed` absent or empty).
  > - `workflow` answers with Todo and 2.37, and no reindex.
  > - B made Quick, then Workflow, reads 3.0 after each.
  > - `quick` with `{anchorId: A, side: before}` leaves B below 1.0, so before A, not at 3.0.
  >
  > **ATT-9.23: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "ATT-9.23: a detach of an item saved as Quick leaves it with no workphase".
  > - `seedAtt914` asserts the setup from ATT-9.14 on: R is top-level, Active in W1. D is a detached child of R, Active in W2. A is Attached to D and X Attached to A, each `active`. X is saved as Quick. B is Active in W3, for the ATT-9.20 write.
  > - The three freeing writes each answer 200: the detach, the reparent to root, and the detach under B. Each names no workphase.
  > - After each, X reads `isAttached` 0, Active with no workphase (so not W2), and `quick`.
  > - The board places X where it places R, which is Active in W1.
  >
  > **ATT-9.24: Proves the case.** `tests/api/itemTrackingChanges.spec.ts`, "ATT-9.24: a detached item saved as Workflow, under a Free ancestor tracked by Quick, is filed in the first workphase".
  > - The same setup, with X saved as Workflow.
  > - Given asserted: R is in W3. D is Quick and Active with no workphase, and the board places it in W1's column.
  > - Each of the three freeing writes answers 200 and leaves X Free and Active in W1, not W3, still `workflow`.
  >
  > **STAT-2.5: Proves the case.** `tests/api/itemStatus.spec.ts`, "STAT-2.5: an item keeps its type and what it holds when its saved Tracking choice changes (Task)" and "(Story)".
  > - Given asserted, for each type: X is Free, Active in Todo, saved as Workflow, of that type. `seedHoldingItem` asserts the description, one label, the comment and one attachment.
  > - After `quick` and after `workflow`, X reads the mode named, and `holdingsOf` (type, description, labels, comments and attachments, all through the API) equals the reading before.
  >
  > **Other carriers.** `server/tests/routes/items.tracking.test.ts` also has tests titled with STAT-6.9, STAT-6.10, STAT-6.11 and STAT-11.1–11.5. They weren't in this pass, and I haven't judged them. If one of them sends the edit, the coverage review can count it toward the edit-kind gap.
  >
  > **Corrections after a red run**
  >
  > None in the brief.
  >
  > **Held-off cases**
  >
  > STAT-3.16 was deferred by Nathan and isn't weighed in this pass.
  >
  > **Proposed mappings**
  >
  > None. Every test here carries its case's ID through a surface.
  >
  > **Cost verdicts**
  >
  > None. Family 2 runs in 0.06–0.39 s, and no test shows a signal: no gesture, clock, tight aim or look. The loops over `FREEING_WRITES` in ATT-9.23 and ATT-9.24 repeat a cheap API write across variants the Then names. Adding the edit kind to the eight gapped cases would roughly double their writes, which these run times easily allow.
  >
  > **Deferred**
  >
  > None.
- **2026-12-22, Phase 6, the Test Reviewer's third pass: confirming family 2, dissecting family 3** (tree `7315821b`), word for word. Nothing to route: family 2's gaps are closed, and family 3 has none.

  > Test Reviewer: Story 5 Phase 6. Part 1 confirms family 2's gaps; Part 2 dissects family 3 on its first pass.
  >
  > **Tree:** 7315821b7bcf8a73a783760ba3a086bb2f98d05d
  >
  > Both of family 2's gaps are closed, with no regression. Every family 3 case is proved, and this pass finds no gap.
  >
  > **Part 1: confirming pass (family 2)**
  >
  > **The edit kind, for STAT-6.9, 6.10, 6.11, 11.1, 11.2, 11.3, 11.4 and 11.5: closed.** In `tests/api/itemTrackingChanges.spec.ts`, each of these tests now runs inside `for (const kind of KINDS)`, with its title plus " (edit)" or " (move)", and seeds a setup of its own named with the kind.
  > - Every write the case's When names now goes through `writeOk(kind, …)` or `writeBy(kind, …)`. That includes STAT-6.9's `active`, STAT-6.10's attaches and detaches and its detach naming `quick`, and STAT-6.11's detaches. It also includes STAT-11.1's workphase writes, its detach naming Review and its `workphaseId: null` writes, the changes of tracking in STAT-11.2–11.4, and STAT-11.5's changes of choice and its detaches.
  > - So each case's edit and move are both asserted. The creates are unchanged, and none of these Thens asks a create to vary by kind.
  > - Every assertion my last pass found proved is still in each test.
  > - `writeOk` asserts its 200, so the setup writes that became `writeOk` still fail on a refusal.
  >
  > **STAT-11.1, gap 1 (A2 and B2 not read before their writes): closed.** Same file, "STAT-11.1: a write that names a workphase for an item that ends Free saves it as Workflow, and workphaseId: null changes no choice (edit)" and "(move)". Before their writes, A2 is asserted Active with no workphase and `quick`, and B2 Backlog and `quick`. So "still saved as Quick" now reads a before and an after.
  >
  > **Regressions:** none. `placeOnBoard` now also reports `noWorkphase`. That doesn't change what STAT-11.1 and STAT-11.2 assert: W and the cleared item must be exactly `['invalid']`, so an item that also sat in `noWorkphaseItems` would fail them, not pass them.
  >
  > **Part 2: dissection (family 3)**
  >
  > **TC-7.21: Proves the case, with its two tests together.**
  > - `tests/api/itemReparenting.spec.ts`, "TC-7.21: a Free item moved back under an item of a project that uses no workflow leaves the order". This is the newly unskipped test, so it now counts.
  >   - Given asserted: X is moved under B and reads `position` 7, `positionScope` `"workflow"`. B, pinned at 6, is the workflow's only other item.
  >   - Clause "*When* `X` is reparented back under an item in `P0`, *then* its position is `null` and its `positionScope` is `"none"`": the move under `home`, an item in P0, answers through `moveItem`, which checks the status. Its answer reads `position` null and `positionScope` `"none"`.
  > - The other carrier, read only as such: "TC-7.21: a Free item moved from a project that uses no workflow under an item of one that uses a workflow enters the order". It carries the other clauses:
  >   - X (Backlog) takes 7 in the workflow scope, and Y (Active) takes 8.
  >   - An anchor and a side place the item between `first` and `b`.
  >   - The placement row uses X2, a third Backlog item in P0 with no position, not X's first write. It's the same starting state, so it isn't a gap.
  >
  > **ATT-5.16: Proves the case.** `tests/api/itemReparenting.spec.ts`, "ATT-5.16: a Free item reparented out into a project that uses no workflow keeps its status and loses its workphase and its place in an order".
  > - Given asserted: `expectNoWorkflow(P0)`. X is Free and Active in w1, with a numeric position. X2 is X's detached child, Active in w1. Y is Backlog with a numeric position. Z is Done with a numeric `completedAt`.
  > - X reparented under B and staying Free, naming no workphase: X and X2 each read `projectId` P0, Active, no workphase, `position` null and `positionScope` `"none"`.
  > - Y reparented the same way reads P0, Backlog, `position` null.
  > - Z reads P0, Done, with `completedAt` unchanged.
  > - A move naming `workphaseId` w1 is refused with a 400 for each of X, X2, Y and Z. ATT-5 has no edit-and-move preamble, so one kind is enough.
  >
  > **ATT-5.19: Proves the case.** `tests/api/itemReparenting.spec.ts`, "ATT-5.19: an Active item that arrives in a project that uses a workflow is tracked by its saved choice".
  > - Given asserted: `expectNoWorkflow(P0)`. X, Y and C are each Active, with no workphase and `isAttached` 0. X and C are `quick` and Y is `workflow`, and C was created as X's detached child. B is placed in w2's column on a board with a column over each workphase.
  > - X and Y reparented under B, staying Free, each answer 200.
  > - X, Y and C then read `projectId` P2, Active, no workphase, each still saved as it was.
  > - The board places X and C exactly at `column:<w1>`, so neither is in `invalidItems`, and Y exactly at `invalid`.
  >
  > **TC-7.26: Proves the case.** `tests/api/itemReparenting.spec.ts`, "TC-7.26: a project that comes to use a workflow, having used none, places its Free Backlog and Active items that hold no position at the end of the order, oldest first".
  > - Given asserted, for each write kind:
  >   - A is at 1.0 and B at 2.0, both top-level, in a new workflow, so they're its whole order.
  >   - `expectNoWorkflow(N)`.
  >   - X is Backlog with no position, created at 10:00 by `pinItemCreatedAt`, read back through the API. Y is Active with no position, created at 09:00. Z is Done with no position.
  >   - S is Attached to X with a numeric sibling position `s`.
  > - "By whichever project write reparents it": the loop runs both `moveProject` and `updateProject`. After each, Y reads 3, X 4, Z null and S `s`.
  > - Starting again, a workflow created for N: Y reads 1.0 and X reads 2.
  > - The tie: two items both read `createdAt` 09:00 and position null. After the move, the one whose id sorts first reads 3 and the other 4. The test sorts with JS string order, which matches byte order for ASCII ids.
  >
  > **TC-7.27: Proves the case.** `tests/api/itemReparenting.spec.ts`, "TC-7.27: the items of a project’s descendants that come to use the workflow through it join one oldest-first order with its own".
  > - Given asserted:
  >   - `expectNoWorkflow` for N and for N1, which N's lack of a workflow makes N1 use none.
  >   - X is Backlog with no position, created at 10:00. Y is Backlog with no position, created at 09:00. V is Active with no position, created at 11:00.
  >   - Q is at 5.0 with `effectiveWorkflowId` W2.
  >   - A and B are at 1.0 and 2.0, from `seedOrderedWorkflow`.
  > - After N is moved under U, Y reads 3, X 4 and V 5. That's one oldest-first order across N and N1, since N's own X lands between N1's Y and V.
  > - Q still reads 5.0, with `effectiveWorkflowId` W2.
  >
  > **BCU-5.15: Proves the case.** `tests/api/boards.spec.ts`, "BCU-5.15: noWorkphaseItems lists each Free, Active item when the workflow has no workphase, whatever it is saved as".
  > - Given asserted, by `seedNoWorkphaseBoard`:
  >   - `expectEmptyWorkflow(WE)`.
  >   - X and Q are Free and Active with no workphase, X `workflow` and Q `quick`.
  >   - B is Free Backlog, D Free Done, and S Attached to X.
  > - On WE's board, `unsorted.noWorkphaseItems` is exactly X and Q, so it holds neither B, D nor S. `invalidItems` and `uncovered` are `[]`.
  > - B is placed exactly in `backlog` and D in `done`. S is placed exactly in `attached`, and its row's `parentId` is X, which shows it a Stub in X's Card.
  > - A workflow with a workphase holds an item in Todo, an Active Quick item with no workphase, a Backlog item and an Active Workflow item cleared to no workphase, read Active with none. Its board's `noWorkphaseItems` is `[]`.
  >
  > **BCU-5.16: Proves the case.** `tests/api/boards.spec.ts`, "BCU-5.16: needsAttention is true when noWorkphaseItems holds anything".
  > - The same Given, through `seedNoWorkphaseBoard`.
  > - Read first, `noWorkphaseItems` is X and Q, `invalidItems` and `uncovered` are `[]`, and `needsAttention` is `true`.
  > - With X and Q made Backlog, `noWorkphaseItems` is `[]` and `needsAttention` is `false`.
  >
  > **Helper change:** the brief listed it, and it's sound. `readBoardItems` now requires `unsorted.noWorkphaseItems` to be a list and gathers its items. `placeOnBoard` reports `noWorkphase`. Both read the board's answer and nothing the test sets. The new list only widens what `readApiState` and `placeOnBoard` see.
  >
  > **Corrections after a red run**
  >
  > None in the brief.
  >
  > **Held-off cases**
  >
  > STAT-3.16 was deferred by Nathan and isn't weighed in this pass.
  >
  > **Proposed mappings**
  >
  > None. Every test here carries its case's ID through a surface.
  >
  > **Cost verdicts**
  >
  > None. Family 2's corrected tests run in 0.04–0.21 s and family 3's in 0.08–0.39 s. No test shows a signal: no gesture, clock, tight aim or look. TC-7.26's four seeded setups buy clauses its Then names: both project writes, the workflow created for N, and the tie.
  >
  > **Deferred**
  >
  > None.
- **2026-12-22, Phase 6, the Test Reviewer's first pass on family 4** (tree `d1433970`), word for word. Routed: ATT-10.13's case gap, whether "no workphase" means the field is left out or may be `null`, goes to the Test Planner desk. `unsortedGroup`'s note is recorded in the Results.

  > Test Reviewer: Story 5 Phase 6, family 4. A first-pass dissection.
  >
  > **Tree:** d14339701ea417494374e498e46950643158b64c
  >
  > Eleven of the twelve cases are proved. ATT-10.13's Then reads two ways on one point and goes to the Planner as a case gap; its test asserts every clause under one reading. There are no test gaps, no rule gaps and no cost verdicts. The brief carried no reasons.
  >
  > **Verdicts by case**
  >
  > **STAT-1.6: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "STAT-1.6: an item tracked by Quick holds no workphase, and one it holds is never read".
  > - Given asserted: Q reads Quick, Active, with no workphase and Free. `seedStatusSetup` builds a column over each workphase.
  > - Q's workphase is written by `pinItemWorkphase`, first to Doing, then to a workphase of another workflow. After each edit, every clause is asserted:
  >   - In the API, `placeOnBoard` is exactly `column:<Todo>`, `unsorted.invalidItems` doesn't list Q, and `needsAttention` is `false`.
  >   - In the drawn board, after reopening it, Q's Card is in the Todo column and not in the Doing column.
  >   - Q reads `active` and `quick`.
  > - The stored workphase is never read back, which the Then allows ("not asserted").
  >
  > **BCU-1.13: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "BCU-1.13: a Free Active item tracked by Quick shows where the board shows its first workphase’s items".
  > - Given asserted: Q is Quick, Active, with no workphase and Free. The columns are seeded on a bare workflow, which starts with none. The drawn column "Todo – Doing" confirms A's range.
  > - Read and drawn: `placeOnBoard` is exactly `column:<Todo>`. Q's Card is in "Todo – Doing" and in neither "Review" nor "Unsorted".
  > - With A expanded: Q is in the Todo sub-row region and not in the Doing one, and the API still places it at `column:<Todo>`.
  > - With A deleted: the API places Q at `uncovered:<Todo>`. In the drawn board Q is in Unsorted's Todo group, not under "Unknown workphase", and drawn once.
  > - At each step, `invalidItems` doesn't list Q.
  >
  > **BCU-1.14: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "BCU-1.14: a project that comes to use a workflow, having used none, brings its items to the workflow’s boards".
  > - Given asserted: `expectNoWorkflow` for N and N1. B is Backlog, D Done, Q Active and Quick, X and Y Active and Workflow, each Free with no workphase.
  > - After `moveProject(N under U)`, the API places B in `backlog`, D in `done`, Q in `column:<W1>`, and X and Y in `invalid`, and `invalidItems` is exactly X and Y.
  > - In the drawn board: B is in the Backlog column, D in Done, Q in the W1 column, X and Y in the "Unknown workphase" group, and Q not in that group.
  >
  > **BCU-4.9: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "BCU-4.9: a workflow that gains its first workphase files no item into it".
  > - Given asserted: `expectEmptyWorkflow(WE)`. X is Active and Workflow, Q Active and Quick, each Free with no workphase. Each one's activity is read before the When.
  > - After W1 is created:
  >   - Both still hold no workphase and keep their saved choice, and neither's activity gains an entry.
  >   - `invalidItems` is exactly X, `noWorkphaseItems` is `[]`, and Q is placed at `uncovered:<W1>`.
  >   - In the drawn board, X is in "Unknown workphase" and Q in Unsorted's W1 group.
  > - After a column over W1 is created: Q is at `column:<W1>` and X at `invalid`, in the API and in the drawn board.
  >
  > **BCU-5.17: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "BCU-5.17: Unsorted heads its group for a workflow with no workphase Active (no workphases), and the attention badge shows".
  > - The Given is BCU-5.15's board, through `seedNoWorkphaseBoard`, which asserts every part of it.
  > - Drawn: the Unsorted group whose heading text is exactly "Active (no workphases)" holds X's and Q's Cards. S's row (`itemRow`, the Card and Stub rows' attribute) is inside X's Card, so S shows as a Stub there.
  > - Unsorted shows the "needs attention" text. That's the badge locator the settled Unsorted specs use (`unsorted-filing.spec.ts`, `boards-layer.spec.ts`).
  > - The heading's look isn't asserted, as the Then allows.
  >
  > **TC-4.6: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "TC-4.6: a Free Active item tracked by Quick is sorted among the first workphase’s region by the workflow’s order".
  > - Given asserted: One is in W1 at 1, Three in W2 at 3, and Q is Quick and Active with no workphase at 2, each read after every item was pinned. The merged column covers W1–W2.
  > - Rendered, "W1 – W2" reads One, Q, Three. The test waits for Three to be visible before `titlesIn`.
  > - Expanded, the W1 sub-row reads One, Q and the W2 sub-row Three alone.
  >
  > **ATT-10.13: Case gap,** for the Test Planner. Under the reading that the create leaves the field out, the test asserts every clause. `tests/ui/quick-items-board.spec.ts`, "ATT-10.13: the add form of the column covering the first workphase has a Quick option, off by default, that creates an Active item saved as Quick".
  > - Given asserted: In A is Active in W1 and In B Active in W2, both Free. Waiting, a Backlog item, also counts in the order clause.
  > - Proved:
  >   - Opened, A's form shows a "Quick" checkbox, unchecked.
  >   - With it on, exactly one write is sent: a POST whose body holds the title, `status: active` and `trackingMode: quick`, with no `workphaseId` property.
  >   - The new Card is visible in A and is its last Card.
  >   - A fresh read shows it Quick, Active, with no workphase and Free. Its position is greater than that of each of the three other Free non-Done items in the order from `/workflows/:id/items`.
  >   - Reopened, the option is unchecked again. Left off, the create reads Workflow and Active in W1.
  > - The two readings, of "the create names `status: active` and `trackingMode: quick`, and no workphase":
  >   - Wiki item-positioning §2.2 says naming a field is having it in the body, whatever it holds, so "no workphase" means the field is left out.
  >   - Wiki item-status §4.7 and §4.3 say `workphaseId: null` names no workphase, so a body with `workphaseId: null` would also follow the Then.
  >   - The test pins the first reading (`not.toHaveProperty('workphaseId')`), so a client that sends `null` would fail it. The Planner should say which reading the Then means. Until then the test proves the case under the left-out reading.
  >
  > **ATT-10.14: Proves the case.** `tests/ui/quick-items-board.spec.ts`, "ATT-10.14: no other column’s add form has a Quick option, and none does when no column covers the first workphase".
  > - Given: ATT-10.13's board.
  > - `formOf` opens a form and waits for its title field before it looks for the option. W1's form shows the option, a positive control showing the lookup finds one where one is drawn. W2's form has none.
  > - With A deleted, no W1 column is drawn, and W2's form, opened, has none.
  >
  > **ATT-10.15: Proves the case.** `tests/ui/item-sheet-tracking.spec.ts`, "ATT-10.15: the Sheet’s add-child form has a Quick option, off by default, that saves the new child as Quick".
  > - Given asserted: P is Active in W1 and Free.
  > - With P's Sheet open and its add-child form shown, the "Quick" checkbox is unchecked, each time the form is opened.
  > - Added with the option on, a fresh read of the created child shows `parentId` P, `isAttached` 1, no workphase and `quick`.
  > - Added with it off, the same, with `workflow`.
  >
  > **STAT-11.6: Proves the case.** `tests/ui/item-sheet-tracking.spec.ts`, "STAT-11.6: the Sheet’s Tracking control writes the item’s trackingMode alone, and the board shows the item where its new tracking places it".
  > - Given asserted: X is Active in Doing, Workflow and Free. `seedStatusSetup` builds a column over each workphase.
  > - Opened, the Tracking control is visible with the value `workflow`.
  > - Set to Quick: after the answer and the quiet interval, the page's writes are exactly one PUT to `/api/items/<X>` with body `{trackingMode: 'quick'}`. X's Card is in Todo's column and not in Doing's. A fresh read shows Active, Quick, with no workphase.
  > - Set to Workflow: the writes since the first are exactly one PUT with `{trackingMode: 'workflow'}`. X's Card is in Todo's column, and a fresh read shows Active, Workflow, in Todo.
  > - "Without a reload": `watchBoardLoads` records no board GET across both changes, so neither reloaded the board.
  >
  > **STAT-11.7: Proves the case.** `tests/ui/item-sheet-tracking.spec.ts`, "STAT-11.7: a Tracking change the API refuses shows the API’s message in the Sheet".
  > - Given asserted: `expectEmptyWorkflow(WE)`. Q is Active, Quick and Free, and the API places it at `noWorkphase`. The Sheet is opened from Q's Card in the drawn "Active (no workphases)" group.
  > - Set to Workflow, the write is refused: its PUT answer isn't ok. The answer's `error`, a non-empty string, is shown verbatim in the Sheet.
  > - Afterwards Q still reads `quick`, the API still places it at `noWorkphase`, and its Card is still drawn in the same group.
  >
  > **STAT-11.8: Proves the case.** `tests/ui/item-sheet-tracking.spec.ts`, "STAT-11.8: the Tracking control is shown for a Free item, and not for an Attached one".
  > - Given asserted: P is Active in Doing and Free, and S is Attached to P.
  > - P's Sheet shows the control.
  > - S's Sheet, opened from S's Stub row, shows S's heading and its Children section, which shows the Sheet is drawn from S's read. It has no Tracking control.
  >
  > **Helper changes**
  >
  > **`tests/helpers/boardLocators.ts::unsortedGroup`: confirmed, with one note.**
  > - It observes the app's drawn page. It finds Unsorted by its group role, then the child of Unsorted's body whose text includes the exact heading. Its header says the groups have no accessible name, so it reads the layout.
  > - The note: the filter matches any group holding an exact text equal to `label`, a Card's title included. A Card titled like an Unsorted heading, such as a Card titled "Todo" in another group, would make the locator match a second group. No test here has such a title, so the locator holds for this family. It's worth remembering if a later spec titles a Card after a workphase.
  >
  > **`tests/helpers/itemStatusSetup.ts::seedNoWorkphaseBoard`: confirmed.**
  > - Its body matches the version I dissected in `tests/api/boards.spec.ts` at tree 7315821b. It's now exported and also returns `pe`.
  > - `boards.spec.ts`'s BCU-5.15 and BCU-5.16 import it, with their Givens unchanged.
  >
  > **Used from earlier families:** `pinItemWorkphase`, `placeOnBoard`, `readApiJson`, `expectEmptyWorkflow`, `expectNoWorkflow`, `seedStatusSetup`, `seedEmptyWorkflowProject` and `seedActiveInDoing`. Each is used as its header describes. `pinItemWorkphase` writes through the test route, and the Then leaves the stored value unread.
  >
  > **Corrections after a red run**
  >
  > None in the brief.
  >
  > **Held-off cases**
  >
  > None in this family.
  >
  > **Proposed mappings**
  >
  > None. Every test here carries its case's ID through a surface.
  >
  > **Cost verdicts**
  >
  > None. Family 4 runs in 0.59–1.94 s. The quiet intervals in STAT-11.6 (`settledWrites` twice, `settledLoads` once) are the test's own waits, not the app's clocks. Each buys a clause the Then states: "one write … and no other field", and "without a reload". No test shows another signal.
  >
  > **Deferred**
  >
  > None.
  >
  > **Files**
  >
  > - c:\Users\natha\Dev\KanbanApp\tests\ui\quick-items-board.spec.ts
  > - c:\Users\natha\Dev\KanbanApp\tests\ui\item-sheet-tracking.spec.ts
  > - c:\Users\natha\Dev\KanbanApp\tests\helpers\boardLocators.ts
  > - c:\Users\natha\Dev\KanbanApp\tests\helpers\itemStatusSetup.ts
  > - c:\Users\natha\Dev\KanbanApp\tests\api\boards.spec.ts
- **2026-12-22, Phase 6, the Test Planner desk on ATT-10.13's case gap.** Its answer: the Then reads one way. "And no workphase" says what the create names, and a write names no workphase by leaving the field out or by sending `null` (wiki row-references §2; item-status §4.3, §4.7 and §3.4). Item-positioning §2.2 covers what a move must carry, not a create. So a body with `workphaseId` left out and one with `workphaseId: null` both follow the Then, and only a body naming a workphase id contradicts it. No session needed. The QA Engineer's test now accepts either body.
- **2026-12-22, Phase 6, the Test Reviewer's fourth pass: confirming ATT-10.13, dissecting family 5** (tree `19a2048d`), word for word. Nothing to route: ATT-10.13's case gap is closed, family 5 has no gap, the correction after the red run is accepted, and both cost verdicts are Keep.

  > Test Reviewer: Story 5 Phase 6. Part 1 confirms family 4's ATT-10.13. Part 2 dissects family 5 on its first pass.
  >
  > **Tree:** 19a2048d79ad5444d7a9ad1392790530e52b997d
  >
  > ATT-10.13's case gap is closed. All six family 5 cases are proved, the correction after the red run is accepted, and two cost verdicts are both Keep. There are no gaps. The brief carried no reasons.
  >
  > **Part 1: confirming pass (family 4)**
  >
  > **ATT-10.13, the case gap on "and no workphase": closed.** `tests/ui/quick-items-board.spec.ts`, "ATT-10.13: the add form of the column covering the first workphase has a Quick option, off by default, that creates an Active item saved as Quick".
  > - The desk's answer, in the plan's Review log ("the Test Planner desk on ATT-10.13's case gap"): the Then reads one way. A body that leaves `workphaseId` out and one that sends `workphaseId: null` both follow it, and only a body naming a workphase id contradicts it.
  > - The change: `expect((create.body as { workphaseId?: unknown }).workphaseId ?? null).toBeNull()`. That accepts the field left out or `null`, and fails on an id, exactly the desk's reading.
  > - The clause "the create names `status: active` and `trackingMode: quick`, and no workphase" is now asserted as the Then means it.
  >
  > **Regressions:** none. Every other assertion in the test is as my family 4 pass found it: one POST, title and `QUICK_ACTIVE` in the body, the Card last in A, the fresh read, the order, and the option-off create.
  >
  > **Part 2: dissection (family 5)**
  >
  > All tests are in `tests/ui/drag-quick-card.spec.ts`.
  >
  > `seedQuickCardBoard` asserts the Given of DRAG-3.47, 3.48, 3.49 and 3.50 through the API before the board opens:
  > - T1 is Active in Todo at 1.
  > - Q is Active, Quick, with no workphase, Free, at 2.
  > - D1 is Active in Doing at 3.
  > - R1 is Active in Review.
  > - Columns A (Todo–Doing) and B (Review) are seeded on a bare workflow, which starts with none.
  >
  > Once the board is open, it asserts A's drawn order: T1, Q, D1 merged. Expanded, the Todo sub-row reads T1, Q and the Doing sub-row D1.
  >
  > **DRAG-3.47: Proves the case.** "DRAG-3.47: a Quick Card set back down in the middle band of the region holding the first workphase writes nothing (merged)" and "(expanded)".
  > - Gesture:
  >   - `popOutQ` picks Q up in A, rests in the gap between A and B, and waits for `popped-out`.
  >   - `settleOnBandOf(…, 'middle')` aims at the middle band of A, or of the Todo sub-row when expanded.
  >   - The machine's `data-drag-band` is `middle`, and its state still `popped-out` before the release. `POP_OUT_ONLY_NO_SNAP` never pops in, so this is "released without popping in".
  > - Clause "nothing is written: no request is made, and `Q` is still saved as Quick, with no workphase, at `2.0`": `settledWrites` holds no page write. Q reads Active, Quick, no workphase, position 2.
  > - The expanded test asserts "nothing is written either" the same way, from the Todo sub-row.
  >
  > **DRAG-3.48: Proves the case.** The four `REPOSITIONS` tests, "DRAG-3.48: a Quick Card repositioned in the region holding the first workphase names no workphase, and stays Quick: …".
  > - **"released in A’s top band"**: the machine reads `top` and `popped-out` before the release. `expectOneMove` requires exactly one move with body exactly `{anchorId: T1, side: 'before'}`, so it names no workphase and no tracking. After the answer, Q is still Active and Quick with no workphase, and A reads Q, T1, D1.
  > - **"released in A’s bottom band"**: the same checks, with the body exactly `{anchorId: D1, side: 'after'}`. A reads T1, D1, Q.
  > - **"popped into A and released with the side highlight on D1, after it"**:
  >   - `SUSTAINED` pops in. The test waits for `data-drag-context` to be A's column region and the state `locked`.
  >   - It aims at D1 and leans the carried copy above the ghost's middle. `dropLineOn` polls to `{row: D1, side: 'after'}`, which reads the app's drop line on the row the side highlight names.
  >   - The body is exactly `{anchorId: D1, side: 'after'}`. Q is still Quick with no workphase, and A reads T1, D1, Q.
  > - **"released in the Todo sub-row’s top band, A expanded"**: the machine reads `top` and `popped-out`. The body is exactly `{anchorId: T1, side: 'before'}`, Q is still Quick, and the sub-row reads Q, T1.
  > - `releaseMove` waits for the move's successful answer, so each "after each answer" clause is read after the answer lands.
  >
  > **DRAG-3.49: Proves the case.** The four `OTHER_REGIONS` tests, "DRAG-3.49: a Quick Card dropped in another workphase’s region takes that workphase, and is saved as Workflow: …".
  > - B's top, middle and bottom bands, the three variants "any of B's bands" names:
  >   - Each aim is asserted by the machine's band, at `popped-out`.
  >   - `expectOneMove` requires the body to be exactly `{workphaseId: Review, anchorId: R1, side: 'before'}`, `{workphaseId: Review}` or `{workphaseId: Review, anchorId: R1, side: 'after'}`. Those are the placements of DRAG-3.1, DRAG-3.3 and DRAG-3.2.
  >   - Once the answer lands, Q reads Active in Review, saved as Workflow, and its Card is in B.
  > - "the Doing sub-row, A expanded": Q is popped out of the Todo sub-row and released in the Doing sub-row's middle band. The body is exactly `{workphaseId: Doing}`, and Q reads Active in Doing, saved as Workflow, with its Card in that sub-row. The Then names no band here, so the middle band is a fair aim.
  >
  > **DRAG-3.50: Proves the case.** "DRAG-3.50: a Quick Card dropped on the Backlog or Done column keeps its saved choice (Backlog)" and "(Done)".
  > - Given: each list is asserted to hold no Card, so it's one zone (DRAG-3.38, DRAG-3.41). The test aims at `singleBandPoint` and checks `popped-out` before the release.
  > - The body is exactly `{status: 'backlog'}`, or exactly `{status: 'done'}`. An empty list has no placement, so "with the band's placement and no workphase" is met.
  > - Q then reads Backlog (or Done), still Quick, with no workphase, and its Card is in that column.
  >
  > **DRAG-5.25: Proves the case.** "DRAG-5.25: a Stub of a Quick Card counts as in the first workphase, so detached in place it’s filed there (merged)" and "(expanded)".
  > - Given asserted: Q is Active, Quick, with no workphase, Free, and its Card is drawn in "Todo – Doing". X is Attached to Q, saved as Workflow.
  > - The seeded T1, in Todo, is a resting point beside Q. It isn't part of the Then's Given, and no clause depends on its absence.
  > - Gesture:
  >   - X's Stub is picked up in Q's expanded section, and `data-drag-context` is Q's Descendants region.
  >   - The cursor rests on T1, and after `popDelayMs` the context is A's column region, or the Todo sub-row when expanded. That's the detach by popping out to A, then released there.
  > - Clause "the request names `status: active` and `Todo`": exactly one write, a PATCH to X's move, whose body matches `{isAttached: false, status: 'active', workphaseId: Todo}`. Other fields are allowed, and the Then doesn't forbid them.
  > - Clause "`X` is Free, Active in `Todo`, and saved as Workflow": X reads `isAttached` 0, parent Q, Active, Todo, `workflow`.
  > - The expanded test asserts "the request names `Todo` too" the same way.
  >
  > **BCU-5.18: Proves the case.** "BCU-5.18: an item dragged out of the Active (no workphases) group to the Backlog or Done column takes that status, and keeps its saved choice (Q to Backlog)" and "(X to Done)".
  > - Given: BCU-5.15's board, through `seedNoWorkphaseBoard`, which asserts all of it. The Card is drawn in the "Active (no workphases)" group.
  > - Gesture: picked up in the group, the drag is `popped-out` with no context, and is released over the centre of the Backlog (or Done) column's region.
  > - Clause "the write names `status: backlog` and no workphase": exactly one write, a PATCH to the item's move, whose body includes `status: 'backlog'` (or `'done'`), with `workphaseId` left out or `null`. That's the desk's reading of "no workphase".
  > - Clause "once its answer lands …": Q reads Backlog and `quick`, or X reads Done and `workflow`, and the Card is in that column.
  >
  > **Corrections after a red run**
  >
  > **DRAG-3.48's top-band, bottom-band and expanded top-band aims: accepted.**
  > - Before, `settleOnTopBand` / `settleOnBottomBand` started from the region's `[data-carve-zone]`. The zone isn't drawn in the region Q was picked up from, so the wait timed out.
  > - After, the cursor rests at the region's horizontal middle, 2 px inside its top or bottom edge. Those are the same bounds `settleOnBand`'s own nudge clamps to.
  > - Before the release, the test asserts the machine's `data-drag-band` is `top` or `bottom` and the state `popped-out`.
  > - This changes only how the gesture is aimed. The band the Then names is still confirmed by the app's own verdict before the release. Every assertion after the release is unchanged: the exact move body, Q still Quick with no workphase, and the drawn order.
  >
  > **Held-off cases**
  >
  > None in this family.
  >
  > **Proposed mappings**
  >
  > None. Every test here carries its case's ID through a surface.
  >
  > **Cost verdicts**
  >
  > - **DRAG-3.48, the three band aims: Keep.**
  >   - The signals: one correction to their aim, and an aim at a narrow band at the region's edge.
  >   - What it buys: the top-band and bottom-band clauses the Then states, in A and in the Todo sub-row.
  >   - Is the failure unique: the machine's band is asserted before the release, so a missed aim fails loudly at that check, not with a wrong request. The run is steady (`qa-s5p6-f5-b.json` and `-c`) and under 3.4 s.
  >   - A second correction to these aims would call for Simplify: keep one band release as the surface test, and prove the rest of the band-to-request matrix in the client's drag-request module (Phase 5's Vitest half).
  > - **DRAG-3.49, B's three bands: Keep.**
  >   - The signal: one gesture repeated across variants that differ mainly in aim and outcome.
  >   - What it buys: the Then names all three ("any of `B`'s bands"), so each run buys a stated clause. Each also shows the server saving Q as Workflow from that band's request, which a client-module test can't.
  >   - Each runs under 3.4 s and passed on its first run.
  >
  > **Deferred**
  >
  > None.
  >
  > **Files**
  >
  > - c:\Users\natha\Dev\KanbanApp\tests\ui\drag-quick-card.spec.ts
  > - c:\Users\natha\Dev\KanbanApp\tests\ui\quick-items-board.spec.ts
  > - c:\Users\natha\Dev\KanbanApp\docs\planning\epic-4-stories\story-5-free-quick-items.md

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
- **2026-12-22, Phase 6 (PO):** the built passages' markers are cleared, as the living-docs handoff lists them, and the passages they replace are deleted, each folded into its paragraph. The markers left are the ones the handoff names as not this story's. One consistency fix goes with them: item-status §4's opening sentence now says a workphase belongs to an item only while it's Free and Active "and tracked by Workflow", as §2.1 does. Three of the Coder's Triage entries are raised with Nathan: `workflow` refused for an item already saved as Workflow (Phase 4), D16's undisclosed reindex (Phase 4), and positions kept by a project's move out of every workflow (Phase 4).
- **2026-12-22:** Triage ruled by Nathan, walked through with the Architect: the 23 entries from Phases 3–5, each with a Ruled line.
  - **Taken:**
    - a write that names the Tracking choice an item already holds isn't refused, which runs as a round (Open questions);
    - TREE-10.1's Given, from the handoff;
    - TC-2.55's test folded into TC-2.58's at close;
    - Cross-Project Item Moves' citations, now fixed.
  - **Deferred** to Cross-Project Item Moves, entry 2, where they landed:
    - an item that comes back into a workflow keeps its old position;
    - D16's placement isn't disclosed;
    - an open board doesn't read again.
  - **Dropped:** the other 16, as implementation or resolved.
  - **Not yet ruled:** the Coder's Phase 5 entry on lines that two plans cite, added during the walk-through.
- **2026-12-22:** the Coder's Phase 5 entry on lines that two plans cite taken by Nathan. `mvp-deferrals.md` and Board Rework cite the new lines.
- **2026-12-22:** the QA Engineer's Phase 6 questions ruled by Nathan:
  - **The two test hooks are built** as test helpers kept apart from the app's API (Open questions).
  - **STAT-3.16's test is deferred** to a new [MCP Hardening](../tech-debt-stories/hardening/mcp-hardening.md) story. The case stays `Open`, and that story asks whether the MCP tools belong in the wiki and the test plan.
  - **DRAG-5.25 is kept,** as two tests.

  The plan for the tests, its five families, waits for Nathan's approval.
- **2026-12-22, Phase 6 (the Test Planner):** the handoff applied to the test plans, the checklist's step 3.
  - **`Planned` → `Open`:** all 54 of Scope's Planned cases, since each passage they come from is now live. The three left `Planned` aren't this story's: STAT-10.1 and STAT-10.3 (item-status §7.2) and ATT-1.10 (item-attachment §12), whose markers stay.
  - **Deleted:** STAT-3.5 and TC-2.55, as Scope lists. STAT-3.7's link now points to TC-2.58. Until their three tests are re-titled, `check:docs` has 3 hits (`server/tests/routes/items.status.test.ts` and `tests/api/itemStatusWrites.spec.ts` for STAT-3.5, `server/tests/routes/items.placement.test.ts` for TC-2.55), so `npm run check` fails on them.
  - **The handoff's test-plan cases:**
    - TREE-10.1's Given now creates `W3` from a template, so it has workphases. That matches the Coder's test (Triage, taken).
    - BCU-5.8's and BCU-5.9's titles stay. Each still holds: §10's `invalidItems` lists only items tracked by Workflow, and BCU-5.9 is about two of the three lists. BCU-5.8 now points to BCU-1.13 and BCU-5.15 for a Quick item, and BCU-5.9 to BCU-5.16 for the third list. BCU-5.9's Given gives its workflow workphases, since a workflow with none lists an Active item in `noWorkphaseItems`, so `needsAttention` would be `true`.
  - **Wherever the handoff lands:** the same gap in five more cases that bring an Active item into a workflow whose workphases they don't give: TREE-10.2, TREE-9.2, BCU-1.6, BCU-1.12 and TC-7.20. Each Given now says the workflow has workphases. No Then changed, and the Automated ones keep their status.
  - **No `Pending PO` case and no check-back is open.**
  - **Waiting, the Open questions' round:** STAT-3.18 is revised once the PO writes §3.4's exception. Two of its clauses name `workflow` for an item already saved as Workflow and expect a refusal: `X`, saved as Workflow by the setup, in the reparent under `N`; and `G`, which the Given doesn't save as Quick. Each needs its item saved as Quick, or moves to the new case.
- **2026-12-22, the PO, the round's step 1:** item-status §3.4's exception is written as a Planned passage, with Nathan's reason. An edit or a move that names `workflow` for an item already saved as Workflow isn't refused, and changes no choice. A create has no saved choice, so its refusal stands. §4.7's example said `{ "trackingMode": "workflow" }` is refused once `X`, saved as Workflow, is reparented into a project that uses no workflow, so a Planned passage replaces that clause: the write is accepted, and is refused once `X` is made Quick there.
  - **Deduction:** the exception holds for an Attached item, as §3.4's refusal does. It follows from Nathan's ruling, which names the item's saved choice and not its attachment. So `G`, attached to `N` and saved as Workflow, is accepted.
  - **For the Test Planner, STAT-3.18:** under the exception, `X`'s reparent under `N` naming `workflow` is accepted, and `X` stays saved as Workflow, and so is a write naming `workflow` for `G` as the Given has it. The other clauses stand: `E`, `N` and `V` are saved as Quick, and the creates have no saved choice.
- **2026-12-22, the Test Planner, the round's step 2:** a new case carries the exception, and STAT-3.18 keeps the refusals.
  - **STAT-3.19, `Planned`** (item-status §3.4, §4.7, §7.1): an edit with a title and `workflow`, and a move naming only `workflow`, are accepted for `W` (saved as Workflow in a workflow with no workphase), `G` (Attached, in a project that uses none) and `U` (no project). Each is still saved as Workflow, and gains no Tracking entry. `X`'s reparent under `N` naming `workflow` is accepted, and once `X` is made Quick there, `workflow` is refused (§4.7's example).
  - **STAT-3.18, narrowed,** so it holds before the build and after: `G` is now saved as Quick, and the reparent is of a new item `K`, saved as Quick, in place of `X`. Its title names a create and an item saved as Quick. It stays `Open`, and points to STAT-3.19. No clause was dropped without a successor.
  - **A separate case, not a replacement:** STAT-3.18's clauses are true of the code now and after step 3. So no case is deleted at close, and no test is re-titled.
  - **For the Coder's step 3:** where STAT-3.18's Vitest test follows the case's earlier wording, refusing `workflow` for `X` or for a `G` saved as Workflow, the narrowed case uses `K` and a Quick `G`. The Workflow ones go to STAT-3.19's test, accepted.
  - **At close:** STAT-3.19 goes `Open` once the PO clears §3.4's and §4.7's markers.
- **2026-12-22, the Test Planner, the QA Engineer's STAT-3.6 note (Triage):** STAT-3.6's title names its four values: "An edit that names any of parent, attachment, status and workphase is applied as a move that names them is: all or nothing". Its Then tests none of tracking, so it doesn't take item-status §3.2's "five". It now points to STAT-3.10, which carries an edit that names `trackingMode`. No Then changed, and it stays `Automated`.
- **2026-12-22, the close:** the coverage review's five Triage items ruled by Nathan, with the audit's findings, in one ranked list. Two tests are taken into the fix batches, the candidate case is deferred to Story 5.1, DRAG-6.36 needs nothing, and the unmapped client IDs stay. This plan passed 1,000 lines, so the list, fix batches 7.1–7.3 and the steps to sign-off are in [Story 5's close](story-5-close.md), and this plan takes only rulings and status changes from here on. The Open questions' round is done: its last step, STAT-3.19's API test, is in.

## Open questions

- **For the Coder, two test hooks (QA Engineer, Phase 6).** Each holds one case's Playwright test until Nathan rules. Its `tests/helpers/seed.ts` wrapper is the QA Engineer's.
  - **An item's workphase, written directly:** `PATCH /api/test/items/:id/workphase`, taking `{workphaseId}`, an id or `null`, as `server/tests/fixtures.ts::setItemWorkphase` does. STAT-1.6's Given gives a Quick item `Doing`, then a workphase of another workflow, "by a direct database edit". No request can: a write that names a workphase saves the item as Workflow (STAT-11.1), and a workphase of another workflow is refused. The options: build it *(lean)*; hold off STAT-1.6 at the surface, so the Test Reviewer weighs `items.tracking.test.ts`'s test; defer the case; or leave it as shipped, with no rule.
  - **An item's creation time:** `PATCH /api/test/items/:id/created-at`, taking `{createdAt}`, as projects have. TC-7.26 and TC-7.27 place arrivals oldest first, by `createdAt`, then `id`. Items made one after another have `createdAt` in creation order, and ids are random, so a test can't tell the order by creation time from one by id, and can't make TC-7.26's tie. The options: build it *(lean)*; hold off both at the surface, for `projects.test.ts`' tests; defer them; or leave them as shipped, with no rule.
  - **Ruled, 2026-12-22 (Nathan): build both, as test helpers kept apart from the app's API.** Neither is behavior the API offers. Each goes where the existing test routes are:
    - in `server/src/routes/testHelpers.ts`, under `/api/test`;
    - mounted only when `ENABLE_TEST_ROUTES=true`, so the dev server never has it;
    - out of the API's contract, and so out of the generated client types and the MCP tools (`routeDiscovery.test.ts` lists the test routes as the exceptions);
    - called only through `tests/helpers/seed.ts`.
- **For the PO, then the Test Planner, the Coder and the QA Engineer: a write that names the Tracking choice an item already holds isn't refused** (Triage, Phase 4's entry "`workflow` is refused where Workflow can't track the item", taken by Nathan, 2026-12-22). A round from the wiki down, each step after the one before:
  1. **The PO:** item-status §3.4's refusal of `workflow` gains the exception. A write that names the choice the item already holds isn't refused for it, as one that names none isn't. §4.7 already says such a write changes nothing. **Done, 2026-12-22:** written as Planned passages in §3.4 and §4.7's example (Amendments).
  2. **The Test Planner:** STAT-3.18 gains the exception, or a new case carries it. **Done, 2026-12-22:** a new case, STAT-3.19, `Planned`, carries it, and STAT-3.18 is narrowed to the writes the exception leaves refused (Amendments).
  3. **The Coder:** `itemWriteRules.ts::trackingRefusal` passes when the named choice is the item's saved one, with a Vitest test that names the case. A create has no saved choice, so its refusal stands. **Done, 2026-12-22:** `trackingRefusal` takes the item's saved choice before the write: `item.trackingMode` from the primitive, `null` from `itemCreate.ts`. The test is STAT-3.19's, in `server/tests/routes/items.tracking.test.ts`, and STAT-3.18's test now refuses `K`'s reparent in place of `X`'s. The MCP tools' `tracking_mode` description for `update_item` and `move_item` (`mcpTools.ts`) now says `workflow` is refused for an item saved as Quick, and accepted, changing nothing, for one already saved as Workflow (Triage).
  4. **The QA Engineer:** the case's API test, in family 1. STAT-3.18's test waits for step 2. **Done, 2026-12-22:** "STAT-3.19: …" in `tests/api/itemTracking.spec.ts`, which the coverage review judges proves the case. Its case line goes `Open`, then `Automated` ([Story 5's close](story-5-close.md), The steps, 2).
- **For the Architect:** retiring the seeded quick workflow template (the [deferred story](../tech-debt-stories/retire-quick-workflow-template.md)), which follows this story.
- **For the Inbox epic:** the controls for items outside any board's scope.

## Triage

- **Coder, Phase 3: the create still reads its hierarchy fields one at a time.** `POST /items` parses `workphaseId`, `status` and `isAttached` in that order, at the stage each one's 400 has always come at, and that isn't the list's order. Reading `hierarchyValueFields` would change which 400 a create with two malformed fields gets. So in Phase 4 `trackingMode` joins the create by hand: `itemCreateSchema`, the route's parse, and `CreateRequest`. `itemUpdateSchema` keeps its four lines too, since building it from the list would reorder the contract's properties. Left as implementation.
  - **Ruled, 2026-12-22 (Nathan): dropped.** It stays as implementation.
- **Coder, Phase 3: no shared move-parse step** (Story 3's #31). What's left of the two parsers differs, the project's array guard and the item's closing aggregate parse, so a shared step would need a switch for each. Only `anchorWithoutSideError` is taken.
  - **Ruled, 2026-12-22 (Nathan): dropped.** Story 3's #31 asked for a shared step only if the field list made one natural, and it doesn't. Its Inbound entry is done with `anchorWithoutSideError`.
- **Coder, Phase 3: #28's race needs a second writer.** The create's handler is synchronous on better-sqlite3, so within one server process nothing runs between the check and the transaction. The deletion it guards against needs another process writing the database file. The re-read is built as the plan says.
  - **Ruled, 2026-12-22 (Nathan): dropped.** The re-read is built, as the Inbound entry asks.
- **Coder, Phase 3: `applyHierarchyRequest`'s two appends still choose side or append by hand** (`/code-review`'s nit). Story 3's Triage keeps them as they are, so they don't call `resolvePlacedPosition`.
  - **Ruled, 2026-12-22 (Nathan): dropped.** They stay as Story 3's Triage keeps them.
- **Coder, Phase 4: TREE-10.1's test now gives `W3` a workphase,** for the Test Planner. Under D13 an Active item of a workflow with no workphase is in `unsorted.noWorkphaseItems`, not `invalidItems`, so the case's Then holds only if `W3` has one. Its Given doesn't say. The Vitest test creates `W3` from the quick template (`server/tests/routes/workflows.test.ts`); the case's Given could say so. Listed in the handoff, for Nathan to accept or revert.
  - **Ruled, 2026-12-22 (Nathan): taken.** The test's setup change is accepted. The Test Planner's Given says `W3` has a workphase, from the handoff (Test-plan cases affected).
- **Coder, Phase 4: the client's `Item` gains `trackingMode`,** a type alone, since the generated write types require it and the gate's typecheck failed without it. Nothing reads it until Phase 5.
  - **Ruled, 2026-12-22 (Nathan): dropped.** Phase 5 reads it.
- **Coder, Phase 4: the client collects `noWorkphaseItems` and draws nothing new until Phase 5.** `useBoardLoad.ts` puts the list in the item state, as it put `invalidItems`, where those items were before. The client's own badge doesn't count them yet, so it can differ from the API's `needsAttention` for a workflow with no workphase, and `useItemManagement.ts`' comment that the two match holds again with D6's badge (Phase 5).
  - **Ruled, 2026-12-22 (Nathan): dropped.** Phase 5's badge counts the list (its entry below).
- **Coder, Phase 4: D16's placement isn't disclosed.** A project's write answers with the projects' reindex, and a workflow's create with the workflow, so neither carries the items D16 places, nor a reindex of the order their appends set off. No client holds the placed items at that moment, and a board shows them on its next read. An open board of the order that's reindexed holds its items' old positions until then, which only an order near the soft maximum can meet (`/code-review`'s nit).
  - **Ruled, 2026-12-22 (Nathan): deferred to Cross-Project Item Moves,** with the two other entries on a project's change of workflow. **Landed:** [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md), entry 2, "From Story 5's Triage".
- **Coder, Phase 4: a board on screen doesn't read again when another project's write brings items into its workflow.** The moved project's own board mounts when its workflow appears (`ProjectPage.tsx`), so it reads fresh. A board of the workflow it now uses, open for another project, shows the items on its next load. BCU-1.6's move behaves the same way already.
  - **Ruled, 2026-12-22 (Nathan): deferred to Cross-Project Item Moves,** with the two other entries on a project's change of workflow. **Landed:** [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md), entry 2, "From Story 5's Triage".
- **Coder, Phase 4: which refusal a write with two contradictions gets.** `namedWorkphaseRefusal` checks a workphase for an Attached item, then for a status other than Active, then for `quick`, so `status: backlog`, `trackingMode: quick` and a workphase get the status's message. The wiki names each refusal, not their order. Left as implementation.
  - **Ruled, 2026-12-22 (Nathan): dropped.** It stays as implementation.
- **Coder, Phase 4: a detach that names `trackingMode: workflow` is filed by the detach rule,** in the workphase the item was shown in (STAT-6.10), not in the first workphase. §4.7's filing in the first workphase is for an item that was Free and Active before the write, and an Attached item wasn't.
  - **Ruled, 2026-12-22 (Nathan): dropped.** item-status §4.5 gives a detach's filing to item-attachment §2a, so it's a reading of the wiki, not a gap.
- **Coder, Phase 4: the test route's parent pin places nothing.** `PATCH /api/test/projects/:id/parent` writes the row directly, so a project it moves into a workflow brings its items' positions only on the next write that places them. It's a test fixture, which goes around the rules by design.
  - **Ruled, 2026-12-22 (Nathan): dropped.** It's a test fixture.
- **Coder, Phase 4: TC-2.55's Vitest test stands beside TC-2.58's.** The catalog still holds TC-2.55 until Phase 6, so its test keeps its ID and five fields. A new test asserts TC-2.58's sixth, `trackingMode`. Whoever retires TC-2.55 can fold the two.
  - **Ruled, 2026-12-22 (Nathan): taken.** The QA Engineer folds TC-2.55's test into TC-2.58's when TC-2.55 is deleted (Scope, "Live cases deleted at close").
- **Coder, Phase 4, for Nathan or the PO: `workflow` is refused where Workflow can't track the item, even when the item already holds it.** item-status §3.4 refuses `workflow` for an item that, after the write, has no workflow with a workphase, with no exception for a write that repeats the saved choice. Every existing item is saved as Workflow, so an edit that echoes an item back whole (`title` and `trackingMode: workflow`) in a project whose workflow has no workphase is refused, title included. §4.7 says naming the choice an item holds files nothing, and doesn't say whether it's still refused. Built as §3.4 reads (`/code-review`'s finding).
  - **Ruled, 2026-12-22 (Nathan): taken.** A write that names the choice the item already holds isn't refused, as one that names none isn't. It contradicts nothing (G22), and item-status §4.7 already says such a write changes nothing. The round is in Open questions, starting with the PO.
- **Coder, Phase 4: an item that arrives again keeps the position it left with.** D16 appends the items that hold no position. A project's move out of every workflow, and a workflow's delete, leave its Free items' positions, since a project's change of workflow is Cross-Project Item Moves'. So such an item, brought into a workflow later, keeps the number it held in the old order instead of taking the end. 0015 clears what such writes left before it runs (`/code-review`'s finding).
  - **Ruled, 2026-12-22 (Nathan): deferred to Cross-Project Item Moves,** with the two other entries on a project's change of workflow. **Landed:** [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md), entry 2, "From Story 5's Triage".
- **Coder, Phase 4: rows stored before D16 aren't placed.** A Free Backlog or Active item that a create left with no position, in a project that later came to use a workflow, keeps none until a write places it. Nathan's database holds no such row, checked on the copy (`/code-review`'s finding).
  - **Ruled, 2026-12-22 (Nathan): dropped.** Nathan's database holds no such row.
- **Coder, Phase 5: the first workphase is passed in.** The list reads, the two column selectors, the pickup and the two hooks take `firstWorkphaseId` (the workflow's first, from `BoardView.tsx`'s `workphases`, or null when it has none), so the Unknown-workphase and Active (no workphases) lists take it from the workflow's ids they already get, and a status list names none. The existing Vitest tests' calls gain the argument, with a non-null value, so an item saved as Workflow reads as it did: no assertion, Given or expected value changed (the handoff). Left as implementation.
  - **Ruled, 2026-12-22 (Nathan): dropped.** It stays as implementation.
- **Coder, Phase 5: an Attached item is drawn under the first workphase too,** since it's tracked by Quick. Nothing reads it: a Stub is in no list, and a Stub's drag takes its Card's drawn workphase (`dragPickup.ts`). Left as implementation.
  - **Ruled, 2026-12-22 (Nathan): dropped.** It stays as implementation.
- **Coder, Phase 5: a workphase created in an empty workflow is first at once.** `useWorkphaseManagement.ts` adds it to the list before the board's reload, so in that moment a Quick item is drawn under it, and no column or Unsorted row covers it yet, until the reload lands (D7). Left as implementation.
  - **Ruled, 2026-12-22 (Nathan): dropped.** It stays as implementation, until the reload lands.
- **Coder, Phase 5: the forms' and the control's look.** The add forms' Quick option is a checkbox labelled "Quick" beside the type select, off when the form opens, and the Sheet's Attached checkbox now draws through the same component. The Tracking control is a select, Workflow or Quick, below the Parent section. The Unsorted group's and badge's hover texts are new wording. Each is the Sheet's or the board's working placeholder (wiki item-sheet).
  - **Ruled, 2026-12-22 (Nathan): dropped.** The look is the working placeholder's.
- **Coder, Phase 5: the client's badge now counts the Active (no workphases) list,** so it matches the API's `needsAttention` again (Phase 4's entry above).
  - **Ruled, 2026-12-22 (Nathan): dropped.** It resolves Phase 4's entry above.
- **Coder, Phase 5: the Vitest tests carry the client half of Phase 2's board cases:** BCU-1.13, TC-4.6, BCU-5.17, BCU-5.18, DRAG-3.47–3.50, DRAG-5.25, ATT-10.13–10.15 and STAT-11.6–11.8. Each is drawn, picked up or sent in a pure module, a hook or a component; what the server answers is the API's half, and the board's whole gesture is the Playwright test's, Phase 6's.
  - **Ruled, 2026-12-22 (Nathan): dropped** as a Triage item. The coverage review judges whether each case is carried.
- **Coder, Phase 5, for the docs' owners: Phase 5 moved lines that two plans cite.**
  - [`mvp-deferrals.md`](../mvp-deferrals.md):
    - `useBoardDnd.ts:786::checkStub` is now `:789`.
    - `BoardView.tsx:311-403` (the provider stack) is now `:318-412`.
    - `:401-402` (the `DragOverlay` branch's wrapper) is now `:410-411`.
    - The notice's text, `:135-157`, is now built in `handleDeleteWorkphase`, `:149-162`.
    - `BoardColumn.tsx:66-69::handleItemSubmit` is now `:73-76`.
    - `useItemManagement.ts:168-176::handleCreateItem` is now `:183-192`.

    What each entry says is still true.
  - [Board Rework](../tech-debt-stories/board-rework.md):
    - `DetailSection.tsx:68-79::FormActions` is now `:69-80`.
    - The `flex w-72 shrink-0 flex-col` sites are `StatusColumn.tsx:28`, `BoardColumn.tsx:84` and `UnsortedBucket.tsx:42`. Its `BoardColumn.tsx:85`, `UnsortedBucket.tsx:43` and `StatusColumn.tsx:41` were already out of date before Phase 5.
  - **Ruled, 2026-12-22 (Nathan): taken.** **Landed:** both docs cite the new lines, each checked against the code by the Architect.
- **Coder, Phase 3, for the doc's owner:** [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md) cites `itemHierarchy.ts:113-124` for `namedWorkphaseRefusal`, which is now in `server/src/lib/itemWriteRules.ts`, and its `crossWorkflowError` line numbers have moved.
  - **Ruled, 2026-12-22 (Nathan): taken,** with the three deferrals above. **Landed:** [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md) names `itemWriteRules.ts::namedWorkphaseRefusal` and `itemHierarchy.ts::crossWorkflowError` by symbol.
- **Coder, the Open questions' round, step 3: the MCP tools' `tracking_mode` descriptions are no longer whole.** `update_item`'s and `move_item`'s say "`workflow` when the item's project uses no workflow with a workphase" is refused (`server/src/lib/mcpTools.ts`), and a write that names `workflow` for an item already saved as Workflow is now accepted there. `create_item`'s is still true. Fixing the wording changes the expected text in `server/tests/contracts/mcpTools.test.ts` and the stdio snapshot, which the round's grant didn't cover, so it's left as it is.
  - **Ruled, 2026-12-22 (Nathan): taken.** **Landed:** the shared `update_item` and `move_item` description says `workflow` is refused for an item saved as Quick, and accepted for one already saved as Workflow. `mcpTools.test.ts`'s expected text and the two stdio snapshot entries match it. `create_item`'s is unchanged.
- **QA Engineer, Phase 6, for the Test Planner: STAT-3.6's title still says "the four".** "An edit that names any of the four is applied as a move that names them is: all or nothing" counts the hierarchy values before `trackingMode`. STAT-3.9, which replaces STAT-3.5, now names five. The Playwright test (`tests/api/itemStatusWrites.spec.ts`) mirrors the catalog's title, so it keeps "four" until the title changes. Raised by the Code Reviewer at the stop.
  - **Landed (the Test Planner, 2026-12-22):** STAT-3.6 is now "An edit that names any of parent, attachment, status and workphase is applied as a move that names them is: all or nothing", and points to STAT-3.10 for `trackingMode`. The QA Engineer re-titles its two tests, in `tests/api/itemStatusWrites.spec.ts` and `server/tests/routes/items.status.test.ts`, if their titles mirror it.
  - **Landed (the QA Engineer, 2026-12-22):** the Playwright test's title is the catalog's new title. The Vitest test's title ("STAT-3.9, STAT-3.6: an edit that names none of the five changes descriptive values only; one that names any is a move") doesn't mirror STAT-3.6's, so it's unchanged.
- **QA Engineer, Phase 6, for the owner of `.claude/guides/testing-strategy.md`: its list of the E2E test routes' wrappers leaves two out.** The line under "E2E tests" names `pinItemPosition`, `pinProjectPosition`, `pinProjectCreatedAt` and `pinProjectParent`. Phase 6 adds `seed.ts::pinItemWorkphase` (an item's workphase, or none) and `pinItemCreatedAt` (an item's creation time). Raised by the Code Reviewer at the stop.
  - **Landed (the Architect, 2026-12-22):** the line names all six, each checked against `seed.ts` and `testHelpers.ts`: `pinItemCreatedAt` beside `pinProjectCreatedAt` for a creation time, and `pinItemWorkphase` for an item's workphase, including one in another workflow, or none.
- **Coverage review (Phase 7), Story 4's deferral 1: two route tests of an unknown workphase can pass on another refusal.** `server/tests/routes/items.test.ts`'s "returns 400 when moving to a non-existent workphaseId" (line 527) and "returns 400 for a non-existent workphaseId rather than an opaque FK 500" (line 173) each write in a project with no workflow. So their 400 can come from ATT-9.22's refusal, not the unknown id. Neither carries a case ID. Settled ATT-9.12 (`server/tests/routes/items.workphase.test.ts`) proves the rule in a project with a workflow, and checks the message. **Lean take: delete both,** as the review leans, since ATT-9.12 covers them. Otherwise give each a project with a workflow and assert the message. The Coder or the QA Engineer, whoever Nathan asks.
  - **Ruled, 2026-12-22 (Nathan): taken.** Both are deleted, by the Coder in fix batch 7.2 ([Story 5's close](story-5-close.md)).
- **Coverage review (Phase 7), Story 4's deferral 3: half of a TREE-4.12 test is in no Then.** `client/src/lib/hierarchy.test.ts:258`, "TREE-4.12: does not change the nodes or the moves it is given, and skips a node that is gone". The first half (the nodes and moves it's given are unchanged) is TREE-4.12's. The second (a move for a node that's gone changes nothing) is in no case. TREE-4.12 stays `Automated` on its carriers. **Lean take:** split the gone-node half into a test with no ID, as the neighbouring "reads an anchor that is not there as none" is. The Coder or the QA Engineer, whoever Nathan asks.
  - **Ruled, 2026-12-22 (Nathan): taken.** Split by the Coder in fix batch 7.1, with the Test Reviewer's confirming pass in 7.3 ([Story 5's close](story-5-close.md)).
- **Coverage review (Phase 7), Story 4's deferral 2: DRAG-6.36's recorder proves the case.** Its claim is negative (S is never drawn checked), so `seen > 0` is enough, where DRAG-3.46's positive claim needs `seen === frames`. Nothing to do. The Inbound entry is done with this and the two above.
  - **Ruled, 2026-12-22 (Nathan): no action.** The Inbound entry from Story 4's close is done.
- **Coverage review (Phase 7), for the Test Planner: a candidate new case.** A Free Active item made Workflow as it moves into a project that uses a workflow is filed in that workflow's first workphase (item-status §4.7 with item-attachment §9). `server/tests/routes/items.tracking.test.ts`'s "a Free Active item made Workflow as it arrives in a workflow is filed in the first workphase" asserts it, and no case states it. **Lean defer,** to the Test Planner's next pass on item-status, unless an existing Then should state it.
  - **Ruled, 2026-12-22 (Nathan): deferred to Story 5.1,** for its Test Planner's pass on item-status §4.7. **Landed:** the [roadmap](epic-4-roadmap.md)'s Story 5.1 entry, "From Story 5's close".
- **Coverage review (Phase 7), for Nathan: client tests carry Scope case IDs with no approved mapping.** `BoardColumn.test.tsx` (ATT-10.13, ATT-10.14), `ItemDetailPanel.test.tsx` (ATT-10.15, STAT-11.6–11.8), `UnsortedBucket.test.tsx` (BCU-5.17), `itemListOps.test.ts` (BCU-1.13, TC-4.6), `useItemManagement.test.ts` (ATT-10.13, STAT-11.6) and `placement.test.ts` (DRAG-3.47–3.50, DRAG-5.25, BCU-5.18). Each case is proved whole by a surface test, so none is mapped, and no Automation line names them. **Lean drop:** the IDs stay as they are. They point a reader to the related client tests, and the coverage report's stale-line check still catches a surface carrier that's gone. Dropping them would take a handoff entry for each.
  - **Ruled, 2026-12-22 (Nathan): dropped.** The IDs stay as they are, for the reasons above.

## Living-docs handoff

- **Planned passages now built** (the Coder, 2026-12-22, each checked against the code at `121ae488`): every Planned passage this story wrote is built whole. The server half came in Phase 4, and the board's half in Phase 5. Each passage is named below by its section and its opening words. Its marker comes off, and the text it replaces is deleted (Passages superseded).
  - **wiki item-status:**
    - §2.1: "An item holds a workphase only while it's Free and Active and tracked by Workflow".
    - §2.2: "The UI label for how an item is tracked is **Tracking**", and "Every item saves a Tracking choice". The Sheet's control and the add forms' option use the label.
    - §2.3: "An Attached item is tracked by Quick, whatever it's saved as", and its example.
    - §3.2: "An item's tracking (§3.4) is a fifth value that places it".
    - §3.3: "Every answer that returns an item carries its saved `trackingMode`".
    - §3.4: "`trackingMode` is optional on a create, an edit and a move", and "Two values are refused with a 400". The messages are as the passages describe them (`server/src/lib/itemWriteRules.ts`, `server/src/schemas/items.ts::trackingModeSchema`).
    - §3.4, the round's passage, built in its step 3: "An edit or a move that names `workflow` for an item already saved as Workflow isn't refused for this" (`itemWriteRules.ts::trackingRefusal`, checked against the working tree on 2026-12-22, not yet committed).
    - §4.7, the round's passage: "In the example, once `X` is reparented into a project that uses no workflow, `{ "trackingMode": "workflow" }` is accepted".
    - §4.1: "A create saves the tracking it names, or Workflow".
    - §4.2: "A write that names a workphase for an item that ends Free saves it as Workflow too".
    - §4.3: "An item tracked by Quick is one saved as Quick".
    - §4.5: "An attach and a detach keep the item's saved Tracking choice".
    - §4.7: the five passages from planning, the Sheet's Tracking control included.
    - §7.1: "A write that changes an item's saved Tracking choice records an entry".
  - **wiki item-attachment:**
    - §2: the bullet "An item keeps its saved Tracking choice through an attach and a detach".
    - §2a: "An item tracked by Quick is one saved as Quick, or one its workflow can't track by Workflow", and "A write that leaves an item Free and names a workphase saves it as Workflow too".
    - §9: "An Active item that arrives this way … is tracked by its saved choice", the clear ("A Free item in the subtree that goes **out into a project that uses none**"), and the example's "`X` in `N` is Active with no workphase".
    - §14: "The UI creates a Quick item from two forms".
  - **wiki item-positioning:**
    - §2.1: the bullet "A change of tracking, Quick ↔ Workflow, no placement".
    - §2.2: "A move can change a sixth thing, the item's tracking".
    - §4: "A Free Active item tracked by Quick holds no workphase, and is a second exception".
    - §7.3: "An item that holds no place has none to compare", D8's placement ("A project that comes to use a workflow, having used none, places its Free Backlog and Active items"), and its example.
  - **wiki boards-columns-unsorted:**
    - §3: "A Free, Active item reaches Unsorted when it's tracked by Workflow and no column can place it", the bullet "a Free Active item tracked by Quick shows where the board shows its first workphase's items", its example, and "A project that comes to use a workflow, having used none, brings its items".
    - §8: "A workflow that gains its first workphase files no item into it".
    - §10: "Unsorted holds a third list", "The items in `noWorkphaseItems` can be dragged out to the Backlog or Done column", and the bullet "An Active item in a workflow with no workphase, in `noWorkphaseItems`".
  - **wiki board-drag-interaction §5:** "A Quick Card counts as in the first workphase". It's built whole. D14's interim follows from the wiki's rules, as the Amendments of 2026-12-21 say.
  - **wiki item-sheet's Open questions:** the add-child form's Quick option and the Tracking control describe the placeholder as built. They carry no marker, so nothing comes off.
  - **Not this story's, left Planned:** item-status §7.2's two notification passages, item-attachment §12's "a Card also shows its item's tags", and api-standards' three.
- **Passages superseded:** the text each built passage says it replaces, to be deleted:
  - item-status §2.1: the first paragraph's "an item holds a workphase only while it is Free and Active".
  - item-status §2.3: the opening paragraph ("An Attached item is tracked by Quick. A Free item is tracked by Workflow when …"), and the example that begins "Example: a Free item in a project whose workflow has `Todo` and `Doing`".
  - item-status §3.2: "four", in the two paragraphs above its passage.
  - item-status §3.4: the round's passage replaces the second bullet's refusal of every edit and move that names `workflow` there. That bullet stays for a create and for an item saved as Quick.
  - item-status §4.7: the example's "and so is `{ "trackingMode": "workflow" }` once `X` is reparented into a project that uses no workflow".
  - item-status §4.3: the bullet's "That's an item in a project whose workflow has no workphase, in a project that uses no workflow, and with no project".
  - item-attachment §2a: the list's "A Free ancestor that's Backlog, Done or tracked by Quick shows none".
  - item-attachment §9: "an Active item, now tracked by Workflow, is in Unsorted".
  - item-positioning §2.2: "five".
  - boards-columns-unsorted §3: "reaches Unsorted only when it's a Free, Active item tracked by Workflow", and the bullet "what a board shows for a Free Active item tracked by Quick isn't a rule yet (Open questions)".
  - boards-columns-unsorted §10: the list's "true when either list holds anything", and the paragraph "What either list holds for a Free, Active item tracked by Quick … isn't a rule yet (Open questions)".
- **Implementation passages to place:** root `AGENTS.md` (the Architect): the `items` row gains `trackingMode`; the hierarchy-write primitive's reach, and what a create takes from `itemCreate.ts`, gain the Tracking choice; and the Data Model tree's "filed in a workphase only while Free and Active" gains "and saved as Workflow".
  - **Landed (the Architect, 2026-12-22),** each checked against the code: the `items` row names `tracking_mode` (quick or workflow, `schema.ts`). The primitive's reach and what a create takes name the Tracking choice (`itemHierarchy.ts`, `itemCreate.ts::resolveCreate`). The route-level don't-list names tracking. The Data Model tree and "Status is an item's own field" say "tracked by Workflow", item-status §2.1's words, which Phase 1's Amendments line asks for. For a Free item, being tracked by Workflow is the same as being saved as Workflow.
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
  - **STAT-3.18** (`server/tests/routes/items.tracking.test.ts`): its setup changed, per the Amendments' note for the round's step 3. The refused reparent under `N` is of a new item `K`, saved as Quick, where it was of `X`. The title stays. **STAT-3.19** is a new test in the same file.
  - **Re-titled by the QA Engineer in Phase 6** (Scope, "Live cases deleted at close"):
    - `server/tests/routes/items.status.test.ts`'s STAT-3.5 is now STAT-3.9, and its edit also checks that `trackingMode` stays `workflow`.
    - `server/tests/routes/items.placement.test.ts`'s TC-2.55 is now TC-2.58, and its error check also names `trackingMode`.
  - **Deleted by the QA Engineer in Phase 6:** `server/tests/routes/items.tracking.test.ts`'s Phase 4 TC-2.58 test, "a move’s missing-intent message names trackingMode among the fields a move can change", folded into the re-titled one as Triage rules (Phase 4's "TC-2.55's Vitest test stands beside TC-2.58's"). It sent the same four bodies and checked the same seven fields, which the re-titled test asserts with the rows unchanged and the five accepted moves.
  - **`server/tests/contracts/mcpTools.test.ts` and the stdio snapshot,** after the round's step 3: the expected `tracking_mode` description for `update_item` and `move_item` matches its new wording (Triage).
  - **Snapshots** (`server/tests/contracts/__snapshots__/`): every item gains `trackingMode`, every board's `unsorted` gains `noWorkphaseItems: []`, the move's missing-intent message names `trackingMode`, and the MCP tools advertise `tracking_mode`.
- **Wiki sections added, changed, moved or removed** (PO, at close):
  - **Ruled** (Nathan, 2026-12-22): not recorded, since the commit log holds it: `c18f3bee`, the planning; `9588e7b6`, Phase 6; and `88112590`, the Open questions' round.
