# Coverage Review: Epic 4 Story 4, Stub Checkboxes

## Tree

I judged tree `165f5531f05f658c164391c39ce3856e9165144c`. That is the working tree over HEAD `2bf1522c`, with the PO's and the Test Planner's uncommitted close passes in it. It is the green run's tree.
- I have no shell, so I read the files as they stand in `c:\Users\natha\Dev\KanbanApp` and take them to be that tree, as the brief says.
- I take the green run as given: full suite exit 0, 690 passed, 21 skipped, 0 failed, 0 flaky. `npm run check` exit 0.
- The brief gave facts and no reasons. It quotes Nathan's Triage ruling on the forced-stop cases as a ruling, not as an argument for a verdict.
- I read no app source. For the workflow modules I read only `client/src/components/workflow/AGENTS.md`.

What I read, in order:
- **Cases:** ATT-13 (all), ATT-1.25, DRAG-3.44–3.46, DRAG-4.19, DRAG-4.40, DRAG-5.20, DRAG-6.15–6.28 and DRAG-6.35–6.38, DRAG-7.37 and DRAG-7.38.
- **Wiki:**
  - item-attachment §12;
  - item-status §4.6, §5, §6 and §7.1;
  - board-drag-interaction §5a, §9 and §10.
- **Tests:**
  - `tests/ui/stub-checkbox.spec.ts`
  - `tests/ui/stub-checkbox-writes.spec.ts`
  - `tests/ui/drag-7-modal-checkbox.spec.ts`
  - `tests/ui/stub-done-look.spec.ts`
  - `tests/ui/drag-descendants-placement.spec.ts` (B13)
  - `tests/ui/drag-forced-stop.spec.ts` (DRAG-6.22, 6.25–6.27)
  - `client/src/components/workflow/useForcedStop.test.ts`
  - the Vitest range diff, and `itemWriteReconciliation.test.ts`'s ATT-1.25 test
- **Helpers:** `tests/helpers/boardDragSurface.ts`, `stopRun.ts`, `forcedStopCause.ts`, `requestHarness.ts`, `dragGesture.ts`, `boardLocators.ts` and `overflowTree.ts`.

## Coverage Mapping

### Dissected: new tests, and tests whose diff touches an assertion, a Given or an expected value

**ATT-1.25: Automated (was Open). Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-1.25: C set Done and back by its box draws C1 and C2 by it once each answer lands, with no reload".
- **Given:** P is Active in Todo, and C, C1 and C2 have own statuses active, backlog and done. This is asserted through the API, then C1 plain and C2 done by `expectDoneLook`.
- **"once C's answer lands, C1 and C2 are drawn as done":** `checkAndAnswer` waits for the answer and the pending mark to clear, then `expectDoneLook` reads C, C1 and C2.
- **"C1 plain again, C2 still done":** asserted the same way after the second answer.
- **"no board reload between the write and that moment":** `watchBoardLoads` runs from before the first click, and `settledLoads` reads `[]` after both answers.
- **"Neither write changes C1 or C2 on the server":** both stored rows equal the reads taken before the writes.
- **Automation line:** `tests/ui/stub-checkbox.spec.ts` only.

