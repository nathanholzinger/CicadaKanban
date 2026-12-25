# Coverage review: Epic 4 close

## Tree

- **Tree judged:** `90f13354c61f850249dce2670c1dd1c002ed4e4f`. That's commit `ced081be` (tree `5db19d07`) plus the untracked `docs/audits/epic-4-scopes/`, which holds no test or catalog file.
- **Range:** tree `5a259110cef4af834b7921d44478a29a8269c1fe` → `90f13354c61f850249dce2670c1dd1c002ed4e4f`. Story 5.1's coverage review (`docs/archive/coverage-review-story-5-1.md`) stands for the range before `5a259110`.
- **Inputs read:**
  - the plan `docs/planning/epic-4-stories/epic-4-audit.md`: its Scope (the Amendments entry "2026-12-24 — How the batches run (Orchestrator)", "The coverage review"), and its Review log (Batch 1, "#### Review log");
  - the roadmap's "### The close";
  - the test-plan pass's "Cases added" and "Cases revised";
  - the coverage report `tests/output/qae-e4a-cr-catalog.md`;
  - the green-run record: full Playwright 816 passed, 0 failed, 0 flaky, 20 skipped (`tests/output/qae-e4a-cr-full.json`); client Vitest 1,327 passed; server Vitest 1,711 passed;
  - the range's diffs, in `C:\Users\natha\AppData\Local\Temp\claude\s\379388446928\scratchpad\`: `cr-diff-files.txt`, `cr-diff-tests.patch` and `cr-diff-catalog.patch`.
- **The brief was in form.** It gave no reason for any test change and argued for no verdict. It handed over no held-off cases, no corrections after a red run, and no Vitest changes listed by the Coder.
- **Reading order:** each case's Given, When and Then first, then the wiki sections its Rule cites, then the tests, then the helpers under `tests/` and the Vitest fixtures.
  - I read no app source.
  - For DRAG-4.23's carriers I relied on the catalog README's approved internal categories, and read no module header.

## Coverage Mapping

Every verdict below names the case, the clause, and the test's file and title.

### The Scope's cases

**TC-6.23 — Proves the case. Open → Automated.** This review dissected the test: it's new in the range.

Test: `tests/api/itemPlacement.spec.ts`, "TC-6.23: a write that keeps a Free item's position reindexes nothing, though the next append would cross the magnitude threshold". It runs once per kind in `KINDS`: the first write is always a move, and the other three run as edits in one pass and as moves in the other.

- **Given, asserted before the When:**
  - A, X, Y and B are read through `fetchItem`: each Free, in the project, saved as Workflow, with the status, workphase and position the case gives (X Active in Todo, Y Backlog with no workphase).
  - `positionsIn` asserts with `toEqual` that WF lists exactly those four.
  - **"Where the next append would cross the magnitude threshold"** is confirmed through the app only at the end. A create naming no placement must answer 201 with `reindexed` naming all four ids.
  - I accept this order. Running the append first would spend the Given. After every write the test asserts that every reached position equals the start's, so the closing append runs on the start's positions. The scope's count is also unchanged: Y, saved as Quick at the end, is still a Free Active item of WF, which wiki item-positioning §5 counts in the scope.
  - The threshold is never pinned as a number in an assertion. `max(1000, 4 + 100)` appears only in a comment.
- **When, each naming no placement, in the case's order:**
  1. a move naming only `workphaseId: Doing` for X;
  2. only `status: backlog` for X;
  3. only `status: active` for Y, with the answer matched on `workphaseId: todo.id` ("filing it in Todo");
  4. only `trackingMode: quick` for Y, with the answer matched on `workphaseId: null` ("clearing its workphase").
- **Then:**
  - **"The written item's position is as it was before the write": proved.** The answer is matched on `position: before[id]`, with `before` read through `everyItemPosition` just before the write. The full-map comparison afterwards also covers the written item.
  - **"No other item's position changes": proved.** `everyItemPosition` is compared before and after each write with `toEqual`. It reads every item `readApiState` reaches (every workflow's items, every board's, and their children) through `GET /items/:id`.
    - That includes the reset seed's items and, in the second pass, the first pass's workflow.
    - The items it can't reach are Free items with no workflow, no project, or a Done status. Wiki item-positioning §2.1 and §6 give those no position.
  - **"The answer discloses no reindex: `reindexed` is absent or empty": proved.** `if ('reindexed' in answer) expect(answer.reindexed, step).toEqual([])` accepts the field absent or `[]`, and nothing else.
  - **"A write that drops a position is TC-6.19's"** is a pointer. It needs no assertion here.
