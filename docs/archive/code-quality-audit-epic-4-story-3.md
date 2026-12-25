# Code Quality Audit: Epic 4 Story 3, Item Ordering and Placement

## Range and scope

- **Range:** `epic-4-story-2-audited..b0a92ec4`, 12 commits. The base tag sits on `5cf3acbb`, the commit that added Story 2's audit report and coverage review.
- **What the range holds:**
  - Story 2's Phase 8 fix batches 8.1–8.7 (`64a76a50`..`644670bf`) and its close (`d7e4bf8b`): the audit's comment and pointer fixes, the docs checker's title and tag parsing, the server tests' raw `postItem`, the shared E2E drag helpers, and the new surface tests for the status lists and carried Stubs.
  - Story 3's plan, wiki and test plan (`6c74bfda`, docs only, which no pass reads).
  - Story 3's Phases 3–5: the shared workflow-order append (`9de723d8`), a side alone and a create's placement for items (`d0e22b38`), and anchor-and-side placement for projects, with the sidebar's move request reshaped (`bdba972b`).
  - Phase 6's tests (`b0a92ec4`).
- **Files:** 123 to read, with 32 moved lines left out. The working tree was clean.
- **Run order:** the audit ran before the checklist's steps 2–6. The PO hasn't applied the handoff, so the built passages still carry their `**Planned:**` markers. The Test Planner's pass and the coverage review haven't run. The passes read only code, so the code and its tests were complete for them. The merge step judged the built passages from the handoff's list, and no coverage review was there to merge into, so test-title findings stay here. Tests the coverage review adds fall in the next audit's range.
- **The split:** the script's default config (`scripts/audit-scope/config.mts`), 22 instances. Correctness C1 got no files: the range's client source changes outside C2 were comments and imports only, which go to drift.

| Pass | Instances (files, changed lines, removal sites) |
|---|---|
| Correctness & Security | C1t (8, 107, 7), C2 (12, 306, 1), S1 (15, 388, 4), S1t (25, 1492, 88), E2E (36, 1040, 33), T (9, 412, 2) |
| Consistency & Drift | C1 (11, 39, 0), C1t (8, 107, 7), C2 (15, 312, 1), S1 (17, 397, 4), S1t (26, 1494, 88), E2E (36, 1040, 33), T (10, 413, 2) |
| Duplication & Abstraction | client-src (7, 114, 0), client-tests (13, 299, 8), server (40, 1880, 92), E2E (36, 1040, 33), T (9, 412, 2) |
| File Responsibility | client (9, 359, 8), server (22, 1779, 90), E2E (13, 928, 21), T (6, 386, 2) |

S1t's and the server instances' counts are mostly the contract snapshots.

**Files marked read whole:**
- **Client:** `lib/hierarchy.ts`, `api/generated.ts`, and the tests `App.pendingMove`, `sidebar/projectTreeUtils`, `sidebar/useProjectCollection`, `sidebar/useProjectDragReorder`, `workflow/popSession`, `workflow/useBoardDnd`.
- **Server:** `lib/itemCreate.ts`, `lib/itemHierarchy.ts`, `lib/mcpTools.ts`, `lib/projectPosition.ts`, `routes/projects.ts`, `schemas/items.ts`, `schemas/placementFields.ts` (new), `schemas/projects.ts`; the tests `routes/items.placement.test.ts` and `routes/projects.placement.test.ts` (new), `routes/items.status.test.ts`, `routes/items.test.ts`, `routes/items.workphase.test.ts`, `routes/projects.test.ts`, `contracts/compatibilityCases.ts`, `contracts/itemWriteCases.ts`, `contracts/projectWriteCases.ts`, `contracts/mcpTools.test.ts`, `fixtures.ts`, and the four contract snapshots.
- **E2E:** `api/itemPlacement.spec.ts` (new), `helpers/apiWriteScenario.ts`, `helpers/boardDragScenario.ts`, `helpers/boardDragSurface.ts`; the specs `drag-5-stub-detach`, `drag-7-hierarchy-modal`, `drag-attach-placement`, `drag-backlog-list`, `drag-band-contracts`, `drag-locked-contexts`, `drag-target-classification`, `project-tree-drag`, `stub-done-look`.
- **Tooling:** `scripts/check-docs/extract.mts`, `check.mts` and their tests, `bruno/projects/move-project.bru`, `server/contracts/openapi.json`.

## How it ran