**The Vitest carrier, which the plan asks a verdict on.** Test: `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.25: a parent's status write shows on its Stubs when its answer lands, with no reload". It covers part of the Then:
- what `effectiveStatusReader` gives C, C1 and C2 after each of C's folded check answers;
- that C1's and C2's client rows are unchanged.

It doesn't assert:
- the rows as drawn;
- the Given on a board;
- the server's rows;
- the no-reload clause, which a pure fold can't observe.

It is internal and not approved, so it doesn't count. It isn't proposed either: `docs/test-plans/README.md` says "No internal test is mapped beside a surface test that covers the whole case", and the surface test above covers the whole case. The Reconciler should not count it toward ATT-1.25's status or put it on the Automation line.

**ATT-13.1: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.1: every Stub row has a box, checked when it reads Done, and a Backlog row and an Active one are drawn the same".
- **"every Stub row in a Card's list has a box":** every `[data-item-id]` row in A's, K's and D's lists has exactly one checkbox.
- **"U, S2, K2, D1, D1a, D2 and D3 checked, beside the done look":** asserted by `expectChecks` with `CHECKED_BOX` or `LOCKED_BOX`, done look true.
- **"S, T, S1, S1a, K1 and K3 unchecked, no done look":** `PLAIN_BOX`, done look false.
- **"a row that reads Backlog and one that reads Active are drawn the same, box and text":** `drawnAs` compares K1 with K3, S1a with S1, and K1 with S. It reads each box's checked and disabled states and the title's computed color, decoration and opacity.
- **Given:** all 16 own statuses, the Cards' columns and each list's painted order are asserted in `openCheckboxBoard` before anything is read.
- The test also asserts that D's boxes are disabled. That is a state, not a look, and agrees with §12. It doesn't pull ATT-13.9 in.

**ATT-13.2: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.2: under Active A, a click checks S and T to done, and a second unchecks them to active".
- **S's first click:** `status` and `effectiveStatus` are `done`, and the box is checked with the done look.
- **S's second click:** own status is `active`, A's status as asserted in the Given. The box is unchecked with no done look.
- **T:** goes `backlog`→`done`→`active`. The Given asserts T's backlog.
- **"No click changes another item's stored status":** the own statuses of A, S1, S1a, S2 and U are checked after each of the four clicks.

**ATT-13.3: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.3: under Backlog K, unchecking K2 and K3 sets their own status to backlog, and K stays in Backlog".
- **K2:** goes to `backlog`, unchecked with no done look, and `drawnAs` equals K1's and K3's.
- **K3:** `active`→`done`→`backlog`.
- **K:** stays in the Backlog column with stored status `backlog`.

**ATT-13.4: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.4: checking and unchecking T leaves it where it is, and no row on the board moves".
- After each click:
  - A's painted list reads S, S1, S1a, S2, T, U;
  - T is checked with the done look, then plain;
  - T's `parentId`, `isAttached`, `position`, `positionScope` and `workphaseId` equal the stored place. The Given asserts `attached-siblings` and a null workphase.
- Todo's order is unchanged.
- Every other item's painted box, A's included, is within 1 px of where it was.

**ATT-13.5: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.5: a check sets S’s completedAt and an uncheck clears it, each with an activity entry, and S’s descendants are untouched".
- **Given:** `completedAt` is null.
- **The check:** `completedAt` lies between the click and the answer, with ±50 ms skew. Exactly one new entry matches `/active.*done/`.
- **The uncheck:** `completedAt` is null, and exactly one more entry matches `/done.*active/`.
- **S1, S1a and S2:** `status`, `completedAt`, `updatedAt` and `activity` are unchanged.
- The regex pins the wording's order, which the Then leaves open. That's allowed.

**ATT-13.6: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.6: checking S checks S1, S1a and S2 so their boxes can’t be changed, until S is unchecked".
- **After S's check:** S1, S1a and S2 are checked, done and disabled.
- **The click on each locked box:**
  - `clickLockedBoxes` makes a real forced click and reads the Sheet closed after each one, which covers "opens no Sheet".
  - `settledWrites` reads `[]`, which covers "sends no write".
  - `expectChecks` afterwards shows each box still checked, which covers "leaves the box checked".
- **After S's uncheck:** S1 and S1a are plain, S2 is checked, and all three are enabled.
- **S1's click:** sets `done`.

**ATT-13.7: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.7: under Done D every box is checked and can’t be changed, until D is dropped Active in a workphase column".
- **Given:** D1, D1a, D2 and D3 are locked.
- **The clicks:** they send no write and open no Sheet (`clickLockedBoxes`). The stored statuses of D and all four Stubs are unchanged, and each box is still checked with the done look.
- **The drop:** D is dropped in In Progress's middle band and ends `active` with that workphase.
- **After the drop:** D3 is `CHECKED_BOX`, and D1, D1a and D2 are `PLAIN_BOX`, all enabled. D2's click sets `done`.

**ATT-13.8: Automated. Proves the case.**
- Test: `tests/ui/stub-checkbox.spec.ts`, "ATT-13.8: a press on S’s box starts no drag and a click opens no Sheet, where the rest of S’s row does both".
- **The press on the box, while held:** `expectPressStartsNoDrag` (`pickUp`, then `PAST_ACTIVATION`, then two frames) shows no drag machine and no carried copy, so no drag of S or of A. Still while held:
  - the painted order is unchanged;
  - Todo's order is unchanged;
  - every row's painted box is within 1 px.
- **The click on the box:** after its answer, `expectSheetClosed` shows no Sheet, and S's stored status is `done`.
- **The row press:** it moves the same distance from its own pickup point, and starts S's drag at `descendantsRegionKey(A)`, with a Stub-form copy holding S's box.
- **The row click:** opens S's Sheet, and A's heading is absent.
- The Then says "well past the distance that starts a drag anywhere else". The test proves its distance is enough by contrast: the same press on the row starts a drag. So no tunable value is pinned.

**DRAG-3.44: stays Automated. Proves the case; dissected because its tests changed.**
- Tests in `tests/ui/stub-done-look.spec.ts`:
  - the S/T loop, "DRAG-3.44, DRAG-3.45: S, own status active, carried out of Done Card P's section, through the Done list and Board into Active Card A's section, …", and the same for T;
  - "DRAG-3.44, DRAG-3.45: V, own status active, carried out of Active Card A's section into Done Card P's, …".
- Each stop runs the full `expectCopies` through `expectCopyBoxes`, which checks the overlay form, the ghost drawn once in its scope, the ghost's form and height, and both copies' done looks:
  - P's section: stub, done;
  - the Done list: shortCard, not done;
  - S in A's section: stub, not done;
  - T in A's section: stub, done;
  - V in A's section: not done;
  - V from the zoom into P: done.
- **Given:** asserted in `seedCarriedStubs`.
- **Cost:** Keep, as Nathan ruled.

**DRAG-3.45: Automated (was Open). Proves the case.**
- Tests in `tests/ui/stub-done-look.spec.ts`: the three merged tests above, and "DRAG-3.45: V's box clicked, and V picked up and carried within A's section before that write's answer lands, has both copies draw a checked box and the done look from the pickup".
- **S at pickup:** both boxes locked. In the Done list, shortCards with no box. After the zoom into A, plain and enabled.
- **T in A:** both boxes checked and enabled.
- **V:** plain and enabled in A, locked from the zoom into P.
- **Second Given:**
  - The click is answered while held, and V is pending.
  - From the pickup, and again after moving along V's row with the drag still at A's Descendants layer, both copies are Stub rows with the done look and checked, enabled boxes.
- **"drawn alike":** each copy's box is asserted against the same expected state.

**DRAG-3.46: Automated (was Open). Proves the case.**
- Test: `tests/ui/stub-done-look.spec.ts`, "DRAG-3.46: F released on the Done column and, before that answer lands, picked up again and zoomed into Active Card A’s section, has both copies drawn as done from the zoom, and is drawn as done in A’s section from the release and after both answers land".
- **Given:** asserted.
- **The drop:** writes `{status: done}` with its answer held, and F is pending in the Done list.
- **After the re-drag's zoom into A:** both copies are Stub rows drawn as done.
- **From just before the release:** `recordRowFrames(page, f.id, a.id)` gives `seen === frames` and `done === frames` through the stale drop answer and the re-drag's answer.
- **On the server:** F is attached to A with status `done`.
- **Cost:** Keep, as ruled.

**DRAG-6.35: Automated (was Open). Proves the case, with the reading Nathan has already ruled on.**
- Test: `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.35: a click on S’s box is drawn from the click, before the request reaches the server, and S keeps its place".
- **Given:** asserted (`expectGiven`).
- **While the request is held before the server** (`holdNextDeferredWrite`), with the stored status still `active`:
  - S is checked with the done look;
  - S1 is locked with the done look;
  - the order reads S, S1, T;
  - S carries `data-pending`.
