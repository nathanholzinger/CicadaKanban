# Code Quality Audit: Epic 4 Story 5.1 (Quick Cards on the board)

## How it ran

- **Range:** `epic-4-story-5-audited..66e37eab`, 18 commits. The base is the `epic-4-story-5-audited` tag (`28f1e275`).
  - It holds Story 5's close batches 7.1–7.4 (`c2f11aa0`, `9f94cde7`, `b684f0e9`, `614cf799`), the archive commit (`2da72cb1`), and Story 5.1 from its planning through Phase 6's test plan updates.
  - The working tree held uncommitted docs only: plans, the test plans and the coverage review. No pass reads them.
- **The split:** the script's default groups, with one change in `docs/audits/epic-4-story-5-1-scopes/config.json`. Correctness and Drift fold C2 into C1, and S1 into S1t (as S), since C2 and S1 were each five files. That makes 19 instances:
  - Correctness ×5 (C1, C1t, S, E2E, T);
  - Drift ×5 (the same);
  - Duplication ×5 (client-src, client-tests, server, E2E, T);
  - File Responsibility ×4 (client, server, E2E, T).
- **What the passes got:** 109 files, 5,075 changed lines, 62 removal sites, and 663 moved lines left out. 49 files were marked read whole, as File Responsibility's four scope files list them. The new ones include:
  - `ItemCheckbox.tsx`, `effectiveStatusReaders.ts`, `client/src/test/boardDndHarness.ts` and `useBoardDnd.writes.test.ts`;
  - the nine `scripts/check/` files;
  - `card-checkbox.spec.ts`, `card-checkbox-writes.spec.ts` and `quick-item-create.spec.ts`.
- **The range:**
  - the Card's checkbox (D1–D3), through one `ItemCheckbox` and one reader (`itemCheckReader`);
  - a drop's Tracking choice (D6, D7), on the placement and the request;
  - the drag's copies drawn as they land, box included;
  - D9's create default, server and MCP;
  - the Tracking-choice test route;
  - the checker's accepted failures (`npm run check -- --accept`);
  - the moves of Story 5's close: the status readers to `effectiveStatusReaders.ts`, the write tests and the harness, the Quick-item specs, and their tests.
