# E2E Console Reporter

**Type:** tech-debt story, deferred. It changes what a Playwright run prints, not which tests run or what they assert, so it closes by the gate and its own acceptance, with no audit · **Written:** 2026-11-23 by the Coder, from Batch 2 of the [E2E Smoke Suite](../../archive/e2e-smoke-suite.md) · **Status:** deferred; Nathan will schedule it

## Goal

Make a Playwright run say what happened in the terminal that started it, so a smoke or area run is read there and the HTML report is for digging in.

**Out of scope:**
- Which tests run, their assertions, and the runner's stacks and worker counts.
- The JSON report and the database-cleanup reporter, which stay as they are.

## Inbound deferrals

From Batch 2 of the E2E Smoke Suite (2026-11-23). The reporters in `playwright.config.ts` are the HTML report, the JSON report and `tests/helpers/removeDatabasesReporter.ts`, and none of them prints to the console. So `npm run test:e2e`, `test:e2e:smoke` and `test:e2e:area` all finish with an exit code and nothing on screen. A red run is found in the HTML report or `tests/output/results.json`. It's the more costly for the quick runs, whose point is a fast answer. The smoke run stops at its first failure, and the terminal never says which test it was.

Nathan chose to schedule this later, not in the smoke story, because a reporter changes the runner's output for every run.

## Decisions

Proposed, for Nathan to rule when this is groomed.

1. **Add one console reporter to the config's list,** beside the three that are there. Nothing is replaced, so the HTML and JSON reports and the database cleanup stay.
2. **Which one is the open question.** The three Playwright ships, for a run of 560 tests:
   - `list`: a line per test as it ends. Shows progress and every failure's detail, at 560 lines on a full run.
   - `line`: one line rewritten as the run goes, with each failure printed in full when it happens. Quiet when green.
   - `dot`: a character per test, with the failures' detail at the end.
   - **Recommendation:** `line`. A green run stays a few lines, and a red one prints what a session needs to diagnose it. The full suite's output is the one most worth keeping short.
3. **A `--reporter` on the command line still replaces all four,** as it replaces the three now. The note in testing-strategy's "Running the tests" gets the fourth.

## Work, in batches

To be groomed when it's scheduled. The first batch is the config line, then a green and a red run of `npm run test:e2e:smoke` to see what each prints.

## Code map

| File | Change |
|---|---|
| `playwright.config.ts` | The console reporter in `reporter` |
| `.claude/guides/testing-strategy.md` | "Running the tests" names it, and that `--reporter` replaces all four |

## Acceptance

- A green `npm run test:e2e:smoke` prints a short summary, and a red one names each failed test and its error.
- The HTML report, `tests/output/results.json` and the database cleanup are unchanged.
- A run with `PLAYWRIGHT_JSON_OUTPUT_NAME` set still writes its report there.
- `npm run check` passes.

## Open questions

- **For Nathan:** which reporter, `line`, `list` or `dot` (decision 2)?
- **For the Coder, to check when it's groomed:** the HTML reporter opens and serves its report after a failed run when the run has a terminal. Batch 2's red path was covered by tests with a stand-in for Playwright, and no real red run was made through `test:e2e:smoke` from a terminal. A run that then waits for Ctrl+C would hang the script's area phase and anything else waiting on the process. If it does, the config sets the HTML reporter's `open` to `'never'`, which belongs in this story.

## Handoff

## Amendments
