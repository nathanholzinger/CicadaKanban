# Ordering of the API's Item Lists

**Type:** tech-debt story. If it changes what a route returns, it closes by the full story-done checklist, audit included · **Written:** 2026-11-29 by the Product Owner · **Status:** deferred; not scheduled · **Sequenced:** after Epic 4 Story 1, which adds a list that promises no order, and best groomed after Story 3, which decides whether items have a second position, since the answer depends on which orders exist

## Goal

Decide, for each list the API or an MCP tool returns, whether the API sorts it and promises that order, or promises none and leaves the sorting to the caller. Write each answer into the wiki as a rule a caller can rely on, and build it where the rule needs code.

**Why:** an agent reads a list as text in its context, so the order it arrives in carries meaning, and a UI sorts for itself. A list that mixes orders can't be one sorted list. A workflow's items hold the workflow's order for Free Backlog and Active items, an order among siblings for Attached ones, and completion time for Done ones, and a caller can't tell which applies without the `positionScope` each carries.

**Out of scope:**
- **The orders themselves.** Wiki positioning §1 and §6, item-positioning and project-tree §4 state them. This story decides which lists promise one.
- **Filters and paging.** [Filters for a Workflow's Item List](workflow-items-filters.md) owns the filters, and paging isn't planned.
- **How the client sorts.** It uses wiki positioning §1's tie-break, and keeps it.

## Inbound deferrals

- **From Epic 4 Story 1's Phase 1** (Nathan, 2026-11-29). Wiki boards-columns-unsorted §3a says `GET /api/workflows/:id/items` promises no order, and a caller orders by `position` within each `positionScope`. Nathan accepted that for now, and asked for this story to decide when the API sorts and when it promises nothing. [Story 1's plan](../epic-4-stories/story-1-status-model.md)
- **What already promises an order.** Wiki project-tree §4 says `GET /api/projects` lists projects in position order, then creation time, and the sidebar shows each project's children so. A rule written here has to agree with it.

## Decisions

All open, for Nathan. Each carries the PO's lean.

**D1. Which lists promise an order.**
- **(a) Every list.** The API sorts each one, and says by what.
- **(b) A list of one scope.** A list promises an order where one order serves every caller: a project's siblings, an item's attached children. A list of mixed scopes promises none, and carries what a caller needs to sort it, `position` and `positionScope`.
- **(c) No list.** Every caller sorts.
- **Lean: (b).** A mixed list has no one right order, so a promise would favor one caller. A list of one scope has one, and promising it costs nothing a caller wants back.

**D2. Whether a mixed list gets an order anyway,** for an agent reading it as text.
- **(a) None.** The caller sorts.
- **(b) One fixed, documented order,** such as each parent before its children, siblings by position, and Free items by their workflow's order.
- **(c) A `sort` parameter,** so a caller names the order it wants. It would join the filters story's parameters.
- **Lean: (a) for now.** The Inbox epic's cross-project lists are the first that would need one, so revisit it there.

**D3. The tie-break and the Done order** in any list that promises one.
- **Lean:** wiki positioning §1's tie-break, position and then creation time, for every promised order. A Done list follows whatever order wiki item-positioning §6 gives Done lists when this story is groomed.

**D4. Where the rule lives.**
- **Lean:** a section in wiki api-standards, since every feature's lists follow it, and each feature's page says which of its reads promise an order and which don't.

## Work, in batches

### Batch 1 — the rules *(no code)*

1. **The Architect inventories** every list a route or an MCP tool returns, and the order each returns today, by design or by accident. It notes which callers rely on it, such as the client's own sort or an MCP tool's text.
2. Nathan rules D1–D4.
3. The PO writes the rule, as `**Planned:**` passages, into api-standards and into each feature page that holds a list read.
4. The Test Planner writes the cases.

**Stop:** Nathan reviews the passages and the cases.

### Batch 2 — the build *(Coder, only where a rule needs code)*

- Sort the lists D1 says promise an order, in the route or the tool, by D3's order.
- Say in each route's contract, and in each MCP tool's description, whether the list is ordered, so a caller reads it without the wiki.
- Route tests for each promised order, including an exact tie, and a test that a list promising none says so in its contract.
- Update Bruno's requests where an example shows an order.

**Stop:** the root `npm run check`, then the touched E2E areas.

## Code map

Filled in at grooming, from Batch 1's inventory.

## Acceptance

- Every list read, REST and MCP, either promises an order that a test proves, or says in its contract and in the wiki that it promises none.
- No list's order depends on an accident of how it's stored.
- The root `npm run check` passes, and so do the touched E2E areas.

## Open questions

- **For Nathan:** D1–D4.
- **For the Architect:** the inventory in Batch 1.

## Triage

## Handoff

- **For the Inbox epic:** a cross-project list applies D1's rule when it's added, and D2 is revisited with it.
