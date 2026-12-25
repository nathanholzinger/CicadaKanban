# Filters for a Workflow's Item List

**Type:** tech-debt story. It changes what an API route returns, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-29 by the Architect · **Status:** deferred; not scheduled · **Sequenced:** after Epic 4 Story 1, which adds the route

## Goal

Add optional query parameters to `GET /workflows/:id/items`, and the same inputs to MCP's `list_workflow_items`, so a caller can narrow the list. It starts with Done items:
- leave Done items out;
- keep only the Done items completed after a given date, or within a given span of time back from now.

With no parameters, the route returns what Story 1 builds: every item of every project that owns or inherits the workflow, in every status, attached items included.

**Why:** an agent reads this list as text in its context, and Done items pile up. An agent picking up work rarely needs the Done history, and one reporting on recent work needs only the latest of it.

**Out of scope:**
- **Other filters,** such as project, type, label, sorting and paging. D1's shape should leave room for them.
- **A list across projects or workflows.** That's the Inbox epic's.

## Inbound deferrals

- **From Epic 4 Story 1's Phase 0** (Nathan, 2026-11-29). Story 1 splits the workflow read: `GET /workflows/:id` returns the workflow and its workphases, and `GET /workflows/:id/items` returns its items, Done included for now. Nathan asked for this story to add the filters, starting with the Done ones. [Story 1's Phase 0](../epic-4-stories/story-1-status-model.md#phase-0--decisions)

## Decisions

All open, for Nathan.

**D1. The parameters' shape.**
- **(a) A status filter and a completion bound:** `status`, one or more of `backlog`, `active` and `done`; `completedAfter`, a date; and `completedWithin`, a span back from now. Leaving Done out is `status=backlog,active`.
- **(b) Parameters for Done alone:** `includeDone` (true when left out), `doneAfter` and `doneWithin`.
- **Lean: (a).** The same parameter serves an agent that wants only Backlog, and each bound's name says what it filters. Batch 1 also fixes how a list is written in a query: repeated, or comma-separated.

**D2. What a completion bound does to items that aren't Done.**
- **Lean: it narrows only the Done items.** Backlog and Active items stay unless the status filter leaves them out, so "open work plus last week's Done" is one call.

**D3. The formats.**
- **The date:** the API's own timestamps are integer milliseconds since the epoch, as `completedAt` is. A query is typed by a person or an agent, who write an ISO 8601 date more reliably than an epoch count.
- **The span:** counted back from the server's clock, which spares an agent that doesn't know the current time from working out a date. ISO 8601 durations (`P7D`, `PT12H`) are a standard that a validator can check, and agents know them.
- **Lean:** ISO 8601 for both, with a 400 for anything else. The response's timestamps don't change. Both bounds in one request contradict each other, so they're a 400 too.

**D4. Which status and completion time an attached item is filtered by.** Each item carries its own `status` and its `effectiveStatus`. An attached item can read as Done through an ancestor while its own status is earlier, and then it has no completion time of its own, since `completedAt` follows an item's own status.
- **Lean: filter by `effectiveStatus`,** what the UI shows, so an attached item leaves the list with its Done parent.
- **For a bound:** use the item's own `completedAt` when its own status is Done. Otherwise use the nearest attached ancestor's whose own status is Done.

**D5. A gap in the tree.** The list carries each item's `depth`. A filter can leave out a Done parent and keep its detached child that's still open.
- **Lean: keep the child as it is,** with no ancestors added for context. A caller that needs the parent reads it with `get_item`.

## Work, in batches

### Batch 1 — the rules *(no code)*

1. Check the route and its membership as Story 1 built them.
2. Nathan rules D1–D5.
3. The PO writes the parameters, as `**Planned:**` passages, into the wiki page that holds the workflow read: each parameter, its format, what leaving it out means, how they combine, and the 400 for an invalid value, in wiki api-standards §7's order.
4. The Test Planner writes the cases.

**Stop:** Nathan reviews the passages and the cases.

### Batch 2 — the build *(Coder)*

- **The query schema** in `server/src/schemas/workflows.ts`, read with the shared `parseRequest` as the workflow list reads its `projectId`, and registered in `server/src/schemas/contract/workflows.ts`. Run `npm run contracts:generate`, then `npm run contracts:check`.
- **The filter,** in the route, after Story 1's membership: by `effectiveStatus`, and by the completion time D4 picks.
- **MCP:** `list_workflow_items` gains the inputs, forwarded as they are so the REST route does the refusing. Its description tells an agent picking up work to leave Done out.
- **Bruno:** a request for the item list with an example filter, beside `bruno/workflows/get-workflow.bru`.
- **Tests:** route tests for each parameter and each combination D2 rules; a 400 that names the parameter, with no other effect, for each invalid value; the contract suites; and a Playwright API spec for each case.

**Stop:** the root `npm run check`, then the touched E2E areas.

## Code map

Planned, from the files Story 1's plan names. The Coder confirms them against what Story 1 built.

| File | Batch | Change |
|---|---|---|
| `server/src/schemas/workflows.ts` | 2 | The query schema |
| `server/src/schemas/contract/workflows.ts` | 2 | The route's parameters |
| `server/src/routes/workflows.ts` | 2 | The filter |
| `server/contracts/openapi.json`, `client/src/api/generated.ts` | 2 | Regenerated |
| `server/src/lib/mcpTools.ts` | 2 | `list_workflow_items`' inputs and description |
| `bruno/workflows/` | 2 | An example request |
| `server/tests/routes/workflows.test.ts`, `server/tests/contracts/` | 2 | Route and contract coverage |
| `tests/api/` | 2 | The cases' API specs |

## Acceptance

- With no parameters, the list matches Story 1's.
- Each parameter, and each combination D2 rules, returns the items its passage says. An invalid value is a 400 that names the parameter.
- The root `npm run check` passes, and so do the touched E2E areas.

## Open questions

- **For Nathan:** D1–D5.

## Triage

## Handoff

- **For later filters:** add each as another parameter under D1's shape.
