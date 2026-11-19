# M2 Progress and Retained Evidence

**Status:** Batches 1–3 (committed) and 4 (uncommitted) implemented and verified · **Plan:** [m2-items-and-projects.md](m2-items-and-projects.md) · **Written:** 2026-11-19 by the Coder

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

## Batch 4 — Maintenance check and handoff

Baseline: `50569262` (Batch 3, committed), with a clean tree. Tree id at the start: `404613a1152f7c9b712bf7bb3682a6d7d7bf4021`; at the end: `c8e89d4d4e226942de4a1e9d22137579cc482416` (taken before this line was filled in).

### The reversible maintenance exercise

`npm run contracts:drill` was run first as it stood, on the clean tree, to confirm it still measures what it did after three batches of refactoring. It did: all three experiments passed (an optional request field reaching real parsing and the types; a required response field failing the real response and the consumer types; a field made non-null failing the unchanged compatibility case and the consumer types).

It then found a gap those three can't. A create and an edit parse their fields one at a time, so a typed field added to `ItemCreate` or `ProjectCreate` reaches the document and the generated types whether or not the route reads it. Nothing failed. Two additions close it:

- **`requestEnforcement.test.ts`** takes every field each of `ItemCreate`, `ItemUpdate`, `ProjectCreate` and `ProjectUpdate` holds to a type (found by asking the schema, not from a list), sends the real route a mistyped value, and requires a 400 whose message names the field. A field the schema leaves `z.unknown()` has no type to hold and is skipped.
- **A fourth drill** adds `clientNote: z.string().optional()` to `ProjectCreate`, regenerates, and confirms the types gained the field and the enforcement test fails naming it. On the unedited schemas the test must first pass, so a skipped run can't pass for a detection.

The drill's result with all four experiments: every one detected, exit 0. **Restore verified:** a failed run of the new drill (a line-ending mismatch in my first edit, since fixed) left a tree id identical to the one before it; after the passing run no source file, generated artifact or temporary test names `clientNote` or `contractNote`, and `contracts:check` reports both artifacts current.

### Generation imports no database

`generationBoundary.test.ts` checks it three ways and passes: the recursive import scan over `schemas/` (including `schemas/contract/`) and `domain/` (including `references.ts` and `hierarchyRequest.ts`), which allows only Zod and neutral modules; the positive control that opening the database module at a directory path fails; and normal freshness run in a subprocess whose `DB_PATH` is a directory.

### Roadmap D6 decision

