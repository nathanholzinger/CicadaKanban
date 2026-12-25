# Code Quality Audit: Epic 4 Story 4, Stub Checkboxes

**Range:** `epic-4-story-3-audited..821554cd`. That's 13 commits. The base is the tag `epic-4-story-3-audited`, on `739d89cb`.

**What the range holds:**
- Story 3's fix batches 7.1–7.5 (`fe72ff9a`, `1de7609e`, `a2ffeaf5`, `e86eb4b4`, `a0c3604f`) and its close (`c4986fe8`).
- Story 4's Phases 1–6 (`91b52a5a` to `821554cd`), with B13's fix (`7c3f7e51`):
  - the Stub's checkbox and its write (`useBoardDnd.ts::checkStub`);
  - the status readers it draws from (`lib/effectiveStatus.ts::stubCheckOf`, `itemListOps.ts::stubCheckReader`, `StubCheckContext`);
  - the four routed board findings (#1, #22, #36, #40), and Story 1's answer fold;
  - their Vitest and Playwright tests.

**What the passes got:** 75 files, from `npm run audit:scope`.
- **Changed lines:** about 2,620 (2,621 in the drift scopes), with 47 removal sites. 25 moved lines were left out. No file was deleted or renamed.
- **Read whole (27 files):**
  - **Client:** `BoardView.tsx`, `StubRows.tsx`, `EffectiveStatusContext.ts`, `itemListOps.ts`, `useBoardDnd.ts`, `lib/effectiveStatus.ts` and `test/heldPromise.ts` (new).
  - **Client tests:** `App.pendingMove.test.tsx`, `HierarchyModal.test.tsx`, `KanbanCard.test.tsx`, `useProjectCollection.test.ts`, `useProjectDragReorder.test.ts`, `HierarchyModalContext.test.ts`, `itemListOps.test.ts`, `itemWriteReconciliation.test.ts`, `useBoardDnd.test.ts` and `effectiveStatus.test.ts`.
  - **Server tests:** `fixtures.ts`, `items.placement.test.ts` and the `apiItemWrites` snapshot.
  - **E2E:** `boardDragSurface.ts`, `stopRun.ts`, `drag-descendants-placement.spec.ts` and `stub-done-look.spec.ts`, plus three new specs: `drag-7-modal-checkbox.spec.ts`, `stub-checkbox-writes.spec.ts` and `stub-checkbox.spec.ts`.

**The split:** the script's default config, 22 instances.
- **Correctness and Drift:** seven each. C1 is client code, C2 is the client lib and the sidebar and App tests, C1t is the board's client tests, S1 is server code, S1t is server tests, E2E is Playwright, and T is Bruno.
- **Duplication:** five: client-src, client-tests, server, E2E and T.
- **File Responsibility:** three: client, server and E2E.
- They were launched in waves of about five, correctness first.

**How it ran:**
- **Cold:** the passes ran with no plan, earlier audit, ledger or wiki page.
- **Re-traced by hand:** each Fix Now below, and the claims that changed a tier: the re-drag fixture's comment (#6), the console spies' removal site (#29) and `seedCheckedTree`'s setup (#19).
- **What the merge step read:**
  - Story 4's plan: Inbound deferrals, Amendments, Triage and the Living-docs handoff.
  - The coverage review, [`coverage-review-story-4-stub-checkboxes.md`](coverage-review-story-4-stub-checkboxes.md).
  - Story 3's Triage rulings, for the routes its batches carried.
  - No other story in the range closed without an audit of its own.
- **Merged into the coverage review:**
  - The drift pass's finding on `client/src/components/workflow/useBoardDnd.test.ts:917` goes into Proposed Internal Mappings 1 (DRAG-6.27). The title says the drag stops "before the reload", but the test checks only that both happen, not their order.
  - That entry describes the test as covering the report "before the reload". The order is real in the code: `useBoardDnd.ts::resyncBoard` cancels, reports and then loads.
  - The QA Engineer's notes are in the Triage of [the close's plan](../planning/epic-4-stories/story-4-close.md): the harnesses' `previewPlacement` wiring (#14), and three tests that may not prove what they say (`server/tests/routes/items.test.ts:527-532`, DRAG-6.36's `seen > 0`, and `client/src/lib/hierarchy.test.ts:258`'s TREE-4.12).

**What the merge step found:**
- **Each Inbound deferral is done, or re-routed to a destination that names it:**
  - #1 closes the modal through `renderedIsStub` (`HierarchyModalContext.ts:47-66`).
  - #22's carried copy reads its pickup's drawn status.
  - #36's `CardListRenderProps` is spread whole. The tower split was re-routed to `mvp-deferrals.md`.
  - #40's `getAncestors` takes a lookup.
  - Story 1's fold is one `foldAnswer` (`useItemManagement.ts:95`).
  - ATT-1.25 has its surface test (`tests/ui/stub-checkbox.spec.ts:167`).
- **Each Planned passage now built** has its `wiki <page> §N` pointer at its main enforcement site:
  - item-attachment §12 at `StubRows.tsx:56` and `lib/effectiveStatus.ts:45`;
  - item-status §4.6 at `lib/effectiveStatus.ts:49`;
  - board-drag-interaction §5a at `StubRows.tsx:62` and `KanbanCard.tsx:303`;
  - §9 at `HierarchyModalContext.ts:47`;
  - §10 at `useBoardDnd.ts:780`.
- **No correctness finding was filed,** so no wiki classification was needed. Two correctness Watch items match Triage items already ruled (#26).

## Fix Now

All five are in test code. None is a correctness defect.

### Drift

#### 1. `stub-checkbox.spec.ts`'s header says the box's look is open and that nothing reads how a row is drawn [Consistency & Drift]

- **Where:** `tests/ui/stub-checkbox.spec.ts:52-55`, against `drawnAs` at `:130-145`.
- **Problem:** the header is wrong in two places.
  - It says "The box's look is open". The PO's close made the look a rule: wiki item-attachment §12 names the browser's own checkbox, and the disabled one greyed.
  - It says the spec reads the states "never how either is drawn". `drawnAs` reads the title's computed `color`, `textDecorationLine` and `opacity`, and ATT-13.1 and ATT-13.3 compare two rows by it.
- **Fix:** rewrite the header's second sentence, for example: "These read its checked and disabled states (`expectBox`) and a row's done look by its attribute (`expectDoneLook`). `drawnAs` compares two rows' computed title styles for equality, never a particular look."
- **Keep it comment-only.** The change is to the header alone, so the next audit sends the file to the drift pass only. Don't pull a code ride-along into this file.

### Structural

#### 2. `useBoardDnd.test.ts` hand-rolls two `heldMove` helpers instead of calling the new `held()` [Duplication & Abstraction + Consistency & Drift + File Responsibility]

- **Where:**
  - `client/src/components/workflow/useBoardDnd.test.ts:802-813`, in the checkbox describe, with four callers;
  - `:953-962`, in the re-drag describe;
  - `client/src/test/heldPromise.ts::held`, which this range added and adopted in `App.pendingMove.test.tsx`, `useProjectCollection.test.ts` and `useBoardLoad.test.ts`.
- **Problem:** both build a held promise by hand, which `held` exists to do. They already differ: the first returns `{answer, refuse}`, and the second a bare answer function. The first has four callers.
- **Fix:** one file-level `heldMove()` built on `held<Item>()`:
  - it calls `vi.mocked(moveItem).mockReturnValueOnce(h.promise)`;
  - it returns `answer` and `refuse`, each wrapped in `act`;
  - both describes use it, and the re-drag one calls `.answer`.
- **Can ride along:** `failingColumnSave` (`:101-111`) builds the same thing and can use `held<void>()`, as can #6 and #14.

#### 3. `KanbanCard.test.tsx`'s `renderWithBoxes` copies `cardFrame`'s provider tree, and the copy has drifted [Duplication & Abstraction]

- **Where:** `client/src/components/KanbanCard.test.tsx:444-459` copies `cardFrame` at `:37-47`: `DndContext` > `DragSessionContext` > `HierarchyModalContext` > `KanbanCard`. It has 13 callers (`:462-553`).
- **Problem:** the copy adds `onDragStart` on `DndContext` and defaults to item `A` rather than `CARD`. A provider later added to `cardFrame` won't reach the checkbox cases. `renderDrawn` (`:365-376`) already shows the shape that avoids this: it wraps `cardFrame`.
- **Fix:** add `onDragStart?` to `CardContext` and pass it through in `cardFrame`. Then `renderWithBoxes` becomes the two status providers around `cardFrame(props, context)`.
- **Can ride along:** #16's `KanbanCard.test.tsx` parts.

#### 4. The new spec writes out `expectBannerSays` without its visibility check [Duplication & Abstraction]

- **Where:**
  - `tests/ui/stub-checkbox-writes.spec.ts:208` and `:212` run `expect(stopBanner(page)).toHaveText(WRITE_FAILED_SENTENCE)`;
  - `tests/helpers/stopRun.ts:41-44` (`expectBannerSays`) also asserts the banner is visible;
  - `tests/ui/drag-forced-stop.spec.ts:304` is an older copy.
- **Problem:** this is a helper copied rather than called, at two sites, and the copy asserts less. `toHaveText` doesn't require the element to be visible.
- **Fix:** call `expectBannerSays(page, 'failed-item-drop')` at all three sites. Line 213's literal can become `sentenceFor('failed-item-drop')`.
- **Can ride along:** #23.

#### 5. `expectSheetClosed` is new, and 10 inline copies of its check use a looser match [Duplication & Abstraction]

- **Where:**
  - `tests/helpers/boardDragSurface.ts:357-358` matches the class as a whole word, `/(^|\s)translate-x-full(\s|$)/`;
  - `tests/ui/drag-7-modal-sheet.spec.ts:126, 134, 143, 201, 250, 302, 342, 383` and `tests/ui/drag-7-overflow-row.spec.ts:320, 359` match it as a substring, `/translate-x-full/`.
- **Problem:** the rule "the Sheet is closed" is written in 11 places in two forms. This range moved `drag-7-modal-sheet.spec.ts` to the shared `sheetHeading` (`:19-27`) and left its closed checks inline.
  - The open state, `/translate-x-0/`, has no helper (`drag-7-modal-sheet.spec.ts:63, 102, 187, 377`; `drag-7-overflow-row.spec.ts:355`).
  - The "Close panel" click is written out three times (`drag-7-modal-checkbox.spec.ts:170`; `drag-7-modal-sheet.spec.ts:198, 350`).
  - The two forms agree today, since no class contains `translate-x-full` as part of a longer name. That makes this the cheapest of the five: a mechanical swap.
- **Fix:** move `expectSheetClosed` next to `itemPanel` in `tests/helpers/boardLocators.ts`, which documents the panel's slide-out, and add `expectSheetOpen` and `closeSheet` beside it. Replace the copies with calls.
- **Can ride along:** #21's two `pickUpRow` copies, in the same two specs.

## Routed to a story's plan

None.

## Watch List

### Correctness

#### 6. The re-drag fixture picks X up in column a, where a real board would have it drawn in the Done list [Correctness & Security]

- **Where:** `client/src/components/workflow/useBoardDnd.test.ts:932-1006`.
- **Problem:** the fixture's DOM holds only column a's region, and the pickup at `awayFromP` (50, 200) is inside it. So `beginDragAt`'s hit test starts the drag in `column:a`. On a board, X's pending Done marker draws it in the Done list. The drag would start there and pop out before entering column a.
- **Why it's only Watch:** the carried status comes from the placements, not the DOM, so the two tests still reach the state they assert. The describe's comment is true as written: it says where X was dropped, not where it's picked up.
- **What it would miss:** a regression in carrying a status-list pickup's status through a column placement on the way.
- **Fix:** add a Done list region (`regionEl(statusRegionKey('done'), …)`), pick X up inside it, and pop out to column a before `overP`.
- **Can ride along with #2.**

#### 7. Two board helpers wait on the page's animation frames, which a frozen clock stops [Correctness & Security]

- **Where:** `tests/helpers/boardDragSurface.ts:348-355` (`expectPressStartsNoDrag`'s two-frame wait) and `:391-425` (`recordRowFrames`), against `tests/helpers/stopRun.ts:28` (`freezeClock`, `page.clock.pauseAt`).
- **Problem:** after a freeze, `recordRowFrames(...).stop()` never resolves, and the two-frame wait hangs until the test times out. No caller combines them today: DRAG-6.38 freezes but uses neither.
- **Fix:** say in both comments that they need the real clock, or count `page.clock.runFor` ticks while the clock is installed.

#### 8. A failed inline create clears the form, losing the typed title with no cue [Correctness & Security]

- **Where:** `client/src/components/workflow/useItemManagement.ts:167-176` (`handleCreateItem`) and `client/src/components/BoardColumn.tsx:66-69` (`handleItemSubmit` returns `true` at once). This is old code at listed lines.
- **Problem:** the failure is logged, but the form has already closed by the time the create rejects. The title is gone and no item appears.
- **Fix:** return the create's outcome to the form, so it keeps the draft on failure, as `handleCreateWorkphase` does with `made`.

### Duplication

#### 9. Whether a stashed marker still counts is tested in two places [Duplication & Abstraction]

- **Where:** `useBoardDnd.ts:774-775` (`commitRelease`, new) and `usePendingGhostGuard.ts:35` (`restorePriorPlacement`). Both call `writes.isPending(activeId)` on `session.priorPlacement`, one through `deps.writes` and the other through `latest.current.writes`. Today those are the same object.
- **Fix:** the guard returns a `pendingPriorOf(session)` that both read.

#### 10. The carried item's parent at the Descendants layer is written in two files [Duplication & Abstraction]

- **Where:** `EffectiveStatusContext.ts:47-49` (`resolved.parentId ?? descendantsCardIdOf(contextKey)`) and `descendantsProjection.ts:319-320` (`descendantsReleasePlacement`). The context's comment (`:36-38`) cites the latter as its rule.
- **Fix:** add a `projectedParentId(projection, cardId)` in `descendantsProjection.ts` and call it from both.

#### 11. Reader and children function types are written inline [Duplication & Abstraction]

- **Status readers:** `(itemId) => ItemStatus | undefined` and `=> StubCheck | undefined` are inline at `itemListOps.ts:231, 243`, though `EffectiveStatusContext.ts:16-17` names them. `(id) => StatusLink | undefined` appears at `lib/effectiveStatus.ts:31, 58` and `itemListOps.ts:214`.
- **`getAttachedChildren`:** its type is inline nine times across eight files, in two variants (`Item[]`, `readonly Item[]`). This is old code.
- **Fix:** name `StatusLinkOf`, `EffectiveStatusOf` and `StubCheckOf` in `lib/effectiveStatus.ts`, and `AttachedChildrenOf` beside `itemListOps.ts::getAttachedChildrenFrom`.

#### 12. Stub-row props are restated outside `CardListRenderProps` [Duplication & Abstraction]

- **Where:** `HierarchyModal.tsx:41-56` and `KanbanCard.tsx:114-132`. `BoardView.tsx` passes `setSelectedItemId` and `checkStub` twice: in `cardProps` (`:258-259`) and to the modal (`:371-372`). Story 4 had to add `onStubCheck` in each.
- **Fix:** `HierarchyModalProps extends Pick<CardListRenderProps, …>`, fed from `cardProps`.
- **Why it's a judgment call:** the props are required in one place and optional in another.

#### 13. "N child / N children" is written three times [Duplication & Abstraction]

`StubRows.tsx:186`, `KanbanCard.tsx:341` and `dragChrome.tsx:225`. This is old code, and the three agree. Fix: one `childrenLabel(count)`.

#### 14. `useBoardDnd.test.ts`'s two new describes repeat a fixture and a harness [Duplication & Abstraction]

- **The fixture:** the re-drag describe (`:935-1006`) copies the zero-delay describe's (`:440-478`): the regions, the points, the `overP` literal, column a and the pointermove. `:1022-1025` spells out the module constant `itemRelease` (`:54`).
- **The harness:** `boardWithChecks` (`:815-838`) and `redragIntoP` (`:965-982`) each pair `useItemManagement` with `useBoardDnd`. Only `redragIntoP` wires `previewPlacement`. A question on that difference is with the QA Engineer (Triage).
- **Fix:** a module-level `columnWithCardP` fixture, and one `overBoardState` harness that always wires items, placements, `previewPlacement` and writes.
- **Can ride along with #2.**

#### 15. The sidebar drag tests repeat a harness, a fixture and three small builders [Duplication & Abstraction]

- **Inline harness copies:** `useProjectDragReorder.test.ts` has three inline copies of `liveDrag` (`:695-704`, `:798-805`, `:817-833`).
- **Fixture:** `:683` rebuilds `capChain` (`:464`).
- **Small helpers:** `idsOf` is defined three times (`:608`, `:976`, `:1010`) beside the module's `drawnIds` (`:1219`).
- **Chain builders:** three exist: `dragTargets.test.ts::chain`, `chainBelow` (`:1222-1223`) and an inline one (`:1395`).
- **Fix:**
  - route the inline cases through `liveDrag`;
  - use `drawnIds` in place of the three `idsOf`;
  - add one `chainRows(prefix, length, under)` in `test/projectFixture.ts`.

#### 16. The Stub-status render harnesses repeat across `KanbanCard.test.tsx` and `HierarchyModal.test.tsx` [Duplication & Abstraction]

- **The provider pair:** `EffectiveStatusContext` with `StubCheckContext` appears five times: `KanbanCard.test.tsx:371, 447-448, 558` and `HierarchyModal.test.tsx:192, 228-229`.
- **The modal's props:** they're spelled out three times (`HierarchyModal.test.tsx:53-75, 190-205, 226-244`).
- **`childrenOf` and `sectionOf`:** each is written twice (`KanbanCard.test.tsx:359-364`, `:435-440`).
- **Fix:** one fixture that provides both from the board's readers, as `BoardView.tsx:322-323` does. Also extend `modal()`.
- **Can ride along with #3,** for the `KanbanCard.test.tsx` parts.

#### 17. A setup is repeated in `App.pendingMove.test.tsx` [Duplication & Abstraction]

`:499-501` and `:523-525`. It's small, with one caller each.

#### 18. The server's project tests half-use the shared fixtures [Duplication & Abstraction]

- **Reindex disclosures** are compared two ways: `items.placement.test.ts:407-411` (`expectDisclosed`) and `projects.test.ts:40-43` (`byId`).
- **Project senders:** `postProject` (`projects.placement.test.ts:19`) and `editProject` (`projects.test.ts:45`) stay local. `projects.test.ts` sends the create inline nine times.
- **A project's stored row** is read by three one-line copies: `testHelpers.test.ts:15`, `projects.test.ts:427` and `positionResolver.test.ts:38`.
- **Fix:** add `expectReindexed`, `postProject`/`putProject` and `getProjectRow` in `server/tests/fixtures.ts`.

#### 19. Two specs build the hierarchy modal's checked Given separately [Duplication & Abstraction]

- **Where:** `tests/ui/drag-7-modal-checkbox.spec.ts:45-51` (`seedCheckedTree`, DRAG-7.37) and `tests/ui/drag-7-hierarchy-modal.spec.ts:180-197` (DRAG-7.36, inline).
- **How they differ:** they reach the same statuses by different moves (R through Active, against straight to Done), and each lists the rows by hand.
- **Fix:** export `seedCheckedTree(pDone?)` from `tests/helpers/overflowTree.ts`.

#### 20. The move request and its holds are spelled in many places [Duplication & Abstraction]

- **The move path:** it's built in `holdMoveOf`, `refuseMoveOf`, `releaseMove`, `answerHeldMove`, `checkAndAnswer` and `expectOneMove` (`boardDragSurface.ts`), and twice more in `stub-checkbox-writes.spec.ts:71-72, 85`.
- **`holdMoveOf` bypassed:** older specs call `holdNextWrite` with its arguments (`drag-8-carried-branch.spec.ts:261, 332, 333, 640`; `drag-layer-transitions.spec.ts:304`; `unsorted-filing.spec.ts:77`).
- **A held box click:** DRAG-6.35 (`stub-checkbox-writes.spec.ts:85-95`) and DRAG-3.45 (`stub-done-look.spec.ts:428-443`) run the click twin of `releaseHeld`.
- **Fix:**
  - `holdMoveOf(page, id, outcome = 'succeed')`, with `refuseMoveOf` as its alias;
  - a `movePath(id)` the others build from.

#### 21. Drag steps are written out where helpers exist or would serve [Duplication & Abstraction]

- **Stub pickup:** a Stub's pickup into its Card's layer (`pickUp` then `awaitDragContext`) is written about 15 times. Export `stub-done-look.spec.ts`'s `pickUpStub` beside `pickUpTargetCard`.
- **Zoom into a Card:** its wait is written 30 times across 15 files. `drag-descendants-placement.spec.ts:188-195` is `zoomIntoCard`, written out.
- **The carried form:** it's checked twice, in `stub-done-look.spec.ts:304-318` and `drag-8-carried-branch.spec.ts:872-877`.
- **Opening the hierarchy modal:** about 35 copies. `pickUpRow` is written twice (`drag-7-hierarchy-modal.spec.ts:98-99`, `drag-7-modal-sheet.spec.ts:40-41`). The two `pickUpRow`s can ride along with #5.
- **A point-in-box check:** `drag-descendants-placement.spec.ts:83-87` writes one inline, against `overflowTree.ts::expectInside`.

#### 22. Reads and seeds are written out in several specs [Duplication & Abstraction]

- **An item's own status:** `ownStatus` and `own` (`stub-checkbox.spec.ts:93-94`, `stub-done-look.spec.ts:85`, `drag-7-hierarchy-modal.spec.ts:187`), and `(await fetchItem(...)).status` in 26 places. The fix is a `fetchStatus` in `seed.ts`.
- **The `completedAt` window:** with its 50 ms skew, it's defined twice (`stub-checkbox.spec.ts:355-363`, `itemStatusCompletion.spec.ts:20-35`).
- **"Activity entries since":** it's written twice (`stub-checkbox.spec.ts:165, 351-373`, `itemStatusActivity.spec.ts:15-27`).
- **The board's group order:** it's read three ways, and its selector is spelled in four files (`stopRun.ts:128, 153-155`, `board-status-lists.spec.ts:35-38`, `boards-layer.spec.ts:358, 381-382`).
- **The box shape:** `{x, y, width, height}` is written inline in three files.
- **`seedDoneItem`:** it's written out at `stub-done-look.spec.ts:332-333, 457-458`.

#### 23. "Only this row flashes" is asserted four times [Duplication & Abstraction]

`stub-checkbox-writes.spec.ts:219-220` and `drag-forced-stop.spec.ts:301-302, 369-370, 623-624`. The fix is an `expectOnlyFlashing(page, row)` in `stopRun.ts`. **Can ride along with #4.**

### File responsibility

#### 24. Five client files that hold a second concept worth splitting out when next reworked [File Responsibility]

- **`components/workflow/itemListOps.ts`** (441 lines): its status-reader block (`:184-246`) is a clean seam toward a `boardEffectiveStatus.ts`. `workflow/AGENTS.md` names the readers there, so do it if the block grows.
- **`components/KanbanCard.test.tsx`** (about 657 lines): its Stub describes (`:347-571`) test `StubRows.tsx`, which has no test file of its own. They need `cardFrame` moved to a helper first (see #3).
- **`components/sidebar/useProjectDragReorder.test.ts`** (about 1,510 lines): it has pending, tier and placement facets. Move the harness to `client/src/test/`.
- **`components/workflow/useBoardDnd.test.ts`** (1,043 lines): its two integration describes (`:790-1042`) run over the real `useItemManagement`. They could go into a `useBoardDnd.writes.test.ts`.
- **`server/tests/fixtures.ts`** (269 lines, 23 importers): it has four groups. Split at about 350 lines: the project-route helpers and the DB writers first.

#### 25. Two E2E files that hold a second concept [File Responsibility]

- **`tests/helpers/boardDragSurface.ts`** (431 lines): `:266-430` is the Stub checkbox surface, not drag. That's a clean seam toward a `tests/helpers/stubCheckbox.ts`. Move `expectOneMove` to `requestHarness.ts`, and put `refuseMoveOf` beside `holdMoveOf`.
- **`tests/ui/stub-done-look.spec.ts`** (558 lines):
  - `:63-263` is the done look; `:265-557` is the carried copies (DRAG-3.44 to 3.46), with their own helpers.
  - One ATT-1.27 test (`:450-482`) sits in the second block.
  - Check the `@area-` tags when splitting.

## Covered by

None.

## Informational

26. **Two correctness Watch items are Triage items already ruled,** and the passes bring no evidence the rulings didn't weigh:
    - the double click on a box (`useBoardDnd.ts:787-792`);
    - the uncheck under a parent with a write in flight (`lib/effectiveStatus.ts:64`).

    Both are deferred to `mvp-deferrals.md`'s "Findings with no story yet" (Nathan, 2026-12-20).
27. **`BoardView.tsx`'s provider tower** (File Responsibility) is Triage's "second context" item: the split was re-routed with it to `mvp-deferrals.md`. The pass adds two details for whoever takes it:
    - the `DragOverlay` branch's own provider wrapper (`:403-404`) could reuse the same set;
    - the workphase notice text (`:135-157`) could be a pure helper.
28. **Mid-drag, the ghost row and the carried copy each draw a checkbox named `Done: <title>`.** A spec that looks one up by role and name finds two. This is for whoever writes the next spec. No current spec trips on it.
29. **`App.pendingMove.test.tsx` silences `console.error` and never restores it** (`:147, 162, 221, 290, 367, 443, 542`; there's no `afterEach` and no `restoreMocks`). A later test's real React error is swallowed. The removal site after `:88` held no restore (checked). Fix: `afterEach(() => vi.restoreAllMocks())`.
30. **`server/tests/fixtures.ts::listProjects` (`:196`) and `boardsOf` (`:168-170`) don't check the read's status.** `readBoard` and `getProject` do, and their comments speak only for themselves. Only a database failure reaches it.
31. **Some held routes aren't released in a `finally`:**
    - `stub-checkbox-writes.spec.ts:172, 232`, and the board-read hold `landStop` returns at `:196`;
    - `drag-7-modal-checkbox.spec.ts:177`.

    Nothing leaks, since the page closes with the test.
32. **The saved Update Item request always sends `parentId`** (`bruno/items/update-item.bru:13-19`), so a blank variable is a 400. The file's docs say so. It's ergonomics only.
33. **Two plans name a helper that's gone:** `boardDragSurface.ts::doneLook` is now `expectDoneLook` and `expectDrawnDone`. The places are `docs/planning/tech-debt-stories/board-rework.md:128` and this story's plan at lines 60 and 237. These are planning docs, for their owners.
34. **Confirmed sound:**
    - **The checkbox:** its input handling, the effective-status walk (which agrees with the server's, cycles included), `stubCheckOf` against wiki item-attachment §12, `checkStub`'s marker over a drop in flight, `commitRelease`'s kept status, and the modal's close.
    - **The project placement helper,** and the create's position scope.
    - **This range's consolidations:** `projectPositionAfter`, `resolveCreatePlacement`, `CardListRenderProps`, `foldAnswer`, `getAncestors` with a lookup, `held`, `projectTree`, and the E2E helpers `expectRefusal`, `sheetHeading`, `columnNames` and `dragReviewTowardFirst`.
    - **Drift found nothing** in S1, S1t, C1, C2 or T.
35. **Considered and judged not worth doing:**
    - **`itemHierarchy.ts:425-457`'s copy of the position classification:** it differs on purpose, recorded at `:458-461`, and waits on wiki item-attachment §9's clear.
    - **The Bruno "empty string is a 400" sentence:** it's in four requests' docs, each naming its own fields.
    - **The size of `useBoardDnd.ts`:** it's the gesture's composition point, and `checkStub` shares its `resyncBoard`.
    - **`StubRows.tsx`:** one concept.
    - **`drag-7-modal-checkbox.spec.ts`:** two short concepts, with a header naming both.
    - **`settledWrites` and `settledLoads`:** they have identical bodies, but their names say what each list is.
    - **`recordRowFrames` against `recordGeometry`:** they do different jobs.

**For the Architect (the Code Reviewer's evidence):**
- #3 and #4 were in Phase 6's diff, which the Code Reviewer reviewed (the plan's Review log). Each is one instance: evidence, not a miss.
- #2's second copy and #1's header were also in that diff.

**Lens bleed:** none found. Correctness C1t raised a comment-against-fixture question (#6), but it framed the question as what the tests would miss, which is in its lens.

## Close-out

| # | Finding | Ruling | Landed in |
|---|---|---|---|
| 1 | `stub-checkbox.spec.ts`'s header | Taken (Nathan, 2026-12-21). Fixed: the header's second sentence names `expectBox`, `expectDoneLook` and what `drawnAs` compares, and no longer calls the box's look open | Batch 7.3 (`2726daac`), [the close's plan](../planning/epic-4-stories/story-4-close.md) |
| 2 | `useBoardDnd.test.ts`'s two `heldMove` copies | Taken (Nathan, 2026-12-21). Fixed: one file-level `heldMove()` on `held<Item>()`, which every caller uses, and `failingColumnSave` on `held<void>()` | Batch 7.1 (`0375a163`), the close's plan |
| 3 | `KanbanCard.test.tsx`'s `renderWithBoxes` | Taken (Nathan, 2026-12-21). Fixed: `cardFrame` and `withBoardStatuses` live in `client/src/test/cardFrame.tsx`, and the moved Stub tests (`StubRows.test.tsx`) draw `cardFrame` inside it | Batch 7.1 (`0375a163`), the close's plan |
| 4 | `expectBannerSays` written out | Taken (Nathan, 2026-12-21). Fixed: both sites in `stub-checkbox-writes.spec.ts` and `drag-forced-stop.spec.ts::stopRun` call `expectBannerSays`. No spec writes the banner's text check out | Batch 7.3 (`2726daac`), the close's plan |
| 5 | `expectSheetClosed`'s inline copies | Taken (Nathan, 2026-12-21). Fixed: `expectSheetOpen`, `expectSheetClosed` and `closeSheet` are in `boardLocators.ts`, and no spec matches `translate-x` inline | Batch 7.3 (`2726daac`), the close's plan |
