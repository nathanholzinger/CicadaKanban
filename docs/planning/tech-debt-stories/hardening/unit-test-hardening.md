# Unit Test Hardening

**Type:** hardening story. Its fixes change tests, the coverage config or the testing rules, not what the app does, so it closes by a tech-debt story's checks · **Written:** 2026-12-25 by the Architect, from Epic 4's close (Nathan) · **Status:** deferred; not scheduled

## Goal

Settle what the client's Vitest coverage is expected to cover, and bring the tests or the rules in line with it. The server's per-file thresholds (`server/vitest.config.ts`) are out of scope.

## Inbound deferrals

From Epic 4's close (Nathan, 2026-12-25). The epic-done checklist's 80% coverage check found the client at 75.36% of lines. Split by extension, its `.ts` files were at 91.0% and its `.tsx` files at 51.1%, and most of the gap was files with little or no logic of their own, which Playwright covers and Vitest never loads.

- **Revisit the files exempted from client coverage.** Nathan exempted the no-logic and low-logic files at 0% or low coverage, which took the client from 75.36% of lines to 89.08% (statements 88.45%, branches 87.95%, functions 86.9%).
  - **Where:** `client/vite.config.ts`, `test.coverage.exclude`, which lists:
    - the entry point, `src/main.tsx`;
    - the API's 12 per-resource wrappers in `src/api/`. Each makes one request through `api/shared.ts`, which stays counted;
    - 12 components: `AgentsModal`, `BoardDragRoot`, `BoardToolbar`, `ColumnEditorModal`, `ConfirmDeleteButton`, `ConfirmDeleteInline`, `DragTuningPanel`, `NotificationsBell`, `ProjectOverviewTab`, `ProjectPage`, `SetupWorkflowModal` and `WorkphaseManagerPanel`. Their handlers only trim a draft, call the API and set state;
    - the Sheet's placeholder sections `AttachmentsSection.tsx` (30%), `LabelsSection.tsx` (31%) and `AgentSection.tsx` (51%). Each comes back when its feature is built out, which its own home tracks: the labels in [Epic 5's decisions](../../epic-5-decisions.md), the attachments in [Epic 7's decisions](../../epic-7-decisions.md), and the agent section, with `AgentsModal`, in [Agent Enhancements](agent-enhancements.md).
  - **Still counted below 60%,** since each holds logic of its own:
    - `BoardView.tsx` (0%), which holds the board's workphase handlers;
    - the board management hooks `useWorkphaseManagement.ts` (0%), `useColumnManagement.ts` (43%) and `useBoardManagement.ts` (51%);
    - `useSnapTween.ts` (53%).
  - **Decide one of:**
    - (a) add Vitest tests to the exempted files, and take them off the list;
    - (b) revamp the rules for what each kind of file is expected to cover, for example the client's `.ts` files and the server at 80%, components left to Playwright, and handler logic in a `.tsx` file moved to a `.ts` hook or helper when it's worth a unit test;
    - (c) keep them exempt as they are.
  - **Why the rule matters:** handler logic in a component can hold a real bug. Epic 4's audit found one, its #1: clearing a description in the Sheet never cleared it, in `ItemDetailPanel.tsx::saveDesc`, and no Vitest covered it.
  - **Also counted today:** the test helpers in `client/src/test/` (96%), which a rule might exclude too.
  - **Highest level:** the testing rules, in the epic-done checklist's coverage line and `.claude/guides/testing-strategy.md` (the Architect's, with Nathan's approval), then the coverage config and the tests.
  - **Owner:** the Architect for the rule, then the Coder.
  - **Related:** [Testing Process Revisit](../testing-process-revisit.md), D2, on catalog tests and code-coverage tests.

## Amendments

- 2026-12-25 — Written, with the coverage exemptions entry (Architect)
- 2026-12-25 — The Sheet's three placeholder sections exempted too, each with its home (Architect)
