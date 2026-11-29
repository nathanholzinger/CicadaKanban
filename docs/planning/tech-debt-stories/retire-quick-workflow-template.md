# Retire the seeded quick workflow template

**Type:** tech-debt story · **Status:** deferred until Free Quick Items are available · **Written:** 2026-11-28

## Goal

Remove the built-in `quick` option from workflow setup and the template API. A user who wants a checkbox can create a Quick Item. A user who wants a one-phase workflow can still create one.

## Inbound deferral

Nathan requested removal while reviewing [the status model's D1](../epic-4-stories/story-1-status-model.md#phase-0--decisions). Story 1 separately removes the seeded Done phases. Several suites use the `quick` template as setup for unrelated behavior, and some assert its exact shape in public responses.

## Work and acceptance

- Stop seeding `quick` in `server/src/db/runMigrations.ts` and migrate existing installations to remove the system template and its template phases. Verify the remaining `flow` template on a fresh and an upgraded database.
- Verify that a workflow previously created from `quick` retains its own phases, boards and items across this migration. Workflow creation copies the template phases into the new workflow. [Workflow create](../../../server/src/routes/workflows.ts) · [Wiki project-tree §10](../../wiki/project-tree/README.md)
- Update the list/detail route tests, the Playwright template API spec and the compatibility fixtures and snapshots. The Bruno contract tests also use the seeded template ID. Cover a previously saved template ID through the existing missing-template behavior.
- For route and Playwright setup that currently selects `quick`, use `flow` where any template works. Where the test needs a particular phase layout, provide it explicitly. In particular, board setup tests rely on the default board acquiring its columns **when the workflow is created**. [Server fixtures](../../../server/tests/fixtures.ts) · [Compatibility fixtures](../../../server/tests/contracts/compatibilityFixture.ts) · [Board setup specs](../../../tests/ui/boards-layer.spec.ts)
- Check the setup picker and template copy behavior, including TREE-10.5. The current wiki and test-plan rule covers copying the chosen template's phases. Update the root project context's seed inventory at implementation. [Template copy case](../../test-plans/project-tree/tree-10-which-workflow.md#tree-105--a-workflow-created-from-a-template-starts-with-a-copy-of-the-templates-workphases)
