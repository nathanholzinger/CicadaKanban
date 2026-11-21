# M5 Progress and Retained Evidence

**Status:** complete; M5 closed 2026-11-20 at Nathan's sign-off, with a clean audit. The final-integration checklist's open steps moved to the migration README's step 5, where the merge and its checks are recorded · **Plan:** [m5-completeness-and-closeout.md](m5-completeness-and-closeout.md) · **Written:** 2026-11-20 by the Architect

## Baseline

Batch 1 ran on `c5961db9` (`api-contract-migration`, "m4 close") with a clean tree. Tree id at the start: `2ae25168660ef40cb12e9b987365266e1be87594` (HEAD's tree); at the end: `1b6b8e42866b451a1f5dd6668b019a69ccf4256f` (taken before this line was filled in).

## Batch 1 — Independent coverage and conversion audit

The Architect ran this batch, since its job is to review M1–M4's checks from outside them. It changed one registration, added one capture, aliased two client types and corrected one test comment. No handler, route or runtime behavior changed.

### The independent inventory

**Method.** A scan written for this batch read the route files as text, not the running app, the contract registry or `routeDiscovery.ts`. It took each mount prefix from `server/src/index.ts`, and each handler's method and path from its router. It listed every status a handler can send: its own `res.status(...)` and `res.json(...)`, `getByIdOrNotFound`'s 404, `refuse` and `parseRequest`'s 400, `respondWithItem`'s status argument, and the statuses `validateReorder` (400, 404) and `validateColumnRange` (400) return for `res.status(validation.status)`. It compared all of that with `server/contracts/openapi.json`. The scan isn't kept: it found no difference a kept check would need to watch for, and `routeDiscovery.test.ts` already discovers the mounted routes mechanically.

**What it found:**
- **Operations.** 54 in the source and 54 in the document, the same methods, paths and parameter names, nested `{itemId}`/`{labelId}` included. The test helper routes are mounted only with `ENABLE_TEST_ROUTES` and are in neither. No route escapes both the corpora and the operation metadata: `routeDiscovery.test.ts` reads the mounted app itself and throws on a router or sub-application it can't name.
- **Statuses, both ways.** Every status a handler can send is registered. Every registered status has a site in its handler, except the 500s, which the global error handler sends.
- **One gap, closed.** `GET /api/health` registered only its 200, on the ground that its handler can't fail. But `express.json()` runs before every route, so a body it can't read ends at the global error handler's 500 there too (CF2's class). The batch registered the 500 (`schemas/contract/health.ts`) and captured it (`templateCases.ts`: "health: a malformed JSON body ends at the global error handler", 500, nothing written). Health was the only operation without a 500.
- **Query fields.** Only `GET /api/workflows` (`projectId`) and `GET /api/boards` (`workflowId`) read the query, and both are documented.
- **Request bodies.** Every handler that reads `req.body` has a documented request body, and no other operation has one.
- **Absent bodies, richer errors, decorated answers and optional disclosures.** No 204 carries content. The reorders' 404 is `MissingIdsError` (`missingIds`), and a workphase delete's 200 is `WorkphaseDeleteReport`. `reindexed` is optional on `ItemWrite` and `ProjectWrite`.

### Operation and status matrix

164 associations across 54 operations. The corpora answer 134 of them (`operationInventory.test.ts`); the other 30 are named there with their reasons:
- **†** a 500 on a route that only reads or deletes: the error middleware's backstop, which nothing the route reads provokes. A body the JSON parser can't read reaches the same 500 before any route, and the item move's and health's cases show that once for all. The batch corrected the allowlist's reason, which said no input provokes it.
- **‡** `GET /api/workflows`' 400: the query schema accepts every value Express's parser produces. The route's code can send it, so it stays registered (the Architect's M3 ruling).