- **After the answer:** the mark clears, and the boxes, looks and order are the same.
- **"before the request leaves the client":** the test reads this as "before it reaches the server". No surface read can do better, and Nathan ruled no change (2026-12-20).

**DRAG-6.36: Automated (was Open). Proves the case.**
- Tests: `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.36: a second click before the answer sends a second write, and with the answers in the order sent S ends unchecked" and "… with the answers write 2’s first S ends unchecked".
- **"two writes are sent, in that order":** the bodies are `[{status: done}, {status: active}]`, each saved (200) before the next click.
- **"from the second click unchecked and plain":** asserted.
- **"answers in either order":** one test per order.
- **"never drawn checked from write 2's answer on":** the recorder starts before write 2's answer is let through, and reads `checked: 0, done: 0`.
- **The end state:** S is plain, its stored status is `active`, and there are exactly 2 writes.

**DRAG-6.37: Automated (was Open). Proves the case.**
- Test: `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.37: a refused check with no drag running resyncs the board silently, and keeps nothing from the preview".
- **"resyncs from the server":** the board read is awaited after the refusal lands.
- **"nothing from the preview is kept":** S is plain, S1 is `PLAIN_BOX` (enabled), and the stored status is `active`.
- **"No banner, no flash":** none is drawn now, and `recordStopCue`, installed before load, recorded none ever added or flashed.

