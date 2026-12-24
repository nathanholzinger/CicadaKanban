# Coverage review: Story 5.1 close

## Tree

- **Tree judged:** `5a259110cef4af834b7921d44478a29a8269c1fe`. That is commit `c559e2d2` plus uncommitted edits to `docs/planning/epic-4-stories/story-5-1-quick-cards-on-the-board.md`, `docs/test-plans/item-attachment/att-10-creating-an-item.md` and `docs/test-plans/item-status/stat-3-status-field-and-writes.md`.
- **Range:** `2da72cb1` → `5a259110`.
- **Inputs read:**
  - the plan's Scope and Review log;
  - the coverage report, `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\catalog-report.txt`;
  - the green runs: full E2E exit 0 with 815 passed, 0 failed, 0 flaky and 20 skipped (`c:\Users\natha\Dev\KanbanApp\tests\output\qa-s51-p6-full2.json`); server Vitest 1711 passed (`c:\Users\natha\Dev\KanbanApp\tests\output\qa-s51-close-vitest-server.json`); client Vitest 1327 passed (`c:\Users\natha\Dev\KanbanApp\tests\output\qa-s51-close-vitest-client.json`);
  - the diffs `close-diff-tests.patch`, `close-diff-catalog.patch` and `close-diff-files.txt`, all in the scratchpad folder above.
- **The brief was in form.** It gave no reasons for any test change and argued for no verdict.
- **Reading order:** each case's Then, Given and When first, then the wiki sections its Rule cites, then the tests, then the helpers under `tests/` and the Vitest fixtures. I read no app source.

## Coverage Mapping

Each verdict below names the case, the clause judged, and the test's file and title.

### Newly proved: Open → Automated (27 cases)

**Item status**

- **STAT-2.6:** whole Then.
  - `tests/api/itemTracking.spec.ts` "STAT-2.6: …" reads F, Q, A and B through GET, and A, which is Attached, reads Workflow.
  - `server/tests/routes/items.tracking.test.ts` "STAT-2.6: …" covers the same clauses.
- **STAT-2.7:** whole Then.
  - `tests/api/itemTracking.spec.ts` "STAT-2.7: …" asserts that P1's creates, in each of the three statuses, and PC's create save Workflow, that PE, PF, P0 and no project save Quick, and that each answers 201.
  - The server route test "STAT-2.7: …" also carries it.
- **STAT-2.8:** whole Then.
  - `tests/api/itemTracking.spec.ts` "STAT-2.8: …" asserts RA and RD save Workflow, NA and ND save Quick, and a detach keeps the choice.
  - The server route test also carries it.
- **STAT-2.9:** whole Then.
  - `tests/api/itemTracking.spec.ts` "STAT-2.9: …" deletes Todo and adds Next, then asserts X is Workflow and Z is Quick, and that moves keep the choice.
  - The server route test also carries it.
- **STAT-3.20:** whole Then.
  - `tests/api/itemTracking.spec.ts` "STAT-3.20: …" asserts every refusal is a 400 with an `error` matching /workflow/ and /workphase/. It also asserts the named items and `readApiState` are unchanged, a create naming no choice saves Quick, and N's reparent saves P1's Workflow.
  - One clause is carried by the server test alone: "no item is created" for creates in P0 and with no project. `readApiState` can't see those items. `server/tests/routes/items.tracking.test.ts` "STAT-3.20: …" (line 368) compares every item row and matches /no workflow with a workphase/.
- **STAT-11.9:** whole Then.
  - `tests/api/itemTrackingChanges.spec.ts` "STAT-11.9: …" asserts Q moves to P1 as Workflow, Active in Todo, with `placeOnBoard` column `todo`. It asserts W becomes Workflow with no workphase, and the `['invalid']` reading.
  - The server test "STAT-11.9: …" (`server/tests/routes/items.tracking.test.ts`:734) carries only the first half. Its second half asserts an arrival that names no Tracking choice, which is ATT-5.19's outcome, not this Then's.
  - The case is Automated across both. The Automation line should list both files.

**Item attachment**

