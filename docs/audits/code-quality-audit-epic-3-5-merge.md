# Code Quality Audit — Epic 3.5 merge

**Reviewed code:** `d670ee0b79ee5831b644762fc52a4f41c62afd20` · **Status:** review complete; two required fixes open · **Result:** two correctness findings, one optional structural suggestion

## Scope and execution

The audit combines three sources:

| Part                                   | Range or integration source                                                                             | Generated scope                                                                  | Final assignment                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| A — main's unaudited fixes             | `epic-3-5-story-10-audited..93cffa09` (11 commits; base SHA `eb84706f5990049b07f076bb234e61b9b3f1d60b`) | 36 files; 198 changed lines; 10 removal sites; 577 unchanged moved lines omitted | 32 files; 178 changed lines; 10 removal sites; five instances                                                                   |
| B — migration branch's unaudited fixes | `m1-foundation-audited..1fa5589c` (3 commits; base SHA `1370b99f48b18c81f1eb72d54fe409f470182e3d`)      | 21 files; 188 changed lines; four removal sites; no moved lines omitted          | 20 files; 187 changed lines; four removal sites; seven instances                                                                |
| C — merged implementation              | Merge `565a5b72ad884ea2caba84d610506d7d756f1787`, reviewed at the frozen revision above                 | Conflict resolutions, files both sides changed, contract producers and consumers | 41 files; four instances; eight whole code/config files plus whole root instructions for Drift, and 3,537 contextual seam lines |

Part C's contextual line count includes definitions and test context; it is not a count of new merge changes. Files shared between parts are counted once in the overall **85-target manifest**. Nothing under `docs/` was a code quality review target. The code-governing instruction targets are outside that folder.

The [scope packet](epic-3-5-merge-scopes/README.md) contains both generator configs, original scan metadata, final scopes, the file-by-lens manifest, transfers, raw results and `execution.json`. The generator ran with each side's explicit base/end. Historical files that differed from the frozen tree were transferred to C: root `AGENTS.md`, `itemPositionScope.ts`, `positionResolver.ts` and `routes/projects.ts` from A, and root `AGENTS.md` from B. Those files were reviewed in C only, using current locations. All 14 removal sites remain assigned; neither generated range had deleted or renamed targets.

Whole-file targets under the standard rules were A's `tests/ui/drag-preview-pending.spec.ts`; B's `tools/api-contracts/fieldDrills.ts` and `server/tests/contracts/generationBoundary.test.ts`; and C's `server/src/lib/{itemHierarchy,itemPositionScope,positionResolver}.ts`, `server/src/routes/{items,projects,workflows}.ts`, `package.json` and `server/package.json`. C also read root `AGENTS.md` whole through Drift. Each whole code/config target received all four lenses.

The remerge diff was rerun and saved. It contains the five expected conflict files: two code files (`itemHierarchy.ts`, `routes/projects.ts`), root instructions, and two excluded plans. Both code resolutions and their merged callers were read whole. The combined diff and both package manifests were also checked. Commits after the merge and working-tree changes present at the start were docs only. Nathan explicitly authorized the plan and results to share a later commit/tag; no separate plan commit was required.

All **16 instances completed cold**, at most three active at once. A ran Correctness 1 / Drift 2 / Duplication 1 / File Responsibility 1; B ran 2 / 2 / 2 / 1; C ran one of each lens. Two B instances resumed after usage-limit interruptions and retained their own progress. No pass received plans, prior audits, product rules, catalogs or other pass results. Every result reports its matching scope hash and covers every assigned file. Relevant schema/contract definitions, generated declarations and API aliases accompanied C's consumers.

The orchestrator retraced both required findings independently. It read the merge-audit plan, migration README, M2–M5 plans, M1 open-questions catalog, MVP Deferrals, Epic 3.5 audit plan/report and M1 audit report. Targeted reconciliation also read the existing drag-automation deferrals and the relevant wiki passages. No additional coverage review ran; no test-proof judgment is claimed.

## Fix Now

### 1. A cross-project response leaves descendant projects stale in the client [Correctness & Security]