| Operation | Id | Registered statuses |
|---|---|---|
| `GET /api/items/{id}` | `getItem` | 200, 404, 500† |
| `PUT /api/items/{id}` | `updateItem` | 200, 400, 404, 500 |
| `DELETE /api/items/{id}` | `deleteItem` | 204, 404, 500† |
| `POST /api/items` | `createItem` | 201, 400, 500 |
| `PATCH /api/items/{id}/move` | `moveItem` | 200, 400, 404, 500 |
| `POST /api/items/{id}/comments` | `createItemComment` | 201, 400, 404, 500 |
| `GET /api/projects` | `listProjects` | 200, 500† |
| `POST /api/projects` | `createProject` | 201, 400, 500 |
| `GET /api/projects/depth-cap` | `getProjectDepthCap` | 200, 500† |
| `GET /api/projects/{id}` | `getProject` | 200, 404, 500† |
| `PUT /api/projects/{id}` | `updateProject` | 200, 400, 404, 500 |
| `DELETE /api/projects/{id}` | `deleteProject` | 204, 404, 500† |
| `PATCH /api/projects/{id}/move` | `moveProject` | 200, 400, 404, 500 |
| `GET /api/workflows` | `listWorkflows` | 200, 400‡, 500† |
| `POST /api/workflows` | `createWorkflow` | 201, 400, 409, 500 |
| `GET /api/workflows/{id}` | `getWorkflow` | 200, 404, 500† |
| `PUT /api/workflows/{id}` | `updateWorkflow` | 200, 404, 500 |
| `DELETE /api/workflows/{id}` | `deleteWorkflow` | 204, 404, 500† |
| `POST /api/workphases` | `createWorkphase` | 201, 400, 500 |
| `PUT /api/workphases/{id}` | `updateWorkphase` | 200, 400, 404, 500 |
| `DELETE /api/workphases/{id}` | `deleteWorkphase` | 200, 204, 404, 500† |
| `PATCH /api/workphases/reorder` | `reorderWorkphases` | 200, 400, 404, 500 |
| `POST /api/columns` | `createColumn` | 201, 400, 404, 500 |
| `PUT /api/columns/{id}` | `updateColumn` | 200, 400, 404, 500 |
| `DELETE /api/columns/{id}` | `deleteColumn` | 204, 404, 500† |
| `PATCH /api/columns/reorder` | `reorderColumns` | 200, 400, 404, 500 |
| `GET /api/boards` | `listBoards` | 200, 500† |
| `POST /api/boards` | `createBoard` | 201, 400, 404, 500 |
| `GET /api/boards/{id}` | `getBoard` | 200, 404, 500† |
| `PUT /api/boards/{id}` | `updateBoard` | 200, 404, 500 |
| `DELETE /api/boards/{id}` | `deleteBoard` | 204, 404, 409, 500† |
| `GET /api/agents` | `listAgents` | 200, 500† |
| `POST /api/agents` | `createAgent` | 201, 400, 500 |
| `PUT /api/agents/{id}` | `updateAgent` | 200, 400, 404, 500 |
| `DELETE /api/agents/{id}` | `deleteAgent` | 204, 404, 500† |
| `GET /api/attachments/item/{itemId}` | `listItemAttachments` | 200, 500† |
| `POST /api/attachments/item/{itemId}` | `createItemAttachment` | 201, 400, 500 |
| `DELETE /api/attachments/{id}` | `deleteAttachment` | 204, 500† |
| `GET /api/item-types` | `listItemTypes` | 200, 500† |
| `POST /api/item-types` | `createItemType` | 201, 400, 500 |
| `PUT /api/item-types/{id}` | `updateItemType` | 200, 400, 404, 500 |
| `DELETE /api/item-types/{id}` | `deleteItemType` | 204, 404, 500† |
| `GET /api/labels` | `listLabels` | 200, 500† |
| `POST /api/labels` | `createLabel` | 201, 400, 500 |
| `DELETE /api/labels/{id}` | `deleteLabel` | 204, 500† |
| `GET /api/labels/item/{itemId}` | `listItemLabels` | 200, 500† |
| `POST /api/labels/item/{itemId}` | `assignItemLabel` | 201, 400, 404, 500 |
| `DELETE /api/labels/item/{itemId}/{labelId}` | `unassignItemLabel` | 204, 500† |
| `GET /api/notifications` | `listNotifications` | 200, 500† |
| `PATCH /api/notifications/read-all` | `readAllNotifications` | 200, 500† |
| `PATCH /api/notifications/{id}/read` | `readNotification` | 200, 404, 500† |
| `GET /api/workflow-templates` | `listWorkflowTemplates` | 200, 500† |
| `GET /api/workflow-templates/{id}` | `getWorkflowTemplate` | 200, 404, 500† |
| `GET /api/health` | `getHealth` | 200, 500 |

