# Epic 4 Story 1 — The Audit's Fix Batches

**Type:** tech-debt story, closing Story 1's code quality audit · **Written:** 2026-12-03 by the Architect · **Status:** approved 2026-12-03; waits for Nathan's commit and tag before batch 1 · **Sequenced:** after [Story 1](story-1-status-model.md), which stays open as the reference, and before Story 2. The two sign off together, and the audit report and this plan move to `docs/archive/` then.

## Goal

Carry out the findings Nathan took from Story 1's code quality audit, in nine batches, and record where every other finding went. This plan holds the batch plan, the audit's Triage and its close-out, so that Story 1's plan, which is very large, doesn't have to.

The audit report is `docs/audits/code-quality-audit-epic-4-story-1.md` (range `e2e-smoke-suite-audited..1efb7355`, base `71059f4e`). It is the evidence for each finding: its number, `file:line`, scenario and fix. A batch below names the findings it carries and what differs from the report's Fix. Where it says nothing, the batch does what the report says. The report's own Close-out table stays unfilled: the one at the end of this plan is the record.

**Out of scope:** the findings routed elsewhere (Close-out, "Routed"), and the audit's optional findings that nobody took, which last only as long as the audit.

**No audit of its own.** Its commits fall in the next story audit's range, after the end tag (`.claude/guides/audit-workflow.md`, §1 and §8).

## Inbound deferrals

None.

## Decisions

