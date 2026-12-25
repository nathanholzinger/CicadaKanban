# Epic 4 Story 3 — Item Ordering and Placement

**Type:** story · **Written:** 2026-11-20 by the Architect, as a placeholder; planned 2026-12-14 by the Architect · **Status:** approved (Nathan, 2026-12-14); Phases 1 to 5 are committed, and Phase 6 is done: the handoff is applied, and the coverage review is saved, with 26 of Scope's 28 cases `Automated`. Phase 7's triage is ruled, the audit's findings and the coverage review's with it. Fix batches 7.1–7.5 are next, after the docs commit (2026-12-17) · **Sequenced:** after Stories 1 and 2 and the API contract epic ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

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
  - **At close** (the Test Planner, 2026-12-16): every Planned case above is `Open`, and the seven live cases it replaced are deleted.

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

- **The server (D2, D3):** `schemas/projects.ts`'s move and create schemas take `anchorId` and `side`. `parseProjectMove` refuses a move that names neither a parent nor a placement, and its `position` message says to name an anchor and a side. `projectPosition.ts::resolveProjectPosition` and `projectNeighborRefusal`, renamed `projectAnchorRefusal`, take `{anchorId, side}`. `PATCH /projects/:id/move` keeps the position when the parent doesn't change and no placement is named, and `POST /projects` places by the anchor.
- **The corpus:** the project cases built on two neighbors are rewritten for one. Regenerate the contracts and the snapshot.
- **The client (D3):** `transportTypes.ts::MoveProjectInput`, `api/projects.ts::moveProject`, `useProjectCollection.ts::reorder`, `lib/hierarchy.ts::PendingMove` and `sortedChildrenByParent`, `useProjectDragReorder.ts`, and `projectTreeUtils.ts::releaseOf`. `descendantsProjection.ts`'s comment on the two shapes goes. Their Vitest tests change with them: `projectTreeUtils.test.ts`, `useProjectDragReorder.test.ts`, `hierarchy.test.ts` and `App.pendingMove.test.tsx`.
- **Bruno:** `projects/move-project.bru` and `projects/create-project.bru`.
- **Playwright tests that send or read the old shape,** for the QA Engineer at the stop (`.claude/personas/coder.md`): `tests/helpers/apiWriteScenario.ts`'s project move, `tests/api/apiRequestReferences.spec.ts`'s TREE-6.8, and `tests/ui/project-tree-drag.spec.ts`, `project-tree-sidebar.spec.ts` and `project-tree-state.spec.ts`.

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 6 — Handoff and verification *(Coder, PO, Test Planner, QA Engineer)*

Steps 1–5 of `.claude/guides/story-done-checklist.md`: the Coder writes the living-docs handoff, the PO clears the built passages' markers, and the Test Planner applies the handoff. The QA Engineer writes and updates the Playwright tests for the Scope's `Open` cases, updates the tests Phase 5 listed, and writes ATT-1.26's four surface runs (D7). Then the coverage review.

### Phase 7 — Close

