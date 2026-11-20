# Code Quality Audit — API Contract Migration M3

**Written:** 2026-11-20 by the Auditor · **Status:** closed; all six Fix Now findings fixed in `a4e52499`

## Scope and method

Range: `api-contract-migration-m2-audited..124f40dc`, **6 commits**. The base tag resolves to `176fc936dd3a081bbb60d5f906cc64457ee2b5e7`; the end is `124f40dca7fba84dc6a84370c51103e023cb7a04`. The tree was clean when the audit began. The range includes M2's audit corrections and close handoffs, followed by M3's four implementation batches. It changes 67 paths, of which 58 enter the audit's code scopes.

The scope script ran with [the saved config](api-contract-migration-m3-scopes/config.json), one instance per lens over the complete code scope. The four passes ran cold, with only their agent instructions and scope files; three ran together, then File Responsibility used the next available slot.

| Pass | Files | Changed lines | Removal sites |
|---|---:|---:|---:|
| Correctness & Security | 56 | 14,051 | 7 |
| Consistency & Drift | 58 | 14,074 | 7 |
| Duplication & Abstraction | 56 | 14,051 | 7 |
| File Responsibility | 43 | 14,000 | 5 |

The script left out **233 moved lines**. All **43 read-whole files**, with their reasons, are enumerated in [the File Responsibility scope](api-contract-migration-m3-scopes/scope-fileresp-all.md); the other scopes include those files and the remaining changed lines and removal sites. No additional read-whole marks were needed.

Reconciliation read the M3 plan and progress, the migration README and receiving M4/M5 and post-migration plans, M2's closed plan for the fixes and handoffs in this range, the open questions through OQ20, and MVP deferrals. No M3 coverage review was present in `docs/audits/`. The Coder's Reconciler handoff is evidence to verify at close, not a replacement coverage sign-off. No Planned wiki passage was built.

Every required claim below was checked against the current code; corpus-title claims were also checked against their fixtures and snapshots. The correctness pass's empty-source observation merges into #1 as metadata drift, not a production defect. The candidate board own-workflow title finding was rejected: the test excludes the fixture's foreign item and checks its own workflow's board, so its title is supported. No new application correctness or security defect was confirmed.

The Architect edited the README and M3 plan during the audit. Those edits are outside the pinned code range and were preserved; their D6 update and workflow-list 400 ruling were read for reconciliation.

## Verification

- `npm run contracts:check` passed: both generated artifacts are current. The first sandboxed attempt stopped in tsx's Windows user-profile lookup (`uv_os_get_passwd`); the approved run outside the sandbox passed.
- `npm run check` passed: server **1,135 tests / 40 files**, client **1,110 / 50**, scripts **328 / 81 suites**; type-checking, lint, formatting and docs passed (**523 files, 0 hits**).
- Retained Batch 4 Playwright evidence: `tests/output/results.json` records **524 passed, 23 skipped, 0 unexpected, 0 flaky**, starting `2026-11-20T15:39:42.524Z`. The Coder's progress records exit 0 on the final source tree. This audit did not rerun Playwright or the transport's back-to-back measurements.
- The range changes no Playwright spec, helper or configuration, client behavior test or product route test. Existing item/project snapshot changes rename keys only; `apiCompatibility.test.ts.snap` is unchanged.
- No implementation or test changes were made by the audit.

## Fix Now

### 1. Three workflow corpus titles describe different requests or results [Consistency & Drift + Correctness & Security]

Locations: `server/tests/contracts/workflowCases.ts:112–115,186,218–222`; corresponding keys in `server/tests/contracts/__snapshots__/apiWorkflows.test.ts.snap:1332,555,573`.

- “a source workflow with no phases copies none” names `foreignWorkflow`, whose fixture contains `foreignPhase`. The snapshot records a copied phase and a new column.
- “a missing project wins over a project shape” sends `{projectId: 4}` without a name and receives `name is required`.
- “a missing template row wins over a missing source workflow row” sends `sourceWorkflowId: null`; no missing source row participates.

**Fix:** Rename the three titles and only their snapshot keys to describe the captured behavior: a single-phase source copy, missing name before project shape, and a missing template with a null source. Keep request bodies and snapshot values unchanged. These captures carry no catalog IDs. This is a metadata correction, not a request for new variants or changed fixture behavior.

