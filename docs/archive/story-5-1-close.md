# Epic 4 Story 5.1 — the close

**Type:** story plan, Story 5.1's second part · **Written:** 2026-12-23 by the Architect, from Phase 7 of [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) · **Status:** approved (Nathan, 2026-12-23). The close's list is ruled, and its deferrals have landed. Steps 1 and 2 are done, 7.1 and 7.2 are committed (`fc7dd779`, `0f4cb385`), and their Triage is ruled. Next: 7.3

[Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) holds everything up to the close:
- the Goal and Scope;
- the Inbound deferrals, D1–D9 and Phases 0–6;
- the Results and Review log through the coverage review;
- the Living-docs handoff;
- Triage through the coverage review's items.

It passed 1,000 lines, so the rest of the close is here, as Story 5's was. This doc holds:
- the close's ranked list;
- fix batches 7.1 and 7.2, and 7.3 if a verdict needs it, with their Results and Review log;
- the Triage they raise;
- the steps left before sign-off.

Story 5.1's plan takes only rulings and status changes from here on.

## The files

| File | Holds | Read by |
|---|---|---|
| This doc | The steps, the close's list, the fix batches, their Results and Review log, and new Triage | Every session from here to sign-off |
| [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) | The Goal, the decisions, the phases, the Code map of the story's own code, the trial section and the Living-docs handoff | A batch that needs a decision's reason, by section |
| [The audit](code-quality-audit-epic-4-story-5-1.md) | Findings #1–#56 and its notes for other roles, by the number this doc's list cites, and the Close-out table | Each batch, for its findings' Where and Fix |
| [The coverage review](coverage-review-story-5-1.md) | The verdicts, and the test quality concerns this list cites as CR | The QA Engineer, and the Test Reviewer's confirming pass in 7.2 |

**A batch session reads:**
- root `AGENTS.md`;
- its persona;
- this doc's steps and its own batch;
- the audit's entries for its findings;
- the code those entries name.

## The steps

They run in order, and each ends with a stop for Nathan.

1. **Nathan commits the audit and the coverage review, and tags that commit** `epic-4-story-5-1-audited`, before any batch lands. That way the fixes fall in the next audit's range (`.claude/guides/audit-workflow.md`). Nothing but docs has changed since the audit's range end, `66e37eab`, so the tag marks the same code.

   **Done** (Nathan): the tag is on `ce24b1a9`. Its only changes past the audit's commit, `5f6c8d37`, are docs, so it marks the same code.
2. **Story 5.1's plan takes its rulings** once the QA Engineer's session has left it (Nathan says when). The Architect writes:
   - a Ruled line on each Triage entry this list rules ("From Phase 6's step 2", "From Phase 6" and "From the coverage review");
   - the trial section's commit check, rewritten for `npm run check -- --accept <stage>=<text>` (the list's 4, T);
   - the Living-docs handoff's note for Nathan on `mvp-deferrals.md`, marked done;
   - the status line, and one Amendments line.

   **Done** (Architect, 2026-12-23).
3. **Fix batch 7.1, then 7.2** (Approach and phases). 7.2 starts once 7.1 is committed. **7.3 runs only if** a Test Reviewer verdict in 7.2 asks for a fix, or the Triage's rulings ask for one.
   - **Whether the batches run under an Orchestrator** is Nathan's, before 7.1. If they do, Story 5.1's plan's trial section holds the rules, with its commit check as Step 2 rewrites it.
4. **7.2's stop takes the close's runs:**
   - the coverage report (`npm run report:catalog`);
   - the full suite, green (`npm run test:e2e`), since the code has changed since the coverage review's green run.
5. **The Auditor's Close-out:**
   - the audit's table gets each row's ruling, #1–#15 and #54–#56, from this doc's list;
   - each row's "Landed" is filled as its batch or its deferral lands.
6. **The sign-off checks** (story-done checklist):
   - every Triage item in this doc and in Story 5.1's plan has Nathan's ruling, carried out;
   - every deferral has landed where this doc's list says;
   - the handoff has been applied.
7. **Sign-off** (Nathan).
   - Story 5.1's plan, this doc, the audit and the coverage review go to `docs/archive/`, and so do the Story 6 and Story 7 stubs (Nathan, 2026-12-23).
   - The audit's scope folder is deleted, not archived, since the tags rebuild it.
   - The links to the four files from the docs this close's deferrals landed in (The close's list) are repointed to `docs/archive/` in the same change. The links to the two stubs are repointed the same way. `check:docs` doesn't read planning docs, so they're checked by hand.

## The close's list

