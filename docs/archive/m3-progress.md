# M3 Progress and Retained Evidence

**Status:** complete; M3 closed 2026-11-20, with the audit's fixes in `a4e52499` and the Architect's handoffs applied (the plan's Open questions and handoff) · **Plan:** [m3-workflows-and-boards.md](m3-workflows-and-boards.md) · **Written:** 2026-11-19 by the Coder

## Baseline

Batch 1 ran on `2dd7ab18` (`api-contract-migration`), with Nathan's uncommitted edits to the M3 and M4 plans in the tree (the sweep's amendments and rulings). Its first gate was green before any edit: `npm run check` passed, and the tree was otherwise clean.

## Batch 1 — Workflow contracts

Tree id at the start: `32d3791acd7f48898aa8b2c631cf04063ada1df5` (HEAD's tree, `2fd667d5f4291193888d22fd16166bb3326bb7e0`, plus those two plan edits); at the end: `3a5248a38318f176f2f6baeebea2fef3e2a0abe5` (taken before this line was filled in).

### Pre-replacement capture

**110 cases** (`apiWorkflows.test.ts`, cases in `workflowCases.ts`, its own snapshot) were written and their snapshot captured while the only changes in the tree were the fixture additions below and the new test files; `git status` at that point listed no file under `server/src`. None carries a test-plan ID, so none claims catalog coverage. They run against the handlers as the sweep left them, and passed unchanged after `POST /workflows` was reworked.

| Operation | Cases | Statuses captured |
|---|---|---|
| `GET /api/workflows/{id}` | 5 | 200 (4), 404 (1) |
| `POST /api/workflows` | 73 | 201 (21), 400 (39), 409 (4), 500 (9) |
| `PUT /api/workflows/{id}` | 27 | 200 (17), 404 (2), 500 (8) |
| `DELETE /api/workflows/{id}` | 5 | 204 (4), 404 (1) |

`GET /api/workflows` (the collection) stays characterized in `compatibilityCases.ts` and is the raw-query regression control; its seven cases and snapshot entries are untouched.

What they cover:

- **Detail:** the workphases in order and every item filed in them, with `depth` and `positionScope`; a workflow another project's items are filed in (an item of a project that doesn't use it has scope `none`); a workflow made from a template, with no items; a missing id with no format check.
- **Create, what it stores:** a bare workflow and its default board with no columns; a description (empty and null stored as null); a template (both) and a source workflow, each copying its phases and flags with a column per phase on the default board; `null` for either reference naming none; the ignored `id`, timestamps, `workphases` and unknown fields; a project that only inherits a workflow can own one.
- **Create, refusals:** each field's missing, empty, null, zero, false, number, object, array and missing-row forms, with the stage each fires at: `name` before `projectId`, a missing project before its shape, its shape before its row, its row before the 409, the 409 before either reference's shape, the template's shape before the source's, both shapes before "both named", "both named" before either row, the template's row before the source's. No-write after every 4xx and 5xx is asserted by the harness.
- **Edit:** a name, a description, both; null and omitted (keeps), empty (stores); an empty and an array body; the ignored `id`, project, timestamps and `workphases`; the missing target before a body that would fail; no write after a failed edit.
- **Delete:** a workflow with items filed in its phases and a default board (the items survive with no workphase); one made from a template, its columns going with it; one with a notification, which goes too; a missing id.
- **Body edges:** a missing body, JSON `null` and malformed JSON, on create and edit.

### Accepted legacy findings