- **Expected values** are the case's own Given values, or the "as before" reads. Nothing is computed by the test or read back from what it set.
- **Rule:** wiki item-positioning §2.1's closing paragraph, §5.1, and wiki positioning §6 settle every clause. No rule gap, and no case gap.
- **Cost:** a Playwright API test with no UI, clock or gesture, about 2 s. Keep. No signal.

**ATT-1.16 — Test gap. Stays Open.** Its Then changed in the range: Y and the forced-stop clause were added, and the Rule now cites wiki board-drag-interaction §10. Wiki item-attachment §12 and board-drag-interaction §10 settle every clause, so there's no rule gap.
- **No test carries ATT-1.16.**
- **The closest test, uncatalogued:** `tests/ui/attached-children.spec.ts`, "unchecking "Show attached children by default" collapses cards on the next load". It asserts one cell of the case's table: with the setting turned off, a list the user hasn't set is drawn collapsed at the next load, and its badge expands it.
- **It asserts none of the rest:**
  - C's and E's explicit choices after the moves to another column and to another sub-row;
  - the column editor's reload;
  - the reload that stops Y's drag (the clause the range added);
  - U's state before the next load;
  - the Off → on row;
  - the page reload starting every list from the setting.
- **Its routing** to Drag Automation Hardening, the entry "ATT-1.16, a Card's list keeping the user's choice: its automation, deferred", stands.
- **The plan's Triage TP2** already holds the change that entry needs (naming the forced stop).

**TREE-1.14 — Test gap. Stays Open.** The deferred Coder work in Drag Automation Hardening's "Batch 4g — deferred Coder work" is still undone at this tree: no surface carrier exists, and neither carrier changed in the range. Both carriers are internal, and their mapping is recorded as approved in that entry.
- **Asserted by `client/src/components/sidebar/useProjectDragReorder.test.ts`**, "TREE-1.14: a project added to the dragged subtree after pickup is drawn there, out of the held branch, and the next pickup carries it", in both the edit and the create variant:
  - once the answer lands mid-drag, Y is drawn under X, and the drag continues with the pickup's branch, Y no part of it;
  - at the next pickup, Y is in X's branch and hidden, resting on X's own row is its own gap (`slot()` `[null, 'B']`), and that release writes nothing.
- **Also in that file:** "TREE-1.14, TREE-1.15: holds the carried branch, and the height the cap reads, for the whole drag" asserts the branch is held across a response.
- **Asserted by `client/src/App.pendingMove.test.tsx`**, "TREE-1.14: a move refused after an earlier edit landed leaves that edit" › "returns X to its top-level place with Y still its child, each at its saved position", in the edit variant only:
  - the client sends `moveProject('X', { parentId: 'Y' })` once;
  - it draws `X -Y B` after a mocked rejection.
