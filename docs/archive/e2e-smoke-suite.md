# E2E Smoke Suite

**Type:** tech-debt story. It changes how the Playwright suite is organized and run, not what the app does, so it closes by the gate and its own acceptance. Nathan scoped an audit for it (2026-11-23), whose Fix Now is Batch 4 · **Written:** 2026-11-09 by the Architect, from the [E2E run time round table](../round-tables/e2e-run-time-and-smoke-suite.md) · **Groomed:** 2026-11-22 by the Architect, from the round table and Nathan's goals for it · **Sequenced:** on the runner from [Parallel E2E Workers](../../archive/e2e-parallel-workers.md); Epic 3.5 Story 10, which it waited for, has closed. [Drag Automation Deferrals](deferrals/drag-automation-deferrals.md) waits for it · **Ready for:** the close (smoke's three timed runs and the full suite), then Nathan's sign-off; Batches 1–4 are committed, and the Architect's grep-refusal line in testing-strategy awaits Nathan's review

## Goal

Give the build loop two fast ways to run the Playwright suite, so the full suite runs only where it gates a decision:
- **A smoke run** that finishes in under 90 seconds and answers one question: did I break the wiring?
- **An area run** that runs the whole suite for one vertical area, or one suite inside it, so a session can go deep on the part of the code it's working in, plus smoke for everything else.

**Why:** the full suite takes 5.9 minutes on five workers (537 tests, 23 skipped; Batch 6a's run of the API contract follow-ups, `tests/output/compatibility-b6a-full.json`), and a session re-runs it many times. Most of those runs check for collateral damage, not a case. The cost is concentrated: drag tests are 79% of the summed time, and many are variants of one case. Vitest already proves much of the logic. And a smoke run built from stable tests is one people stop for.

**Out of scope:**
- Changing which tests exist or what they assert. A test gains tags; none is removed to make room for smoke.
- The test-plan catalog. Smoke and area membership are about running tests, not business rules, so no case gains a status for them.
- The runner's design, which Parallel E2E Workers built. Decision 11 changes only its default worker count.
- Shortening the drag tests' timers, and running `npm run check`'s phases side by side. Left for later says where each went.

## What the numbers say

From Batch 6a's full run, at five workers:

| Area (test-plan folder) | Case-ID prefix | Tests | Summed time |
|---|---|---:|---:|
| board-drag-interaction | `DRAG-` | 336 | 1,235 s |
| project-tree | `TREE-` | 54 | 156 s |
| item-attachment | `ATT-` | 23 | 77 s |
| boards-columns-unsorted | `BCU-` | 11 | 20 s |
| item-positioning | `TC-` | 16 | 5 s |
| item-sheet | none yet | 0 | 0 s |
| No case ID, UI | — | 67 | 75 s |
| No case ID, API | — | 30 | 2 s |

- **Wall time** is 355 s against 330 s for the busiest worker, so start-up and the last worker's tail cost about 25 s. A one-worker run starts in about 5 s (the close's surface run: 40 s wall, 36 s of tests).
- **Per test** at five workers: median 2.3 s, 90th percentile 5.7 s, slowest 28.8 s (ATT-12.3). Contention roughly doubles the one-worker times the round table measured.
- **The API specs aren't free any more.** The round table counted them at 1.2 s together. Batch 4's two matrix tests, ATT-12.1 and ATT-12.3, take 45 s.
- **The tests with no case ID** are 97, in 23 files: the project page, the boards layer, workflow inheritance, the sidebar, and most API specs. One test carries IDs from two areas (ATT and DRAG).

## Decisions

Proposed at grooming from the round table's leanings and Nathan's goals, with Nathan's rulings on decisions 2, 7 and 8 (2026-11-22), and decisions 5 and 11 (2026-11-23).

1. **Three ways to run, and no fixed middle tier.**
   - **Smoke,** `npm run test:e2e:smoke`: the tests tagged `@smoke`. It stops at its first failure (`--max-failures`), since a red smoke run has already said what it needs to.
   - **Area,** `npm run test:e2e:area -- <area or suite> …`: smoke first, then every test in the named areas or suites that smoke didn't run. A red smoke stops the run before the area starts. `--only` drops the smoke, and the area's smoke-tagged tests then run with it.
   - **Full,** `npm run test:e2e`, unchanged.
2. **The budget:** smoke finishes in under 90 seconds, wall time with the stacks' start-up included, at its own two workers (decision 11), as the slowest of three consecutive runs with retries off (Nathan). About 20 s of it is start-up and the last worker's tail, which leaves about 70 s of tests. An overrun calls for a selection review, never a weaker assertion.
3. **Areas follow the test-plan folders, and a test's area comes from its case IDs.** Every catalogued test's title already starts with its IDs, so membership can't drift from the catalog.
   - **An area** is a folder and its prefix: `DRAG-`, `TREE-`, `ATT-`, `BCU-`, `TC-`. `item-sheet` has no cases yet.
   - **A suite** narrows it, by an ID's suite number: `DRAG-7` is the overflow row and hierarchy modal. The drag area is too big (about 4 minutes) to be the only way in.
   - **A test with no case ID** carries an area tag in its details: `test('…', { tag: ['@area-project-tree'] }, …)`. Tags never go in a title, which still starts with its IDs.
   - **A test with IDs from two areas** is in both.
   - **A check fails a test no area reaches,** in `npm run check`, beside the catalog checks.
4. **What goes in smoke:**
   - **One test per seam,** the cheapest stable one that proves the seam end to end. The seam map below is a first draft; the QA Engineer refines it with the selection.
   - **Every consequence on the Planner's list** has a smoke test too: a write persists; ordering and hierarchy survive it; an invalid action is refused with no write; a stop or cancel leaves no write; a refused write recovers visibly.
   - **Not in smoke:** a test that has failed in a recent run, and a test whose cost is its breadth. ATT-12.1 and ATT-12.3 stay in full; smoke takes one cheap API test per request rule instead.
   - **Existing tests are tagged.** The first selection writes no flow test. A later one needs Nathan's approval, and carries a case ID only if its setup and assertions prove that case.
   - **Priority is an input,** but not every P0 test belongs in smoke.
5. **The seam map, first draft:**
   - the stacks are up: an API read, and a page load through the client's proxy;
   - each write the UI makes: an item's create, its Sheet edit, its move by drag and its delete; a project's create and its sidebar move; a board's and a column's create and edit;
   - the reindex fold: a write whose answer carries `reindexed`;
   - the board drag: each context and each layer (Card, Stub, Descendants), a pop out and a zoom in, an attach and a detach, the hierarchy modal, the overflow row, the carried branch, the forced stop, and preview reconciliation;
   - the sidebar's tree drag, and the depth cap on a create;
   - boards and columns: a column's range, and Unsorted filing;
   - workflow inheritance on the project page;
   - the API's request rules: a body that isn't an object, a field of the wrong type, and a reference that names no row. Smoke tests the reference only. The other two stay recorded gaps, since `server/tests/contracts/requestEnforcement.test.ts` covers them on every operation in `npm run check`, and their sentinels are deferred to [API Test Hardening](deferrals/api-test-hardening.md) (Nathan, 2026-11-23).
