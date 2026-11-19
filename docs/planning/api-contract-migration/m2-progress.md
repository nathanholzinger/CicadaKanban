# M2 Progress and Retained Evidence

**Status:** Batch 1 implemented and verified, uncommitted; Batches 2–4 not started · **Plan:** [m2-items-and-projects.md](m2-items-and-projects.md) · **Written:** 2026-11-19 by the Coder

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

## Carried to later batches

- **Batch 2:** #13 (rename the `itemId` path-parameter constant), #14 (split `schemas/openapi.ts`, when the operation table first grows), #17's `resolveCreatePlacement`, #27's handler and test duplication, #28's `OkBody<Op>`, #29 and #33 (the one layer that runs `parseHierarchyShape`, once PUT has a parser), the domain-oriented hierarchy input.
- **Batch 3:** the project no-op path parsing, `lib/projectPosition.ts`, project captures and their own baseline.
- **Test tooling:** Vitest's runner lookup fails under Git Bash's `/c/…` working directory (`Vitest failed to find the runner`, before any test). Run the server and client suites from PowerShell, or through `npm run check`.
