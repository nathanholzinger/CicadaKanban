# API Contract M5 — Completeness and Migration Acceptance

**Type:** tech-debt story · **Written:** 2026-10-30 by the Architect · **Status:** closed at Nathan's sign-off, 2026-11-20 ([progress](m5-progress.md)); the merge back into `main` is the README's step 5 · **Depends on:** M4, closed (`api-contract-migration-m4-audited`), and evidence from M1–M4. Epic 3.5 closed and `main` was merged into the branch before M2 (README, step 4)

## Goal

Prove the migration branch complete and regression-free against its recorded development baseline, finish owner handoffs, and prepare the merge back into `main` (README, step 5). The branch already carries Epic 3.5, so the final merge needs another merge of `main` first only if `main` has moved. The [roadmap decisions and shared gate](../planning/api-contract-migration/README.md) apply. This story does not turn preserved legacy behavior into intended product rules.

Maintain a complete repository OpenAPI artifact and generated consumer declarations. Adding a public document endpoint, viewer or E2E-server response interception is not necessary for acceptance and remains a post-migration decision. If an actual new delivery requirement becomes essential, obtain a concrete ruling before changing the external surface/configuration.

## Inbound deferrals

- M1: current-branch route inventory, normal install/generation/freshness, stable HTTP lifecycle, evidence reference and development baseline.
- M2–M4: actual operation/status/response associations, request representation probes, consumer boundaries and all automated/manual scenario dispositions.
- **M4 close handoff:** [the progress record](m4-progress.md#handoff-to-m5) supplies the current inventory and every explicit exception: 54 registered operations (163 status associations, 30 named unexercised), 49 client calls with five hand-typed exceptions and five uncalled operations, all 26 authored Bruno requests, and eight MCP tools with adapter and stdio checks. Review the named request/runtime disagreements, open fields, preserved MCP differences and surviving declarations during Batch 1; M4's passing checks are inputs to independent acceptance, not its substitute.
- **M4's remaining authored/view-model review:** Nathan owns the four undeclared Bruno environment variables (`anchorId`, `parentItemId`, `prevProjectId`, `nextProjectId`) used by three requests, and the manual setup disposition; he left them for now (2026-11-20), and they don't block M5. M5 also receives review of `ColumnSubRow`/`Column`'s relationship to the checked board response, beside the existing `ItemDetail`/`ActivityLogEntry` work below. The runtime compatibility questions, including M4 audit's OQ24 type name/ID ambiguity, stay in post-migration triage; M5 does not correct them.
- **What M4 left in place, for Batch 2:**
  - `pendingOperations.json` is `{}`, and `routeDiscovery.test.ts` expects it to stay empty, so the pending mechanism has nothing left to hold.
  - `schemas/openapi.ts` still describes the document as a "Partial development contract: the endpoints migrated so far" (M4 audit #8).
  - The testing-strategy guide's "Server contracts" row names neither the client-call scan (`clientTransport.test.ts`) nor the MCP checks (`mcpTools.test.ts`, `mcpStdio.test.ts`).
- Round table PO #1–#3 / Auditor #1/#3–#5: wiki owns meanings/refusals, generated reference owns exhaustive shapes, completeness has an independent reference, and catalog evidence is not inferred from a field's schema.
- Q3–Q6 and optional Q8/product/publication questions remain in receiving work after migration; they do not become open blockers simply because this story closes the refactor.
- **From the main merge, open now** (step 4 ran on 2026-11-18, ahead of M2):
  - [M1 story audit](code-quality-audit-m1-foundation.md) #28: `transportTypes.ts` rebuilds `UiItem`/`ItemDetailResponse` beside `types.ts`'s `ItemDetail`/`ActivityLogEntry`, and they differ (`workflowId?`). `ItemDetailPanel.tsx` keeps one in state typed as the other. Alias the `types.ts` shapes to the generated declarations, in Batch 1; Epic 3.5's UI changes are already on the branch.
  - [M1 Reconciler run](m1-reconciler-report.md): `main`'s Story 10 and Story 8 Reconcilers settled DRAG-7.27 and DRAG-7.15. The catalog lists both as `Automated`, so nothing is owed.
  - OQ11 in [the migration's open questions](../planning/api-contract-migration/open-questions.md) (the ATT-7.1 stamp) touches a test file shared with `main`. The merge is done, so it can be applied if Nathan approves; its owners are the Reconciler and the Test Planner.

## Work, in batches

### Batch 1 — Independent coverage and conversion audit

Re-inventory actual mounted non-test operations and compare with the maintained contract, including health/read-only/nested paths. Account for methods, path/query fields, success statuses, absent bodies, richer errors, decorated/collection variants and optional disclosures. Confirm no route omitted from both examples and operation metadata can escape the independent check.

Audit actual operation/status/schema associations, not just component existence. Validate exercised real responses via the document's association and independently expected business outcome. Demonstrate failures for a missing operation, wrong association, stale generated file and response drift; restore faults afterward. Distinguish exercised variants from untested/manual ones and close gaps in migration scope.

Review every newly used refinement, default, normalization/coercion and input/output component context. Confirm roadmap D6 was checked on concrete needs and any triggered comparable trial was completed/selected with evidence. Runtime/emitted agreement is necessary but cannot prove a shared mistake matches the wiki.

**Start from M1–M4's checks.** `routeDiscovery.test.ts`, `operationInventory.test.ts`, `clientTransport.test.ts`, `brunoRequests.test.ts` and `mcpTools.test.ts` already scan the routes, statuses, client calls, Bruno requests and MCP tools, and several show their own faults failing: a missing or stale operation, and Bruno and client drift. Review them independently rather than rebuilding them. Count a fault demonstration that already exists, and add only the missing ones. D6 hasn't triggered through M4, and `conversionEdges.test.ts` is its cue. A gap closed with a new capture follows M4's capture calibration and the test transport (`server/tests/http.ts::connect`). M1 audit #28's alias (Inbound deferrals) lands here.

**Gate:** complete inventory/disposition matrix, useful negative probes, restored artifacts and shared gate pass.

### Batch 2 — Reference and owner handoffs

Mark the repository artifact complete only after Batch 1: change `schemas/openapi.ts`'s "Partial development contract" description, and retire `pendingOperations.json` with its reading in `routeDiscovery.test.ts`, updating root `AGENTS.md`'s bullet to match. Retain generated ownership/regeneration instructions and a fresh-check command as the normal workflow. Use technical descriptions that reference business-rule wiki sections rather than duplicating their prose; verify those pointers. Assess a small wiki-route-to-operation check using agreed route notation, with a practical cost/value fallback if prose parsing is fragile.

PO reviews actual wiki overlap. Preserve API vocabulary, null/omission semantics, refusal/status/state rules and response meanings that a caller acts on; remove only genuinely redundant exhaustive shape reference if present. Do not presume a large wiki rewrite. PO owns any edits and planned-marker decisions; no business rule is changed for a matching generated document.

Architect drafts any necessary documentation-standard/Planner-guide/generated-reference ownership changes for the normal Nathan approval process, including the testing-strategy guide's "Server contracts" row (Inbound deferrals). Nathan has already permitted generated-reference reading; a missing future generated page does not stop test planning. CF6's unrelated stale worked example remains in its named receiving task unless separately authorized.

Test Planner/Reconciler verify the full Given/When/Then for affected case mappings, including corpus IDs and existing skip ownership. Keep current catalog statuses/evidence requirements; generated fields alone confer no status. Do not resolve a rule conflict by silently making the case follow code. Existing known disagreements retain their named deferrals.

**Gate:** owner-applied handoffs or explicitly receiving work for nonessential corrections, documentation/pointer checks, justified catalog evidence and required audit/reconciliation complete. Any genuinely required approval has a concrete draft; no abstract blanket sign-off is requested.

### Batch 3 — Migration-branch regression and integration readiness

Record the migration branch revision and the main ancestry used for development. Run the full gate, unchanged Playwright and contract/consumer checks against the retained branch implementation; compare with recorded baseline behavior and distinguish existing exclusions from regressions. Record actual operation/variant coverage, approved internal-test replacements, catalog dispositions and human maintenance. Do not substitute the spike's old counts for new results or slip deferred corrections into closeout.

Complete applicable structural-refactor review/owner handoffs and prepare an explicit final-integration checklist for Nathan. Record any release acceptance that depends on the merge as pending, without claiming the merged result has been verified.

**Development gate:** complete current-branch evidence, owner handoffs, no unresolved migration regression and a concrete final-integration checklist. Final merge/sign-off follows the gate below.

### Final merge gate

Epic 3.5 is already on the branch: `main` at `93cffa09` was merged in as `565a5b72` (README, step 4). Before the merge back, check whether `main` has moved since. If it has, merge it in again and resolve conflicts, preserving intentional incoming changes. Refresh the affected inventory, response variants, consumer contracts and characterization, comparing against `main` without the refactor where necessary. Reopen completeness work if `main` added or changed API surface, since a complete branch artifact proves nothing about new incoming code. Rerun the required suites on the combined code and separate intentional `main` changes from migration regressions, repeating the affected checks if `main` moves again.

Then prepare the branch-to-`main` merge for Nathan (README, step 5) and verify the resulting `main` revision after he authorizes it.

## Code map

| Area | Change |
|---|---|
| Independent route/operation/response matrix and contract checks (`server/tests/contracts/`: the route, status, client, Bruno and MCP scans; `pendingOperations.json`, retired) | Completeness and correct associations; do not merely compare registry-derived lists |
| Generated OpenAPI/client artifacts (`schemas/openapi.ts`'s description) and normal tooling docs | Complete repository reference, mechanical updates and useful stale diagnostics |
| `client/src/types.ts`, `client/src/api/transportTypes.ts`, `client/src/components/ItemDetailPanel.tsx` | M1 audit #28's alias |
| Wiki/test plans, root architecture and relevant process guides | Owner-applied factual/technical handoffs only; normal approvals for guide changes |
| Planning/evidence records and feature/main integration | Final revisions, actual test results, reconciliation and explicit follow-up ledger |

## Acceptance

- Every actual non-test operation is accounted for, with correct request/parameter/status/response associations, explicit bodyless cases and tested/manual variant dispositions. No partial document is called complete.
- Generated consumers update from owned shapes; remaining intentional independent declarations and authored scenarios have agreement checks or named review/audit responsibility.
- The migration branch passes required suites against its recorded development baseline with unchanged external behavioral expectations. If `main` has moved, the final merge refreshes affected evidence and reruns those suites before merge acceptance. No test/library agreement is presented as exhaustive business correctness.
- Required PO/Test Planner/Reconciler/audit/architecture handoffs are complete. Known deferred behavior decisions are received after migration rather than blocking closure under a false “everything is settled” claim.
- The merge sequence and resulting-main verification are recorded when executed; no public endpoint/viewer, new MCP capability or E2E interception has been added as closeout cleanup.

## Open questions and handoff

**End-of-story audit:** [M5 report](code-quality-audit-api-contract-migration-m5.md), range `api-contract-migration-m4-audited..6591f510` (five commits, including M4's audit corrections and close). All four cold passes returned no findings; no correction batch or new role handoff is required. Existing post-migration decisions and the final merged-main verification retain their recorded destinations. The epic-wide audit remains a separate checklist decision.

**Migration owners:** implementation/coverage defects discovered here are fixed in the appropriate migration batch and rechecked. Concrete unavoidable compatibility changes go to Nathan; no new universal policy is inferred from a library limitation.

**Post-migration decision story:** receive Q3–Q6/CF findings and the future-wording, optional deprecation/MCP/publication/Q8 proposals, with the accepted baseline and evidence. Product correctness decisions may then change contracts, wiki, test plans and captures deliberately in separately authorized stories.

**Nathan:** authorize the prepared merge/sign-off when the concrete retained result is reviewable. Follow the normal story/epic archival process at sign-off, without rewriting the preserved comparison evidence.

## Amendments

- **2026-10-30:** Drafted with repository-artifact completeness as migration acceptance. Optional new reference delivery and response interception are deferred; no code, owner handoff, merge or sign-off is performed by this plan.
- **2026-10-30:** Nathan clarified parallel migration/Epic 3.5 work. Separated M5's implementation/reference/current-branch regression completion from the final completed-main integration/merge gate. No story waits for Epic 3.5 except that final gate.
- **2026-11-20:** Swept at M4's close. Epic 3.5 closed and `main` was merged in before M2 (README, step 4), and `main` hasn't moved since. Updated:
  - the header, goal, Batch 3 and the final gate, which no longer wait for Epic 3.5; the final gate merges `main` again only if it has moved;
  - the post-merge Inbound items, which are open now; DRAG-7.15 and DRAG-7.27 are already settled;
  - Batch 1, which starts from M1–M4's scans and takes M1 audit #28's alias;
  - Batch 2, which retires the empty pending list, changes `schemas/openapi.ts`'s "Partial" description and takes the testing-strategy guide's contract row;
  - the code map's files, and M4's links, now in `docs/archive/`.
- **2026-11-20:** Batch 1 done, by the Architect. An independent source scan agrees with the document on all 54 operations, their parameters, query fields and request bodies, and on every status a handler can send. It found one gap: `GET /api/health` can answer 500 for a body the JSON parser can't read (CF2's class), so that 500 is now registered and captured, and the document holds 164 associations. The corpora answer 134 of them, and the other 30 are named with their reasons. The four named faults were already shown failing, so none was added. No schema uses a default, transform or coercion, so D6 hasn't triggered. M1 audit #28 is closed: `types.ts`'s `ItemDetail` and `ActivityLogEntry` are now the contract's declarations. `ColumnSubRow` and `Column` need nothing, since the board check covers them. Record: [m5-progress.md](m5-progress.md).
- **2026-11-20:** Batch 2 done, by the Coder. `schemas/openapi.ts` no longer calls the document partial, and `pendingOperations.json` and `routeDiscovery.test.ts`'s reading of it are retired (a registration no route answers still fails the same check). Root `AGENTS.md` and `tools/api-contracts/README.md` match. The schemas' wiki pointers were read against their pages and all hold. A scan of the wiki's 17 route mentions matched 16 operations and missed one prose shorthand, so no wiki-route check was added. The testing-strategy guide's "Server contracts" row has a drafted replacement for Nathan's approval, and the PO's overlap review is handed off, with nothing owed to the Test Planner or Reconciler. Record: [m5-progress.md](m5-progress.md).
- **2026-11-21:** Batch 3 done, by the Coder, on `46d51cfa`. `main` and `origin/main` are still `93cffa09`, the merge base, so the final gate has no second merge to make. The branch differs from `main` in no Playwright spec, client test or server route test. `npm run check` passes (server 1,397, client 1,110, scripts 328), `contracts:check` is current, and the unchanged E2E suite run alone gives 524 passed, 23 skipped, 0 failed, 0 flaky, the same as `main`'s close. The record holds the operation and variant coverage (54 operations, 164 associations, 134 exercised and 30 named) and a seven-step final-integration checklist for Nathan, with the audit question as his call. The merged result is not verified. Record: [m5-progress.md](m5-progress.md).
- **2026-11-20:** M5 closed at Nathan's sign-off. Its story audit (`0568e691`) found nothing, so there was no fix batch. The Architect applied the close:
  - root `AGENTS.md`'s `types.ts` bullet says the client's API types come from the contract, and that a row `types.ts` writes by hand is held to the wire by `generationBoundary.test.ts` (Nathan approved the draft); `types.ts`'s header says the same;
  - the README's step 5 holds the final-integration checklist's open steps (checking `main`, Nathan's open calls, the merge and its checks), since this plan and its record are archived;
  - the follow-ups story is next, after the merge.
