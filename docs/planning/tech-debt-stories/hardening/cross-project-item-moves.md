# Cross-Project Item Moves

**Type:** hardening story. Its fix changes what the board shows after a write, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-19, from the [Epic 3.5 merge audit](../../../archive/code-quality-audit-epic-3-5-merge.md), finding #1, which Nathan deferred here · **Status:** deferred; not scheduled

## Goal

Define what happens to an item and its subtree when a move changes their project. Implement the agreed rules in the shared hierarchy write and make the board and Sheet agree with a fresh server read after a successful move. The existing board gesture and API already reach this work. A future Sheet dropdown is one possible caller.

## Inbound deferrals

Entry 1 comes from the Epic 3.5 merge audit, finding #1.

### 1. A cross-project response leaves descendant projects stale in the client

**Locations:** `client/src/components/workflow/itemWriteReconciliation.ts::completeItemWrite`, `server/src/lib/itemHierarchy.ts::applyHierarchyRequest` and `client/src/components/item-detail/ParentSection.tsx::buildParentOptions`.

The server changes the entire subtree's `projectId`, including detached descendants, but returns only the written row. `completeItemWrite` upserts that row and mirrors the attached-only workphase cascade. It never mirrors the project cascade. This happens with one successful answer and an unchanged workphase; no reversed response order is needed.

**Scenario:** project A owns workflow W and project B inherits W. On A's workflow board, attach X under Y in B. X has attached child D and detached child E. SQLite correctly holds X/D/E in B; the board collection holds X in B but D/E in A. A fresh Sheet read of D says B, while its parent candidates come from the stale board collection and omit sibling E. Project-filtered selectors over that collection also use the wrong project for detached descendants.

**Verification:** the orchestrator executed the actual pure reconciliation modules and `makeItem` fixture in memory, supplying a successful Attached X response with `positionScope: 'attached-siblings'`. Output was `{target:'B', X:'B', D:'A', E:'A'}`. The server's all-descendant cascade and consuming project filter were traced separately. No application database was opened.

**Fix:** reconcile the authoritative project change over all loaded descendants using the existing hierarchy walk, or refresh the authoritative item collection after that cross-project write. Keep the project cascade distinct from the attached-only workphase cascade. Preserve the frozen position/workphase currency rules; an approach requiring a change to those rules goes to Nathan under MVP Deferrals.

**Wiki bucket:** breaks an in-force rule, wiki item-attachment §9, applied by wiki board-drag-interaction §6. The missing project cascade is distinct from the frozen policy deciding which out-of-order answer wins position/workphase.

### 2. Moving items between effective workflows, including ATT-5.11