- **The passes ran cold,** each with its scope file only, on 2026-12-16, in four waves. Three instances (drift E2E, drift C1t, file responsibility server) were stopped once by the usage limit and resumed where they stopped.
- **No correctness pass found a Fix Now defect.** Re-traced by hand: Correctness S1's position-0 claim (no write produces a 0, #25); the claims behind each Fix Now; and the notes the passes left for one another, which settled #1, #3, #6, #8 and #15.
- **What the merge step read:**
  - Story 3's plan: Goal, Scope, Inbound deferrals, Triage, the Living-docs handoff, Amendments, and the Phase 6 Review log entry on a shared `expectRefusal`.
  - Story 2's archived plan, for its audit's rulings and Phase 8's batches, since those batches are in this range. Story 2's audit report was archived with its Close-out table blank (see For other roles). Its rulings are in that plan's Triage.
  - The roadmap's Story 5 entry, for the routes from Story 2's audit.
  - No coverage review exists yet.

### Story 2's audit fixes in this range

Every finding Nathan took landed: #2–#7, #9, #10, #13–#16, #18–#21, #23–#25, #27, #35, #44's `extract.mts` and `check.mts` items, and most of #43. #43's completion-order wait landed as `tests/helpers/seed.ts::awaitClockPast`, not a `seedDoneInOrder`, so the sites still chain it by hand (#37). #32, routed to Story 3, landed in Phase 3 as `itemPositionScope.ts::appendToWorkflowOrder`.

### Story 3's Inbound deferrals and handoff

- **Inbound deferrals:** all are done. D5's reindex writes only `position` (`positionResolver.ts:296-302`), D6's `Item.positionScope` is required (`client/src/types.ts:61`), D7's ATT-1.26 surface runs are in `stub-done-look.spec.ts`, TC-3.6 is stamped at `items.positioning.test.ts:452`, and #32 is shared. The rest were closed or dropped in the plan.
- **Planned passages now built:** each has its wiki pointer at its enforcement site.
  - positioning §2: `schemas/placementFields.ts:3`, `domain/positioning.ts:7`.
  - positioning §3: `positionResolver.ts:3`.
  - positioning §4: `projectPosition.ts:29-30`.
  - positioning §6: `positionResolver.ts:297`.
  - item-positioning §2: `itemCreate.ts:37, 45`.
  - item-positioning §2.1: `itemHierarchy.ts:315`.
  - item-positioning §2.2: `schemas/items.ts:51`.
  - project-tree §5: `routes/projects.ts:48`.
  - project-tree §6: `routes/projects.ts:139`, `schemas/projects.ts:50`.

### Matched to rulings already made, so not new findings

