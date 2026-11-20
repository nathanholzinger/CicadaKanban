# API Contract M4 — Remaining Resources and Consumers

**Type:** tech-debt story · **Written:** 2026-10-30 by the Architect · **Status:** closed at Nathan's sign-off, 2026-11-20 (`api-contract-migration-m4-audited`) ([progress](m4-progress.md)) · **Depends on:** M3, closed (`api-contract-migration-m3-audited`), after M1, M2 and the merge of `main` into the branch (README, step 4)

## Goal and scope

Complete the remaining non-test API contracts and client/MCP/Bruno agreement work under the [roadmap's compatibility policy and gate](../planning/api-contract-migration/README.md). The scope is the 23 operations in `pendingOperations.json`'s `M4` list: agents (4), attachments (3), labels (6), item types (4), notifications (3), workflow templates (2) and health (1). None of their routes, client modules, MCP tools or Bruno requests has changed since M1's inventory, the step-4 merge included, so that inventory still describes them. Tables with no API create no new endpoints.

M2/M3 own their resource schemas; this story completes cross-resource consumer agreement instead of recreating those shapes. Preserve provisional labels, current tool capabilities, authored scenarios, and exact existing response/error/normalization behavior.

## Inbound deferrals and decisions

- M1's [source inventory](m1-api-inventory.md), I32–I54, supplies current variants and callers, the eight MCP tools (still eight) and the 26 Bruno requests. M2 and M3 already run 24 of those requests; M4's are the two workflow-template ones. CF7's attachment and label missing-reference outcomes require HTTP/no-write characterization before replacement; preserve resource-specific statuses and defer policy changes until after migration. The code still matches CF7's source reading: `POST /attachments/item/{itemId}` has no item guard, so an absent item ends at the foreign key and the global 500, and label assignment answers a missing item or label with 404.
- Round table Architect #8 and Auditor #4/#7: expand independent registration, shared-field MCP and authored Bruno checks without confusing schema compatibility with business correctness.
- Test Planner: bounded stdio evidence must cover tool listing, existing get/move success and error/result delivery, including a representative raw/malformed argument. HTTP-backed helper tests alone do not prove SDK dispatch.
- CF5/Q6: no runtime MCP argument validation, SDK registration migration, generic snake-case converter, new tools or expanded inputs. Reuse primitive/field contracts only where interfaces mean the same thing; requiredness and exposure can intentionally differ.
- No label consolidation, attachment UI, chat API, auth or polling redesign. No new field is introduced simply to make schemas uniform.
- [M1 story audit](code-quality-audit-m1-foundation.md) #16 (optional): `apiContracts.test.ts` covers both the HTTP contract and `lib/mcpItemTools.ts`. Move the MCP describe to `mcpItemTools.test.ts` when MCP checks expand (Batch 3). OQ7 in [the migration's open questions](../planning/api-contract-migration/open-questions.md) (`urlPart` lets `.` and `..` through) stays preserved with CF5.
- **From M2 and M3:**
  - **MCP adapter checks** for `create_item`, `update_item` and `add_item_comment`, and M3's `list_workflows` and `get_workflow` (Nathan, 2026-11-19). All five are written inline in `mcp.ts`, with unchanged mappings. Only `get_item` and `move_item` are checked.
  - **The MCP text-result shape,** which `lib/mcpItemTools.ts` and `mcp.ts` each write.
  - **Already checked:** the ten item and project Bruno requests and M3's fourteen run in `brunoRequests.test.ts`'s table, so Batch 4 owes them no disposition. M4's two workflow-template requests become rows there (Batch 2).
  - **M3's pattern, to follow:**
    - **Test transport:** a new contract test or shared helper sends through `server/tests/http.ts::connect` (root `AGENTS.md`).
    - **A new corpus** is added once, to `server/tests/contracts/contractCorpora.ts`, which response conformance and the operation inventory both read. `apiContracts.test.ts`'s `requestSchema` picks a request schema by path, so it learns M4's request names.
    - **The status inventory:** `operationInventory.test.ts` fails on a registered status that no case answers, unless the test names it with its reason. M3 named the 500 backstops on routes that only read or delete.
    - **Fixture state:** M3 added its boards and columns in fixture variants, so no existing snapshot entry changed. M4's resources can do the same. The fixture already has an agent and an item type, and the `item-dependents` variant a notification, a label and an attachment.
    - **The pending list:** `routeDiscovery.test.ts` expects `pendingOperations.json`'s only key to be `M4`. Emptying it removes the key and changes that expectation.
  - **Parsing order:** unlike M2's and M3's creates, no M4 route checks a row before a later field's shape. Label assignment checks `labelId`'s presence before its two lookups. So where a route parses at all, an aggregate parse keeps today's order, as long as it reproduces the joined messages (`name, claudeProjectId, and surface are required`). A request parsed one field at a time still joins `requestEnforcement.test.ts`'s list.
  - **Legacy behavior:** OQ1–OQ20 stay preserved. Check these routes for the classes M2 and M3 found, one probe per class per route (the calibration below), and extend an entry where one shows:
    - required fields read by truthiness (OQ18): agents, attachments, labels;
    - non-string values that reach a 500 or are stored changed (OQ6, OQ12);
    - an edit that keeps an empty value the create refuses or stores as null (OQ15, OQ18): `PUT /agents/{id}` reads `surface` by truthiness, then stores `surface ?? stored`.

    Behavior of a new kind gets its own entry. For one, label assignment's `labelId` has no shape check, which wiki row-references §1 asks for.
- **Carried Watch List item, M4's call (Nathan, 2026-11-20):** the M3 story audit's #9. `server/tests/contracts/compatibilityHarness.ts` holds both the fixture's resource seeding (twelve variants after M3) and the generic capture machinery (database comparison, id normalization, HTTP capture). When M4's resources add fixtures, consider moving fixture construction into its own module, passing its ids and recording state through an explicit interface, and keeping capture and database comparison together.
- Preserve product tests. Technical shape/scenario checks are additions; a fresh generated schema is not an independent expected business outcome.
- **Capture calibration (Nathan, 2026-11-20),** as in M3's Batches 2 and 3. Each batch captures what it changes:
  - each success variant and each distinct refusal once, plus each refusal-order pair that a parse change could flip;
  - extra input forms (`0`, `false`, `""`, a number, an object, an array) only for a field whose check the batch replaces, where a schema and the old check could disagree;
  - one case per response status for a handler the batch registers without changing;
  - at most one probe per open-questions class per route, not one per field.

  Cascades, missing targets and the no-write checks stay as before.

## Work, in batches

### Batch 1 — Agents, attachments and item types

Characterize current create/edit/list/delete and nested attachment forms, reference ordering, null/omission, defaults/normalization, status codes, errors and dependent effects. Add resource schemas/operation associations and derive the corresponding client transport declarations. Preserve raw paths and arbitrary string IDs, including nested `itemId` paths; operation metadata must not assume every parameter is named `id`.

**Path parameters.** M4's nested paths are the first not named `id`:
- `/attachments/item/{itemId}`, `/labels/item/{itemId}` and `/labels/item/{itemId}/{labelId}`, named as route discovery names them;
- `schemas/contract/types.ts::idPathParameter` describes `id` only, so these need parameters of their own;
- `scopeOf` (`compatibilityHarness.ts`) writes every id segment as `{id}`, and the registration check and the operation inventory look its result up exactly, so a nested path fails both until `scopeOf` learns these names. Teach it from the discovered routes or the paths themselves, not from the document it checks (M1 audit #27).

Use shared reference/error vocabulary where accurate. Keep type-name/ID resolution in existing MCP create behavior; it is domain adaptation, not automatic casing. Check real response variants and refusal/no-write outcomes.

**Gate:** assigned batch operations, request/document acceptance, status/response associations and the shared gate pass.

### Batch 2 — Labels, notifications, templates and health

Migrate existing label CRUD/item association, notification list/read/read-all, read-only template list/detail and health. Preserve empty collection/absent-body behavior, idempotency/refusal details, numeric flags and JSON shape. Templates remain read-only; chat schema tables remain without APIs. Test-helper routes remain explicitly excluded from the document. Add the two workflow-template Bruno requests (`bruno/workflow-templates/`) as rows in `brunoRequests.test.ts`.

Finish corresponding client transport aliases. Keep deliberate UI models distinct from wire rows. Remove now-redundant manual transport declarations where all relevant consumers are migrated, but do not delete `types.ts` view/domain types wholesale or require optional UI fields as cleanup.

**Gate:** all assigned operations accounted for; no changed label semantics, polling, tool capabilities or template behavior; shared gate passes.

### Batch 3 — Existing MCP schema/transport agreement

Inventory the actual advertised tools after integration; do not assume an old tool count. Map curated snake_case arguments to their existing REST path/query/body fields. Derive common value kinds where useful and test agreement, explicitly documenting differences in requiredness, nullability and exposed fields. A field-specific REST change must flag the adapter for review; common ID reuse alone is not a complete agreement check.

This batch takes the five inline adapter checks and the text-result shape from M2 and M3 (Inbound deferrals). Move the MCP checks out of `apiContracts.test.ts` as they grow (M1 audit #16).

Retain exact advertised schemas, names, descriptions, URL escaping, mapping/defaults, result text and errors unless a documented internal refactor proves identical output. Use explicit adapters for domain transformations such as type lookup. Do not let schema reuse begin rejecting inputs the dispatcher previously forwarded.

Add a bounded real stdio harness using isolated test data and an isolated backend or test-only seam. Preserve production API address defaults and avoid the user's development database/server. Exercise listing and existing `get_item`/`move_item` success, missing-target/error delivery and a raw-argument edge; add other transport cases only where mapping complexity warrants them. Keep protocol results and business assertions distinct.

**Gate:** existing tool interface snapshots and raw forwarding remain equal, shared-field disagreements fail usefully, bounded stdio checks and the shared gate pass. Known advertisement/runtime differences remain explicit, not “fixed.”

### Batch 4 — Bruno and remaining declaration audit

Once Batch 2's rows are in, all 26 authored requests run as written in `brunoRequests.test.ts`, each validated against its operation. Confirm that inventory: every request associated with its operation, no variable left unresolved, and none regenerated, coerced or stripped of its variables to fit. If a request is intended to be invalid or can't be resolved reproducibly, record the limitation, the manual check and its owner rather than skipping it or claiming coverage.

Retain authored assertions and scenario intent. Known CF1 prose/behavior disagreement remains a named post-migration correction, not a reason to tighten the handler or rewrite a business rule. Finish transport declaration/vocabulary accounting across client APIs and MCP, then hand M5 the independent inventory, all explicit exceptions and remaining authored-review responsibilities.

**Gate:** useful Bruno/MCP drift faults are demonstrated, generated files are fresh, no existing assertion is weakened and all shared gates/audit/handoffs pass.

## Code map

| Area | Change |
|---|---|
| `server/src/routes/agents.ts`, `attachments.ts`, `labels.ts`, `itemTypes.ts`, `notifications.ts`, `workflowTemplates.ts`; health in `server/src/index.ts` | Technical contracts and actual status associations; no new surface |
| New `schemas/` and `schemas/contract/` modules for those resources; `schemas/contract/types.ts` (path parameters other than `id`) | Requests, responses and per-status associations |
| `client/src/api/agents.ts`, `attachments.ts`, `labels.ts`, `itemTypes.ts`, `notifications.ts`, `workflowTemplates.ts`, `transportTypes.ts`, generated declarations | Complete transport derivation with explicit UI boundaries |
| `server/src/mcp.ts`, `lib/mcpTools.ts` (replaced `lib/mcpItemTools.ts` in Batch 3) and a test-only stdio harness | Derived common shapes, preserved low-level dispatch and bounded stdio evidence |
| `server/tests/contracts/`: new corpora and snapshots, `contractCorpora.ts`, `scopeOf` in `compatibilityHarness.ts`, `brunoRequests.test.ts`, `requestEnforcement.test.ts`, `operationInventory.test.ts`, `pendingOperations.json` and `routeDiscovery.test.ts` | Captures before each handler changes; real response, refusal/no-write and explicit scenario coverage/dispositions |
| `bruno/workflow-templates/` (2 requests) | Rows in the Bruno table; no collection codegen |

## Acceptance

- Every assigned non-test operation is migrated; remaining resources preserve existing effects, defaults and responses. No schema-only feature gains an API.
- Client transport contracts are derived where meanings match; remaining view-model/domain declarations have explicit owners and rationale.
- Existing MCP advertisements, raw mapping and result/error delivery are preserved, common value-kind drift is detected, and bounded stdio evidence exists.
- Bruno remains authored; automated checks or named manual dispositions account for its relevant bodies/operations without claiming collection-wide business proof.
- All shared gates and normal audit/Reconciler handoffs pass; known behavioral findings remain routed after migration.

## Open questions and handoff

**End-of-story audit (2026-11-20):** [report](code-quality-audit-api-contract-migration-m4.md), range `api-contract-migration-m3-audited..0663b132` (six commits, including M3's audit fixes and close handoffs). Four Fix Now comment corrections remain: the fixture's route-reachability claim (#1), its clock postcondition (#2), the path-normalization header (#3), and the corpus export description (#4). Keep implementation, fixture state and assertions unchanged. The corpus-runner consolidation and MCP test split are optional. No new runtime regression was confirmed; the audit remains open for the required dispositions.

**The migration's open questions, audit addition:** OQ24 records the pre-existing MCP type name/ID ambiguity: an earlier name match can shadow another row's exact ID. The same search existed before extraction. Preserve it through M5 and decide it in post-migration triage with CF5; no immediate PO ruling, correction or new behavioral variant is requested.

**QA Engineer / Test Reviewer, audit handoff:** the null repo-path/notes captures (`agentCases.ts:108–109`) and null-color “clearing” capture (`itemTypeCases.ts:89`) start from null. Review those claims; they do not demonstrate clearing a populated field. The “surface alone” capture (`agentCases.ts:107`) sends the existing surface. These are observations, not requests for additional variants; follow MVP deferrals if a review proposes one.

**Reconciler, audit handoff:** confirm M4's no-catalog-change account over the actual range, including the MCP suite extraction. New corpora and MCP suites claim no catalog coverage. No M4 coverage review was present when the audit ran.

**M5, audit handoff:** its Inbound deferrals now names the detailed inventory/exceptions from [M4's progress](m4-progress.md), the remaining view-model review, and Nathan's Bruno manual setup limitation. The current scans cover 54 operations, 49 client calls, 26 Bruno requests and eight MCP tools. Registration completeness does not replace M5's independent acceptance review.

**Coder/Architect, in Batch 3/4:** choose the smallest isolated stdio seam and useful variable-resolution/check mechanism. Escalate only a concrete compatibility or scope issue. No Q5/Q6 product ruling is needed to preserve current behavior.

**PO/Test Planner:** use existing rules where present; do not invent wiki business cases solely for type-generation or transport plumbing. Reconciler verifies any claimed case coverage. No Planned product passage is built here.

**The migration's open questions:** current behavior M4 finds that looks wrong extends the entry of its class or gets a new one (the list's "Adding an entry"), and the batch's capture pins it. M4 doesn't fix it.

**M5:** receive the full inventory and response/consumer matrix, command/install instructions, generated/reference boundaries, manual scenario dispositions, and all known deferred findings. Normal story closeout applies.

## Amendments

- **2026-10-30:** Drafted after consensus on the foundation and Nathan's instruction to defer optional behavior decisions until migration is regression-free. No tool/collection changes are authorized by drafting this plan.
- **2026-10-30:** Received M1 Batch 1's current-base resource/consumer inventory and CF7 characterization handoff. No operation or consumer has changed in this planning update.
- **2026-11-19:** M2 closed, and its leftovers are in the Inbound deferrals: the item tools' MCP adapter checks and the shared text-result shape. Its ten Bruno requests are already checked. Nathan also ruled that M3's two workflow tools get their adapter checks here, with the item tools'.
- **2026-11-20:** Nathan ruled that M4's captures follow M3's calibration (Inbound deferrals). It held M3 Batch 2 to 67 cases, against Batch 1's 110. The M3 audit's #9 (splitting the compatibility harness) is carried here as M4's call.
- **2026-11-20:** M3 closed. Its leftovers are in the Inbound deferrals: its Bruno requests already checked, and its pattern (the test transport, the shared corpus list, the status inventory, fixture variants and the pending list's last key).
- **2026-11-20:** Swept against the merged code and M1–M3's close before Batch 1. Scope, decisions and batches stand. M4's routes, client modules, MCP tools and Bruno requests are unchanged since M1's inventory. Updated:
  - the header and goal, which still expected Epic 3.5's merge;
  - CF7, checked against the code;
  - the parsing order these routes need, and the OQ classes to check;
  - Batch 1's path parameters, with `scopeOf`, which needs teaching M4's nested names;
  - the two template Bruno rows, now in Batch 2;
  - Batch 3, which takes M2's and M3's five MCP adapter checks;
  - Batch 4, whose Bruno work shrank to confirming the inventory, since M2 and M3 run 24 of the 26 requests;
  - the code map's files.
- **2026-11-20:** Batch 1 done. The eleven agent, attachment and item type operations are registered from a 105-case capture taken before `POST /agents` and the two edits changed, and the pending list is down to Batch 2's twelve. `scopeOf` now names the nested paths' ids (`{itemId}`, and `{labelId}` for Batch 2), checked against the mounted routes. The capture extended OQ6, OQ12, OQ16 and OQ18 to these routes and added OQ21 (the test reset leaves item types behind). The client takes item types through `OkBody`, and the agent and attachment rows stay hand-written, since the UI's surface and type are narrower than the wire's. Record: [m4-progress.md](m4-progress.md).
- **2026-11-20:** Batch 2 done. The twelve label, notification, workflow template and health operations are registered from a 46-case capture, which empties the pending list: all 54 operations are registered and the file is `{}`. No route changed, since none of them parses a typed field. The two workflow-template Bruno requests are rows in the table, so all 26 authored requests run. The capture added OQ22 (a label assignment doesn't shape-check `labelId`) and extended OQ6, OQ12, OQ16 and OQ18 to the label routes. The fixture now pins the templates' creation times, which the migration seeds with the real time at every reset. Record: [m4-progress.md](m4-progress.md).
- **2026-11-20:** Batch 3 done. The eight MCP tools are captured over their real stdio transport (the advertised list and 34 calls, success and error delivery and raw arguments) against the unchanged `mcp.ts`, through a test-only preload that sends the production API address to a test backend and refuses every other address, so `mcp.ts` itself is untouched. The adapters then moved into `lib/mcpTools.ts` (replacing `mcpItemTools.ts`) with the same output, and the five inline adapter checks and the shared text-result shape are in `mcpTools.test.ts`, which also checks each argument against its REST field and names the requiredness, nullability and exposure differences. The MCP checks left `apiContracts.test.ts`. It added OQ23 (the advertisements' missing nulls). The harness split is not taken here. Record: [m4-progress.md](m4-progress.md).
- **2026-11-20:** Batch 4 done. The 26 authored Bruno requests are confirmed against the files on disk, each tied to its operation, status, body and request schema, with every variable supplied and used and drift shown to fail; four variables (`anchorId`, `parentItemId`, `prevProjectId`, `nextProjectId`) are declared in no environment, so three requests need them set by hand, which is the collection author's to close. A new independent scan of the client's 49 API calls ties each to its operation and declared answer, with five listed hand-typed exceptions and five operations no client call reaches; it found `fetchWorkflows` undeclared, now `OkBody<'listWorkflows'>`. The compatibility harness is split (the carried Watch List item): `compatibilityFixture.ts` builds the fixture, and the harness captures. No handler or schema changed. The handoff to M5 is in the record. Record: [m4-progress.md](m4-progress.md).
- **2026-11-20:** The Architect took the batches' handoffs while the audit ran. The code map names `lib/mcpTools.ts`. Root `AGENTS.md`'s MCP line names it beside `mcp.ts`, and the follow-ups story's CF5 and CF7 evidence names M4's captures. `GET /api/workflows`' unprovoked 400 stays registered, by the M3 ruling. The Bruno environment's four undeclared variables are Nathan's.
- **2026-11-20:** M4 closed at Nathan's sign-off. The audit's four Fix Now comment corrections are in `07e9da40`, and its optional #5 and #6 were not taken (Nathan). The Architect applied the handoffs held while the audit ran:
  - the roadmap's D6 note reads "through M4";
  - the record's M5 handoff names the M3 ruling that keeps `GET /api/workflows`' 400;
  - root `AGENTS.md`'s pending-list bullet says a new route lands registered;
  - the follow-ups story's CF5 row names OQ24.

  The Reconciler account holds: no test line carrying a case ID was added or removed in `api-contract-migration-m3-audited..07e9da40`, no test outside `server/tests/contracts/` changed, and no catalog line points at a contract test, so the MCP suite's move needs no write. The QA Engineer found no mapping work. The audit's notes on three case names (`agentCases.ts:107–109`, `itemTypeCases.ts:89`) were not taken: each case's snapshot shows the values stored, the cases claim no catalog coverage, and a rename rewrites their snapshot keys. Nathan left the Bruno environment's four undeclared variables for now. M5's plan was swept against M4's close.
