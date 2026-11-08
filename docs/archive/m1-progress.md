# M1 Progress and Retained Evidence

**Status:** Batches 1–5 implemented, verified and committed (Batches 4–5 as `238a45c`, `37a2339`); the audit is closed out; the confirming Reconciler run and sign-off remain. Epic 3.5 completion blocks final integration/merge only.

Nathan clarified that all M1–M5 work may proceed while Epic 3.5 remains in progress. Local main is `c1aa1de`; migration development continues from `575b33ba14b545c7fbdf9dca69dcca99d1337bf3`. These references and existing green verification form the current development baseline. No merge or completed-main compatibility result is claimed; that refresh belongs to the final integration gate.

## Evidence reference

`api-contract-framework-spike-completed` points to `5408bdb150cbb227298f53aba1cc57d3b7866d61`; it contains comparison `843f132`, integrated pilot `7410110` and recommendation `d703e6a`. Reproduce the pre-cleanup comparison by checking out that evidence branch and following its tooling README. Keep that branch fixed while migration proceeds.

## File disposition before cleanup

| Existing area | Disposition |
|---|---|
| `compatibilityCases.ts`, `compatibilityHarness.ts`, `apiCompatibility.test.ts`, frozen snapshots | Retain unchanged |
| `prototypes/pilotContracts.test.ts` | Move to `contracts/apiContracts.test.ts`; update paths/names and stale-command expectation, retain its nine checks and 77-case response loop |
| `prototypes/pilotArtifacts.ts`, `generatePilot.ts`, `documents.ts`, `typeChecks.ts`, `pilotFieldDrills.ts` | Move/adapt into `tools/api-contracts/` as normal developer tooling; preserve generation, independent validation, application-compiler probes and reversible field drills |
| `prototypes/conversionEdges.test.ts` | Replace with native conversion probes in `contracts/conversionEdges.test.ts`; preserve defaults, coercion/refinement/transform gaps, Ajv mutation boundaries, unknown input preservation and generated-type limits. Library/TypeBox-only parameter/encoding comparisons remain in the evidence revision |
| `prototypes/{zod-native,zod-library,typebox-ajv}/`, `zod-shapes.ts`, `candidates.ts`, `model.ts`, `preflightApp.ts`, `measure.ts` | Retire comparison implementations/staging/measurement support; integrated schemas remain authoritative |
| `prototypeCompatibility.test.ts`, `fieldChanges.test.ts`, `artifacts.test.ts`, `artifacts.ts`, `generate.ts`, seven `generated/` artifacts | Retire comparison-only repeated trials/freshness outputs after preserving evidence. Retain integrated checks, conversion probes and real-source field drills instead |
| Nested comparison manifest/lockfile/README | Replace with normal developer package, root commands/install wiring and current reproduction instructions |
| `server/contracts/pilot.openapi.json`, `client/src/api/pilotTypes.ts` | Rename to `server/contracts/openapi.json` and `client/src/api/transportTypes.ts`; keep wire shapes and UI policies unchanged |
| `client/src/api/generated.ts`, selected callers, schema exports and LF attributes | Retain declarations and update descriptive names/references mechanically |

No product assertion, corpus case or captured payload is retired. The disposition is implemented in committed cleanup `575b33b`; checks below distinguish completed work from pending verification. No story sign-off is claimed.

## Implemented tooling boundary

- Root `npm ci` installs `tools/api-contracts` as a developer workspace. A clean root install succeeded without installing anything under the retired comparison directory. Server/client packages keep their normal independent installs.
- Root commands are `contracts:generate`, `contracts:check` and `contracts:drill`; generation/validation/compiler/drill helpers are in the workspace. Root type-check, lint, formatting and documentation scope include the new tools.
- The application's root/server compilers remain **6.0.3**. The generator workspace pins **5.9.3**, satisfying `openapi-typescript` 7.13.0's peer without downgrading the app. `npm ls` reports valid peers. Ajv 8.20.0 remains developer-only; the workspace declares no Zod, TypeBox or OpenAPI integration-library dependency.
- The old ignored comparison dependency installation was removed after verifying its absolute workspace path. No retained tooling imports from that location.
- `openapi.json` remains explicitly partial. Its paths/components are JSON-equal to the preserved artifact; only its descriptive title changed. Generated TypeScript differs only in its source-symbol header. `transportTypes.ts` retains the same UI subsets/optionality.
- Only the no-emit server test `rootDir` expands to include imported tool helpers; the production server compiler's source/build boundary is unchanged. Normal server type checking now checks that original production configuration as well, so the wider test boundary cannot mask an accidental production import of development tooling.

