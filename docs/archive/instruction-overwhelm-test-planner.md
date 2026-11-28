# Instruction Overwhelm: the Test Planner

**Type:** analysis for `agent-persona-guide-rework.md`, D2 and D7 · **Written:** 2026-11-25 by the Architect · **Status:** V14, T1, T2, T4 and T5 are applied; T3 is held

## What was measured

The first run of `.claude/guides/persona-adherence-review.md` on a role with no audit history. It was read-only, apart from V14.
- **Reach.**
  - The six Test Planner sessions in the transcripts, Sep 15 to Nov 24.
  - The V14 run (`e16eff2e`, Nov 25, after P1).
  - Every main session that edited the catalog, and whether it had loaded the persona.
- **Adherence.** The V14 run, observed as an ordinary session. Nathan's prompt named the handoff, not the files to read or the evaluation.
- **Downstream friction.** The desk's 2 runs, the Test Reviewer's 5 and the Reconciler's 24.
- **Nathan's messages** in the Test Planner's sessions: 118 distinct ones.
- **An artifact audit.**
  - A fresh read-only agent (sonnet) read five suites, one per area, against the persona and the README, with each case's cited wiki sections. The five: DRAG-7, TREE-2, ATT-10, TC-2 and BCU-1, 99 cases in all.
  - Its three Fix findings and its main pattern were checked against the files.

## Findings

**1. Reach failed before P1. The one session since P1 loaded the persona.**
- **4 of 6 sessions loaded `test-planner.md`.** The two that didn't, the Nov 7 reconciliation run and the Nov 24 handoff, both predate P1. The V14 run read it first: "I'll read my role file first."
- **18 of the 236 catalog edits made in main sessions** came from sessions without the persona:
  - a Coder session made 12 and the Architect's session 5, both in September;
  - the Nov 24 handoff made 1.
- **The Nov 6 sessions are missing.** No transcript holds the session that made the end-of-epic pass and the D13 rewording, so whether it loaded the persona is unknown.
- **The persona is what reaches case writing.** The Story 10 DRAG-8 session wrote cases after 8 wiki reads and no README read. The four other sessions that edited the catalog read the README before their first edit.

**2. The V14 run followed every rule it touched.**

| Check | Result |
|---|---|
| The persona read before any work (P1) | Yes, as its first action |
| The handoff and the README read before editing | Yes |
| Only its own item taken | Yes; the two items for the PO were left alone |
| The rules moved without changing what they mean | Yes: two word for word, the named-value rule merged as asked, the silent-case rule kept without the desk's reply wording |
| No provenance; `check:docs` run | Yes; 0 hits |
| The persona and the agents left to the Architect | Yes, and its report said so |

It made two small slips:
- **A wrong reference in its report.** It said `qa-engineer.md` still refers to the persona's section. That reference is to the QA Engineer's own "The Desk".
- **A pointer that reads against its target.** The new section's pointer "(Where cases come from)", for a detail the case leaves open, lands on a bullet that says "Silence alone doesn't mean a detail is deliberately open".

**3. Nathan rarely corrects the Test Planner.**
- **Most of the 118 messages** are handoffs, approvals, rulings and relayed notes.
- **About 6 ask what something meant:**
  - "expand on the open index flags";
  - "explain the cycle tests further";
  - "explain to me a little more about drag-6.6 – i don't remember declining it";
  - the difference between two test suites;
  - two more.
- **One or two correct a case's content.** The clearest, on Sep 17: two drop gestures were merged into one case.
- **One hesitation recurs.** In September Nathan said story grooming is shared, and that the Test Planner could edit a plan. The V14 run still left its handoff entry unmarked, "since the plan isn't mine to edit".

**4. The friction is downstream, in the hardest suites.**
- **The desk ran twice, both times in Story 10,** on DRAG-7 and DRAG-6. The Nov 6 pass had rewritten both suites.
  - DRAG-6: "Four questions need a session. They cover 12 rows". Four more rows contradicted the Then.
  - DRAG-7: its silent rows took six Planner answers and rewordings.