- **ATT-1.28:** whole Then. `tests/ui/card-checkbox.spec.ts` "ATT-1.28: …" asserts:
  - the boxes are locked, then plain, plain and checked;
  - no reload, through `settledLoads`;
  - the Stub rows are unchanged.
- **ATT-10.16:** whole Then. `tests/ui/quick-item-create.spec.ts` "ATT-10.16: …" asserts that, with the option off and on, the item is Attached to P, with no workphase, and saved as Quick.
- **ATT-14.1 to ATT-14.7:** each whole Then, by the `tests/ui/card-checkbox.spec.ts` tests titled with each ID.
  - **ATT-14.1, 14.2:** the boxes drawn and the absent ones; `boxStates` equal; the per-Stub box count; the expanded sub-rows.
  - **ATT-14.2 (layouts):** the Unsorted Todo and Doing rows; the WE board's QE, XE, KE and DE; Next added and deleted.
  - **ATT-14.3:** the Done order Q, WD, D, then K, Q, WD, D; position null; the other items' statuses unchanged.
  - **ATT-14.4:** D Active, Quick, with no workphase, last after W, with a position above the others; K checked and unchecked to Active; the expanded section's last two rows D, K.
  - **ATT-14.5:** the `completedAt` stamp window; activity matching /active.*done/ then /done.*active/; the Stubs' status, `completedAt`, `updatedAt` and activity unchanged.
  - **ATT-14.6:** the Stubs locked; `clickLockedBoxes` writes nothing and opens no Sheet; unchecking draws plain, plain, checked; Q1's click sets done; D1 is locked while D's box is checked and enabled.
  - **ATT-14.7:** a press starts no drag and moves no rows for Q, K and D; a click opens no Sheet and sets done. The contrast is that a press on the rest of the Card starts a drag and a click opens its Sheet.

**Board drag interaction**

- **DRAG-3.51:** whole Then, by `tests/ui/drag-quick-card.spec.ts`: the five QUICK_LANDINGS tests, the four WORKFLOW_LANDINGS tests, and "a Card … saved as Workflow …".
- **DRAG-3.52:** whole Then, by the four DONE_LANDINGS tests in `tests/ui/drag-quick-card.spec.ts`. The middle-band preview is read under `releaseHeld`, and `completedAt` null through `expectLandedQuick`.
- **DRAG-3.53:** whole Then, by the merged Q/W test and the expanded Q/W test in `tests/ui/drag-quick-card.spec.ts`. W's zoom was dropped under Nathan's Simplify. The Then states only that W's shortCard copies draw no box, and the tests assert that.
- **DRAG-3.54:** whole Then, by the X and Y tests in `tests/ui/drag-quick-card.spec.ts`.
- **DRAG-5.26:** whole Then, by the five IN_PLACE tests in `tests/ui/drag-quick-card.spec.ts`. They assert placement from the drop line and no workphase, and that Y expanded in Doing becomes Workflow.
- **DRAG-5.27:** whole Then, by the in-place B test and the four SET_DOWNS tests in `tests/ui/drag-quick-card.spec.ts`. The top-band anchor P, first in A, is read in the Given.
- **DRAG-6.39 to DRAG-6.43:** each whole Then, by `tests/ui/card-checkbox-writes.spec.ts`.
  - **DRAG-6.39:** "DRAG-6.39: a click on a Card’s box is drawn from the click, before the request reaches the server, …". The Then's "before the request leaves the client" is read as "before it reaches the server", the reading accepted for DRAG-6.35.
  - **DRAG-6.40:** "DRAG-6.40: a second click on a Card’s box before the answer sends a second write, …", in both answer orders. The recorder is checked at 0 and the `inRegion` Done count at 0.
  - **DRAG-6.41:** "DRAG-6.41: a refused check of a Card’s box with no drag running resyncs the board silently, …".
  - **DRAG-6.42:** "DRAG-6.42: a refused check of a Card’s box that lands during ${drag} stops it, …", once for the item drag and once for the column drag.
  - **DRAG-6.43:** "DRAG-6.43: a click on a Card’s box while its detach is in flight keeps the detach, …".
- **DRAG-6.44:** whole Then, by `tests/ui/drag-quick-card.spec.ts` "DRAG-6.44: … B’s middle band …" and its Done and Backlog tests.