## Coverage accounting and checks

- The 77 frozen HTTP cases, snapshots, corpus/harness and all pre-existing product test files are unchanged. No route, hierarchy/position helper or MCP implementation changed.
- Nine integrated checks moved into `apiContracts.test.ts`, retaining the complete response loop, MCP/Bruno checks and fault probes. Stale failures now also assert the normal regeneration command.
- Seven native conversion/typing probes replace the comparison suite's relevant native checks against the actual production schemas. The retained source-change drills still cover all three experiments and restore their files.
- The final full gate passed: **509 baseline/product-characterization tests + 9 integrated + 7 native probes = 525 server tests in 26 files**, plus **604 client tests in 34 files and 235 tooling tests**, type checks, lint, formatting and docs checks (406 files, zero hits). The decrease from 780 is **255 comparison-only checks**, not lost product behavior coverage. Logs: `logs/m1-check.log` and `logs/m1-check-final.log`.
- Focused compatibility/integration/conversion run passed **93 tests in three files**. Type checking and lint passed. The source-change drills passed: optional-field diagnostics 1→0 with real 200/400 parsing, required-response drift detected, and nullability change failed the unchanged ATT-9.11 capture with expected 200/received 400. All temporary changes were restored.
- A clean root install plus normal generation/freshness succeeded. Component/operation equality against the preserved JSON passed. `contracts:check` also passed with `DB_PATH` set to an existing directory, which would prevent accidental SQLite opening. Local focused logs are `logs/m1-focused.log`, `m1-typecheck.log`, `m1-lint.log`, `m1-drills.log`.
- Unchanged Playwright passed **219 tests, with 18 skipped**, in 3.9 minutes (`logs/m1-e2e.log`). No external test/helper/configuration changed. The gate → E2E → final-gate sequence passed without a cooldown or connection failure. The final gate includes an explicit application-compiler-version assertion and the permanent production-typecheck guard. Observed TIME_WAIT counts after gate work were about 6,500, below the prior comparison run's exhausted range; this is current-base evidence, not an exhaustive transport stress guarantee.
- No pre-existing root dependency version changed when adding the workspace. No route/domain/MCP implementation or frozen product capture changed. The evidence branch remains fixed; Nathan subsequently committed the verified cleanup as `575b33b`. No main merge has occurred.

## Batch 1 inventory and exclusion handoff

The [source inventory](m1-api-inventory.md) records **54 non-test operations** (17 GET / 12 POST / 8 PUT / 6 PATCH / 11 DELETE), source response/status variants, client callers, **eight MCP advertisements** and **26 authored Bruno requests** (13 JSON bodies). Four operations are already integrated; M2/M3/M4 own the remaining 10/17/23. A source-only TypeScript syntax-tree scan followed actual `index.ts` imports/mounts, enumerated route declarations and matched every method/path to the inventory. Five conditional test-helper operations are deliberately excluded. Neither enumeration nor consumer counts use the OpenAPI registry as their authority.

The [baseline and exclusions record](m1-baseline-and-exclusions.md) fixes revision/evidence references, retains the existing unchanged-code gate/E2E results and accounts individually for **18 inherited Playwright skips in seven files** with their reasons and Epic 3.5 receiving ownership. Counts and local document links were checked in this batch. The original corpus claim count was corrected during Batch 3: 31 case-bearing titles/38 mentions/35 distinct IDs at this baseline, including `TC-X.6`, which the original numeric-suite scan missed. These are mapping claims, not automatic coverage credit.

Source review identified resource-specific missing-reference statuses, now **CF7** in the [post-migration queue](../tech-debt-stories/api-contract-compatibility-follow-ups.md). M3/M4 capture reachable outcomes and no-write effects before replacement; any product ruling/correction follows migration acceptance. Remaining operations still need receiving-batch HTTP characterization; source inventory does not certify every variant.