Nathan's ranking, 2026-12-23: he approved the Architect's proposed ranks as they stand. It combines:
- the audit (**A#**, its finding numbers, and **QA** for its notes to the QA Engineer);
- the coverage review (**CR**);
- what was left in Story 5.1's Triage (**T**), and the Living-docs handoff's note for Nathan.

**The tiers:**
- **4:** fix now.
- **3:** a later story. This close's is Quick Item Checkbox Behaviors, the story after the epic. The epic has only Story 7 and its epic-wide audit left, and neither touches this code.
- **2:** a hardening story, or a home outside the epic.
- **1:** dropped.

**How each tier was chosen:**
- **4:**
  - comments and titles that are wrong about the code;
  - three tests that disagree about one rule;
  - the checker's one wrong report;
  - shared setups that can give a test the wrong state, as Story 5's A34 was ranked;
  - tests that may prove less than their case, for the Test Reviewer.
- **3:** the checkbox's readers and its client tests' shapes. Quick Item Checkbox Behaviors' third look and its uncheck rule change exactly these.
- **2:**
  - rare problems that write nothing wrong;
  - copies that agree, or older code;
  - the checker's structure.
- **1:** copies that are separate by design, a single-user race, test routes, and notes the reviewer calls minor.

**Pulled forward:** a 2 that costs little beside a batch's other work, in files the batch already opens, and needs no Reconciler or ruling.

### 4 — Taken into the fix batches

| ID | Item | Batch |
|---|---|---|
| A2 | `scripts/check/verdict.mts:47, 77`: `report` lists a working `--accept` as one that matched no hit when another accept took the hit first | 7.1 |
| A4 | `scripts/check/hits.mts:34-36`: `eslintHits`'s comment says ESLint ends with a count of the errors | 7.1 |
| A6 | `BoardView.tsx:211` says the status store works out each Stub's look and box; it reads a Card's too | 7.1 |
| A7 | `effectiveStatus.test.ts:113`'s fixture comment gives K a Stub | 7.1 |
| A8 | `UnsortedBucket.tsx:13-16`'s prop comment leaves out "tracked by Workflow" | 7.1 |
| A9 | `StubRows.test.tsx:169`'s title says the ghost takes no input, and the test never clicks it | 7.1 |
| A10 | `items.test.ts:515`'s title leaves `trackingMode` out of a move's fields | 7.1 |
| A17 | `boardDndHarness.ts::overBoardState` leaves the four list selectors empty, where `BoardView` passes the real ones | 7.1 |
| A18 | `fixtures.ts::createWorkflowItemIn` and `createWorkflowItemWithNoWorkphase` don't check the state their names promise, and the first spreads `overrides` last | 7.1 |
| A3 | `drag-quick-card.spec.ts:1010-1020`: one DRAG-5.26 variant's title says the opposite of what it asserts | 7.2 |
| A15 | "The request names no workphase" is checked three ways, and the copies disagree on `null`. The reading first, then one helper | 7.2 |
| A22 | `checkboxSurface.ts::expectDrawnDone` counts `[data-done]` on any descendant of the row | 7.2 |
| CR (DRAG-5.24) | `boardDragSurface.ts::seedDetachBoard` doesn't read `X`'s own status, Backlog, which the Given states | 7.2 |
| QA ×4 | The audit's four notes for the Test Reviewer: DRAG-5.26's placement, ATT-14.7's writes, STAT-3.3's created item, and `useBoardDnd.test.ts:325`'s DRAG-4.41 tag | 7.2, its confirming pass |
| T | Story 5.1's trial section, "The commit check", says `npm run check` stops at its first failure | Step 2, the Architect |
| Handoff | `mvp-deferrals.md`'s three box entries named `checkStub`, `stubCheckOf` and `StubCheckContext` by old line numbers, and the Stub's box alone | Landed (the Architect, 2026-12-23) |

### Pulled forward from 2

| ID | Batch | Why it's cheap |
|---|---|---|
| A5, A35, A37 | 7.1 | `verdict.test.mts`'s "as it prints it", `verdict.mts`'s own colour regex where `stripVTControlCharacters` serves, and the plural written inline beside `count`. The files A2 opens. |
| A21 | 7.1 | `prettierHits` reads a crash's stack lines as hits, so a broad accept would pass a crash. `hits.mts`, which A4 opens. |
| A48 (the header) | 7.1 | `fixtures.ts` has no header: one listing its four groups. A18 opens the file. The split stays in 2. |
| A14 | 7.2 | `movesOf` exported from `requestHarness.ts`, beside A15's helper, and imported by its two specs. A swap, so a run checks it. |
| A41 (one check) | 7.2 | The seeder at `drag-quick-card.spec.ts:124` doesn't check R1's position, where `:475` does. One check in a file A3 opens. The shared builder stays in 2. |
| A23 (the comment) | 7.2 | `answerHeldMove`'s comment says `whilePending` mustn't write the same item. `boardDragSurface.ts`, which DRAG-5.24's read opens. |

### 3 — A later story: Quick Item Checkbox Behaviors

| ID | Item | Landed in |
|---|---|---|
| A24 | `boardStatusLinks` writes `renderedStatus`'s layering out again | [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md), "From Epic 4 Story 5.1's close" |
| A29 | `effectiveStatusReaders.test.ts` builds the carried item by hand, as the store does | The same |
| A46 | `itemListOps.ts`'s rendered-reads layer, toward a `renderedItem.ts` | The same |
| A12 | `KanbanCard.test.tsx::drawCard` copies `StubRows.test.tsx::sectionsOver`, without its wrapper | The same |
| A26 | The client tests' box states and Quick fields are literals | The same |
| A27 | `useBoardDnd.writes.test.ts`'s Stub and Card describes run in parallel | The same |
| A25 | `KanbanCard.tsx`'s title line, box included, is written twice | The same |

### 2 — Deferred

| ID | Item | Landed in |
|---|---|---|
| A1, A45 | A drag picked up while a checkbox write is in flight draws its ghost from the wrong placement. Nothing wrong is written | `mvp-deferrals.md`, "Findings with no story yet" |
| A16 | A re-drag over no region drops the pending marker until the pointer re-enters a region or the answer lands | The same |
| CR | DRAG-6.15, 6.16 and 6.22's Card-write clause: only DRAG-6.41's and 6.42's tests assert it | Drag Automation Hardening, the fourth-resync entry |
| A11, A44 | `placement.test.ts` builds the Quick-drops board twice and copies `dropsOver`'s pickup; its drops suite could have a file of its own | Drag Automation Hardening, "Epic 4 Story 5.1's close" |
| A13 | `drag-7-modal-sheet.spec.ts::openSheetFromRow` copies `openSheet` | The same |
| A28 | `useBoardDnd.test.ts` repeats its setups (older code) | The same |
| A38–A40, A41 (the builder), A42, A43 (the UI specs) | The drag specs' copies: the pop-by-clock tuning, `aimAtBand`, the merged board's regions, the three T1/Q/D1 seeders, the Card's write tests beside the Stub's, and the smaller copies | The same |
| A50–A52 | `drag-quick-card.spec.ts`, `boardDragSurface.ts` and `checkboxSurface.ts` each hold more than one concept | The same |
| A31, A32, A43 (the API specs), A48 (the split), A56 | The activity log's reads, BCU-4.9's setup, the API specs' copies, `fixtures.ts`'s split, and its two new item reads | API Test Hardening, "From Epic 4 Story 5.1's close" |
| A20, A33, A34, A53, the audit's note for the Coder | The checker's structure: a part's shell state, the tools' output formats written out again, the package scripts read twice, and a test of `main.mts` in `args.test.mts` | Gate Run Time, its Inbound |
| T | The test route's premise: a §3 ruling that cascades the null project would let a move build STAT-2.4's `V` and STAT-3.19's `U` | Cross-Project Item Moves, entry 3 |
| CR | The cost verdict, "keep both layers for now", on eight STAT cases each carried by a route test and an API spec | Testing Process Revisit |
| CR | ATT-10.16's `addChild` asserts the Quick option is drawn and off, which wiki item-sheet's Open questions leave open | `epic-7-decisions.md`, Q8 |

### 1 — Dropped

| ID | Item | Why |
|---|---|---|
| A19 | A create works out its default Tracking choice before its transaction opens | Single-user, and the state it could leave is one item-status §2.3 allows |
| A30 | Two test files rebuild `test/heldPromise.ts::held` | Older code, and the copies agree |
| A36 | The scripts' parsers write "a value after a space or `=`" four ways | Each copy is bound to its own parser, as the audit reads the `errorOf` copies |
| A47 | `KanbanCard.tsx`'s footer and expansion state could leave it | Low, and Board Rework reworks the Card |
| A49 | `boards.test.ts`'s read-model half could be its own file | Only if it keeps growing |
| T | Every `/api/test` route answers 500 on a request with no body | As Story 5's A30: test routes, and a bad call fails its own test |
| CR | ATT-14.5's activity entries matched by regex order, and ATT-14.7's contrast press after `Q` is Done | The reviewer: "Minor", and "a note, not a gap" |
| CR | The internal stamps in `placement.test.ts`, `effectiveStatusReaders.test.ts`, `itemListOps.test.ts` and `useBoardDnd.writes.test.ts` | Kept as they are: DRAG-3.47–3.50's precedent |

**No action:**
- **The audit:**
  - A54 and A55: MCP Hardening's and API Test Hardening's entries from Story 5's close already name them, at these lines;
  - its Informational notes: the checker's spawn error, and STAT-2.4's two projects of one name;
  - its note for the Architect, on #3 and #13: each is one instance, which is evidence and not a pattern.
- **The coverage review:**
  - STAT-10.1 is `Planned` by design. Wiki item-status §7.2's passages stay Planned until Epic 8 confirms or replaces them ([`epic-8-decisions.md`](../planning/epic-8-decisions.md)), so the check the Triage asked of the Test Planner is answered;
  - its 27 `Open` → `Automated` writes are applied in the working tree (checked 2026-12-23, all 27).

## Approach and phases

**The batches' order:** the Coder's batch first, then the QA Engineer's, whose stop takes the close's full suite and the Test Reviewer's one confirming pass.

**Each batch:**
- runs the writer's review checks;
- runs `npm run check`;
- runs the E2E run its stop takes;
- records each test change's row in `.claude/guides/test-coverage-workflow.md` §3;
- stops for Nathan's review and commit.

A red run, or a test that's noticeably slower, goes to Nathan. A test is never changed to make it pass. The audit's entry for each finding has its Where and its Fix.

### 7.1 — Comments, titles, the checker and the shared setups *(Coder: scripts, client and server code and tests)*

- **The checker** (`scripts/check/`):
  - **A2:** in `verdict.mts::report`, count an accept as matched when its text is in any hit its stage accepted. A `report` test with two overlapping accepts pins it.
  - **A4:** `hits.mts::eslintHits`'s comment names the summary line, `✖ N problems (E errors, W warnings)`, near the end, then an optional "potentially fixable" line.
  - **A5, A35, A37:** `verdict.test.mts::docsOutput` prints the tool's plural, or drops "as it prints it"; `verdict.mts` strips colour with `node:util::stripVTControlCharacters`; the plural beside `count` is written once.
  - **A21:** `prettierHits` answers `null` for an `[error]` line that is neither `<file>: <message>` nor a code frame, so a crash reads as output it can't read.
- **The client:**
  - **A6:** `BoardView.tsx:211` reads "What each item is drawn by, and what its checkbox shows, a Stub's or a Card's".
  - **A7:** `effectiveStatus.test.ts:113` reads "…, Q and D each with a Stub".
  - **A8:** `UnsortedBucket.tsx`'s prop comment says the unknown-workphase list holds items tracked by Workflow, and that a Quick item is in the first workphase's list.
  - **A9:** `StubRows.test.tsx`'s ghost test clicks the ghost's box and asserts `onItemCheck` wasn't called, as `KanbanCard.test.tsx:517-524` does. The test carries no ID.
  - **A17:** `boardDndHarness.ts::overBoardState` wires `getWorkphaseItems`, `getMergedColumnItems`, `getStatusItems` and `getAttachedChildren` from `management`, as `BoardView.tsx:196-199` does, and adds them to the `Omit<>` on `overrides`. Run every file that calls it: a test that releases in a non-empty list may now send an anchor where it sent none.
- **The server tests:**
  - **A10:** `items.test.ts:515`'s title adds `trackingMode`. The body stays.
  - **A18:** both fixtures spread `overrides` first and assert what they promise, as `created()` does: `trackingMode: 'workflow'` and `workphaseId: null`, and `position: null` in `createWorkflowItemIn`.
  - **A48's header:** `fixtures.ts` gets a header listing its groups: HTTP creators, the board read model, row setters and scenario builders.

**Checks:**
- the Coder's review checks, as its persona has them;
- `npm run check`;
- smoke, since the app-code changes are comments and the test changes are Vitest and `node --test`. No Playwright area's rules change.

**Stop:** Nathan reviews and commits, `Story 5.1 Close - Batch 7.1 - <the batch's title>`.

### 7.2 — E2E titles, helpers and the Test Reviewer's questions *(QA Engineer: Playwright)*

- **A3:** each `IN_PLACE` entry's title ending is built from `lands`, so the Doing sub-row's says it names Doing and lands saved as Workflow. The `DRAG-5.26:` prefix stays.
- **A15, first the reading:** the QA Engineer asks the Test Planner's desk whether "names no workphase" in BCU-5.18, ATT-10.13 and DRAG-5.26 means the field is left out, or left out or `null`. Wiki row-references §2 lets a write name none either way, then gives the two forms different meanings for an item's workphase. The client leaves the field out on each path today.
  - **If the desk settles it:** one `expectNamesNoWorkphase(body)` in `tests/helpers/requestHarness.ts`, in that form, called at the three sites (`drag-quick-card.spec.ts:402-403` and `:419-422`, and `quick-item-create.spec.ts:75-76`). The two tolerant comments stop citing §2 as making the forms the same.
  - **If it doesn't:** a Triage entry for the Test Planner, and the helper waits for the answer.
- **A14:** `movesOf` moves to `requestHarness.ts`, beside `expectOneMove` and A15's helper. `card-checkbox-writes.spec.ts` and `stub-checkbox-writes.spec.ts` import it.
- **A41's one check:** the seeder at `drag-quick-card.spec.ts:124` checks R1's position, as `:475` does.
- **A22:** `checkboxSurface.ts::expectDrawnDone` reads `[data-done]` on the row's own title, not on any descendant, as `expectDoneLook` and `recordRowFrames`'s `own()` do.
- **CR (DRAG-5.24):** `boardDragSurface.ts::seedDetachBoard` reads `X`'s own status back as Backlog, beside its parent, attachment and Tracking choice.
- **A23's comment:** `answerHeldMove`'s comment says `whilePending` mustn't write the same item, since the answer it waits for is the next one for that item's move path.
- **The Test Reviewer's confirming pass** takes this batch's test changes, by their §3 rows, and the audit's four notes for it:
  - DRAG-5.26 (`drag-quick-card.spec.ts:1044-1047`) reads the drop line the app shows and expects the request to name that placement. Does it check the placement against the case?
  - ATT-14.7's press loop (`card-checkbox.spec.ts:408-415`) checks that no drag starts and no row moves, and records no writes. Does its Then cover writes?
  - STAT-3.3 (`server/tests/routes/items.status.test.ts:62-77`) doesn't check that a refused create made no item, as STAT-3.14 does.
  - `useBoardDnd.test.ts:325` tags the Backlog cancel variant with DRAG-4.41, whose case is about the Card the side highlight names, while the tests at `:306` and `:316`, which cover that naming, carry no ID.

  A fix a verdict asks for goes to 7.3, through the Triage.

**Checks:**
- the QA Engineer's review checks, as its persona has them;
- `npm run check`;
- the full suite, green, and the coverage report (Step 4).

**Stop:** Nathan reviews and commits, `Story 5.1 Close - Batch 7.2 - <the batch's title>`.

### 7.3 — The Test Reviewer's follow-up *(only if needed)*

Written once 7.2's verdicts and the Triage's rulings are in. A fix to a server or client test is the Coder's, and one to a Playwright test the QA Engineer's. No verdict asked for a fix, so 7.3 holds two of the Triage's rulings (From 7.2, entries 4 and 5). Line numbers are at `0f4cb385`.

- **DRAG-4.41's two partial carriers** (entry 4): in `client/src/components/workflow/useBoardDnd.test.ts`, the Backlog variants of the tests at `:306` and `:316` take the `DRAG-4.41:` prefix, as the Test Reviewer proposed (Review log, 7.2). DRAG-4.41's Automation line already names the file, so no catalog line changes. §3's row is a new ID: the Test Reviewer confirms each.
- **Three comments wrong about the code** (entry 5), from 7.2's Code Reviewer (Review log, 7.2). §3's row is a comment's wording: the gate.
  - `tests/ui/card-checkbox-writes.spec.ts:189`'s reason for `{ stubs: false }`;
  - `tests/ui/drag-quick-card.spec.ts`'s `SET_DOWNS` comment, which names fields the rows don't hold;
  - `tests/helpers/requestHarness.ts`'s header, which names page writes only, where the file also holds the board-load and read holds.

**Checks:**
- the writer's review checks, as its persona has them;
- `npm run check`;
- the full suite, green, and the coverage report. 7.2's green run was on a tree without migration 0016 (Story 7), which has since changed server code, so this run covers both.

**Stop:** Nathan reviews and commits, `Story 5.1 Close - Batch 7.3 - <the batch's title>`.

## Code map

### 7.1

| File | Change |
|---|---|
| `scripts/check/verdict.mts` | A2: `report`'s `unmatched` counts an accept as matched when its text is in any hit its stage accepted. A35: `judgeStage` strips colour with `node:util::stripVTControlCharacters`, and the `COLOR` regex is gone. A37: `count` is module-level, and the pass line uses it |
| `scripts/check/verdict.test.mts` | A2: the `report` test "lists no accept as matching no hit when another accept of its stage took the hit first" (a narrower accept and a repeated one). A5: `docsOutput` prints check-docs' plural |
| `scripts/check/hits.mts` | A4: `eslintHits`'s comment. A21: `prettierHits` answers `null` for an `[error]` line that is neither `<file>: <message>`, a code frame nor "No files matching the pattern were found" (Triage, proposed from 7.1) |
| `scripts/check/hits.test.mts` | A21: the crash test, and the first `prettierHits` test's title names the no-files-matching hit in place of "any other error" |
| `client/src/components/BoardView.tsx` | A6's comment |
| `client/src/components/UnsortedBucket.tsx` | A8's comment |
| `client/src/lib/effectiveStatus.test.ts` | A7's comment |
| `client/src/components/StubRows.test.tsx` | A9's click on the ghost's box |
| `client/src/test/boardDndHarness.ts` | A17: `overBoardState` wires the four list readers from `useItemManagement`, and they join the `Omit<>` on `overrides`. Its one caller, `useBoardDnd.writes.test.ts`, is green unchanged |
| `server/tests/routes/items.test.ts` | A10's title |
| `server/tests/fixtures.ts` | A18: both builders spread `overrides` first, and assert what they promise: `trackingMode: 'workflow'` and `workphaseId: null`, and in `createWorkflowItemIn` `position: null`, `parentId: null` and its `projectId` too. A48: the header names the four groups |

### 7.2

| File | Change |
|---|---|
| `tests/ui/drag-quick-card.spec.ts` | A3: the `IN_PLACE` loop builds each title's ending from `lands`. A41: `seedQuickCardBoard` reads R1's `position: 4`, and its comment gives R1's place. A15's three sites wait for the reading (Results, 7.2) |
| `tests/ui/quick-item-create.spec.ts` | A15's site: waits, unchanged |
| `tests/helpers/requestHarness.ts` | A14: `movesOf`, beside `expectOneMove`. A15's `expectNamesNoWorkphase` waits |
| `tests/ui/card-checkbox-writes.spec.ts`, `tests/ui/stub-checkbox-writes.spec.ts` | A14: each imports `movesOf`, and its local copy is gone |
| `tests/helpers/checkboxSurface.ts` | A22: `expectDrawnDone` counts only a `[data-done]` whose nearest item row is the row's own, and its header says so |
| `tests/helpers/boardDragSurface.ts` | DRAG-5.24: `seedDetachBoard` reads X's `status: 'backlog'`, and its header says what it asserts. A23: `answerHeldMove`'s comment, with a pointer from `withHeldMove`'s |

### 7.3

| File | Change |
|---|---|
| `client/src/components/workflow/useBoardDnd.test.ts` | Entry 4: in the `describe.each` "the row a drag names in $list when only the carried copy changes", the two tests "names the neighbor the line now names, and holds the zoom clock on that Card" and "keeps the clock running when the name did not change" open with ``${inBacklog ? 'DRAG-4.41: ' : ''}``, so the Backlog variant of each carries DRAG-4.41 and the merged-column variant carries no ID. The bodies are unchanged |
| `tests/ui/card-checkbox-writes.spec.ts` | Entry 5: DRAG-6.40's comment on `{ stubs: false }` says the Then names Q's box, place and saved status and no Stub, and that the frame recorder reads only Q's own box, however the section is drawn |
| `tests/ui/drag-quick-card.spec.ts` | Entry 5: `SET_DOWNS`'s comment names the three fields a row holds, and where V's Card ends from `where` and `status` |
| `tests/helpers/requestHarness.ts` | Entry 5: the header names what the file records (writes and board loads) and how it holds, refuses or delays a write, and holds or refuses a read |

## Results

### 7.1 — Comments, titles, the checker and the shared setups

Every finding in 7.1's list is done, as Approach and phases has it, with one reading (A21, below). The Code map has each change.

- **The checker:**
  - **A2 and A21:** each new test was shown failing on the old file and passing on the new.
  - **A21:** `prettierHits` keeps "No files matching the pattern were found: …" as a hit. The Fix's literal reading would make it unreadable, and the existing first `prettierHits` test pins it as a hit. This is a proposed Triage entry.
  - **A4, A5, A35 and A37:** done as written.
- **The client:**
  - **A6, A7 and A8:** comment edits.
  - **A9:** the ghost test now clicks the ghost's box. The test above it, on the same render, shows a click on S's box calls `onItemCheck` when S isn't dragged, so the new assertion can fail.
  - **A17:** `useBoardDnd.writes.test.ts`, the only file that calls `overBoardState`, is green with no change to it.
- **The server tests:**
  - **A10:** the title change.
  - **A18:** the five ID-bearing tests that read the two builders are green (Living-docs handoff). No probe showed either builder's new assertion failing.
  - **A48:** the header.

**Each test change's row** (`.claude/guides/test-coverage-workflow.md` §3):

| Test | Change | Row |
|---|---|---|
| `verdict.test.mts`, "lists no accept as matching no hit when another accept of its stage took the hit first" | New | The last: a new test. It carries no case ID, so the Test Reviewer has no case to judge it by, and the gate runs it |
| `verdict.test.mts`, every test that reads `docsOutput` | The fixture's total line says "1 hit" for one hit, as check-docs prints it | The last (a Given's output). No case ID, so the gate |
| `hits.test.mts`, "reads nothing from a crash, whose message and stack are `[error]` lines naming no file" | New | The last. No case ID, so the gate |
| `hits.test.mts`, "reads each file it would reformat, each it cannot read once, and each pattern that matched no file, with no summary" | Title wording; the body is unchanged | The first: the gate |
| `StubRows.test.tsx`, "takes no input on the dragged row, the ghost, which is drawn read-only" | Clicks the ghost's box and asserts `onItemCheck` wasn't called | The last. No case ID, so the gate |
| `effectiveStatus.test.ts`, `cardCheckOf`'s fixture comment | A comment | The first: the gate |
| `items.test.ts`, "returns 400 when no workphaseId, parentId, isAttached, status, trackingMode or placement is given" | Title wording, no case ID | The first: the gate |
| The tests over `fixtures.ts::createWorkflowItemIn` and `createWorkflowItemWithNoWorkphase` | Their setup now checks the state it promises, and the caller's fields can't override it | The second: a checked helper swapped in. The three files ran green |
| The tests over `boardDndHarness.ts::overBoardState` | The hook gets the board's real list readers | The second: the same state, every clause still asserted. The file ran green |

