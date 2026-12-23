# Coverage review: Epic 4 Story 5 (Free Quick Items)

## Tree

- **Tree judged:** `7cc2d3d1`. That is commit `0166d12f` plus three uncommitted doc edits: `docs/planning/epic-4-stories/story-5-free-quick-items.md`, `docs/test-plans/item-status/stat-3-status-field-and-writes.md` and `docs/wiki/item-status/README.md`.
- **Range:** `400651f9` → `7cc2d3d1`.
- **Green run, taken as given:**
  - Full `npm run test:e2e` on tree `3558cd4d` (commit 0166d12f, clean): exit 0, 763 passed, 20 skipped, 0 failed, 0 flaky, `tests/output/qa-s5-close-full.json`.
  - Vitest for server, client and scripts passed in `npm run check` on `7cc2d3d1`.
- **Inputs:**
  - The plan's Scope and Review log.
  - The coverage report at `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\close-catalog-report.md`.
  - The range diffs: `close-diff-tests.patch`, `close-diff-catalog.patch` and `close-diff-files.txt` in that same scratchpad folder.
- **Method:** for each case I read the Then first, then the cited wiki sections (item-status §2.1–§4.7 and §7.1, plus the item-attachment, positioning, boards and drag sections the cases cite), then the tests, then their helpers. I read no app source. The one exception: I checked the contract compatibility snapshot (`server/tests/contracts/__snapshots__/apiCompatibility.test.ts.snap`), which is a test fixture.
- **The brief** carried no reasons for changed tests, and argued for no verdict.

## Coverage Mapping

Every verdict below is **Proves the case**. "Automation" lists only surface files: `tests/api/`, `tests/ui/` and `server/tests/routes/`. A route file is listed where it carries the ID and asserts the same clauses.

### Tracking field and create (`tests/api/itemTracking.spec.ts`)

- **STAT-2.2:** test "STAT-2.2: …" asserts that a create naming no Tracking saves `workflow`. Automation: `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`.
- **STAT-2.3:** test "STAT-2.3: …" asserts the saved choice is kept as written, for both `quick` and `workflow`. Same Automation.
- **STAT-3.10, 3.11, 3.13, 3.14, 3.15, 3.17:** each test with that ID in this file asserts its Then's outcome:
  - the answer's `trackingMode`;
  - the refusal's 400;
  - the unchanged rows, read back.

  The route file's STAT-3.13 test also pins the exact message "trackingMode must be one of quick or workflow", which is allowed. Same Automation for all six.
- **STAT-3.12:** "STAT-3.12: every answer that returns an item carries its saved trackingMode wherever it carries its status" asserts `status` and `trackingMode` on:
  - the create, edit and move answers;
  - `GET /items/:id` for X and for C, X's nested `children` included;
  - the board's items and `GET /workflows/:id/items`.

  The nested-children clause rests on the contract saying that only item detail nests children (Review Log Answers). Same Automation.
- **STAT-3.18:** proved by the two files together. Neither is enough alone:
  - The Playwright test checks the error only as `expect.any(String)`.
  - `readApiState` can't see a create with no project or in P0.
  - `server/tests/routes/items.tracking.test.ts` "STAT-3.18: …" asserts the error matches `/no workflow with a workphase/` and that the whole items table is unchanged.

  Automation: both files.
- **STAT-3.19:** "STAT-3.19: …" in `tests/api/itemTracking.spec.ts` asserts the Then alone. Automation: `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`. The case line still says Planned; see Coverage Report Findings.

### Tracking changes on edit and move (`tests/api/itemTrackingChanges.spec.ts`)

