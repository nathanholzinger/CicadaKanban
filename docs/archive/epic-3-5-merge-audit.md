# Epic 3.5 Merge — the Post-Merge Audit

**Type:** audit story: the post-merge audit that the Epic 3.5 audit's Handoff proposed, in a plan of its own · **Written:** 2026-11-18 by the Architect, from a conversation with Nathan · **Sequenced:** before M2 starts, so its fix batches and M2's first batch don't edit the same files at once; Nathan authorized the plan and results to share a commit · **Status:** closed 2026-11-19: reviewed at `d670ee0b`, #1 deferred, #2 fixed in `564625f3`

## Goal

One audit over the code no audit has read since `main` and `api-contract-migration` split on 2026-10-29 (`c1aa1de9`) and merged on 2026-11-18 (`565a5b72`, [README step 4](../planning/api-contract-migration/README.md)):
- **`main`'s fixes after Story 10's audit:** Story 10's batches A to C and its close, and the Epic 3.5 audit's fix batch;
- **the branch's fixes after M1's audit:** M1's Batches 4 and 5 and its close;
- **what the merge changed or joined:** its conflict resolutions, the files both sides changed, and the seams where one side's code depends on what the other changed.

The gates already passed on the merge (README step 4): the type-check, 550 server tests including the seven contract suites, and 524 E2E tests, the same count as at `main`'s close. Correctness still traces runtime behavior, failure precedence and response shapes at full strength. The audit also looks for what those gates can't see: a comment one side wrote about code the other changed, two mechanisms for one job, and a contract that type-checks but disagrees with its route.

**Out of scope:** everything under `docs/`; `main`'s code before `epic-3-5-story-10-audited` and the branch's before `m1-foundation-audited`, except where part C names it; and M2's work.

## Decisions

From the Epic 3.5 audit's Handoff ([archived plan](epic-3-5-audit.md#handoff)) and its 2026-11-18 amendment, both Nathan's, and his additions on 2026-11-18. The Auditor follows them unless it has a strong objection, which goes to Nathan in Open questions before any instance runs.

- **D1. Three parts, each from its own commits.**

  | Part | What | Range or source | At planning |
  |---|---|---|---|
  | A. `main`'s fixes | Code changed after Story 10's audit, to `main`'s last commit before the merge | `epic-3-5-story-10-audited..93cffa09`. The base is named explicitly: the newest tag on that side, `epic-3-5-audited`, would skip Story 10's fixes | 11 commits; 36 files, 18 of them test files, including specs, helpers and one unit test |
  | B. The branch's fixes | Code changed after M1's audit, to the branch's last commit before the merge | `m1-foundation-audited..1fa5589c` | 3 commits; 21 files, mostly contract tests and `tools/api-contracts/` |
  | C. The merge | The four pieces in D2 | `565a5b72` | about 30 files, most at a few use sites |

  Part B is Nathan's addition. The Handoff left the branch's code out, but M1's last two fix batches came after its audit's tag, so no audit has read them.
- **D2. The merge's four pieces (part C).**
  1. **Its resolution:** `git show --remerge-diff 565a5b72`, each hunk where the committed merge differs from the merge git would have made on its own. At planning that's 257 lines over the five conflicts: `itemHierarchy.ts::validateHierarchyRequest`, the project move in `routes/projects.ts`, root `AGENTS.md`, and two plans, which are docs. Read the code and `AGENTS.md` hunks in full. Both code conflicts kept the branch's Zod parsing; `main`'s side had routed the same checks through `getOrNotFound.ts::referenceShapeError`, with the same messages in the same order. The combined diff (`git diff-tree --cc 565a5b72`) adds only imports and npm scripts that both sides wrote side by side.
  2. **The files both sides changed since they split,** read whole in the merged tree: `server/src/lib/itemHierarchy.ts`, `itemPositionScope.ts` and `positionResolver.ts`, and the `items`, `projects` and `workflows` routes, 1,847 lines in all; root `AGENTS.md`, for Drift; and `package.json` and `server/package.json`.
  3. **The contract seams,** where one side's code depends on what the other changed, with no file in common. Found at planning by listing the imports between the two sides' changed files:
     - **Server:** `main` changed six route files after the split, besides `testHelpers.ts`, which the contract inventory leaves out. Apart from the two code conflicts, its changes landed in operations the branch hasn't migrated: `POST /items`, `PUT /items/:id`, and `POST` on workflows, workphases, boards and columns. Check each route `main` changed against its schema and contract where it has one, and against `server/tests/contracts/pendingOperations.json` where it doesn't.
     - **Client:** the branch changed `client/src/types.ts` and `client/src/api/` (`shared`, `items`, `projects`, `workflows` and the new `transportTypes`) to alias the generated declarations, with no runtime change, and `main`'s Epic 3.5 code calls them throughout. Read `main`'s use sites of the symbols the branch changed: `fetchItem`'s and `fetchWorkflows`' return types, `ItemWriteResponse`, `ProjectWriteResponse`, `MoveItemInput`, `MoveProjectInput`, `PositionedWriteResponse`, `ReindexedPosition` and `PositionScope`. At planning they're in `App.tsx`, `ItemDetailPanel.tsx`, `item-detail/ChildrenSection.tsx`, `lib/positionedWrite.ts`, `sidebar/useProjectCollection.ts`, and `dragRequest`, `itemWriteReconciliation` and `useItemManagement` in `workflow/`, with six of their tests. The type-check proves these compile; the audit looks for what compiles and still disagrees.
  4. **The commits after the merge that fix it,** up to the audit's start. None at planning: the commits after the merge are docs.