- **How it was reconciled:** the passes ran cold, in four waves of about five, with each report saved as it arrived.
  - **Re-traced by hand:** #1 (the checkbox markers in `drawsInList`), #2 (`report`'s unmatched accepts) and #3 (DRAG-5.26's title), and every other Fix Now against its lines.
  - **Read at the merge:**
    - [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md): its Inbound deferrals, Triage, Open questions, Amendments and handoff;
    - [Story 5's close](story-5-close.md), whose batches are in the range and had no audit of their own;
    - for the findings that match their entries: [API Test Hardening](../planning/tech-debt-stories/hardening/api-test-hardening.md), [MCP Hardening](../planning/tech-debt-stories/hardening/mcp-hardening.md), [Drag Automation Hardening](../planning/tech-debt-stories/hardening/drag-automation-hardening.md) and [`mvp-deferrals.md`](../planning/mvp-deferrals.md).
  - **The coverage review:** [`coverage-review-story-5-1.md`](coverage-review-story-5-1.md). No finding merges into it. Its Test Quality Concerns are on other tests, and it counts DRAG-5.26 and DRAG-3.54 as proved by their Playwright tests, which the notes under Notes for other roles leave alone.
- **Inbound deferrals:** each is done. Checked against the code:
  - ATT-1.25's Card half is ATT-1.28 (`card-checkbox.spec.ts`);
  - `useBoardDnd.writes.test.ts` and `client/src/test/boardDndHarness.ts` exist, and `dragOverP` calls the harness;
  - the readers are in `effectiveStatusReaders.ts`, which imports `itemListOps.ts` one way;
  - #33's `seedMergedFirstColumnBoard` and `popStubOutToColumn` (DRAG-5.25 calls it);
  - #35's `quick-item-create.spec.ts`;
  - STAT-11.9's stamp;
  - the no-drag check, kept in `checkboxSurface.ts` with ATT-14.7 as its new caller.
- **The handoff's built passages:** each has its `wiki <page> §N` pointer at its main site, among them `itemWriteRules.ts::createTrackingDefault` (item-status §2.2), `ItemCheckbox.tsx` (item-attachment §12, board-drag-interaction §5a), `placement.ts::regionListFor` (board-drag-interaction §5, item-status §4.7), `useBoardDnd.ts::checkItem` (§10) and `dragRequest.ts` (§8).

## Fix Now

### Correctness

#### 1. A re-drag started while a checkbox write is in flight draws its ghost from the wrong placement [Correctness & Security]
- **Where:** `client/src/components/workflow/placement.ts:195-201` (`drawsInList`), read at `:170-171`. The markers come from `useBoardDnd.ts:176-180` (`checkMarker`).
- **Problem:** `drawsInList` reads any placement that names a status as a card-list placement. Its comment says so: "Every card-list placement names its status". A checkbox's marker names a status too, and isn't one.
  - **A Stub's marker** with nothing else in flight is `{ slot: 'existing', status }`. It has no parent opinion, so the item is still drawn as a Stub, but `drawsInList` skips the parent test and asks only `listHolds`.
  - **A Card's marker** names no workphase, by design (`itemListOps.ts:44-48`). So in the item's own workphase list, `listHolds(…, 'active', undefined)` is false, though `renderedWorkphaseId` draws the item there.
- **Failure scenario:**
  - **(a) The Stub's marker, since Story 4:**
    1. Stub S is under Card A, and A isn't drawn Done.
    2. S's box is clicked, and its write is in flight.
    3. Before the answer, S is picked up, popped out to Board, and zoomed into the Done list.
    4. Locked there with no `over`, `placementFor` returns the marker, because `listHolds({status:'done'}, 'done', …)` is true. S's ghost is drawn back as a Stub in A's section, not in the Done list, and its shortCard copy draws no box.
    5. This lasts while it's locked there, since `priorPlacement` is stashed once at pickup. The release is right (`over` is set, so it takes `cardListPlacement` and detaches), so the ghost jumps on release. The same happens in the Backlog list.
  - **(b) The Card's marker, new in this story:**
    1. Quick Card Q is Active at position p in column 1.
    2. Its box is clicked twice before either answer lands, so the second marker is `{status:'active', slot:'append'}`, drawn last in the column.
    3. Q is re-dragged in column 1. `drawsInList` is false, so the ghost is worked out again from the stored row's p, and jumps from the end of the column to p. That's the pickup jump `priorPlacement` exists to prevent (`placement.ts:107-116`).
- **Fix:** have `drawsInList` judge the item as the placement draws it, given the subject:
  - a placement with no parent opinion draws in a card list only when `origin` isn't a Stub's;
  - a placement with no `workphaseId` reads `subject.activeItem.workphaseId`, which is already the drawn one (`drawnItem`).

  Fix its comment to match.
- **Wiki:** breaks a rule in force: board-drag-interaction §1.1 (the ghost shows what a drop right now would do) and §10 (a re-drag over a pending write).
- **Lean:** defer. It needs a drag started within one write's latency of a click, and nothing wrong is written. It sits with the box's other windows in `mvp-deferrals.md` ("Findings with no story yet", the board's writes).

#### 2. The checker reports a working `--accept` as one that "matched no hit" when another accept took the hit first [Correctness & Security]
- **Where:** `scripts/check/verdict.mts:47` and `:77`.
- **Problem:** `judgeStage` records only the first accept that matches each hit (`own.find`). `report` then counts any other accept as unmatched, unless it is the recorded `by`.
- **Failure scenario:**
  1. Run `npm run check -- --accept check:docs=tests/a.ts --accept check:docs=tests/a.ts:67`, with the hit `tests/a.ts:67:12 symbol-ref …`.
  2. The first accept takes the hit, and the stage is accepted.
  3. The report still lists `check:docs=tests/a.ts:67` under "accepted failures that matched no hit". The same happens to an accept given twice.

  The exit status is right. But the reader is told to drop an accept that does match, and if they drop the broader one instead, the gate fails.
- **Fix:** count an accept as matched when its text is in any hit its stage accepted. In `report`, that's `results.some(r => r.stage === a.stage && r.accepted.some(({ hit }) => hit.includes(a.text)))`. A `report` test with two overlapping accepts pins it.
- **Wiki:** none. It's repo tooling. The behavior breaks the Triage ruling it reports by ("From Phase 6's step 2", an entry that matches no hit is listed under that heading).
- **Lean:** take. One line and one test, in a file #5 changes too.

### Drift

#### 3. One DRAG-5.26 variant's title says the opposite of what its test asserts [Correctness & Security + Consistency & Drift]
- **Where:** `tests/ui/drag-quick-card.spec.ts:1010-1020`, with the assertions at `:1051-1079`.
- **Problem:** every `IN_PLACE` entry runs under "…detached in place in the region that holds the first workphase, names no workphase and lands as a Quick Card: ${how}". The entry `{ stub: 'y', …, expanded: true, lands: 'workflow' }` asserts the reverse: the request names `workphaseId: board.doing.id`, Y is saved as Workflow, and its Card has no box. That's the case's own last clause. The table's comment (`:1008-1009`) is right.
- **Fix:** build the variant's suffix from `lands`, so the Doing sub-row's title says it names Doing and lands saved as Workflow. The `DRAG-5.26:` prefix stays.

#### 4. `eslintHits`'s comment says ESLint ends with a count of the errors [Consistency & Drift]
- **Where:** `scripts/check/hits.mts:34-36`.
- **Problem:** "…and a count of the errors last." The summary is `✖ N problems (E errors, W warnings)`, a count of problems, and it isn't last: the "potentially fixable" line follows it. The code skips that line (`:51`), and `hits.test.mts`'s fixture has it.
- **Fix:** say a summary line, `✖ N problems (E errors, W warnings)`, comes near the end, then an optional "potentially fixable" line.

#### 5. `docsOutput` says it prints check-docs' output as the tool does, and prints "1 hits" [Correctness & Security]
- **Where:** `scripts/check/verdict.test.mts:10-11`.
- **Problem:** "check-docs' output, as it prints it". The fixture prints `${hits.length} hits`, so one hit reads "1 hits", where the tool prints "1 hit" (`scripts/check-docs/main.mts:45`). The reader takes both, so no test is affected.
- **Fix:** print the tool's plural, or drop "as it prints it". Can ride along with #2.

#### 6. `BoardView.tsx` says the status store works out each Stub's look and box [Consistency & Drift]
- **Where:** `client/src/components/BoardView.tsx:211`.
- **Problem:** "What each Stub is drawn by, and what its checkbox shows". The store's `checkOf` (`itemCheckReader`) now reads a live Card's box and the shortCard copies' too.
- **Fix:** "What each item is drawn by, and what its checkbox shows, a Stub's or a Card's".

#### 7. `cardCheckOf`'s fixture comment gives K a Stub it doesn't have [Consistency & Drift]
- **Where:** `client/src/lib/effectiveStatus.test.ts:113`.
- **Problem:** "Free K Backlog, Q Active and D Done, each with a Stub". Only Q (Q1) and D (D1) have one.
- **Fix:** "…, Q and D each with a Stub".

#### 8. `UnsortedBucket`'s prop comment leaves out that its unknown-workphase list holds items tracked by Workflow only [Consistency & Drift]
- **Where:** `client/src/components/UnsortedBucket.tsx:13-16`.
- **Problem:** "The live Free, Active items whose workphase is null or outside this workflow". `itemListOps.ts::getUnknownWorkphaseItemsFrom` holds only items tracked by Workflow. A Quick Card with no workphase is drawn under the first workphase, and never here.
- **Fix:** add "tracked by Workflow", and that a Quick item is in the first workphase's list.

#### 9. A `StubRows` test title says the ghost takes no input, and the test never clicks it [Consistency & Drift]
- **Where:** `client/src/components/StubRows.test.tsx:169-179`.
- **Problem:** "takes no input on the dragged row, the ghost, which is drawn read-only". The test builds `onItemCheck = vi.fn()` and never uses it. It checks only `readonly`, `tabindex=-1` and that the box is enabled. The Card's twin (`KanbanCard.test.tsx:517-524`) clicks and asserts nothing was called.
- **Fix:** click the ghost's box and assert `onItemCheck` wasn't called, or retitle it "draws the dragged row's box read-only".

#### 10. A move test's title leaves `trackingMode` out of the fields a move can name [Consistency & Drift]
- **Where:** `server/tests/routes/items.test.ts:515`.
- **Problem:** "returns 400 when no workphaseId, parentId, isAttached, status or placement is given". `trackingMode` is a move's fifth field (`schemas/items.ts:87-93::hierarchyValueFields`), the 400's message names it, and a move that names only `trackingMode` is valid (STAT-3.11).
- **Fix:** add `trackingMode` to the title. The body, `move(item.id, {})`, stays.

### Structural

#### 11. `placement.test.ts` builds the Quick-drops board twice, and copies `dropsOver`'s pickup step [Duplication & Abstraction + File Responsibility]
- **Where:** `client/src/components/workflow/placement.test.ts`:
  - the six regions at `:716-721` and `:791-796`;
  - the column-A list at `:730` and, as a function, `:806`;
  - `ghostOf` (`:809-813`), about ten callers, which repeats `dropsOver`'s `start` (`:687-691`).
- **Problem:** the second describe's comment (`:787-789`) says its board "is the Quick Card's drops' above". A change to one copy leaves that comment false and the two describes on different boards. `ghostOf` is a helper copied rather than called, with many callers. `effectiveStatusReaders.test.ts:263-265, 355-361` repeat the same pickup-or-throw.
- **Fix:** hoist the regions and the list read to one board beside `dropsOver`, and give `dropsOver` a `ghost(id, pop, regions)` on its `start`. File Responsibility's #44 (split the drops off into their own file) rides along.
- **Lean:** defer. The copies agree today.

#### 12. `KanbanCard.test.tsx`'s Card render copies `StubRows.test.tsx`'s, and the copy differs [Duplication & Abstraction]
- **Where:**
  - `drawCard` (`client/src/components/KanbanCard.test.tsx:432-441`, about ten callers) copies `sectionsOver` (`StubRows.test.tsx:16-30`), but drops its `DragTuningContext` wrapper, and looks the item up by id;
  - the box lookup, `getByRole('checkbox', { name: 'Done: …' })`, at `KanbanCard.test.tsx:442-443`, `StubRows.test.tsx:104-105` and `HierarchyModal.test.tsx:222`;
  - the press dnd-kit's sensor needs, `fireEvent.pointerDown(el, { isPrimary: true, button: 0 })`, at `KanbanCard.test.tsx:444` and `StubRows.test.tsx:152, 172`.
- **Fix:** move `sectionsOver`, a `checkboxOf(rendered, title)` and `press` to `client/src/test/cardFrame.tsx`, beside `withBoardStatuses`, and call them from the three files.
- **Lean:** defer.

#### 13. `drag-7-modal-sheet.spec.ts` keeps its own copy of `openSheet`, with four callers [Duplication & Abstraction]
- **Where:** `tests/ui/drag-7-modal-sheet.spec.ts:42-46` (`openSheetFromRow`), called at `:187, 244, 323, 369`, and the same two steps inline at `:64`. The same pair is inline at `card-checkbox.spec.ts:430-431`, `stub-checkbox.spec.ts:467-468` and `drag-7-modal-checkbox.spec.ts:152-153`.
- **Problem:** this range moved `openSheet` into `tests/helpers/boardLocators.ts:56-61`, and `item-sheet-tracking.spec.ts` and `quick-item-create.spec.ts` call it. `openSheetFromRow` clicks the row and waits for the heading, as `openSheet` does. A change to how a Sheet is confirmed open would be made twice.
- **Cites:** API Test Hardening's entry from Story 5's close (#33, "Opening a Sheet and its add-child button") names other specs. This is a new copy with its own callers, beside a helper that didn't exist then.
- **Fix:** call `openSheet(page, itemRowButton(modal, id, title), title)` at each site, and delete `openSheetFromRow`.
- **Lean:** defer, to Drag Automation Hardening beside Story 5's #20 (the same spec's `itemRowButton` spellings).

#### 14. `movesOf` is copied from `stub-checkbox-writes.spec.ts`, and the copy has two callers [Duplication & Abstraction]
- **Where:** `tests/ui/card-checkbox-writes.spec.ts:133-135`, called at `:204` and `:368`, which copies `tests/ui/stub-checkbox-writes.spec.ts:74-76`.
- **Fix:** export `movesOf` from `tests/helpers/requestHarness.ts`, beside `expectOneMove`, and import it in both. #42 (the two specs' parallel write tests) rides along.
- **Lean:** defer, to Drag Automation Hardening.

#### 15. "The request names no workphase" is checked three ways, and the copies disagree [Duplication & Abstraction + File Responsibility]
- **Where:**
  - **tolerant**, `(body.workphaseId ?? null)` is null: `tests/ui/drag-quick-card.spec.ts:402-403` (BCU-5.18) and `tests/ui/quick-item-create.spec.ts:75-76` (ATT-10.13), each citing wiki row-references §2 for "left out, or `null`";
  - **strict**, the field is absent: `drag-quick-card.spec.ts:419-422` (`expectNoWorkphaseNamed`), for DRAG-5.26 at `:1053`.
- **Problem:** a client that sent `workphaseId: null` would fail DRAG-5.26, and pass BCU-5.18 and ATT-10.13 with the same body, in one file. Wiki row-references §2 gives the two forms different meanings for an item's workphase: `null` names none, and leaving it out takes the default its status gives it, or keeps the workphase the item holds. So the tolerant comment reads §2 as making them the same, which it doesn't.
- **Cites:** API Test Hardening's entry from Story 5's close (#33, "Small copies") names the check in two specs. It's now in three, and the copies have started to differ.
- **Fix:** one `expectNamesNoWorkphase(body)` in `tests/helpers/requestHarness.ts`, called at the three sites, in the form the ruling below picks.
- **Needs a ruling first:** for the Test Planner, whether "names no workphase" in BCU-5.18, ATT-10.13 and DRAG-5.26 means the field is left out, or left out or `null`. The client leaves it out on each path today.
- **Lean:** the question now, and the helper with #13 and #14 in Drag Automation Hardening once it's ruled.

## Watch List

### Correctness risks

16. **A re-drag over no region drops the item's pending marker for the moment** [Correctness & Security].
    - **Where:** `client/src/components/workflow/placement.ts:124-125` returns null before `priorPlacement` is read, and `usePendingGhostGuard.ts:30-33` then clears the in-flight marker.
    - **Scenario:** a Card dropped into column 2 is picked up again before its answer and pulled over the gap between columns. Its ghost jumps back to column 1, its stored row, until the pointer re-enters a region or the answer lands. `effectiveStatusReaders.ts:60-62` then reads its status from the pickup but its parent from the stored row, so a Stub whose detach to Done is in flight is drawn struck through in its old section. A release there restores the marker, and nothing wrong is written.
    - **Fix:** with no region, return `priorPlacement` (null when there's none). Wiki board-drag-interaction §10. Can ride along with #1.
17. **`overBoardState` leaves the hook's list selectors empty** [Correctness & Security].
    - **Where:** `client/src/test/boardDndHarness.ts:92-114`, with the stubs at `:55-58`. It wires `items`, `placements`, `previewPlacement` and `writes` from `useItemManagement`, but `getWorkphaseItems`, `getMergedColumnItems`, `getStatusItems` and `getAttachedChildren` stay `() => []`, where `BoardView.tsx:196-199` passes the real ones.
    - **Scenario:** a test on it that drops in a non-empty list's top band sends no anchor, or writes nothing (`isIdentity`), and a pickup of a Card with Stubs gets no branch. No test today releases where it matters.
    - **Fix:** wire the four selectors from `management`, and add them to the `Omit<>` on `overrides`.
18. **The two new server fixtures don't check the state their names promise** [Correctness & Security].
    - **Where:** `server/tests/fixtures.ts:308-313` (`createWorkflowItemWithNoWorkphase`) assumes the workflow has no workphase and the project uses it. `:320-328` (`createWorkflowItemIn`) spreads `overrides` after the `projectId` and `trackingMode` it sets.
    - **Fix:** spread `overrides` first, and have each fixture assert what it promises, as `created()` does: `trackingMode: 'workflow'`, `workphaseId: null`, and `position: null` in `createWorkflowItemIn`.
19. **A create works out its default Tracking choice before its transaction opens** [Correctness & Security].
    - **Where:** `server/src/lib/itemCreate.ts:91` (`createTrackingDefault`), and the first workphase read again inside the transaction at `:130-131`.
    - **Scenario:** the last workphase deleted between the two reads saves the item as Workflow with no workphase, a state item-status §2.3 allows. The app is single-user.
    - **Fix:** if the create path is reworked, work the default out inside the transaction.
20. **Splitting a script on `&&` drops shell state one part sets for the next** [Correctness & Security].
    - **Where:** `scripts/check/stages.mts:43`. A `cd tools && tsc -p .` or `set FOO=1 && …` part would run in its own shell. No stage script has one.
    - **Fix:** have `expand` refuse a part that starts `cd`, `set`, `export` or `pushd`, as it refuses an `npm` call it can't follow.
21. **`prettierHits` reads a crash's stack lines as hits** [Correctness & Security].
    - **Where:** `scripts/check/hits.mts:79-82`. Prettier's internal error prints `[error]     at …` lines, each read as a hit instead of as output it can't read. A broad accept such as `format:check=prettier` would pass the crash.
    - **Fix:** answer `null` for an `[error]` line that is neither `<file>: <message>` nor a code frame.
22. **`expectDrawnDone` counts `[data-done]` on any descendant of the row** [Correctness & Security].
    - **Where:** `tests/helpers/checkboxSurface.ts:38-43`, read by `expectCopies` at `:103-104`. A Card copy that draws a Done Stub would count it. `expectDoneLook` (`:33`) and `recordRowFrames`'s `own()` (`:265-268`) guard against this. No caller passes a Card with Stubs today.
    - **Fix:** scope the read to the row's own title.
23. **`answerHeldMove` can resolve on another move's answer for the same item** [Correctness & Security].
    - **Where:** `tests/helpers/boardDragSurface.ts:171-176, 186-205`. `successfulWrite` takes the next response for `movePath(id)`, registered after `whilePending`. In DRAG-6.43 (`card-checkbox-writes.spec.ts:358-366`), `whilePending` clicks X's box, which sends a second move for X. Its later steps still wait out the writes, so the result is the same.
    - **Fix:** match the held request itself, or say in its comment that `whilePending` mustn't write the same item.

### Consolidations

24. **`boardStatusLinks` re-spells `renderedStatus`'s layering** (`client/src/components/workflow/effectiveStatusReaders.ts:55-62, 89-96`, against `itemListOps.ts:123-125, 179-181`) [Duplication & Abstraction].
    - The status line copies `renderedStatus`'s body with the carried layer added, the Tracking read builds an item and calls `renderedTracking`, and `itemCheckReader` builds a second `byId`.
    - **Fix:** build the carried base once and call both helpers on it.
25. **The Card's title line is written twice in `KanbanCard.tsx`** (`:118-121`, `ShortCard`, and `:338-341`) [Duplication & Abstraction].
    - **Fix:** a `CardTitleLine` beside `CardPillsRow`. The box wrapper's class (`KanbanCard.tsx:59` against `ItemCheckbox.tsx:11`) can ride along, as `${BOX_WRAPPER_CLASS} h-lh`.
26. **The client tests' checkbox states and Quick spread are literals** [Duplication & Abstraction].
    - **The states:** `{ checked, canChange, sets }`, 34 times in three files, five as named local copies. `stubBox` (`effectiveStatusReaders.test.ts:289`) equals `unchecked` (`:257`).
    - **The spread:** `{ trackingMode: 'quick', workphaseId: null }` is defined four times (`KanbanCard.test.tsx:420`, `placement.test.ts:800`, `useBoardDnd.writes.test.ts:165, 440`) and spelled inline about 20 times.
    - **Fix:** export them from `client/src/test/itemFixture.ts`, with a `FIRST_WORKPHASE = 'todo'`.
27. **`useBoardDnd.writes.test.ts`'s Stub and Card describes run in parallel** [Duplication & Abstraction].
    - **Where:** `:128-139` against `:268-279`, and `:141-156` against `:281-296`. The in-flight move setup is at `:305-316` and `:379-390`, and a hand-mounted region container at `:455-465`.
    - **Fix:** a `describe.each` over the two boxes, and an `inFlightMove` beside `heldMove`.
28. **`useBoardDnd.test.ts` repeats its setups (older code)** [Duplication & Abstraction].
    - **Where:** the failing column save six times (`:441-660`), the armed stop twice (`:523-531`, `:666-674`), and `pickupSession` against the local `pickup` (`:52-54`, `:185-187`).
29. **`effectiveStatusReaders.test.ts` builds the carried item as the store does, by hand** [Duplication & Abstraction].
    - **Where:** `:262-272` and `:363`, against `EffectiveStatusContext.ts:45-57`. `statuses` (`:18-19`) and `boxes` (`:201`) are the same function.
    - **Fix:** a pure `carriedItemOf(session)`, called by the hook and the test.
30. **Two test files rebuild `test/heldPromise.ts::held` (older code)** [Duplication & Abstraction].
    - **Where:** `ItemDetailPanel.test.tsx:207-210` and `useItemManagement.test.ts:143-144`. ATT-10.9's second test (`ItemDetailPanel.test.tsx:246-260`) copies the setup at `:200-223`.
31. **The server tests read the activity log several ways** [Duplication & Abstraction].
    - **Where:** `items.crossProject.test.ts:157`, `items.hierarchy.test.ts:935-937, 957, 1015`, and the route reads at `boards.test.ts:707` and `items.test.ts:559-566`.
    - **Fix:** a `contentsOf(id, type?)` beside `entriesOf`.
32. **BCU-4.9 repeats `noWorkphaseBoard`'s setup** (`server/tests/routes/boards.test.ts:699-705` against `:729-735`) [Duplication & Abstraction].
33. **The checker's readers re-spell their tools' output formats** [Duplication & Abstraction].
    - **Where:** `scripts/check/hits.mts:95-98, 106` against `scripts/check-docs/main.mts:23, 33, 42, 45` and `scripts/e2e-run/check-reachability.mts:39`, with the fixtures a third copy. A change of wording makes the stage read as no hit every time, which fails safe but takes no `--accept`.
    - **Fix:** a small format module per tool, with a writer and a pattern.
34. **`stages.test.mts` reads the package scripts through its own copy of `main.mts:15`** (`stages.test.mts:8`) [Duplication & Abstraction].
    - **Fix:** export one `packageScripts(root)` from `stages.mts`.
35. **`verdict.mts` writes its own colour-stripping regex** (`:25-26`) where `node:util::stripVTControlCharacters` exists and strips every escape sequence [Duplication & Abstraction]. Can ride along with #2.
36. **The scripts' parsers write "a value after a space or `=`" four ways** (`audit-scope/args.mts:21-23`, `report-catalog/args.mts:8-10`, `check-docs/args.mts:23-26`, `check/args.mts:19-20`) [Duplication & Abstraction].
37. **`verdict.mts:90` writes the plural inline beside `count`** (`:97`) [Duplication & Abstraction]. Can ride along with #2.
38. **The detach's pop-by-clock tuning is inline 11 times** (`POP_OUT_BY_CLOCK`, `drag-quick-card.spec.ts:1000`, against `:345`, `card-checkbox-writes.spec.ts:343`, `drag-5-stub-detach.spec.ts:175, 235, 438, 803` and `drag-stub-column-drops.spec.ts:42, 83, 117`) [Duplication & Abstraction].
    - **Fix:** export it from `tests/helpers/dragGesture.ts`.
39. **`aimAtBand` is local and written out again** (`drag-quick-card.spec.ts:577-581`, against `:170-172`, `:289-291` and `drag-stub-column-drops.spec.ts:50-51, 128-129`) [Duplication & Abstraction].
    - **Fix:** move it to `boardDragScenario.ts`. Can ride along with #15.
40. **The merged-first-column board's name and regions are worked out in each spec** [Duplication & Abstraction].
    - **Where:** `'Todo – Doing'` 13 times in four specs, and the regions at `drag-quick-card.spec.ts:127-129, 519-521` and `card-checkbox.spec.ts:190-191, 317`.
    - **Fix:** a `mergedBoardRegions` beside `seedMergedFirstColumnBoard`.
41. **Three seeders build one Given, T1/Q/D1 in A and R1 in B, and their checks have started to differ** [Duplication & Abstraction].
    - **Where:** `drag-quick-card.spec.ts:96-138` and `:431-550`, and `card-checkbox-writes.spec.ts:68-116`. `:124` doesn't check R1's position, and `:475` does.
    - **Fix:** one builder that seeds, pins and checks them, which each extends.
42. **`card-checkbox-writes.spec.ts` DRAG-6.40–6.42 (`:185-325`) follow `stub-checkbox-writes.spec.ts` DRAG-6.36–6.38 (`:108-240`) line for line** [Duplication & Abstraction]. A change to the forced-stop rule would be made in both.
    - **Fix:** a scenario helper beside `stopRun.ts`. Can ride along with #14.
43. **The E2E specs' smaller copies** [Duplication & Abstraction]:
    - `expectOneMoveNaming` is local (`drag-quick-card.spec.ts:412-417`), with hand checks at `:353-359, 395-401` and `unsorted-filing.spec.ts:114-120`;
    - a 200 or 201 checked inline where `itemStatusSetup.ts::writeOk` serves, with no `createOk`;
    - the no-tracking-workflow refusal check twice in `itemTracking.spec.ts` (`:466-471`, `:553-558`);
    - `seedDoneItem` written out (`stub-done-look.spec.ts:299-300, 404-405`);
    - the press past `PAST_ACTIVATION` four times, and the release below a Card twice;
    - inline `Rect` types, and `'quick' | 'workflow'` where `TrackingMode` exists;
    - `QUICK_ACTIVE` three times, one more than API Test Hardening's #33 entry names;
    - two gap helpers, and `popOutQ` inline in DRAG-6.44.

### Splits

44. **`placement.test.ts` (998 lines) holds a pickup-to-request suite at `:682-998`** across `dragPickup`, `placement`, `dragRequest` and `itemListOps` [File Responsibility].
    - **Fix:** move it to `placement.drops.test.ts`, with `dropsOver`, when the next Quick drop case lands. Can ride along with #11.
45. **`useBoardDnd.ts`'s `checkMarker` (`:176-180`) is a pure placement builder in the gesture layer** [File Responsibility].
    - **Fix:** move it to `dragRequest.ts` or `itemListOps.ts` when the file is next reworked, which makes it testable alone. It's #1's site.
46. **`itemListOps.ts` (481 lines) holds a rendered-reads layer at `:119-223`** [File Responsibility].
    - **Fix:** a natural `renderedItem.ts`. `removeItemAndDescendants` and `computeChildCounts` (`:455-481`) are outside its header.
47. **`KanbanCard.tsx` (415 lines): the footer (`:347-377`) and the expansion state could leave it** [File Responsibility]. Low.
48. **`server/tests/fixtures.ts` (346 lines, 44 exports, no header) has four seams** [File Responsibility]: HTTP creators, the board read model, row setters, and scenario builders.
    - **Fix:** split at about 400 lines, or when it's next reworked.
49. **`server/tests/routes/boards.test.ts` (778 lines): its read-model half (`:295-778`) is where this range's growth landed** [File Responsibility].
    - **Fix:** a `boards.read.test.ts` if it keeps growing.
50. **`tests/ui/drag-quick-card.spec.ts` (1,268 lines) holds three clusters, each on its own seeder, and BCU-5.18** [File Responsibility].
    - **Fix:** three specs, with BCU-5.18 beside the Unsorted drags, when the next Quick Card drag cases land.
51. **`tests/helpers/boardDragSurface.ts` (320 lines) holds four groups** [File Responsibility]: setup, gesture composites, move holds and painted geometry. `checkboxSurface.ts` imports the holds.
    - **Fix:** move the holds out first.
52. **`tests/helpers/checkboxSurface.ts` (299 lines): the press-and-position group (`:173-209`) and `recordRowFrames` (`:224-298`) aren't the box's** [File Responsibility].
53. **`scripts/check/args.test.mts:48-56` tests `main.mts`** [File Responsibility].
    - **Fix:** move it to a `main.test.mts` when `main.mts` next changes.

## Covered by

54. **STAT-3.16's MCP test copies the HTTP `ApiCaller` from `mcpTools.test.ts`, and sits in a route test file** [Duplication & Abstraction + Consistency & Drift + File Responsibility].
    - **Where:** `server/tests/routes/items.tracking.test.ts:304-325`, against `server/tests/contracts/mcpTools.test.ts:535-544, 562-578`.
    - **Covered by:** [MCP Hardening](../planning/tech-debt-stories/hardening/mcp-hardening.md), Inbound deferrals, "From Epic 4 Story 5's close": Story 5's audit #13, the same copy. The passes list the copy's differences (no `assertResponse`, a 204's body, `Error(undefined)`, no `delete`), which that entry's fix already removes.
55. **STAT-3.2's and STAT-3.3's create, edit and move triples are written out beside `sendByEveryWrite`** [Duplication & Abstraction].
    - **Where:** `server/tests/routes/items.status.test.ts:49-53, 67-71`. STAT-3.3's copy drops the labels.
    - **Covered by:** [API Test Hardening](../planning/tech-debt-stories/hardening/api-test-hardening.md), "From Epic 4 Story 5's close", #31, which names both triples at these lines.
56. **The server tests have no shared item read, and the local ones don't check for a 200** [Duplication & Abstraction].
    - **Where:** `fixtures.ts:312, 327`, and local readers at `items.tracking.test.ts:45`, `boards.test.ts:442`, `items.crossProject.test.ts:231, 291` and others.
    - **Covered by:** API Test Hardening, #31, "Read an item". `fixtures.ts`'s two new reads join that entry's list.

## Informational

- **The test routes answer 500 on a request with no body** (`server/src/routes/testHelpers.ts:73`, and its siblings). This is the plan's Triage, "From Phase 6's step 2", the cleanup note, still open for the audit's triage.
- **The checker's spawn error ends the whole run** (`scripts/check/main.mts:45, 53`). It fires only if the shell can't start, and Node still prints the cause and exits 1.
- **STAT-2.4 makes two projects named "STAT-2.4 P1"** (`tests/api/itemTrackingChanges.spec.ts:57-61, 97`). That's harmless in an API spec.
- **Read as true:** comments a pass raised and the merge left, each still true of its code:
  - `ZERO_CLOCKS`'s "every clock at zero";
  - the depth comment at `ItemDetailPanel.test.tsx:165`, whose depths come from the test's reads;
  - `overBoardState`'s "wired as `BoardView` wires them", which names the item state and the write tracker (#17 is the selectors);
  - `SET_DOWNS`'s comment (`drag-quick-card.spec.ts:1116-1117`), which names what each set-down covers, not the table's keys;
  - `seedLandingBoard`'s citations (`:424-430`), each a sentence's: `withQ`'s names DRAG-6.44, not also DRAG-3.53. Can ride along with #3;
  - `useBoardDnd.writes.test.ts`'s header, which names three of its four groups, and `useItemManagement.test.ts`'s narrow header;
  - `card-checkbox.spec.ts:290`'s "WF's order", and the narrow headers of `itemReparenting.spec.ts` and `itemTrackingChanges.spec.ts`.
- **Shared well:**
  - the two boxes are one `ItemCheckbox`, the two readers sit on `boardStatusLinks`, the box's move goes through `sendItemMove`, and the list readers have named types (`WorkphaseItemsOf`, `MergedColumnItemsOf`);
  - `checkMarker`'s Card slot agrees with `noAnchorSlot`;
  - the bare `??` fallbacks of an omitted placement field are what "unchanged" means.
- **Separate by design:**
  - the row setters, one line each with their reason;
  - `setItemTracking` against the tracking-mode route, one per test layer;
  - `statusFor` against `trackingModeFor`, two rules cited to two sections;
  - the three write-tracker stubs, which differ on purpose;
  - `seedWorkflowItemIn` against `pinItemTracking`, a real write against a pin;
  - the scripts' `errorOf` copies, each bound to its own parser.
- **Traced and correct:** the checkbox path (`checkItem` through the tracker, `ItemCheckbox`'s stops, the memo's dependencies), and a drop's Tracking choice across a drop and a re-drag. The new route is under `/api/test`, behind `ENABLE_TEST_ROUTES === 'true'`. Nothing builds SQL from strings.
- **Considered and left:**
  - `items.tracking.test.ts` (792 lines), one concept on one setup;
  - `verdict.mts`'s judge and report, which share `StageResult`;
  - `main.mts::runCommand`, one caller;
  - the other read-whole files, each one concept.

## Notes for other roles

For the plan's Triage, each addressed to its role:
- **For the Test Planner:** #15's question, what "names no workphase" means in BCU-5.18, ATT-10.13 and DRAG-5.26.
- **For the QA Engineer, to put to the Test Reviewer:**
  - DRAG-5.26 (`drag-quick-card.spec.ts:1044-1047`) reads the drop line the app shows and expects the request to name that placement, so it doesn't check the placement against the case;
  - ATT-14.7's press loop (`card-checkbox.spec.ts:408-415`) checks that no drag starts and no row moves, and records no writes, if its Then covers writes;
  - STAT-3.3 (`server/tests/routes/items.status.test.ts:62-77`) doesn't check that a refused create made no item, as STAT-3.14 does;
  - `useBoardDnd.test.ts:325` tags the Backlog cancel variant with DRAG-4.41, whose case is about the Card the side highlight names, while the tests at `:306` and `:316`, which cover that naming, carry no ID.
- **For the Coder:** no test feeds check-docs' or check-e2e-areas' real output to its reader (`scripts/check/hits.test.mts`). These are uncatalogued tests, so it's not a coverage question. #33's format module would close it.
- **For the Architect, on the Code Reviewer:** #3's title and #13's copy were each visible in the diff that wrote them. One each isn't a pattern.

## Close-out

Nathan's rulings are in [Story 5.1's close](story-5-1-close.md), "The close's list" (2026-12-23), and #15's in its Triage, "From 7.2", entry 2. Each row was checked against the code at `7a98d5e4`: the fix is in the file the finding names, or the deferral's entry is in its destination.

| # | Finding | Ruling | Landed |
|---|---|---|---|
| 1 | A re-drag during a checkbox write draws its ghost from the wrong placement | Deferred (tier 2), with #45 | [`mvp-deferrals.md`](../planning/mvp-deferrals.md), "Findings with no story yet" |
| 2 | `verdict.mts::report`'s "matched no hit" | Taken | Batch 7.1, `fc7dd779` |
| 3 | DRAG-5.26's Doing sub-row title | Taken | Batch 7.2, `0f4cb385` |
| 4 | `eslintHits`'s comment | Taken | Batch 7.1, `fc7dd779` |
| 5 | `docsOutput`'s "1 hits" | Taken, pulled forward from tier 2 | Batch 7.1, `fc7dd779` |
| 6 | `BoardView.tsx`'s status-store comment | Taken | Batch 7.1, `fc7dd779` |
| 7 | `cardCheckOf`'s fixture comment | Taken | Batch 7.1, `fc7dd779` |
| 8 | `UnsortedBucket`'s prop comment | Taken | Batch 7.1, `fc7dd779` |
| 9 | `StubRows` ghost test's title | Taken: the test now clicks the ghost's box | Batch 7.1, `fc7dd779` |
| 10 | `items.test.ts:515`'s title | Taken | Batch 7.1, `fc7dd779` |
| 11 | `placement.test.ts`'s Quick-drops board and `ghostOf` | Deferred (tier 2), with #44 | [Drag Automation Hardening](../planning/tech-debt-stories/hardening/drag-automation-hardening.md), "Epic 4 Story 5.1's close — from its audit" |
| 12 | `KanbanCard.test.tsx::drawCard` copies `sectionsOver` | Deferred (tier 3) | [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md), Inbound deferrals, "From Epic 4 Story 5.1's close" |
| 13 | `openSheetFromRow` copies `openSheet` | Deferred (tier 2) | Drag Automation Hardening, "Epic 4 Story 5.1's close — from its audit" |
| 14 | The copied `movesOf` | Taken, pulled forward from tier 2: exported from `requestHarness.ts` | Batch 7.2, `0f4cb385` |
| 15 | "Names no workphase" checked three ways | Deferred (tier 2): the Test Planner's desk found each Then silent on `null`, so the helper waits on a Test Planner session | Drag Automation Hardening, "Epic 4 Story 5.1's close — from its audit", "From the close's Triage" |
| 54 | STAT-3.16's copied MCP caller (Covered by MCP Hardening) | No action: Covered by | [MCP Hardening](../planning/tech-debt-stories/hardening/mcp-hardening.md), Inbound deferrals, "From Epic 4 Story 5's close", #13, already there |
| 55 | STAT-3.2's and STAT-3.3's triples (Covered by API Test Hardening) | No action: Covered by | [API Test Hardening](../planning/tech-debt-stories/hardening/api-test-hardening.md), "From Epic 4 Story 5's close", #31, already there |
| 56 | No shared server item read (Covered by API Test Hardening) | Deferred (tier 2): `fixtures.ts`'s two new reads, and the local readers that don't check for a 200, join #31's "Read an item" | API Test Hardening, "From Epic 4 Story 5.1's close" |
