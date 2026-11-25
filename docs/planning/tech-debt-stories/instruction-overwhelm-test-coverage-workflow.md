# D2/D7 evaluation plan — Test Coverage Workflow

**Status** — Planned by the Architect on 2026-11-25.

**Decision for Nathan.** Does the 3,090-word guide help each reader find the check their change needs? The strongest reason to revise it would be a recurring missed check, an unnecessary review, or a catalog write whose evidence the next reader cannot verify. Word count alone settles none of those questions. [Test Coverage Workflow](../../../.claude/guides/test-coverage-workflow.md)

## Decisions to trace

| Example | What the evaluation will establish |
|---|---|
| **DRAG-6.9, Story 10 batch 4d** | Reconstruct why the missing observation of the ghost’s starting position was recorded as a quality concern and the case moved from Open to Automated. The Nov 13 decision predates the guide’s Nov 18 introduction in `b3a882de`. Use it to identify what evidence the next reader needed. Exclude it from the guide’s adherence counts. [Batch 4d reconciliation](../../archive/test-reconciliation-story-10-batch-4d.md) |
| **TREE-10.6, API contract follow-ups** | Start at the test diff. Trace how the changed Given reached QA’s brief, what the reviewer found missing in the comparison with the source project, and what authorized the Reconciler to return the case to Open. Verify the case line, summary row and Automation path against the catalog diff at close. Record Nathan’s deferral separately from the coverage verdict. [Coverage review](../../archive/coverage-review-api-contract-compatibility-follow-ups.md) |
| **ATT-12.1, same close** | Follow a new test whose proof the reviewer accepted. Compare its in-flight verdict, the fresh review at close and the eventual catalog write. This checks whether the intended independent reviews each served their purpose. [Story record](../../archive/api-contract-compatibility-follow-ups.md) |
| **Smoke-suite batch 4c, routine title edit** | Check the actual diff for a change to wording outside the case ID and compare the selected check with the rule then in force. Look for evidence of an unnecessary coverage review as well as a missed one. If the sample contains a pure file move under this guide, also trace whether a run and move diff supported the path update. [Batch 4c results](../../archive/e2e-smoke-suite.md#results--batch-4c) |

## Method

1. **Map the work by reader and moment.** QA chooses the check (§3) and prepares the brief (§6 or §7). The Test Reviewer chooses how deeply to review (§4) and applies the relevant checks (§5 or §7). The Reconciler verifies the evidence for the requested write (§8). Include the Coder’s handoff when a changed Vitest test enters that chain. For each decision, count the distinct instructions that apply together across guide, persona and brief. Count a repeated rule once. Treat the roles table and report format as references unless the reader needs them for that decision.
2. **Reconstruct what reached each reader before they acted.** Match the dated diff and plan Review log to the parent session, the outgoing brief, the subagent’s own transcript and its return. Record the passage or equivalent instruction supplied by a file read, search result, shell excerpt or brief. A filename or a verdict copied into a later report shows neither what the reader saw nor when. Check each rule’s wording at the working revision, especially across the Nov 24–25 edits.
3. **Compare the action with its consequence.** Record the expected and actual check, the review depth (dissect, confirm or survey), and the specific evidence for a write or refusal. Count the planned review during writing and the independent review at close separately. Look for extra passes, a brief returned for missing evidence, an unsupported status or path, or a miss caught downstream. Report reach as decisions with confirmed instruction text over eligible decisions, and adherence as correct actions over confirmed, observable decisions. Mark unavailable transcripts and inapplicable steps explicitly.

## What would justify a change

Recommend keeping a passage when readers find it and act on it. Recommend a more precise pointer when the rule arrives late or only one side of a handoff receives it. Consider shortening, reordering or splitting a section when multiple instructions demonstrably compete at the same decision and the change preserves the independent judgment and evidence checks.

The evaluation will report counts by reader, a trace for each example, the cost of any miss, and measures to repeat after an approved edit. The two cases from the same close share a brief and count as one opportunity when measuring its preparation. Any finding about the Nov 25 wording requires work under that version.
