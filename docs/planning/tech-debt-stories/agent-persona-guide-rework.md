# Agent, Persona and Guide Rework

**Type:** tech-debt story · **Written:** 2026-09-28 by Nathan · **Ready for:** further grooming

## Goal

the instruction files have been amended several times recently. Let's reduce amendments so that the instructions just read as "this is what you need to know" which doesn't include when or from where certain decisions were made. After we have removed unecessary provenance we may choose to further summarize certain descriptions if an instruction file is large enough to be considered costly, especially if it's a persona/agent file that is read into context every prompt. (the exact metric for deciding costliness is TBD)

## Questions

Q1 - does prettier-preemptive-practice actually get used? If it does is it used in the preemptive manner that it's intended?
- **Answer (the Architect, 2026-11-24): no.**
  - **Nothing points agents at it.** No persona, guide, checklist or `AGENTS.md` names the file. The only pointer is the memory `feedback_inline_object_call_args`.
  - **The session transcripts show no session applying it.** Every read falls on 2026-09-21/25 (when it was new), 2026-09-27 (an edit to the guide itself), 2026-10-07 (an audit pass reading it as an in-scope doc) and this session. Meanwhile 22 transcripts ran `prettier --write` or a format script.
  - **Recent code shows the patterns it targets.** Its "too much" signals turn up at about 0.8 per 1,000 added lines in Oct 23–Nov 24 (12 long classNames with interpolation, 24 calls spread one argument per line that a named object would bring back to one line, 1 template literal), against 0.15 in Sep 21–Oct 5.
  - **Cost if it were used as written:** about 4k tokens to read the guide, then line measuring, sorting and real-Prettier checks, for roughly 5–20k tokens per batch, against about one hit per seven commits. Auto-format is one call.
  - **What's worth keeping:** three of its rules, staged in "Rules staged for rehoming" below.

Q2 - does `react-patterns.md`'s "deeply nested conditional JSX (3+ levels of ternaries/`&&`) → extract named sub-components or early returns" belong there, or is it a more general rule (nested ternaries anywhere) that needs a broader home? It's a readability judgment of the same kind as R2 and R3.
- **Answer (Nathan, 2026-11-24): general code readability.** It goes in D6's cross-cutting `code-readability.md`, with R2 and R3 (H9).

## Decisions

D1 - remove provenance. **Done (2026-11-24, the Architect with Nathan).** It follows `.claude/guides/documentation-standards.md` § History. The checker already blocks dates and IDs, so the pass took what it can't see. Nathan's rulings:
- **A reason in the present tense stays,** even one that came from an incident, such as EADDRINUSE or launching audit instances in waves. D2 weighs whether a reason earns its tokens when it trims a large file.
- **A story about how a rule was found goes,** such as "caught by re-reading the diff" or "was logged as Watch List".
- **A then-vs-now contrast is rewritten to state the rule alone.** "Replaces X" goes where nobody would now propose X. A grandfather clause stays only while rows in that state exist.
- **These aren't provenance:** present-tense process roles ("Nathan approves"), forward-looking status ("due to be replaced"), and output paths into `docs/audits/`.
- **Code-as-example pointers were decided one by one.** Two were dropped as copies that drift: the backstop snippet and the Tailwind token and constant lists. The react-patterns calibration was restated as a threshold. The `tx?` example that Epic 4 deletes was dropped. The rest stay.
- **Ride-alongs:** four wrong claims were fixed in Architect-owned files: auditor.md's hand-synced `types.ts`, the drift agent's "not `boardId`", the Tailwind guide's agent path, and error-handling's generic message.
- **Memory got the same pass.** It went from 37 files to 34, and from about 14.5k words to 8.8k. `MEMORY.md` went from 1235 words to 607. Nathan read three trimmed memories and kept them as they are, since they read as how to interpret the wiki and guides, not as restated rules: `project_api_schema_conventions`, `project_move_vs_put_workflow_boundary`, and `project_branch_workflow` (which D4 reworks, since no guide holds the branch process yet).
- **Deferred, then cut:** `prettier-preemptive-practice.md` held most of the remaining provenance, so it waited on Q1. Q1 found it unused, and Nathan cut the guide (2026-11-24), along with the memory `feedback_inline_object_call_args` that pointed at its signal #4. Its three rules worth keeping are R1–R3 under "Rules staged for rehoming". Prettier's auto-format is the formatting standard.
- **For D3:** the skip-and-defer practice (a `// Skipped:` comment, a record under `deferrals/`, the case stays `Open`) lives only in memory, as `feedback_mvp_defer_hardening`.

D2 - review instruction files over 1000 words, and consider trimming them or pulling out sections as their own standalone files

D3 - more rules around the current deferral stories. maybe rename them as 'hardening' stories. We want audit's review to be fairly liberal about finding defects and un-considered edge cases, or test reviews digging in to determine clauses that haven't been tested, but we don't want to spend an exhorbanant amount of time making sure the feature is guarded against every edge case so we will also be conservative of what we take now and chose to defer work to the hardening stories. Another version of this (but 'hardening' term might not make as much sense here) is finding defects and edge cases around features that are only currently implemented in a very bare way and will be fleshed out in a story/epic further down the roadmap
- **What the Architect found (2026-11-25).**
  - **Finding is already liberal.** Every audit pass reports whatever it finds, old code included, and the Test Reviewer names every clause of a Then.
  - **Taking is conservative for tests, not for audits.** Unnamed variants, candidate cases and test-quality concerns defer by default. An audit's defect against a rule in force is Fix Now, and Routed needs a story certain to happen. Every story in `deferrals/` came from Nathan ruling at a triage or a close.
  - **`deferrals/` holds three kinds of file:** hardening lists, a design story for a feature that's still bare (the Descendants highlight cue), and two unscheduled tooling stories. `cross-project-item-moves.md` is a raw audit finding with no header or source.
  - **`mvp-deferrals.md`'s "Deferred stories"** misses 6 of the folder's 8 stories, and links the E2E Smoke Suite, which is archived.
  - **H21:** of the drag specs' 13 skip sites, 7 comments name a plan or a batch ("batch 4j", "Drag Automation Deferrals"), and one skip has no comment.
- **Groomed (Nathan, 2026-11-25).** Nathan set out how a story runs. It reshapes the Architect's proposals K1–K8, and Nathan answered the three questions that followed.
  - **The levels:**
    1. the story plan;
    2. the wiki (the PO);
    3. the test plan (the Test Planner);
    4. the code (4a: the Coder, with `/code-review` and the Code Reviewer) and its tests (4b: the QA Engineer, with the Test Reviewer and the Code Reviewer). 4a and 4b are one level.
  - **Saying more.** A level may say more than the one above it, when that's only more specific and doesn't disagree. Each time is a decision, with three options:
    - don't say it: the level above is deliberately less specific;
    - say it: this level needs the detail, and the level above stays as it is;
    - say it: the level above missed it, and is updated to say the same.

    Testing-strategy's layers, the PO's three options for a behavior shipped while building, and the Test Planner's Beyond the wiki notes are cases of it.
  - **Scope creep is the third option:** a fix that means updating a higher level. 4a and 4b telling each other that the code misses a test's expectation, or that a test is wrong, isn't scope creep.
  - **It's judged when it comes up.**
    - **Fix now** when it blocks the story, or when a wrong guess would leave a modest amount of further work obsolete.
    - **Otherwise, defer to triage:** record it in the plan's Triage section (new), and carry on with the best reading.
  - **Triage, after 4b.**
    - **Nathan rules each item:** take it into the story, defer it to a new home, or drop it.
    - **He consults the Architect** when he has questions about the list, or wants it consolidated or batched.
    - **A taken item starts a new round** at the highest level it touches. The loop ends when a triage takes nothing in.
  - **Then the audit.**
    - **It reads what triage already deferred or dropped** when it merges.
    - **Its findings are a second triage list,** closed out the same way.
    - **It's mostly about code quality, scalability and readability,** which seldom reach above level 4. A correctness or security finding is more often deferred than before.
  - **A written lean is fine,** with Nathan the final decider.
  - **Hardening** is the standard name for a home that isn't a roadmap epic or a planned story.
  - **A scope-creep item or an audit finding isn't a miss,** whatever its ruling. Several roles and the reviews exist to produce them. A miss is a pattern of getting a rule wrong because it isn't being weighed, not a hard rule the reviews catch now and then.
  - **K1–K8, as reshaped:**
    - **K1, two kinds of deferral: stands.**
      - *Hardening* is for a feature that works as its rules say: an edge case, a defect off the ordinary path, an untested clause, a test-quality concern, an unnamed variant. It goes to the area's hardening story.
      - *Build-out* is for a placeholder or a bare first version that a later epic builds out. It goes to that epic's roadmap entry or plan: placeholder UI to `epic-8-decisions.md`, the Sheet to the Work Item Detail & Chat UI entry.
      - Triage adds *drop*.
    - **K2, a take-now test: replaced** by the level test above. Its criteria survive as the lean:
      - lean take when data is lost or saved wrong, when a user hits it through the UI in ordinary use in what the story built or changed, or when a comment or test title is wrong about the code;
      - lean defer otherwise.
    - **K3, who decides:** Nathan, at triage.
    - **K4, a new audit tier: dropped.** The audit's tiers are its lean, and defer is a triage outcome.
    - **K5, the `hardening/` folder: stands.**
      - `descendants-highlight-cue.md`, `e2e-console-reporter.md` and `gate-run-time.md` move up to `tech-debt-stories/`.
      - `drag-automation-deferrals.md` becomes `drag-automation-hardening.md`.
      - `cross-project-item-moves.md` gets a header and its source.
    - **K6, short entries: stands.** Each Triage item and each hardening entry also names the highest level its fix touches.
    - **K7, skip-and-defer: stands.**
      - A cut test is skipped, not deleted.
      - Its `// Skipped:` comment says the test's state and names no plan, batch or date.
      - Its case stays `Open`, and the ID in its title routes it to the hardening story that names it.
      - H21's line becomes "every skipped test has a `// Skipped:` comment, and a hardening story names its case".
    - **K8, a guide: shrinks** to where deferred work goes. The levels, saying more, scope creep and triage go in `story-done-checklist.md`, which is already the story's ordered flow.
  - **Calls the Architect made inside the rulings, for Nathan's approval with the batch plan:**
    - **Every question to a higher level goes in Triage unless it blocks:** a case gap, a rule gap, a Test Planner check-back, and a behavior decision the code made.
      - The Living-docs handoff keeps only its bookkeeping: passages built and superseded, implementation passages to place, cases affected, and Vitest changes.
      - A behavior decision's lean is "leave as implementation", the PO's first option.
    - **Open questions narrows** to what needs an answer for the work to go on: a blocking question, or a hand-off within level 4, such as a defect for the Coder.
    - **The PO still removes the markers of built passages before the QA Engineer's tests,** since that's bookkeeping, not a rule change.
    - **Root `AGENTS.md` gets one line on scope creep.** It's the one file every role loads, and the line has to be in context at the moment a miss in a level above shows.
    - **A finding in an area ruled out of the MVP isn't a Triage item.** It gets its one line in the catalog, as today.
    - **The audit's single-finding signals become evidence,** acted on only as a pattern (`persona-adherence-review.md`): §5's note on what the Code Reviewer should have caught, §10's lens gap, and D5's "a sign the Code Reviewer's rules have a gap" above.
    - **`story-done-checklist.md` keeps its name,** since 12 living files link it. Its title and opening say it's the story's flow.
  - **D4 inherits two pieces:** a fix-now scope-creep item is its "a decision that diverges the work stops for an answer", and a deferral to triage is its "decide, leave a note, may be overruled".