**DRAG-6.38: Automated (was Open). Proves the case.**
- Tests: `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.38: a refused check that lands during an item drag stops it, with the failed write’s banner" and "… during a column drag …".
- **Given:** the drag is live before the refusal lands. For an item drag, `dragMachine` and `dragOverlay` are each counted 1 inside `landStop`'s callback. For a column drag, `dragReviewTowardFirst` polls Review at slot 1.
- **The cause is the check:** `holdForcedStopCause(page, 'failed-item-drop')` holds the next item move. `expectOneMove(writes, S, {status: 'done'})` shows that move was S's check.
- **"ends at once, no copy or ghost":** `expectDragOver`, over "Loading board…" and on the reloaded board.
- **The banner:** reads `WRITE_FAILED_SENTENCE` at both moments, and was added once.
- **Item drag:**
  - X is in In Progress on screen and on the server;
  - X is the only `data-stop-flash` row;
  - nothing is written for X, before or after `mouse.up`.
- **Column drag:**
  - the column order equals the order before the drag;
  - no reorder is sent, then or after `mouse.up`;
  - no flash, now or ever.

**DRAG-7.37: Automated (was Open). Proves the case.**
- Test: `tests/ui/drag-7-modal-checkbox.spec.ts`, "DRAG-7.37: the modal’s rows carry each Stub’s box, and a click on one leaves the modal as it is".
- **Given:** P Active, R done, the rest active, all through the API. The modal is opened by a click.
- **The rows' boxes:**
  - there are 8 checkboxes, one per row;
  - R, R1, R1a and R2 are checked, and R1, R1a and R2 are disabled;
  - A, Q, T and B are unchecked.
- **R's overflow row in P's section:** has no checkbox.
- **B's click:**
  - B's stored status is `done`;
  - B is `CHECKED_BOX` with the done look in the modal, and checked with the done look in P's section;
  - no Sheet opens;
  - the modal's painted box and `modalState` (rows, titles, indents, scroll) are unchanged.
- **R1's click:** no write, no Sheet, and the modal is the same.
- **The press on T's box:** while held, no drag machine and no copy.
- **Corrections after red runs** (two Givens' setup, and the release point): these touch setup and gesture only. Every clause still holds.

**DRAG-7.38: Automated (was Open). Proves the case.**
- Tests: `tests/ui/drag-7-modal-checkbox.spec.ts`, "DRAG-7.38: with the modal open, the modal closes once a reload draws P as a Stub of Z" and "DRAG-7.38: with R1’s Sheet open above the modal, the modal closes once a reload draws P as a Stub of Z".
- **After the reload:**
  - P is a Stub row in Z's Card;
  - P's Card is gone;
  - the modal is gone.
- **The Sheet variant:**
  - R1's heading is visible above the modal before the reload;
  - the modal is gone while the Sheet is still open;
  - the Sheet's Close button returns to the board, with no modal.
- **"Closing either writes nothing":** the only write is B's refused check.
- **The open Triage note stands:** the tests can't tell this close from one the refused check's resync might cause by itself. It's deferred to Drag Automation Hardening as a DRAG-7.23 variant. The Then holds as written.

**DRAG-4.40: stays Automated. Proves the case; dissected because the B13 diff touches its assertions.**
- Tests: `tests/ui/drag-descendants-placement.spec.ts`, the 12 variants `DRAG-4.40[, DRAG-5.20]: B13 <free|foreign-stub> from <above|below> follows the cursor to <first|middle|deep>`. One of them is titled "DRAG-4.19, DRAG-4.40, DRAG-5.20: B13 foreign-stub from above follows the cursor to first".
- **Given "ghost starting as P's last child":** `awaitProjection(page, '4:0:true')` straight after the zoom.
- **"follows within P's whole box":**
  - `expectUnderPointer` at S1's centre and at S2's centre;
  - an assertion that the two points lie more than the copy's height apart;
  - `expectWithin(dragOverlay, itemRow(P))` at the final aim.
- **"rows shuffle":** checked with `paintedItemIds`.
- **"corresponding depth":** checked with `placementShown`.
- **The three releases:** each makes one move with the expected body, and the saved parent, attachment, null workphase and position or children are checked.
- **"lands exactly where the ghost showed":** asserted.
- **"neither stays in the last gap nor at the first row":** asserted.
- **"from above or from below":** checked with the drop line's side before the zoom.
- **"X absent from the origin list, origin gap closes":**
  - X is absent from the list;
  - the gaps between Cards are even within 1 px;
  - the space above the first Card is less than half a plain Card's height.
- **"Stub of another Card… one write, no workphase":** the six foreign-stub variants.
- **The range's changes:**
  - `expectFollowing`'s 4 px ±2 px became under-pointer at two points;
  - the tolerance went from 0.01 to 1 px;
  - two checks were added.
  - Every clause still holds, and the Then states no more precision than this.
- **Cost:** the diagnostics are gone, and the per-frame history stays. The remaining Simplify (cutting foreign-stub from below) was declined once the case question was settled. Those three are unnamed variants: allowed, and never a gap.

**DRAG-4.19 and DRAG-5.20: stay Automated.**
- B13 proves the clauses it carries:
  - DRAG-4.19's side-before hold, in the foreign-stub/above/first variant;
  - DRAG-5.20's placement after the zoom, its one write, and attached with no workphase.
- B13 only gained assertions.
- Their other clauses rest on tests the range didn't change, which are settled:
  - DRAG-4.19's: `tests/ui/drag-zoom-cues.spec.ts`;
  - DRAG-5.20's: `tests/ui/drag-5-stub-detach.spec.ts`.

### The six DRAG-6 cases whose Thens changed (the fourth resync)

**DRAG-6.22: Open (was Automated). Test gap, routed to Drag Automation Hardening ("Epic 4 Story 4" section), per Nathan's Triage ruling.**
- **Proved for the check:** "a refused Stub checkbox write… resyncs the board with no drag running → no banner, no flash". `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.37: a refused check with no drag running resyncs the board silently, and keeps nothing from the preview", asserts it. It doesn't carry DRAG-6.22's ID.
- **Not asserted for the check:** "including when the preceding drag has already been released or cancelled".
- For the other three causes, `tests/ui/drag-forced-stop.spec.ts`, "DRAG-6.22: ${cause} that resyncs the board with no drag running, after a drag was ${ending}, shows no banner and no flash", runs both endings for each cause. In the cancelled form, a later drag is picked up and cancelled before the held answer lands. No test clicks a box, starts and ends a drag, and then lets the refusal land.
- See the case gap under Gaps: if the Test Planner rules that the clause doesn't bind a check, DRAG-6.37's test, stamped DRAG-6.22, proves the case.