- **The Test Reviewer** found one Then that reads two ways: DRAG-6's drop line beside a pending row.
- **The Reconciler** found one case worded unlike the wiki (DRAG-7.26's "none of its descendants is attached"), and one test pinning more than its case says (DRAG-7.17).
- **These are judgment misses** in the most combinatorial area. "Questions You Always Ask" 4, where one rule meets another, is the rule aimed at them.

**5. The catalog holds up against the wiki.**
- **What held across the 99 cases:**
  - wiki agreement, with 1 finding in 99;
  - named values by name, with 0 findings in about 60 cases that apply;
  - titles that state rules;
  - no provenance;
  - every `**Next ID:**` correct.
- **The Fix findings:**

| Finding | Whose | Was the rule in context? |
|---|---|---|
| TC-2.34 says "appends instead, as a move that leaves the anchor out does". Wiki item-positioning: a move into another workphase with no anchor "keeps the item's existing position, unchanged" | The Test Planner's | Yes: "a case never disagrees with the wiki" is in the persona and the README. The slip is in a comparison sentence; the Then (a 400, nothing written) holds |
| TC-2's preamble writes "TC-2.27–2.30", which hides TC-2.28 and 2.29 from a search | The Test Planner's | README only: "A case is written by its full ID everywhere." Mechanical |
| DRAG-7.10, DRAG-7.29 and DRAG-8.1: the summary table says `Open`, the case line `Automated` | The Reconciler's field | `npm run report:catalog` already lists all three under "Two statuses for one case". Nobody acted on it |

- **No case in the catalog carries a Beyond the wiki note.** The audit raised 9 findings, across 11 cases, of outcomes decided beyond the cited sections' words. That's not a miss:
  - the note and the check-back reached the README on 2026-11-22 (5e3f9bb5);
  - every case in the sample was written before that;
  - no Test Planner session has written a case since.

  The 11 cases are the next pass's backlog.
- **The Consider findings** are judgment calls for the Test Planner, unverified:
  - mechanism words in a few Thens: ATT-10.9's "depth read", DRAG-7.14's "thresholds as parameters", BCU-1.10's "board's item state";
  - sections a case relies on but doesn't cite: TREE-2.12 on project-tree §11, BCU-1.3 on api-standards §3, TC-2.32 on item-positioning §2.2;
  - TREE-2.8's "temporary tuning panel";
  - smaller notes on two Manual cases, a title, a priority and a Given.

**6. The persona copies the README, and its Relationship section copies the rest of the persona.**
- **Eleven rules are stated in both the persona and the README,** the same in effect.
  - The README is the fuller form: it adds "Silence alone doesn't mean a detail is deliberately open" and a stricter test for a Manual case.
  - The persona says "Follow it rather than a copy here", yet keeps a copy of "Where cases come from". Given finding 1's DRAG-8 session, that copy is what reaches case writing, so it earns its place for now.
- **The Relationship section, about 230 words, states nothing the rest of the persona doesn't:**
  - the PO line repeats "What Reaches You", fourth bullet;
  - the desk line repeats its second bullet;
  - the Test Reviewer line repeats "never read code, test code included";
  - the Reconciler line repeats "`Automated` is the Reconciler's to set";
  - the Architect and Coder line repeats "apply the handoff wherever it lands".

## What changed

V14, approved earlier and sorted by who needs each rule:
- **The README** gained "How a case reads", written by the Test Planner in the observed run.
- **The persona** dropped "The Desk", going from 1,626 to 1,415 words. Its QA Engineer bullet now says where the desk's answers go.
- **The desk agent** reads the README's section instead of the persona.

## Proposed, for Nathan

Nathan approved T1–T5 (2026-11-25):
- **T1, T2, T4 and T5 are applied.** `test-planner.md` is at 1,153 words.
- **T3 is held.** The catalog has one ID range, which T4's handoff fixes, and no test title carries one. So a checker rule would guard a single instance.
- **T4 is split.**
  - The pointer in "How a case reads" is in the story's Handoff, since it's instruction text the story moved.
  - The catalog fixes and the Reconciler's three statuses are in the story's Deferred follow-ups, until the instruction work is done.

- **T1:** cut the Relationship section (D7). Fold "with the desk's reply in the plan's Review log" into "What Reaches You"'s desk bullet. That leaves about 1,190 words.
- **T2:** keep "Where Cases Come From" as the persona's copy. The re-measure checks whether the next case-writing session writes Beyond the wiki notes.
- **T3:** a `check:docs` rule for ID ranges in the catalog. It's mechanical, so a checker takes it off the role's list. A tech-debt item for the Coder.
- **T4:** handoffs.
  - **To the Test Planner, at its next pass:**
    - TC-2.34's comparison;
    - TC-2's preamble range;
    - the pointer to "Where cases come from";
    - the Consider list.
  - **To the next Reconciler run:** the three summary-table statuses.
- **T5:** add a trap to the guide's Reach section: an IDE notice that names a persona file isn't a load. The first scan here counted nine Auditor sessions from such notices.
  - It's a trap for the evaluator, not a rule for agents.
  - Across all transcripts, 5 notices named a persona file, and none changed an agent's role.
  - In `adde5641`, Nathan asked a Coder whether the open QA Engineer file had confused it. It hadn't: "I took the work as the Coder… The open file didn't change that." His doubt came from an open question the agent addressed "For the Coder".

## Re-measure

The measures the next evaluation compares against:
- **persona loads:** 4 of 6 sessions before P1, 1 of 1 after;
- **catalog edits from sessions without the persona:** 18 of 236;
- **desk runs, and the session questions per run:** 2 runs; DRAG-6 had 4 questions covering 12 rows;
- **the artifact audit's Fix findings per 99 cases:** 2 the Test Planner's and 1 the Reconciler's; wiki agreement, 1 finding in 99;
- **Beyond the wiki notes:** 0, against 11 backlog cases in the sample;
- **the clarification rate:** about 6 of 118 messages.

## Limits

- **The sample is small:** six sessions, and one of them (`e7b4cdd5`, Sep 15 to Oct 29) holds 103 of the 118 messages.
- **The Nov 6 session is missing,** so the suites the desk found silent can't be tied to a session or a persona load.
- **The audit read 5 of 63 suites,** and its Consider findings aren't verified.
- **V14 moved text.** It didn't write a case.
- **The message classification is mine,** from 340-character excerpts.
