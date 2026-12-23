# Epic 4 Story 5 — the close

**Type:** story plan, Story 5's second part · **Written:** 2026-12-22 by the Architect, from Phase 7 of [Story 5's plan](story-5-free-quick-items.md) · **Status:** approved (Nathan, 2026-12-22). Step 1 is done: the tag is on `76a71f05`, the audit's own commit, which changes docs only, so the next range holds the same code. Step 3's batches have landed under the orchestration trial (approved, Nathan, 2026-12-22), and 7.3 took Step 4's full suite and coverage report. The Triage is ruled (Nathan, 2026-12-22), and 7.4, its follow-up, is committed (`614cf799`). Step 2 is done: STAT-3.19 is Automated (the coverage review's Follow-up). The scope folder went in the same commit. Step 5 is done, and so are Step 6's checks, but for item-status's two leftover passages, which [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) raises for Nathan (Open questions). Next: the full suite on 7.4's code, then sign-off

[Story 5's plan](story-5-free-quick-items.md) holds everything up to the close:
- the Goal and Scope;
- the Inbound deferrals, D1–D16 and Phases 0–6;
- the Results and Review log through the coverage review;
- the Living-docs handoff;
- Triage through the coverage review's items.

It passed 1,000 lines, so the rest of the close is here, as Story 4's was. This doc holds:
- the close's ranked list;
- fix batches 7.1–7.3, with their Results and Review log;
- the Triage they raise;
- the steps left before sign-off.

Story 5's plan takes only rulings and status changes from here on.

## The files

| File | Holds | Read by |
|---|---|---|
| This doc | The steps, the close's list, the fix batches, their Results and Review log, and new Triage | Every session from here to sign-off |
| [Story 5's plan](story-5-free-quick-items.md) | The Goal, D1–D16, the phases, the Code map of the story's own code, and the Living-docs handoff | A batch that needs a decision's reason, by section |
| [The audit](../../audits/code-quality-audit-epic-4-story-5.md) | Findings #1–#45 and its notes for other roles, by the number this doc's list cites, and the Close-out table | Each batch, for its findings' Where and Fix |
| [The coverage review](../../audits/coverage-review-story-5.md) | The verdicts, and the Story 4 tests this list cites as CR | The QA Engineer, and the Test Reviewer's confirming pass in 7.3 |

**A batch session reads:**
- root `AGENTS.md`;
- its persona;
- this doc's steps and its own batch;
- the audit's entries for its findings;
- the code those entries name.

## The steps

They run in order, and each ends with a stop for Nathan.

1. **Nathan tags the audit's range end,** `epic-4-story-5-audited` on `88112590`, before any batch lands. That way the fixes fall in the next audit's range (`.claude/guides/audit-workflow.md`).
2. **STAT-3.19's case line,** at any point before sign-off. It doesn't wait for the batches.
   - The Test Planner sets it to `Open`, since the PO has cleared item-status §3.4's and §4.7's markers.
   - The Reconciler then writes `Automated` in both places from the coverage review, in a Follow-up section of the saved review.
3. **Fix batch 7.1, then 7.2, then 7.3** (Approach). Each one starts once the batch before it is committed. Then **7.4, the Triage's follow-up,** once Nathan has ruled the Triage.
4. **After 7.3:**
   - **the coverage report** (`npm run report:catalog`), since 7.2 deletes two tests and 7.3 moves none;
   - **the full suite,** green (`npm run test:e2e`), since the code has changed since the coverage review's green run. 7.3's stop takes it (7.3, Checks).
5. **The Auditor's Close-out:**
   - the audit's table gets each row's ruling, #1–#20 and #36, from this doc's list;
   - each row's "Landed" is filled as its batch lands.
6. **The sign-off checks** (story-done checklist):
   - every Triage item in this doc and in Story 5's plan has Nathan's ruling, carried out;
   - every deferral has landed where this doc's list says;
   - the handoff has been applied, and the PO records the wiki sections changed (Story 5's plan, the handoff's last line). **Ruled** (Nathan, 2026-12-22): the record isn't needed, since the commit log holds it.
7. **Sign-off** (Nathan). Story 5's plan, this doc, the audit and the coverage review go to `docs/archive/`. The audit's scope folder is deleted, not archived, since the tags rebuild it. The links to the four files from the docs this close's deferrals landed in (The close's list) are repointed to `docs/archive/` in the same change. `check:docs` doesn't read planning docs, so they're checked by hand.

## The orchestration trial

Step 3's three batches run in one session, the **Orchestrator's**, as a trial. The Orchestrator is the main session. It spawns each batch's writer, sorts what the writer raises into Triage, and commits each batch that passes its check. Nathan reviews once 7.3 is done, over the three commits and the Triage, in place of a stop after each batch. What the trial teaches goes into an Orchestrator persona later. Until then, this section is the whole of the role, and it overrides the stops in The steps and in Approach and phases for 7.1–7.3 only.

### The order

1. **A probe, before 7.1 (done, 2026-12-22).** Its findings are in "The review checks and runs" below.
2. **7.1:** a fresh Coder. The Orchestrator runs the commit check, then commits.
3. **7.2:** a fresh Coder. The same check and commit.
4. **7.3:** a fresh QA Engineer. The same check and commit, and the session ends with a report to Nathan.

A batch whose check fails isn't committed, and the session stops there. Each batch gets a fresh writer. An idle writer is continued only to give it an answer it's waiting on.

### What the Orchestrator does

- **Briefs each writer** with its persona, its batch, this section, and its file list. For the QA Engineer, 7.3's files stand in for Nathan's list (`qa-engineer.md`, "Sessions, Results and Runs").
- **Spawns only the writers the batches name,** and the reviewers their personas name: the Code Reviewer, and the Test Reviewer in 7.3. Neither the Orchestrator nor a writer brings in another role. A question for the PO, the Test Planner, the Architect or the Auditor is a Triage entry.
- **Writes only this doc's Triage, and the commits.** The writers keep their own parts of this doc: the Code map, the Results and the Review log. The Orchestrator never edits code, tests or a living doc, and never settles a finding itself.
- **Writes to this doc only while the writer is idle.** A writer with a question ends its turn. The Orchestrator writes the entry, then continues the writer with the answer.
- **An interim notice isn't a return.** A writer waiting on a background run also ends its turn, and the Orchestrator gets a notice that the writer is waiting on its own work. The writer isn't idle then: it picks up again when the run ends. The Orchestrator neither writes to this doc nor continues the writer until the writer's report arrives.

### Sorting what a writer raises

Every question, decision point or disputed finding a writer raises gets a Triage entry. The entry gives the options, "defer it" and "leave it as shipped, with no rule" among them, and one of three tags:
- **2a, open:** nothing later in the session depends on it. The writer carries on without an answer, and Nathan rules it at review.
- **2b, taken on its lean:** the writer goes ahead with its lean. The entry records the options, the one taken and why. A 2b applies only where undoing it is cheap: a small change in the batch's own files, with nothing a later batch builds on that would come out differently. A ruling against the lean is a follow-up.
- **2c, stop:** considerable work, in this batch or a later one, depends on the answer. The batch isn't committed, the writer's work stays in the tree, and the session stops for Nathan.

**A question about the wiki or the test plan** is a 2b at most: the code says more than the doc, or reads it another way. The writer builds its best reading. The entry names the doc and its passage, and offers three options: amend the doc, rework the code, or leave both, since the code says more without disagreeing. No doc changes in this session.

**The plan's own triggers for Nathan** are stops:
- a red run;
- a test noticeably slower than its last green run;
- 7.3's overflow-row frame wait showing that a drag was starting.

In 7.1 and 7.2 each is a 2c, since the next batch is checked on top of the code. In 7.3, the batch's last, it's recorded and the session ends uncommitted, the same outcome as a stop. A test is still never changed to make it pass (Approach and phases).

### The commit check

A batch is committed only when all of these hold:
- **The writer's return records:**
  - its start and end tree ids;
  - each review check, each finding and what was done with it;
  - the ID-bearing Vitest tests whose assertions changed, for 7.3's Test Reviewer brief;
  - any Playwright test it broke.
- **The gate passes,** and the Orchestrator runs `npm run check` itself to confirm it.
- **The batch's E2E run is green:** the area run in 7.1 and 7.2, the full suite in 7.3. The Orchestrator reads the run's JSON report itself, not the run's output.
- **No 2c is open,** and every 2a and 2b has its entry.
- **Every Fix finding is fixed.** A finding the writer disputes stays open in its return, with a 2a entry.

**What the commit holds:** the files `git diff <start tree> <end tree>` names, and this doc. Nothing else in the tree, and never `docs/audits/epic-4-story-5-scopes/`. The message is `Story 5 Close - Batch 7.N - <the batch's title>`.

### The review checks and runs

**The writers run them themselves, as their personas say.** The probe showed that a subagent (`general-purpose`) can:
- spawn an agent: it spawned a `code-reviewer`, which answered;
- see the `Skill` tool, with `code-review` listed. It wasn't invoked, since that would have reviewed the tree's real diff;
- run a command in the background. The command's notice arrives after the writer's turn has ended, and the writer picks up again to read the output;
- be continued with an answer once it's idle.

So each writer spawns its own Code Reviewer, and in 7.3 its own Test Reviewer. Each also runs its own `/code-review`, and its E2E runs in the background.

**One step isn't proven yet:** a real `/code-review` run inside a subagent. It first runs at 7.1's stop. If it fails there:
- the writer saves its diff and its two tree ids, and ends its turn;
- the Orchestrator runs `/code-review` at `medium` on those files;
- it passes the findings back word for word.

The writer's rules don't change. The writer records the fallback in its return.

### Outside the trial

Step 2 (STAT-3.19), the Auditor's Close-out (Step 5), the sign-off checks and sign-off stay as The steps has them. The coverage report is in 7.3's Checks, so it's the QA Engineer's.

## The close's list

Nathan's ranking and rulings, 2026-12-22. It combines:
- the audit (**A#**, its finding numbers, and **QA** and **PO** for its notes to those roles);
- the coverage review (**CR**);
- the five coverage-review items in Story 5's Triage, which are ruled there.

**The tiers:**
- **4:** fix now.
- **3:** a later Epic 4 story.
- **2:** a hardening story, or a home outside the epic.
- **1:** dropped.

A hardening story is unscheduled, so it ranks below a later story in this epic.

**How each tier was chosen:**
- **4:**
  - comments and titles that are wrong about the code;
  - tests that can pass when they shouldn't;
  - duplication this story wrote, in code Story 5.1 touches next.
- **3:** splits and test shapes in the Quick Card's code, which Story 5.1 extends with its checkbox and its drops.
- **2:**
  - the move primitive's structure and two wiki questions, all in the cross-workflow moves Cross-Project Item Moves reworks;
  - the MCP tools' tests;
  - older test duplication;
  - the Sheet, a placeholder Epic 7 designs.
- **1:** copies that agree, test-only routes, and test notes the catalog answers.

**Pulled forward:** a 2 that costs little beside a batch's other work, in files the batch already opens, and needs no Test Reviewer, Reconciler or ruling.

### 4 — Taken into the fix batches

| ID | Item | Batch |
|---|---|---|
| A8 | `useBoardDnd.test.ts:957` cites §5a for the re-drag, whose rule is §10 | 7.1 |
| A15 | `placement.test.ts`'s two describes each copy the pickup call, and the copies already differ | 7.1 |
| A16 | `ItemDetailPanel.test.tsx` opens the add-child form three ways. A32's prop copies and A40's shared child id ride along | 7.1 |
| A17 | `BoardColumn.test.tsx::columnWithForm` writes out the column's props again. A32's `makeWorkphase` rides along | 7.1 |
| QA | `useItemManagement.test.ts:368-381` (STAT-11.6) passes even if the Workflow answer is never applied | 7.1 |
| QA | `StubRows.test.tsx:151`'s title names a press of the Stub or its Card, and the test presses only the Stub | 7.1 |
| QA | `BoardColumn.test.tsx:205` (ATT-10.14) names two situations, and one render covers both | 7.1 |
| CR | Half of `hierarchy.test.ts:258` (TREE-4.12) is in no Then (Story 5's Triage) | 7.1 |
| A1–A6 | Six comments wrong about the code: `dragPickup.ts`, `foldSheetAnswer`, `getUnknownWorkphaseItemsFrom`, `validateHierarchyRequest`, `hierarchyFieldsSchema.trackingMode` and `itemPositionScope.ts`'s header | 7.2 |
| A11 | `server/src/db/AGENTS.md` calls `items.workphaseId` a soft reference, and it's a foreign key | 7.2 |
| A12 | Four built passages with no index pointer at their enforcement site | 7.2 |
| A26 | The workflow's first workphase is worked out in two places, and two harnesses hard-code `'todo'` | 7.2 |
| A27 | The board's two selector reader types are written inline at five sites | 7.2 |
| A7, A9 | ATT-9.17's test title and header, and `items.tracking.test.ts`'s "Doing" | 7.2 |
| A14 | `columnHolding`, `emptyWorkflow` and `emptyWorkflowProject` are copies | 7.2 |
| A31 (the activity reader) | Five copies, and `items.tracking.test.ts`'s has no `ORDER BY`, which STAT-9.8's entry order rests on | 7.2 |
| CR | `items.test.ts:527` and `:173` can pass on another refusal (Story 5's Triage) | 7.2 |
| A10 | `writeOk`'s comment says it's for a setup step | 7.3 |
| A18 | `clickHeld` and `releaseHeld` are one held-move flow | 7.3 |
| A20 (in scope) | `drag-7-modal-sheet.spec.ts` writes out `itemRowButton` six times and `itemPanel` once | 7.3 |
| A34 | `seedNoWorkphaseBoard` returns a board read before its items existed | 7.3 |
| QA | `unsorted-filing.spec.ts:86-88`'s negated check runs before the Card is drawn | 7.3 |
| QA, A33 | `drag-7-overflow-row.spec.ts:333-338` hand-rolls the no-drag check without its frame wait | 7.3 |
| QA | `drag-7-modal-sheet.spec.ts:136-138` (DRAG-7.28) reads R2's baseline once, possibly before the write lands | 7.3 |
| QA | `itemReparenting.spec.ts:213-216` (ATT-5.16) asserts only a 400, which another rule could give | 7.3 |
| Test Planner, CR | STAT-3.19's case line says `Planned` where its table row says `Open` | Step 2 |

### Pulled forward from 2

| ID | Batch | Why it's cheap |
|---|---|---|
| A32 (this story's client copies) | 7.1 | `UnsortedBucket.test.tsx`'s two bucket builds, `itemWriteReconciliation.test.ts`'s recording tracker written twice, and `useItemManagement.test.ts`'s `openBoard` and `order`. Files 7.1 already opens, and the gate checks them. |
| A31 (in `items.tracking.test.ts`) | 7.2 | The create, edit and move triple, and the raw board reads, which `readBoard` and `itemsOn` serve. 7.2 already edits the file. |
| A19 | 7.3 | `boards.spec.ts` calls `seedItem`, `fetchDefaultBoard` and `seedBoard`. An equivalent helper swap, so a run checks it. |
| A33 (in files 7.3 opens) | 7.3 | `seedEmptyWorkflowProject` checks its own Given in `itemStatusSetup.ts`, and `drag-7-modal-sheet.spec.ts`'s four click-then-`sheetHeading` pairs use one helper. |
| A35 (`seed.ts`'s header) | 7.3 | A header listing its groups: projects, workflows and boards, items, and the test-only pins. A comment, so the gate checks it. |

### 3 — A later Epic 4 story

| ID | Item | Landed in |
|---|---|---|
| A28 | `itemListOps.ts`'s status-reader block (211-273) toward an `effectiveStatusReaders.ts`: the seam Story 4's #24 already sent there | The roadmap's Story 5.1, "From Story 5's close" |
| A32 (`useBoardDnd.test.ts`) | `dragOverP` and `startColumnDrag` copy `pointerTo`, `mountColumnWithCardP` and `startDrag`, and the harness could move to `client/src/test/` | The same |
| A33 (the Quick Card specs) | DRAG-5.25's written-out `popOutToColumn`, and the merged-first-column board built three times | The same |
| A35 (`quick-items-board.spec.ts`) | The column form's Quick option (ATT-10.13, ATT-10.14) to a `quick-item-create` spec with ATT-10.15. A move, so the Reconciler rewrites its Automation lines | The same |
| CR | The candidate case: a Free Active item made Workflow as it arrives in a workflow is filed in its first workphase (Story 5's Triage) | The same, for its Test Planner |

### 2 — Deferred

| ID | Item | Landed in |
|---|---|---|
| A21 | "Holds a place in a workflow's order" is written again beside `classifyPositionScope` | Cross-Project Item Moves, entry 2 |
| A22 | Three callers capture the project's previous workflow by hand for `placeItemsArrivingInWorkflow` | The same |
| A23 | The descendant settle makes one query per row | The same |
| A24 | `itemHierarchy.ts` holds four concepts; split when the next field or position rule lands | The same |
| A35 (`itemReparenting.spec.ts`) | TC-7.26 and TC-7.27, a project's move into a workflow, are a second concept in the reparenting spec | The same |
| PO | item-attachment §9 and §2a on where an Attached item detached as it moves into a workflow is filed | The same, as a question for the PO |
| PO | The order several arriving descendants take | The same, as a question for the PO |
| A13 | `items.tracking.test.ts` copies the MCP-over-the-app caller, and the copy has lost its checks. It's STAT-3.16's test | MCP Hardening |
| A41 | An MCP tool called with no arguments answers with a raw internal error | The same |
| A31 (the rest) | The `GET /items/:id` reads in 9 files, `projects.test.ts`'s inline moves and `setCreatedAt`, and its describe of `projectWorkflowArrival.ts` | API Test Hardening |
| A33 (the API and Sheet specs) | The tracking cases' walks, the small copies, the inline rebuilds, and opening a Sheet and its add-child button | The same |
| A35 (`itemStatusSetup.ts`) | It also holds the raw write transport that specs outside item status use | The same |
| QA (ATT-9.16) | `Open`, with client tests carrying its ID. Already deferred there by ID; `seed.ts::pinItemWorkphase` now gives its Playwright test its Given | The same |
| A20 (outside the scope) | The 13 other inline `itemRowButton` spellings | Drag Automation Hardening, "Epic 4 Story 5's close" |
| A33 (the hierarchy-modal setups) | `seedCheckedTree` and `openModal` copied across two DRAG-7 specs, which Story 4's close's A19 already holds | The same |
| A25 | The Sheet's save-and-show-refusal handling is written three times | `epic-7-decisions.md` |
| A38 | `mvp-deferrals.md:48`'s entry names parent, workphase and position, and not the Tracking choice | `mvp-deferrals.md` |

### 1 — Dropped

| ID | Item | Why |
|---|---|---|
| A29 | The refusal message for a field of fixed values is written three ways | Sharing it changes `surface`'s wire message, a contract change, and the copies agree |
| A30 | The test-only project-parent pin answers 500 for an unknown parent, and the finite-number check is written four times | Test routes, and a bad pin fails its own test |
| A35 (`seed.ts`'s split) | Split it near 600 lines | It's about 540, and its new header lists the groups |
| A44 | Comments that are incomplete but not wrong | None misleads |
| QA (BCU-1.11) | The title says "how it is tracked", and the test creates no Quick item | Its Then names none. `S`, the Stub, is tracked by Quick, and BCU-1.13 carries an item saved as Quick |
| QA (DRAG-3.44) | `StubRows.test.tsx`'s test checks the carried copy only | Its title names only the carried copy, and `stub-done-look.spec.ts` is the case's carrier |
| CR | Client tests carry Scope IDs with no approved mapping (Story 5's Triage) | The IDs point to the related tests, and the coverage report still catches a carrier that's gone |

**No action:**
- **The audit:**
  - A36, which Cross-Project Item Moves' entry 3 covers; A4 is its comment;
  - A37, already deferred to entry 2;
  - A39, already `mvp-deferrals.md:53`;
  - A42, A43 and A45;
  - its note for the Architect, on #13 and #17: each is one instance, which is evidence and not a miss.
- **The coverage review:**
  - DRAG-6.36, which proves its case (Story 5's Triage);
  - the duplication note, and the ATT-7.9 read-back note;
  - STAT-3.16, already in MCP Hardening's Inbound.

## Approach and phases

**The batches' order:**
1. Client tests first, so the app-code batch is checked by the cleaner harnesses.
2. Then app code, with the server tests.
3. Then the E2E batch, with the Test Reviewer's one confirming pass for all three.

**Each batch:**
- runs the writer's review checks;
- runs `npm run check`;
- runs the E2E run its stop takes;
- stops for Nathan's review and commit.

A red run, or a test that's noticeably slower, goes to Nathan. A test is never changed to make it pass. The audit's entry for each finding has its Where and its Fix.

### 7.1 — Client tests and titles *(Coder; client Vitest)*

**The changes:**
- **A8:** cite `wiki board-drag-interaction §5a, §10`.
- **A15:** one file-scope `pickup(id, items, firstWorkphaseId)` and `releaseOf(...)` for both describes. `dragPickup.test.ts::startOf` calls the same, or both move to `client/src/test/dragFixtures.ts`.
- **A16, A40 and A32's prop copies:**
  - one file-scope `addChildButton()` for the three ways the add-child form is opened;
  - one `panelElement(overrides)` for the three prop copies, and a shared `UNDER_T`;
  - ATT-10.15's test answers its two creates with two `mockResolvedValueOnce`, with distinct ids.
- **A17 and A32's `makeWorkphase`:** `frame` takes an options argument (`firstWorkphaseId`, `onCreateItem`), and `columnWithForm` becomes one `render(frame(...))`. A `makeWorkphase` fixture replaces the Workphase literals in `BoardColumn.test.tsx` and `useBoardLoad.test.ts`.
- **STAT-11.6 (`useItemManagement.test.ts:368-381`):** the Workflow answer files X in `doing`, so the test fails if the answer is never applied.
- **`StubRows.test.tsx:151`:** press the Card too, or narrow the title to the Stub.
- **ATT-10.14 (`BoardColumn.test.tsx:205`):** render each of the title's two situations, or, if the column takes the same input in both, say so in the title.
- **TREE-4.12 (`hierarchy.test.ts:258`):** the gone-node assertions move to a test of their own, with no ID, beside "reads an anchor that is not there as none". The test with the ID keeps the non-mutation half.
- **Pulled forward, A32:** `UnsortedBucket.test.tsx`'s `bucket` serves BCU-5.17's inline bucket; `itemWriteReconciliation.test.ts`'s `completeItemWrite({ ...EMPTY_ITEM_LIST_STATE, items }, …)` calls and its recording tracker are written once; `useItemManagement.test.ts`'s `openBoard` and `order` repeats call one helper.

**Size and risk:**
- About nine test files, and perhaps a fixture in `client/src/test/`. Tests only.
- STAT-11.6's, ATT-10.14's and TREE-4.12's tests change what they assert. Each is listed for the Test Reviewer's pass in 7.3.

**Checks:**
- The gate.
- **The area run:** ATT, BCU-5, DRAG-3, DRAG-5, STAT and TREE, the areas of the tests it changes.

### 7.2 — Comments, the first workphase and the server tests *(Coder)*

**The changes:**
- **A1–A6:** each comment says what the audit's Fix says.
- **A11:** `items.workphaseId` is a tolerated reference: a foreign key that nulls on delete, and an item's workphase is view state. The rest of the paragraph stays.
- **A12:** a `wiki <page> §N` pointer at each of the four sites the audit names.
- **A26:** the two Unsorted selectors (`itemListOps.ts:445`, `:466`) take a `firstWorkphaseId` argument, as their siblings do, and `BoardView.tsx` passes it. The tests' half: `useBoardLoad.test.ts:374` passes `'W1'`, and `useBoardDnd.test.ts`'s `overBoardState` reads `deps.firstWorkphaseId`.
- **A27:** `WorkphaseItemsOf` and `MergedColumnItemsOf` beside `AttachedChildrenOf`, used at the five sites.
- **A7:** ATT-9.17's test takes the catalog's title, and `items.workphase.test.ts`'s header says an item tracked by Workflow.
- **A9:** "Todo, In Progress (`doing`) and Review".
- **A14 and the pulled-forward A31:** `columnHolding` is exported from `fixtures.ts` beside `itemsOn`. The two local empty-workflow helpers call `workflowWithPhases([], { name })`. `items.tracking.test.ts`'s create, edit and move triple and its raw board reads use the shared fixtures, with `trackingMode` on `ItemRef`.
- **A31, the activity reader:** one `activityOf(itemId, type?)` in `fixtures.ts`, ordered by `rowid`, replaces the five copies the audit names, and the others [API Test Hardening](../tech-debt-stories/hardening/api-test-hardening.md)'s Epic 4 Story 1 entry lists (`items.test.ts:807` among them).
- **The two tests from Story 4's close:** delete `items.test.ts:527` and `:173`. ATT-9.12 proves the rule in a project with a workflow and checks the message. They carry no case ID, so no case loses a carrier.

**Size and risk:**
- About ten app files, all comments except A26's argument and A27's types. A26 gives the same answer as now: the selectors receive the value they work out today.
- About eight server test files.

**Checks:**
- The gate. ATT-9.17's change is a title's wording outside its ID, and the activity reader is an equivalent helper swapped in.
- **The area run:** ATT, BCU, STAT and TC-4. These are the areas of the server tests it changes, and of A26's selectors.

### 7.3 — E2E helpers and specs *(QA Engineer; Playwright)*

**The changes:**
- **A10:** `writeOk`'s comment drops "for a step that sets a state up". A33's raw moves with a 200 check call it: TC-2.59's `change`, five sites in `itemTracking.spec.ts`, and `itemPlacement.spec.ts:121-122`.
- **A18:** one held-move core, such as `withHeldMove(page, id, act, whilePending, { heldAt, scope })`, with its hold disposed in a `finally`. `clickHeld` and `releaseHeld` both call it. Their callers are `drag-backlog-list.spec.ts`, `stub-done-look.spec.ts` and `stub-checkbox-writes.spec.ts`.
  - Story 4's close dropped a hold outside a `finally` on its own, since nothing leaks. This finding is the duplication, and the one core takes the `finally` `clickHeld` already has.
- **A20 and the pulled-forward A33:** `drag-7-modal-sheet.spec.ts` calls `itemRowButton` and `itemPanel`, and its four click-then-`sheetHeading` pairs call one helper.
- **A34:** `seedNoWorkphaseBoard` returns the board's id, or reads the board after its last seed.
- **`unsorted-filing.spec.ts:86-88`:** `toBeVisible()` runs before the negated `data-pending` check.
- **`drag-7-overflow-row.spec.ts:333-338`:** the no-drag check calls `checkboxSurface.ts::expectPressStartsNoDrag`, with its two-frame wait. `PAST_ACTIVATION` comes from the helper there and at `:372` (`tests/AGENTS.md`).
- **DRAG-7.28 (`drag-7-modal-sheet.spec.ts:136-138`):** R2's position is read once the release's write has landed, as R1's is polled.
- **ATT-5.16 (`itemReparenting.spec.ts:213-216`):** the last loop asserts the refusal's message, so a refusal from another rule doesn't pass it.
- **Pulled forward:**
  - **A19:** `boards.spec.ts:48-55` and `:77-81` call `seedItem`, `fetchDefaultBoard` and `seedBoard`. The raw GETs stay where the list endpoint is the case.
  - **A33:** `seedEmptyWorkflowProject` checks its own Given, so its callers' `expectEmptyWorkflow` calls go.
  - **A35:** `tests/helpers/seed.ts` gets a module header listing its groups.

**Size and risk:**
- About 15 files: ten specs, and the helpers `itemStatusSetup.ts`, `checkboxSurface.ts`, `boardDragSurface.ts` and `seed.ts`.
- **The overflow row's frame wait** may show that its check passed early. Then a drag was starting, and that goes to Nathan.

**Checks:**
- **The Test Reviewer, one confirming pass,** fresh. The QA Engineer briefs it with each changed test's before and after:
  - from 7.1: STAT-11.6's, ATT-10.14's and TREE-4.12's tests, which change what they assert;
  - from 7.3: `unsorted-filing.spec.ts`'s swapped checks, DRAG-7.28's baseline and ATT-5.16's message.

  The rest are swaps that keep their assertions. They take a run, with times compared to the last green run.
- **The full suite** (`npm run test:e2e`), in place of an area run. Its areas reach every area but TREE, and the close needs the full suite before sign-off (The steps, 4). The coverage report follows it.

### 7.4 — The Triage's follow-up *(QA Engineer)*

Two of the Triage's rulings are fixed now, in one session (Nathan, 2026-12-22). It runs as an ordinary session with a stop for Nathan, outside the orchestration trial.

**The changes:**
- **STAT-11.6's test** (`client/src/components/workflow/useItemManagement.test.ts`), as "From 7.3", item 1's ruling has it:
  - the Workflow write's answer files X in `todo`, as the case's write can only get, and the lists after it are `[['T', 'X'], []]`;
  - after that answer, the hook's X holds `trackingMode: 'workflow'` and `workphaseId: 'todo'`, where it held Quick with no workphase before, so the test fails if the answer is never applied;
  - the `doing` answer and its comment go, and the title stays.
- **The keep-awake holder** (`tests/helpers/keepAwake.ps1`), as "From 7.2"'s wake-lock ruling has it:
  - its request adds display required (`ES_DISPLAY_REQUIRED`) to `ES_CONTINUOUS` and `ES_SYSTEM_REQUIRED`, so a Modern Standby machine's screen doesn't turn off, and start standby, during a run;
  - its header no longer says the screen may still turn off. `tests/global-setup.ts`'s comment is checked against the change too.

**The lock:** `useItemManagement.test.ts`, `keepAwake.ps1`, `tests/global-setup.ts` for its comment only, and this doc's 7.4 Code map, Results and Review log.

**Size and risk:**
- Two files, about ten lines.
- The holder's failure is ignored by design, so a mistake there can't fail a run. It can only leave the machine free to sleep, as now.

**Checks:**
- **The Test Reviewer, fresh, one confirming pass** on STAT-11.6's test, briefed with its before and after, since a test that carries an ID changes what it asserts.
- **The review checks** (`qa-engineer.md`, "Code Review"): the Code Reviewer, and `/code-review` too, since the holder is shared test infrastructure.
- **The gate,** then **the area run** (`npm run test:e2e:area -- STAT`), the area of the test it changes. Every run starts the holder.
- **The holder's proof** is an unattended run left idle past the screen-off time, with no standby entry in the System log (Kernel-Power 506) while it ran. The first such run gives it, Story 5.1's trial at the latest. Nathan can also check during the area run: `powercfg /requests`, in an administrator terminal, should list the holder's `powershell.exe` under both DISPLAY and SYSTEM.
  - **Ruled** (Nathan, 2026-12-22): the proof isn't a condition of the close. It comes from the first unattended run that gives it.

## Code map

*Filled in by each batch's writer: the files it changed, and what each now holds.*

| File | Batch | Change |
|---|---|---|
| `client/src/test/dragFixtures.ts` | 7.1 | `pickup(id, items, firstWorkphaseId, placements?)`: the board's pickup (`dragStartFor`) over the placement-aware attached children, at depth cap 4. Null when no drag starts |
| `client/src/test/workphaseFixture.ts` (new) | 7.1 | `makeWorkphase(id, overrides)`, the one Workphase factory for tests |
| `client/src/components/workflow/dragPickup.test.ts` | 7.1 | `startOf` calls `pickup` |
| `client/src/components/workflow/placement.test.ts` | 7.1 | File-scope `dropsOver(items, firstWorkphaseId)`, which gives `start` (pickup, throwing when none starts) and `release`. Both Quick-drop describes call it |
| `client/src/components/workflow/useBoardDnd.test.ts` | 7.1 | The re-drag block cites `wiki board-drag-interaction §5a, §10` |
| `client/src/components/ItemDetailPanel.test.tsx` | 7.1 | `panelElement(overrides)` holds the one prop list (`openPanel` and the Escape describe's `sheet` call it, and ATT-10.8 opens through `openPanel`). `UNDER_T` is the board's items with X under T. `addChildButton()` is the one way to the add-child button, and it waits for the button while an open form hides it. The Quick-option describe's helper is `createChild`. ATT-10.15's two creates answer `N1` and `N2` |
| `client/src/components/BoardColumn.test.tsx` | 7.1 | `frame` takes `FrameOptions` (`firstWorkphaseId`, `onCreateItem`), so `columnWithForm` is one `render(frame(...))`. `makeColumn` builds its workphases with `makeWorkphase`. ATT-10.14 renders both of its situations |
| `client/src/components/workflow/useBoardLoad.test.ts` | 7.1 | `phase` calls `makeWorkphase` |
| `client/src/components/workflow/useItemManagement.test.ts` | 7.1 | `openBoard(items, { filterProjectId, firstWorkphaseId })` and `order(workphaseId = 'todo')` serve the badge tests and STAT-11.6. STAT-11.6's Workflow answer files X in `doing` |
| `client/src/components/StubRows.test.tsx` | 7.1 | The no-drag test's title says which press and which drags: a press of the box starts neither the Stub's drag nor its Card's |
| `client/src/lib/hierarchy.test.ts` | 7.1 | TREE-4.12's test keeps the non-mutation half. A new test with no ID, "skips a move of a node that is not there", sits beside "reads an anchor that is not there as none" |
| `client/src/components/UnsortedBucket.test.tsx` | 7.1 | `bucket(items, { workphaseIds, expanded })` builds every prop from the items, as `BoardView` does, and BCU-5.17 calls it |
| `client/src/components/workflow/itemWriteReconciliation.test.ts` | 7.1 | `listOf(items)`, `answered(state, answer, sent?)` and `recordingTracker()` replace the list-state spreads, the numbered folds and the two recording trackers |

### 7.2

| File | Change |
|---|---|
| `client/src/components/workflow/itemListOps.ts` | `getUnknownWorkphaseItemsFrom` and `getNoWorkphaseItemsFrom` take `firstWorkphaseId` third, as their siblings do, and no longer work it out from the ids (A26). `getUnknownWorkphaseItemsFrom`'s comment says an item leaves the list once a placement puts it in a column, the ghost's or a pending move's (A3). `WorkphaseItemsOf` and `MergedColumnItemsOf` sit beside `AttachedChildrenOf` (A27) |
| `client/src/components/workflow/useItemManagement.ts` | The four Unsorted calls pass the hook's `firstWorkphaseId`, which `BoardView.tsx` hands it from the same `workphases` as `workphaseIds` (A26). `foldSheetAnswer`'s comment adds that two Sheet sections' writes can be out at once (A2) |
| `client/src/components/workflow/dragPickup.ts` | A Stub's drag comment: a write moves its own row alone, so an attached item's stored workphase can differ from its Card's (A1) |
| `client/src/components/BoardColumn.tsx`, `UnsortedBucket.tsx`, `workflow/useBoardDnd.ts` | The selector props take `WorkphaseItemsOf` and `MergedColumnItemsOf` (A27) |
| `client/src/components/workflow/useBoardLoad.test.ts`, `useBoardDnd.test.ts` | `mountBoard` passes `'W1'`, and `overBoardState` passes `deps.firstWorkphaseId` (A26) |
| `client/src/components/workflow/itemListOps.test.ts`, `UnsortedBucket.test.tsx` | Each call of the two selectors passes the first workphase it worked out before: `'todo'`, or null for `[]`; `bucket` passes `workphaseIds[0] ?? null` |
| `server/src/lib/itemHierarchy.ts` | `validateHierarchyRequest`: the project is the parent's, or the item's own when the parent has none (A4) |
| `server/src/schemas/items.ts` | `hierarchyFieldsSchema.trackingMode`'s comment names the already-Workflow exception (A5). `editHierarchyFields` points to `wiki item-status §3.2` and `itemSchema.trackingMode` to `§3.3` (A12) |
| `server/src/lib/itemWriteRules.ts` | `trackingModeFor`: an attach, and a detach that names no workphase, keep the saved choice unless they name one (`wiki item-status §4.5`, `wiki item-attachment §2`, A12) |
| `server/src/lib/itemPositionScope.ts` | The header names `projectWorkflowArrival.ts` among its readers (A6) |
| `server/src/db/AGENTS.md` | `items.workphaseId` is a tolerated reference: a foreign key that nulls on delete (A11) |
| `server/tests/fixtures.ts` | `ItemRef.trackingMode`; `columnHolding` beside `itemsOn`; `sendByEveryWrite(projectId, itemId, fields)`, the create, edit and move triple; `activityOf(itemId, type?)`, ordered by `rowid`; `entriesOf(itemId, type?)`, the same as type and content |
| `server/tests/itemHierarchyFixtures.ts` | `hierarchyEntries` is `activityOf(id, 'hierarchy_change')` |
| `server/tests/routes/items.tracking.test.ts` | The shared `columnHolding`, `entriesOf`, `sendByEveryWrite`, `readBoard` and `itemsOn`; `workflowWithPhases([], { name: 'PE' })` for the empty workflow; A9's comment |
| `server/tests/routes/boards.test.ts` | The shared `columnHolding` and `workflowWithPhases([], { name: 'PE' })` |
| `server/tests/routes/items.status.test.ts`, `items.crossProject.test.ts`, `items.hierarchy.test.ts` | Their activity readers call `entriesOf` or `activityOf` |
| `server/tests/routes/items.test.ts` | The two short workphase-refusal tests are deleted, and the cascade test reads `activityOf` |
| `server/tests/routes/items.workphase.test.ts` | The header says an item tracked by Workflow, and ATT-9.17's title is the catalog's (A7) |

### 7.3

| File | Change |
|---|---|
| `tests/helpers/boardDragSurface.ts` | `withHeldMove(page, id, act, whilePending, { heldAt, scope })`, the one held-move core, with its hold disposed in a `finally`; `HeldMoveOptions` names its options. `releaseHeld` calls it with `release` (A18). The header says the holds on a move, not on its answer |
| `tests/helpers/checkboxSurface.ts` | `clickHeld` calls `withHeldMove` with the box's click (A18). The header names the press that starts no drag on any target, such as an overflow row, and `PAST_ACTIVATION`'s comment no longer says it shows no drag starts |
| `tests/helpers/itemStatusSetup.ts` | `seedEmptyWorkflowProject` checks its own Given, `WE`'s workphases read as none, and `expectEmptyWorkflow` is gone (A33). `seedNoWorkphaseBoard` returns `boardId`, not a board read before its items (A34). `writeOk`'s comment drops "for a step that sets a state up" (A10) |
| `tests/helpers/seed.ts` | A module header listing its groups: projects, workflows and boards, items, and the test-only pins (A35) |
| `tests/api/boards.spec.ts` | The shape test seeds through `seedItem` and finds the board through `fetchDefaultBoard`; the delete test's second board is `seedBoard` (A19). BCU-5.15 and BCU-5.16 read `boardId` (A34) |
| `tests/api/itemTracking.spec.ts` | Its raw edits and moves with a 200 check call `writeOk`: STAT-3.10, STAT-3.11, STAT-3.12, STAT-3.17, STAT-3.18 and STAT-3.19 (A10, A33). The four `expectEmptyWorkflow` calls are gone (A33) |
| `tests/api/itemTrackingChanges.spec.ts` | TC-2.59's `change` calls `writeOk` (A33) |
| `tests/api/itemPlacement.spec.ts` | TC-2.58's accepted moves call `writeOk` (A33) |
| `tests/api/itemReparenting.spec.ts` | ATT-5.16's last loop also asserts the refusal's message, `/no workflow to take a workphase from/` |
| `tests/ui/drag-7-modal-sheet.spec.ts` | `openSheetFromRow(page, modal, id, title)` serves the four click-then-`sheetHeading` pairs, and the other row clicks call `itemRowButton`; DRAG-7.33's one-Sheet check reads `itemPanel` (A20, A33). DRAG-7.28's release is `releaseMove`, so R1's and R2's positions are read once the move's answer has landed |
| `tests/ui/drag-7-overflow-row.spec.ts` | DRAG-7.22's no-drag check calls `expectPressStartsNoDrag`, with its two-frame wait, and DRAG-7.24's press moves `PAST_ACTIVATION` (A33) |
| `tests/ui/unsorted-filing.spec.ts` | BCU-5.12 and BCU-5.13 check that the filed Card is visible before the negated `data-pending` check |
| `tests/ui/quick-items-board.spec.ts`, `tests/ui/item-sheet-tracking.spec.ts` | BCU-4.9's and STAT-11.7's `expectEmptyWorkflow` calls are gone (A33) |

### 7.4

| File | Change |
|---|---|
| `client/src/components/workflow/useItemManagement.test.ts` | STAT-11.6's Workflow answer files X in `todo`, and the lists stay `[['T', 'X'], []]`. After the Quick answer X holds `trackingMode: 'quick'` and no workphase, and after the Workflow answer `trackingMode: 'workflow'` and `workphaseId: 'todo'`. The `doing` answer is gone |
| `tests/helpers/keepAwake.ps1` | The request adds `ES_DISPLAY_REQUIRED` to `ES_CONTINUOUS` and `ES_SYSTEM_REQUIRED`. The header says the screen stays on for a run, since on a Modern Standby machine its turning off starts standby, and that this holds off the screen saver and the idle lock it would start |
| `tests/global-setup.ts` | The holder's comment says it keeps the system and the screen on |

## Results

### 7.1 — Client tests and titles (Coder, 2026-12-22)

- **Trees:** start `2b164e56a2cc885e583ff4d07cdf32d155a6ecf9`, end `f2ff11d989bb07650d7813f2d98490d65ad86e95`. The diff between them holds only 7.1's client files; this doc's own sections are outside it.
- **Every change the batch lists is in** (Code map). Beside them:
  - `itemWriteReconciliation.test.ts`'s `listOf` also takes the list-state spreads the `withPlacement` calls and the ATT-1.25 and ATT-1.26 starts wrote;
  - `addChildButton` waits for the button (`findByRole`), from `/code-review`'s one finding.
- **The ID-bearing tests whose assertions, Given or expected values changed,** for 7.3's Test Reviewer:
  - **STAT-11.6** (`useItemManagement.test.ts`, "made Quick, the item is drawn in the first workphase; made Workflow again, where the answer files it"). Before: the Workflow answer filed X in `todo`, and the test expected `[['T', 'X'], []]`, the lists Quick had already drawn. After: the answer files X in `doing`, and the test expects `[['T'], ['X']]`. The title is unchanged.
  - **ATT-10.14** (`BoardColumn.test.tsx`). Before: one render, column `b` over `w2` alone, with first workphase `w1`, and no Quick option on its form. After: two renders with first workphase `w1`. In the first, columns `a` (over `w1`) and `b` are drawn side by side: `a`'s form offers the option, and `b`'s offers none. In the second, `b` is drawn alone, standing for `a` deleted, and offers none. The title is unchanged.
  - **TREE-4.12** (`hierarchy.test.ts`). Before: "TREE-4.12: does not change the nodes or the moves it is given, and skips a node that is gone", with the gone-node assertions in it. After: "TREE-4.12: does not change the nodes or the moves it is given", with only the non-mutation half. The two gone-node assertions are now "skips a move of a node that is not there", which carries no ID, and they're unchanged.
  - **ATT-10.15** (`ItemDetailPanel.test.tsx`). Before: both creates answered `N`. After: `mockResolvedValueOnce` twice, answering `N1` (saved as Quick) and then `N2`. The assertions, both request bodies, are unchanged.
- **Helper swaps that keep every assertion:**
  - ATT-10.7, ATT-10.8, ATT-10.9 and TC-5a.1's "from creating a child" now open the form through `addChildButton`, `openPanel` and `UNDER_T`. ATT-10.8 now opens through `openPanel`, so its `onChildCreated` is a `vi.fn` in place of a no-op.
  - ATT-10.13 renders through `frame`.
  - DRAG-3.47–3.50, DRAG-5.25 and BCU-5.18 now pick up through `pickup`, whose attached-children reader takes the placements (`NO_PLACEMENTS` here). BCU-5.18's release now drops the carried item from its list as the Quick describe's did, and it isn't in that list.
  - ATT-9.16's bucket is now built from its items: `childCounts`, `getAttachedChildren`, `noWorkphaseItems` (empty with a workphase) and the badge. BCU-5.17 calls the same `bucket`.
  - ATT-1.25, ATT-1.26, TC-2.28, TC-2.29, TC-2.30, DRAG-6.1 and DRAG-6.2 now call `listOf`, `answered` and `recordingTracker`.
- **Deleted tests and dropped IDs:** none. TREE-4.12's title loses its "and skips a node that is gone" clause, and keeps its ID.
- **The gate** (`npm run check`): green.
- **The area run** (`npm run test:e2e:area -- ATT BCU-5 DRAG-3 DRAG-5 STAT TREE`): green. Smoke passed, then the area phase ran 63 spec files on 4 workers: 529 passed, 0 failed, 0 flaky, 11 skipped. The 11 skips are tests already held back, and the last green full run skipped them too. Compared with that run (`tests/output/qa-s5-close-full.json`), no test is slower by more than half and 1.5 s. Report: `tests/output/coder-s5-7-1-area.json`, the area phase's.
- **Playwright tests broken:** none.

### 7.2 — Comments, the first workphase and the server tests (Coder, 2026-12-22)

- **Trees:** start `b1d696bbf18cbe5ca619bd22dfa8645a99ae0ce3`, end `a0ed12c8ee1af3b1ce46642ccb78305986c4c313`. Between them, the diff holds 7.2's files and the Orchestrator's Triage entry in this doc.
- **Every change the batch lists is in** (Code map). Beside them, and in 7.2's Triage:
  - the lock grew to `itemListOps.test.ts` and `UnsortedBucket.test.tsx`, for the selector calls;
  - `entriesOf` sits beside `activityOf`;
  - `hierarchyEntries` stays as a wrapper;
  - `trackingModeFor`'s new sentence was narrowed after `/code-review`.
- **The selectors' callers, found by a search of the whole repo.** No caller is outside these three files. Each call is `(items, ids, firstWorkphaseId, filterProjectId?, placements?)`:
  - **`useItemManagement.ts`:** `getUnknownWorkphaseItems` and `getNoWorkphaseItems` pass `(items, workflowWorkphaseIds, firstWorkphaseId, filterProjectId, placements)`. `hasUnknownWorkphaseItems` and `hasNoWorkphaseItems` pass `(…, firstWorkphaseId, undefined, placements)`.
  - **`itemListOps.test.ts`:**
    - with `WORKFLOW` (`['todo', 'doing']`), at 370, 374, 383, 386, 391, 399, 408, 416, 417 and 425: `'todo'`. At 378: `'todo', 'p1'`. At 394: `'todo', undefined, pending`;
    - with `[]`, at 412 and 456 (Unknown) and 443 (No-workphase): `null`. At 449: `null, 'p1'`. At 451: `null, undefined, toBacklog`;
    - at 455 (`['todo']`) and 521 (`['todo', 'doing', 'review']`): `'todo'`.
  - **`UnsortedBucket.test.tsx`, 16 and 17:** `workphaseIds[0] ?? null`.
- **The ID-bearing tests whose assertions changed,** for 7.3's Test Reviewer: **STAT-3.12** (`items.tracking.test.ts`). Before, the board check read the raw `GET /api/boards/:id` and covered the columns' sub-row items and `attached`. After, it reads through `readBoard`, which checks for a 200, and `itemsOn`. So the "each carries `trackingMode` quick or workflow" check also covers Unsorted's lists, `backlog` and `done`. The `arrayContaining([X, C])` check is unchanged.
- **Retitled:** ATT-9.17 takes the catalog's title, "…files an Active item, tracked by Workflow, in the one its nearest Free ancestor was shown in". Only the wording outside the ID changed.
- **Deleted tests:** `items.test.ts`'s "returns 400 for a non-existent workphaseId rather than an opaque FK 500" (the create) and "returns 400 when moving to a non-existent workphaseId". Neither carried an ID. ATT-9.12 (`items.workphase.test.ts`) carries the rule, in a project with a workflow, with its message.
- **Helper swaps that keep every assertion:**
  - STAT-3.13, STAT-3.14 and STAT-3.17 call `sendByEveryWrite`. STAT-3.17's five refusals now run as create, edit and move, then create Active and detach.
  - STAT-2.2, STAT-2.3, STAT-3.18 and STAT-3.19 build the same empty-workflow project through `workflowWithPhases`. So do BCU-4.9, BCU-5.15 and the other tests that call `noWorkphaseBoard`.
  - STAT-1.6, STAT-6.9, STAT-6.11, STAT-11.2, BCU-1.13, BCU-1.14 and BCU-4.9 read the shared `columnHolding`.
  - STAT-7.4/9.5, STAT-9.1–9.4, STAT-9.7–9.9, STAT-11.4, STAT-3.19, ATT-5.18, ATT-7.1, ATT-8.1–8.5 and the cascade test read `activityOf` or `entriesOf`, ordered by `rowid`. ATT-7.1 reads its parents' entries per parent, before and after.
  - The selectors' tests pass the value the selector worked out before.
- **The gate** (`npm run check`): green.
- **Smoke** (`npm run test:e2e:smoke`): green, 28 passed. Report: `tests/output/coder-s5-7-2-smoke.json`.
- **The area run** (`npm run test:e2e:area -- ATT BCU STAT TC-4 --only`): **red.** 56 spec files on 4 workers: 402 passed, 2 failed, 0 flaky, 7 skipped. Report: `tests/output/coder-s5-7-2-area.json`.
  - **`ui/drag-attach-placement.spec.ts`, DRAG-4.17** ("B20 exiting P cancels the uncommitted attachment and repositions Free X after Q"). The drop line never named Q `after` within 5 s (`:524`). It took 11.6 s, against 6.2 s in the last green full run.
  - **`ui/drag-layer-transitions.spec.ts`, DRAG-1.13, DRAG-1.17** ("Unsorted follows freely before its zoom release path"). It expected no drag context, and the drag had zoomed into a Card's Descendants (`dragGesture.ts:377`). It took 8.0 s, against 3.9 s.
  - **Diagnosis, not a stop's run:** `npx playwright test --last-failed` passed both, at 6.8 s and 4.6 s. Report: `tests/output/coder-s5-7-2-diagnosis.json`.
  - No other test is slower than in the last green full run by more than half and 1.5 s.
- **Playwright tests broken:** none known. Both failures passed when re-run alone, and the batch changes no drag behavior. That's for Nathan, since a red run is a stop.

### 7.3 — E2E helpers and specs (QA Engineer, 2026-12-23)

- **Trees:** start `445261d9f161cb508140768f337fdd60de3e1bd6`. The test files' end is `3864c1485e0a7c19e08842e24345e2a893d8c25e`, which the Test Reviewer judged and the full suite ran on. Between them the diff holds 7.3's helpers and specs only; this doc's 7.3 sections come after.
- **Every change the batch lists is in** (Code map). The ways chosen are in the Orchestrator's Triage from 7.3's return:
  - `seedNoWorkphaseBoard` returns `boardId`;
  - `expectEmptyWorkflow` is folded into `seedEmptyWorkflowProject`;
  - every raw edit and move with a 200 check in `itemTracking.spec.ts` calls `writeOk`;
  - `clickHeld` and `releaseHeld` keep their signatures, so their callers' specs (`drag-backlog-list.spec.ts`, `stub-done-look.spec.ts` and `stub-checkbox-writes.spec.ts`) are unchanged;
  - DRAG-7.28 releases through `releaseMove`.
- **The overflow row's frame wait** (DRAG-7.22): with `expectPressStartsNoDrag`'s two-frame wait, the no-drag check passes, in the building run and the full suite. So the old check didn't pass early: no drag was starting.
- **Each test change's row** (`.claude/guides/test-coverage-workflow.md`, "Which check a test change needs"):
  - **The Test Reviewer, a confirming pass** (Review log): BCU-5.12 and BCU-5.13's swapped checks, DRAG-7.28's baseline and ATT-5.16's message. With them, 7.1's STAT-11.6, ATT-10.14, TREE-4.12 and ATT-10.15, and 7.2's STAT-3.12.
  - **A run, with times compared:** the helper swaps, which keep every assertion:
    - STAT-2.2, STAT-2.3, STAT-3.10–3.12, STAT-3.17–3.19, TC-2.58 and TC-2.59 (`writeOk`, and the Given check moved into `seedEmptyWorkflowProject`);
    - BCU-4.9 and STAT-11.7 (the same Given check);
    - BCU-5.15, BCU-5.16, BCU-5.17 and BCU-5.18 (`seedNoWorkphaseBoard`);
    - the board shape and board delete tests (A19);
    - DRAG-7.28's first test, DRAG-7.32, DRAG-7.33, DRAG-7.34 and DRAG-7.35 (`itemRowButton`, `openSheetFromRow`, `itemPanel`);
    - DRAG-7.22 and DRAG-7.24 (`expectPressStartsNoDrag`, `PAST_ACTIVATION`);
    - the `clickHeld` and `releaseHeld` callers (`withHeldMove`);
    - STAT-4.5's and STAT-6.2's tests, whose files are unchanged, now also get `seedEmptyWorkflowProject`'s Given check.
  - **The gate:** the comments: A10, A35 and the held-move and checkbox headers.
- **The cases:** all authored and green. None is red, held off or unauthored. No case ID is added, dropped or moved, and no test is deleted.
- **The gate** (`npm run check`): green.
- **A building run** of the 16 changed or calling spec files (`npx playwright test …`, 4 workers): 182 passed, 1 skipped, 0 failed, 0 flaky. Report: `tests/output/qa-s5-7-3-files.json`.
- **The full suite** (`npm run test:e2e`), on tree `3864c148`, from 03:30:49 to 03:39:14 UTC: **green**. Exit 0: 763 passed, 0 failed, 0 flaky, 20 skipped, the same counts as the last green full run (`tests/output/qa-s5-close-full.json`). It took 501.7 s, against 479.8 s. No test is slower than in that run by more than half and 1.5 s. The changed specs are within about 4% of their times there: for example, `drag-7-modal-sheet.spec.ts` took 19.3 s against 18.5 s, and `drag-7-overflow-row.spec.ts` 31.6 s against 30.3 s. Report: `tests/output/qa-s5-7-3-full.json`.
- **The coverage report** (`npm run report:catalog`, saved as `tests/output/qa-s5-7-3-catalog-report.md`):
  - no lost coverage, no stale Automation line, no Manual case carried and no field it can't read;
  - one finding, STAT-3.19's two statuses (Step 2, the Test Planner's);
  - 7.2's two deleted tests carried no ID, and 7.3 moves none, so no carrier is gone. ATT-9.12 is still carried by `items.workphase.test.ts`;
  - totals: 635 Automated, 34 Open, 11 Manual and 4 Planned, of 684.
- **The Test Reviewer's one regression:** STAT-11.6's Workflow half, in 7.1's `useItemManagement.test.ts`. It's outside 7.3's lock, and it's routed to Triage. The case's surface carrier is `item-sheet-tracking.spec.ts`, which is unchanged and green.
- **The tree id at the reviewer's last pass:** `3864c1485e0a7c19e08842e24345e2a893d8c25e`.
- **Next:** none in this batch. The Orchestrator's commit check, then the report to Nathan.

### 7.4 — The Triage's follow-up (QA Engineer, 2026-12-22)

- **Trees:** start `528be1bdf94df4f82634bb0acfd94bb71124d81c`. The three files' end is `359afc200f1c837ca902f401c777714f9219c757`, which the gate and the area run ran on. Between them the diff holds 7.4's three files only. This doc's 7.4 sections come after.
- **Both changes the batch lists are in** (Code map):
  - **STAT-11.6's test** takes "From 7.3", item 1's ruling. The Workflow answer files X in `todo`, and the lists stay `[['T', 'X'], []]`. X's own fields are checked after each answer: Quick with no workphase, then Workflow in `todo`. The `doing` answer and its comment are gone, and the title is unchanged.
  - **The keep-awake holder** adds display required to its request. Its header says the screen stays on for a run, and `tests/global-setup.ts`'s comment says the same. Run alone against a short-lived parent, the holder parses, holds while the parent lives, and exits after it, with nothing on stderr.
- **Each test change's row** (`.claude/guides/test-coverage-workflow.md`, "Which check a test change needs"):
  - **The Test Reviewer, a confirming pass:** STAT-11.6's test, whose assertions and expected value changed. It found the regression resolved, with none new (Review log).
  - **The gate:** the holder's header and the global setup's comment. The holder's request isn't a test; it is shared test infrastructure, so it took the review checks, and every run starts it.
- **The cases:** STAT-11.6 is authored and green, on its surface carrier (`item-sheet-tracking.spec.ts`, unchanged) and the internal one. No case ID is added, dropped or moved, and no test is deleted.
- **The gate** (`npm run check`): green, with every Vitest suite passing (1,707 and 1,290 tests in the two largest).
- **The area run** (`npm run test:e2e:area -- STAT`): **green.** Smoke passed, then the area phase ran 13 spec files on 4 workers: 92 passed, 0 failed, 0 flaky, 0 skipped, in 23.8 s. Report: `tests/output/qa-s5-7-4-stat.json`, the area phase's. Compared with the last green full run (`tests/output/qa-s5-7-3-full.json`), no test is slower by more than half and 1.5 s. STAT-11.6's UI test took 2.3 s, against 1.8 s.
- **The holder during the run:** its `powershell.exe` was running, with the runner as its parent. `powercfg /requests` needs an administrator terminal, so whether it lists the holder under DISPLAY and SYSTEM is Nathan's check (7.4, Checks).
- **The holder's proof** (7.4, Checks) is still to come: an unattended run left idle past the screen-off time, with no Kernel-Power 506 in the System log while it ran. This area run took under a minute, so it isn't one.
- **The tree id at the reviewer's last pass:** `95ba25f083f3d6fd977741c5785d99354716ccd6`. Since then, only the holder's header and the global setup's comment have changed.
- **Not acted on, for Nathan:** `/code-review`'s note that STAT-11.6's Automation line doesn't name the Vitest test. An internal test's mapping needs Nathan's approval, and none is asked for here.
- **Next:** Nathan's review and commit. The holder's proof comes from the first unattended run.

## Review log

### 7.1

- **`/code-review` at `medium`,** run inside the subagent on `client/src`'s uncommitted changes, which are 7.1's files. One finding, flagged as already in the code before the change: ATT-10.15's second create looks up "+ Add" with `getByRole`, and an open add-child form hides it, so the test could fail on its own if the first create's form hadn't closed yet. **Fixed:** `addChildButton` waits for it with `findByRole`. No cleanup suggestions.
- **The Code Reviewer, fresh,** on the diff from `2b164e56` to `6564b6ec`:
  - **Fix:** ATT-10.14's reworded title ("… whether another column covers it or none does: the column's input is the same") promised a situation the one render didn't draw, and its last clause argued rather than asserted. **Fixed:** the test renders both situations, and the title is the catalog's again.
  - Everything else checked with no finding: the comments, the fixtures' headers, the `§10` pointer and the retitled tests.
- **Its confirming pass,** on `6564b6ec` to `f2ff11d9`: the finding is resolved, and the fix adds nothing new.

### 7.2

- **`/code-review` at `medium`,** run inside the subagent on the tree's uncommitted changes, which were 7.2's files. Five findings:
  - **`trackingModeFor`'s new sentence** said an attach and a detach keep the saved choice. A detach that names a workphase saves Workflow. **Fixed:** "an attach, and a detach that names no workphase, keep the saved choice unless they name one".
  - **`items.workphase.test.ts`'s header line** ran past 120 characters. **Fixed:** rewrapped.
  - **Not acted on, pre-existing:** the Sheet's answers are numbered as they land, so two sections' answers landing in reverse can leave the older row. This is the defect `mvp-deferrals.md` already records (#38). A2's comment now says so.
  - **Not acted on, a cleanup suggestion:** give the edit's and the move's `trackingMode` a `.describe()`, so the contract states the exception. That changes the generated contract (`contracts:generate`), outside the batch's files. A5's fix is the comment.
  - **Not acted on, a cleanup suggestion:** the selectors' `firstWorkphaseId` and their ids come in separately, and could disagree. That's A26's design, the siblings' shape. The one caller passes both from `BoardView`'s `workphases`.
- **The Code Reviewer, fresh,** on the diff from `b1d696bb` to `a0ed12c8`, which holds `/code-review`'s fixes: no findings. It checked each changed comment, header, title and `AGENTS.md` line against the code and the wiki, and searched for the removed helpers' names.
- **No confirming pass:** there was no finding to confirm.

### 7.3

- **`/code-review` at `medium`,** run inside the subagent on `tests/`, whose uncommitted changes were 7.3's files at tree `002d1970`. No blocking bugs; five nits:
  - **`boards.spec.ts:51`** reads the default board twice: `fetchDefaultBoard` already GETs `/boards/:id`. **Not acted on:** `SeededBoard` types only the fields its callers read, and the shape test reads `displayName`, `broken` and `subRows`. The same idiom is already at BCU-5.15's end.
  - **`withHeldMove`'s `finally`** disposes a hold `answerHeldMove` has already disposed, so a rejected dispose could hide the assertion that failed. **Not acted on:** `clickHeld`'s `finally` did the same before, and a dispose that repeats is harmless (the review says so too).
  - **`expectPressStartsNoDrag` and `PAST_ACTIVATION`** live in `checkboxSurface.ts`, whose header names a Stub's checkbox. **Fixed** by the header, with the Code Reviewer's finding 1. Moving them would change two specs outside the lock (Triage).
  - **`seed.ts`'s header** said every helper asserts its status, and four send no request. **Fixed:** "Each request's status is asserted". The groups name the workphases, columns and reads in general words.
  - **`seedNoWorkphaseBoard`'s Given check** now runs before its items are seeded, where `expectEmptyWorkflow` ran after. **Not acted on:** an item's create adds no workphase, and the check still runs before every When.
- **The Code Reviewer, fresh,** on the diff from `445261d9` to `002d1970`:
  - **Fix:** `checkboxSurface.ts`'s header named a press on a box that starts no drag, and the overflow-row spec now presses an overflow row with it. **Fixed:** the header names a press on any target, such as an overflow row.
  - **Consider:** ATT-5.16's new comment cited ATT-9.22. **Fixed:** the citation is dropped, and the reason stays.
  - **Consider:** `PAST_ACTIVATION`'s comment said it shows no drag starts, and DRAG-7.24 uses it where a drag starts. **Fixed:** "How far a press is moved, past the drag's activation distance."
  - **Consider:** `boards.spec.ts`'s double read (`/code-review`'s first nit). **Not acted on.**
  - Everything else checked with no finding: the held-move comments, `seed.ts`'s header, the item-status setup's comments, `writeOk`'s and the imports. No stale reference to a removed name in code or comments.
- **Its confirming pass,** on `002d1970` to `4fff4f0e`: each finding resolved, and nothing new. One wording nit: an overflow row's locator is the row, not its count. **Taken:** "such as an overflow row" (tree `3864c148`).
- **The Test Reviewer, fresh, one confirming pass,** on tree `3864c1485e0a7c19e08842e24345e2a893d8c25e`, range `1e4adacc` to it. Its verdicts, word for word:

  > **1. STAT-11.6:** regression on this carrier, the Workflow half.
  > - Test: `client/src/components/workflow/useItemManagement.test.ts`, "STAT-11.6: made Quick, the item is drawn in the first workphase; made Workflow again, where the answer files it".
  > - **The Quick half still holds.** After the Quick answer, the test still asserts `[['T', 'X'], []]`: X is drawn in `todo` and not in `doing`.
  > - **The regressed clause is the Workflow half:** "Once its answer lands, X's Card is in the column covering Todo". Before, the test asserted X in `todo` after the Workflow answer. Now it feeds an answer that files X in `doing` and asserts `[['T'], ['X']]`. That clause is no longer asserted, and the expected value is no longer the Then's.
  > - **The case's proof isn't affected.** It rests on `tests/ui/item-sheet-tracking.spec.ts`, which this pass didn't judge, and this Vitest test is an unmapped internal carrier.
  >
  > **Answer to the question in item 1:** the test contradicts the case at that step. It doesn't just follow the case or say more than it.
  > - **Todo is not an example in this Then.** It's the value the rule fixes. Wiki item-status §4.7 says an item made tracked by Workflow is filed in the first workphase of its project's workflow, unless the write names a workphase. In STAT-11.6 the write names `trackingMode: workflow` alone, and the Then's fresh read pins "Active in Todo".
  > - **So the case rules out an answer that files X in `doing`.** What the step now proves is a client property the case doesn't state: the board applies the answer's workphase and doesn't keep the Quick drawing. It proves that with an answer the case's When can't produce.
  > - **A form that would resolve it:** the test carrying the ID keeps the case's answer (X filed in `todo`). The step with the `doing` answer moves to a test with no ID, as was done for TREE-4.12.
  >
  > **2. ATT-10.14:** still proves the case.
  > - Test: `client/src/components/BoardColumn.test.tsx`, "ATT-10.14: no other column offers it, and none does when no column covers the first workphase".
  > - **"B's add form … offers no Quick option":** asserted in the first render, with A (over `w1`) beside B and first workphase `w1`. Before, this clause was asserted only with B alone. A's form offering the option is extra, and is ATT-10.13's outcome.
  > - **"When A is deleted … it offers none either":** asserted in the second render, B alone with first workphase `w1`. This is the earlier assertion, unchanged in substance.
  >
  > **3. TREE-4.12:** resolved.
  > - Test: `client/src/lib/hierarchy.test.ts`, "TREE-4.12: does not change the nodes or the moves it is given".
  > - It keeps the non-mutation half the earlier verdict credited to the case: `given` equals `nodes`, and `moves` is unchanged.
  > - The gone-node assertions, which are in no Then, now sit unchanged in "skips a move of a node that is not there", which carries no ID.
  > - No clause was lost. This is the split the coverage review sent to Triage.
  >
  > **4. ATT-10.15:** still proves the case.
  > - Test: `client/src/components/ItemDetailPanel.test.tsx`, "ATT-10.15: is off when the form opens, and saves the child as Quick only when it's on".
  > - Only the mocked answers changed: `N1` saved as Quick, then `N2`.
  > - Every assertion is unchanged:
  >   - the option is off on each open;
  >   - the first create's body names `trackingMode: 'quick'`;
  >   - the second create's body names no `trackingMode`.
  >
  > **5. STAT-3.12:** still proves the case.
  > - Test: `server/tests/routes/items.tracking.test.ts`, "STAT-3.12: every answer that returns an item carries its saved trackingMode".
  > - `itemsOn` (`server/tests/fixtures.ts`) still includes everything the old raw read covered: the columns' sub-row items and `attached`. It adds `unsorted.uncovered`, `invalidItems`, `noWorkphaseItems`, `backlog` and `done`.
  > - `readBoard` also fails a read that isn't a 200.
  > - The `arrayContaining([X, C])` check and the per-item `trackingMode` match are unchanged. Every other assertion in the test is unchanged too.
  >
  > **6. BCU-5.12 and BCU-5.13:** still prove the case.
  > - Test: `tests/ui/unsorted-filing.spec.ts`, "…filing an Unknown-workphase parent reconciles exactly its attached branch without reloading", both variants.
  > - Both assertions remain: P visible in Todo's column, and P not marked pending. The swap makes the pending check read a Card already found, where it could have passed before P was drawn.
  > - Every other clause is unchanged.
  >
  > **7. DRAG-7.28:** still proves the case.
  > - Test: `tests/ui/drag-7-modal-sheet.spec.ts`, "DRAG-7.28: carrying a row in the modal opens no Sheet, and the release still places by gap and depth".
  > - `releaseMove` (`tests/helpers/boardDragSurface.ts`) starts waiting for R1's move answer before the release, and fails on an answer that isn't ok (`requestHarness.ts::successfulWrite`). So the single reads of both positions come after the saved move.
  > - "R1 after R2" is still asserted, as are R1's parent R and R1a's parent R1.
  > - "Opens no Sheet" is unchanged: `expectSheetClosed` runs while R1 is carried, before the release and after it.
  >
  > **8. ATT-5.16:** still proves the case.
  > - Test: `tests/api/itemReparenting.spec.ts`, "ATT-5.16: a Free item reparented out into a project that uses no workflow keeps its status and loses its workphase and its place in an order".
  > - The 400 for each of X, X2, Y and Z is still asserted.
  > - The added message match `/no workflow to take a workphase from/` pins a detail the Then leaves open, which is allowed.
  >
  > **Regressions:** one, STAT-11.6's Workflow-half clause on the unmapped Vitest carrier (item 1). There are none in items 2 to 8.

  **Routed:** STAT-11.6's regression is in 7.1's committed `useItemManagement.test.ts`, outside 7.3's lock, so it's a Triage item for the Orchestrator, not a fix here.

### 7.4

- **The Test Reviewer, fresh, one confirming pass,** on tree `95ba25f083f3d6fd977741c5785d99354716ccd6`, briefed with STAT-11.6's test before and after and 7.3's verdict on it. Its verdict, word for word:

  > **1. STAT-11.6, the gap from 7.3's pass (the Workflow half): resolved.**
  > - **The clause judged:** "Once its answer lands, `X`'s Card is in the column covering `Todo`", from the Workflow half of the Then.
  > - **What the test asserts now:** it feeds an answer that saves X as Workflow and files it in `todo` (`makeItem('X', { trackingMode: 'workflow', workphaseId: 'todo', position: 2 })`). It then asserts `[order('todo'), order('doing')]` equals `[['T', 'X'], []]`: X is listed under `todo` and not under `doing`. That is the Then's clause and the Then's expected value, so the clause is asserted again.
  > - **What the answer is checked against:** the answer fed matches what the Then says a fresh read shows, X saved as Workflow and Active in `Todo`.
  > - **The added field check:** under Quick, X is already drawn in the first workphase, so the lists alone can't tell whether the answer was applied. The test also asserts `x()` matches `{ trackingMode: 'workflow', workphaseId: 'todo' }` on the board's item state, which shows the answer was folded in.
  > - **Where `order` reads from:** `openBoard`'s `order` reads `getWorkphaseItems`, the list the board draws under a workphase, not the stored `workphaseId`. So the list assertion is about where X is drawn.
  >
  > **Regressions: none.**
  > - **The Quick half, which earlier passes found proved, still holds.** After the Quick answer the test still asserts `[['T', 'X'], []]`: X is drawn in `todo` and not in `doing`. The new `expect(x()).toMatchObject({ trackingMode: 'quick', workphaseId: null })` only adds to it.
  > - **The title and the setup are unchanged.** T is in `todo` and X in `doing`, with the starting assertion `[['T'], ['X']]`.
- **The Code Reviewer, fresh,** on the diff from `528be1bd` to `95ba25f0`: no findings. It checked the holder's header, its flags comment and its release call, the global setup's comment, and STAT-11.6's comment against wiki item-status §4.7 and the test's answers. It found no other mention of the holder that goes stale.
- **`/code-review` at `medium`,** on the three files at tree `95ba25f0`. No correctness bugs. It ran the new request in Windows PowerShell 5.1 and got `2147483651` as a `UInt32`. Three findings:
  - **Nit, `keepAwake.ps1`:** display required also holds off the screen saver and the idle lock for the run, which the header didn't say. **Fixed:** the header says so.
  - **Nit, `global-setup.ts`:** the reworded comment wrapped unevenly. **Fixed:** rewrapped.
  - **Pre-existing:** STAT-11.6's Automation line names only the UI spec, not this Vitest test. **Not acted on:** an internal test's mapping needs Nathan's approval (Results).
- **The Code Reviewer's confirming pass,** on `95ba25f0` to `c37d7092`, the two fixes. No Fix, and two Consider:
  - **`keepAwake.ps1`:** "a machine left during a run stays unlocked until the run ends" overclaims. Win+L, Dynamic Lock and a sleep on the lid still lock it. **Taken:** "which also holds off the screen saver and the idle lock it would start".
  - **`global-setup.ts`:** "and so the idle lock off" adds a second purpose to a comment about the spawn. **Taken:** cut, so the comment says the holder keeps the system and the screen on. The holder's header keeps the lock note.

  Both were taken in the reviewer's own words, at tree `359afc20`. There's no second confirming pass.

## Amendments

- **2026-12-22 — Written by the Architect, and approved by Nathan.** Nathan ranked the audit's findings, its notes for other roles, the coverage review's notes and Story 5's open Triage items, and the cheap 2s were pulled into the batches. Story 5's plan passed 1,000 lines, so the close is here, as Story 4's was. Its five open Triage items are ruled there, and the rest of the rulings are here. The deferrals have landed in:
  - the roadmap's Story 5.1;
  - Cross-Project Item Moves;
  - MCP Hardening;
  - API Test Hardening;
  - Drag Automation Hardening;
  - `epic-7-decisions.md`;
  - `mvp-deferrals.md`.
- **2026-12-22 — The orchestration trial, approved by Nathan.** Step 3's batches run in one Orchestrator session. It sorts each question a writer raises into Triage (2a open, 2b taken on its lean, 2c stop) and commits each batch that passes its check. Nathan reviews after 7.3. The rules are in The orchestration trial. A probe before 7.1 showed that a subagent can spawn agents, see the skills and run background commands, so the writers run their own review checks and runs. `/code-review` has a fallback in case a subagent's real run fails.
- **2026-12-22 — The trial's Triage, ruled by Nathan, and batch 7.4.** The 15 entries taken on their lean are approved as one block, and the five open ones were ruled one at a time. Two are fixed now, in one QA Engineer session, batch 7.4: STAT-11.6's test, and the keep-awake holder, which Modern Standby got past. The other three landed:
  - the A31 copies the first landing missed, in API Test Hardening;
  - whether `.describe()` gets a standard, as an open question in API Request Hardening;
  - where the E2E no-drag check lives, in the roadmap's Story 5.1.
- **2026-12-22 — Steps 2, 5 and 6.**
  - **Step 2:** STAT-3.19 is Automated.
  - **Step 5:** the Auditor's Close-out is filled, rows #1–#20 and #36, each checked against the code at `614cf799`.
  - **Two of Step 6's items, ruled by Nathan:**
    - the PO's record of the wiki sections changed isn't needed, since the commit log holds it;
    - 7.4's keep-awake proof isn't a condition of the close.
  - **Step 6's checks** found two passages in item-status, §3.4 and §4.7, whose markers came off with the text they replace still beside them. [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) raises them for Nathan (Open questions).

## Open questions

## Triage

- **The audit's required findings, #1–#20 and #36, and its notes for other roles** (the audit workflow puts each one here). **Ruled** (Nathan, 2026-12-22): each as the close's list ranks it. The 4s go into 7.1–7.3, and #36 stays with Cross-Project Item Moves, entry 3, with its comment (#4) fixed in 7.2.

### From 7.1 (written by the Orchestrator from the Coder's return, 2026-12-22)

Each is a **2b, taken on its lean.** Each is cheap to undo, and nothing in 7.2 or 7.3 builds on it, other than 7.3's Test Reviewer pass, which is a review, not code.

- **STAT-11.6's Workflow answer files X in `doing`, and the case's example files it in Todo** (`useItemManagement.test.ts`). The plan and the audit asked for an answer that moves the lists, so the test fails if the answer is never applied. The test checks that the board draws the item wherever the answer files it. It doesn't claim the server files a Workflow item in Doing, so it says more than the case rather than contradicting it.
  - **The options:**
    - keep it as built;
    - rework it: answer with Todo, as the case does, and assert some other proof that the answer was applied;
    - amend the case's example (a Test Planner session);
    - defer it;
    - leave it as shipped, with no rule.
  - **Taken:** keep it as built. 7.3's Test Reviewer judges it, since the test's assertions changed.
  - **Follow-up, from 7.3's Test Reviewer: the lean is overturned.** The reviewer found a regression on this carrier, in the Workflow half: "the test contradicts the case at that step… Todo is not an example in this Then. It's the value the rule fixes." The case's proof isn't affected, since `item-sheet-tracking.spec.ts` carries it. The open item is "From 7.3", item 1.
  - **Ruled** (Nathan, 2026-12-22): with "From 7.3", item 1.
- **ATT-10.14 renders both of its situations** (`BoardColumn.test.tsx`), the plan's first option.
  - **The options:**
    - render each situation;
    - say in the title that the column takes the same input in both;
    - defer it;
    - leave it as shipped.
  - **Taken:** render each. The Coder first took the title option, since the column reads only its sub-rows against the first workphase. The Code Reviewer found that such a title argues rather than asserts, so both situations are now drawn, and the title is the catalog's.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **`StubRows.test.tsx:151`'s title is narrowed,** and the test doesn't press the Card too.
  - **The options:**
    - press the Card too;
    - narrow the title;
    - defer it;
    - leave it as shipped.
  - **Taken:** narrow it. A Card has no checkbox to press. The test's drag listener is the board's, so it already catches a drag of either. The title now says "starts no drag, the Stub's or its Card's, on a press of the box".
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **A15's pickup went into the shared `client/src/test/dragFixtures.ts`** (`pickup`), and `placement.test.ts` keeps a file-scope `dropsOver`.
  - **The options:**
    - file-scope helpers in `placement.test.ts` only;
    - the shared fixture;
    - defer it;
    - leave it as shipped.
  - **Taken:** the shared fixture, the plan's "or both move" option. `dragPickup.test.ts::startOf` then has no copy left, and passing the placements removes the difference between the copies.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **`makeWorkphase` has its own file, `client/src/test/workphaseFixture.ts`,** following `itemFixture.ts` and `projectFixture.ts`.
  - **The options:**
    - a new file;
    - an existing fixture file such as `dragFixtures.ts`, whose callers are drag tests;
    - defer it;
    - leave it as shipped.
  - **Taken:** a new file.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **`listOf` in `itemWriteReconciliation.test.ts` goes further than the audit's seven calls.** It takes every `{ ...EMPTY_ITEM_LIST_STATE, items }` spread in the file. `answered` takes every fold that passed `undefined, undefined, n`.
  - **The options:**
    - the audit's calls only;
    - every spread in the file;
    - defer it;
    - leave it as shipped.
  - **Taken:** every spread. It's the same shape in one file, and the gate covers it.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.

### From 7.2 (written by the Orchestrator from the Coder's returns, 2026-12-22)

- **2c, stop: the area run is red, so 7.2 isn't committed.** Nathan decides how it goes on.
  - **The runs:**
    - smoke: 28 passed (`tests/output/coder-s5-7-2-smoke.json`);
    - the area run (`--only`, ATT BCU STAT TC-4): 402 passed, 2 failed, 0 flaky, 7 skipped (`tests/output/coder-s5-7-2-area.json`);
    - the gate: green.
  - **The two failures** (Results, 7.2):
    - **DRAG-4.17** (`drag-attach-placement.spec.ts:481`): the drop line never named Q `after`. It took 11.6 s, against 6.2 s in the last green full run.
    - **DRAG-1.13, DRAG-1.17** (`drag-layer-transitions.spec.ts:49`): the drag zoomed into a Card's Descendants where the test expects no drag context. It took 8.0 s, against 3.9 s.
  - **Both passed alone** in a `--last-failed` re-run (`coder-s5-7-2-diagnosis.json`), which is diagnosis, not a stop's run. Neither has a recorded flake history in Drag Automation Hardening or Story 5's plan.
  - **The Coder's reading: load-sensitive drag timing.** 7.2 changes no drag behavior: `dragPickup.ts` has a comment changed, A27 changes types only, and A26 hands the Unsorted selectors the value they worked out before.

    DRAG-1.13's failing test is about Unsorted, and A26 changes the Unsorted selectors' inputs. No run has shown the code unrelated, so the reading isn't proven.
  - **The options:**
    1. re-run the area run (`--only`) as the stop's run. If it's green, commit, and record both tests as suspected flakes in Drag Automation Hardening;
    2. run both tests repeated (`--repeat-each`), on this tree and on `c2f11aa0`, to see whether 7.2 changes how often they fail;
    3. treat both as flakes now, and record them without a re-run;
    4. look into DRAG-1.13's zoom firing during "follows freely" under load before committing.
  - **The Orchestrator's lean:** 2, then 1. Option 2 settles whether A26 plays a part, at the cost of two short repeated runs, before a green re-run is taken as the stop's evidence.
  - **Ruled** (Nathan, 2026-12-22): the machine may have slept during the run. Since both are existing tests with no flake history, each runs 5 times, then once in its whole spec file, in place of a second area run.
  - **The cause: the machine was asleep.** The System log has Kernel-Power events: Modern Standby entered at 01:56:38 UTC and left at 01:59:24. The area run started at 01:56:59, so its first 2.5 minutes ran in standby.
  - **The reruns are green,** with 0 failed and 0 flaky:
    - DRAG-4.17, 5 times: 5 passed, at 5.8–7.6 s (`tests/output/orch-s5-7-2-drag417-x5.json`);
    - `drag-layer-transitions.spec.ts:49`, 5 times: 15 passed, since the line holds three tests, at 2.3–4.5 s (`orch-s5-7-2-drag113-x5.json`);
    - both spec files, whole: 29 passed, with DRAG-4.17 at 5.7 s (`orch-s5-7-2-specs.json`).
  - **Closed:** neither test is recorded as a flake, since the standby explains both failures. 7.2 is committed once the gate passes.
- **2b, taken on its lean: `entriesOf` beside `activityOf`** in `server/tests/fixtures.ts`. Two files compare `{ type, content }` whole, and `hierarchyEntries` and ATT-8.3 need `metadata`, so `activityOf` returns full rows.
  - **The options:**
    - two local projections;
    - one shared `entriesOf`;
    - defer it;
    - leave it as shipped, with no rule.
  - **Taken:** the shared `entriesOf`, which removes the last copies.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: `hierarchyEntries` stays as a one-line wrapper over `activityOf(id, 'hierarchy_change')`,** since 17 calls read it.
  - **The options:**
    - inline the call at all 17;
    - keep the wrapper;
    - defer it.
  - **Taken:** keep the wrapper.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2a, open: A31 leftovers that no list names.** The close's list pulls A31 forward only in `items.tracking.test.ts`, and API Test Hardening's Story 5 entry doesn't name these. They're left as they were:
  - `items.status.test.ts`'s create, edit and move triples in STAT-3.2 (`:55-59`, which the audit names) and STAT-3.3;
  - `items.workphase.test.ts`'s raw board reads at `:389` and `:563`, whose second one the audit names.

  **The options:**
  - swap them now, with `sendByEveryWrite` and `readBoard`;
  - add them to API Test Hardening;
  - leave them as shipped.
  - **Ruled** (Nathan, 2026-12-22): add them to API Test Hardening. The close's list ranked A31's copies outside `items.tracking.test.ts` a 2, and the first landing left these out.
  - **Landed:** [API Test Hardening](../tech-debt-stories/hardening/api-test-hardening.md), #31's entry, with all four: both triples and both board reads.
- **2a, open: give `trackingMode` a `.describe()` on the edit and the move** (`/code-review`'s cleanup suggestion). The OpenAPI would then state A5's exception, "unless the item is already saved as Workflow". That changes the generated contract and needs `contracts:generate`. A5's fix asked only for the comment, which is in.
  - **The options:**
    - describe it in the contract (a later change);
    - leave it as a comment;
    - defer it.
  - **Ruled** (Nathan, 2026-12-22): leave it as the comment. Whether `.describe()` gets a standard at all, or its suggestions are ignored, goes to API Request Hardening as an open question, with this field as its example.
  - **Landed:** [API Request Hardening](../tech-debt-stories/hardening/api-request-hardening.md), Inbound deferrals, "From Epic 4 Story 5's close".
- **For 7.3's Test Reviewer: STAT-3.12's check now reaches further** (`items.tracking.test.ts`). It reads the board through `readBoard` and `itemsOn`, so "every item carries `trackingMode` quick or workflow" now covers Unsorted's lists, `backlog` and `done` too, and the read checks for a 200. Its `arrayContaining` check is unchanged. Not a decision, but an ID-bearing test whose assertion changed.
  - **Done:** the Test Reviewer's confirming pass judged it, and it still proves the case (Review log, 7.3, item 5).
- **2b, taken on its lean: A26's selector change reaches two test files the plan didn't list.** `getUnknownWorkphaseItemsFrom` and `getNoWorkphaseItemsFrom` take `firstWorkphaseId` third, as their siblings do. That changes their callers:
  - `itemListOps.test.ts`: about 22 calls;
  - `UnsortedBucket.test.tsx`: `bucket`'s two.

  The plan's tests' half named only `useBoardLoad.test.ts` and `useBoardDnd.test.ts`. Also, the app's caller is `useItemManagement.ts`, not `BoardView.tsx` as the plan says. `BoardView` already passes the hook `workphases[0]?.id ?? null`, so it needs no change.
  - **The options:**
    1. add both files to the Coder's lock, each call passing the value the selector works out today, with no Given or assertion changed;
    2. make the argument a trailing optional that defaults to today's derivation, which keeps the second derivation A26 removes;
    3. defer A26's selector half;
    4. leave it as shipped, with no rule, which is the same as 3.
  - **Taken:** 1. The Orchestrator extended the lock: the change is mechanical and cheap to undo, and nothing in 7.3 builds on it. Since a string caught in the new third place still type-checks, the Coder finds every caller by search, not by the type-checker.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2a, open: the E2E tooling holds a wake lock for each run** (Nathan asked for this item, 2026-12-22). 7.2's red area run was the machine in Modern Standby while the agent waited on the run. An agent that's thinking seems to keep the machine awake, and one waiting on a run doesn't.
  - **The change:** the runner (`scripts/e2e-run/`) and Playwright's global setup and teardown, for `npm run test:e2e`, hold `SetThreadExecutionState` (system and display) for as long as the run lasts, and release it when it ends. A closed lid still sleeps the machine.
  - **The options:**
    - build it in a hardening story, such as Drag Automation Hardening or a tooling entry;
    - keep the machine awake by hand: the screen-off setting, or PowerToys Awake;
    - defer it;
    - leave it as shipped.
  - **The owners:** the global setup is the QA Engineer's. The runner script is tooling, so its owner is Nathan's call.
  - **Ruled** (Nathan, 2026-12-22): fix it now, as the close's follow-up, since standby has caused false failures before.
    - **What's there already:** `tests/global-setup.ts` starts `tests/helpers/keepAwake.ps1` for every Playwright run, smoke and area runs included, so the runner needs no change. The holder asks only for system required.
    - **Why it didn't hold:** this machine uses Modern Standby (`powercfg /a`: S0 Low Power Idle). There the screen turning off after idle starts standby, and system required doesn't stop it.
    - **The fix:** the holder also asks for display required, and its comment says the screen stays on for a run.
    - **Who:** one QA Engineer session, with STAT-11.6's fix ("From 7.3", item 1).

### From 7.3 (written by the Orchestrator from the QA Engineer's return, 2026-12-22)

- **2a, open: STAT-11.6's Workflow half contradicts its case** (`client/src/components/workflow/useItemManagement.test.ts`, 7.1's committed test). The Test Reviewer's verdict is in the Review log, 7.3. It reverses 7.1's lean (From 7.1, its follow-up). No case's proof depends on it, and nothing later in the session waits on it.
  - **The options:**
    - **the reviewer's form:** the test carrying the ID keeps the case's answer, X filed in `todo`, and the step with the `doing` answer moves to a test with no ID, as TREE-4.12's did;
    - revert to the form before 7.1, which can pass even if the answer is never applied;
    - drop the ID from the test;
    - defer it;
    - leave it as shipped, with no rule.
  - **The QA Engineer's lean:** the reviewer's form. That's a small change in one client test, by the Coder or a QA session with the file in its lock. The Test Reviewer then confirms it.
  - **Ruled** (Nathan, 2026-12-22): one test, with the case's answer, which is none of the options above.
    - **The test with the ID:** the Workflow write's answer files X in `todo`, and the lists stay `[['T', 'X'], []]`. The Sheet's control sends `trackingMode: workflow` alone, so wiki item-status §4.7 files X in the first workphase.
    - **A check that the answer is applied:** after the Workflow answer, the hook's X holds `trackingMode: 'workflow'` and `workphaseId: 'todo'`. It held Quick with no workphase before, so the test fails if the answer is never applied, which the lists alone can't show.
    - **No second test.** The `doing` answer goes, since no write the case sends can produce it.
    - **Who:** a Coder session with only `useItemManagement.test.ts` in its lock, then a fresh Test Reviewer's confirming pass, since the assertions of a test that carries an ID change. It runs before sign-off.
  - **Ruled, who does it** (Nathan, 2026-12-22): the QA Engineer, not a Coder, in the close's one follow-up session with the wake lock ("From 7.2"). The QA Engineer may edit a Vitest test and spawns the Test Reviewer.
- **2b, taken on its lean: the `writeOk` swap goes further than the plan's "five sites"** (A10, A33).
  - **Taken:** every raw edit or move with a 200 check in `itemTracking.spec.ts` (11 writes), plus TC-2.59 and TC-2.58. The audit names only moves.
  - **Left:** STAT-3.15's table of write steps, which has its own 200 check, ATT-9.23's and ATT-9.24's moves in `itemTrackingChanges.spec.ts`, and checks like `writeOk`'s in other specs.
  - **The options:**
    - as built;
    - moves only, as the audit words it;
    - also swap the leftovers;
    - add the leftovers to API Test Hardening;
    - defer it;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: A34's `seedNoWorkphaseBoard` returns `boardId`,** and its two callers in `boards.spec.ts` changed.
  - **The options:**
    - return the id;
    - re-read the board after the last seed, which leaves the callers as they are;
    - defer it;
    - leave it as shipped, with no rule.
  - **Taken:** return the id. It can't go stale, and no caller read the board's other fields.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: A33's `expectEmptyWorkflow` is folded into `seedEmptyWorkflowProject` and removed.** STAT-4.5 and STAT-6.2 never called it, and now get the check through the helper. Their files are unchanged.
  - **The options:**
    - as built;
    - keep `expectEmptyWorkflow` exported beside the helper;
    - defer it;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: `openSheetFromRow` is local to `drag-7-modal-sheet.spec.ts`,** used at its four click-then-heading pairs. DRAG-7.28's first test and DRAG-7.33 call `itemRowButton` directly, since their next step isn't the heading check.
  - **The options:**
    - a local helper;
    - a shared helper, beside the copies of "open a Sheet" that API Test Hardening already holds under A33;
    - defer it;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: DRAG-7.28's baseline uses `releaseMove`,** which waits for R1's move answer, then reads both positions once. `drag-7-hierarchy-modal.spec.ts` uses it for the same tree, and the Test Reviewer says DRAG-7.28's test "still proves the case".
  - **The options:**
    - `releaseMove`;
    - keep `release`, and poll a read of both positions;
    - defer it;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: A19's shape test reads `GET /boards/:id` twice** (`fetchDefaultBoard`, then `readApiJson`), since `SeededBoard` types only the fields its callers read.
  - **The options:**
    - as built;
    - widen `SeededBoard`, or add a seed helper that returns the full body;
    - defer it;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2b, taken on its lean: A18's `clickHeld` and `releaseHeld` stay as one-line wrappers over `withHeldMove`,** so their seven calls in three specs are unchanged. `releaseHeld` now disposes its hold in a `finally`. `/code-review`'s nit about the second dispose wasn't acted on.
  - **The options:**
    - wrappers;
    - callers call `withHeldMove` directly;
    - also guard the `finally`'s dispose;
    - defer it;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): approved as taken, with the other 14 entries taken on their lean.
- **2a, open: `expectPressStartsNoDrag` and `PAST_ACTIVATION` stay in `checkboxSurface.ts`,** whose header now names a press on any target. Moving them to `dragGesture.ts` or `boardDragSurface.ts` changes files outside 7.3's lock: `dragGesture.ts`, `stub-checkbox.spec.ts` and `drag-7-modal-checkbox.spec.ts`.
  - **The options:**
    - move them in a later change;
    - keep them, with the header;
    - defer it to Drag Automation Hardening;
    - leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-22): Story 5.1's QA Engineer picks their home once the Quick Card's checkbox calls them.
  - **Landed:** [the roadmap](epic-4-roadmap.md)'s Story 5.1, "From Story 5's close".

## Living-docs handoff

None expected, since the batches change no rule and no case. A batch that finds otherwise adds it here.
