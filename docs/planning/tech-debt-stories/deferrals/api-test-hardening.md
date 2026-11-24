# API Test Hardening

**Type:** tech-debt story, deferred.

## Goal

Defer requested improvements to the test suite from the Test-Reviewer, Test-Reconciler or otherwise that are deemed as out of scope, low priority for now, or otherwise needing of triage

## Inbound deferrals

From the [API contract compatibility follow-ups' Batch 4 test review](../../api-contract-migration/api-contract-compatibility-follow-ups.md#review-log--batch-4-test-dissection), tree `ebc40e9c1e1464ce9920aa0d76ce06c33d0d2deb`. Nathan judged both requests valid but outside the migration epic's closing scope (2026-11-21). Neither improvement blocks that close; the existing tests stay as shipped.

- **ATT-12.2: derive the oversized request from the configured body-size limit.** `tests/api/apiRequestValidation.spec.ts` currently constructs an item-create payload with `101 * 1024` description characters and checks its serialized size against `100 * 1024`. It already asserts JSON 413 with a nonempty error and unchanged stored state. Read the configured parser limit to construct the oversized payload and assert its Given, so the test follows a future limit change. Preserve the existing response and no-write assertions. **Owner:** QA Engineer.
- **TREE-10.6: establish source settings before checking the workflow clone.** In `server/tests/routes/workflows.test.ts`, "TREE-10.6: clones phases from an existing workflow when sourceWorkflowId is given" captures the source phases as `before`, but does not assert their names, order and settings before cloning. The clone's settings are compared with requested constants rather than observed source counterparts. Assert the source Given, then compare clone settings with the independently observed source settings, including position; the existing `settingsOf` helper identifies the comparable fields. Preserve acceptance, unchanged-source and rename-independence assertions. The Boolean request inputs (`true` rather than `1`) stay. **Owner:** Coder/QA Engineer.

From the [API contract compatibility follow-ups' audit](../../../audits/code-quality-audit-api-contract-compatibility-follow-ups.md) (2026-11-22): its request R4, two questions for the Test Reviewer, which Nathan deferred here. Each asks whether a test proves its claim, so the first step is the Test Reviewer's verdict.

- **W5: `mcpTools.test.ts::compare` flags nullability one way only.** `server/tests/contracts/mcpTools.test.ts`'s `compare` fails a tool input that refuses `null` where its REST field takes it, but not one that advertises `null` where REST stopped taking it, though the file's header calls both a disagreement. A one-sided check lets a REST field that tightens leave its tool advertising the old type. **Owner:** Coder/QA Engineer.
- **N4: ATT-12.3's reorder-field check matches only the last path segment.** In `tests/api/apiRequestValidation.spec.ts`, the reorder fields' refusal is checked with `toContain('id')`, so a message naming the wrong field, or one that merely contains "invalid", would pass. Check the message names the field the test sent wrong. **Owner:** QA Engineer.

From the [E2E Smoke Suite](../e2e-smoke-suite.md)'s smoke selection ([Batch 1b](../e2e-smoke-suite-selection.md#new-smoke-specific-test-candidates)), 2026-11-23. Smoke has no test for two of the API's request rules, and Nathan left both as recorded gaps. The gate already covers them: `server/tests/contracts/requestEnforcement.test.ts`, in `npm run check`, sends every operation that takes a body one that isn't an object, and every typed field `7` and `null`. A smoke sentinel would add one route's check through the E2E stack's real port. In the Playwright suite only ATT-12.1, ATT-12.3 and ATT-12.9 cover them, and smoke leaves those matrices out for their breadth.
- **G1: a smoke sentinel for a body that isn't an object.** Seed one item with the checked helpers. Send `PUT /api/items/:id` a JSON array, and expect a JSON 400 saying `Request body must be a JSON object`. Then read the item and its activity, and check neither changed. A descriptive title and an area tag, with no case ID, since one route doesn't prove ATT-12.1; tagged `@smoke`. **Owner:** QA Engineer.
- **G2: a smoke sentinel for a field of the wrong type.** The same shape, with a valid object body whose `title` is `7`, expecting a JSON 400 saying `title must be a string`, and the item and its activity unchanged. No case ID, for the same reason as G1, since one field doesn't prove ATT-12.3. **Owner:** QA Engineer.

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `tests/api/apiRequestValidation.spec.ts`: ATT-12.2's oversized-body setup and limit assertion.
- `server/tests/routes/workflows.test.ts`: TREE-10.6's source-phase Given, clone comparison and `settingsOf` helper.
- `server/tests/contracts/mcpTools.test.ts`: W5's `compare`.
- `tests/api/apiRequestValidation.spec.ts`: N4's reorder-field check, in ATT-12.3.
- `tests/api/`: G1's and G2's smoke sentinels, new tests, in a file that doesn't make smoke wait on the matrices' file.

## Amendments

- **2026-11-21:** Received ATT-12.2's configured-limit improvement and TREE-10.6's source-settings assertions from the API contract compatibility follow-ups' independent test review. Nathan accepted both requests as valid and deferred them out of the migration epic's close. No test, catalog status or Automation line changed with this deferral.
- **2026-11-22:** Received the follow-ups audit's request R4 (Nathan): W5, `mcpTools.test.ts::compare`'s one-way nullability check, and N4, ATT-12.3's reorder-field check. No test changed with this deferral.
- **2026-11-23:** Received the E2E Smoke Suite's gaps G1 and G2 (Nathan): smoke sentinels for a body that isn't an object and a field of the wrong type. Both stay recorded gaps in smoke, which the gate covers. No test changed with this deferral.

## Open questions

## Living-docs handoff
