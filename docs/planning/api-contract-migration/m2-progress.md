# M2 Progress and Retained Evidence

**Status:** Batches 1–2 (committed) and 3 (uncommitted) implemented and verified; Batch 4 not started · **Plan:** [m2-items-and-projects.md](m2-items-and-projects.md) · **Written:** 2026-11-19 by the Coder

## Baseline

Batch 1 ran on `61053a95` (`api-contract-migration`, clean at the start), after the post-merge audit (`epic-3-5-merge-audited`). Tree ids: at the start `3edaeff041abf90224623adc41b80f16d05b2925`, at the end `15176e8dbd5c2a5645ac90fa905894b23ea06d81`. Its first gate was green before any edit: `contracts:check` current, and the corpus snapshot untouched by every change below.

Batch 3's record states its own baseline and takes its project captures before any project handler is edited (Nathan's ruling, 2026-11-19). Batch 1 characterized items only.

## Batch 1 — Characterization and shared item boundary

### Operations characterized

The four item operations Batch 1 covers, each through the real route with exact response and database-change snapshots (`server/tests/contracts/apiItemWrites.test.ts`, cases in `itemWriteCases.ts`, its own snapshot). **146 cases**, none with a test-plan ID, so none claims catalog coverage:

| Operation | Cases | Statuses captured |
|---|---|---|
| `POST /api/items` | 77 | 201 (26), 400 (46), 500 (5) |
| `PUT /api/items/:id` | 47 | 200 (22), 400 (21), 404 (1), 500 (3) |
| `POST /api/items/:id/comments` | 16 | 201 (3), 400 (5), 404 (1), 500 (7) |
| `DELETE /api/items/:id` | 6 | 204 (5), 404 (1) |

What they cover:

- **Create:** every field's accepted, ignored and refused forms (type, agent, project, parent, workphase, flag, title); parent-derived project and workphase; attached by default; terminal workphase (completion, no position); Unsorted; ignored placement fields (`position`, `anchorId`, `side`, `scopeWorkphaseIds`, `id`, `createdAt`); the lazy reindex disclosed on a 201; and 12 pairs of refusals that fix which one wins.
- **Edit:** field edits and their activity entries; empty and array bodies; the ignored workphase, anchor, position and project; detach, attach, reparent and clear-parent through the one primitive; the reindex disclosed on a 200; every refusal in the order it fires; the missing target before malformed fields; no write after a refusal.
- **Comments:** trimmed storage, ignored fields, every refused content form, the missing target first.
- **Deletes:** a leaf, a subtree with attached and detached children, a done item, and an item with a notification, a label, an attachment and activity (each cascaded), counted in the removed rows.
- **Body edges:** a missing body, JSON `null` and malformed JSON, on create, edit and comment.
- The harness asserts that a 4xx or 5xx writes nothing, so refusal/no-write is checked on every one of them.