**Runs:**
- `npm run check`: every stage passed, with no accepts.
- Smoke (`npm run test:e2e:smoke`): green, 28 passed with no flaky test, in 30 s. Its report is `tests/output/coder-s51-c71-smoke.json`.
- No Playwright test broke, and nothing in `tests/` changed.

### 7.2 — E2E titles, helpers and the Test Reviewer's questions

**State: ready for review.** The batch's edits are done except A15's helper, which waits for the Test Planner. Step 4's two runs are green on the batch's own tree. The first full run went red from its fourth minute, when another session's uncommitted server edits landed in the tree. Once those were set aside (Triage, "From 7.2", entry 1), the rerun passed (Runs, below).

**Tree ids:** start `d0cb8bd7`. The Test Reviewer's pass, the gate and the first full run's start were at `3a18efc1`: this batch's six files over `fc7dd779`. The rerun and the coverage report ran on a tree with the same six files, byte for byte, and nothing else changed but this doc. The end id is in the QA Engineer's return.

**Each item:**
- **A3:** done. The Doing sub-row's title reads "…detached in place in a region that doesn’t hold the first workphase, names Doing and lands saved as Workflow: Y, A expanded, in the Doing sub-row". The four Quick variants keep their titles.
- **A15:** the desk didn't settle the reading (Review log, 7.2). A body that leaves `workphaseId` out follows all three Thens. One with `workphaseId: null` finds each case silent, since the wiki uses "names no workphase" both ways. So the helper waits, the three sites and their comments are unchanged, and the question goes to the Test Planner (proposed Triage).
- **A14:** done. `movesOf` is exported from `requestHarness.ts`, its body unchanged.
- **A41's one check:** done.
- **A22:** done. `expectDrawnDone` reads with `evaluateAll`, so a row that isn't drawn reads plain, as the old count did, and a second match can't throw (`/code-review`, below).
- **DRAG-5.24's status read:** done. The Test Reviewer confirms the coverage review's concern 2 closed.
- **A23's comment:** done, in another form than the Fix's: DRAG-6.43's `whilePending` clicks X's box, which moves X, so "`whilePending` mustn't write the same item" would be false of a caller. The comment says what such a move changes, and that the caller waits out its own writes (proposed Triage, 2b).

**Each test change's row** (`.claude/guides/test-coverage-workflow.md` §3):

| Test | Change | Row |
|---|---|---|
| `drag-quick-card.spec.ts`, DRAG-5.26's `IN_PLACE` variants | The Doing sub-row's title wording, outside the ID; the body is unchanged | The first: the gate. The Test Reviewer confirmed it as well |
| `drag-quick-card.spec.ts`, DRAG-3.47, 3.48, 3.49 and 3.50 (`seedQuickCardBoard`) | The seeder reads R1's position too | The second: a checked helper. A run of the file |
| The done-look and drag-copy clauses over `checkboxSurface.ts::expectDrawnDone`, in `stub-done-look`, `stub-checkbox`, `card-checkbox`, `card-checkbox-writes`, `stub-checkbox-writes`, `drag-7-hierarchy-modal` and `drag-7-modal-checkbox` | The helper counts only the row's own title | The second. A run of each file. The Test Reviewer confirmed each caller still reads the row's own look |
| `drag-stub-column-drops.spec.ts`, DRAG-5.19 and DRAG-5.24, and `drag-5-stub-detach.spec.ts`'s B17 (`seedDetachBoard`) | The seeder reads X's own status, Backlog | The second. A run of each file |
| `card-checkbox-writes.spec.ts` and `stub-checkbox-writes.spec.ts`, DRAG-6.36, 6.40 and 6.43 (`movesOf`) | The same function, imported | The second. A run of each file |
| `boardDragSurface.ts::answerHeldMove` and `withHeldMove` | Comments | The first: the gate |

**The Test Reviewer's verdicts** (Review log, 7.2): no regression. The audit's four notes: DRAG-5.26 proves its placement clause; ATT-14.7's Then doesn't cover writes for the press; STAT-3.3 is proved, by its API spec; DRAG-4.41's tag is right, with a mapping proposal for two untagged Vitest tests. No verdict asks for a fix, so none goes to 7.3.

**Runs:**
- `npm run check`: every stage passed, with no accepts, at `3a18efc1`.
- **The full suite, rerun** (`npm run test:e2e`, 4 workers), from 23:20:57 to 23:29:40 (521 s; the last green run took 498 s): **green**, 815 passed, 20 skipped, 0 failed, 0 flaky. Its report is `tests/output/qae-s51-c72-full2.json`.
  - **Times against the last green run** (`tests/output/qa-s51-p6-full2.json`):
    - Summed over the 814 tests both runs passed under one title, the time is 4.7% longer.
    - The files this batch reaches run 1–8% longer, each summed over its tests:

      | File | Change |
      |---|---|
      | `drag-quick-card` | +3.6% |
      | `card-checkbox-writes` | +1.9% |
      | `stub-checkbox-writes` | +7.7% |
      | `card-checkbox` | +1.4% |
      | `stub-checkbox` | +7.9% |
      | `stub-done-look` | +2.2% |
      | `drag-7-hierarchy-modal` | +3.3% |
      | `drag-7-modal-checkbox` | +5.8% |
      | `drag-5-stub-detach` | +3.0% |
      | `drag-stub-column-drops` | +3.8% |

    - **Three tests are more than 25% and 300 ms slower:**
      - `attached-children.spec.ts`'s ATT-1.17, ATT-1.9: 1,470 → 2,214 ms;
      - `blocked-site-data.spec.ts`'s mount test: 1,436 → 1,864 ms;
      - `stub-checkbox.spec.ts`'s ATT-13.2: 1,144 → 1,455 ms.

      Only ATT-13.2 reaches a changed helper (`expectDrawnDone`, through `expectChecks`).
    - **The ones to watch:**
      - DRAG-7.36: 869 → 1,009 ms and 1,034 → 1,027 ms;
      - DRAG-7.7: 811 → 842 ms and 903 → 890 ms;
      - DRAG-7.26: 1,534 → 1,690 ms and 1,616 → 2,015 ms, a test that reaches no changed helper;
      - DRAG-5.26's renamed Doing variant: 2,736 → 2,954 ms.
    - **A possible cause in the helper,** for the small slowdowns over `expectDrawnDone`: `expect.poll` retries after 100, 250, 500 and 1,000 ms, where `toHaveCount` re-reads sooner. A read made before the look is drawn can then wait up to a retry interval longer. This is a proposed Triage entry (the return). The helper isn't changed after the green run.