- **Not asserted:**
  - Y as a placement candidate during the drag;
  - the gap after Y, tabbed one level deeper, offering the X-under-Y state in the ghost;
  - the server refusing the move with a 400 (the rejection is mocked);
  - X's and Y's saved parents and positions read from the server after the refusal (the test's expected tree is its own `fetchProjects` mock);
  - the create variant's refused release leaving the create in place.

**TREE-9.4 — Test gap. Stays Open.** The deferred Coder work is still undone at this tree: `client/src/components/sidebar/useProjectCollection.test.ts` didn't change in the range.
- **Asserted by "$name, answered after P is deleted, brings back no row"**, for the rename and move of P, the edit and move of C, and the create of N:
  - no deleted row returns, and no row is under P or C;
  - Q keeps `parentId: null`, position 2 and its name;
  - the old answer sends no write.
- **Contradicts the Then in two scenarios:** "a move of the unrelated X under P" and "a move of the unrelated X under C".
  - The server saved X into P's subtree before the delete, so the delete removed it.
  - `deleteP`'s mocked reread returns `['Q', 'X']`, and the test expects `['Q', 'X']`.
  - The Then says "Reading the projects still finds neither P nor the descendants the delete removed". So these two scenarios assert the wrong expected value, and they observe a value the test set itself.
- **"several such answers land %s: none brings a row back"** asserts only the id list. It doesn't assert Q's name and position, or that no write is sent, after each answer.
- **No real project read** checks that the deleted subtree is absent.
- "opens no collapsed parent for the answer of a project created under a deleted one" asserts an outcome beyond this Then's words, which doesn't contradict it.

**DRAG-4.23 — Test gap. Stays Open.** Neither carrier changed in the range. Rule: wiki board-drag-interaction §6.1, "A ghost alone in its list names no card, so there is nothing to zoom into from there."
- **`client/src/components/workflow/dragCollision.test.ts`**, "DRAG-4.23: alone in its list: nothing to anchor to": `dropAnchorFor` returns `null` when the list holds only the ghost. So no relation is named, and no side highlight can show. This is the approved category "which anchor a placement names".
- **`client/src/components/workflow/popSession.test.ts`**, "DRAG-4.23: nothing named (alone in the list, or hovering nothing): no candidate at all": with no named relation, `step` at time 0 leaves `hover` `null`. This is the approved category of a drag clock's logic.
- **Not asserted:** "for well past the full zoom-in hold … no dwell starts, no cue appears, and nothing zooms in".
  - The clock test samples time 0 only.
  - No step at or past dwell plus cue asserts `hover` still `null` and `contextKey` unchanged.
- **The fix** is the one Drag Automation Hardening already holds ("DRAG-4.23 — slice 3", and its row in the cost table): steps past the configured hold, in the existing pure clock family.

### Cases the catalog diff touched by status writes alone

The range's catalog diff carries the status and Automation-line writes for the 27 cases Story 5.1's coverage review proved at `5a259110`. Their Thens didn't change. Each is **Automated**, a settled status the range left standing. Their tests changed after `5a259110` only by the changes sorted below, none of which drops or weakens a clause.
- **DRAG-3.51, DRAG-3.52, DRAG-3.53, DRAG-3.54, DRAG-5.26, DRAG-5.27 and DRAG-6.44** (`tests/ui/drag-quick-card.spec.ts`).
- **DRAG-6.39 to DRAG-6.43** (`tests/ui/card-checkbox-writes.spec.ts`).
- **ATT-1.28 and ATT-14.1 to ATT-14.7** (`tests/ui/card-checkbox.spec.ts`, unchanged).
- **ATT-10.16** (`tests/ui/quick-item-create.spec.ts`, unchanged).
- **STAT-2.6 to STAT-2.9, STAT-3.20 and STAT-11.9**: `tests/api/itemTracking.spec.ts` and `tests/api/itemTrackingChanges.spec.ts` are unchanged. Their server route carriers in `server/tests/routes/items.tracking.test.ts` are unchanged too, though they use `server/tests/fixtures.ts` (see below).

The catalog diff's other changes are suite retitles (ATT-1, STAT-3) and INDEX descriptions. They touch no Then.

### The range's test changes, sorted by their diffs

**Dissected:**
- **`tests/api/itemPlacement.spec.ts`:** the new TC-6.23 test (above).
- **`client/src/components/workflow/useBoardDnd.test.ts`:** DRAG-4.41 was added to two titles in the Backlog variant of "useBoardDnd: the row a drag names in $list when only the carried copy changes". DRAG-4.41 is Automated, and its Automation line already names this file, an existing internal pointer.
  - **"DRAG-4.41: names the neighbor the line now names, and holds the zoom clock on that Card":** with the cursor fixed in the Backlog list, the zoom candidate is the named Card's Descendants region (P, after). It becomes Q's (before) once the carried copy grows. That's part of the Then's "whichever card the cursor is over", and of its "resets … as in any column".
  - **"DRAG-4.41: keeps the clock running when the name did not change":** the same relation keeps the same hover, part of "the resets as in any column".
  - Both assert what their titles claim and contradict nothing. They're partial carriers.
  - DRAG-4.41 stays Automated: `tests/ui/drag-backlog-list.spec.ts` and `popSession.test.ts` carry the rest, settled.

**Status as it was: setup, a Given read added, an equivalent helper, or a comment:**
- **`client/src/components/StubRows.test.tsx`**, "takes no input on the dragged row, the ghost, which is drawn read-only": a click on the ghost's box now asserts `onItemCheck` isn't called. The test carries no case ID (see Uncatalogued Tests).
- **`client/src/test/boardDndHarness.ts`** (`overBoardState`): the hook now reads the board's own list readers. Its only user, `useBoardDnd.writes.test.ts`, carries DRAG-6.44 as an unmapped internal stamp (Story 5.1's review), and DRAG-6.44 is proved by `tests/ui/drag-quick-card.spec.ts`. No status depends on it.
- **`client/src/lib/effectiveStatus.test.ts`:** a comment only.
- **`server/tests/fixtures.ts`:**
  - `createWorkflowItemWithNoWorkphase` and `createWorkflowItemIn` now spread `overrides` before `trackingMode: 'workflow'`. No caller passes `trackingMode`, so every caller reaches the same state: BCU-1.14, BCU-4.9 (`server/tests/routes/boards.test.ts`), ATT-5.19 (`items.crossProject.test.ts`), STAT-2.4 and STAT-3.19 (`items.tracking.test.ts`).
  - Each fixture now also asserts the state its header names.
  - The file's header is a comment.
