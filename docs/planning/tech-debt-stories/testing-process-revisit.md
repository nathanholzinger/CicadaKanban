# Testing Process Revisit

**Type:** tech-debt story, deferred. It changes the process (personas, agents, guides and a measuring script), not what the app does, so it closes by the gate and its own acceptance, with no audit · **Written:** 2026-12-01 by the Architect, from a review with Nathan of Epic 4 Story 1's Phase 6 session transcripts · **Status:** deferred; Nathan will schedule it

## Goal

Keep testing in proportion to building for the rest of the MVP. That means four things:
- a test-to-app code ratio with a target not to exceed;
- test reviews that cost what their scope warrants;
- a clear line between the tests that prove the wiki through the catalog and the tests that cover code;
- review cycles that stay bounded.

**Out of scope:**
- **Changing any test, case or catalog status.** The decisions here change how later stories test. A move of a case from a Vitest test to a Playwright test happens in the story that touches the case.
- **The wiki → test plan → tests workflow itself.** It stays the way the app is shown to do what the wiki says.
- **Rewriting earlier stories' Review logs or Results.**

## Inbound deferrals

From the Architect's review with Nathan on 2026-12-01 of the QA Engineer's Phase 6 sessions for [Epic 4 Story 1](../../archive/story-1-status-model.md).

The dollar figures are API list-price equivalents, used to rank causes:
- **Prices used:** Opus 5.5 at $4 in and $20 out per MTok, with cache reads at $0.20 and 5-minute cache writes at $5. Sonnet 5.5 at $2 and $10, with cache reads at $0.10 and 1-hour cache writes at $4.
- **Caveat:** the plan's usage limit doesn't publish its weighting. The two 5-hour windows that hit the limit came to about $27 and $34.

### What happened

- **The prompt read as small, but it wasn't.** The handoff list the Architect wrote held one line, "Have the Test Reviewer judge everything not yet judged". That line covered:
  - the Coder's server route-test diff, a 490 KB patch;
  - the client Vitest diff and the Phase 5 repair of the Playwright specs, about 100 KB each;
  - the new and stamped tests.

  The QA Engineer briefed three Test Reviewers at once, each on Opus (the QA Engineer and the Code Reviewer run on Sonnet). Nathan expected a much narrower job. The gap between the two is the main lesson: nobody sized the scope before the fan-out.
- **Session 1 was stopped by a safety-classifier false positive, not a security finding.** At 7:09pm and 7:15pm on 2026-11-30 (Phoenix), Sonnet 5.5's safeguards refused with category `[reasoning_extraction]`. The error says this "sometimes happens with safe, normal conversations".
  - Both stops came while the QA Engineer was copying the Test Reviewer's verdicts word for word into Review log drafts. That's a plausible trigger, but unconfirmed.
  - Session 1 had also hit the 5-hour limit twice earlier.
- **Session 2 used about 1.5 five-hour windows,** and about 80% of that went to the three Test Reviewers.

  | | Window A (6:40–11:40pm, hit the limit) | Window B (7:30am resume) |
  |---|---|---|
  | End of session 1 | 28% | — |
  | Session 2's Test Reviewers (Opus) | 54% | 74% |
  | Session 2's QA Engineer and Code Reviewer | 11% | 21% |
  | Architect session | 7% | 5% |

  Window B's 30 minutes came to about 75–90% of a full window.

### Why the reviews cost so much

1. **The scope** described above.
2. **Context size.** The reviewers grew to 264K, 513K and 556K tokens. Every call re-reads the whole context, and every new read is written to cache, so a run's cost grows roughly with the square of its length.
3. **Subagents cache for 5 minutes; main sessions cache for 1 hour,** as the transcripts' usage fields show.
   - A reviewer idle for more than 5 minutes rewrites its whole context on its next call. Continuing an idle reviewer by message is therefore expensive.
   - In window B, four rewrites of 450–510K tokens cost about $9.50, roughly 40% of the window, just to reload context. Three of them were confirming passes sent about 9 minutes after the last.
4. **The limit hit in the middle of a review.** Session 2 began with window A about 35% spent and launched three Opus reviewers at once. Thirty-nine minutes in, the limit cut all three off mid-pass. They resumed 11 hours later with cold caches.
5. **Work was done twice.** Session 1 had already run passes 4 and 5 on the internal tests and 46 stamped titles.
   - Their write-ups were left in session 1's scratchpad (`review-log-pass4.md`, `review-log-pass5.md`), never in the plan.
   - Session 2 couldn't see them and dissected those tests again with a fresh reviewer.