**DRAG-6.25: stays Automated. Proves the case; stamp to add.**
- **The three earlier causes:** `tests/ui/drag-forced-stop.spec.ts`, "DRAG-6.25, DRAG-6.26: ${cause} stops a column drag, which saves no reorder and moves no item". Unchanged except a helper move.
- **The refused check:** `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.38: a refused check that lands during a column drag stops it, with the failed write’s banner":
  - "ends at once": asserted with `expectDragOver`;
  - "board shows the server-saved order": the reloaded `columnNames` equal the order drawn from the server before the drag;
  - "no reorder request, the pointer's release included": `expectOneMove` on S's check alone, before and after `mouse.up`;
  - "no item moved": the only write is S's refused move, and X's workphase is unchanged.

**DRAG-6.26: stays Automated. Proves the case; stamp to add.**
- **The core for the check:** the same column test asserts that the banner shows over loading and on the reloaded board, says "Your last move didn’t save…", was added once, and that no row flashes.
- **The click, next-drag and lifetime sentences:** tested with one cause each, as at the last close: "DRAG-6.26: after a column drag is stopped, a click leaves the banner and the next drag clears it" uses failed-item-drop, and "DRAG-6.26: the banner of a stopped column drag expires…" uses stale-reindex.
- I read those sentences as describing the banner whatever its cause, so they are sampled, not variants per cause. In DRAG-6.22, by contrast, "including when…" qualifies the list of causes itself.

**DRAG-6.27: Open (was Automated). Test gap, routed to Drag Automation Hardening ("Epic 4 Story 4" section), per Nathan's Triage ruling.**
- The window is the case's core. Its first paragraph is run for each of the three earlier causes by `tests/ui/drag-forced-stop.spec.ts`, "DRAG-6.27: after ${cause}, a reload longer than the window spends none of it, and the flash ends at its length with the banner still up".
- No running test carrying DRAG-6.27 asserts, for an item drag stopped by a refused check:
  - "loading spends none of the window";
  - "full window until t0 + F";
  - "ends at t0 + F with the banner up".
- DRAG-6.38's item-drag test freezes the clock and asserts only that X flashes on the reloaded board.
- An internal option is under Proposed Internal Mappings.

**DRAG-6.15: stays Open (routed to Drag Automation Hardening before this story).**
- For the fourth resync, DRAG-6.38's item-drag test covers an item drag in a column.
- No test runs a Card's descendants-section drag or a hierarchy-modal drag stopped by a refused check.

**DRAG-6.16: stays Open (routed as before).**
- For the check cause, DRAG-6.38's item-drag test covers the banner over loading and on the reloaded board, for a column item drag.
- Not run: section and modal drags. Also "without being cleared or replaced during either transition" for the check: `cue.removed()` and `cue.changed()` aren't read.

### ATT-13.9: Manual (the Test Planner's)

ATT-13.9 is Manual by the Test Planner's judgment for a look (README, "Which tests count"), so it needs no approval. No running test carries it, and the report agrees. The Automation line is the Planner's `none — manual: …`, already written.

### Surveyed: settled tests in the footprint, whose diffs are helper moves or swaps

- **`tests/ui/drag-forced-stop.spec.ts`:**
  - `dragReviewTowardFirst`, `paintedColumnNames` and `columnNames` moved to `tests/helpers/stopRun.ts` unchanged. The selector is now the constant `BOARD_GROUPS`, the same string.
  - Its tests stay settled, except for the cases whose Thens changed, judged above. DRAG-6.18–6.21 and DRAG-6.28 stay Automated.
- **`tests/ui/drag-7-modal-sheet.spec.ts`:** the local `sheetHeading` was replaced by `boardLocators.ts::sheetHeading`, an identical locator. DRAG-7.28 and DRAG-7.32–7.35 stay Automated.
- **`tests/helpers/overflowTree.ts::placementShown`:** a parameter rename and new message text, with the same read. Its DRAG-7 callers stay settled.
- **`tests/helpers/seed.ts`:** a comment only.
- **`stub-done-look.spec.ts`'s ATT-1.24, ATT-1.26 and ATT-1.27 tests:** unchanged. `pickUpStub` now returns its start point, which is gesture only. They stay Automated.
- **Vitest:**
  - `HierarchyModalContext.test.ts`'s `storeOver` passes `NO_PLACEMENTS`; its tests carry no ID.
  - `useBoardDnd.test.ts`'s `ZERO_CLOCKS` moved unchanged.
  - Both leave their cases' statuses as they were.
- **Survey questions:** none raised. ATT-1.24's "Backlog and Active drawn alike" still holds with the box present: ATT-13.1's `drawnAs` compares the box too. DRAG-7.36's modal done look is unchanged.

## Coverage Report Findings

Every findings section reads "none" (lost coverage, Manual carried by a running test, stale Automation lines, two statuses, fields not read). No write comes from the report itself.
- B13's twelve variants run in the green run, so DRAG-4.40's only surface carrier counts again.
- The ID-to-files map shows every Scope case carried by the spec named above. ATT-1.25 is also carried by the Vitest file, which doesn't count (above).

The writes this review asks of the Reconciler:

| Case | Status | Automation line |
|---|---|---|
| ATT-13.1 to ATT-13.8 | Automated | `tests/ui/stub-checkbox.spec.ts` |
| ATT-1.25 | Automated | `tests/ui/stub-checkbox.spec.ts` |
| DRAG-3.45, DRAG-3.46 | Automated | `tests/ui/stub-done-look.spec.ts` |
| DRAG-6.35 to DRAG-6.38 | Automated | `tests/ui/stub-checkbox-writes.spec.ts` |
| DRAG-7.37, DRAG-7.38 | Automated | `tests/ui/drag-7-modal-checkbox.spec.ts` |
| DRAG-6.25 | stays Automated | add `tests/ui/stub-checkbox-writes.spec.ts` after the stamp |
| DRAG-6.26 | stays Automated | add `tests/ui/stub-checkbox-writes.spec.ts` after the stamp |
| DRAG-6.22 | Open | the Reconciler's line for an Open case |
| DRAG-6.27 | Open | the Reconciler's line for an Open case |

For DRAG-6.22 and DRAG-6.27, the clause no test asserts is the one stated above. Both are routed to Drag Automation Hardening's "Epic 4 Story 4" section.

## Stamps to Add

1. **DRAG-6.25 and DRAG-6.26**, on the column-drag iteration only of `tests/ui/stub-checkbox-writes.spec.ts`'s loop, "DRAG-6.38: a refused check that lands during a column drag stops it, with the failed write’s banner".
   - The title becomes "DRAG-6.25, DRAG-6.26, DRAG-6.38: a refused check that lands during a column drag stops it, with the failed write’s banner".
   - The title is a template over `drag`, so the prefix must be conditional. The item-drag iteration keeps "DRAG-6.38" alone.
   - Evidence: this review's "Proves the case" verdicts for DRAG-6.25 and DRAG-6.26 above.

No other stamp. Every Scope test already carries its case's ID.

## Review Log Answers

**1. Test Reviewer, B13, first pass (`dc13e8ef…`):**
- **Test gap on DRAG-4.40's Given "ghost starting as P's last child":** resolved by `awaitProjection(page, '4:0:true')`, `drag-descendants-placement.spec.ts` line 509. It was confirmed at `3bb50e4c`, and this review agrees.
- **The free-from-above origin-gap caveat:** resolved. The top-of-region check is at lines 555–564.
- **The optional distance assertion:** resolved, line 515.
- **Cost Simplify:**
  - The diagnostic cleanup is resolved.
  - The further cut of the three foreign-stub-from-below variants is declined, since the case question was settled. They stay as unnamed variants, which is no gap.
- **The DRAG-4.40 case gap:** closed. Nathan and the Test Planner settled it with no change (Results, "Triage, B13's spec").
- **The note for the Reconciler (B13 skipped):** closed. B13 runs in the green run.
- **The DRAG-5.20 and DRAG-4.19 clauses outside B13:** their tests are unchanged in the range and settled.

**2. Test Reviewer, B13 confirming pass (`3bb50e4c…`):** no regression. This review agrees.

**3. Test Reviewer, Phase 6 first pass (`d56c7ed4…`):** all 22 tests proved their cases. Its notes:
- **ATT-13.1's comment:** taken and confirmed.
- **ATT-13.2, per-click check:** taken and confirmed. It's checked by status, the case's word.
- **ATT-13.8, the row press's distance and "no row moves":** both taken and confirmed.
- **DRAG-6.35's literal moment:** Nathan ruled no change. It stands as a reading, and the case is Automated.
- **DRAG-6.36, the recorder's start:** taken and confirmed.
- **DRAG-6.38, the item drag's Given:** taken and confirmed.
- **DRAG-3.46's recorder counting every frame:** taken and confirmed.
- **DRAG-7.38's close vs. a resync's own close:** deferred to Drag Automation Hardening as a DRAG-7.23 variant (Nathan). DRAG-7.38 is proved.
- **Cost Simplify for the DRAG-3.45 carry tests:** taken ("Merge into DRAG-3.44"). Confirmed at `efc9f5cf`, with cost Keep.
- **The five corrections after red runs:** all accepted then. I re-read each in the current tree, and each still touches only setup or aim.

**4. Test Reviewer, merged DRAG-3.44 / DRAG-3.45 and confirming pass (`efc9f5cf…`):**
- The regression on ATT-13.6's and ATT-13.7's "opens no Sheet" was fixed by `boardDragSurface.ts::clickLockedBoxes`, which reads the Sheet after each forced click. It was confirmed at `742ac20c`, and this review agrees.

**5. Test Reviewer, round 2 confirming pass (`742ac20c…`):**
- No regression.
- Its remaining-window note (a Sheet opening after its own read) is not a gap. The QA Engineer left it, and I agree.

**6. Changes after `742ac20c` that no reviewer had seen:**
- `checkAndAnswer`'s optional scope (DRAG-7.37 passes the modal);
- `expectChecks` checking its expected keys first;
- `expectSheetClosed`'s class matched on its own, `/(^|\s)translate-x-full(\s|$)/`.

All three are dissected here. Each adds a check or narrows a match, and none weakens a clause.

**7. ATT-1.25's Vitest carrier** (Phase 6, "needs a verdict"): given under Coverage Mapping. It covers part of the Then. It doesn't count, and it isn't proposed, since the surface test covers the whole case.

**8. Triage, "The forced-stop cases don't run their shared details with the refused check as the cause":** answered.
- DRAG-6.25 and DRAG-6.26 are proved for the check by DRAG-6.38's column test, once stamped.
- DRAG-6.22 and DRAG-6.27 are short, so they go Open, routed to Drag Automation Hardening as ruled.
- DRAG-6.15 and DRAG-6.16 stay Open there.

The Code Reviewer and `/code-review` entries are code quality, which is out of my scope. Each carries a disposition.

## Proposed Internal Mappings (need approval)

1. **DRAG-6.27:** `client/src/components/workflow/useBoardDnd.test.ts`, describe "useBoardDnd: a Stub’s checkbox", test "stops a drag running when its refusal lands, with the failed write’s cause, before the reload".
   - **What it covers:** the part the surface tests miss. A check's refusal that lands mid-drag reports `{cause: 'write-failed', itemId: 'x'}` to `onDragStopped`, before the reload.
   - **With the approved carrier:** `useForcedStop.test.ts`'s DRAG-6.27 tests run the window on that same report:
     - "is held across the stop’s own reload, however long it takes: the clock starts when the board is drawn";
     - "is let go once it has played, while the banner stays for its own time".
   - **What neither shows:** that the check's reload reaches the window's reload start and board draw. `client/src/components/workflow/AGENTS.md` says the check sends through `sendItemMove` with the hook's own `resyncBoard`, the path a failed drop takes. I can't confirm that from tests.
   - **So:** it covers part. Approval alone wouldn't make DRAG-6.27 Automated without Nathan accepting that link. The hardening story's surface run, the CAUSES loop gaining the check, would close it whole.

ATT-1.25's Vitest test is not proposed (README: no internal mapping beside a surface test that covers the whole case).

None of the other new Vitest tests is proposed: each case they touch is proved whole at the surface.

## Proposed Manual (need approval)

None. ATT-13.9 is `Manual` by the Test Planner's judgment for a look, which needs no approval.

## Proposed Reopenings (need approval)

None.

## Gaps

1. **DRAG-6.22 (Open). Test gap, for the QA Engineer, via Drag Automation Hardening.**
   - **Clause:** "a refused Stub checkbox write… resyncs the board with no drag running, including when the preceding drag has already been released or cancelled". No test runs the check with a drag picked up after the click and released or cancelled before the refusal lands.
   - DRAG-6.37's test covers the bullet's base.
   - An internal test could cover the cancelled form: render `useBoardDnd`, click, start and cancel a drag, refuse, and expect `onDragStopped` not called.
   - **Case gap, for the Test Planner, low priority:** for a check, no drag makes the write, so "the preceding drag" reads two ways. It may mean only the drag whose write failed, which a check has none of. Or it may mean any drag ended before the resync lands, which is how the suite runs it for the other causes. If the Planner rules the first reading, DRAG-6.37's test stamped DRAG-6.22 proves the case.
2. **DRAG-6.27 (Open). Test gap, via Drag Automation Hardening.**
   - **Clause:** for an item drag stopped by a refused check, "loading spends none of the window… flash until t0 + F… ends at t0 + F with the banner up".
   - The internal option is above. A surface fix is the CAUSES loop gaining the check.
3. **DRAG-6.15 and DRAG-6.16 (Open, already routed).** For the check cause, the descendants-section and hierarchy-modal drags. For DRAG-6.16, also the banner's no-change and no-removal record.

None of these looks hard to automate, so no `Manual` proposal.

## Duplication

Reported, not judged. Each case below is proved at the surface and also touched by new internal tests that carry no ID:
- **ATT-13.1, 13.2, 13.3, 13.6 and 13.7:** `client/src/lib/effectiveStatus.test.ts`, the `stubCheckOf` tests (5).
- **ATT-13.1, 13.7 and 13.8, and DRAG-7.37's overflow row:** `client/src/components/KanbanCard.test.tsx`, "a Stub’s checkbox" (8). These are:
  - the box per render, and checked or disabled;
  - the click handler, with no Sheet;
  - a press starting no drag;
  - read-only copies and static rows;
  - none on a shortCard or the overflow row.
- **DRAG-7.37:** `client/src/components/HierarchyModal.test.tsx`, "sets what a click sets, opening no Sheet and leaving the modal as it is, and a box under a checked Stub can’t be changed".
- **DRAG-7.38:** `client/src/components/workflow/HierarchyModalContext.test.ts`, "closes at once when its Card is drawn as a Stub" (3).
- **DRAG-6.35–6.38:** `client/src/components/workflow/useBoardDnd.test.ts`, "useBoardDnd: a Stub’s checkbox" (5).
- **DRAG-3.46:** `useBoardDnd.test.ts`, "a re-drag of a Card whose drop is still in flight" (2).
- **DRAG-3.45 and DRAG-3.46 (the carried item's reads):** `client/src/components/workflow/itemListOps.test.ts`, `stubCheckReader` and the carried-status tests.
- **ATT-1.25:** the Vitest carrier in `itemWriteReconciliation.test.ts`.
- **DRAG-6.25 and DRAG-6.26 (after the stamp):** DRAG-6.38's column test beside `drag-forced-stop.spec.ts`'s CAUSES loop. They're intended to differ by cause.

## Test Quality Concerns

None that leaves a case unproved. Two minor notes, both leaning to no change:
1. `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.25: a parent’s status write shows on its Stubs when its answer lands, with no reload": the title's "with no reload" can't be observed in a pure fold. The test isn't counted, so this affects no status. Lean: leave it.
2. `tests/ui/stub-checkbox-writes.spec.ts`, "DRAG-6.38: a refused check that lands during a column drag …": "the server-saved column order" is checked against the order the board drew before the drag. `drag-forced-stop.spec.ts` checks against the known `SERVER_COLUMNS`. The order is still observed through the app, and nothing else reorders columns. Lean: leave it.