- **"Place by side, or else append" in `applyHierarchyRequest`'s two appends** (Duplication-server Watch 2, `itemHierarchy.ts:428-434` and `:448-451`): Story 3's Triage, Phase 3. Nathan dropped it: the order is defined once in `positionScopeFor`. The pass's other half, `itemCreate.ts` and `projectPosition.ts`, is new (#29).
- **The generated create contract takes an anchor with no side** (Correctness-T's note): Story 3's Triage, Phase 4, "the contract", left as shipped.
- **`itemHierarchy.ts` owns the create-shared rules beside the primitive** (File Responsibility server Watch 1): Story 2's audit #31, deferred to the roadmap's Story 5 entry, which names it.
- **A shared `expectRefusal`** was a Code Reviewer Consider in Phase 6 that the QA Engineer declined ("a refactor outside this story"). That was the writer's call, not a Triage ruling, so it stays a finding (#21) and cites the Consider.

## Findings

### Fix Now: comments, names and titles wrong about the code

#### 1. `projectAnchorRefusal` gives the wrong reason its check can't go stale `[Orchestrator, from Correctness S1's note]`
- **Where:** `server/src/lib/projectPosition.ts:56-58`: "Checked against plain `db`, before the write's transaction opens, so what's checked can't change between this check and the writes that use it."
- **Problem:** checking before the transaction opens isn't what keeps the check current. What does is that the handler is synchronous on better-sqlite3, so nothing can interleave a write between the check and the transaction. `reorder.ts:24-31` gives that reason. Phase 5 rewrote this comment and kept the old wording.
- **Fix:** give that reason, as `reorder.ts` does.

#### 2. The Bruno anchor variables are in no environment, and the test that records it miscounts them `[Correctness T + Drift S1t]`
- **Where:** `bruno/projects/move-project.bru:16` (`{{anchorProjectId}}`) and `bruno/items/move-item.bru:16` (`{{anchorId}}`); `bruno/environments/local.bru` declares neither, nor `update-item.bru`'s `{{parentItemId}}`. `server/tests/contracts/brunoRequests.test.ts:254-259` records the gap as a limitation "the collection's author closes by declaring the four". The assertion at `:271` lists three.
- **Problem:** the comment's count is wrong, which is Fix Now on its own. Underneath it, the Move Project request a reader opens to try the new placement sends its anchor unresolved, and the 400 that comes back names the anchor rather than the missing setup.
- **Fix:** declare `anchorId:`, `anchorProjectId:` and `parentItemId:` in `local.bru`'s `vars`, beside the others left empty, so the test's expected list becomes `[]` and its comment can say every variable is declared. At the least, "the four" becomes "the three".

#### 3. `update-item.bru` says an edit refuses a placement, and an edit ignores it `[Orchestrator, from Drift T's note]`
- **Where:** `bruno/items/update-item.bru:27-28`: "Placement isn't accepted here."
- **Problem:** `PUT /items/:id` ignores `anchorId` and `side` (`schemas/items.ts:161-162`: "is not part of an edit and is ignored"). "Isn't accepted" reads as a 400.
- **Fix:** "A placement is ignored here: move the item to place it (see Move Item)."

#### 4. `PlacementOver`'s comment says a ghost with nothing under it sits at `'existing'` `[Drift C1]`
- **Where:** `client/src/components/workflow/placement.ts:65-70`.
- **Problem:** with `over` null, `placementFor` returns the held placement, or else `noAnchorSlot`'s answer. That answer is `'append'` for a Stub previewing Free and for an item with no position, as the comments at `:43-55` and `:84-87` say.
- **Fix:** "the ghost sits at the no-anchor fallback (`noAnchorSlot`)".

#### 5. `mcpTools.test.ts` says every non-enumerated argument gets a string `[Drift S1t]`
- **Where:** `server/tests/contracts/mcpTools.test.ts:162-163`. A boolean gets `true` (`:164`), as the comment at `:258-259` says of the sibling.
- **Fix:** "…an enumerated field's first value, `true` for a flag, and a string for the rest."

#### 6. A variable named `reopened` holds a move to Done `[Orchestrator, from Correctness S1t's note]`
- **Where:** `server/tests/contracts/mcpTools.test.ts:567`. The item is Active before the call, and the move sets `status: 'done'`.
- **Fix:** `completed`.

#### 7. `apiContracts.test.ts` says every other item and project write is checked for no `reindexed` `[Drift S1t]`
- **Where:** `server/tests/contracts/apiContracts.test.ts:130-131`. `:123` checks only `post` and `put` cases from the two write tables, so a successful move, which this story's side-alone cases add, is never checked for a missing `reindexed`.
- **Fix:** "every other successful create and edit", or extend the check to the move cases.

#### 8. TREE-6.1's comment says each move starts from one state `[Drift S1t, which tagged it Informational]`
- **Where:** `server/tests/routes/projects.test.ts:376-377`: "each move is made from this one starting state." The second move runs after the first has moved X to the top level. The expected 2.5 is the same either way, but the comment misdescribes the Given.
- **Fix:** "the two moves are made in turn".

#### 9. A comment about `cardPopInDelayMs` sits above `popThrough`, which doesn't read it `[Drift E2E]`
- **Where:** `tests/helpers/boardDragScenario.ts:24-31`, directly above `popThrough` (`:33`, `clocksMargin(tuning.popDelayMs, tuning.popInDelayMs)`). The line describing `popThrough` is `:32`.
- **Fix:** move the block to the presets that set the clock (`tests/helpers/dragGesture.ts`, `NO_POP` and the rest), or delete it.

#### 10. A comment about the tier strengths sits above a test of the carried branch `[Drift C2 + Duplication client-tests]`
- **Where:** `client/src/components/sidebar/useProjectDragReorder.test.ts:815-816`, above the TREE-1.14/1.15 test. It belongs to `describe('the strengths')` at `:847`, which has its own comment at `:853`.
- **Fix:** delete `:815-816`.

#### 11. A `TREE-1.14` describe says a cyclic release is refused, and none of its tests releases one `[Drift C2]`
- **Where:** `useProjectDragReorder.test.ts:1220`. Its tests check that an answer's project is drawn under X, isn't in the held branch, and joins it at the next pickup. The cyclic refusal is in `App.pendingMove.test.tsx:542`.
- **Fix:** title the describe by what it checks, keeping the ID.

#### 12. TREE-9.4's comment says the last scenario moves X in, and two do `[Drift C2]`
- **Where:** `client/src/components/sidebar/useProjectCollection.test.ts:57`; the scenarios at `:92` and `:97`.
- **Fix:** "until the last two scenarios".

#### 13. `watchRenders`' comment says it mounts the hook as StrictMode does `[Drift C2]`
- **Where:** `useProjectCollection.test.ts:245-246`. `reactStrictMode` defaults to false, and only `openWithFirstReadHeld` sets it.
- **Fix:** move the StrictMode sentence onto `openWithFirstReadHeld`.

#### 14. A TREE-4.12 title says the moves are left unchanged, and the test never checks them `[Drift C2]`
- **Where:** `client/src/lib/hierarchy.test.ts:258`, "does not change the nodes or the moves it is given…".
- **Fix:** assert the moves are unchanged, or drop "or the moves".

### Fix Now: structural

#### 15. `childIds` re-derives the sidebar's order, its copy differs, and its comment says it matches `[Duplication client-tests + Orchestrator]`
- **Where:** `client/src/components/sidebar/useProjectCollection.test.ts:27-32`, used by `childrenOf` (`:47`) and `expectMoveDrawn` (`:292`, `:295`).
- **Problem:** "in the order the sidebar draws them", but it sorts by position alone. The sidebar breaks ties by `createdAt` (`lib/hierarchy.ts::byPositionThenCreatedAt`) and lays pending moves over by slot (`sortedChildrenByParent`). A fixture with a tie, or a render with a move still out, gets an order the sidebar never draws.
- **Fix:** `projectTreeUtils.ts::fullChildrenOf(rows)(parentId)`.

#### 16. The project route tests copy their helpers between two files, and the copies of `placeOf` differ `[Duplication server]`
- **Where:** `server/tests/routes/projects.placement.test.ts:11-20` (new) and `projects.test.ts:35-49`. `ProjectBody`, `listProjects` and `moveProject` are the same in both, with about 100 callers between them. `placeOf` reads `GET /api/projects/:id` in one (`projects.test.ts:43`) and the whole list in the other (`projects.placement.test.ts:17`). `projects.test.ts:514`, written in Phase 5, sends an inline move beside its own `moveProject`.
- **Fix:** the project helpers in `server/tests/fixtures.ts` beside `postItem`, `move` and `put`, through `connect(app)`, with one `placeOf`, imported by both files.

#### 17. `held<T>()` is copied in three client tests, and one copy has no `reject` `[Duplication client-tests]`
- **Where:** `client/src/App.pendingMove.test.tsx:89-97`, `sidebar/useProjectCollection.test.ts:14-22`, `workflow/useBoardLoad.test.ts:15-21`. Each has several callers.
- **Fix:** one `held<T>()` in `client/src/test/`, imported by all three.

#### 18. `treeOf` is copied, with a third variant `[Duplication client-tests]`
- **Where:** `App.pendingMove.test.tsx:225-227` and `useProjectCollection.test.ts:24-25`, each with several callers; `useProjectDragReorder.test.ts:14-16`'s `tree()` builds the same from `[id, parentId]`.
- **Fix:** one builder in `client/src/test/projectFixture.ts` beside `makeProject`, with `position` optional.

#### 19. `useProjectDragReorder.test.ts` drives the hook through two harnesses that already disagree `[Duplication client-tests]`
- **Where:** `sidebarDrag` (`:23-83`) and `liveDrag` (`:1163-1212`), plus three inline renders (`:695-704`, `:799-805`, `:821-826`) and `projectTreeUtils.test.ts:145-148`'s `between`.
- **Problem:** `slot()` leaves out no id in `sidebarDrag` (`:69`) and the picked-up id in `liveDrag` (`:1196`), so after a release the two answer differently. The seed depth comes from the flat list on every hover in one (`:43`) and the drawn list at pickup in the other (`:1183`). A change to the hook's signature is made at five sites.
- **Fix:** one harness with `collapsed` and `depthCap` options and one `slot()` that leaves out the id picked up. The three inline tests use it. It's the larger fix here, so it may wait for #39's split of this file.

#### 20. `dragOverP` copies `startDrag` `[Duplication client-tests]`
- **Where:** `client/src/components/workflow/useBoardDnd.test.ts:321-336`, written in Story 2's batch 8.6, against `startDrag` at `:72-77`; four callers. Its board literal (`:324-327`, again at `:448-451`) repeats `boardWithCap` (`:25-26`) with one more column.
- **Fix:** call `startDrag`, give `boardWithCap` an optional `columns`, and give `pickupOf` an optional point so `dragNamingP` can call `startDrag` too.

#### 21. A JSON refusal is asserted at seven sites, and the copies check different things `[Duplication E2E]`
- **Where:** `tests/api/itemPlacement.spec.ts:15-20` (`refusedMove`, Phase 6), `itemUnreadFields.spec.ts:94-97`, `apiRequestReferences.spec.ts:47-49, 76-78, 115-117, 141-143`, and `apiRequestValidation.spec.ts:23-30` (`expectRefusal`).
- **Problem:** only `expectRefusal` checks that `error` is a non-empty string and prints the body on failure, so a refusal with no `error` passes everywhere else.
- **Fix:** `expectRefusal(response, status)` in a shared helper, called at every site. `refusedMove` can send through `itemStatusSetup.ts::moveItemRaw`. Declined once as outside Story 3 (Phase 6 Review log, Consider 2), and now the audit's.

#### 22. Drag helpers made shared are still written out inline `[Duplication E2E]`
- **Where:**
  - `boardDragSurface.ts::holdMoveOf`'s exact call at `drag-8-carried-branch.spec.ts:261, 332, 333, 640`, `drag-layer-transitions.spec.ts:304`, `drag-target-classification.spec.ts:697-706` and `unsorted-filing.spec.ts:77`.
  - `answerHeldMove`'s let-through at `drag-8-carried-branch.spec.ts:365-367, 665-667` and `drag-target-classification.spec.ts:736-738, 749-751`.
  - `boardLocators.ts::itemRowButton` at `overflowTree.ts:72`, `dragTargetScenario.ts:225, 243`, `drag-forced-stop.spec.ts:232`, and two copies of a local `pickUpRow` (`drag-7-hierarchy-modal.spec.ts:98-99`, 15 callers; `drag-7-modal-sheet.spec.ts:32-33`).
  - `pickUpTargetCard`'s locator at `drag-8-carried-branch.spec.ts:851, 1046` and `drag-target-classification.spec.ts:510`.
- **Problem:** `tests/AGENTS.md`: never hand-roll a gesture a helper already does. Phase 6's disposition left the `holdNextWrite` copies "as optional cleanup".
- **Fix:** call the helpers; one shared `pickUpRow` on `itemRowButton`; a `cardTitle(page, card)` locator for the conditional pickups.

#### 23. `itemStatusCompletion.spec.ts` keeps a local `awaitClockPast` `[Duplication E2E]`
- **Where:** `tests/api/itemStatusCompletion.spec.ts:28` (`after`), three callers, against `seed.ts::awaitClockPast` (`:213-215`, from Story 2's batch 5).
- **Fix:** import it and delete `after`.

#### 24. An inline `expectOneZone` in DRAG-3.38 drops the helper's no-divider check `[Duplication E2E]`
- **Where:** `tests/ui/drag-backlog-list.spec.ts:692-695`, against `boardDragScenario.ts::expectOneZone` (`:197-203`), which the same file calls at `:651` for the same list.
- **Fix:** `const zone = await expectOneZone(region, h);`, keeping the label check.

### Watch List

#### 25. The resolver reads a position of 0 as none, and the anchor check accepts it `[Correctness S1]`
- **Where:** `server/src/lib/positionResolver.ts:142, 165` (`!row?.position`) and `:279` (`!newLast`), against `anchorRefusal` (`:117`), which refuses only `null`.
- **Scenario:** an anchor at 0 passes the check, and `getTargetPosition` throws inside the transaction, so the answer is a 500. No write produces a 0: an append starts at 1, `coarsestFit` returns only values strictly above its floor of 0, and a reindex numbers from 1. Only the test route's pin (`testHelpers.ts:43, 54`) or old data can.
- **Fix:** compare with `null` in the three places. Can ride along with #26.

#### 26. A cross-workflow reparent rebuilds the workflow order once per arriving descendant `[Correctness S1]`
- **Where:** `server/src/lib/itemHierarchy.ts:378`, calling `appendToWorkflowOrder` (`itemPositionScope.ts:64-72`) per row: an ancestor walk and two full scans each, inside the transaction. `deepSeed.ts:228` does the same, dev-only.
- **Fix:** build the scope once and call `resolveAppendPosition` per row, or give `appendToWorkflowOrder` a prebuilt scope.

#### 27. A sidebar drag can anchor on a project whose own move hasn't reached the server `[Correctness C2]`
- **Where:** `client/src/components/sidebar/useProjectCollection.ts:101-119` (`writeInTurn` queues by the moved id only), `:177-193`; the anchor comes from `projectTreeUtils.ts:92-98` with the moves laid over, as `useProjectDragReorder.test.ts:1116-1128` pins.
- **Scenario:** rename Q (slow), drag Q under P (queued behind the rename), drag X in beside Q. X's move goes first and is refused as outside the scope, and X jumps back.
- **Fix:** make the move wait on the anchor's write tail too, or accept it: the failure rolls back and re-reads.

#### 28. A parent edit landing while a move is out can draw a cycle, and both projects vanish until the refusal `[Correctness C2]`
- **Where:** `useProjectCollection.ts:199`, `client/src/lib/hierarchy.ts:91-103`. Y's edit under X lands while X's move under Y is out; neither is reachable from the top, so both subtrees disappear for one round trip.
- **Fix:** skip laying over a move whose parent is inside the moved node's subtree.

#### 29. "Place by side, or else append" is written in the create and the project position too `[Duplication server]`
- **Where:** `itemCreate.ts:131-136` and `projectPosition.ts:39-43`; `itemCreate.ts::createPosition` reaches one scope two ways (`createScope(false, …)` builds the SQL `appendToWorkflowOrder` does). The two `itemHierarchy.ts` sites are Triage's dropped item.
- **Fix:** a table-generic `resolvePlacedPosition(table, scope, tx, placement, reindexed)` in `positionResolver.ts` for these two.

#### 30. The create decides for itself whether an item holds a place `[Duplication server]`
- **Where:** `itemCreate.ts:117-119` (`inOrder`), beside `itemPositionScope.ts::classifyPositionScope` (`:26-36`), which labels the response. If they drift, a create stores a position its response calls `'none'`.
- **Fix:** `classifyPositionScope(…) !== 'none'`. Can ride along with #29.

#### 31. The item and project move parsers run the same steps, built slightly differently `[Duplication server + Duplication T]`
- **Where:** `schemas/items.ts:92-124` and `schemas/projects.ts:60-88`; the anchor-without-side line three times (`items.ts:103`, `projects.ts:84`, `placementFields.ts:61`). The differences (an array guard in one, a closing aggregate parse in the other) can't be reached through either route.
- **Fix:** `anchorWithoutSideError(fields)` in `placementFields.ts`, and optionally a shared move-parse step.

#### 32. A project edit and a project move each decide when to keep the place `[Duplication server]`
- **Where:** `routes/projects.ts:119, 123` and `:173, 180-182`, outside `resolveProjectPosition`, whose header (`projectPosition.ts:26-31`) promises one resolution. They agree.
- **Fix:** a `projectPositionAfter(...)` that returns the kept place.

#### 33. Server item tests copy fixtures they could call `[Duplication server]`
- **Where:** `items.placement.test.ts:430` (a local `updatedAt` reader beside the imported `getRow`) and `items.test.ts:522-612` (six inline moves beside `fixtures.ts::move`).

#### 34. The optional anchor-and-side pair is typed three times `[Duplication client-src]`
- **Where:** `client/src/api/transportTypes.ts:35-36, 53-54`, `client/src/lib/hierarchy.ts:56-57`. `PendingMove` is `{ id } & MoveProjectInput` in shape, so a field added to the input drops silently from it.
- **Fix:** a `PlacementInput` type in `transportTypes.ts`.

#### 35. `slotFor`'s anchor branch is `gapIndexFor` line for line `[Duplication client-src]`
- **Where:** `lib/hierarchy.ts:108-115` and `lib/hierarchyPlacement.ts:130-134`. Their fallbacks share a value for different reasons.
- **Fix:** loosen `gapIndexFor`'s rows to `{ id }[]` and call it.

#### 36. Client test repeats `[Duplication client-tests]`
- `useBoardDnd.test.ts`'s held column-reorder setup six times (`:515-522`, `:562-568`, `:641-649`, `:689-695`, `:708-714`, `:726-732`). Can ride along with #20.
- DRAG-1.37's zero-clock tuning and points twice (`useBoardDnd.test.ts:420-427`, `popSession.test.ts:492-499`), for `popFixtures.ts`.
- `popSession.test.ts`'s zoom-hold shape eight times and its cue setup six times; it rebuilds `backlogList` at `:328-330`.
- The pending-move fold restated in tests (`useProjectDragReorder.test.ts:29, 1167`, `hierarchy.test.ts:174`) against `useProjectCollection.ts:199`.
- `useProjectDragReorder.test.ts`'s four id helpers (can ride along with #19); `hierarchy.test.ts`'s `nodes` fixture three times; `useProjectCollection.test.ts`'s three render harnesses.

#### 37. E2E repeats `[Duplication E2E]`
- The cue-holds-still block (`drag-backlog-list.spec.ts:483-509` against `drag-zoom-cues.spec.ts:108-132`) and the await-the-cue pair, 8 times.
- Done lists seeded in completion order by hand about 12 times in 7 files, chaining `awaitClockPast` (Story 2's #43 landed the wait, not a `seedDoneInOrder`).
- The pop-out-then-into-a-list gesture in five files; DRAG-3.33's empty-zone body in two (`drag-backlog-list.spec.ts:631-664`, `drag-band-contracts.spec.ts:118-157`); DRAG-2.12's and 2.23's skeleton.
- `drag-7-hierarchy-modal.spec.ts`'s R2 aim four times and modal opener about 12; the Free Card Z fixture and `HOLD_QUICK`/`QUICK` twice in the drag-7 files; the `Box` shape inline twice.
- `itemPlacement.spec.ts:27-30` re-implements `seedPositionedItems`; the project-move checks hand-written in three project-tree specs, with copies that differ; `stub-done-look.spec.ts::pickUpStub` (can ride along with #22); `drag-7-hierarchy-modal.spec.ts:205`'s hand-written `expectDrawnDone`.

#### 38. The docs checker's two title walks and two body checks `[Duplication T]`
- `extract.mts::titlePieces` (`:448-461`) and `openingsOf` (`:478-502`) each decide what counts as a title; a form added to one makes the checker and the catalog disagree. A shared `titleShape(expr)`, or a test that every opening `openingsOf` expands is one `isTitle` accepts.
- `passesBody` (`:384-388`) and `tagsOf`'s `beforeBody` (`:409`) differ at four or more arguments: `beforeBody = passesBody(args.slice(2), [])`.
- `openingsOf`'s cap written twice (`:482`, `:487-490`).

#### 39. Files to split when next reworked `[File Responsibility]`
- **`server/tests/routes/items.status.test.ts`** (773): its "order and placement across statuses" block (`:543-773`) and STAT-5.6/5.9's placement refusals belong beside `items.placement.test.ts`. **`projects.test.ts`** (877): the older move tests and the depth cap (`:588-709`). **`items.test.ts`** (820): the delete cascades (`:648-820`).
- **`client/src/lib/hierarchy.ts`** (276): the pending-move overlay as `pendingMove.ts`, when the overlay next changes. **`useProjectDragReorder.test.ts`** (1525, for a 246-line hook): split by its five groups, its harness first moved to `client/src/test/` (with #19).
- **`tests/ui/drag-7-hierarchy-modal.spec.ts`** (1246): the leaving cluster (`:444-673`). **`tests/helpers/boardDragScenario.ts`**: its generic board helpers (`columnKeyOf`, `gapBeside`, `emptyBodyPoint`) to `boardDragSurface.ts`, leaving it the band scenario its header names (can ride along with #9). **`boardDragSurface.ts`** (271): the move-write holds as their own module past about 350 lines.
- **`scripts/check-docs/extract.mts`** (503): the test-declaration reader (`:259-502`) as `testCalls.mts`, with its tests. #38 straddles the seam.

### Informational

- **Checked, and sound:** the create and move placement paths (refusal before the transaction, resolution inside it, the create's check matching `resolveCreatePlacement`, `placementRefusal` agreeing with `applyHierarchyRequest`); an empty-string or self anchor refused before any write; every placement test setup and its arithmetic; the snapshots' lack of 500s; the sidebar's `slotFor`, `releaseOf` and `reorder`; the E2E holds and clock waits; the docs checker's new readers; and module headers, route comments, MCP tool descriptions, Bruno docs and `AGENTS.md` lines, with no stale `prevId`/`nextId` left.
- **Small and not worth a fix on their own:** `positionResolver.ts:141, 143` print `[object Object]` for the table and scope (can ride along with #25); `positionResolver.ts:43-54` calls an optional `anchorId` "nullable"; `releaseHeld` has no `try/finally` around its hold (`boardDragSurface.ts:132-145`); a fixture in `useProjectCollection.test.ts:219-241` answers with positions its requests couldn't produce; `compatibilityFixture.ts:50-52` builds Previous after Moving, unlike the item fixture of the same names, and a comment giving the order would stop a future case assuming otherwise; `extract.mts:271`'s "outermost first"; `create-item.bru:27-29` doesn't say `projectId` takes `null`; `placement.test.ts:461` could use `stubItem`.
- **Docs checker edge cases no test hits:** a title spread over lines gets its finding on the wrong line (`extract.mts:245-251`), and Vitest's `it(name, fn, TIMEOUT)` with a named timeout reads as unreadable tags (`:404-411`, named at `:398-403`).
- **Considered and not worth doing:** the generated contract's repeated fields; the sidebar sorting its small tree two or three times a render; the per-entity anchor refusal messages, `excludeId` lines and contract case tables; the four Bruno files each stating the placement rule; and the remaining files each pass read, which own one concept.

## For other roles

- **QA Engineer, then the Test Reviewer** (tests that may not prove their case, for the coverage review):
  - `server/tests/routes/items.status.test.ts:266`, STAT-5.9's last refused case: a reparent into a project with no workflow may be refused by the cross-workflow guard first, and the test asserts the status only. `items.placement.test.ts:164-173`, TC-2.51, also asserts status only.
  - `client/src/components/workflow/useBoardDnd.test.ts:372-399`: "the next pickup holds nothing" holds whether or not the cancel cleared anything (`useBoardDnd.ts:630` resets it on pickup).
  - `client/src/lib/hierarchy.test.ts:245-247`, TREE-4.12: anchors after p3, already last, so it can't tell the anchor's slot from going last.
  - `tests/ui/stub-done-look.spec.ts:319`: the Given's `parentId` is checked against the create response's own value.
  - `tests/ui/drag-attach-placement.spec.ts:43-51`: `expectOnlyChildrenChanged` compares the parent's `updatedAt`.
  - Possible overlaps in `useProjectDragReorder.test.ts`: TREE-2.6 (`:798`, `:1435`), TREE-1.14/1.15 (`:819`; `:1220`, `:1256`), TREE-1.16 (`:706`, `:714`; `:1325`); and DRAG-4.41 at `popSession.test.ts:327-341` against `:269-274`.
  - The item create's contract cases have no numeric-side or null-anchor-with-side case (`itemWriteCases.ts:180-227`); the project create's do (`projectWriteCases.ts:123, 153`).
  - `items.status.test.ts:187, 544, 750, 759` carry no case ID beside neighbors that do.
  - `tests/ui/drag-7-hierarchy-modal.spec.ts:1025`, DRAG-7.10's `test.skip`, gives no reason or deferral (`.claude/guides/deferral.md`).
- **Test Planner, at its pass:** tests now carry TC-2.56, TC-2.57, TC-3.6, TREE-1.14, TREE-9.4 and DRAG-4.23, which the catalog shows `Open`. The coverage review settles their statuses.
- **Architect:**
  - The roadmap's Story 5 entry cites `itemHierarchy.ts` by line numbers Story 3 has moved, for Story 2's #31 (`:245`, `:202-203`, `:254, 267`, `:43-64, 74-83, 182-268`) and #33 (`:251-252`, `:386-390`, `:361, 369`, `:145`, `:355`). The symbols they name still exist.
  - Story 2's audit report went to the archive with its Close-out table blank. Phase 8 had the Auditor fill it after batch 8, and that step was missed. The rulings survive in the archived plan's Triage, and every taken finding is checked as landed above.

## What the Code Reviewer should have caught

Each was in a diff that wrote it:
- **#1** (Phase 5 rewrote the comment and kept its old reason) and **#2**'s count (Phase 6 changed the assertion under it).
- **#4** (batch 8.1 edited a line of the comment) and **#5** (Phase 4 edited the line under it).
- **#16**'s inline move at `projects.test.ts:514` and the copied helpers in the new `projects.placement.test.ts` (Phase 5).
- **#20** (batch 8.6), and **#21** and **#22**, raised and declined at Phase 6's review.

The pattern Stories 1 and 2 showed continues: a comment left behind when the code under it changes.

## Close-out

Filled in as the audit closes. One row per required finding.

| # | Finding | Tier | Lean | Ruling | Landed in |
|---|---|---|---|---|---|
| 1 | `projectPosition.ts`'s stale-check reason | Fix Now | take | Taken (batch 7.2, riding along) | 7.2 |
| 2 | Bruno anchor variables undeclared; "the four" | Fix Now | take | Taken (7.3) | 7.3 |
| 3 | `update-item.bru`'s "isn't accepted" | Fix Now | take | Taken (7.3) | 7.3 |
| 4 | `PlacementOver`'s `'existing'` | Fix Now | take | Taken (7.3) | 7.3 |
| 5 | `mcpTools.test.ts`'s sample-value comment | Fix Now | take | Taken (7.3) | 7.3 |
| 6 | `reopened` for a move to Done | Fix Now | take | Taken (7.3) | 7.3 |
| 7 | `apiContracts.test.ts`'s "every other write" | Fix Now | take | Taken (7.3) | 7.3 |
| 8 | TREE-6.1's "one starting state" | Fix Now | take | Taken (7.1, riding along) | 7.1 |
| 9 | The orphaned comment above `popThrough` | Fix Now | take | Taken (7.5, riding along) | 7.5 |
| 10 | The misplaced strengths comment | Fix Now | take | Taken (7.4, riding along) | 7.4 |
| 11 | TREE-1.14's describe title | Fix Now | take | Taken (7.4, riding along) | 7.4 |
| 12 | TREE-9.4's "last scenario" | Fix Now | take | Taken (7.4, riding along) | 7.4 |
| 13 | `watchRenders`' StrictMode comment | Fix Now | take | Taken (7.4, riding along) | 7.4 |
| 14 | TREE-4.12's "or the moves" | Fix Now | take | Taken (7.4) | 7.4 |
| 15 | `childIds`' order | Fix Now | take | Taken (7.4) | 7.4 |
| 16 | Project route-test helpers copied | Fix Now | take | Taken (7.1) | 7.1 |
| 17 | `held<T>()` copied | Fix Now | take | Taken (7.4) | 7.4 |
| 18 | `treeOf` copied | Fix Now | take | Taken (7.4) | 7.4 |
| 19 | Two drag harnesses in `useProjectDragReorder.test.ts` | Fix Now | take the `slot()` agreement; the harness may wait for #39's split | Taken in part (7.4): the `slot()` agreement. The harness merge is dropped: no story reworks the file | 7.4 |
| 20 | `dragOverP` copies `startDrag` | Fix Now | take | Taken (7.4) | 7.4 |
| 21 | JSON refusal asserted seven ways | Fix Now | take | Taken (7.5), at six sites: the seventh, `itemUnreadFields.spec.ts:94-97`, went with TC-2.44's test | 7.5 |
| 22 | Drag helpers written out inline | Fix Now | take | Deferred to Drag Automation Hardening, whose "Epic 4 Story 3's close" section names it | — |
| 23 | Local `awaitClockPast` | Fix Now | take | Taken (7.5) | 7.5 |
| 24 | Inline `expectOneZone` | Fix Now | take | Taken (7.5) | 7.5 |