6. **The plan has ballooned.** `story-1-status-model.md` is 336 KB, up from 123 KB at the Phase 5 commit `440c63ad`.
   - 173 KB of it (1,141 lines) is the Review log, recorded word for word.
   - Every agent that opens the plan pays for it, and every pass adds more.

### Test-review cost by thread, Story 1

| Reviewer thread | Cost | Tests judged |
|---|---|---|
| Coder, Phase 3 | $2.45 | Changed route tests and Playwright specs |
| QA Engineer session 1, passes 1–3 | $13.52 | Pass 1 ($3.04): the Coder's STAT route tests. Passes 2–3: the new Playwright tests |
| QA Engineer session 1, passes 4–5 | $9.17 | Approved internal gap-closers and mappings, then 46 stamped titles |
| QA Engineer session 2, pass 4a | $4.51 | New and stamped tests, mostly approved gap-closers |
| QA Engineer session 2, pass 4b and its confirming passes | $16.22 | The Coder's server route tests (ATT, TC, TREE, BCU) |
| QA Engineer session 2, pass 4c and its confirming pass | $15.69 | The Coder's client Vitest changes (about a quarter) and the Playwright repair |
| **Total** | **about $62** | |

### The test-to-app code ratio

Measured on the working tree on 2026-12-01: code lines only, with comments and blank lines stripped, found with the TypeScript parser.
- **Test code** is `*.test.*` and `*.spec.*` files, plus their support files: `client/src/test/`, `test-setup.ts`, `server/tests/`, and Playwright's helpers, pages and config.
- **The analysis scripts** were scratch work. Batch 1 rebuilds one in the repo.

| Area | App code | Test code | Test : app |
|---|---|---|---|
| Client (`client/src`) | 9,502 (104 files) | 11,940 (59 files) | 1.3× |
| Server (`server/src`) | 5,380 (83 files) | 13,773 (76 files) | 2.6× |
| E2E, both sides (`tests/`) | — | 21,042 (95 files) | — |
| **Product total** | **14,882** | **46,755** | **3.1×** |

- **Left out of the app numbers:**
  - `client/src/api/generated.ts`, 3,444 lines, generated from the server's Zod schemas;
  - the SQL migrations, 497 lines.

  Counting both gives 18,823 app lines and a 2.5× ratio.
- **Tooling:** `scripts/` and `tools/` hold 3,113 lines, and their own tests 3,712 (1.2×). Config files hold 140 lines.
- **Comment density:** the client app has 3,873 comment lines to 9,502 code lines (41%), and the server 1,153 to 5,380 (21%).

**Story 1 alone,** from `b605be5c` to the working tree, by diffing the stripped code, renames detected:

| Phase | App +/− | Tests +/− | Test : app, lines added |
|---|---|---|---|
| 3: Schema and migration | +14 / −19, plus 46 lines of migration SQL | +384 / −33 | about 6× (counting the SQL as app) |
| 4–5: Server rules, board minimum, suite repair | +745 / −560 | +2,195 / −1,354 | 2.9× |
| 6 (uncommitted): new E2E and internal tests | +52 / −15 | +2,792 / −98 | about 54× |
| **Story 1** | **+811 / −594 (net +217)** | **+5,371 / −1,485 (net +3,886)** | **6.6×** |

- **Phases 4–5** came closest to 2:1. About 1,350 of their test lines were existing tests rewritten for the new model.
- **Phase 6** was almost pure test: 2,202 E2E lines, 514 server lines and 76 client lines.
- **The codebase-wide ratio** was 2.9:1 before Story 1 and is 3.1:1 after it.
- **Getting the whole codebase back to 2:1** would take about 8,500 more app lines with no new tests at all (57% growth). A codebase-wide 2:1 is out of reach for the MVP without deleting tests.
- **Nathan's note:** the ratio would be higher still had Epic 3.5 Story 10 not deferred many variant and other tests. His intent is not to exceed 2:1 for the MVP, so that time goes into building the app rather than hardening tests. The targets are D1's to set.

### Catalog tests and code-coverage tests