D4 - update workflow. start creating branches to work in. Nathan is in charge of merging branches, but agents are allowed to commit their own work to the branch. Agents are allowed to make decisions themselves while they work but should always leave notes about the decision with the understanding that upon review it may be over-ruled. Decisions that have a significatnt divergance in the immediate work or follow up work, should still require a decision before moving forward. Maybe an agent can persist work between batches, stopping at each gate to run tests/check and record the decisions they made that can be overruled, but they can commit and continue to the next batch without a new prompt if there is no hard needs review or needs questions answered gates. This should only apply to working on the steps in a well defined plan and should have rules to make sure agent work doesn't creep beyond the scope of the story
- **For D4 (the Architect, 2026-11-24): session length is the real token cost.** Measured over 22 recorded sessions, a typical request carries about 185k tokens of context, and every request resends everything the session has gathered. So a session's cost grows roughly with the square of its length: the longest ran 11,238 requests at about 333k tokens each. An agent that carries on from batch to batch in one long session gets steadily more expensive, while a fresh session per batch that starts from the plan resets it.

D5 - three horizontal tiers of instructions (Nathan, 2026-11-24). Each tier is what one reader wants in context:
1. **The Coder: to get it right the first time.** The rules that are cheap to follow and expensive to retrofit: where logic lives, which shared primitive to use, data rules, not rewriting a helper that exists.
2. **The Code Reviewer, a new agent: to review the diff before commit.** The rules a diff shows, such as readability smells and an unconsidered failure path, plus whether tier 1's rules held in the diff. It reads the diff, not the intent, like the Test Reviewer.
3. **The Auditor: to review the whole.** Whole-file and cross-file questions: a file that grew a second concern, duplication across files, docs that drifted, correctness where files interact. It doesn't re-walk earlier tiers' rules line by line. A diff-level miss it finds is a finding, and a sign the Code Reviewer's rules have a gap.
- **No self-review tier for the Coder.** A review in the same context re-confirms intent, and the gate already runs the mechanical checks.
- **Why tiers:** a pass with fewer concerns does each one better, and some standards (duplication across files, a file's shape) can only be judged once the code exists. The exception is structural rules, which cost little up front and a lot to retrofit, so they're tier 1.
- **The Code Reviewer settles the `/code-review` trial early.** It gives `code-comments.md`'s conventions an owner after the writer.
- **Done (2026-11-25): `.claude/agents/code-reviewer.md`.** Nathan chose to build it while the Coder and QA Engineer miss analysis was fresh.
  - **Why:** 59 of the 92 Fix Now findings in the two passes are comments, headers or titles wrong about the code, visible in the diff that wrote them. `/code-review` ran 19 times across the contract migration, and those audits still found 24 wrong comments; they found 2 logic bugs. So `/code-review` covers bugs, and the project's rules need their own reviewer.
  - **A subagent can't run `/code-review`:** across 201 subagent transcripts, none made a Skill call itself. So the writer runs both checks before the gate: `/code-review` at `medium` for logic bugs, and the Code Reviewer for the project's rules and the comments. The trial is settled: keep both. Its memory is deleted, since `coder.md` holds the rule.
  - **The agent:** a fresh, read-only `sonnet` subagent at each stop.
    - It reads the writer's diff, saved to a file, and the code it touches, but never the plan or the reasons for the change.
    - It checks the domain guides' and `code-comments.md`'s `Review:` lines, root and area `AGENTS.md`, and every comment the diff adds, changes or leaves stale.
    - Its findings are **Fix**, which the writer fixes before the stop, or **Consider**, a judgment call for Nathan. One confirming pass follows.
  - **Who runs it:** the Coder at every stop that changes code, the QA Engineer at every stop that changes test code, every audit fix batch, and the Architect when it writes code. `coder.md`'s "Code Review" holds the procedure; the others point there.
  - **The audit is unchanged,** except that reconcile notes a Fix Now the writing diff showed, as a sign a `Review:` line is missing or unclear. The writers' self re-read rules (P2, Q2) stay until the re-measure.
  - **Re-measure:** wrong-comment Fix Nows per audit, the agent's findings per stop, and its token use on its first story.
  - **Replay (2026-11-25).** The agent's instructions, on `sonnet`, reviewed the contract follow-ups' Batch 4 (`5e3f9bb5`): 79 files and about 3,400 changed lines without generated files and docs. It used 264k tokens.
    - **Caught 4 of the follow-ups audit's 17 Fix Nows:** the hand-written `isAttached` message, the stale `forbiddenPositionError` doc, and two dangling `CF7`/OQ legends. It also caught one the audit missed and the next audit found: `schemas/items.ts`'s header naming `parseField`.
    - **Missed comments whose claim needs checking against the code:** a schema description against the route's truthiness check, a test title against its body, a self-contradicting comment, and three headers left stale.
    - **Couldn't catch by design:** a file outside the diff, and a built passage's missing wiki pointer, which needs the plan.
    - **Beyond the audit:** a provenance paragraph pasted into 10 case files, prose about other files' internals, and a repeated inline type, all convention breaches the audit doesn't check.
    - **Then:** Nathan kept it on `sonnet`, and it gained two lines for the first two kinds of miss (Batch 10).
    - **Its findings that overlap an audit finding match it,** and the two others checked against the code at `5e3f9bb5` hold: the paragraph is in all 10 case files, and `requestBody.ts`'s header leaves out the 415s its refusal list passes on. The rest weren't checked line by line.

D6 - vertical division: one guide per domain, with labeled tier lines (Nathan, 2026-11-24)
- **Domains,** keyed by the files a change touches: styling (Tailwind), React components, routes and errors, the database (Drizzle), tests, and comments and docs across all of them. Each guide names the paths it applies to.
- **Each rule is stated once,** with a labeled line for each tier that has a verb for it: `Write:`, `Review:`, `Audit (<lens>):`. One rule can mean three different actions. For class constants: the Coder looks for existing constants and parallel candidates before writing, the Code Reviewer judges the diff's decision without searching, and the Auditor searches the scope for repeats across files.
- **The persona and agent files are the tiers' entry points.** Each holds its process, the rules that belong to its tier in every domain, and one routing line: "for each guide whose paths your change touches, act on its `Write:` lines" (or `Review:`, or `Audit`). Root `AGENTS.md` stays tier 1's always-on core.
- **The simplest structure:** a guide is read whole by whoever works in its domain. No grep-based loading, and no file per tier. The case for the structure is quality and maintenance, not tokens: the right rules reach the right reader at the right time, and a rule stated once can't drift into copies, as H2's three thresholds did. A 1,000-word guide is about 0.7% of a typical request's context.
- **The labels let each reader tell its lines from the rest.** An unlabeled rule is one a reader can misapply, as the drift agent does with the Tailwind dark-mode checklist (H18).
- **Optional:** `check:docs` could confirm that every rule in a domain guide has at least one tier line, and that every `Audit` line names a lens that exists.
- **Groomed (Nathan approved the Architect's recommendations, 2026-11-24):**
  - **G1, the first pass's guides:** the four pattern guides, plus a new cross-cutting `code-readability.md` for every `.ts`/`.tsx` file, which holds H9 and R1–R3. The test guides wait, since the Test Reviewer already reviews tests and H6 dedupes them. So does `code-comments.md`, which gets its `Review:` lines with D5.
  - **G2, names:** `react-components.md`, `styling.md`, `database.md`, `routes-and-errors.md` and `code-readability.md`. "— Audit Checklist" goes from the titles.
  - **G3, area file or guide:**
    - An area `AGENTS.md` holds facts about the code: the model, where things are, which primitive to use. Every tier holds code to it, and it has no tier lines.
    - A domain guide holds the rules for judging code in its technology, with tier lines.
    - An area file loads only when a file in its directory is opened. So a rule that's checked outside that directory keeps an `Audit` line in the guide, pointing to the area file. An example is the db file's self-referential FK rule, which applies to delete logic in `server/src/lib/`.
  - **G4, routing:**
    - Each area file ends with one line naming its domain guides. `server/AGENTS.md` names routes-and-errors and database, and `client/src/AGENTS.md` names react-components and styling. Both name code-readability.
    - Each persona and agent names only the label it acts on.
    - Area files load into subagents too, so this replaces V20's per-agent section lists and `auditor.md`'s framework-guide list.
  - **G5, format:**
    - A rule is one bold statement, with a labeled line under it for each tier that has a verb for it.
    - Severity calibration (Fix Now or Watch List) goes in the `Audit` line.
    - The lenses are `correctness`, `drift`, `responsibility` and `duplication`.
  - **G6, order: D6 before D5.** The `Review:` lines are the Code Reviewer's rule set, so they're most of D5's groundwork. Until D5 lands they have no reader, and the audit catches what they would, as it does today.
  - **G7, the rows it takes:** R1–R3, H2, H3, H5/V21, H9, H14, H16–H19 and V20, each decided in its row below. H15 is answered by the pass itself.
  - **G8, no checker rule for tier lines,** unless labels start going missing.
  - **G9, what follows:** D2 trims what's still over 1,000 words after D6, then D7's overwhelm pass.
- **Done (2026-11-24).** The four pattern guides are now `react-components.md`, `styling.md`, `database.md` and `routes-and-errors.md`, and `code-readability.md` is new. `documentation-standards.md`'s "Domain guides" is the one home for the format, the labels, G3's split and the routing. Four calls the Architect made inside the rulings, approved with the plan:
  - **A shorthand for G5:** where every rule in a section takes the same lines, the section states them once, at its top. Only routes-and-errors' "Refusing a request" uses it.
  - **`tests/AGENTS.md` names code-readability too,** since E2E specs are TypeScript. `scripts/` and `tools/` have no area file, so no guide reaches them.
  - **The drift pass's hooks "convention check" is dropped.** Lint enforces the rules of hooks, and a stale value from an incomplete dependency array is react-components' `Audit (correctness)` line.
  - **routes-and-errors' "Surfacing the cause" has `Write` and `Review` lines only,** since the correctness agent's "Graceful failure" asks the audit question for all code, client included.
- **Found along the way:** `react-hooks/exhaustive-deps` is only a warning in the client's lint config, and `npm run check` passes warnings, so an incomplete dependency array gets past the gate. React-components' hooks rule says so. Nathan ruled that the gate fails on warnings: the tech-debt story `lint-warnings-fail-the-gate.md` (2026-11-24).

D7 - an overwhelm pass, later (Nathan, 2026-11-24). A rule in context can still go unapplied when too many apply at once. For each reader, count the rules that apply to a typical change; a reader whose list is long gets it ranked or cut. Start with tier 1's always-on core (root `AGENTS.md`, `coder.md`), since it applies to every decision.
- **D2 and D7 run as one pass (Nathan, 2026-11-24).** 1,000 words is a smell test, not a target. A file over it is checked for two things: value that no longer pays for its tokens, and more rules than a reader can apply, where some get overlooked or work against each other. The always-loaded context (root `AGENTS.md`, `MEMORY.md` and the persona) is a small share of a request, so halving it saves perhaps 5% of the whole. Never cut valuable context just to get under 1,000. Trim where overwhelm is a risk, and split instructions out by domain where they don't always apply.
- **Method (Nathan approved, 2026-11-24):** for each reader, inventory what it actually loads, check whether it followed the rules it had, and mine the audits for which rules it missed and whether each was in its context. Probes only settle a specific cut.
- **The Coder pilot: done (2026-11-24),** in `instruction-overwhelm-coder-pilot.md`. At least 6 of 14 role sessions never loaded their persona. The pilot counted file opens. The Testing Strategy evaluation below also found guide passages returned by searches and shell commands. 48 of the last 77 Fix Now findings are wrong comments, a rule the Coder never had at writing time. Nathan approved P1–P5 (2026-11-24), applied in Batch 8; P6 (no cuts for overload yet) stands.
- **The QA Engineer pass: done (2026-11-25),** in `instruction-overwhelm-qa-engineer.md`. Its persona loads and its rules are mostly followed. Its misses are wrong comments and titles (11 of 15 Fix Now in Playwright code), and reports Nathan can't follow: 11–12% of his messages in QA sessions ask what something means, against 0–2% elsewhere. Nathan approved Q1–Q4, applied in Batch 9.
- **Across evaluations (Nathan, 2026-11-25).**
  - **A miss on its own isn't a failure:** redundant reviews and roles that focus on specific areas exist to catch it.
  - **What matters is evidence** that an agent pulls each instruction into context and weighs it while it works.
  - **If raising one rule's visibility lowers another's** from one evaluation to the next, triage: rank what matters most, and keep that visible.
  - **Nathan agrees with the changes so far:** the Coder's, the QA Engineer's, and the Code Reviewer.
  - **The method is now a guide:** `.claude/guides/persona-adherence-review.md`, which Nathan calls on ad hoc. It sits in no process.
- **The Test Planner pass: done (2026-11-25),** in `instruction-overwhelm-test-planner.md`. It's the guide's first run on a role with no audit history. Its evidence: the transcripts, an observed run on queued work (V14), the downstream readers' records, Nathan's messages, and an audit of five catalog suites (99 cases).
  - **Reach failed before P1:** 2 of 6 sessions didn't load the persona. The V14 run, the first since P1, loaded it first.
  - **The rules hold:**
    - the V14 run followed every rule it touched;
    - Nathan corrects the Test Planner rarely (about 6 of 118 messages ask what something meant);
    - the catalog agrees with the wiki (1 finding in 99 cases).
  - **The friction is judgment, in the hardest suites:** the desk's silent rows on DRAG-6 and DRAG-7.
  - **No case carries a Beyond the wiki note.** The rule is from 2026-11-22, after the cases were written.
  - **Nathan approved T1–T5 (2026-11-25).**
    - **T1:** the Relationship section is cut.
    - **T2:** the persona's copy of "Where Cases Come From" stays.
    - **T4:** the pointer in "How a case reads" is in Handoff. The catalog fixes and the Reconciler's three statuses are in Deferred follow-ups.
    - **T5:** the guide gained a trap: an IDE notice isn't a load.
    - **T3 is held.** The catalog has one ID range, which T4 fixes, so a checker rule would guard a single instance.
- **The Product Owner pass: done (2026-11-25),** in `instruction-overwhelm-product-owner.md`.
  - **Reach failed before P1:** 136 of 253 wiki edits came from sessions without the persona. The observed run (`d3c031cc`) read it first.
  - **Deducing versus deciding holds** with the persona loaded.
  - **"Never from code" was broken with the persona loaded, in 6 episodes.** Two followed root `AGENTS.md`'s "check a done-claim against the current code", a conflict between two loaded rules.
  - **The wiki audit found 2 Fix,** both in board-drag §10 text from before the page rules.
  - **The observed run passed its checks,** though it saw them first. It restated item-attachment §12's definitions as a README glossary, because the Architect's handoff wrongly said the wiki had none.
  - **Nathan approved O1–O4 and the guide's conflict row; all applied.** "Never from code" now covers what's built, and leads its section. The Relationship section and the gesture paragraph are trimmed.
  - **O5 and the form words (Nathan, 2026-11-25):**
    - **The form words are in Handoff:** the README's glossary is their one home, and item-attachment §12 points to it.
    - **O5 is in Deferred follow-ups,** since it changes wiki content, not an instruction file: the board-drag §10 rewrite, with the audit's optional list.

- **Architect evaluation complete (2026-11-25).** Across 12 historical recommendations Nathan found nine useful as given, corrected two that relied on unchecked premises, and had one outcome still open. The fresh D3 session loaded the persona first, checked its source material, and waited for approval on both batches. The first proposed change is to check the fact a recommendation or handoff depends on. [Evaluation and decisions for Nathan](instruction-overwhelm-architect.md#decisions-for-nathan)

- **Testing Strategy guide evaluated (2026-11-25).** Two of three sampled Coders and all three sessions in the earlier QA sample retrieved passages. Two retries to identify failed tests each produced a different result. Nathan approved keeping the run instructions together. The Coder’s stop instruction now directs it to the failed run’s report before a retry. [Evaluation and evidence](instruction-overwhelm-testing-strategy.md)

- **Test Coverage Workflow and its two agents evaluated (2026-11-25).** Two cases each received both intended reviews, and both catalog writes matched the closing verdict. The title-only control took the gate alone. The closing reviewer read the TREE-10.6 test diff before its catalog case. Nathan approved the §7 clarification. It now puts the catalog case and its cited wiki rules before the changed test lines. [Evaluation and evidence](instruction-overwhelm-test-coverage-workflow.md)

- **Documentation Standards evaluated for Planned markers and handoffs (2026-11-25).** Across three passages, the Coder identified all three as built and recorded two in the plan’s handoff. Both directly observed PO requests were acted on in the same turn. Story 7 cleared its markers before sign-off. The Catalog Coverage Report story was archived with a chat handoff still outstanding. The Architect recommends keeping the guide wording and measuring the handoff through archive at the next eligible close. [Evaluation and evidence](instruction-overwhelm-documentation-standards.md)

- **Story Flow and Done Checklist evaluation started (2026-11-27).** All four Triage entries in this story give options and a recommendation. The Architect who wrote the guide entered all four. The next measurement follows a different reader's first mid-story gap through routing and Nathan's decision where triage applies. [First measurement and plan](instruction-overwhelm-story-done-checklist.md)

D8 - what goes where, memory included (Nathan, 2026-11-24). Memory is private to this machine and unversioned: git doesn't track it, Nathan doesn't review it, sessions elsewhere (the cloud, claude.ai, another machine) never see it, and a memory's body loads only when it's recalled. So a rule kept only in memory applies only when it happens to be recalled.

| Kind of knowledge | Home |
|---|---|
| Product behavior | The wiki |
| Repo-wide architecture and guardrails | Root `AGENTS.md` |
| A code area's model and rules | That directory's `AGENTS.md` |
| A doc collection's conventions | Its README |
| How a kind of work is done | A guide |
| A role's behavior | Its persona or agent file |
| Work in flight, decisions, deferrals | Planning docs |
| Working with Nathan (preferences, motivations, calibration), this machine's environment, outside references | Memory |

- **The test for a borderline case:** should an agent in another session, on another machine or in the cloud follow this, or would Nathan want to review it? If yes, it goes in the repo. Memory keeps only what's about Nathan or this machine, plus pointers.
- **The other direction (repo → memory):** nothing in the repo files reads as being about Nathan or this machine, so nothing moves that way.
- The M table below applies it to each memory.

## Rules staged for rehoming

A rule cut from an instruction file waits here until it's rehomed or cut for good. A guide may lose single rules without being cut whole. **Tier** is D5's: 1 the Coder, 2 the Code Reviewer, 3 the Auditor. It's filled in as each row is decided.

| # | Rule | Cut from | Kind | Candidate homes | Tier | Decision |
|---|---|---|---|---|---|---|
| R1 | An inline object type that repeats gets a name (`type X = {…}`), reused at each site, so the copies can't drift apart. The guide's examples are server code and tests, not React. | `prettier-preemptive-practice.md`, signal 3 of "too much" | Duplication | The duplication audit pass, as a bullet in its "What you look for" (it lists logic, queries, JSX, class strings and test setup, but not types). And/or `coder.md`, to catch it at writing time | 1–3 | Done (2026-11-24): `code-readability.md`, with `Write`, `Review` and `Audit (duplication)` lines |
| R2 | A className whose logic is buried among static classes: move the static classes into a named constant, and keep only the conditional or dynamic part inline. Prettier never wraps a className, so a long one stays long. | `prettier-preemptive-practice.md`, signal 2 of "too much" | Long-line readability code smell. The repeated-class-string half is already the duplication pass's, through `tailwind-best-practices.md` §2 | `code-readability.md` | 1–2 | Done (2026-11-24): `code-readability.md`, with `Write` and `Review` lines |
| R3 | An inline object argument that makes Prettier spread a call one argument per line: name the object in a `const` above the call when that brings the call back onto one line. The same goes for a computed `${…}` in a template literal. | `prettier-preemptive-practice.md`, signal 4 of "too much" | Long-line readability code smell. A shape repeated across calls, such as `apiJson(…, { method: 'POST', … })` in four `client/src/api/` files, is a duplication finding instead, fixed with a shared helper | `code-readability.md` | 1–2 | Done (2026-11-24): `code-readability.md`, with `Write` and `Review` lines, and an `Audit (duplication)` line for the repeated shape |

## Rehoming candidates

From the Architect's read of all twelve guides (2026-11-24): instructions that might belong elsewhere, because they apply more broadly, sit in several places, or have no reader. Nothing is moved yet. "Read by" means the persona or agent that cites the section. **Tier** is D5's, filled in as each row is decided.

**One rule, several homes.** Pick one home, and point to it from the others.

| # | Rule | Now in | Candidate home | Tier | Decision |
|---|---|---|---|---|---|
| H1 | A phase or batch ends with the gate, the E2E run a stop takes, and a stop for review and commit | story-plan-template (Approach and phases), story-done-checklist step 6, audit-workflow §8, testing-strategy "Which run each stop uses" | One "working in batches" home. D4 rewrites it anyway (branches, agents continuing between gates) | | Open |
| H2 | Duplication rules, with three different thresholds for class strings: "2+ places" (tailwind §2), "5+ classes in 3+ places" (tailwind's smell test), "5+ classes, in 2+ places" (the agent) | tailwind §2, react "Hook Extraction", drizzle "Repeated Query Patterns", and the duplication agent's own list, which already restates each | The duplication agent's definition, with R1 and one threshold. The three guide sections go | 1–3 | Done (2026-11-24): one class-string threshold, 5+ classes in 2+ places, in styling. Each domain's duplication rule lives in its guide with an `Audit (duplication)` line: class strings in styling, JSX and hooks in react-components, query shapes in database, inline types in code-readability. The agent keeps its lens, plus business logic and test setup, which have no domain |
| H3 | Multi-step writes run in one transaction, and every check runs before the first write | drizzle "Transaction Boundaries", error-handling "Every check runs before the first write", root `AGENTS.md` (Error handling) | The drizzle section, or a server write-patterns guide. The others point | | Done (2026-11-24): database holds it. routes-and-errors' "every check runs before the first write" stays, as the request-side half, and points there |
| H4 | The request-check order, the shared helpers and the type messages | error-handling "Refusing a Request", and root `AGENTS.md`'s two long guardrails (the check order, and `requestEnforcement.test.ts`'s list) | error-handling holds the full order; `server/AGENTS.md` (which loads with any server file) holds the short rule and the `requestEnforcement` list. Root no longer carries either | 1 | Done (2026-11-24) |
| H5 | Every route or mutation has an answer to "what happens when this fails" | error-handling "Negative-Path Coverage", and the correctness agent's "what you look for" | The correctness agent. Cut from the guide | 3 | Done (2026-11-24): the correctness agent's "Graceful failure" holds it. routes-and-errors keeps only the `Audit (correctness)` calibration (Watch List, and which routes come first), and its "Surfacing the cause" has `Write` and `Review` lines only |
| H6 | Test-writing rules written twice: Given before When, and an observation helper's header saying what it reads. Two differently worded lists of cost signals. Two who-writes-what tables | testing-strategy ("Two writing rules", "When a surface test costs more…", "Who writes which"), and test-coverage-workflow §2 and §5 | testing-strategy for the writing rules and the signals, test-coverage-workflow for the roles table, each pointing to the other | — | Done (2026-11-24): testing-strategy holds the writing rules and the one list of cost signals, which took in the dissection list's sharper wording. §5's checks 3, 4 and 7 point there. The roles table is test-coverage-workflow §2's, and testing-strategy's "Who writes which" keeps only who writes which suite |
| H7 | How E2E runs work: slots, ports, workers, reports, `E2E_WORKERS`, `--reporter` | testing-strategy "Running the tests" (about a quarter of the guide), and root `AGENTS.md` "Running the App" | A running-the-tests reference (new, or `tests/README.md`). `AGENTS.md` keeps the commands. Bears on D2 | — | Done (2026-11-25). Nathan kept “Running the tests” in Testing Strategy. The Coder’s E2E stop instruction points there for the original report before a retry. |
| H8 | Deferral and routing: a route needs a destination that names it; a question offers "defer it" and "leave as shipped"; unnamed variants and candidate cases go to `mvp-deferrals.md`; skip-and-defer | audit-workflow §6 and §9, story-plan-template (Open questions, Inbound deferrals), testing-strategy, test-coverage-workflow §7, and memory (`feedback_mvp_defer_hardening`) | D3's hardening and deferral guide | | Done (2026-11-25), Batches 13–14: the story flow in `story-done-checklist.md`, and where deferred work goes in `deferral.md` |

**A broad rule in a narrow home.**

| # | Rule | Now in | Candidate home | Tier | Decision |
|---|---|---|---|---|---|
| H9 | Deeply nested conditionals (3+ levels) → named pieces or early returns | react-patterns "Component Composition / Extraction" | A general readability guide, with R2 and R3 (new). Q2 | 1–2 | Done (2026-11-24): `code-readability.md`, with R2 and R3 |
| H10 | A defect that can't be reproduced by hand is settled by a throwaway test, shown failing before the fix | audit-workflow §8, for audit findings only | Any defect claim: `coder.md`, and the QA Engineer's defect reports | 1 | Done (2026-11-24): `coder.md` holds it, for any defect that comes without a reproducer. Audit-workflow §8 points there. The QA Engineer's defects already carry a reproducer, so its persona doesn't change |
| H11 | Check a claim of "fixed" or "done" against the current code, not against memory or a note | audit-workflow §9, for Close-out rows only | Every status claim (handoffs, status lines, memory): every persona, or root `AGENTS.md` | — | Done (2026-11-24): root `AGENTS.md`, "Docs and Process", which every session loads. Audit-workflow §9 points there |
| H12 | Every schema change has a generated migration, and an applied migration is never hand-edited | drizzle "Migration Hygiene", read only by the drift pass, after the fact | `server/src/db/AGENTS.md`, which loads when the schema is opened. The drizzle guide's check points there | 1 | Done (2026-11-24). Migrations live in `server/drizzle/`, where the db area file doesn't load, so the database guide's `Write` and `Audit (drift)` lines point to it (D6) |
| H13 | `projects.parentId` is a real FK that doesn't cascade, and `items.parentId` is a soft reference the app walks | drizzle "Self-Referential FK Caveat" | `server/src/db/AGENTS.md` holds both halves; root keeps "the `parent_id` subtree walk stays app-side" | 1 | Done (2026-11-24) |
| H14 | Prettier's auto-format is the standard: run `prettier --write` on changed files | tailwind §4 only, since the Prettier guide was cut | `coder.md`, or root `AGENTS.md`'s gates line. Tailwind's class-order spot-check goes, since the plugin sorts | 1 | Done (2026-11-24): `npm run check` already fails on unformatted code. Styling's class-order section is gone, since the plugin sorts, and `coder.md`'s gate bullet says to run `npx prettier --write` on what you changed first |
| H15 | The four pattern guides (react, drizzle, tailwind, error-handling) are titled "Audit Checklist", and the Coder persona cites none of them (root `AGENTS.md` points at error-handling). Their writing-time rules reach code only after the fact | Those four guides | They become D6's domain guides, with labeled tier lines, read whole by the Coder, the Code Reviewer and the audit passes alike | 1–3 | Done (2026-11-24), by D6 |

**Sections no pass or persona reads.** Assign a reader, or cut.

| # | Section | Note | Candidate | Tier | Decision |
|---|---|---|---|---|---|
| H16 | react-patterns "Memoization", "List Rendering" | No audit agent's guide list includes them | List Rendering (keys) to the correctness agent, Memoization to the file-responsibility or correctness agent, or cut | 1–3 | Done (2026-11-24): both stay in react-components. List keys get `Write`, `Review` and `Audit (correctness)` lines. Memoization gets `Write` (only where the cost is real) and `Audit (correctness)`, which carries the calibration |
| H17 | tailwind §1 tokens, §3 `@apply`, §6 container queries, §8 dynamic class strings | The client has 32 `text-[Npx]` and no `@apply` or container queries. §8 is a real bug risk (Tailwind can't see `'bg-' + color`) | §8 to the correctness agent, §1 to the drift agent if wanted, cut §3 and §6 | 1–3 | Done (2026-11-24): §8 stays in styling, with `Write`, `Review` and `Audit (correctness)` lines. §1, §3 and §6 are cut. Tokens go to `epic-8-decisions.md`'s UI consistency pass, and "constants, not `@apply`" folds into the constants rule |
| H18 | tailwind §7 Theme / Dark Mode | The drift agent reads it as a convention, but the app is dark-only (no `prefers-color-scheme` or `data-theme`), so it doesn't describe this project | Cut, or rewrite to the app's convention | — | Done (2026-11-24): cut. The app is dark-only, and theming belongs to the UI consistency pass |
| H19 | tailwind §5 Accessibility | Unread, and not about Tailwind. `mvp-deferrals.md` rules assistive tech out of the MVP, while keyboard use is a rule | Keep the keyboard half where the Coder reads it; the rest waits for a post-MVP accessibility home | 1–2 | Done (2026-11-24): the keyboard half moves to react-components (a clickable non-button gets a role, focus and Enter/Space, and `focus:outline-none` never stands alone). The assistive-tech half is cut, since `mvp-deferrals.md` rules it out of the MVP |

**Stale or conflicting, found along the way.**

| # | Rule | Problem | Candidate | Tier | Decision |
|---|---|---|---|---|---|
| H20 | epic-done-checklist: "MCP tools in `server/src/mcp.ts` updated", "the Bruno collection covers new endpoints" | The tools live in `lib/mcpTools.ts`, and the contract tests already hold the MCP tools and the authored Bruno requests to the API | Reword to what the contract tests don't cover (a new endpoint's Bruno request), or drop | — | Done (2026-11-24): the MCP line is dropped, since `mcpTools.test.ts` and `server/AGENTS.md` hold it. The Bruno line asks only for a new endpoint's request |
| H21 | epic-done-checklist: "No skipped or pending tests left over" | Conflicts with skip-and-defer, where a cut test stays skipped with a deferral record so it can be restored | D3 reconciles the two | | Done (2026-11-25), Batch 14: the line asks for a `// Skipped:` comment and a hardening story naming the case |

## Always-loaded instructions to slice

From the Architect's read of everything an agent carries from the start (2026-11-24). Every session loads root `AGENTS.md` (2,550 words) and `MEMORY.md` (610). A persona session adds its persona: Architect 500, Coder 1,050, Auditor 860, Product Owner 1,260, Test Planner 1,730, QA Engineer 2,860. A subagent carries its definition (400–815), and the audit passes read `auditor.md` too. `workflow/AGENTS.md` (4,550) is read only for the drag layer, so it's already a slice by code area. About 1,600 of root `AGENTS.md`'s words are code-writing rules, which the Product Owner and the Test Planner carry and never use.

These rows are instructions that could move to a slice by code area, or by task, so that only the reader who needs them loads them. **Tier** is D5's, filled in as each row is decided.

**Mechanism: verified (the Architect, 2026-11-24).** When an agent first opens a file in a directory, Claude Code adds that directory's `AGENTS.md` to its context, as PostToolUse context labeled `tool.call hook additional context`, and subagents get it too. The transcripts show `workflow/AGENTS.md` arriving 58 times across 17 sessions and subagent runs, with no hook of Nathan's involved. So a directory `AGENTS.md` is a slice by code area that routes itself. It arrives after the first file in the area is opened, not at session start.

**Root `AGENTS.md` → by code area (Nathan approved the Architect's recommendations, 2026-11-24).** The principle: root keeps what every session needs to orient itself or plan (what the app is, the stack, the data model, the architecture decisions, the guardrails that span client and server, docs and process, the layout, and how to run and gate). An area file takes a rule that's acted on only while working in that area. New area files: `server/AGENTS.md` (it covers `server/tests/` too), `server/src/db/AGENTS.md`, `client/src/AGENTS.md` and `tests/AGENTS.md`.

| # | Instruction | Words | Who needs it | Candidate home | Tier | Decision |
|---|---|---|---|---|---|---|
| V1 | Reindex disclosure (`applyWriteResponse`, `newer`, `foldSheetAnswer`…) | 250 | Client write paths, and a new server write route | Root keeps two lines (never merged alone, folded through `applyWriteResponse`). The fold paths and write numbering → `client/src/AGENTS.md`, briefly, since `positionedWrite.ts`'s header holds the record. The server half → `server/AGENTS.md`. Alternative: all of it to the client file | 1 | Approved |
| V2 | The request-check order, and the `requestEnforcement` list | 310 | Server routes | `server/AGENTS.md`, short; the full order stays in `error-handling-patterns.md` (H4). Alternative: `server/src/routes/AGENTS.md` | 1 | Approved |
| V3 | Client types from the contract, and the contract's import direction | 270 | Server schemas, client `api/` | Root keeps "`generated.ts` is generated, never hand-edited". The `types.ts` rows → `client/src/AGENTS.md`; the import direction → `server/AGENTS.md`; the generator workspace → `tools/api-contracts/README.md` | 1 | Approved |
| V4 | `connect()`, client test fixtures, E2E helpers, case-ID titles | ~215 | People writing tests | `connect()` → `server/AGENTS.md`; the fixtures → `client/src/AGENTS.md`; the E2E helpers → `tests/AGENTS.md`. Case-ID titles stay in root, since they span all three test areas | 1 | Approved |
| V5 | The E2E detail in "Running the App" | ~200 | People running tests | testing-strategy's "Running the tests" (H7). Root keeps the commands. Alternative: `tests/AGENTS.md` | — | Approved |
| V6 | Known issues: `npm audit` | ~35 | Epic close | The epic checklist's `npm audit` step | — | Approved |
| V22 | "Routes import from `lib/`" | 20 | Server routes | `server/AGENTS.md` | 1 | Approved |
| V23 | Error handling (Architecture decisions) | 40 | Server | `server/AGENTS.md` | 1 | Approved |
| V24 | The hand-rolled cascade list under "the DB owns integrity" | 60 | Server | `server/AGENTS.md`; the principle stays in root | 1 | Approved |
| V25 | The pointer to `workflow/AGENTS.md` | 30 | — | Deleted, since the file loads itself. Repo Layout keeps the mention | — | Approved |
| V26 | The API Routes table | 120 | Server | `server/AGENTS.md`. Alternative: stays as orientation | — | Approved |
| V27 | "One hierarchy-write primitive" | 120 | Server writes, and plans | Stays in root: a plan decides where a write's logic goes, often before any server file is open | 1 | Approved: stays |

**Bears on D6:** each area file can end with a routing line to its domain guides. Routing by path reaches subagents with no instruction at all, and could replace the routing line D6 gives each persona. Decided in D6's G4: area files name their guides, and each persona and agent names only its label.

**`MEMORY.md` → the audit guide or a persona.** Only the index loads every session; a memory's body loads when it's recalled.

| # | Instruction | Who needs it | Candidate home | Tier | Decision |
|---|---|---|---|---|---|
| V7 | Six audit memories: scope from tags, cadence, value and scope, run sizing, epic seams, fix batches | Auditor, Architect | Their content not yet in a guide (tag placement, comment-only files, about 8 instances per window, epic seams, who writes the batch plan) goes into `audit-workflow.md` or `architect.md`, dropping six index lines from every session | 3 | Approved, as M8 |
| V8 | Pointer-only memories: story audit cadence, standard story flow, tests pin unstated specifics | — | The guide already holds each rule. Delete, unless the Why adds something | — | Approved, as M8 and M14 |
| V9 | Delete drafts after applying, concurrent Coder edits, story grooming is shared | Sessions sharing the working tree | Those personas, or `documentation-standards.md` | | Waits on D4, as M12 |

**`coder.md`**

| # | Instruction | Candidate home | Tier | Decision |
|---|---|---|---|---|
| V10 | "Patterns to Follow" (about 250 words): activity logging, route shape, batch reorders, `getByIdOrNotFound`, `tx?`, optimistic updates | The server rules → `server/AGENTS.md`; optimistic updates → `client/src/AGENTS.md`. The routing paragraph and "Stack Context" fold into one line in Your Job. Alternative: the D6 domain guides, as `Write:` lines | 1 | Done (2026-11-24) |
| V11 | The migration command, and "never change the schema without a migration" | `server/src/db/AGENTS.md` (H12) | 1 | Done (2026-11-24) |
| V12 | **Stale:** "Touch `server/src/mcp.ts`…" (the tools live in `lib/mcpTools.ts`, and the contract tests check them). "Add a route without updating `index.ts`" (a new route also needs a contract registration, which `routeDiscovery.test.ts` enforces). "Remove a workphase from the DB" (deleting one leaves its items with a null workphase) | The first two fixed as they moved to `server/AGENTS.md`; the third dropped | 1 | Done (2026-11-24) |
| V13 | "Code Review" (also in `architect.md` and `qa-engineer.md`) | `coder.md` is already its one home, which `architect.md` and `audit-workflow.md` point to. D5's Code Reviewer reshapes it | 2 | Done (2026-11-25): `coder.md`'s "Code Review" holds both checks; the QA Engineer, the Architect, audit-workflow §8 and the story checklist point there |

**`test-planner.md`**

| # | Instruction | Candidate home | Tier | Decision |
|---|---|---|---|---|
| V14 | "The Desk" (about 250 words). Its heading makes general rules look desk-only, and the desk reads the persona for them | Sorted by who needs each rule (Nathan, 2026-11-25). The rules for reading a case go to `docs/test-plans/README.md` as "How a case reads": a row is judged in the case's own Given and When; the Then is the claim; an open detail versus a silent case. Every reader of a case needs them, the Test Planner too, and every reader already reads the README. The named-value rule merges into the README's existing "A value the wiki names goes by its name". The desk-only rules (never reword; the reply forms) are already in `test-planner-desk.md`. The persona drops the section, keeping one line on where the desk's answers go, and the desk reads the README instead of the persona | — | Done (2026-11-25): the README's "How a case reads" (the Test Planner), the persona's section deleted, and the desk pointed at the README |
| V15 | The end-of-epic pass's resume packet | The epic checklist's test-plan pass, read only at epic close | — | Done (2026-11-24) |
| V28 | Your Job's first bullet (golden path, boundary, transitions, where rules meet) | Dropped: "Questions You Always Ask" 1–4 says the same | — | Done (2026-11-24) |

**`qa-engineer.md`** (the largest persona)

| # | Instruction | Candidate home | Tier | Decision |
|---|---|---|---|---|
| V16 | Run mechanics in "Sessions, Results and Runs": JSON report naming, `--reporter`, slots | testing-strategy's "Running the tests", which holds them; the persona keeps the background run, reading the report, and passing alone and in a file's run | — | Done (2026-11-24) |
| V17 | "The End of a Scope", and the spawn-and-brief half of "The Test Reviewer" | `test-coverage-workflow.md` already holds them, "no reasons, no argued verdict" and "a third pass waits for Nathan" included. The persona keeps the routing, which the workflow points to | — | Done (2026-11-24) |
| V18 | "Stamps" (about 230 words) | The catalog README holds the title format, who stamps, retired IDs, the title-only diff and re-titling. The persona keeps stamping as you write, a partial test keeping its stamp, and the handoff line | 1 | Done (2026-11-24) |
| V19 | Given-before-When and the observation-helper header in "How You Write Them": H6's third copy | A pointer to testing-strategy's "Two writing rules"; the bullet listing `tests/AGENTS.md`'s rules is shortened too | 1 | Done (2026-11-24) |

**`auditor.md`**

| # | Instruction | Candidate home | Tier | Decision |
|---|---|---|---|---|
| V29 | "Stack context" | Dropped: every audit pass loads root `AGENTS.md` (14 pass transcripts show it), which holds the stack, the schema's source and the client-types rule | — | Done (2026-11-24) |

**`architect.md` and `product-owner.md`**

| # | Instruction | Candidate home | Tier | Decision |
|---|---|---|---|---|
| V30 | Architect: what memory holds (D8's rule) | `documentation-standards.md`, which every writer follows: its memory line grew into the rule, and "Where knowledge lives" gained D8's table. The Architect keeps running the pruning passes | — | Done (2026-11-24) |
| V31 | Both: "a roadmap tracks feature stories only" | `story-plan-template.md`, "A tech-debt story"; audit-workflow's roadmap-entry fallback now says it's for a feature story | — | Done (2026-11-24) |
| V32 | PO: the gesture-boundary paragraph | The convention → `docs/wiki/README.md`, "What a page holds", where the Test Planner reads it. The PO's response (recommend no wiki change; bring a grey area to Nathan) stays in the persona | — | Done (2026-11-25): the convention is in the wiki README (the PO), and the persona keeps the PO's response with a pointer |
| V33 | PO: Your Job's first bullet | Shortened to a pointer: "Questions You Always Ask" 1–3 say the same | — | Done (2026-11-24) |

**Subagents**

| # | Instruction | Candidate home | Tier | Decision |
|---|---|---|---|---|
| V20 | Each audit agent's "Guides to read" list of section names | Replaced by D6's `Audit (lens):` lines | 3 | Done (2026-11-24): the area files' routing lines and each agent's label replace them. Pointers to guides D6 doesn't cover moved into the bullets that use them |
| V21 | The correctness agent's "Graceful failure" (H5). "Why the mapping is guarded" is restated in the Test Reviewer, the Reconciler and `test-coverage-workflow.md` §1 | One home each | | Done (2026-11-24). Graceful failure: the correctness agent holds it, and routes-and-errors keeps only its calibration (H5). "Why the mapping is guarded": test-coverage-workflow §1 holds it, and the two agents keep one line each, pointing there |

**Repeated across personas, for D7 rather than a slice:** "never edit a living doc you don't own" appears in six files; the "Relationship to Other Personas" sections in the Product Owner, Test Planner and QA Engineer personas describe the same edges from each side; and the `/code-review` procedure appears in three personas.

## Memories to rehome

D8 applied to each memory, from the Architect's read (2026-11-24). Memory lives in `~/.claude/projects/c--Users-natha-Dev-KanbanApp/memory/`. A memory that moves wholly is deleted once its content lands, along with its `MEMORY.md` line. **Tier** is D5's, for rows whose new home is a tier's file; it's filled in as each row is decided.

| # | Memory | What it holds | Candidate home | Tier | Decision |
|---|---|---|---|---|---|
| M1 | `architecture_data_modeling` | The integrity seam, the four tools, inline FK vs link table, assignment vs authorship | `server/src/db/AGENTS.md`, which loads when the schema or migrations are opened. Alternative: the drizzle guide as D6's database guide | 1 | Approved |
| M2 | `naming_conventions` | "item" not "card", the tiers Stub/Card/Sheet/Headline, pending renames | Root `AGENTS.md` "Naming". The tier definitions → a glossary in the wiki README, by handoff to the Product Owner | 1 | Approved |
| M3 | `project_hierarchy_decision` | Generic items, user-defined types, no type nesting rules, the depth cap is for display | Root `AGENTS.md`'s data model, with the reason as a clause | 1 | Approved |
| M4 | `architecture_board_column_workflow` | Why flat, no cross-workflow kanban, project-owned boards, the Inbox and saved-filter design | Flat workphases and no cross-workflow kanban → root's architecture decisions. The soft `workphaseId` → `server/src/db/AGENTS.md`. The Inbox and saved filters → `epic-6-decisions.md` | 1 | Approved |
| M5 | `architecture_events_notifications` | Schema design for a future epic | `epic-8-decisions.md`. Two copies of one design today; the memory itself says to re-check with Nathan where they differ | | Done (2026-11-24): Nathan ruled that the more recent note wins where they differ. The memory was the newer one, though the two barely differed. Its table sketch, preference cascade and read model are now `epic-8-decisions.md`'s "Schema sketch", and the memory is deleted. Seen but not fixed: that doc's Q5 (whether to test the MCP layer) is out of date, since `server/tests/contracts/mcpTools.test.ts` exists. That's for whoever grooms Epic 8 |
| M6 | `toolchain_gotchas` | Shell quirks, React lint and Prettier quirks | The client quirks → `client/src/AGENTS.md`. EADDRINUSE and the shared test database → `server/AGENTS.md`. The coverage-table quirk → testing-strategy. The lowercase `c:\` and heredoc quirks stay, as this machine's environment | 1 | Approved |
| M7 | `architecture_testing` | The tuning panel's future, the E2E seeding coupling | `seedDragTuning` → `tests/AGENTS.md`; the exported `app` → `server/AGENTS.md`; the panel's future → testing-strategy's "What isn't tested" | 1 | Approved |
| M8 | Six audit memories: `feedback_audit_scope_tags`, `feedback_audit_value_scope`, `feedback_audit_run_sizing`, `feedback_epic_audit_seams`, `feedback_audit_fix_batches`, `feedback_story_audit_cadence` | Tag placement, run sizing, epic seams, comment-only files, who writes batch plans; one pointer | `audit-workflow.md` and `architect.md` (V7, V8). Alternative: keep the Why behind batches as a one-line memory | 3 | Approved |
| M9 | `feedback_roadmap_features_only`, `feedback_fix_tests_unless_churning` | Planning rules | `architect.md` and `product-owner.md` for roadmaps; `story-plan-template.md` for broken tests | — | Approved |
| M10 | `feedback_wiki_self_evident_boundaries` | What the wiki leaves out | `product-owner.md` | — | Approved |
| M11 | `project_placeholder_ui_deferrals`, `feedback_mvp_defer_hardening` | Where deferrals go, and skip-and-defer | D3's deferral guide | | Done (2026-11-25), Batch 14: `deferral.md` holds both, and the memories are deleted |
| M12 | `feedback_concurrent_coder_edits`, `feedback_drafts_delete_after_apply`, `feedback_story_grooming_shared` | Rules for sessions sharing the tree | The personas, or `documentation-standards.md` (V9). D4's branches and worktrees may change them | | Waits on D4 |
| M13 | `feedback_shared_tree_math`, `feedback_test_plan_ownership_boundary` | A pointer, plus Nathan's reason | Fold the reason into the rule's home as a present-tense reason, then delete | 1 | Approved |
| M14 | `feedback_standard_story_flow`, `feedback_tests_pin_unstated_specifics` | Pointers only | Delete (V8), after checking each guide holds its rule | — | Approved |
| M15 | `project_epic4_done_column_rework` | Skip consolidating terminal-flag code until Epic 4 | A "provisional" line in root `AGENTS.md`, like the labels row's. It goes when Epic 4 builds | 1 | Approved |
| M16 | `feedback_roadmap_is_truth` | The roadmap wins; memories name epics by title | The memory-naming half → D8's memory convention. The rest is already in `architect.md` and `product-owner.md` | — | Approved |
| M17 | `project_move_vs_put_workflow_boundary`, `project_api_schema_conventions` | The cross-workflow rule and its route-vs-primitive split; the wiki/OpenAPI line | If they ever move: the hierarchy-primitive guardrail in root `AGENTS.md`, and the wiki README or `product-owner.md` | | Kept (Nathan, 2026-11-24) |
| M18 | `project_branch_workflow` | Merge lessons | D4's guide, once it exists | | Kept until D4 (Nathan, 2026-11-24) |
| M19 | `project_two_position_values`, `project_code_review_trial` | Work in flight | Fine as memory until Epic 4's Story 3 and D5 settle them | | Keep. The code-review trial is settled by D5 (2026-11-25), and its memory is deleted |
| M20 | (new) A reference memory | The Quick Items design doc in Google Docs | Memory, as a reference | | Dropped (Nathan, 2026-11-24): the design doc is out of date, and `epic-4-roadmap.md` is the source of truth. The roadmap no longer cites the doc, and `mvp-roadmap.md`'s Quick Items line points to the roadmap |

**Applied (2026-11-24):** M1–M4, M6–M10 and M13–M16 landed in their homes and their memories are deleted: `MEMORY.md` went from 30 lines to 12, and M5 then took it to 11. M20 was dropped. M11 landed with D3 (2026-11-25). Still open: M12 (D4). Corrections made as content moved:
- the data-modeling memory listed boards, columns and workphases as DB cascades, but they're the hand-rolled deletes;
- the toolchain memory's `loadBoard` example now lives in `workflow/useBoardLoad.ts`;
- the epic-seams memory contradicted audit-workflow §10's range. Nathan ruled (2026-11-24): the epic-wide audit isn't a range audit. It chooses the files most relevant to the epic, for a wide, redundant look at the epic as a whole, and leaves out files that tech-debt stories or refactors reached into. It takes no `*-audited` tag, so the next story audit reaches back to the last story audit and takes in both audits' fixes. §10 and §2 say so.

## Work, in batches

- **Batches 1–4 are committed (`3c7efe79`), batches 5–6 (`1d97b308`), batch 7 (`9ec945e4`) and batches 8–9 (`daa4d265`).**
- **Batch 1, root `AGENTS.md`, `MEMORY.md` and the area files: done (2026-11-24).** Root went from 2,551 words to 1,891: about 900 moved out, and about 250 came in from memory (the Naming section and four architecture decisions). The four area files were created: `server/` 781 words, `server/src/db/` 598, `client/src/` 551 and `tests/` 147. `MEMORY.md` went from 607 words to 224. Pointers were updated in `coder.md`, `qa-engineer.md`, `architect.md`, `product-owner.md`, the drift agent, `documentation-standards.md`, `audit-workflow.md`, `story-plan-template.md`, `testing-strategy.md` and `epic-done-checklist.md`. Audit-scope's S1 group takes `server/AGENTS.md`.
- **Batch 2, `coder.md`: done (2026-11-24).** 1,079 words → 820. "Patterns to Follow" and "Stack Context" moved to the area files, or folded into one routing line in Your Job; three stale "never without asking" lines were fixed as they moved or dropped. `server/AGENTS.md` is now 927 words, `server/src/db/AGENTS.md` 628 and `client/src/AGENTS.md` 567.
- **Batch 3, the other personas: done (2026-11-24).**
  - Auditor 858 → 795 words, Test Planner 1,725 → 1,626, QA Engineer 2,860 → 2,621.
  - The Architect and the Product Owner hold role behavior only.
  - Left for later: Code Review (D5), the Relationship sections (D7), and the Test Planner's Desk section (V14, the Test Planner's handoff).
- **Batch 4, the Architect and the PO: done (2026-11-24).**
  - Against HEAD, `architect.md` is 504 → 511 words: the memory rule left, and a check against area `AGENTS.md` files came in.
  - `product-owner.md` is 1,263 → 1,365. The gesture-boundary paragraph from memory stays until the PO's README handoff lands, which takes it back to about 1,290.
  - What memory holds now lives in `documentation-standards.md`, with D8's table under "Where knowledge lives".
- **Batch 5, Nathan's rulings: done (2026-11-24).**
  - M5: the events memory is folded into `epic-8-decisions.md`.
  - M20: dropped. `epic-4-roadmap.md` no longer cites the design doc, and `mvp-roadmap.md`'s Quick Items line points to the roadmap.
  - Q2: answered.
  - D6: groomed (G1–G9).
- **Batch 6, the guide rows outside D6: done (2026-11-24).**
  - **H20:** the epic checklist's MCP line is dropped, and its Bruno line asks only for a new endpoint's request.
  - **H10:** `coder.md` holds the probe rule for any defect without a reproducer, and audit-workflow §8 points there.
  - **H11:** root `AGENTS.md`, "Docs and Process", holds "check a fixed or done claim against the current code", and audit-workflow §9 points there.
  - **H6:** testing-strategy holds the writing rules and the one list of cost signals; test-coverage-workflow holds the roles table, and §5 points to the signals.
  - **V21's mapping half:** test-coverage-workflow §1 holds it, and the two test agents keep one line each.
  - Words against HEAD: root 1,891 → 1,948, `coder.md` 820 → 878, audit-workflow 4,211 → 4,165, testing-strategy 3,704 → 3,716, test-coverage-workflow 3,186 → 3,088, the Test Reviewer 770 → 734, the Reconciler 650 → 600.
- **Batch 7, D6: done (2026-11-24).**
  - **The guides.** The four pattern guides are renamed with `git mv` and rewritten as domain guides, and `code-readability.md` is new. Words: react-components 454 → 699, styling 597 → 231, database 424 → 504, routes-and-errors 1,446 → 1,332, code-readability 305. The five total 3,071, against the four's 2,921.
  - **The routing.** `server/AGENTS.md`, `client/src/AGENTS.md` and `tests/AGENTS.md` end by naming their domain guides, and `server/src/db/AGENTS.md` took the self-referential FK facts. `coder.md` acts on `Write:` lines and runs Prettier before the gate. `auditor.md` and the four audit agents act on their lens's `Audit` lines, and the agents' "Guides to read" lists are gone.
  - **Words against HEAD:** coder 878 → 917, auditor 795 → 821, correctness 554 → 483, duplication 538 → 470, drift 818 → 747, file responsibility 413 → 408, documentation-standards 2,248 → 2,460, `server/` 927 → 949, `server/src/db/` 628 → 671, `client/src/` 567 → 589, `tests/` 147 → 166. Root and audit-workflow each changed a phrase.
  - **`epic-8-decisions.md`'s UI consistency pass** took the token and theming question (H17, H18).
- **Batch 8, the Coder pilot's P1–P5: done (2026-11-24).**
  - **P1:** root `AGENTS.md` says a role prompt loads its persona file first.
  - **P2:** `code-comments.md` gained "A comment is true about the code", with the drift agent's list of wrong-comment patterns and `Write`, `Review` and `Audit (drift)` lines; the drift agent points there. `coder.md` re-reads touched and stale comments before a stop.
  - **P3:** "Use what exists" is `coder.md`'s first rule.
  - **P4:** `coder.md`'s whole-guide pointers to `documentation-standards.md` and `testing-strategy.md` are gone; testing-strategy is pointed to where a new test is placed.
  - **P5:** `client/src/AGENTS.md`, "Writes", has the answer-ordering rule, routed to the guards that exist.
  - **Words against HEAD:** root 1,948 → 1,982, `coder.md` 917 → 1,021, `code-comments.md` 1,622 → 1,931, the drift agent 747 → 593, `client/src/` 589 → 676. `coder.md` is now just over the 1,000-word smell test, from two rules the pilot's evidence asked for.
- **Batch 9, the QA Engineer pass's Q1–Q4: done (2026-11-25).**
  - **Q1:** `qa-engineer.md` asks for questions and reports to Nathan in plain words, standing alone.
  - **Q2:** `qa-engineer.md` re-reads touched and stale comments, helper headers and test titles before a stop.
  - **Q3:** `tests/AGENTS.md`'s helper rule covers any helper, and points to the helpers' own comments; most helper files have no header.
  - **Q4:** "Relationship to Other Personas" is cut from `qa-engineer.md`, and its one unique line moved to "When a Test Fails".
  - **Words against HEAD:** `qa-engineer.md` 2,621 → 2,604, `tests/AGENTS.md` 166 → 192.
- **Batch 10, D5's Code Reviewer: done (2026-11-25), uncommitted.**
  - **New:** `.claude/agents/code-reviewer.md`, 528 words.
  - **The writers' side:**
    - `coder.md`'s "Code Review" runs both checks;
    - `qa-engineer.md`, `architect.md`, audit-workflow §8 and `story-done-checklist.md` point there;
    - audit-workflow §5 notes what the Code Reviewer should have caught;
    - `code-comments.md`'s conventions gained `Review:` lines;
    - `test-reviewer.md`, test-coverage-workflow §7 and `documentation-standards.md` name the Code Reviewer.
  - **Memory:** `project_code_review_trial` is deleted.
  - **Words against HEAD:** `coder.md` 1,021 → 1,077, `qa-engineer.md` 2,604 → 2,542, `architect.md` 511 → 475, audit-workflow 4,170 → 4,218, `code-comments.md` 1,931 → 1,979; the rest changed by a phrase.
  - **The agent is registered:** `code-reviewer` is in the Agent tool's list.
  - **After the replay (Nathan, 2026-11-25):** the agent stays on `sonnet`, and gained two lines aimed at its misses. Each comment is read claim by claim against the code it describes, and each behavior the diff changes gets a search for the comments describing it. The next story measures it.
  - **New guide:** `.claude/guides/persona-adherence-review.md`. It holds the evaluation method (reach, adherence, misses), what to change for each kind of evidence, and the displacement watch across evaluations.
- **Batch 11, the Test Planner pass: done (2026-11-25), uncommitted.**
  - **V14:**
    - the Test Planner wrote "How a case reads" into `docs/test-plans/README.md`, in the observed run;
    - `test-planner.md` dropped "The Desk", and its QA Engineer bullet says where the desk's answers go;
    - `test-planner-desk.md` reads the README's section, not the persona.
  - **New:** `instruction-overwhelm-test-planner.md`.
  - **T1:** `test-planner.md`'s Relationship section is cut, and its desk detail joins "What Reaches You".
  - **T5:** `persona-adherence-review.md`'s Reach traps gained the IDE notice.
  - **T4:**
    - Handoff has the Test Planner's pointer in "How a case reads";
    - Deferred follow-ups has its catalog fixes and the Reconciler's three statuses.
  - **Words against HEAD:** `test-planner.md` 1,626 → 1,153; `test-planner-desk.md` 543 → 542.
- **Batch 12, the Product Owner pass: done (2026-11-25), uncommitted.**
  - **The PO, in the observed run:** `docs/wiki/README.md` gained V32's gesture convention and a forms glossary.
  - **O1 and O2:** `product-owner.md`'s "Never from code" leads "Where Rules Come From", and covers what's built.
  - **O3:** the Relationship section became three sub-bullets on the questions that reach the PO.
  - **O4:** the gesture paragraph is the PO's response.
  - **The guide:** `persona-adherence-review.md`'s Misses table gained the conflict row.
  - **New:** `instruction-overwhelm-product-owner.md`.
  - **Words against HEAD:** `product-owner.md` 1,365 → 1,157.
- **Batch 13, D3's story flow: done (2026-11-25), uncommitted.** The gate passes.
  - **`story-done-checklist.md`,** retitled "Story Flow and Done Checklist":
    - new sections for the levels, saying more, scope creep and triage, with the lean in Triage;
    - the steps: the handoff keeps its bookkeeping, the PO's marker removal stays before the Playwright tests, step 6 is triage, and the audit's findings go to a second triage;
    - Before sign-off: every Triage item has a ruling, carried out.
  - **`story-plan-template.md`:**
    - Open questions holds blocking scope creep and hand-offs within level 4;
    - Triage is new, in both skeletons: who raised each item, the level it touches, its options, the lean, then Nathan's ruling;
    - the handoff's behavior decisions are gone.
  - **Root `AGENTS.md`:** "How a story runs" points to the checklist, and a new bullet says what scope creep is and where it goes.
  - **`audit-workflow.md`:**
    - §5 reads Triage's deferred and dropped items, sends a PO request to Triage, and makes the Code Reviewer note evidence;
    - §6: a tier is the lean, and every required finding goes in Triage;
    - §8 is "Working the taken findings", with a round for a fix that changes a level above;
    - §9 closes out by ruling;
    - §10 makes the lens note evidence, and its close-out triages from the report's table.
  - **The personas:**
    - **`coder.md`:** a behavior decision goes in Triage when it's made;
    - **`qa-engineer.md`:** routing lines point to a new "Where Your Items Go";
    - **`test-planner.md`:** "Where a question to the PO goes", plus a round from triage;
    - **`product-owner.md`:** behavior decisions and questions arrive through Triage;
    - **`architect.md`:** supports Nathan's triage.
  - **The test guides and the rest:**
    - `test-coverage-workflow.md` §7: concerns and candidates are Triage items, leaning to defer;
    - `testing-strategy.md`: variants likewise, and the layers point to saying more;
    - `documentation-standards.md`'s Handoffs, and `test-reviewer.md`'s case gap.
  - **Calls made while writing it:**
    - the lean lives in the checklist's Triage, its one reader-facing home, so Batch 14's guide doesn't repeat it;
    - a round's tests close with a coverage review of the round's own changes;
    - the Test Planner's questions to the PO go in Open questions while the story is being planned, since the build needs the answer, and in Triage once the build has started;
    - the audit's tiers keep their names: the tier says how much a finding matters, and the lean says whether to take it now.
  - **Words against HEAD:**
    - checklist 1,045 → 1,815 (now well over the smell test, since it took in the whole flow; D2/D7 may split it);
    - template 1,052 → 1,133;
    - root 1,982 → 2,042;
    - audit-workflow 4,218 → 4,445;
    - `coder.md` 1,077 → 1,111;
    - `qa-engineer.md` 2,542 → 2,611;
    - `test-planner.md` 1,153 → 1,224;
    - `product-owner.md` 1,157 → 1,200;
    - `architect.md` 475 → 505;
    - the rest changed by a phrase.
- **Batch 14, where deferred work goes: done (2026-11-25), uncommitted.** The gate passes.
  - **New `.claude/guides/deferral.md`, 743 words:**
    - where it goes: hardening, build-out, placeholder UI (the Sheet apart), ruled out;
    - a hardening story's header and entries;
    - skipping a test;
    - putting a cost question to Nathan.
  - **The decision points point to it:** the checklist's Triage, audit-workflow §9, the template's skip line, testing-strategy's variants, test-coverage §7's candidates, the QA Engineer's "Where Your Items Go", the PO's option 2, and root `AGENTS.md`'s deferral bullet and Repo Layout.
  - **The folder:**
    - `deferrals/` is now `hardening/`, by `git mv`;
    - `descendants-highlight-cue.md`, `e2e-console-reporter.md` and `gate-run-time.md` moved up to `tech-debt-stories/`;
    - the drag story is `drag-automation-hardening.md`, retitled, and its Sequenced line says the smoke suite has closed;
    - `cross-project-item-moves.md` has a header, a Goal, its source (the Epic 3.5 merge audit's #1) and an Approach line;
    - the other hardening stories' Type lines say "hardening story";
    - the README is rewritten.
  - **Links:** 12 broken links in the moved stories now point to their archived targets. The archive's own links into `deferrals/` are left, since the archive is frozen.
  - **`mvp-deferrals.md`:**
    - "How to use it" points to the guide, and a proposal goes in Triage;
    - "Deferred stories" points to the hardening folder, the stale smoke-suite link is gone, and the cue's link follows its move;
    - "Findings with no story yet" also takes a feature area with no hardening story.
  - **A call for Nathan to confirm or reverse:** the "Ruled out" table's two drag-automation rows are gone, "Drag automation not written now" and "The same, outside the drag suites".
    - A ruled-out finding skips triage, but Batch 13 made unnamed variants and candidate cases Triage items, leaning to defer.
    - Drag Automation Hardening's line in "Deferred stories" now names that work.
  - **`epic-done-checklist.md`:**
    - H21's line: every skipped test has a `// Skipped:` comment and a hardening story naming its case;
    - the coverage review's line asks for triage rulings and landed deferrals.
  - **Memory:** `feedback_mvp_defer_hardening` and `project_placeholder_ui_deferrals` are deleted, with their `MEMORY.md` lines (M11). The geometry line was already in testing-strategy's "What stays manual". `MEMORY.md` is 8 lines.
  - **Words against HEAD:** `mvp-deferrals.md` 945 → 919, `epic-done-checklist.md` 607 → 625; root, the template and the personas changed by a phrase.
  - **Seen, not fixed:** `positioning-on-create-and-edit.md` links two migration files that are now in `docs/archive/`.
- **Handoffs from Batches 13–14:**
  - **For the Test Planner,** in `docs/test-plans/README.md`, from Batch 13:
    - a question to the PO goes in Open questions while the story is being planned, and in Triage once the build has started, unless it blocks (`story-done-checklist.md`, "Scope creep"). That covers "Past the wiki's edges"'s check-back and "`Pending PO`"'s question;
    - "How a case reads"' silent case, and the Review log's routing line, send a case gap to Triage unless it blocks, not to "a Planner session through Open questions";
    - from Batch 14: "A skipped test doesn't count" routes the case to the hardening story that names it.
  - **For the PO,** in `docs/wiki/README.md`, from Batch 13: "At story close" lists "rulings on the behavior decisions it lists" among what the handoff carries. Behavior decisions now reach Nathan as Triage items, and a ruling that writes one in reaches the PO as a taken item.
  - **For the QA Engineer,** from Batch 14: nine distinct skip sites in the drag specs need comment changes under `.claude/guides/deferral.md`, "Skipping a test".
    - 4 name "Drag Automation Deferrals", now Drag Automation Hardening.
    - 3 name "batch 4j" from an archived plan.
    - DRAG-7.10's second skip, in `drag-7-hierarchy-modal.spec.ts`, has no comment.
    - DRAG-3.16's comment, in `drag-band-contracts.spec.ts`, lacks the `// Skipped:` prefix.
- **Batch 15, the drift evaluation's six changes: done (2026-11-25), uncommitted.** Nathan approved all six ([the evaluation's rulings](instruction-overwhelm-drift-pass.md#proposed-changes-for-nathan)).
  - **New `.claude/guides/comment-truth.md`:** the "A comment is true about the code" rule, now naming contract descriptions. `code-comments.md` keeps a pointer section.
  - **The drift pass** reads `comment-truth.md` whole, and is told it doesn't need `code-comments.md`.
  - **`auditor.md`:** a pass doesn't open its own agent file, and needn't read the docs and comment conventions.
  - **The pointers:** the Code Reviewer reads both comment guides, and `coder.md` and `qa-engineer.md` point to the new one.
  - **`testing-strategy.md`'s layer rule** has an `Audit (drift):` line.
  - **`documentation-standards.md`** names the guides that carry labels outside the area routing.
  - **`server/AGENTS.md`:** the route-return exceptions and the labels and attachments rows are fixed.
  - **Untouched:** `test-coverage-workflow.md`, which the D2/D7 session has open.
- **Batch 16, the duplication evaluation's one change: done (2026-11-25), uncommitted.** Nathan approved it ([the evaluation's rulings](instruction-overwhelm-duplication-pass.md#proposed-changes-for-nathan)).
  - **A copied helper is Fix Now only once its copy has started to differ or has more than one caller.** The duplication definition's "A consolidation is structural" now says so, and that a copy that still agrees and has one caller goes on the Watch List. `audit-workflow.md`'s structural rule names the condition in its example, so the phrase can't be cited without it. `auditor.md` already had it.
  - **No other change:** the duplication rules stay where D6 put them, every pass keeps reading each guide whole, and the rule (f) pointer stays.
- **Next:**
  - two handoffs: the PO's one home for the form words, and the Test Planner's pointer in "How a case reads";
  - Nathan's next Architect decision is whether to require checking the source behind a recommendation or handoff (A1). The remaining proposals and their evidence are in the [completed Architect evaluation](instruction-overwhelm-architect.md#decisions-for-nathan).
  - the Auditor follows the audit that re-measures the Code Reviewer after the Coder and QA Engineer changes.
  - at the next ordinary coverage review, measure whether the reviewer reads the catalog case and its cited rules before the test diff, chooses the correct review depth, and gives the Reconciler the evidence for each catalog write. [Decision and next measurement](instruction-overwhelm-test-coverage-workflow.md#decision-and-next-measurement)
  - at the next story close that builds a Planned wiki passage, repeat the handoff measurement. The Nov 25 check found zero closes since the evaluation. In the Nov 22 API contract comparison, one Coder plan entry covered eight built passages, Nathan relayed it, and the PO cleared all eight before archive. [Documentation Standards measurement](instruction-overwhelm-documentation-standards.md#follow-up-measurement-2026-11-25)
  - the agents start with the Consistency & Drift pass: a replay of its current wording on the follow-ups audit's server instances, against that audit's known findings and the Code Reviewer replay. [Evaluation plan](instruction-overwhelm-drift-pass.md) Nathan (2026-11-25): its line-by-line comment check stays, judged by what it turns up. Legitimate drift keeps it, only nits mean reducing or cutting it, and a few rare finds are a cost/benefit call for him. The replay ran (2026-11-25), and its six changes are Batch 15. **After the next real audit,** the Architect scores each drift finding from the report and transcripts: did the changed-comment read produce it, and was it legitimate or a nit? It also checks whether recall recovers with `comment-truth.md`. If it doesn't, the fallback is the list in the drift definition itself.
  - the Duplication & Abstraction pass: the replay ran (2026-11-25). Recall was 12 of 12, so D6's move cost it nothing, and its one change is Batch 16. [Evaluation and results](instruction-overwhelm-duplication-pass.md)
  - the Correctness & Security pass next: planted defects beside real findings in two past ranges, testing whether D6 cost it findings. Its two trees are set up. D6 moved its transaction and foreign-key subjects out of its definition, and added React and styling lines it never had. The old wording runs only if today's misses. [Evaluation plan](instruction-overwhelm-correctness-pass.md) File Responsibility follows from the next real audit's transcripts, without a replay.
  - **For the Correctness & Security and File Responsibility evaluations:** whether a pass should read `audit-workflow.md` (27k) and `testing-strategy.md` (22k) whole. `auditor.md` sends every pass to both. In the duplication replay they were two of the three largest instruction reads, with the drag layer's `AGENTS.md`, and `testing-strategy.md` holds only drift's labelled line. Naming the sections a pass needs is the likely fix, weighed across all four passes.
  - resume the Testing Strategy measurement at the next ordinary Coder or QA opportunity. The Nov 25 follow-up found zero failed E2E runs, code-changing stops or QA case edits since the persona changes. [Measurement and baseline](instruction-overwhelm-testing-strategy.md)
- **Load check: passed.** A subagent that opened a file in `client/src/components/workflow/` got `client/src/AGENTS.md` and the directory's own file, and one in `server/tests/` got `server/AGENTS.md`. So a parent area's file loads too.

## Code map

- New: `server/AGENTS.md`, `server/src/db/AGENTS.md`, `client/src/AGENTS.md`, `tests/AGENTS.md`.
- `scripts/audit-scope/config.mts` (S1's pattern) and `config.test.mts` (the area files' groups).
- `docs/planning/epic-6-decisions.md` gained §5, the saved-filter and Inbox design.
- `docs/planning/epic-8-decisions.md` gained "Schema sketch" (M5), and its memory pointers now point there or to `server/src/db/AGENTS.md`.
- Batch 6: root `AGENTS.md`, `coder.md`, `audit-workflow.md` (§8, §9), `epic-done-checklist.md`, `testing-strategy.md`, `test-coverage-workflow.md` (§5), `test-reviewer.md` and `test-reconciler.md`.
- `docs/planning/epic-4-stories/epic-4-roadmap.md` no longer cites the design doc, and `docs/planning/mvp-roadmap.md`'s Quick Items line points to it (M20).
- D6: `.claude/guides/react-components.md`, `styling.md`, `database.md`, `routes-and-errors.md` (renamed) and `code-readability.md` (new); `documentation-standards.md`'s "Domain guides"; the routing lines in `server/AGENTS.md`, `client/src/AGENTS.md` and `tests/AGENTS.md`; `server/src/db/AGENTS.md`; `coder.md`, `auditor.md`, the four audit agents, audit-workflow §3, root `AGENTS.md`'s Repo Layout; and `epic-8-decisions.md`'s UI consistency pass.

## Acceptance

## Triage

- **Should comment create, label assignment and marking notifications read return the record?** (raised by the drift replay, found in `server/AGENTS.md`'s route rule; touches the code and its tests, and the API's response shape.)
  - Today they return `{ success: true }`, where the convention says a route returns the updated record. Batch 15 documents them as exceptions, so the doc is true either way.
  - **Options:** change the four routes to return the record; defer it; or leave it as shipped, with no rule.
  - **Lean: defer it to API Request Hardening.** The client discards the label and notification bodies (`api/labels.ts` and `api/notifications.ts` call `apiVoid`), and only the MCP tool creates comments. A change alters a response shape the contract and the MCP tools describe.
- **Should `DragTuningPanel.tsx`'s comment stop saying one descriptor draws every field?** (raised by the duplication replay as a drift hand-off; touches a comment only.)
  - `client/src/components/DragTuningPanel.tsx:34-35` says "One descriptor drives every field … so the label/input row is rendered in exactly one place". The `forcedStopFlash` checkbox at 158-166 is drawn by hand. The 11-04 drift pass missed it.
  - **Options:** correct the comment; draw the checkbox from the descriptor too; defer it; or leave it as shipped, with no rule.
  - **Lean: take it, and correct the comment.** A wrong comment leans to take (`.claude/guides/comment-truth.md`), and the fix is one line.
- **Should `itemTree.ts::parentRefusal` call `existsById` instead of writing out its body?** (raised by the duplication replay; touches the code only.)
  - `server/src/lib/itemTree.ts:179` selects the parent by id and checks for null, which is `getOrNotFound.ts::existsById`'s body. `server/AGENTS.md` says a body reference is `existsById`'s. The copy still agrees, so it's on the Watch List, not Fix Now.
  - **Options:** call `existsById`, which `itemTree.ts` can import without a cycle; defer it; or leave it as shipped, with no rule.
  - **Lean: defer it to API Request Hardening,** whose subject is the request-check rules in `server/AGENTS.md`. Nothing goes wrong while the copy agrees.
- **Should a template's phases in position order have one query?** (raised by the duplication replay; touches the code only.)
  - The same select-where-order is written four times: `server/src/routes/workflows.ts:57-62`, `workflowTemplates.ts:14-19` and `:28-33`, and `db/deepSeed.ts:211-216`. A workflow's phases already have one, `workphaseOrder.ts::workphasesInOrder`.
  - `deepSeed.ts:218` also reads the new workflow's phases unordered. That's harmless, since `createDefaultBoard` sorts them, and the read only finds phases by name.
  - **Options:** add a `templatePhasesInOrder` beside `workphasesInOrder` and call it in all four; defer it; or leave it as shipped, with no rule.
  - **Lean: defer it to `mvp-deferrals.md`'s "Findings with no story yet".** Templates are read-only in the MVP, so the copies have no reason to drift until templates can be edited.

## Handoff

- **For the Test Planner: done (2026-11-25), and the Architect's half too.** Add a section "How a case reads" to `docs/test-plans/README.md`, beside "Writing a case" (V14). The rules for reading a case live in the Test Planner persona's "The Desk" section today, but every reader of a case needs them: the Test Planner, the desk, the QA Engineer, the Test Reviewer and the Reconciler. All of them already read the README. From that section:
  - **These move:**
    - judge a row in the case's own Given and When;
    - the Then is the claim, and the wiki settles what its words mean but adds no outcomes;
    - when neither states an outcome, whether the case's rule can be proved without it decides between a detail the case leaves open and a silent case.
  - **This merges:** the rule that a value the Then names by name is the configured value joins the existing "A value the wiki names goes by its name" bullet, as its reading half.
  - **These stay out:** "say what's missing, never how to reword it" and the reply wording. They're the desk's alone, and `.claude/agents/test-planner-desk.md` already holds them.

  Once it lands, the Architect deletes the persona's section and points the desk agent at the README.
- **For the PO: done (2026-11-25), and the Architect's half too.** Move the convention half of the PO persona's gesture-boundary paragraph into `docs/wiki/README.md`, "What a page holds" (V32). The wiki doesn't define the mechanics that separate one gesture from another, such as the movement at which a press becomes a drag. Such a rule comes only when user testing shows the boundary isn't self-evident, and then as a shared rule for every object that has to tell the two apart. Once it lands, the Architect trims the persona to the PO's response.
- **For the PO: done (2026-11-25), but it left a duplicate.** The item tiers (Stub, Card, Sheet, Headline) are wiki vocabulary. A glossary in `docs/wiki/README.md` would give them one definition; root `AGENTS.md`'s Naming section names them for the code.
  - **This premise was wrong:** item-attachment §12 already defined all four.
  - **The README's new glossary restates §12,** so the words have two homes.
- **For the PO: one home for the form words (Nathan, 2026-11-25).**
  - **The home is the README's "Vocabulary: an item's forms",** since every page uses the words and every reader of the wiki starts there.
  - **Item-attachment §12** drops its list of definitions and points to the README for the words. It keeps its rules about which form an item shows in, and the Card's rules in that list: the Planned tags line, and the levels its list of Stubs shows.
  - **Dossier** is §12's note ("named but undesigned"). Whether the glossary mentions it is your call.
  - **A page that cites §12 for a word** points to the README instead.
- **For the Test Planner: the pointer in "How a case reads"** (`instruction-overwhelm-test-planner.md`, finding 2). It points to "Where cases come from" for a detail the case leaves open. That section's bullet says "Silence alone doesn't mean a detail is deliberately open", which reads against it. The two senses need telling apart:
  - a detail a rule leaves open on purpose;
  - an outcome the case doesn't need.

## Deferred follow-ups

The persona evaluations found these, but none of them changes an instruction file. They wait until the story's instruction work is done (Nathan, 2026-11-25).

- **For the PO, from the wiki audit** (`instruction-overwhelm-product-owner.md`, finding 6):
  - **Board-drag §10 writes the preview's rules as the client's algorithm:**
    - "A previewed item is marked pending; its `position` is left alone";
    - "On the response, in this order: apply any reindex pairs, assign the authoritative position…";
    - "Responses must be sequenced per item".

    Rewrite them as what a user and an API caller see: the order shown, and that a stale answer never wins. Point to positioning §8 rather than restating it. "A rejection arriving at all means the two enforcement points have drifted" names how the app is built, and goes the same way.
  - **Optional, for your next pass on these pages:** the audit's judgment calls, unverified.
    - **Client races** written as read and write sequencing: project-tree §4, boards §3.
    - **States only a direct database edit can reach,** given rules: project-tree §4, boards §9 and §10.
    - **Seams between rules:**
      - api-standards §7's check order leaves out the business-rule 400s and the 409s;
      - boards §6 doesn't say which answer comes back for a range that breaks both refusals;
      - api-standards §1's "a refusal writes nothing" doesn't cover a 413, 415 or 500.
    - **Values found by feel, not called tunable:** the flash's 1.4 seconds and its pulses, and the project cap of 12.
    - **Order rules without a worked example:** project-tree §1, and board-drag §7.1 and §7.2.
    - **Shared rules restated:** the stale-read rule, on four pages; "items come along… show in Unsorted", in six sections.
- **For the Test Planner, from the catalog audit** (`instruction-overwhelm-test-planner.md`, finding 5):
  - **TC-2.34** says a move that leaves the anchor out "appends instead". Wiki item-positioning says a move into another workphase with no anchor keeps the item's position, unchanged. Appending applies within the item's own workphase, as in TC-2.31. The case's Then holds; the comparison sentence is wrong.
  - **TC-2's preamble** writes "TC-2.27–2.30". Written as full IDs, a search finds TC-2.28 and TC-2.29 too.
  - **The audit's judgment calls, for you to weigh at your next pass on these suites.** The audit didn't verify them.
    - **Outcomes decided beyond the cited sections' words, with no Beyond the wiki note:** TC-2.32, DRAG-7.2, 7.10, 7.15, 7.17, 7.32, 7.35, BCU-1.9, 1.10, TREE-2.12 and ATT-10.9. The note rule postdates them.
    - **Mechanism words in a Then:** ATT-10.9's "depth read", DRAG-7.14's "thresholds as parameters", and BCU-1.10's "board's item state".
    - **Sections relied on but not cited:** TREE-2.12 on project-tree §11, BCU-1.3 on api-standards §3, and TC-2.32 on item-positioning §2.2.
    - **Build-status wording:** TREE-2.8's "temporary tuning panel".
- **For the QA Engineer, at the next Reconciler run:** DRAG-7.10, DRAG-7.29 and DRAG-8.1 read `Open` in their suite's summary table and `Automated` on their own line. `npm run report:catalog` lists them under "Two statuses for one case".