**Real responses and business outcomes.** Every corpus case's response is checked against the schema its operation registers for that status (`apiContracts.test.ts`'s conformance loop over `contractCorpora.ts`'s `allCases`). The business outcome is checked independently of the schema in two ways. Each snapshot records the database's changes, captured before the handler changed. The product route tests and the Playwright suite stayed unchanged through M2–M4. Manual variants: the Bruno environment's four undeclared variables (Nathan's, left for now) are the only manual setup the migration names.

### Fault demonstrations

The four faults the plan names already have a check that shows each one failing, so the batch counted them and added none. Each fault lives in memory, inside its own test, so nothing needed restoring; `contracts:check` reported both artifacts current after the batch.

| Fault | Where it's shown failing |
|---|---|
| A missing operation | `routeDiscovery.test.ts` (a missing, wrong-method or stale-parameter route, a new route, a stale pending entry); `apiContracts.test.ts` (a deleted registration); `operationMetadata.test.ts` (a missing response operation) |
| A wrong association | `operationMetadata.test.ts` (the wrong schema for a status; an undocumented status) |
| A stale generated file | `apiContracts.test.ts` (the freshness check refuses a changed artifact) |
| Response drift | `apiContracts.test.ts` (a middleware alters a real item detail and a real project write, and each fails its schema) |
| A malformed document | `operationMetadata.test.ts` (a duplicate operation, a query or path parameter disagreement, a bodyless status with a schema, an unknown schema) |
| Consumer drift | `clientTransport.test.ts`'s positive controls; `brunoRequests.test.ts`'s drift checks; `mcpTools.test.ts`'s named differences |

### Refinements, defaults, coercion and input/output forms

