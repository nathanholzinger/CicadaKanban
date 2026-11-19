# Code Quality Audit — API Contract Migration M2

**Type:** story audit · **Written:** 2026-11-19 by the Auditor · **Status:** closed; both Fix Now findings fixed in `95bd3a1c`

## Range and method

Range: `epic-3-5-merge-audited..d7d0eb8b` (7 commits). The base tag resolves to `de0507ab`; the end is `d7d0eb8b28e26996ff440f056fdd690313078181`. The working tree was clean before audit artifacts were created. The range contains M2's four implementation batches, preparatory documentation, and the preceding audit's compatibility-harness fix.

The repository scope script found **47 files**, with **323 moved lines excluded**. A [saved configuration](api-contract-migration-m2-scopes/config.json) assigns one complete instance to each lens, keeping related production and test code together:

| Cold pass | Files | Changed lines | Removal sites |
|---|---:|---:|---:|
| [Correctness & Security](api-contract-migration-m2-scopes/scope-correctness-all.md) | 40 | 10,691 | 17 |
| [Consistency & Drift](api-contract-migration-m2-scopes/scope-drift-all.md) | 47 | 10,704 | 17 |
| [Duplication & Abstraction](api-contract-migration-m2-scopes/scope-duplication-all.md) | 40 | 10,691 | 17 |
| [File Responsibility](api-contract-migration-m2-scopes/scope-fileresp-all.md) | 31 | 10,624 | 14 |

The scope files enumerate all 31 read-whole files and their reasons. These include the generated declarations and document; changed domain, hierarchy, position, route and schema modules; both complete new snapshot corpora; contract tests and case collections; and the maintenance drill. Remaining files were reviewed at listed changes/removal sites. Counts overlap between lenses and are not additive.

All four passes ran cold, using the persona, their definitions and guides, and their scope files. Three ran concurrently; File Responsibility followed when a slot became available. The orchestrator independently retraced both required drift findings, the duplicated Bruno paths, and the assignment-log scenario. The structural pass also noticed finding #1; its primary lens remains Drift.

