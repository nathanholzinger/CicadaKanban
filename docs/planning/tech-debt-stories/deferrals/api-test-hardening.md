# API Test Hardening

**Type:** tech-debt story, deferred.

## Goal

Defer requested improvements to the test suite from the Test-Reviewer, Test-Reconciler or otherwise that are deemed as out of scope, low priority for now, or otherwise needing of triage

## Inbound deferrals

From the [API contract compatibility follow-ups' Batch 4 test review](../../api-contract-migration/api-contract-compatibility-follow-ups.md#review-log--batch-4-test-dissection), tree `ebc40e9c1e1464ce9920aa0d76ce06c33d0d2deb`. Nathan judged both requests valid but outside the migration epic's closing scope (2026-11-21). Neither improvement blocks that close; the existing tests stay as shipped.

- **ATT-12.2: derive the oversized request from the configured body-size limit.** `tests/api/apiRequestValidation.spec.ts` currently constructs an item-create payload with `101 * 1024` description characters and checks its serialized size against `100 * 1024`. It already asserts JSON 413 with a nonempty error and unchanged stored state. Read the configured parser limit to construct the oversized payload and assert its Given, so the test follows a future limit change. Preserve the existing response and no-write assertions. **Owner:** QA Engineer.
- **TREE-10.6: establish source settings before checking the workflow clone.** In `server/tests/routes/workflows.test.ts`, "TREE-10.6: clones phases from an existing workflow when sourceWorkflowId is given" captures the source phases as `before`, but does not assert their names, order and settings before cloning. The clone's settings are compared with requested constants rather than observed source counterparts. Assert the source Given, then compare clone settings with the independently observed source settings, including position; the existing `settingsOf` helper identifies the comparable fields. Preserve acceptance, unchanged-source and rename-independence assertions. The Boolean request inputs (`true` rather than `1`) stay. **Owner:** Coder/QA Engineer.

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `tests/api/apiRequestValidation.spec.ts`: ATT-12.2's oversized-body setup and limit assertion.
- `server/tests/routes/workflows.test.ts`: TREE-10.6's source-phase Given, clone comparison and `settingsOf` helper.

## Amendments

- **2026-11-21:** Received ATT-12.2's configured-limit improvement and TREE-10.6's source-settings assertions from the API contract compatibility follow-ups' independent test review. Nathan accepted both requests as valid and deferred them out of the migration epic's close. No test, catalog status or Automation line changed with this deferral.

## Open questions

## Living-docs handoff
