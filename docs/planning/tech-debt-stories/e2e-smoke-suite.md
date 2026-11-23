# E2E Smoke Suite

**Type:** tech-debt story. It changes how the Playwright suite is organized and run, not what the app does, so it closes by the gate and its own acceptance, with no audit · **Written:** 2026-11-09 by the Architect, from the [E2E run time round table](../round-tables/e2e-run-time-and-smoke-suite.md) · **Groomed:** 2026-11-22 by the Architect, from the round table and Nathan's goals for it · **Sequenced:** on the runner from [Parallel E2E Workers](../../archive/e2e-parallel-workers.md); Epic 3.5 Story 10, which it waited for, has closed. [Drag Automation Deferrals](deferrals/drag-automation-deferrals.md) waits for it · **Ready for:** Batch 1 (QA Engineer)

## Goal

Give the build loop two fast ways to run the Playwright suite, so the full suite runs only where it gates a decision:
- **A smoke run** that finishes in under 90 seconds and answers one question: did I break the wiring?
- **An area run** that runs the whole suite for one vertical area, or one suite inside it, so a session can go deep on the part of the code it's working in, plus smoke for everything else.

**Why:** the full suite takes 5.9 minutes on five workers (537 tests, 23 skipped; Batch 6a's run of the API contract follow-ups, `tests/output/compatibility-b6a-full.json`), and a session re-runs it many times. Most of those runs check for collateral damage, not a case. The cost is concentrated: drag tests are 79% of the summed time, and many are variants of one case. Vitest already proves much of the logic. And a smoke run built from stable tests is one people stop for.

**Out of scope:**
- Changing which tests exist or what they assert. A test gains tags; none is removed to make room for smoke.
- The test-plan catalog. Smoke and area membership are about running tests, not business rules, so no case gains a status for them.
- The runner, which Parallel E2E Workers built.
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

Proposed at grooming from the round table's leanings and Nathan's goals, with Nathan's rulings on decisions 2, 7 and 8 (2026-11-22).

1. **Three ways to run, and no fixed middle tier.**
   - **Smoke,** `npm run test:e2e:smoke`: the tests tagged `@smoke`. It stops at its first failure (`--max-failures`), since a red smoke run has already said what it needs to.
   - **Area,** `npm run test:e2e:area -- <area or suite> …`: every test in the named areas or suites, plus smoke for the rest. `--only` drops the smoke.
   - **Full,** `npm run test:e2e`, unchanged.
2. **The budget:** smoke finishes in under 90 seconds, wall time with the stacks' start-up included, at the default worker count, as the slowest of three consecutive runs with retries off (Nathan). About 20 s of it is start-up and the last worker's tail, which leaves about 70 s of tests. An overrun calls for a selection review, never a weaker assertion.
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
   - the API's request rules: a body that isn't an object, a field of the wrong type, and a reference that names no row.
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
9. **Small runner aids, in:** `--max-failures` on the smoke run; `--last-failed` documented as a diagnosis aid, never a gate; and `trace: 'retain-on-failure'`, measured on a full run and kept if it adds under 10%, so a failure can be diagnosed without re-running it.
10. **The unit loop gets a quick run too** (Nathan). `vitest related <files>` (or `--changed`), run in the workspace the change is in, runs only the unit tests that import what changed. It's for use mid-change, as smoke is for E2E. `npm run check` stays the gate at every stop and at the close: `related` follows imports, so it misses what a change breaks without one, such as the contract tests that find routes at runtime, the docs check, and type errors in files whose tests didn't run.

## Left for later

Two speed-ups the round table raised that don't choose which E2E tests run, and where each went (Nathan, 2026-11-23):
- **Shortening the drag tests' timers** went to [Drag Automation Deferrals](deferrals/drag-automation-deferrals.md), as an analysis of where, and by how much, they can be shortened without making the tests flaky. The round table's premise, that many drag tests waited on the app's default timers, no longer holds: each spec seeds its own, most with popping off and a pop out at 150 ms. The facts and the cautions moved with it.
- **Running `npm run check`'s phases side by side** went to [Gate Run Time](deferrals/gate-run-time.md), for when the gate grows too slow. The unit loop's other lever, `vitest related`, is in this story (decision 10).

## Work, in batches

Each batch ends with `npm run check` and a stop for review and commit.

1. **The tags and the selection** (QA Engineer).
   1a. Area tags on the 97 tests with no case ID, and on any ID-bearing test whose area its IDs don't name.
   1b. The smoke selection: the seam map and the Planner's consequences, each with the test proposed for it and that test's time, or a gap. This goes in the plan for Nathan to approve before the `@smoke` tags land.
   1c. The `@smoke` tags, then three consecutive runs of `npx playwright test --grep @smoke` at the default worker count, each with its wall time.
   1d. `trace: 'retain-on-failure'`, measured on one full run against Batch 6a's.
   1e. Tag changes are details only, so a test's check is the gate (`.claude/guides/test-coverage-workflow.md` §3). The full suite's test list must not change.
2. **The run commands and the reachability check** (Coder).
   - A script in `scripts/` that turns area and suite names into one `--grep` over case IDs and area tags, adds `@smoke` unless `--only`, and passes the rest of its arguments to Playwright. With `node:test` tests.
   - `test:e2e:smoke` and `test:e2e:area` in the root `package.json`.
   - The check that every test is reachable by an area, reading test titles and tags the way the catalog report does, in `npm run check`.
   - `npx playwright test --list` through each area and one suite, compared with the titles' IDs and tags.
3. **The process** (Architect, with Nathan's approval).
   - `.claude/guides/testing-strategy.md`: "Running the tests" names the three runs, and `vitest related` for the unit loop (decision 10); a new section holds the smoke criteria, the seam map, the budget and the flaky rule; "How many tests a case gets" lifts one test per case (decision 8).
   - Which run each stop uses (decision 7): `.claude/guides/story-done-checklist.md`, `.claude/guides/audit-workflow.md` §8, and the Coder and QA Engineer personas.
   - Root `AGENTS.md`'s Running the App names the smoke and area commands, and `vitest related`.
   - `docs/planning/mvp-deferrals.md`'s two "beyond one test per case" rows, for Nathan, and Drag Automation Deferrals' sequencing.

## Code map

| File | Batch | Change |
|---|---|---|
| `tests/ui/*.spec.ts`, `tests/api/*.spec.ts` | 1 | Area tags on tests with no case ID; `@smoke` on the selection |
| `playwright.config.ts` | 1 | `trace: 'retain-on-failure'`, if it measures cheap |
| `scripts/` (a new run script and its tests) | 2 | Area and suite names to a `--grep`; the reachability check |
| `package.json` | 2 | `test:e2e:smoke`, `test:e2e:area` |
| `.claude/guides/testing-strategy.md` | 3 | The runs, `vitest related`, smoke's criteria, seam map, budget and flaky rule; one test per case lifted |
| `.claude/guides/story-done-checklist.md`, `.claude/guides/audit-workflow.md`, `.claude/personas/coder.md`, `.claude/personas/qa-engineer.md` | 3 | Which run each stop uses |
| `AGENTS.md` | 3 | The smoke and area commands, and `vitest related` |
| `docs/planning/mvp-deferrals.md` | 3 | The rows that lift with one test per case (Nathan) |

## Acceptance

- `npm run test:e2e:smoke` finishes in under 90 s wall, start-up included, in each of three consecutive runs at the default worker count, with retries off and no failure.
- Every seam on the map, and every consequence on the Planner's list, has a smoke test or a recorded gap.
- For each area and one suite, `npm run test:e2e:area -- <name> --only --list` lists exactly the tests whose titles carry its IDs, plus those tagged for it.
- The reachability check passes and runs in `npm run check`.
- The full suite's test list is unchanged: the same tests, the same 26 skips.
- `npm run check` and `npm run test:e2e` pass.

## Results — Batch 1a

**Session:** QA Engineer, 2026-11-23. Area tags only; complete and ready for Nathan's review. The existing split into 1a–1e is retained.

**Tree:** `6743a8c652c0a7708ec9d6f995cf05cca05e35c6`, captured through a temporary index after the final tag audit and before refreshing this Results packet. Base commit: `22c3ce7aceca06f460e805bb150546b10db81fae`. The tree includes the pre-existing story edits. No commit made.

**Files and change:** 47 specs under `tests/api/` and `tests/ui/`, plus this Results packet. Added details to 267 test declarations: all 97 uncatalogued declarations in 23 files, and 170 declarations whose case IDs omit another area they exercise. Loops expand those to 365 tagged Playwright tests: 97 uncatalogued and 268 with case IDs. The per-declaration file, title, IDs and tags are in `tests/output/smoke-b1a-tag-inventory.json`.

- Case IDs supply their own areas; tags add only the other memberships. API repositioning uses item-positioning; the corresponding pointer tests also use board-drag-interaction. Project navigation and sidebar controls use project-tree. Workflow inheritance and creation span project-tree and boards-columns-unsorted.
- Direct attachment and positioning assertions in drag tests also reach those areas. Sheet interactions reach item-sheet even though it has no catalog cases. Attachment and label API tests reach item-sheet as well; the request-rule matrices span the resource areas they exercise.
- The blocked-storage test reaches project-tree and boards-columns-unsorted. The worker-isolation infrastructure test is reachable from all six areas because every area depends on the isolated runner.

Membership totals, including declared skips and counting a test in every area it reaches:

| Area | Tests |
|---|---:|
| board-drag-interaction | 373 |
| project-tree | 108 |
| item-attachment | 222 |
| boards-columns-unsorted | 69 |
| item-positioning | 203 |
| item-sheet | 36 |

**Checks and evidence:**

- The change is details only: Batch 1e assigns it the gate, with no Test Reviewer or Reconciler. No case was authored, restamped, held off or remapped, and no shared infrastructure changed.
- Before and after `npm run test:e2e -- --list`: the same 560 test identities, titles, project assignments and expected statuses, including the same 26 declared skips. The older run's 537 is its passed count, not the total declarations. Reports: `tests/output/smoke-b1a-before-list.json` and `tests/output/smoke-b1a-after-list.json`.
- A source comparison removes only the added details, then compares parsed syntax and comments against the original files. All 47 changed specs match. The runtime list has zero tests unreachable by their case prefixes or tags. Verification: `tests/output/smoke-b1a-verification.json`; its repeatable comparison and original sources are beside it under the same prefix.
- `npm run test:e2e -- --grep @area-item-sheet --list` selects 36 tests, confirming that the details participate in Playwright selection. Report: `tests/output/smoke-b1a-sheet-list.json`. No browser run is needed for this metadata-only stop, and no timing comparison is claimed.
- `npm run check` passed on the permitted rerun: 49 server files / 1,496 tests, 50 client files / 1,110 tests, and 328 script tests. The first attempt passed type checks, lint, docs and formatting, then failed in contract subprocesses on the sandbox's `uv_os_get_passwd` error; it ended before the permitted rerun started. Logs: `tests/output/smoke-b1a-check.log` and `tests/output/smoke-b1a-check-permitted.log`. The final membership audit added eleven details-only entries while the rerun was in its unit phase; root type checks, lint, formatting and docs were repeated successfully on the final tags (`tests/output/smoke-b1a-final-root.log`). The server, client and script inputs did not change.
- `npm run report:catalog -- --out tests/output/smoke-b1a-catalog.md` found no lost coverage or running Manual case. It reports existing summary/detail status disagreements for DRAG-7.10, DRAG-7.29 and DRAG-8.1, and DRAG-8.1's Automation line points only to its skipped test. This pass changes neither skips nor the catalog; those close-out bookkeeping items remain with the catalog's owner.

**Next:** Nathan reviews Batch 1a; Batch 1b proposes the smoke selection and seam map for approval. No `@smoke` tag, trace setting, command, catalog entry or process guide changed in this stop. No dependency or decision held up Batch 1a.

## Open questions

None.

## Handoff

- **The round table** ([e2e-run-time-and-smoke-suite.md](../round-tables/e2e-run-time-and-smoke-suite.md)) stayed open until this grooming. It can move to `docs/archive/` now, at Nathan's word.

## Amendments

- **2026-11-22:** Groomed. The round table's leanings became decisions 1–9, with Nathan's two goals: smoke under 90 seconds, and an area run for going deep on the part of the code a session is working in. Area membership comes from case IDs, with tags only for tests that have none. The first selection, the run commands and the process changes are Batches 1–3. The current suite's numbers replace the round table's, including the API specs, which no longer cost a second.
- **2026-11-22:** Nathan ruled on three of the grooming's questions. The 90 seconds include the stacks' start-up (decision 2). A batch's stop runs smoke and the areas it touched, and the full suite runs at the story's close (decision 7). One test per case lifts at the close (decision 8).
- **2026-11-23:** Nathan routed Left for later's two items. Shortening the drag timers went to Drag Automation Deferrals as an analysis, since the specs already seed short timers of their own. `vitest related` came into this story as decision 10, written up in Batch 3. Running `check`'s phases side by side went to a new deferral story, Gate Run Time. No rule watches the full suite's time; Nathan calls a review when a run feels too long (decision 8). The three drag tests that failed in the API contract follow-ups' close run, DRAG-7.10's zoomed-in Free Card column variant, DRAG-7.29's side-highlight test and DRAG-8.1's, are skipped and deferred to Drag Automation Deferrals, so the suite now declares 26 skips.