## Uncatalogued Tests

**Tests that match no standalone rule (they exist for the coverage gate). Listed, not mapped:**
- `client/src/lib/effectiveStatus.test.ts`, "has no check for a Free item, an id it does not know, or a Stub whose parent it does not know".
- `client/src/components/workflow/itemListOps.test.ts`, "reads the carried item by the parent its ghost is under, and has no box for an item drawn Free". The undefined-box assertions in it.

**Tests of a real scenario with a wiki rule but no user-reachable surface path. No candidate:**
- `client/src/components/KanbanCard.test.tsx`:
  - "takes no input on the dragged row, the ghost, which is drawn read-only";
  - "is drawn read-only in the static rows under the hierarchy modal’s backdrop, and in the carried copy’s Stub form".
  - Rule: wiki board-drag-interaction §5a, "Neither copy's box takes input". A user can't click a copy's box while dragging, nor a static row under the backdrop.
- `client/src/components/workflow/HierarchyModalContext.test.ts`, "when the Sheet’s answer attaches it" and "when a pending write previews it attached, before the answer".
  - Rule: wiki §9's example.
  - The Test Planner's Phase 2 Amendment records that the root Card's Sheet can't be reached from the modal, so DRAG-7.38 reaches the close by a reload.

**A real scenario the catalog missed:** see Candidate New Cases.