- **No schema in `server/src/schemas/` uses a default, a transform, coercion, a trim, a preprocess, a pipe or a custom refinement.** The constraints in use are `.int()` (response flags, timestamps and depth caps), `.min(1)` (a scoped move's `scopeWorkphaseIds`) and `.regex(/\S/)` (a project's name, and an item type's name on edit).
- **Each agrees with its route.** A project's create and edit and an item type's edit parse the name through the schema (`parseField`), so the route and the document can't disagree, and `projectWriteCases.ts` and `itemTypeCases.ts` pin a name of only spaces. The empty scope list is pinned in `compatibilityCases.ts`. The `.int()` fields are answers, checked by the conformance loop.
- **D6 hasn't triggered.** No shared component's input and output forms differ. `conversionEdges.test.ts` compares the whole registry's input and output forms and fails on the first difference, which is the cue for the comparable trial. No trial was needed, through M4 or this batch.

### M1 audit #28: the item detail's declarations

`client/src/types.ts` rebuilt `ItemDetail` and `ActivityLogEntry` beside `api/transportTypes.ts`'s `ItemDetailResponse`, and `ItemDetailPanel.tsx` kept the fetched detail in state typed as the rebuilt one. Now `ActivityLogEntry` is the generated `Activity`, and `ItemDetail` is `ItemDetailResponse` under its old name, so the Sheet holds exactly what `fetchItem` returns. `generationBoundary.test.ts` checks that the wire's `ItemDetail` is a valid client one and that `ActivityLogEntry` equals `Activity`. These are type changes only.

**`ColumnSubRow` and `Column`** (M4's handoff) need nothing. The client only ever gets them inside a board's detail, as `BoardColumn`'s props and `BoardView`'s column being edited. `generationBoundary.test.ts`'s check that the wire's `BoardDetail` is a valid `BoardWithDetails` reaches both through `columns[].subRows` and `unsorted.uncovered`.

### Evidence

- **Contract checks:** `tests/contracts` in CI mode, **26 files, 953 tests** (952 after M4, plus the health case), nothing written or obsolete beyond that case's new snapshot entry, which was written first in a separate run. `contracts:check` reports both artifacts current after `contracts:generate`. The regenerated artifacts differ from M4's only by health's 500.
- **Full gate:** `npm run check` passed (exit 0) on the final tree: server **1,397 tests / 49 files**, client **1,110 / 50**, scripts 0 failures, docs 0 hits.
- **Unchanged Playwright:** `npm run test:e2e`, run alone: **524 passed, 23 skipped, 0 unexpected, 0 flaky**, exit 0 (`tests/output/m5-batch1-results.json`, starting `2026-11-20T23:54:12Z`). No Playwright spec, helper or configuration changed. The run was on the batch's code; only a test comment in `operationInventory.test.ts` changed after it, and the gate reran after that.
- **`/code-review`:** not run. No change in the batch alters behavior: a registration that describes an existing answer, a capture, two type aliases and test comments.

### Handoffs

- **Reconciler:** no existing snapshot entry changed. The new health case carries no case ID, and no ID-bearing test line was touched. No product route test, client behavior test or Playwright spec changed. No catalog write is owed.
- **Batch 2 receives:** a complete document (54 operations, 164 associations, every reachable status registered), so `schemas/openapi.ts`'s "Partial development contract" description and `pendingOperations.json` can go. It also receives the testing-strategy guide's "Server contracts" row, for Nathan's approval.
- **Post-migration decisions story:** nothing new. Health's 500 for a malformed body is CF2's class and stays preserved.

## Batch 2 — Reference and owner handoffs

The Coder ran this batch, on the tree Batch 1 left. It changed no handler, route, schema or runtime behavior: one description string in the generated document, the retired pending list and its reading, and two docs.

### Changes

- **The document is called complete.** `schemas/openapi.ts`'s `info.description` no longer says "Partial development contract". It now says the document holds every non-test operation with its parameters, request body and a schema for each response status, that it's generated from the server's Zod schemas, and that the wiki owns what a request or answer means (schema comments cite its sections). `contracts:generate` rewrote `server/contracts/openapi.json` (that line only); `client/src/api/generated.ts` is unchanged, and `contracts:check` reports both current.
- **`pendingOperations.json` is retired,** and `routeDiscovery.test.ts` no longer reads it. `assertRouteCoverage` takes the discovered routes and the registered ones. A route with no registration and a registration no route answers still fail it. The "stale pending entry" demonstration became a stale registered entry (`get /api/removed`), the same check from the other side. `git rm` staged the file's deletion.
- **`AGENTS.md`'s contract bullet** says the test fails a mounted route with no registration, and a registration no route answers.
- **`tools/api-contracts/README.md`** drops "explicitly partial" and the pending-list paragraph. It keeps the generated-ownership and regeneration instructions and `contracts:check` as the fresh-check command, and says to edit the schemas, never the artifacts.

### Wiki pointers

The schemas cite five wiki sections, and each was read against its page: positioning §2 (a write names a neighbor and a side), row-references §1, item-attachment §2a (the workphase a write leaves an item in), §4 (omitting the flag keeps the state; no reparent attaches by default), §11 (detaching preserves the parent) and §14 (creating an item), and project-tree §8 (a project always has a name). All exist and say what the comment claims. No schema description duplicates wiki prose.

### The wiki-route check, assessed

A scan of `docs/wiki/` found 17 mentions of a method and a route. After two normalizations (`:id` to `{id}`, a missing `/api`), 16 are registered operations. The one miss is prose shorthand: "`POST` and `PUT /api/columns`" (boards-columns-unsorted §4, which names two operations in one phrase). **No check was added.** The wiki has three spellings (`/boards/:id`, `/api/boards/:id` and shorthand), and a check would either pin that notation or parse prose. It would then fail on wording, with the PO (who owns the wiki) the only person who can answer it, for no drift found. Rerun the scan above if the wiki gains route mentions; the registered operations are the ones in `server/contracts/openapi.json`.

### Handoffs

- **Nathan (Architect-drafted guide change; applied by Nathan, since `.claude/` isn't the Coder's):** the testing-strategy guide's "Server contracts" row named neither the client-call scan nor the MCP checks. Its first sentence now reads as below (checked against the guide's line 29):

  > Checks that the API's contract matches the code: every mounted route is registered and every registration is answered by a route, real responses meet their schemas, request schemas agree with what the routes accept, the generated artifacts are current, and the other consumers agree with their operations: the client's API calls (`clientTransport.test.ts`), the authored `bruno/` requests and the MCP tools (`mcpTools.test.ts`, with `mcpStdio.test.ts` over the real stdio transport).

  The rest of the row stays as it is.
- **PO: reviewed 2026-11-20; no wiki changes.** The wiki holds no exhaustive or shape-only reference to remove. Its two shape statements are rules a caller acts on: `reindexed` as `{id, position}` pairs, with its absent-or-empty meaning (positioning §7), and `positionScope`'s three values and when each applies (item-positioning §2). Both agree with the domain vocabulary (`positionScopes`, `displayModes`). The status codes the wiki names (the 409s on `POST /workflows` and `DELETE /boards/:id`, `conflictingColumnId`) match their handlers. boards-columns-unsorted §4's "`POST` and `PUT /api/columns`" shorthand is accurate and stays; no single route notation is imposed on the wiki, and no wiki-route check is added. No Planned marker changed and no section was added, moved or removed, so nothing is owed to the Test Planner or Reconciler.
- **Test Planner and Reconciler:** nothing to verify. No case mapping, corpus ID, snapshot or ID-bearing test line changed, and no product route test, client behavior test or Playwright spec was touched. No catalog write is owed.
- **Post-migration decisions story:** nothing new.

### Evidence

- **Contract checks:** `tests/contracts` in CI mode, **26 files, 953 tests**, nothing written or obsolete. `contracts:check`: both artifacts current.
- **Full gate:** `npm run check` passed (exit 0): lint with `check:docs`, typecheck, format and unit tests, scripts 328 tests, 0 failed.
- **Playwright:** not rerun. The batch changed no product code, test helper or spec, and Batch 3 runs the unchanged suite on the final tree.
- **`/code-review`:** not run, as in Batch 1. The batch changes a description string, a test-only parameter and docs.

## Batch 3 — Migration-branch regression and integration readiness

The Coder ran this batch on the tree Batch 2's commit left. It changed no code and no test: it ran the checks and wrote this record.

### Revision and ancestry

| Reference | Value |
|---|---|
| Branch | `api-contract-migration` at `46d51cfa92a1d1278e5e1a890599391d44df7d01` ("Batch 2 — Reference and owner handoffs"); tree `f47aecbaa2d8d988d24542ba56373dace2394c74`; the working tree was clean for every run |
| `main` ancestry | `main` and `origin/main` are both `93cffa096d8eada6571eb53d4d98f9f973ba4fcf` (Epic 3.5's close), which is also the merge base. `main` was merged into the branch as `565a5b72` on 2026-11-18 and **hasn't moved since**, so the final gate has no second merge to make |
| Distance from `main` | 192 files, +48,810 / −1,118 (`git diff main...HEAD --stat`) |

### What differs from `main`'s tests

The recorded baseline is `main`'s own close (`93cffa09`), the code this branch was merged with: full E2E **524 passed, 23 skipped, 0 failed, 0 flaky**. The branch's differences from `main` in test code are these, and no other:

- **Playwright:** no spec, helper or configuration differs (`git diff main..HEAD -- tests playwright.config.ts` is empty).
- **Client tests:** no test file, fixture or helper differs. The client's runtime code differs only by the generated declarations and type aliases (`api/generated.ts`, `api/transportTypes.ts`, `types.ts`, and the consumers' imports).
- **Server product tests:** no route test differs. Four files outside `tests/contracts/` changed: `tests/http.ts` (new, the shared `connect` transport), `tests/fixtures.ts` and `tests/setup.ts` (the shared helpers), and `tests/lib/positionResolver.test.ts` (a comment's pointer only).
- **Retired by approval:** M1's cleanup retired 255 comparison-only checks of the spike (the drop from 780 to 525 in [M1's baseline record](m1-baseline-and-exclusions.md)). No product case was removed, and none was excluded.

