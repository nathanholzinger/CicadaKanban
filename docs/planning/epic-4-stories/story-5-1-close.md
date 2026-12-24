# Epic 4 Story 5.1 — the close

**Type:** story plan, Story 5.1's second part · **Written:** 2026-12-23 by the Architect, from Phase 7 of [Story 5.1's plan](story-5-1-quick-cards-on-the-board.md) · **Status:** approved (Nathan, 2026-12-23). The close's list is ruled, and its deferrals have landed. Step 2 is done, and the audit and the coverage review are committed (`5f6c8d37`). Next: Step 1's tag, then 7.1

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
| [The audit](../../audits/code-quality-audit-epic-4-story-5-1.md) | Findings #1–#56 and its notes for other roles, by the number this doc's list cites, and the Close-out table | Each batch, for its findings' Where and Fix |
| [The coverage review](../../audits/coverage-review-story-5-1.md) | The verdicts, and the test quality concerns this list cites as CR | The QA Engineer, and the Test Reviewer's confirming pass in 7.2 |

**A batch session reads:**
- root `AGENTS.md`;
- its persona;
- this doc's steps and its own batch;
- the audit's entries for its findings;
- the code those entries name.

## The steps

They run in order, and each ends with a stop for Nathan.

1. **Nathan commits the audit and the coverage review, and tags that commit** `epic-4-story-5-1-audited`, before any batch lands. That way the fixes fall in the next audit's range (`.claude/guides/audit-workflow.md`). Nothing but docs has changed since the audit's range end, `66e37eab`, so the tag marks the same code.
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
   - Story 5.1's plan, this doc, the audit and the coverage review go to `docs/archive/`.
   - The audit's scope folder is deleted, not archived, since the tags rebuild it.
   - The links to the four files from the docs this close's deferrals landed in (The close's list) are repointed to `docs/archive/` in the same change. `check:docs` doesn't read planning docs, so they're checked by hand.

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
| A24 | `boardStatusLinks` writes `renderedStatus`'s layering out again | [Quick Item Checkbox Behaviors](../tech-debt-stories/quick-item-checkbox-behaviors.md), "From Epic 4 Story 5.1's close" |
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
  - STAT-10.1 is `Planned` by design. Wiki item-status §7.2's passages stay Planned until Epic 8 confirms or replaces them ([`epic-8-decisions.md`](../epic-8-decisions.md)), so the check the Triage asked of the Test Planner is answered;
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

Written once 7.2's verdicts and the Triage's rulings are in. A fix to a server or client test is the Coder's, and one to a Playwright test the QA Engineer's.

## Code map

### 7.1

| File | Change |
|---|---|
| `scripts/check/verdict.mts` | A2's match in `report`; A35's `stripVTControlCharacters`; A37's plural |
| `scripts/check/verdict.test.mts` | A2's overlapping-accepts test; A5's fixture plural or comment |
| `scripts/check/hits.mts` | A4's comment; A21's `[error]` line |
| `scripts/check/hits.test.mts` | A21's crash line, if a test pins it |
| `client/src/components/BoardView.tsx` | A6's comment |
| `client/src/components/UnsortedBucket.tsx` | A8's comment |
| `client/src/lib/effectiveStatus.test.ts` | A7's comment |
| `client/src/components/StubRows.test.tsx` | A9's click |
| `client/src/test/boardDndHarness.ts` | A17's selectors |
| `server/tests/routes/items.test.ts` | A10's title |
| `server/tests/fixtures.ts` | A18's spreads and checks; A48's header |

### 7.2

| File | Change |
|---|---|
| `tests/ui/drag-quick-card.spec.ts` | A3's titles; A15's three sites; A41's one check |
| `tests/ui/quick-item-create.spec.ts` | A15's site |
| `tests/helpers/requestHarness.ts` | A15's `expectNamesNoWorkphase`; A14's `movesOf` |
| `tests/ui/card-checkbox-writes.spec.ts`, `tests/ui/stub-checkbox-writes.spec.ts` | A14's import |
| `tests/helpers/checkboxSurface.ts` | A22's scope |
| `tests/helpers/boardDragSurface.ts` | DRAG-5.24's status read; A23's comment |

## Results

## Review log

## Amendments

- **2026-12-23:** written by the Architect, from the audit, the coverage review and Story 5.1's open Triage. Nathan approved the ranks as proposed. The deferrals landed the same day: Quick Item Checkbox Behaviors, Drag Automation Hardening, API Test Hardening, Gate Run Time, Cross-Project Item Moves, Testing Process Revisit, `epic-7-decisions.md` and `mvp-deferrals.md`.
- **2026-12-23:** Step 2 is done. Story 5.1's plan has a Ruled line on each entry this list rules, its trial section's commit check gives `--accept`, and its handoff's two notes for the Architect and for Nathan are applied.

## Open questions

## Triage

## Living-docs handoff
