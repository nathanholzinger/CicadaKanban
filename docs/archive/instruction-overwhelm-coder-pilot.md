# Instruction Overwhelm: the Coder Pilot

**Type:** analysis for `agent-persona-guide-rework.md`, D2 and D7 · **Written:** 2026-11-24 by the Architect · **Status:** Nathan approved P1–P5 (2026-11-24), and they're applied; P6 stands

## What was measured

- **What a Coder session actually opens.**
  - The 26 session transcripts left on this machine were scanned for each Read of a persona, agent, guide or `AGENTS.md`, and for whether a "You are the <role>" prompt loaded its persona file in any form.
  - Claude Code deletes old transcripts, so four Coder sessions survive.
- **Whether it followed the rules it had.** The same sessions were checked for actions that carry a `coder.md` rule: `/code-review` runs, tree ids, `npm run check` and E2E runs.
- **What it missed.**
  - Every Fix Now finding in the ten most recent code audits (77 findings), from `code-quality-audit-m1-foundation` to `code-quality-audit-e2e-smoke-suite`.
  - Each was classed by whether the rule it broke was in the Coder's context when the code was written: root `AGENTS.md` or `coder.md`.
  - E2E specs are the QA Engineer's, so their findings are set aside here.

## Findings

**1. Reach fails before overload does.**
- **Personas often aren't loaded.** Of 14 sessions given a role with "You are the <role>", at least 6 never had their persona file in context, in any form: two Coder, two Test Planner, one Architect and one Product Owner.
  - The prompt names the role, and nothing makes the agent open the file.
  - Of the four Coder sessions that implemented work, two never loaded `coder.md`: API contract M1 and the E2E smoke suite.
- **Guides the persona points to aren't opened.** No Coder session opened any guide `coder.md` points to: `testing-strategy`, `test-coverage-workflow`, `story-done-checklist`, `code-comments` or `documentation-standards`.
  - "Follow X" pointers to a whole guide don't reach this reader.
  - A pointer tied to a moment ("at the phase's stop, …") is the form with a chance.

**2. Adherence follows loading.** Two sessions ran after `coder.md` gained its `/code-review` and tree-id rules (2026-11-09):

| Session | `coder.md` loaded | `/code-review` runs | Tree ids recorded |
|---|---|---|---|
| API contract M2–M5 (Nov 19–24) | yes | 19 | 31 |
| E2E smoke suite (Nov 24) | no | 3 | 0 |

That's one session on each side, so it's an illustration, not a rate. But the rule held where the file was loaded, and the rule that lives only in `coder.md` (tree ids) vanished where it wasn't.

**3. What the audits caught (77 Fix Now findings):**

| Kind | Findings | Was the rule in the Coder's context? |
|---|---|---|
| A comment, header, title or `AGENTS.md` line wrong about the code: an "every/never/only" one path breaks, a summary that drops the exception, text left stale by the change | 48 | No. Root `AGENTS.md` and `coder.md` only point to `code-comments.md`. The patterns are listed only in the drift agent's audit list |
| Correctness: out-of-order answers leaving stale client state | 7 | Partly. Root then carried the write-numbering rule, but not the read-side question |
| Correctness: a failure path not considered, or its cause lost | 4 | No. The rule was in the error-handling guide and the correctness agent |
| Correctness: other logic, one-offs | 7 | One broke a loaded rule: the request-check order, a 409 before a 400 |
| A shared helper, constant, type or message copied or redone instead of used | 6 | Yes. Root's "read the module header before assuming a helper doesn't exist", and its "never write a type message inline". Root states the first at the end of its Repo Layout section |
| Vestigial code, and a missing wiki pointer | 2 | No |
| (Set aside: E2E specs bypassing a shared helper) | 3 | QA Engineer's code |

**4. The Coder shows little sign of overload.**
- Of 77 findings, about 7 broke a rule the Coder had loaded. Six of them are one rule, "use what exists", whose root statement sits at the end of its Repo Layout section.
- The largest kind (48, about 60%) breaks rules the Coder never had at writing time.
- Since D6, the domain guides reach the Coder through the area files. That adds about 1,200 words to a typical client change and 2,100 to a server change, so the next pass should re-measure.

## Proposals (for Nathan)

| # | Proposal | Evidence | Change |
|---|---|---|---|
| P1 | **A role prompt loads its persona.** Root `AGENTS.md` gains one line: when a prompt gives you a role ("You are the Coder"), read that role's file in `.claude/personas/` before anything else | Finding 1: at least 6 of 14 role sessions ran without their persona; finding 2 | Root, about 25 words. Optionally, you also start each session with `@.claude/personas/<role>.md` |
| P2 | **Comment accuracy reaches the writer.** The drift agent's list of wrong-comment patterns moves to `code-comments.md` as one rule, with **Write:** and **Audit (drift):** lines; the drift agent points to it. `coder.md` gains one line in Your Job: before the stop, re-read every comment, header and test title your change touched or made stale, against the code | Finding 3: 48 of 77 | `code-comments.md` takes the part of G1 that waited for D5. About +60 words to `coder.md`, and the drift agent's list moves rather than grows |
| P3 | **"Use what exists" moves up.** It becomes the first rule in `coder.md`'s Your Job: before writing a helper, constant, type or message, search for one, since module headers say what each file owns. Root's Repo Layout line stays as the fact | Finding 3: 6 loaded-rule misses, one rule | `coder.md`, about +30 words |
| P4 | **Whole-guide pointers become moment-of-use pointers, or go.** `coder.md`'s "every doc follows `documentation-standards.md`" goes: the Coder's share of it (ownership, the handoff) is already in `coder.md`, and P2 carries the comment rule. Pointers that name a moment stay, such as "at the phase's stop" and "Which run each stop uses" | Finding 1: no Coder session opened these guides | `coder.md`, about −20 words |
| P5 | **Answer ordering gets a writing rule.** `client/src/AGENTS.md`, "Writes", gains: an answer handler checks that a newer write or read hasn't already set its rows, and that its screen is still the one it was for. This is the correctness agent's "Order and lifetime" question, asked at writing time | Finding 3: 7 out-of-order findings | Client area file, about +40 words. Moderate confidence: these are hard bugs, and a rule makes the Coder ask the question, nothing more |
| P6 | **No cuts to root `AGENTS.md` or `coder.md` for overload now.** Re-measure after P1–P5 land, using drift Fix Now counts per audit and tree ids per Coder session | Finding 4 | None |

## Limits

- **The sample is small:** four Coder sessions, and one comparison on each side.
- **An audit doesn't say which session wrote a line.** Some server test titles may be the QA Engineer's.
- **A miss isn't proof of a missing rule.** Some comment errors are precision slips that a rule would reduce, not prevent.

## Next

The QA Engineer, by the same method, starting with whether its sessions loaded `qa-engineer.md`.