- **STAT-2.4:** asserts a later edit or move that names no Tracking keeps the saved choice. Automation: this file and `server/tests/routes/items.tracking.test.ts`.
- **STAT-4.10, STAT-6.9, STAT-6.10, STAT-6.11:** asserted through both the edit and the move. Same Automation.
- **STAT-9.7, 9.8, 9.9:** same Automation.
- **STAT-11.1–11.5:** asserted through both the edit and the move, with the workphase each answer files the item in or clears. Same Automation.
- **TC-2.59:** asserts the position scope and the position after a Tracking change. Same Automation.
- **ATT-9.23, ATT-9.24:** assert the workphase refusal or acceptance under each Tracking. Automation: this file and `server/tests/routes/items.workphase.test.ts`.

### Status, writes and placement

- **STAT-2.5:** `tests/api/itemStatus.spec.ts` "STAT-2.5: …" asserts the default for a Task and a Story. Automation: `tests/api/itemStatus.spec.ts`.
- **STAT-3.9:** `tests/api/itemStatusWrites.spec.ts` "STAT-3.9: …" asserts S Quick, the `trackingMode` field, and an 'assignment' entry as the only activity entry. Automation: `tests/api/itemStatusWrites.spec.ts` and `server/tests/routes/items.status.test.ts` ("STAT-3.9, STAT-3.6: …").
- **TC-2.58:** `tests/api/itemPlacement.spec.ts` "TC-2.58: …". Automation: that file and `server/tests/routes/items.placement.test.ts`.

### Reparenting (`tests/api/itemReparenting.spec.ts`)

- **TC-7.21:** two tests. The entering test, and the leaving test unskipped in this range, assert the third clause together. Automation: `tests/api/itemReparenting.spec.ts`.
- **ATT-5.16, ATT-5.19:** Automation: this file and `server/tests/routes/items.crossProject.test.ts`.
- **TC-7.26:** asserted through move and edit, into the project's own workflow and on a tie. Automation: this file and `server/tests/routes/projects.test.ts`.
- **TC-7.27:** same Automation as TC-7.26.

### Detaching (ATT-7.9, whose Then changed in range)

The detach answers assert every clause:
- `server/tests/routes/items.hierarchy.test.ts`:
  - "ATT-1.18, ATT-1.23, ATT-7.1, ATT-7.9, ATT-9.17, TC-2.39, TC-7.13: detaches with placement…": Active, with an anchor, takes 10.5.
  - "ATT-7.9, ATT-1.18: a detached Done child takes no position".
  - "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow takes no position, whatever its status": unskipped, loops Backlog, Active and Done.
- `server/tests/routes/items.positioning.test.ts`:
  - "ATT-7.9, TC-2.19: detaching reassigns a fresh position scoped to the workflow": Backlog appends at 3.
  - "ATT-7.9, TC-6.14: detaching a Done child clears its position…".

Automation: both server files.

### Boards and Unsorted

- **BCU-5.15, BCU-5.16:** `tests/api/boards.spec.ts`. Automation: that file and `server/tests/routes/boards.test.ts`.

### The board UI (`tests/ui/quick-items-board.spec.ts`)

- **STAT-1.6:** the workphase is pinned through the checked test route. `server/tests/routes/testHelpers.test.ts` proves that route writes what it says. Automation: this file and `server/tests/routes/items.tracking.test.ts`.
- **BCU-1.13, BCU-1.14, BCU-4.9:** Automation: this file and `server/tests/routes/boards.test.ts`.
- **BCU-5.17, TC-4.6, ATT-10.13, ATT-10.14:** Automation: this file only.

### The item Sheet (`tests/ui/item-sheet-tracking.spec.ts`)

- **ATT-10.15, STAT-11.6, STAT-11.7, STAT-11.8:** Automation: this file only.

### Dragging a Quick card (`tests/ui/drag-quick-card.spec.ts`)

- **DRAG-3.47:** merged and expanded.
- **DRAG-3.48:** four tests.
- **DRAG-3.49:** four tests.
- **DRAG-3.50:** Backlog and Done.
- **DRAG-5.25:** two tests. Both run over 4 s, and Nathan kept them as they are.
- **BCU-5.18:** two tests.

`expectOneMove` (`tests/helpers/requestHarness.ts`) asserts exactly one PATCH to the item's move path, with exactly the expected body. Automation for all six cases: this file only.