**Nathan's direction (2026-12-01):**
- The API can be tested through surface Playwright API tests too.
- Every test-plan-to-automation mapping should prefer the surface suite.
- The wiki → test plan → tests workflow is how the app is shown to do what the wiki says.
- Internal tests outside that workflow (Vitest tests, route tests included) don't need dissecting. The QA Engineer and the Test Reviewer spend little time on them, except where an internal test is judged a worthwhile, cheaper way to close a test or clause gap.

**What the rules do now:**
- **Three surfaces count without approval** (`docs/test-plans/README.md`, "Which tests count, and what's manual"): a Playwright UI test, a Playwright API test, and a server route test (`server/tests/routes/`).
- **A test that calls internal code directly** (a client module, a server `lib/` function) counts only once Nathan approves it. Two categories are approved outright: a drag clock's logic, and a client ordering or request rule whose only surface is a drag.
- **The Coder's Vitest tests carry a case's ID where they cover one** (`coder.md`, line 15). The Coder lists its changes to ID-bearing Vitest tests for the Test Reviewer (`test-coverage-workflow.md`, §2 "Who does what" and §6 "A review while tests are written").
- **So the Coder's route tests are catalog carriers today,** and the reviewer dissects them because the rules make them count. Nathan's direction changes that rule: route tests stop being the catalog's API surface, and Playwright API tests take that role.

**What Story 1 shows:**
- **About $26 of the $62 (40%) judged Vitest tests other than the approved gap-closers,** mostly the Coder's route tests, which count today. Under Nathan's direction this review would stop:
  - the Coder's server route tests, pass 4b ($16.20);
  - the Coder's STAT route tests, pass 1 ($3.04), whose cases were judged again on the QA Engineer's Playwright API tests in pass 2;
  - the client Vitest share of pass 4c (about $3.50);
  - internal restamps in session 1's pass 5 (about $2.50);
  - the internal part of Phase 3's review (about $1).
- **About $9 judged approved gap-closers and internal mappings,** such as STAT-1.2, BCU-1.11, TC-5.17 and DRAG-5.19. Those stay in scope under the new direction.
- **About 170 of Phase 6's 514 server-test lines were fixes hardening the Coder's route tests to prove whole cases.** Today's rule required them, since those tests are the carriers:
  - `items.workphase.test.ts` (+122 / −31);
  - `items.hierarchy.test.ts` (+18 / −15);
  - part of `items.positioning.test.ts`;
  - `items.attached.test.ts` (+7 / −3).
- **The catch: the catalog's API cases lean on route tests.**
  - 201 Automation lines name `server/tests/routes/`, and 187 of those name no Playwright test.
  - 178 name Playwright tests only, 77 name client internal tests (mostly the two approved categories), and 4 name a server `lib/` or contract test.
  - Pass 4b judged 87 case IDs, and only 5 of them have a Playwright test carrying the ID.
  - Of the 20 replacing cases the QA Engineer's Triage lists as partial, 18 have no carrier but a route test, under the replaced case's ID until the replacement is `Open`.
- **The reviewer caught real breakage in those route-test carriers.** The Coder's route-test changes dropped a clause of ATT-9.10, a live Automated case, and lost BCU-3.4's coverage.
  - If the reviewer simply stops reading route tests, those claims go stale with nobody noticing.
  - Cases with no surface test would need Playwright API tests written and dissected instead. Some of the review cost moves rather than disappears, and E2E lines grow.
- **Net estimate for Story 1:** $15–20 of the $62 saved (25–30%), plus most of those 170 lines. About 45 of pass 4b's IDs were retired old cases, which would have needed no review at all.

### The review → fix → re-review cycles

Nathan asked whether any review cycles ran on, review after fix after review, each finding something new.
- **There were no runaway loops.** The longest chain was three passes.
- **The guards in place worked:**
  - Confirming briefs say "check only the change below… Raise nothing new."
  - The Test Reviewer confirms settled tests instead of re-dissecting them.
  - The Coder continues its Code Reviewer once for a confirming pass (`coder.md`, "Code Review").
- **Nathan's view:** the analysis wasn't far from what the guards intend, but the concern is worth keeping in sight.

