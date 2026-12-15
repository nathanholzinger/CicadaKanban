# Epic 4 Story 3 — Item Ordering and Placement

**Type:** story · **Written:** 2026-11-20 by the Architect, as a placeholder; planned 2026-12-14 by the Architect · **Status:** approved (Nathan, 2026-12-14); Phases 1 to 4 are committed, and Phase 5 is built and waits for Nathan's review (2026-12-14) · **Sequenced:** after Stories 1 and 2 and the API contract epic ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

An item keeps one stored position (Q23, Nathan, 2026-12-14). This story gives items and projects one placement request: an anchor and a side, on a create and on a move, or a side alone for the start or end of the whole order (D2–D4). It also stops a reindex from writing `updatedAt` (D5), makes the client's `Item.positionScope` required (D6), and takes the Inbound deferrals routed here. It builds Q24–Q28's answers, under Q23's ruling (the roadmap's Group 6).

**Out of scope:**
- **A second position among all of a parent's children.** Whether the Sheet lists children in one order or in groups is [`epic-7-decisions.md`](../epic-7-decisions.md)'s Q6.
- **The resolution math:** wiki positioning §3's coarsest fit and its fallbacks, and §6's reindex triggers. D5 changes only what a reindex writes.
- **A UI for the new forms.** Nothing in the UI creates an entry beside a neighbor or sends a lone `side`. The board names the first or last Card it shows (wiki item-positioning §7.1), and the sidebar names a neighbor or a new parent. The sidebar's move changes its request's shape only (D3).
- **The order the API's lists come in:** [Ordering of the API's Item Lists](../tech-debt-stories/api-list-ordering.md) (Q26).
- **Whether a checked Stub sinks** (Q18, Story 4).
- **A change of tracking mode.** It keeps the position (Q25), and Story 5, which builds `trackingMode`, hands that line to the PO.
- **A project changing workflows,** deferred under G9 (wiki item-positioning's second Open question).

## Scope

- **Wiki passages** *(the PO fills these in, Phase 1; each a `**Planned:**` passage)*:
  - wiki positioning §2: a side alone; a `null` neighbor names none; a side other than `before` or `after` refused with or without a neighbor;
  - wiki positioning §3: step 5 for `before`, with an example;
  - wiki positioning §4: a write that places names a neighbor and a side, or a side alone, and a scope change places by either;
  - wiki positioning §6: a reindex leaves `updatedAt` alone (D5);
  - wiki item-positioning §2: a create may place the new item (D2);
  - wiki item-positioning §2.1: a placement is an anchor and a side or a side alone, and its refusal for an item that ends in no order;
  - wiki item-positioning §2.2: a placement is a `side`, with or without an `anchorId`, and `anchorId: null` names none (D4);
  - wiki project-tree §5: a create may place the new project (D2);
  - wiki project-tree §6: what a move names, and D3's two cases with no placement, with a new example (D3).
- **Test-plan cases** *(the Test Planner, Phase 2)*:
  - **Planned, new:** TC-2.47–2.54 (a create's placement, a side alone on a move, a scope change by a side alone, and the refusals), TC-3.7 and 3.8 (an attached child's), TC-5.18 (a side alone reindexes and discloses), TC-5.19 and TREE-4.16 (D5, items and projects), STAT-5.9 (a side alone for an item that ends in no order), TREE-5.6 and 5.7 (a project create's placement and refusals), TREE-6.10 (a project's side alone) and TREE-6.16 (an anchor with no side, a side that's neither value).
  - **Planned, each replacing a live case:** TC-2.55 replaces TC-2.44, TREE-6.9 replaces 6.2, TREE-6.11 replaces 6.8, TREE-6.12 replaces 6.3, TREE-6.13 replaces 6.5, TREE-6.14 replaces 6.7, and TREE-6.15 replaces 6.6.
  - **Live cases deleted at close:** TC-2.44, TREE-6.2, 6.3, 6.5, 6.6, 6.7 and 6.8.
  - **Open:** TC-2.56 (an item anchor with no side, wiki positioning §2's unmarked line), TC-2.57 (a neighbor with two faults) and TC-3.6 (a new attached child of a parent with no workphase).
  - **Standing as written:** TREE-6.1 and 6.4 name no field, so they read the same under `anchorId` and `side`. Only their tests change shape (Phase 5).

## Inbound deferrals

The roadmap's Story 3 entry carried the first group in, and they moved here when the plan was written (2026-12-14). Each was checked against the current code and catalog that day.

- **For the PO: does a workphase write disclose its reindex?** (A6 first-run audit, [archived](../../archive/code-quality-audit-a6.md).) **Dropped:** the terminal-flag backfill it asked about is gone. `backfillItemsForTerminalFlip` appears nowhere in `server/src`.
- **A project move naming both `prevId` and `nextId`** (A6 first-run audit; CF1 in the positioning plan) places by `prevId` and checks only that `nextId` names a project. **Closed by D3:** a move names one anchor, so there's no second neighbor to check. TREE-6.8 retires with it.
- **For the Test Planner: wiki item-positioning §2's third `"none"` case** (the Coder, A6 batch 3a): an item filed in a workphase of a workflow its project doesn't use. **Closed by Story 1's G20:** such an item is in its project's workflow's order, not `"none"` (wiki item-positioning §2), and TC-7.23 states it (`Automated`). TC-2.14–2.17, which the entry named, no longer exist.
- **For the Test Planner: TC-3.4's setup has a parent in a workphase** (the Coder, A6 batch 3a). Its ID is also on `server/tests/routes/items.positioning.test.ts:452`'s test, whose parent has no workphase (wiki item-positioning §3: the scope is the parent's Attached children, whatever workphase the parent holds). With one position the scope doesn't widen, so TC-3.4 stands. **Answered** (Nathan, 2026-12-14): the parent with no workphase has a case of its own, TC-3.6 (`Open`). The QA Engineer re-stamps the test with its ID in Phase 6.
- **For the PO: an anchor with two faults** (the Coder, A6 batch 3d). Wiki positioning §2 lists four ways a neighbor fails, and orders none. `positionResolver.ts::anchorRefusal` checks them as self, missing, outside the scope, then no position, so an anchor outside the scope with no position is refused as outside the scope. With one position, "outside the scope" has one meaning. **Ruled** (Nathan, 2026-12-14): §2 orders none. The message names one of the faults, and a caller can't rely on which (wiki positioning §2, as api-standards §7 has it for faults in different fields).
- **For the Test Planner: TC-7.10's premise** (A6): one of its server tests assumed an item with no workphase has no comparison scope. **Closed by Story 1's D3,** which gives a Free Backlog or Active item its project's workflow order. None of TC-7.10's tests assumes it now (`items.positioning.test.ts:639` and `:663`, `items.hierarchy.test.ts:184` and `:202`).
- **For Nathan: whether the UI's `Item.positionScope` becomes required** (A6 re-run, [archived](../../archive/code-quality-audit-a6-rerun.md) #12, routed 2026-10-23). Every route that returns an item attaches it, and the API contract migration made it required on the wire (`schemas/items.ts`'s `itemSchema`). **Ruled: D6.**
- **Nathan's note on dual position values,** from Epic 3.5's Story 9 (2026-10-28). It was Q23. **Ruled: D1.**

**From Positioning on Create and Edit, Decisions 1–3** ([archived](../../archive/positioning-on-create-and-edit.md)). A create can name a neighbor and a side, or take its ordinary default. A move is how an existing entry is deliberately reordered, and it requires an explicit instruction. Projects move by the same single neighbor and side as items. Creates and updates ignore a supplied `position`, and moves refuse it. **Built by D2–D4.** D4 revises Decision 1's refusal of a null anchor.

**From the API contract migration's post-migration triage** (Nathan, 2026-11-20; the full entry is in [the migration's open questions](../../archive/open-questions.md)).
- **OQ8: a reindex bumps `updatedAt` on every row in its scope,** including rows it leaves at the same number (`server/src/lib/positionResolver.ts:298-303`, `reindexPositionsInScope`). The compatibility corpus's snapshot pins it (`server/tests/contracts/__snapshots__/apiCompatibility.test.ts.snap:305-313` and `:2249-2266`). The Sheet shows it under the title (`client/src/components/ItemDetailPanel.tsx:317`), so after a reindex every item in the scope reads "Updated just now". Epic 4 Story 2's code quality audit found it again (#30, Nathan, 2026-12-10). **Ruled: D5.**

**From Epic 4 Story 2's plan, Triage, "Phase 7d, the weighing"** (Nathan, 2026-12-09).
- **ATT-1.26's surface runs wait for this story's section order.** The case is `docs/test-plans/item-attachment/att-1-free-attached-state.md`, ATT-1.26: a reorder of Stub C within P's section, then P's status write, each saved with its answer held, and the answers let through in both orders, for both Givens. P's column, the list's order, and the done look on C, G and S stay right whichever answer lands first. Nathan approved `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.26 tests as its carrier, so the case doesn't wait on this entry. What waits is the surface proof: four runs, a drag reorder in P's section and P dragged to the Done column, each held with `tests/helpers/requestHarness.ts::holdNextWrite`, reading each row's done look through `tests/helpers/boardDragSurface.ts::doneLook`. They hang on the order a Card's list of Stubs reads (Q26). **Level:** the code's tests. **Owner:** the QA Engineer. **Ruled: D7.**

**From Epic 4 Story 2's code quality audit** (Nathan, 2026-12-10).
- **"Append to this project's workflow order" is built three times** (#32): `server/src/lib/itemCreate.ts:89-96`, `server/src/lib/itemHierarchy.ts:366-367` and `server/src/db/deepSeed.ts:229-234`. They agree today. This story changes where a create lands, so sharing them first means the change is made once. **Fix:** an `appendToWorkflowOrder(projectId, tx, reindexed, excludeId?)` in `itemPositionScope.ts` that the three call. **Level:** code. **Owner:** the Coder. **Phase 3.**

## Approach and phases

### Phase 0 — Decisions

All are ruled. D1 is the storage model, D2–D4 the placement request, D5 the reindex, D6 the client's type, and D7 where ATT-1.26's surface runs go.

**D1. An item keeps one stored position.** *Ruled (Q23–Q26, Q28), Nathan, 2026-12-14.* Nothing in this epic reads an order across a parent's Attached and Free children. The Sheet's children list, the first surface that would, is the Work Item Detail & Chat UI epic's to design (`epic-7-decisions.md` Q6). So:
- **the scopes stay as they are** (wiki item-positioning §2, §3): an Attached child among its parent's Attached children; a Free Backlog or Active item in its workflow's order (G20); a Free Done item, a projectless one, or one whose project uses no workflow, in none;
- **the writes that change a position stay as wiki item-positioning §2.1 and §6 state them,** and no write says which order it means;
- **the board's lists read the workflow order, and a Card's Stubs the Attached order;**
- **`position` and `positionScope` keep their shape, and nothing is migrated.**

**D2. A create can place the new entry.** *Ruled (Q27, and the positioning plan's Decision 3), Nathan, 2026-12-14.* `POST /items` and `POST /projects` take `anchorId` and `side`, read as a move reads them (D4):
- **the anchor is checked against the new entry's scope,** as a move's is (wiki positioning §2): one that doesn't exist, has no position, or isn't in the scope is refused with a 400, and nothing is created. A create's scope comes from its parent, attachment, status and project, so the check comes after those are settled;
- **a create whose item ends in no order,** Free and Done, or with no workflow, **is refused when it names an anchor or a side,** as a move's is (wiki item-positioning §2.1);
- **with neither, a create takes its ordinary default, as today:** an entry that has an order goes after its scope's true last (TC-2.36, TREE-5.1);
- **the MCP's `create_item` takes `anchor_id` and `side`,** as `move_item` does, so an agent can place what it creates. *The Architect's, approved by Nathan with the plan, 2026-12-14:* the MCP tools wrap the REST API, and this form is for API and MCP callers (D4).

**D3. A project moves by `anchorId` and `side`.** *Ruled (Q27, and the positioning plan's Decision 1), Nathan, 2026-12-14.* `PATCH /projects/:id/move` takes `parentId`, `anchorId` and `side`, as an item move does, and no longer reads `prevId` or `nextId`:
- **a move names a parent, or a placement, or both.** One that names neither, `{}`, is refused with a 400 whose message names them, and nothing changes. `position` is refused first, as today. `prevId` and `nextId` become unread fields (wiki api-standards §2.2), so a body with only them names nothing;
- **a move to a new parent with no placement goes after the new parent's true last child,** as today;
- **a move that names only its current parent keeps the project's place** (Nathan, 2026-12-14). It appends today (wiki project-tree §6, "even when its parent doesn't change"; TREE-6.2). Now it matches an item move that names only its current parent (wiki item-positioning §2.1, §7.3) and a project edit that keeps the parent (project-tree §7);
- **the anchor's refusals stay as they are,** named for `anchorId`: one that doesn't exist, has no position, is the project itself, or isn't a sibling in the resulting group. An empty string stays a 400 (TREE-6.7);
- **the sidebar sends its projection's anchor as it is.** `projectTreeUtils.ts::releaseOf` returns `{parentId, anchorId, side}`, and `siblingIdsFromAnchor` goes. The pending-move overlay (`lib/hierarchy.ts::PendingMove`, `sortedChildrenByParent`) reads the same slot. `tests/helpers/overflowTree.ts::placementShown`'s `{parentId, prevId, nextId}` is the tests' reading of the drawn tree, not the projects API's shape, and doesn't change.

**D4. A side with no anchor places the entry at the start or end of its whole order.** *Ruled, Nathan, 2026-12-14.* `before` puts it ahead of every entry in its resulting scope, and `after` behind every one. It holds for items and projects, on a create and on a move:
- **an anchor left out and an anchor of `null` both mean "no anchor",** so `{side: 'after'}` and `{anchorId: null, side: 'after'}` are the same request;
- **an anchor that names no row, or one the write can't use, is still refused** (wiki positioning §2). So is an empty-string anchor, as any reference's empty string is (wiki row-references §1, §2; Nathan, 2026-12-14);
- **an `anchorId` with no `side` stays a 400,** as today (the corpus's "item anchor-only intent requires side");
- *the Architect's reading of the ruling, approved by Nathan with the plan, 2026-12-14:* since a null anchor means none, `{anchorId: null}` with no side is a move that names nothing, and `{workphaseId, anchorId: null}` moves as `{workphaseId}` does. Wiki item-positioning §2.2's "naming a field is having it in the body, whatever it holds" then has an exception for `anchorId`, which the PO writes in Phase 1;
- **the UI doesn't need it.** It's for API and MCP callers, and the start or end of the whole order is the start or end of every view of it.

What this changes, all intended:
- A lone `side` is a 400 today, as a move that names nothing (the compatibility corpus's "item side alone is not intent"). It becomes a placement, one of the five things an item move names (wiki item-positioning §2.2).
- A null anchor is a 400 today (the corpus's "item null anchor is not omission"; `schemas/items.ts`'s `anchorId`). It becomes "no anchor". This revises the positioning plan's Decision 1, which refused it.
- A `side` beside another field with no anchor is ignored today, so `{workphaseId, side: 'before'}` lands where `{workphaseId}` alone would. It will place the item first. A `side` that isn't `before` or `after` is ignored today when no anchor is named (the corpus's "item invalid side ignored without anchor"), and becomes a 400.
- A lone `side` for an item that ends in no order, such as a Free Done item, is refused, as an anchor is.
- A project move that names nothing, `{}`, appends today (TREE-6.2), and becomes a 400 under Decision 1. `{side: 'after'}` takes its place.
- A project move that names only its current parent appends today, and will keep the project's place (D3).

**D5. A reindex leaves `updatedAt` alone.** *Ruled (OQ8), Nathan, 2026-12-14.* A reindex keeps every row's order and only cleans up the numbers, so it isn't an update to any row's data. The write that set it off still sets its own row's `updatedAt`. It holds for items and projects: `reindexPositionsInScope` stops writing `updatedAt`.

**D6. The client's `Item.positionScope` is required.** *Ruled, Nathan, 2026-12-14.* `client/src/api/transportTypes.ts`'s `UiItem` drops its `Partial` on the field, and `client/src/types.ts`'s `Item` its `?`. The compiler then guards `isStub` (`client/src/lib/isStub.ts`). No hand-built `Item` in the client lacks it today: `makeItem` sets it.

**D7. ATT-1.26's surface runs are written in this story.** *Ruled, Nathan, 2026-12-14.* Q26 is ruled: a Card's Stubs read in their order among the parent's Attached children (D1). Story 4's Q18 can't change what the runs check: in both Givens, C and S share their own status and their effective status, so no sinking rule separates them.

### Phase 1 — The wiki *(PO)*

The PO writes D2–D5 in as `**Planned:**` passages, and fills in Scope's wiki passages. Nothing in the code changes.

- **Wiki positioning:**
  - §2: a create may name a neighbor; a side with no anchor places at the start or end; a null anchor names none, and an empty string is refused. Whether §2 orders an anchor's faults (Inbound deferrals).
  - §3, step 5: a placement with no anchor, `before` included.
  - §4: a write that places names a neighbor, or a side alone, and when no neighbor or side places at the end.
  - §6: D5.
- **Wiki item-positioning:**
  - §2.1: a lone side, and its refusal for an item that ends in no order.
  - §2.2: a placement is a `side`, with or without an `anchorId`, and `anchorId: null` names nothing (D4).
  - Where a create's placement is stated, beside TC-2.36's append.
- **Wiki project-tree:**
  - §5: a create may name a neighbor and a side.
  - §6: `anchorId` and `side` for `prevId` and `nextId`; what a move must name; and D3's two cases with no placement.
- **Where a create's anchor refusal comes among its other refusals** (Open questions).

**Stop:** Nathan reviews the passages.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes `Planned` cases beside the live cases they replace, revises the cases under the changed sections, and fills in Scope's cases.

- **A create beside an anchor (D2):** an Attached child and a Free item, and a project; with a lone side, both sides; each refusal (no such anchor, no position, outside the scope, an item that ends in no order).
- **A lone side on a move (D4):** an Attached item, a Free item and a project, both sides; with a null anchor; with a field beside it (`{workphaseId, side: 'before'}`); a side that's neither value; `{anchorId: null}` alone naming nothing; a lone side for an item that ends in no order.
- **A project move (D3):** `{}` refused; one naming only its current parent keeping its place, and one naming a new parent appending (TREE-6.2 revised); TREE-6.1, 6.3, 6.5 and 6.7 restated for `anchorId` and `side`. TREE-6.8 retires.
- **TC-2.44 revised:** a lone side is a placement.
- **A reindex leaves `updatedAt` alone (D5),** for items and projects; the write that set it off still sets its own.
- **TC-3.4's setup** (Inbound deferrals).

**Stop:** Nathan reviews the cases.

### Phase 3 — Groundwork *(Coder)*

Two changes that change no behavior, so existing tests stay green unchanged.

- **#32's shared append** (Inbound deferrals): `appendToWorkflowOrder` in `itemPositionScope.ts`, called from `itemCreate.ts::resolveCreatePlacement`, `itemHierarchy.ts::arriveDetachedDescendants` and `deepSeed.ts`.
- **D6's required `positionScope`.** Any site the compiler then flags sets it.

**Stop:** the gate, review and commit.

### Phase 4 — Item placement *(Coder)*

- **D5's reindex:** `positionResolver.ts::reindexPositionsInScope` writes only `position`. It's shared with projects, so both trees take it here. The corpus snapshot's `updatedAt` entries change.
- **The request:** `domain/hierarchyRequest.ts`'s `Placement` allows a side with no anchor. `schemas/items.ts` reads `anchorId: null` as none, checks a `side` whether or not an anchor is named, and counts a lone `side` as a move's intent.
- **The primitive:** `itemHierarchy.ts::validateHierarchyRequest` refuses a placement, by anchor or by side alone, for an item that ends in no order. `applyHierarchyRequest` resolves a lone side through `resolvePositionByAnchorAndSide`, which already prepends or appends with no anchor (`positionResolver.ts:70-72`).
- **The create (D2):** `itemCreateSchema` and `POST /items` read `anchorId` and `side`. The anchor is checked by `anchorRefusal` against the new item's scope, after `itemCreate.ts::resolveCreate` settles it, and `resolveCreatePlacement` places by it.
- **The MCP:** `create_item` takes `anchor_id` and `side`, and `move_item`'s descriptions no longer say `side` needs `anchor_id`.
- **The compatibility corpus:** the three cases D4 changes ("item side alone is not intent", "item null anchor is not omission", "item invalid side ignored without anchor") take their new answers, and create cases are added. Regenerate the contracts and the snapshot.
- **Bruno:** `items/create-item.bru` and `items/move-item.bru` describe the new fields.

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 5 — Project placement *(Coder)*

- **The server (D2, D3):** `schemas/projects.ts`'s move and create schemas take `anchorId` and `side`. `parseProjectMove` refuses a move that names neither a parent nor a placement, and its `position` message says to name an anchor and a side. `projectPosition.ts::resolveProjectPosition` and `projectNeighborRefusal` take `{anchorId, side}`. `PATCH /projects/:id/move` keeps the position when the parent doesn't change and no placement is named, and `POST /projects` places by the anchor.
- **The corpus:** the project cases built on two neighbors are rewritten for one. Regenerate the contracts and the snapshot.
- **The client (D3):** `transportTypes.ts::MoveProjectInput`, `api/projects.ts::moveProject`, `useProjectCollection.ts::reorder`, `lib/hierarchy.ts::PendingMove` and `sortedChildrenByParent`, `useProjectDragReorder.ts`, and `projectTreeUtils.ts::releaseOf`. `descendantsProjection.ts`'s comment on the two shapes goes. Their Vitest tests change with them: `projectTreeUtils.test.ts`, `useProjectDragReorder.test.ts`, `hierarchy.test.ts` and `App.pendingMove.test.tsx`.
- **Bruno:** `projects/move-project.bru` and `projects/create-project.bru`.
- **Playwright tests that send or read the old shape,** for the QA Engineer at the stop (`.claude/personas/coder.md`): `tests/helpers/apiWriteScenario.ts`'s project move, `tests/api/apiRequestReferences.spec.ts`'s TREE-6.8, and `tests/ui/project-tree-drag.spec.ts`, `project-tree-sidebar.spec.ts` and `project-tree-state.spec.ts`.

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 6 — Handoff and verification *(Coder, PO, Test Planner, QA Engineer)*

Steps 1–5 of `.claude/guides/story-done-checklist.md`: the Coder writes the living-docs handoff, the PO clears the built passages' markers, and the Test Planner applies the handoff. The QA Engineer writes and updates the Playwright tests for the Scope's `Open` cases, updates the tests Phase 5 listed, and writes ATT-1.26's four surface runs (D7). Then the coverage review.

### Phase 7 — Close

Triage, the story's audit and its fix batches, and Nathan's sign-off (the checklist's steps 6–8). Every Inbound deferral is done, or re-routed to a destination that names it.

## Code map

| Symbol | Carries |
|---|---|
| `server/src/lib/itemPositionScope.ts::appendToWorkflowOrder` | #32: a Free item appended to its project's workflow order, shared by `itemCreate.ts::resolveCreatePlacement`, `itemHierarchy.ts::arriveDetachedDescendants` and `deepSeed.ts` |
| `client/src/types.ts::Item.positionScope`, `client/src/api/transportTypes.ts`'s `UiItem` | D6: `positionScope` is required, as the wire's `Item` has it |
| `server/src/lib/positionResolver.ts::reindexPositionsInScope` | D5: a reindex writes only positions, for items and projects |
| `server/src/domain/positioning.ts::Placement` | D4: a placement is a side, with or without an anchor, for items and projects |
| `server/src/schemas/placementFields.ts`: `anchorFieldSchema`, `sideFieldSchema`, `placementIntentBranches`, `anchorNeedsSideSchema`, `toPlacement`, `parsePlacement` | D2, D4: the two fields an item's and a project's move and create share. `null` is left out for either; a side is checked with or without an anchor; a non-null anchor or side is a move's intent; an anchor needs a side. A create reads both with `parsePlacement` |
| `server/src/schemas/items.ts`: `anchorIdSchema`, `placementSideSchema`, `itemMoveIntentSchema`, `toHierarchyRequest` | D4: the item's descriptions of the two fields, and its move's intent |
| `server/src/lib/itemHierarchy.ts::placementRefusal` | D2, D4: a placement's refusals, by anchor or by side alone, for an item that ends in no order, then the anchor's own; shared by a move and a create |
| `server/src/lib/itemCreate.ts::resolveCreate`, `resolveCreatePlacement` | D2: a create checks its placement last against the new item's scope, then places by it |
| `server/src/lib/mcpTools.ts`'s `create_item` and `move_item` | D2: `create_item` takes `anchor_id` and `side`; both tools take a side alone |
| `server/src/schemas/projects.ts`: `projectMoveFieldsSchema`, `projectMoveSchema`, `parseProjectMove`, `projectCreateSchema` | D3: a project move names a parent, a placement or both, refuses `position` first, and no longer reads `prevId` or `nextId`. D2: a create takes `anchorId` and `side` |
| `server/src/lib/projectPosition.ts`: `resolveProjectPosition`, `projectAnchorRefusal` | D2, D3: a project placed by its anchor and side, or a side alone, and the anchor's refusals, named for `anchorId`. `projectAnchorRefusal` was `projectNeighborRefusal` |
| `server/src/routes/projects.ts`: `POST /`, `PATCH /:id/move` | D2: a create checks its placement last and places by it. D3: a move with no placement that keeps its parent keeps the project's position |
| `client/src/api/transportTypes.ts::MoveProjectInput`, `components/sidebar/projectTreeUtils.ts::releaseOf`, `useProjectDragReorder.ts::ReorderProject`, `useProjectCollection.ts::reorder` | D3: the sidebar sends its projection's parent and anchor as they are, `{parentId, anchorId, side}`, or `{parentId}` alone for a parent with no other child |
| `client/src/lib/hierarchy.ts`: `PendingMove`, `sortedChildrenByParent` | D3: the drawn move reads the same slot: beside its anchor, first or last for a side alone, last for neither |

## Results

### Phase 5 — Project placement (Coder, 2026-12-14)

- **Built:**
  - **The shared placement fields:** `schemas/placementFields.ts` holds what an item's and a project's placement share: the two fields' shapes, their messages, a move's intent branches, `toPlacement`, and `parsePlacement` for a create, which replaces `schemas/items.ts::parseCreatePlacement`. `Placement` moved to `domain/positioning.ts`, since projects take it too. Each entity's schemas describe the fields in their own words.
  - **D3, the move:** `parseProjectMove` refuses a `position` first, then a move that names neither a parent nor a placement, then each field's type, then an anchor with no side. `prevId` and `nextId` are unread fields. The route keeps the project's position when it names no placement and keeps its parent; otherwise `resolveProjectPosition` places it by the side, beside the anchor or first or last, or appends. `projectNeighborRefusal`, now `projectAnchorRefusal`, checks the one anchor, so TREE-6.8's unused `nextId` check is gone.
  - **D2, the create:** `POST /projects` reads the placement last and refuses an anchor that can't place the new project before anything is written.
  - **The contract:** `ProjectMoveFields` is registered input-only, as `ItemMoveFields` is, and `ProjectMove` intersects it with the intent and anchor-needs-side unions. Contracts and snapshots regenerated: the project move cases built on two neighbors are rewritten for one anchor, and new move and create cases cover a side alone, `null`, the refusals, the kept place and a reindex by a side alone. Every snapshot change is D2's or D3's.
  - **The client (D3):** `MoveProjectInput` is `{parentId, anchorId?, side?}`. `releaseOf` returns the projection's parent and anchor as they are, `siblingIdsFromAnchor` is gone, `onReorderProject` and `reorder` take the move whole, and `PendingMove` carries the same slot. `sortedChildrenByParent` places a side alone first or last. `descendantsProjection.ts`'s comment on the two shapes is gone.
  - **Bruno:** `projects/move-project.bru` sends and describes an anchor and a side, and `projects/create-project.bru` gains a description of the placement.
- **Tests:**
  - **New, ID-bearing:** `server/tests/routes/projects.placement.test.ts`, with TREE-5.6, TREE-5.7 and TREE-6.9 to TREE-6.16.
  - **Deleted, ID-bearing:** the server tests for TREE-6.2, 6.3, 6.5, 6.6 and 6.7 in `projects.test.ts`, whose cases the Planned TREE-6.9, 6.12, 6.13, 6.15 and 6.14 replace. Each asserted the behavior D3 changes, or a message that now names `anchorId`.
  - **ID-bearing tests whose request shape changed,** with no expected value changed: the move each sends or asserts is now an anchor and a side. They're in the Living-docs handoff.
  - **Other test changes, none ID-bearing:** `projectTreeUtils.test.ts`'s `siblingIdsFromAnchor` tests became `releaseOf` tests; `hierarchy.test.ts` gained a test for a side alone; `projects.test.ts`'s "returns the full updated project" sends a side, since `{}` is now refused; `parseParity.test.ts` probes the new move fields and counts; `requestEnforcement.test.ts` reads `ProjectMoveFields`; `apiContracts.test.ts` lists the new reindexing create case; `brunoRequests.test.ts` names the move's new variable.
- **For the QA Engineer (Playwright, failing in the area run as the plan intends):**
  - `tests/api/apiRequestReferences.spec.ts`, TREE-6.8: `{prevId, nextId}` now names nothing. TREE-6.8 retires for TREE-6.11.
  - `tests/ui/project-tree-drag.spec.ts`, TREE-1.1 and TREE-1.12; `tests/ui/project-tree-sidebar.spec.ts`, TREE-4.9 (at :312; its "Route is already handled" follows from that failure); `tests/ui/project-tree-state.spec.ts`, TREE-2.10: each reads or sends the old move body.
  - `tests/helpers/apiWriteScenario.ts`'s project move sends and probes `prevId` and `nextId`, which a move with a `parentId` now ignores. ATT-12.10 fails on it as well as on Phase 4's item `anchorId: null`.
  - ATT-12.4 still fails as Phase 4 reported.
- **Reviews:**
  - **`/code-review`, medium:** three Playwright findings, which are the QA list above. Two nits. The drawn move with no placement goes last where the server keeps the place: left, with the reason in its comment and in Triage. The deleted ID-bearing tests belong in the handoff: done.
  - **The Code Reviewer:** three Fixes, all comments: a placement comment left above `items.ts`'s `intentFields`, `projects.ts`'s header still saying "Neighbor selection", and TREE-4.1's "no neighbor named". Its fourth Fix was the Playwright list. Two Considers, both applied: `projectNeighborRefusal` and `neighborError` took the anchor vocabulary, and `releaseOf`'s comment no longer restates the server's rule. The confirming pass confirmed all five, and noted the Approach's Phase 5 line still names `projectNeighborRefusal`, which is the plan's text and not changed here.
  - **The gate's first run** found the new `schemas/placement.ts` made 14 references to the client's `placement.ts` ambiguous, so it's `placementFields.ts`.
- **Checks:**
  - Prettier, tsc (server and its tests, the client app) and ESLint on the changed files: clean.
  - The full server suite: 1664 passed, 1 skipped.
  - `npm run check`: EXIT 0. Server 1664 passed and 1 skipped; client 1227; scripts 409 pass and 0 fail; check-docs 645 files and 0 hits; check:e2e-areas 503 tests and 0 findings.
  - `npm run test:e2e:area -- TREE ATT`, smoke first: 305 passed, 7 skipped, 0 flaky, and the 7 failures above.
- **Tree ids:** start `70558369` (HEAD `d0e22b38`); `/code-review` and the Code Reviewer `25b75e87`; confirming pass `8df50bee`; code final `32ba5b08`; final with these plan edits in the return.

### Phase 4 — Item placement (Coder, 2026-12-14)

- **Built:**
  - **D5:** `positionResolver.ts::reindexPositionsInScope` writes only `position`, for items and projects. `PositionedTable` no longer needs `updatedAt`.
  - **D4, the request:** `Placement` is a side with or without an anchor. `anchorId` and `side` each take `null` as left out; a side is checked whether or not an anchor is named; a non-null `anchorId` or `side` counts as a move's intent; an anchor with no side stays a 400. The move's intent union names them with a union of every JSON type but null, since the contract document can't carry a refinement and `parseParity.test.ts` holds the two to one answer.
  - **The primitive:** `itemHierarchy.ts::placementRefusal`, shared by a move and a create, refuses a placement by anchor or by side alone for a Free item that ends Done or with no workflow, then checks the anchor. `applyHierarchyRequest` places by `side`, with or without an anchor.
  - **D2, the create:** `parseCreatePlacement` reads the two fields, `resolveCreate` checks the placement last, and `resolveCreatePlacement` places by it. `anchorRefusal` takes no subject for a create.
  - **The MCP:** `create_item` takes `anchor_id` and `side`, both tools take a side alone and `null`, and the descriptions say so. The tools reuse the API's two placement schemas.
  - **The corpus:** the three cases D4 changes take their new answers and names, and new move and create cases cover a side alone, `null`, the refusals and a reindex by a side alone. "create: a position, anchor, side, … are ignored" lost its anchor and side, which a create now reads. Contracts and snapshots regenerated; every snapshot change is D4's, D2's or D5's (the reindexed rows' `updated_at` no longer change).
  - **Bruno:** `items/create-item.bru` and `items/move-item.bru` describe the placement.
- **Tests:**
  - **New, ID-bearing:** `server/tests/routes/items.placement.test.ts`, with TC-2.47 to TC-2.55, TC-3.7, TC-3.8, TC-5.18 and TC-5.19; STAT-5.9 in `items.status.test.ts`; TREE-4.16 in `projects.test.ts`. TC-2.55 replaces TC-2.44, whose Playwright test is QA's.
  - **No ID-bearing test's assertion or setup changed.**
  - **Changed contract tests, none ID-bearing:** `mcpTools.test.ts` maps `create_item`'s two new arguments, reads a nullable enumeration's kind, and expects the new move advertisement; `conversionEdges.test.ts` uses an unread field other than `side`, and since the generated types now refuse an anchor with no side, its "miss a refusal" probe keeps only the forbidden `position`; `parseParity.test.ts`'s create body count rises with the two fields; `apiContracts.test.ts` lists the new reindexing create case.
- **For the QA Engineer (Playwright, both failing in the area run as the plan intends):**
  - `tests/api/itemUnreadFields.spec.ts`, ATT-12.4: it sends `anchorId` to a create as an unread field, which D2 makes read, so `7` is a 400. The case stands.
  - `tests/api/apiRequestValidation.spec.ts`, ATT-12.10, through `tests/helpers/apiWriteScenario.ts`'s item move fields: `anchorId: null` is expected refused, and D4 reads it as left out.
- **Reviews:**
  - **`/code-review`, medium:** three nits, all fixed. A wrong-typed `side` got the before/after message, and now gets the shared type message. The route comment said the placement is checked last, though `description` and `assigneeType` come after it. The MCP tools copied the placement schemas, and their side description left out "whole".
  - **The Code Reviewer:** no Fix findings, so no confirming pass. Three Considers. Two are applied: `itemUpdateSchema`'s comment says a placement, not only an anchor, is ignored on an edit, and an `(OQ23)` tag on a line this diff edits is gone. The third is left: root `AGENTS.md`'s "One hierarchy-write primitive" lists the flag, status and workphase a create takes from `resolveCreate`, not its placement. It's incomplete, not false, and the Coder edits root `AGENTS.md` only for a statement the change made false.
- **Checks:**
  - Prettier, tsc (server src and tests, client app, the contracts tools) and ESLint: clean.
  - The full server suite: 1631 passed, 1 skipped.
  - `npm run check`: EXIT 0. Server 1631 passed and 1 skipped; client 1225; scripts 409 pass and 0 fail; check-docs 643 files and 0 hits; check:e2e-areas 503 tests and 0 findings.
  - `npm run test:e2e:area -- TC STAT ATT TREE`, smoke first: 435 passed, 10 skipped, 0 flaky, and the 2 failures above.
- **Tree ids:** start `5bcbc277` (HEAD `9de723d8`); `/code-review` `fef4a435`; Code Reviewer `a4bd1387`; code final `6c5ef8a7`; final with these plan edits in the return.

### Phase 3 — Groundwork (Coder, 2026-12-14)

- **Built:**
  - **#32:** `itemPositionScope.ts::appendToWorkflowOrder(projectId, tx, reindexed?, excludeId?)`, called from `itemCreate.ts::resolveCreatePlacement`, `itemHierarchy.ts::arriveDetachedDescendants` and `deepSeed.ts`. `reindexed` is optional, since the deep seed collects none.
  - **D6:** `UiItem` takes the wire `Item` whole, and `Item.positionScope` lost its `?`. The compiler flagged no site.
  - `generationBoundary.test.ts`'s comment no longer calls `positionScope` optional on the client.
- **Tests:** none new, and none changed bar that comment. No ID-bearing test changed.
- **Reviews:**
  - **`/code-review`, medium:** one nit. The new header called the helper the append "every write that puts a Free item at its end shares", and `applyHierarchyRequest` has two more. I narrowed the header, and the two sites are in Triage.
  - **The Code Reviewer:** three Fixes, all to `itemPositionScope.ts`'s header and comments. The deep seed was still listed as a reader of `positionScopeFor`, a caller list read as complete, and one line was unwrapped. All three were applied, and a confirming pass confirmed them. Its Consider, that the module's reader list could read as complete, was left: the list matches the header's existing style and is true.
- **Checks:**
  - Prettier, tsc (server src and tests, client app) and ESLint on the changed files: clean.
  - `vitest related` on the server files: 1549 passed, 1 skipped.
  - `npm run check`: EXIT 0. Server 1600 passed and 1 skipped; client 1225; scripts 409 pass and 0 fail; check-docs 642 files and 0 hits; check:e2e-areas 503 tests and 0 findings.
  - `npm run test:e2e:area -- TC ATT`, smoke first: EXIT 0, 284 passed, 10 skipped, 0 failed, 0 flaky.
- **Tree ids:** start `650bee71` (HEAD `6c74bfda`); `/code-review` `dde7c0d5`; Code Reviewer `23eff97b`, confirmed on `d3665bd2`; final with these plan edits in the return.

## Review log

## Amendments

- **2026-11-21:** Q5 left this story. Nathan retired the legacy scope array, `scopeWorkphaseIds`, in the API contract migration's post-migration story (its Batch 4): nothing sends it, and wiki api-standards' type rule reaches it. OQ8 stays.
- **2026-11-28 — Nathan reopened the storage choice.** Keeping the single position and adding an independent sibling position are both options for this story. Stories 1 and 2 can proceed with the current value.
- **2026-12-09:** ATT-1.26's surface runs routed here from Story 2 (Nathan). They're in Inbound deferrals.
- **2026-12-10:** Story 2's audit #32 routed here (Nathan), in Inbound deferrals. Its #30 is OQ8, which now carries its evidence; OQ8's line saying the UI doesn't show `updatedAt` was wrong, since the Sheet shows it.
- **2026-12-14 — Q23 ruled (Nathan): keep one stored position.** Nothing in this epic reads an order across a parent's Attached and Free children, and the Sheet's children list, the first surface that would, is the Work Item Detail & Chat UI epic's to design. Whether children need one order or groups went to `epic-7-decisions.md` as Q6. Goal and Approach now say so.
- **2026-12-14 — Q24–Q28 ruled (Nathan),** as the roadmap's Group 6 records: the scopes and writes stay as the wiki states them, no write names an order, and nothing is migrated. A change of tracking mode keeps the position, and Story 5 carries that line to the PO. Approach now names what's left to build.
- **2026-12-14 — The end-of-order request ruled (Nathan):** a `side` with no anchor, or with a null anchor, places the entry at the start or end of its whole order. Approach holds it and what it changes. The empty-string anchor went to Open questions.
- **2026-12-14 — The empty-string anchor ruled (Nathan):** it stays a 400, as every reference field's empty string is (wiki row-references §1, §2). Approach says so, and it left Open questions.
- **2026-12-14 — OQ8 ruled (Nathan):** a reindex leaves `updatedAt` alone. Its Inbound entry holds the ruling, and the Living-docs handoff carries it to the PO and Test Planner. It left Open questions.
- **2026-12-14 — The client's `Item.positionScope` becomes required (Nathan).** The roadmap's Inbound entry for it holds the ruling until it moves here.
- **2026-12-14 — ATT-1.26's surface runs stay in this story (Nathan).** Their Inbound entry holds the ruling.
- **2026-12-14 — A project move that names only its current parent keeps the project's place (Nathan).** An earlier draft of Approach listed it as a change needing no ruling, though wiki project-tree §6 and TREE-6.2 state the opposite. It went to Open questions, was ruled, and is in Approach's list of changes.
- **2026-12-14 — Planned (the Architect).** The roadmap's Inbound moved here, each entry checked against the current code and catalog: four closed by Story 1's work or by D3, two ruled as D1 and D6, and two left open for Phases 1 and 2. The rulings above became D1–D7, and the PO's and Test Planner's handoff lines became Phases 1 and 2. The file was renamed from `story-3-two-position-values.md`. D2's MCP `create_item` and D4's reading of `{anchorId: null}` alone are the Architect's, for Nathan's approval with the plan.
- **2026-12-14 — The plan approved (Nathan),** with D2's MCP `create_item` and D4's reading of `{anchorId: null}`. Both now say so, and Status reads approved.
- **2026-12-14 — The PO's two Open questions ruled (Nathan).**
  - **An anchor with two faults:** wiki positioning §2 orders none. The message names one of the faults, and a caller can't rely on which, as with faults in different fields (wiki api-standards §7). It's written unmarked, since any order the code checks in meets it. This answers the Inbound entry.
  - **Where a create's anchor refusal comes:** no new rule. It's a deduction from wiki api-standards §7, which leaves the order between fields to the route. The Coder may still check the anchor last, since it's checked against the scope the other fields settle.
- **2026-12-14 — Phase 1's passages written (PO),** in the sections Scope lists. Wiki item-status §3.2 gets a note pointing to item-positioning §2.2's Planned passage, and no rule of its own. Deductions, each from D2–D5 and the rules named:
  - **A side alone of `before`** takes the scope's true first as its implicit anchor, so it lands by the prepend fallback (wiki positioning §3). Without a side, the implicit anchor stays the true last.
  - **A side alone can trigger a reindex, and discloses it,** as any write that resolves a position does (wiki positioning §6, §7; item-positioning §2.1, §5.1).
  - **A `side` other than `before` or `after` with no anchor** is the field's own refusal, not a move that names none (wiki item-positioning §2.2's first bullet). No passage.
  - **A neighbor named with no side is refused** is written unmarked in wiki positioning §2, since D4 says it's built for items. Wiki project-tree §6 marks it Planned for projects, which name no anchor today.
  - **Wiki positioning §2 has no line on creates,** though Phase 1's list put one there. §2 holds for any write that places, and each feature's page says which writes do (§4), so creates are in item-positioning §2 and project-tree §5.
  - **Wiki positioning §7's "A reindex changes positions and never any other field"** isn't true of the code until D5 is built. §6's Planned passage states the rule, and §7's line stays as the reason for the disclosure's shape.
- **2026-12-14 — A common rule for `null` (Nathan).** The PO's first pass deduced that `side: null` is the wrong type. The wiki didn't settle that: api-standards §2.2 left which fields take `null` to each field's page. Nathan ruled the rule for every field. `null` means none wherever a field has a none, and is the wrong type where it doesn't. A field a write reads but no row stores, such as `anchorId` or `side`, has a none wherever leaving it out is valid, so `null` means left out.
  - **For this story:** `side: null` means no side, as `anchorId: null` means no anchor, so `{anchorId: null, side: 'before'}` places the entry first (D4 stands), and `{side: null}` alone is a move that names none. Wiki positioning §2, item-positioning §2.2 and project-tree §6's Planned passages now say so. Phase 4 builds it for items, and Phase 5 for projects.
  - **The rule itself** is a Planned bullet in wiki api-standards §2.2. Its marker comes off once [API Request Hardening](../tech-debt-stories/hardening/api-request-hardening.md)'s audit finds every existing field follows it, or fixes the ones that don't. This story doesn't clear it.
- **2026-12-14 — Phase 2's cases written (the Test Planner),** as Scope lists them.
  - **TREE-6.3, 6.5 and 6.7 are restated** (Nathan), since their refusals' messages now name `anchorId` (wiki api-standards §1). TREE-6.12, which replaces TREE-6.3, also covers an anchor with two faults. TREE-6.1 stands.
  - **TC-3.4's Inbound entry is answered with TC-3.6** (Nathan), and left Open questions.
  - **The message for a move that names nothing names both `anchorId` and `side`** (Nathan). It's in Triage for the PO.
  - **Two live rules had no case,** and get `Open` ones: an item anchor with no side (TC-2.56) and a neighbor with two faults (TC-2.57).
  - **A side alone for an item that ends in no order** is STAT-5.9, beside STAT-5.6's anchor and on its setup. A create's is TC-2.51.

## Open questions

## Triage

- **For the PO: which fields the message for a move that names nothing gives for a placement** (the Test Planner, Phase 2). Wiki item-positioning §2.2 has the message name the five things a move can name, and project-tree §6's Planned bullet has it name a parent and a placement. Neither says which field stands for a placement, now a `side` with or without an `anchorId`. **Ruled** (Nathan, 2026-12-14): the message names both `anchorId` and `side`. TC-2.55 and TREE-6.11 require it, each with a Beyond-the-wiki note. The PO writes it into the two passages, or rules that the wiki says enough.
- **For Nathan: two more appends to a workflow's order stay inline** (the Coder, Phase 3, from `/code-review`). `itemHierarchy.ts::applyHierarchyRequest`'s Free branch appends a Backlog or Active item with `resolveAppendPosition` over `resultingScope`, on entering the order and on a same-workphase move with no anchor. In that branch the scope is the one `appendToWorkflowOrder(resulting.projectId, tx, reindexed, item.id)` builds. #32 named three sites and these weren't among them, so Phase 3 left them. **Level:** code. **Owner:** the Coder, in Phase 4 if Nathan wants it, since Phase 4 changes that function.
- **For Nathan: Phase 4's implementation choices where the code says more than the wiki** (the Coder, Phase 4). Each ships as built unless Nathan rules otherwise.
  - **Where a create's placement is checked:** its two fields' types after `isAttached`'s, and whether it can place the new item at the end of `itemCreate.ts::resolveCreate`, after the flag, status and workphase settle the scope. `description` and `assigneeType` are type-checked after that, so a body with a bad anchor and a bad description gets the anchor's 400.
  - **The messages.** A placement refused for an item that ends in no order names the field it came by: `anchorId` when an anchor is named, as before, and `side` for a side alone ("side cannot place a Done item: …"). An anchor with no side keeps "side must be 'before' or 'after' when anchorId is given". A string side that's neither value gets "side must be 'before' or 'after'", and any other type the shared type message, "side must be a string or null". A mistyped `anchorId` now reads "anchorId must be a string or null", since `null` is taken. The move that names nothing names `side` as well as `anchorId`: "workphaseId, parentId, isAttached, status, and/or side (with or without anchorId) required".
  - **The contract.** The move's schema refuses an anchor with no side, as before. The create's doesn't: its fields are read one at a time, so the generated `ItemCreate` takes an anchor alone, and the route refuses it. The field's description says a side is required with an anchor.
- **For Nathan: Phase 5's implementation choices where the code says more than the wiki** (the Coder, Phase 5). Each ships as built unless Nathan rules otherwise.
  - **Where a project create's placement is checked:** last, after the name, the parent (its type and its row) and the description, so a body with a bad description and a bad anchor gets the description's 400.
  - **A project move's field order:** `parentId`, then `anchorId`, then `side`, as an item move reads them. The neighbor fields came first before, so a body with a mistyped parent and a mistyped anchor now gets the parent's 400.
  - **The messages.** A move that names nothing: "parentId and/or side (with or without anchorId) required". A `position`: "position is not accepted: name an anchorId and side to place the project instead". The anchor's four refusals keep their words, named for `anchorId`. A side and an anchor with no side take the item's messages, from the module they now share.
  - **A move that names only the current parent** keeps the position and still sets the project's `updatedAt`, as an edit that keeps the parent does.
  - **The sidebar's drawn move with no placement goes last,** whether or not the parent changes. The server keeps the place when it doesn't. The sidebar never sends that move: it names no anchor only for a parent with no other child. The drawn tree can't tell the two apart, since the nodes it reads already carry the move's parent.

## Living-docs handoff

- **Planned passages now built:**
- **Passages superseded:**
- **Implementation passages to place:**
- **Test-plan cases affected:**
- **Vitest tests whose assertions or setup changed:**
  - **Deleted** (Phase 5): `server/tests/routes/projects.test.ts`'s TREE-6.2, 6.3, 6.5, 6.6 and 6.7 tests. The Planned TREE-6.9, 6.12, 6.13, 6.15 and 6.14 replace their cases, and `server/tests/routes/projects.placement.test.ts` carries them.
  - **The project move's request shape** (Phase 5, D3): each test below sends or asserts a move as `{parentId, anchorId, side}` or `{parentId}`, where it named `prevId` and `nextId`. Its Given and its expected positions and orders are unchanged.
    - `server/tests/routes/projects.test.ts`: TREE-6.1, TREE-4.1 and TREE-3.7.
    - `client/src/components/sidebar/useProjectDragReorder.test.ts`: the tests under TREE-1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 1.10, 1.11, 1.15, 1.16, 1.17, 1.18, 2.12 and 4.11. TREE-1.2's table names each move whole, so its titles print the move.
    - `client/src/App.pendingMove.test.tsx`: the tests under TREE-1.14, 2.12, 4.8, 4.9 and 4.10, and its TREE-4.12 test.
    - `client/src/components/sidebar/useProjectCollection.test.ts`: the tests under TREE-4.13, 4.14 and 9.4.
    - `client/src/components/sidebar/projectTreeUtils.test.ts` and `client/src/lib/hierarchy.test.ts`: their TREE-4.12 tests.
- **Wiki sections added, changed, moved or removed** (PO, at close):