- **The full suite, first run,** from 22:52:41 to 22:58:13: red, 375 passed, 405 failed, 55 skipped, 0 flaky. Its report is `tests/output/qae-s51-c72-full.json`.
  - Every failure is "DB reset failed: 500", on all four slots at once from 22:55:38, so no test reached its own steps.
  - The System log shows no standby (Kernel-Power 506 or 507) during the run.
  - From 22:55:28 another session wrote uncommitted server changes: a backup `server/data/kanban-before-0016.db`, a new migration `server/drizzle/0016_drop_terminal_flag.sql` and its journal, and edits to `runMigrations.ts`, `schema.ts`, three libs, three routes, three server tests and root `AGENTS.md`. `resetTestDb` runs the migrations on each reset. None of these files is this batch's, so none was touched.
  - Before 22:55:38 these changed files ran green: `card-checkbox-writes` (7 of 7), `card-checkbox` (8 of 8), `drag-7-hierarchy-modal` (32, 2 skipped), `drag-7-modal-checkbox` (3 of 3) and `drag-5-stub-detach` (19, 4 skipped, the B17 tests among them). `drag-quick-card`, `stub-checkbox-writes`, `stub-checkbox`, `stub-done-look` and `drag-stub-column-drops` all ran after the 500s started, so they have no result.
  - Its times were taken under the other session's load, so the rerun's times replace them.
- **The coverage report** (`npm run report:catalog -- --out tests/output/qae-s51-c72-catalog-report.md`), on the rerun's tree: no findings.
  - It finds no lost coverage, no Manual case a running test carries, no stale Automation line, no case with two statuses, and no catalog field it can't read.
  - It counts 708 cases in 61 suites, and 199 test files declaring 2,468 tests, 11 of them skipped.
  - Its totals: 660 Automated, 34 Open, 11 Manual, 3 Planned and 0 Pending PO.

### 7.3 — DRAG-4.41's partial carriers and three comments

**State: ready for review.** Both of 7.3's items are done, every check passed, and nothing is open. Nathan assigned the batch to the QA Engineer, the Vitest stamps included (the persona's "whoever Nathan asks first").

**Tree ids:**
- start `a4897144`, over HEAD `79a281b9` (migration 0016 committed);
- the Test Reviewer's pass judged `49100901`;
- the gate, the full suite and the coverage report ran on the end tree `4c30dc7b`. The only change between the two is the three comments' rewording after `/code-review`, which the Code Reviewer confirmed (Review log, 7.3).

**Each item:**
- **Entry 4, DRAG-4.41's two partial carriers:** done. The Backlog variant of each of the two tests opens with `DRAG-4.41: `, as the cancel test's conditional title does, and the merged-column variant carries no ID. The coverage report's extractor reads each Backlog title as carrying DRAG-4.41 and each merged-column title as carrying none (checked against `scripts/check-docs/extract.mts::testDeclarations` and `scripts/report-catalog/carriers.mts::carriedIds`). DRAG-4.41's Automation line already names the file, so no catalog line changes. The Test Reviewer confirms both stamps.
- **Entry 5, three comments wrong about the code:** done.
  - `card-checkbox-writes.spec.ts`'s reason for `{ stubs: false }`: the old one said Q's section stays collapsed so the recorder reads Q's own box. But `recordRowFrames` reads only the row's own box whatever the section. The new one gives the Then's reason and says what the recorder reads.
  - `SET_DOWNS`: the rows hold `where`, `body` and `status`, and the comment now names those three.
  - `requestHarness.ts`'s header: it now covers the board-load records and the read holds.

**Each test change's row** (`.claude/guides/test-coverage-workflow.md` §3):

| Test | Change | Row |
|---|---|---|
| `useBoardDnd.test.ts`, the Backlog variants of "names the neighbor the line now names, and holds the zoom clock on that Card" and "keeps the clock running when the name did not change" | A case ID added to the title, DRAG-4.41 | The last: the Test Reviewer, which confirmed each as a partial carrier |
| `card-checkbox-writes.spec.ts`, DRAG-6.40's two order variants | A comment | The first: the gate |
| `drag-quick-card.spec.ts`, DRAG-5.27's `SET_DOWNS` variants | A comment | The first: the gate |
| `requestHarness.ts`'s header | A comment | The first: the gate |

**Runs:**
- **`npm run check`, at `4c30dc7b`:** every stage passed, with no accepts. Server Vitest ran 1,711 tests and client 1,327.
  - An earlier run, on `49100901`, failed `test:unit` in both packages with "Vitest failed to find the runner" in every suite and no test run. It was started from Git Bash, whose lowercase `c:/` path Vitest can't run from. Rerun from PowerShell, the gate passed. No test failed, so this isn't a red.
