# Code Quality Audit — API Contract Migration M4

**Written:** 2026-11-20 by the Auditor · **Status:** closed; all four Fix Now findings fixed in `07e9da40`

## Scope and method

Range: `api-contract-migration-m3-audited..0663b132`, **6 commits**. The base tag resolves to `3244eab27ff58e8e1335cf5f3b46c2f9acb4200d`; the end is `0663b1323c4313c263bfa1a9d3d673dcd8d63ce6`. The tree was clean when the audit began. The range includes M3's audit corrections and close handoffs, then M4's four implementation batches. It changes 84 paths, of which 76 enter the code scopes.

The scope script used [the saved config](api-contract-migration-m4-scopes/config.json), one instance per lens over the complete code scope. The passes ran cold with their agent instructions and scope files only: three together, then File Responsibility in the next available slot.

| Pass | Files | Changed lines | Removal sites |
|---|---:|---:|---:|
| Correctness & Security | 72 | 9,145 | 30 |
| Consistency & Drift | 76 | 9,161 | 30 |
| Duplication & Abstraction | 72 | 9,145 | 30 |
| File Responsibility | 54 | 9,054 | 25 |

The script excluded **256 moved lines**. All **54 read-whole files**, with their reasons, are enumerated in [the File Responsibility scope](api-contract-migration-m4-scopes/scope-fileresp-all.md). The other scopes include those files and the remaining changed lines and removal sites. No extra read-whole marks were needed.

Reconciliation read M4's plan and progress, the migration README, M5 and the post-migration receiving plan, the open questions through OQ23, MVP deferrals, and M3's closed plan for the fixes and handoffs in this range. No M4 coverage review was present in `docs/audits/`. No Planned wiki passage was built. Every required comment claim below was re-traced against its implementation. The MCP type-resolution observation was checked against the previous inline adapter and classified under the migration's preservation policy; see #7.

Owner edits to architecture/planning documents arrived after the audit began. They were preserved and read for handoff reconciliation; the pinned implementation range remains the one above.

## Verification

