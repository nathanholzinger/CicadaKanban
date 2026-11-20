# M3 Progress and Retained Evidence

**Status:** Batches 1 (committed) and 2 (uncommitted) implemented and verified; Batches 3–4 not started · **Plan:** [m3-workflows-and-boards.md](m3-workflows-and-boards.md) · **Written:** 2026-11-19 by the Coder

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

All preserved, none corrected, and each is in [the migration's open questions](open-questions.md):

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

All preserved, none corrected. Each is in [the migration's open questions](open-questions.md):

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

## Still open

- **Tooling:** run the server and client suites from PowerShell, or through `npm run check` (Vitest's runner lookup fails under Git Bash's `/c/…` working directory). `tsc --noEmit` in `server/` doesn't cover the test configuration: `npm run typecheck` does, and is what found the one error above. Playwright's drag specs are timing-sensitive: run the full suite on mains power, with the machine awake.
- **Batches 3–4:** boards and columns, and the shared component and inventory review, per the plan.
- **Test transport:** the contract tests and the shared fixture helper send through `tests/http.ts::connect`; a new contract test or helper does the same, where a bare `request(app)` opens a connection per request and brings the port problem back. The route tests still use `request(app)` and account for the roughly 850 ports a run now holds.