- **`server/tests/lib/deepSeed.test.ts`, `columnRanges.test.ts`, `partitionActiveItems.test.ts` and the three contract snapshots:** they follow the dropped `is_terminal` column. One assertion, on the flag, was removed from `deepSeed.test.ts`. None carries a case ID, and no case or wiki section names the flag.
- **`server/tests/routes/items.test.ts`:** title wording only, with no ID ("returns 400 when no workphaseId, parentId, isAttached, status, trackingMode or placement is given").
- **`tests/helpers/boardDragSurface.ts`** (`seedDetachBoard`): it now also reads X's own status `backlog` in the Given. That closes Story 5.1's Test Quality Concern 2 on DRAG-5.24. The rest of its diff is comments.
- **`tests/helpers/checkboxSurface.ts`** (`expectDrawnDone`): it now counts only the row's own title's `data-done`, not a nested Stub row's, and polls.
  - Its callers: `expectDoneLook`, which first asserts each row is drawn once, visible and holds no other item's row, so both readings agree; `expectCopies`, on the carried item's ghost and carried copy; and `tests/ui/drag-7-modal-checkbox.spec.ts`:109, on B's title.
  - Each clause these feed (DRAG-3.44 to DRAG-3.46, DRAG-3.53, DRAG-3.54, DRAG-7.36 to DRAG-7.38, ATT-1.24, ATT-1.26, ATT-1.27 and the ATT-13 cases in `stub-checkbox.spec.ts`) is about the row's own look. The new reading asserts exactly that, so no clause is weakened.
  - A row that isn't drawn still reads plain, as before. Every caller asserts the row drawn first.
- **`tests/helpers/requestHarness.ts`:** `movesOf` moved here from `card-checkbox-writes.spec.ts` and `stub-checkbox-writes.spec.ts`, with the same body. The header is a comment.
- **`tests/ui/drag-quick-card.spec.ts`:**
  - `seedQuickCardBoard` now also reads R1's position 4 in the Given;
  - DRAG-5.26's title wording changed outside its ID, for the variant that lands saved as Workflow;
  - the other changes are comments.
- **`tests/ui/card-checkbox-writes.spec.ts` and `tests/ui/stub-checkbox-writes.spec.ts`:** imports and a comment.

### The survey

I read the settled tests in the footprint for the questions below:
- the other tests in `tests/api/itemPlacement.spec.ts` (TC-2.56, TC-2.57, TC-2.58, TC-3.6);
- the TREE-1.15 tests beside TREE-1.14's;
- the DRAG-4.22, DRAG-4.41 and DRAG-4.42 clock tests beside DRAG-4.23's;
- the DRAG-4.41 carriers.

The findings are under Duplication and Test Quality Concerns.