### 2. Workphase comments misstate editable fields and the transaction boundary [Consistency & Drift]

Locations: `server/src/routes/workphases.ts:57,107–108`.

The update comment includes an “agent”, but the handler edits only the name and notification/terminal flags. The backfill comment says the new flag is “already committed”, although the helper runs inside the transaction that updated it.

**Fix:** Remove “agent”; say the status has already been updated within the same transaction. No runtime change.

### 3. A board test comment reverses the asserted column order [Consistency & Drift]

Location: `server/tests/contracts/boardContents.test.ts:118–121`.

The comment says the other board's columns “follow the new order”. Workphases were reordered to Active, Todo, Done, but the following assertion keeps the columns Todo, Active, Done.

**Fix:** Say the columns retain their own order and remain unbroken. Keep the assertion unchanged. Optional #8 can ride along with this file change if selected.

### 4. A board collection title claims a sort the route does not apply [Consistency & Drift]

Locations: `server/tests/contracts/boardCases.ts:78`; `server/tests/contracts/__snapshots__/apiBoards.test.ts.snap:2231`; `server/src/routes/boards.ts:38–46`.

“the collection, by position then creation” promises ordering absent from both collection queries: neither uses `orderBy`.

**Fix:** Rename the case and its snapshot key to describe the collection read without claiming a sorting rule. Preserve its observed array order and route behavior.

### 5. The column schema header describes the wrong validation order [Consistency & Drift]

Locations: `server/src/schemas/columns.ts:3–4`; `server/src/routes/columns.ts:29–40`.

The header says the reference-shape refusals interleave with a lookup. All three shape checks finish before the board lookup.

**Fix:** Describe the three shape checks as preceding lookups. Keep their current order and refusal behavior.

### 6. Setup comments overstate fixture guarantees [Consistency & Drift]

Locations: `server/tests/contracts/compatibilityHarness.ts:217`; `server/tests/contracts/requestEnforcement.test.ts:34,95–100`.

The board variant says the ordinary fixture has none of these boards or columns, although its workflows already have default boards. The enforcement base is described as a body the route accepts, but `ColumnCreate` intentionally names nonexistent rows: it reaches the shape checks and would then fail the lookup.

**Fix:** Describe the variant as adding columns and extra boards, and the base as a body that reaches the target shape check. No setup change. Optional #9 can ride along with the harness comment change if selected.

## Routed to a story's plan

No new required deferral. The existing optional MCP split and preserved behavior questions already have destinations; see #10 and #12.

## Watch List

### 7. The complete compatibility corpus has two catalogs [Duplication & Abstraction]

Locations: `server/tests/contracts/apiContracts.test.ts:23–31`; `server/tests/contracts/operationInventory.test.ts:18–26`.

Both enumerate the same seven corpora. They agree today, but each added resource requires two updates to keep response conformance and the inventory on the same examples.

**Optional fix:** Export a combined corpus from one test-support module and import it in both suites, retaining a request-only subset where needed. No demonstrated divergence warrants Fix Now.

### 8. Board content tests could use the shared route-test boundary [Duplication & Abstraction + Consistency & Drift]

Locations: `server/tests/contracts/boardContents.test.ts:14–28,126–134,154–158`; counterparts in `server/tests/fixtures.ts:46–59,124–155`.

The suite repeats a board response type/read helper, column creation wrapper and all-board-items traversal. Its local read adds a status assertion and fields absent from the shared type, so replacement requires extending the shared helper. The suite also asserts business behavior independently of schemas, which fits `server/tests/routes/`'s layer.

**Optional fix:** Consider moving this existing suite to the route layer and extending/reusing the shared board helper, `createColumn` and `itemIdsOn`. Retain its richer item traversal where whole items are needed. The copies agree; no additional cases are requested. Can ride along with #3, but remains optional.

### 9. Fixture construction and generic snapshot recording share a module [File Responsibility]

Location: `server/tests/contracts/compatibilityHarness.ts:33–99,101–265,279–328`.

Resource-specific seeding for twelve variants now shares the module with database comparison, ID normalization and HTTP capture. These concerns have a natural seam, but no demonstrated defect requires a split now.