- **The full suite** (`npm run test:e2e`, 4 workers), from 00:13:07 to 00:21:59 (532 s; 7.2's green run took 521 s): **green**, 815 passed, 20 skipped, 0 failed, 0 flaky. Its report is `tests/output/qae-s51-c73-full.json`. It covers migration 0016's server changes too, which 7.2's run didn't (Approach and phases, 7.3).
  - **Times against 7.2's green run** (`tests/output/qae-s51-c72-full2.json`):
    - Summed over the tests both runs passed under one title, the time is 1.7% longer.
    - The two specs this batch changed: `card-checkbox-writes` +1.1% and `drag-quick-card` +1.3%, each summed over its tests. Their changes are comments.
    - **Four tests are more than 25% and 300 ms slower.** None is in a file this batch changed:
      - `attached-children.spec.ts`, BCU-5.11: 763 → 1,847 ms;
      - `attached-children.spec.ts`, "unchecking 'Show attached children by default' collapses cards on the next load": 1,134 → 1,605 ms;
      - `board-status-lists.spec.ts`, BCU-8.2: 2,168 → 2,921 ms;
      - `drag-7-modal-sheet.spec.ts`, DRAG-7.32: 1,362 → 1,752 ms.

      `attached-children.spec.ts` was also among 7.2's slow tests, against the run before it.
- **The coverage report** (`npm run report:catalog -- --out tests/output/qae-s51-c73-catalog-report.md`), at `4c30dc7b`: no findings.
  - It finds no lost coverage, no Manual case a running test carries, no stale Automation line, no case with two statuses, and no catalog field it can't read.
  - It counts 708 cases in 61 suites, and 199 test files declaring 2,468 tests, 11 of them skipped.
  - Its totals: 660 Automated, 34 Open, 11 Manual, 3 Planned and 0 Pending PO, as at 7.2.
  - DRAG-4.41's files are unchanged: `popSession.test.ts`, `useBoardDnd.test.ts` and `drag-backlog-list.spec.ts`.

**Next:** Nathan reviews and commits, `Story 5.1 Close - Batch 7.3 - DRAG-4.41's partial carriers and three comments`. Then Steps 5 to 7.

## Review log

### 7.1

Both checks read the batch's eleven files, `git diff 3f93d1e9 baab179a`.

- **The Code Reviewer (fresh):** no findings. It read each changed comment, header and title against the code, and searched for stale ones. With nothing to fix, no confirming pass ran.
- **`/code-review` at `medium`:** three nits, none a correctness bug, so nothing was changed for them:
  1. **`prettierHits`:** a file's `[error] <file>: Error: …` line followed by its stack now makes the whole command unreadable, where its stack lines were hits. It proposes skipping stack lines after a file-located error. **Not taken:** that's A21's Fix, which answers `null` for any line that is neither a file's message nor a code frame. A crash on one file is still a crash, and skipping its stack would let a broad accept pass it again.
  2. **`fixtures.ts`:** the two builders now drop an override of `trackingMode`, and `createWorkflowItemIn` one of `projectId`, with no word. It proposes narrowing the `overrides` type so passing either is a compile error. **Noted as a cleanup:** dropping them is A18's Fix, and no caller passes either. Each builder's name promises an item saved as Workflow, and `createWorkflowItemIn`'s one in `projectId`, which its own assertion now checks.
  3. **`verdict.mts::report`:** a redundant accept whose only hit another accept took is no longer listed. **Not taken:** that's A2's Fix. The list says which accepts matched no hit, and a redundant one does match.

### 7.2

**The desk, A15's reading** (asked at `d0cb8bd7`, before any edit).

The question, as sent:

> A reading question from the QA Engineer, for three cases, about one phrase in each Then: that a request "names no workphase".
>
> Cases:
> - BCU-5.18 (`docs/test-plans/boards-columns-unsorted/bcu-5-unsorted.md`): "the write names `status: backlog` and no workphase", and "the write names `status: done` and no workphase".
> - ATT-10.13 (`docs/test-plans/item-attachment/att-10-creating-an-item.md`): "the create names `status: active` and `trackingMode: quick`, and no workphase".
> - DRAG-5.26 (`docs/test-plans/board-drag-interaction/drag-5-detach-and-overflow.md`): "the request writes `isAttached: false` and names `status: active` and no workphase, with the release's placement", and "the request names no workphase either" (for Y), and the same for Z and for X in the expanded Todo sub-row.
>
> The rule the tests would cite is wiki row-references §2 ("How a write names none"), which says a write names none either by leaving the reference out or by naming `null` where the field can be cleared, and then that, for an item's workphase, `null` names none while leaving it out takes the default its status gives it, or keeps the workphase the item holds (item-status §4).
>
> The rows I mean to assert, the same two for each case's "names no workphase" clause (the request body is the JSON the client sends: a `PATCH /api/items/:id/move` for BCU-5.18 and DRAG-5.26, a `POST /api/items` for ATT-10.13):
>
> 1. Row A: the request body leaves the `workphaseId` field out (no such property). Does this row satisfy "names no workphase"?
> 2. Row B: the request body carries `workphaseId: null`. Does this row also satisfy "names no workphase"?
>
> What I need to settle is the assertion's form, used the same way at all three cases' sites: either
> - (strict) the clause holds only for Row A, so the test asserts the field is absent, and a body with `workphaseId: null` fails; or
> - (tolerant) the clause holds for Row A or Row B, so the test asserts the field is absent or `null`.
>
> Please answer per case and per row in your usual form (follows / contradicts / not stated by the Then or the wiki / the case is silent), quoting the Then and the wiki passage you read. If the three cases read differently from each other (for example, because a move and a create differ in what leaving the field out means), say so per case.

The reply, word for word:

> All three cases read the same way. Row A (the field left out) follows the Then in each one. Row B (`workphaseId: null`) has no verdict: the wiki uses "names no workphase" in both senses, so the case is silent and needs a session. A move and a create don't read differently here. In each case's Given, both bodies lead to the same end state. So only the request-body clause is open; the clauses about the result once the answer lands hold either way.
>
> Files read: `c:\Users\natha\Dev\KanbanApp\docs\test-plans\README.md` ("How a case reads"), the three suite files, `c:\Users\natha\Dev\KanbanApp\docs\wiki\row-references\README.md`, `c:\Users\natha\Dev\KanbanApp\docs\wiki\item-status\README.md` (§2.2, §3, §4), `c:\Users\natha\Dev\KanbanApp\docs\wiki\item-attachment\README.md` (§2a, §14), `c:\Users\natha\Dev\KanbanApp\docs\wiki\board-drag-interaction\README.md` (§5, §8), `c:\Users\natha\Dev\KanbanApp\docs\wiki\boards-columns-unsorted\README.md` (§10), `c:\Users\natha\Dev\KanbanApp\docs\wiki\item-positioning\README.md` (§2.2), `c:\Users\natha\Dev\KanbanApp\docs\wiki\api-standards\README.md` (§2.2, §2.3a) and `c:\Users\natha\Dev\KanbanApp\docs\planning\mvp-deferrals.md`. The deferrals catalog rules out nothing here.
>
> **The wiki passages behind both rows** (each reply below cites them by these labels):
>
> The wiki says "names no workphase" means the field left out:
> - (S1) item-positioning §2.2: "Naming a field is having it in the body, whatever it holds. `workphaseId: null` names a workphase, which leaves the item with none".
> - (S2) The tables in item-status §4.1 and §4.2 give the left-out form and the `null` form separate rows. §4.2 lists "`backlog` or `done`, no workphase | that status, with no workphase (§4.4)" and, as a separate row, "`backlog` or `done` and `workphaseId: null` | that status, with no workphase". It does the same for "`active`, no workphase" and "`active` and `workphaseId: null`". The Then's wording matches the "no workphase" rows.
> - (S3) item-status §4.3's heading, "Entering Active with no workphase named", means the left-out form. Its text sets that against `null`: "a write that names `active` and `workphaseId: null` leaves the item Active with no workphase, where leaving the workphase out starts it at the first workphase."
> - (S4) board-drag-interaction §5: "The drop names `active` and no workphase, so the item ends a Free, Active item tracked by Quick ... (item-status §4.3, §4.7)". The "so ... tracked by Quick" reasoning goes through §4.3's Quick branch, which applies only when the field is left out. The same section says: "A drop on the Backlog or Done column names only a status".
>
> The wiki says `null` also names no workphase:
> - (T1) row-references §2: "A write says it names none by leaving the reference out, or by naming `null` where the field can be cleared. ... For an item's workphase, `null` names none, and leaving it out takes the default its status gives it, or keeps the workphase the item holds".
> - (T2) item-status §4.7: "`workphaseId: null` names no workphase (row-references §2), and changes no choice."
> - (T3) item-status §4.3: "An explicit `workphaseId: null` names none (row-references §2)".
> - (T4) item-status §3.4: "`workphaseId: null` names none, so `quick` with it is accepted."
> - (T5) item-attachment §2a: "`null` names none (row-references §2), which leaves an Active item with no workphase".
>
> Every one of these readings counts Row A as naming no workphase. The two senses differ only on Row B.
>
> ---
>
> **BCU-5.18.** The Then, as I read it: "*when* `Q`'s Card is dragged from Unsorted's Active (no workphases) group and released on the Backlog column, *then* the write names `status: backlog` and no workphase, and once its answer lands `Q` is in the Backlog column, Backlog, and still saved as Quick. *When* `X`'s Card is dragged from the group and released on the Done column, *then* the write names `status: done` and no workphase, and once its answer lands `X` is in the Done column, Done, and still saved as Workflow."
>
> - **Row A, the `PATCH /api/items/:id/move` body has no `workphaseId` property:** Follows the Then. It follows "the write names `status: backlog` and no workphase" and "the write names `status: done` and no workphase". This holds under every reading the wiki gives: row-references §2 ("names none by leaving the reference out"), item-status §4.2's row "`backlog` or `done`, no workphase", and item-positioning §2.2.
> - **Row B, the body carries `workphaseId: null`:** The case is silent, so it needs a session. The Then reads two ways. The rule the case cites, item-status §4.7, says "`workphaseId: null` names no workphase" (T2), and row-references §2 agrees (T1). Under that reading Row B follows. But item-status §4.2's table, in the same §4, lists "`backlog` or `done` and `workphaseId: null`" as a separate row from the "no workphase" row the Then's wording matches (S2). Item-positioning §2.2 says "`workphaseId: null` names a workphase" (S1). Under that reading Row B contradicts "names ... no workphase". The end state is the same either way: §4.2 gives both rows "that status, with no workphase", and §4.7 says `null` "changes no choice". So "Backlog"/"Done" and "still saved as Quick"/"still saved as Workflow" hold under both readings, and only the request-body clause is open.
>
> **ATT-10.13.** The Then, as I read it: "*when* `A`'s add form is opened, *then* it offers a Quick option, and the option is off. *When* a title is added with the option on, *then* the create names `status: active` and `trackingMode: quick`, and no workphase. A Card with that title appears in `A`, as its last Card, and a fresh read shows the item saved as Quick, Active, with no workphase, at a position after every other Free Backlog or Active item of `WF`'s order. *When* a title is added with the option off, *then* the item is saved as Workflow, and Active in `W1` (STAT-4.3)."
>
> - **Row A, the `POST /api/items` body has no `workphaseId` property:** Follows the Then. It follows "the create names `status: active` and `trackingMode: quick`, and no workphase". Under every reading, a left-out field names no workphase (row-references §2; item-status §4.1's row "`active`, no workphase"). The cited item-attachment §14 gives the form's fields as "(`status: active` and `trackingMode: quick`)", which is the same list.
> - **Row B, the body carries `workphaseId: null`:** The case is silent, so it needs a session. The Then reads two ways, as at BCU-5.18. None of the sections the case cites (item-attachment §14, item-status §2.2, boards-columns-unsorted §3) defines the phrase. Item-status §3.4 says "`workphaseId: null` names none, so `quick` with it is accepted" (T4), and row-references §2 agrees (T1). Against that, item-status §4.1's create table has only the row "`active`, no workphase" and no `null` row (S2), and item-positioning §2.2 says `null` "names a workphase" (S1). A create has no workphase to keep. So the left-out field takes the default, which for `quick` and `active` is none (item-status §4.1, §4.3), and `null` also leaves none (§4.3). "saved as Quick, Active, with no workphase" holds under both readings. Only the request-body clause is open. A create reads no differently from a move here.
>
> **DRAG-5.26.** The Then, as I read it: "*then* the request writes `isAttached: false` and names `status: active` and no workphase, with the release's placement, and `X.parentId` is still `P`. Once its answer lands, `X` is Free, Active, still saved as Quick, with no workphase, and its Card is in `A`, with its box unchecked. *When* `Y` is detached in place the same way, *then* the request names no workphase either, and `Y` ends as `X` does: it isn't filed in `Doing`, where `R` is shown. *When* `Z` is detached in place, *then* it ends the same way. *When* `A` is expanded, *then* `X`, detached in place in the `Todo` sub-row, ends the same way, while `Y`, detached in place in the `Doing` sub-row, is in a region that doesn't hold the first workphase: the request names `Doing`, and `Y` ends Active in `Doing`, saved as Workflow, its Card with no box. A Stub saved as Workflow, detached in place, is filed in the workphase its Card is shown in (DRAG-5.18, DRAG-5.25)."
>
> - **Row A, the `PATCH /api/items/:id/move` body has no `workphaseId` property (X, Y and Z in merged `A`, and X in the expanded `Todo` sub-row):** Follows the Then. It follows "names `status: active` and no workphase", "the request names no workphase either", and "it ends the same way" for Z and for X in the expanded `Todo` sub-row. Under every reading a left-out field names no workphase (row-references §2; item-positioning §2.2). The cited board-drag-interaction §8 says "names `active` and no workphase, keeps its saved choice", and §5 works out its result from the left-out form through item-status §4.3's Quick branch (S4).
> - **Row B, the body carries `workphaseId: null` (the same four sites):** The case is silent, so it needs a session. The Then reads two ways. The cited item-status §4.3 ("An explicit `workphaseId: null` names none", T3) and §4.7 ("`workphaseId: null` names no workphase", T2) read Row B as naming no workphase. Item-attachment §2a reads it the same way (T5). But the same §4.3 uses "no workphase named" for the left-out form and sets `null` against it (S3). Board-drag-interaction §5, which the case also cites, reaches "tracked by Quick" only through the left-out form (S4). Item-positioning §2.2 says `null` "names a workphase" (S1). The end state is the same either way: `null` "changes no choice" (§4.7) and leaves an Active item with no workphase (§2a, §4.3). So "Free, Active, still saved as Quick, with no workphase" and "isn't filed in `Doing`" hold under both readings. Only the request-body clause is open. The expanded `Doing` sub-row's "the request names `Doing`" isn't part of this question.
>
> ---
>
> **What the session would settle:** whether "names no workphase" in a test-plan Then means only that the field is left out, or that it is left out or `null`. Row A satisfies the Then under both readings. If the Planner rules the tolerant reading, an assertion that the field is absent would be narrower than the Then and would fail a body the Then accepts. So which form to assert, strict or tolerant, waits on that session. The wiki's two senses (row-references §2 and item-status §4.3/§4.7 against item-positioning §2.2 and the item-status §4.1/§4.2 tables) may also need a ruling on the wiki side.

**The Code Reviewer (fresh).** It had no shell, so it read the six files whole, not the hunks, and searched for every caller. It found no stale name, and found each header and title this batch changed true: `expectDrawnDone`, `withHeldMove`, `answerHeldMove` and DRAG-5.26's titles among them. Its 3 fixes and 8 nits are all on lines this batch didn't write:
- **Fixes, comments wrong about the code:** `card-checkbox-writes.spec.ts:189` gives a false reason for `{ stubs: false }`; `drag-quick-card.spec.ts`'s `SET_DOWNS` comment names fields the rows don't hold; `requestHarness.ts`'s header names page writes only, where the file also holds the board-load and read holds.
- **Nits:** `expectOneMove`'s and `movePath`'s comments; `withQ`'s cite in `seedLandingBoard`'s comment; `card-checkbox-writes.spec.ts`'s header on DRAG-6.43; `drag-quick-card.spec.ts`'s "each test is one gesture"; `checkboxSurface.ts`'s "each export says what it reads"; hand-rolled move-path regexes and a pop-by-clock literal (A38's, deferred); and calls spread one argument per line.
- **Not taken:** they're outside the batch's items, and none is a line this batch wrote. They go to the Triage (proposed in the return), with a lean to fix the three in 7.3.

**`/code-review` at `medium`** (the six files):
1. **Important, `expectDrawnDone`:** polling `row.evaluate` waits with no timeout for a row that isn't drawn, and throws at once on two matches. **Fixed:** it reads with `evaluateAll`, which neither waits nor throws: a missing row reads 0, as the old `toHaveCount` did, and two matches are summed, as the old count was.
2. **Important, `expectDrawnDone`:** a missing row no longer reads plain. **Fixed** by the same change. The header says a missing row reads plain, so the caller checks it's drawn first, as every caller does.
3. **Nit, DRAG-5.26's Doing title:** it reads as DRAG-5.27's claim. **Not taken:** the case's own last clause is that variant ("`Y`, detached in place in the `Doing` sub-row, … the request names `Doing`"), and the Test Reviewer confirmed the title within DRAG-5.26's Then.
4. **Pre-existing, `answerHeldMove`:** the comment states the race and doesn't fix it. **Not taken:** the close takes the audit's comment option (A23), and matching the held request is the other option, in the Triage entry proposed in the return.
5. **Pre-existing, DRAG-6.36:** both orders seed one project name. **Not a finding:** `seedPreviewBoard` resets the database first (`seedBoardFixture`), so the two runs never share it.
6. **Nit, `movesOf`** matches by `endsWith` where `successfulWrite` compares the pathname. **Not taken:** A14 moves the function unchanged, a swap.

**The Test Reviewer (fresh), the confirming pass, at `3a18efc1`.** Its verdicts, word for word:

> Test Reviewer, confirming pass, Epic 4 Story 5.1 close, batch 7.2. Tree `3a18efc15bc54cb0dfa0917c8e7e7bab2dccb132` (the working tree over HEAD `fc7dd779`; the Vitest setups are as committed in `fc7dd779`). Each change is judged from its before-and-after and the case's Then. The brief is in form: it says what changed, names the earlier gap (Test Quality Concern 2), and gives no reason why a change was made.
>
> **There are no regressions.** Every clause the earlier pass (`docs/audits/coverage-review-story-5-1.md`) found proved is still asserted at this tree. Part 3 raises no new gap, cost verdict, case gap or rule gap.
>
> I didn't run any tests. The Vitest confirmations assume the gate was green at `fc7dd779`. The Playwright suite's result is yours to record. If a new setup read fails, its test goes red at setup; it can't pass falsely.
>
> ## Part 1: the Playwright changes
>
> **1. DRAG-5.26, `tests/ui/drag-quick-card.spec.ts`, the `IN_PLACE` loop. Confirmed, no regression.**
> - The four `lands: 'quick'` variants keep the title they had, character for character.
> - The new title for the `Y, A expanded, in the Doing sub-row` variant is true of what it asserts:
>   - the one move names `isAttached: false`, `status: active`, `workphaseId` Doing and the release's placement;
>   - on the server Y is `active`, Doing and `trackingMode: 'workflow'`, with `parentId` R;
>   - its Card is drawn in the Doing sub-row and draws no box.
> - The new title stays within the Then ("`Y`, detached in place in the `Doing` sub-row, is in a region that doesn't hold the first workphase: the request names `Doing`, and `Y` ends Active in `Doing`, saved as Workflow, its Card with no box"). The old title was false for this variant, since it said "names no workphase and lands as a Quick Card". The body is unchanged, so every clause is still asserted.
>
> **2. DRAG-3.47, 3.48, 3.49, 3.50, `drag-quick-card.spec.ts::seedQuickCardBoard`. Confirmed, no regression.**
> - R1's Given read gains `position: 4`. The seeder pins R1 at 4 in the same loop that pins T1, Q and D1 at 1 to 3, so the state is the same.
> - The read is added and nothing is dropped. No assertion the four tests make after the seeder changed.
>
> **3. `tests/helpers/checkboxSurface.ts::expectDrawnDone`. Confirmed, no regression.** Every caller's done-look clause still reads the row's own look. For each current caller the new count equals the old one:
> - **Through `expectDoneLook`** (`stub-done-look.spec.ts`, `stub-checkbox.spec.ts`, `card-checkbox.spec.ts`, `card-checkbox-writes.spec.ts`, `stub-checkbox-writes.spec.ts`, `drag-7-hierarchy-modal.spec.ts`, and `drag-7-modal-checkbox.spec.ts` through `expectChecks`):
>   - The row is `itemRow(scope, id)`, the `[data-item-id]` element itself.
>   - `expectDoneLook` first asserts the row is drawn once, is visible and holds no other `[data-item-id]`.
>   - So its nearest item row is itself, and every `[data-done]` inside it counts, as before.
> - **The ghost, in `expectCopies` and `expectCopyBoxes`** (`stub-done-look.spec.ts`, `drag-quick-card.spec.ts`):
>   - `expectCopies` asserts the item's row is drawn once on the page and once in its scope, so no inner element carries the same id.
>   - A carried item's branch isn't drawn while it's carried (`client/src/components/workflow/AGENTS.md`), so the ghost holds no other item's row. The count is the same.
> - **The carried copy:** it carries no `data-item-id` and holds none (`boardLocators.ts::itemRow`'s header, and the same AGENTS.md). Its nearest item row and its titles' are both null, so everything inside it counts, as before.
> - **`drag-7-modal-checkbox.spec.ts:109`, B's static row in P's section:**
>   - The static rows carry no item id, so the row's nearest item row and its title's are the same element (P's Card). The title counts, as before.
>   - The call expects `done: true`, so it can't pass on an empty read.
> - **Not vacuous:** the plain reads (`done: false`) don't pass on an empty read. The same specs read rows of each kind with `done: true` (Stub rows in a section, Stub-form ghosts, carried copies), which go green only if the row's own title is counted.
> - **Timing:** `expect.poll(...).toBe(n)` waits as `toHaveCount(n)` did, under the same expect timeout.
>
> **4. `tests/helpers/boardDragSurface.ts::seedDetachBoard`. Test Quality Concern 2 is closed** for the `DRAG-5.19, DRAG-5.24` tests in `tests/ui/drag-stub-column-drops.spec.ts`: "…band detach takes that column's status and workphase" (merged and expanded, three bands each) and "releasing a Stub on the ${list} list detaches it with that list's status".
> - X's Given read now holds `status: 'backlog'`, with `parentId` P, `isAttached: 1` and `trackingMode: 'workflow'`, before any gesture. That matches DRAG-5.24's Given: "Stub `X`, saved as Workflow, whose own status is `backlog`, attached to Card `P`".
> - At this tree, those tests also read X's status as Backlog inline before the drag (lines 41 and 82). This batch didn't change those reads, so the Given is asserted twice.
> - The B17 tests in `tests/ui/drag-5-stub-detach.spec.ts` gain the same read, and nothing else changes for them.
>
> **5. `movesOf`, moved to `tests/helpers/requestHarness.ts`. Confirmed, no regression.** The body is unchanged: the `PATCH` writes whose URL ends with `movePath(id)`, in the order recorded. It's imported into `card-checkbox-writes.spec.ts` and `stub-checkbox-writes.spec.ts` in place of the identical local copies. DRAG-6.36's, DRAG-6.40's and DRAG-6.43's send-order checks read the same list.
>
> **6. `answerHeldMove` and `withHeldMove` in `boardDragSurface.ts`. Confirmed, comments only.** Every changed line in those hunks is a `//` line, and no assertion changed.
>
> ## Part 2: the Vitest tests whose shared setup changed
>
> What changed in the setup:
> - In both builders in `server/tests/fixtures.ts`, the caller's `overrides` now spread first, so they can't replace `trackingMode`, or `projectId` in `createWorkflowItemIn`. No caller passes either: the overrides are only `status`, `title`, and `projectId` to `createWorkflowItemWithNoWorkphase`, which still takes it. So every item is created as before.
> - Each builder now also reads its result before returning it:
>   - `createWorkflowItemIn`: `projectId`, `parentId: null`, `workflow`, no workphase, `position: null`;
>   - `createWorkflowItemWithNoWorkphase`: `workflow`, no workphase.
> - Those reads are Given reads added; none is dropped.
>
> Verdicts:
> - **BCU-1.14, `server/tests/routes/boards.test.ts` "BCU-1.14: a project that comes to use a workflow, having used none, brings its items to the workflow’s boards". Confirmed.**
>   - X and Y are now read as saved as Workflow, top-level and with no workphase in N and N1, which is the Given.
>   - Every assertion is unchanged: B in Backlog, D in Done, Q in W1's column, and `invalidItems` equal to {X, Y}, so not Q.
> - **BCU-4.9, same file, "BCU-4.9: a workflow that gains its first workphase files no item into it". Confirmed.**
>   - X is now read as saved as Workflow with no workphase (the Given).
>   - The row and activity comparisons, `invalidItems`, the uncovered W1 row, the empty `noWorkphaseItems` and the column step are unchanged.
>   - The builder's second use, in `noWorkphaseBoard`, is outside this case.
> - **ATT-5.19, `server/tests/routes/items.crossProject.test.ts` "ATT-5.19: an Active item that arrives in a project that uses a workflow is tracked by its saved choice". Confirmed.**
>   - Y is now read as saved as Workflow, Free and top-level in P0, with no workphase (the Given).
>   - The rows for X, C and Y, W1's column holding X and C, and the `invalidItems` checks are unchanged.
> - **STAT-2.4, `server/tests/routes/items.tracking.test.ts` "STAT-2.4: a Free item is tracked by its saved choice, and by Quick where Workflow can’t track it". Confirmed.**
>   - N is now read as saved as Workflow, top-level in P0, with no workphase.
>   - The `status: active` answer for N and for V is still checked: Active, no workphase, `workflow`.
>   - Before this change, N's own status Backlog was left unread as well, so nothing was lost.
> - **STAT-3.19, same file, "STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow isn’t refused where Workflow can’t track it". Confirmed.**
>   - W and G now have builder reads, on top of the test's own Given reads (lines 424 to 426).
>   - The edit and move loop, the reparent of X under N and the refusal after Quick are unchanged.
> - **DRAG-6.44, `client/src/components/workflow/useBoardDnd.writes.test.ts`, the three "DRAG-6.44: …" tests in "useBoardDnd: the Tracking choice a drop leaves". Confirmed.**
>   - `overBoardState` now hands the hook the board's real list readers in place of `() => []`, so the hook reads the lists the board would draw. That is closer to the board, and the Given (T1, Q saved as Quick, R1) is unchanged.
>   - No test in the describe overrides those readers.
>   - Every assertion is unchanged: the request, the placements, `checkOf`, the re-drag's `trackingMode`, and `getStatusItems`.
>   - These are unapproved internal stamps, off DRAG-6.44's Automation line, so the case's proof doesn't rest on them.
>
> ## Part 3: the code-quality audit's four notes
>
> **1. DRAG-5.26, `tests/ui/drag-quick-card.spec.ts` "DRAG-5.26: a Stub saved as Quick, detached in place … : ${how}", the `dropLineOn` read before `releaseMove`. Proves the clause "with the release's placement", checked against the case.**
> - The Then names no anchor. Wiki board-drag-interaction §8 says a detached Stub "is positioned by that column's within-action (anchor + side)". So the release's placement is the neighbor the side highlight names, and the side, at the release.
> - The drop line is the board's drawing of exactly that relation (`overflowTree.ts::dropLineOn`'s header: "The line is drawn on the row the side highlight names").
> - The test reads it with the cursor still (`releaseMove` releases where it is), and fails if no line shows.
> - The request is checked against an observation of the app, not a value the test set. Which neighbor the highlight names in a given geometry is the named-neighbor cases' job, not DRAG-5.26's. The specific anchor is a detail the Then leaves open (workflow §5 check 2).
>
> **2. ATT-14.7, `tests/ui/card-checkbox.spec.ts` "ATT-14.7: a Card’s box is a control: a press on it starts no drag of the Card, and a click on it opens no Sheet", the press loop. Proves the case; the Then doesn't cover writes for the press.**
> - For the press, the Then states only "no drag of `Q` starts: no carried copy shows, and no row moves", and the same for K's and D's boxes.
> - Wiki item-attachment §12, the rule it cites, says the same and nothing about a write.
> - The only write in the Then is the click's ("the click sets `Q`'s status"), and the test asserts it (`checkAndAnswer`, then status `done`).
> - Recording no writes during the press is a variant the Then doesn't name, so it's not a gap.
>
> **3. STAT-3.3, `server/tests/routes/items.status.test.ts` "STAT-3.3: a status of another type, or null, is refused and is not read as left out". The Then does need it ("No item is created", and "a create with `status: null` makes no Backlog item"), but the case is proved and there is no gap.**
> - The server test doesn't assert that clause. It's a partial carrier: the 400s, the `error` and X's row unchanged.
> - The case's other carrier asserts it: `tests/api/itemStatusWrites.spec.ts` "STAT-3.3: a status of another type, or null, is refused and is not read as left out".
>   - It counts `GET /api/workflows/:id/items` before and after all fifteen refused writes, `null` included, through `itemStatusSetup.ts::countWorkflowItems`.
>   - That list holds every item of every project using the workflow, in every status (wiki boards-columns-unsorted, where it describes that route). P1 uses the workflow, so a created item of any status would raise the count.
> - Adding the row count to the server test, as STAT-3.14's has, would make that test stand alone. That's a matter of form, not coverage.
>
> **4. DRAG-4.41, `client/src/components/workflow/useBoardDnd.test.ts` `${inBacklog ? 'DRAG-4.41' : 'DRAG-4.22'}: a cancel leaves no clock counting toward a zoom in, and the next pickup starts with fresh clocks` (the `describe.each` at line 258). The tag is right.**
> - DRAG-4.41's Then says "The stages, the cue and the resets are as in any column ([DRAG-4.22])". DRAG-4.22's resets include "the drag is cancelled … nothing is left counting toward a zoom in", and "the next pickup starts with fresh clocks".
> - The Backlog variant asserts that reset in the Backlog list: no timers after the cancel, and a fresh `pop` with no hover past the full hold. So it carries part of DRAG-4.41's Then.
>
> **The two untagged tests cover part of DRAG-4.41, not all of it:**
> - "names the neighbor the line now names, and holds the zoom clock on that Card", in its Backlog variant, asserts that the zoom clock's target is the Card the line names, with its side: P after, then Q before. That is part of "the Card zoomed into is the one the side highlight names", for both sides.
> - "keeps the clock running when the name did not change" asserts part of "the stages … are as in any column": no fresh dwell without a change of relation.
> - Neither asserts that X enters the named Card's Descendants layer, that the cue runs on it, or the "whichever card the cursor is over" clause.
> - **Mapping, a proposal for Nathan:** title the Backlog variant of each of the two with DRAG-4.41, as the cancel test's template does. Both are partial carriers. The case is already `Automated`, and `useBoardDnd.test.ts` is already on its Automation line, so the mapping wouldn't change its status. If Nathan declines it, nothing is lost. I haven't re-judged whether DRAG-4.41 is proved whole, since that isn't in this pass's brief.
>
> ## Regressions
>
> None.

**Routing:** no regression and no gap, so nothing for 7.3 from the verdicts. The DRAG-4.41 mapping is a proposal for Nathan (proposed Triage).

### 7.3

**The Test Reviewer (fresh), a confirming pass, at `49100901`.** The brief named DRAG-4.41 and the two tests, its 7.2 finding, Nathan's approval of the mapping, each title's before-and-after, and the files changed since `3a18efc1`. Its verdicts, word for word:

> Test Reviewer, confirming pass, Epic 4 Story 5.1 close, batch 7.3. Tree `491009019b39c3d5ec333b2199e377984b4f15f6` over HEAD `79a281b9`. Read-only.
>
> I read the case first: DRAG-4.41 in `c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-4-attach-and-stub-placement.md`, line 279 on. It is Automated, and its Automation line names `client/src/components/workflow/useBoardDnd.test.ts`. Then I read the `describe.each` "useBoardDnd: the row a drag names in $list when only the carried copy changes" in `c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\useBoardDnd.test.ts`, lines 253–354. The brief gave no reasons for the change, only its before-and-after.
>
> **DRAG-4.41, "names the neighbor the line now names, and holds the zoom clock on that Card" (Backlog variant, `inBacklog: true`, now titled "DRAG-4.41: names the neighbor the line now names, and holds the zoom clock on that Card")**
> Proves the case, as a partial carrier. The stamp is right.
> - Clause: "the Card zoomed into is the one the side highlight names … whichever card the cursor is over", and "*when* the side highlight instead names `B2` (with `side: before`)".
> - Test: with X, P and Q in the Backlog list (`statusRegionKey('backlog')`, items `status: 'backlog'`, `workphaseId: null`), it first asserts that the hover is `descendants:p` with side `after`. It then grows the carried copy while the pointer and `over` stay on P, and asserts that the hover moves to `descendants:q` with side `before`. So the zoom clock follows the named neighbor, not the row under the cursor.
> - What it leaves out: it doesn't assert the full hold, the entry into the layer, or the cue. Those stay with the other carriers on the Automation line. So it carries part of the Then, as I found in 7.2.
>
> **DRAG-4.41, "keeps the clock running when the name did not change" (Backlog variant, `inBacklog: true`, now titled "DRAG-4.41: keeps the clock running when the name did not change")**
> Proves the case, as a partial carrier. The stamp is right.
> - Clause: "The stages, the cue and the resets are as in any column", meaning no reset while the named Card is unchanged.
> - Test: a render-time sync with an unchanged name leaves the hover as the same object (`toBe(hover)`), so the hold isn't restarted.
> - What it leaves out: it doesn't assert the zoom or the cue. It carries part of the Then, as I found in 7.2.
>
> **The titles as written:** each Backlog title now opens with `DRAG-4.41: `, and each merged-column title (`inBacklog: false`) carries no ID, which matches the approved mapping. The merged-column variants were never DRAG-4.41 carriers, since DRAG-4.41's Given is the Backlog column. The bodies match my 7.2 reading, so the stamps sit on the same assertions I judged. The cancel test in the same `describe.each`, `${inBacklog ? 'DRAG-4.41' : 'DRAG-4.22'}: …`, is unchanged. The comment at lines 256–257 still matches what the tests do.
>
> **Regressions:** none found.
> - The two stamped tests are the only test-title change in scope.
> - `server/tests/lib/columnRanges.test.ts`, `deepSeed.test.ts` and `partitionActiveItems.test.ts` carry no case IDs in their titles, and nothing in them still mentions the dropped `terminal` flag. So migration 0016 moves no case's carrier.
> - I didn't diff `c:\Users\natha\Dev\KanbanApp\tests\helpers\requestHarness.ts`, `tests\ui\card-checkbox-writes.spec.ts` or `tests\ui\drag-quick-card.spec.ts` against `3a18efc1`, because I can't run git. I took the brief's word that the changes there are comments only. A title or body change in those files would need a pass of its own.

**Routing:** no regression and no gap. On its last point: `git diff 3a18efc1 4c30dc7b` over those three files changes `//` lines only, so no title or body changed there.

**The Code Reviewer (fresh)**, on the three comments, not the stamps (the persona's Code Review):
- **First pass, on the first wording:** no fixes. All three were true and in form. One nit, on DRAG-6.40's comment: "names only Q's own box and place" left out the saved status, which the Then names and the test checks. **Taken** in the rewording below.
- **Confirming pass, on the rewording:** no fixes, all three true and in form. One optional nit: "reads only Q's own box" leaves out that the recorder also counts the frames where Q's row is in the Done region. **Not taken:** the sentence is about the Stubs, and the reviewer calls it accurate as it stands.

**`/code-review` at `medium`** (the three test files, since `requestHarness.ts` is shared infrastructure), on the first wording. Three nits, each taken, since this batch exists to make these comments true:
1. **`requestHarness.ts`'s header:** "a read held before its answer" misdescribes `holdNextRead`'s default mode, which holds the real answer after the server produces it. And "answer … delayed, refused or held" leaves out `holdNextDeferredWrite`, which holds the write before it reaches the server. **Taken:** the header names each control as it acts.
2. **DRAG-6.40's comment:** it gave only the case's reason and dropped what the nearby code relies on, the recorder's read. **Taken:** it now says the frame recorder reads only Q's own box, however the section is drawn. Its other point, that DRAG-6.42's `{ stubs: false }` at its own call has no comment, is outside the three comments ruled for 7.3, so it's left.
3. **`SET_DOWNS`:** "the request that release sends" for what is only the move's body, and the comment dropped where V's Card ends, which the loop decides from `where` and `status`. **Taken:** "the move's body", and where the Card ends.

## Amendments

- **2026-12-23:** written by the Architect, from the audit, the coverage review and Story 5.1's open Triage. Nathan approved the ranks as proposed. The deferrals landed the same day: Quick Item Checkbox Behaviors, Drag Automation Hardening, API Test Hardening, Gate Run Time, Cross-Project Item Moves, Testing Process Revisit, `epic-7-decisions.md` and `mvp-deferrals.md`.
- **2026-12-23:** Step 2 is done. Story 5.1's plan has a Ruled line on each entry this list rules, its trial section's commit check gives `--accept`, and its handoff's two notes for the Architect and for Nathan are applied.
- **2026-12-23:** Step 3's 7.1 and 7.2 run under an Orchestrator (Nathan). Story 5.1's plan's trial section holds the rules, with a batch in place of a phase, and three changes for this close (Nathan, 2026-12-23):
  - 7.1's marker is "Gate, then continue": the Orchestrator commits it and starts 7.2. 7.2 stops for review. Nathan reviews both commits and the Triage together.
  - In 7.2, the QA Engineer may spawn the desk, the Test Reviewer and the Code Reviewer, and run `/code-review`. It doesn't spawn the Reconciler: a catalog write the batch turns out to need is a Triage entry.
  - 7.1's changes to what ID-bearing Vitest tests assert join 7.2's confirming pass.

  The Orchestrator writes this doc's Triage and the commits. The writers keep the Code map, the Results, the Review log and the Living-docs handoff.
- **2026-12-23:** 7.1's and 7.2's Triage is ruled (Nathan, on the Architect's view), and its deferrals have landed in API Test Hardening and Drag Automation Hardening. 7.3 is written from entries 4 and 5. Step 1 is marked done, and Step 7 archives the Story 6 and Story 7 stubs too (Nathan).

## Open questions

## Triage

### From 7.1 (written by the Orchestrator from the Coder's return, 2026-12-23)

**The commit check:** passed.
- The tree diff names the Coder's 12 files and no others: the 11 in the Code map and this doc.
- The Orchestrator's own `npm run check` passed every stage with no accepts.
- Smoke passed 28 of 28 (`tests/output/coder-s51-c71-smoke.json`).
- There are no known reds and no accepted checker failures.

1. **A21: Prettier's "No files matching the pattern were found".** **2b, taken on its lean.**
   - **What happened:** A21's Fix, read as written, would also make this message one the checker can't read. But it is a known message, not a crash, and the first `prettierHits` test pins it as a hit.
   - **Level:** repo tooling, `scripts/check/hits.mts` and its test.
   - **Options:**
     - (a) it stays a hit, and every other `[error]` line with no file and no code frame becomes unreadable;
     - (b) follow the Fix as written: it becomes unreadable too, and that test's expectation changes;
     - (c) defer it;
     - (d) leave it as shipped, with no rule.
   - **Taken:** (a). An accept can still name the message. Undoing it is one line and one test.
   - **Confirmed** (Nathan, 2026-12-23). The Architect checked `hits.mts::prettierHits` against it.
2. **The two fixtures' `overrides` type.** **2a, open.**
   - **What happened:** `/code-review` noted that `createWorkflowItemIn` and `createWorkflowItemWithNoWorkphase` silently override a caller's `trackingMode` (and `projectId`, in the first), where a narrower type would make passing either a compile error. No caller passes either today.
   - **Level:** server test helpers.
   - **Options:**
     - (a) narrow it in 7.3;
     - (b) defer it to API Test Hardening, beside A48's split of `fixtures.ts`;
     - (c) leave it as shipped, with no rule.
   - **Lean:** (b).
   - **Ruled** (Nathan, 2026-12-23): (b).
   - **Landed:** [API Test Hardening](../planning/tech-debt-stories/hardening/api-test-hardening.md), in its entry for this close's server tests.

### From 7.2 (written by the Orchestrator from the QA Engineer's return, 2026-12-23)

**The commit check:** not passed, so 7.2 isn't committed (entry 1, a 2c).
- **The batch's own files:** `git diff` between the QA Engineer's start tree `d0cb8bd7` and its reviewed tree `3a18efc1` names its six test files and nothing else:
  - `tests/helpers/{boardDragSurface,checkboxSurface,requestHarness}.ts`;
  - `tests/ui/{card-checkbox-writes,drag-quick-card,stub-checkbox-writes}.spec.ts`.

  It also wrote this doc's Code map, Results and Review log for 7.2.
- **Its gate:** `npm run check` passed every stage at `3a18efc1`, with no accepts.
- **The Test Reviewer's pass:** no verdict asks for a fix (Review log, 7.2). Nothing goes to 7.3 from the verdicts.

1. **Step 4's full suite went red because another session wrote into the tree mid-run.** **2c, stop.**
   - **What happened:**
     - The run went from 22:52:41 to 22:58:13 local (`tests/output/qae-s51-c72-full.json`): 375 passed, 405 failed, 55 skipped.
     - Every failure is `DB reset failed: 500`, from 22:55:38 on.
     - From 22:55 to 22:57 another session wrote migration 0016 (drop the terminal flag) and its schema, lib, route and test changes, 15 files in all, `AGENTS.md` among them. It also left an ignored `server/data/kanban-before-0016.db`. `resetTestDb` runs the migrations.
     - No standby in the System log (Kernel-Power 506/507).
     - The coverage report wasn't run either.
   - **Partial evidence from before 22:55:38:**
     - green: `card-checkbox-writes` 7/7, DRAG-6.43 included; `card-checkbox` 8/8; `drag-7-modal-checkbox` 3/3; `drag-7-hierarchy-modal` 32, with 2 skipped; `drag-5-stub-detach` 19, with 4 skipped, B17 included;
     - no result: `drag-quick-card`, `stub-checkbox-writes`, `stub-checkbox`, `stub-done-look`, `drag-stub-column-drops`.
   - **Times:** some `drag-7-hierarchy-modal` tests ran 15–45% slower than in `qa-s51-p6-full2.json`, while the other session was writing. DRAG-7.7 went from 811 to 1,181 ms. Of those tests, only DRAG-7.36's two reach a changed helper (`expectDrawnDone`). A clean run should compare them.
   - **Level:** the process. 7.2 can't be committed without Step 4's green full suite.
   - **Options:**
     - (a) Nathan settles the other session's work (commits it or sets it aside). Then a QA Engineer reruns `npm run test:e2e` and `npm run report:catalog`, and the Orchestrator runs the commit check;
     - (b) run Step 4 in a clean worktree at `fc7dd779` plus 7.2's six files, so the green run is on exactly what 7.2 commits;
     - (c) commit 7.2 on its gate and the partial evidence, and move the full suite to the run before sign-off (Step 6);
     - (d) leave it as shipped, with the partial evidence.
   - **Lean (the QA Engineer's):** (b) while the other session's work stays uncommitted, (a) once it lands. Either way, compare the times.
   - **Ruled (Nathan, 2026-12-23): (a).** The other session was the Architect's, which built migration 0016 ahead of its turn, and it has ended. Its 21 paths are set aside in `git stash` ("Architect 0016 …"), so the rerun covers exactly what 7.2 commits. Once 7.2 is committed, the Orchestrator restores them, uncommitted. The same QA Engineer reruns the full suite and the coverage report.
2. **A15: what "names no workphase" means in BCU-5.18, ATT-10.13 and DRAG-5.26.** **2a, open.**
   - **What happened:** the desk's reading:
     - a body that leaves out `workphaseId` follows each Then;
     - for a body with `workphaseId: null`, each case is silent.

     The wiki uses the phrase both ways:
     - row-references §2, item-status §3.4, §4.3 and §4.7, and item-attachment §2a count `null` as naming none;
     - item-positioning §2.2 says `null` "names a workphase", and item-status §4.1 and §4.2's tables give the two forms separate rows.

     The end state is the same either way, so only the request-body clause is open. The helper waits, as 7.2 says, and the three sites and their comments are unchanged.
   - **Level:** the test plan's three Thens, and the wiki's passages above.
   - **Options:**
     - (a) strict, the field left out: a Test Planner session, then the helper in 7.3 or in hardening, asserting it's absent, and the two tolerant comments rewritten;
     - (b) tolerant, left out or `null`: the helper accepts both;
     - (c) defer the question and the helper to Drag Automation Hardening;
     - (d) leave it as shipped, with no rule.
   - **Lean:** (a). The client leaves the field out today, and item-positioning §2.2 and item-status §4's tables treat `null` as a separate form.
   - **Ruled** (Nathan, 2026-12-23): (c), on the Architect's view. The end state is the same either way, and the fix needs a test-plan change, which the close's tiers lean to defer.
   - **Landed:** [Drag Automation Hardening](../planning/tech-debt-stories/hardening/drag-automation-hardening.md), in this close's section.
3. **A23: the comment's form.** **2b, taken on its lean.**
   - **What happened:** the Fix as written, that `whilePending` mustn't write the same item, would be false: DRAG-6.43's `whilePending` clicks X's box, which moves X. So the comment says the wait takes the next answer on the item's move path, and that a same-item move can end it, so the caller waits out its own writes. `withHeldMove`'s comment points to it.
   - **Level:** a test helper's comment (`tests/helpers/boardDragSurface.ts`).
   - **Options:**
     - (a) describe the race and the caller's duty. Taken;
     - (b) the Fix's "mustn't", which DRAG-6.43 breaks;
     - (c) match the held request itself, the audit's other Fix and `/code-review`'s ask, in Drag Automation Hardening;
     - (d) defer it;
     - (e) leave it as shipped, with no rule.
   - **Taken:** (a). Undoing it is a comment edit.
   - **Confirmed** (Nathan, 2026-12-23).
4. **DRAG-4.41's mapping, the Test Reviewer's proposal.** **2a, open.**
   - **What happened:** `useBoardDnd.test.ts:325`'s tag is right. The reviewer also proposes tagging the Backlog variants of the two untagged tests at `:306` and `:316` with DRAG-4.41, as partial carriers: "names the neighbor the line now names, and holds the zoom clock on that Card", and "keeps the clock running when the name did not change".
   - **Level:** Vitest stamps, and the catalog's mapping. It needs Nathan's approval.
   - **Options:**
     - (a) approve, and tag them in 7.3;
     - (b) decline, with the reason in the Review log;
     - (c) defer it;
     - (d) leave it as shipped, with no rule.
   - **Lean:** (a). DRAG-4.41 is already `Automated`, with that file on its Automation line.
   - **Ruled** (Nathan, 2026-12-23): (a), in 7.3.
5. **The Code Reviewer's findings on lines 7.2 didn't write.** **2a, open.**
   - **What happened:** three findings it calls fixes, each a comment that's wrong about the code:
     - `card-checkbox-writes.spec.ts:189`'s reason for `{ stubs: false }`;
     - the `SET_DOWNS` comment in `drag-quick-card.spec.ts`, which names fields the rows don't hold;
     - `requestHarness.ts`'s header, which covers page writes only.

     It also gave 8 nits (Review log, 7.2).
   - **Level:** Playwright comments.
   - **Options:**
     - (a) fix the three in 7.3;
     - (b) defer all of them to Drag Automation Hardening;
     - (c) leave them as shipped, with no rule.
   - **Lean:** (a) for the three, as tier 4's kind of finding, and (b) for the nits.
   - **Ruled** (Nathan, 2026-12-23): (a) for the three, in 7.3, and (b) for the nits.
   - **Landed:** the nits, in Drag Automation Hardening's section for this close.

6. **`expectDrawnDone`'s polling may add a little wait.** **2a, open.**
   - **What happened:** in the rerun, the tests that read the helper ran 1–8% longer than in `qa-s51-p6-full2.json`. ATT-13.2 (`stub-checkbox.spec.ts`, through `expectChecks`) ran 1,144 → 1,455 ms, which is +27%.
     - A possible cause: `expect.poll` retries after 100, 250, 500 and 1,000 ms, where `toHaveCount` re-read sooner.
     - Load is also possible: the whole suite ran 4.7% longer, and the two other tests over 25% slower reach no changed helper. Those are `attached-children.spec.ts`'s ATT-1.17/ATT-1.9 (1,470 → 2,214 ms) and `blocked-site-data.spec.ts`'s mount test (1,436 → 1,864 ms).
   - **The Orchestrator's reading:** not the trial's "noticeably slower" stop. The other two slow tests don't reach the change, and the helper's files are within 8%. Nathan decides at review.
   - **Level:** a test helper (`tests/helpers/checkboxSurface.ts`).
   - **Options:**
     - (a) in 7.3, give the poll short `intervals`, then rerun the seven files that read it;
     - (b) defer it to Drag Automation Hardening;
     - (c) leave it as shipped, with no rule.
   - **Lean (the QA Engineer's):** (c). Take (a) if Nathan reads ATT-13.2's +311 ms as noticeably slower.
   - **Ruled** (Nathan, 2026-12-23): (c).

**The commit check, after the rerun:** passed.
- **The full suite:** 815 passed, 20 skipped, 0 failed, 0 flaky (`tests/output/qae-s51-c72-full2.json`), on a tree of the six files over `fc7dd779`, each byte-identical to the reviewed tree.
- **The coverage report:** no findings (`tests/output/qae-s51-c72-catalog-report.md`).
- **The Orchestrator's own `npm run check`:** passed every stage, with no accepts.
  - Its first run failed `test:unit` on `SqliteError: table workflow_template_phases has no column named is_terminal`. The Architect's runs had migrated the server tests' persistent `server/data/vitest-test.db` to 0016.
  - That database is ignored and rebuilt when it's missing, so the Orchestrator moved it to its scratchpad. The second run passed.

STAT-3.3's note needs no entry. The Test Reviewer finds that its Then does need "no item is created", and `tests/api/itemStatusWrites.spec.ts` asserts it, so there's no gap.

## Living-docs handoff

### From 7.1

**ID-bearing Vitest tests whose assertions or Given changed,** for 7.2's confirming pass. None of 7.1's own test edits carries an ID: the `StubRows.test.tsx` ghost test, A10's title and the checker's `node --test` files have none. Two shared setups changed, and the ID-bearing tests that read them are below. Each one's Given and its own assertions are as they were. What changed is the setup it reaches them by. Both take §3's second row, a checked helper swapped in, and each file ran green.

- **`server/tests/fixtures.ts`, `createWorkflowItemIn` and `createWorkflowItemWithNoWorkphase` (A18):** each now spreads `overrides` first and asserts the item it hands back. Both assert `trackingMode: 'workflow'` and `workphaseId: null`. `createWorkflowItemIn` also asserts `position: null`, `parentId: null` and its `projectId`. Read by:
  - `server/tests/routes/boards.test.ts`: "BCU-1.14: a project that comes to use a workflow, having used none, brings its items to the workflow's boards" (`createWorkflowItemIn`), and "BCU-4.9: a workflow that gains its first workphase files no item into it" (`createWorkflowItemWithNoWorkphase`, twice);
  - `server/tests/routes/items.crossProject.test.ts`: "ATT-5.19: an Active item that arrives in a project that uses a workflow is tracked by its saved choice" (`createWorkflowItemIn`);
  - `server/tests/routes/items.tracking.test.ts`: "STAT-2.4: a Free item is tracked by its saved choice, and by Quick where Workflow can't track it" (`createWorkflowItemIn`), and "STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow isn't refused where Workflow can't track it" (both builders).
- **`client/src/test/boardDndHarness.ts::overBoardState` (A17):** the hook now gets the board's real list readers (`getWorkphaseItems`, `getMergedColumnItems`, `getStatusItems`, `getAttachedChildren`) from `useItemManagement`, where it got `() => []`. Its one caller is `client/src/components/workflow/useBoardDnd.writes.test.ts`, whose ID-bearing tests are the three "DRAG-6.44: …" tests in "useBoardDnd: the Tracking choice a drop leaves". Each sends the same requests and draws the same state as before.

**Tests that moved:** none. **Known reds:** none (Results, 7.1).