Nathan routed Quick Items G9 and the second half of ATT-5.11 here on 2026-11-28. Quick Items Story 1 refuses an explicit workphase for an item whose project uses no workflow, and on 2026-11-29 took the second half back and ruled it. [Quick Items G9](../../epic-4-stories/epic-4-roadmap.md#settled-ground-rules) · [ATT-5 cases](../../../test-plans/item-attachment/att-5-cross-project-reparenting.md)

**What an item write does today.** Reparenting takes the new parent's project. Every descendant changes project, including detached children and their branches. A workphase change propagates only down attached links. Across two distinct effective workflows the server refuses a subtree that would contain a Free item after the write, even if the caller supplies a destination workphase for the moving item. An entirely attached result can cross. The guard skips the workflow comparison when either project has no effective workflow. Quick Items Story 1 rules that behavior (Nathan, 2026-11-29): a project with no workflow isn't a workflow to cross. See `server/src/lib/itemWriteRules.ts::namedWorkphaseRefusal` and `itemHierarchy.ts::crossWorkflowError`, wiki item-attachment §2a and §9, and wiki item-positioning §7.3.

**Questions for the PO and Nathan.** These answers determine which rules, endpoints and tests change.

| Situation | Decision or behavior to verify |
|---|---|
| The projects share an effective workflow, including through inheritance | Preserve the board's cross-project attach. Also check an API reparent where the moving item stays Free. Include a detached branch with attached children of its own. Trace project membership through the whole tree and workphase inheritance only through the affected links. |
| The projects use different workflows | Decide whether to keep the current refusal for a Free root or detached descendant, or support re-filing. If allowed, decide how *each* Free item gets a valid destination when descendants started in different workphases. Compare an explicit mapping, a destination default and retaining an unresolved item for Unsorted. Include missing or already-foreign workphases. |
| One or both projects have no effective workflow | **Ruled in Quick Items Story 1** (Nathan, 2026-11-29; wiki item-attachment §9). Not crossing workflows: a move into a project that uses a workflow leaves the item with no workphase unless the write names one, and a move out into one that uses none clears its workphase. Nathan expects to allow cross-workflow moves eventually, and to revisit this then. Left here: finding an item whose destination has no board, which waits for the Inbox epic. |
| A top-level item changes project without choosing a parent | Today's item move derives the project from the target parent. Decide whether direct project reassignment should exist and, if so, what happens to the parent link, attachment, and subtree when the destination is a project root. |
| The new parent has no project | Entry 3: the child keeps its old project today, so the hierarchy spans two. Decide whether the project becomes none, taking the subtree off every board, or the reparent is refused. |
| A project changes effective workflow | Moving a project in the sidebar, adding an overriding workflow or deleting an inherited workflow can affect many items without changing their project IDs. Identify the inheriting project subtree, stopping at a local override. Decide whether the same re-filing rule can serve those items, including old workphases that were deleted. See wiki project-tree §6 and §10. |
| A project comes to use a workflow, having used none | **Ruled for now in [Quick Items Story 5](../../../archive/story-5-free-quick-items.md)'s D8** (Nathan, 2026-12-21). Its Free Backlog and Active items that hold no position go to the end of the workflow's order, oldest first (`createdAt`, then `id`). Nathan took the easiest answer because only the API and the MCP tools make such items: the UI creates an item only on a board, and moves none into a project that uses no workflow. Revisit it with the re-filing rules above, and again if the UI comes to make such items, for example once the Inbox epic designs the controls for items outside any board's scope. |

**From Story 5's Triage** (Nathan, 2026-12-22, [Quick Items Story 5](../../../archive/story-5-free-quick-items.md), Triage). Three gaps in the last two rows, each left as built, and checked against the code at `121ae488`:
- **An item that comes back into a workflow keeps the position it left with** (the row "A project changes effective workflow").
  - A project's move out of every workflow, and a workflow's delete, leave its Free items' positions.
  - When the project later comes to use a workflow, D16 (`server/src/lib/projectWorkflowArrival.ts::placeItemsArrivingInWorkflow`) appends only the items that hold no position.
  - So such an item keeps the number it held in the old order, instead of going to the end. Story 5's migration 0015 cleared what such writes had left before it ran.
- **D16's placement isn't disclosed** (the row "A project comes to use a workflow").
  - A project's write answers with the projects' reindex, and a workflow's create with the workflow. Neither carries the items D16 places, or a reindex of the order their appends set off.
  - A board open on that order keeps the old numbers. A later write's answer, in the new numbering, can then be drawn out of place until the board reads again.
  - Only an order near the soft maximum reindexes, and the database stays correct.
- **A board on screen doesn't read again when another project's write brings items into its workflow** (the same row).
  - The moved project's own board mounts when its workflow appears (`client/src/components/ProjectPage.tsx`), so it reads fresh.
  - A board of the workflow it now uses, open for another project, shows the items on its next load. BCU-1.6's move behaves the same way.

**From Story 5's close** (Nathan, 2026-12-22, [Story 5's close](../../../archive/story-5-close.md), its list's 2s; [the audit](../../../archive/code-quality-audit-epic-4-story-5.md)). Checked against the code at `88112590`. The code this entry's rework changes, each left as built:
- **"Holds a place in a workflow's order" is written again beside `classifyPositionScope`** (#21). `itemHierarchy.ts::applyHierarchyRequest`'s `wasInOrder` and `itemWriteRules.ts::placementRefusal`'s `'none'` branch each decide it themselves, and "Free and not Done" is written in SQL three times: `itemPositionScope.ts::workflowOrderScope` (private), `projectWorkflowArrival.ts::placeItemsArrivingInWorkflow` and `itemHierarchy.ts::settleDetachedDescendants`. The copies agree, and a new reason for `'none'` would have to reach each one. **Fix:** export `workflowOrderScope`, or a `freeInOrderSql` beside `attachedChildSql`, and write `wasInOrder` and `placementRefusal`'s branch through `classifyPositionScope`.
- **Three callers capture the project's previous workflow by hand for `placeItemsArrivingInWorkflow`** (#22): `routes/projects.ts`' two project writes and `routes/workflows.ts`' create. A fourth that read the workflow after its write would place nothing. **Fix:** a wrapper that takes the write as a callback, with this entry's rework of those writes.
- **The descendant settle makes one query per row** (#23). `settleDetachedDescendants` gives each descendant its own `UPDATE`, and `logWorkphaseChange` reads `workphases` twice per row. Low stakes at single-user scale. **Fix:** one `UPDATE … WHERE id IN`, and the workphases' names read once.
- **`itemHierarchy.ts` holds four concepts under a header that names one** (#24): the resulting state's derivation, validation, the apply with its position policy inline, and the descendant cascade. Each new write field adds to the derivation and the apply. **Fix:** before this entry adds its re-filing rules, split it at its seams: an `itemResultingState.ts`, a `resolveItemPosition(...)`, and `settleDetachedDescendants` beside `projectWorkflowArrival.ts`. Whichever story first adds a field or a position rule to the primitive splits it then.
- **`tests/api/itemReparenting.spec.ts` holds a project's move into a workflow** (#35): TC-7.26 and TC-7.27, D16's placement, beside an item's reparent. **Fix:** move them to a spec of their own when this entry changes them. Automation lines name the file, so the QA Engineer hands the move to the Reconciler.

**Two questions for the PO, from the same audit** (its notes for other roles). Only the API and the MCP tools reach either, since the Sheet's parent picker lists the item's own project:
- **Which rule files an Attached item detached as it moves into a workflow.** item-attachment §9 says a moving item that ends Free and arrives in a workflow "holds no workphase on arrival". §2a files a detach in the workphase its ancestor was shown in, or the first. Take an Attached Active item saved as Workflow, detached as it moves from a project with no workflow into one with `W`. The code follows §2a and files it in `W`'s first workphase (`itemHierarchy.ts::resultingWorkphaseId`), and its comment limits §9's rule to items already Free. Which rule wins there?
- **The order several arriving descendants take.** item-positioning §7.3 says a moved item's detached descendants take the append fallback, and names no order among them. The code uses walk order (`settleDetachedDescendants`). D8's arrival of a project's items is oldest first.

**From Epic 4's epic-wide audit** (Nathan, 2026-12-24, [its close's list](../../epic-4-stories/epic-4-audit.md), its 2s; [the audit](../../../audits/code-quality-audit-epic-4.md), whose numbers are its own). Checked against the code at `b49e60d1`. More code this entry's rework changes, beside Story 5's #21, #22 and #24 above. Each pair of copies agrees, and each is left as built:
- **The Attached chain is walked twice, and its row is typed three ways** (the epic audit's #20 and #22).
  - **The walks:** `effectiveStatus.ts:33-46` and `itemHierarchy.ts:85-90` (`shownWith`). They agree, missing parents and cycles included.
  - **The row types:** the attachment-and-status row is typed at `attachedChild.ts:22`, `effectiveStatus.ts:12` and `itemPositionScope.ts:28`. The last makes `itemFacts.ts:34` rebuild the row with `Boolean(item.isAttached)`.
  - **Fix:** one named row type, and one `attachedChainOf(item, rowOf)`, both exported from `attachedChild.ts`.
- **`routes/workflows.ts::addDepths` is a second depth walk, in a route file** (the epic audit's #21). It walks in memory (`:21-45`), beside `routes/items.ts:50`'s `hierarchyDepth - 1`, which walks the database. They agree on every well-formed tree, and differ only on a `parentId` cycle. **Fix:** a batch depth in `itemTree.ts` beside `ancestorsOf`, with `startingWorkphases` (`:47-65`) moved beside `copyWorkphases` at the same time. The same file's create is one of Story 5's #22 callers.
- **`resolveAfterTarget` runs the same query twice** (the epic audit's #29): `positionResolver.ts:207-213`, and `:219-225` after a reindex. **Fix:** a local `nextPositionAfter(prev, context)`, mirroring `resolveBeforeTarget`.

Apply the Quick Items tracking rules to each item in a moved subtree. If the destination owns or inherits a workflow with zero phases, the item can be Active and behaves as Quick regardless of saved mode. If the destination workflow has phases, a Free, Active item using Workflow tracking with a missing or foreign workphase falls under Unsorted. Story 5 covers loss of workflow access and what happens when access returns. [Free Quick Items](../../epic-4-stories/epic-4-roadmap.md#story-5--free-quick-items--done-2026-12-22)

For each allowed transition, follow the moving item, an attached descendant and a detached branch through status, workphase, position scope and `completedAt`. Check anchor legality in the resulting scope, reindex disclosure, board visibility (including Unsorted), and which changes warrant activity or notifications. Use the status and ordering rules in force when scheduled, including any Quick Item rules already introduced. Retain the existing cycle and subtree depth checks when a new parent is involved.

### 3. A reparent under a parent that has no project leaves the child in its old project

**Source:** Epic 4 Story 1's code quality audit (2026-12-03), finding #4, which Nathan deferred here. The code predates that story.

**Locations:** `server/src/lib/itemHierarchy.ts::deriveResultingState` (`parent?.projectId ?? item.projectId`) and the cascade guard in `applyHierarchyRequest` (`projectChanged && resulting.projectId`). The line dates from 2026-09-11. Story 5's audit found it again (#36), with the scenario below. Its comment (`validateHierarchyRequest`'s "is derived from the parent") is fixed in [Story 5's close](../../../archive/story-5-close.md), batch 7.2 (#4).

**Problem:** a parent whose `projectId` is null is read by `??` as "no parent row", so the child keeps its own project, `projectChanged` is false and nothing cascades. `parentRefusal` has no same-project check, and the comment above the derivation says the project "is derived from the parent below". A create refuses the same state (`server/src/routes/items.ts`, "parentId belongs to a different project").

**Scenario:** an agent runs `create_item {title: 'P'}` with no project, then `update_item {item_id: C, parent_id: P, is_attached: true}` with `C` in project A on workflow W. `C` stays in A and is Attached to `P`, whose nearest Free ancestor is on no board, so `C` shows nowhere: the state a create is refused to prevent. Without `is_attached`, `C` is a detached child of an item in no project. Only the API or MCP reaches it, since the Sheet's parent picker lists the item's own project.

**Fix and question:** wiki item-attachment §9 says a hierarchy can't straddle two projects, and doesn't say what the project becomes when the parent has none. Either cascade the null project to the child and its whole subtree, which takes them off every board, or refuse the reparent of an item that has a project under a project-less parent, in the create's words. Lean: refuse, since the caller asked to change a parent, not to pull a subtree out of its project. The Inbox epic may later want a deliberate move to a project-less destination. **Level:** the wiki, then the test plan, the code and its tests. **Owner:** a question for the PO and Nathan first, then the Test Planner, the QA Engineer and the Coder.

**A test route the choice affects** (raised by Epic 4 Story 5.1's QA Engineer in its Triage; Nathan sent it here at [that story's close](../../../archive/story-5-1-close.md), 2026-12-23). Today no write leaves an item with no project saved as Workflow. A probe moved a Free item of a project, saved as Workflow, under an item with no project: the move was accepted, and the item kept its project. So STAT-2.4's `V` and STAT-3.19's `U` are set up by a test route, `PATCH /api/test/items/:id/tracking-mode` (`tests/helpers/seed.ts::pinItemTracking`, and `server/tests/fixtures.ts::setItemTracking` in the server tests).
- **If the reparent is ruled to cascade the null project,** that move builds such an item. The route would then no longer set up a state the API refuses, and the tests could build `V` and `U` by the move.
- **If it's ruled to refuse,** nothing changes.

## Approach and phases

1. At grooming, the PO and Nathan settle the open cases in entry 2, and the choice in entry 3, against the status and positioning models then in force. The PO records changed rules in the wiki and the Test Planner maps them to cases. The existing client defect in entry 1 already has a rule.
2. The Coder fixes entries 1 and 3 and implements any approved move behavior through the shared hierarchy primitive used by item update and move. If re-filing is approved, validate the whole subtree and its destination before committing the project, hierarchy, workphase and position changes together.
3. QA checks the persisted subtree and what the board and Sheet show immediately after the same write. Use the API for cases a board scoped to one workflow cannot reach.

## Acceptance

- A successful same-workflow reparent of a mixed subtree updates the project of the moving item and every descendant. The board collection, Sheet parent candidates and a fresh read agree, including for the detached branch.
- For each ruled workflow transition, the cases specify the result for the moving item and its descendants. A refused write leaves the tree, ordering, activity and notifications intact. A successful one applies the agreed side effects once and discloses any reindex to the client.
- If cross-workflow moves are allowed, the Test Planner revisits ATT-5.11's ruling (Quick Items Story 1) with them, and reconciles the affected ATT-5 and item-positioning cases. Any wider re-filing work still deferred has a named destination.

## Handoff

The Work Item Detail & Chat UI epic may offer a Move to Project dropdown or defer it. If it offers one, its available destinations and any re-filing choices must agree with what the API can commit. The Sheet epic owns that UI decision.
