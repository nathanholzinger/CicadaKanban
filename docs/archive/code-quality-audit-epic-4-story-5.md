# Code Quality Audit: Epic 4 Story 5 (Free Quick Items)

## How it ran

- **Range:** `epic-4-story-4-audited..88112590`, 11 commits. The base is the `epic-4-story-4-audited` tag (`821554cd`). It holds Story 4's close batches 7.1–7.3, the Story 4 Close commit (docs only), and Story 5's Phases 3–7 up to the coverage review. The working tree was clean.
- **The split:** the script's default groups, with one change in `docs/audits/epic-4-story-5-scopes/config.json`: the T group, the generated `server/contracts/openapi.json` alone, is folded into the server instances, not run as four of its own. 19 instances: Correctness ×6 (S1, S1t, C1, C1t, C2, E2E), Drift ×6 (the same), Duplication ×4 (server, client-src, client-tests, E2E) and File Responsibility ×3 (server, client, E2E).
- **What the passes got:** 147 files, 8,905 changed lines (2,538 of them the two Drizzle snapshot JSONs, and a few hundred the contract `.snap` files), 55 removal sites, 422 moved lines left out. 71 files were marked read whole, as File Responsibility's three scope files list them. The new ones include `itemWriteRules.ts`, `projectWorkflowArrival.ts`, `client/src/lib/tracking.ts`, `TrackingSection.tsx`, `client/src/test/cardFrame.tsx`, `tests/helpers/checkboxSurface.ts`, `items.tracking.test.ts` and the five new specs.
- **The range:** the stored Tracking choice (`items.tracking_mode`, migrations 0014 and 0015), its contract and MCP field, the shared write rules, the clear on the way out of a workflow, D16's placement of a project's items arriving in a workflow, the board's Quick Card and Active (no workphases) group, the forms' Quick option, the Sheet's Tracking control, two test routes, and their tests. Story 4's close batches moved the board's test harnesses and Playwright helpers.
- **How it was reconciled:** the passes ran cold, in waves of about five.
  - **Re-traced by hand:** #2, #3 and #4, each a comment a correctness pass flagged as wrong about the code. Also #36, which is a correctness defect and is Covered. No pass raised a correctness Fix Now.
  - **Read at the merge:** [Story 5's plan](../planning/epic-4-stories/story-5-free-quick-items.md), with its Inbound deferrals, Triage, Amendments and handoff. Also [Story 4's close plan](../archive/story-4-close.md), whose batches are in the range and had no audit of their own, and [`mvp-deferrals.md`](../planning/mvp-deferrals.md) and [Cross-Project Item Moves](../planning/tech-debt-stories/hardening/cross-project-item-moves.md) for the findings that match their entries.
  - **The coverage review:** [`coverage-review-story-5.md`](coverage-review-story-5.md). No finding merges into it. One pass note does: the test with no case ID at `items.tracking.test.ts:698` is the review's Candidate New Case, already in the plan's Triage.
- **Inbound deferrals:** each is done. Every Inbound deferral in Story 5's plan was checked against the code: the clear, D13's list, D16, the field list, #26, #28, #29, #31, #33 and #41. The three Story 4 tests went to the coverage review, which ruled on them (Triage). The comment "the clear on the way out isn't built yet" is gone. The create and the write now agree on a no-workflow item's position (Story 1's audit entry).

## Fix Now

### Drift

#### 1. `dragPickup.ts` says a Stub's stored workphase follows its Card's once the Card's write lands, and nothing copies it [Correctness & Security + Consistency & Drift]
- **Where:** `client/src/components/workflow/dragPickup.ts:105-111`.
- **Problem:** "it follows the Card's once the Card's write has landed (`itemWriteReconciliation.ts::completeItemWrite`), not before." `itemWriteReconciliation.ts:84-88` and `components/workflow/AGENTS.md` say a write's answer carries its own row alone, and the fold copies nothing onto descendants.
- **Fix:** drop the "follows" claim. Keep the point that a Stub's own stored workphase isn't its Card's: a write moves its row alone, so an attached item's stored workphase can differ.