**Locations:** `client/src/components/workflow/itemWriteReconciliation.ts:103-138`, `:169-181`; server cascade at `server/src/lib/itemHierarchy.ts:415-425`; consumer at `client/src/components/item-detail/ParentSection.tsx:18-20`.

The server changes the entire subtree's `projectId`, including detached descendants, but returns only the written row. `completeItemWrite` upserts that row and mirrors the attached-only workphase cascade. It never mirrors the project cascade. This happens with one successful answer and an unchanged workphase; no reversed response order is needed.

**Scenario:** project A owns workflow W and project B inherits W. On A's workflow board, attach X under Y in B. X has attached child D and detached child E. SQLite correctly holds X/D/E in B; the board collection holds X in B but D/E in A. A fresh Sheet read of D says B, while its parent candidates come from the stale board collection and omit sibling E. Project-filtered selectors over that collection also use the wrong project for detached descendants.

**Verification:** the orchestrator executed the actual pure reconciliation modules and `makeItem` fixture in memory, supplying a successful Attached X response with `positionScope: 'attached-siblings'`. Output was `{target:'B', X:'B', D:'A', E:'A'}`. The server's all-descendant cascade and consuming project filter were traced separately. No application database was opened.

**Fix:** reconcile the authoritative project change over all loaded descendants using the existing hierarchy walk, or refresh the authoritative item collection after that cross-project write. Keep the project cascade distinct from the attached-only workphase cascade. Preserve the frozen position/workphase currency rules; an approach requiring a change to those rules goes to Nathan under MVP Deferrals.

**Wiki bucket:** breaks an in-force rule, wiki item-attachment §9, applied by wiki board-drag-interaction §6. The missing project cascade is distinct from the frozen policy deciding which out-of-order answer wins position/workphase.

### 2. Compatibility captures retain console errors from preceding requests [Correctness & Security]

**Locations:** `server/tests/contracts/compatibilityHarness.ts:163`, `:175`, `:187`; reused-fixture caller at `server/tests/contracts/apiContracts.test.ts:64-82`; corpus sequence at `server/tests/contracts/compatibilityCases.ts:124-125`.

Each `runCompatibilityCase` calls `vi.spyOn(console, 'error')`, but an existing spy retains its call history. The integrated contract loop restores mocks only when rebuilding a fixture. Refused requests can reuse that fixture, so error metadata and status-failure diagnostics accumulate preceding requests' causes.

**Scenario:** the object-anchor example logs its expected 500. The next ordinary-fixture self-anchor refusal returns 400 without an unhandled error. Its capture nevertheless sets `unhandledErrorLogged: true`; its diagnostics include the earlier binding error. The integrated loop currently ignores that metadata, so the defect does not make the suite fail.

**Verification:** the orchestrator retraced the loop, harness and corpus ordering. An independent read-only probe against the installed Vitest spy implementation returned `sameSpy: true` and one retained call before the second request made any error call.

**Fix:** clear the error spy for each request or scope it with restoration in `finally`, keeping only that request's captured calls. Preserve the standalone snapshot cases' existing captures; they already restore mocks between tests.

**Wiki bucket:** internal test-helper correctness; no product rule changes. This concerns inaccurate helper output and diagnostics, rather than whether a test proves a catalog case.

## Routed to a story's plan

No new route is required. Existing receiving work is retained under #5 and #6.

## Watch List

### 3. Workflow depth annotation has a small route/domain seam [File Responsibility]

**Locations:** `server/src/routes/workflows.ts:18-42`, `:103`.

`addDepths` owns a memoized, cycle-guarded hierarchy calculation over the supplied row set. It could move into the hierarchy library if it grows or gets another caller. Preserve its row-set boundary; the database-backed depth lookup is not an equivalent replacement. The current helper is small, has one caller and remains readable. No required extraction is established.

## Covered by

No new finding needs a Covered-by disposition.

## Informational

### 4. Two Sheet observations belong to its existing open behavior questions [Correctness & Security]

`ItemDetailPanel.tsx:192-200` converts an empty description to null and then to undefined, so JSON omits it and `routes/items.ts:296` retains the existing description. A root serialization probe confirmed `{}`; the same client expression exists at the split revision. Separately, `ItemDetailPanel.tsx:238-245` can replace `children` from a depth read overtaken by a child create/toggle (`:250-262`). Its guard orders depth reads but does not count child writes. The pass exercised that race through the actual component with held API responses and callback stand-ins; the orchestrator retraced the state updates.

