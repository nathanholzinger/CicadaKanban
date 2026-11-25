# Story Done Checklist

What happens when a story's code is complete, in order, and what must hold before Nathan signs off. The order matters: each step reads what the one before it produced.

**Before the build, the rules come first.** The PO writes the story's `**Planned:**` wiki passages, and the Test Planner writes their `Planned` cases. The Coder then builds against both, with the Vitest suites, and runs the review checks, `/code-review` and the Code Reviewer, before each phase's check-in (`.claude/personas/coder.md`, "Code Review"). A discovery made while building, or an audit finding that keeps the code, works back to the PO and the Planner through the handoff, but a story isn't planned that way.

## The steps

1. **Write the handoff.** Whoever wrote the code (usually the Coder) fills in the story plan's living-docs handoff (`.claude/guides/story-plan-template.md`).
2. **Update the wiki.** The PO applies the handoff:
   - rulings on the handoff's behavior decisions go in;
   - the `**Planned:**` markers come off the passages the handoff lists as built, and the passages they replace are deleted;
   - sections added, changed, moved or removed are recorded in the handoff.

   This lands before the audit, because the audit checks code against the wiki.
3. **The Test Planner's pass** (`docs/test-plans/README.md`).
   - It applies the handoff to the test plans wherever it lands, not only to the cases in the story's Scope, because changed rules, superseded passages and moved sections can touch any case.
   - It resolves Pending PO cases from the PO's rulings.
   - It adds any new or reopened case to the story's Scope, so steps 4 and 5 cover it.
4. **The Playwright tests.** A QA Engineer session writes and updates the Playwright tests for the Scope's `Open` cases (`.claude/personas/qa-engineer.md`), each starting its title with the case's ID (`docs/test-plans/README.md`).
   - It spawns the Test Reviewer as it works, for its own tests and for the Vitest changes the Coder listed. The verdicts, and the desk's answers on how a case reads, go in the plan's Review log.
   - A case it holds off on goes to the Test Reviewer, which weighs the internal tests, and Nathan decides.
   - A defect or a test hook goes to the Coder. A case gap goes to a Planner session, and a rule gap to the PO. All three go through the plan's Open questions.
   - The Coder's Vitest tests for the Scope's cases came in with the build.
5. **The coverage review, once the tests are green.** The QA Engineer spawns a fresh Test Reviewer with the inputs `.claude/guides/test-coverage-workflow.md` fixes ("The coverage review"), among them the coverage report and the record of a green run of the full suite (`npm run test:e2e`). It then hands the review to the Reconciler (`.claude/agents/test-reconciler.md`), which saves it and writes the statuses it settles. Running it earlier would map a test layout that step 4 is still changing.
   - It gives a status to the Scope's cases, and to every case the story's test and catalog changes touch. It dissects what the story changed, and only surveys settled tests.
   - It acts on the coverage report's findings across the whole catalog, since a story can delete the only test for a case it never scoped.
   - It answers every open verdict in the Review log.
   - Gaps it finds go back to the QA Engineer for a Playwright test, or to the Coder for a Vitest test, or get routed. The QA Engineer then continues the same Test Reviewer for one confirming pass over only those, and the Reconciler writes what it settles. There's no second coverage review.
6. **The story's audit** (`.claude/guides/audit-workflow.md`). It runs last, so it reads the finished code with its tests in place.
   - Its Fix Now findings land in batches. Each runs the review checks (`.claude/personas/coder.md`, "Code Review"), and ends with the gate, the E2E run a stop takes (`.claude/guides/testing-strategy.md`, "Which run each stop uses"), and a stop for review and commit.
   - A batch that changes a case's behavior or its tests gets its Playwright tests updated by the QA Engineer. Each test change takes the check `.claude/guides/test-coverage-workflow.md` gives it ("Which check a test change needs"), and the Reconciler writes what those checks settle, such as a moved path.
7. **Sign off.** Nathan signs off, and the story plan, its audit and its coverage reviews move to `docs/archive/`.

## Before sign-off

- `npm run check` passes, and so does the full suite, `npm run test:e2e`: the coverage review's green run, or a later one if anything changed since.
- Every test-plan case in the story's Scope is `Automated` or `Manual`, or has been routed by ID to a later story whose plan or roadmap entry names it.
- Every case the Reconciler moved from `Automated` to `Open` has its test again, or is routed the same way.
- Every verdict in the Review log is answered.
- No Open question is still waiting on the PO, and no case in the Scope is `Pending PO`.
- Every Inbound deferral is done, or re-routed to a destination that names it.
- The audit is closed out as `.claude/guides/audit-workflow.md` describes: every required finding has a disposition, and every route out of it has landed in a plan.
- The handoff has been applied by each owner: the wiki, the test plans, and root `AGENTS.md`.

## A tech-debt story

A tech-debt story that also changes what the app does closes by the full checklist above, audit included. One that only reorganizes the code or the process closes on less:
- the gate passes;
- the full suite passes, if it changed app or test code;
- its own acceptance checks pass;
- its handoff is applied.

**If it deleted, moved or split test files,** the coverage report is run (`npm run report:catalog`). A QA Engineer session hands its findings and the move's diff to the Reconciler, which sets lost coverage back to `Open` and rewrites the paths that moved (`.claude/guides/test-coverage-workflow.md`, "What the Reconciler accepts"). The lost-coverage condition above then applies. Refactors are where tests get split and deleted, so this is the check a tech-debt story needs most.

It gets an audit only when it restructures code. Its plan, and any coverage review, move to `docs/archive/` at sign-off like any other.
