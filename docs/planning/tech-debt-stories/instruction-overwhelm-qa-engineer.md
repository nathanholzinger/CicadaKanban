# Instruction Overwhelm: the QA Engineer

**Type:** analysis for `agent-persona-guide-rework.md`, D2 and D7 · **Written:** 2026-11-25 by the Architect · **Status:** Nathan approved Q1–Q4, and they're applied

## What was measured

The Coder pilot's method (`instruction-overwhelm-coder-pilot.md`), read-only:
- **Reach.** What the three QA working sessions in the transcripts loaded: `969a8433`, `9d1f7c47` and `3d9b8a57`, from Nov 11 to 18.
- **Adherence.** The actions that carry `qa-engineer.md`'s rules: spawning the Test Reviewer, the Reconciler and the desk; tree ids; background E2E runs with JSON reports; `--repeat-each`; the gate; `/code-review`.
- **Misses:**
  - the Fix Now findings in Playwright code in the Story 10 audit, its checkpoint audit, and the contract follow-ups audit;
  - the two latest coverage reviews;
  - Nathan's messages in QA sessions.

## Findings

**1. Reach is fine.** All three sessions loaded `qa-engineer.md`. They rarely opened the guides it points to:
- `testing-strategy` in 2 of 3 sessions;
- `test-coverage-workflow` in 1;
- the test-plans README in 2.

They worked from the persona.

**2. Adherence is high where QA work happened.** The main session (`9d1f7c47`, Story 10's batches):
- spawned the Test Reviewer 4 times, the Reconciler 3 times and the desk twice;
- recorded 43 tree ids;
- ran E2E in the background with JSON reports;
- ran `/code-review` 3 times.

Of the other two, one was a flake investigation that turned into Epic 4 planning. The other's changes needed no reviewer under the workflow's table, or were mappings Nathan approved.

**3. Coverage reviews find few gaps at a close.** The two latest: one has two gaps, both already deferred, and the other has none. The in-flight Test Reviewer catches gaps while tests are written, as designed.

**4. What the audits caught in QA code** (15 Fix Now):

| Kind | Fix Now | Was the rule in the QA Engineer's context? |
|---|---|---|
| A comment, helper header or test title wrong about the code | 11 | No. `qa-engineer.md` asked only that an observation helper's header say what it reads |
| A shared helper bypassed: checked deletion, checked project reads, the gesture helper | 3 | Yes. Root then held "never hand-roll setup"; the rule has since moved to `tests/AGENTS.md`, which loads when a spec is opened |
| A test helper that loses the real failure: database cleanup | 1 | No |

The same audits also put 6 repeated setups and 4 file seams on the Watch List: judgment calls the duplication and file-responsibility passes weigh.

**5. Nathan had to ask what things meant.** In the two QA sessions, 11–12% of his messages ask for that:
- "I'm not sure what the baseline tree is supposed to be";
- "I don't understand what 'one hidden place or two' is referring to";
- "explain to me what's going on in the stop matrix";
- "I'm not sure what you mean by 'windows'".

Every other session with eight or more of his messages is at 0–2%. The QA Engineer reports in its working vocabulary (families, tiers, matrices, packets) without explaining it.

## What changed

| # | Change | Evidence |
|---|---|---|
| Q1 | `qa-engineer.md`, "Sessions, Results and Runs": a question or report for Nathan stands alone, in plain words. It names the case and clause, what's undecided and why it matters, the options and a recommendation. A working term gets a one-line explanation or a plainer word | Finding 5 |
| Q2 | `qa-engineer.md`, "How You Write Them": before a stop, re-read every comment, helper header and test title the change touched or made stale. It points to `code-comments.md`, "A comment is true about the code", the Coder's P2 rule | Finding 4: 11 of 15 |
| Q3 | `tests/AGENTS.md`: "never hand-roll setup, a read or a gesture that a helper already does". Search `helpers/` and `pages/` first; the named helpers stay as examples. The rule says each helper's own comment says what it does, since most exported helpers carry one but 16 of 20 files have no header | Finding 4: 3 |
| Q4 | `qa-engineer.md`'s "Relationship to Other Personas" cut. Each edge is stated in its own section. Its one unique line ("the Coder lists the Playwright tests its change broke") moved to "When a Test Fails" | D7's noted repetition |

**Words:** `qa-engineer.md` 2,621 → 2,604, and `tests/AGENTS.md` 166 → 192.

**No other cuts.** Adherence was high, and the one rule it had loaded and still missed (helpers) has since moved nearer the work.

## Re-measure

- Clarification requests as a share of Nathan's messages in QA sessions. It's 11–12% now.
- Wrong-comment Fix Now findings in Playwright code, per audit.

## Limits

- **Three QA sessions,** and one story's audit supplies most of the findings.
- **Counting clarification requests by pattern** misses some and catches a few that aren't. The gap between QA sessions (11–12%) and the rest (0–2%) is wide enough to stand.
