# API Contract M3 — Workflows, Workphases, Boards and Columns

**Type:** tech-debt story · **Written:** 2026-10-30 by the Architect · **Status:** closed at Nathan's sign-off, 2026-11-20 (`api-contract-migration-m3-audited`) ([progress](m3-progress.md)) · **Depends on:** M2, closed (`api-contract-migration-m2-audited`), after M1 and the merge of `main` into the branch (README, step 4)

## Goal and scope

Migrate this resource group's remaining requests, responses and client transport consumers without changing workflow/board behavior. The [roadmap decisions and shared gate](../planning/api-contract-migration/README.md) apply. The group has 18 operations. `GET /api/workflows` is registered already, from the pilot, and the other 17 are the `M3` list in `server/tests/contracts/pendingOperations.json`. `main` is merged in (README, step 4), so each batch characterizes the integrated code.

Scope: workflows collection/detail/create/edit/delete; workphase create/edit/reorder/delete; board collection/detail/create/edit/delete; column create/edit/reorder/delete. Preserve any already migrated operation as a regression control.

Rule/catalog areas: [boards, columns and Unsorted](../wiki/boards-columns-unsorted/), [project workflow inheritance](../wiki/project-tree/), [item positioning](../wiki/item-positioning/), [item attachment](../wiki/item-attachment/), [row references](../wiki/row-references/), and [hierarchy placement](../wiki/hierarchy-placement/) §6 for the board's `itemDepthCap`. The PO/Test Planner select affected existing cases; no new rule, case ID or ownership redesign is invented here.

## Inbound deferrals and decisions