Reconciliation read the [M2 plan](m2-items-and-projects.md), [progress/handoff](m2-progress.md), [migration decisions](../planning/api-contract-migration/README.md), [open questions](../planning/api-contract-migration/open-questions.md), [post-migration receiving story](../planning/api-contract-migration/api-contract-compatibility-follow-ups.md), [M4's inbound deferrals](../planning/api-contract-migration/m4-remaining-resources-and-consumers.md), and [MVP deferrals](../planning/mvp-deferrals.md). No M2 coverage review or Reconciler report was present; the plan still calls for Reconciler confirmation. No findings were merged into a coverage review.

M2's inbound required parser/message consolidation is present in `schemas/common.ts` and `domain/references.ts`; the no-op path parsing is removed, hierarchy parsing occurs at the route boundary, and domain positioning stays behind the existing primitives. The handoff reports no Planned wiki passages built. Existing MCP adapter work remains with M4. No inbound item silently disappeared.

## Verification

- Fresh `npm run check`: passed, including **807 server**, **1,110 client**, and **328 tooling** tests; type checks, lint, formatting and docs checks passed.
- Fresh `npm run contracts:check`: both generated artifacts current.
- The initial sandboxed contract command failed before application execution (`uv_os_get_passwd`); sandboxed Vitest stalled and was stopped. Both commands subsequently passed outside the sandbox. These were runner limitations, not product failures.
- Retained final-source Playwright evidence in the progress ledger and `tests/output/results.json`: **524 passed, 23 skipped, 0 failed, 0 flaky**. This audit did not rerun Playwright or the reversible source-edit drill; it changed no application/test implementation.
- The existing `apiCompatibility.test.ts.snap` has no diff over the audit range. No product route test, client behavior test, Playwright spec/helper or Playwright configuration changed in that range.

## Fix Now

### 1. Item-write test header says contract integration is still pending [Consistency & Drift; File Responsibility cross-check]

**Location:** `server/tests/contracts/apiItemWrites.test.ts:4–5`.

The header says these operations have no schemas and their responses are not checked against the document. `schemas/contract/items.ts:26–68` registers the write operations, and `apiContracts.test.ts:92–110` runs the item-write corpus through emitted and runtime response validation. The header gives a reader the wrong account of the current test arrangement.

**Fix:** Say that this file captures compatibility snapshots and `apiContracts.test.ts` checks the same cases against the response contracts. This is a comment-only correction.

### 2. A characterization title says the attachment flag is null while the request sends false [Consistency & Drift]

**Locations:** `server/tests/contracts/itemWriteCases.ts:81–82`; `server/tests/contracts/__snapshots__/apiItemWrites.test.ts.snap:2896`.

The title is “root item naming null for its workphase and its flag”; its request sends `workphaseId: null` and `isAttached: false`. The case name misstates the captured input and also supplies the snapshot key.

**Fix:** Rename it to describe a null workphase and a false attachment flag, and rename only the matching snapshot key. Keep the request and captured payload unchanged. The entry carries no catalog case ID; this does not authorize regenerating other golden values.

## Routed to a story's plan

None newly required. The two Test Reviewer observations below are handoff notes, not audit findings or requests for additional behavioral variants.

## Watch List

### 3. Authored Bruno requests have two loading/execution paths [Duplication & Abstraction]

**Locations:** `server/tests/contracts/apiContracts.test.ts:191–208,254–269`.

The standalone item-move test and newer table runner both read a `.bru` file, substitute variables, extract JSON, send the request, and assert its contracts. The copies agree today, but a Bruno syntax change would need edits in both.

**Optional fix:** Put `items/move-item.bru` into the existing table with its current variables, request schema and expected status, then remove its separate runner. One shared loader is another reasonable option. There is no demonstrated defect requiring this in M2.

### 4. Contract conformance, authored scenarios and artifact freshness share one suite [File Responsibility]

**Locations:** `server/tests/contracts/apiContracts.test.ts:51–189,191–271,274–317`; freshness at `:132–142`.

The suite combines HTTP conformance/registration, artifact freshness, Bruno execution and MCP adapter checks. These have different reasons to change. The existing MCP seam is already named by M4's inbound M1 audit #16; that is retained receiving work, not a new M2 requirement.

**Optional fix:** When this suite next grows, retain HTTP conformance here, move Bruno scenarios to their own test module, and consider placing freshness beside generation checks. M4 can perform the already-recorded MCP extraction when its adapter checks expand. Share the existing response-assertion mechanism rather than copying it. This remains a judgment call; no harmful coupling was demonstrated.

## Covered by

No new required finding. Existing M4 receiving work is identified under #4.

## Informational

### 5. Partial assignment writes can log a different assignment from the stored row [Correctness & Security]

**Locations:** `server/src/routes/items.ts:250–254,265–273`.

For an item already assigned to agent A with `assigneeType: "agent"`, an agent-only edit to agent B preserves the type in storage but logs “Assigned to unassigned” with `assigneeType: null`. An assignee-type-only edit similarly records a null agent in metadata while retaining the stored agent. The log uses request fields rather than the resulting assignment.

**Reconciled disposition:** this is the existing **OQ14** assignment-log question, not a migration regression. Its entry now records the partial-update/metadata manifestation as well. The migration's receiving story owns the PO decision after M5; its explicit preservation boundary rules out changing the text or metadata in M2. No assignment-log text/metadata rule was found in the wiki; item-attachment §11a covers hierarchy entries instead. Bucket: **already-open question**, with no applicable assignment-log wiki pointer.

**After that decision:** if the log should describe the resulting assignment, derive omitted values from the stored item and use the resolved pair inside the current transaction. This audit does not authorize that behavior change.

## Test-review handoff

The correctness pass supplied two observations for the QA Engineer/Test Reviewer. They are recorded in the M2 plan's Open questions and handoff, without a verdict about catalog coverage:

- `requestEnforcement.test.ts:61–64` discovers typed fields by rejection of the single probe value `7`; a future numeric field would be skipped. Review the maintenance guarantee's scope. All currently typed fields reject that probe.
- `projectWriteCases.ts:149` calls a null-description edit a clearing operation, but the fixture starts with a null description. Review the current capture's claim; the audit does not request an additional test variant.

## Close-out

Both required drift corrections are fixed in `95bd3a1c`, and the audit is closed. Application code is unchanged. Optional #3 was fixed in the same commit; optional findings need no close-out row. Rows checked against the code by the Architect, at Nathan's direction.

| Finding | Disposition | Evidence |
|---|---|---|
| #1 | Fixed (`95bd3a1c`) | `apiItemWrites.test.ts:4` now says `apiContracts.test.ts` checks the same cases against the response contracts |
| #2 | Fixed (`95bd3a1c`) | `itemWriteCases.ts:81` and its snapshot key (`apiItemWrites.test.ts.snap:2896`) name a null workphase and a false attachment flag; the request and the captured payload are unchanged |