- `npm run contracts:check` passed: both generated artifacts are current.
- `npm run check` passed: **server 1,396 tests / 49 files**, **client 1,110 / 50**, **scripts 328 / 81 suites**. Type-checking, lint, formatting and docs passed (**556 files, 0 hits**). These checks ran outside the sandbox because the Windows toolchain's user-profile lookup is unavailable inside it.
- The document registers **54 operations / 163 method-status associations**; the pending inventory is empty. The passing operation inventory accounts for 133 exercised associations and 30 named unexercised statuses (29 error backstops and the workflow-list query guard's 400).
- Retained final Batch 4 Playwright evidence: `tests/output/results.json` records **524 passed, 23 skipped, 0 unexpected, 0 flaky**, starting `2026-11-20T19:49:04.744Z`. The Coder records exit 0 on the final tree. This audit did not rerun Playwright or the maintenance fault drills.
- No Playwright spec/helper/configuration, client behavior test or product route test changed across the range. The original item/project compatibility snapshots are unchanged. The M3 workflow and board snapshot edits rename keys and reorder entries accordingly; their captured requests, responses and effects remain intact.
- The audit made no implementation or test changes.

## Fix Now

### 1. The fixture header claims every seeded state is reachable through writes [Consistency & Drift]

Locations: `server/tests/contracts/compatibilityFixture.ts:1–5,132,180`; `server/tests/fixtures.ts:196–200`.

The header says “every state is one a write can produce”. The foreign-item and board variants call `setItemWorkphase` to place an item in another workflow's workphase. The shared setter explicitly exists for states the API cannot produce. Position pins and direct timestamp normalization also make the blanket route-only description inaccurate.

**Fix:** Say ordinary setup uses routes and checked server fixtures, with direct setters/normalization for deliberately invalid or pinned state. Keep the fixture's state and operations unchanged.

### 2. The fixture's clock postcondition omits the notification variant [Consistency & Drift]

Locations: `server/tests/contracts/compatibilityFixture.ts:35,233–249`.

`seedCompatibilityFixture` promises to leave the clock at `SEED_TIME`. The notifications loop advances it three times and returns at `SEED_TIME + 3000`. The composing harness independently sets `WRITE_TIME`, so this is a false helper comment rather than a capture-time defect.

**Fix:** Remove the inaccurate postcondition or describe the variant's clock advancement. Do not reset the clock merely to fit the comment.

### 3. Path-normalization documentation falsely claims resource independence [Consistency & Drift]

Locations: `server/tests/contracts/scopeOf.ts:1–3,11–14`.

The header says the module “names no resource”, while `nestedIdNames` explicitly names attachment and label paths to retain their `itemId`/`labelId` parameter names.

**Fix:** Describe fixture-ID normalization and the named nested-path exceptions. Preserve the mapping and its route-discovery check.

### 4. The corpus export description excludes cases it contains [Consistency & Drift]

Locations: `server/tests/contracts/contractCorpora.ts:19–33`; `server/tests/contracts/templateCases.ts:15–26`.

`writeCases` is described as corpora of writes whose request bodies the document describes. It includes `templateCases`, which consists entirely of GETs (including health), and notification operations without bodies. Its consumers filter for bodies where needed, so the misleading description requires no execution change.

**Fix:** Describe these as the resource characterization corpora accompanying `compatibilityCases`, including reads and bodyless operations. Renaming the export or changing membership is not required.

## Routed to a story's plan

No new required implementation deferral. M5's receiving checklist and the existing post-migration questions remain their current work; #7 records the newly observed ambiguity there.

## Watch List

### 5. Twelve corpus suites repeat the same orchestration [Duplication & Abstraction]

Locations: `server/tests/contracts/apiAgents.test.ts:11–24`, `apiAttachments.test.ts:11–24`, `apiItemTypes.test.ts:11–24`, `apiLabels.test.ts:11–24`, `apiNotifications.test.ts:11–24`, `apiTemplates.test.ts:11–24`; the same driver exists in `apiItemWrites`, `apiProjects`, `apiWorkflows`, `apiWorkphases`, `apiBoards` and `apiColumns`.

The name-uniqueness assertion and fixture → capture → snapshot loop agree today, but common orchestration changes require twelve edits.

**Optional fix:** A small suite-registration helper could accept the suite name and cases while retaining a call in each file and separate snapshot ownership. The separate-snapshot rationale does not require separate implementations of the loop. No divergence warrants Fix Now.

### 6. MCP comparison and integration checks have a natural split [File Responsibility]

Locations: `server/tests/contracts/mcpTools.test.ts:32–242,245–423,428–491`.

The suite combines pure REST/schema agreement and raw adapter forwarding with real-route integration, whose block uses its own setup and response helpers.

**Optional fix:** If this suite grows, move lines 428–491 into `mcpToolsIntegration.test.ts`, carrying the application, fixture, connection and response-validation imports. Keep the metadata and mocked adapter checks together initially. No demonstrated coupling warrants Fix Now.

## Covered by

None newly required.

## Informational

### 7. A type name can shadow an explicit type ID; preserved as OQ24 [Correctness & Security + Reconciliation]

Locations: `server/src/lib/mcpTools.ts:38–45,105`; the same lookup existed inline in `mcp.ts` before extraction.

The resolver scans once for either a case-insensitive name or an exact ID. With rows `[{id:A, name:B}, {id:B, name:'Task'}]` in that order, `create_item` naming B's exact ID resolves A. Existing item-type writes can produce the two rows. The correctness pass reproduced this by extracting and transpiling the actual resolver without opening SQLite; it is not an HTTP or stdio capture.

**Classification:** pre-existing behavior whose correction needs a product decision. The wiki contains no item-type name/ID precedence rule; no applicable rule is asserted. The migration README's D2/D3 require preservation. This is now **OQ24**, received by the post-migration decisions story's triage with CF5, and named in M4's plan. No M4 correction, immediate ruling or new behavioral test variant is requested.

**Later decision:** prefer exact IDs before name matching, refuse ambiguity, or retain first-match behavior with its reason. This audit chooses none of those outcomes.

### 8. Curated contracts and generated artifacts remain appropriately explicit [Duplication & Abstraction + Reconciliation]

Locations: `server/src/lib/mcpTools.ts:83–161`; `server/tests/contracts/mcpTools.test.ts:39–113`; resource contract modules and generated artifacts.

MCP/REST requiredness, nullability and exposure differences have independent meaning and are named in the adapter checks. Resource operations also retain distinct statuses and delete behavior. No generic MCP mapping or CRUD builder is recommended. Generated declarations, snapshots and resource-specific corpora are cohesive despite their size.

The development-contract wording in `schemas/openapi.ts` does not assert that a specific operation is absent. M5 explicitly owns completeness acceptance and marking the repository artifact complete after its independent review. All operations being registered does not replace that acceptance; no M4 metadata correction is required for this wording.

## Handoffs and inbound dispositions

- **M3 corrections:** its six required drift groups and the null-description metadata correction are present. The shared corpus catalog is in use. M3's optional board-test cleanup was not taken; its fixture/capture split was taken in M4 Batch 4.
- **MCP:** all eight tools now have adapter checks, shared result construction and real stdio evidence. The five inline adapters and the optional suite extraction carried from M1–M3 are complete. The production API default remains unchanged; the test-only preload directs calls to an isolated backend. OQ7, OQ23 and CF5 remain preserved.
- **Bruno:** all 26 authored requests are rows tied to operations; the two template requests are included. Four undeclared environment variables across three requests remain an explicit manual setup limitation owned by Nathan, not missing automated fixture variables. CF1 prose remains post-migration work.
- **M5:** receives the current operation/status, client, Bruno and MCP scans and exceptions; its existing ItemDetail/ActivityLogEntry boundary work; review of remaining column view-model relationships; and the Bruno manual setup disposition. These are named in its Inbound deferrals, with the detailed inventory in M4's progress record.
- **QA Engineer / Test Reviewer:** `agentCases.ts:108–109`'s null repo-path/notes capture and `itemTypeCases.ts:89`'s null-color “clearing” capture start with null fields. Review the claims; they do not show clearing a populated value. The “surface alone” capture at `agentCases.ts:107` sends the existing surface. These are review notes, not requests for extra variants; apply MVP deferrals to any proposal for one.
- **Reconciler:** confirm M4's no-catalog-change handoff over the actual range, including the MCP suite extraction. New corpora and MCP suites claim no catalog coverage. No new catalog IDs or product assertions were added by this audit.
- **Architect:** apply/confirm current module names, D6's M4 checkpoint and CF5/CF7 evidence handoffs. Preserve the M3 ruling retaining the workflow-list 400. Concurrent owner edits are outside the pinned code range.

The M4 plan records the audit handoffs, including OQ24, so they survive archival. No living wiki/test-plan or implementation comment was edited by this audit.

## Close-out

All four required findings are fixed, in comments only; no code, fixture state or assertion changed. Optional findings need no disposition (#5 and #6 were not taken, Nathan).

| Finding | Disposition | Evidence / destination |
|---|---|---|
| #1 | Fixed (`07e9da40`) | `compatibilityFixture.ts`'s header says ordinary setup is what writes produce, and names the direct writes: another workflow's workphase, a pinned position, the pinned seed timestamps |
| #2 | Fixed (`07e9da40`) | `seedCompatibilityFixture`'s comment says the notifications variant advances the clock and leaves it at the last, and that the caller sets it for the write |
| #3 | Fixed (`07e9da40`) | `scopeOf.ts`'s header says each row id becomes `{id}`, except under the two named nested paths |
| #4 | Fixed (`07e9da40`) | `writeCases`' comment describes the resource corpora with their reads and bodyless operations |

Keep the scope folder while the audit is open. At Nathan's story sign-off, archive this report and delete the scope folder under the normal audit close-out workflow.