| Thread | Passes | What happened |
|---|---|---|
| Coder, Phase 3 code | review → confirm | The confirming pass found a minor regression a fix had caused: two comments pointing at one rule. It was fixed before the commit and not re-reviewed |
| Coder, Phase 4, Phase 5 and ATT-5.18 code | review → confirm, each | Clean |
| QA Engineer, three code reviews of test code | review only | No confirming pass. The persona tells it to run the Coder's checks, which include one |
| Coder, Phase 3 tests | dissect → confirm | Clean |
| Session 1, STAT route tests and the new Playwright tests | dissect → dissect → confirm | All closed except DRAG-5.24's in-place clause. It was held off to an internal test, which pass 4a judged whole |
| Session 1, internal tests and the stamps | dissect → confirm, plus the stamps' first dissection | The stamps came back with 15 partial and 10 to remove. The fixes went in, then the session died before any confirming pass |
| **Session 2, route tests (pass 4b)** | **dissect → confirm → second confirm** | **The one real cycle:** the confirming pass found that the ATT-9.10 fix had stopped running the test's own Given, a regression. The second confirming pass closed it, leaving one piece of ATT-9.22. The QA Engineer added that line and recorded it without a fourth pass |
| Session 2, passes 4a and 4c | one pass; dissect → confirm | Clean |

**What did produce new findings:**
- **Incomplete fixes,** not moved goalposts: DRAG-5.24, ATT-9.10's open part and ATT-9.22.
- **A fresh reviewer on the same tests.** Session 2's reviewer judged BCU-5.11, DRAG-3.32 and DRAG-5.22 partial where session 1's had judged them whole.
  - On BCU-5.11 both noticed that D is a detached child. Session 1 said no clause turns on it, and session 2 called the Given partial.
  - A second dissection is a second opinion, and a stricter one adds test work.
- **Variants the case itself names.** ATT-9.22's last piece, a create naming no workphase, follows from its Then: "When each of those writes names `workphaseId: null`, or no workphase, then it is accepted."
  - A variant the Then names is part of the case (the catalog README), so the reviewer read it correctly.
  - The breadth came from how the case was written. A Then that crosses several writes with several variants produces that many test rows, so a lever on the ratio sits with the Test Planner, when a case is written.
  - For a variant a Then doesn't name, the test-planner desk is the check. It was never asked in Story 1.

**A restamp re-dissected tests already judged (pass 6, 2026-12-01).** After the Test Planner opened the replacing cases, the QA Engineer moved each old-ID test to its replacing case's ID, adding the assertions earlier passes had named missing. The Test Reviewer was briefed to dissect every one.
- **Already judged:** 91 of the 98 cases it gave verdicts on had been judged before, mostly in pass 4b, against the same replacing case's Then under the old ID. Seven were new.
- **Its 12 test gaps:**
  - **3 on new cases,** a real first dissection: ATT-1.17, TC-2.38 and TC-5.16.
  - **4 follow-ups to the round's own edits,** which a confirming pass would also have caught: ATT-5.14, TC-2.43, ATT-7.9 and ATT-9.19. ATT-5.14 is a regression the edit caused: it deleted the assertion that X1 holds no workphase.
  - **5 second opinions on tests whose bodies hadn't changed:** ATT-6.6, ATT-12.10, ATT-1.18, ATT-1.23 and ATT-7.12. ATT-6.6 and ATT-12.10 changed only in their titles, and earlier passes had judged both whole. Some are right: pass 4b missed that ATT-6.6 never shows P being Done before the reopen.
- **Cost:** about $12 at list price, over 3 hours 45 minutes, plus $1.50 for the Code Reviewer.
- **Why it happened:**
  - The workflow caps dissections at two per scope: the first pass while a test is written, and the coverage review (`test-coverage-workflow.md` §4). A third needs Nathan's request.
  - §3's table sends "a case ID added to its title" to the Test Reviewer, and §4 reads that as a dissection, even when the test was already dissected against that same Then under its old ID.
  - The plan's handoff also scheduled it: old-ID tests wait "until each replacing case is Open, then each is dissected and stamped".
  - The Architect's prompt asked for "one Test Reviewer pass" without saying a confirming one.
- **The result:** passes 4b and 6 used both dissections, so the coverage review dissecting these tests again would be a third.

### Other notes from the review

- **A dead session's work should survive.** Drafts written to a scratchpad are lost to the next session, while drafts in the repo would have kept passes 4–5.
- **Check the remaining window before an Opus fan-out.** Three parallel Opus reviewers can spend a window in under an hour.
- **The classifier false positive** has a workaround: start a new session or switch models. If verbatim copying is the trigger, copying a hand-back by script instead of retyping it would avoid it.