This completes Batch 1's current-base work. Only planning documents changed; no runtime, external test, snapshot, skip or catalog status changed. Prior full-suite results are reused because the tested source matches `575b33b`; this batch does not claim another full-suite run or a separate Auditor approval. Batch-local verification passed: source/inventory and consumer/skip counts, all 53 local links across the migration/receiving documents, trailing-whitespace checks, `git diff --check` and `npm.cmd run check:docs` (406 files, zero hits).

## Batch 3 implementation and evidence

- **Shared vocabulary:** `server/src/domain/positioning.ts` owns the Side/PositionScope tuples and types. Existing domain helper type exports remain compatible; schemas use the tuples. Client `PositionScope` derives from generated transport declarations while its item field remains optional. No position/scope algorithm changed.
- **Independent discovery:** tests capture actual app mount arguments before inspecting Express route layers, in both enabled/disabled test-helper configurations. All 54 business operations match four registrations plus 50 explicitly pending operations, assigned 10/17/23 to M2/M3/M4 in `pendingOperations.json`. Five test-helper routes are separately asserted. Implicit HEAD/CORS OPTIONS remain excluded; explicitly declared HEAD is discovered. Unsupported mount/path layouts fail for review instead of silently disappearing.
- **Omission faults:** deleting a registration, using a wrong method/parameter name, adding a discovered route, retaining a stale pending entry or duplicating registered/pending ownership all fail. The pending list is independent of registry/corpus generation and must shrink as contracts land; it is not migrated coverage.
- **Ordinary metadata growth:** operation responses now map status to schema/description, with bodyless content omitted. Isolated real HTTP fixture checks cover POST 201, PUT 200, 400 enriched conflict, 404 missing IDs, 409, and DELETE 200 report/204 empty alternatives. These fixtures prove infrastructure capability, not migration of those product operations. Query keys, referenced value schemas and requiredness must agree with descriptors; path names/requiredness, duplicate operations and unknown schema references fail usefully.
- **Real response associations:** the retained 77-case loop selects both emitted and Zod response validation from actual method, URL and returned status, instead of inferring a schema from the corpus label/expected status. Missing status/operation, wrong associated schema, malformed JSON representation and unexpected bodyless-response content have deliberate failures. Independent expected statuses, frozen database effects and all original nine integrated assertions remain.
- **Bounded parse probe:** 353 item + 134 project JSON shapes compare staged parsing, aggregate Zod and emitted acceptance without mutating inputs. Project array normalization and missing/null-body exceptions remain explicit. This is 487 in-memory shapes, not hundreds of HTTP fixture resets; exact messages, precedence and business effects still rely on independent HTTP captures. Seven native conversion/type probes remain.
- **Generation boundary:** recursive schema/domain import checks enforce neutral dependency direction, and a subprocess runs normal freshness with DB_PATH pointing at an existing directory. The generated OpenAPI and client declarations remain byte-identical/current. No different shared input/output representation or general parameter converter was needed; the additional library-trial trigger has not fired.
- **Corpus claims:** the [full case-claim precheck](m1-corpus-coverage-review.md) compares all 35 pre-change claimed IDs with their complete catalog cases and routes full-Then judgment to the normal Reconciler. It corrects Batch 1's undercount and removes only the incorrect `TC-X.6` title/snapshot-key prefix. Exact key/value comparison proves all 77 request/response/database payload strings unchanged; normal Vitest sorted the renamed entry to its new location. No golden value was regenerated and no catalog edit occurred.

### Transport lifecycle and verification

The earlier spike's [verification note](../tech-debt-stories/api-contract-framework-spike-results.md) records over 16,000 TIME_WAIT connections and a connection failure after redundant comparison replays. Installed Supertest's `Test.serverAddress` starts a temporary server when given a non-listening app, and `Test.end` closes it before completing. The issue is connection churn from repeated setup/replays, not evidence that every completed request leaves a listening server behind. Batch 2 removed 255 comparison-only checks and retained fixture reuse only after proven unchanged refusals/reads.