- **M1's [source inventory](m1-api-inventory.md),** I14–I31, supplies variants and callers, but it predates the step-4 merge. The merge added a 400 for a reference that isn't a string (wiki row-references §1) to `POST /workphases` and `POST /boards` (`workflowId`) and to `POST /columns` (`boardId`, `startWorkphaseId`, `endWorkphaseId`). It also rewrote `POST /workflows`' reference checks through the shared helper, with unchanged messages. Capture those 400s, the 409 conflicts, reorder `missingIds`, enriched range errors and workphase deletion's 200 report/204 alternative before replacement. CF7's board/column missing-reference statuses remain unchanged; this story records actual HTTP outcomes and no-write effects for the post-migration ruling.
- **M2's pattern, to follow:**
  - **Where things go:** a resource's schemas and operations go in `schemas/contract/<resource>.ts`; `workflows.ts` exists, with the pilot's `GET`. Each handler's corpus is captured before that handler changes, in its own case module and snapshot, like `itemWriteCases.ts`.
  - **What to reuse, by reference:** a workflow detail's items have `ItemChild`'s shape (`Item` plus `depth`), and a board's sub-row and Unsorted items have `Item`'s, which carries `positionScope` (`schemas/items.ts`). `Workflow` already serves `ProjectDetail`. `ReindexedPosition` and the error envelope are in `schemas/common.ts`, with the status associations in `schemas/contract/{items,projects}.ts` as the model. Don't copy decorated item rows into each collection.
  - **Parsing order:** where a route checks a row before a later field's shape, parse one field at a time (`schemas/common.ts::parseField`, `parseReferenceField`) at the stage each 400 comes today. `POST /workflows` checks the project's row and its 409 before `templateId`'s and `sourceWorkflowId`'s shapes, so an aggregate parse would reorder its refusals, as it would have M2's. Such a request joins `requestEnforcement.test.ts`'s list (root `AGENTS.md`). A reference's shape message stays `domain/references.ts::referenceShapeError`'s, through `parseReferenceField` or `firstFieldError`.
  - **What a new corpus joins:** `apiContracts.test.ts` names each case module in three loops: request agreement, response conformance, and the registration tripwire, whose `scope.size` (14 after M2) rises with each path M3's corpus reaches. Its `requestSchema` picks a request schema by path, so it learns the new resources' names. Each authored Bruno request gets a row in the Bruno table, with its variables from the fixture's ids. `scopeOf` and the Bruno runner need no edit. Remove each operation from `pendingOperations.json` as its contract lands, and the `M3` key when it's empty.
  - **The client side:** derived request aliases live in `client/src/api/transportTypes.ts`. A narrower alias is recorded as a relaxation and checked assignable to its wire request in `generationBoundary.test.ts`.
  - **Legacy behavior:** OQ1–OQ20 in [the migration's open questions](../planning/api-contract-migration/open-questions.md) stay preserved; M3 added OQ18–OQ20. Check these routes for the classes M2 found, and where one shows, extend its entry, as M2 Batch 3 did for projects:
    - flag truthiness (OQ1): `triggersNotification`, `isTerminal`, `showAttachedChildren`;
    - non-string values that reach a 500 or are stored changed (OQ6, OQ12);
    - an empty value an edit keeps where a create stores null (OQ15): a column's `name`, a workflow's `description`;
    - an array body as an empty edit (OQ16);
    - padding stored (OQ17).

    Behavior of a new kind gets its own entry. For one, the workflow, workphase and board edits store `name ?? stored`, so an edit looks to keep an empty name that the create refuses. OQ7 (`get_workflow` with a `.` id) stays preserved in the MCP adapter.
- **Carried Watch List items:**
  - **M3's call:** [the merge audit](code-quality-audit-epic-3-5-merge.md)'s #3. `routes/workflows.ts::addDepths` could move into the hierarchy library if it grows or gains a second caller. Keep its row-set boundary; the database depth lookup isn't equivalent.
  - **Taken (Nathan, 2026-11-19):** [M2's audit](code-quality-audit-api-contract-migration-m2.md) #4's Bruno half. `apiContracts.test.ts` holds conformance, artifact freshness, the Bruno scenarios and the MCP checks, and M3's 14 Bruno rows are the first growth since the audit. Batch 1 moves the Bruno table and its runner into their own test module before adding a row. The rest of #4 isn't taken here: moving freshness beside the generation checks, and the MCP extraction, which M4 already holds.
- Round table Coder #3 / Auditor #4: metadata must associate real methods, status codes and schema variants correctly. In particular, the current workphase edit can return `400 { error, conflictingColumnId }`; do not force it into the strict generic error envelope or discard the additional field.
- Raw `projectId`/`workflowId` query values are represented before their existing truthiness and `String()` handling, as `schemas/workflows.ts::workflowQuerySchema` does for `GET /workflows`. `GET /boards` has no query guard today, so its schema adds no refusal. Do not introduce coercion/defaults or UUID requirements as a convenience.
- Retain current board/workflow ownership and API payloads while adding no new dependency on that ownership beyond what a project-based future design needs. URL routing, project-owned boards, terminal-flag redesign (Epic 4's G5) and depth-cap delivery symmetry are out of scope.
- Whether a workphase write discloses its reindex is a question in Epic 4's Story 3 Inbound ([its roadmap](../planning/epic-4-stories/epic-4-roadmap.md)). Epic 4's G5 retires the terminal flag, and its Story 1 removes the backfill with it. M3 captures the backfill's current response and effects; that resolves neither question and adds no response field.

## Work, in batches

### Batch 1 — Workflow contracts

Capture existing query/list behavior, decorated detail, create-from-template/copy/custom variants, edit/delete errors and database effects. Preserve inherited visibility, project attachment/ownership constraints, stored versus derived fields, workphase/item ordering, cascades and all actual failure precedence.

Add schemas and operation/status associations for remaining routes; keep GET workflows as the raw-query regression control. Compose detail rows from shared schemas. Migrate selected client functions and existing `list_workflows`/`get_workflow` advertisement/adapter references where compatible; preserve exact advertised inputs, URL mapping and error/result delivery. Both tools are written inline in `mcp.ts`, like the item tools whose adapter checks M2 left to M4. Their adapter checks join that item in M4's Inbound (Nathan, 2026-11-19), so M3 builds none.

Before adding the first workflow Bruno row, move the Bruno table and its runner out of `apiContracts.test.ts` into their own test module (M2's audit #4, above). Share the existing response assertion rather than copying it, and keep the ten item and project rows as they are. Then add the three workflow requests.

**Gate:** request/runtime/document agreement, real detail/create/write/error/bodyless response checks and the shared gate pass. Record any deferred MCP/stdio or Bruno coverage with M4.

### Batch 2 — Workphase contracts

**First, the test transport (Nathan, 2026-11-19).** Do this before any new capture.
- **The problem:** supertest starts a temporary server and opens a new connection for every request, and Windows holds each closed connection's port for about two minutes. A cooled-down `npm run test:server` after Batch 1 reserved 16,199 of the 16,384 dynamic ports at its peak and left 14,319 still held. So a run started soon after another fails in bulk with `connect EADDRINUSE`, and Batch 2's captures would likely push even a cooled-down run over the limit. That breaks M1's acceptance: HTTP tests stable without waiting out port exhaustion.
- **The fix:** make requests reuse connections. M1's plan named the option: a persistent listening server and a keep-alive agent. Measure where the ports go first. If the contract tests account for most of them, the change can stay in `server/tests/contracts/` and its fixture helpers.
- **The limits:** keep fixture resets, database isolation and every assertion as they are. No fixed sleep, no dropped cases, and no Playwright or external spec change. A change confined to how a shared helper sends requests changes nothing a test asserts; the batch record says which files it touched.
- **Evidence:** the same peak measurement before and after (TIME_WAIT counts from `netstat -an`, sampled through a cooled-down `npm run test:server`), and two back-to-back runs that both pass.

Capture name/flag updates, omitted fields, current boolean normalization, reorder collection forms and deletion effects. Represent what the existing handler accepts on the wire; a schema that merely accepts booleans is insufficient if the current handler also normalizes other inputs. Preserve column conflict checks, enriched error payloads, completion/notification/backfill behavior and transaction/no-write guarantees.

**Capture calibration (Nathan, 2026-11-19).** Batch 1 captured every field's full set of input forms. From here, capture to what the batch changes:
- each success variant and each distinct refusal once, plus each refusal-order pair that a parse change could flip;
- extra input forms (`0`, `false`, `""`, a number, an object, an array) only for a field whose check this batch replaces, where a schema and the old check could disagree;
- one case per response status for a handler this batch registers without changing;
- at most one probe per open-questions class per route, not one per field.

Cascades, missing targets and the no-write checks stay as before.

Move structural validation without duplicating range or item rules. Add exact per-status schemas and response assertions, including conflicting-column errors. Derive corresponding client transport types. Do not “repair” disclosure or terminal semantics while adopting schemas.

**Gate:** the transport's before/after peak and two back-to-back passing runs; representative normalization and multi-fault cases, enriched error association, database effects and the shared gate pass.

### Batch 3 — Board and column contracts

Capture board query/detail/write/delete and column create/edit/reorder/delete. Cover derived column display names, resolved subrows, empty/contiguous ranges, broken-column variants, Unsorted buckets/reasons, depth-cap fields, item decoration and response-array ordering. Keep API board membership independent of item storage as it is today. Capture to Batch 2's calibration.

The compatibility fixture names no board or column yet. Its workflows are created without a template, so each default board starts with no columns and every fixture workphase is Unsorted. Every capture diffs the whole database, so columns added to the ordinary fixture would change existing delete snapshots. A fixture variant keeps every existing snapshot entry unchanged, as M2 Batch 1's fixture additions did.

Preserve unknown fields, reference validation order, overlap/terminal-range refusals, reorder effects and deletion cascades. Consume generated transport types in the corresponding client functions without changing board interaction code. Read the drag directory's instructions if any consumer change actually requires entering that directory; prefer type-only API boundary changes.

**Gate:** independent range/inheritance/Unsorted assertions plus operation/status schema checks and the shared gate pass. Shape-valid collections alone do not establish correct board contents or order.

### Batch 4 — Shared component and inventory review

Account for all assigned operations, statuses, errors and query parameters. Tie query-schema keys to operation metadata. Check shared request/response component contexts; apply roadmap D6 if different input/output shapes require custom management (`conversionEdges.test.ts` fails when a shared component's forms differ, which is D6's cue). Confirm decorated item fields still compose from the authoritative schemas and that UI optionality has not tightened incidentally.

Resolve new regressions, route pre-existing disagreements to receiving work, complete normal audit/Reconciler handoffs, and restore any temporary conversion probes before reporting the retained gate results.

## Code map

| Area | Change |
|---|---|
| `server/src/routes/workflows.ts`, `workphases.ts`, `boards.ts`, `columns.ts` | Parsing at each refusal's current stage, typed values passed to the existing helpers, legacy error ordering kept |
| `server/src/schemas/workflows.ts`, `schemas/contract/workflows.ts`, and new contract modules for workphases, boards and columns | Requests, responses and real per-status associations, including the enriched 400s, the reorder 404 and the workphase delete's 200/204 |
| `server/src/lib/columnRanges.ts`, `reorder.ts`, `workflowCascade.ts`, `boardCascade.ts`, `defaultBoard.ts`, `workflowItems.ts`, `workphaseOrder.ts`, `workflowWorkphases.ts`, `itemPositionScope.ts` | Reuse existing domain enforcement and transaction behavior; no inline clones |
| `client/src/api/workflows.ts`, `workphases.ts`, `boards.ts`, `columns.ts`, `transportTypes.ts`, generated declarations | Shared transport types; `types.ts`'s view models and UI optionality stay explicit, with no ownership redesign |
| `server/tests/contracts/`: new case modules and snapshots, `apiContracts.test.ts`'s lists, the Bruno table's own module, `requestEnforcement.test.ts`, the fixture in `compatibilityHarness.ts`, `pendingOperations.json`; the test transport (Batch 2) | Captures before each handler changes; normalized wire examples, enriched errors, decorated variants and business-effect controls; requests that reuse connections |
| `bruno/workflows/`, `workphases/`, `boards/`, `columns/` (14 requests); `list_workflows` and `get_workflow` in `server/src/mcp.ts` | Bruno rows checked against the contract; the MCP tools' advertised inputs and mapping preserved, with their adapter checks left to M4 |

## Acceptance

- All assigned group operations and actual status variants are registered and exercised with correct schemas; GET workflows remains compatible.
- Workflow inheritance, ordering, board/column ranges, broken/Unsorted behavior, cascade effects and current flag normalization are unchanged.
- Rich error payloads and bodyless statuses are preserved. Raw query representations agree with runtime behavior and operation metadata.
- Shared item/vocabulary schemas are referenced, generation remains database-free, and client optionality/view policy remains explicit.
- No project-owned board, URL-routing, dual-position or depth-cap unification work is introduced. Shared gates, roadmap D6 checkpoint and normal audit/handoffs pass.

## Open questions and handoff

**End-of-story audit (2026-11-20):** [report](code-quality-audit-api-contract-migration-m3.md), range `api-contract-migration-m2-audited..124f40dc` (six commits, including M2's audit corrections and close handoffs). The review found no new application correctness or security defect. Its six Fix Now drift corrections are fixed in `a4e52499`: workflow corpus titles and keys (#1), workphase comments (#2), a board ordering comment (#3), a board collection title and key (#4), the column validation-order header (#5) and setup comments (#6). Requests, snapshot payloads, assertions and runtime behavior are unchanged. Of the optional findings, Nathan took #7 (one corpus list, `contractCorpora.ts`, in the same commit), left #8, and carried #9 to M4 as M4's call. The audit is closed.

**QA Engineer / Test Reviewer, audit handoff:** `workflowCases.ts:249` calls a null-description update “clears it”, although the fixture starts at null and the snapshot changes only `updatedAt`. Review the claim, as with M2's analogous metadata correction. This is an observation, not a request for a new behavioral variant; apply MVP deferrals if the review proposes one. **Done by the Coder, with #1 (Nathan's routing):** the case is now "a null description is stored as null", with its snapshot key renamed to match.

**Reconciler, audit handoff:** confirm M3's no-catalog-change account over the actual range. The four new corpora and `boardContents.test.ts` claim no catalog coverage. Audit #1 and #4 ask only for non-ID titles and snapshot keys to be renamed, keeping payloads unchanged. No M3 coverage review was present when the audit ran. **Confirmed at close:** the QA Engineer found no mapping change needed. Across `api-contract-migration-m2-audited..a4e52499`, no changed test line carries a case ID. The only test files changed outside `server/tests/contracts/` are `fixtures.ts`, `http.ts` and `setup.ts`, for the transport. So no Reconciler write is owed.

**Architect, audit reconciliation:** the recorded workflow-list 400 ruling below and README's D6 update are received. `addDepths` still has one caller and its row-set boundary; the carried optional extraction threshold is unmet. The Bruno extraction and all 14 M3 authored requests are complete; the five inline MCP adapter checks and optional MCP suite extraction remain named in M4's Inbound deferrals. **Applied at close:**
- root `AGENTS.md`: `domain/columns.ts` beside `positioning.ts`, and a bullet on `server/tests/http.ts::connect`;
- the README: M3 closed;
- M4's Inbound deferrals: M3's leftovers and pattern, with the calibration and #9;
- `.claude/guides/testing-strategy.md` (Nathan approved, during Batch 3): a row for the contract tests, and the fixtures' transport.

**Coder/Architect:** select compatible representations for existing normalization when its wire domain is broader than its stored value. M2's precedent is `z.unknown()` with a `.describe()` of what the route does, as `itemCreateSchema`'s `title` and `isAttached` are. Preserve and probe the input/output distinction; do not choose new product semantics. A concrete unrepresentable constraint triggers an explicit comparison, not silent widening.

**`GET /workflows`' registered 400 (Architect ruling, 2026-11-20): kept.** The route parses its query with `workflowQuerySchema` and sends a 400 when that fails. Express's query parser gives only strings and arrays, which the schema accepts, so no request reaches it today. The contract registers each status a route's code can send, as it does the fourteen backstop 500s that no input provokes. `operationInventory.test.ts` names all fifteen with their reasons. Dropping the 400 would leave that guard able to send an unregistered status if the query parser ever changed.

**PO/Test Planner/Reconciler:** no Planned passages are built. Identify and verify relevant range/inheritance/refusal cases by actual assertions. Capture a known disagreement without changing the rule or crediting a schema test with unrelated business effects.

**The migration's open questions:** current behavior M3 finds that looks wrong extends the entry of its class or gets a new one (the list's "Adding an entry"), and the batch's capture pins it. M3 doesn't fix it.

**M4/M5:** receive complete resource associations, normalization exceptions, shared response component inventory and scenario dispositions. Remaining product decisions stay with the post-migration/positioning plans. Normal story closeout applies.

## Amendments

- **2026-10-30:** Drafted under the adopted native foundation and deferred-behavior policy. Operation counts are pre-integration planning inputs, not publication evidence.
- **2026-10-30:** Received M1 Batch 1's current-base status/response inventory and CF7 characterization handoff. No operation has been migrated by this planning update.
- **2026-11-19:** Swept against the merged code and M2's close before Batch 1. Scope, decisions and batches stand. Added:
  - what the step-4 merge changed in these routes;
  - M2's shapes by name;
  - the one-field-at-a-time parsing that `POST /workflows` needs;
  - the OQ classes to check;
  - the fixture's missing board and column;
  - two carried Watch List items;
  - the code map's files.

  Corrected the M2-pattern note written at M2's close. `scopeOf` and the Bruno runner need no edit, but each new corpus and Bruno request does join `apiContracts.test.ts`'s lists. The workphase reindex-disclosure question moved from the positioning story to Epic 4's Story 3 on 2026-11-12, and this plan now points there.
- **2026-11-19:** Nathan ruled on the sweep's two recommendations. `list_workflows` and `get_workflow` get their adapter checks in M4, with the item tools'. Batch 1 moves the Bruno scenarios into their own test module before adding M3's first row (M2's audit #4, its Bruno half).
- **2026-11-19:** Batch 1 done. The four remaining workflow operations are registered (detail, create, edit, delete) from a 110-case capture taken before `POST /workflows` changed, the Bruno table is its own test module with the three workflow requests added, and `list_workflows` and `get_workflow` are untouched, with their adapter checks left to M4. The capture added OQ18 (a workflow's name is checked by truthiness) and extended OQ6, OQ12, OQ15, OQ16 and OQ17 to the workflow routes. Record: [m3-progress.md](m3-progress.md).
- **2026-11-19:** Nathan added two steps to Batch 2, after a measured cooled-down server run used 99% of Windows' dynamic ports. First, a test transport that reuses connections, before any new capture. Second, a capture calibration, which Batch 3 follows too: Batch 1's 110 cases covered every field's full set of input forms, more than its change needed.
- **2026-11-20:** Batch 2 done. The test transport is fixed first: the contract suites held about 16,000 of the 16,183 ports a run peaked at, and now send through a persistent server and one keep-alive agent (peak 852 for 997 tests, two back-to-back runs passing). The four workphase operations are registered, with the conflicting-column 400, the reorder 404's `missingIds` and the delete's 200 report or bodyless 204 each as their own schema, from a 67-case capture taken before `POST /workphases` changed. It added OQ19 (what a reorder may contain) and extended OQ1, OQ6, OQ12, OQ16 and OQ18 to the workphase routes. Record: [m3-progress.md](m3-progress.md).
- **2026-11-20:** Batch 3 done. The nine board and column operations are registered, which empties the M3 pending list (23 operations remain, all M4's). The 111-case capture was taken before `POST /boards` and `POST /columns` changed, on two fixture variants that leave the ordinary fixture and every existing snapshot as they were, and `boardContents.test.ts` asserts what a board shows from what the fixture put where, independently of the responses. All 14 of M3's Bruno requests run in the table. The capture added OQ20 (a column edit's unchecked range ends) and extended OQ1, OQ6, OQ12, OQ15, OQ16, OQ18 and OQ19 to the board and column routes. Record: [m3-progress.md](m3-progress.md).
- **2026-11-20:** Batch 4 done. The inventory review changed no route or schema. Every registered status is now answered by a corpus case or named with its reason (89 of the 104 registered statuses are answered; 14 are 500 backstops on reads and deletes, and one is `GET /workflows`' 400, which no request provokes: the pilot registered it, and it is the Architect's to drop or keep). Every query-bearing operation is held to its schema's keys, the decorated item rows are checked to be the item resource's own schemas by reference, and roadmap D6 has not triggered (`Id` is the one component read both ways). Record: [m3-progress.md](m3-progress.md).
- **2026-11-20:** M3 closed at Nathan's sign-off. The audit's six Fix Now corrections, its optional #7 and the QA title note are in `a4e52499`. The Architect applied the close handoffs (Open questions and handoff) and confirmed the Reconciler account. The audit's tag, `api-contract-migration-m3-audited`, belongs on `1130336c`, the audit's own commit.