### A test title read from a table

Deferred out of [Epic 4 Story 2](../../archive/story-2-board-under-status-model.md) (Nathan, 2026-12-09). The current behavior is acceptable; it would be nice for a table-driven title to work.

- **What happens now:** `scripts/check-docs/extract.mts` reads a test's title and tags from the `test(…)`, `it(…)` or `describe(…)` call's own arguments, without running anything.
  - It reads a string, a template with substitutions, a conditional and a sum.
  - A title passed by name fails `check:docs`' `test-title` rule. That covers `const title = …; test(title, …)` and a table row's field, `for (const c of cases) test(c.title, …)`. Story 2's Phase 7a added the rule; before it, such a test dropped out of `report:catalog` and `check:e2e-areas` with no warning.
  - `.claude/guides/code-readability.md` therefore keeps a test's title and tags in its call, as an exception to naming a computed argument.
  - A table-driven test works today when the title template stays in the call and the case IDs are written out, as `tests/ui/drag-backlog-list.spec.ts`'s band loop does. A conditional picks the ID when the rows span cases.
- **What would make `c.title` work:**
  - The extractor follows a name to a `const` in the same file.
  - For a loop, it finds the array the loop runs over and, when that array is written in the same file, reads each row's title and tags.
  - An imported table or one built by a function stays unreadable and keeps failing `test-title`. The server's contract corpora are this case: `it(example.name, …)` over `compatibilityCases.ts` and the other tables, each carrying an ignore marker since Story 2.
  - Once titles can be read this way, the guide's exception could come out.
- **Cost:** following a name means a scope lookup in the extractor, which today only reads the call. The table read is larger than a `const` lookup.

### Supplementary case IDs that close no gap

Deferred out of [Epic 4 Story 2](../../archive/story-2-board-under-status-model.md) (Nathan, 2026-12-09), which took the case IDs out of the compatibility corpus's names (`server/tests/contracts/compatibilityCases.ts`).

- **Nathan's direction:**
  - The catalog's mapping is there to show that every behavior case derived from the wiki is automated, marked manual, or tracked as still to be automated. It isn't there for code coverage.
  - A supplementary test that closes no gap the main tests leave doesn't need tracking.
  - It still tells us something if it fails. So where only its mapped case has gone stale, the mapping is removed and the test kept.