## Coverage Report Findings

- **The report flags nothing:** no lost coverage, no Manual case a running test carries, no stale Automation line, no case with two statuses, no field it can't read.
- **The Reconciler's writes from this review:**
  - TC-6.23 → `Automated`, on its own line and in its suite's summary table (`docs/test-plans/item-positioning/part-6-active-done-split.md`);
  - its Automation line: `tests/api/itemPlacement.spec.ts`.
- **Carried over, outside the report's checks:** STAT-10.1 is `Planned`, and the map lists a running carrier, `server/tests/routes/items.status.test.ts` "STAT-10.1: filing an item in a notifying workphase raises one, and a change of status raises none". Story 5.1's review noted it too. `Planned` is the Test Planner's status, so it's for the Planner, with no write from this review.

## Stamps to Add

None. TC-6.23's test carries its ID, and no test found here proves a case it doesn't carry.

## Review Log Answers

- **TC-6.23, test gap "no other item's position changes" (dissection at `f58a32017e930a7655555f7f5e0b0de57aec9855`):** resolved. `everyItemPosition` compares every reached item before and after each write. The confirming pass at `4f7b7e10c3db28d0576879c848f1cc8125ea4516` closed it, and this review's dissection agrees. The test hasn't changed since `4f7b7e10`.
- **TC-6.23, test gap "`reindexed` is absent or empty":** resolved by `if ('reindexed' in answer) expect(answer.reindexed, step).toEqual([])`. The confirming pass closed it, and this review agrees.
- **The confirming pass's note on `everyItemPosition`'s reach:** no coverage effect. The items it can't reach hold no position (above).
- **The Code Reviewer's Fix and Consider:** resolved by its own confirming pass. They aren't coverage verdicts.
- **Declined mappings:** none recorded.

No verdict in the Review log is still open.

## Proposed Internal Mappings (need approval)

None new.
- DRAG-4.23's two carriers fall in the catalog README's approved categories: a drag clock's logic in the pop state machine (`popSession.test.ts`), and which anchor a placement names (`dragCollision.test.ts`). The case stays Open for the clause above, not for want of approval.
- TREE-1.14's and TREE-9.4's internal mappings are recorded as approved in Drag Automation Hardening's "Batch 4g — deferred Coder work". They don't yet cover their cases.

## Proposed Manual (need approval)

None.

## Proposed Reopenings (need approval)

None.

## Gaps

All four are test gaps, routed to Drag Automation Hardening, which already holds each one.

1. **ATT-1.16:** no test carries it.
   - Missing: C's and E's explicit choices through a move to another column and to another sub-row; the column editor's reload; the reload that stops Y's drag; U's state before the next load; the Off → on row; and the page reload.
   - `tests/ui/attached-children.spec.ts` "unchecking "Show attached children by default" collapses cards on the next load" asserts only U's On → off cell at the next load. Hardening could extend it, or stamp it as a partial carrier.
2. **TREE-1.14:** missing:
   - Y as a placement candidate mid-drag;
   - the ghost offering X under Y at the gap after Y, one level deeper;
   - the server's 400;
   - the saved parents and positions read from the server after the refusal;
   - the create variant's refused release.

   The deferred Coder dependency is still undone.
3. **TREE-9.4:**
   - The X-into-P and X-into-C scenarios expect X to survive the delete, against the Then.
   - The several-answer test checks neither Q nor the absence of writes after each answer.
   - No real project read is made.

   The deferred fixture correction is still undone.
4. **DRAG-4.23:** the sustained hold past the full zoom-in hold, with no dwell, no cue and no zoom, is unasserted.

There are no case gaps and no rule gaps in the range.

## Duplication

