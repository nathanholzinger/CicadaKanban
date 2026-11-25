# Story Flow and Done Checklist

How a story runs, from its plan to Nathan's sign-off: the levels its work passes through, what happens when a level finds a gap in the one above it, the triage that settles those gaps, and what must hold before sign-off. The order matters: each step reads what the one before it produced.

## The levels

1. **The story plan** (`.claude/guides/story-plan-template.md`): what the story builds.
2. **The wiki:** the PO writes the story's `**Planned:**` passages.
3. **The test plan:** the Test Planner writes their `Planned` cases.
4. **The code and its tests,** one level:
   - **the code:** the Coder builds against the wiki and the cases, with the Vitest suites, and runs the review checks, `/code-review` and the Code Reviewer, before each phase's check-in (`.claude/personas/coder.md`, "Code Review");
   - **the tests:** the QA Engineer writes the Playwright tests that prove the cases, with the Test Reviewer and the Code Reviewer.

## Saying more

A level may say more than the one above it, when what it says is only more specific and doesn't disagree. Each time it's a choice between three options:
- **Don't say it:** the level above is deliberately less specific.
- **Say it:** this level needs the detail, and the level above stays as it is. A test that asserts more than its case (`.claude/guides/testing-strategy.md`, "How much a test asserts"), a case's Beyond the wiki note, and a behavior the code ships as implementation are all this option.
- **Say it, because the level above missed it:** the level above is updated to say the same. This option is scope creep.

## Scope creep

**Scope creep is a fix that means updating a level above:** the plan, the wiki or the test plan. Within level 4 it isn't: a test showing the code misses a case is a defect for the Coder, and code showing a test is wrong is the QA Engineer's to fix.

**It's judged when it comes up:**
- **Fix now** when it blocks the story, or when a wrong guess would leave a modest amount of further work obsolete. Put it in the plan's Open questions, addressed to the role that answers it, and hold the work it affects. A question to the PO while the story is still being planned is usually this, since the build needs the answer.
- **Otherwise, defer it to triage.** Record it in the plan's Triage section and carry on with your best reading. Every question to a level above goes this way unless it blocks: a case gap or a rule gap a test finds, the Test Planner's check-back on a case that says more than the wiki, and a behavior decision the code made.

**A finding in an area the MVP rules out** isn't a Triage item. It gets one line where the deferrals catalog says:
<!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
`docs/planning/mvp-deferrals.md`.

**A scope-creep item or an audit finding isn't a miss,** whatever its ruling. Several roles and reviews working on one story raise them by design. A miss is a pattern of getting a rule wrong because it isn't being weighed (`.claude/guides/persona-adherence-review.md`).

## Triage

**Nathan triages,** once level 4 is done (step 6), and again after the audit (step 7). For each item he rules:
- **take it into the story;**
- **defer it** to a new home, where it lands before the story closes (`.claude/guides/deferral.md`);
- **drop it,** with the reason.

He consults the Architect when he has questions about the list, or wants it consolidated or batched.

**A taken item starts a new round** at the highest level it touches: a wiki change goes to the PO, then the cases it changes to the Test Planner, then the code and tests to the Coder and the QA Engineer. A round runs the steps below from that level, and its tests close with a coverage review of the round's own changes. The loop ends when a triage takes nothing in.

**Each item carries its raiser's lean.** The lean is a recommendation, and Nathan decides:
- **lean take** when data is lost or saved wrong; when a user hits it through the UI in ordinary use, in what the story built or changed; or when a comment or test title is wrong about the code;
- **lean defer** otherwise: when only a raw API caller or an agent reaches it, when it needs a rare sequence or timing, when a refresh puts the UI right while the database stays correct, when it's a variant the case doesn't name, or when a test costs more than it proves;
- **a behavior decision the code made leans to drop:** it stays as implementation, with no rule, case or test.

## The steps

Before the build: the plan, the Planned passages and the Planned cases. Then the Coder builds, in phases.

1. **Write the handoff.** Whoever wrote the code (usually the Coder) fills in the story plan's living-docs handoff (`.claude/guides/story-plan-template.md`). Its behavior decisions are already in Triage.
2. **Update the wiki.** The PO applies the handoff:
   - the `**Planned:**` markers come off the passages the handoff lists as built, and the passages they replace are deleted;
   - sections added, changed, moved or removed are recorded in the handoff.

   This lands before the Playwright tests, and before the audit, which checks code against the wiki.
3. **The Test Planner's pass** (`docs/test-plans/README.md`).
   - It applies the handoff to the test plans wherever it lands, not only to the cases in the story's Scope, because changed rules, superseded passages and moved sections can touch any case.
   - It resolves the Pending PO cases the PO has ruled on.
   - It adds any new or reopened case to the story's Scope, so steps 4 and 5 cover it.