Two consecutive current contract-suite runs passed **104 tests in seven files**, 15.50s and 15.48s (`logs/m1-batch3-focused-1.log`, `-2.log`), without cooldown or connection failure. System-wide netstat TIME_WAIT counts immediately after them were **2,628** and **5,237**; after the first full gate, **6,482**. Counts include other processes and are observations, not a connection-ownership or unbounded-stress guarantee. This supplies the bounded repeated-run evidence requested by Batch 3; no persistent-agent refactor, fixed sleep, fixture relaxation or external test/config change was needed.

The final full root gate passed with **native exit 0: 536 server tests / 604 client tests / 235 tooling tests**, type checks, lint, formatting and docs checks (413 files, zero hits), in `logs/m1-batch3-check-accepted.log`. The server total is 509 retained baseline/product-characterization + 9 integrated + 7 native + 11 new infrastructure checks, in 30 files. Earlier full passes are in `m1-batch3-check.log` and `m1-batch3-check-final.log`; the accepted run includes the isolated corpus title/key correction, pending-scope count cleanup and reuse of the existing non-mutating component validator.

Unchanged Playwright passed with **native exit 0: 219 passed / 18 inherited skips / 237 discovered**, 3.8 minutes (`logs/m1-batch3-e2e-final.log`; `.last-run.json` passed with no failed tests). The first run had the same green test result, but PowerShell's stream redirection classified an existing stderr warning as `NativeCommandError` and returned a false wrapper failure. A standalone successful Node command reproduced it. The final run used the same Playwright CLI/specs/configuration with a Node subprocess capturing output and propagating its native exit; no product or test workaround was needed. Suites ran sequentially without cooldown, port failure, new skip, weaker assertion or fixture/configuration change.

Sandboxed `tsx` failed before project code at Node's OS-user lookup; a standalone `os.userInfo()` reproduced it. Normal freshness and both focused suites passed outside that restriction. No tooling/test workaround was added to hide the environment failure; the generation subprocess remains part of the normal gate.

## Batches 4–5: audit fixes

[The M1 plan](m1-foundation-and-baseline.md#audit-fix-batches--scope-and-sorting) lists what each batch fixed; the audit's close-out table maps findings to commits `238a45c` (Batch 4) and `37a2339` (Batch 5).

- **Coverage account:** no product test, corpus case or captured payload changed. One snapshot key was renamed (`item done anchor in scope refused for missing position`); its payload lines are unchanged in the diff. New tests: a mounted-sub-application fault (`routeDiscovery.test.ts`), the database positive control (`generationBoundary.test.ts`), an unknown-schema assertion inside an existing metadata test, and the scripts folder-agreement test (`scan.test.mts`).
- **Closing gate**, on `37a2339` with only planning/audit documents changed since: `npm run check` exit 0, **538 server tests in 30 files / 604 client tests in 34 files / 236 tooling tests**, type checks, lint, formatting and docs (413 files, zero hits). The +2 server and +1 tooling over Batch 3 are the new tests above. Log: `logs/m1-closeout-check.log`.
- **Unchanged Playwright:** `npm run test:e2e` exit 0, **219 passed / 18 inherited skips / 237 discovered**, 3.8 minutes. Log: `logs/m1-closeout-e2e.log`.
- **Not rerun at close-out:** `npm run contracts:drill`. It edits source files temporarily, and the confirming Reconciler run was reading the tree. No Batch 4 drill log is in `logs/`. Run it once before sign-off unless the Batch 4 session already did.

## Still pending

**M1 review/closeout:** the story audit ([report](../../audits/code-quality-audit-m1-foundation.md)) and the proposing Reconciler run ([report](../../audits/m1-reconciler-report.md)) are done. The Reconciler found no coverage lost to Batch 2's moves and retirement; its one lost case, DRAG-7.27, predates M1 and stays with Epic 3.5. Audit Fix Now landed in Batches 4–5 and the audit is closed out; the confirming Reconciler run and sign-off remain. No part of this work needs Epic 3.5 to finish.

**Final merge gate only:** after Epic 3.5, merge main into migration, resolve conflicts, refresh affected inventory/baseline evidence and rerun the combined suites before merging back. Do not substitute old spike results for that future integration evidence.
