# M3 Progress and Retained Evidence

**Status:** Batch 1 implemented and verified, uncommitted; Batches 2–4 not started · **Plan:** [m3-workflows-and-boards.md](m3-workflows-and-boards.md) · **Written:** 2026-11-19 by the Coder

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

## Still open

- **Tooling:** run the server and client suites from PowerShell, or through `npm run check` (Vitest's runner lookup fails under Git Bash's `/c/…` working directory). `tsc --noEmit` in `server/` doesn't cover the test configuration: `npm run typecheck` does, and is what found the one error above. Playwright's drag specs are timing-sensitive: run the full suite on mains power, with the machine awake.
- **Batches 2–4:** workphases, boards and columns, and the shared component and inventory review, per the plan.