- **D3. Line numbers and assignments.** Parts A and B are built at each side's last commit, and the passes read the frozen merged tree. Before spawning, compare every surviving A/B target with its historical endpoint. At planning the files that differ are root `AGENTS.md`, `itemPositionScope.ts`, `positionResolver.ts` and `routes/projects.ts` in part A, and root `AGENTS.md` in part B. Recompute that list at the audit's start, including any post-merge edits. Transfer differing files from A's and B's scope files into C for whole-file reads under D4, and say so in the report. Part C's locations use the frozen merged tree's line numbers. Preserve the accounting for removal sites and deleted or renamed files. After the transfers and manual C scopes are complete, verify a file-by-lens manifest against the actual instances: every target and removal site has its required reader, including both package files, and no stale historical location remains.
- **D4. All four passes, under the standard rules** (Nathan, 2026-11-18). Parts A and B take the script's pass selection and read-whole marks. Part C reads D2.2's files whole with all four lenses, root `AGENTS.md` with Drift only, and D2.1's hunks and D2.3's use sites at their lines with Correctness, Drift and Duplication. Each of those three seam readers gets both sides: the relevant schema and contract definitions, generated declarations, API aliases and wrappers, alongside the route or client use sites that consume them. List those definitions explicitly in each scope. Part C's Duplication reader also takes `server/src/schemas/common.ts`, `items.ts` and `projects.ts`, and `getOrNotFound.ts`, so the route checks and the schema checks sit in one reader.
- **D5. Names and the tag** (Nathan). The scope is `epic-3-5-merge`. The report is `docs/audits/code-quality-audit-epic-3-5-merge.md`. The scope folder is `docs/audits/epic-3-5-merge-scopes/`, with `main/`, `branch/` and `merge/` inside, since each run of the script clears the `scope-*.md` files in its own folder. Nathan tags `epic-3-5-merge-audited` on the commit that closes the review, before the fix batches. That tag is M2's audit base (README step 4), so M2's audit reads this audit's fix batches.
- **D6. Fixes land on the migration branch** (Nathan). Work stays on the branch until the migration is complete, and `main` stays at `93cffa09` until the branch merges back (README step 5), so a fix to code from either side reaches `main` with that merge. The Architect writes the fix batches into this plan, and Coder sessions work them (audit-workflow §8). A batch that changes the drag layer's code runs `npm run test:e2e` as well as the gate.
- **D7. What the merge step reads.** This plan; the [migration README](../planning/api-contract-migration/README.md); the open M2 to M5 plans; the [M1 open-questions catalog](../planning/api-contract-migration/m1-catalog-open-questions.md); [MVP Deferrals](../planning/mvp-deferrals.md); and from the archive, the Epic 3.5 audit's plan and report and M1's audit report.
  - **Already routed:** `firstFieldError` taking its message from `referenceShapeError` (M2's #12), root `AGENTS.md`'s row-references bullet (M2's handoff), and `transportTypes.ts`'s `ItemDetailResponse` beside `types.ts`'s `ItemDetail` (M5's #28). A pass that finds one again is reported at most as Informational, citing the route (audit-workflow §5).
  - **Not taken:** the Epic 3.5 audit's Watch List, #16 to #20, which Nathan declined. An unchanged suggestion stays declined, and the report records the repeat. Materially new evidence from the merge can justify a finding; it must identify what changed and why the earlier disposition no longer answers it.
  - **No coverage review** runs with this audit.

## Planned split

At planning, the script's default split gives part A ten instances and part B thirteen, many of them one or two files. Fold them with a config per part, saved in its subfolder, to about this:

| Part | Correctness | Drift | Duplication | File Responsibility |
|---|---|---|---|---|
| A | 1: the specs and one unit test | 2: the specs; the comment fixes | 1 | 1 |
| B | 2: code and tools; contract tests | 2 | 2 | 1 |
| C | 1 | 1 | 1 | 1: D2.2's six server files and both package files |

That's 16 instances: five for A, seven for B and four for C. The split is the Auditor's within D3 and D4. Queue them in waves of about five, with at most three subagents active under the current four-slot limit, which includes the orchestrator. Fill available slots from the wave as instances finish. A usage window holds about eight instances; keep periodic completion/start updates and a persistent resume record (`execution.json`) in the scope folder, as the Epic 3.5 audit did. After an interruption, resume unfinished work and retain completed results.

## Work

1. **Freeze and build (the Auditor).** Confirm `HEAD` holds no code change after `565a5b72` beyond D2.4's, and record `HEAD`. Build part A with `npm run audit:scope -- --base epic-3-5-story-10-audited --end 93cffa09 --out docs/audits/epic-3-5-merge-scopes/main --config <its config>`, and part B with `--base m1-foundation-audited --end 1fa5589c --out docs/audits/epic-3-5-merge-scopes/branch --config <its config>`. Apply D3. Write part C's scope files by hand into `merge/`, from D2's commands rerun at the audit's start, with the producer and consumer definitions D4 names. Verify the final file-by-lens manifest before spawning, and record the frozen source and scope hashes in the resume record.
2. **Run the instances (the Auditor),** in waves, recording each in the resume record.
3. **Merge and report (the Auditor),** by audit-workflow §5 to §7. Nathan reviews the report and tags (D5).
4. **Plan the fix batches (the Architect),** in this plan.
5. **Work them (Coder sessions),** on the migration branch (D6).
6. **Close.** Every required finding has a disposition (audit-workflow §9). This plan and the report move to `docs/archive/`, and M2 starts.

## Audit results

The [report](code-quality-audit-epic-3-5-merge.md) records **two required correctness fixes**: #1, the client omits the server's descendant project cascade after a cross-project reparent; #2, compatibility captures retain preceding requests' console errors. Both were independently retraced. There is **one optional structural suggestion**, #3, to extract workflow row-set depth annotation if it grows. The Architect owns fix planning here; the Auditor has not authored fix batches or changed source/tests.

All **16 cold instances completed** at frozen revision `d670ee0b79ee5831b644762fc52a4f41c62afd20`, including two resumed after usage-limit interruptions. Parts A and B contain 11 and 3 commits respectively. Their scopes transfer the four distinct files D3 names into C, with root `AGENTS.md` transferred from both sides. The verified manifest assigns 85 distinct review targets; both package files received all four lenses. All post-merge commits and pending working-tree changes at the start were docs only. The scope packet, deleted at close, held the manifest, scopes, raw results and `execution.json` with source/scope hashes.

Reconciliation kept the row-reference instructions and other received cleanup with M2/M5. Description clearing and a child-list refresh race remain Informational under wiki item-sheet's existing Open questions; no new PO question, case or coverage review is requested. The two required findings remain open until their fixes, routes or reasoned rejections are recorded. Nathan's plan/results commit and audit tag precede the fix batches, as authorized above.

## Audit fix batch

The Architect writes the batch (`.claude/guides/audit-workflow.md`, "Working Fix Now"), and a Coder session works it. Nathan's dispositions (2026-11-19):
- **#1, deferred** to [cross-project item moves](../planning/tech-debt-stories/deferrals/cross-project-item-moves.md), which holds the finding whole: its scenario, the probe's output and the fix's constraints.
- **#2, fixed** in batch 1 below.
- **#3, not taken.** It's an optional Watch List suggestion, so it needs no Close-out row. `addDepths` has one caller and is small. M3 reopens `routes/workflows.ts`, and a second caller or growth there is the trigger the report names.

**Batch 1 — a Coder session: #2.** One file, `server/tests/contracts/compatibilityHarness.ts::runCompatibilityCase`, a few lines. Test tooling only: no route, schema or client code changes.
- **The defect:** `vi.spyOn(console, 'error')` returns the existing spy when one is already installed, with its recorded calls. The integrated loop in `apiContracts.test.ts` reuses one fixture across refused requests and restores mocks only when it rebuilds, so a capture's `unhandledErrorLogged` and its status-failure message include earlier requests' errors. The [report's #2](code-quality-audit-epic-3-5-merge.md#2-compatibility-captures-retain-console-errors-from-preceding-requests-correctness--security) has the corpus sequence.
- **The fix:** scope the spy to the one request. Wrap the body after the `spyOn` in `try`, and call `errors.mockRestore()` in `finally`. Both callers stay correct: `tests/setup.ts` already restores all mocks around each test, so the snapshot suite gets a fresh spy per case either way; and restoring this spy leaves the fixture's `Date.now` mock alone, which the loop's own `vi.restoreAllMocks()` still handles at a rebuild.
- **Show it:** a throwaway probe before the fix. Run the object-anchor case, then the self-anchor case, on one ordinary fixture, and assert the second capture's `unhandledErrorLogged` is `false`. It fails before the fix and passes after. Delete it afterwards (audit-workflow §8).
- **Check:** `/code-review`, then `npm run check`. No snapshot changes: `git diff --stat` lists no `__snapshots__` file. Git may still show `apiCompatibility.test.ts.snap` as modified for line endings only, as it does after any server test run; `git diff` on it prints nothing. No E2E run, since nothing changes behavior. No catalog case is affected, so there's no Test Reviewer pass and no Reconciler write.
- **Stop** for Nathan's review and commit.
- **Done** when #2 is fixed. Then the report's Close-out table records #1's deferral and #2's fix, and Work step 6 closes the audit.

**Result:** batch 1 landed in `564625f3`. At close the Architect read the fix in the current code and reran the seven contract suites: 106 tests pass, and no snapshot changed.

## Acceptance

- The report records each part's range and counts, the merge's remerge diff, and that D3's files were read in part C only.
- The final file-by-lens manifest confirms every file in D1 and D2, including D3's transfers and both package files, had a reader in each lens D4 gives it. Seam readers inspected the relevant producer definitions alongside their consumers at frozen merged-tree locations, and nothing under `docs/` was audited.
- Every required finding has a disposition, and every route has landed where it's named.
- After the last fix batch, the gate passes, and so does a full `npm run test:e2e` if any batch changes behavior.

## Open questions

No new ruling request from this review. The existing Sheet behavior questions, migration deferrals and frozen reconciliation policy retain their current owners; the report records their treatment.

## Amendments

- **2026-11-18 — Planned (Architect).** From the Epic 3.5 audit's Handoff, with part B added at Nathan's direction, and part C's files and seams taken from the merged tree. The Handoff's list of files both sides changed was written before the merge, and missed `itemPositionScope.ts`, `positionResolver.ts`, root `AGENTS.md` and `package.json`.
- **2026-11-18 — Confirmed (Nathan).** The names and tag in D5; fixes on the branch, which holds all work until the migration is complete (D6); and this audit, then M2, one after the other.
- **2026-11-18 — Scope grooming approved (Nathan, applied by the Auditor).** Retain the 16-instance split and full Correctness tracing despite the passed gates. Give seam readers producer definitions alongside consumers; recompute D3's transfers and verify actual readers against a manifest, including both package files. Unchanged declined suggestions stay declined, while materially new merge evidence can justify a finding. Queue waves of about five with at most three active subagents, periodic progress updates and persistent resume records.
- **2026-11-18 — Audit execution authorized (Nathan).** Start with the plan uncommitted. The plan and audit results can share the later commit that Nathan tags as the next audit's base; no separate plan commit is required. The reviewed code is frozen at `d670ee0b`, and the first wave has started.
- **2026-11-18 — Audit review complete (Auditor).** All 16 instances completed over 85 distinct targets, with two instances resumed after a usage limit. The reconciled report has two required correctness fixes and one optional extraction suggestion. Existing M2/M5 routes and undesigned Sheet behavior remain with their current owners. Source/tests and product-rule ownership surfaces are unchanged; Architect fix planning is next, and required dispositions remain open.
- **2026-11-19 — Fix batch planned (Architect).** Nathan deferred #1 to its own file in the tech-debt deferrals folder, took #2, and didn't take the optional #3. Batch 1 scopes the harness's error spy to one request.
- **2026-11-19 — Closed (Architect).** Batch 1 landed in `564625f3`. The report's Close-out table records both dispositions, and the plan and report moved to `docs/archive/`. The scope folder was already gone.
