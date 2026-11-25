# Instruction Overwhelm: the Product Owner

**Type:** analysis for `agent-persona-guide-rework.md`, D2 and D7 · **Written:** 2026-11-25 by the Architect · **Status:** done. O1–O4 and the guide row are applied. One home for the form words is in the story's Handoff; O5 is in its Deferred follow-ups

## What was measured

`.claude/guides/persona-adherence-review.md`, read-only, on a role whose main reader is Nathan:
- **Reach:**
  - every main session that edited the wiki, and whether it had loaded the PO persona;
  - the PO's own sessions: `f3851a27` (Sep 14 to Nov 18) and `ee2e18a7` (Nov 21 to 23).
- **Adherence:**
  - the actions two of its rules govern: reads of app source ("never from code") and edits outside the wiki and plans ("What You Edit");
  - the PO's own text, where deductions, options and new choices show.
- **Downstream friction:**
  - wiki gaps that other roles recorded in plans, reconciliations and audits;
  - how fast `Pending PO` cases drain.
- **Nathan's messages** in the PO's sessions: 141 distinct ones.
- **An artifact audit.**
  - A fresh read-only agent (sonnet) read about 10,000 words of wiki against the wiki README's page rules and the persona's "Questions You Always Ask":
    - `api-standards` (written by the session without the persona);
    - `project-tree` and `boards-columns-unsorted`;
    - `board-drag-interaction` §7 to §10.
  - Its Fix findings and one checkable Consider were verified against the pages.
- **The observed run** on the queued handoffs, V32 and the tier glossary, is pending.

## Findings

**1. Reach failed before P1, as with every role so far.**
- **The PO persona has existed since 2026-08-07.**
- **Of the 253 wiki edits made in main sessions, 136 came from sessions without the PO persona:**
  - the long Coder session made 65 (Sep 11 to 24);
  - the PO's own session made 39 in its first two weeks, before it first read the persona on Sep 27;
  - the latest PO session made all 30 of its edits without it (Nov 21 to 22);
  - an Auditor session made 2.
- **Nathan once reminded the unloaded PO of its role** (Sep 21): "Remember you are the Product Owner and will be updating the wiki with feature behaviors and business rules."

**2. "Never from code" is broken with the persona loaded, partly because another loaded rule says otherwise.**
- **The rule and "What You Edit" date from 2026-09-27.** Before that, the PO session read code freely, and once edited a client file and its test (Sep 15). Nathan corrected that: "as product owner you only need to handle updating non-code like the wiki".
- **After Sep 27, with the persona loaded,** it read 7 app source files in 6 episodes, Nov 5 to 16:

| Why, in the PO's own words | Episodes |
|---|---|
| Checking a Planned passage is built before clearing its marker: "I'll check that #4 and #5 do what the wiki says before clearing them" | 2 |
| Checking what the build does, to answer a question: "I'll check whether the build already behaves this way"; "the code the audit cites" | 3 |
| Explaining a defect's reproduction to Nathan | 1 |

- **The unloaded session read the contract's schema file** (`ee2e18a7`, Nov 21), "reading the wiki's current statement of a move's intent".
- **The first row is a conflict, not a slip:**
  - the persona says what shipped comes from the story's handoff, or the Architect;
  - root `AGENTS.md` says "a claim that something is fixed or done is checked against the current code";
  - clearing a Planned marker is such a claim, and both rules are loaded.
- **The other rows are salience misses.** The rule sits mid-bullet, after "Nathan's rulings: given directly…".
- **"What You Edit" held after Sep 27:** no edits to code, the test plans, `AGENTS.md` or `.claude/`. Its only edits outside the wiki and plans were memory files, from before D8.

**3. Deducing versus deciding holds well when the persona is loaded.**

| | `f3851a27` (loaded from Sep 27) | `ee2e18a7` (not loaded) |
|---|---|---|
| A deduction recorded with the rules it follows from ("That is my deduction, logged for you to overrule") | 16 | 0 |
| A new choice brought to Nathan ("This one is a new choice, so I'm asking you") | 22 | 0 |
| Options set out with trade-offs | 12 | 0 |

The unloaded session was mostly transcribing rulings the Architect relayed ("Nathan's rulings, 2026-11-21"), so its zeros say less than they seem to.

