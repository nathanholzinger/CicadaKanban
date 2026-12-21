# Epic 4 Story 4 — the close

**Type:** story plan, Story 4's second part · **Written:** 2026-12-21 by the Architect, from Phase 7 of [Story 4's plan](story-4-stub-checkboxes.md) · **Status:** approved (Nathan, 2026-12-21). Steps 1–4 are done: the range end is tagged, and batches 7.1–7.3 are committed (`0375a163`, `0d58e216`, `2726daac`), with the coverage report and the full suite green. Triage is ruled. The Auditor's Close-out (step 5) is in progress

[Story 4's plan](story-4-stub-checkboxes.md) holds everything up to the close:
- the Goal and Scope;
- D1–D6 and Phases 1–6;
- the Results and Review log through the coverage review;
- the Living-docs handoff;
- Triage through the coverage review's items.

It passed 1,000 lines, so Nathan moved the rest here (2026-12-21). This doc holds:
- the close's ranked list;
- fix batches 7.1–7.3, with their Results and Review log;
- the Triage they raise;
- the steps left before sign-off.

Story 4's plan takes only rulings and status changes from here on.

## The files

| File | Holds | Read by |
|---|---|---|
| This doc | The steps, the close's list, the fix batches, their Results and Review log, and new Triage | Every session from here to sign-off |
| [Story 4's plan](story-4-stub-checkboxes.md) | The Goal, D1–D6, the phases, the Code map of the story's own code, and the Living-docs handoff | A batch that needs a decision's reason, by section |
| [The audit](../../audits/code-quality-audit-epic-4-story-4.md) | Findings #1–#35, by the number this doc's list cites, and the Close-out table | Each batch, for its findings' Where and Fix |
| [The coverage review](../../audits/coverage-review-story-4-stub-checkboxes.md) | The verdicts, and the test-quality notes this list cites as CR | The QA Engineer, and the Test Reviewer's confirming pass in 7.3 |

**A batch session reads:**
- root `AGENTS.md`;
- its persona;
- this doc's steps and its own batch;
- the audit's entries for its findings;
- the code those entries name.

## The steps

They run in order, and each ends with a stop for Nathan.

1. **Nathan tags the audit's range end,** `epic-4-story-4-audited` on `821554cd`, before any batch lands. That way the fixes fall in the next audit's range (`.claude/guides/audit-workflow.md`).
2. **Fix batch 7.1, then 7.2, then 7.3** (Approach). Each one starts once the batch before it is committed.
3. **After 7.1, the coverage report** (`npm run report:catalog`). 7.1 moves tests between files, so the story-done checklist asks for it. No Automation line names the file they leave. If the report finds something, the QA Engineer hands it and the move's diff to the Reconciler.
4. **After 7.3, the full suite,** green (`npm run test:e2e`). The code has changed since the coverage review's green run (`.claude/guides/testing-strategy.md`, "Which run each stop uses").
5. **The Auditor's Close-out:**
   - the audit's table gets each Fix Now's ruling, from Triage below;
   - each row's "Landed in" is filled as its batch lands.
6. **The sign-off checks** (story-done checklist):
   - every Triage item in this doc and in Story 4's plan has Nathan's ruling, carried out;
   - every deferral has landed where this doc's list says;
   - Story 4's Inbound deferrals are done, or re-routed.
7. **Sign-off** (Nathan). Story 4's plan, this doc, the audit and the coverage review go to `docs/archive/`. The audit's scope folder is deleted, not archived, since the tags rebuild it (`.claude/guides/audit-workflow.md`).

## The close's list

Nathan's ranking and rulings, 2026-12-21. It combines:
- the audit (**A#**, its finding numbers);
- the coverage review (**CR**);
- the four open Triage items in Story 4's plan (**T**), which are ruled there.

**The tiers:**
- **4:** fix now.
- **3:** a later Epic 4 story.
- **2:** a hardening story, or the MVP deferral list.
- **1:** dropped.

**How each tier was chosen:**
- **4:** drift, test hygiene that can hide a failure, small duplication this story wrote, and the checkbox seams that Story 5's Quick Card checkbox will extend.
- **3:** splits of this story's checkbox code that Story 5 should name once its second checkbox exists.
- **2:** older drag specs' duplication, sad paths in areas ruled out of the MVP, and test-plan questions.
- **1:** copies that agree and have no home.

**Pulled forward:** a 2 or a 3 that costs little beside a batch's other work, in files or areas the batch already has, and needs no Test Reviewer, Reconciler or ruling.

### 4 — Taken into the fix batches

| ID | Item | Batch |
|---|---|---|
| A1 | `stub-checkbox.spec.ts:52-55`'s header says the box's look is open, and that nothing reads how a row is drawn | 7.3 |
| A2 | `useBoardDnd.test.ts`'s two hand-rolled `heldMove`s, which already differ, beside `held()`; `failingColumnSave` rides along | 7.1 |
| A3 | `KanbanCard.test.tsx::renderWithBoxes` copies `cardFrame`, and the copy has drifted | 7.1 |
| A16 | The Stub-status render harnesses in `KanbanCard.test.tsx` and `HierarchyModal.test.tsx` | 7.1 |
| A14 | The fixture and harness repeated in `useBoardDnd.test.ts`'s two new describes | 7.1 |
| A6 | The re-drag fixture picks X up in column a, where a board draws it in the Done list | 7.1 |
| CR (audit's drift merge) | The title of `useBoardDnd.test.ts:917` says "before the reload", and the test doesn't check the order | 7.1 |
| CR (test quality 1) | The title of ATT-1.25's Vitest test says "with no reload", which a fold can't observe | 7.1 |
| A29 | `App.pendingMove.test.tsx` silences `console.error` and never restores it | 7.1 |
| A9 | Whether a stashed marker still counts is tested in `commitRelease` and in `usePendingGhostGuard` | 7.2 |
| A10 | The carried item's parent at the Descendants layer is written in two files | 7.2 |
| A11 | The reader types and `getAttachedChildren`'s type are written inline | 7.2 |
| A12 | The Stub-row props are restated outside `CardListRenderProps` | 7.2 |
| A4, A23 | `expectBannerSays` is written out without its visibility check, and "only this row flashes" is asserted four times | 7.3 |
| A5 | `expectSheetClosed` and its ten looser inline copies | 7.3 |
| A20 (this story's part) | The move path and its holds, spelled in several helpers and in `stub-checkbox-writes.spec.ts` | 7.3 |
| A22 (part) | `stub-checkbox.spec.ts` copies the API specs' `completedAt` window and activity-since filter, and three specs keep a local status read | 7.3 |
| A7 | Two board helpers wait on animation frames, which a frozen clock stops | 7.3 |
| A28 | Mid-drag, two boxes share the name `Done: <title>` | 7.3 |
| A33 | Two plans name `doneLook`, which is now `expectDoneLook` | Done with this doc (the Architect) |

### Pulled forward from 2 and 3

| ID | Was | Batch | Why it's cheap |
|---|---|---|---|
| A24 (`KanbanCard.test.tsx`'s Stub describes) | 3 | 7.1 | A3 and A16 already move `cardFrame` to a helper, the audit's precondition. No Automation line names the file. |
| A25 (`boardDragSurface.ts`'s checkbox surface) | 3 | 7.3 | 7.3 already reworks the block. Named for the box, not the Stub, it needs no rename when Story 5's Card box joins it. No Automation line names the helper. |
| A20 (six older calls) | 2 | 7.3 | They call `holdNextWrite` with exactly `holdMoveOf`'s arguments. They're taken back from Drag Automation Hardening's Story 3 entry. Its seventh site, `drag-target-classification.spec.ts:697-706`, stays there, since it would add DRAG-2 to 7.3's run. |
| A21 (`pickUpRow`) | 2 | 7.3 | Its two copies are identical, in DRAG-7 specs 7.3 already runs. Taken back from the same Story 3 entry. |

### 3 — A later Epic 4 story

| ID | Item | Landed in |
|---|---|---|
| A24 (the rest) | `useBoardDnd.test.ts`'s integration describes go to a writes test file. `itemListOps.ts`'s status-reader block goes to its own module, if it grows. | The roadmap's Story 5, "Also inbound, from Story 4's code quality audit" |
| T (the Auditor's, at Close-out) | Three tests that may not prove what they say, for the next close's coverage review | The roadmap's Story 5, "Also inbound, from Story 4's close" |

### 2 — Deferred

| ID | Item | Landed in |
|---|---|---|
| T | DRAG-6.22's "the preceding drag" reads two ways for a refused check | Drag Automation Hardening, "Epic 4 Story 4" (ruled in Story 4's Triage) |
| T | DRAG-6.27's proposed internal mapping, declined | The same section (ruled in Story 4's Triage) |
| T | The candidate case: a check on a Stub whose drop is in flight keeps the drop's place | Drag Automation Hardening, "Epic 4 Story 4's close" (ruled in Story 4's Triage) |
| A19 | Two specs build the hierarchy modal's checked Given separately | The same "close" section |
| A21 (the rest) | Drag steps written out where helpers exist or would serve | The same "close" section |
| A25 (`stub-done-look.spec.ts`) | The spec holds the done look and the carried copies | The same "close" section |
| A15, A24 (`useProjectDragReorder.test.ts`) | The sidebar drag tests repeat a harness, a fixture and builders | The same "close" section |
| T (7.3's Code Reviewer) | Older specs still spell the move path and its holds by hand, now that `movePath` exists | Drag Automation Hardening, Story 3's inline-helpers entry |
| A18, A30 | The server's project tests half-use the shared fixtures, and two fixtures don't check the read's status | API Test Hardening |
| A8 | A failed inline create clears the form and loses the typed title | `mvp-deferrals.md`, "Findings with no story yet" (UI recovery after a server failure) |
| A27 | Two details for whoever splits `BoardView.tsx`'s provider tower | `mvp-deferrals.md`'s provider-stack line |

### 1 — Dropped

| ID | Item | Why |
|---|---|---|
| T | DRAG-6.38's column test reads the saved order from the board before the drag | It's observed through the app, and nothing else reorders columns (ruled in Story 4's Triage) |
| A13 | "N child / N children" written three times | Old code, and the copies agree |
| A17 | A setup repeated in `App.pendingMove.test.tsx` | Small, with one caller each |
| A22 (the rest) | The inline status reads, the group-order selector, the box shape and `seedDoneItem` | The copies agree |
| A24 (`server/tests/fixtures.ts`) | Split at about 350 lines | It's 269 now |
| A31, A32 | Held routes outside a `finally`, and Bruno's Update Item sending `parentId` | Nothing leaks, and the Bruno docs say so |
| CR (duplication) | Scope cases also carried by new internal tests with no ID | Reported, not judged. Testing Process Revisit's subject, as Story 3 ruled |

**No action:**
- A26 (already ruled), A34 (confirmed sound) and A35 (judged not worth doing).
- The coverage review's uncatalogued tests, which raise no candidate.
- The audit's note for the Architect, on #3 and #4 in the Code Reviewer's diff: each is one instance, which is evidence and not a miss.

## Approach and phases

**The batches' order:**
1. Client tests first, so the app-code batch is checked by the cleaner harnesses.
2. Then app code.
3. Then the E2E batch.

**Each batch:**
- runs the writer's review checks;
- runs `npm run check`;
- runs one area run naming the areas it touched;
- stops for Nathan's review and commit.

A red run, or a test that's noticeably slower, goes to Nathan. A test is never changed to make it pass. The audit's entry for each finding has its Where and its Fix.

### 7.1 — Client test harnesses and titles *(Coder; client Vitest)*

**The changes:**
- **A2, A14, A6 and the `:917` title, in `useBoardDnd.test.ts`:**
  - one file-level `heldMove()` on `held<Item>()`, with `answer` and `refuse` wrapped in `act`. Both describes use it;
  - `failingColumnSave` on `held<void>()`;
  - one module-level column-with-card fixture, and one harness that always wires items, placements, `previewPlacement` and writes. `:1022` uses `itemRelease`;
  - the re-drag fixture picks X up in a Done list region (`regionEl(statusRegionKey('done'), …)`) and pops out to column a before `overP`;
  - `:917`'s test asserts that the drag is reported stopped before the board's load starts, as its title says.
- **A3, A16 and A24, in `KanbanCard.test.tsx` and `HierarchyModal.test.tsx`:**
  - `CardContext` takes `onDragStart?`, and `cardFrame` passes it through;
  - one fixture provides both status contexts from the board's readers, as `BoardView.tsx` does. `renderWithBoxes` becomes that fixture around `cardFrame`;
  - `cardFrame` and the fixture move to `client/src/test/`;
  - `modal()` is extended, and `childrenOf` and `sectionOf` are written once;
  - the Stub describes (`KanbanCard.test.tsx:347-571`) move to a new `client/src/components/StubRows.test.tsx`, unchanged apart from their imports.
- **A29:** `afterEach(() => vi.restoreAllMocks())` in `App.pendingMove.test.tsx`.
- **The coverage review's test-quality note 1:** ATT-1.25's Vitest title (`itemWriteReconciliation.test.ts:167`) drops "with no reload".

**Size and risk:**
- Six test files, plus a fixture in `client/src/test/`. About 120 lines changed and about 225 moved, with fewer lines overall. Tests only.
- **The harness now wires `previewPlacement` for the checkbox tests too.** If a checkbox test then changes, that goes to Nathan.
- **A29 can bring out an error that was swallowed.** If it does, that's a finding for Nathan.

**Checks:**
- The gate and a run. No test that carries an ID changes what it asserts: `:917`'s test carries none, and ATT-1.25's changes only its title.
- **The coverage report** (The steps, 3).
- **The area run:** ATT, DRAG-3, DRAG-6 and DRAG-7.

### 7.2 — The checkbox's seams *(Coder; app code, no behavior change)*

**The changes:**
- **A9:** `usePendingGhostGuard` gives a `pendingPriorOf(session)`, which `useBoardDnd.ts::commitRelease` reads.
- **A10:** `descendantsProjection.ts::projectedParentId(projection, cardId)`, called from `EffectiveStatusContext.ts` and `descendantsReleasePlacement`.
- **A11:**
  - `StatusLinkOf`, `EffectiveStatusOf` and `StubCheckOf` go in `lib/effectiveStatus.ts`, and `itemListOps.ts` and `EffectiveStatusContext.ts` use them;
  - `AttachedChildrenOf` goes beside `itemListOps.ts::getAttachedChildrenFrom`. Its nine inline copies share one form: readonly, unless a caller needs to mutate.
- **A12:**
  - `HierarchyModalProps` and `KanbanCard`'s Stub-row props extend `Pick<CardListRenderProps, …>`;
  - `BoardView.tsx` feeds the modal from `cardProps`, so `setSelectedItemId` and `checkStub` are passed once.

**Size and risk:**
- About 12 files:
  - `usePendingGhostGuard.ts`, `useBoardDnd.ts`, `descendantsProjection.ts`, `EffectiveStatusContext.ts`, `lib/effectiveStatus.ts` and `itemListOps.ts`;
  - `HierarchyModal.tsx`, `KanbanCard.tsx`, `BoardView.tsx` and `CardList.tsx`;
  - the `getAttachedChildren` sites.
- About 60 lines, mostly types.
- A9 and A10 are the only runtime changes, and each gives the same answer as now.

**Checks:** the area run is ATT, DRAG-3 and DRAG-7, which cover the re-drag, the carried copy and the modal.

### 7.3 — E2E helpers *(QA Engineer; Playwright)*

**The changes:**
- **A1:** rewrite `stub-checkbox.spec.ts`'s header, as the audit words it.
- **A22 (part):**
  - `expectStamp` and `entriesSince` move into `tests/helpers/seed.ts`. `tests/api/itemStatusCompletion.spec.ts`, `tests/api/itemStatusActivity.spec.ts` and `stub-checkbox.spec.ts` call them;
  - a `fetchStatus` in `seed.ts` replaces the local status reads in `stub-checkbox.spec.ts`, `stub-done-look.spec.ts` and `drag-7-hierarchy-modal.spec.ts`.
- **A4 and A23:**
  - `expectBannerSays(page, 'failed-item-drop')` replaces the written-out checks at `stub-checkbox-writes.spec.ts:208, 212` and `drag-forced-stop.spec.ts:304`;
  - `:213`'s literal becomes `sentenceFor('failed-item-drop')`;
  - a `stopRun.ts::expectOnlyFlashing(page, row)` replaces the four copies.
- **A5:**
  - `expectSheetClosed`, a new `expectSheetOpen` and a new `closeSheet` go beside `itemPanel` in `tests/helpers/boardLocators.ts`;
  - they replace the copies in `drag-7-modal-sheet.spec.ts`, `drag-7-overflow-row.spec.ts` and `drag-7-modal-checkbox.spec.ts`.
- **A20:**
  - a `movePath(id)` that the move helpers build from;
  - `holdMoveOf(page, id, outcome = 'succeed')`, with `refuseMoveOf` as its alias;
  - `stub-checkbox-writes.spec.ts:71-72, 85` use them;
  - a `clickHeld`, the click twin of `releaseHeld`, for DRAG-6.35 and DRAG-3.45;
  - the six older `holdNextWrite` calls in `drag-8-carried-branch.spec.ts`, `drag-layer-transitions.spec.ts` and `unsorted-filing.spec.ts` call `holdMoveOf`.
- **A21:** one shared `pickUpRow`, on `itemRowButton`, replaces the local copies in `drag-7-hierarchy-modal.spec.ts` and `drag-7-modal-sheet.spec.ts`.
- **A7 and A28:**
  - `expectPressStartsNoDrag`'s frame wait and `recordRowFrames` say they need the real clock;
  - a note where the box is looked up says the ghost row and the carried copy each draw one mid-drag.
- **A25:** last, so the block moves in its final form.
  - `boardDragSurface.ts:266-430` moves to its own helper file, named for the box, not the Stub (for example `tests/helpers/checkboxSurface.ts`);
  - `expectOneMove` goes to `requestHarness.ts`, and the specs' imports follow.

**Size and risk:**
- About 17 files:
  - ten specs and two API specs;
  - the helpers `boardDragSurface.ts`, the new checkbox helper, `boardLocators.ts`, `stopRun.ts`, `seed.ts` and `requestHarness.ts`.
- About 100 lines changed and about 165 moved. Tests only.
- **`expectBannerSays` adds a visibility check.** A site whose banner isn't visible fails, and goes to Nathan.

**Checks:**
- **The Test Reviewer confirms the three banner sites,** since the visibility check is added.
- The rest are swaps or moves that keep their assertions. They take a run, with times compared to the last green run.
- **The area run:** ATT, STAT, DRAG-1, DRAG-3, DRAG-6, DRAG-7, DRAG-8 and BCU-5. The last three come from the specs whose `holdNextWrite` calls are swapped.

## Code map

*Filled in by each batch's writer: the files it changed, and what each now holds.*

| File | Batch | Change |
|---|---|---|
| `client/src/test/cardFrame.tsx` (new) | 7.1 | `cardFrame`, a Card in the contexts a Card reads, with `CardContext`'s `onDragStart` passed to dnd-kit. `withBoardStatuses`, the board's two status providers over a list of items, from its readers. |
| `client/src/components/StubRows.test.tsx` (new) | 7.1 | `KanbanCard.test.tsx`'s two Stub describes, "a Stub drawn as done" and "a Stub's checkbox". They draw through one `sectionsOver(items)`, which gives `sectionOf` and a render inside `withBoardStatuses`. |
| `client/src/components/KanbanCard.test.tsx` | 7.1 | The Stub describes are gone. `renderCard` draws `cardFrame` with the Card P unless a test names another item. |
| `client/src/components/HierarchyModal.test.tsx` | 7.1 | `modal()` takes `items` and `onStubCheck`. With `items` it draws the first item's modal inside `withBoardStatuses`, which DRAG-7.36's test and the checkbox test use. Without, it draws P's modal as before. |
| `client/src/components/workflow/useBoardDnd.test.ts` | 7.1 | File-level `heldMove()` on `held<Item>()`, and `failingColumnSave` on `held<void>()`. `overBoardState(items, overrides)` is the one `useItemManagement` + `useBoardDnd` harness, wiring `previewPlacement` and giving `useEffectiveStatusStore`'s readers. The module-level column-with-P fixture (`mountColumnWithCardP`, `overP`, the points, `boardWithColumnA`, `pointerTo`) is shared by the zero-delay and re-drag describes. The re-drag picks X up in the Done list and pops out to column a. The refused check's test asserts the stop is reported before the load starts. |
| `client/src/components/workflow/itemWriteReconciliation.test.ts` | 7.1 | ATT-1.25's title drops "with no reload". |
| `client/src/App.pendingMove.test.tsx` | 7.1 | `afterEach(() => vi.restoreAllMocks())`, so a silenced `console.error` doesn't reach the next test. |
| `client/src/components/workflow/usePendingGhostGuard.ts` | 7.2 | `pendingPriorOf(session)`, the item's pre-drag pending marker while its write is in flight. `restorePriorPlacement` restores it. |
| `client/src/components/workflow/useBoardDnd.ts` | 7.2 | `commitRelease` keeps the status of `pendingPriorOf`'s marker, no longer testing `writes.isPending` itself. `BoardDndDeps.getAttachedChildren` is `AttachedChildrenOf`. |
| `client/src/components/workflow/descendantsProjection.ts` | 7.2 | `projectedParentId(projection, cardId)`, the carried item's parent at a Card's section. `descendantsReleasePlacement` writes it. Its two `getAttachedChildren` types are `AttachedChildrenOf`. |
| `client/src/components/workflow/EffectiveStatusContext.ts` | 7.2 | The carried item's parent at a Card's Descendants layer comes from `projectedParentId`. The reader types come from `lib/effectiveStatus.ts`. |
| `client/src/lib/effectiveStatus.ts` | 7.2 | Names `StatusLinkOf`, `EffectiveStatusOf` and `StubCheckOf`. The walk and the checkbox take a `StatusLinkOf`. |
| `client/src/components/workflow/itemListOps.ts` | 7.2 | `AttachedChildrenOf`, beside `getAttachedChildrenFrom`, readonly. The status readers return the named types. |
| `client/src/components/workflow/descendantsSection.ts`, `dragPickup.ts`, `HierarchyModalContext.ts`, `client/src/components/CardList.tsx` | 7.2 | Their `getAttachedChildren` types are `AttachedChildrenOf`, and so are `descendantsSection.ts`'s `childrenOf` parameters. |
| `client/src/components/HierarchyModal.tsx`, `KanbanCard.tsx` | 7.2 | Their props extend `Pick<CardListRenderProps, …>`: the modal's `itemTypes`, `getAttachedChildren`, `onCardClick` and `onStubCheck`, and the Card's same four and `defaultExpanded`, each optional. |
| `client/src/components/BoardView.tsx` | 7.2 | The hierarchy modal takes `cardProps` whole, so `setSelectedItemId` and `checkStub` are passed once. |
| `tests/helpers/checkboxSurface.ts` (new) | 7.3 | `boardDragSurface.ts`'s checkbox block: `expectDoneLook`, `expectDrawnDone`, the box states and `expectBox`, `expectChecks`, `checkAndAnswer`, `PAST_ACTIVATION` and `expectPressStartsNoDrag`, `clickLockedBoxes`, and `recordRowFrames`. New: `clickHeld(page, box, id, whilePending, { heldAt, scope })`, the click twin of `releaseHeld`, with the answer held (the default) or the request (`heldAt: 'request'`), and its hold disposed in a `finally`. `expectPressStartsNoDrag` and `recordRowFrames` say they need the real clock. |
| `tests/helpers/boardDragSurface.ts` | 7.3 | Drag fixtures and observations, and the move holds. `holdMoveOf(page, id, outcome = 'succeed')`, with `refuseMoveOf` its alias beside it. `pickUpRow(page, scope, id, title)`, on `itemRowButton`. The move helpers build from `movePath`. |
| `tests/helpers/requestHarness.ts` | 7.3 | `movePath(id)`, the move's path. `expectOneMove`, from `boardDragSurface.ts`, builds on it. |
| `tests/helpers/boardLocators.ts` | 7.3 | `expectSheetOpen` and `expectSheetClosed`, each matching the panel's slide class as a whole word, and `closeSheet`, beside `itemPanel`. `stubBox` notes that mid-drag the ghost row and the carried copy each draw a box by the same name. |
| `tests/helpers/stopRun.ts` | 7.3 | `expectOnlyFlashing(page, row)`: `row` flashes, and it's the one row that does. |
| `tests/helpers/seed.ts` | 7.3 | `fetchStatus`, `ActivityEntry`, `entriesSince`, and `expectStamp` with its clock margin, from the two API specs and `stub-checkbox.spec.ts`. |
| `tests/ui/stub-checkbox.spec.ts` | 7.3 | The header no longer says the box's look is open, and says what `drawnAs` compares. Status reads go through `fetchStatus`, and ATT-13.5 reads its stamp and entries through `expectStamp` and `entriesSince`. |
| `tests/ui/stub-checkbox-writes.spec.ts` | 7.3 | DRAG-6.35 runs on `clickHeld` with the request held. DRAG-6.38's banner checks are `expectBannerSays`, its cue sentence `sentenceFor`, and its flash `expectOnlyFlashing`. `movesOf` builds on `movePath`. |
| `tests/ui/stub-done-look.spec.ts` | 7.3 | DRAG-3.45 runs on `clickHeld`. ATT-1.24's status reads go through `fetchStatus`. The header says only how the done look is drawn is open (Triage). |
| `tests/ui/drag-forced-stop.spec.ts` | 7.3 | `stopRun`'s banner check on the reloaded board is `expectBannerSays`, and the three "only X flashes" pairs are `expectOnlyFlashing`. |
| `tests/ui/drag-7-modal-sheet.spec.ts`, `drag-7-overflow-row.spec.ts`, `drag-7-modal-checkbox.spec.ts` | 7.3 | The Sheet's open and closed checks are `expectSheetOpen` and `expectSheetClosed`, and the X's three clicks are `closeSheet`. `drag-7-modal-sheet.spec.ts` uses the shared `pickUpRow`. |
| `tests/ui/drag-7-hierarchy-modal.spec.ts` | 7.3 | The shared `pickUpRow`, and `fetchStatus` for the rows' own statuses. |
| `tests/ui/drag-8-carried-branch.spec.ts`, `drag-layer-transitions.spec.ts`, `unsorted-filing.spec.ts` | 7.3 | The six `holdNextWrite` calls with `holdMoveOf`'s arguments call `holdMoveOf`. |
| `tests/api/itemStatusCompletion.spec.ts`, `itemStatusActivity.spec.ts` | 7.3 | They call `seed.ts`'s `expectStamp` and `entriesSince`. |
| Thirteen specs that use `expectOneMove`, and five that use the checkbox helpers | 7.3 | Imports only: from `requestHarness.ts` and `checkboxSurface.ts`. |

## Results

- **7.1, client test harnesses and titles (the Coder, 2026-12-21).** Start tree HEAD `24b25858` (`aa9ce0a9`), end tree `c8210c66`. Tests only: five files changed and two new, uncommitted.
  - **What changed:** see the Code map.
  - **What moved:** the Stub describes, from `KanbanCard.test.tsx` to `StubRows.test.tsx`.
  - **Setup changes:**
    - **The moved describes:** they draw through the shared fixture, so each render is inside both status providers and `DragTuningContext`. Before, "a Stub drawn as done" had the effective-status provider alone, so it now draws boxes too. The overflow-row case had the box's provider alone. No assertion changed.
    - **The hierarchy modal's tests:** DRAG-7.36's test and the checkbox test draw through `modal()` with their own trees. The modal's other tests (DRAG-7.15, 7.25, 7.28 and 7.32) render as before, with no status providers.
    - **The checkbox describe** now runs on the harness that wires `previewPlacement`. None of its tests changed.
  - **Titles:** every test title is unchanged except ATT-1.25's, which drops "with no reload" (126 before, 126 after).
  - **What the tests assert:**
    - **`:917`'s test** now asserts the order its title states. Swapping `resyncBoard`'s report and load, since reverted, failed it.
    - **The re-drag fixture** asserts the drag starts in the Done list and is in column a before P.
    - No other assertion changed.
  - **A29:** the restore brought out no swallowed error. `App.pendingMove.test.tsx` passes as before.
  - **Planning docs that still name `KanbanCard.test.tsx` for a moved test** (for their owners):
    - `mvp-deferrals.md`'s provider-stack line names its "a Stub drawn as done" block. Both of that block's providers now come from `test/cardFrame.tsx::withBoardStatuses`, so the one-context change the line describes would change that fixture's setup.
    - `testing-process-revisit.md` names it for DRAG-7.36 and ATT-1.24.
    - No test plan's Automation line names it.
  - **Checks:**
    - Prettier, ESLint and tsc are clean on the changed files.
    - `npm run check` passed on `c8210c66`: server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed. check-docs checked 653 files with 0 hits.
    - **The E2E area run** (`ATT DRAG-3 DRAG-6 DRAG-7`) passed after smoke: 396 passed, 16 skipped, none failed or flaky, in about 6 minutes.
- **7.2, the checkbox's seams (the Coder, 2026-12-21).** Start tree HEAD `0375a163` (`b7084222`), code's end tree `90fe7139`, which holds this doc's Code map rows but not these Results or the Review log. App code only, 13 files changed, uncommitted. No test changed.
  - **What changed:** see the Code map.
  - **The two runtime changes give the same answer as before:**
    - **A9:** `commitRelease` keeps the prior marker's status when `pendingPriorOf` returns one, which is exactly when the write is in flight. It reads the tracker through the guard's `latest` ref, where before it read `deps.writes`. `useItemManagement.ts` memoizes the tracker once, so both are the same object.
    - **A10:** the effective-status store now passes the section's Card to `projectedParentId` only when the context key names one. Before, a projection's resolved parent counted with any context key. A session holds a projection only while it's locked at a Descendants context: `advanceProjection` returns none for any other key, and `useBoardDnd.ts` writes `pop` and `projection` together, at pickup and at each sample. So no session reaches the case where the two differ.
  - **A11:** the reader types name `StatusLinkOf`, `EffectiveStatusOf` and `StubCheckOf`, and the nine `getAttachedChildren` types name `AttachedChildrenOf`, all readonly, since no caller changes the list. `descendantsSection.ts`'s two `childrenOf` parameters, which every caller feeds `getAttachedChildren`, take it too.
  - **A12:** the modal and the Card take their row props from `CardListRenderProps`. The modal is spread `cardProps` whole, so it's also handed `childCounts` and `defaultExpanded`, which it doesn't read.
  - **Checks:**
    - Prettier, ESLint and tsc are clean on the changed files.
    - `npm run check` passed on `90fe7139`: server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed. check-docs checked 653 files with 0 hits.
    - **The E2E area run** (`ATT DRAG-3 DRAG-7`) passed after smoke: 347 passed, 10 skipped, none failed or flaky, over 34 spec files, in about 5 minutes.
- **Step 3, the coverage report after 7.1 (the QA Engineer, 2026-12-21),** on HEAD `0d58e216`. Every finding is "none", and the totals are unchanged: 582 `Automated`, 35 `Open`, 11 `Manual` and 5 `Planned`, of 633. The moved tests' cases (DRAG-3.44, DRAG-7.36 and ATT-1.24) list `StubRows.test.tsx`. Nothing goes to the Reconciler. Report: `tests/output/qa-s4c-step3-catalog-report.md`.
- **7.3, E2E helpers (the QA Engineer, 2026-12-21).** Start tree HEAD `0d58e216` (`3001b370`, with the untracked audit scope folder). Code's end tree `25310b22`, which holds this doc's Code map rows but not these Results, the Review log or the Triage item. Playwright code only, uncommitted: 30 files changed and one new, `tests/helpers/checkboxSurface.ts`.
  - **What changed:** see the Code map. Every item in 7.3's list is done.
  - **More files than the plan's estimate of about 17:**
    - `expectOneMove` moved to `requestHarness.ts`, and 13 specs import it, so each one's import changed. Five specs' imports of the checkbox helpers changed too.
    - The import-only specs are in areas outside 7.3's area list, among them DRAG-2, DRAG-4 and DRAG-5. So the run is the full suite rather than the area run.
  - **`clickHeld` takes `heldAt`.** DRAG-3.45 holds the click's answer once the server has saved it, as `releaseHeld` does. DRAG-6.35 holds the request before the server sees it, since its Then reads the server's status while the move is held. One helper covers both.
  - **What the tests assert:**
    - **The three banner sites add a visibility check** (`expectBannerSays`). These are DRAG-6.38's two, in both variants, and `drag-forced-stop.spec.ts::stopRun`'s on the reloaded board, for its five running tests. Each banner was visible, so no site failed. The Test Reviewer confirmed them (Review log).
    - **The Sheet's checks match the class as a whole word,** where 12 copies matched a substring. The two forms agreed, since the panel's classes are `translate-x-0` or `translate-x-full`.
    - **Two checks run in a new order, both while the same state holds:**
      - DRAG-6.35 checks S's pending mark first and then the rows. `clickHeld` checks the mark before `whilePending` runs.
      - `expectOnlyFlashing` checks the row's flash and then the count.
    - **ATT-13.5 reads its entries through `entriesSince`,** which reads the item again after each write. It reads the same state, since no write comes between.
    - No other assertion, Given or expected value changed.
  - **Each change's check** (`.claude/guides/test-coverage-workflow.md`, "Which check a test change needs"):
    - **The banner sites:** what a test asserts, so the Test Reviewer now and the coverage review at the next close.
    - **The helper swaps:** `clickHeld`, `expectOnlyFlashing`, the Sheet checks and `closeSheet`, `pickUpRow`, `holdMoveOf`, `fetchStatus`, `expectStamp` and `entriesSince`. These take a run, with each test's time compared to its last green run.
    - **The moves and import changes:** a run. No Automation line names a helper, and no test moved file, so the Reconciler has nothing to write.
    - **The comments (A1, A7, A28 and `stub-done-look.spec.ts`'s header, from Triage):** the gate.
  - **Planning docs that name a helper that moved** (for their owners): `tech-debt-stories/board-rework.md`'s done-look entry names `tests/helpers/boardDragSurface.ts::expectDoneLook`, which is now in `checkboxSurface.ts`. No test plan, wiki page or `AGENTS.md` names a moved helper.
  - **Checks:**
    - Prettier, ESLint and tsc are clean on the changed files.
    - **`npm run check`** passed on `db04a916`, the same code as `25310b22`: server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed. check-docs checked 654 files with 0 hits, then again with the Code map rows in.
    - **The full E2E suite** (`npm run test:e2e`, 4 workers) on `25310b22`: 690 passed, 21 skipped, none failed or flaky, in 7.9 minutes. The tree was unchanged after the run. Report: `tests/output/qa-s4c-73-full.json`.
    - **The times,** against the last green full run (`tests/output/qa-s4-close-full.json`, tree `165f5531`, 7.6 minutes):
      - no test in the suite is slower by more than 30% and 1.5 seconds;
      - none was retried;
      - the 160 running tests in the changed specs took 451 seconds together, against 435.
      - DRAG-6.38's column variant, retitled after that run, took 2.1 seconds against 1.9.
  - **`stub-done-look.spec.ts`'s header** (Triage, ruled into 7.3): its second sentence now says only how the done look is drawn is open. Comment only, so the gate checks it. `npm run check` passed on `fb289843`, with it in: the same counts as below, and check-docs checked 654 files with 0 hits.
  - **Step 4, the full suite after 7.3:** the run is on 7.3's code, and the header change after it is a comment. It holds for step 4 if the code is committed as it stands.
  - **Next:** Nathan's review and commit, and the Triage item below.

## Review log

- **7.1 (the Coder, 2026-12-21).**
  - **`/code-review` at medium,** over the uncommitted diff (tree `1827f7cb`). Five nits:
    - **Taken:** `overBoardState` took overrides for the four deps it wires itself, and dropped them. They're typed out now.
    - **Taken:** `heldMove` creates its promise up front, so refusing a move never sent was an unhandled rejection. Its promise now has a no-op catch.
    - **Taken:** `modal()` put every modal test inside the status providers. It does so now only for a test that names its items.
    - **Left:** the moved describes' providers changed (Results above). That's what A16 asks for.
    - **Left:** the shared `overP` event object. Nothing writes to it.
  - **The Code Reviewer, fresh,** over `aa9ce0a9`→`17edd4bd`:
    - **Consider, taken:** `App.pendingMove.test.tsx`'s comment on the restore read as if the test restored the console itself. It's reworded.
  - **Confirming pass** over `17edd4bd`→`c8210c66`: no findings.
- **7.2 (the Coder, 2026-12-21).**
  - **`/code-review` at medium,** over the uncommitted diff (tree `41472880`). Two nits:
    - **Taken:** `AttachedChildrenOf` sat between `getAttachedChildrenFrom` and its comment. It's above the comment now.
    - **Left:** the effective-status store no longer reads a projection's resolved parent when the context key names no Card. A session never holds a projection there (Results above), and the code says so.
  - **The Code Reviewer, fresh,** over `b7084222`→`d5610a15`. No Fix items, and three Consider items, all taken:
    - `descendantsSection.ts`'s two `childrenOf` parameters still spelled the type inline;
    - `projectedParentId`'s comment said a release writes the parent, where only a release that commits does;
    - `cardProps`' comment didn't name the hierarchy modal among the components that take it.
  - **Confirming pass** over `d5610a15`→`90fe7139`: no findings.
- **7.3 (the QA Engineer, 2026-12-21).**
  - **`/code-review` at medium,** over the uncommitted diff (tree `83527a1b`). One important finding and four nits:
    - **Important, taken in part:** `clickHeld` didn't dispose its hold if a step inside failed, where DRAG-3.45's block had a `finally`. `clickHeld` now disposes in a `finally`. The finding also named `boardDragSurface.ts::releaseHeld`, which is left as it was, since the close's list drops A31, holds outside a `finally`.
    - **Left:** some specs still spell the move path, a held move or a move's answer by hand: `drag-target-classification.spec.ts`, `board-read-order.spec.ts` and `drag-preview-reconciliation.spec.ts`, and a few lines in `drag-8-carried-branch.spec.ts`, `drag-locked-contexts.spec.ts` and `unsorted-filing.spec.ts`. They're outside 7.3's list. `drag-target-classification.spec.ts:697-706` stays with Drag Automation Hardening.
    - **Left:** inline `(await fetchItem(...)).status` reads remain. The close's list drops them (A22, the rest).
    - **Left:** `itemStatusActivity.spec.ts::activityOf` and ATT-13.5's read of the known entries stay local. 7.3 moves `entriesSince` only.
    - **Taken:** the stamp comment left between `timed` and STAT-8.1 in `itemStatusCompletion.spec.ts` is now part of `timed`'s.
  - **The Code Reviewer, fresh,** over `3001b370`→`83527a1b`. No Fix items, and two Consider items, both taken:
    - `clickHeld`'s hold wasn't disposed on a failure (as above);
    - `boardLocators.ts`'s header didn't name `closeSheet`.
  - **Confirming pass** over `83527a1b`→`db04a916`: no findings. It noted that a passing `clickHeld` disposes twice, once in `answerHeldMove` and once in the `finally`, as DRAG-3.45's old block did. The run passes with it.
  - **The Test Reviewer, fresh, a confirming pass on the three banner sites,** on tree `db04a916`. The brief named both variants of DRAG-6.38's test and `drag-forced-stop.spec.ts::stopRun`'s five callers, with each site's before and after. The reply, word for word:

    > Confirming pass on tree db04a9163bd4f7838f9a24eb615210931858477b (Epic 4 Story 4, fix batch 7.3). I read the Thens of DRAG-6.15, 6.16, 6.20, 6.25, 6.26 and 6.38 first (docs/test-plans/board-drag-interaction/drag-6-preview-reconciliation.md). Then I read the two specs at the changed sites and the helpers they call: tests/helpers/stopRun.ts (`expectBannerSays`, `expectOnlyFlashing`, `sentenceFor`, `WRITE_FAILED_SENTENCE`) and `stopBanner` and `flashingRows` in tests/helpers/boardLocators.ts. The brief carried no reasons for the change.
    >
    > ## The helpers, judged once
    >
    > - `expectBannerSays(page, cause)` first asserts `stopBanner(page)` (`[data-forced-stop]`) is visible, then asserts its text is `sentenceFor(cause)`. `sentenceFor` gives `REFRESH_SENTENCE` for `'stale-reindex'` and `WRITE_FAILED_SENTENCE` for `'failed-item-drop'` and `'failed-column-reorder'`. Both sentences are spelled in the test file, typographic apostrophe included, and match DRAG-6.16's two sentences and its mapping (an item move, column save or Stub checkbox write that failed gives the first, a stale response gives the second). The text check is the same one the old `toHaveText` made. The visibility check is new and only adds strength. Both are Playwright locator assertions, which are strict, so a second banner still fails the check as it did before.
    > - `expectOnlyFlashing(page, row)` asserts `row` has `data-stop-flash="true"` and that `flashingRows(page)` counts 1. These are the same two auto-retrying assertions as before, in the opposite order. Neither the old order nor the new one checks them in one instant. The pair still pins "the drawn row for X has the stopped-item flash state and no row of another item receives it" exactly as before.
    >
    > ## Does the visibility check fit the Thens?
    >
    > Yes. Every case here describes the banner as something seen, not just something in the DOM:
    > - DRAG-6.16: "a banner appears … visible over 'Loading board…' and remains on the reloaded board".
    > - DRAG-6.26: "the banner appears over loading and the reloaded board".
    > - DRAG-6.38: "A banner … reads … over 'Loading board…' and on the reloaded board".
    >
    > The old text-only check would also have passed on a banner that was in the DOM but hidden. The new check closes that gap.
    >
    > ## Site 1: tests/ui/stub-checkbox-writes.spec.ts, "${'DRAG-6.25, DRAG-6.26, DRAG-6.38' | 'DRAG-6.38'}: a refused check that lands during ${an item drag | a column drag} stops it, with the failed write's banner"
    >
    > - **DRAG-6.38, the banner's sentence over "Loading board…":** still proved. At :215, `expectBannerSays(page, 'failed-item-drop')` runs while the reload's read is held. `landStop` has already asserted that "Loading board…" is visible. The cause gives `WRITE_FAILED_SENTENCE`, the sentence DRAG-6.38 names. Both variants.
    > - **DRAG-6.38, and DRAG-6.26 in the column variant, the same banner on the reloaded board:** still proved. :219 makes the same check after `read.release()`, once X is visible in In Progress.
    > - **DRAG-6.16 and 6.26, drawn once and not swapped for the other cause's sentence:** still proved. At :220, `cue.added()` is `[sentenceFor('failed-item-drop')]`, which is the same value as the old `[WRITE_FAILED_SENTENCE]`. No regression.
    > - **DRAG-6.38, item variant, "X gets the stopped-item flash":** still proved. At :226, `expectOnlyFlashing(page, itemRow(page, x.id))` asserts X's row flashes and is the only flashing row.
    > - **DRAG-6.26 and 6.38, column variant, no flash:** unchanged (:230–231).
    > - Nothing else in the test changed, so no regression.
    >
    > ## Site 2: tests/ui/drag-forced-stop.spec.ts, shared `stopRun` (:289)
    >
    > It's called by "DRAG-6.15, DRAG-6.16, DRAG-6.20: ${cause} stops an item drag in a column" for each of the three causes, and by the stale-response variants for a Stub's drag in a Card's descendants section and a row's drag in the hierarchy modal.
    >
    > - **DRAG-6.16, the cause's sentence remains on the reloaded board:** still proved. At :304, `expectBannerSays(page, cause)` runs after the release and `scene.expectServerState(cause)`. For each cause it checks visibility and DRAG-6.16's sentence for that cause.
    > - **DRAG-6.16, visible over "Loading board…":** proved at :296 by the same helper, while the read is held. Your brief lists only :304, but :296 calls `expectBannerSays` in the current tree too. Whether or not it changed in this batch, it makes the same check, and that check fits the Then.
    > - **DRAG-6.16, not cleared, redrawn or replaced across the reload:** unchanged (:305–307: `added`, `removed`, `changed`).
    > - **DRAG-6.20, X's drawn row flashes and no other row does:** still proved. At :302, `expectOnlyFlashing(page, scene.xRow())` asserts the same two things as before. The bystander check at :303 is unchanged.
    > - No regression in any caller.
    >
    > ## Regressions
    >
    > None. Every clause that earlier passes found proved at these sites is still asserted, and the banner clauses are now asserted more strongly.

## Amendments

- **2026-12-21 — Written by the Architect, and approved by Nathan.** Nathan ranked the audit's findings, the coverage review's notes and Story 4's open Triage items, and pulled the cheap 2s and 3s into the batches. Story 4's plan passed 1,000 lines, so he moved the close here. Its four open Triage items are ruled there, and the rest of the rulings are here. The deferrals have landed in:
  - the roadmap's Story 5;
  - Drag Automation Hardening;
  - API Test Hardening;
  - `mvp-deferrals.md`.
- **2026-12-21 — Two Triage items from the sign-off checks ruled (Nathan).** The Auditor's three tests went to Story 5's coverage review, and the hand-written move paths to Drag Automation Hardening. Each is a row in the list's 3s or 2s.

## Open questions

## Triage

- **The audit's five Fix Now findings** (the audit; each touches the tests). The audit workflow puts each one here.
  - #1, `stub-checkbox.spec.ts`'s header. **Ruled** (Nathan, 2026-12-21): taken into 7.3.
  - #2, `useBoardDnd.test.ts`'s two `heldMove` copies. **Ruled** (Nathan, 2026-12-21): taken into 7.1.
  - #3, `KanbanCard.test.tsx`'s `renderWithBoxes`. **Ruled** (Nathan, 2026-12-21): taken into 7.1.
  - #4, `expectBannerSays` written out. **Ruled** (Nathan, 2026-12-21): taken into 7.3.
  - #5, `expectSheetClosed`'s inline copies. **Ruled** (Nathan, 2026-12-21): taken into 7.3.
- **#14 says a question on the harnesses' `previewPlacement` wiring is in Triage, and none is** (the Architect, checking the audit; touches the tests).
  - `boardWithChecks` doesn't wire `previewPlacement`, and `redragIntoP` does. No Triage item in Story 4's plan names the difference.
  - **Ruled** (Nathan, 2026-12-21): taken into 7.1. Its one harness always wires `previewPlacement`. If a checkbox test then changes, that goes to Nathan.
- **`stub-done-look.spec.ts`'s header still says the box's look is open** (the QA Engineer, 7.3; touches the tests).
  - Its second sentence says "The done look and the box's look are open". The box's look is now a rule: wiki item-attachment §12 names the browser's own checkbox, and the disabled one greyed. The done look's look is still open (§12, Open questions).
  - It's A1's drift in another file, and the audit didn't list it. 7.3 changed only that header's helper path.
  - **The options:**
    - take it into 7.3: a comment-only rewrite saying only the done look is open, checked by the gate;
    - defer it to the next audit;
    - leave it as it is.
  - **My lean:** take it into 7.3. It's one sentence in a file 7.3 already changes.
  - **Ruled** (Nathan, 2026-12-21): taken into 7.3. Done (Results, 7.3).
- **Three tests that may not prove what they say, for the QA Engineer** (the Auditor, from the audit's pass notes; touches the tests). No plan and not the coverage review takes them up. Each was checked against the code at `2726daac`:
  - **`server/tests/routes/items.test.ts:527-532`,** "returns 400 when moving to a non-existent workphaseId". Its project has no workflow, so the 400 may come from the no-workflow refusal and not the unknown id. The test carries no case ID.
  - **DRAG-6.36, `tests/ui/stub-checkbox-writes.spec.ts:145`.** The recorder checks only that it found S's row in some frame (`seen > 0`), so a frame without the row passes "S is never drawn checked". DRAG-3.46's recorder now checks `seen === frames` (the coverage review's confirming pass). That review judged DRAG-6.36 proves its case, but didn't take up this check.
  - **`client/src/lib/hierarchy.test.ts:258`,** titled with TREE-4.12. It checks that the nodes and moves it's given aren't changed, and that a node that's gone is skipped. Whether the second half is TREE-4.12's, a drawn move that keeps the client's positions, is open.
  - **The options:**
    - the Test Reviewer looks at them in the next close's coverage review;
    - the QA Engineer puts them to the Test Reviewer before sign-off;
    - drop them.
  - **My lean:** the next close's coverage review. None blocks sign-off, and each is a test-quality question, not a defect.
  - **Ruled** (Nathan, 2026-12-21): deferred to the next close's coverage review, Story 5's.
  - **Landed** (Nathan, 2026-12-21): in the [roadmap](epic-4-roadmap.md)'s Story 5 entry, "Also inbound, from Story 4's close", for its coverage review to take up by name.
- **Older specs still spell the move path and its holds by hand, now that `movePath` exists** (the Code Reviewer, in 7.3's `/code-review`; the QA Engineer left it as outside 7.3's list; raised here by the Architect at the sign-off checks; touches the tests).
  - **The sites that Drag Automation Hardening's Story 3 inline-helpers entry doesn't name** (checked at `2726daac`):
    - `board-read-order.spec.ts:73, 82, 142`;
    - `drag-preview-reconciliation.spec.ts:120, 168, 175, 213, 216, 262, 275, 284`;
    - `drag-locked-contexts.spec.ts:300`;
    - `unsorted-filing.spec.ts:117`;
    - `drag-target-classification.spec.ts:189, 408, 424, 919, 948`.
  - The entry already names the reviewer's other sites: `drag-8-carried-branch.spec.ts`'s let-throughs, and `drag-target-classification.spec.ts:697-751`.
  - **The options:**
    - defer it to Drag Automation Hardening, as one more bullet in that entry, whose fix is the same: call the helpers;
    - drop it, since the copies agree.
  - **My lean:** defer it. The entry is its home, and every spec it touches already takes that story's drag area runs.
  - **Ruled** (Nathan, 2026-12-21): deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md).
  - **Landed** (Nathan, 2026-12-21): in its Story 3 inline-helpers entry ("Drag helpers still written out inline"), as one more bullet.

## Living-docs handoff

None expected, since the batches change no rule and no case. A batch that finds otherwise adds it here.