## Candidate New Cases

1. **A check on a Stub whose drop is still in flight keeps the drop's place until the answers land.**
   - Seen in `client/src/components/workflow/useBoardDnd.test.ts`, "keeps the parent and slot of the Stub’s drop still in flight, laying the status over them".
   - The rule is in the wiki: board-drag-interaction §10, "The Stub's place in the list doesn't change", with the second-write sequencing. That makes it a Test Planner gap.
   - It is reachable at the surface: drop a Stub elsewhere in its section with the answer held, then click its box.
   - For Triage, leaning to defer, to the home `.claude/guides/deferral.md` names. Drag Automation Hardening's "Epic 4 Story 4" section is the nearest.

Already routed, and not raised again: a box press let go elsewhere on its Card (a PO gap), and the DRAG-7.23 variant for a refused check in the modal (a Test Planner gap). Both are in Drag Automation Hardening.

## Totals

The coverage report's totals, with this review's statuses applied:
- 17 cases from Open to Automated: ATT-13.1–13.8, ATT-1.25, DRAG-3.45, DRAG-3.46, DRAG-6.35–6.38, DRAG-7.37 and DRAG-7.38.
- 2 cases from Automated to Open: DRAG-6.22 and DRAG-6.27, both P1.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|---:|---:|---:|---:|---:|---:|
| P0 | 188 | 12 | 0 | 0 | 0 | 200 |
| P1 | 300 | 20 | 6 | 4 | 0 | 330 |
| P2 | 94 | 3 | 5 | 1 | 0 | 103 |
| Total | 582 | 35 | 11 | 5 | 0 | 633 |

The report's totals were 567 Automated, 50 Open, 11 Manual and 5 Planned, out of 633.