### Not proved: STAT-3.16

Its one carrier is `server/tests/routes/items.tracking.test.ts`, through `callMcpTool`. Nathan ruled it deferred to the MCP Hardening story, and the route test isn't counted. It stays **Open**. That story's Scope must list STAT-3.16. MCP coverage is not a gap here.

### Settled cases touched by the range (stay Automated)

- **STAT-2.1:** `tests/api/itemStatus.spec.ts` only swapped helpers (`seedHoldingItem`/`holdingsOf`).
- **STAT-3.6:** `tests/api/itemStatusWrites.spec.ts` changed only a title.
- **TC-2.41:** gains the changed ATT-7.9 test above as a partial carrier, and stays proved on its settled carrier in `server/tests/routes/items.positioning.test.ts`.
- **TREE-10.1:** the setup in `server/tests/routes/workflows.test.ts` now builds W3 from the quick template. The Then is still asserted, and the outcome guards that W3 has workphases.
- **TREE-10.2, TREE-9.2, BCU-1.6, BCU-1.12, TC-7.20, BCU-5.8, BCU-5.9:** only their Givens changed or gained pointer sentences. Their tests are unchanged in range, and the green suite shows their workflows have workphases. Surveyed, no verdict change.

## Coverage Report Findings

- **Two statuses for STAT-3.19:** the table says Open and the case line says Planned. This is for the **Test Planner**: the Planner set that case line, so the Reconciler can't fix it. The Planner should set the line to Open. The Reconciler then writes Automated in both places from this review.
- **Lost coverage, Manual carried, stale lines, fields not read:** none reported, and I found none.

## Stamps to Add

None. Every test I judged as proving a case already starts its title with that case's ID.

## Review Log Answers

- **Every gap from the four passes while tests were written is closed:** trees `9f0a3a24`, `36532b72`, `7315821b`, `d1433970` and `19a2048d`. No regression found.
- **STAT-3.12, nested children ("can't tell" earlier):** resolved on the brief's report that only ItemDetail nests children. The test asserts `children` on `GET /items/:id`. The compatibility corpus snapshot shows `children` on item answers, such as "item detail includes children activity workflow and depths". The clause holds.
- **ATT-10.13, desk ruling (field left out or null, both follow):** the tests match the ruling.
- **DRAG-3.48:** the aim correction stays accepted. The cost verdicts for DRAG-3.48 and DRAG-3.49 stay **Keep**.
- **The earlier `unsortedGroup` note:** closed. The helper matches the heading only.

### The three Story 4 deferrals

**1. `server/tests/routes/items.test.ts:527-532`, "returns 400 when moving to a non-existent workphaseId": short.**
- The project comes from `createProject` and has no workflow. So the 400 can come from ATT-9.22's no-workflow refusal and doesn't single out the unknown id.
- The create test at line 173, "returns 400 for a non-existent workphaseId rather than an opaque FK 500", has the same flaw.
- The rule itself is proved by settled ATT-9.12 in `server/tests/routes/items.workphase.test.ts`. That test runs `expectEveryWriteRefusesWorkphase('no-such-workphase')` in a project with a workflow and checks the message `/workphaseId does not reference an existing workphase/`.
- **Goes to Triage.** Lean: delete both as redundant with ATT-9.12. Otherwise, set each in a project with a workflow and assert the message.

**2. DRAG-6.36, `tests/ui/stub-checkbox-writes.spec.ts:109`: proves the case, not short.**
- The test is "DRAG-6.36: a second click before the answer sends a second write, and with the answers ${order} S ends unchecked", in both orders.
- The Then's claim is negative: S is never drawn checked. A frame without S's row draws nothing checked. A late answer to write 1 would draw the present row checked, and `checked`/`done` = 0 catches that.
- `seen > 0` proves the recorder found the row at all.
- DRAG-3.46 needs `seen === frames` because its claim is positive. DRAG-6.36's isn't.
- No Triage.

