# D2/D7 guide evaluation — Testing Strategy

**Status** — Nathan approved H7 and the Coder wording on 2026-11-25. Both are applied.

**Decision.** “Running the tests” stays in `.claude/guides/testing-strategy.md`. Readers retrieved individual passages when they needed them. The clearest cost came when a Coder needed the original result of a failed run and didn’t find the report. The Coder’s stop instruction now points to that section when E2E fails. QA already has that direction.

## What the sessions showed

**Guide use was undercounted.** The Coder pilot found no file opens for this guide. Two of the three Coder implementation sessions examined here retrieved its text. In `6c0c6832`, the Coder searched for “A snapshot of the tree” and then ran the returned recipe. In `adde5641`, a search for “Running the tests” returned both the worker instructions and the table row for script tests. The third session, `e2fa08a3`, supplied no confirmed passage. All three sessions in the earlier QA sample retrieved guide text. The previously uncounted one, `3d9b8a57`, used a shell command to read the tree-id recipe and immediately took a snapshot. A search that returns only a heading or no matches earns no credit for the rule.

**The costly miss was finding failure details.** In `6c0c6832`, two failed full runs left four and two failed-test IDs respectively. The Coder checked terminal output and artifact directories, then reran the failed tests with a list reporter to identify them. The reruns took 1.3 minutes and 49.9 seconds. One test passed on each retry, so the new output described a different result. The original run’s JSON report was configured at the time. I found no evidence that its path had reached the Coder before those retries. Later the same session read the reporter configuration. On a subsequent failure it obtained both test names and errors from the original JSON in seconds, then reran the tests for diagnosis. The guide documented the path by Nov 10. Its explicit instruction to read the report after checking the exit code arrived Nov 23.

**One writing rule reached QA and still got missed.** In Story 10 batch 4d, the QA persona and proof plan both said to assert the Given before the When. In DRAG-6.8 the test checked the item’s position and pending state before picking it up again. In the adjacent DRAG-6.9 test it moved the pointer but first checked the ghost’s position *after* releasing the held response. The Test Reviewer caught the omission. The reconciliation moved the case from Open to Automated because the final order still distinguished the correct behavior. Both decisions occurred in the same edit with the same instructions. There is no evidence tying that difference to the run instructions. [Review and disposition](../../archive/test-reconciliation-story-10-batch-4d.md)

## Decisions traced

“Reached” counts decisions where the relevant text or an equivalent instruction was available beforehand. “Followed” counts observable outcomes among those reached. The rows use the decision named in the first column as their unit. A loop over four variants is one writing decision.