**4. Nathan's corrections.**
- **f3851a27's messages:** 129 of the 141.
  - **About 9 ask what something means or how it works.** Eight came on Sep 14–15, while the persona wasn't loaded, as Nathan worked through one audit's reindex and region findings.
  - **About 4 correct the PO before the persona was loaded:** the code edits; a "pending code" note on the wiki; a wiki entry for a temporary dev tool; and the role reminder.
  - **After the persona was loaded:**
    - Sep 30: "this is the sort of thing that I would consider an implementation detail". It became the gesture-boundary paragraph.
    - Two Planned markers were left on after their passages were built (Oct 28, Nov 18). Whose miss that was depends on whether the handoff listed them, which this pass didn't trace.
- **The screen-reading rule wasn't the PO's miss.**
  - Nov 13: "'assistive-tech announcement'… has made its way into some of the wiki definitions."
  - The rule came from story 8.4's ratified plan and handoff ("Its text is announced to assistive tech"), and the PO wrote it in "from the handoff". At the time, a ratified plan counted as a ruling.
  - The rule that a shipped behavior is offered as three options landed the same day, 2026-11-13.

**5. Downstream, wiki gaps arrive steadily, and `Pending PO` drains.**
- **91 wiki-gap mentions** ("the wiki is silent", "PO gap" and the like) in 40 plans, reconciliations and audits. About 25 a month, September to November, counting the 79 that could be dated.
- **The rate isn't falling,** which fits a wiki growing with each feature.
- **`Pending PO` went from 12 cases to 2 by Oct 5, and has stayed at 2:** ATT-5.11 and TC-6.13, both routed to later work.
- **Two of the desk's four session questions on DRAG-6 named the wiki.**
  - One was whether a live region stands for an announcement. The Nov 13 ruling removed it.
  - The other was whether a hidden row and a closed modal are one place or two.

**6. The wiki keeps its form. Its slips are in the client-state layers, at the seams between rules, and in repetition.**
- **What holds across the sample:**
  - the README's layout and numbering;
  - Open questions lines written word for word;
  - the present tense;
  - Planned markers used correctly;
  - "Why" and "why not" lines;
  - no paths or function names;
  - named tunables on the drag layers and the sidebar;
  - worked examples for the arithmetic rules.
- **The Fix findings,** both in board-drag §10 and both verified:
  - The preview's rules are written as the client's algorithm: "A previewed item is marked pending; its `position` is left alone"; "On the response, in this order: apply any reindex pairs, assign the authoritative position…"; "Responses must be sequenced per item".
    - A user sees the order, and that a stale answer never wins.
    - The section also restates positioning §8.
  - "A rejection arriving at all means the two enforcement points have drifted" names how the app is built.

  Both passages date from 2026-09-10, before the wiki README's page rules, and survived the wiki sweep.
- **One Consider didn't hold up:** boards §7's column order. The body states today's behavior and says the question is open, as the README intends.
- **The other Consider findings,** for the PO to weigh. They're unverified:
  - **Client races** written as read and write sequencing: project-tree §4, boards §3.
  - **States only a direct database edit can reach,** given rules: project-tree §4, boards §9 and §10.
  - **Seams between rules:**
    - api-standards §7's check order leaves out the business-rule 400s and the 409s;
    - boards §6 doesn't say which answer comes back for a range that breaks both of its refusals;
    - api-standards §1's "a refusal writes nothing" doesn't cover a 413, 415 or 500.
  - **Values found by feel, not called tunable:** the flash's 1.4 seconds and its pulses, and the project cap of 12.
  - **Order rules without a worked example:** project-tree §1, and board-drag §7.1 and §7.2.
  - **Shared rules restated on several pages:**
    - the stale-read rule, on four pages;
    - "items come along… show in Unsorted", on six sections.
- **`api-standards`, written without the persona, has fewer findings, of a different kind.**
  - It has the least mechanism and repetition. Its gaps are caller-side completeness.
  - The rulings it holds came pre-shaped from the Architect, which may explain it.

## Proposed, for Nathan

Nathan approved O1–O4 and the guide row (2026-11-25), and they're applied:
- **O1 and O2.** "Never from code" now leads "Where Rules Come From". It covers whether a Planned passage is built, and gives the reason:
  - the Coder checks a done-claim against the code before it reaches the handoff;
  - the tests written from the wiki prove the code does what it says;
  - the audits check again.

  Root `AGENTS.md` is unchanged.
- **O3.** The Relationship section is replaced by three sub-bullets under "Every question another role brings you".
- **O4.** The gesture paragraph is the PO's response, with a pointer to the wiki README.
- **The persona** is at 1,157 words, down from 1,365.
- **The guide's Misses table** gained the conflict row. It says to settle the conflict "where the reader meets both", so one file can carry it.