**3. `client/src/lib/hierarchy.test.ts:258`, "TREE-4.12: does not change the nodes or the moves it is given, and skips a node that is gone": not short, but half the test is outside the case.**
- **The first half belongs to TREE-4.12.** It asserts that `withMoveApplied`/`sortedChildrenByParent` leave the given nodes and moves unchanged. That bears on the Then's "the client's position values stay A = 10, B = 20, X = 30 and X1 = 7; no tree used for display substitutes … client-computed positions". The test at :180, "TREE-4.12: changes the moved node's parent and nothing else: no position moves", asserts the same clause more directly.
- **The second half is in no Then.** It asserts that a move for a node that's gone changes nothing, and draws the children without it. TREE-4.12 has no gone node.
- TREE-4.12 stays Automated on its carriers.
- **For Triage, as test hygiene:** split the gone-node assertions into their own test with no ID, as the neighbouring "reads an anchor that is not there as none" test already is. The test with the ID would then keep the non-mutation half.

## Proposed Internal Mappings

None. Each Scope case that an internal test carries is wholly proved by a surface test, and an internal test is never mapped beside one.

These internal tests carry Scope IDs without approval. They are not mapped, and no Automation line should name them:
- `client/src/components/BoardColumn.test.tsx`: ATT-10.13, ATT-10.14.
- `client/src/components/ItemDetailPanel.test.tsx`: ATT-10.15, STAT-11.6, 11.7, 11.8.
- `client/src/components/UnsortedBucket.test.tsx`: BCU-5.17.
- `client/src/components/workflow/itemListOps.test.ts`: BCU-1.13, TC-4.6.
- `client/src/components/workflow/useItemManagement.test.ts`: ATT-10.13, STAT-11.6.
- `client/src/components/workflow/placement.test.ts`: DRAG-3.47–3.50, DRAG-5.25, BCU-5.18. This one may fall in the approved category for client request rules whose only surface is a drag, but the surface tests make a mapping unnecessary.

Nathan decides whether these IDs stay on these tests.

## Proposed Manual

None.

## Proposed Reopenings

None.

## Gaps

- **Test gaps:** none in Scope.
- **Case gap, for the Test Planner:** the STAT-3.19 case line (Coverage Report Findings).
- **Deferred:** STAT-3.16, to the MCP Hardening story, by Nathan's ruling.
- **Triage, from the Story 4 deferrals:**
  - `server/tests/routes/items.test.ts:527` and `:173` are short.
  - Split `client/src/lib/hierarchy.test.ts:258`.

## Duplication

These route tests repeat their Playwright tests' clauses on purpose, and add exact error messages and whole-table reads:
- `server/tests/routes/items.tracking.test.ts`: STAT-1.6, STAT-2.2–2.4, STAT-3.10–3.19, STAT-4.10, STAT-6.9–6.11, STAT-9.7–9.9, STAT-11.1–11.5, TC-2.59.
- `server/tests/routes/boards.test.ts`: BCU-1.13, 1.14, 4.9, 5.15, 5.16.
- `server/tests/routes/items.crossProject.test.ts`: ATT-5.16, 5.19.
- `server/tests/routes/items.workphase.test.ts`: ATT-9.23, 9.24.
- `server/tests/routes/projects.test.ts`: TC-7.26, 7.27.
- `server/tests/routes/items.placement.test.ts`: TC-2.58.
- `server/tests/routes/items.status.test.ts`: "STAT-3.9, STAT-3.6: …".

Only STAT-3.18 needs both files. The client internal tests in Proposed Internal Mappings also duplicate surface proof. Nothing here needs action unless Nathan wants to trim.

## Test Quality Concerns

- `server/tests/routes/items.test.ts:527` and `:173` assert a refusal that a different rule can produce (deferral 1).
- `client/src/lib/hierarchy.test.ts:258` has an ID in its title that covers only half its assertions (deferral 3).
- The ATT-7.9 tests observe through the write answers, not a read-back. The Then is about the written state the answer reports, so that's enough. A note only, not a gap.

