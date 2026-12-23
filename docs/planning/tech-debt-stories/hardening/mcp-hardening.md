# MCP Hardening

**Type:** hardening story. A fix that changes what the MCP tools send or answer closes by the full story-done checklist, audit included; a fix to tests or docs alone closes by a tech-debt story's checks · **Written:** 2026-12-22 by the Architect, from Epic 4 Story 5's Phase 6 (Nathan) · **Status:** deferred; not scheduled

## Goal

Decide how the MCP tools are specified and proved, then prove them that way. The tools (`server/src/lib/mcpTools.ts`, served over stdio by `server/src/mcp.ts`) wrap the REST API, and today only server tests check them:
- `server/tests/contracts/mcpTools.test.ts` checks each tool's arguments against the REST request it makes;
- `server/tests/contracts/mcpStdio.test.ts` runs the real `mcp.ts` over its stdio transport against a test backend, for listing, calls and error delivery;
- a few route tests drive a tool's adapter against the app (`callMcpTool`).

**When:** Nathan plans it for after the app is dogfoodable, once this app's own work is managed in it and agents use the MCP tools (2026-12-22).

## Inbound deferrals

From [Epic 4 Story 5](../../epic-4-stories/story-5-free-quick-items.md), Phase 6 (Nathan, 2026-12-22).

- **STAT-3.16's test, held back: the MCP tools take the tracking as `tracking_mode`.**
  - **Where:** `server/src/mcp.ts:10` sends every call to `http://localhost:3001/api`, the dev server. A Playwright run's servers answer on 3010 and up (`tests/helpers/slots.ts`), so a Playwright test can't reach the tools.
  - **The clause:** STAT-3.16's Then. `create_item`, `update_item` and `move_item` each save the choice their `tracking_mode` names.
    - `server/tests/routes/items.tracking.test.ts:268` drives the three tools' adapters against the app, and checks each saved choice.
    - No test sends the three over the stdio transport.
    - Nathan kept the case `Open` until this story settles how an MCP case is proved.
  - **Fix:** settle the Open question first. If the case stays, either:
    - add STAT-3.16's three writes to `mcpStdio.test.ts`, whose harness already reaches a test backend with `mcp.ts`'s address unchanged (`mcpStdioPreload.mjs`), so no app change is needed;
    - or rule that the adapter test proves an MCP case.
  - **Level:** the test plan, then the tests. **Owner:** a question for Nathan and the PO first, then the Test Planner and the QA Engineer.

From [Epic 4 Story 5's close](../../epic-4-stories/story-5-close.md) (Nathan, 2026-12-22): two findings from [its audit](../../../audits/code-quality-audit-epic-4-story-5.md), lines as of `88112590`.

- **STAT-3.16's adapter test copies the MCP-over-the-app caller, and the copy has lost the original's checks** (#13).
  - **Where:** the source is `server/tests/contracts/mcpTools.test.ts::httpApi` (535-544), with its result parse at 563, 570 and 575. The copy is `server/tests/routes/items.tracking.test.ts`'s `api` and `itemIn` (270-279), the test the entry above names.
  - **Problem:** the copy drops the `assertResponse` contract check and the `` ?? `API error ${status}` `` fallback, so an error body with no `error` field throws `undefined`. It also drops the 204 → `null` handling. `testing-strategy.md` puts "the MCP tools agree with their operations" in the contracts layer.
  - **Fix:** with the entry above. Either one app-backed `ApiCaller` builder and result parser in a shared test module, with the contract check optional, called by both files; or move the test beside `httpApi` in `mcpTools.test.ts`. **Level:** tests. **Owner:** the Coder.
- **An MCP tool called with no arguments answers with a raw internal error** (#41, Informational). `server/tests/contracts/__snapshots__/mcpStdio.test.ts.snap:678-693` records it on purpose, as an error result. **Fix:** if this story touches argument handling, a tool's missing arguments answer with the message a missing field gets. **Level:** code. **Owner:** the Coder.

Related, held elsewhere: [API Test Hardening](api-test-hardening.md) holds W5 and the E2E Smoke Suite audit's #13, both on how `mcpTools.test.ts` compares a tool's nullable arguments.

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `server/src/mcp.ts`: the stdio server, and the API address it calls.
- `server/src/lib/mcpTools.ts`: the tools and their adapters, each wrapping a REST route.
- `server/tests/contracts/mcpTools.test.ts` and `mcpStdio.test.ts`, with `mcpStdioPreload.mjs`: the tools' checks without a transport, and over stdio.

## Amendments

- **2026-12-22:** written by the Architect. STAT-3.16's test is its first entry, held back from Story 5 by Nathan, with his question on whether the tools belong in the wiki and the test plan.
- **2026-12-22:** received two findings from Epic 4 Story 5's code quality audit (Nathan, at its close): STAT-3.16's copied caller (#13) and a tool's missing arguments (#41). No test changed with this deferral.

## Open questions

- **For Nathan, then the PO and the Test Planner: whether the MCP tools are specified in the wiki and the test plan at all.** Nathan is on the fence (2026-12-22). What's there now stays until this story rules:
  - the wiki README names a caller of the MCP tools among those a rule is written for;
  - item-status §3.4 names `tracking_mode`, and five pages mention the tools in about ten places;
  - STAT-3.16 is the one case that names a tool.

  If the tools leave the wiki, their rules are the API's, with the tools' descriptions and contract test saying how each wraps it. STAT-3.16 then goes with them.