The raw Correctness pass proposed both as Fix Now. At reconciliation, wiki item-sheet's introduction and Open questions explicitly leave the Sheet's behavior, children list and post-reparent refresh as an undesigned working placeholder. Neither observation stops the whole placeholder working. Under audit-workflow §5 these are existing open behavior questions, not new required fixes or requests for rulings. No new case, test variant, product rule or migration behavior change is requested.

### 5. Previously routed migration work keeps its existing owners [Consistency & Drift + File Responsibility]

The raw Drift finding on `AGENTS.md:137-140` matches the existing M2 handoff: migrated fields use Zod while the instructions universally name `referenceShapeError`; item anchors deliberately preserve their legacy binding behavior (`itemHierarchy.ts:297-299`). [M2's root-instructions handoff and inbound #12](../planning/api-contract-migration/m2-items-and-projects.md) receive the instruction/message-source cleanup; [CF2](../planning/tech-debt-stories/api-contract-compatibility-follow-ups.md) and M2's acceptance retain the raw-anchor compatibility boundary. It is Informational here under the audit plan's D7.

The same reconciliation retains M2's inbound #17 for item-create placement/lifecycle extraction and project adapters, and [M5's inbound #28](../planning/api-contract-migration/m5-completeness-and-closeout.md) for the item-detail alias overlap. File Responsibility's item-create suggestion overlaps that received M2 seam; it adds no independent required extraction. The prior Epic 3.5 Watch List remains declined, with no materially new merge evidence requiring it to reopen.

### 6. Skipped pending-drag cases already have a receiving plan

The test Drift reader's note about skipped DRAG-6.23/DRAG-6.24 is already received in [Drag Automation Deferrals](../planning/tech-debt-stories/drag-automation-deferrals.md), including the pending-ghost/drop-line entries and Story 10 close slice 4 rows. No additional coverage review, QA request or automation variant is needed for this audit.

### 7. Existing shared helpers and cohesive modules remain appropriate [Duplication & Abstraction + File Responsibility]

The full comparisons found no required consolidation. Shared drag gestures, checked setup, request capture, generated artifact destinations, consumer compilation and response validation are called rather than copied. Item/project writes share `positionRecord` and `applyWriteResponse` while keeping their documented queue/placement/cascade policies. Position classification and resolver SQL retain the explicit distinction in `itemPositionScope.ts:1-15`. Small promise fixtures and subprocess calls do not establish another shared domain rule.

The pending-state spec, generation-boundary suite, reversible field-drill lifecycle, hierarchy mutation and positioning modules remain cohesive. The raw results record the considered boundaries and their existing reasons. No mandatory split or new site-comment ruling is required.

## Validation and handoff

All 16 scope hashes match their raw reports; all assigned paths appear in their completion records. All 85 source hashes and assigned locations match the frozen manifest. Source, tests, generated contracts, package configuration and process instructions are unchanged. Documentation checks, local links, formatting of authored report/operational JSON, and whitespace checks pass.

The focused probes were in memory. The orchestrator's first attempt to load the project-cascade probe through tsx failed at the environment's `os.userInfo`; the in-memory TypeScript/VM probe above then completed successfully. No application stack, database-resetting suite or mutating field drill ran. The full gate and E2E results recorded at merge remain prior evidence, not new runs from this audit.

The Architect owns fix planning in [the audit story](../planning/api-contract-migration/epic-3-5-merge-audit.md), followed by Coder/review/gates and Nathan's commits. No fix batches were authored by the Auditor. Nathan can commit this report with the plan and tag `epic-3-5-merge-audited` before fixes; that later docs-only commit is the next audit's base. The audit remains open until the required findings have dispositions.

## Close-out

| Finding                                                           | Required disposition                                       | Status                       |
| ----------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------- |
| 1 — Descendant project cascade missing from client reconciliation | Fix, route to a named destination, or reject with evidence | Open; Architect fix planning |
| 2 — Compatibility error history leaks between requests            | Fix, route to a named destination, or reject with evidence | Open; Architect fix planning |