6. **Keeping smoke stable and current:**
   - **One unexplained smoke failure** means investigation, not a skip or a retry to green.
   - **A test confirmed intermittent leaves smoke,** and stays in full. Its seam goes to another test, or onto the map as a gap. It comes back after a fix and 20 clean repeats (`--repeat-each 20`) at the default worker count.
   - **A story that adds a seam** tags a smoke test for it, and its full run's record reports smoke's time. A story that pushes smoke over budget re-selects.
   - **The QA Engineer proposes the selection and the seam map, and Nathan approves.** No Test Reviewer or Reconciler step: smoke membership isn't catalog coverage, and the MVP keeps review loops light.
7. **When each run is used** (Nathan):
   - **The build loop:** smoke and area runs as wanted, with no rule.
   - **A batch's stop,** an audit fix batch's included, that changes app or test code: smoke, plus the areas it touched. The full suite no longer runs at a batch's stop.
   - **A story's close:** the full suite, as the coverage review's green run, and again before sign-off if anything changed since.
8. **One test per case lifts at this story's close** (Nathan). The QA Engineer may give a case more than one test where a variant is worth its runtime: the smoke budget and area runs keep the loop fast however large the full suite grows. No rule watches the full suite's time: Nathan calls a review when a run feels too long. Drag Automation Deferrals can then be scheduled.
9. **Small runner aids, in:** `--max-failures` on the smoke run; `--last-failed` documented as a diagnosis aid, never a gate; and `trace: 'retain-on-failure'`, measured by two full runs on the same tree, one with it and one without, and kept if it adds under 10%, so a failure can be diagnosed without re-running it.
10. **The unit loop gets a quick run too** (Nathan). `vitest related <files>` (or `--changed`), run in the workspace the change is in, runs only the unit tests that import what changed. It's for use mid-change, as smoke is for E2E. `npm run check` stays the gate at every stop and at the close: `related` follows imports, so it misses what a change breaks without one, such as the contract tests that find routes at runtime, the docs check, and type errors in files whose tests didn't run.
11. **Worker counts, and the two phases run one after the other** (Nathan, 2026-11-23). A run's workers each start a server and a client, so more workers aren't always faster: smoke, with its 27 tests, is as fast on 2 workers as on 3 and slower on 4 or 5.
   - **Smoke always gets 2 workers.**
   - **An area run's second phase gets `min(4, ceil(sqrt(spec files)))`,** counting the spec files that hold at least one test the phase will run, from `--list`. That is 1 file → 1 worker, 2–4 → 2, 5–9 → 3, 10 or more → 4.
   - **The full suite gets 4,** as the runner's default: `DEFAULT_WORKERS` in `tests/helpers/slots.ts` (Nathan). So every run that names no count gets 4, a bare `npx playwright test --grep …` included. Batch 1d's runs are its first at 4.
   - **An explicit `E2E_WORKERS` overrides all three.**
   - **It's a rough rule, by design.** A file count can't see a file's size: a suite whose time is one long file gets workers it can't use (DRAG-1's fourth worker, say). That costs machine time, not wall time, and Nathan accepts it over tracking run times. The basis is in Batch 1c's Results: against the last full run's per-test times, the rule leaves none of 19 areas and suites more than 10% over the 4-worker estimate, where `round(sqrt)` left 5.
   - **No runner change.** The two phases run in turn because the runner's slots hold fixed ports, so two Playwright runs can't share them. The cost is smoke's 27 s on each area run.

## Left for later

Two speed-ups the round table raised that don't choose which E2E tests run, and where each went (Nathan, 2026-11-23):
- **Shortening the drag tests' timers** went to [Drag Automation Deferrals](deferrals/drag-automation-deferrals.md), as an analysis of where, and by how much, they can be shortened without making the tests flaky. The round table's premise, that many drag tests waited on the app's default timers, no longer holds: each spec seeds its own, most with popping off and a pop out at 150 ms. The facts and the cautions moved with it.
- **Running `npm run check`'s phases side by side** went to [Gate Run Time](deferrals/gate-run-time.md), for when the gate grows too slow. The unit loop's other lever, `vitest related`, is in this story (decision 10).

A third, from Batch 1c's worker-budget measurements: **running smoke and the area side by side** would save smoke's 27 s on each area run. It needs a slot offset in `tests/helpers/slots.ts`, which shifts the ports and database names so a second run takes slots 5 and up, plus separate `--output` folders and the database-cleanup reporter named on the command line. A temporary version of that patch ran about 40 concurrent runs without a clash, and was reverted. It's a runner change, so it waits for Nathan to call for it.

## Work, in batches

Each batch ends with `npm run check` and a stop for review and commit.

1. **The tags and the selection** (QA Engineer).
   1a. Area tags on the 97 tests with no case ID, and on any ID-bearing test whose area its IDs don't name.
   1b. The smoke selection: the seam map and the Planner's consequences, each with the test proposed for it and that test's time, or a gap. This goes in the plan for Nathan to approve before the `@smoke` tags land.
   1c. The `@smoke` tags, then three consecutive runs of `npx playwright test --grep @smoke` at each of several worker counts (3, 4 and 5 first, then 1 and 2), each with its wall time, and the worker-budget measurements behind decision 11.
   1d. `DEFAULT_WORKERS` from 5 to 4 in `tests/helpers/slots.ts`, with its comment (decision 11), then `trace: 'retain-on-failure'`, measured by two full runs at 4 on the same tree: the first with the trace setting as it is, the second with `retain-on-failure`. Trace stays if the second is under 10% slower. Local runs have no retries, so today's `on-first-retry` records nothing and the first run is one without traces. It is also the full suite's first time at 4, recorded beside Batch 6a's 355 s at 5. Measuring trace at one worker count, on one tree, keeps the worker change out of its cost.
   1e. Tag changes are details only, so a test's check is the gate (`.claude/guides/test-coverage-workflow.md` §3). The full suite's test list must not change.
2. **The run commands and the reachability check** (Coder).
   - A script in `scripts/` that turns area and suite names into one `--grep` over case IDs and area tags. Unless `--only`, it runs smoke first, on 2 workers, and stops there if it fails. Then it runs the area's tests that aren't tagged `@smoke`, on the worker count from decision 11, counted from `--list` over that same grep (a declared skip doesn't count). A phase with nothing to run is skipped. It sets each phase's count through `E2E_WORKERS`, never `--workers`, which testing-strategy's Running the tests rules out, and an `E2E_WORKERS` already set wins over both phases' counts. It passes the rest of its arguments to Playwright. With `node:test` tests: the worker table (0 files, 1, 2–4, 5–9, 10 or more), the `E2E_WORKERS` override, and the stop after a red smoke.
   - `test:e2e:smoke` and `test:e2e:area` in the root `package.json`, both through the script. Smoke is the script's first phase alone, so its 2 workers and `--max-failures` are set in one place: an npm script can't set a variable inline on Windows.
   - The check that every test is reachable by an area, reading test titles and tags the way the catalog report does, in `npm run check`.
   - `npx playwright test --list` through each area and one suite, compared with the titles' IDs and tags.
3. **The process** (Architect, with Nathan's approval).
   - `.claude/guides/testing-strategy.md`: "Running the tests" names the three runs and each one's worker count, which an explicit `E2E_WORKERS` overrides (decision 11), and `vitest related` for the unit loop (decision 10); a new section holds the smoke criteria, the seam map, the budget and the flaky rule; "How many tests a case gets" lifts one test per case (decision 8).
   - Which run each stop uses (decision 7): `.claude/guides/story-done-checklist.md`, `.claude/guides/audit-workflow.md` §8, and the Coder and QA Engineer personas.
   - Root `AGENTS.md`'s Running the App names the smoke and area commands, their worker counts and the full suite's 4, where it says five by default now, and `vitest related`.
   - `docs/planning/mvp-deferrals.md`'s drag row and Deferred stories lines, for Nathan (Open questions), and Drag Automation Deferrals' sequencing.
4. **The audit's fixes** (Coder). The [audit report](../../audits/code-quality-audit-e2e-smoke-suite.md) numbers the findings: Fix Now #1–#12, and five Watch List items Nathan took because each rides along with one (W2, W4, W5, W6 and W8, 2026-11-23). #13 went to [API Test Hardening](deferrals/api-test-hardening.md); the other Watch List items end with the report.
   - **Order:** `.claude/guides/audit-workflow.md` §8's, correctness, then a shared rule, then what's wrong about the code. A finding in a file an earlier batch already changes joins that batch, so each file is changed once: #5 is in 4a and #4 in 4b.
   - **Each batch** runs `/code-review` at medium before its check-in, then `npm run check` and the runs below, then a stop for review and commit.

   4a. **The runner's behavior: #3, #1, #2, #5, W4, W5 and W8,** in `scripts/e2e-run/`.
     - **#3 first, since #1 and #2 change the same lines.** `run.mts` builds each phase's arguments once, `['test', ...selection, ...passthrough]`, and the listing is those plus `--list --reporter=json`, so the listing counts what the run runs. As Nathan ruled (2026-11-23), `args.mts::parseArgs` refuses `-g`, `--grep`, `-G` and `--grep-invert`, alone or with `=value`, in either mode, with exit 2 and a message: narrow an area by a suite name, or run `npx playwright test` for anything else. The Architect adds the rule beside `--workers` in testing-strategy's Running the tests at this batch's stop.
     - **#1: a run that would test nothing fails** (Nathan, 2026-11-23).
       - No run gets `--pass-with-no-tests`, smoke's or an area's. Nathan's reason: none of the ways a run is scoped should select nothing, so an empty run means its setup is wrong, and a failure says so. The flag waits until a run is ever built that may rightly be empty.
       - **An area run whose names select no test that runs** exits 2 with a message saying so, as names with nothing to match already do (`run.mts:29-30`). Today it throws a stack trace instead. The listing moves ahead of smoke, so this failure comes before smoke's 27 s, not after.
       - **The listing itself** may take `--pass-with-no-tests`, so that an empty answer comes back as a listing the script can read. Without it, the empty answer is Playwright's exit 1, which a broken spec file also gives. It changes no run's outcome.
       - **Names that match nothing, or only declared skips,** fail.
       - **Names whose every runnable test is tagged `@smoke`** don't fail: smoke runs those tests, and the run notes that the area had nothing beyond smoke and returns smoke's status. Telling this apart from the failing cases is the Coder's call. One way is a second listing without the `@smoke` invert, run only when the first comes back empty.
       - **`run.test.mts` changes:**
         - The all-skipped case (lines 116-121) expects exit 2 before smoke.
         - The red-smoke case (95-101) expects the listing before smoke.
         - New cases for a listing that comes back empty, and for an area whose runnable tests are all `@smoke`.
     - **#2:** each phase's environment is built before its log line, and the line prints that environment's `E2E_WORKERS`, so a count the caller set is the one logged. A `run.test.mts` case: with `E2E_WORKERS=1`, both phases log 1.
     - **#5:** `args.mts`'s header says `--only` counts anywhere among the options after the names, in area mode only, and names the refusal.
     - **W4:** `main.mts` throws a spawn's `result.error` in both callbacks, and the listing's environment drops `PLAYWRIGHT_JSON_OUTPUT_FILE` beside `_NAME`, which Playwright reads first. About 3 lines. `main.mts` has no tests by design, so the hand runs below are its check.
     - **W5:** `grep.mts` exports `tagPattern(tag)`, the whole-word match it already builds for area tags (`(?![\w-])`), and `run.mts` greps and inverts `@smoke` through it. `run.test.mts`'s five `--grep=@smoke` literals (lines 39, 54, 68, 70 and 128) follow.
     - **W8:** `args.test.mts` gets the four-line `errorOf` the other scripts' `args.test.mts` files have, for its five casts, and its `resolveName` block (lines 42-66) moves to a new `areas.test.mts`.
     - **Size and risk:** 4 runner files (`run.mts`, `main.mts`, `args.mts`, `grep.mts`) and 3 test files, one of them new. About 20 lines of runner code; the rest is tests. Only how the runner builds Playwright's command line, and what it logs, changes. No app code or Playwright test changes.
     - **The stop's runs:**
       - `npm run test:e2e:smoke`, and `npm run test:e2e:area -- TREE-4` (Batch 2's small one, about 45 s).
       - The audit's scenarios by hand, each with its output:
         - `npm run test:e2e:area -- TC-X` and `-- DRAG-77` each exit 2 with the message, before smoke starts.
         - TREE-4 with `E2E_WORKERS=1` logs 1 worker for both phases.
         - `npm run test:e2e:area -- TREE -g modal` exits 2 before anything runs.

   4b. **The shared grammar and the copies: #10, #11, #12, #4 and W6.**
     - **#10:** `scripts/check-docs/repoIndex.mts` exports the suite part as `CASE_SUITE` and builds `CASE_ID_TAIL` from it. `grep.mts` imports `CASE_ID` and `CASE_SUITE` and drops `SUITE_PART` and `ANY_ID`. `areas.mts` builds `SUITE_NAME` from `CASE_SUITE` with the `i` flag, since a command-line name takes any case. `e2e-run` already imports from `check-docs`, so the dependency direction doesn't change.
     - **#11:** `check-reachability.mts` counts through `carriers.mts::countTests`.
     - **W6:**
       - `carriers.mts` exports `carriedIds(declaration)`, the IDs a test carries from its own and its `describe`s' openings. `carriersByCase` and `reachability.mts`'s two copies (lines 48 and 58) call it.
       - `repoIndex.mts` gets `casePrefix(id)` beside `CASE_ID`, for its own line 57 and `reachability.mts` lines 31 and 60.
       - `areas.mts` gets `areaTag(folder)` and `folderOfTag(tag)`, for `grep.mts:28` and `reachability.mts` lines 53 and 59.
     - **#4:** `grep.mts`'s header, rewritten with the imports. An ID counts inside a colon-ended ID list anywhere in the title path, since Playwright greps the whole path. That's looser than `carriers.mts::leadingIds`, which reads only a title's opening. A `describe`'s tags follow that `describe`'s own title in the path. `grep.test.mts:6-7` says the same.
     - **#12:** `PATCH /items/:id/move`'s two 400s call `refuse`, which is already imported (`routes/items.ts:313-316` and 320-323). `refuse` writes the same status and body, so no response changes.
     - **Size and risk:** about 9 files, all in `scripts/` but the route. About 40 lines, most of them a call replacing an expression. The risk is the grep: rebuilt from the shared constants, it must select exactly the tests it did.
     - **The stop's runs:**
       - `npm run check:e2e-areas` reports 406 tests and no findings, as in Batch 3.
       - `npm run test:e2e:area -- <name> --only --list` gives Batch 2's counts for the six areas and for DRAG-7, TREE-4 and TC-5a.
       - #12 changes app code, so `npm run test:e2e:area -- TC`: smoke, then item-positioning, whose cases include the move's refusals. The drag specs send the move route only writes it accepts, so the drag area isn't touched.

   4c. **What's wrong about the code: #6, #7, #8 and #9, with W2.**
     - **#6:** `server/src/schemas/items.ts:4` names `parseTypedField` and `parseReferenceField`, which `routes/items.ts` reads an item's fields through.
     - **#7:** `lib/mcpTools.ts:111` says anything else is forwarded as it is, "except that a `type` left out goes as `null`". `mcpTools.test.ts:323`'s title says the same: "an argument left out is not sent, except create_item's type, which goes as null; a null is sent". Its assertions don't change.
     - **#8:** `parseParity.test.ts:265-267` says the surface is probed with the three it names and "two near misses (a wrong case and a trailing space)".
     - **#9:** `mcpTools.test.ts:86-87`: "A field the REST schema leaves unknown claims no kind: it is skipped for kind and nullability, though its requiredness is still compared. No mapped field is one today."
     - **W2:** `DEFAULT_WORKERS` (`tests/helpers/slots.ts`) and `AREA_MAX_WORKERS` (`scripts/e2e-run/workers.mts`) are the same ceiling, and each comment says the other changes with it. `slots.ts` drops its smoke clause, since `workers.mts` sets smoke's count and says why. `slots.ts` is in `tests/`, and Nathan cleared the Coder to edit it here (2026-11-23).
     - **Size and risk:** 6 files, about 12 lines, comments and one test title. Nothing runs differently, so the stop runs `npm run check` alone, with no E2E run.

## Code map

| File | Batch | Change |
|---|---|---|
| `tests/ui/*.spec.ts`, `tests/api/*.spec.ts` | 1 | Area tags on tests with no case ID; `@smoke` on the selection |
| `tests/helpers/slots.ts` | 1 | `DEFAULT_WORKERS` from 5 to 4, and its comment |
| `playwright.config.ts` | 1 | `trace: 'retain-on-failure'`, if it measures cheap |
| `scripts/` (a new run script and its tests) | 2 | Area and suite names to a `--grep`; the two phases and the worker count; the reachability check |
| `package.json` | 2 | `test:e2e:smoke`, `test:e2e:area`, both through the script |
| `.claude/guides/testing-strategy.md` | 3 | The runs and their worker counts, `vitest related`, smoke's criteria, seam map, budget and flaky rule; one test per case lifted |
| `.claude/guides/story-done-checklist.md`, `.claude/guides/audit-workflow.md`, `.claude/personas/coder.md`, `.claude/personas/qa-engineer.md` | 3 | Which run each stop uses |
| `AGENTS.md` | 3 | The smoke and area commands, the worker counts, and `vitest related` |
| `docs/planning/mvp-deferrals.md` | 3 | The rows that lift with one test per case (Nathan) |
| `scripts/e2e-run/run.mts`, `main.mts`, `args.mts`, and `run.test.mts`, `args.test.mts`, a new `areas.test.mts` | 4a | The listing and the run built from one argument list; the listing before smoke, and an area that would test nothing fails; the logged counts; the grep refusal; a spawn's error; `@smoke` as a whole word |
| `scripts/e2e-run/grep.mts`, `areas.mts`, `reachability.mts`, `check-reachability.mts`, `scripts/check-docs/repoIndex.mts`, `scripts/report-catalog/carriers.mts` | 4a, 4b | `tagPattern`; `CASE_SUITE` and `casePrefix`; `carriedIds`; `areaTag` and `folderOfTag`; `countTests` called; `grep.mts`'s header |
| `server/src/routes/items.ts` | 4b | The move's two 400s through `refuse` |
| `server/src/schemas/items.ts`, `server/src/lib/mcpTools.ts`, `server/tests/contracts/mcpTools.test.ts`, `server/tests/contracts/parseParity.test.ts` | 4c | Comment, header and test-title text |
| `tests/helpers/slots.ts`, `scripts/e2e-run/workers.mts` | 4c | The shared worker ceiling's comments |

## Acceptance

- `npm run test:e2e:smoke` finishes in under 90 s wall, start-up included, in each of three consecutive runs on its 2 workers, with retries off and no failure.
- Every seam on the map, and every consequence on the Planner's list, has a smoke test or a recorded gap.
- For each area and one suite, `npm run test:e2e:area -- <name> --only --list` lists exactly the tests whose titles carry its IDs, plus those tagged for it.
- An area run's worker count follows decision 11, pinned by the script's tests.
- `npm run test:e2e` runs on 4 workers when no `E2E_WORKERS` is set.
- The reachability check passes and runs in `npm run check`.
- The full suite's test list is unchanged: the same tests, the same 26 skips.
- `npm run check` and `npm run test:e2e` pass.
- Every required finding of the audit has a disposition in its Close-out, and #13 is in API Test Hardening's Inbound deferrals.

## Results — Batch 1c

**Session:** QA Engineer, 2026-11-23, picking up a session that stopped at the usage limit with the tags mostly written. Batch 1a is committed as `00853e04`; Batch 1b's [selection](e2e-smoke-suite-selection.md) is the membership, taken as approved by Nathan's request to tag it. Committed as `5460cf5e`.

**What the earlier session left:** all 27 selected tests carried `@smoke`, but DRAG-6.8's tag sat on the loop's four variants, so `--grep @smoke` selected 30. It now tags only S25, "Escape … with write 1 still in flight". Prettier had also re-wrapped three tests into the `test(title, { tag }, fn)` form (TREE-4.7, TREE-5.3, DRAG-6.15's loop), which is a re-indent of unchanged bodies.

**The tags:** 27 `@smoke` details across 19 files, S01–S27 as proposed. Where a loop generates variants, the tag is conditional so only the named variant is in smoke: DRAG-7.15 (held from below, gap below R, with a child), DRAG-4.18/4.32/5.9 (the invalid release), DRAG-6.15/6.16/6.20 (a failed item drop in a column), DRAG-6.8 (Escape, write 1 in flight) and BCU-5.6 (not BCU-5.7). `npx playwright test --grep @smoke --list` selects 27 tests, no skips.

**The full list is unchanged:** `--list` before (`tests/output/smoke-b1a-after-list.json`) and now matches on file, title, project and expected status: 560 tests, the same 26 skips.

**The runs:** `npx playwright test --grep @smoke --retries 0`, nine in a row, three per worker count, each with its own stacks. All 27 passed in every run; none failed, was flaky or skipped. Wall time is the enclosing process's, stacks' start-up and shutdown included.

| Workers | Run 1 | Run 2 | Run 3 | Average wall | Slowest | Average Playwright time |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 39.78 s | 39.64 s | 40.27 s | **39.90 s** | 40.27 s | 38.99 s |
| 2 | 27.26 s | 27.47 s | 27.40 s | **27.38 s** | 27.47 s | 26.53 s |
| 3 | 26.33 s | 27.52 s | 27.67 s | **27.17 s** | 27.67 s | 26.23 s |
| 4 | 29.43 s | 29.59 s | 29.25 s | **29.42 s** | 29.59 s | 28.46 s |
| 5 (default) | 32.22 s | 32.83 s | 32.72 s | **32.59 s** | 32.83 s | 31.62 s |

- **Acceptance:** at the 2 workers decision 11 gives smoke, the slowest run is 27.47 s against the 90 s budget, about 62 s of headroom. At the default five it was 32.83 s.
- **More workers are slower here.** Each worker starts its own server and client, and 27 tests are too few to repay that. Two workers matches three, and one worker is about 12 s slower. Smoke's time is set by its longest file, so more workers only add start-up. That is why decision 11 fixes smoke at 2.
- **S20 and S21,** the variable ones in Batch 1b, passed all nine runs. Their per-test times are in `tests/output/smoke-b1c-w*-r*.json`.
- Reports and logs: `tests/output/smoke-b1c-w{3,4,5}-r{1,2,3}.json` and `.log`, and `smoke-b1c-process.json` for the wall times.

**The worker budget, behind decision 11:** Nathan asked how 3–4 workers should be split. Everything below is on this machine (8 logical cores), retries off, and the raw files are `tests/output/smoke-budget-*`. The drivers and the analysis are `tests/output/smoke-b1c-pair-driver.js` and `smoke-b1c-worker-formula.js`.
- **Smoke beside an area, run at the same time,** with a temporary slot offset that is reverted. The smoke pool ran `@smoke` minus the area's tests, so nothing ran twice. Wall is the slower pool; every run passed.

  | Area (spec files, tests) | Smoke + area workers | Runs | Wall | Smoke pool |
  |---|---|---:|---:|---:|
  | TREE-4 (1, 7) | 2 + 1 | 3 | 28.3 s | 28.3 s |
  | TREE-4 (1, 7) | 3 + 1 | 3 | 27.8 s | 27.9 s |
  | project-tree (17, 108) | 2 + 1 | 3 | 181.7 s | 29.3 s |
  | project-tree (17, 108) | 1 + 2 | 3 | 113.3 s | 43.8 s |
  | project-tree (17, 108) | 2 + 2 | 3 | 120.5 s | 33.3 s |
  | DRAG-8 (1, 12) | 2 + 1 | 2 | 97.5 s | 32.8 s |
  | DRAG-8 (1, 12) | 3 + 1 | 2 | 97.0 s | 31.2 s |
  | drag area (28, 373) | 1 + 2 | 1 | 581.7 s | 20.5 s |
  | drag area (28, 373) | 1 + 3 | 1 | 427.2 s | 21.3 s |

  The area decided the wall every time except for a tiny one. A one-file area can't use a second worker, because a file is the scheduling unit (`fullyParallel` is false): DRAG-8 took 97 s whatever smoke had.
- **The drag area alone, 3 against 4 workers** (347 runnable tests): 3 workers took 456.6 s and 415.9 s, and 4 took 349.4 s and 350.6 s. The 4-worker runs were also steadier. The first 3-worker run had two failures: DRAG-8.2 hit its 90 s timeout and DRAG-4.1/4.15's B01 missed a 5 s wait. Both normally pass in 5–8 s, neither failed in the other seven drag runs, and Visual Studio closed mid-run. A stall is likely but not shown, so that run's 456.6 s is left out of the 3-worker figure of about 421 s (with the 427 s of the 1 + 3 pair). If either test fails again, decision 6's rule applies: investigate, don't retry to green. Going from 3 to 4 workers saves about 70 s (17%); from 2 to 3 saved about 160 s.
- **The rule, tested offline.** Each area and suite was given the spec files holding its tests and costed from the last full run's per-test times (`compatibility-close-full-e2e.json`), scheduling the biggest file first. The estimate matched three measured runs: DRAG-8 on 1 worker 109 s against 97 s, the drag area on 4 workers 323 s against 350 s, project-tree on 2 workers 115 s against 113 s. Against the 4-worker estimate, `ceil(sqrt(files))` left 0 of 19 areas and suites more than 10% over, with 2.68 workers on average. `round(sqrt(files))` left 5 over (DRAG-5, DRAG-7, DRAG-3, TREE-1, TREE-2, the worst by 50 s) at 2.26. The estimates use the last full run's contended times, so they run high at low worker counts; they rank the rules, they don't predict a run.

**Still open:** the two request-rule gaps, G1 (a body that isn't an object) and G2 (a field of the wrong type), stay recorded gaps. Nathan hasn't chosen the two new API sentinels, so none was written.

**Checks:** a metadata-only change, so the gate is the check (Batch 1e): the full list is unchanged and no assertion, title, case ID or skip changed. `npm run check` passed: server, client and 328 script tests, with type checks, lint, docs and format. Log: `tests/output/smoke-b1c-check.log`. It needs an uppercase `C:` start directory; the first attempt, from a lowercase one, hit the known Vitest runner failure.

## Results — Batch 1d

**Session:** QA Engineer, 2026-11-23, after 1c's commit. Built, not committed.

**The default:** `DEFAULT_WORKERS` is 4 in `tests/helpers/slots.ts`, and its comment says why (each worker starts its own stack, so more aren't always faster) and that `E2E_WORKERS` overrides it. Nothing else read the old 5: `worker-isolation.spec.ts` takes its count from `workerCount()`. The docs that still say five (`AGENTS.md`, `testing-strategy.md`) are Batch 3's.

**The trace measurement,** two full runs at 4 workers on the same tree, retries off, one after the other (`tests/output/trace-b1d-run1-off.json` and `trace-b1d-run2-retain.json`, each with a `.time.txt`):

| Run | Trace setting | Wall | Passed | Failed | Skipped |
|---|---|---:|---:|---:|---:|
| 1 | `on-first-retry` (records nothing with no retries) | **362.6 s** | 534 | 0 | 26 |
| 2 | `retain-on-failure` | **529.2 s** | 517 | 17 | 26 |

- **Trace is not kept,** and `playwright.config.ts` stays at `on-first-retry`. Run 2 took 46% longer, against the 10% the rule allows. Failures aside, the 517 tests that passed in both runs took 1,262 s summed in run 1 and 1,731 s in run 2, 37% more, with a median per-test ratio of 1.39. `retain-on-failure` records a trace for every test and discards it after a pass, so every test pays for it.
- **The full list is unchanged,** and 4 workers is the suite's first time at it: run 1 ran 560 tests, 534 passed and the same 26 skipped, as in 1c. Against Batch 6a's 355 s at five workers, four is 7.6 s (2%) slower wall.
- **Run 2's 17 failures,** all drag specs, in `drag-7-hierarchy-modal`, `drag-7-modal-hold`, `drag-7-overflow-row`, `drag-8-carried-branch`, `drag-layer-transitions`, `drag-locked-contexts` and `drag-target-classification`: DRAG-7.10, 7.16 (two), 7.17, 7.4/7.2, 8.3, 8.2 (a 90 s timeout), 1.5 (two), 1.17, 1.33, 1.36, 1.20, 2.4, 2.17, 2.20 and 2.23. All 17 passed in run 1. Most are a wait or an expectation on a drag in flight, which a slower run can miss. **Not shown:** that tracing caused them. The machine was also running other applications, and run 2 was not repeated.
- **DRAG-8.2 failed again,** which Batch 1c said calls for investigation. Its file, `drag-8-carried-branch.spec.ts`, alone at one worker passed all 10 tests in both settings: 105.5 s with `--trace retain-on-failure` and 95.3 s with `--trace off` (about 10% slower). DRAG-8.2 and 8.3 failed only in the loaded, traced full run, and DRAG-8.2 passed in the full run without trace and in 1c's every run but the one with Visual Studio closing. So it is load-sensitive, not broken. It goes to Drag Automation Deferrals' timer analysis if it fails in a run without trace.

**Checks:** `npm run check` passed with `slots.ts` as the only code change (server, client and 328 script tests). Log: `tests/output/trace-b1d-check.log`.

## Results — Batch 2

**Session:** Coder, 2026-11-23. Built, not committed. Batch 1 was re-checked first: the full `--list` is 560 tests with the same 26 skips as the 1a baseline (`tests/output/smoke-b1a-after-list.json`, no differences by file, title, project and expected status), `@smoke` selects 27, `DEFAULT_WORKERS` is 4 and `playwright.config.ts` stays at `on-first-retry`, as 1d's measurement ruled.

**The commands:** `npm run test:e2e:smoke` and `npm run test:e2e:area -- <area or suite>… [--only] [playwright args]`, both through `scripts/e2e-run/main.mts`.
- **Names** are an area by folder or prefix (`project-tree`, `TREE`, any case) or a suite by its ID (`DRAG-7`, `TC-5a`, `TC-X`). They are the arguments before the first option; everything else goes to Playwright, `--only` aside.
- **The grep** is one pattern per run (`grep.mts`). An ID counts only inside a title's ID list that ends in a colon, the way `report-catalog` reads a title, so a prose mention doesn't select a test. A whole area also takes its `@area-<folder>` tag. A suite takes IDs only, since a tagged test has no suite number.
- **The phases** (`run.mts`): smoke is `--grep @smoke --max-failures=1` on 2 workers, a caller's own `--max-failures` winning. A red smoke stops the run. The second phase is the area's grep with `--grep-invert @smoke`, on `areaWorkers(spec files)` from a `--list` over that same grep, skips excluded. `--only` runs one phase, the area's smoke-tagged tests included. A second phase with nothing to run is skipped with a note. Counts go through `E2E_WORKERS`, and one already set wins over both phases.
- **The listing** drops `PLAYWRIGHT_JSON_OUTPUT_NAME` from its environment, so a run that names its evidence file can't have it overwritten by the listing's JSON.
- **Playwright prints nothing to the terminal,** on any of the runs, because the config's reporters are the HTML, the JSON and the database cleanup. A red run shows as an exit code and in the report. That is the runner as it was; a console reporter is a runner change, so it went to [E2E Console Reporter](deferrals/e2e-console-reporter.md), deferred (Nathan).

**The reachability check:** `npm run check:e2e-areas`, run by `npm run lint` (so by `check`). It fails a Playwright test that has neither a case ID of an area nor an `@area-<folder>` tag, from the test or a `describe` around it, and a tag that names no area. It also holds `areas.mts` to the catalog: every test-plan folder has a row, and a folder's cases carry its row's prefix. To read tags, `check-docs/extract.mts::testDeclarations` gained `tags`. It reports 406 declared tests and no findings.

**Verified against the real suite:**
- `area <name> --only --list` lists exactly the tests whose title path carries the area's or suite's IDs, plus the tagged ones, for all six areas and for DRAG-7, TREE-4 and TC-5a: 373, 69, 222, 203, 36, 108, 94, 7 and 2 tests. The expected sets were read from the full JSON listing, not from the grep's own logic.
- `npm run test:e2e:smoke`: 27 passed, exit 0, 27.2 s wall.
- `npm run test:e2e:area -- TREE-4`: smoke on 2 workers, then TREE-4's other 6 tests (one is smoke) on 1 worker; 44.5 s wall, exit 0.

**Tests:** 50 new `node:test` cases in `scripts/e2e-run/` (the worker table and the override, the stop after a red smoke, the grep against title paths, the names, the listing, the reachability and table checks) and one in `extract.test.mts`. `npm run check` passed: 378 script tests, with type checks, lint, docs and format. Log: `tests/output/batch2-check.log`.

## Results — Batch 3

**Session:** Architect, 2026-11-23, after Batch 2's commit (`9bd35cdf`). Built, not committed.

**What changed:**
- **`.claude/guides/testing-strategy.md`:**
  - Running the tests now covers `vitest related`, the three Playwright runs and their names, each run's worker count and `E2E_WORKERS` over all of them, the silent terminal, the area run's shared report, and `--last-failed` for diagnosis only. It also says which run each stop uses.
  - A new section, Smoke and areas, holds the areas and their tags, the reachability check, smoke's criteria and budget, the seams with G1 and G2 as gaps, and the rules that keep smoke stable and current. It lists seams, not tests: the `@smoke` tags are the membership.
  - "How many tests a case gets" lifts one test per case.
- **Which run each stop uses**, pointing to testing-strategy:
  - `story-done-checklist.md`: the coverage review's green run is the full suite, an audit fix batch takes the stop's E2E run, and before sign-off the full suite passes again if anything changed. A tech-debt story that changed app or test code also passes the full suite, since a batch's stop no longer runs it.
  - `audit-workflow.md` §8: the stop's E2E run replaces `test:e2e`.
  - The Coder persona: the stop's area run, plus `vitest related` and smoke mid-phase.
  - The QA Engineer persona: the stop's E2E run. It also now owns the smoke selection and the area tags, takes a smoke test that proves intermittent out of smoke, puts area tags on new tests, and loses the one-test-per-case limit.
- **Root `AGENTS.md`:** the three commands, their worker counts, `check:e2e-areas` in lint, and `vitest related`.
- **Drag Automation Deferrals:** sequenced for Nathan to schedule at this story's close, with an amendment.

**Not changed:** `docs/planning/mvp-deferrals.md`, whose entries only Nathan edits (Open questions), and `docs/test-plans/README.md`, which is the Test Planner's (Handoff). The trace setting needed nothing written, since Batch 1d didn't keep it.

**The lift's timing:** decision 8 lifts one test per case at the close, and Batch 3's guide text lifts it as soon as it's committed. Only the close's full run lies between.

**Checks:** `npm run check` passed: 1,496 server, 1,110 client and 378 script tests, with type checks, lint (`check:docs` 581 files and `check:e2e-areas` 406 tests, no findings) and format. Log: `tests/output/batch3-check.log`. The first attempt, from a lowercase `c:` start directory, hit the known Vitest runner failure.

## Results — Batch 4a

**Session:** Coder, 2026-11-23, after the audit's report. Built, not committed. `/code-review` at medium found four nits and no defect; none changed the code, bar one wording (below).

**What changed** (`scripts/e2e-run/`):
- **#3:** `parseArgs` refuses `-g`, `--grep`, `-G` and `--grep-invert`, alone or with `=value`, in both modes, with exit 2: "`<flag>` is not passed through: narrow an area by a suite name, or run npx playwright test". It also refuses a short flag with its value attached (`-gmodal`), which is the same flag. `run.mts` builds each phase's arguments once, and the listing is those plus `--pass-with-no-tests --list --reporter=json`, so the listing counts what the run runs.
- **#1:** the area is listed before smoke.
  - Names that select nothing, or only declared skips, exit 2 with "the names and options select no test that runs", before smoke starts. They are also refused with `--only`. "And options" is there because a passthrough such as `--last-failed` can empty the listing too.
  - When the first listing is empty and `--only` isn't set, a second listing without the `@smoke` invert tells the cases apart. If it has runnable tests, they are all smoke's: the run notes that, runs smoke alone and returns its status.
  - The listing alone takes `--pass-with-no-tests`, and no run does.
- **#2:** each phase's environment is built before its log line, which prints that environment's `E2E_WORKERS`.
- **#5:** `args.mts`'s header says `--only` counts among the options after the names, in area mode only, and names the refusal.
- **W4:** `main.mts` throws a spawn's `result.error` in both callbacks, and the listing's environment drops `PLAYWRIGHT_JSON_OUTPUT_FILE` beside `_NAME`. Playwright reads the file variable first (`runner/index.js:1495`).
- **W5:** `grep.mts` exports `tagPattern(tag)`, which the area tags and `@smoke` both go through.
- **W8:** `args.test.mts` has the four-line `errorOf`, and its `resolveName` block moved to the new `areas.test.mts`.

**Tests:** 10 new `node:test` cases and the existing ones changed as the plan lists: the all-skipped case, the red-smoke case, and the listing before smoke. New cases cover a listing that comes back empty (with and without `--only`), an area whose tests are all smoke's (green and red), the logged counts with `E2E_WORKERS=1` and without, the listing's arguments equalling the run's, `tagPattern`, and the grep refusals in both modes. `npm run check` passed: 1,496 server, 1,110 client and 388 script tests, with type checks, lint (`check:e2e-areas`: 406 tests, 0 findings) and format. Log: `tests/output/batch4a-check.log`.

**The stop's runs,** through `npm run`, output in `tests/output/batch4a-runs.log` (copy of the scratchpad's):
- `test:e2e:smoke`: 2 workers, exit 0, 28.1 s.
- `test:e2e:area -- TREE-4`: smoke on 2 workers, then 1 spec file on 1 worker, exit 0, 45.8 s.
- `E2E_WORKERS=1` with `-- TREE-4`: logs `smoke: 1 worker` and `area: 1 spec file, 1 worker`, exit 0, 56.8 s.
- `-- TC-X` and `-- DRAG-77`: each exit 2 with the message in under 2 s, so before smoke.
- `-- TREE -g modal`: exit 2 in 0.4 s, nothing run. So do `smoke -G x` and `area TC-X --only`.
- `-- TC-5a`, whose two tests are both `@smoke`: notes there is nothing beyond smoke, runs smoke on 2 workers, exit 0, 30.1 s.

**Nits not taken:** an option value that starts with `-g` is refused as a grep (no real option has one); `E2E_WORKERS=0` is logged as set, and the caller's count still wins (Batch 2's rule); and the all-smoke note runs the whole smoke suite, not the area's part of it, as the plan has it.

## Results — Batch 4b

**Session:** Coder, 2026-11-24, after 4a's commit (`70220f73`). Built, not committed. `/code-review` at medium found nothing.

**What changed:**
- **#10:** `repoIndex.mts` exports `CASE_SUITE` and builds its private `CASE_ID_TAIL` from it. `grep.mts` imports `CASE_ID` and `CASE_SUITE` and has no `SUITE_PART` or `ANY_ID`. `areas.mts` builds `SUITE_NAME` from `CASE_SUITE` with the `i` flag.
- **#11:** `check-reachability.mts` takes its test count from `carriers.mts::countTests`.
- **W6:** `carriers.mts` exports `carriedIds(declaration)`, which `carriersByCase` and `reachability.mts` call. `repoIndex.mts` has `casePrefix(id)`, used by its own prefix list and by `reachability.mts` in two places. `areas.mts` has `areaTag(folder)` and `folderOfTag(tag)`, used by `grep.mts` and `reachability.mts`.
- **#4:** `grep.mts`'s header and `grep.test.mts`'s comment now say what the pattern does: it takes an ID list that ends in a colon anywhere in the title path, which is looser than `leadingIds`, and a `describe`'s tags follow that `describe`'s own title. The header gives `after DRAG-7.3: foo` as the example, and a new case in `grep.test.mts` pins it.
- **#12:** `PATCH /items/:id/move`'s two 400s call `refuse`. The response is unchanged.

**Tests:** 6 new `node:test` cases, in `carriers.test.mts`, `repoIndex.test.mts`, `areas.test.mts` and `grep.test.mts`. `npm run check` passed: 1,496 server, 1,110 client and 394 script tests, with type checks, lint (`check:docs` 582 files; `check:e2e-areas` 406 tests, 0 findings) and format. Log: `tests/output/batch4b-check.log`.

**The stop's runs:**
- **`check:e2e-areas`:** 406 tests, 0 findings.
- **The grep rebuilt from the shared constants selects the tests it did.** `area <name> --only --list` was compared with the same expected sets as Batch 2, read from a fresh full JSON listing: 373, 69, 222, 203, 36, 108, 94, 7 and 2 for the six areas, DRAG-7, TREE-4 and TC-5a, with no extras and none missing.
- **`npm run test:e2e:area -- TC`** (#12 changes app code): smoke on 2 workers, then item-positioning's 26 spec files on 4 workers, exit 0, 222.9 s. Log: `tests/output/batch4b-runs.log`.

## Results — Batch 4c

**Session:** Coder, 2026-11-24, after 4b's commit (`afce2264`). Built, not committed. `/code-review` at medium found four nits: three taken (a ragged comment wrap, an overlong comment line, and a comment whose "so" clause could be read as the null causing the API's refusal), one left (the two worker-ceiling comments say "for the full suite" and "for an area run", and both are true).

**What changed**, comment and title text only:
- **#6:** `schemas/items.ts`'s header names `common.ts::parseTypedField`, and `parseReferenceField` for a reference.
- **#7:** `mcpTools.ts`'s `create_item` comment says anything else is forwarded as it is "except that a type left out goes as null". `mcpTools.test.ts`'s title says "an argument left out is not sent, except create_item's type, which goes as null; a null is sent". Its assertions are untouched.
- **#8:** `parseParity.test.ts` says the surface is probed with the three it names and "two near misses (a wrong case and a trailing space)".
- **#9:** `mcpTools.test.ts` says an open field "is skipped for kind and nullability, though its requiredness is still compared".
- **W2:** `slots.ts` drops its smoke clause and says `AREA_MAX_WORKERS` is the same ceiling for an area run; `workers.mts` says `DEFAULT_WORKERS` is the same ceiling for the full suite. Each says to change the two together.

**Checks:** nothing runs differently, so no E2E run. `npm run check` passed: 1,496 server, 1,110 client and 394 script tests, with type checks, lint (`check:docs` 582 files; `check:e2e-areas` 406 tests, 0 findings) and format. Log: `tests/output/batch4c-check.log`. No schema description changed, so no contract regeneration.

**The audit's Close-out table** has a disposition for every required finding (Nathan cleared the Coder to fill it, 2026-11-24): #1–#12 fixed in Batches 4a–4c, and #13 deferred to API Test Hardening's Inbound deferrals, where it already is. The report's status stays open until the close archives it.

**Left for the close:** the Architect's grep-refusal line in testing-strategy (4a). The close also holds the full-suite run and acceptance's three-run smoke timing.

## Open questions

**For Nathan:**
- **`docs/planning/mvp-deferrals.md` and the lift.** Only Nathan edits an entry. He renamed the drag row "Drag automation not written now" (2026-11-23). "The same, outside the drag suites" reads "As the row above", so it follows with no edit. Two smaller changes are left, as the Architect proposes them:
  - **The row's cell** still covers "a test variant the case's Then doesn't name", every one of them. The catalog's How to use it gives a finding in a listed area one line in its destination and nothing else, so as written it still rules out the tests the lift allows. Proposed: "a test variant the case's Then doesn't name that the QA Engineer judges not worth its runtime".
  - **In Deferred stories,** Drag Automation Deferrals' "after the smoke suite" becomes ready for Nathan to schedule, and the E2E Smoke Suite's line goes at its close.

## Handoff

- **The round table** ([e2e-run-time-and-smoke-suite.md](../round-tables/e2e-run-time-and-smoke-suite.md)) stayed open until this grooming. It can move to `docs/archive/` now, at Nathan's word.

## Amendments

- **2026-11-22:** Groomed. The round table's leanings became decisions 1–9, with Nathan's two goals: smoke under 90 seconds, and an area run for going deep on the part of the code a session is working in. Area membership comes from case IDs, with tags only for tests that have none. The first selection, the run commands and the process changes are Batches 1–3. The current suite's numbers replace the round table's, including the API specs, which no longer cost a second.
- **2026-11-22:** Nathan ruled on three of the grooming's questions. The 90 seconds include the stacks' start-up (decision 2). A batch's stop runs smoke and the areas it touched, and the full suite runs at the story's close (decision 7). One test per case lifts at the close (decision 8).
- **2026-11-23:** Nathan routed Left for later's two items. Shortening the drag timers went to Drag Automation Deferrals as an analysis, since the specs already seed short timers of their own. `vitest related` came into this story as decision 10, written up in Batch 3. Running `check`'s phases side by side went to a new deferral story, Gate Run Time. No rule watches the full suite's time; Nathan calls a review when a run feels too long (decision 8). The three drag tests that failed in the API contract follow-ups' close run, DRAG-7.10's zoomed-in Free Card column variant, DRAG-7.29's side-highlight test and DRAG-8.1's, are skipped and deferred to Drag Automation Deferrals, so the suite now declares 26 skips.
- **2026-11-23:** Nathan ruled on worker counts (decision 11): smoke always on 2 workers, an area run's second phase on `min(4, ceil(sqrt(spec files)))`, the full suite on 4, and the two phases one after the other, so no runner change now. The area run is therefore smoke first, then the area's other tests (decision 1). Decision 2 and the first acceptance line now measure smoke at its own two workers, not the default five. Side-by-side runs went to Left for later.
- **2026-11-23:** Decision 11 and the open questions worked into the batches. Batch 1d sets the full suite's 4 workers first, then measures trace by two full runs at 4 on the same tree, not against Batch 6a's run at 5 (decision 9). Batch 1f writes G1's and G2's sentinels, only if Nathan approves them. Batch 2's script sets each count through `E2E_WORKERS`, leaves one already set alone, and runs `test:e2e:smoke` too. Batch 3 writes the counts into testing-strategy and AGENTS.md. Acceptance checks the full suite's 4. Both open questions carry a recommendation.
- **2026-11-23:** Nathan ruled on both open questions. G1 and G2 stay recorded gaps, which the gate covers through `requestEnforcement.test.ts` (decision 5). Their sentinels went to API Test Hardening, and Batch 1f is dropped. The full suite's 4 is the runner's default, `DEFAULT_WORKERS` in `tests/helpers/slots.ts`, which Batch 1d sets (decision 11).
- **2026-11-23:** The Test Planner applied Batch 3's handoff. `docs/test-plans/README.md`, Which tests count, the bullet "One test per case, by default" is now "A case's tests cover its whole _Then_; a variant it doesn't name is optional". A variant the _Then_ doesn't name may get a test where the QA Engineer judges it worth its runtime, and its absence is never a gap; `Automated` still means the tests assert the whole _Then_.
- **2026-11-23:** Nathan scoped an audit for this story ([report](../../audits/code-quality-audit-e2e-smoke-suite.md)). It covered the runner, and the API contract follow-ups' post-audit fix batches, which no audit had read. It left out, unread, the three commits that only tagged and skipped tests. Nathan took Fix Now #1–#12 and Watch List items W2, W4, W5, W6 and W8, each of which rides along with a Fix Now; they are Batch 4, with three questions for Nathan first. #13, four questions for the Test Reviewer about `requestEnforcement.test.ts` and `mcpTools.test.ts`, went to API Test Hardening. The header no longer says the story closes with no audit, and Acceptance checks the audit's close-out.
- **2026-11-23:** Nathan ruled on Batch 4's three questions.
  - The runner refuses a grep passed through (#3).
  - No run gets `--pass-with-no-tests`, smoke's included, because a run that would test nothing means its setup is wrong. #1's fix therefore fails an area run whose names select no test that runs, before smoke, where the report proposed a note and exit 0. An area whose runnable tests are all `@smoke` still passes, since smoke runs them.
  - The Coder edits W2's comment in `tests/helpers/slots.ts`.
