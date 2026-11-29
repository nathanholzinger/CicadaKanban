# HTTP Verb Convention for Writes

**Type:** tech-debt story. It changes the HTTP API the wiki describes, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-29 by the Architect · **Status:** deferred; not scheduled · **Sequenced:** after Epic 4 Story 1 closes (D4)

## Goal

Decide when the API uses PUT, PATCH and POST, write the rule down, and bring the routes in line with it.

Every `PUT /:id` route in the app behaves as a partial edit: a field the request leaves out keeps its stored value. HTTP defines that behavior as PATCH. A strict PUT replaces the whole resource with the body, so a field left out is cleared or defaulted. The app's behavior is what Nathan wants. Only the verb, and the missing written rule, are in question.

**Out of scope:**
- **Which fields a write accepts.** Feature stories own that. Epic 4 Story 1, for example, adds status and workphase to the item edit.
- **What a request's fields may contain.** That's the [API Request Hardening](hardening/api-request-hardening.md) story's.
- **Merging an edit route and its `/move` route.** The item endpoint split below stays.

## Inbound deferrals

- **From Epic 4 Story 1's Phase 0** (Nathan, 2026-11-29). While ruling which fields `PUT /items/:id` takes, Nathan set the item endpoint split: the edit route takes the item's own absolute values (title, status, workphase, parent, attachment and the rest), and `/move` takes the same values plus placement relative to another row (anchor and side). Neither takes a raw position. Nathan asked for the verb question as its own story: adopt the conventional use of the verbs, or define when this app uses each. [Story 1's Phase 0](../epic-4-stories/story-1-status-model.md#phase-0--decisions)

## Where things stand

Recorded 2026-11-29. Grooming re-checks each point against the current code before batch 1 starts.

- **Eight `PUT /:id` routes, all partial edits.** Each keeps an omitted field (`value ?? stored`, or `!== undefined` before it sets a field):
  - `PUT /agents/:id`, `/boards/:id`, `/columns/:id`, `/items/:id`, `/item-types/:id`, `/projects/:id`, `/workflows/:id` and `/workphases/:id`.
- **`null` is read two ways.** RFC 7396's merge patch reads `null` as "clear this field". Several of these routes read it as "left out" (`name ?? stored`). Wiki api-standards §2.2 already refuses `null` where a field doesn't take it, so this rarely shows, but D1's rule should say what `null` means.
- **The PATCH routes are of three kinds:**
  - placement relative to another row: `PATCH /items/:id/move` and `PATCH /projects/:id/move`;
  - a batch of absolute positions: `PATCH /workphases/reorder` and `PATCH /columns/reorder`;
  - actions: `PATCH /notifications/:id/read` and `PATCH /notifications/read-all`.

  The test-only routes under `/api/test` are PATCHes too.
- **Nothing outside this repo calls the API.** It runs on localhost for one user. A rename can land in one change, with no period where both verbs must work.

## Decisions

All open, for Nathan.

**D1. The convention.**
- **(a) The conventional use.** PATCH for a partial edit, and PUT only for a full replacement, which no route does today. All eight `PUT /:id` routes become `PATCH /:id`.
- **(b) The app's own seam, written down.** Keep PUT for a partial edit, and state that rule in wiki api-standards and `server/AGENTS.md`.
- **Lean: (a).** It's what a reader, a new agent session or an outside tool expects. With no outside callers, the cost is one sweep, and the contract tests find every spot the sweep misses.

**D2. The verb for `/move`.** Under (a), each of items and projects has two PATCH routes: the edit, and the placement operation.
- **Keep `PATCH /:id/move`.** It changes the row, and it's already PATCH.
- **Or `POST /:id/move`,** the usual verb for an action URL.
- **Lean: keep PATCH.** Changing it adds churn that no reader gains from.

**D3. The reorders and the notification actions.** D1's written rule has to classify them, even if they don't change.
- **Lean: leave them as they are.** A reorder sets the positions it names, and marking notifications read is a partial edit of their `isRead`. Both fit PATCH.

**D4. When it runs.** Story 1 rewrites `PUT /items/:id` (status and workphase) and its tests.
- **After Story 1 closes:** no churn in the middle of the epic. Story 1's new tests are swept with the rest.
- **Before Story 1's Phase 4:** Story 1 writes against PATCH once, but its wiki and test-plan phases name PUT first, and Story 1 waits on this story.
- **Lean: after Story 1 closes.** The sweep is mechanical either way.

## Work, in batches

### Batch 1 — the rule *(no code)*

1. Confirm "Where things stand" against the current code: each `PUT /:id` is still a partial edit, and no route replaces the whole resource.
2. Nathan rules D1–D4.
3. The PO writes the verb rule into wiki api-standards as a `**Planned:**` passage: which verb a write uses, and what a field left out and a `null` field mean.

**Stop:** Nathan reviews the passage.

### Batch 2 — the sweep *(Coder)*

Only under D1 (a), or for the routes the rule renames.

- **Server:** each route's verb, and its registration in `server/src/schemas/contract/`. Run `npm run contracts:generate`, then `npm run contracts:check`, and commit `server/contracts/openapi.json` and `client/src/api/generated.ts`.
- **Client:** the API wrappers that send PUT. The generated types are keyed by operation name, so they barely change.
- **MCP:** `update_item`'s request in `server/src/lib/mcpTools.ts`.
- **Bruno:** each update request's method and its `docs` block.
- **Server tests:** route tests, fixtures, the compatibility fixture, and the operation-metadata and MCP contract tests. The compatibility snapshots don't name a method.
- **Playwright:** the shared helpers and the specs that send PUT directly. The helpers seed nearly every spec, so this batch takes the full `npm run test:e2e`.
- **The old verb:** check what a PUT to a renamed route now answers, and that it follows wiki api-standards §3.
- **`server/AGENTS.md`:** the convention line, under "Shape", in the same change.

**Stop:** the root `npm run check`, then the full E2E run.

## Code map

From the 2026-11-29 survey. The Coder keeps it current.

| File | Batch | Change |
|---|---|---|
| `server/src/routes/` `agents.ts`, `boards.ts`, `columns.ts`, `items.ts`, `itemTypes.ts`, `projects.ts`, `workflows.ts`, `workphases.ts` | 2 | The edit route's verb |
| `server/src/schemas/contract/`, the same eight resources | 2 | Each edit's registered method |
| `server/contracts/openapi.json`, `client/src/api/generated.ts` | 2 | Regenerated |
| `client/src/api/` `agents.ts`, `boards.ts`, `columns.ts`, `items.ts`, `itemTypes.ts`, `projects.ts`, `workphases.ts` | 2 | The request's method |
| `server/src/lib/mcpTools.ts` | 2 | `update_item`'s method |
| `bruno/` `boards/update-board.bru`, `columns/update-column.bru`, `items/update-item.bru`, `projects/update-project.bru` | 2 | Method and `docs` block |
| `server/tests/fixtures.ts`, `contracts/compatibilityFixture.ts`, `contracts/mcpTools.test.ts`, `contracts/operationMetadata.test.ts` | 2 | The method they send or expect |
| `server/tests/routes/` `boards`, `columns`, `items` (with its `attached`, `crossProject`, `hierarchy` and `workphase` suites), `itemTypes`, `projects`, `workflows` and `workphases` tests | 2 | The method they send |
| `tests/helpers/seed.ts`, `tests/helpers/apiWriteScenario.ts` | 2 | The method they send |
| `tests/api/` `attachedChildren.spec.ts`, `boards.spec.ts`, `projects.spec.ts` | 2 | The method they send |
| `server/AGENTS.md` | 2 | The convention line |

## Acceptance

- The root `npm run check` passes, including `contracts:check`, `routeDiscovery.test.ts`, `brunoRequests.test.ts` and the MCP contract test.
- The full `npm run test:e2e` passes.
- Wiki api-standards states the verb rule, and no route departs from it.

## Open questions

- **For Nathan:** D1–D4.

## Triage

## Handoff

- **For the PO:** the verb rule in wiki api-standards, and the route names in wiki api-standards, boards-columns-unsorted, item-positioning and project-tree.
- **For the Test Planner:** the route name in the item-positioning catalog's reindex part.
- **For the Architect:** the route name in root `AGENTS.md`'s hierarchy-write guardrail.
- **For later work:** a new write route follows the written rule.