All preserved, none corrected, and each is in [the migration's open questions](../planning/api-contract-migration/open-questions.md):

- **OQ6** (non-string values reach a 500): an object, a `true` or a longer array as a workflow's `name` or `description` on create and edit, an edit's `false` description, and a missing body. The wrong-typed *reference* fields are 400s.
- **OQ12** (stored changed): a number or one-element array `name` or `description`, on create and edit (`7` → `"7.0"`, `["a"]` → `"a"`).
- **OQ15**: a create stores an empty `description` as null, an edit keeps `""`.
- **OQ16**: `PUT /workflows/{id}` takes `[]` as an empty edit.
- **OQ17**: a name is stored with its padding.
- **New: OQ18.** The create refuses a name that is missing, empty or null and nothing else, so a name of only spaces is stored, where a project's must have something in it; the edit stores `name ?? stored`, so an empty name is stored that the create refuses. The plan expected the same of the workphase and board edits, which Batches 2 and 3 check.

### Changes

- **Fixture additions** (`compatibilityHarness.ts`, `compatibilityCases.ts`; no existing case, body or snapshot entry changed): every fixture looks up the system's two templates (`quickTemplate`, `flowTemplate`; their ids are new on every database), and one new variant, `workflow-templated`, creates a workflow for `movingProject` from the `flow` template (`templatedWorkflow`), so its default board has a column for each phase.
- **Bruno table moved (M2's audit #4, the Bruno half).** `brunoRequests.test.ts` holds the table and its runner. The ten item and project rows are as they were; `contractResponses.ts` holds `document` and the one `assertResponse` that this file and `apiContracts.test.ts` both import, so the response assertion isn't copied. The three workflow requests are rows: `list-workflows` (the collection, as a regression control), `get-workflow` and `create-workflow` (built from the fixture's `quick` template; its authored body validates against `WorkflowCreate`).
- **`POST /workflows` reads each reference through its schema, at the stage its 400 has always come at.** `projectId` is `schemas/workflows.ts`'s (`parseField`, with the message for a reference that can't be null), `templateId` and `sourceWorkflowId` go through `parseReferenceField`, and the route's own `referenceShapeError` calls are gone. Every message, every status and the order are as before: the name and project-presence checks by truthiness, then the project's shape, its row, the 409, the two references' shapes, "both named", then each row. The destructure of `req.body` is kept, so a missing body is still the global handler's 500. The route returns `refuse(res, …)` for each 400.
- **`PUT` and `DELETE`, `GET /{id}` are untouched.** The edit's `name ?? stored` and the detail's `addDepths` stay where they are (the merge audit's #3 has no second caller yet, so the Watch List item isn't taken here).

### Contract

- **Registered:** `GET /api/workflows/{id}` (200 `WorkflowDetail`, 404, 500), `POST /api/workflows` (201 `WorkflowCreated`, 400, 409, 500), `PUT /api/workflows/{id}` (200 `Workflow`, 404, 500) and `DELETE /api/workflows/{id}` (bodyless 204, 404, 500). `GET /api/workflows` is as it was. Those four left `pendingOperations.json`: the M3 list is 13 operations, and 36 remain pending (M3's 13 and M4's 23). The edit registers no 400: no check of its own sends one, and a body Express can't parse ends at the global handler's 500, as it does on every route.
- **Schemas:** `WorkflowCreate` (a required `name` left `z.unknown()`, a required `projectId`, the two references), `WorkflowUpdate` (both fields open), `WorkflowCreated` (a `Workflow` and its `Workphase`s) and `WorkflowDetail` (that and its items, which are `ItemChild`s: `Item` plus `depth`, composed by reference, not copied). `Workphase` is the row in `schemas/workphases.ts`, in a contract module of its own (`contract/workphases.ts`) with no operations yet; Batch 2 adds them there.
- **Response association, both ways:** the conformance loop in `apiContracts.test.ts` now runs all **425** cases (315 + 110) through the real routes against their status's schema; the detail's items validate as `ItemChild`s, the 409 and 500 as the error envelope, and the 204 is checked to have no body.
- **Request agreement:** every workflow body in the corpus gets the same verdict from the Zod schema and the emitted document. `parseParity.test.ts` compares each `WorkflowCreate` field's own parse, the aggregate schema and the document over 82 bodies, without mutating them. `requestEnforcement.test.ts` lists `WorkflowCreate`, whose three typed fields (the project and the two references) a mistyped value must make the real route refuse with a 400 naming the field. `WorkflowUpdate` has no typed field, so it isn't in the list.
- **Registration tripwire:** `scope.size` is 18 (14 plus the four workflow paths); the `toHaveLength(54)` discovery check is unchanged.
- **Known disagreement:** the document describes each request as an object, so it rejects the array body that `PUT /workflows/{id}` accepts as an empty edit (OQ16).

### Client

- `CreateWorkflowInput` is derived in `transportTypes.ts` from `WorkflowCreate` (the project from the schema; the name a string, and a template or source workflow a string or left out, never null, as the UI sends them), replacing the hand-written declaration, and `api/workflows.ts` re-exports it so its importers are unchanged. `fetchWorkflow` and `createWorkflow` take their responses through `OkBody`, and still answer the hand-written `WorkflowWithDetails` and `CreatedWorkflow` view models, so a divergence between them and the wire is a compile error. `generationBoundary.test.ts` checks both responses are valid view models and that `CreateWorkflowInput` is a valid wire request.
- **Relaxation record:** `name` is a string where the schema leaves it `unknown`, and a template or source workflow is never null where the schema allows it. Every caller compiles unchanged.
- **MCP:** `list_workflows` and `get_workflow` are untouched (advertised inputs, URL mapping, delivery). Their adapter checks are M4's, with the item tools' (Nathan, 2026-11-19), so none is built here.

### Evidence

- **Full gate:** `npm run check` passed: **server 923 tests in 35 files** (807 before: +111 in `apiWorkflows.test.ts`, +3 Bruno rows, +1 parity, +1 enforcement), **client 1,110**, scripts 328, docs 0 hits. `contracts:check`: both artifacts current. The first run stopped at the server's test type-check (the TS2883 below); it passed after the fix.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree, on mains power: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. No Playwright spec, helper or configuration changed.
- **`/code-review` at medium:** seven findings, no defect in what ships. By design or already recorded: the `name` and `description` descriptions say "A string" where the schema is `z.unknown()` (M2's convention for what the route reads by truthiness or stores as it comes); no 400 on the edit and the 500 for a missing body (captured, OQ6); the truthiness checks before the shape checks (the route's own order, pinned by the capture); the empty operations list on the workphase module (Batch 2 fills it, and `Workphase` is referenced by both workflow responses); and the client aliases, which are narrower on purpose and checked assignable. Two notes misread the client: `OkBody` is a typed generic, so `fetchWorkflow` and `createWorkflow` are assignability checks, not casts. One real problem was found by the gate, not the review: `contractResponses.ts` exported `document` with an inferred type, which the test type-check refused (TS2883); it is annotated now.

### Handoffs

- **Reconciler (over this batch):** no existing snapshot entry changed; the three existing corpora pass in CI mode after the fixture additions. The new snapshot (`apiWorkflows`) carries no case IDs and claims no coverage. No ID-bearing line of an existing test was touched, and no product route test, client test or Playwright spec changed. No ID-only correction is owed.
- **Architect:** the plan's code map says each Bruno row needs a `variables` entry from the fixture's ids; it holds, and the Bruno table is now `brunoRequests.test.ts` (the plan's "the Bruno table's own module"). The open-questions list is OQ1–OQ18 now, where the plan's Inbound names OQ1–OQ17.
- **Batches 2–4 receive:** the fixture's two templates and the variant pattern; `schemas/contract/workphases.ts` waiting for its operations; `apiContracts.test.ts`'s lists and `requestSchema`, which learn each new resource by path; the Bruno table, which takes a row without editing; and OQ18's note that the workphase and board edits are to be checked for the same `name ?? stored` and truthiness behavior.

## Batch 2 — Workphase contracts

Baseline: `3ed7a643` (Batch 1, committed), with a clean tree. Tree id at the start: `e4e12e860ce2fed90350172764885cfbe173b7d4`; at the end: `292c0008303a69526ff99c08039226333d304118` (taken before this line was filled in).

### The test transport (done first, before any capture)

**The cause.** Supertest given a bare Express app starts a temporary server and opens a new connection for every request, and Windows holds each closed connection's port for about two minutes. The contract suites build a fixture of dozens of requests for every case, so they used the dynamic range up.

**Where the ports went**, measured by running each group alone from a cooled-down start (TIME_WAIT under 300), with the sampler polling `netstat -an` every two seconds:

| Group | Peak TIME_WAIT |
|---|---|
| `tests/contracts` (479 tests) | 16,177 |
| `tests/routes` (364) | 3,849 |
| `tests/lib` and `errorHandling` (80) | 221 |

The contract tests are about 80% of the ports, so the change stays in `server/tests/contracts/` and the fixture helper, as the plan allowed. The route tests' own direct requests are left as they are.

**The change.** `server/tests/http.ts` is new: `connect(app)` answers what `request(app)` does for the five verbs the tests use, through one listening server per app and one keep-alive agent, and `closeHttp` closes both. `tests/setup.ts` calls it after each file. The shared fixture helper (`tests/fixtures.ts`, all 14 requests) and the contract tests' own requests (`compatibilityHarness`, `apiContracts`, `brunoRequests`, `requestEnforcement`, `operationMetadata`) use `connect`. Nothing a test asserts changed: fixture resets, database isolation, every case and every assertion are as they were, with no fixed sleep.

**Two things the first attempt taught.** (1) The server must listen with no host (`listen(0)`): with `listen(0, '127.0.0.1')` its address isn't known yet when supertest asks, so supertest listens again itself and closes the server after the request, which made every request a new connection and failed 353 tests with `ECONNRESET`. (2) The agent has to be given to each request (`.agent(agent)`); supertest has no setting for it.

**Evidence**, TIME_WAIT from `netstat -an`, through `npm run test:server`:

| Run | Start | Peak | End | Tests |
|---|---|---|---|---|
| Before (cooled down, Batch 1's tree) | 11 | **16,183** | **14,506** | 4 failed with `EADDRINUSE`, 919 passed |
| After, cooled down | 24 | **849** | 849 | 923 passed |
| After, immediately following | 849 | 1,032 | 851 | 923 passed |
| Final tree (Batch 2 as shipped), cooled down | 82 | **852** | 852 | 997 passed |
| Final tree, immediately following | 852 | 852 | 847 | 997 passed |

A run is also about 15% faster (116 s against 146 s for the same 923 tests). What remains, about 850 ports, is the route tests' direct requests.

### Pre-replacement capture

**67 cases** (`apiWorkphases.test.ts`, cases in `workphaseCases.ts`, its own snapshot), captured while the only changes under `server/` were the transport above and the fixture variant below: `git status` at that point listed no file under `server/src`. None carries a test-plan ID, so none claims catalog coverage. Per Nathan's calibration, they cover each success variant and distinct refusal once, the input forms of the two fields whose checks move (the create's workflow, the reorder's list), the order pairs a parse change could flip, and one probe of each open-questions class per route.

| Operation | Cases | Statuses captured |
|---|---|---|
| `POST /api/workphases` | 19 | 201 (6), 400 (10), 500 (3) |
| `PUT /api/workphases/{id}` | 19 | 200 (13), 400 (1), 404 (2), 500 (3) |
| `PATCH /api/workphases/reorder` | 23 | 200 (5), 400 (14), 404 (2), 500 (2) |
| `DELETE /api/workphases/{id}` | 6 | 200 (3), 204 (2), 404 (1) |

What they cover:

- **A fixture variant, `workflow-columns`,** gives the main workflow real columns, which the ordinary fixture has none of: the default board's `Work` (Todo and Active) and a Done column, and a second board made after the phases, with a column for each. The existing snapshots don't change (the three existing corpora pass in CI mode).
- **Create:** a name alone, appended last with both flags off; both flags on; a no-column check (a new workphase is covered by none); the ignored `id`, `position`, timestamp and unknown field; the workflow's forms (missing, empty, a number, an object, an array holding an id, `true`, naming no row) in the order they fire; the name before the workflow's shape.
- **Edit:** a name alone; the flags (true, `"false"`, `null`); an empty and a `null` name; the ignored fields; both directions of a status flip, backfilling the items filed in the workphase (completion in position order and the position cleared; or appended in completion order) while an attached child is left alone; a flag set to its current value, which is no flip; a flip that no column spans; and the enriched 400, `{ error, conflictingColumnId }`, which writes nothing, a name edit included.
- **Reorder:** two workphases swapping; an empty list (200, no write); a workphase of another workflow; unknown keys and a repeated id (the later position wins); a reorder that leaves a column broken (200); the list's forms (missing, `null`, an object, a string, an array body); each entry's refusals (an id that is a number or missing, a position that is a string, missing or `null`, an entry that is `null` or a bare id, a position past the number range sent raw); a malformed entry before an id that names no row; and the 404's `missingIds` in request order, a repeat included.
- **Delete:** a workphase with items (they lose it), a terminal one (its done items keep their completion), and the 200 report three ways: a column shrunk, a column deleted, and one of each. A missing id.
- **Body edges:** a missing body and JSON `null` on each write.

### Accepted legacy findings

All preserved, none corrected. Each is in [the migration's open questions](../planning/api-contract-migration/open-questions.md):

- **OQ1** (a flag by truthiness): `"false"` turns a flag on, and on an edit `null` turns one off, on both flags. The edit's `isTerminal` also decides whether the status changed by that truthiness.
- **OQ6**: an object `name` on create and edit, and a missing body, end at the 500.
- **OQ12**: a numeric `name` is stored as text, on create and edit.
- **OQ16**: `PUT /workphases/{id}` takes `[]` as a no-op, where the create and the reorder refuse an array body.
- **OQ18** (extended): the edit stores `name ?? stored`, so an empty name is stored that the create refuses. Not captured for a name of only spaces on the create.
- **New: OQ19.** A reorder takes any workphase, in any workflow, at any position: another workflow's ids, a list that omits some of a workflow's workphases, a repeated id, equal positions, and an empty list all answer 200 (and a reorder isn't checked against columns, which the wiki already says, BCU-4.7).

### Changes

- **`schemas/common.ts`** has the reorder pieces the workphase and column routes share: `reorderEntrySchema` (a string id and a finite number, unknown keys ignored), `reorderedSchema` (`{ success: true }`), `missingIdsErrorSchema` (the 404), and `parseReorderOrders`. It reads the list in the two steps and with the two messages the route had (`<entity>Orders array is required`, then `Each entry must have a string id and a finite numeric position`). `lib/reorder.ts::validateReorder` now takes its shape step from it and keeps the existence check, so `PATCH /columns/reorder` reads its list the same way. Its outcomes are the same function's, and the column reorder's route tests pass; Batch 3 captures the column route itself.
- **`POST /workphases` reads its workflow through its schema,** `schemas/workphases.ts`'s `WorkphaseCreate`, at the stage its 400 has always come at: after the presence check by truthiness and before the row lookup. The message is the reference's (`workflowId must be a string`). The route returns `refuse(res, …)` for each 400. `PUT`, `DELETE` and the reorder handler are otherwise unchanged: the edit's flags, the backfill, the conflict check, the delete's shrink and the transaction stay where they are.
- **`domain/columns.ts`** is new: the display-mode vocabulary (`merged`, `expanded`), database-free like `positioning.ts`. The column routes still spell the two literals; Batch 3 moves them onto it.

### Contract

- **Registered:** `POST /api/workphases` (201 `Workphase`, 400, 500), `PUT /api/workphases/{id}` (200 `Workphase`, **400 `WorkphaseConflict`**, 404, 500), `PATCH /api/workphases/reorder` (200 `Reordered`, 400, **404 `MissingIdsError`**, 500) and `DELETE /api/workphases/{id}` (**200 `WorkphaseDeleteReport`, bodyless 204**, 404, 500). The enriched 400 is its own schema, `{ error, conflictingColumnId }`, strict, and not the generic envelope. Those four left `pendingOperations.json`: the M3 list is 9 operations (the boards' 5 and the columns' 4), and 32 remain pending.
- **Schemas:** `WorkphaseCreate` (a required `workflowId`; `name` and the two flags `z.unknown()`, their descriptions saying what the route does with them), `WorkphaseUpdate` (all three open), `WorkphaseReorder`, `WorkphaseDeleteReport`, and the shared `ReorderEntry` (input only), `Reordered` and `MissingIdsError`. `ColumnRow` (and `ColumnDisplayMode`) is the raw column row, in `schemas/columns.ts` and a contract module of its own with no operations yet; the delete's report carries it, and Batch 3 adds the column operations there.
- **Response association, both ways:** the conformance loop runs all **492** cases (425 + 67) through the real routes against their status's schema. The 400's `conflictingColumnId`, the 404's `missingIds`, the report's column rows and the bodyless 204 are each checked against the schema their status names.
- **Request agreement:** every workphase body in the corpus gets the same verdict from the Zod schema and the emitted document. `parseParity.test.ts` compares the create's fields (66 bodies) and the reorder list's two-step read (80 bodies) with the aggregate schema and the document. `requestEnforcement.test.ts` lists `WorkphaseCreate` (its workflow) and `WorkphaseReorder` (its list, now a `patch` request), and a mistyped value must make the real route refuse with a 400 naming the field. `WorkphaseUpdate` has no typed field, so it isn't listed.
- **Registration tripwire:** `scope.size` is 22 (18 plus the four paths); the `toHaveLength(54)` discovery check is unchanged.
- **Bruno:** `workphases/create-workphase.bru` and `workphases/delete-workphase.bru` are rows in `brunoRequests.test.ts`, and run unedited against the real routes.
- **Known disagreement:** the document describes each request as an object, so it rejects the array body that `PUT /workphases/{id}` accepts as a no-op (OQ16).

### Client

- `CreateWorkphaseInput`, `UpdateWorkphaseInput` and `WorkphaseOrder` are derived in `transportTypes.ts` (the workflow and the entry from the schemas; the name a string and the flags booleans, as this client sends them), replacing the hand-written inline types. `createWorkphase` and `updateWorkphase` take their responses through `OkBody`, and `deleteWorkphase` types the 200's body from the generated declaration, so a divergence from the hand-written `Workphase`, `ColumnRow` and `WorkphaseDeleteReport` view models is a compile error. `generationBoundary.test.ts` checks the three request aliases are valid wire requests and the wire `ColumnRow` is a valid client one. Every caller compiles unchanged.
- **Relaxation record:** the name is a string and the flags are booleans where the schema leaves them `unknown`.

### Evidence

- **Full gate:** `npm run check` passed: **server 997 tests in 36 files** (923 before: +68 in `apiWorkphases.test.ts`, +2 Bruno rows, +2 parity, +2 enforcement), **client 1,110**, scripts 328, docs 0 hits. `contracts:check`: both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree, on mains power: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. No Playwright spec, helper or configuration changed, and no route test or product test changed; the transport change is in `server/tests/`'s shared helper and the contract tests.
- **`/code-review` at medium:** five findings, no defect in what ships. By design or already recorded: the open `name` and flags that reach a 500 or are stored changed (OQ6, OQ12, OQ1: the documented outcome of what the route reads), the presence-then-shape order of the create's checks (pinned by the capture), the edit's 400 being only the conflict (it is the only 400 the route sends, and the plan asked for it not to be forced into the generic envelope), the layout of one type alias, and the test helper's module-level servers (closed after each file by `setup.ts`).

### Handoffs

- **Reconciler (over this batch):** no existing snapshot entry changed. The new snapshot (`apiWorkphases`) carries no case IDs and claims no coverage. No ID-bearing line of an existing test was touched. The existing test files that changed are contract tests, the corpus harness and its case types, the shared fixture helper `server/tests/fixtures.ts` and `setup.ts`: the requests there go through `connect` and nothing a test asserts differs. No ID-only correction is owed.
- **Architect:** `.claude/guides/testing-strategy.md` says server route tests use supertest against the exported app, and the prettier guide's chain example uses `request(app)`. Both stay true for the route tests, which still send their own requests that way; the contract tests and the shared fixture helper now send through `tests/http.ts`. A note there may help the next person who writes a contract test. The open-questions list is OQ1–OQ19.
- **Batch 3 receives:** `schemas/columns.ts` and `contract/columns.ts` (the raw row, with no operations yet), `domain/columns.ts`, the shared reorder pieces and `PATCH /columns/reorder`, which already reads its list through them; the `workflow-columns` variant, which has columns and a second board for the board and column cases; and OQ18's note that the board's edit is still to be checked.

## Batch 3 — Board and column contracts

Baseline: `8c923943` (Batch 2, committed), with a clean tree. Tree id at the start: `909c50870abc40562cd3397e5bcc87bf8b0d7df8`; at the end: `00f4df42ae3c453e91f5101d36f1c24e2d67fe98` (taken before this line was filled in).

### Pre-replacement capture

**111 cases** (`apiBoards.test.ts` and `apiColumns.test.ts`, cases in `boardCases.ts` and `columnCases.ts`, a snapshot each) were written and their snapshots captured while the only changes under `server/` were the fixture additions below and the new test files: `git status` at that point listed no file under `server/src`. None carries a test-plan ID, so none claims catalog coverage. Per Batch 2's calibration, they cover each success variant and distinct refusal once, the input forms of the references whose checks move (the board create's workflow, the column create's three), the order pairs a parse change could flip, one case per status of a handler this batch only registers, and one probe of each open-questions class per route.

| Operation | Cases | Statuses captured |
|---|---|---|
| `GET /api/boards` | 3 | 200 (3) |
| `GET /api/boards/{id}` | 6 | 200 (5), 404 (1) |
| `POST /api/boards` | 17 | 201 (4), 400 (9), 404 (1), 500 (3) |
| `PUT /api/boards/{id}` | 13 | 200 (8), 404 (2), 500 (3) |
| `DELETE /api/boards/{id}` | 4 | 204 (2), 404 (1), 409 (1) |
| `POST /api/columns` | 33 | 201 (8), 400 (20), 404 (2), 500 (3) |
| `PUT /api/columns/{id}` | 22 | 200 (11), 400 (6), 404 (2), 500 (3) |
| `PATCH /api/columns/reorder` | 10 | 200 (3), 400 (4), 404 (1), 500 (2) |
| `DELETE /api/columns/{id}` | 3 | 204 (2), 404 (1) |

What they cover:

- **Two fixture variants,** `board-columns` and `board-broken`. The ordinary fixture is unchanged, so every existing snapshot entry is (the five existing corpora pass in CI mode, 496 tests). The variants give the main workflow its default board with one expanded column named `Work` over Todo and Active, so Done is uncovered; a second board with a column for each phase; a third with none; and the foreign workflow's single board. One item is filed in the foreign workflow's phase, so it shows as invalid beside the one with no workphase. `board-broken` also moves Active before Todo, so `Work`'s start comes after its end. Their ids (`board`, `secondBoard`, `emptyBoard`, `foreignBoard`, `workColumn` and the second board's three) exist only there, so no label in an existing snapshot changed.
- **Board reads:** the collection by position then creation, filtered, and with an empty filter; the detail with an expanded column, an uncovered phase and invalid items; a column for each phase; no column; another workflow's board; a broken column; a missing id with no format check.
- **Board writes:** a create's column for each phase, one phase, the ignored fields; the workflow's forms in the order they fire; a missing workflow's **404**; an edit's name and flag forms; the ignored fields; a delete that takes its columns, and the 409 for a workflow's only board.
- **Column writes:** a create's ranges (one phase, several, the next position on a board with columns), display modes, name forms; the three references' presence and shape in order, a missing board's 404 before the range checks, and each range refusal (another workflow's phase, start after end, overlap with a named and an unnamed column, a terminal and a non-terminal workphase) with its `conflictingColumnId` where it has one; an edit's names, narrower range, `null` end and display modes, and the same refusals, including a number or an array as a range end, which is refused as no workphase of the board; a reorder's swap, empty list, other board's column, and refusals; a delete.
- **Body edges:** a missing body and JSON `null` on every write.

### Independent assertions

`boardContents.test.ts` (9 tests) asserts what a board shows from what the fixture put where, not from a captured response, so a shape-valid board with the wrong items or order can't pass. It checks, for the variants above: which workphases a column covers, in the workflow's order; which items fill each sub-row (the Todo row holds the six items of the project filed there, attached and detached children included); which phases are uncovered and why; that the invalid items are exactly the one with no workphase and the one filed outside the workflow; each item's position scope (a free item, an attached child, a done item, an invalid one); an unnamed column named `Todo – Active` for its range and a named one by its own name; that a broken column covers by its bounds and enters at the earlier workphase; that an inheriting project's item is on the board and a foreign project's is not; that deleting a workphase shrinks the column and makes its items invalid ones; that the board list keeps creation order and a column reorder is what the next read shows. All nine agreed with the routes at their first run.

### Accepted legacy findings

All preserved, none corrected. Each is in [the migration's open questions](../planning/api-contract-migration/open-questions.md):

- **OQ1:** a board's `showAttachedChildren` is read by truthiness (`null` turns it off). A column's display mode is read by equality, a different class of behavior but noted there.
- **OQ6, OQ12:** an object `name` on a board or column create or edit is the 500, and a numeric `name` is stored as text.
- **OQ15:** a column create stores `name: ""` as null and the edit keeps `""`.
- **OQ16:** an array body is a successful no-op on `PUT /boards/{id}` (which only touches `updatedAt`) and `PUT /columns/{id}`, and refused by the creates and the reorder.
- **OQ18 (extended):** `PUT /boards/{id}` stores `name ?? stored`, so an empty name is stored that the create refuses.
- **OQ19 (extended):** `PATCH /columns/reorder` takes a column of another board, as the workphase reorder does another workflow's.
- **New: OQ20.** `PUT /columns/{id}` doesn't shape-check its range ends (a number or an array holding an id is "no workphase of the board", a 400, and `null` keeps the end), where the create does, and the create answers a missing board with a 404 (CF7's half).

### Changes

- **`POST /boards` and `POST /columns` read their references through their schemas,** `BoardCreate` and `ColumnCreate`, each at the stage its 400 has always come at: the column's `boardId`, `startWorkphaseId` and `endWorkphaseId` in that order, after the presence check by truthiness and before the board's lookup. Every message, status and the order are as before. The routes return `refuse(res, …)`. The edits, the reads, the deletes, `validateColumnRange`, `computeUnsorted` and the cascades are untouched.
- **`PATCH /columns/reorder`** reads its list through the shared `parseReorderOrders`, as Batch 2 moved `validateReorder` onto it. The route itself is unchanged, and the new captures now pin its outcomes.
- **`domain/columns.ts`'s display modes** are the one vocabulary: the schema's `ColumnDisplayMode` is built on them, and the client's `ColumnDisplayMode` derives from the generated declaration (it was a second spelling). The routes still compare against the two literals, and `components/workflow/dragStructure.ts` has its own `'merged' | 'expanded'`; both are left, the second because it is in the drag directory and the change would be type-only.
- **`routeDiscovery.test.ts`** expects the pending list's keys to be `M4` only: the M3 list is empty and its key is gone from `pendingOperations.json`.

### Contract

- **Registered:** `GET /api/boards` (the raw `workflowId` query, 200 `BoardList`, 500), `GET /api/boards/{id}` (200 `BoardDetail`, 404, 500), `POST /api/boards` (201, 400, **404**, 500), `PUT /api/boards/{id}` (200, 404, 500), `DELETE /api/boards/{id}` (bodyless 204, 404, **409**, 500), `POST /api/columns` and `PUT /api/columns/{id}` (200 or 201 `ColumnRow`, **400 `ColumnRangeError`**, 404, 500), `PATCH /api/columns/reorder` (200 `Reordered`, 400, **404 `MissingIdsError`**, 500) and `DELETE /api/columns/{id}` (bodyless 204, 404, 500). The columns' 400 is one schema, `{ error, conflictingColumnId? }`, strict, with the column an overlap names optional because the route's other 400s (a missing field, a shape, a range outside the workflow) have none. These nine left `pendingOperations.json`: **the M3 list is empty and its key is gone, and the 23 operations still pending are all M4's.**
- **Schemas:** `BoardDetail` is a `Board` with its `ResolvedColumn`s (a `ColumnRow` and its display name, broken flag, entry workphase and `ColumnSubRow`s), its `BoardUnsorted` (uncovered sub-rows, invalid items, `needsAttention`) and the depth cap. Its items are `Item`s and its sub-rows' workphases are `Workphase`s, referenced, not copied, so a decorated item field still comes from the one authoritative schema. `BoardCreate`, `BoardUpdate`, `ColumnCreate` (the three references typed, the name and display mode open), `ColumnUpdate` (all open) and `ColumnReorder` are the requests, and `BoardQuery` and `BoardWorkflowFilter` describe the raw query as the workflow list's do.
- **Response association, both ways:** the conformance loop runs all **603** cases (492 + 111) through the real routes against their status's schema, including the detail's items, columns and unsorted bucket, the 400's `conflictingColumnId`, the 404's `missingIds`, the 409 and the bodyless 204s.
- **Request agreement:** every board and column body in the corpus gets the same verdict from the Zod schema and the emitted document, and so does the list's query in its raw forms. `parseParity.test.ts` compares the two creates' fields (37 and 82 bodies) with the aggregate schema and the document. `requestEnforcement.test.ts` lists `BoardCreate` (its workflow), `ColumnCreate` (its three references, which are read before any lookup, so ids that name no row stand in) and `ColumnReorder`. `BoardUpdate` and `ColumnUpdate` have no typed field.
- **Registration tripwire:** `scope.size` is 31 (22 plus the nine paths). The case lists the three loops read are one constant now (`writeCases`, `allCases`) rather than repeated.
- **Bruno:** all nine board and column requests are rows in `brunoRequests.test.ts`, which takes a `fixture` for a request that needs the variants' boards and columns. With the three workflow and two workphase requests, **all 14 of M3's Bruno requests run unedited** against the real routes, and M4's Batch 4 owes them nothing.
- **Known disagreement:** the document describes each request as an object, so it rejects the array body that the two edits accept as a no-op (OQ16).

### Client

- `CreateBoardInput`, `UpdateBoardInput`, `CreateColumnInput`, `UpdateColumnInput` and `ColumnOrder` are derived in `transportTypes.ts` (the references from the schemas; the names, the flag and the display mode as this client sends them), replacing the inline types. `fetchBoards`, `fetchBoard`, `createBoard`, `updateBoard`, `createColumn` and `updateColumn` take their responses through `OkBody`, and still answer the hand-written `Board`, `BoardWithDetails` and `ColumnRow` view models, so a divergence is a compile error. `generationBoundary.test.ts` checks the client `Board` equals the wire one, a wire `BoardDetail` is a valid `BoardWithDetails`, and the five aliases are valid wire requests. No board interaction code or file in the drag directory changed.
- **Relaxation record:** names are strings, the flag a boolean, a display mode the two literals, and a column edit's range ends strings, where the schema leaves them open.

### Evidence

- **Full gate:** `npm run check` passed: **server 1,132 tests in 39 files** (997 before: +113 in `apiBoards.test.ts` and `apiColumns.test.ts`, +9 in `boardContents.test.ts`, +9 Bruno rows, +1 parity, +3 enforcement), **client 1,110**, scripts 328, docs 0 hits. `contracts:check`: both artifacts current.
- **Transport:** on this tree, two back-to-back `npm run test:server` runs peaked at **853** and 854 TIME_WAIT (the first from a cooled-down 110) and both passed 1,132 tests. The run takes about 190 s now.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree, on mains power: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. No Playwright spec, helper or configuration changed.
- **`/code-review` at medium:** seven findings, no defect in what ships. By design or already recorded: the column edit's unchecked range ends (OQ20, and a number is a 400 by the range check, which the capture shows, not the 500 the note feared), the open `name` fields that are a 500 or stored changed (OQ6, OQ12), the reorder schema that the route reads through the shared parse (as in Batch 2, and `requestEnforcement.test.ts` checks it), the create route's temporaries (one helper for three references, kept so each 400 stays at its own stage), and the client edit aliases, which are narrower on purpose and checked assignable.

### Handoffs

- **Reconciler (over this batch):** no existing snapshot entry changed. The two new snapshots carry no case IDs and claim no coverage; `boardContents.test.ts` carries none either. No ID-bearing line of an existing test was touched. The existing test files that changed are contract tests, the corpus harness and its case types (variant and id additions), and one expectation in `routeDiscovery.test.ts` (the pending list's keys). No ID-only correction is owed.
- **Batch 4 receives:** the full M3 operation list is registered, with the statuses and the five enriched or distinct bodies (`WorkphaseConflict`, `MissingIdsError`, `ColumnRangeError`, `WorkphaseDeleteReport`, the 409); the component names to inventory (`Board*`, `Column*`, `ResolvedColumn`, `ColumnSubRow`, `Workphase*`, `Workflow*`, the shared `Reorder*`); the query descriptors for `GET /boards` and `GET /workflows`; the `list_workflows` and `get_workflow` adapters, whose checks are M4's; and the open-questions list through OQ20.
- **Architect:** the plan's Batch 3 text expected "columns added to the ordinary fixture would change existing delete snapshots", and the variants are how that was avoided. The open-questions list is OQ1–OQ20, where the plan's Inbound names OQ1–OQ17.

## Batch 4 — Shared component and inventory review

Tree id at the start: `695e254863ecb029bb9d74fec133c625aaf21f2d` (HEAD's tree at `89933e94`, clean; Nathan's uncommitted note on M4's capture calibration was added to `m4-remaining-resources-and-consumers.md` during the batch and is in the end tree); at the end: `bfdcd6b035bb6cf7591d0b7082827f78d8c98e6e` (taken before this line was filled in).

The batch changed no route, schema, client file or snapshot: it adds checks and finds one registration to hand off.

### Inventory

- **Operations:** the document registers **31 operations with 104 statuses**; M3's are 18 of them with 62. Route discovery still finds the 54 mounted business operations, 31 registered and 23 pending, all M4's, and `routeDiscovery.test.ts` fails on a route with neither.
- **Statuses (new, `operationInventory.test.ts`):** every registered status is answered by a corpus case, or is named in the test with its reason. **89 of the 104 are answered** (53 of M3's 62), and 15 are named: fourteen 500s, which are the error middleware's backstop on routes that only read rows or delete one (no input provokes them; M3's are the reads and deletes of workflows, workphases, boards and columns), and `GET /workflows`' 400. A reason that names a status a case now answers fails as stale. The opposite direction, a case answering a status the document doesn't register, was already `apiContracts.test.ts`'s "Undocumented response status".
- **`GET /workflows`' 400:** the pilot registered it. The route parses the query with `workflowQuerySchema`, which accepts a string or an array of strings, and Express's query parser gives nothing else (`projectId[x]=…` is a key of its own, a 200 in the capture), so **no request is refused**. The registration describes a status the server can't answer. Nothing is changed here; see the handoff.
- **Query parameters (new):** `GET /workflows` (`projectId`) and `GET /boards` (`workflowId`) are the only two operations with a query, and a case sends each one. `createContractDocument` already throws when an operation's parameters and its query schema's keys disagree, in the name, the requiredness or the component; `operationMetadata.test.ts` held `listWorkflows` to it, and now holds every query-bearing operation (the board list's key was unguarded), including an extra, undocumented parameter.
- **Errors:** the distinct bodies (`WorkphaseConflict`, `MissingIdsError`, `ColumnRangeError`, `WorkphaseDeleteReport`, the strict `Error`) each have a case per registered status, checked against their schema in the conformance loop.

### Shared component contexts (roadmap D6)

`conversionEdges.test.ts`'s check passes unchanged, over all 31 operations: the components used as a request and as a response are `Id` alone, and it converts identically in both forms. The only component whose forms differ is `IdParams`, a path-parameter object no operation names. The M3 contracts added no component read both ways: the requests (`BoardCreate`, `ColumnCreate`, the reorders…) are read as input only, and the rows as output only. **D6 has not triggered**, and no conversion probe was added or removed by M3: there is none to restore.

### Decorated item fields

`operationInventory.test.ts` reads the generated document: a workflow's items are `ItemChild`, a board's sub-row items and its invalid items are `Item`, `ItemChild` is `Item`'s properties and `depth`, field for field, and the position scope is carried by the item resource's own four schemas (`Item`, `ItemChild`, `ItemDetail`, `ItemWrite`) and no other. No M3 component restates an item's fields.

### UI optionality

M3's client changes touched `types.ts` once (`ColumnDisplayMode` derives from the generated declaration) and `transportTypes.ts` (request aliases). No view model's optionality changed. The `generationBoundary.test.ts` assignments, which `npm run typecheck` checks, hold each wire row valid as the client's own: `Item`, `WorkflowDetail`, `WorkflowCreated`, `ColumnRow`, `BoardDetail` (assignable to the client's, which keeps `depth` and `positionScope` optional where the response always carries them), and `Board` equal both ways. The thirteen request aliases are each a valid wire request.

### Changes

- `server/tests/contracts/operationInventory.test.ts` (new, 3 tests): the status inventory, the query parameters, the item composition.
- `operationMetadata.test.ts`: the query probe covers every query-bearing operation, by listing them.
- `compatibilityHarness.ts` exports `scopeOf`, moved out of `apiContracts.test.ts`, which now imports it, so the inventory maps a case's path to its registration the way the registration tripwire does.
- `boardContents.test.ts`: a comment loses its batch name.

### Evidence

- **Full gate:** `npm run check` passed: **server 1,135 tests in 40 files** (1,132 before, 39 files), client 1,110, scripts 328, docs 0 hits (523 files). `contracts:check`: both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree, on mains power: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. No Playwright spec, helper or configuration changed, and no application file did either.
- **`/code-review` at medium:** six findings, no defect in what ships. Four were fixed in the tests: a hard-coded list of the two query parameters (dropped, the next assertion is the invariant), a third inventory test that compared the document with its own source (dropped; route-to-registration is `routeDiscovery.test.ts`'s), the single-entry loop in the metadata probe (now derived from the operations), and batch names in two comments. Not changed: `scopeOf`'s spelling lists (moved unchanged, and a case with another spelling fails the inventory's "unexplained" check loudly), the fixture's reset in each inventory test (as `apiContracts.test.ts` does), and a note on Nathan's M4 plan edit, which isn't mine.

### Handoffs

- **Architect:** `GET /workflows` registers a 400 no request provokes (above). Dropping it is a one-line change to `schemas/contract/workflows.ts`, with the generated artifacts regenerated. It is a registration of the pilot's, not a behavior to preserve or fix, so I left it. The roadmap's D6 note says "through M2"; through M3 it still hasn't triggered. The open-questions list is OQ1–OQ20.
- **Reconciler:** no snapshot entry, test ID or ID-bearing line changed in this batch, and no existing test changed beyond `apiContracts.test.ts`'s import and `operationMetadata.test.ts`'s probe. M3 as a whole: the four new corpora's snapshots (workflows, workphases, boards, columns) carry no case ID and claim no coverage, and `boardContents.test.ts` carries none either.
- **Auditor:** the story's range is `2dd7ab18` to the Batch 4 commit. The test transport (`tests/http.ts`, Batch 2) is the largest cross-cutting change, and `boardContents.test.ts` (Batch 3) is the independent assertion of what a board shows.

## Still open

- **Tooling:** run the server and client suites from PowerShell, or through `npm run check` (Vitest's runner lookup fails under Git Bash's `/c/…` working directory). `tsc --noEmit` in `server/` doesn't cover the test configuration: `npm run typecheck` does, and is what found the one error above. Playwright's drag specs are timing-sensitive: run the full suite on mains power, with the machine awake.
- **After Batch 4:** the story's audit, the Reconciler's handoff and the Architect's two items above (the `GET /workflows` 400 and D6's wording), which are the normal closeout.
- **Test transport:** the contract tests and the shared fixture helper send through `tests/http.ts::connect`; a new contract test or helper does the same, where a bare `request(app)` opens a connection per request and brings the port problem back. The route tests still use `request(app)` and account for the roughly 850 ports a run holds.