#### 2. `foldSheetAnswer`'s comment says each Sheet answer is the latest write, and two Sheet sections can have writes out at once [Correctness & Security]
- **Where:** `client/src/components/workflow/useItemManagement.ts:194-199`.
- **Problem:** the premise holds only "while the board sends nothing between a Sheet write and its answer". Each Sheet section disables only its own control. So the Tracking control, the parent picker, the Attached checkbox and the agent select can each have a write out, and an answer is numbered when it lands. `mvp-deferrals.md:48` records the defect this leaves (#38). The comment still says it can't happen.
- **Fix:** add that it also holds only while the Sheet has no other write out, and that two Sheet sections' answers can land in reverse.

#### 3. `getUnknownWorkphaseItemsFrom` says an item leaves Unsorted's list, and the badge drops it, "at its release" [Correctness & Security]
- **Where:** `client/src/components/workflow/itemListOps.ts:428-435`.
- **Problem:** the drag writes its live ghost's placement into the item state every list reads (`usePendingGhostGuard.ts:32`, through `useItemManagement.ts::previewPlacement`). So the item leaves the list, and the badge can turn off, as soon as the ghost sits over a column, before any release. Re-traced.
- **Fix:** say it leaves the list once a placement puts it in a column, whether the drag's ghost or a pending move's.

#### 4. `validateHierarchyRequest` says a reparent's project "is derived from the parent", and a parent with no project leaves the item's own [Correctness & Security]
- **Where:** `server/src/lib/itemHierarchy.ts:227-230`, describing `deriveResultingState`'s `parent?.projectId ?? item.projectId` at line 145.
- **Problem:** under a parent whose `projectId` is null, the item keeps its project. That is #36's defect, which Cross-Project Item Moves entry 3 covers. The comment says otherwise. Re-traced.
- **Fix:** say the project is the parent's, or the item's own when the parent has none. Can ride along with #36's fix whenever it lands, but it's one line now.

#### 5. `hierarchyFieldsSchema.trackingMode`'s comment leaves out the exception for an item already saved as Workflow [Consistency & Drift ×2]
- **Where:** `server/src/schemas/items.ts:74`.
- **Problem:** it says Workflow is refused "where no workflow with a workphase can track the item (wiki item-status §3.4)". `itemWriteRules.ts::trackingRefusal` accepts it for an item already saved as Workflow (the round's step 3, STAT-3.19). The edit and the move share this schema. The create's `.describe` at line 196 is right, since a create has no saved choice.
- **Fix:** add "unless the item is already saved as Workflow, which changes no choice".

#### 6. `itemPositionScope.ts`'s header lists its readers without `projectWorkflowArrival.ts` [Consistency & Drift + File Responsibility]
- **Where:** `server/src/lib/itemPositionScope.ts:10-13`.
- **Problem:** the new module imports `workflowOrderAppender` (its line 11).
- **Fix:** add it, for the append of a project's items arriving in a workflow.

#### 7. ATT-9.17's test title and its file's header say a detach files every Active item where it was shown, and one saved as Quick holds none [Consistency & Drift]
- **Where:** `server/tests/routes/items.workphase.test.ts:18-20` (the header) and `:186` (the title).
- **Problem:** the catalog's title is already narrowed to "an Active item, tracked by Workflow". ATT-9.23, in the same file, tests the Quick case.
- **Fix:** take the catalog's title, and make the header say an item tracked by Workflow.

#### 8. A test comment cites board-drag-interaction §5a for the re-drag, whose rule is in §10 [Consistency & Drift]
- **Where:** `client/src/components/workflow/useBoardDnd.test.ts:957`, above "a re-drag of a Card whose drop is still in flight".
- **Problem:** §5a is the dragged card's own collapse, which the block's first test is about. Its second test, the drop's status kept through the stale answer, is §10's "Re-dragging an item whose write is still pending".
- **Fix:** cite `wiki board-drag-interaction §5a, §10`.

#### 9. `items.tracking.test.ts`'s setup comment names a workphase "Doing" that's named "In Progress" [Correctness & Security]
- **Where:** `server/tests/routes/items.tracking.test.ts:31-32`.
- **Problem:** `setupWorkflow` builds Todo, In Progress and Review (`fixtures.ts:111-118`). `doing` is only the variable it's renamed to. No assertion reads the name today.
- **Fix:** say "Todo, In Progress (`doing`) and Review".

#### 10. `writeOk`'s comment says it's for a setup step, and the tracking spec uses it for its When steps [Duplication & Abstraction]
- **Where:** `tests/helpers/itemStatusSetup.ts:135`. It's called in `tests/api/itemTrackingChanges.spec.ts` for the writes STAT-6.10, STAT-6.11 and STAT-11.1–11.5 are about (for example lines 422-441).
- **Fix:** drop "for a step that sets a state up": a 200 check suits a When step too. That also decides #33's raw-move copies, which can then call it.

#### 11. `server/src/db/AGENTS.md` calls `items.workphaseId` a soft reference, and it's a foreign key [Consistency & Drift]
- **Where:** `server/src/db/AGENTS.md:58`. Old text, outside the range.
- **Problem:** the same file defines a soft reference as one with no `.references()` (line 51, `items.parentId`). It lists `items.workphaseId` under `ON DELETE SET NULL` at line 39. `schema.ts:128` declares the FK, and the new workphase test route relies on it.
- **Fix:** "`items.workphaseId` is a tolerated reference: a foreign key that nulls on delete, and an item's workphase is view state …", keeping the rest of the paragraph.

#### 12. Four passages the handoff lists as built have no index pointer at their enforcement site [the orchestrator, from the handoff]
- **Problem:** `.claude/guides/code-comments.md` rule (c). A search of `server/src` and `client/src` finds no pointer for these:
  - **item-status §3.2,** tracking as a fifth value that places an item: `server/src/schemas/items.ts::editHierarchyFields`, or the PUT's hierarchy path at `routes/items.ts:232`.
  - **item-status §3.3,** every answer carries `trackingMode`: `itemSchema.trackingMode`, `schemas/items.ts:238`.
  - **item-status §4.5 and item-attachment §2's bullet,** an attach and a detach keep the saved choice: `itemWriteRules.ts::trackingModeFor`'s `otherwise`, which its comment cites to §4.7 alone.

  The other built passages have a pointer, each checked by a search for its section. boards-columns-unsorted §8's D7 files nothing, so nothing enforces it, and the workphase create already cites §8.
- **Fix:** one `wiki <page> §N` pointer at each site.

### Structural

#### 13. `items.tracking.test.ts` copies the MCP-over-the-app caller, and the copy has lost the original's checks [Duplication & Abstraction + Consistency & Drift]
- **Where:** the source is `server/tests/contracts/mcpTools.test.ts:535-544` (`httpApi`), with its result parse at 563, 570 and 575. The copy is `server/tests/routes/items.tracking.test.ts:270-279` (`api`, `itemIn`).
- **Problem:** the copy drops the `assertResponse` contract check and the `?? \`API error ${status}\`` fallback, so an error body with no `error` field throws `undefined`. It also drops the 204 → `null` handling.
- **Context:** Drift adds that `testing-strategy.md` puts "the MCP tools agree with their operations" in the contracts layer. This test is STAT-3.16's, which Nathan deferred to MCP Hardening, and the coverage review doesn't count it.
- **Fix:** one app-backed `ApiCaller` builder and result parser in a shared test module, with the contract check optional, and both files calling it. Or move the test beside `httpApi` in `mcpTools.test.ts`.

#### 14. Two new server test helpers are copies, each with several callers [Duplication & Abstraction]
- **Where:**
  - **`columnHolding`:** word for word at `server/tests/routes/boards.test.ts:644-647` and `items.tracking.test.ts:49-52`.
  - **`emptyWorkflow` and `emptyWorkflowProject`:** `boards.test.ts:648-654` and `items.tracking.test.ts:40-45` rebuild `fixtures.ts::workflowWithPhases([], …)` (lines 100-109).
- **Fix:** export `columnHolding` from `fixtures.ts` beside `itemsOn`. Call `workflowWithPhases([], { name })` and delete the two local helpers. #31's fixture items can ride along.

#### 15. `placement.test.ts`'s two new describes each copy the board's pickup call, and the copies already differ [Duplication & Abstraction + File Responsibility]
- **Where:**
  - `client/src/components/workflow/placement.test.ts:700-724` (`start` and `release`, "a Quick Card's drops");
  - `:789-794` (`releaseOn`, "a drag out of the Active (no workphases) group");
  - a third copy of the call shape, `dragPickup.test.ts:15-19` (`startOf`).
- **Problem:** the first workphase is `'todo'` in one and `null` in the other. One takes the target list from its caller, and the other works it out. A change to what `useBoardDnd.ts::handleDragStart` hands `dragStartFor` has three copies to follow.
- **Context:** File Responsibility adds that the two describes test the pickup, placement and request chain, not `placement.ts` alone.
- **Fix:** one file-scope `pickup(id, items, firstWorkphaseId)` and `releaseOf(...)`, optionally in `client/src/test/dragFixtures.ts` for `startOf` too. Moving the two describes into their own file, such as `quickDrops.test.ts`, is optional with it.

#### 16. `ItemDetailPanel.test.tsx` opens the add-child form three ways, two of them helpers named `addChild` [Duplication & Abstraction]
- **Where:** `client/src/components/ItemDetailPanel.test.tsx`:
  - `:129-132` (the depth-cap describe's `addChild`, which returns the button);
  - `:362-370` (a second `addChild(title, quick)`, called twice);
  - `:116-117` (inline).
- **Problem:** each relies on the Children header's DOM (`findByText(/^Children/)).parentElement!`, then the `+ Add` button).
- **Fix:** one file-scope `addChildButton()`. Three items can ride along:
  - #32's `panelElement(overrides)`;
  - a shared `UNDER_T`;
  - #40's distinct ids.

#### 17. `BoardColumn.test.tsx`'s new `columnWithForm` writes out the column's ten props again [Duplication & Abstraction]
- **Where:** `client/src/components/BoardColumn.test.tsx:167-187` (called at 191 and 207), a copy of `frame`'s `<BoardColumn>` (lines 56-80).
- **Problem:** this story's `firstWorkphaseId` had to be added to both, and so will the next prop.
- **Fix:** give `frame` an options argument (`firstWorkphaseId`, `onCreateItem`). `columnWithForm` becomes one `render(frame(...))`. #32's `makeWorkphase` fixture can ride along.

#### 18. `clickHeld` and `releaseHeld` are one held-move flow, and only one releases the hold on a failure [Duplication & Abstraction]
- **Where:** `tests/helpers/checkboxSurface.ts:88-107` (`clickHeld`, "the click twin of `releaseHeld`") and `tests/helpers/boardDragSurface.ts:146-159` (`releaseHeld`).
- **Problem:** `clickHeld` disposes its hold in a `finally`. `releaseHeld` has no `finally`, so a `whilePending` that throws leaves the route hold installed. `clickHeld` also offers `heldAt`.
- **Fix:** one core, for example `withHeldMove(page, id, act, whilePending, { heldAt, scope })`, that both call. The callers are `drag-backlog-list.spec.ts` (2), `stub-done-look.spec.ts` (4) and `stub-checkbox-writes.spec.ts` (1).

#### 19. `boards.spec.ts` writes its setup by hand where the seed helpers exist, and skips their status checks [Duplication & Abstraction]
- **Where:** `tests/api/boards.spec.ts:48-55` and `:77-81`. Old code, in a file marked read whole.
- **Problem:**
  - **Lines 48-52:** a raw `POST /items` read with `.json()` and no status check, the shape `seed.ts::seedItem`'s comment warns against.
  - **Lines 54-55:** the two-step board lookup that `fetchDefaultBoard` exists for.
  - **Lines 77-81:** a raw second board, where `seedBoard` exists.
- **Fix:** call `seedItem`, `fetchDefaultBoard` and `seedBoard`. Keep the raw GETs where the list endpoint is itself the case (lines 26-29, 72 and 85).

#### 20. `drag-7-modal-sheet.spec.ts` writes out `itemRowButton` six times and `itemPanel` once [Duplication & Abstraction]
- **Where:**
  - `tests/ui/drag-7-modal-sheet.spec.ts:58, 183, 241, 291, 321, 367` (`itemRow(modal, X.id).getByRole('button', { name: 'X', exact: true })`);
  - `:283` (the Sheet's complementary role, though the file imports `itemPanel`).
- **Fix:** call the helpers. The same inline spelling is in 13 places outside the scope, which the pass lists. They're for whoever next touches those specs:
  - `drag-7-modal-hold.spec.ts:605, 707`;
  - `drag-5-stub-detach.spec.ts:104, 501, 778`;
  - `drag-attach-placement.spec.ts:118`;
  - `drag-card-zoom-in.spec.ts:110`;
  - `drag-forced-stop.spec.ts:527, 899`;
  - `drag-locked-contexts.spec.ts:225`;
  - `dragTargetScenario.ts:225, 243`;
  - `overflowTree.ts:72`.

## Watch List

#### 21. "Holds a place in a workflow's order" is written again beside `classifyPositionScope` [Duplication & Abstraction]
- **Where:**
  - `server/src/lib/itemHierarchy.ts:371-375` (`wasInOrder`);
  - `itemWriteRules.ts:167-170` (`placementRefusal`, whose `'none'` is split for its two messages);
  - three SQL forms of "Free and not Done": `itemPositionScope.ts:74` (`workflowOrderScope`, private), `projectWorkflowArrival.ts:33-40` and `itemHierarchy.ts:281`.
- **Problem:** the copies agree today. A new reason for `'none'` would have to reach each one.
- **Fix:** export `workflowOrderScope`, or a `freeInOrderSql` beside `attachedChildSql`. Write `wasInOrder` and `placementRefusal`'s branch through `classifyPositionScope`.

#### 22. Three callers capture the project's previous workflow by hand for `placeItemsArrivingInWorkflow` [Duplication & Abstraction]
- **Where:** `server/src/routes/projects.ts:126/138` and `:183/192`, and `routes/workflows.ts:167/189`.
- **Problem:** a fourth caller that reads the workflow after its write would place nothing.
- **Fix:** a wrapper that takes the write as a callback. Cross Project Item Moves' entry 2 reworks these writes.

#### 23. The descendant settle makes one query per row [Correctness & Security]
- **Where:** `server/src/lib/itemHierarchy.ts:285-292`.
- **Problem:** each descendant gets its own `UPDATE`, and `logWorkphaseChange` makes two `workphases` selects per row (`.claude/guides/database.md`). The append loops are per-row by design.
- **Fix:** one `UPDATE … WHERE id IN`, and the workphases' names read once. Low stakes at single-user scale.

#### 24. `itemHierarchy.ts` holds four concepts under a header that names one [File Responsibility]
- **The four:** resulting-state derivation (44-216), validation (92-118, 222-262), the apply with its position policy inline (342-387), and the descendant cascade (264-302, 391-408).
- **Problem:** each new write field adds to both derivation and apply.
- **Seams:** an `itemResultingState.ts`, a `resolveItemPosition(...)`, and `settleDetachedDescendants` beside `projectWorkflowArrival.ts`.
- **When:** split when the next field or position rule lands.

#### 25. The Sheet's save-and-show-refusal handling is written three times [Duplication & Abstraction]
- **Where:** `client/src/components/item-detail/TrackingSection.tsx:21-35, 52`, and `ParentSection.tsx:28-59` (two handlers) with `:88`.
- **Problem:** each holds a saving flag and an error, calls `updateItem`, takes the error's message or a fallback, and draws the same red paragraph. `TrackingSection`'s comment names `ParentSection` as its model.
- **Fix:** an `item-detail/useItemFieldWrite(itemId, onSelfUpdated)`. One saving flag across sections would also close #38's window.
- **Related:** `AgentSection.tsx:23-37` only logs a refusal, and `ChildrenSection.tsx:40-48` has no saving guard. Whether those follow the rule is a behavior question.

#### 26. The workflow's first workphase is worked out in two places [Duplication & Abstraction + Correctness & Security]
- **Where:** `client/src/components/BoardView.tsx:92` (`workphases[0]?.id ?? null`), and `itemListOps.ts:445` and `:466`, where the two Unsorted selectors each take `workflowWorkphaseIds[0]` themselves.
- **Problem:** a Quick item lands in exactly one list only while the two agree. They agree today.
- **Fix:** give the two selectors a `firstWorkphaseId` argument, as their siblings take.
- **The tests' half (Correctness):** two harnesses hard-code `'todo'` against boards whose first workphase is another:
  - `useBoardLoad.test.ts:374`, whose boards start at `W1`;
  - `useBoardDnd.test.ts:127-145`'s `overBoardState`, whose drag deps can override it.

  This is harmless today, since neither loads a Quick item. Pass `'W1'`, and `deps.firstWorkphaseId`.

#### 27. The board's two selector reader types are written inline at five sites [Duplication & Abstraction]
- **Where:** `getWorkphaseItems` at `BoardColumn.tsx:20`, `UnsortedBucket.tsx:19` and `useBoardDnd.ts:134`, and `getMergedColumnItems` at `BoardColumn.tsx:21` and `useBoardDnd.ts:135`.
- **Fix:** `WorkphaseItemsOf` and `MergedColumnItemsOf` beside this story's `AttachedChildrenOf`.

#### 28. `itemListOps.ts` (523 lines) has a seam [File Responsibility]
- **Seam:** `CarriedItem`, `boardStatusLinks`, `effectiveStatusReader` and `stubCheckReader` (211-273) could move to an `effectiveStatusReaders.ts` that imports the `rendered*` readers one way.
- **When:** at the next rework of the status readers or the selectors.

#### 29. The refusal message for a field of fixed values is written three ways [Duplication & Abstraction]
- **Where:** `server/src/schemas/items.ts:42-49` (`oneOfField`), `agents.ts:15-18` and `placementFields.ts:16-17`.
- **Problem:** sharing them would change `surface`'s wire message ("chat, code, or cowork"), which is a contract change.
- **Fix:** consolidate only with a ruling on that message.

#### 30. `testHelpers.ts`: the project-parent pin doesn't check its parent, and the finite-number check is written four times [Correctness & Security + Duplication & Abstraction]
- **Where:** `server/src/routes/testHelpers.ts:104-112`, and `:44-47, 72-75, 83-86, 95-98`.
- **Problem:** a `parentId` that names no project gets an FK 500, where the new workphase pin answers 400 (`:54-66`). The item `created-at` route copies the project's. These routes are test-only.
- **Fix:** an `existsById(projects, parentId)` check, with a case in `testHelpers.test.ts`, and a small `finiteNumberOr400` guard.

#### 31. The server tests' shared reads and writes live in local copies [Duplication & Abstraction + Correctness & Security + File Responsibility]
- **The activity reader:** five copies (`items.tracking.test.ts:53-59` = `items.status.test.ts:27-33`, and variants in `items.crossProject.test.ts:157`, `items.hierarchy.test.ts:1019-1026` and `itemHierarchyFixtures.ts:10-17`). Correctness adds that `items.tracking.test.ts`'s copy has no `ORDER BY`. STAT-9.8's "Tracking entry first" rests on rowid order from a table scan. One `activityOf(itemId, type?)` in `fixtures.ts`, ordered by `rowid`.
- **The item read:** about 15 one-line `GET /api/items/:id` reads in 9 files. A `readItem(id)` beside `readBoard`.
- **The create, edit and move triple:** `items.status.test.ts:55-59`, and `items.tracking.test.ts:207-211, 225-229, 304-310`.
- **Inline copies beside existing fixtures:** the project moves at `projects.test.ts:912, 950` and `boards.test.ts:697` (use `moveProject`), and `setCreatedAt` at `projects.test.ts:880-881` (a `setItemCreatedAt` fixture).
- **Raw board reads:** `items.tracking.test.ts:193-197` and `items.workphase.test.ts:562-568` (use `readBoard` and `itemsOn`, with `trackingMode` on `ItemRef`).
- **`projects.test.ts`:** its describe at 878-954 tests `projectWorkflowArrival.ts`, through `POST /workflows` too. It could have its own file, next time it's touched.
- **Ride-along:** each can ride along with #13 and #14.

#### 32. The client test harnesses repeat their own setup [Duplication & Abstraction + File Responsibility]
- `UnsortedBucket.test.tsx`'s `bucket` (15-31) and BCU-5.17's inline bucket (101-114).
- `itemWriteReconciliation.test.ts`'s seven `completeItemWrite({ ...EMPTY_ITEM_LIST_STATE, items }, …)` calls, and its recording tracker, written twice (435-443, 491-499).
- `useItemManagement.test.ts:311-312, 353-354, 370-373`, which repeat `openBoard` and `order`.
- `useBoardDnd.test.ts`:
  - `dragOverP` (391-393, 356-365) copies `pointerTo` and `mountColumnWithCardP`;
  - `startColumnDrag` (687-692) copies `startDrag`;
  - at about 1,040 lines and ten describes, its harness (34-146) could move to `client/src/test/` when the next feature adds a block.
- `ItemDetailPanel.test.tsx`'s three prop copies (157-169, 299-311). Rides along with #16.
- The Workphase literals at `BoardColumn.test.tsx:31-38` and `useBoardLoad.test.ts:16-23`, which want a `makeWorkphase`. Rides along with #17.

#### 33. The E2E specs repeat helpers' shapes [Duplication & Abstraction + Consistency & Drift + Correctness & Security]
- **The tracking cases' walks:** STAT-3.12 (`itemTracking.spec.ts:156-192`) copies STAT-3.8's walk over every answer (`itemStatusWrites.spec.ts:218-251`), and STAT-3.13 and 3.14 copy STAT-3.2 and 3.3's refusal by every write. That's a `forEachItemAnswer` and an `expectRefusedByEveryWrite` in `itemStatusSetup.ts`.
- **Small copies:** `QUICK_ACTIVE`, `idsOf` and the "names no workphase" check, each in two specs.
- **The raw moves with a 200 check:** TC-2.59's `change` (`itemTrackingChanges.spec.ts:557-561`), five sites in `itemTracking.spec.ts`, and `itemPlacement.spec.ts:121-122`. Call `writeOk` once #10 is fixed.
- **`seedEmptyWorkflowProject`:** always followed by `expectEmptyWorkflow`, so it could check its own Given.
- **Opening a Sheet and its add-child button:** `item-sheet-tracking.spec.ts:35-39, 57-60` and `item-create-cap.spec.ts:37-43`, and four click-then-`sheetHeading` pairs in `drag-7-modal-sheet.spec.ts`.
- **DRAG-5.25's gesture:** `popOutToColumn` written out (`drag-quick-card.spec.ts:325-328`). A judgment call, since its `p/x/q` names come from another seed.
- **The merged-first-column board:** built three times.
- **Hierarchy-modal setups:** `seedCheckedTree` and `openModal` copied across `drag-7-hierarchy-modal.spec.ts` and `drag-7-modal-sheet.spec.ts`.
- **Inline rebuilds:** `entriesSince` at `itemStatusWrites.spec.ts:163-164`, and `successfulWrite`'s matcher at `item-sheet-tracking.spec.ts:153-155`.
- **`drag-7-overflow-row.spec.ts:333-338`** hand-rolls `checkboxSurface.ts::expectPressStartsNoDrag` without its two-frame wait, and hard-codes `PAST_ACTIVATION` there and at 372 (Drift: `tests/AGENTS.md`). Whether the missing wait lets it pass early is for the QA Engineer (pass notes).

#### 34. `seedNoWorkphaseBoard` returns a board it read before its items existed [Correctness & Security]
- **Where:** `tests/helpers/itemStatusSetup.ts:49`. The same pattern is older, in `boardDragSurface.ts:38`.
- **Problem:** the returned board's `unsorted.noWorkphaseItems` is `[]`, and `needsAttention` is `false`. Every caller reads only `board.id`, so nothing is wrong yet.
- **Fix:** return the id alone, or read the board after the last seed.

#### 35. Three E2E files hold a second concept, and `seed.ts` has no header [File Responsibility]
- **`quick-items-board.spec.ts`:** the board's drawing, and the column form's Quick option (ATT-10.13 and 10.14, 254-358). The option could join ATT-10.15 in a `quick-item-create` spec.
- **`itemReparenting.spec.ts`:** an item's reparent, and a project's move into a workflow (TC-7.26 and 7.27, 274-378).
- **`tests/helpers/seed.ts`:** about 540 lines with no module header. It splits naturally into projects, workflows and boards, items, and test-only pins. Split it near 600 lines. Meanwhile a header listing the groups would help.
- **`itemStatusSetup.ts`:** also holds the raw write transport that specs outside item status use.

## Covered by

#### 36. A reparent under a parent with no project leaves the item in its own project, so the hierarchy straddles two [Correctness & Security]
- **Where:** `server/src/lib/itemHierarchy.ts:145`, with the cascade guard at `:392`. Old code.
- **Failure scenario:** `update_item {item_id: Y, parent_id: X, is_attached: true}`, where `X` has no project and `Y` is in `P` on workflow `W`. `Y` is stored Attached in `P`, and `W`'s board lists it in `attached`. Its Free ancestor is on no board, so the Stub shows nowhere. `POST /items` refuses the same pairing (`routes/items.ts:112`). Only the API and the MCP tools reach it.
- **Wiki:** breaks a rule in force, item-attachment §9 ("a hierarchy can't straddle two projects").
- **Covered by:** [Cross-Project Item Moves](../planning/tech-debt-stories/hardening/cross-project-item-moves.md), entry 3, with this scenario and its question for the PO. #4's comment is the part to fix now.

## Informational

37. **A project that leaves every workflow keeps its items' positions, and its next arrival trusts them** (Correctness & Security, `projectWorkflowArrival.ts:28-42`). This is Story 5's Triage entry "an item that arrives again keeps the position it left with". It was deferred to Cross-Project Item Moves, entry 2, and the pass brings no evidence that ruling didn't consider.
38. **A Sheet answer and another write's answer can land in reverse** (Correctness & Security ×2). C2 found two Sheet sections writing at once, and C1 a drag's late answer after a Sheet rename or delete. These are `mvp-deferrals.md:47` and `:48`, out-of-order write reconciliation, Built and frozen. The Tracking control is one more section that can write at once, so `:48`'s entry could name the Tracking choice beside parent, workphase and position. #2 makes the comment true, and #25's one saving flag would close the Sheet's half.
39. **A failed inline create clears its form** (Correctness & Security, `BoardColumn.tsx:73-76`, `useItemManagement.ts:183-192`). This is `mvp-deferrals.md:53`, deferred at Story 4's close.
40. **ATT-10.15's test creates two children with the same id** (Correctness & Security, `ItemDetailPanel.test.tsx:373-395`). The mock answers `N` for both creates. The test asserts only the request bodies, so it still proves its case. Use two `mockResolvedValueOnce` with distinct ids. Can ride along with #16.
41. **An MCP tool called with no arguments answers with a raw internal error** (Correctness & Security, `mcpStdio.test.ts.snap:678-693`). It's an error result, recorded on purpose. It's for MCP Hardening if that story touches argument handling.
42. **`samePlacing`'s skip leaves one narrow ordering** (Correctness & Security, `itemWriteReconciliation.ts:118-123`). The comment at 95-97 records the rule, and a user can't pick a value that differs from the one shown.
43. **Considered and not worth doing:**
    - **Copies that sit in different packages:** the client's and the server's `trackingInEffect` (the client's header says it's the board's copy), and the three board-response collectors in three packages.
    - **Code that's apart on purpose:**
      - `move_item`'s hand mapping, which keeps the tool from forwarding fields it doesn't offer;
      - `settleDetachedDescendants` beside `placeItemsArrivingInWorkflow`;
      - `placeAndTracking` beside `itemRow` (`statusMigration.test.ts`);
      - the create's and the move's matching check order;
      - the two field lists in `withPlacedFields`;
      - `commitRelease` beside `checkStub`.
    - **Size, fine for now:**
      - `itemWriteRules.ts` (187 lines; revisit near 200);
      - `trackingInEffect` in a write-rules file, read by the board;
      - `routes/items.ts`' POST, whose 400 order is a recorded ruling;
      - `schemas/items.ts`, whose seam is the hierarchy parse;
      - `mcpTools.ts`;
      - `useItemManagement.ts`;
      - `BoardView.tsx`;
      - `itemTracking.spec.ts` and `itemTrackingChanges.spec.ts`, which already split on a clean line.
    - **One-liners and look-alikes:** the duplicate `ids` in `itemListOps.test.ts`, the Stub checkbox lookups, and fixture trees that are alike only by accident.
    - **Done well:** `cardFrame.tsx` replaced the per-file Card frames, with no copy left.
44. **Comments that are incomplete but not wrong:**
    - `DetailSection.tsx:14-15`'s example list of label-only sections;
    - `useItemManagement.ts:51-53`'s list of what the state holds, which leaves out `placedBy`, though the header covers it;
    - `checkboxSurface.ts:9-10`'s "each export says what it reads".
45. **Confirmed:**
    - `/api/test` is mounted only when `ENABLE_TEST_ROUTES === 'true'`, and the two new routes check their input before they write.
    - 0015's lineage query is null-safe, and it excludes Attached children as its comment says.
    - The snapshot chain 0013–0015 is consistent.
    - Every check runs before its transaction.
    - No raw SQL takes input.
    - No E2E catch block throws an error away.

## Notes for other roles

These go in Triage, addressed to their role.

- **For the QA Engineer, tests that may not prove their case** (the passes' notes; the coverage review doesn't answer them):
  - `client/src/components/workflow/useItemManagement.test.ts:368-381`, STAT-11.6. Its second half files X back into `todo`, the list Quick already drew it in, so it passes even if the Workflow answer is never applied. An answer that files X in `doing` would prove it.
  - `client/src/components/StubRows.test.tsx:151`. The title says a press "of the Stub or of its Card" starts no drag, and the test presses only the Stub's boxes.
  - `client/src/components/BoardColumn.test.tsx:205`, ATT-10.14. The title names two situations, and one render covers both. From the column's side they may be the same input.
  - `server/tests/routes/boards.test.ts:579-640`, BCU-1.11. The title orders "by its status first, then how it is tracked, then its workphase", and it creates no Quick item. BCU-1.13 checks the Quick placement.
  - `client/src/components/StubRows.test.tsx`'s DRAG-3.44 test checks the carried copy only, where the case names both Stub-row copies. The ghost's status is in `itemListOps.test.ts`'s DRAG-3.44 describe.
  - ATT-9.16 is `Open` in the catalog, and three client tests carry its ID (`itemListOps.test.ts` twice and `UnsortedBucket.test.tsx`).
  - `tests/ui/unsorted-filing.spec.ts:86-88`. The negated `not.toHaveAttribute('data-pending', 'true')` runs before `toBeVisible()`, so it passes while the Card isn't drawn yet. Swap the two lines.
  - `tests/ui/drag-7-overflow-row.spec.ts:334-337`. Its no-drag check has no frame wait, so `toHaveCount(0)` can pass before a drag that started has drawn (#33).
  - `tests/ui/drag-7-modal-sheet.spec.ts:136-138`, DRAG-7.28. R2's position, the baseline, is read once, possibly before the release's write lands, while R1's is polled.
  - `tests/api/itemReparenting.spec.ts:213-216`, ATT-5.16. The last loop asserts only a 400. `Z` is Done, so the refusal may come from another rule. The error text would show which.
- **For the PO, two wiki questions:**
  - **The two rules on where an item detached into a workflow is filed.** item-attachment §9 says a moving item that ends Free and arrives in a workflow "holds no workphase on arrival". §2a files a detach by the workphase its ancestor was shown in, or the first. Consider an Attached Active Workflow item detached as it moves from a project with no workflow into one with `W`. The code follows §2a (`itemHierarchy.ts:206-214`) and files it in `W`'s first workphase. The comment at 182-185 limits §9's rule to items already Free. Which rule wins there?
  - **The order several arriving descendants take.** item-positioning §7.3 says a moved item's detached descendants take the append fallback, and names no order among them. The code uses walk order (`itemHierarchy.ts:264-268`). D8's own arrival is oldest first.
- **For the Architect, evidence for the Code Reviewer's next evaluation:** #17's `columnWithForm` copied a shape the diff wrote twice, which code-readability's Review line names. #13's copied caller was in Phase 4's diff too. Each is one instance: evidence, not a miss.
- **For the Test Planner:** STAT-3.19's case line still reads `Planned` (the plan's Results name it as next).

## Close-out

Nathan's rulings are in [Story 5's close](../planning/epic-4-stories/story-5-close.md), "The close's list" (2026-12-22). Each row was checked against the code at `614cf799`: the fix is in the file the finding names, or the deferral's entry is in its destination.

| # | Finding | Ruling | Landed |
|---|---|---|---|
| 1 | `dragPickup.ts` Stub workphase comment | Taken | Batch 7.2, `9f94cde7` |
| 2 | `foldSheetAnswer`'s premise | Taken | Batch 7.2, `9f94cde7` |
| 3 | `getUnknownWorkphaseItemsFrom` "at its release" | Taken | Batch 7.2, `9f94cde7` |
| 4 | `validateHierarchyRequest`'s project comment | Taken | Batch 7.2, `9f94cde7` |
| 5 | `hierarchyFieldsSchema.trackingMode` comment | Taken | Batch 7.2, `9f94cde7` |
| 6 | `itemPositionScope.ts` header | Taken | Batch 7.2, `9f94cde7` |
| 7 | ATT-9.17 title and header | Taken | Batch 7.2, `9f94cde7` |
| 8 | `useBoardDnd.test.ts` §5a pointer | Taken | Batch 7.1, `c2f11aa0` |
| 9 | `items.tracking.test.ts` "Doing" | Taken | Batch 7.2, `9f94cde7` |
| 10 | `writeOk`'s comment | Taken | Batch 7.3, `b684f0e9` |
| 11 | `db/AGENTS.md` soft reference | Taken | Batch 7.2, `9f94cde7` |
| 12 | Four missing index pointers | Taken | Batch 7.2, `9f94cde7` |
| 13 | Copied MCP caller | Deferred (tier 2): STAT-3.16's test, which MCP Hardening already holds | [MCP Hardening](../planning/tech-debt-stories/hardening/mcp-hardening.md), Inbound deferrals, "From Epic 4 Story 5's close" |
| 14 | `columnHolding`, `emptyWorkflow` | Taken | Batch 7.2, `9f94cde7` |
| 15 | `placement.test.ts` pickup copies | Taken | Batch 7.1, `c2f11aa0` |
| 16 | `ItemDetailPanel.test.tsx` add-child | Taken | Batch 7.1, `c2f11aa0` |
| 17 | `columnWithForm` | Taken | Batch 7.1, `c2f11aa0` |
| 18 | `clickHeld` / `releaseHeld` | Taken | Batch 7.3, `b684f0e9` |
| 19 | `boards.spec.ts` setup | Taken, pulled forward from tier 2 | Batch 7.3, `b684f0e9` |
| 20 | `itemRowButton` written out | Taken in `drag-7-modal-sheet.spec.ts`. The 13 spellings outside the scope deferred (tier 2) | Batch 7.3, `b684f0e9`; [Drag Automation Hardening](../planning/tech-debt-stories/hardening/drag-automation-hardening.md), "Epic 4 Story 5's close — two from its audit" |
| 36 | Project-less parent (Covered by Cross-Project Item Moves) | No action: Covered by. Its comment, #4, was taken | [Cross-Project Item Moves](../planning/tech-debt-stories/hardening/cross-project-item-moves.md), entry 3, already there |