**Optional fix:** When the harness next grows, extract fixture construction and pass its IDs and recording state through an explicit interface; keep capture and database-delta machinery together. Can ride along with #6, but remains optional.

## Covered by

None newly required.

## Informational

### 10. The remaining MCP suite split is already received by M4 [File Responsibility]

Location: `server/tests/contracts/apiContracts.test.ts:205–248`.

The HTTP contract and MCP advertisement/forwarding suites can change independently. M4's Inbound deferrals already receives this optional extraction from M1's audit #16, to do when its MCP checks expand. The Bruno half of M2's suite split is complete in `brunoRequests.test.ts`, using the shared `contractResponses.ts` assertion. No duplicate deferral or M3 requirement is added.

### 11. The workflow-list 400 remains a guarded, unexercised status [Reconciliation]

Locations: `server/src/schemas/contract/workflows.ts:30`; `server/tests/contracts/operationInventory.test.ts:49–51`.

The current Express parser supplies strings or string arrays and the workflow query schema accepts both, so no current request reaches the parser guard's 400. The Architect's 2026-11-20 ruling in the M3 plan keeps the status because the route can send it if parsing fails, like the registered 500 backstops. The inventory names the exception and its reason. This existing technical handoff is dispositioned; no product behavior change or PO ruling is requested.

### 12. Preserved legacy behavior retains its existing decisions [Reconciliation]

The routes still preserve the OQ/CF classes captured before replacement, including truthy flags and names, binding/storage behavior, array edits, cross-owner reorders and unchecked column-edit reference shapes. OQ1, OQ6, OQ12 and OQ15–OQ20, and CF7, already receive these observations in the post-migration decisions story. Wiki row-references §1 and boards-columns-unsorted §5 remain the rule references for the known column-reference disagreement; migration compatibility does not settle it. No new question or correction is added here.

Large generated artifacts and per-resource corpora remain cohesive; their size alone is not a split finding.

## Handoffs

- **QA Engineer / Test Reviewer:** `workflowCases.ts:249` calls a null-description update “clears it”, but the starting description is already null and the snapshot changes only `updatedAt`. Review the claim, as with M2's analogous metadata correction. This is a review observation, not a request for another behavioral variant; apply MVP deferrals to any proposed extra variant.
- **Reconciler:** confirm M3's no-catalog-change handoff over the actual range. The four new corpora and `boardContents.test.ts` claim no catalog coverage. #1 and #4 request only non-ID title/key corrections, with captured payloads preserved.
- **Architect:** the latest D6 wording and workflow-list 400 ruling are received. M3's `addDepths` still has one caller and retains its row-set boundary; the merge audit's optional extraction threshold has not been reached. M4 retains the five inline MCP adapter checks and optional MCP suite split. All 14 M3 Bruno requests are present; no new M4 Bruno debt.

These handoffs are also recorded in the M3 plan so they survive archival.

## Close-out

The audit is closed. The six required drift corrections are fixed, and the story's handoffs are applied (the M3 plan's Open questions and handoff). Of the optional findings, Nathan took #7, left #8, and carried #9 to M4's Inbound deferrals as M4's call.

| Finding | Disposition | Evidence / destination |
|---|---|---|
| #1 | Fixed (`a4e52499`) | `workflowCases.ts`: "a source workflow with one phase copies that phase", "a missing name wins over a project shape", "a missing template row wins over a null source workflow"; their snapshot keys renamed, payloads unchanged |
| #2 | Fixed (`a4e52499`) | `routes/workphases.ts`: the update comment names no agent; the backfill comment says the flag was updated within the same transaction |
| #3 | Fixed (`a4e52499`) | `boardContents.test.ts`: the other board's columns "keep their own order and are not broken" |
| #4 | Fixed (`a4e52499`) | `boardCases.ts`: "the whole collection", with its snapshot key; no sort is claimed |
| #5 | Fixed (`a4e52499`) | `schemas/columns.ts`: "all three shape checks come before the board lookup" |
| #6 | Fixed (`a4e52499`) | `compatibilityHarness.ts`: the variant adds columns and extra boards; `requestEnforcement.test.ts`: the base reaches the field's shape check |

Archived at Nathan's story sign-off; the scope folder is deleted.