Nathan's, 2026-12-03, in the session that planned this story.
- **What is taken:** the Fix Now findings that aren't routed below, and these Watch List sub-findings, each beside the finding whose files it changes: #28's `itemHierarchy.ts` split and `routes/boards.ts` read model; #30's attached-child predicate, create/validate refusal, null-project guard and board placement pair; #31's list membership rule, `toRequest` builder and column-chrome constants; #32's viewport, `seedPositionedItems` and `readApiState`; #29's `placeOnBoard` and `holdsRowOf`; #37; and #40.
- **#2 is left as implementation:** the Coder restores the old overshoot (a column drag collides only with columns) with a Vitest case, and no wiki rule, case or Playwright test follows.
- **B18's three duplicate variants (#20) are dropped.** The top, middle and bottom variants of both layouts are copies of `drag-stub-column-drops.spec.ts`, which runs today. `locked-after-A` stays skipped, with a body that carries `status: 'active'` and a comment covering every variant it skips.
- **#21's badge reads the drawn state,** with the list's predicate and its pending placements, across all projects. `hasUnknownWorkphaseItem` goes.
- **F2's retired IDs in `compatibilityCases.ts` are deferred to Story 2** (landed in the roadmap's Story 2 Inbound). #17's three names change their descriptions and keep any ID they carry.
- **The pickup derivation's extraction** (`useBoardDnd.ts`) is deferred to Story 2 (landed there).
- **Nine batches,** after merging the server and the client and E2E text batches. A batch with two parts has a Coder part and a QA Engineer part, and one stop after both (the Coder edits app source; the QA Engineer doesn't: `.claude/personas/qa-engineer.md`).
- **Owners:** batches 2 and 3 are split as above; 1, 4, 5, 6, 7 and 9 are the Coder's; 8 is the QA Engineer's.
- **Batch 1's guard drops a stale position as well as a stale workphase, and batch 9 nulls the positions in the data.** Both stay. The guard's workphase half is needed until Story 7 clears the old terminal workphases.
- **#43's three real doc fixes are taken, and made by the Architect outside the batches** (2026-12-03): root `AGENTS.md`'s fused chat row and its `scripts/` line, and `.claude/guides/testing-strategy.md`'s areas line (`STAT`) and `Server lib` row (the migrations). `docs/planning/mvp-roadmap.md:38` is a done-log sentence, so it stays as written.
- **Before batch 1,** Nathan commits and tags `epic-4-story-1-audited` at `1efb7355`, so these fixes fall in the next audit's range.

## Work, in batches

Each batch ends with the Coder's review checks (`.claude/personas/coder.md`, "Code Review"), `npm run check`, the area runs listed, and a stop for Nathan's review and commit (`.claude/guides/testing-strategy.md`, "Which run each stop uses"). A test change takes the check `.claude/guides/test-coverage-workflow.md` §3 gives it. Sizes are estimates from the report's file lists; the Coder confirms them.

**Order:** 1 → 2 → 3, then 4 → 5, then 6, 7 and 8, with 9 any time after 2. Batch 7 follows 1 and 3, which edit comments in its files. Batch 8 follows 3.

| # | Holds | Kind | Owner | Run |
|---|---|---|---|---|
| 1 | Drag correctness: #1, #37, #2, and the comment fixes in the files they edit | Client code, Vitest | Coder | DRAG, BCU |
| 2 | Server text and tests: #5 to #11, #16, #17, #23, #25, #26's server pointers | Comments, one tool description, test text and fixtures | Coder, then QA Engineer | `check` |
| 3 | Client and E2E text and tests: #9 (client), #12 to #15, #18, #19, #20 (first half), #22, #24 (the swap), #26's client pointer, #13's E2E comment | Comments, test text, one deletion, one helper swap | Coder, then QA Engineer | DRAG, BCU, STAT |
| 4 | Server rules: the attached-child predicate, one named-workphase refusal, the null-project guard | Server refactor | Coder | ATT, STAT, TC, BCU |
| 5 | Split `itemHierarchy.ts` | Code motion | Coder | ATT, STAT |
| 6 | The board read model, with one partition of Active items | Extraction and a shared rule | Coder | BCU |
| 7 | Client rules: list membership, #21, the `toRequest` builder, the column-chrome constants | Client refactor | Coder | DRAG, BCU |
| 8 | E2E helpers: shared viewport, #24's merge, #20's setup move, `seedPositionedItems`, `readApiState`, `placeOnBoard` and `holdsRowOf` | Test helpers | QA Engineer | DRAG, BCU, and each changed file |
| 9 | Migration 0013 nulling Free Done positions (#40) | Migration | Coder | smoke |

### Batch 1: drag correctness
- **#1 and #37:**
  - A helper beside `renderedWorkphaseId` returns the workphase only while the item is drawn Active. It feeds the Free Card's `activeItem.workphaseId`, its `origin` and the containing-Card read (`useBoardDnd.ts:670-674, 715-719, 740`).
  - `position: null` is passed while the item is drawn Done, and Done-drawn items stay out of `freeItemOrder` (`itemWriteReconciliation.ts:24-25`).
  - `placement.test.ts` gains the case: a Done item holding a covered non-entry workphase and a stale position, dropped on a merged column's middle band, gives `{workphaseId: entry, status: 'active', slot: 'append'}`.
  - `client/src/test/itemFixture.ts` derives its fields from status and attachment.
- **#2:** `dragCollision.ts:165` returns true only for a column other than the active one, with a Vitest case that a column drag, with the Backlog and Done lists registered, collides only with columns.
- **Comment fixes in these files:** #14's (`itemWriteReconciliation.ts:16-23`, `placement.ts:84-86`, `useBoardDnd.ts:594-597`), #15's (`placement.test.ts:28-34`, `itemWriteReconciliation.test.ts:91-93` and `:151-161`, `itemFixture.ts:8-11`) and #22's two origins (`itemWriteReconciliation.test.ts:275, 317`, which become `freeOrigin(...)`).
- **Size and risk:** about 9 files. Medium: it changes what the drag previews and sends for Done- and Backlog-drawn items, and a column drag's collisions. An Active item's drag is untouched.
- **Checks:** the Coder lists its ID-bearing Vitest changes for the Test Reviewer.

### Batch 2: server text and tests
- **Part A (Coder), about 6 files plus a snapshot:**
  - `lib/mcpTools.ts:186` (#5): the description drops "a parent or the attach state" and points at `update_item`. It regenerates `mcpStdio.test.ts.snap`, and the diff must show that one line.
  - `itemHierarchy.ts` (#6's reason and ruling site at `:554-555` and the silent branch at `:238`, #7 at `:380-381`).
  - `routes/items.ts:73-75, 179-182` (#8), `db/deepSeed.ts:56` (#9), `schemas/items.ts:1-2` (#10), the three lines of `server/AGENTS.md` (#11).
  - #26's server pointers: one `wiki <page> §N` pointer at each rule's site, or a note that it has none.
- **Part B (QA Engineer), about 12 files plus two snapshots:**
  - #16's comment and title fixes, with the `OQ1` and `OQ2` tag removals at `contracts/itemWriteCases.ts:205, 454`. Its two setup edits change a Given, so the Test Reviewer sees them: `boardContents.test.ts:155` (`createWorkflow(own.id)`) and `workflows.test.ts:94` (`status: 'active'`).
  - #17's three names: the descriptions change to say what each snapshot records, and their IDs stay. The `apiCompatibility` and `apiItemWrites` snapshots regenerate, and the diff must show keys renamed and no value changed.
  - #23: `boardContents.test.ts`'s local `Board` type, `readBoard` and walk move to `fixtures.ts`, and `setupTwoPhases` and `setupThreePhases` become `setupWorkflow()`.
  - #25: delete `addTemplatePhase` from `fixtures.ts`.
- **Risk:** low.

### Batch 3: client and E2E text and tests
- **Part A (Coder):** #9's `ChildrenSection.tsx:52-53`; #12's comments in `dragRegions.ts`, `dragStructure.ts`, `dragOverlayGeometry.ts`, `BandGuides.tsx` and `workflow/AGENTS.md`; #13's `dragBands.ts` and `BandGuides.tsx`; #14's `BoardView.tsx:155`, `CardList.tsx` and `types.ts`; #26's board-drag-interaction §6 pointer; and `bruno/items/move-item.bru` (#19).
  - `boardBadges.tsx:3`'s consumer list is not in this batch: it moves with the constants in batch 7.
- **Part B (QA Engineer):**
  - #15's client test text and #22's duplicate `placements` at `itemListOps.test.ts:510`.
  - #13's `drag-backlog-list.spec.ts:40-42` and the spec comment in #16 (`tests/api/itemStatusActive.spec.ts:14`); #18's five helper and spec comments; `scripts/e2e-run/args.test.mts:7` (#19).
  - **#20:** B18's top, middle and bottom variants of both layouts are deleted. `locked-after-A` stays skipped, with `status: 'active'` added to `expectOneMove` (`drag-5-stub-detach.spec.ts:653-663`) and a skip comment covering every variant it skips. B21's comment names both its skipped variants (`cancel` and `nowhere`).
  - **#24's swap:** `boards-layer.spec.ts:350-358` calls `seed.ts::reorderColumns`.
- **Checks:** the deletion goes through a living-docs handoff line and then the coverage report, where the Reconciler sets any lost coverage back to `Open`. B18's variants are skipped and count nothing, so none is expected. The swap needs a run of its file, comparing each test's time with its last green run.
- **Size and risk:** about 40 files, nearly all comments. Low.
- **Depends on:** batch 1.

### Batch 4: server rules
- **The attached-child predicate:** a new `lib/attachedChild.ts` holds a row test and a SQL fragment. They replace about 11 sites: `itemHierarchy.ts:83, 185, 237, 403, 412, 494`, `effectiveStatus.ts:38`, `itemPositionScope.ts:27, 48-49, 53` and `routes/boards.ts:68`. Two sites test `!== null` and the rest truthiness, so the Coder first checks that no path stores an empty-string parent.
- **One named-workphase refusal:** `resolveCreate` (`itemHierarchy.ts:285-292`) and `validateHierarchyRequest` (`:364-370`) share one helper for the attached, status-contradiction and workflow-membership steps. A new table test sends the same inputs as a create and as a move and expects the same message.
- **The null-project guard:** a null-tolerant helper beside `workflowIdForWorkphase` replaces about eight copies in `itemHierarchy.ts`, `itemPositionScope.ts`, `itemFacts.ts`, `workflowItems.ts` and `routes/items.ts`.
- **Risk:** medium; every write path calls these. Every contract snapshot must be unchanged: a snapshot diff is a bug.

### Batch 5: split `itemHierarchy.ts`
- **Out:** `itemWriteRecords.ts` takes `hierarchyChangeContent`, `logWorkphaseChange` and `logCreatedUnderParent`, and the activity and notification block of `applyHierarchyRequest` (`:576-618`) becomes one call. `itemCreate.ts` takes `CreateRequest`, `resolveCreate` and `resolveCreatePlacement`. The file goes from 640 to about 460 lines, and the apply transaction stays whole.
- **Rule:** no import cycle. The create half imports shared helpers from `itemHierarchy.ts`, never the reverse.
- **References to update:** the file header; root `AGENTS.md` (two lines, one naming `itemHierarchy.ts::resolveCreate`); `routes/items.ts` imports; the module comments in `activityLog.ts`, `itemPositionScope.ts`, `domain/hierarchyRequest.ts` and `dragRequest.ts`; `.claude/guides/testing-strategy.md`; and `server/vitest.config.ts`.
- **Risk:** low. It's a pure move, and the scope script leaves moved lines out of the next audit.
- **Depends on:** batch 4.

### Batch 6: the board read model
- `routes/boards.ts:51-117` moves to `lib/boardContents.ts`. One helper partitions the Active items into `{ byWorkphase, invalid }`, and `computeUnsorted` (`columnRanges.ts:111-112`) takes `invalidItems` from it. Today the two must stay exact opposites. `computeUnsorted` loses its items parameter, and three cases in `columnRanges.test.ts` change.
- **Risk:** low-medium. The `boardContents` contract tests must not change.

### Batch 7: client rules
- **One list-membership rule:** one function answers whether a list holds an item with a status and a workphase. `itemListOps.ts`'s selectors and `placement.ts::drawsInList` (and `regionListFor`'s member test) call it.
- **#21:** one predicate in `itemListOps.ts`. The badge becomes the list's call with no project filter, then "any", so `hasUnknownWorkphaseItem` is deleted. `useItemManagement.test.ts:297-305` now asserts the badge goes down at release, not when the answer lands. `BoardView.tsx:426, 432` maps the workphase ids once.
- **A `toRequest` builder** for the `item` argument now written inline at about 13 sites.
- **`COLUMN_TITLE_BASE` and `COLUMN_BODY_BASE`** move from `BoardColumn.tsx` to `boardBadges.tsx`, with that file's consumer-list comment (#14).
- **Risk:** medium; it reaches the board render and the drag. The Test Reviewer sees #21's changed assertion.
- **Depends on:** batches 1 and 3.

### Batch 8: E2E helpers (QA Engineer)
- A shared board viewport replaces the per-spec widths, 35 `viewport` lines across 24 `tests/ui` specs. The roughly 20 specs whose width exists to fit the columns and lists take it. A deliberate size (`SCROLLING_WINDOW`, the 720 px heights) keeps its own, which the QA Engineer sorts by each width's comment.
- #24's merge (`seed()` onto `seedBoardFixture`, `foldReviewIntoInProgress` onto `mergeRange`), and #20's remaining setup copies (`seedDetachBoard`, `popOutToColumn`) moved into `boardDragSurface.ts` for B18's `locked-after-A` to call.
- `seedPositionedItems` accepts Backlog items (six hand-rolled sites), `readApiState` uses `readBoardItems`, and `placeOnBoard` and `holdsRowOf` move beside `readBoardItems`.
- **Checks:** a run of each changed file, comparing each test's time with its last green run, then the area runs. **Risk:** no app code, but a wide blast radius. **Depends on:** batch 3.

### Batch 9: migration 0013 (#40)
- A new migration nulls `position` on every Free Done row, and `statusMigration.test.ts` gains a Done row that holds a position. It is a second guard beside batch 1's client guard, which stays.
- **Care:** it changes your real data (the 17 migrated Done rows in `kanban.db`). The dev backend's `tsx watch` applies a new migration on the first server save, so stop it or use a copy first.

## Code map

| File | Batch | Change |
|---|---|---|
| `client/src/components/workflow/useBoardDnd.ts`, `placement.ts`, `itemWriteReconciliation.ts`, `dragCollision.ts`, `client/src/test/itemFixture.ts` | 1 | the drawn-state reads, the collision fix and their tests |
| `server/src/lib/mcpTools.ts`, `itemHierarchy.ts`, `routes/items.ts`, `db/deepSeed.ts`, `schemas/items.ts`, `server/AGENTS.md` | 2 | comments, one description |
| `server/tests/contracts/*`, `routes/*`, `fixtures.ts`, `lib/statusMigration.test.ts` | 2 | test text, fixtures, three names |
| `client/src/components/workflow/drag*.ts`, `BandGuides.tsx`, `workflow/AGENTS.md`, client tests | 3 | comments and test text |
| `tests/ui/drag-5-stub-detach.spec.ts`, `boards-layer.spec.ts`, `tests/helpers/*` comments, `bruno/items/move-item.bru` | 3 | B18 and B21, the swap, comments |
| `server/src/lib/attachedChild.ts` (new), `itemHierarchy.ts`, `effectiveStatus.ts`, `itemPositionScope.ts`, `workflowItems.ts`, `itemFacts.ts`, `routes/boards.ts`, `routes/items.ts`, `tests/lib/attachedChild.test.ts` (new), `tests/lib/workflowItems.test.ts`, `tests/routes/items.workphase.test.ts` | 4 | the three shared rules and their tests |
| `server/src/lib/itemWriteRecords.ts` (new), `itemCreate.ts` (new), `itemHierarchy.ts`, `routes/items.ts`, `activityLog.ts`, `itemPositionScope.ts`, `server/vitest.config.ts`, root `AGENTS.md` | 5 | the split |
| `server/src/lib/boardContents.ts` (new), `routes/boards.ts`, `columnRanges.ts`, `tests/lib/columnRanges.test.ts`, `tests/lib/partitionActiveItems.test.ts` (new), `server/vitest.config.ts` | 6 | the read model |
| `client/src/components/workflow/itemListOps.ts`, `placement.ts`, `useItemManagement.ts`, `AGENTS.md`, `BoardView.tsx`, `BoardColumn.tsx`, `StatusColumn.tsx`, `boardBadges.tsx`, `client/src/test/dragFixtures.ts`, and the tests `itemListOps.test.ts`, `useItemManagement.test.ts`, `UnsortedBucket.test.tsx`, `dragRequest.test.ts`, `placement.test.ts`, `itemWriteReconciliation.test.ts` | 7 | membership, #21, the builder, the constants |
| `tests/helpers/*`, the `tests/ui` specs that set a viewport | 8 | the shared helpers |
| `server/drizzle/0013_*`, `server/tests/lib/statusMigration.test.ts` | 9 | the migration |

## Acceptance

- `npm run check` passes after each batch, and the listed area runs pass at each stop.
- Batches 2 and 4 to 6 change no contract snapshot value. Batch 2's regenerated snapshots show the one description and renamed keys only.
- Batch 3 leaves no skipped test without a `// Skipped:` comment that covers its variants.
- Every finding in the Close-out is fixed, or sits in a home that names it.
- Before sign-off: `npm run test:e2e` is green, since this story changes app and test code.

## Open questions

- **For Nathan:** commit these plans, and tag `epic-4-story-1-audited` at `1efb7355` (`git tag epic-4-story-1-audited 1efb7355`), before batch 1 starts.
## Triage

- **The audit's required findings** are in the Close-out below, each with its tier, lean and where it lands. Three were ruled in Story 1's Triage ("The code quality audit's findings #2, #3 and #4"): #2 is left as implementation (batch 1), #3 is deferred to Story 2 and #4 to Cross-Project Item Moves.
- **Batch 4, the null-project guard (Coder):** `workflowItems.ts::effectiveWorkflowIdForProject` now takes `string | null` and answers null for a null project, in place of a second helper beside `workflowIdForWorkphase`. Every caller already passed a nullable project, and a near-twin name for the same lookup would invite the next copy. Say if the plan's separate helper is wanted instead.
- **Batch 5, the split (Coder):** `itemWriteRecords.ts` holds `logHierarchyWrite` (the one call that replaces the activity and notification block of `applyHierarchyRequest`), `logWorkphaseChange` and `logCreatedUnderParent`; `hierarchyChangeContent` is private to it. It imports nothing from `itemHierarchy.ts`, and takes plain shapes in place of `ItemRow` and `ResultingState`. `itemCreate.ts` imports the shared checks (`namedWorkphaseRefusal`, `firstWorkphaseFor`, `completedAtFor` and the two error constants), which `itemHierarchy.ts` now exports. `server/vitest.config.ts` gives each new file the 80% floor `itemHierarchy.ts` has. Of the plan's reference list, `domain/hierarchyRequest.ts`, `dragRequest.ts` and `.claude/guides/testing-strategy.md` needed no change: each still names `applyHierarchyRequest` or `itemHierarchyFixtures.ts`, which didn't move.
- **Batch 6, the read model (Coder):** `columnRanges.ts::computeUnsorted` is now `computeUncovered(orderedWorkphases, boardColumns, rankMap)` and returns the uncovered workphases only. With the items parameter gone it computed half of the bucket its old name promised, so the name follows. The one `columnRanges.test.ts` case that called it now asserts the workphases, and its two item assertions moved to the new `partitionActiveItems.test.ts` (the plan counted three cases; one case called it). `boardContents.ts` also gets the 80% floor `routes/boards.ts` has, since the logic that floor guards moved there.
- **Batch 7, the client rules (Coder):** the one list-membership rule is `itemListOps.ts::listHolds(list, status, workphaseId)`, over a `ListMembers` union: a status (the Backlog or Done list), a set of workphase ids (a column or sub-row) or the ids the workflow has (`unknownTo`, Unsorted's Unknown-workphase list). The selectors, `placement.ts::drawsInList` and `regionListFor`'s member test (through a private `membersOf(region)`) all ask it. In place of #21's `isUnknownWorkphase(status, workphaseId, known)` the Unknown-workphase predicate is one member kind of `listHolds`, so it sits beside the other lists' rules. `hasUnknownWorkphaseItem` is deleted: `useItemManagement.ts::hasUnknownWorkphaseItems` asks `getUnknownWorkphaseItemsFrom` with no project filter and the placements, and `BoardView.tsx` calls it, so the badge now goes down at a release, as the list does, where it used to wait for the write's answer. `BoardView.tsx` maps the workphase ids once. `test/dragFixtures.ts::carriedItem(workphaseId, status = 'active')` is the one builder of `toRequest`'s `item`, in 30 calls across `dragRequest.test.ts` (which loses its local `active`), `placement.test.ts` and `itemWriteReconciliation.test.ts`. `COLUMN_TITLE_BASE` and `COLUMN_BODY_BASE` moved to `boardBadges.tsx`, whose header names its three consumers. `workflow/AGENTS.md` gains a "Whether a list holds an item" line in "One way to do each of these". **ID-bearing Vitest changes:** `ATT-9.16: never counts an Attached item that holds no workphase` moved from the deleted `hasUnknownWorkphaseItem` describe in `itemListOps.test.ts` into `getUnknownWorkphaseItemsFrom`'s, asserting the list alone, its title unchanged. The `hasUnknownWorkphaseItem` cases that no list case already held (Free and Active only, a workflow with no workphase, nothing unknown) moved with it, and the "whichever project" and "deleted or given a workphase" cases were dropped as held by the list's own. `useItemManagement.test.ts`'s case now asserts the badge goes down at P's release and stays down once the answer lands, and a new case that the badge counts another project's unknown item under a project filter (no IDs). `UnsortedBucket.test.tsx`'s `ATT-9.16` and the other cases keep their titles and pass `unknown.length > 0` as the badge.
- **Notes the audit addressed to other roles,** which don't come from a finding:
  - **QA Engineer, then the Test Reviewer** (tests that may not prove their case):
    - `tests/ui/drag-attach-placement.spec.ts:203-264`: B05's quick-release variant asserts positions that hold whether or not the write ran, and the same spec shows a Card set back in its own slot sending an anchor write where DRAG-7.19 and DRAG-3.29 send nothing.
    - `tests/api/items.workphase.test.ts:40-78` says "every write that can name a workphase" and sends no `PUT`.
    - `scripts/e2e-run/run.test.mts:96-101` ("not a declared skip") passes whether or not a skipped file is counted.
    - `itemListOps.test.ts:158` says "the Backlog and Done lists" and asserts Done.
    - `UnsortedBucket.test.tsx:10-24` copies `BoardView.tsx:426-434`'s wiring.
    - STAT-10.1 and DRAG-5.10 are carried by tests while the catalog has them `Planned` or `Open`.
    - The same case ID is titled in several files (STAT-5.6, STAT-4.1, STAT-8.1), and `items.status.test.ts:606` and `:722` assert the same case.
    - DRAG-3.30's and DRAG-3.31's Backlog checks sit in two files.
    - `reachability.test.mts:55-59` checks an unknown tag on a test, not on a describe.
    - **Lean:** the QA Engineer picks these up with batches 3 and 8, where it already edits those files, and the Test Reviewer judges any that change an assertion.
  - **PO:** the checks on board-drag-interaction §1, §1.1 and §3 travel with #3 to Story 2's Inbound. Item-attachment §9's reason for refusing a cross-workflow move only fits Active items (#41, informational); it's a question for the PO only if Cross-Project Item Moves narrows the boundary.
  - **Architect and guide owners:** #43, taken and done (Decisions, Handoff).

## Handoff

- **Done (Coder, batch 5), root `AGENTS.md`:** the hierarchy-primitive guardrail's reference to `itemHierarchy.ts::resolveCreate` now points at `itemCreate.ts`. The Coder may fix a root statement its own change made false (`.claude/personas/coder.md`), so the Architect has nothing to write.
- **Roadmap (Architect):** `epic-4-roadmap.md:776` (Story 5's #27 entry) names `server/src/lib/itemHierarchy.ts::resolveCreatePlacement` with `:330-333`. After batch 5 it is `itemCreate.ts::resolveCreatePlacement`, and the line numbers are different.
- **Story 1's plan (Architect):** its Living-docs handoff still says `workflows.test.ts` uses `addTemplatePhase`. When batch 2 deletes the helper, that line gets a note.
- **Done (Architect, 2026-12-03), #43:** root `AGENTS.md` splits the fused `labels` / `item_labels` and `chat_threads` / `chat_messages` rows and lists `e2e-run` and `report-catalog` under `scripts/`. `.claude/guides/testing-strategy.md` lists `STAT` among the areas, and its `Server lib` row names the migrations.
- **Tests deleted, carrying an ID (QA Engineer, batch 3, 2026-12-04):** `tests/ui/drag-5-stub-detach.spec.ts`'s six skipped `DRAG-5.19: B18 … {top, middle, bottom} detach uses the destination meaning` tests, for the merged column and the expanded sub-row (Nathan's ruling, Decisions: copies of `drag-stub-column-drops.spec.ts`, which runs them). They were skipped, so they counted for nothing. The `locked-after-A` variants stay skipped, under the same title.
- **Test plans and wiki:** no change. No finding in a batch alters a rule or a case.
- **Coverage:** batch 3's deleted B18 variants go in the living-docs handoff, then the coverage report (QA Engineer, then the Reconciler).
- **Landed elsewhere:** Story 2's Inbound holds #3, F2, the pickup derivation, the `BoardView.tsx` state and the `StatusColumn` frame. Story 4's holds the answer-fold, Story 5's #27 and the hierarchy-field list, Cross-Project Item Moves' #4 (entry 3), and API Test Hardening's server test helpers.

## Close-out

Rulings are Nathan's, from the planning session of 2026-12-03. He approved this plan that day, which ruled "take" on every row that has a batch and no other ruling.

| # | Finding | Tier | Lean | Ruling | Landed in |
|---|---|---|---|---|---|
| 1 | Drag reads a Done or Backlog item's stale workphase and position | Fix Now | take | take | Batch 1 |
| 2 | A column dragged past an end over a list is discarded | Fix Now | take | leave as implementation | Batch 1 |
| 3 | A list's containment and clamp | Fix Now | take, after a ruling | defer | roadmap, Story 2 Inbound |
| 4 | A reparent under a parent with no project | Fix Now | defer | defer | Cross-Project Item Moves, entry 3 |
| 5 | `move_item` description | Fix Now | take | take | Batch 2 |
| 6 | `itemHierarchy.ts` reason and the ruling's site | Fix Now | take | take | Batch 2 |
| 7 | `itemHierarchy.ts:380-381` | Fix Now | take | take | Batch 2 |
| 8 | `routes/items.ts` comments | Fix Now | take | take | Batch 2 |
| 9 | Cascade leftovers | Fix Now | take | take | Batches 2 and 3 |
| 10 | `schemas/items.ts` header | Fix Now | take | take | Batch 2 |
| 11 | `server/AGENTS.md` lines | Fix Now | take | take | Batch 2 |
| 12 | Lists described as column or sub-row | Fix Now | take | take | Batch 3 |
| 13 | The Backlog ghost "previews last" | Fix Now | take | take | Batch 3 |
| 14 | Smaller client comments | Fix Now | take | take | Batches 1 and 3 |
| 15 | Client test comments and titles | Fix Now | take | take | Batches 1 and 3 |
| 16 | Server test comments and titles | Fix Now | take | take | Batches 2 and 3 |
| 17 | Corpus names that disprove their snapshots | Fix Now | take, three names | take the three names; F2's IDs deferred | Batch 2; F2 in Story 2's Inbound |
| 18 | E2E helper and spec comments | Fix Now | take | take | Batch 3 |
| 19 | `move-item.bru`, `args.test.mts:7` | Fix Now | take | take | Batch 3 |
| 20 | Skipped B18 and B21 | Fix Now | take | take; drop B18's three duplicates | Batch 3; the setup move in batch 8 |
| 21 | The unknown-workphase rule written twice | Fix Now | take, or Story 5 | take; the badge reads the drawn state | Batch 7 |
| 22 | Stale origins; duplicate `placements` | Fix Now | take | take | Batches 1 and 3 |
| 23 | `boardContents` fixtures; `setupThreePhases` copy | Fix Now | take the second, defer the first | take both | Batch 2 |
| 24 | E2E helper modules; `reorderColumns` hand-rolled | Fix Now | defer the merge, take the swap | take both | Batches 3 and 8 |
| 25 | Dead `addTemplatePhase` | Fix Now | take | take | Batch 2 |
| 26 | Missing wiki pointers | Fix Now | take | take | Batches 2 and 3 |
| 27 | The position rule written three times | Routed (Story 5) | defer | defer | roadmap, Story 5 Inbound |

**Watch List sub-findings taken, and where:** #28's `itemHierarchy.ts` split (batch 5) and read model (batch 6); #30's attached-child predicate, create/validate refusal and null-project guard (batch 4) and board placement pair (batch 6); #31's list membership, `toRequest` builder and column-chrome constants (batch 7); #32's viewport, `seedPositionedItems` and `readApiState` (batch 8); #29's `placeOnBoard` and `holdsRowOf` (batch 8); #37 (batch 1); #40 (batch 9).

**Watch List sub-findings routed:** the pickup derivation (#28), `BoardView.tsx` (#28) and the `StatusColumn` frame (#31) to Story 2; the answer-fold (#31) to Story 4; the hierarchy-field list (#30) to Story 5; the server test helpers (#30) to API Test Hardening.

**Lapsing with the audit,** unless Nathan routes them: the rest of the Watch List (`itemListOps.ts`'s split, the large test files, `seed.ts`, template and tooling duplication, `e2e-run`'s case-ID grammar and the other tooling items, #34 to #36, #38 and #39), and the Informational findings (#41, #42 and #44; #43 was taken and done).

## Results

**Batch 3, Part B (QA Engineer, 2026-12-04).** Tree id of the working tree `f631076b4f1a3bf3e443849fa929f5277de356e5` (untracked files included; it also holds the Coder's Part A edits under `client/src`, `workflow/AGENTS.md` and `bruno/`, which this part didn't write; the plan edits below came after it). Nothing is committed.

- **State: green.**
  - `npm run check` on the tree before the plan edits: exit 0. `check:docs` 626 files, 0 hits; `check-e2e-areas` 480 tests, 0 findings; server Vitest 1593 passed, 1 skipped; client 1147 passed; scripts all passed.
  - **The E2E runs this part takes (the two Playwright files whose code changed):**
    - `tests/ui/boards-layer.spec.ts` (`tests/output/qa-b3-boards-layer.json`): 13 passed, 0 failed, 0 flaky. The swapped test, "a column reorder via the API is reflected in the rendered order", took 418 ms against 634 ms in the last green run (`qa-p7-full1.json`).
    - `tests/ui/drag-5-stub-detach.spec.ts` (`tests/output/qa-b3-detach.json`): 19 passed, 4 skipped, 0 failed, 0 flaky. The skips are B18's two `locked-after-A` variants and B21's two. Every test that ran took 0.93 to 1.06 times its last green time (the slowest ratio is B16, 2353 to 2500 ms), and the six deleted tests are the only ones in the old run and not the new.
  - **The batch's area runs (DRAG, BCU and STAT, at the Coder's request, after its Part A review; smoke ran first and passed):** `tests/output/qa-b3-areas.json`, the area phase: 463 passed, 20 skipped, 0 failed, 0 flaky, 362 s on 4 workers. The `drag-backlog-list`, `drag-column-bands` and `itemStatusActive` specs changed by a comment only, and run in it.
  - `npm run report:catalog` (`scratchpad/coverage-b3.txt`): no lost coverage, no `Manual` case a running test carries, no stale Automation line, no case with two statuses. Totals across 578 cases: Automated 530, Open 33, Manual 10, Planned 5, unchanged. No Reconciler write was needed.
- **What this part did (findings #13, #15, #16, #18, #19, #20, #22 and #24, tests and helpers only):**
  - **#15 and #22:** client test text brought in line with what each test checks. `itemListOps.test.ts` ("Unknown-workphase list"; "given a workphase"; its duplicate local `placements` is deleted), `dragRegions.test.ts` (`cardListAt` includes the status lists), `dragFixtures.ts` (three `origin` shapes), `dragRequest.test.ts` (`item` is read for `workphaseId` and `status`; the empty-others title says a first-slot placement, the one slot it asserts), `UnsortedBucket.test.tsx` (it no longer says it counts the item), `useBoardLoad.test.ts` (two titles) and `StatusColumn.test.tsx` (two titles: "one zone", and "registers its list … beside the Card's own region"). The other #15 sites in `placement.test.ts`, `itemWriteReconciliation.test.ts` and `itemFixture.ts`, and #22's two origins, were done in batch 1, and I checked each against the code. `workflow/AGENTS.md`'s #15 line was the Coder's.
  - **#13, #16 (the spec comment), #18, #19:** `drag-backlog-list.spec.ts`'s header says a release leaves the item at the position it holds, or last when it holds none (DRAG-6.32 shows a Done Card going last); `itemStatusActive.spec.ts` cites item-status §4.3–§4.6 and §5; `boardDragScenario.ts` (two comments: a status list, and what a release in the single band writes), `drag-column-bands.spec.ts` (the lists are in the viewport's width), `itemRepositioningScenario.ts` (which items hold a `null` position), `itemStatusSetup.ts` (the raw-write paragraph moved to `createItemRaw`, which it describes) and `seed.ts` (a create naming `active` and a null workphase makes the unplaceable item too); `args.test.mts`'s title says a grep is refused below.
  - **#20:** B18's three variants (top, middle, bottom) are deleted for both layouts, six tests, with the dead branches of the body. `locked-after-A` stays skipped, with `status: 'active'` added to its `expectOneMove`, and its skip comment names both of its variants and says where the others went. B21's skip comment names both `cancel` and `nowhere`. The unused `settleOnTopBand` and `settleOnBottomBand` imports are gone.
  - **#24's swap:** `boards-layer.spec.ts` calls `seed.ts::reorderColumns` in place of its hand-rolled `PATCH /columns/reorder`.
- **Check for each test change (the workflow's table):** a comment, or a title's wording outside a case ID (the client and E2E text edits, including DRAG-1.23's and DRAG-3.33's title wording with their IDs unchanged): the gate. The `reorderColumns` swap: a run of its file, with each test's time compared to its last green run (above). Six skipped ID-bearing tests deleted: the living-docs handoff line (this plan's Handoff), then the coverage report (above); B18's variants were skipped and counted nothing. `status: 'active'` added to a skipped test: nothing counts it, and it isn't judged. No case ID was added or any assertion of a running test changed, so no Test Reviewer pass this part. The Code Reviewer on the diff: one Fix (a missing word in the `boardDragScenario.ts` comment) and one Consider (the `args.test.mts` title promised more than its test checks), both taken. No `/code-review`: the helper changes are comments only.
- **Not taken, for the next batch or Nathan:** the Triage's notes to the QA Engineer (tests that may not prove their case: `drag-attach-placement.spec.ts` B05, `items.workphase.test.ts`'s title, `run.test.mts:96-101`, `itemListOps.test.ts`'s Backlog-and-Done title, `UnsortedBucket.test.tsx`'s copied wiring, the carried-while-`Planned` cases, the repeated case titles, DRAG-3.30's and DRAG-3.31's two files, `reachability.test.mts`). They need reading and, where one changes an assertion, the Test Reviewer, so none was started: the plan's lean is batches 3 and 8, and I'd take them with batch 8's helper work unless Nathan says otherwise.
- **Case state:** unchanged. No case was authored or changed.
- **Open for Nathan:** whether the Triage's QA notes go with batch 8 (my recommendation) or each in its own pass.
- **Files in scope:** under `client/src`, `components/StatusColumn.test.tsx`, `components/UnsortedBucket.test.tsx`, `components/workflow/{dragRegions,dragRequest,itemListOps,useBoardLoad}.test.ts` and `test/dragFixtures.ts`; `scripts/e2e-run/args.test.mts`; under `tests/`, `api/itemStatusActive.spec.ts`, `helpers/{boardDragScenario,itemRepositioningScenario,itemStatusSetup,seed}.ts` and `ui/{boards-layer,drag-5-stub-detach,drag-backlog-list,drag-column-bands}.spec.ts`; and this plan.
- **Next command:** the batch-3 stop for Nathan's review and commit (both parts are done and the area runs are green); then batch 4.
- **JSON reports:** `tests/output/qa-b3-boards-layer.json`, `tests/output/qa-b3-detach.json`, `tests/output/qa-b3-areas.json`; the last full run is `qa-p7-full1.json`.
- **Tree id at the reviewers' last pass:** `b36336643c0bc55eb654d76f5f58a3d75689ff9e` (the Code Reviewer). Two comment-and-title wording fixes followed it (the `boardDragScenario.ts` comment and the `args.test.mts` title).

## Review log

**Batch 2, Part B (QA Engineer, 2026-12-03).** Verdicts word for word, with the tree id each judged.

### Test Reviewer, pass 1, on tree `f6630dc934be8e1b1f8f012ad10091dd0e69e564`

A review while the tests are written, over the two tests whose Given changed and the fixtures swap. Neither test carries a case ID, so it judged each against its own title, the wiki and the writing rules.

Tree f6630dc934be8e1b1f8f012ad10091dd0e69e564. Neither test carries a case ID, so I judged each one against its own title, the wiki section for its area, and the writing rules. Both tests prove what their titles say. Each has one test gap against the rule "asserts its Given before its When". The helper swap caused no regression.

**1. c:\Users\natha\Dev\KanbanApp\server\tests\contracts\boardContents.test.ts, "follows the board of a workflow by project: an inheriting project is on it, one with its own workflow is not"**

Verdict: proves what its title says. Rule: wiki boards-columns-unsorted §3 (a board returns the items of every project that uses its workflow), with project-tree §10 (a project uses its own workflow, or else its nearest ancestor's).
- **"an inheriting project is on it":** line 133, `toContain(inheriting.id)` on the Work column's Todo sub-row. The item is created in the main workflow's Todo. That create would be refused if the child project used another workflow, so this positive check can't pass from a wrong start.
- **"one with its own workflow is not":** line 136, `expect(itemIdsOn(board)).not.toContain(ids.foreignItem)`, which checks all six lists. Lines 138-139 are its positive counterpart: the foreign board's uncovered row holds exactly that item. The fixture gives the foreign project a workflow of its own. This clause holds on that check, whatever the 'No workphase' line does.
- **The changed Given:** before the change, `own` used no workflow. Its 'No workphase' line then tested §3a's "a project that uses no workflow is in no workflow's list", not this title. Now `own` has a workflow of its own, which matches the title and the comment above it.
- **Is the changed Given asserted?** Yes. `createWorkflow(own.id)` fails at its own line unless the server answers 2xx (`created` in fixtures.ts). That answer comes from the app.
- **Test gap (Given before When), line 134 only:** the test throws away the 'No workphase' item's create response, so it never asserts the item's starting state (Free, Active, no workphase). Yet the check reads only `board.unsorted.invalidItems`, which is where wiki §3 puts such an item if the board took it. If the item started in any other state, say Backlog, the line would pass whatever the board did. Two ways to close it:
  - assert the `status` and `workphaseId` the create answered, before the read; or
  - keep the item's id and check `itemIdsOn(board)` for it, as line 136 does.

  The title doesn't depend on this line. This is §5's check 3, not a missing clause.
- **Observes through the app:** yes, `GET /api/boards/:id` via `readBoard`. The apiBoards snapshot shows board items carry `title`, so the title-based check is not empty for lack of a title.

**2. c:\Users\natha\Dev\KanbanApp\server\tests\routes\workflows.test.ts, "returns every item of every project that uses the workflow, in every status, with computed depth" (describe 'GET /api/workflows/:id/items')**

Verdict: proves what its title says. Rule: wiki boards-columns-unsorted §3a.
- **"every item of every project that uses the workflow":** line 110's exact id set. It includes the inheriting project's item and leaves out `foreign`.
- **"in every status":** lines 113-120 check active, Backlog with effective active (the Attached child), Backlog, and Done.
- **"with computed depth":** line 112, `[0, 1]` for root and child.
- **The changed Given:** `foreign` is now a Free, Active item in this workflow's phase. That is the state §3a names: "an item filed in one of the workflow's workphases from a project that uses another workflow ... isn't in this list". Before, it was a Backlog item holding a workphase, a state a workphase doesn't hold. A list that picked up a workflow's Active items by workphase would have passed the old test. The change means it now fails it.
- **Test gap (Given before When), `foreign` at lines 98-99:** nothing asserts the create's `status: 'active'` or the direct `setItemWorkphase` write before the read. The exclusion is only an absence from line 110's exact set. It passes just the same if the create came back Backlog, or if the write didn't land. BCU-7.3 in the same file sets up the same state and asserts it before its When, with `expect(getRow(f.id)).toMatchObject({ status: 'active', workphaseId: todo.id, projectId: r.id })`. That form would close this gap.
- **Observes through the app:** yes, `GET /api/workflows/:id/items`, plus `GET /api/items/:id` for each row.

**Regressions in boardContents.test.ts from the helper swap: none.**
- **"gives each item the scope its place implies" (line 50):** `itemsOn(board)` reads the same six lists as the old inlined walk, in the same order: column sub-rows, uncovered sub-rows, invalidItems, backlog, done, attached. The Map and the `toEqual` on it are unchanged.
- **"follows the board..." (line 136):** `itemIdsOn` is now a Set built from `itemsOn`, holding the same ids as the old array. Under Vitest ^4.1.10, `toContain` accepts any iterable, so `not.toContain` on a Set really checks membership. The passing positive `toContain` checks on `itemIdsOn` Sets in boards.test.ts (lines 414 and 525) confirm this.
- **No list is missed:** the apiBoards snapshot shows `GET /api/boards/:id` has six item lists: `columns[].subRows[].items`, `unsorted.uncovered[].items`, `unsorted.invalidItems`, `backlog`, `done` and `attached`. `itemsOn` reads all six.
- **`readBoard`:** the old local version required exactly 200; the shared one requires any 2xx, checked at its own line. No assertion in the file is about the read's status, and every test reads the same body.
- **Type changes:** `BoardBody` gains `entryWorkphaseId`, `itemDepthCap` and an optional `title`, and `workphasesOf` takes a wider type. These affect compile time only.

Other files read: c:\Users\natha\Dev\KanbanApp\server\tests\fixtures.ts, c:\Users\natha\Dev\KanbanApp\server\tests\contracts\compatibilityFixture.ts and c:\Users\natha\Dev\KanbanApp\server\tests\contracts\__snapshots__\apiBoards.test.ts.snap.

### Code Reviewer, on the diff from tree `c5bfb123c903d0d21b952c0014a96b96980e42e5` (HEAD) to `f6630dc934be8e1b1f8f012ad10091dd0e69e564`, `server/tests` only

Review of the server/tests diff (c5bfb123c903d0d21b952c0014a96b96980e42e5 to f6630dc934be8e1b1f8f012ad10091dd0e69e564): no Fix findings, two Consider items. The brief carried no reasons, so I judged the diff alone.

**Snapshot key renames: match.**
- The apiCompatibility `TC-2.16` and `TC-7.18` keys equal the new `name` strings in `compatibilityCases.ts` character for character.
- The apiItemWrites `create: child attaches by default and takes its parent's project, and no workphase` key and the `edit: a rename and a move into a notifying workphase name the new title` key equal the new names in `itemWriteCases.ts`. The OQ2 snapshot body moved unchanged to its sorted position.
- The new titles are borne out by the snapshot bodies. TC-2.16 shows `workphaseId` null, `effectiveWorkflowId` set and `positionScope` "workflow". The TC-7.18 body shows `effectiveWorkflowId` set and `positionScope` "workflow".

**Stale-name search: clean.** `addTemplatePhase`, `setupTwoPhases`, `setupThreePhases`, `OQ1` and `OQ2` have no remaining references in `server/tests` or the code. Code comments naming terminal workphases or a Done column are gone from `server/tests/**/*.ts`. The `isTerminal` hits that remain are assertions or request probes, not comments.

**Comment and title claims checked against code: all hold.**
- **Imports and helpers:** the `items.positioning` imports are consistent after the helper removal. The new `readBoard` and `itemsOn` in `fixtures.ts` match their callers and header comments.
- **Test comments:**
  - The `items.positioning` comment on the GET children test matches its assertions.
  - The `statusMigration` comment matches the `stub` and `stubOfDone` rows.
  - The `workflows.test.ts` TREE-10.13 comment is supported by the board 404 asserted just above it.
  - The `columns.test`, `workphases.test` and `parseParity` comments match the code. The workphase create schema has `triggersNotification` as its only flag.
  - The `items.hierarchy` and `items.positioning` headers match their files.
  - The `items.test` move-400 title matches its `{}` body.
- **Provenance:** the `OQ1` and `OQ2` tag removals satisfy code-comments (a).

**Consider (judgment calls for the writer to note; Nathan decides)**
1. `server/tests/routes/items.status.test.ts`, header, lines 22-23: it now says "the notifications a move makes". The `notifications` describe holds STAT-10.1 (filing an item) and STAT-10.2 (an edit that renames and files). Neither is only a move, so "a write makes" would match the tests.
2. `server/tests/routes/items.status.test.ts`, same header: "the order and placement an item takes across statuses" covers the `order and placement across statuses` describe only loosely. TC-2.45, TC-2.46 and the two last tests are about a workflow's Free items and project-shared order, not statuses. Widen the clause, or leave it.

Tree ids reviewed: c5bfb123c903d0d21b952c0014a96b96980e42e5 to f6630dc934be8e1b1f8f012ad10091dd0e69e564.

*QA Engineer's disposition:* both Consider items taken, as a comment-only change to the header (now "the notifications a write makes, and where a write places a Free item in its workflow's order").

### Test Reviewer, pass 2 (confirming), on tree `452d1ffdb92367f1958cd2539058cd4c0102b28e`

Confirming pass, tree 452d1ffdb92367f1958cd2539058cd4c0102b28e. Both gaps are closed, and neither change caused a regression.

**Gap 1, closed.** c:\Users\natha\Dev\KanbanApp\server\tests\contracts\boardContents.test.ts, "follows the board of a workflow by project: an inheriting project is on it, one with its own workflow is not". The writing rule here is "asserts its Given before its When".
- **Before:** the 'No workphase' item's create response was discarded. Its only check was `board.unsorted.invalidItems.map(item => item.title ?? '')).not.toContain('No workphase')`, so it could pass from a wrong starting state.
- **After, line 131:** the response is kept as `unfiled`.
- **After, line 132:** `expect(unfiled).toMatchObject({ status: 'active', workphaseId: null, projectId: own.id })` asserts the item's starting state before the read at line 133. It reads the create's response, which is what the app stored.
- **After, line 135:** `expect(itemIdsOn(board)).not.toContain(unfiled.id)` checks all six lists by id. That covers everything the old check did, and the check no longer depends on where the item would land.

No regression: lines 134, 137, 139 and 140 are unchanged, so the inheriting item and the foreign item are still checked as before.

**Gap 2, closed.** c:\Users\natha\Dev\KanbanApp\server\tests\routes\workflows.test.ts, "returns every item of every project that uses the workflow, in every status, with computed depth", same writing rule.
- **Before:** nothing asserted `foreign`'s starting state before the read. The `status: 'active'` it was created with and the `setItemWorkphase` write both went unchecked.
- **After, line 100:** `expect(getRow(foreign.id)).toMatchObject({ status: 'active', workphaseId: phase.id, projectId: other.id })` comes after `setItemWorkphase` and before the When at line 102. This is the same form BCU-7.3 uses. An exact-set check at line 111 that leaves `foreign` out now proves the case the test is about: an Active item filed in this workflow's phase from a project on another workflow.

No regression: lines 111-129 are unchanged.

**c:\Users\natha\Dev\KanbanApp\server\tests\routes\items.status.test.ts, lines 22-24:** the change is to the file's header comment only. No import, helper or assertion in that range changed, so there is nothing to judge.

### Code Reviewer, batch 3 Part B, on the diff from tree `6f28221570e50f36a067f0a7305d17852e6a53e4` (HEAD) to `b36336643c0bc55eb654d76f5f58a3d75689ff9e`, the client test files, `scripts/e2e-run/args.test.mts` and `tests/`

Reviewed the diff from tree 6f28221570e50f36a067f0a7305d17852e6a53e4 to b36336643c0bc55eb654d76f5f58a3d75689ff9e. The brief carried no reasons for the change.

**Fix**

1. `c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragScenario.ts`, the comment the diff rewrites above the single-band helper (about line 193). Rule: `.claude/guides/comment-truth.md`, the comment must be true and readable.
   - The new text reads "A release in a list's writes its status alone". A word is missing, and the sentence does not parse. It likely means "in a list's band" or "in a status list's band".
   - The same sentence then says "in an empty column's, a workphase-only move", which has the same gap.
   - Fix: reword to something like "A release in a status list writes its status alone, `{ status: 'done' }` or `{ status: 'backlog' }` with no workphase (DRAG-3.26, DRAG-3.27); in an empty column it is a workphase-only move." 
   - The claims themselves are right. `dragBands.ts::reservationFor` gives a status list a single band, and the case IDs exist in the test-plan catalog.

**Consider**

2. `c:\Users\natha\Dev\KanbanApp\scripts\e2e-run\args.test.mts`, line 7. Rule: `.claude/guides/comment-truth.md`, a test title must not promise what its test doesn't check.
   - The new title is "hands every argument after smoke to Playwright, a grep apart". The test asserts only that `--headed` and a spec path pass through. It sets no grep apart and asserts nothing about one.
   - The grep refusal is the next-but-four test, "refuses a grep in either mode…".
   - The title is true of `args.mts::parseArgs`, but the phrase is cryptic and the test doesn't check it.
   - Options: revert to the old title, or write "hands every argument after smoke to Playwright (a grep is refused, below)", or drop the clause.

**Checked, no finding**

- **Client comments and titles:**
  - `dragRegions.test.ts` (the `cardListAt` comment) and `dragRequest.test.ts` (the `toRequest` comment) match `dragRegions.ts::cardListAt` and `dragRequest.ts::toRequest`.
  - `dragFixtures.ts`: "three origin shapes" matches `freeOrigin`, `statusOrigin` and `stubOrigin`.
  - `StatusColumn.test.tsx`, `UnsortedBucket.test.tsx`, `itemListOps.test.ts` and `useBoardLoad.test.ts`: the reworded titles match their assertions.
  - `itemListOps.test.ts`: the removed local `placements` helper is still defined at module scope (line 26).
  - `useBoardLoad.test.ts`: "the board's own rows" matches `useBoardLoad.ts`, which reads each column's sub-row workphases plus `unsorted.uncovered`.
- **Tests:**
  - `itemStatusActive.spec.ts`: §4.6 exists in the wiki, and STAT-6.8 covers it.
  - `seed.ts::seedUnknownWorkphaseItem` and `itemStatusSetup.ts`: both comments match their code and the wiki.
  - `boards-layer.spec.ts` now uses `reorderColumns`, which exists in `seed.ts`. The `API` import is no longer used anywhere in that file.
  - `drag-5-stub-detach.spec.ts`: the skip comments are accurate. `drag-stub-column-drops.spec.ts` runs the top, middle and bottom variants for both the merged and expanded cases and asserts `status: 'active'`. The imports the diff removed (`settleOnTopBand`, `settleOnBottomBand`) were only used by the deleted code.
  - `drag-backlog-list.spec.ts`: "leaves the item at the position it holds, or last when it holds none" matches wiki item-positioning §6 and §7.4.

Tree ids reviewed: 6f28221570e50f36a067f0a7305d17852e6a53e4 to b36336643c0bc55eb654d76f5f58a3d75689ff9e.

*QA Engineer's disposition:* both taken. The comment now reads "A release in a status list writes its status alone … in an empty column it is a workphase-only move", and the title "hands every argument after smoke to Playwright, except a grep, which is refused below".

## Amendments

- **2026-12-03:** written by the Architect from the planning session. The audit's Fix Now findings #2 to #4 were ruled in Story 1's Triage. Nathan approved the plan the same day and took the rest (#1, #5 to #16, #18, #19, #22, #25 and #26).