## Uncatalogued Tests

- **One candidate:** `server/tests/routes/items.tracking.test.ts`, "a Free Active item made Workflow as it arrives in a workflow is filed in the first workphase". See Candidate New Cases.
- **The rest guard coverage or implementation, and need no case:**
  - Implementation and migration: `partitionActiveItems.test.ts`, `statusMigration.test.ts`.
  - Contract tests: the conversion-edge, `mcpTools`, parse-parity and route-discovery contract tests, and their snapshots.
  - Test routes: `server/tests/routes/testHelpers.test.ts`.
  - Client tests with no ID: client `tracking.test.ts`, the `itemListOps` and `itemWriteReconciliation` tests, and the new `useBoardLoad.test.ts` test.

## Candidate New Cases

- **For the Test Planner:** a Free Active item, made Workflow as it moves into a project that uses a workflow, is filed in that workflow's first workphase. The rule is in the wiki (item-status §4.7 with item-attachment §9). The route test above asserts it, and no case states it. Lean: defer to a later story, unless the Planner finds an existing Then that should state it.

## Totals

With this review's statuses applied: 56 Scope cases become Automated. That is 55 from Open, plus STAT-3.19 from Planned once its case line is fixed. STAT-3.16 stays Open.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|---|---|---|---|---|---|
| P0 | 209 (+21) | 11 (−21) | 0 | 0 | 0 | 220 |
| P1 | 326 (+28) | 19 (−27) | 6 | 2 (−1) | 0 | 353 |
| P2 | 101 (+7) | 4 (−7) | 5 | 1 | 0 | 111 |
| **Total** | **636** | **34** | **11** | **3** | **0** | **684** |

The before figures are the coverage report's: 580 Automated, 89 Open, 11 Manual, 4 Planned. The 3 Planned left are STAT-10.1, STAT-10.3 and ATT-1.10.

## Follow-up

- **STAT-3.19 written Automated.**
  - **What settled it:** the Test Planner set the case line from Planned to Open, as Coverage Report Findings asked, so the table and the case line agreed again. The verdict is this review's Coverage Mapping entry for STAT-3.19, judged on tree `7cc2d3d1`: it proves the Then alone.
  - **Status:** Open to Automated, in the table row and on the case's Status line in `docs/test-plans/item-status/stat-3-status-field-and-writes.md`.
  - **Automation test line:** `tests/api/itemTracking.spec.ts`, `server/tests/routes/items.tracking.test.ts`, the two files the verdict names. Both carry a test titled "STAT-3.19: …".
- **Case gap closed:** the STAT-3.19 case-line gap under Gaps is settled.
- **Coverage report after the write:** Lost coverage, Manual cases a running test carries, Stale Automation lines, Two statuses for one case and Catalog fields not read are all none. Totals: 636 Automated, 34 Open, 11 Manual, 3 Planned and 0 Pending PO, of 684, matching the Totals above. `check:docs`: 667 files checked, 0 hits.
- **The Story 4 deferrals, as they stand now** (checked against the close plan, `docs/planning/epic-4-stories/story-5-close.md`, and the tests):
  - **Deferral 1:** closed. The close's 7.2 deleted the two workphase-refusal tests in `server/tests/routes/items.test.ts`, the create and the move. Neither carried an ID, and ATT-9.12 carries the rule. The file no longer has either test.
  - **Deferral 2 (DRAG-6.36):** nothing to do, as the review found.
  - **Deferral 3 (TREE-4.12):** closed. The close's 7.1 split the test. `client/src/lib/hierarchy.test.ts:263` is now "TREE-4.12: does not change the nodes or the moves it is given", and the gone-node assertions are `hierarchy.test.ts:245`, "skips a move of a node that is not there", with no ID.
- **Still open:** STAT-3.16, deferred to the MCP Hardening story by Nathan's ruling.