- **What's left to do:** find the other tracked supplementary mappings that close no gap, and remove them the same way.
- **Found so far** (Epic 4 Story 2's coverage review, deferred here by Nathan, 2026-12-10). Each is a Vitest test whose title carries a case ID that a surface test already proves in full. None is on its case's Automation line, so only the title claims it:
  - DRAG-3.36 and DRAG-3.37: `client/src/components/workflow/dragRequest.test.ts`;
  - DRAG-3.39, DRAG-3.40 and DRAG-6.34: `client/src/components/workflow/placement.test.ts`;
  - DRAG-3.42: `client/src/components/workflow/dragBands.test.ts` and `client/src/components/StatusColumn.test.tsx`;
  - DRAG-3.43: `client/src/components/StatusColumn.test.tsx`;
  - DRAG-4.42: `client/src/components/workflow/dragCollision.test.ts` and `client/src/components/workflow/popSession.test.ts`;
  - DRAG-7.36: `client/src/components/HierarchyModal.test.tsx` and `client/src/components/StubRows.test.tsx`;
  - ATT-1.24: `client/src/components/StubRows.test.tsx` and `client/src/components/workflow/effectiveStatusReaders.test.ts`;
  - TC-6.21: `client/src/components/workflow/itemListOps.test.ts`.
- **The rule to revisit:** `.claude/guides/testing-strategy.md`'s server-contracts row says "a case ID in a corpus is a supplementary claim." That allows the kind of mapping the direction removes.
- **Related:** "Catalog tests and code-coverage tests" above, on which tests carry the catalog's cases at all.

### One case carried at two surface layers

Deferred out of [Epic 4 Story 5.1's close](../epic-4-stories/story-5-1-close.md) (Nathan, 2026-12-23), from [its coverage review](../../audits/coverage-review-story-5-1.md)'s Duplication.
- **What's carried twice:** STAT-2.4, STAT-2.6 to 2.9, STAT-3.19, STAT-3.20 and STAT-11.9 are each carried by a server route test, in `server/tests/routes/items.tracking.test.ts`, and a Playwright API test, in `tests/api/itemTracking.spec.ts`, or `itemTrackingChanges.spec.ts` for STAT-2.4 and STAT-11.9. For STAT-3.20 and STAT-11.9 the two halves complement each other. For the rest they overlap fully.
- **The review's cost verdict:** "keep both layers for now". The API spec reads through GET and `readApiState`, and the route test compares raw rows. Both are surface layers, so it's allowed, but it costs.
- **The question here:** whether a case proved whole at one surface layer keeps a second, and which layer an item-status case's tests belong to.
- **Related:** "Catalog tests and code-coverage tests" above.

## Decisions

Proposed by the Architect, for Nathan to rule when this is groomed.

1. **D1: The ratio targets.**
   - **A budget per story:** test code lines added against app code lines added, at most 2:1, measured at the story's close by a script in `scripts/`, with the stripped-code diff method above.
   - **What's excluded:** generated code and migration SQL. Tooling and its tests are reported apart.
   - **The codebase-wide ratio** is reported alongside, to watch, not as a target, since 2:1 is out of reach for it (see above).
   - **Over budget:** a story over budget goes to Triage, where variants and hardening can be deferred to the hardening stories.
   - **Open:** whether E2E and Vitest get separate budgets, and whether a model-rework story gets its own allowance, since its tests are rewrites.
2. **D2: Catalog tests and code-coverage tests.**
   - **(a) Surface first.** A case's carrier is a Playwright test, UI or API.
   - **(b) Internal gap-closers stay as now.** An internal test carries a case only where the surface can't reach a clause cheaply, with Nathan's approval, and the Test Reviewer dissects it.
   - **(c) Vitest without IDs.** The Coder's Vitest tests serve the Coder (logic, fast feedback, contracts), carry no case IDs, and aren't listed for the Test Reviewer. This includes route tests, so the catalog README's rule that a server route test counts without approval changes (the Test Planner's, by handoff), and so does testing-strategy's layer rule.
   - **(d) Existing route-test and internal mappings stay, and move over one at a time.** When a story changes or replaces the Vitest test behind an Automated case, the case gets a Playwright test instead of a re-dissection, and the internal test drops the ID. No bulk migration, which would cost a lot in E2E lines.
   - **(e) The Coder's route tests stay lean.** Otherwise the API specs duplicate them and surface-first raises the ratio.
   - **The alternative to (a)–(d), if Nathan would rather keep route tests and internal tests as carriers:** a mechanical marker that sets catalog tests apart from code-coverage tests. Options:
     - a case ID in the title only on a carrier with an approved mapping;
     - a folder or tag convention;
     - a lint like `check:e2e-areas` that fails on an ID-bearing Vitest test whose case's Automation line doesn't name it.
3. **D3: What a test review costs.**
   - **Size first.** Before any review fan-out, the QA Engineer counts the tests, the cases and the patch sizes. A large scope comes to Nathan before it starts. A handoff that asks for reviews states its size.
   - **Small batches.** Briefs aim for under about 150K context, one per group of files, never one reviewer for a whole large patch.
   - **A fresh reviewer for a confirming pass when the last turn was more than 5 minutes ago,** briefed with the earlier verdicts. This replaces "continue the same reviewer within a session" (`qa-engineer.md`, "The Test Reviewer"; `test-coverage-workflow.md`, "A review while tests are written").
   - **One or two reviewers at a time** when the window is partly spent, so a limit hit stops one, not three.
   - **Verdicts recorded in the repo as they arrive,** never only in a scratchpad.
   - **The Review log in a file beside the plan,** for example `story-N-review-log.md`, with the plan keeping only open verdicts. A hand-back is copied by script from the task's output file instead of retyped. Applies from the next story; Story 1's log stays where it is.
   - **Not first:** moving the Test Reviewer from Opus to Sonnet trades review quality for cost. The levers above save usage without losing anything.
4. **D4: The cycle guard.**
   - **A stopping rule:** a dissection plus one confirming pass. A one-line gap left after the confirming pass is fixed and recorded without another pass. Anything bigger goes to Nathan. Both writers already did this informally.
   - **Variants to the desk first:** a gap that adds a variant or a row to a test matrix the Then doesn't plainly name goes to the test-planner desk before it's written.
   - **Case breadth:** the Test Planner weighs how many writes and variants a Then crosses when it writes one, since each combination becomes a test row (ATT-9.22).
   - **A restamp is a confirming pass.** A test already dissected against a case's Then, under any ID, has had its first dissection for that case. This covers an old-ID test judged against its replacing case.
     - Adding that case's ID later takes a confirming pass on what changed since, not another dissection.
     - The two-dissection cap is counted per Then, not per title.
     - The coverage review then dissects such a test once, as the cap's second, unless it was already dissected twice.
   - **Code reviews of test code:** either require the QA Engineer's confirming pass or waive it explicitly for test code.
   - **Keep watching:** each story's Results report passes per thread, so a cycle that runs long shows up at the close.

## Work, in batches

To be groomed when it's scheduled. A likely order:
1. **The ratio script and the checklist line (D1).** Rebuild the stripped-code count and the per-story diff in `scripts/`. Add a line to the story-done checklist's close that reports it. Measure Story 2 with it as the first real use.
2. **Review cost and the cycle guard (D3, D4).** The persona, agent and guide edits.
3. **Catalog and code-coverage tests (D2).** `coder.md`, the workflow and testing-strategy edits, and the handoff to the Test Planner for "Which tests count".
4. **The Review log file (D3).** The template, the QA Engineer's recording, and what the coverage review and the Reconciler read.

## Code map

| File | Change |
|---|---|
| `scripts/` (new script) and `package.json` | The ratio measurement (D1) |
| `.claude/guides/story-done-checklist.md` | The close reports the ratio (D1). The Review log's location (D3) |
| `.claude/personas/qa-engineer.md` | Sizing before a fan-out, batches, fresh confirming reviewers, the stopping rule, the code-review confirming pass, recording in the repo (D3, D4) |
| `.claude/personas/coder.md` | Vitest without case IDs, lean route tests (D2) |
| `.claude/agents/test-reviewer.md` | Dissects catalog carriers and approved gap-closers only. Variants go to the desk. The Review log file (D2, D3, D4) |
| `.claude/guides/test-coverage-workflow.md` | Which tests the reviewer judges, the roles table, continuing versus fresh reviewers, the stopping rule, and in §3–§4 a restamp's confirming pass with the two-dissection cap counted per Then (D2–D4) |
| `.claude/guides/testing-strategy.md` | Surface first, and when an internal test closes a gap (D2) |
| `.claude/guides/story-plan-template.md` | The Review log as a file beside the plan (D3) |
| `.claude/agents/test-reconciler.md` | Where it reads the Review log (D3) |
| `docs/test-plans/README.md` | "Which tests count": the Test Planner's, by handoff (D2) |
| `scripts/check-docs/extract.mts`, `.claude/guides/code-readability.md` | If taken: a title read from a same-file `const` or table, and the guide's exception removed ("A test title read from a table") |

## Acceptance

- The ratio script reports a story's numbers, in the form of the Story 1 table above, and the checklist's close runs it.
- The personas, agent and guides say what D2–D4 decide, and `npm run check:docs` passes.
- The first story after this one reports its ratio, its passes per thread, and its review sizes in its Results.

## Open questions

- **For Nathan:** D1's numbers and form: the 2:1 budget per story, separate E2E and Vitest budgets, and an allowance for a model rework.
- **For Nathan:** D2's direction: Playwright first, with route-test and internal mappings moving over one at a time, or Vitest carriers kept with a marker.
- **For Nathan:** whether D3's fresh confirming reviewer replaces "continue the same reviewer" outright, or only after an idle gap.

## Triage

## Handoff

- **For the Test Planner:** `docs/test-plans/README.md`, "Which tests count, and what's manual", once D2 is ruled.

## Amendments

- **2026-12-10:** Epic 4 Story 2's coverage review's list of supplementary case IDs added to "Supplementary case IDs that close no gap" (Nathan).
- **2026-12-21:** the list names `StubRows.test.tsx` for DRAG-7.36's and ATT-1.24's tests, which Epic 4 Story 4's close moved there from `KanbanCard.test.tsx` (fix batch 7.1).
- **2026-12-23:** Epic 4 Story 5.1's coverage review's cost verdict, one case carried at two surface layers, added as its own section (Nathan, at that story's close).