| Role and decision | Reached / applicable | Followed / reached | Evidence |
|---|---:|---:|---|
| Coder — place a new test file | 2/2 | 2/2 | In `6c0c6832` the migration material identified the compatibility corpus and the Coder placed the item-write snapshots in `server/tests/contracts/`. In `adde5641` the guide’s Scripts row reached the writer before `workers.test.mts` went beside its module. |
| QA — assert the starting state in two adjacent surface tests | 2/2 | 1/2 | DRAG-6.8 and DRAG-6.9 above, in `9d1f7c47`. |
| QA — reproduce a flaky drag on one worker and retain the evidence | 1/1 | 1/1 | In `969a8433` a full guide read and the persona preceded a serial run with five repeats and a named JSON report. A failure reproduced on one worker. |
| Coder — find the original failures before a retry | 1/3 confirmed | 1/1 | Two searches ended in reruns. On the later occasion in `6c0c6832`, the report path was known and the original failures were read first. This measures access to the report available then. |
| Coder / QA — capture a tree for a return or frozen run | 2/2 | 2/2 | The targeted lookups in `6c0c6832` and `3d9b8a57` each preceded a successful `git write-tree` through a temporary index. |
| Coder — choose the affected area at a batch stop | 1/1 | 1/1 | The smoke-suite batch 4b plan named item-positioning for the changed move refusal. In `adde5641` the TC run included smoke and passed. The Coder ran the gate **after** TC. The guide already specified gate first. The plan supplied the area choice, and exposure to the ordering clause is unconfirmed. [Batch 4b results](../../archive/e2e-smoke-suite.md#results--batch-4b) |
| QA — choose the full suite at story close | 1/1 | 1/1 | In `3d5886e0` Nathan requested the full four-worker run. The report showed 534 passes and 26 skips. This tests execution of an explicit brief. |

In batch 4b Nathan asked whether the computer had slept. The launch log showed a PowerShell parse error, and the retry completed. He also corrected the use of *suite* and *area* during the earlier worker-count discussion, while the convention was being designed. The smoke-suite audit found that the runner respected the worker override but printed the default count. An operator could follow the documented command and still receive misleading output. [Smoke-suite audit, finding 2](../../archive/code-quality-audit-e2e-smoke-suite.md)

The later contract coverage review retained two previously deferred proof gaps. Neither finding concerned report retrieval or run selection. [Coverage review](../../archive/coverage-review-api-contract-compatibility-follow-ups.md#gaps)

## What applies together today

The guide is 3,716 words. “Running the tests” is 893, including “Which run each stop uses”. The current entry points lead readers to different parts of it.

| Guide section | Reader, trigger and route |
|---|---|
| Running the tests | The Coder and QA personas point to run selection at a stop. Root and `tests/AGENTS.md` point to the mechanics. QA’s run instructions also explain how to keep a report. |
| Smoke and areas | QA consults it when tagging a spec, proposing a new smoke test, or investigating a flaky one. Its seam list is a reference for changes to smoke membership. |
| The layers | The Coder’s new-test pointer leads to placement. The QA persona routes writing and cost decisions here. The Test Reviewer’s dissection reaches the same rules through the coverage workflow. |
| Setting up a state the API refuses | A test writer needs the fixture or test route when ordinary setup cannot create the state. The correctness audit names this section when checking test-only setup. |
| A snapshot of the tree | Both writing personas name the recipe when a return needs a tree id. |
| Coverage | The person extending server coverage uses the per-file gate. The epic-close checklist brings the overall coverage question to the closer. |
| What stays manual / What isn’t tested | QA uses the manual boundary when deciding what a drag test can prove. The area instructions give a spec writer the narrower rule for using the tuning panel as setup. |

- **Placing the worker-count test took two instructions** from the Scripts row. Use `node:test` and put the test beside the module.
- **Writing an ID-bearing drag test with existing helpers brings at least five instructions together.** Reuse the setup and gesture helpers, put the case ID first, derive the expected result from the case, assert the Given, and cover the stated Then. A rule repeated in the persona counts once.
- **Selecting and running the tests at a code-changing stop takes three actions.** Identify the affected areas, run the gate, then run those areas. The runner handles worker counts and ports. Those details become relevant when configuring or diagnosing it.

## H7 and the next measurement

- **Keep the section together.** Named passages served both writing and operations. A split would add a destination to maintain. The sample contains no writing miss it would have prevented.
- **The Coder’s E2E stop instruction now says** “If E2E fails, read that run’s report before retrying (Testing Strategy, ‘Running the tests’).” The guide holds the path, overrides and reporter behavior.
- **Re-measure on ordinary work after the Nov 25 changes.** For a Coder’s failed E2E runs, count how often the original report is read before the first retry and how many retries are used just to recover names. At code-changing stops, count affected-area selection and gate order separately. On QA edits, repeat the Given-before-When check so a gain in running tests does not hide a loss in writing them.

**Sample limits.** I screened 29 retained top-level Claude transcripts and examined seven working sessions selected by task. The Nov 8–23 decisions mostly predate the stop policy in `1a173b85`. Batch 4b and the closing run used the new policy, both on the story that introduced it. No sampled Coder or QA work followed the Nov 25 persona commit `daa4d265`. These are historical baselines. Several decisions share a session or an explicit brief. A tool result establishes that a passage arrived, while a missing result leaves other sources of context uncertain. The pass did not measure adherence at an epic coverage close or a decision about retiring the tuning panel.

## First follow-up, Nov 25 at 1:37 p.m. Phoenix time

From the 8:29 a.m. persona commit (`daa4d265`), four top-level Claude sessions and five subagent transcripts contained new activity. These covered the Architect’s instruction reviews, a Code Reviewer replay, and the Product Owner and Test Planner handoffs. The only active project Codex thread was this Architect evaluation. Git showed no app or test changes after that commit, and the latest local `results.json` was from Nov 24.

| Measure | Historical observations | Eligible decisions in the follow-up |
|---|---|---:|
| Coder reads the original E2E report before retrying | 1 of 3 failed runs. The other two led to retries to identify failures. | 0 failed runs |
| Coder or QA selects the affected areas at a code-changing stop | 1 of 1 stops | 0 stops |
| Coder or QA runs the gate before the area run | 0 of 1 stops | 0 stops |
| QA asserts the Given before the When | 1 of 2 case edits | 0 case edits |

The H7 sentence entered the working tree at 1:36 p.m. Its effect can first be measured when a Coder has that wording in context and encounters a failed E2E run. Area selection, gate order and QA assertions can each be measured as soon as their own opportunity occurs. With zero eligible decisions, none of the four measures has a follow-up rate yet.