### Cases whose Then or Given changed in the range: dissected, stay Automated

- **STAT-3.19 (Then revised):** `tests/api/itemTracking.spec.ts`:493 asserts:
  - W, G and U's edits and moves are accepted, the title is saved, the other fields are unchanged and no tracking entries are added;
  - X's reparent under N is accepted in P0's workflow, with no entry;
  - Quick then Workflow is refused with a 400 whose `error` matches the Then, X equals its row before, and the notifications count is unchanged.
- **STAT-2.4 (Given setup changed):** `tests/api/itemTrackingChanges.spec.ts` "STAT-2.4: …" asserts the whole Then.
- **ATT-5.11 (Given adds "saved as Workflow"):** `tests/api/itemReparenting.spec.ts` "ATT-5.11: …" asserts the whole Then, including X and X2 saved as Workflow.

### Settled tests whose changes leave the status as it was

These diffs are setup or helper swaps, moves, renames, or reads added for a Given's new "saved as Workflow". No Then assertion was removed.

- **Settled by setup or move:** ATT-5.18 (the server row write through `setItemTracking` reaches the Given's state), ATT-5.19, BCU-1.13, 1.14, 4.9, 5.15 to 5.18, ATT-13.4, 13.8, DRAG-3.47 to 3.50, DRAG-5.25 and ATT-1.25.
- **Moved to `tests/ui/quick-item-create.spec.ts`:** ATT-10.13 and 10.14 unchanged; ATT-10.15 moved, its `addChild` equivalent.
- **Given read added:** DRAG-3.1, 3.3, 3.34, 3.45, 5.17, 5.18, 5.19 and 5.24. DRAG-5.24 has a concern, under Test Quality Concerns.
- **Client Vitest, renames and import moves only:**
  - ATT-1.24, 1.27 and DRAG-3.44 moved into `effectiveStatusReaders.test.ts`;
  - `onStubCheck` renamed `onItemCheck` in `HierarchyModal.test.tsx` and `StubRows.test.tsx`;
  - an import move in `itemWriteReconciliation.test.ts`;
  - fixture defaults in `carriedItem` and `makeDragSession`;
  - setup-only changes in `useBoardDnd.test.ts` for DRAG-4.22, 4.41, 6.22, 6.26, 1.36, 1.37, 1.5, 2.11, 2.12, 2.23, 8.1, 8.2 and 8.8.

### Thens changed, still Open: DRAG-6.15, DRAG-6.16, DRAG-6.22

Each Then now names "a checkbox write, a Stub's or a Card's". They were Open before the range and stay Open, so this is a test gap (see Gaps). No test titled with these IDs clicks a Card's box.

## Coverage Report Findings

- **The report flags nothing:** no lost coverage, no Manual case with a carrier, no stale Automation lines, no case with two statuses, no unread fields.
- **The Reconciler has Automation lines to write** for the 27 newly proved cases. Each lists its surface specs only:
  - STAT-2.6 to 2.9, 3.20 and 11.9: `server/tests/routes/items.tracking.test.ts` plus `tests/api/itemTracking.spec.ts`, or `tests/api/itemTrackingChanges.spec.ts` for STAT-11.9;
  - ATT-1.28 and ATT-14.x: `tests/ui/card-checkbox.spec.ts`;
  - ATT-10.16: `tests/ui/quick-item-create.spec.ts`;
  - DRAG-3.51 to 3.54, 5.26, 5.27 and 6.44: `tests/ui/drag-quick-card.spec.ts`;
  - DRAG-6.39 to 6.43: `tests/ui/card-checkbox-writes.spec.ts`.
- **Internal files left off those lines:** `placement.test.ts`, `effectiveStatusReaders.test.ts`, `itemListOps.test.ts` and `useBoardDnd.writes.test.ts` carry DRAG-3.51, 3.52, 3.53, 3.54, 5.26, 5.27 and 6.44 IDs but are unapproved internal tests. They stay off the lines, as DRAG-3.47 to 3.50 and DRAG-5.25 already do.
- **Pre-existing, outside this range:** STAT-10.1 is Planned and has a server carrier. The report didn't flag it and I haven't swept it. It's for the Reconciler's next pass.

## Stamps to Add

None. Every test that proves a case already starts its title with that case's ID.

## Review Log Answers

- **STAT-3.20, "Can't tell" on "no item is created":** settled. The server route test "STAT-3.20: …" compares every item row. The case is proved.
- **ATT-5.11, Given gaps:** closed. X and X2 are read as saved Workflow.
- **ATT-1.28 and DRAG-5.27, Given gaps:** closed. Both Givens are read, the latter's P first in A included.
- **STAT-3.19, Case gap:** the Test Planner reworded the Then, and the QA Engineer added the `error` match and the notifications count. Closed.
- **DRAG-3.53, W's zoom (Simplify):** done. The Then and the test agree.
- **DRAG-3.54 (Keep):** ruled keep. The case stands as proved.
- **DRAG-3.51, the popped-in variant (Keep):** stands.
- **STAT-11.9, "split the server test" (Code Reviewer's Consider):** resolved. The Playwright API test covers the whole Then, and the server test's second half is ATT-5.19's outcome. No coverage effect, so it can stay as it is.
- **DRAG-6.15, 6.16 and 6.22, the Card-write clause (Triage "From Phase 6"):** answered under Gaps.
- **DRAG-5.24, the status read:** under Test Quality Concerns.
- **The test-route premise note:** no coverage effect.
- **Declined mappings:** none recorded.

## Proposed Internal Mappings (need approval)

None. Every case the internal stamps carry is proved whole by surface tests, and no internal test is mapped beside a surface test that covers the whole case.

For Nathan, a question of form, not coverage: should the internal stamps stay in the titles? They are in `placement.test.ts` (DRAG-3.51 three times, 3.52, 5.26, 5.27), `effectiveStatusReaders.test.ts` (DRAG-3.53, 3.54, 6.44), `itemListOps.test.ts` (DRAG-6.44) and `useBoardDnd.writes.test.ts` (DRAG-6.44 three times). Their precedent, DRAG-3.47 to 3.50, keeps them.

## Proposed Manual (need approval)

None. ATT-13.9 stays Manual. Its Then now takes the Card's box, and that is no new automated carrier.

## Proposed Reopenings (need approval)

None.

## Gaps

**Test gap, for the QA Engineer: DRAG-6.15, the clause "a checkbox write, … a Card's, clicked just before this pickup, is refused … the drag ends at once … Nothing is written for X".**
- No test titled DRAG-6.15 clicks a Card's box.
- Only the item-drag run of `tests/ui/card-checkbox-writes.spec.ts` "DRAG-6.42: a refused check of a Card’s box that lands during ${drag} stops it, with the failed write’s banner" asserts that cause, and only in a column. The descendants-section and hierarchy-modal settings aren't covered for this cause.
- The case was Open before the range for its other clauses, and it stays Open.
- Option: title that item-drag run with DRAG-6.15 as a partial carrier, or leave the clause to DRAG-6.42 and close the rest in the forced-stop work.

**Test gap, for the QA Engineer: DRAG-6.16, the clause that a checkbox write, a Card's, that failed gives "Your last move didn’t save, so the board reloaded. Nothing moved." over "Loading board…" and on the reloaded board.**
- Asserted only by the DRAG-6.42 tests above, through `expectBannerSays(page, 'failed-item-drop')` before and after the reload and `cue.added()` equal to one sentence.
- No test titled DRAG-6.16 carries it, and the descendants-section and modal settings aren't covered.
- Stays Open.

**Test gap, for the QA Engineer: DRAG-6.22, the clause that a refused checkbox write, a Card's, with no drag running shows no banner and no flash.**
- Asserted only by `tests/ui/card-checkbox-writes.spec.ts` "DRAG-6.41: a refused check of a Card’s box with no drag running resyncs the board silently, …", which checks `stopBanner` at 0, `flashingRows` at 0, and `cue.added()` and `cue.flashed()` empty.
- No test titled DRAG-6.22 carries it.
- Stays Open.

There are no case gaps and no rule gaps in the range.

## Duplication

- **STAT-2.4, 2.6 to 2.9, 3.19, 3.20 and 11.9:** each is carried by both a server route test and a Playwright API test.
  - For STAT-3.20 and STAT-11.9 the two halves are complementary (above).
  - For the rest they overlap fully. Both layers are surface, so it's allowed, but it costs. Cost verdict for Nathan: keep both layers for now. The API spec reads through GET and `readApiState`, and the route test compares raw rows. Revisit at the testing-process revisit.
- **DRAG-3.51 to 3.54, 5.26, 5.27 and 6.44:** each is carried by Playwright and by the unmapped Vitest named under Proposed Internal Mappings. The Vitest runs at gate speed, so there's no cost concern, only the stamp question.
- **DRAG-6.42 and DRAG-6.41 overlap DRAG-6.15, 6.16 and 6.22's Card-write clauses** (Gaps). This is overlap by design, not waste.
- **The Card's box behaviours of ATT-14.1, 14.6 and 14.7:** `client/src/components/KanbanCard.test.tsx` "a Card’s checkbox" (seven tests, no IDs) covers them at the component level, beside `tests/ui/card-checkbox.spec.ts`. They're gate-level checks with no ID, so no mapping question arises.

## Test Quality Concerns

These are for Triage, and lean defer.

1. **ATT-10.16:** `tests/ui/quick-item-create.spec.ts` "ATT-10.16: …" goes through `addChild`, which asserts the Quick option is drawn and off.
   - That's a detail the case leaves open; the wiki item-sheet Open questions hold it.
   - The test would fail if it were ruled another way, which is a false red, not a coverage hole.
   - Lean: narrow the assertion when the question is ruled.
2. **DRAG-5.24:**
   - The `tests/ui/drag-stub-column-drops.spec.ts` tests set up through `seedDetachBoard`. That helper asserts X's `parentId`, `isAttached` and Tracking choice Workflow, but not X's own status Backlog, which the Given states.
   - The B17 test in `tests/ui/drag-5-stub-detach.spec.ts` does read it, so the case stays proved.
   - Lean: add the status read to `seedDetachBoard` in hardening.
3. **ATT-14.5:** the activity content is matched only by regex order (/active.*done/, then /done.*active/), so a reworded entry passes or fails loosely. Minor.
4. **ATT-14.7:** a note, not a gap. The contrast press runs on Q after Q has moved to Done. The Then doesn't tie the contrast to a status, so it proves the clause, but a reader may expect it before the move.

## Uncatalogued Tests

These are gate-only, with no case expected:
- `scripts/check/*.test.mts` (the check runner, about 30 tests);
- the tracking-mode tests in `testHelpers.test.ts`;
- the new `routeDiscovery` entry;
- `client/src/components/KanbanCard.test.tsx` "a Card’s checkbox" (seven tests, no ID);
- `client/src/components/workflow/useBoardDnd.writes.test.ts` "a Card’s checkbox" (six tests, no ID);
- the `cardCheckOf` tests in `client/src/lib/effectiveStatus.test.ts`;
- the `renderedTracking` tests;
- the contract snapshots.

## Candidate New Cases

None. The server STAT-11.9 test's second half asserts ATT-5.19's outcome, which is already catalogued and Automated.

## Totals

These are after the 27 cases above move from Open to Automated, by the Priority fields as read.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|---|---|---|---|---|---|
| P0 | 217 (+10) | 11 | 0 | 0 | 0 | 228 |
| P1 | 341 (+16) | 19 | 6 | 2 | 0 | 368 |
| P2 | 102 (+1) | 4 | 5 | 1 | 0 | 112 |
| **Total** | **660** | **34** | **11** | **3** | **0** | **708** |

- **P0, newly Automated (10):** STAT-2.7, STAT-3.20, ATT-14.3, ATT-14.4, DRAG-3.51, DRAG-3.52, DRAG-5.26, DRAG-5.27, DRAG-6.40, DRAG-6.41.
- **P2, newly Automated (1):** ATT-10.16.
- **P1, newly Automated (16):** the rest of the 27.
- **No change:** Manual and Planned are unchanged, and nothing was reopened.