4. **The Playwright tests.** A QA Engineer session writes and updates the Playwright tests for the Scope's `Open` cases (`.claude/personas/qa-engineer.md`), each starting its title with the case's ID (`docs/test-plans/README.md`).
   - It spawns the Test Reviewer as it works, for its own tests and for the Vitest changes the Coder listed. The verdicts, and the desk's answers on how a case reads, go in the plan's Review log.
   - A case it holds off on goes to the Test Reviewer, which weighs the internal tests, and Nathan decides.
   - A defect or a test hook goes to the Coder, through the plan's Open questions. A case gap or a rule gap goes in Triage, unless it blocks.
   - The Coder's Vitest tests for the Scope's cases came in with the build.
5. **The coverage review, once the tests are green.** The QA Engineer spawns a fresh Test Reviewer with the inputs `.claude/guides/test-coverage-workflow.md` fixes ("The coverage review"), among them the coverage report and the record of a green run of the full suite (`npm run test:e2e`). It then hands the review to the Reconciler (`.claude/agents/test-reconciler.md`), which saves it and writes the statuses it settles. Running it earlier would map a test layout that step 4 is still changing.
   - It gives a status to the Scope's cases, and to every case the story's test and catalog changes touch. It dissects what the story changed, and only surveys settled tests.
   - It acts on the coverage report's findings across the whole catalog, since a story can delete the only test for a case it never scoped.
   - It answers every open verdict in the Review log.
   - Gaps it finds go back to the QA Engineer for a Playwright test, or to the Coder for a Vitest test. The QA Engineer then continues the same Test Reviewer for one confirming pass over only those, and the Reconciler writes what it settles.
   - Its candidate new cases, its concerns about tests still counted, and its proposed reopenings go in Triage.
6. **Triage** (Triage, above). Each taken item runs a round, and each round ends in another triage, until one takes nothing in.
7. **The story's audit** (`.claude/guides/audit-workflow.md`). It runs last, so it reads the finished code with its tests in place.
   - Its required findings go in the plan's Triage, and Nathan triages them.
   - The findings he takes land in batches. Each runs the review checks (`.claude/personas/coder.md`, "Code Review"), and ends with the gate, the E2E run a stop takes (`.claude/guides/testing-strategy.md`, "Which run each stop uses"), and a stop for review and commit. A finding whose fix changes a level above starts a round from there.
   - A batch that changes a case's behavior or its tests gets its Playwright tests updated by the QA Engineer. Each test change takes the check `.claude/guides/test-coverage-workflow.md` gives it ("Which check a test change needs"), and the Reconciler writes what those checks settle, such as a moved path.
8. **Sign off.** Nathan signs off, and the story plan, its audit and its coverage reviews move to `docs/archive/`.

## Before sign-off

- `npm run check` passes, and so does the full suite, `npm run test:e2e`: the coverage review's green run, or a later one if anything changed since.
- Every test-plan case in the story's Scope is `Automated` or `Manual`, or has been deferred by ID to a later story whose plan or roadmap entry names it.
- Every case the Reconciler moved from `Automated` to `Open` has its test again, or is deferred the same way.
- Every verdict in the Review log is answered.
- No Open question is waiting on an answer, and no case in the Scope is `Pending PO`.
- Every Triage item has Nathan's ruling, carried out: each taken item done, each deferral landed in a destination that names it, each drop with its reason.
- Every Inbound deferral is done, or re-routed to a destination that names it.
- The audit is closed out as `.claude/guides/audit-workflow.md` describes.
- The handoff has been applied by each owner: the wiki, the test plans, and root `AGENTS.md`.

## A tech-debt story

A tech-debt story that also changes what the app does closes by the full checklist above, audit included. One that only reorganizes the code or the process closes on less:
- the gate passes;
- the full suite passes, if it changed app or test code;
- its own acceptance checks pass;
- its handoff is applied;
- its Triage items have Nathan's rulings, carried out.

**If it deleted, moved or split test files,** the coverage report is run (`npm run report:catalog`). A QA Engineer session hands its findings and the move's diff to the Reconciler, which sets lost coverage back to `Open` and rewrites the paths that moved (`.claude/guides/test-coverage-workflow.md`, "What the Reconciler accepts"). The lost-coverage condition above then applies. Refactors are where tests get split and deleted, so this is the check a tech-debt story needs most.

It gets an audit only when it restructures code. Its plan, and any coverage review, move to `docs/archive/` at sign-off like any other.