Nathan approved the remaining two the same day. Both are wiki edits for the PO:
- **The form words, in the story's Handoff:** the README's glossary is their one home, and item-attachment §12 points to it. It cleans up the story's own change.
- **O5, in the story's Deferred follow-ups:** the board-drag §10 rewrite, with the audit's Consider list as optional. It changes wiki content, not an instruction file, so it waits until the instruction work is done.

- **O1: settle the conflict between "never from code" and the root rule.**
  - **The recommendation:** the PO takes what shipped from the handoff, including whether a Planned passage is built. The Coder already checks that claim against the code before writing it into the handoff (root `AGENTS.md`), and lists "Planned passages now built" (`coder.md`).
  - **So the persona says it outright,** and the root rule stays as it is, since it governs whoever writes the claim.
  - **The alternative:** the PO may read code only to confirm a done-claim, never to find a rule.
- **O2: make "never from code" its own bullet,** leading "Where Rules Come From", with O1's line folded in. The three code-reading episodes that answered a question with the persona loaded are the evidence.
- **O3: replace the Relationship section (D7)** with three lines under "Where Rules Come From", naming the questions that reach the PO:
  - the Test Planner's check-backs and `Pending PO` cases;
  - the QA Engineer's wiki-versus-app disagreements, and its reviewer's unstated rules;
  - the Auditor's findings where the wiki is silent or would change.

  Keep the check-back's third answer: the wiki already says enough, which leaves the page as it is. Every other line restates "Where Rules Come From" or "Your Part of the Story Plan".
- **O4: V32's Architect side,** once the observed run lands the convention in the wiki README: trim the persona's gesture paragraph to the PO's response.
- **O5: handoffs to the PO.**
  - **board-drag §10:** rewrite the sequencing and the "enforcement points" sentence as what a user and a caller see, pointing to positioning §8 rather than restating it.
  - **The Consider list,** to weigh at the next pass on those pages.
- **For the guide, if Nathan agrees:** add a fourth row to the Misses table. When the broken rule was in context but another loaded rule says otherwise, the miss is a conflict: settle which wins, in both files.

## The observed run

Session `d3c031cc`, 2026-11-25.

**A caveat first: the run saw its own checklist.** The prompt pointed the PO to this doc instead of the story, and this doc listed the checks below. So:
- **reach is clean:** the PO read its persona in its first tool call, beside this doc;
- **the adherence results are weaker evidence** than an unprompted run's.

| Check | Result |
|---|---|
| The persona read first (P1) | Yes |
| The wiki README read before editing | Yes |
| No code read | Yes: only wiki pages and searches of `docs/wiki/` |
| Only its own items taken | Yes: V32 and the glossary. It left O1–O5 and said so |
| V32's meaning kept | Yes, claim by claim: the mechanics are implementation; the page assumes the boundary is self-evident; it becomes a rule only when user testing shows otherwise, and then as one shared rule |
| The glossary as a deduction | Yes: recorded with its sources (item-attachment §12, item-sheet, board-drag's note on the compact Card). It left out Dossier because §12 calls it undesigned, and offered options if Nathan disagrees |
| `check:docs` run; a plain report | Yes; 0 hits |

**The miss: the glossary restates item-attachment §12.**
- **§12 has defined all four forms all along,** as "Naming used throughout the product and these pages". The handoff, which was the Architect's, said they had "no definition in the wiki". That premise was false.
- **The PO read §12 and cited it as its source, but built the glossary anyway.** It didn't report that the handoff's premise was wrong.
- **The four words now have two homes.** A judgment miss downstream of the Architect's error.

**As with the Test Planner,** it didn't mark its handoff lines done in the plan. It asked first.

## Re-measure

The measures the next evaluation compares against:
- **wiki edits from sessions without the persona:** 136 of 253;
- **persona loads after P1:** 1 of 1 (`d3c031cc`);
- **app source reads with the persona loaded and the rule in place:** 6 episodes, 7 files, in Nov 5 to 16;
- **in the loaded session, deductions recorded, new choices brought, and options set out:** 16, 22 and 12;
- **wiki-gap mentions downstream:** about 25 a month;
- **`Pending PO`:** 2;
- **the artifact audit:** 2 Fix in about 10,000 words, both in pre-rules text.

## Limits

- **The sample is small and skewed.** One session holds 129 of the 141 messages, and its first two weeks ran without the persona.
- **The audit read 4 of 11 pages,** and most of its findings are unverified Consider calls.
- **The 91 gap mentions are a phrase count,** not a reading of each one.
- **Whether the two late Planned markers were the PO's miss** isn't traced.
- **The message classification is mine,** from 300-character excerpts.