### Results

| Check | Result |
|---|---|
| `npm run check` | exit 0: server **1,397 tests / 49 files**, client **1,110 / 50**, scripts **328**, lint with `check:docs` 0 hits (556 files), typecheck and format clean |
| `npm run contracts:check` | both artifacts current |
| Contract suites | `tests/contracts`, inside the gate above: 26 files, 953 tests |
| `npm run test:e2e`, run alone on the same tree | **524 passed, 23 skipped, 0 unexpected, 0 flaky**, exit 0, 318 s, starting `2026-11-21T00:28:29Z` (`tests/output/m5-batch3-results.json`) |

**Against the baseline.** The E2E result equals `main`'s close, count for count, on specs that are identical to `main`'s, so the 23 skips are the same inherited `test.skip`s and not a regression. The client (1,110) and scripts (328) totals equal the step-4 merge check's. Server tests are 1,397 against that check's 550, because M2–M4 added the characterization corpora (the contract suites); the product route tests are the same files.

**Existing exclusions, not regressions.** The 23 skipped E2E tests belong to Epic 3.5's Story 10 and Story 8 close-out, as [M1's exclusion record](m1-baseline-and-exclusions.md) lists (18 then; `main`'s own work since brought it to 23). The migration neither unskipped nor deleted one.

### Operation and variant coverage

- **Operations:** 54, all registered, none pending. The five test helper routes (`ENABLE_TEST_ROUTES` only) are in neither the document nor the corpora.
- **Associations:** 164 operation-and-status pairs. The corpora answer **134**; the other **30** are named in `operationInventory.test.ts` with their reasons (the backstop 500s on routes that only read or delete, and `GET /api/workflows`' 400, which the query schema can't provoke).
- **Components:** 81 schemas.
- **Consumers:** the client's 49 API calls (five hand-typed exceptions, five operations no call reaches), the 26 authored Bruno requests, and the eight MCP tools, each with a scan that fails on drift.
- **Manual:** the four Bruno variables no environment declares (`anchorId`, `parentItemId`, `prevProjectId`, `nextProjectId`), Nathan's, left for now. Nothing else is manual.
- **Human maintenance** the migration leaves: regenerate the artifacts after a schema change (`npm run contracts:generate`; `contracts:check` fails on a stale one), register a new route with its corpus (`routeDiscovery.test.ts` fails without it), and keep the client's hand-typed exceptions and the Bruno variables in step.

### Catalog dispositions

No catalog write is owed (Batches 1 and 2). The corpora stay supplementary: a case ID in one is not catalog coverage. OQ11 (ATT-7.1's stamp) still waits on Nathan's approval, with the Reconciler and Test Planner as its owners.

### Structural-refactor review

The migration's code has been audited at each story's close: M1's story audit, the post-merge audit (`epic-3-5-merge-audited`), and M2, M3 and M4's. M5 added no handler, route or runtime behavior. Its commits since `api-contract-migration-m4-audited` are Batch 1's health registration and capture, two type aliases, and Batch 2's description string, the retired pending list and docs. Under audit-workflow §1, a tech-debt story gets its own audit only when it restructures code or changes what the app does, and M5 does neither; its commits fall in the next audit's range. **Whether the epic-wide audit runs before the merge or after the post-migration story is Nathan's call** (checklist item 3).

### Final-integration checklist, for Nathan

Nothing here has been done, and the merged result has not been verified.

1. **Sign off M5** (`.claude/guides/story-done-checklist.md`): archive its plan and this record to `docs/archive/` with the usual links. Preserve the comparison evidence as written.
2. **Check `main` hasn't moved:** `git fetch`, then `git rev-parse origin/main` against `93cffa09`. If it moved, merge it into the branch, resolve conflicts keeping the incoming changes, and refresh the inventory, the corpora and the consumer scans. Reopen completeness if `main` added or changed API surface. Then rerun the gate, `contracts:check` and the E2E suite on the combined code, and say which differences are `main`'s.
3. **Decide the audit question:** whether the epic-wide audit (`.claude/guides/epic-done-checklist.md`) runs before the merge, or with the post-migration decisions story, which closes the epic.
4. **Approvals still open:** OQ11's ATT-7.1 stamp, and the Bruno variables (not blocking).
5. **Merge** `api-contract-migration` into `main` with `--no-ff` (README, step 5), when you authorize it.
6. **Verify the resulting `main`, one run at a time:** `npm run check`, `npm run contracts:check`, `npm run test:e2e`. Expect the figures above (server 1,397 / client 1,110 / scripts 328; E2E 524 passed, 23 skipped). Record the merge commit and the results here. Release acceptance that depends on the merge stays **pending** until then.
7. **Open the post-migration decisions story** ([follow-ups](../planning/api-contract-migration/api-contract-compatibility-follow-ups.md)): it takes Q3–Q6, CF1–CF7 and OQ1–OQ24 (OQ24 with CF5), against this accepted baseline. The epic closes with it.