**Not triggered; no `zod-openapi` trial.** Across the 30 components the migrated operations use, the only one whose input and output forms differ is `IdParams`, which no operation names (a path parameter's metadata carries its binding). `Id`, the one component used both as a request and as a response, converts identically both ways. No request schema has a default, a transform or coercion; the fields read by truthiness are `z.unknown()`, which is one form. Component-context machinery, general parameter conversion and library workarounds have not been needed: ordinary method/status/parameter metadata, 201, bodyless 204 and the error envelope all assembled from native conversion. `conversionEdges.test.ts` pins the finding ("no shared component needs different input and output forms"): a component used both ways whose forms differ, or any other that differs, fails it, which is the cue for the trial. The roadmap's D6 outcome line is the Architect's to write (handoff below).

### Retained declarations, audited

| Declaration | Disposition |
|---|---|
| `Side`, `PositionScope` | One source each, the tuples in `domain/positioning.ts`; the server's `positionResolver.ts` and `itemPositionScope.ts` only re-export the types, the generated types come from the schemas built on the tuples, and the client's `PositionScope` and `MoveItemInput` derive from them. `generationBoundary.test.ts` already checked server/client agreement. |
| Client `DropSide` | **Removed as redundant:** a second spelling of `'before' \| 'after'` whose own comment says it is what a move request carries. It now derives from the generated `Side`. A test-local `Anchor` literal in `itemWriteReconciliation.test.ts` is left (test-only). |
| Server `ReindexedPosition`, the wire `ReindexedPosition` schema, the client's derived type | **Intentionally different, now independently checked:** the server's arithmetic type stays off the HTTP schemas (root `AGENTS.md`), so the pair gets a compile-time equality check against the generated declaration. The client's is derived. |
| `HierarchyInput` (wire, `anchorId` and `side` unknown) and `HierarchyRequest` (domain, a string and a `Side`) | Intentionally different; `toHierarchyRequest` is the one place one becomes the other, with the one narrow cast. |
| Client `Project` and `Item` view models | Hand-written on purpose. A compile-time check now says the client `Project` equals the wire `Project`, and that a wire `Item` is a valid client `Item` (the client leaves `depth` and `positionScope` optional where a response always carries them). |
| `namesARow` (`domain/references.ts`) and `isNamed` (`projectPosition.ts`) | Different meanings, kept: the first is "not null and not undefined" after a shape check; the second is "a string, empty included". |
| The twin `itemMove` and `projectMove` case builders in `compatibilityCases.ts` | Left: they belong to the frozen characterization, differ in path and default target, and merging them gains nothing a snapshot would see. |
| The MCP text-result shape split between `mcpItemTools.ts` and `mcp.ts` | Left for M4 with the other tools' adapter checks. |

Two smaller cleanups from the Batch 2 and 3 reviews: `parseField` now takes its message as a required argument and reference fields use `parseReferenceField`, so a non-reference field can't get a reference message; and `createAttachedFlag` puts the create's `isAttached` truthiness read beside its schema, pinned by the corpus's `OQ1` cases.

### Reconciler handoff

Over the whole M2 range (`61053a95` to the working tree):

- **No existing snapshot entry changed.** `apiCompatibility.test.ts.snap` has no diff. The two new snapshots (`apiItemWrites`, `apiProjects`) carry no case IDs and claim no coverage; `server/tests/contracts/` is not a counting surface.
- **No ID-bearing line of an existing test was touched**, and no product route test, client test or Playwright spec changed. The existing test files that changed are contract and migration tests (`apiContracts`, `parseParity`, `conversionEdges`, `generationBoundary`, `routeDiscovery`), the corpus harness and its case types (type and fixture additions only), and one comment in `positionResolver.test.ts`.
- **No ID-only metadata correction is owed, and no case's status is touched.** The Reconciler has nothing to write for M2 beyond confirming this.

### Living-docs handoff

- **Behavior decisions:** none shipped. Every legacy behavior found is preserved and listed as OQ1–OQ17 for the PO, after M5.
- **Planned wiki passages now built:** none.
- **Docs I don't own that my changes made wrong:** none found. Root `AGENTS.md` had one statement made false, the pointer to `referenceShapeError`, fixed in Batch 1 and listed there. `.claude/guides/error-handling-patterns.md`'s worked example still matches `routes/projects.ts`.
- **For the Architect, at close:** (1) the root `AGENTS.md` row-references bullet: a schema's shape check gets its message from `domain/references.ts` (through `parseReferenceField` and `firstFieldError`) as a route's check does; consider adding to its conventions that a create's or an edit's typed field is read one at a time and `requestEnforcement.test.ts` is what proves the route reads it. (2) The roadmap's D6 outcome (above). (3) The roadmap status and M3's receiving list: item and project component names, the status associations in `schemas/contract/{items,projects}.ts`, the client's derived aliases and their recorded relaxations, and the explicit legacy exceptions (OQ1–OQ17).
- **For M3/M4 as receivers:** the pattern to follow is `schemas/contract/<resource>.ts` plus a corpus captured before the handler changes; the Bruno table, `scopeOf` and the conformance loop pick a new resource up without editing; and `requestEnforcement.test.ts`'s `requests` list takes each new request schema.
- **Audit:** the range for the story audit is `epic-3-5-merge-audited` to the working tree, per the roadmap. The Auditor runs it; nothing here claims a sign-off.

### Evidence

- **Full gate:** `npm run check` passed: **server 807 tests in 33 files** (802 before: +4 enforcement, +1 D6), **client 1,110**, scripts 0 failures, docs 0 hits. `contracts:check`: both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree, on mains power with the machine awake: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. Two earlier full runs the same day, on battery, failed 4 and 2 timing-sensitive drag specs (DRAG-7.10, 7.16, 2.17 and DRAG-8 variants); the same specs failed identically at the committed Batch 3 tree with this batch stashed, and passed in this run, so the cause was the machine's power state, not a change here. No spec, helper or Playwright configuration changed.
- **`/code-review` at medium:** seven findings. Acted on: the D6 check now reads request forms for requests and output forms for responses and names an unregistered schema; the enforcement test requires the 400 to name the field; a helper sat between imports. By design: `DropSide` importing the generated `Side` (the same direction `client/src/types.ts` already takes, and the meaning is the request's), and the drill's single-match edit (the update schema's name is `projectNameSchema.optional()`, which the pattern doesn't match).

## Audit fixes

Source: [the M2 story audit](../../audits/code-quality-audit-api-contract-migration-m2.md), findings #1–3. All three are in `server/tests/contracts/`; no application code, product test or Playwright spec changed. The close-out rows are the Auditor's to check against the code.

Baseline: `d7d0eb8b` plus the audit commit, with a clean tree. Tree id at the start: `8d84512df91323acf7c37f94c8e7cdbc03d5776d`; at the end: `e29fcb6c545da59ca18455725f06bc2d89b87ea0` (the audit's untracked scope folder left out of both).

- **#1 (Fix Now), the item-write test header:** `apiItemWrites.test.ts` no longer says its operations lack schemas. It now says `apiContracts.test.ts` checks the same cases against the response contracts. Comment only.
- **#2 (Fix Now), the case title:** `itemWriteCases.ts`'s case is now "root item naming a null workphase and a false attachment flag", and its snapshot key in `apiItemWrites.test.ts.snap` was edited by hand to match. No `-u`; the request and the captured payload are unchanged. A `CI=true` run of the file passes with no snapshot written or obsolete, and the snapshot file's diff is that one line.
- **#3 (Watch List, an optional finding pulled in):** `items/move-item.bru` is a row of `apiContracts.test.ts`'s Bruno table, with the variables, `ItemMove` request schema and status 200 the separate test used, and the separate test is deleted. The table's comment still holds, and `readFile` is still used elsewhere in the file.

**Evidence:** `npm run check` passed: server 807 tests in 33 files (the deleted test's work is now a table row, so the count is unchanged), client 1,110, scripts 328, docs 0 hits. `/code-review` at medium found no defect; its two notes concern the table runner's existing handling of a body it can't match and of a new unresolved Bruno variable, which this change doesn't alter, so nothing was acted on. E2E not run: the changes are test-only, in `server/tests/contracts/`.

## Still open after Batch 4

- **M4:** the MCP adapter checks for `create_item`, `update_item` and `add_item_comment`, and the MCP text-result shape split between `mcpItemTools.ts` and `mcp.ts`.
- **Test tooling:** Vitest's runner lookup fails under Git Bash's `/c/…` working directory (`Vitest failed to find the runner`, before any test). Run the server and client suites from PowerShell, or through `npm run check`. Playwright's drag specs are timing-sensitive: run the full suite on mains power, with the machine awake.
