# Persona Adherence Review

How to check whether a persona or agent works from its instructions, and what to change when it doesn't. It runs when Nathan asks for it, not as a step of any process. The Architect runs it, since the instruction files are the Architect's to change, with Nathan approving.

## What it looks for

**Evidence that an agent pulls each instruction into context and weighs it while it works.** A miss on its own isn't a failure. The roles overlap on purpose: the Code Reviewer, the Test Reviewer, the coverage review and the audit each focus on what an earlier role might miss. An instruction is working when the agent had it in context and acted on it where it applied, even if a later check still caught something.

Three questions, in this order, since each depends on the one before:
1. **Reach:** did the instruction reach the agent?
2. **Adherence:** where it applied, did the agent act on it?
3. **Misses:** what got past the agent, and was the rule it broke in its context at the time?

A rule that never reached its reader is a routing problem, and no rewording fixes it. So reach comes first.

## The evidence

**Session transcripts** are JSONL files in `~/.claude/projects/<project folder>/`, one per session. A session's subagents have theirs under `<session id>/subagents/`.
- **Claude Code deletes a transcript** once it has had no activity for the retention period (`cleanupPeriodDays` in settings, 30 days by default). So the sample is the recent past, and a long session survives longer than a short one.
- **Each line is one event.** A human message is a `user` event whose content isn't a tool result. One that opens with "This session is being continued" is a context summary, not Nathan.
- **A tool call is a `tool_use` block** in an `assistant` event's content, with its input: a Read's `file_path`, a command's `command`, an Agent call's `subagent_type`, a Skill call's `skill`.
- **Stream them with a script,** never by reading them. They run to hundreds of megabytes, so print counts and short excerpts, never whole events.

**What else to read:**
- the archived audits' Fix Now and Watch List findings;
- the coverage reviews;
- the story plans' Review logs;
- Nathan's corrections, which are in the transcripts' human messages.

## 1. Reach

For each session the role ran in:
- **The persona.**
  - Find the prompt that gives the role ("You are the Coder"). A session can change roles, so split it at each such prompt.
  - Check that the persona's text reached the agent: a Read of the file, or its text in an attachment or a tool result.
- **The guides the persona points to:** which ones the agent opened, and whether it opened them at the moment the pointer names.
- **The area `AGENTS.md` files.** One arrives as hook context the first time the agent opens a file in its area, so check that the agent opened a file there.

**Traps:**
- **Text that names a file or a tool isn't a call.** A subagent's transcript echoes tool lists, so match `tool_use` blocks, never strings.
- **A persona read before the role prompt, or attached with `@`, counts as loaded.**
- **An IDE notice that a persona file is open isn't a load.** It only says the file is open in the editor. Match a Read of the file, or its text in context.

## 2. Adherence

- **Pick the actions that carry the persona's rules and that a transcript records,** and count them per session:
  - an agent spawned (`subagent_type`);
  - a command run, such as the gate, a tree id, Prettier or an E2E run;
  - a skill invoked.
- **Compare the sessions that loaded the persona with those that didn't.** Check that each rule existed when the session ran (`git log -S` on the persona).
- **A judgment rule leaves no action to count.** It shows in the agent's own text: its returns, its plan entries, the questions it asks. Read a sample.
- **Count clarification requests:** Nathan's messages that ask what something means. A role whose rate stands out from the rest reports in terms Nathan has to ask about.

## 3. Misses

Classify each Fix Now finding in the role's code, from the recent audits:

| Was the broken rule in the role's context when it wrote the code? | What it suggests |
|---|---|
| No | Reach: the rule needs a home the role reads, at the moment it applies |
| Yes | Salience: the rule is there but loses out |
| No rule says it | A judgment miss, which a rule may or may not help |
| Yes, but another loaded rule says otherwise | A conflict: settle which rule wins, and say so where the reader meets both |

- **An audit's line numbers are as of its range's end.** It can't say which session wrote a line.
- **Check a claim against the code before recording it** (root `AGENTS.md`, "Docs and Process").

## What to change

| Evidence | Change |
|---|---|
| The persona or a guide doesn't reach the role | Routing: root `AGENTS.md`, an area file, or a pointer at the moment of use. A pointer to a whole guide doesn't get followed |
| A loaded rule is missed, and it's mechanical | A checker, which takes it off the role's list |
| A loaded rule is missed, and it's a judgment | Salience: move it up, and cut what competes with it |
| A rule rarely applies, but is always loaded | Split it out by domain |
| A rule is never relevant, and nothing is lost without it | Cut it |
| A later check catches the miss | Usually leave it: that's what the later check is for |

**Nathan approves each change** before it's made.

## Across evaluations

**Watch for displacement.** Raising one rule can lower another, since an agent's attention is finite. Each evaluation records its measures for each role, so the next can compare:
- whether the persona loads;
- the rule-bearing actions per session;
- each kind of Fix Now in the role's code, per audit;
- the clarification rate.

A rule whose signal falls after another rule was raised has been displaced.

**Then triage.**
- Rank the role's rules by what a miss costs, and by whether a later check catches it.
- Keep the rules with no backstop most visible.
- A rule a reviewer or the audit catches can sit lower, or go.

## Writing it up

Each evaluation is a transient doc in the planning folder. It holds:
- the method;
- the findings, with their counts;
- the proposed changes, for Nathan;
- the limits: the sample's size, and what the evidence can't show;
- the measures the next evaluation compares against.