**Not captured at this layer:** the depth-cap refusal on create and edit (the legal-parent helper's, with its own route tests), and the project operations (Batch 3).

### Accepted legacy findings

Captured as current behavior and not corrected. Each is an entry in [the migration's open questions](open-questions.md):

- **OQ1** (`POST` flag by truthiness): `"false"`, `"true"`, `1` attach a child; `null`, `0` detach one; any truthy value with no parent is refused; `""` with no parent stores clear.
- **OQ2** (`PUT` rename plus move): the notification reads `"Detached child" moved to "Active"` for an item renamed to `Renamed` in the same write.
- **OQ6** (non-string input): object and two-element array `title` on create and edit, and every non-string comment `content` (number, zero, false, object, array), end at the 500. `parentId`, `workphaseId`, `projectId`, `type`, `agentId` of the wrong type are 400s since the merge.
- **New: OQ12** (a number or one-element array `title` is stored changed: `7` → `"7.0"`, `["a"]` → `"a"`), **OQ13** ("A item cannot be its own parent"), **OQ14** (an agent-only assignment logs "Assigned to unassigned"), **OQ15** (a create stores an empty `description`/`assigneeType` as null, an edit as `""`).

### Changes

- **Reference checks moved (Nathan's ruling).** `referenceShapeError` and `namesARow` now live in the database-free `server/src/domain/references.ts`, so a schema can use them without importing the database (the generation boundary test enforces it). `getOrNotFound.ts` keeps `existsById`. Eight importers repointed; root `AGENTS.md`'s row-references bullet now names `domain/references.ts::referenceShapeError` and `getOrNotFound.ts::existsById`.
- **#12:** `schemas/common.ts::forbiddenPositionError` and `firstFieldError`; `parseHierarchyShape`, `parseItemMove` and `parseProjectMove` use them. A reference field's message is `referenceShapeError`'s. The fallthrough rethrows, as ruled. The one behavior difference from before: `parseProjectMove` used to answer a joined 400 for a failure no listed field matches, and now rethrows. No input reaches it (`parseParity.test.ts` probes 134 project bodies, all agreeing).
- **Pilot no-op path parsing:** the two `parseRequest(idParamsSchema, …)` calls in `routes/items.ts` (detail and move) are gone. The project one stays for Batch 3, when that handler is reopened.
- **#23:** `validateHierarchyRequest`'s order comment names the workphase-existence step.
- **`z.unknown()` required key:** a comment above `intentFields` and a probe in `conversionEdges.test.ts` (a missing key fails, `null` passes, and so does an in-memory `undefined`, which JSON can't carry).
- **Harness:** every fixture now creates one agent and one item type (`FixtureName` gains `agent`, `itemType`), and two variants exist: `parent-in-active` (the parent filed into the notifying workphase through the real move) and `item-dependents` (a notification, label and attachment on the moving item). `CompatibilityCase.method` allows `post`, `put` and `delete`. All are type or setup additions: no existing case, body or snapshot entry changed.

### Evidence

- **The existing snapshot is byte-identical:** `apiCompatibility.test.ts.snap` has no diff, and the corpus passed in CI mode (no writes) after each of the harness and refactor changes.
- **Corpus split (#15):** left alone, as ruled. The item-write cases have their own module, test and snapshot. The registration (`toBe(4)`) and discovery (`toHaveLength(54)`) tripwires still read the old list only, as they should until Batch 2 registers these operations. Batch 2 also adds these cases to the response-conformance loop.
- **Full gate:** `npm run check` passed with **server 698 tests in 31 files** (550 before: +1 conversion probe, +147 in `apiItemWrites.test.ts`), **client 1,110**, scripts 0 failures, docs 0 hits. `contracts:check`: both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` exited 0 and `tests/output/artifacts/.last-run.json` reads `passed` with no failed tests. The run's reporter prints no counts, so none is recorded here. No spec, helper or Playwright configuration changed.
- **`/code-review` at medium**, over the eleven source and test files changed: six findings, no correctness defect. Noted for later: `firstFieldError`'s default message calls `referenceShapeError` with a stand-in value and a non-null assertion, where a `referenceShapeMessage(field, nullable)` that `referenceShapeError` also calls would be cleaner and keep one source (Batch 2, with the next parser). The rest were the planned no-op path-parsing removal, the Architect's rethrow ruling, the harness's fixture requests using the imported `app` as `fixtures.ts` already does, setup through the real move route as every other fixture is built, and the pre-existing workphase-existence check that `resolveCreate` and `validateHierarchyRequest` both write.

## Batch 2 — Item create, edit, comments and delete

Baseline: `00fcdb40` (Batch 1, committed). Tree id at the start: `1e70172efcb1e7bf03ece045f551c156214ea5fb`; at the end: `3e88540e7fd4eac10b81303ab84bb2d263566f7e (taken before this line was filled in)`.

### Pre-replacement capture

Nine cases were added to the item-write corpus and captured against the Batch 1 routes before any route changed. They pin where a field's 400 sits among the row lookups: a missing parent row wins over a project or type shape; a missing project row over an agent shape; an agent shape over a missing workphase row; a missing type row over a workphase shape; on an edit, a missing parent row wins over an agent shape or a missing agent row, an empty title over an agent shape, and a parentless attach over an agent shape. The snapshot gained 9 entries and no existing entry changed. The corpus is now **155 cases** (`apiItemWrites.test.ts`).

### How the request checks moved

- **Create and edit read each field through its schema, at its old stage.** `schemas/items.ts` has `ItemCreate`, `ItemUpdate` and `CommentCreate`, and `schemas/common.ts::parseField` parses one field of an object schema on its own value, returning the typed value or the 400's message. A create's and an edit's 400s interleave with row lookups, so an aggregate parse up front would have reordered them; the route asks at the point each refusal has always come, and the field's shape has one source, the schema the document is generated from. Reference fields are typed (`string | null | undefined`) where they're used.
- **A field the route reads by truthiness, or hands to the database as it comes, stays `z.unknown()`** with a description of what a client should send, as the move's `anchorId` does: `title`, `description`, `assigneeType`, `isAttached` (on a create) and the comment's `content`. The document claims no type the route doesn't enforce. The create route reads `isAttached` by truthiness (a string `"false"` attaches) and passes the domain a boolean; the domain no longer sees a wire value.
- **#29 and #33 settled.** `parseHierarchyShape` runs once, at the route's layer (`parseItemMove` for the move, directly for the edit). `validateHierarchyRequest` no longer parses: it takes a domain `HierarchyRequest` (`domain/hierarchyRequest.ts`, a named anchor always carrying its side) and so can't throw. `schemas/items.ts::toHierarchyRequest` is where a parsed shape becomes one, and the one narrow cast: a named anchor reaches SQLite as the client sent it, with its existing binding failures. `itemHierarchy.ts` no longer imports from `schemas/`.
- **`resolveCreate`** takes domain inputs (a boolean flag, a shape-checked workphase) and no longer checks the workphase's shape; the route does, just before calling it. **`resolveCreatePlacement`** (#17) holds the create's append, terminal and attached-scope placement, moved out of the route verbatim.
- **Every refusal in the create and edit handlers** goes through one `refuse(res, message)`.
- **Behavior:** unchanged. The 155 captures, the 77-case Batch 1 corpus and every route test pass against their frozen snapshots in CI mode.

### Contract

- **Registered:** `POST /api/items` (201 `ItemWrite`, 400, 500), `PUT /api/items/{id}` (200 `ItemWrite`, 400, 404, 500), `POST /api/items/{id}/comments` (201 `CommentCreated`, 400, 404, 500) and `DELETE /api/items/{id}` (bodyless 204, 404, 500), with `ItemCreate`, `ItemUpdate`, `CommentCreate` and `CommentCreated`. Those four left `pendingOperations.json`; 46 remain pending.
- **`openapi.ts` split (#14).** Each resource's schemas, operations and input-only schemas are in `schemas/contract/{items,projects,workflows}.ts` (checked against `ContractModule` with `satisfies`, so the catalog keeps its literal names); `openapi.ts` assembles them and builds the document, its exports unchanged. #13: the path-parameter constant is `idPathParameter` in `contract/types.ts`.
- **Response association, both ways:** the conformance loop in `apiContracts.test.ts` runs all 232 cases (77 + 155) through the real route with the actual method, path and status. Each 2xx, 4xx and 5xx is validated against its status's schema, and the bodyless 204 is checked to have no body (the first one registered). Reindex disclosure is asserted present on exactly the two writes that reindexed (a create and an edit) and absent on every other successful item write.
- **Request agreement:** every item-write body in the corpus gets the same verdict from the Zod schema and the emitted document (`apiContracts.test.ts`), and `parseParity.test.ts` compares each field's own parse, the aggregate schema and the emitted document over 136 create and 99 edit bodies, without mutating them.
- **Registration tripwire:** `scope.size` is 8 (the four Batch 1 operations plus these four); `toHaveLength(54)` is unchanged.
- **Known disagreement:** the document describes each request as an object, so it rejects an array body that `PUT /items/:id` accepts as an empty edit (OQ16).

### Client

- `createItem` and `updateItem` take `CreateItemInput` and `UpdateItemInput`, derived in `transportTypes.ts` from `ItemCreate` and `ItemUpdate`: the reference fields come from the schema, and the fields the schema leaves open are named as what this client sends (a string, or null where an edit clears one). Every caller compiles unchanged.
- **Relaxation record:** `title`, `description` and `assigneeType` are narrower than the schema's `unknown`, and a create's `projectId`, `workphaseId`, `parentId` and `agentId` are `string` where the schema also allows null. `generationBoundary.test.ts` now checks at compile time that both aliases are assignable to their generated request types, so nothing the UI builds can be refused by shape.
- **#28:** `shared.ts::OkBody<Op, Status>` takes a fetcher's response from the generated operations; `fetchItem`, `moveItem`, `createItem` and `updateItem` use it. Runtime payloads are unchanged.
- MCP's `create_item`, `update_item` and `add_item_comment` mappings are untouched. The adapter checks for them go to M4 with the other tools.

### Evidence

- **Full gate:** `npm run check` passed: **server 708 tests in 31 files** (698 before: +9 corpus cases, +1 parity test), **client 1,110**, scripts 0 failures, docs 0 hits. `contracts:check`: both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` exited 0 and `tests/output/artifacts/.last-run.json` reads `passed` with no failed tests (counts aren't printed). No spec, helper or Playwright configuration changed, and no Playwright test needs updating.
- **`/code-review` at medium:** seven findings, no defect in what ships. Noted, not acted on: `parseField` and `firstFieldError` default a failure to the reference message, so a caller that adds a non-reference field must pass its message (every call site does); `isAttached`'s truthiness read sits in the route, away from the schema that documents it (a helper beside the schema would keep them in step); the conformance loop rebuilds the fixture after every successful write, which is why that test now has a 60 s timeout. The header comment in `domain/references.ts` ran long and was rewrapped. The comment route keeps its inline check and its OQ6 500s by design, and the client's narrower aliases are a subset by design (the compile-time check covers the one direction that matters).

## Batch 3 — Project reads and writes

Baseline: `be8f5074` (Batch 2, committed), with a clean tree. Tree id at the start: `3b3d1dbf3296ede27341a13f62f4a81161328e9d`; at the end: `a5e1a2969e892e1dafed1ca7ef3b9d396e6c48fa` (taken before this line was filled in). Per Nathan's ruling, this batch took its own captures before any project handler was edited.

### Pre-replacement capture

**83 cases** (`apiProjects.test.ts`, cases in `projectWriteCases.ts`, its own snapshot) were written and their snapshot captured while the only changes in the tree were the harness and the new test files; `git status` at that point listed no source file. None carries a test-plan ID, so none claims catalog coverage. They run against the handlers as Batch 2 left them, and passed unchanged after the handlers were reworked.

| Operation | Cases | Statuses captured |
|---|---|---|
| `GET /api/projects`, `/depth-cap`, `/{id}` | 7 | 200 (6), 404 (1) |
| `POST /api/projects` | 34 | 201 (12), 400 (17), 500 (5) |
| `PUT /api/projects/{id}` | 37 | 200 (16), 400 (17), 404 (1), 500 (3) |
| `DELETE /api/projects/{id}` | 5 | 204 (4), 404 (1) |

What they cover: the collection's order and a query parameter it ignores; the detail's nested workflows (one, none, a child); create and edit with every accepted, ignored and refused form of name, description and parent; blank names including a tab and a newline; append, reparent and keep-position ordering; the reindex disclosed on a 201 and on a 200; the depth cap through a new fixture variant (a chain of 12 under the foreign project): a parent one short of the cap accepted on create and edit, a parent at the cap refused on both, and a subtree whose height would pass it refused; multi-fault order (name before parent shape, shape before row); the missing target before malformed fields; no write after a refusal (asserted on every 4xx and 5xx); body edges (missing, JSON `null`, malformed); and four deletes that count each cascade (a leaf, a project with child projects, a workflow and nine items, a child, a project with its own workflow). The project move was already characterized (Batch 1's corpus) and keeps its asymmetry: no unused neighbor is validated.

### Accepted legacy findings

All preserved, none corrected. OQ6, OQ12, OQ15 and OQ16 now name the project routes too: an object or longer-array `description` reaches the 500 (OQ6), a number or one-element array `description` is stored changed (OQ12), an empty `description` is null on create and `""` on edit (OQ15), and `PUT /projects/{id}` takes an array body as an empty edit (OQ16). New: **OQ17**, a name is stored with its padding.

### How the request checks moved

- **`schemas/projects.ts`** has `ProjectCreate` and `ProjectUpdate`, parsed one field at a time through `parseField` at the stage each 400 has always come at, as the items are. A project's name is the one field a schema can hold to a type: `z.string().regex(/\S/)`, a string with something in it. `\S` and `trim()` read the same whitespace, which `parseParity.test.ts` checks on a space, tab and newline, NBSP and BOM, so the route's `isValidName` is gone and the name's 400s (`name is required` on create, `name cannot be empty` on edit) come from the schema with those messages named. A description stays `z.unknown()`. A parent is `optionalReferenceSchema`, and the route's own `parentError` helper is gone.
- **`lib/projectPosition.ts`** (#17's project half) holds `projectPositionScope`, `resolveProjectPosition` and `projectNeighborRefusal`, which carries the move's neighbor selection and messages: `prevId` is the neighbor when both name a project, and `nextId` is then not read. The route keeps only its calls.
- **`lib/parseRequest.ts::refuse`** is the one 400 helper both resource routes return on (it was local to `routes/items.ts`).
- **The pilot's no-op path parsing** is gone from the move handler, the last one (#27's handler half).
- **Behavior:** unchanged. All 83 captures, the 155 item captures, the Batch 1 corpus and every route test pass against their frozen snapshots in CI mode.

### Contract

- **Registered:** `GET /api/projects` (`ProjectList`), `GET /api/projects/depth-cap` (`ProjectDepthCap`), `GET /api/projects/{id}` (`ProjectDetail`, the row and its `Workflow`s), `POST /api/projects` (201 `ProjectWrite`), `PUT /api/projects/{id}`, `DELETE /api/projects/{id}` (bodyless 204), and the retained `PATCH /api/projects/{id}/move`, each with its 400, 404 and 500 where the route sends them. `/depth-cap` and `/{id}` are both registered; the response check prefers the exact path. The M2 pending list is empty and its key is gone: 40 operations remain pending (M3's 17 and M4's 23).
- **Response association:** the conformance loop now runs all **315** cases (77 + 155 + 83) through the real routes against their status's schema, including the project reindex disclosure both ways (present on exactly the create and the parent-change edit that reindexed, absent on every other successful project write). Request agreement covers every project body the same way.
- **Registration tripwire:** `scope.size` is 14. `scopeOf` now names no resource: it matches the fixture's own ids and the missing-row spellings, still without reading the document it checks, so it holds for M3's and M4's paths without an edit (#27).
- **Bruno:** the existing move scenario's mechanism is a table now. **Nine authored requests** (`items/create-item`, `get-item`, `update-item`, and all six `projects/*`) validate against their request schema, run unedited against the real route and meet the response schema, so no M4 scenario disposition is owed for items or projects. The five item requests Batch 2 didn't cover are included.

### Client

- `createProject` and `updateProject` take `CreateProjectInput` and `UpdateProjectInput`, derived in `transportTypes.ts` from `ProjectCreate` and `ProjectUpdate` (`name` and the references from the schema, the description named as what this client sends), replacing the pilot's last duplicated request declarations. `fetchProjects`, `fetchProjectDepthCap`, `createProject`, `updateProject` and `moveProject` take their responses through `OkBody`. `fetchProjects` still answers the hand-synced `Project[]` view model. Every caller compiles unchanged, and `generationBoundary.test.ts` checks both new aliases are valid wire requests.

### Evidence

- **Full gate:** `npm run check` passed: **server 802 tests in 32 files** (708 before: +84 in `apiProjects.test.ts`, +1 parity, +9 Bruno), **client 1,110**, scripts 0 failures, docs 0 hits. `contracts:check`: both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` exited 0 and `tests/output/artifacts/.last-run.json` reads `passed` with no failed tests (counts aren't printed). No spec, helper or Playwright configuration changed, and no Playwright test needs updating.
- **`/code-review` at medium:** six findings, no defect in what ships. By design or already recorded: the `unknown` description and its OQ6/OQ12 outcomes, the untrimmed name (now OQ17), the dropped no-op path parse, the pinned probe counts (the M1 tripwire style) and the client description alias, which the assignability check can't constrain because the schema leaves the field open. Acted on: the `parseRequest.ts` header read badly with `refuse` added, and was rewritten.

## Carried to later batches

- **Batch 4 / M4:** #27's remaining duplication (the twin `itemMove`/`projectMove` builders, the MCP text-result shape split between `mcpItemTools.ts` and `mcp.ts`, and the "names a row" check still written as `namesARow`, `projectPosition.ts::isNamed` and inline), the `isAttached` truthiness helper beside its schema, `parseField`'s default message for a non-reference field, and the MCP adapter checks for `create_item`, `update_item` and `add_item_comment`.
- **Test tooling:** Vitest's runner lookup fails under Git Bash's `/c/…` working directory (`Vitest failed to find the runner`, before any test). Run the server and client suites from PowerShell, or through `npm run check`.
