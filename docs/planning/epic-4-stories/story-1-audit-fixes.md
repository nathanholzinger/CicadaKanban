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
| `server/src/lib/attachedChild.ts` (new), `itemHierarchy.ts`, `effectiveStatus.ts`, `itemPositionScope.ts`, `workflowItems.ts`, `itemFacts.ts`, `routes/boards.ts`, `routes/items.ts` | 4 | the three shared rules |
| `server/src/lib/itemWriteRecords.ts`, `itemCreate.ts` (new), `itemHierarchy.ts`, root `AGENTS.md` | 5 | the split |
| `server/src/lib/boardContents.ts` (new), `routes/boards.ts`, `columnRanges.ts`, `columnRanges.test.ts` | 6 | the read model |
| `client/src/components/workflow/itemListOps.ts`, `placement.ts`, `dragRequest.test.ts`, `BoardView.tsx`, `BoardColumn.tsx`, `StatusColumn.tsx`, `boardBadges.tsx` | 7 | membership, #21, the builder, the constants |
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

- **Root `AGENTS.md` (Architect):** after batch 5, the hierarchy-primitive guardrail's reference to `itemHierarchy.ts::resolveCreate` points at `itemCreate.ts`. The Architect writes it with batch 5.
- **Story 1's plan (Architect):** its Living-docs handoff still says `workflows.test.ts` uses `addTemplatePhase`. When batch 2 deletes the helper, that line gets a note.
- **Done (Architect, 2026-12-03), #43:** root `AGENTS.md` splits the fused `labels` / `item_labels` and `chat_threads` / `chat_messages` rows and lists `e2e-run` and `report-catalog` under `scripts/`. `.claude/guides/testing-strategy.md` lists `STAT` among the areas, and its `Server lib` row names the migrations.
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

## Amendments

- **2026-12-03:** written by the Architect from the planning session. The audit's Fix Now findings #2 to #4 were ruled in Story 1's Triage. Nathan approved the plan the same day and took the rest (#1, #5 to #16, #18, #19, #22, #25 and #26).