Triage, the story's audit and its fix batches, and Nathan's sign-off (the checklist's steps 6–8). Every Inbound deferral is done, or re-routed to a destination that names it. The QA Engineer deletes TC-2.44's Playwright test, `tests/api/itemUnreadFields.spec.ts`'s "TC-2.44: …", when the case is deleted (Nathan, 2026-12-14; deleted 2026-12-16).

**The fix batches** (Nathan, 2026-12-17) carry what Triage's ruling on the audit and the coverage review takes. They run in the audit workflow's order: the coverage gaps first, then a shared rule written twice, then comments, then the test helpers. A comment in a file a batch already changes rides with that batch, so each file is touched once. A file whose only change is a comment stays comment-only. Each batch:
- runs the review checks (`.claude/personas/coder.md`, "Code Review");
- ends with `npm run check`, the area run its stop takes, and a stop for Nathan's review and commit;
- starts once the batch before has landed.

A red run, or a test that's noticeably slower, goes to Nathan, and the test isn't changed to make it pass. A test change takes the check `.claude/guides/test-coverage-workflow.md` gives it ("Which check a test change needs"): the QA Engineer picks the check, briefs the Test Reviewer, and records its verdicts in the Review log.

#### 7.1 — The coverage gaps and the refusals' messages *(Coder; server Vitest)*

- **TC-2.54** (the coverage review's gap 1): the lone `{side: 'middle'}` refusal is asserted as the field's own, not as a move that names nothing. For example, it matches `/before.*after/`, or it doesn't name `workphaseId`.
- **A refusal names the field it came by** (the audit's For other roles): `side` or `anchorId`, in STAT-5.9's five refusals (`items.status.test.ts:261-273`) and TC-2.51's four (`items.placement.test.ts:164-173`). Today they check only the 400, so a refusal from another guard passes.
- **TC-5.18** (Triage): `reindexed` is compared without its order, by `arrayContaining` with the length.
- **The project route tests' helpers, and TREE-6.11** (audit #16; the coverage review's gap 2):
  - `ProjectBody`, `listProjects`, `moveProject` and one `placeOf` move to `server/tests/fixtures.ts`, through `connect(app)`.
  - `projects.test.ts` and `projects.placement.test.ts` import them. The two `placeOf`s read different endpoints today.
  - `projects.test.ts:514`'s inline move calls `moveProject`.
  - TREE-6.11 compares the full project rows before and after, not each one's parent and position.
- **Fixtures the item tests copy** (audit #33):
  - TC-5.19's local `updatedAt` reader (`items.placement.test.ts:430`) reads `getRow`.
  - `items.test.ts:515-612`'s six inline moves call `fixtures.ts::move`. With them, `:519`'s title, which names `anchorId` among the things a move names, names a placement.
- **Two item-create corpus cases** (the audit's For other roles), as the project's have them (`projectWriteCases.ts:123, 153`):
  - "a null anchor with a side is a side alone", a 201;
  - "a numeric side is refused as mistyped".

  They go in `itemWriteCases.ts`, and the compatibility snapshot takes their entries. An answer other than the project's goes to Nathan.
- **Riding along:** TREE-6.1's comment (audit #8, `projects.test.ts:376-377`): "the two moves are made in turn".
- **Size:** eight files, all tests, plus the snapshot. About 25 assertion and title lines. The helper move takes about 30 lines out of two files and puts about 15 into one.
- **Checks:**
  - **The Test Reviewer** reads TC-2.54, TREE-6.11, STAT-5.9, TC-2.51 and TC-5.18. For TC-2.54 and TREE-6.11, that's the confirming pass on the coverage review's gaps.
  - **A run** for the helper moves and #33.
  - **The gate** for the corpus cases, which carry no case.
  - **The Reconciler's Follow-up** sets TC-2.54 and TREE-6.11 `Automated` from the confirming verdicts.
  - **The area run:** TC-2, TC-5, STAT-5 and TREE-6.

#### 7.2 — A shared rule written twice *(Coder; app code, no behavior change)*

- **`slotFor` is `gapIndexFor`, line for line** (audit #35): `client/src/lib/hierarchy.ts::slotFor`'s anchor branch calls `lib/hierarchyPlacement.ts::gapIndexFor`, whose rows loosen to `{ id }[]` (root `AGENTS.md`, "One position math layer").
- **The anchor-and-side pair is typed three times** (audit #34): a `PlacementInput` in `client/src/api/transportTypes.ts`, which `MoveProjectInput`, the create input and `lib/hierarchy.ts::PendingMove` take. Today a field added to the input drops from `PendingMove` silently.
- **A project edit and a project move each decide when to keep the place** (audit #32): a `projectPositionAfter(...)` in `server/src/lib/projectPosition.ts`, which both routes call (`routes/projects.ts:119-123`, `:173-182`). `resolveProjectPosition`'s header promises one resolution.
- **The create decides for itself whether an item holds a place** (audit #30): `itemCreate.ts::resolveCreatePlacement`'s `inOrder` reads `classifyPositionScope(…) !== 'none'`. It gives every create the answer it gives now.
- **Riding along:** `projectAnchorRefusal`'s comment (audit #1, `projectPosition.ts:56-58`). Its check can't go stale because the handler is synchronous on better-sqlite3, as `reorder.ts:24-31` says, not because it runs before the transaction.
- **Size:** six files, three client and three server, about 40–60 lines.
  - #35 runs only while the sidebar draws a pending move that names an anchor.
  - #32 runs only on a project edit or move that keeps its parent.
  - #34 is types.
- **Checks:** the area runs are TREE and TC-2.

#### 7.3 — Comments and titles *(Coder)*

- **The Bruno anchor variables** (audit #2): `anchorId`, `anchorProjectId` and `parentItemId` are declared, empty, in `bruno/environments/local.bru`'s `vars`. `brunoRequests.test.ts:254-271`'s expected list becomes `[]`, and its comment says every variable is declared.
- **`update-item.bru:27-28`** (audit #3): "A placement is ignored here: move the item to place it (see Move Item)."
- **`PlacementOver`'s comment** (audit #4, `client/src/components/workflow/placement.ts:65-70`): with nothing under it, the ghost sits at the no-anchor fallback (`noAnchorSlot`). The file stays comment-only.
- **`mcpTools.test.ts`** (audit #5, #6): `:162-163` says an enumerated field takes its first value, a flag `true`, and the rest a string. `:567`'s `reopened` becomes `completed`.
- **`apiContracts.test.ts:130-131`** (audit #7): "every other successful create and edit".
- **Size:** six files, about 10 lines. The Bruno environment gains three empty variables.
- **Checks:** the gate. No changed test carries a case ID, so the area run names none.

#### 7.4 — The client tests' helpers *(Coder; client Vitest)*

- **`held<T>()`** (audit #17): one, with `reject`, in `client/src/test/`. It's imported by `App.pendingMove.test.tsx`, `sidebar/useProjectCollection.test.ts` and `workflow/useBoardLoad.test.ts`.
- **The project tree builder** (audit #18): one in `client/src/test/projectFixture.ts`, beside `makeProject`, with `position` optional. It replaces the two `treeOf`s and `useProjectDragReorder.test.ts::tree`.
- **`childIds`** (audit #15): `useProjectCollection.test.ts` reads `projectTreeUtils.ts::fullChildrenOf`, which breaks ties as the sidebar does.
- **`slot()`** (audit #19, its first half): one `slot()` that leaves out the picked-up id, for both `sidebarDrag` and `liveDrag`.
- **`dragOverP`** (audit #20):
  - It calls `startDrag`.
  - `boardWithCap` takes an optional `columns`.
  - `pickupOf` takes an optional point, so `dragNamingP` calls `startDrag` too.
- **Riding along with `dragOverP`:** DRAG-4.41/4.22's "the next pickup holds nothing" (`useBoardDnd.test.ts:372-399`, the audit's For other roles) holds whether or not the cancel cleared anything, since `useBoardDnd.ts` resets it on pickup. Give it a check that fails when the cancel clears nothing, or drop the clause.
- **TREE-4.12 in `lib/hierarchy.test.ts`** (audit #14; the audit's For other roles):
  - It anchors on a sibling that isn't already last (`:245-247`).
  - It asserts the moves it's given are unchanged (`:258`).
- **Riding along:**
  - `useProjectDragReorder.test.ts:815-816`'s strengths comment is deleted (audit #10).
  - `:1220`'s TREE-1.14 `describe` is titled by what its tests check (audit #11).
  - `useProjectCollection.test.ts:57`'s "the last two scenarios" (audit #12).
  - `:245-246`'s StrictMode sentence moves to `openWithFirstReadHeld` (audit #13).
- **Size:** seven test files and the shared fixtures, about 150 lines, with fewer lines overall. The shared `slot()` can change what a `sidebarDrag` test reads after a release, and a test that then fails goes to Nathan.
- **Checks:**
  - **The Test Reviewer** reads DRAG-4.41/4.22's and TREE-4.12's tests.
  - **A run** for the rest.
  - **The area run:** TREE and DRAG-4.

#### 7.5 — The E2E helpers *(QA Engineer; Playwright)*

- **One refusal check** (audit #21): `expectRefusal(response, status)` moves from `apiRequestValidation.spec.ts:23-30` to a shared helper in `tests/helpers/`. Every site calls it:
  - `itemPlacement.spec.ts`'s `refusedMove`, sending through `itemStatusSetup.ts::moveItemRaw`;
  - `apiRequestReferences.spec.ts:47-49`, `:76-78`, `:115-117` and `:141-143`.

  The audit's seventh site, `itemUnreadFields.spec.ts:94-97`, went with TC-2.44's test. `expectRefusal` also requires a non-empty `error`, so a site whose refusal has none fails, and goes to Nathan.
- **`itemPlacement.spec.ts:27-30`** calls `seed.ts::seedPositionedItems` (audit #37).
- **`itemStatusCompletion.spec.ts`** imports `seed.ts::awaitClockPast`, and its local `after` goes (audit #23).
- **DRAG-3.38** (`drag-backlog-list.spec.ts:692-695`) calls `boardDragScenario.ts::expectOneZone`, keeping its label check (audit #24).
- **DRAG-3.44's Given** (`stub-done-look.spec.ts:314-320`) checks S and T against P and V against A, not against each create's own `parentId` (the audit's For other roles).
- **DRAG-4.30, DRAG-5.10's B10 test** (`drag-descendants-placement.spec.ts:158`) polls the painted order, instead of reading it once while the rows may still be sliding (Triage).
- **Riding along, each file comment-only:**
  - `boardDragScenario.ts:24-31`'s `cardPopInDelayMs` block moves to the presets that set the clock (`dragGesture.ts`), or goes (audit #9).
  - DRAG-7.10's `test.skip` (`drag-7-hierarchy-modal.spec.ts:1025`) gets its `// Skipped:` comment, saying its state, as `.claude/guides/deferral.md` has it ("Skipping a test"): it failed intermittently at five workers, at the after-Q line read. Drag Automation Hardening's 4g entry asked for it.
- **Size:** ten specs and helpers and the new helper, about 45 lines.
- **Checks:**
  - **A run** of each changed spec, with each test's time compared to its last green run. It covers DRAG-4.30's poll.
  - **The Test Reviewer** reads DRAG-3.38, which gains the no-divider check, and DRAG-3.44's Given.
  - **The gate** for the two comments.
  - **The area run:** TC, ATT, STAT, DRAG-3, DRAG-4 and DRAG-5.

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
| `server/src/lib/itemCreate.ts::resolveCreate`, `resolveCreatePlacement` | D2: a create checks its placement last against the new item's scope, then places by it. Fix batch 7.2 (audit #30): whether the new item holds a place is `itemPositionScope.ts::classifyPositionScope`'s answer |
| `server/src/lib/mcpTools.ts`'s `create_item` and `move_item` | D2: `create_item` takes `anchor_id` and `side`; both tools take a side alone |
| `server/src/schemas/projects.ts`: `projectMoveFieldsSchema`, `projectMoveSchema`, `parseProjectMove`, `projectCreateSchema` | D3: a project move names a parent, a placement or both, refuses `position` first, and no longer reads `prevId` or `nextId`. D2: a create takes `anchorId` and `side` |
| `server/src/lib/projectPosition.ts`: `resolveProjectPosition`, `projectAnchorRefusal` | D2, D3: a project placed by its anchor and side, or a side alone, and the anchor's refusals, named for `anchorId`. `projectAnchorRefusal` was `projectNeighborRefusal` |
| `server/src/routes/projects.ts`: `POST /`, `PATCH /:id/move` | D2: a create checks its placement last and places by it. D3: a move with no placement that keeps its parent keeps the project's position |
| `client/src/api/transportTypes.ts::MoveProjectInput`, `components/sidebar/projectTreeUtils.ts::releaseOf`, `useProjectDragReorder.ts::ReorderProject`, `useProjectCollection.ts::reorder` | D3: the sidebar sends its projection's parent and anchor as they are, `{parentId, anchorId, side}`, or `{parentId}` alone for a parent with no other child |
| `client/src/lib/hierarchy.ts`: `PendingMove`, `sortedChildrenByParent` | D3: the drawn move reads the same slot: beside its anchor, first or last for a side alone, last for neither |
| `client/src/api/transportTypes.ts::PlacementInput` | Fix batch 7.2 (audit #34): the anchor-and-side pair, typed once, which `MoveItemInput`, `MoveProjectInput` and `lib/hierarchy.ts::PendingMove` take |
| `client/src/lib/hierarchyPlacement.ts::gapIndexFor` | Fix batch 7.2 (audit #35): reads only its rows' ids, so `lib/hierarchy.ts::sortedChildrenByParent`'s slot beside an anchor calls it |
| `server/src/lib/projectPosition.ts::projectPositionAfter` | Fix batch 7.2 (audit #32): the place an edit or a move gives an existing project, kept when it keeps its parent and names no placement. Both routes call it |

## Results

### Phase 7, fix batch 7.5 — The E2E helpers (QA Engineer, 2026-12-18)

- **Done, as the batch lists it, in eleven test files (eight specs and three helpers), with no new file:**
  - **#21:** `expectRefusal(response, status)` moves to `tests/helpers/apiSurfaceState.ts`, whose header now says it checks a refusal's answer.
    - `apiRequestValidation.spec.ts` imports it.
    - `apiRequestReferences.spec.ts`'s four sites call it (ATT-12.5, ATT-12.7, BCU-6.1, BCU-6.2).
    - So does `itemPlacement.spec.ts::refusedMove` (TC-2.56, TC-2.57). Every site's refusal had a non-empty `error`.
  - **`refusedMove` doesn't send through `moveItemRaw`,** where the batch said it would. `moveItemRaw` returns the body already parsed, and reads a non-JSON body as `{ error: <the text> }`, so the shared check couldn't see the content type. `refusedMove` hands its own `PATCH`'s response to `expectRefusal`, in one line.
  - **#37:** TC-2.56's two items are seeded and pinned by `seedPositionedItems`.
  - **#23:** `itemStatusCompletion.spec.ts` imports `awaitClockPast`, and its local `after` is gone.
  - **#24:** DRAG-3.38 calls `expectOneZone`, keeping its label check, so it gains the no-divider check.
  - **DRAG-3.44's Given:** S and T are checked against P's id, V against A's.
  - **DRAG-4.30, DRAG-5.10's B10 test:** the painted order is polled.
  - **Riding along, comment-only:**
    - #9's block about `cardPopInDelayMs` goes from `boardDragScenario.ts`. A shorter, current version sits on `dragGesture.ts::NEVER_MS`. The old block predated the zoom's dwell.
    - DRAG-7.10's `// Skipped:` comment states the skip's state.
- **Which check each change took** (`.claude/guides/test-coverage-workflow.md` §3):
  - **The Test Reviewer, dissecting:** DRAG-3.38 (what it asserts) and DRAG-3.44 (its Given). Both cases are `Automated` and settled, and these were their first dissections in this scope.
  - **A run:** the helper swaps, which are `expectRefusal`, `seedPositionedItems`, `awaitClockPast` and the B10 poll. `expectRefusal` asserts everything each site asserted before, plus a non-empty `error`.
  - **The gate:** the three comments.
- **Size:** 11 files, 56 lines in and 64 out.
- **Reviews** (Review log):
  - **The Code Reviewer** (tree `b29faa25`): one Fix (`expectRefusal`'s comment) and three Considers. The Fix and two Considers were applied, and the third needed no change. Its confirming pass (to `381b3848`) found them resolved.
  - **The Test Reviewer** (tree `b29faa25`): DRAG-3.38 and DRAG-3.44 both prove their cases, with no regression, and every cost verdict is Keep. Neither test changed after that tree.
- **Checks:**
  - Prettier, ESLint and `tsc -p tsconfig.json` on the changed files: clean.
  - **The changed specs** (`tests/output/qa-s3-75-specs.json`, tree `b29faa25`): 90 passed, 0 failed. Each changed test was within about 0.1 s of its time in the close's last green full run (`qa-s3-close-full3.json`), and the 90 together took 297 s against 303 s. None is slower.
  - **`npm run check`**, on `b29faa25` and again on `381b3848`: EXIT 0 both times. Server 1666 passed and 1 skipped, client 1227, scripts 409 pass and 0 fail, check-docs 647 files and 0 hits, check:e2e-areas 505 tests and 0 findings.
  - **`npm run test:e2e:area -- TC ATT STAT DRAG-3 DRAG-4 DRAG-5`** (tree `381b3848`): EXIT 0. Smoke, then 51 spec files on 4 workers: 413 passed, 12 skipped, 0 unexpected and 0 flaky (`tests/output/qa-s3-75-area.json`, which holds the area phase).
- **Tree ids:**
  - start: HEAD `e86eb4b4` plus the docs commit's files;
  - the reviewed tests, `b29faa25`;
  - final tests, `381b3848`, the confirming pass's and the area run's.
- **For Nathan:** the full suite runs after this batch lands and after any code from Triage's follow-up, as he ruled (2026-12-18).

### Phase 7, fix batch 7.4 — The client tests' helpers (Coder, 2026-12-18)

- **Done, as the batch lists it, in seven client test files, the shared fixtures and one new fixture.** The Living-docs handoff lists each test change for the Test Reviewer.
  - **#17:** one `held<T>()`, with `reject`, in the new `client/src/test/heldPromise.ts`, imported by the three files.
  - **#18:** `projectFixture.ts::projectTree`, with `position` optional, replaces both `treeOf`s and `useProjectDragReorder.test.ts::tree`.
  - **#15:** `childIds` reads `fullChildrenOf`.
  - **#19's first half:** one `slotAmong` for both harnesses, leaving out the id picked up.
  - **#20:** `dragOverP` and `dragNamingP` call `startDrag`; `boardWithCap` takes an optional `columns`, and `pickupOf` an optional point.
  - **DRAG-4.41/4.22's "next pickup" clause:** neither of the batch's two options, but a third. The clause holds by the pickup's own reset, as the audit says, which is what the case's "the next pickup starts with fresh clocks" asks. So the check stays, titled in the case's words, and comments say which checks are the cancel's (the session ends and no timer is left: these fail when the cancel clears nothing) and which the pickup's. I first dropped the clause; `/code-review` found that dropped the Backlog list's only check of that sentence.
  - **TREE-4.12:** the moves given are asserted unchanged. The test that counted a missing parent as the top level, which anchored after `p3`, already last, anchors after `p1`.
  - **Riding along:** #10's comment deleted, #11's `describe` retitled, #12's "the last two scenarios", #13's StrictMode sentence moved.
- **Not shown failing first:** neither new assertion was shown failing against broken code. TREE-4.12's compares the moves to a fresh copy, so any change to them fails it.
- **Size:** 152 lines in and 176 out across the seven files, plus the 12-line fixture. Most of `useProjectDragReorder.test.ts`'s are Prettier's rewrap of the longer `projectTree(` calls.
- **Reviews:**
  - **`/code-review`, medium** (tree `9c4ec215`): one important finding and three nits.
    - **Applied:**
      - the important one: the DRAG-4.41/4.22 check restored, as above;
      - `slotAmong`'s comment said both harnesses read it alike after a release, and now says the id stays set until the next pickup.
    - **Left:**
      - **`childIds` now reads production code's order,** so a bug in `sortedChildrenByParent` would move both sides. The batch names `fullChildrenOf` as the fix (#15). Literal orders in each test would avoid that, but they aren't this batch's.
      - **TREE-1.14's `describe` keeps its ID while testing only the case's first half.** The batch keeps the ID (#11), and the handoff says which half the test covers.
  - **The Code Reviewer** (trees `b56bb6bd` to `b51b850c`): no Fixes, so no confirming pass. Its one Consider, the same TREE-1.14 point, is in the handoff.
  - **The Test Reviewer's read** of DRAG-4.41/4.22 and TREE-4.12 is the QA Engineer's to brief, on `b51b850c`.
- **Checks:**
  - Prettier, client tsc (`tsconfig.app.json`) and ESLint on the changed files: clean.
  - The six changed test files: 271 passed.
  - `npm run check`: EXIT 0. Client 1227, the same as before, since no test was added or removed; server 1666 passed and 1 skipped; scripts 409 pass and 0 fail; check-docs 647 files and 0 hits; check:e2e-areas 505 tests and 0 findings.
  - `npm run test:e2e:area -- TREE DRAG-4`, smoke first: EXIT 0, 159 passed, with 0 skipped, 0 unexpected and 0 flaky.
- **Tree ids:**
  - start `b56bb6bd`, HEAD `a2ffeaf5` plus the untracked audit scopes;
  - `/code-review` `9c4ec215`;
  - test files final `b51b850c`, the Code Reviewer's end tree and the runs';
  - final, with these plan edits, in the return.

### Phase 7, fix batch 7.3 — Comments and titles (Coder, 2026-12-18)

- **Done, as the batch lists it, in six files:**
  - **#2:** `local.bru` declares `parentItemId`, `anchorId` and `anchorProjectId`, empty. `brunoRequests.test.ts`'s check expects `[]`, and its title and comment say every variable a request uses is declared.
  - **#3:** `update-item.bru` says a placement is ignored, and to move the item to place it.
  - **#4:** `PlacementOver`'s comment says the ghost sits at the no-anchor fallback (`noAnchorSlot`). `placement.ts` stays comment-only.
  - **#5, #6:** `mcpTools.test.ts`'s comment names `true` for a flag, and `reopened` is `completed`.
  - **#7:** `apiContracts.test.ts`'s comment says "every other successful create and edit".
- **No changed test carries a case ID,** so nothing goes into the Living-docs handoff.
- **Reviews:**
  - **`/code-review`, medium** (tree `1c816946`): one nit and two findings left.
    - **Applied:** the Bruno test's comment still opened by describing the undeclared variables. It now opens with what the test checks.
    - **Left:**
      - **Pre-existing: the `reindexed` check counts no move,** since `apiContracts.test.ts:123` reads only `post` and `put` cases. The batch took #7's comment fix rather than its other option, extending the check.
      - **An empty `parentItemId` sends `"parentId": ""`, a 400, on a hand run that doesn't set it.** That's what every empty variable in the environment does, `itemId` included: the person running it sets them.
  - **The Code Reviewer** (trees `e59c0d56` to `0f597e4e`): no Fixes, so no confirming pass. One Consider, taken: `update-item.bru`'s and `placement.ts`'s edited lines are rewrapped to their neighbours' width.
- **Checks:**
  - Prettier on the changed files: clean. Server tsc (`tsconfig.test.json`): 0.
  - The three contract files: 96 passed.
  - `npm run check` (on `0f597e4e`): EXIT 0. Server 1666 passed and 1 skipped; client 1227; scripts 409 pass and 0 fail; check-docs 646 files and 0 hits; check:e2e-areas 505 tests and 0 findings.
  - After the rewrap, which touched only comment and doc text: check:docs 0 hits; Prettier and ESLint on `placement.ts` clean; `brunoRequests.test.ts` 62 passed.
  - No area run, as the batch says: no changed test carries a case ID.
- **Tree ids:**
  - start `e59c0d56`, HEAD `1de7609e` plus the untracked audit scopes;
  - `/code-review` `1c816946`;
  - the Code Reviewer's and the gate's `0f597e4e`;
  - final, with the rewrap and these plan edits, in the return.

### Phase 7, fix batch 7.2 — A shared rule written twice (Coder, 2026-12-17)

- **Done, as the batch lists it, in six app files and no tests:**
  - **#35:** `lib/hierarchy.ts::slotFor`'s anchor branch calls `lib/hierarchyPlacement.ts::gapIndexFor`, whose rows are `{ id }[]`. A missing side counts as `before`, as the branch read it.
  - **#34:** `transportTypes.ts::PlacementInput` is taken by `MoveItemInput`, `MoveProjectInput` and `PendingMove`. The plan named "the create input", and no create input carries a placement (Triage).
  - **#32:** `projectPosition.ts::projectPositionAfter`, which `PUT /projects/:id` and `PATCH /projects/:id/move` both call.
  - **#30:** `itemCreate.ts::resolveCreatePlacement`'s `inOrder` reads `classifyPositionScope(…) !== 'none'`. Its attached test is `attachedChild.ts::isAttachedChild`, at `/code-review`'s nit.
  - **#1:** `projectAnchorRefusal`'s comment gives the synchronous handler as the reason.
- **Reviews:**
  - **`/code-review`, medium** (tree `b4244738`): five nits and one pre-existing finding.
    - **Applied:** the create's attached test calls `isAttachedChild`; `projectPosition.ts`'s header is rewrapped.
    - **Left:**
      - **`PlacementInput` takes an anchor with no side**, which the server refuses, and `slotFor` reads it as `before`. The sidebar never sends one, the old types took it too, and making the type a union reaches every caller of both move inputs. That's beyond a no-behavior-change batch.
      - **Every create now reads the project's workflow,** an attached child's too, which the old `||` skipped. It's one walk, bounded by the project depth cap, inside the create's transaction. Keeping it lazy would write the attached test into the argument again, which is the copy #30 removes.
      - **`lib/hierarchy.ts` imports a type from `api/transportTypes.ts`.** The batch puts `PlacementInput` there, and `lib/hierarchyPlacement.ts` already imports from `api/generated.ts`.
      - **Pre-existing: a project whose position is null keeps it on an edit or a parent-only move.** The routes did that before, and the batch changes no behavior.
  - **The Code Reviewer** (trees `32a0bcb4` to `3775b3f7`): one Fix. `projectAnchorRefusal`'s comment leaned on `reorder.ts`'s ("as `reorder.ts::validateReorder` says"), against code-comments.md rule (e). The parenthetical is deleted.
  - **The confirming pass** (trees `3775b3f7` to `925f4613`): resolved, with no new findings.
- **Checks:**
  - Prettier on the changed files: clean. Client tsc and server tsc (`tsconfig.test.json`): 0.
  - Related Vitest: client 1084 passed; server 1606 passed and 1 skipped.
  - `npm run check`: EXIT 0 on the second run. The first failed check:docs on one hit, `projectPositionAfter`'s comment breaking "wiki project-tree §6" across two lines. Rewrapped. Then: server 1666 passed and 1 skipped; client 1227; scripts 409 pass and 0 fail; check-docs 646 files and 0 hits; check:e2e-areas 505 tests and 0 findings.
  - `npm run test:e2e:area -- TREE TC-2`, smoke first: EXIT 0, 114 passed, with 0 skipped, 0 unexpected and 0 flaky.
- **Tree ids:**
  - start `32a0bcb4`, HEAD `fe72ff9a` plus the untracked audit scopes;
  - `/code-review` `b4244738`;
  - the Code Reviewer's `3775b3f7`, its confirming pass's `925f4613`;
  - app code final `eb7c1e19`, after the check:docs rewrap;
  - final, with these plan edits, in the return.

### Phase 7, fix batch 7.1 — The coverage gaps and the refusals' messages (Coder, 2026-12-17)

- **Done, as the batch lists it, all in `server/tests`:**
  - **TC-2.54, TC-2.51, STAT-5.9 and TC-5.18:** the assertions the batch names. The Living-docs handoff lists each change for the Test Reviewer.
  - **TREE-6.11** compares the stored project rows whole.
  - **The project helpers:** `ProjectBody`, `listProjects`, `moveProject` and one `placeOf` are in `fixtures.ts`, and both project test files import them. `projects.test.ts:514`'s inline move calls `moveProject`.
    - `getProject` moved too, at `/code-review`'s nit, so `placeOf` is built on it and there's one project read.
    - Both helpers fail on a non-200.
  - **TC-5.19** reads `getRow`.
  - **`items.test.ts`** sends every move in its move `describe` through `fixtures.ts::move`. That's seven, counting the 404's, which the batch's six left out. The empty-move test's title names a placement.
  - **TREE-6.1's comment** says the two moves are made in turn.
  - **The two item-create corpus cases** are in `itemWriteCases.ts`, with their entries written in `apiItemWrites.test.ts.snap`. Each gives the project's answer:
    - "a null anchor with a side is a side alone": 201, at `0.5`, as "a side alone places the new item first" lands;
    - "a numeric side is refused as mistyped": 400, "side must be a string or null".
- **Not shown failing first:** none of the new assertions was shown failing against a broken guard. Each was checked against the message it reads: `itemHierarchy.ts::placementRefusal`'s, `placementFields.ts`'s and `parseItemMove`'s.
- **Reviews:**
  - **`/code-review`, medium** (tree `93355656`): five nits.
    - **Applied:**
      - STAT-5.9's comment claimed the check rules out every other guard, and now says the message names the placement's field;
      - `placeOf` returned undefined fields on a failed read, so two undefined places compared equal;
      - `projects.test.ts` kept its own `getProject` beside the shared read.
    - **Left:**
      - **TC-2.51's checks match only the field's name, not the refusal's wording.** For the anchored row, the anchor-scope refusal is an equally valid answer under wiki positioning §2, so pinning the Done-placement wording would test beyond the wiki.
      - **TREE-6.16's anchor-with-no-side rows assert only the 400.** That's a Phase 5 test outside this batch, so it's in Triage.
  - **The Code Reviewer** (trees `dcbfad57` to `2fbdb22a`): no findings, so no confirming pass.
- **Checks:**
  - Prettier, server tsc (`tsconfig.test.json`) and ESLint on the changed files: clean.
  - The five changed route files: 160 passed. The contract suite: 1128 passed, with the 2 new snapshot entries written.
  - `npm run check`: EXIT 0. Server 1666 passed and 1 skipped; client 1227; scripts 409 pass and 0 fail; check-docs 646 files and 0 hits; check:e2e-areas 505 tests and 0 findings.
  - `npm run test:e2e:area -- TC-2 TC-5 STAT-5 TREE-6`, smoke first: EXIT 0, and the area's 20 passed, with 0 skipped and 0 flaky.
- **The coverage review's confirming pass** (the QA Engineer's, on `2fbdb22a`): both gaps are closed, with no regressions. The Reconciler wrote TC-2.54 and TREE-6.11 `Automated`, and added the Follow-up to the saved review.
- **Tree ids:**
  - start `dcbfad57`, which holds the other roles' uncommitted docs changes on top of HEAD `b0a92ec4`;
  - `/code-review` `93355656`;
  - test files final `2fbdb22a`, also the Code Reviewer's end tree;
  - final, with these plan edits, in the return.

### Phase 6 — Playwright tests (QA Engineer, 2026-12-14)

- **The tests Phase 5 listed, and Phase 4's ATT-12.4.** None caught a defect. Each failed because it sent or read the shape D2–D4 replaced:
  - **ATT-12.4** (`tests/api/itemUnreadFields.spec.ts`): a create now reads `anchorId` (D2), so the create's unread field is `scopeWorkphaseIds`.
  - **ATT-12.10, through `tests/helpers/apiWriteScenario.ts`:** the item create and the project create read `anchorId` and `side`. The item move's two fields take `null` as left out, and a wrong-typed `side` gets the type message. The project move is `{parentId, anchorId, side}`.
  - **TREE-1.1 and TREE-1.12** (`tests/ui/project-tree-drag.spec.ts`), **TREE-2.10** (`project-tree-state.spec.ts`) and **TREE-4.9** (`project-tree-sidebar.spec.ts`): each expects or sends the move as `{parentId, anchorId, side}`. TREE-4.9 accepts either form of the one slot: after `A1`, or before `A2`.
  - **TREE-6.8's test is deleted** (`tests/api/apiRequestReferences.spec.ts`). Its Then, a 400 naming `nextId`, contradicts D3, under which `nextId` is unread. No other test carries TREE-6.8, and its case is deleted at close, as Scope lists.
- **New, ID-bearing:**
  - `tests/api/itemPlacement.spec.ts`: TC-2.56, TC-2.57 and TC-3.6, through the API alone.
  - `tests/ui/stub-done-look.spec.ts`: ATT-1.26's surface runs (D7), written as four, both Givens in both answer orders, and reduced to two, P's answer first (item 3 below). C's reorder and P's status write are real drags, and both answers are held and let through in the order each run names.
- **Re-stamped:** `server/tests/routes/items.positioning.test.ts:452`, from TC-3.4 to TC-3.6, as the Inbound deferral asks. Only the ID changed. The Test Reviewer judged it a partial carrier of TC-3.6, beside the API spec, and TC-3.4 loses nothing.
- **Other test changes, none ID-bearing:** `holdMoveOf` moved from `drag-preview-pending.spec.ts` to `tests/helpers/boardDragSurface.ts`, which `releaseHeld` and ATT-1.26 now use too.
- **Flipped copies:** a copy of TC-2.56, TC-2.57 and TC-3.6 with each expected value flipped, and of ATT-1.26 with the section order and then the done look flipped, failed at each flip. The copies are deleted.
- **For Nathan:**
  1. **TREE-1.1's four test gaps,** which predate this story (Test Reviewer, tree `ce7a818c`): no Given on screen; the sidebar's `B, A, C` checked before the answer lands; and, in the other TREE-1.1 test, neither the line on the ghost's top edge nor the drawn order `A, A1, A1a, X, B`. I recommend closing them in this phase: each is a line or two in a test this phase already touched, and the case is Automated on them. Or route them to the coverage review's Follow-up. **Ruled** (Nathan, 2026-12-14): closed in this phase, in `tests/ui/project-tree-drag.spec.ts`. Both TREE-1.1 tests assert their Given, saved and drawn, before pickup. The first checks the line with `expectProjectLine` and the drawn order after the release. The second checks its one write after the move's 200 and the writes' quiet interval (`settledWrites`), then the sidebar's `B, A, C`: the sidebar has no mark for a folded answer.
  2. **TC-2.44's test** (`tests/api/itemUnreadFields.spec.ts:81`) still passes, and its case is deleted at close, as Scope lists. I recommend deleting the test at close with the case, as TREE-6.8's went, since TC-2.55's server test carries what replaces it. Deleting it now would leave an Automated case with no test until the close. **Ruled** (Nathan, 2026-12-14): the test is deleted at close, with its case. Phase 7 names it. **Done** (2026-12-16): the test and the two imports only it used are deleted, after the Test Planner deleted the case. It wasn't re-titled to TC-2.55: it sends neither `anchorId: null` nor `side: null` and doesn't check that the error names `side`, so it would carry only part of the case. The coverage report on the result has no findings.
  3. **ATT-1.26's cost:** the four runs take 3.6–3.8 s each. I recommend Keep. The Test Reviewer's Simplify, if the runtime is too high, drops the two saved-order runs and leaves that clause on the internal carrier. **Ruled** (Nathan, 2026-12-14): the Simplify. Two runs remain, both Givens with P's answer let through first, and the saved order rests on `itemWriteReconciliation.test.ts`, where the Coder added the two clauses it didn't assert, P's workphase and G under C (the Test Reviewer, tree `ad140acf`). Each surface run now waits for the answered row's pending mark to go before its checks. Whether to restore the two runs is an entry in [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md).
- **For Triage, the Test Planner's** (Test Reviewer, tree `ce7a818c`; both predate this story):
  - **TREE-1.12, "a move naming no parent":** under D3, a move that leaves out `parentId` keeps the parent, and `parentId: null` names the top level. The two give different bodies, and the test pins `parentId: null`. The reviewer suggests "naming the top level (`parentId: null`) as its parent", or leaving the parent open.
  - **ATT-12.10's `isTerminal` sentence** cites STAT-1.4. Read as STAT-1.4's clause, nothing is missing. If it's meant as ATT-12.10's own clause, no test asserts it.
- **Reviews** (in the Review log):
  - **The Code Reviewer:** no Fix in three passes. Six Considers and a note taken, one declined (a shared `expectRefusal`, a refactor outside this story).
  - **The Test Reviewer:** the changed tests prove their cases. Its first pass on the new tests found two Given gaps, TC-2.57's project and TC-3.6's pins, both closed and confirmed. Its pass on Nathan's three rulings found gaps in TREE-1.1's Givens and its read after the answer, and in ATT-1.26's saved order and its read before C's answer is applied. All are closed and confirmed, and its one note is taken.
- **Checks:**
  - The six changed specs: 39 of 39. The three new or extended specs, after the review fixes: 17 passed and 2 skipped, both already held back. `itemPlacement.spec.ts` 9 of 9 and ATT-1.26 12 of 12, each over three repeats.
  - `npm run check` on tree `d8ab5996`: EXIT 0. Server 1664 passed and 1 skipped; client 1227; scripts 409 pass and 0 fail; check-docs 646 files and 0 hits; check:e2e-areas 506 tests and 0 findings. After it only comments changed, and Prettier and check-docs are clean on them.
  - `npm run test:e2e:area -- TC ATT TREE DRAG`, smoke first: 560 passed, 21 skipped, 0 failed and 0 flaky, in 7 min 12 s. ATT-12.9's timed run, which the Test Reviewer asked for: 3.3 s.
  - After Nathan's rulings: TREE-1.1 and ATT-1.26, 20 of 20 over five repeats on tree `5884a3d0`, then ATT-1.26 10 of 10 on `647dd980`; `itemWriteReconciliation.test.ts` 25 of 25. A copy with TREE-1.1's new drawn orders flipped failed at each flip. `npm run check` on tree `ad140acf`: EXIT 0, with the same counts. The later changes are test lines only, and Prettier, ESLint and tsc are clean on them.
- **Tree ids:** the Phase 5 fixes `ce7a818c`; the new tests `d49d50a2`; after the review fixes `d8ab5996`; HEAD plus the test changes alone `ad90bc77`; after Nathan's rulings `ad140acf`; after the Test Reviewer's gaps, with the Coder's client test, `5884a3d0`; final `647dd980`.
- **The close (Phase 7, 2026-12-16), on tree `9dab61f7`** (HEAD `b0a92ec4` plus the uncommitted docs and TC-2.44's test deleted):
  - **TC-2.44's test deleted,** as ruled (item 2 above). The Code Reviewer found nothing (Review log).
  - **Full suite:** green on the third run, 670 passed, 21 skipped, 0 failed and 0 flaky (`tests/output/qa-s3-close-full3.json`). The first two each failed one drag test this story didn't touch, a different one each time; both are in Triage. `npm run check`: EXIT 0, server 1664 passed and 1 skipped, client 1227, scripts 409, check-docs 0 hits, check:e2e-areas 505 tests and 0 findings (`tests/output/qa-s3-close-check.log`).
  - **The coverage review,** saved by the Reconciler as `docs/audits/coverage-review-story-3-item-ordering-and-placement.md`. 26 Scope cases are now `Automated`, and ATT-1.26's Automation line names its surface spec. The coverage report after the writes has no findings: 565 Automated, 36 Open, 10 Manual, 5 Planned, 616 in all.
  - **Two test gaps leave their cases `Open`,** both in server Vitest tests:
    - **TC-2.54:** `items.placement.test.ts` checks the error against `/side/`, which the names-nothing message also matches, so a lone `{side: 'middle'}` read as naming nothing would pass.
    - **TREE-6.11:** `projects.placement.test.ts`'s `placesOf` compares only `parentId` and `position`, where the Then has every stored row unchanged.
    - **For Nathan:** who writes them, the Coder or the QA Engineer. The Test Reviewer's confirming pass follows, then the Reconciler's Follow-up. **Ruled** (Nathan, 2026-12-17): the Coder, in fix batch 7.1.
    - **Closed** (2026-12-17). The same Test Reviewer's confirming pass, on tree `2fbdb22a`, gave "gap closed, proves the case" for both. It also found TREE-1.12's reworded Then proved by its unchanged test, and no regressions in batch 7.1's other test changes (TC-2.51, STAT-5.9, TC-5.18, TC-5.19 and the moved helpers). The Reconciler wrote both cases `Automated` and added the pass to the saved review's Follow-up. That pass was checked word for word against the hand-back, as was the review.
  - **Fix batches 7.2–7.4's test changes** (2026-12-18): a second confirming pass by the same Test Reviewer, on tree `b51b850c`, found every status standing and no regressions: DRAG-4.22, DRAG-4.41 and TREE-4.12 among them, and the cases the moved fixtures and helpers reach. The Reconciler added it to the Follow-up, word for word, and wrote nothing.
  - **After the follow-up:** nothing in this scope is left `Open`. The coverage report has no findings: 567 Automated, 34 Open, 10 Manual, 5 Planned, 616 in all. check-docs: 0 hits.
  - **For Nathan, from the review:** the Keep verdicts with no recorded ruling, on ATT-12.10, ATT-12.4, TREE-2.10, TREE-1.1 and TREE-4.9 (tree `ce7a818c`) and both TREE-1.1 tests (tree `ad140acf`). Keep needs no change. **Ruled** (Nathan, 2026-12-17): Keep.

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

### Code Reviewer, Phase 6, the tests Phase 5 listed, on tree `ce7a818c31b872ec4fe758ce310dc490db8d1c78` against HEAD `bdba972b`

Reviewed tree `ce7a818c31b872ec4fe758ce310dc490db8d1c78` against `bdba972b`. There are no Fix findings and one Consider. The brief carried no reasons, only the server's behavior at HEAD, so I judged the diff alone.

**Checked clean**
- **Imports.** `apiRequestReferences.spec.ts` no longer imports `fetchProject`. `readApiJson`, `readApiState`, `API` and `fetchItem` are all still used there.
- **Stale names.** The `prevId`/`nextId` shape no longer appears in the six changed files or in any other spec that talks to the projects API.
  - The remaining `prevId`/`nextId` hits in `tests/` are the drawn-tree reading in `overflowTree.ts::placementShown` and the specs that use it. They aren't the API shape.
  - The remaining hits in `server/tests` are the compatibility cases for the old fields, which aren't in this diff.
  - `TREE-6.8` is gone from `tests/`. It survives only in `docs/test-plans/project-tree/tree-6-moving-a-project.md` (still marked Automated) and the story plan. You said both are being handled elsewhere. I didn't check whether anything fails on a catalog case marked Automated with no test.
- **`apiWriteScenario.ts` fields.** I read each new or changed field entry against what the validation spec sends and what the server's `side` and `anchorId` checks answer.
  - **Type errors:** `anchorId` and `side` now sit in `fields` for item create, item move, project create and project move. ATT-12.10 sends 7 and wrapped values. `parsePlacement`, `sideError` and `fieldTypeMessage` answer those with a `side must be a string`-style message, so the default `/string/` match holds.
  - **Dropped `accepted`:** a non-string `side` no longer gets the 'before or after' message, so removing `accepted: /before.*after/` is right.
  - **Nullable:** both fields are now `nullable = true`, which matches null reading as left out. ATT-12.10 skips the null probe for nullable fields, and its clear-on-edit step covers PUT writes only.
  - **Create data:** the item-create and project-create `data` lack `anchorId` and `side`. `withField` adds the probed field alone, so a wrong type is refused before the anchor-needs-side check.
  - **Unchanged:** ATT-12.9 uses `fields[0]`, which is unchanged. The ATT-12.1 `toHaveLength(24)` is unchanged and still true.
- **`itemUnreadFields.spec.ts`.** `scopeWorkphaseIds` appears in no create schema, so it is unread on item create. Item edit's `anchorId` is documented as ignored in the edit schema. The ATT-12.4 title still describes the test.
- **Case-ID titles.** No title was changed, and none breaks `code-comments.md` rule (a). No comments were added or changed.
- **Moved assertions.** The `{parentId, anchorId, side}` expectations in TREE-1.1, TREE-1.12 and TREE-2.10 are consistent with their surrounding comments. Each says "saved after B" or "before A". The TREE-1.12 title ("naming a neighbor, never a position") is still true, since the anchor is a neighbor.

**Consider**
- `tests/ui/project-tree-sidebar.spec.ts:312-315`. The `expect([[ids.A1, 'after'], [ids.A2, 'before']]).toContainEqual([sent.anchorId, sent.side])` array of pairs is what makes the call spread over several lines. Under `.claude/guides/code-readability.md`, naming an inline literal that spreads a call, naming it (`const either = [...]`) would bring the call back onto one line: `expect(either).toContainEqual([sent.anchorId, sent.side])`. This is a style judgment; the literal is an array rather than an object, so it's not clear the rule applies.

**Disposition (QA Engineer):** the one Consider taken: the pairs are a named const, `besideTheGap`, and the call fits one line. The next tree carries it.

### Test Reviewer, Phase 6, the tests Phase 5 listed, first pass (dissect), on tree `ce7a818c31b872ec4fe758ce310dc490db8d1c78`

**Test Reviewer: first pass (dissect), tree `ce7a818c31b872ec4fe758ce310dc490db8d1c78` (HEAD `bdba972b`), Epic 4 Story 3**

**Summary:** none of the changes has weakened a test. Every changed expected value matches its case's Then and the Planned wiki passages behind D2–D4. ATT-12.4, ATT-12.10, TREE-1.12, TREE-2.10 and TREE-4.9 prove their cases. TREE-1.1 has four test gaps, and TREE-1.12 has one case gap. All five predate this change. Deleting TREE-6.8's test leaves no case short except TREE-6.8, which is due to go.

What I read: the cases' Thens, then the wiki sections their Rule fields cite (api-standards §1, §2.1–§2.4 and §7; positioning §2–§5; project-tree §1, §4, §5 and §6; item-positioning §2.1 and §2.2). Then the plan's D2–D4, the patch, the tests, and the helpers (`tests/helpers/apiWriteScenario.ts`, `seed.ts` and `projectTreeDrag.ts`). I read no app source.

One discrepancy: on disk, `tests/ui/project-tree-sidebar.spec.ts` TREE-4.9 puts the expected pairs in a `besideTheGap` const. The patch writes the same array inline. The assertion is identical, and I judged the on-disk text.

The brief carried no reasons and argued no verdict.

---

**Verdicts**

**ATT-12.4: proves the case.**
Test: `tests/api/itemUnreadFields.spec.ts`, "ATT-12.4: unread fields leave item create, edit and move results equal to omission".
- **The changed clause, Given "a field that operation does not read":** the create's unread field is now `scopeWorkphaseIds`.
  - Under D2, a create now reads `anchorId` (wiki item-positioning §2, project-tree §5). So `anchorId` no longer fits this Given, and the swap was needed.
  - No wiki rule has a create read `scopeWorkphaseIds`, and wiki item-positioning §2.2 names it as a field a move doesn't read.
- **The values:** each of `7`, `null`, an object and an array is sent to the create, the edit and the move.
- **"Each succeeds with the same status":** 201 on a create and 200 on an edit or a move are asserted for every value, the omitted run included.
- **"The same stored values for the item's declared fields as the write with the unread field omitted":**
  - The returned row is checked against the stored row (`fetchItem`).
  - The stored row is checked against the omitted run.
  - The test compares `parentId`, `workphaseId`, `isAttached` and `position`, so "no parent, attachment, workphase or placement instruction" is covered. The created item is deleted after each run, so `position` compares like with like.
- **Not a gap:** `status` isn't in the compared list. Every run leaves a non-null `workphaseId`, which only an Active item holds, so the status is fixed by the fields compared.

**ATT-12.10: proves the case.**
Test: `tests/api/apiRequestValidation.spec.ts`, "ATT-12.10: each read field refuses other JSON types without conversion, strings retain their values and nullable fields clear". It reads its fields from `tests/helpers/apiWriteScenario.ts`. The four writes the helper diff changes, judged against "each write in the setup and each declared field it reads":
- **Item create, `anchorId` and `side` added as read and nullable.**
  - Read on a create per D2 (wiki item-positioning §2's Planned create placement).
  - Nullable per wiki api-standards §2.2's Planned bullet: a field a write reads but no row stores takes `null` as left out. Wiki item-positioning §2.2's Planned placement exception says the same.
  - Each now refuses `7`, an object and a one-element array, with an error naming the field and matching `string`. Every stored row is unchanged.
- **Item move, `anchorId` and `side` made nullable.**
  - Wiki positioning §2's Planned passage reads a `null` neighbor or side as left out, and item-positioning §2.2 agrees. So the `null` steps the test drops were asserting a refusal the wiki no longer makes. The Then refuses `null` only "for a field that does not accept null".
  - `side`'s accepted pattern goes from `/before.*after/` to the default `/string/`. The Then asks for "that field and its accepted type". A wrong-typed `side`'s JSON type is a string (or null), so the new form fits the Then.
- **Project create, `anchorId` and `side` added as read and nullable.** Per wiki project-tree §5's Planned passage, a create places "as a move does (§6)". §6's Planned bullet has `anchorId: null` and `side: null` name nothing.
- **Project move, `prevId` and `nextId` replaced by `anchorId` and `side`.**
  - Per D3 and wiki project-tree §6's Planned bullet, `prevId` and `nextId` are unread, and "each declared field it reads" excludes unread fields (api-standards §2.2).
  - The move's data `{parentId: null, anchorId: project.id, side: 'after'}` is a valid D3 move.
- **The rest of the Then, unchanged:**
  - The boolean refusals keep the exact `<field> must be a boolean`.
  - The reference fields refuse an object and a one-element array holding an existing id (`labelId` and the column's range ends included).
  - The `"7"` title stays a string on create and edit.
  - The nullable edit fields clear.
  - `readApiState` is checked after every attempt.
- **Note (predates this change):** the Then's `isTerminal` sentence has its own citation ("so it ignores it ([STAT-1.4])"). I read it as STAT-1.4's clause. If the Planner meant it as ATT-12.10's own clause, no test here asserts it.

**TREE-1.1: test gap (all four gaps predate this change; the changed clause is proved).**

The changed test is `tests/ui/project-tree-drag.spec.ts`, "TREE-1.1: a release with no movement after the last row was crossed saves the gap the ghost shows". What it proves:
- **"The move names `B` as the anchor, with side `after`":** proved by `moves[0]` `toEqual {parentId: null, anchorId: B, side: 'after'}`. The Then leaves the parent open, so pinning `parentId: null` is allowed.
- **"Neither writes nothing … nor requires another movement":** proved. There is one `moveOnce`, the ghost is polled after `B`, then released, and `moves.length` is 1.
- **"Saved order `B, A, C`, `A.parentId = null`":** proved by `fetchProject` and the sidebar after the reload.

Gaps in that test:
1. **Given "three top-level leaves `A, B, C`":** the test never asserts it on screen before pickup. Its TREE-1.12 sibling does this with `drawnProjectNames` toEqual `['A','B','C']`.
2. **"The sidebar keeps `B, A, C` after the answer":** the `projectNames('B','A','C')` check (line 103) doesn't wait for the move's answer, so it can pass on the drawn release before the answer lands. Only the reload is sure to run after it. Waiting on the answer first would close this (`watchWrites`/`settledWrites` are already imported).

Gaps in the other test carrying the ID, "TREE-1.1: the ghost shows the gap and depth, and a release saves exactly that placement" (unchanged; needed for the first paragraph of the Then):
3. **"A line rides the ghost's top edge":** the test asserts only that the line is inside the ghost and where its left margin starts, not that it sits on the top edge. `expectProjectLine` reads the top edge.
4. **"It is drawn … as `A1`'s child, directly after `A1a`":** only the depth-2 indent is asserted on screen. The saved placement is asserted, but the drawn order `A, A1, A1a, X, B` is not.

The rest of the first paragraph is asserted:
- the ghost is at depth 2 between `A1a` and `B`;
- `B` slides down one row, and `A`, `A1` and `A1a` stay put;
- five handles, so no extra row and no second `X`;
- the line starts in the name's column;
- the saved parent is `A1`, with a position greater than `A1a`'s.

**TREE-1.12: proves the case; one case gap.**
Test: `tests/ui/project-tree-drag.spec.ts`, "TREE-1.12: a release saves the placement as a move naming a neighbor, never a position".
- **The Given:** asserted before each drag (`expectSavedProjectTree` and `drawnProjectNames`).
- **"A move naming `A1` as `X`'s parent and `A1a` as the sibling it goes after … no position":** proved by `moves[0]` `toEqual {parentId: A1, anchorId: A1a, side: 'after'}`. Exact equality excludes `position`.
- **Above the first row, "naming no parent and `A` as the sibling it goes before, again with no position":** proved by `moves[1]` `toEqual {parentId: null, anchorId: A, side: 'before'}`.
- **"Saved where the ghost showed it":** proved. First drag: parent `A1` and a position above `A1a`'s. Second: a position below `A`'s, and the sidebar reads `X, A, A1, A1a, B`.
- **"The line follows the ghost's top edge":** proved by `expectProjectLine` on each drag.
- **Case gap, for the Test Planner (predates this change):** "a move naming no parent" now reads two ways.
  - Under D3 and wiki project-tree §6's Planned bullet, a move that leaves out `parentId` is a valid move that keeps the parent. One with `parentId: null` names the top level.
  - Here the two readings give different bodies: `{anchorId: A, side: 'before'}` and `{parentId: null, anchorId: A, side: 'before'}`. The test pins the second.
  - Suggested wording: "naming the top level (`parentId: null`) as its parent", or leave the parent open.

**TREE-2.10: proves the case.**
Test: `tests/ui/project-tree-state.spec.ts`, "TREE-2.10: one count text line hangs outside the unchanged row box and lets B receive the drag".
- The changed move body `{parentId: null, anchorId: B, side: 'after'}` is a detail the Then leaves open. It matches the ghost shown after `B` at the top level. Pinning it is allowed.
- Every clause of the Then is still asserted:
  - the count line is on the carried copy only, not the ghost;
  - the copy's box equals the source row and a carried leaf;
  - the line is one line of text, below the copy;
  - no sidebar row or height is added;
  - the line covers part of `B`, and `elementFromPoint` there lands in `B`;
  - hovering through the line puts the ghost in `B`'s slot.

**TREE-4.9: proves the case.**
Test: `tests/ui/project-tree-sidebar.spec.ts`, "TREE-4.9: the branch appears between A1 and A2 before the answer and never returns to pickup on success".
- **"The placement is after `A1` and before `A2`, the same relation the move sends":**
  - Proved by `sent.parentId` = `A`, with `[anchorId, side]` one of `[A1, 'after']` or `[A2, 'before']`, and no `position`.
  - With full context the two relations are one slot (wiki positioning §5), and the Then doesn't pin which.
  - This is stronger than the old `prevId === A1 || nextId === A2`, since it pins the anchor and the side together.
- **The rest:**
  - the Given is asserted;
  - while the answer is held, the sidebar reads `A, A1, X, X1, A2, B`, with `X` at depth 1, `X1` at depth 2, and no top-level `X`;
  - on success, every recorded frame reads the same tree;
  - the saved tree and the reload match.

---

**The helper's other tests**

The helper diff changes what no other test asserts.
- **ATT-12.1** (`tests/api/apiRequestValidation.spec.ts`, "ATT-12.1: every body-taking operation refuses unreadable, missing and non-object bodies without writes"):
  - It sends its own bodies, never `write.data` or `fields`.
  - The writes' paths are unchanged, and the count stays 24.
  - No change.
- **ATT-12.2** (same file, "ATT-12.2: an otherwise valid body over the size limit answers JSON 413 without writes"): the item create's `data` is unchanged. No change.
- **ATT-12.9** (same file, "ATT-12.9: invalid bodies precede missing path targets, and earlier reference failures precede later field types"):
  - It uses `fields[0]`, which is still `parentId` for both moves.
  - Its pairs don't involve the new fields, and the project create's `data` is unchanged.
  - Only the project-move step's surrounding body changed, to `{parentId: 7, anchorId, side}`. It's still an otherwise valid D3 move, with the same assertions.
  - That's a change to how the test reaches its state, so it needs a timed run, not a verdict.
- **BCU-6.1, BCU-6.2 and ATT-12.5–12.8** (`tests/api/apiRequestReferences.spec.ts`): they use the scenario's rows and the board-create and column-create writes, all unchanged. No change.
- **TC-2.44** (`tests/api/itemUnreadFields.spec.ts`): it uses the scenario's rows only. No change.

---

**The deleted test: TREE-6.8**

The test `tests/api/apiRequestReferences.spec.ts`, "TREE-6.8: a valid previous neighbor cannot hide an unknown or empty next neighbor", carried only TREE-6.8. The diff drops nothing else from the file beyond the `fetchProject` import.
- TREE-6.8's Then (a 400 naming `nextId`) contradicts D3 and wiki project-tree §6's Planned bullet, under which `prevId` and `nextId` are unread. So the test could no longer pass against the rule.
- **Deleting it leaves no case short except TREE-6.8, which is due to go.** No other test carries TREE-6.8: grep finds none in `tests/`, `server/` or `client/`.
- The ground it covered moves to TREE-6.11 (Planned), whose Then has `prevId`/`nextId` alone refused, and accepted beside `parentId`. `server/tests/routes/projects.placement.test.ts:151` already carries TREE-6.11's ID; this pass doesn't judge it.
- TREE-6.8 is still `Automated`, and its Automation line names this file. The coverage report will flag it as lost coverage. The write it needs is the case's deletion at close, as Scope lists, not a reopen to `Open`.

---

**Corrections after a red run**

The brief lists none. The plan's Phase 4 and 5 Results record these tests failing on D2–D4 before the change, so I checked each changed expected value as a correction anyway. All are accepted: the Then or the Planned wiki supports each new form.
- **TREE-1.1** (`tests/ui/project-tree-drag.spec.ts`, "TREE-1.1: a release with no movement after the last row was crossed saves the gap the ghost shows"): the Then itself names anchor `B` with side `after`.
- **TREE-1.12** (same file, "TREE-1.12: a release saves the placement as a move naming a neighbor, never a position"): "the sibling it goes after", or before, maps to `anchorId` with its `side`.
- **TREE-2.10** (`tests/ui/project-tree-state.spec.ts`, "TREE-2.10: one count text line hangs outside the unchanged row box and lets B receive the drag"): the move body is a detail beyond the Then.
- **TREE-4.9** (`tests/ui/project-tree-sidebar.spec.ts`, "TREE-4.9: the branch appears between A1 and A2 before the answer and never returns to pickup on success"): the change tightens the check.
- **ATT-12.10** (`tests/api/apiRequestValidation.spec.ts`, "ATT-12.10: each read field refuses other JSON types…"): the dropped `null` steps, `side`'s message pattern, and the project move's fields each follow api-standards §2.2, positioning §2 and project-tree §6 (Planned).
- **ATT-12.4** (`tests/api/itemUnreadFields.spec.ts`, "ATT-12.4: unread fields leave item create, edit and move results equal to omission"): the swapped field still fits the Given.

**Held-off cases**

None were briefed. TREE-6.8 is retiring, not held off, and no internal test carries it.

**Proposed mappings**

None.

**Cost verdicts**

The brief gave no run times, so these come from the signals visible in the code. Nathan decides, with the QA Engineer's recommendation.
- **ATT-12.10, Keep.** Test: `tests/api/apiRequestValidation.spec.ts`, "ATT-12.10: each read field refuses other JSON types…".
  - Signal: a long run (`setTimeout(120_000)`). The helper diff adds about 10 steps.
  - The Then itself names the whole matrix ("each write in the setup and each declared field it reads"). Each step is one request and one state read, and a failure names the write and the field.
  - A server route test would be cheaper, but it isn't the API surface.
- **ATT-12.4, Keep.** Test: `tests/api/itemUnreadFields.spec.ts`, "ATT-12.4: unread fields leave item create, edit and move results equal to omission".
  - Signal: a long run (120 s timeout, three resets).
  - Each loop buys a clause: three operations, four values and the omission run.
- **TREE-2.10, Keep.** Test: `tests/ui/project-tree-state.spec.ts`, "TREE-2.10: one count text line hangs outside the unchanged row box and lets B receive the drag".
  - Signal: exact geometry.
  - The precision is in the Then (a one-row box equal to a leaf copy's, no added space, the pointer reaching `B`).
- **TREE-1.1's changed test, Keep.** Test: `tests/ui/project-tree-drag.spec.ts`, "TREE-1.1: a release with no movement after the last row was crossed saves the gap the ghost shows".
  - Signal: one precise movement (`0.75` pitch).
  - The Then itself asks for "its last movement makes B the nearest row … releases without moving again".
- **TREE-4.9, Keep.** Test: `tests/ui/project-tree-sidebar.spec.ts`, "TREE-4.9: the branch appears between A1 and A2 before the answer and never returns to pickup on success".
  - Signal: a held response and frame recording.
  - The gate releases the response deterministically, so the test doesn't race it, and the Then asks for "without a frame restoring the pickup placement".

**Deferred**

None.

**Disposition (QA Engineer):** no change needed in this diff: the five changed tests prove their cases, and every corrected value is accepted.
- **TREE-1.1's four test gaps** predate this story. Whether to close them in this phase is a question for Nathan in the Results.
- **TREE-1.12's case gap** ("a move naming no parent") and **ATT-12.10's `isTerminal` note** are the Test Planner's, in the Results for Triage.
- **TREE-6.8:** its test is deleted, and the case's deletion at close stands as Scope lists it. The Living-docs handoff now says so.
- **ATT-12.9's timed run:** the area run in the Results covers it, at 3.3 s.
- **Cost verdicts:** I recommend Keep for all five.

### Code Reviewer, Phase 6, the new tests, on tree `d49d50a2fb8025707e1390d628b449d0f43838aa` against HEAD `bdba972b`

The brief carried no reasons, only paths, so nothing to flag there. I found no Fix items. There are four Consider items, all minor. I read the patch and the files it touches, `tests/AGENTS.md`, `.claude/guides/code-comments.md` and `.claude/guides/code-readability.md`. I also read the `tests/helpers/` exports the new tests use and the test-plan cases TC-2.56, TC-2.57, TC-3.6 and ATT-1.26.

Titles and ID prefixes are fine. All four case IDs exist in the test-plan catalog, and each title starts with its ID. The template-literal title on ATT-1.26 follows the pattern other specs already use, such as `drag-backlog-list.spec.ts:283`. Comments and titles match what the tests assert:
- **TC-2.56:** its comment matches its assertions.
- **TC-2.57:** it pins only `anchorId` in the message, as the case allows.
- **TC-3.6:** its comment about positions sitting past P's last child matches the pins (5 to 10, with P's children at 1 and 2).
- **ATT-1.26:** the comments above the loop and above `holdAt` match what the code does. `holdNextWrite` is `{ succeed }` and the result status is asserted.

The server test retitle (`items.positioning.test.ts:452`, TC-3.4 to TC-3.6) is accurate. The test creates a parent with no workphase and asserts `workphaseId: null`, `attached-siblings` and positions 1, 2, 3. The other two TC-3.4 titles in that file are untouched.

The `besideTheGap` rename (`project-tree-sidebar.spec.ts:312-316`) is fine. The name matches what the pairs are, and the assertion fails if `anchorId` or `side` is undefined.

Helper use is clean. The tests already use `seedBareWorkflow`, `addWorkphases`, `seedItem`, `seedDoneItem`, `pinItemPosition`, `fetchItem`, `readApiState`, `moveItem`, `holdAt`, `placementShown`, `sectionRows`, `answerHeldMove`, `expectDoneLook`, `bottomQuarter`, `release` and `pickUpTargetCard`. No hand-rolled drags or `boundingBox` reads. All new imports are used.

**Consider**

1. `/c:/Users/natha/Dev/KanbanApp/tests/ui/stub-done-look.spec.ts:196-205`
   - **Rule:** `tests/AGENTS.md` ("Never hand-roll … a helper already does") and `code-readability.md` (name an inline object that spreads a call).
   - **What the diff does:** it writes two `holdNextWrite(page, { method: 'PATCH', url: \`**/api/items/${id}/move\`, outcome: 'succeed' })` calls, each spread over five lines. On one line each would run to about 123 columns at that indent, over the 120 limit.
   - **Why it matters:** this is the same call as `holdMoveOf` in `drag-preview-pending.spec.ts:72` (spec-local), and as the one-liners in `boardDragSurface.ts:133`, `drag-8-carried-branch.spec.ts:261,332,333,640`, `drag-layer-transitions.spec.ts:304` and `unsorted-filing.spec.ts:77`.
   - **Fix:** move `holdMoveOf(page, id)` into `tests/helpers/boardDragSurface.ts` and export it. The new test then reads `const reorder = await holdMoveOf(page, c.id)`, and the other copies can follow later. If the writer would rather not touch the helper, name the options object in a `const` above the calls instead.

2. `/c:/Users/natha/Dev/KanbanApp/tests/api/itemPlacement.spec.ts:14-19`
   - **Rule:** `tests/AGENTS.md` (check `helpers/` first).
   - **What the diff does:** `refusedMove` is a spec-local 400 plus JSON content-type check, and it returns `error`.
   - **Why it matters:** `apiRequestValidation.spec.ts:23` has a local `expectRefusal` that does almost the same. The content-type line is also inline in `apiRequestReferences.spec.ts` (lines 48, 77, 116 and 142) and `itemUnreadFields.spec.ts:96`. There's no shared helper in `helpers/` yet, so the new function isn't breaking a rule.
   - **Fix:** a shared `expectRefusal(response, status)` in `helpers/` would replace these copies. Keeping `refusedMove` local is also defensible, since it wraps the move route.

3. `/c:/Users/natha/Dev/KanbanApp/tests/api/itemPlacement.spec.ts:26-27`
   - **Rule:** `code-comments.md` (c), wiki pointer format.
   - **What the diff does:** the header reads `(wiki positioning §2, item-positioning §2.2, §3)`. The second page has no `wiki` prefix, and `§3` follows a comma with no page name.
   - **Fix:** write `(wiki positioning §2, wiki item-positioning §2.2, wiki item-positioning §3)`. Alternatively use a single page, as in `itemStatus.spec.ts:22`'s `(wiki item-status §1, §2)`.

4. `/c:/Users/natha/Dev/KanbanApp/tests/ui/stub-done-look.spec.ts:168` (the ATT-1.26 title)
   - **Rule:** `code-comments.md` (test titles follow the comment rules).
   - **What the diff does:** the `order` values interpolate into the title as "let through in P’s answer first". That reads as broken grammar. The other value reads fine ("in the saved order").
   - **Fix:** use `'the order P’s answer first'` as the value, or reword the title to "let through, P’s answer first". The titles stay distinct either way.

A smaller note on `/c:/Users/natha/Dev/KanbanApp/tests/api/itemPlacement.spec.ts:44-48` (TC-2.56). X and A are created in that order, so A most likely takes the next append position, which is probably 2. Then pinning X at 2.0 ties with A. It's harmless, because the refusal comes before any resolution, and the test never asserts A's position. It leaves the Given muddier than the case, which says only that X is at 2.0. Consider pinning A at a clearly different value, such as 5.

Tree reviewed: `d49d50a2fb8025707e1390d628b449d0f43838aa` (against `bdba972b`).

**Disposition (QA Engineer):** Considers 1, 3 and 4 and the note taken: `holdMoveOf` is exported from `boardDragSurface.ts` and used by both specs and `releaseHeld`; the header names each wiki page; the order value reads "with P’s answer first"; A is pinned at 5. Consider 2 declined: a shared `expectRefusal` would refactor several specs this story doesn't touch, and the local `refusedMove` breaks no rule. The other inline `holdNextWrite` copies stay, as optional cleanup.

### Test Reviewer, Phase 6, the new tests, first pass (dissect), on tree `d49d50a2fb8025707e1390d628b449d0f43838aa`

Test Reviewer, first pass (dissect) on tree d49d50a2fb8025707e1390d628b449d0f43838aa (HEAD bdba972b), Epic 4 Story 3.

Two of the five cases have a test gap: TC-2.57 and TC-3.6, each a Given read-back of about one line. TC-2.56 and ATT-1.26 are proved. The re-stamped route test carries part of TC-3.6, and TC-3.4 loses nothing by it. TREE-4.9 shows no regression.

The brief gave reasons for two changes: that the plan's Inbound deferral asks for the TC-3.6 re-stamp, and that D7 asks for the ATT-1.26 surface runs. I judged every test from its before-and-after and its case's Then alone. I keep no memory of the earlier pass on tree ce7a818c, so I judged TREE-4.9 from this patch's before (HEAD) and after.

**Verdicts**

**TC-2.56: proves the case.** Test: `tests/api/itemPlacement.spec.ts`, "TC-2.56: a move naming an anchor with no side is refused, with or without a workphase beside it".
- Given, asserted before the When: X is read back as Active in W1 at 2.0. That X is Free follows from it holding a workphase (wiki item-status). A is read back as Active, parentId null, in W1, so it is a Free item of the same workflow. W2 is a second workphase of that workflow.
- "Each is refused with a 400": `refusedMove` asserts the 400 (and a JSON content-type) for both `{anchorId: A}` and `{workphaseId: W2, anchorId: A}`.
- "X is still in W1 at 2.0": asserted after each move by `fetchItem`, and by a full `readApiState` equal to the snapshot taken before.
- "No side is taken by default": A is in X's scope, which is the whole workflow (wiki item-positioning §2), so the missing side is the move's only fault. A default side would have placed X and changed its position, which the test would catch.

**TC-2.57: test gap, for the QA Engineer.** Clause: the Given "Free item X in project P on workflow W". Test: `tests/api/itemPlacement.spec.ts`, "TC-2.57: an anchor with no position, outside the moved item's scope, is refused naming anchorId".
- What is asserted: X is read back as Active, parentId null, isAttached 0. E is read back as Done, parentId null, in project R, position null. The two workflows' ids differ.
- What is not: X's own project is never read back. The case is about an anchor that fails two ways, and E's "outside X's scope" fault rests on X being in P. If X weren't in P, E would still have no position. The move would still be refused naming anchorId, so the test would pass with only one fault set up.
- Fix: add `projectId: p.project.id` to X's `toMatchObject`.
- The Then's clauses are proved: "refused with a 400" by `refusedMove`; "X is unchanged" by the `readApiState` equality; "the error names anchorId" by `toContain('anchorId')`. Which fault the message describes is left open, as the Then allows.

**TC-3.6: test gap, for the QA Engineer.** Clause: the Given "in a workflow whose Free items and Q's attached children sit at higher positions". Test: `tests/api/itemPlacement.spec.ts`, "TC-3.6: a new Attached child of a parent with no workphase goes after its parent's last child, or first at 1".
- These positions are what makes the test tell the rule from its failures. A create that read the workflow's order would land at 11, and one that read every attached child in the workflow at 9.
- They are set by `pinItemPosition` (Q 5, F 6, Q1 7, Q2 8, P 9, P2 10). That helper asserts only the test route's OK status. No position is read back, and Q1 and Q2 are never read back as attached to Q.
- If a pin didn't take, the test could pass from a state with no higher positions, and then 3 and 1 prove nothing beyond a bare bootstrap.
- Fix: before the creates, read back each pinned item's position, and Q1's and Q2's `{parentId: Q, isAttached: 1}`.
- Otherwise the case is proved. P and P2 are read back as Backlog with no workphase and parentId null. C1 and C2 are read back as attached under P at 1 and 2, so the true last is 2.0. "Its position is 3" is asserted for the create under P, on both the create's answer and a re-read. "And given P has no attached children, it's 1.0" is asserted the same way for P2, a separate empty parent at 10. P2 having no children holds by construction. The extra checks (`workphaseId: null`, `positionScope: 'attached-siblings'`) agree with the wiki (item-positioning §2) and are not a defect.

**TC-3.6 re-stamp: carries part of the case.** Test: `server/tests/routes/items.positioning.test.ts`, "TC-3.6: an attached child of a parent with no workphase has none itself, and is still placed among its siblings". This is a route test, so it counts without approval.
- The "no attached children" clause: A, the first child of a parent with no workphase, lands at 1. The parent is the workflow's only Free item, so a create that read the workflow's order would put A at 2.
- The "after P's last child" clause, in part: C lands at 3 after B's 2. The workflow holds no Free item at a higher position, and there is no Q with attached children. So nothing here rules out a create that reads every attached child in the workflow.
- The parent's Given (Backlog, no workphase) is never asserted on the parent itself, only on the children's `workphaseId`.
- The rest of the test (filing the parent, then reordering B before A) asserts no TC-3.6 clause.
- On its own this test doesn't prove TC-3.6's first clause. The API spec is the case's whole carrier once its gap is fixed. Keeping the ID here is harmless.

**TC-3.4 loses nothing by the re-stamp.** TC-3.4's Given is a parent in a workphase; TC-3.6 says so in its last sentence. This test's parent has none, so it never carried a TC-3.4 clause. TC-3.4's other carriers are settled, so I surveyed them rather than dissecting:
- `server/tests/routes/items.positioning.test.ts`, "TC-3.4: a new attached child goes after its own parent's last child, whatever is last in the workphase": P in Todo, children at 1 and 2, Q1 pinned at 5, F at 7, so the new child lands at 3.
- "TC-2.7, TC-2.18, TC-3.4: POST scopes a new attached child to its true siblings, not the whole workphase": the first child of an empty parent in a workphase lands at 1.0.
- Together they still carry both of TC-3.4's clauses.

**ATT-1.26: proves the case, both Givens and both answer orders.** Tests: `tests/ui/stub-done-look.spec.ts`, the four "ATT-1.26: P Active in Todo, its Stub C reordered after S…" and "ATT-1.26: P Done, its Stub C reordered after S…" tests.
- Given, asserted before the When:
  - P's status and workphase are read back (Active in Todo, or Done with none), and P's Card is visible in its column (Todo or Done).
  - C, S and G are read back as own status active and attached, with G's parent C, and C's position below S's.
  - `sectionRows` shows C, G, S on the board, and each row's starting look is asserted.
- "Sent and saved in this order, with their successful answers held":
  - Both answers are held by `holdNextWrite`, whose header says a successful write reaches the server before `arrived()` resolves.
  - The reorder's answer arrives, with a 200, before P's drag starts.
  - The reorder's aim is asserted as after S (`placementShown`: parentId null, prevId S) before release.
- "Whose answer carries C with effectiveStatus active" (or `done` in the second Given): asserted on the held body, `effectiveStatus: start`.
- First Given, P's answer first, then C's: after each answer, through `answerHeldMove`:
  - P's Card is visible in the Done column.
  - The section reads S, C, G, and `placementShown` shows G under C.
  - S, C and G are drawn as done, read through `data-done` by `expectDoneLook`.
  - The check after C's answer is the Then's "C's answer leaves C and G drawn as done".
- "Applying the answers in their saved order ends the same": the "the saved order" runs make the same checks.
- The check after the first answer in the saved order: P is still pending, drawn by its previewed status. That agrees with wiki item-attachment §12 and isn't a defect.
- Second Given: P starts Done and is moved to In Progress through the middle band. It ends visible in In Progress, a workphase column, with status read back as `active`. C, G and S are drawn plain, in either order.
- The tests also assert that no pending mark remains on P or C at the end, and that the saved order is C after S. Both are extra and agree with the wiki.

**TREE-4.9: no regression.** Test: `tests/ui/project-tree-sidebar.spec.ts`, "TREE-4.9: the branch appears between A1 and A2 before the answer and never…".
- Before (HEAD): `sent.prevId === A1 || sent.nextId === A2`.
- After: `[sent.anchorId, sent.side]` must be one of `[A1, 'after']` or `[A2, 'before']`.
- The Then's "after A1 and before A2, the same relation the move sends" still holds: each pair expresses that relation, and the change accepts no other. The parentId and no-`position` checks are unchanged.

**Corrections after a red run**

None in the brief.

**Held-off cases**

None in the brief.

**Proposed mappings**

None.
- The TC-3.6 re-stamp is a route test, which counts without approval. It is a partial carrier beside the API spec.
- ATT-1.26's approved internal carrier, `client/src/components/workflow/itemWriteReconciliation.test.ts`, now sits beside a surface carrier that covers the whole case. Under the catalog's rule an existing pointer stays. I don't propose dropping it, since it covers the answer orders without the drags.

**Cost verdicts**

- **ATT-1.26, all four runs: Keep.**
  - Signals: two drags per run, one of them waiting out a pop-out clock, so each is likely over about 4 seconds; the brief gave no timings. The two answer-order runs per Given repeat the same gestures.
  - The Then names both Givens and both orders, so each run proves a stated clause. The held answers are let through in an order the test controls, so nothing races a held response or a clock.
  - Each precise step buys a clause. The aim at S's lower quarter, checked by `placementShown`, buys "reorder C after S". The pop-out and the band buy P's status write.
  - A failure here would show what the approved internal test can't: the real drag's two writes, with the server's real answers (C's carrying the older effectiveStatus), going through the board's reconciliation end to end.
  - The precision the tests ask for is relative order and a yes or no look, which the Then states.
  - If runtime proves too costly, the two "the saved order" runs could be dropped (Simplify). Their clause would then rest on the approved internal carrier alone, and the case would stay Automated.
- TC-2.56, TC-2.57, TC-3.6 (API spec and route test) and TREE-4.9 show no cost signal.

**Deferred**

None.

**Disposition (QA Engineer):** both gaps closed on tree `d8ab5996`: TC-2.57 reads back X's `projectId`, and TC-3.6 reads back every pin and Q1's and Q2's attachment to Q. The re-stamped route test keeps TC-3.6 as a partial carrier, and the API spec carries the case. ATT-1.26's internal carrier stays. Cost: I recommend Keep for all four ATT-1.26 runs; the two saved-order runs are the Simplify, if Nathan finds the runtime too high.

### Code Reviewer, Phase 6, confirming pass, on trees `d49d50a2fb8025707e1390d628b449d0f43838aa` to `d8ab59969c917e37f04fb11ad66554776070f674`

Confirming pass on tree d49d50a2fb8025707e1390d628b449d0f43838aa to d8ab59969c917e37f04fb11ad66554776070f674. No Fix findings. Two small Considers. I read the diff only. I ran no commands.

The brief carried no reasons for the changes beyond the list of what was done. I judged the diff alone.

**Verdicts on the earlier findings**
1. Consider 1, `holdMoveOf` shared: resolved.
   - `tests/helpers/boardDragSurface.ts:109-112` exports it. It is defined before `releaseHeld`, which calls it at line 138.
   - `tests/ui/drag-preview-pending.spec.ts` imports it at line 18. All its uses (lines 119, 141, 161, 164, 193, 210) resolve. `holdNextWrite` and `Page` are still used there (lines 41 and 74), so no import is left unused.
   - `tests/ui/stub-done-look.spec.ts` imports it at line 29 and uses it at lines 196-197. No `holdNextWrite` use remains in that file, so dropping its import is right.
   - The other inline copies are in `drag-8-carried-branch.spec.ts`, `drag-layer-transitions.spec.ts` and `unsorted-filing.spec.ts`. Leaving them breaks no rule in `tests/AGENTS.md`, because the new helper didn't exist when they were written. It is optional cleanup only.
   - The `holdMoveOf` comment names `requestHarness.ts::holdNextWrite`. That symbol exists, and the file name is unique. The comment is true: with `outcome: 'succeed'` the write reaches the server before `arrived()` resolves.
2. Consider 2, shared `expectRefusal`: declined. I agree. The local `refusedMove` breaks no rule.
3. Consider 3, header names each wiki page: resolved in form. `wiki positioning §2`, `wiki item-positioning §2.2` and `wiki item-positioning §3` follow code-comments rule (c). The line is too long, though (see Consider A).
4. Consider 4, ATT-1.26 title: resolved. Both readings, "…and let through with P’s answer first:" and "…and let through in the saved order:", are grammatical. The `order` values are updated consistently at stub-done-look.spec.ts lines 165, 168, 173 and 224. The title keeps its computed `${…}` inline, which the readability rule allows for test titles. The held-write calls now fit on one line each, so there is no multi-line object spread.
5. Note, TC-2.56's A pinned at 5: resolved (`tests/api/itemPlacement.spec.ts:29`). The readback at lines 31-36 checks `position: 5.0` and the other fields. The multi-line `toMatchObject` is needed to stay under the print width.

**The two Test Reviewer changes**
- TC-2.57 (lines 56-61) now reads back X's `projectId`. It is correct and adds nothing new.
- TC-3.6 (lines 89-100):
  - `pinned` is named.
  - Each pin is read back.
  - Q1 and Q2 are checked as Q's attached children.
  - All of it is correct.
  - Each loop nests one level, within the two-level limit.
  - The `for` plus `expect` bodies would exceed the print width on one line, so the wrapped form is what Prettier would produce.
  - The comment at lines 87-88 matches the pinned positions: 5 to 10, all past P's last child at 2.

**Consider A** (`tests/api/itemPlacement.spec.ts:7`). The header's first line is about 141 characters, against the roughly 120-character wrap used elsewhere in the file (line 87's comment wraps at about 118). Prettier doesn't reflow comments, so the check won't flag it. It is the only line in the file that long. Re-wrap it so "driven through the API alone" starts the second line, for example:
```
// The placement an item move or create names (wiki positioning §2, wiki item-positioning §2.2, wiki item-positioning §3),
// driven through the API alone: its refusals, and where a new Attached child lands under a parent with no workphase.
```

**Consider B** (`tests/helpers/boardDragSurface.ts:109`). In "Holds the next answer to item `id`'s move, which reaches the server first", "which" could attach to either "answer" or "move". The move is what reaches the server first, and the answer is what is held. Optional rewording: "Holds the answer to item `id`'s next move; the move reaches the server first (`requestHarness.ts::holdNextWrite`)."

Reviewed trees: d49d50a2fb8025707e1390d628b449d0f43838aa to d8ab59969c917e37f04fb11ad66554776070f674.

**Disposition (QA Engineer):** both Considers taken, after the gate, comment-only. B's wording is used as given. A's example wrap still runs past 120 columns, so the header wraps after "§2.2," and each wiki pointer stays on one line. Prettier and check-docs are clean on the result.

### Test Reviewer, Phase 6, confirming pass, on trees `d49d50a2fb8025707e1390d628b449d0f43838aa` to `d8ab59969c917e37f04fb11ad66554776070f674`

Confirming pass, Epic 4 Story 3: tree `d49d50a2fb8025707e1390d628b449d0f43838aa` to tree `d8ab59969c917e37f04fb11ad66554776070f674` (HEAD `bdba972b`). Both gaps are closed and I found no regressions. For each test I read the case's Then before the test and judged from the patch, the current spec files and the catalog. I did not run anything.

**Gaps from the dissection**

**TC-2.57, Given "Free item X in project P": the test gap is closed.** In `tests/api/itemPlacement.spec.ts`, test "TC-2.57: an anchor with no position, outside the moved item's scope, is refused naming anchorId", the read-back of X before the move now includes `projectId: p.project.id`, next to `status: 'active'`, `parentId: null` and `isAttached: 0`. Two other parts of the Given were already pinned: X's workflow differs from E's (`r.workflow.id` is not `p.workflow.id`), and E is read back as `done`, in project R, with `position: null`. The Then is unchanged: a 400 whose error contains `anchorId`, and `readApiState` equal before and after.

**TC-3.6, Given "Free items and Q's attached children sit at higher positions": the test gap is closed.** In `tests/api/itemPlacement.spec.ts`, test "TC-3.6: a new Attached child of a parent with no workphase goes after its parent's last child, or first at 1", every pinned position is now read back: Q 5, F 6, Q1 7, Q2 8, P 9, P2 10. All are above the 2 of P's last child. Q1 and Q2 are read back as `{ parentId: q.id, isAttached: 1 }`. The assertions on the Then are unchanged: new children land at 3 under P and at 1 under the empty parent, checked on both the create's answer and a read-back.

**Regressions from the code-review changes**

None. None of the changes alters what an ID-bearing test asserts.

- **TC-2.56** (`tests/api/itemPlacement.spec.ts`, "TC-2.56: a move naming an anchor with no side is refused, with or without a workphase beside it"): A is now pinned at 5.0 and read back with `position: 5.0`. The Given says only "Free item A in the same workflow" and gives A no position, so the pin narrows the setup without contradicting the case. It also stops X and A from sharing position 2. The Then assertions are unchanged: each of the two moves is refused with a 400, X is still in W1 at 2.0, and the API state is unchanged.
- **ATT-1.26** (`tests/ui/stub-done-look.spec.ts`, its four titled variants): `boardDragSurface.ts::holdMoveOf(page, id)` sends exactly the call the test used to inline: `holdNextWrite(page, { method: 'PATCH', url: '**/api/items/${id}/move', outcome: 'succeed' })`. The holds are still set in the same order, C's reorder before P's status write. The title wording changed:
  - the loop values are now `'with P's answer first'` and `'in the saved order'`;
  - the template reads `let through ${order}`;
  - both places that compare `order` use the new strings (line 173 for the project name, line 224 for the order the answers are let through in);
  - no old string is left.

  The titles still start with `ATT-1.26:`, and the order the answers are let through in is the same as before.
- **ATT-1.27 and the other users of `releaseHeld`**: in `tests/helpers/boardDragSurface.ts`, `releaseHeld` now calls `holdMoveOf(page, id)` in place of the same `holdNextWrite` call. What it waits on and asserts is unchanged: `held.arrived()`, then `data-pending="true"` on the item's row.
- **DRAG-6.x** (`tests/ui/drag-preview-pending.spec.ts`): the local `holdMoveOf` was removed and the shared one imported. Its call is the same. The six uses (lines 119, 141, 161, 164, 193 and 210) pass the same ids as before. `holdNextWrite` is still imported for the `ANSWER` hold at line 41, which is unchanged.

The brief stated these changes as facts and did not argue for a verdict. I checked each claim against the patch and the current files myself.

**Disposition (QA Engineer):** nothing to do: both gaps are closed and nothing regressed.

### Code Reviewer, Phase 6, Nathan's three rulings (TREE-1.1's gaps, ATT-1.26 reduced), on trees `ad90bc77f37e02cd3d1f8ddb5f26003d4237d762` to `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979`

No findings.

The brief carried no reasons, only paths and trees, so there was nothing to flag there.

I read the patch, both spec files around the hunks, `tests/AGENTS.md`, `.claude/guides/code-comments.md` and `.claude/guides/comment-truth.md`. I also read the helpers the diff uses: `projectTreeDrag.ts::drawnProjectNames`, `projectTreeDrag.ts::expectProjectLine` and `boardDragSurface.ts::holdMoveOf` / `answerHeldMove`. I checked the test-plan catalog for TREE-1.1 and ATT-1.26.

**`tests/ui/project-tree-drag.spec.ts`**
- **TREE-1.1, first test:**
  - `expectProjectLine` checks the same two counts the removed lines did, plus the line crossing the ghost's top edge. The comment above it ("The line rides the ghost's top edge…") still holds.
  - The new "and drawn there" comment is borne out by the added `drawnProjectNames` poll and the existing `padding-left` assertion.
  - The imports of both helpers are present.
- **TREE-1.1, second test:**
  - The new comment ("the sidebar keeps it there after the answer") matches the code. `waitForResponse` is awaited and its status is checked to be 200, and `projectNames('B','A','C')` is asserted afterwards.
  - The `waitForResponse` call is set up before `release`.
  - The `moves` equality check is sound because the request event fires before the response.
  - Hand-rolling `waitForResponse` fits the repo. The same file already does it at line 462, as do several sibling specs.
- **Titles:** both start with `TREE-1.1:`, and the case exists in `docs/test-plans/project-tree/tree-1-gap-and-depth.md`.

**`tests/ui/stub-done-look.spec.ts`**
- **Comment above the loop (lines 158-160):**
  - It matches the code. The reorder body is asserted to carry `effectiveStatus: start`, and the answers are let through P first, then C.
  - Both Givens are now one loop with one title form.
- **Title:** it starts with `ATT-1.26:` and says "P’s let through first". That matches the loop, which releases `[statusWrite, p]` and then `[reorder, c]`.
- **Inline comment "P's answer, then C's older one":** it matches the loop order.
- **Stale references:** a search of `tests/` for "saved order", "answer first" and "whichever" found no remaining mention of the dropped order. The `const name` no longer mentions an order.
- **Rule checks:**
  - The code-comments rules (a) to (g) hold in the changed comments: no provenance and no history.
  - The old `order` variable and its second nested loop are gone, so no dead `order` reference is left.

Trees reviewed: `ad90bc77f37e02cd3d1f8ddb5f26003d4237d762` to `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979`.

**Disposition (QA Engineer):** nothing to do.

### Test Reviewer, Phase 6, Nathan's three rulings (TREE-1.1's gaps, ATT-1.26 reduced), first pass (dissect), on tree `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979` against `ad90bc77f37e02cd3d1f8ddb5f26003d4237d762`

Test Reviewer, first pass (dissect), tree `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979` against `ad90bc77f37e02cd3d1f8ddb5f26003d4237d762` (HEAD `bdba972b`), Epic 4 Story 3.

Neither case is fully proved yet. Each has a narrow test gap with a cheap fix. The changes in the patch are sound: TREE-1.1 lost nothing, and cutting ATT-1.26 to two surface runs is a fair "one gesture, matrix inside" split. But the internal tests that now carry the saved answer order don't assert all of that half of the Then.

Disclosure: the brief carried no reasons. But a search I ran for `ATT-1.26` returned matching lines from `docs/planning/epic-4-stories/story-3-item-ordering-and-placement.md` and `docs/planning/tech-debt-stories/hardening/drag-automation-hardening.md`. Those lines include Nathan's ruling to reduce ATT-1.26 to two runs, and the Hardening entry saying the saved order rests on the internal tests. I didn't use them. Every verdict below rests on the Then, the cited wiki sections, the tests and their helpers.

**Verdicts**

**TREE-1.1: test gap (two narrow items). The changed assertions lose no clause.**

What the changes do:
- `expectProjectLine` replaces the two count assertions in "TREE-1.1: the ghost shows the gap and depth, and a release saves exactly that placement". It keeps both counts and adds two screen checks (`tests/helpers/projectTreeDrag.ts`):
  - the line crosses the ghost's top edge;
  - the line's x matches the x of the ghost's own `X` name button.
- So "A line rides the ghost's top edge, starting where its name starts" is now asserted by painted position, and "X's own row is that ghost" more directly.
- The new `drawnProjectNames` poll for `['A','A1','A1a','X','B']` after the release proves "it is drawn … directly after A1a". The existing `padding-left` check proves it's drawn at depth 2.
- In "TREE-1.1: a release with no movement after the last row was crossed saves the gap the ghost shows", the move assertion changed. It used to poll for one move and check `moves[0]`. It now waits for the 200 answer and checks `moves` equals exactly `[{ parentId: null, anchorId: B, side: 'after' }]`. That is equal or stronger. It proves "the move names B as the anchor, with side after", and that the release writes once with no further movement ("neither writes nothing … nor requires another movement").

Clauses proved:
- **Ghost between A1a and B, at depth 2:** test 1, `ghostSlot` = `['A1a','B']` and `data-drag-ghost` '2'.
- **B slides down one row, A, A1 and A1a stay put:** test 1, painted y.
- **No extra row, no second X:** test 1, `dragHandles` count 5.
- **Line:** test 1, as above.
- **Saved as A1's child after A1a:** test 1, `parentId` and position read back from the API.
- **Saved order B, A, C with `A.parentId = null`:** test 2, the API read and the order after a reload.
- **Move body:** test 2, as above.

The gaps:
- **Test 1 doesn't assert its Given before its When** (workflow §5, check 3). It records the painted boxes of A, A1, A1a and B, but never asserts the tree as drawn: the order, X at the top level, X last. Fix: before the pickup, assert `drawnProjectNames` = `['A','A1','A1a','B','X']`, and `expectSavedProjectTree(request, ids, TREE_1)` or a drawn-depth check.
  - Test 2's new Given check proves the drawn order of A, B, C but not that they're top level, since `drawnProjectNames` doesn't read depth. `expectSavedProjectTree` with all three parents null closes that. Low weight.
- **Test 2, "The sidebar keeps B, A, C after the answer":** the `projectNames(...)` check runs the moment the browser receives the answer. That's before the client has necessarily folded it, and the optimistic B, A, C already passes. Suppose the fold redrew the old order while the stored order stayed right. The check could pass before the fold, and the reload redraws from the store, so nothing would catch it.
  - Can't tell whether the sidebar exposes a signal that the answer has been folded; nothing under `tests/` reads one. If it does, wait on it before the read. If it doesn't, re-read after a short quiet interval, as `requestHarness.ts::settledWrites` does (300 ms), at that cost.

**ATT-1.26: test gap (two items).** Tests:
- `tests/ui/stub-done-look.spec.ts`:
  - "ATT-1.26: P Active in Todo, its Stub C reordered after S and P then moved to Done, both answers held and P’s let through first: S then C with G under it, all drawn as done"
  - "ATT-1.26: P Done, its Stub C reordered after S and P then moved to In Progress, both answers held and P’s let through first: S then C with G under it, all drawn plain"
- `client/src/components/workflow/itemWriteReconciliation.test.ts`, describe "ATT-1.26: an older answer for a Stub can’t undo the look a later parent status write gives it" › "with P set from $from to $to, C’s answer carrying $carried".

What the surface runs prove, in both Givens:
- **Given:** P's status and workphase, C, S and G active and attached, G under C, C before S, P in its column, section rows C, G, S, and the starting look. All asserted before the When.
- **When:**
  - the reorder's placement is shown;
  - C's answer is 200 and carries `effectiveStatus` = the starting status ('active' or 'done', as each Given says);
  - C is pending;
  - P's write is saved second.
- **Then, P's answer first and C's second:** after each answer, P in Done or In Progress, the section reads S, C, G, G's parent is C, and S, C and G are done or plain by `data-done`. The final API read gives P's status and C after S.

The gaps:
- **Clauses now left to another carrier:** Given 1's "Applying the answers in their saved order ends the same" and the saved-order half of Given 2's "in either order". The internal test runs both orders for both Givens. It asserts P's `status`, `S, C` among P's attached children, and C, G and S drawn by status. It doesn't assert:
  - P's `workphaseId`, which is what "P ends Active, in a workphase column" (Given 2) and "in the Done column" (Given 1) come to at that layer;
  - G still under C.

  For the saved order, those clauses now have no carrier. Fix, in the internal test's loop:
  - `expect(end.items.find(i => i.id === 'P')!.workphaseId).toBe(to === 'done' ? null : 'todo')`
  - `expect(getAttachedChildrenFrom(end.items, 'C').map(i => i.id)).toEqual(['G'])`

  The internal file is an existing pointer on the Automation line, and it falls in the README's second approved category (the order a response is applied in), so it counts.
- **"C's answer leaves C and G drawn as done" (plain, in Given 2) is checked before the app shows that it applied C's answer.** `answerHeldMove` returns once the page receives the answer. By then the look and rows checks already match the optimistic end state, so they can pass before C's answer is folded. The `not.toHaveAttribute('data-pending')` wait comes after the loop, and nothing re-checks the look after it. So the regression the case exists for, C redrawn by the stale `effectiveStatus`, would be caught only if the fold beat the checks. Fix, at no runtime cost: inside the loop, right after `answerHeldMove`, wait for `itemRow(page, item.id)` to lose `data-pending` before the column, rows and look checks.

**Corrections after a red run**
None in the brief.

**Held-off cases**
None in the brief.

**Proposed mappings**
None. One note for the close: ATT-1.26's Automation line names only `client/src/components/workflow/itemWriteReconciliation.test.ts`. `tests/ui/stub-done-look.spec.ts` carries the ID but isn't listed. That line is the Reconciler's to update, from the coverage review.

**Cost verdicts**
- **TREE-1.1, test 1: Keep.** Signal: very precise expected values (exact y for B's slide, the line's x to 0.05 px, CSS pixel indents). The Then states that precision: B slides one row, and the line starts at the name's column, which tells the user the depth. These are positions relative to the rows around them, which is behavior, not look. The CSS pixel checks are pre-existing and cheap. Run times are needed to weigh runtime; I can't run tests.
- **TREE-1.1, test 2: Keep.** Signal: a very precise action, one pointer sample at 0.75 of the row pitch, then a release with no further movement. That precision is the Then's own When ("releases without moving again"), and only a surface test can show the release isn't one movement behind.
- **ATT-1.26, both remaining surface runs: Keep.**
  - Signals: complicated setup, two real drags including a pop-out across a tuned clock, two held answers, likely over 4 s on one worker.
  - What the drags buy: the board itself sends both writes, numbered at send, which is the When. The Sheet numbers its writes when the answer lands, so it wouldn't be equivalent.
  - What a failure tells that the module test can't: the end-to-end path through the board's write numbering and the Stub row's status reader.
  - The holds are let through in a fixed order, so nothing races.
  - The two cut runs differed only in answer order, with the same gesture and the same outcome. That's the reconciliation module's matrix, so the reduction is a sound "one gesture, and the matrix inside" form. It holds only once the internal test gains the two assertions above. Until then, P's workphase and G under C in the saved order are proved by nothing.

**Deferred**
None.

Files read: `docs/test-plans/project-tree/tree-1-gap-and-depth.md`, `docs/test-plans/item-attachment/att-1-free-attached-state.md`, `docs/wiki/project-tree/README.md` (§1, §2, §6), `tests/ui/project-tree-drag.spec.ts`, `tests/helpers/projectTreeDrag.ts`, `tests/pages/ProjectSidebarPage.ts`, `tests/helpers/seed.ts`, `tests/helpers/dragGesture.ts`, `tests/helpers/requestHarness.ts`, `tests/helpers/boardDragSurface.ts`, `tests/helpers/overflowTree.ts`, `client/src/components/workflow/itemWriteReconciliation.test.ts`, `client/src/test/itemFixture.ts`, and the patch at `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\s3p6-fix3.patch`. I didn't open the item-attachment, item-status, board-drag-interaction or hierarchy-placement wiki sections the two cases cite.

**Disposition (QA Engineer):** all taken, on tree `5884a3d0`.
- **TREE-1.1:** both tests assert their Given, saved (`expectSavedProjectTree`) and drawn, before pickup. The second records its writes with `watchWrites` and reads the sidebar's order after `settledWrites`' quiet interval, since the sidebar has no mark for a folded answer. That also pins the one write and its body.
- **ATT-1.26, the saved order's clauses:** the Coder added P's `workphaseId` and G under C to `itemWriteReconciliation.test.ts`'s loop, at my request, so the internal carrier asserts every clause in both orders.
- **ATT-1.26, the look before C's answer is applied:** the loop waits for the answered row's `data-pending` to clear before its checks.
- **Cost verdicts:** I recommend Keep for all three.

### Code Reviewer, Phase 6, the Test Reviewer's gaps, confirming pass, on trees `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979` to `5884a3d0b6d060dda2390687001e4ecb157dd1e9`

No findings. Reviewed tree `5884a3d0b6d060dda2390687001e4ecb157dd1e9` (diff from `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979`).

The brief carried no reasons, only the three changes and the Test Reviewer's gaps, so it was in form.

- **`tests/ui/project-tree-drag.spec.ts`, both TREE-1.1 tests**
  - `watchWrites`, `settledWrites`, `expectSavedProjectTree` and `drawnProjectNames` are all imported at lines 1-13. The old local request listener and `moves` array are gone from the second test. `page.on` and `moves` stay only in TREE-1.12, which the diff doesn't touch.
  - `tests/helpers/requestHarness.ts` and `tests/helpers/projectTreeDrag.ts` already hold these helpers, so the diff reuses them and adds nothing duplicate, as `tests/AGENTS.md` asks.
  - The new comment says the move is saved "in one write", and the assertion is a one-element array. It says the sidebar has no mark for a folded answer and its order is read after the writes go quiet. The code does that: `settledWrites` first, then `projectNames`. The comment matches the code.
  - The first test's title says the ghost shows the gap and depth and a release saves that placement. The new Given assertions at lines 44 and 46 don't contradict it.
  - The second test's title still matches its assertions.
- **`tests/ui/stub-done-look.spec.ts`, ATT-1.26 (line 229-230)**
  - The new comment says the row's pending mark clears once the board has applied the answer. It matches the `data-pending` contract in `client/src/components/workflow/AGENTS.md`, which says the mark is present while the write is in flight. Line 210 asserts the mark is `'true'` while the answer is held.
  - Line 236 repeats the not-pending check for `p` and `c` after the loop. That is redundant and breaks no rule.
  - The title is unchanged and still accurate.
- **`client/src/components/workflow/itemWriteReconciliation.test.ts`, ATT-1.26**
  - The new comment is on the `P` assertion: "Done, P is in the Done column with no workphase; Active, it's in `todo`'s column". It matches the `workphaseId` values the test builds (`null`, or `'todo'`). The test checks them in both answer orders.
  - The `C` → `['G']` assertion matches the `tree()` fixture. The describe-block comment (P holds C then S with G under C, write 1 reorders, write 2 sets status) and the `it.each` title still hold. Both orders are looped.
  - The test uses the item fixture helper, so it breaks no `client/src/AGENTS.md` test rule.

**Disposition (QA Engineer):** nothing to do. The pending check after the loop stays: it reads both rows at the end, and it costs nothing.

### Test Reviewer, Phase 6, the Test Reviewer's gaps, confirming pass, on trees `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979` to `5884a3d0b6d060dda2390687001e4ecb157dd1e9`

Confirming pass, Epic 4 Story 3, tree `ad140acf1e539207f2f94f32f0a5d2cb3d3f4979` to tree `5884a3d0b6d060dda2390687001e4ecb157dd1e9` (HEAD `bdba972b`). All five gaps are closed. I found no regressions. I judged from the patch, the catalog's Thens and the helpers each test observes through. The brief gave no reasons for the changes, only what was done and the run counts.

**Gap 1. Closed.** TREE-1.1, first clause's Given ("the tree": top-level A, B, X in that order, A1 under A, A1a under A1). In `tests/ui/project-tree-drag.spec.ts`, "TREE-1.1: the ghost shows the gap and depth, and a release saves exactly that placement", `expectSavedProjectTree(request, ids, TREE_1)` now runs before pickup. The helper (`tests/helpers/projectTreeDrag.ts`) checks the full id set, each project's saved parent, and rising positions within each parent. So it asserts both the parent links and the sibling order A, B, X. `drawnProjectNames` polled to `['A','A1','A1a','B','X']` asserts what is drawn. Neither filters to an expected list, so an extra row would fail.

**Gap 2. Closed.** TREE-1.1, second clause's Given ("three top-level leaves A, B, C"). In the same file, "TREE-1.1: a release with no movement after the last row was crossed saves the gap the ghost shows", `expectSavedProjectTree(request, ids, leaves)` asserts that all three parents are null and that A, B, C are saved in that order. The drawn order was already asserted.

**Gap 3. Closed.** TREE-1.1, second clause, "The sidebar keeps B, A, C after the answer". Same test. After the 200 answer, `settledWrites` waits its 300 ms quiet interval, then asserts the recorded writes are exactly one `PATCH …/projects/{A}/move` with body `{ parentId: null, anchorId: B, side: 'after' }`. Only then does it read the sidebar order (`projectNames('B','A','C')`, which reads DOM order). This also proves "the move names B as the anchor, with side after" and "neither writes nothing … nor requires another movement". `watchWrites` records every non-GET request, so it is stricter than the PATCH-only listener it replaces. One caveat, which doesn't block the verdict: "after the answer" here rests on a timed interval rather than a page state. The brief says the sidebar has no folded-answer mark, so this is the best signal available. The reload check that follows still pins the stored order.

**Gap 4. Closed.** ATT-1.26, the saved order's clauses ("P is in the Done column" / "ends Active, in a workphase column", "S then C in its list, with G under C"). In `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.26: an older answer for a Stub can't undo the look a later parent status write gives it" › "with P set from $from to $to, C's answer carrying $carried". For both answer orders, both cases now assert:
- P's `status` with its `workphaseId`: `null` for done, `'todo'` for active. That is the data that puts P in the Done list or in a workphase column.
- `getAttachedChildrenFrom(end.items, 'P')` = `['S','C']`.
- `getAttachedChildrenFrom(end.items, 'C')` = `['G']`.

With the drawn-status check already there, every clause of both Givens is asserted.

**Gap 5. Closed.** ATT-1.26, the look checked once C's older answer has been applied. In `tests/ui/stub-done-look.spec.ts`, "ATT-1.26: P … its Stub C reordered after S and P then moved to …, both answers held and P's let through first: …". Right after `answerHeldMove`, the loop now waits for the answered row's `data-pending` to clear before checking the column, the rows and the look. For C's iteration this wait is real, for two reasons:
- C's row is asserted `data-pending="true"` after the reorder's release.
- After P's answer, the check that the rows read S, C, G still passes. C is drawn after S before its answer only while its pending placement holds.

So the checks that follow run on the state after C's answer is applied. A minor note, not a gap: P's row is never asserted pending before its own answer. On P's iteration the wait could pass at once, and those checks could read P's preview, which already draws P in the end column with the end look. The case's clauses are about the end state, and the client test covers both orders, so the verdict stands. Asserting `data-pending="true"` before each `answerHeldMove`, as `boardDragSurface.ts::releaseHeld` does, would make the wait non-vacuous on both iterations.

**Regressions:** none. The patch touches only the five changes above. The rest of each test is unchanged.

**Disposition (QA Engineer):** the note taken, on tree `647dd980`: the loop asserts the answered row pending before each `answerHeldMove`. TREE-1.1's timed interval stays, as the reviewer allows, since the sidebar shows no folded answer.

### Code Reviewer, Phase 6, ATT-1.26's pending assertion, confirming pass, on trees `5884a3d0b6d060dda2390687001e4ecb157dd1e9` to `647dd980bfa3dbb885fb792d7ad25208aac2897a`

No findings. Reviewed trees 5884a3d0b6d060dda2390687001e4ecb157dd1e9 to 647dd980bfa3dbb885fb792d7ad25208aac2897a.

The new assertion is at `c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts:228`. It checks that the answered row is pending before `answerHeldMove` lets its answer through.

- **Truth:** At that point both the reorder for C and the status write for P are held. C's pending mark is already asserted at line 210. P's mark comes from its own held write, which `statusWrite.arrived()` confirmed at line 220. In the second pass C is still held, so the assertion holds there too.
- **Comments:** The comment at line 230 ("The row's pending mark clears once the board has applied this answer") still matches the code after it. The header comment at lines 158-160 and the test title make no claim the line contradicts.
- **Rules:** It uses the `data-pending` convention that `releaseHeld` in `tests/helpers/boardDragSurface.ts:141` and the other specs use. It adds no hand-rolled drag or helper duplicate, so `tests/AGENTS.md` is not touched.

The brief carried no reasons for the change.

**Disposition (QA Engineer):** nothing to do.

### Test Reviewer, Phase 6, ATT-1.26's pending assertion, confirming pass, on trees `5884a3d0b6d060dda2390687001e4ecb157dd1e9` to `647dd980bfa3dbb885fb792d7ad25208aac2897a`

Confirming pass, Epic 4 Story 3, tree `5884a3d0b6d060dda2390687001e4ecb157dd1e9` to tree `647dd980bfa3dbb885fb792d7ad25208aac2897a` (HEAD `bdba972b`). This covers ATT-1.26 in `docs/test-plans/item-attachment/att-1-free-attached-state.md` and both of its tests in `tests/ui/stub-done-look.spec.ts`: "ATT-1.26: P Active in Todo, its Stub C reordered after S and P then moved to Done, …" and "ATT-1.26: P Done, its Stub C reordered after S and P then moved to In Progress, …".

**Note from the pass on `5884a3d0` (raised as a note, not a gap): resolved.** In the answer loop (line 228), the test now asserts `data-pending="true"` on the row before each `answerHeldMove`, then asserts the mark has gone (line 231). The pending assertion runs while that row's answer is still held, so it can't pass on an answer that has already arrived. On P's iteration, the wait for the mark to clear now has to follow a real change from pending to cleared, and can no longer pass at once. That means the later checks on P's iteration (P in the end column, the order S then C then G, G under C, the done look) run after P's answer has been applied, which is the order the Then sets ("P's answer is applied first and C's older answer second"). On C's iteration, the same line now also asserts that C is still pending after P's answer was applied. Line 210 checked this only before P's write was sent. This matches wiki board-drag-interaction §10: a row's pending mark clears only on that row's own answer, and answers for different items are sequenced.

**Regressions: none.** The patch adds one line. The row locator is `itemRow(page, id)`, the same one line 210 and line 231 already use after release, when no drag overlay is on the page. Nothing else in the test changed, and the done-look and order assertions for each Given are as they were.

**Disposition (QA Engineer):** nothing to do.

### Code Reviewer, Phase 7, TC-2.44's test deleted, on tree `a504456a75b631e45c8372cbb1e5a46223f260be` against HEAD `b0a92ec4`

No findings. Tree reviewed: a504456a75b631e45c8372cbb1e5a46223f260be against b0a92ec4. The brief carried no reasons for the change.

Checked:
- **Imports:** The remaining ATT-12.4 test in `c:\Users\natha\Dev\KanbanApp\tests\api\itemUnreadFields.spec.ts` uses every import that is left. `API`, `resetAndSeedDb`, `seedApiWriteScenario`, `deleteItem`, `fetchItem`, `moveItem` and `updateItem` are all still called. The two removed imports, `readApiState` and `pinItemPosition`, are not left behind as dead exports. `readApiState` is used in `apiRequestReferences.spec.ts`, `apiRequestValidation.spec.ts` and `itemPlacement.spec.ts`. `pinItemPosition` is used in `attachedChildren.spec.ts`, `itemPlacement.spec.ts` and `itemReparenting.spec.ts`. It is also named in `.claude/guides/testing-strategy.md:128`, which is still correct.
- **Header and comments:** The file has no header or comment that the deletion makes stale. Nothing in it refers to the deleted test.
- **References to `TC-2.44` in `tests/`:** There are none left.
- **References to `TC-2.44` in `docs/test-plans/`:** There are none left. `att-12-api-requests-and-owners.md` points at this spec only for ATT-12.4, and that is still accurate.
- **References to `TC-2.44` in the story plan:** The only mentions are in `docs/planning/epic-4-stories/story-3-item-ordering-and-placement.md`.
  - Lines 32-33, 135, 178, 272, 455, 968, 971 and 1045 are planning or history records. Line 178 says the QA Engineer deletes this test. Line 1045 already says it was deleted, and names TC-2.55's server test in `items.placement.test.ts` as the replacement.
  - Line 455 ("TC-2.44 … No change") is a Phase 6 record. It isn't a living doc and needs no edit.
- **Test-plan ID rule:** The remaining title still starts with `ATT-12.4:`, as the root `AGENTS.md` requires.

Consider (not a defect): `docs/audits/code-quality-audit-epic-4-story-3.md:158` cites `itemUnreadFields.spec.ts:94-97`. That is the content-type assertion in the deleted test, so the citation is now stale. The audit is transient and the diff doesn't touch it. Nathan can decide whether it needs a note when that audit is triaged.

**Disposition (QA Engineer):** the Consider goes to Nathan. The audit isn't mine to edit. Its finding #21 still stands at its other six sites, and only the `itemUnreadFields.spec.ts:94-97` site is gone.

### Code Reviewer, Phase 7, fix batch 7.5's test changes, on tree `b29faa25f9d0ebf9dfafc2a1d710de676be7a9c5` against HEAD `e86eb4b4`

Review of the uncommitted `tests/` diff (working tree `b29faa25` against HEAD `e86eb4b4`; nine files). I read the diff, the changed files, `tests/AGENTS.md`, `code-comments.md`, `comment-truth.md`, `code-readability.md` and `deferral.md`. The brief carried no reasons for the change. Nothing here blocks the commit. I found 1 Fix and 3 Considers.

**Fix**

1. `C:\Users\natha\Dev\KanbanApp\tests\helpers\apiSurfaceState.ts`, the new `expectRefusal` comment (lines ~207-208). Rule: `comment-truth.md`, a statement the code doesn't bear out.
   - The comment says the helper "prints the body when it doesn't" (answer with the status and a JSON body whose `error` is a non-empty string).
   - The code only prints the body on a status mismatch: `expect(response.status(), await response.text())`. A missing JSON content-type or an empty `error` fails without the body.
   - Fix: reword to "prints the body when the status differs".

**Consider**

2. `C:\Users\natha\Dev\KanbanApp\tests\ui\drag-7-hierarchy-modal.spec.ts`, the new `// Skipped:` comment (lines ~1025-1027). Rules: `deferral.md` "Skipping a test", and `code-comments.md` (d) on forward references.
   - "It comes back once the cause is found" is a forward reference. The guide wants the comment to state the test's state only, so drop that sentence.
   - "fails intermittently at five workers, once in ten runs alone" mixes two conditions: five workers, and run alone. Say which condition each observation belongs to. For example: "failed at five workers; run alone, it failed once in ten runs".
   - The comment names no plan, batch or date, and the case ID is in the title, as the guide asks. The guide also requires the hardening story to name the case by ID with the skip's state. The `drag-automation-hardening.md` entries for DRAG-7.10 may already do that, but I didn't read them in full, and the docs are out of this review. Confirm the entry's wording matches this comment.

3. `C:\Users\natha\Dev\KanbanApp\tests\helpers\dragGesture.ts` (lines ~439-441). The new comment is accurate against `NO_POP`, `POP_OUT_ONLY`, `SUSTAINED` and `CARD_ZOOM`. It has no blank line before the `NO_POP` comment, so the two read as one block. The general statement about every preset that doesn't zoom into a Card therefore reads as `NO_POP`'s own header.
   - Either hang it on `NEVER_MS` or on a section break above the presets, or keep it but start `NO_POP`'s comment after a blank line.
   - Separately, "as `NO_POP` keeps the pop clocks" is a loose phrase, since `NO_POP` also sets `cardPopInDelayMs` itself. Optional.

4. `C:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts` (~line 692), for DRAG-3.38. Swapping in `expectOneZone` adds an assertion: no `[data-carve-divider]` in the empty Backlog region. That is the DRAG-3.33 contract, and the helper's comment cites it. The test's other checks (zone count and height) are unchanged. This is outside my scope as a rule, but it tightens DRAG-3.38 slightly beyond a pure refactor, so run it once to confirm it passes. The `(DRAG-3.33)` cite in the `expectOneZone` comment is fine for a helper both cases use.

**Checked, no finding**
- The extracted helpers (`expectRefusal`, `seedPositionedItems`, `awaitClockPast`, `expectOneZone`) exist and are exported where the specs import them. Each replaces a local copy or hand-rolled setup, as `tests/AGENTS.md` asks.
- No stale local `after`, `expectRefusal` or `APIResponse` remnants; unused-import problems are left to the check. `pinItemPosition` and `seedItem` are still used in `itemPlacement.spec.ts`, and `APIResponse` is still used in `apiRequestValidation.spec.ts`.
- The `apiSurfaceState.ts` module header was updated to match the new export.
- The `boardDragScenario.ts` removal of the `cardPopInDelayMs` paragraph leaves nothing stale. That file has no remaining reference to it, and the rationale moved to `dragGesture.ts`.
- The `stub-done-look.spec.ts` Given-comment and its `parent.id` assertion match the seeding code. The helper header is consistent.
- `itemPlacement.spec.ts`: `refusedMove` no longer prints the request data in its failure message, only the response text. This is not a rule issue.

Trees reviewed: working tree `b29faa25` against `e86eb4b4`, `tests/` only.

**Disposition (QA Engineer):**
- **The Fix** (`expectRefusal`'s comment): applied. It now says the body is printed when the status differs.
- **Consider 2** (DRAG-7.10's `// Skipped:` comment): applied. "It comes back once the cause is found" is dropped, and the comment says which run each observation came from. Both were at five workers, as Drag Automation Hardening's 4g entry has them, and that entry names the case by ID with the same state.
- **Consider 3** (the Card-zoom paragraph): applied. It now sits on `NEVER_MS`'s comment, not above `NO_POP`. Every preset that doesn't zoom sets `cardPopInDelayMs: NEVER_MS`, directly or by spread.
- **Consider 4** (DRAG-3.38's no-divider check): no change. The run of the changed specs had already passed it, and the Test Reviewer dissected the test.

### Code Reviewer, Phase 7, fix batch 7.5, confirming pass, on trees `b29faa25f9d0ebf9dfafc2a1d710de676be7a9c5` to `381b384848edcc1f3b1da1981bb7f7b75e93eebb`

Confirming pass on the `tests/` diff: all four earlier findings are resolved, and the fixes introduce nothing new that needs a fix.

1. **Fix, `apiSurfaceState.ts::expectRefusal` comment: resolved.** It now says it "Prints the body when the status differs". That matches `expect(response.status(), await response.text())`.

2. **Consider, DRAG-7.10 `// Skipped:` comment: resolved.**
   - "It comes back once the cause is found" is gone. The comment now only states the test's state, which is what `deferral.md` asks for.
   - It names no plan, batch or date.
   - One small point: "Run alone, it failed once in ten runs" doesn't say it was also at five workers, while you say both observations were. It reads fine, so this is optional.

3. **Consider, Card-zoom paragraph in `dragGesture.ts`: resolved.** It now sits on `NEVER_MS` and no longer reads as `NO_POP`'s own header. Its claim holds against the code. `NO_POP`, `POP_OUT_ONLY` and `SUSTAINED` each set `cardPopInDelayMs: NEVER_MS`, and the `_NO_SNAP` variants inherit it by spread. `CARD_ZOOM` is the only preset that zooms, and it overrides the cue.

4. **Consider, the no-divider check in DRAG-3.38: resolved.** Your run showed 90 of 90 passing. I did not open `tests/output/qa-s3-75-specs.json` myself.

Nothing else in the fixes needs a fix. The reviewed tree is still the uncommitted `tests/` diff against `e86eb4b4`.

**Disposition (QA Engineer):** the optional point is left as it is: the comment's first sentence, "fails intermittently at five workers", covers both observations. Nothing else to do.

### Test Reviewer, Phase 7, fix batch 7.5, DRAG-3.38 and DRAG-3.44, first pass (dissect), on tree `b29faa25f9d0ebf9dfafc2a1d710de676be7a9c5`

**Test Reviewer: Epic 4 Story 3, fix batch 7.5 (the E2E helpers), tree `b29faa25`. Depth: dissect, first pass in this scope.**

Order read: the DRAG-3.38 and DRAG-3.44 Thens in `docs/test-plans/board-drag-interaction/drag-3-card-column-bands.md`, then TC-7.24 and DRAG-3.33 where the Thens point to them. Then the cited wiki sections: board-drag-interaction §5 and §5a, item-positioning §7.1 and §7.5, item-attachment §12, item-status §5. Then the tests, then the helpers they observe through (`tests/helpers/boardDragScenario.ts`, `tests/helpers/boardDragSurface.ts`). I read no app source. The brief gave no reasons for the changes. It named the audit finding as a source, and I judged each change from its before-and-after and the Then alone.

#### DRAG-3.38: Proves the case (tree `b29faa25`)

Carriers, all in `tests/ui/drag-backlog-list.spec.ts`:
- **(a)** "DRAG-3.38: a Done Card with no position, released in the empty Backlog list, sends the same status-only request and lands by the append fallback". This is the changed test.
- **(m)** "DRAG-3.33, DRAG-3.38: an empty Backlog list's one-zone height equals the carried Card and a release at {0.03, 0.5, 0.97} writes only its status". Three tests, unchanged, taken in as the case's other carriers.

**Given:**
- The Backlog column holds no items: (m) and (a) both check `titlesIn(column(page, 'Backlog'))` is `[]`.
- X is a Free Card, Active in a workphase column at position `p`: (m) checks X is a Card in Todo on the board, and reads `p` from the API before the drag (`before.position`). Because a status-only write gives a positionless item the append fallback, the after-check `position: before.position` could not pass with `p` null. So `p` being a held position needs no separate check.
- D is a Free Done Card with no position: (a) checks `status: 'done', position: null` through the API and that D is a Card in the Done column. (a) also checks X Active in Todo at 6, which is the "true last" item TC-7.24's append fallback counts from.

All checks come before the pickup.

**Then, clause by clause:**
1. "When X at Board layer is released anywhere in the Backlog column": (m) waits for Board layer with `awaitPoppedOut` and releases at 3%, 50% and 97% of the column's one zone.
2. "The request is `status: backlog`, with no `anchorId` and no workphase": (m) `expectOneMove(..., x.id, { status: 'backlog' })`. That is an exact match on the one recorded PATCH body, so neither key can be present.
3. "After the response X is Backlog, with `X.position` exactly `p`": (m) `fetchItem` matches `status: 'backlog', workphaseId: null, position: before.position`.
4. "When D is released the same way, the request is the same": (a) the same `expectOneMove(..., d.id, { status: 'backlog' })`.
5. "D takes the append fallback (TC-7.24)": (a) `position: 7`, which is TC-7.24's own value, one past X at 6.
6. "The column has one zone, `h` tall": (a) and (m) `expectOneZone(region, h)`, with `h` read from the carried copy's painted box (`dragBoxOf(dragOverlay(page))`). That is shortCard's height at Board layer, per wiki §5a. It is not a pinned number.
7. "labeled 'Move to Backlog'": (a) `toHaveText('Move to Backlog')` on the single zone.

**The change, before and after:**
- Before: an inline zone count of 1, then the label, then the zone's height equal to `h`.
- After: `expectOneZone`, which checks no `[data-carve-divider]`, a zone count of 1 and the zone's height equal to `h`, then the label.
- Every clause asserted before is still asserted, with the same expected values. The no-divider check is extra. It is the empty-region shape the Then gets by its reference to DRAG-3.33 and that wiki §5 states, so it is no case gap.
- The helper reads the rendered carve-outs, as its file's header says. **No regression.**

No test gap, case gap or rule gap.

#### DRAG-3.44: Proves the case (tree `b29faa25`)

Carriers, all in `tests/ui/stub-done-look.spec.ts`, sharing `seedCarriedStubs`:
- **(S)** "DRAG-3.44: S, own status active, carried out of Done Card P's section, through the Done list and Board into Active Card A's section, …"
- **(T)** "DRAG-3.44: T, own status done, carried out of Done Card P's section, …"
- **(V)** "DRAG-3.44: V, own status active, carried out of Active Card A's section into Done Card P's, …"

**Given (`seedCarriedStubs`), checked before each pickup:**
- P is done with no workphase, and is a Card in the Done column.
- A is active in Todo, and is a Card in Todo.
- S, T and V are each read back through the API with `isAttached: 1` and their own status (`active`, `done`, `active`).
- Each Stub's `parentId` is checked against P's id for S and T, and against A's id for V. This is the change.
- On the board, P's section draws S and T as done and A's section draws V plain (`expectDoneLook`).

**The change, before and after:**
- Before: `parentId: row.parentId`. That compared each Stub's stored parent with the create response's own `parentId`, a value the test got back from its own write, so it could not catch a Stub filed under the wrong Card.
- After: `parentId: parent.id`, with P for S and T and A for V. This now asserts the Given's "Card P … with attached Stubs S … and T" and "Card A … with attached Stub V" against the intended parents.
- The Given is stronger. Nothing else in the three tests changed. **No regression.**

**Then, clause by clause.** Each step uses `expectCopies`. It checks the carried copy's `data-drag-overlay-form`, that the ghost is drawn once and inside the named scope, whether the ghost is a Card, and the ghost's height against `STUB_ROW_HEIGHT_PX` or `SHORT_CARD_HEIGHT_PX`, both read from `client/src/components/cardMetrics`. It reads the done look from the app's `data-done` attribute, on the ghost and on the carried copy alike.
1. "When S is picked up, its ghost and carried copy, both Stub rows in P's section, are drawn as done": (S) `expectCopies(stub, itemRow(P), 'stub', true)` after `pickUpStub`.
2. "When S pops out to the Done column, both copies are shortCard, and draw no done look": (S), after the drag context reads the Done region, `expectCopies(stub, column('Done'), 'short-card', false)`.
3. "When S then pops out to Board, pops into A's column and zooms into A, both copies are Stub rows again, and neither is drawn as done": (S) waits for the Board context (`null`), then `zoomInto(A, todoKey)` (pop into Todo, the drop line on A, the Descendants context of A), then `expectCopies(stub, itemRow(A), 'stub', false)`.
4. "When T is carried into A's section the same way, both its copies are drawn as done there": (T), the same journey ending `expectCopies(T, itemRow(A), 'stub', true)`.
5. "When V is carried from A's section into P's, both its copies have no done look in A's section, and both are drawn as done from the zoom into P": (V) `expectCopies(V, itemRow(A), 'stub', false)` at pickup, then the Todo context, the Board context, `zoomInto(P, statusRegionKey('done'))` and `expectCopies(V, itemRow(P), 'stub', true)`.
6. "At every point the ghost and the carried copy are drawn alike": every `expectCopies` call asserts the same form and the same `done` on both copies.

"The done look itself is open": the tests read the attribute, not the look. That fits the Then.

No test gap, case gap or rule gap.

#### Corrections after a red run
None in the brief.

#### Held-off cases
None.

#### Proposed mappings
None.

#### Cost verdicts
- **DRAG-3.44 (S) and (T): Keep.**
  - Signals: 4.74 s and 4.64 s on one worker (over about 4 s), and each waits out more than two of the app's clocks in a row (the pop-out from P's section, the pop-out from the Done list, the pop-in to Todo, the zoom's dwell and its cue).
  - What each wait buys: the waits are the Then's own path. Each clock buys the layer switch that clauses 2 to 4 are judged at: the shortCard copies in the Done list, then Stub rows again in A's section.
  - Cheaper layer: a client unit test of effective status would prove which status reads Done. It would not prove that both drag copies switch form together and match at each layer, which is what the case asserts. A failure here would tell you something a cheaper test wouldn't.
  - Precision: in the Then, not only in the test. The clocks are already tuned short (350 ms), and the run times didn't move with this batch.
- **DRAG-3.44 (V): Keep.** 3.84 s, but it shows the same chain of more than two clocks (two pop-outs, the pop-in, the zoom's dwell and cue), for clause 5's switch from A's section to P's. Same reasoning as (S) and (T).
- **DRAG-3.38 (a) and (m): Keep.**
  - Signal: an exact expectation (the zone height `h`, position `p`, position 7).
  - Precision: in the Then and in TC-7.24, which it points to. `h` is read from the carried copy, not pinned.
  - Cost: about 2.1 to 2.2 s, one pop clock, no held response and no narrow band.

#### Deferred
None.

Files: `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts`, `c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts`, `c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragScenario.ts`, `c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragSurface.ts`, `c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-3-card-column-bands.md`

**Disposition (QA Engineer):** nothing to do. Both cases are proved, with no regression, and every cost verdict is Keep. Neither test changed after `b29faa25`: the confirming pass's fixes were comments in other files.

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
- **2026-12-14 — Triage's Phase 3 to 5 items ruled (Nathan),** before the handoff: the two inline appends dropped, and Phase 4's and Phase 5's implementation choices left as shipped. The rulings are on the items. Approach's Phase 5 line names `projectNeighborRefusal`'s new name. Root `AGENTS.md`'s Positioning and "One hierarchy-write primitive" bullets now name a side alone and a create's placement (the Architect).
- **2026-12-14 — The QA Engineer's three Phase 6 questions ruled (Nathan),** on the Results' items: TREE-1.1's gaps closed in this phase, TC-2.44's test deleted at close with its case (Phase 7 now names it), and ATT-1.26 reduced to two runs, with restoring the other two an entry in Drag Automation Hardening.
- **2026-12-16 — The handoff applied to the test plans (the Test Planner),** after the PO took the markers off.
  - **`Planned` → `Open`:** all 25 of Scope's Planned cases. Each passage they come from is now live. TC-2.55 also cites api-standards §2.2, still marked, but its Then follows from item-positioning §2.2's `null` bullet, which is live.
  - **Deleted:** TC-2.44, TREE-6.2, 6.3, 6.5, 6.6, 6.7 and 6.8, as Scope lists. The two links to them now point to their successors: STAT-3's to TC-2.55, and TREE-7.2's to TREE-6.9. TC-2.44's Playwright test is still there for the QA Engineer to delete (Phase 7).
  - **Reworded for a side alone, with no Then changed:** live cases that said "no anchor" or "no neighbor" where they mean no placement, as the wiki's own lines now say. These are TC-2.7, 2.19, 2.20, 2.21, 2.24, 2.31 and 2.36; TC-3.4 and 3.6; TC-6.17; TC-7.14, 7.19 and 7.21; ATT-3.1, 3.10 and 7.8; TREE-4.5; and TREE-7.2. ATT-3.10's and ATT-7.8's titles now say "with no placement" instead of "unless it carries an anchor": their tests check the anchor's case, not a side alone's.
  - **TC-2.34's last lines corrected:** they said a move into another workphase that leaves the anchor out appends ([TC-2.31](../../test-plans/item-positioning/part-2-anchor-resolution.md)). That move keeps the position (TC-2.24), so they say that now. The Then is unchanged.
  - **Left as they are:** the board's cases (DRAG-3, 4 and 5) that say "no anchor", for the same reason the PO left board-drag-interaction §5's lines: the board never sends a side alone.
- **2026-12-16 — Before the audit's triage (the Architect).** Status names the coverage review as next: the audit ran before it (the audit's "Run order"). The Test Reviewer's two catalog items from Phase 6's Results are now in Triage, which they hadn't reached. The roadmap's Story 5 entry names symbols, not the `itemHierarchy.ts` and `itemCreate.ts` lines Story 3 moved, for Story 2's #28, #31 and #33 (the audit's "For other roles").
- **2026-12-17 — Phase 7's triage ruled (Nathan).**
  - **The ruling:** the Architect ranked by what fixing now is worth: the audit's findings, the coverage review's, and Triage's four open items. Nathan ruled them together. He also took back five deferred items that fit a batch at little cost.
  - **Where the rulings are:** on Triage's items. The QA Engineer's two questions from the close are ruled in Results.
  - **What changed with it:**
    - Phase 7 holds fix batches 7.1–7.5, and Status names them as next.
    - Two sentences of Phase 5's ruling, which had moved to the end of TC-5.18's item, are back in place.
    - Story 5's roadmap entry, the roadmap's close and Drag Automation Hardening now name what's routed or deferred to them.
    - DRAG-7.10's skip comment, which Drag Automation Hardening had held since Story 1's coverage review, comes back into batch 7.5.
- **2026-12-18 — The batches' two Triage items ruled (Nathan).** TREE-6.16's anchor-with-no-side rows are deferred to API Test Hardening, which names them. `PlacementInput` stays as built. The full suite ran green, the audit's Close-out table is filled, and the story moved to the archive.

## Open questions

## Triage

- **For the PO: which fields the message for a move that names nothing gives for a placement** (the Test Planner, Phase 2). Wiki item-positioning §2.2 has the message name the five things a move can name, and project-tree §6's Planned bullet has it name a parent and a placement. Neither says which field stands for a placement, now a `side` with or without an `anchorId`. **Ruled** (Nathan, 2026-12-14): the message names both `anchorId` and `side`. TC-2.55 and TREE-6.11 require it, each with a Beyond-the-wiki note. The PO writes it into the two passages, or rules that the wiki says enough. **Written in** (PO, 2026-12-16): item-positioning §2.2 and project-tree §6, with their markers. TC-2.55's and TREE-6.11's Beyond-the-wiki notes are gone (the Test Planner, 2026-12-16).
- **For Nathan: two more appends to a workflow's order stay inline** (the Coder, Phase 3, from `/code-review`). `itemHierarchy.ts::applyHierarchyRequest`'s Free branch appends a Backlog or Active item with `resolveAppendPosition` over `resultingScope`, on entering the order and on a same-workphase move with no anchor. In that branch the scope is the one `appendToWorkflowOrder(resulting.projectId, tx, reindexed, item.id)` builds. #32 named three sites and these weren't among them, so Phase 3 left them. **Level:** code. **Owner:** the Coder, in Phase 4 if Nathan wants it, since Phase 4 changes that function. **Dropped** (Nathan, 2026-12-14): left as shipped. The workflow order is already defined once, in `positionScopeFor`, which these two and `appendToWorkflowOrder` all use. Switching them would only change which layer two lines call, and in that function every placement, anchor or append, resolves against the same `scope()`.
- **For Nathan: Phase 4's implementation choices where the code says more than the wiki** (the Coder, Phase 4). Each ships as built unless Nathan rules otherwise.
  - **Where a create's placement is checked:** its two fields' types after `isAttached`'s, and whether it can place the new item at the end of `itemCreate.ts::resolveCreate`, after the flag, status and workphase settle the scope. `description` and `assigneeType` are type-checked after that, so a body with a bad anchor and a bad description gets the anchor's 400.
  - **The messages.** A placement refused for an item that ends in no order names the field it came by: `anchorId` when an anchor is named, as before, and `side` for a side alone ("side cannot place a Done item: …"). An anchor with no side keeps "side must be 'before' or 'after' when anchorId is given". A string side that's neither value gets "side must be 'before' or 'after'", and any other type the shared type message, "side must be a string or null". A mistyped `anchorId` now reads "anchorId must be a string or null", since `null` is taken. The move that names nothing names `side` as well as `anchorId`: "workphaseId, parentId, isAttached, status, and/or side (with or without anchorId) required".
  - **The contract.** The move's schema refuses an anchor with no side, as before. The create's doesn't: its fields are read one at a time, so the generated `ItemCreate` takes an anchor alone, and the route refuses it. The field's description says a side is required with an anchor.
  - **Ruled** (Nathan, 2026-12-14): all three left as shipped. The order between fields is the route's (wiki api-standards §7), each message names its field, and the create's contract states the anchor's side in a description, as it states `isAttached`'s parent.
- **For Nathan: Phase 5's implementation choices where the code says more than the wiki** (the Coder, Phase 5). Each ships as built unless Nathan rules otherwise.
  - **Where a project create's placement is checked:** last, after the name, the parent (its type and its row) and the description, so a body with a bad description and a bad anchor gets the description's 400.
  - **A project move's field order:** `parentId`, then `anchorId`, then `side`, as an item move reads them. The neighbor fields came first before, so a body with a mistyped parent and a mistyped anchor now gets the parent's 400.
  - **The messages.** A move that names nothing: "parentId and/or side (with or without anchorId) required". A `position`: "position is not accepted: name an anchorId and side to place the project instead". The anchor's four refusals keep their words, named for `anchorId`. A side and an anchor with no side take the item's messages, from the module they now share.
  - **A move that names only the current parent** keeps the position and still sets the project's `updatedAt`, as an edit that keeps the parent does.
  - **The sidebar's drawn move with no placement goes last,** whether or not the parent changes. The server keeps the place when it doesn't. The sidebar never sends that move: it names no anchor only for a parent with no other child. The drawn tree can't tell the two apart, since the nodes it reads already carry the move's parent.
  - **Ruled** (Nathan, 2026-12-14): all five left as shipped. The order between fields is the route's (wiki api-standards §7). The kept place's `updatedAt` matches an item move's and a project edit's, since D5 covers only the rows a reindex renumbers. The drawn move can't differ from the server's: the sidebar names no anchor only for a parent with no other child, so a move that keeps its parent there leaves the project as the only child.
- **For the Test Planner: TREE-1.12's "a move naming no parent"** (the Test Reviewer, through the QA Engineer, Phase 6; Results, "For Triage"). Under D3 a move that leaves `parentId` out keeps the parent, and `parentId: null` names the top level, so "naming no parent" reads both ways. The test pins `parentId: null`, which is what the sidebar sends for a top-level drop. **Level:** the test plan. **Options:** reword to "naming the top level (`parentId: null`) as its parent"; leave the parent open; or leave it. **Raiser's lean:** reword. **Ruled** (Nathan, 2026-12-17): reworded to "naming the top level (`parentId: null`) as its parent", by the Test Planner, before the docs commit. **Done** (the Test Planner, 2026-12-17): TREE-1.12's second release now reads "a move naming the top level (`parentId: null`) as its parent and `A` as the sibling it goes before". Its Then is otherwise unchanged and its status stays `Automated`, since the test already pins `parentId: null`.
- **For the Test Planner: ATT-12.10's `isTerminal` sentence** (the Test Reviewer, through the QA Engineer, Phase 6; Results, "For Triage"). It carries its own citation to STAT-1.4. Read as STAT-1.4's clause, nothing is missing. Read as ATT-12.10's own, no test asserts it. **Level:** the test plan. **Options:** confirm it's STAT-1.4's and leave it; make that plain in the wording; or add a test for it. **Raiser's lean:** none given; the reviewer reads it as STAT-1.4's. **Dropped** (Nathan, 2026-12-17): it's STAT-1.4's clause, which it cites, so ATT-12.10 is missing nothing.
- **For Nathan: two drag tests that failed once each under the full suite's load** (the QA Engineer, Phase 7, the close's full runs on tree `9dab61f7`). Neither file changed in this story. Each passed 10 of 10 alone on two workers, and its whole file passed three times over on one worker. The third full run was green.
  - **DRAG-2.17** (`tests/ui/drag-target-classification.spec.ts`, "DRAG-2.17: the attached branch stays absent while Free-linked descendants keep their tiers"), first full run, the `section` step: `zoomTarget` (`tests/helpers/dragTargetScenario.ts:206`) polled for the drop line on Q and found it on another row for 5 s. A likely cause, not confirmed (the run's snapshot was overwritten): the pointer reaches Q at line 539, which starts Q's zoom clock (`CARD_ZOOM`: 650 ms dwell, 350 ms pop-in). The column-pop wait and the `absent()` checks then run before the poll, so under load the zoom has moved the line into Q's region before the first sample.
  - **DRAG-4.30, DRAG-5.10** (`tests/ui/drag-descendants-placement.spec.ts`, "B10 own Stub returns to its pickup slot after a column excursion and writes nothing"), second full run: line 158 read P's painted rows as S2, S1, S2a once, where S1, S2, S2a was expected. The page's snapshot after the failure shows S1, S2, S2a in DOM order. The read is taken once, straight after the zoom's context arrives, not polled, so it can land while the rows are still sliding.
  - **Level:** tests. **Options:** a better wait in each, under the persona's rule (no durations): for DRAG-2.17, check the line on Q before the column-pop wait's checks, or reach Q fresh in `zoomTarget`; for DRAG-4.30, poll the painted order. Or log both in [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md) and leave them. **Raiser's lean:** the hardening log, since neither is this story's and each failed once in three full runs.
  - **Ruled** (Nathan, 2026-12-17):
    - **DRAG-4.30's read polls the painted order,** in fix batch 7.5. It's one line.
    - **DRAG-2.17 goes to Drag Automation Hardening,** whose Epic 4 Story 3 section names it. Its cause isn't confirmed, and the fix changes `zoomTarget`, which every DRAG-2 target test uses.
- **For Nathan: TC-5.18's test pins the order of the `reindexed` pairs** (the coverage review, tree `9dab61f7`, Test Quality Concerns). `server/tests/routes/items.placement.test.ts`, "TC-5.18: a side alone can trigger a reindex, and discloses it", compares the collection with `toEqual` on an ordered array. Wiki positioning §7 gives the collection's members and no order, so the expected value restates today's output. The test still proves the case. **Level:** tests (Vitest, the Coder's layer). **Options:** a check that ignores order, such as `expect.arrayContaining` with the length or the pairs sorted by id; or leave it. **Raiser's lean:** defer, as the workflow leans for a concern about a counted test. **Taken** (Nathan, 2026-12-17): in fix batch 7.1, beside TC-2.54's fix in the same file. **Done:** the test compares the pairs by length and `arrayContaining`, and the coverage review's confirming pass (tree `2fbdb22a`) found the concern resolved, with every pair still pinned.
- **For Nathan: the code quality audit's findings, and the coverage review's** (the Auditor, [`code-quality-audit-epic-4-story-3.md`](../../audits/code-quality-audit-epic-4-story-3.md); the coverage review, [`coverage-review-story-3-item-ordering-and-placement.md`](../../audits/coverage-review-story-3-item-ordering-and-placement.md)). The audit's required findings are #1–#24, and its Watch List is #25–#39. Its "For other roles" lists tests that may not prove their case, for the coverage review, which judged the ones in its range. The Architect ranked every finding by what fixing it now is worth, and Nathan ruled them together.
  - **How they were ranked:**
    - **Taken:** a comment or title that's wrong; a copy of a rule or helper this story wrote, or one whose copies already differ, when it's small; this story's own cases.
    - **Routed:** a copy that a later Epic 4 story rewrites anyway.
    - **Deferred:** a timing case or a test's strength in older code, to its area's hardening story.
    - **Dropped:** a Watch List item whose copies agree and that has no home. The next audit judges it again if the code grows.
  - **Ruled** (Nathan, 2026-12-17):
    - **Taken, in Phase 7's fix batches,** each naming its finding:
      - **The audit's findings:**
        - #1–#18, #20, #21, #23 and #24;
        - #19's `slot()` agreement, its first half;
        - from the Watch List, #30, #32–#35, and #37's copy of `seedPositionedItems` in `itemPlacement.spec.ts`.

        #21 is at six sites now. Its seventh, `itemUnreadFields.spec.ts:94-97`, went with TC-2.44's test.
      - **The coverage review's two gaps,** TC-2.54 and TREE-6.11 (Results, the close), and TC-5.18's order (the item above).
      - **From the audit's list for the coverage review:**
        - STAT-5.9's and TC-2.51's refusals, which check only the status;
        - DRAG-4.41/4.22's "the next pickup holds nothing" (`useBoardDnd.test.ts:372-399`);
        - TREE-4.12's anchor, already last (`hierarchy.test.ts:245-247`);
        - DRAG-3.44's Given (`stub-done-look.spec.ts:319`);
        - the item create's two missing corpus cases;
        - DRAG-7.10's skip, which has no `// Skipped:` comment.
      - **Found while ranking #33 (the Architect):** `items.test.ts:519`'s title names `anchorId` among what a move names, where a move names a placement.
    - **Routed to Story 5,** which rewrites the same code for `trackingMode` (the roadmap's entry names them):
      - #26, the workflow order rebuilt for each arriving descendant;
      - #29, "place by side, or else append" in the create and the project position;
      - #31, the two move parsers.
    - **Routed to the epic's close:** TREE-1.14, TREE-9.4 and DRAG-4.23 (the roadmap's "The close" names them). Their ID-bearing tests predate this story, and their cases are `Open`.
    - **Deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md),** whose Epic 4 Story 3 section names them:
      - #22, the drag helpers written out inline;
      - `drag-attach-placement.spec.ts:43-51`, which compares the parent's `updatedAt`;
      - DRAG-2.17's failure under load (the item above).
    - **Dropped:**
      - **#25:** no write produces a position of 0.
      - **#27 and #28:** rare timing on one machine, and each rolls back on the refusal.
      - **#19's harness merge, #36, #39, and the possible overlaps** in `useProjectDragReorder.test.ts` and `popSession.test.ts`: no story reworks these files.
      - **#37's other repeats, and #38:** the copies agree.
      - **The tests with no case ID** at `items.status.test.ts:187, 544, 750, 759`.
      - **Two of the coverage review's notes:**
        - The coverage report doesn't flag a test whose file an Automation line leaves out. The coverage review is that check, and it caught ATT-1.26's.
        - The Scope's cases restate the compatibility corpus's scenarios. That was reported, not judged.
- **For Nathan: TREE-6.16's anchor-with-no-side rows assert only the 400** (the Coder, fix batch 7.1, from `/code-review`).
  - **Where:** `server/tests/routes/projects.placement.test.ts`, "TREE-6.16". `{anchorId: A}` and `{parentId: P, anchorId: P1}` check the status and that nothing changed, not that the message names `side`. Any 400 for those bodies passes. The side-that's-neither rows below them do check the message.
  - **Level:** tests (Vitest, the Coder's layer).
  - **Options:** add a `/\bside\b/` check to the two rows, as batch 7.1 did for STAT-5.9 and TC-2.51; or leave it. The coverage review counted the test.
  - **Lean:** leave it, as the workflow leans for a concern about a counted test. It would take one line, if Nathan wants it in a later batch.
  - **Ruled** (Nathan, 2026-12-18): deferred to [API Test Hardening](../planning/tech-debt-stories/hardening/api-test-hardening.md), whose Epic 4 Story 3 entry names it.
- **For Nathan: which inputs take `PlacementInput`** (the Coder, fix batch 7.2).
  - **Where:** batch 7.2 says `MoveProjectInput`, "the create input" and `PendingMove` take it. No client create sends a placement, so `CreateItemInput` and `CreateProjectInput` carry neither field, and `transportTypes.ts`'s header says an alias names what this client sends. The audit's third site (#34, `transportTypes.ts:35-36`) is `MoveItemInput`.
  - **Built:** `MoveItemInput`, `MoveProjectInput` and `PendingMove` take it. The creates are unchanged.
  - **Level:** the plan's wording. **Lean:** as built. A create input takes it once a client create sends a placement.
  - **Ruled** (Nathan, 2026-12-18): as built.

## Living-docs handoff

*Written by the Coder, 2026-12-14, against HEAD `bdba972b`. Each line was checked against the code.*

- **Planned passages now built.** Every Planned passage in Scope is built: Phase 4 built it for items and D5, Phase 5 for projects. All of their markers come off.
  - **Wiki positioning:**
    - §2, "A write may name a side with no neighbor".
    - §3, the Planned step 5. A side alone of `before` goes ahead of the scope's true first (`positionResolver.ts::resolvePrependAsFirst`), and an empty scope starts at `1` either way.
    - §4, "A write that places the entry names a neighbor and a side, or a side alone".
    - §6, "A reindex changes only positions" (D5). `reindexPositionsInScope` writes only `position`. §7's "never any other field" is now true as it stands.
  - **Wiki item-positioning:**
    - §2, "A create may place the new item". The MCP's `create_item` takes `anchor_id` and `side` too (D2).
    - §2.1, "In each of these a write that names a placement".
    - §2.2, "A placement is a `side`", and the bullet "The exception is a placement's `null`".
  - **Wiki project-tree:**
    - §5, "A create may place the new project".
    - §6, the bullets "A move names a parent (`parentId`), a placement, or both" and "With no placement named", and the Planned example.
  - **Ruled in Triage, for the PO to write in with the markers:** the message for a move that names nothing names both `anchorId` and `side`. The code's messages:
    - an item move: "workphaseId, parentId, isAttached, status, and/or side (with or without anchorId) required";
    - a project move: "parentId and/or side (with or without anchorId) required".
  - **Planned passages outside this story, which stay marked:**
    - api-standards §2.2's rule for `null` ([API Request Hardening](../tech-debt-stories/hardening/api-request-hardening.md) clears it, as Amendments say);
    - item-positioning §7.3's "An item that holds no place has none to compare".
- **Passages superseded:**
  - **The text each Planned passage's "Replaces" clause names** is now false, and goes as the clause says. Those passages are:
    - positioning §2, §3 and §4;
    - item-positioning §2.1 and §2.2;
    - project-tree §5, and §6's two bullets and its example.
  - **Lines no "Replaces" clause names, made wrong or incomplete by a side alone** (D4). A side alone now places an entry first or last, so a line that says "no anchor", where it means "no placement", is no longer true. The same goes for "names an anchor" where it means "names a placement":
    - **item-positioning §2:**
      - "The append fallback … is what an item created with no anchor takes, and so is a move within its own workphase that names no anchor." A create or a same-workphase move with a side alone goes first or last instead.
      - "A workphaseId-only move with no anchor keeps the item's existing position". `{workphaseId, side}` places the item. §7.5 restates the rule in the same words.
    - **item-positioning §2.1:**
      - the table row "Workphase change, no anchor";
      - the bullet "Backlog ↔ Active, no anchor";
      - "takes the append fallback unless the write names an anchor".
    - **item-positioning §6:** "leaving Done gives it the append fallback unless the write names an anchor".
    - **item-positioning §7.3, and the first Open question:** "reparented with no anchor, keeps its position".
    - **item-attachment §4:** "A Free reparent with no anchor leaves the position alone … with an anchor it repositions".
    - **item-status §4.2:** "A move that names an anchor for a Free item that ends Done … is refused". This is still true, but incomplete: a side alone is refused too (STAT-5.9, and item-positioning §2.1's Planned passage).
    - **project-tree §7:** "the position a move naming no neighbor gives it (§6)". A move that names no placement keeps the project's place when the parent stays, so this now holds only for a move to a new parent.
  - **Root `AGENTS.md`:** the Architect brought the "Positioning" and "One hierarchy-write primitive" bullets up to date (Amendments). Nothing else there names the old shape.
  - **`server/AGENTS.md`'s "Batch reorders" line** said a move names a neighbor. It now names a placement, an anchor and a side or a side alone. That doc belongs to the server area, so I fixed it myself. No other `AGENTS.md`, and no guide in `.claude/`, names the old shape or a renamed symbol.
- **Implementation passages to place:** none. No wiki passage describes this story's implementation.
- **Test-plan cases affected:**
  - **TREE-6.2, 6.3, 6.5, 6.6 and 6.7 lost their only tests,** when Phase 5 deleted the server tests (below). Each is a live case that Scope deletes at close. The case replacing it carries its ID in `projects.placement.test.ts`.
  - **TREE-6.8 has no test now:** the QA Engineer deleted its Playwright test in Phase 6. Both cases are deleted at close.
  - **TC-2.44 has no test now:** the QA Engineer deleted its Playwright test, `tests/api/itemUnreadFields.spec.ts`'s "TC-2.44: …", once the Test Planner had deleted the case (Phase 7). TC-2.55's server test in `items.placement.test.ts` carries the case that replaces it.
  - **Planned cases now built, each carried by a Vitest test with its ID:**
    - `items.placement.test.ts`: TC-2.47 to 2.55, TC-3.7, TC-3.8, TC-5.18 and TC-5.19;
    - `items.status.test.ts`: STAT-5.9;
    - `projects.test.ts`: TREE-4.16;
    - `projects.placement.test.ts`: TREE-5.6, TREE-5.7 and TREE-6.9 to 6.16.
  - **The Open cases have tests now,** written in Phase 6 by the QA Engineer:
    - `tests/api/itemPlacement.spec.ts` carries TC-2.56, TC-2.57 and TC-3.6;
    - `server/tests/routes/items.positioning.test.ts:452` is re-stamped TC-3.6.
- **Vitest tests whose assertions or setup changed** (Phases 3 and 4 changed none):
  - **Deleted** (Phase 5): `server/tests/routes/projects.test.ts`'s TREE-6.2, 6.3, 6.5, 6.6 and 6.7 tests. The Planned TREE-6.9, 6.12, 6.13, 6.15 and 6.14 replace their cases, and `server/tests/routes/projects.placement.test.ts` carries them.
  - **The project move's request shape** (Phase 5, D3): each test below sends or asserts a move as `{parentId, anchorId, side}` or `{parentId}`, where it named `prevId` and `nextId`. Its Given and its expected positions and orders are unchanged.
    - `server/tests/routes/projects.test.ts`: TREE-6.1, TREE-4.1 and TREE-3.7.
    - `client/src/components/sidebar/useProjectDragReorder.test.ts`: the tests under TREE-1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 1.10, 1.11, 1.15, 1.16, 1.17, 1.18, 2.12 and 4.11. TREE-1.2's table names each move whole, so its titles print the move.
    - `client/src/App.pendingMove.test.tsx`: the tests under TREE-1.14, 2.12, 4.8, 4.9 and 4.10, and its TREE-4.12 test.
    - `client/src/components/sidebar/useProjectCollection.test.ts`: the tests under TREE-4.13, 4.14 and 9.4.
    - `client/src/components/sidebar/projectTreeUtils.test.ts` and `client/src/lib/hierarchy.test.ts`: their TREE-4.12 tests.
  - **ATT-1.26's saved-order test gains two assertions** (Phase 6, at the Test Reviewer's request through the QA Engineer). The test is `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.26 `it.each`. In each order the answers land in, it now also checks:
    - P's workphase: none when P is Done, `todo` when it's Active;
    - that G is still C's only Attached child.

    Its Given and its other assertions are unchanged.
  - **Fix batch 7.1** (Phase 7). The QA Engineer gives these to the Test Reviewer for the coverage review's confirming pass.
    - **What they assert changed:**
      - `server/tests/routes/items.placement.test.ts`:
        - **TC-2.54:** each refusal's message names `side` and doesn't contain `workphaseId`. The message for a move that names nothing names the five things a move can name, so the lone `{side: 'middle'}` can't pass on it.
        - **TC-2.51:** each refusal's message names the field the placement came by, `anchorId` for the anchored row and `side` for the three side-alone rows.
        - **TC-5.18:** both `reindexed` collections are compared by their length and `arrayContaining`, not as ordered arrays.
      - `server/tests/routes/items.status.test.ts`, **STAT-5.9:** each of the five refusals' messages names `side`.
      - `server/tests/routes/projects.placement.test.ts`, **TREE-6.11:** "nothing changes" compares every stored project row whole, read from the database, where it compared each project's parent and position.
    - **Helpers moved, assertions unchanged.** `ProjectBody`, `listProjects`, `moveProject`, `getProject` and `placeOf` moved to `server/tests/fixtures.ts`, which sends them through `connect(app)`. `getProject`, and `placeOf` through it, now fail at their own line on a read that isn't a 200, where they returned undefined fields.
      - Every test in `projects.test.ts` and `projects.placement.test.ts` that reads a project's place uses them. In `projects.placement.test.ts`, `placeOf` reads `GET /api/projects/:id` instead of the whole list, and returns the same fields.
      - TC-5.19's `updatedAt` reader reads `getRow`.
      - `items.test.ts`'s TC-2.24 and TC-2.32 send their moves through `fixtures.ts::move`.
  - **Fix batch 7.4** (Phase 7). The QA Engineer gives the first list to the Test Reviewer, as the batch's Checks say.
    - **What they assert changed:**
      - `client/src/components/workflow/useBoardDnd.test.ts`, **DRAG-4.41/DRAG-4.22's** cancel test (the `describe.each` over a merged column and the Backlog list). Its title's second clause read "and the next pickup holds nothing", and now reads "and the next pickup starts with fresh clocks", the case's own words for the pickup's reset. Its assertions are unchanged. Two comments now say which check is the cancel's (the session ends and no timer is left) and which is the pickup's (the next drag holds no hover and nothing toward a zoom, past the full hold).
      - `client/src/lib/hierarchy.test.ts`:
        - **TREE-4.12,** "does not change the nodes or the moves it is given…": it now also asserts that the moves it's given are unchanged.
        - **"counts a parent no node has as the top level"** (no ID; the audit's TREE-4.12 note): it anchors after `p1`, which isn't last, so its expected order is `p1, a, p2, p3`. Anchored after `p3`, already last, it couldn't tell the anchor's slot from going last.
      - `client/src/components/sidebar/useProjectDragReorder.test.ts`, **TREE-1.14's `describe`:** its title said a cyclic release is refused, which none of its tests releases. It now says what its tests check: a project added to the dragged subtree after pickup is drawn there, out of the held branch, and the next pickup carries it. That's the case's first half. Its second, the refused cyclic release, is `App.pendingMove.test.tsx`'s. TREE-1.14 is `Open`, and routed to the epic's close (Triage).
    - **Helpers moved, assertions unchanged:**
      - `held<T>()` is `client/src/test/heldPromise.ts::held`, with `reject`, for `App.pendingMove.test.tsx`, `useProjectCollection.test.ts` and `useBoardLoad.test.ts` (BCU-1.7–1.10).
      - `client/src/test/projectFixture.ts::projectTree` replaces both `treeOf`s and `useProjectDragReorder.test.ts::tree`. A row with no position takes its place in the list, from 1, as `tree` gave it. Every row's `createdAt` is its place in the list, where `treeOf` gave 0, so tied positions still draw in the order given.
      - `useProjectCollection.test.ts::childIds` reads `projectTreeUtils.ts::fullChildrenOf`, which breaks a tie in position by `createdAt`, as the sidebar does, where it sorted by position alone. TREE-4.13, 4.14 and 9.4 read it.
      - `useProjectDragReorder.test.ts`'s two harnesses share one `slotAmong`, which leaves out the project picked up last. `liveDrag`'s left out the hook's active item, which is gone after a release; no test reads a slot after one.
      - `useBoardDnd.test.ts`'s `dragOverP` and `dragNamingP` (DRAG-1.37) begin their drags through `startDrag`, with the same deps and pickup points. `boardWithCap` takes an optional `columns`, and `pickupOf` an optional point.
    - **Comments only:** TREE-1.14/1.15's stray comment on the tier strengths is deleted; TREE-9.4's says "the last two scenarios"; TREE-4.14's StrictMode sentence sits on `openWithFirstReadHeld`, the one helper that mounts that way.
- **Wiki sections added, changed, moved or removed** (PO, at close):
  - *(PO, 2026-12-16)* **Markers off, and the passages they replaced deleted,** for every passage "Planned passages now built" lists:
    - **positioning:** §2 (its heading now reads "A write names a neighbor or a side, never a number"), §3's step 5, which absorbs the Planned text and keeps its example, §4's two bullets, now one each, and §6;
    - **item-positioning:** §2, §2.1 and §2.2;
    - **project-tree:** §5, and §6, whose bullets are regrouped. Its opening line now ends "or in the place it holds", and `position`'s refusal has a bullet of its own.
  - **The Triage ruling on the message is written in:** item-positioning §2.2 and project-tree §6 say a move that names nothing gets a message that names a placement by both `side` and `anchorId`.
  - **The lines "Passages superseded" lists without a "Replaces" clause, reworded:** "no anchor" became "no placement", and "names an anchor" became "names a placement", where a side alone now counts.
    - item-positioning §2, the append fallback paragraph and the workphase-only rule;
    - item-positioning §2.1, the opening, the table row and two bullets;
    - item-positioning §6, §7.3, §7.5 and the first Open question;
    - item-attachment §4;
    - item-status §4.2. It now names a side alone, and an Attached item's placement where it said "anchor";
    - project-tree §7: "the position a move to a new parent naming no placement gives it".
  - **item-status §3.2's note is gone.** Its line now says a move takes an anchor and a side or a side alone, and a create may name a placement (item-positioning §2).
  - **Lines left as they are:** board-drag-interaction §5 and item-positioning §7.1's and §7.4's "no anchor" describe what the board sends, and the board never sends a side alone.
  - **Still marked, outside this story:** api-standards §2.2's rule for `null`, and item-positioning §7.3's Planned passage.