Report only, no judgment. Each overlap below looks intended.
- **TC-6.23's four writes overlap** TC-2.24 (a workphase-only move keeps the position), TC-6.18 (Backlog ↔ Active keeps it) and TC-2.59 (`server/tests/routes/items.tracking.test.ts` "TC-2.59: a change of tracking keeps the item's position, and reindexes nothing"). TC-6.23 adds the threshold condition and the full-scope comparison.
- **`server/tests/routes/items.test.ts`, "returns 400 when no workphaseId, parentId, isAttached, status, trackingMode or placement is given",** tests the refusal TC-2.58 states. TC-2.58 is already Automated by `server/tests/routes/items.placement.test.ts` and `tests/api/itemPlacement.spec.ts`. Not dissected: its change in the range is title wording. A stamp would change no status.
- **`client/src/components/StubRows.test.tsx`, "takes no input on the dragged row, the ghost, which is drawn read-only",** checks at component level the rule DRAG-3.53 and DRAG-3.54 state, "neither copy's box takes input" (wiki board-drag-interaction §5a). `tests/ui/drag-quick-card.spec.ts` proves it through `expectBoxTakesNoInput`.
- **DRAG-4.41 now has five internal carriers** in `useBoardDnd.test.ts` and `popSession.test.ts`, beside `tests/ui/drag-backlog-list.spec.ts`.

## Test Quality Concerns

These go to the Triage, leaning defer.
1. **TREE-9.4's X scenarios** (`client/src/components/sidebar/useProjectCollection.test.ts`, "$name, answered after P is deleted, brings back no row", the two X rows) assert the value the test's own mock returns, and that value contradicts the Then. Not counted as covering the case, so it's listed under Gaps. The home is the existing hardening entry.
2. **TREE-1.14's App test** (`client/src/App.pendingMove.test.tsx`) observes the saved positions through its own `fetchProjects` mock. It proves that the client draws the reread tree, not what the server saved. Not counted, so under Gaps.
3. **DRAG-4.23's clock test title** says "alone in the list, or hovering nothing". It feeds a `null` named relation into a list with cards. The aloneness is `dragCollision.test.ts`'s half, so the two tests prove the case only together, and only at time 0.
4. **The green-run record:** "DRAG-7.16: a modal kept inside the window at the bottom edge reads the ghost afresh from the cursor" (`tests/ui/drag-7-modal-hold.spec.ts`) failed once in the first full run on this tree, then passed in seven later runs (five alone, once in its file, once in the full run). Its file didn't change in the range. This is a note, not a verdict: no diagnosis, and no coverage effect. Home: Drag Automation Hardening, if Nathan wants it watched.
5. **Story 5.1's concern 2 on DRAG-5.24 is resolved in this range:** `seedDetachBoard` now reads X's own status Backlog.

## Uncatalogued Tests

**Gate-only, with no case expected:**
- `server/tests/lib/deepSeed.test.ts`, `columnRanges.test.ts` and `partitionActiveItems.test.ts`: their range changes follow the dropped workphase flag;
- the contract snapshots `server/tests/contracts/__snapshots__/apiProjects.test.ts.snap`, `apiWorkflows.test.ts.snap` and `apiWorkphases.test.ts.snap`;
- the `scripts/check/*.test.mts` changes.

**Tests of a rule the catalog already holds, carrying no ID:**
- `tests/ui/attached-children.spec.ts`, "unchecking "Show attached children by default" collapses cards on the next load": part of ATT-1.16 (Gaps);
- `server/tests/routes/items.test.ts`, "returns 400 when no workphaseId, parentId, isAttached, status, trackingMode or placement is given": TC-2.58's;
- `client/src/components/StubRows.test.tsx`, "takes no input on the dragged row, the ghost, which is drawn read-only": DRAG-3.53's and DRAG-3.54's clause, at component level.

## Candidate New Cases

None. Each uncatalogued test above matches a rule a case already states, or none.

## Totals

The coverage report's totals, with this review's one status change applied: TC-6.23, P2, Open → Automated.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|---:|---:|---:|---:|---:|---:|
| P0 | 217 | 11 | 0 | 0 | 0 | 228 |
| P1 | 341 | 19 | 6 | 2 | 0 | 368 |
| P2 | 103 (+1) | 4 (−1) | 5 | 1 | 0 | 113 |
| **Total** | **661** | **34** | **11** | **3** | **0** | **709** |

- **Newly Automated:** TC-6.23.
- **Scope cases that stay Open:** ATT-1.16 (P1), TREE-1.14 (P0), TREE-9.4 (P0) and DRAG-4.23 (P1), each with the clauses under Gaps.
- **No change:** Manual and Planned. Nothing was reopened.
