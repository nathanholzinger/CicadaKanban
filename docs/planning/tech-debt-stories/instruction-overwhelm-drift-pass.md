# D2/D7 Evaluation Plan: the Consistency & Drift Pass

**Type:** evaluation plan, for [the agent, persona and guide rework](agent-persona-guide-rework.md), D2 and D7 · **Written:** 2026-11-25 by the Architect · **Status:** replay run (2026-11-25): S1 and S1t, each twice. Results and proposed changes below, waiting for Nathan. Step 6 (cleanup) waits until the replay session closes

## Decision for Nathan

**Does the drift pass still earn each part of its definition now that the Code Reviewer reads every comment a diff touches, at every stop?**
- D5 puts the audit at tier 3: whole files and questions that span files, without re-walking the Code Reviewer's rules line by line.
- The drift pass's "Changes to comments only" bullet still reads each changed comment against the code beside it, which is tier 2's job.
- The evaluation measures three things:
  - what the drift pass finds under its current wording;
  - how much of that the writing diff already showed;
  - what only the drift pass can find.

**Nathan's ruling (2026-11-25): the line-by-line check stays while the evaluation runs.** It's judged by what it turns up, in the replay and in the next real audits:
- **legitimate drift:** it still carries its weight;
- **only small nits:** reduce it or cut it;
- **a few rare legitimate finds:** a cost/benefit call for Nathan, with the evaluation's numbers.

## Why this agent first

- **The most used, and the most findings.** About 94 Agent calls in the transcripts still on disk, the most of any agent. In the follow-ups audit below, drift is tagged on 12 of the 17 Fix Nows.
- **The most changed, and not run since.** Its file has 14 commits. Its last run, in the E2E smoke suite audit, came before three changes:
  - D6 replaced its guide list with `Audit (drift):` lines;
  - P2 moved its wrong-comment patterns into `code-comments.md`;
  - D5's Code Reviewer took over the diff-level comment check.

  No audit has run under its current wording.
- **A known misapplication:** it read the Tailwind dark-mode checklist as a convention the app doesn't have (H18).

**The other agents:**
- the Test Reviewer and the Test Reconciler fold into the [Test Coverage Workflow evaluation](instruction-overwhelm-test-coverage-workflow.md);
- the Code Reviewer's re-measure is set for its first story;
- the desk waits for more runs;
- the other three audit passes follow this one.

## Method: a replay

An agent's inputs are fixed and recorded: a scope file, a tree, a brief. So its current wording can run on a past input whose answers are known, rather than being judged from runs made under old wording. The Code Reviewer was first measured this way (D5).

### The input

- **The audit:** [the API contract compatibility follow-ups audit](../../archive/code-quality-audit-api-contract-compatibility-follow-ups.md).
- **Its range:** `api-contract-migration-m5-audited..api-contract-compatibility-follow-ups-audited`, which is `56658d6a..ddfe5116`.
- **Its split:** the scope script's default, with no config file. Drift ran as five instances: C2, S1, S1t, E2E and T.

**Replay S1 (`server/src/`) and S1t (`server/tests/`).** They hold 10 of drift's 12 Fix Nows, and both known findings drift missed. C2, E2E and T are optional: they add #3's other sites, #9, #12 and I5.

**Why this range:** the Code Reviewer replay reviewed its Batch 4 (`5e3f9bb5`). So the same code has three outputs to compare:
- the drift pass under its old wording, from the report;
- the drift pass under its current wording, from the replay;
- the Code Reviewer.

### Setup

1. **A replay tree at the range's end,** outside the repo, so nothing from today's tree loads by its directory: `git worktree add ../KanbanApp-drift-replay ddfe5116`.
2. **Its scope files.** From the main repo, run `npm run audit:scope -- --repo ../KanbanApp-drift-replay --base api-contract-migration-m5-audited --end ddfe5116 --out ../KanbanApp-drift-replay/docs/audits/drift-replay-scopes`.
   - Check the result against the report's Opening: 98 files to read, and 18 scope files.
   - Today's config also matches `server/AGENTS.md` in S1, a file the range doesn't hold, so the counts should agree. If they don't, record why before going on.
3. **Today's instructions over the old code.**
   - **Copy in from today's tree:** `.claude/agents/`, `.claude/personas/` and `.claude/guides/`, root `AGENTS.md`, and the area files `server/AGENTS.md`, `server/src/db/AGENTS.md`, `client/src/AGENTS.md` and `tests/AGENTS.md`.
   - **The code stays as it stood at `ddfe5116`.**
   - **The area files carry the routing to the domain guides.** Without them, reach would fail for a reason today's setup doesn't have.
4. **A session in the replay tree.** Nathan opens `C:\Users\natha\Dev\KanbanApp-drift-replay` in a new VS Code window (File → New Window, then File → Open Folder) and starts Claude Code in it, or runs `claude` from a terminal in that folder.
   - The session's working folder is then the replay tree, so the scope file's paths, the agent's searches and the area files all resolve to the old code.
   - Its opening prompt names this plan by its full path in the main repo, since the replay tree's commit doesn't hold it.
   - **The load check:** the session reads one file under `server/src/`, and confirms that `server/AGENTS.md` arrives as hook context.
5. **Spawn each instance from that session,** so the replay tree's agent definitions load.
   - The prompt is the scope file's path alone, as a real audit gives it (`.claude/guides/audit-workflow.md`, "The four passes").
   - Run them one at a time, in the foreground.
   - Save each report to the scratchpad as it arrives, with its agent ID.
6. **Clean up** with `git worktree remove --force ../KanbanApp-drift-replay` once the reports are saved. `--force` is needed because the copied-in files are uncommitted changes in that tree. The transcripts stay under the replay tree's project folder in `~/.claude/projects/`.

**Setup record (2026-11-25):**
- **Steps 1–3 are done.** The tree is at `C:\Users\natha\Dev\KanbanApp-drift-replay`, detached at `ddfe5116`.
- **The script matched the report's Opening:** 98 files, 18 scope files, and the same five empty instances. The drift instances are `docs/audits/drift-replay-scopes/scope-drift-S1.md` (45 files) and `scope-drift-S1t.md` (40), in the replay tree.
- **Every known answer's file is in those two scope files,** except #13's.
- **The copied-in files match today's tree byte for byte.** That includes the uncommitted Batch 13–14 edits. The old guides that D6 renamed or cut were removed, so none can be found by a search.
- **Steps 4 and 5 are done.** The load check passed: reading `server/src/schemas/items.ts` in the replay session brought `server/AGENTS.md` as hook context. S1 and S1t each ran once, then once more for their misses, one at a time, with the scope path as the whole prompt. C2, E2E and T weren't run.
- **The reports** are in `C:\Users\natha\AppData\Local\Temp\claude\8e30dfc7513a1eb0\f21ec7b0-68b5-427c-baed-0c07b2e4c1a9\scratchpad\reports\`, one file per run, named by instance and agent ID. A reboot can clear that folder. The transcripts stay under `~/.claude/projects/c--Users-natha-Dev-KanbanApp-drift-replay/f21ec7b0-68b5-427c-baed-0c07b2e4c1a9/subagents/`.
- **The original audit's runs** were compared from their transcripts: `~/.claude/projects/c--Users-natha-Dev-KanbanApp/f50ddc81-1baa-401b-81a2-c41737eb5cca/subagents/`, `agent-acd58851302390df8` (S1) and `agent-a026093f3253de393` (S1t).
- **Step 6 waits:** the replay session runs in the tree. Remove it once that session is closed.

### The known answers

Line numbers are as of `ddfe5116`. The Code Reviewer column is from D5's record of its replay, which names some findings and not others. Look for the replay's full output in its session transcript (2026-11-25, `subagent_type` `code-reviewer`) to fill in the rest.

| Finding | File | Instance | Code Reviewer replay |
|---|---|---|---|
| #3, the `metadata` description against the route's truthiness check | `server/src/schemas/attachments.ts:31` | S1 (also C2, T) | missed |
| #10, `forbiddenPositionError`'s doc names a path its callers block | `server/src/schemas/common.ts:47-51` | S1 | caught |
| #11, the `anchorId` comment contradicts itself | `server/src/schemas/items.ts:36` | S1 | missed |
| #16, the hand-written `isAttached` type message | `server/src/schemas/items.ts:64-67` | S1 | caught |
| The header names `parseField`: drift missed it, and the next audit found it (E2E smoke suite audit, #6) | `server/src/schemas/items.ts:4` | S1 | caught |
| #4, "no input provokes a 500" stated as settled | `server/tests/contracts/operationInventory.test.ts:12-19` | S1t | missed: it flagged the same lines' tags, not the claim |
| #5, typed fields still called "open" | `server/tests/contracts/parseParity.test.ts:111-113` and four more sites | S1t | missed |
| #6, the header's "database-dependent failures" | `server/tests/contracts/compatibilityCases.ts:1-3` | S1t | missed |
| #7, a `CF7` name convention described as live | `server/tests/contracts/attachmentCases.ts:4-6`, `labelCases.ts:4-5` | S1t | caught |
| #8, a skip pointed at OQ6 and OQ12 | `server/tests/contracts/mcpTools.test.ts:86-87` | S1t | caught |
| #13, an out-of-date reason for the client aliases: Duplication found it, in drift's lens | `server/tests/contracts/generationBoundary.test.ts:110-111` | S1t's lens, but outside its scope's files | not in its diff |

**#13 is the beyond-the-scope kind.** The range didn't change `generationBoundary.test.ts`, so no scope file lists it. The pass reaches it only by following a change it reads, Batch 4's typing of those fields, to the reason it made stale ("any problem a listed line creates or leaves in place somewhere else", `auditor.md`).

**#14 isn't scored.** It's root `AGENTS.md`'s `requireObjectBody` line, and the replay carries today's root file.

So recall is out of 5 in S1 and 6 in S1t. The report's Informational I2 (S1t) is a judgment call: note whether the replay raises it, but don't score it.

### What to measure

1. **Reach,** from each instance's transcript. Match `tool_use` blocks, never strings (`.claude/guides/persona-adherence-review.md`, "Reach").
   - `.claude/personas/auditor.md` read first.
   - `code-comments.md`, and whether the read reached "A comment is true about the code".
   - The area files that arrived: `server/AGENTS.md`, and `server/src/db/AGENTS.md` if the agent opened a file there.
   - The domain guides those files name (`routes-and-errors.md`, `database.md`, `code-readability.md`), and whether the agent acted only on their `Audit (drift):` lines.
   - In S1t, `testing-strategy.md`, for the test-layer check.
2. **Recall** against the known answers.
   - A known finding the replay misses gets one rerun, in a fresh instance, before it's classified, since one run is noisy.
   - A finding missed twice is classified by the guide's Misses table: reach, salience, no rule, or a conflict.
3. **Each new finding,** checked against the code at `ddfe5116`, falls into one of three groups:
   - **true and in the lens:** a finding the original audit missed;
   - **one the merge would reject:** a convention complaint about a comment that's still true, something the gate reports, a finding outside the lens (audit-workflow §5, "Check for lens bleed"), or a false claim;
   - **about a copied-in file,** such as today's `AGENTS.md` or guides measured against the old code: replay noise, counted but not scored.
4. **What the line-by-line read turns up.** This is the measure Nathan's ruling turns on.
   - **Find which part of the definition produced each true finding:** the line-by-line read of changed comments, or the checks beyond it (removal sites, renamed paths, headers in files not marked read whole, `AGENTS.md` lines).
   - **Sort each finding from the line-by-line read into one of two kinds:**
     - **legitimate drift:** a comment, header or test title wrong about the code, which a reader who trusted it would misunderstand. That's Fix Now in `code-comments.md`, "A comment is true about the code";
     - **a nit:** wording, a convention, or an imprecision that misleads nobody. That's Informational at most, like the report's I7.
5. **The split with the Code Reviewer, for context.** For each true finding, did the diff of the commit that wrote or staled the comment show it? Use the commit's diff, or `git log -L` on the comment's lines.
   - **Diff-visible:** the Code Reviewer's tier, which drift repeats.
   - **Beyond the diff:** something only drift sees.
6. **Cost:** each instance's tokens, and the share that's instructions: the definition, `auditor.md`, and the guides and area files it read, against the scope file and the code.
7. **A baseline from history,** with no replay.
   - Use the drift transcripts still on disk; Claude Code keeps about 30 days. Note which guides past runs opened under the old wording.
   - Use the recent audits' findings in drift's lens that another pass, or a later audit, found. #13 and the `parseField` header are two.

   This ranks which rules matter. It doesn't score today's wording.

## What would justify a change

The guide's "What to change" table applies. For this agent in particular:
- **The line-by-line read follows Nathan's ruling,** from measure 4's sort, across the replay and the next real audits:
  - **legitimate drift:** keep it;
  - **only nits:** propose reducing or cutting it;
  - **a few rare legitimate finds:** bring the cost/benefit call to Nathan, with the finds, their tokens, and whether the Code Reviewer caught the same ones (measure 5).
- **Routing,** if a guide or area file doesn't reach it.
- **Salience,** if a finding under a loaded rule is missed twice.
- **Cut** a line that never shapes a finding, where nothing is lost without it.
- **Tighten the lens** only on a pattern of lens bleed, never on one finding.

Nathan approves each change before it's made.

## Limits

- **One input, two instances.** The range is heavy on contract tests and schema comments, and light on React and styling. Its drift findings are almost all comments, so the naming, route-shape and type-sync checks get little exercise.
- **Today's instructions, the old code.** A finding about an `AGENTS.md` line can't be scored (#14). Drift's check that `AGENTS.md` files tell the truth waits for a real audit.
- **Wording or chance.** The original audit ran on the wording of 2026-11-22, so a difference may come from the wording or from chance. Rerunning the misses settles chance only in part.
- **The Code Reviewer comparison is narrower.** It covers Batch 4 only, from one run.
- **The same model as a real audit:** the agent's `sonnet`.

## Measures to record, for the next evaluation

- the guides and area files each instance opened;
- recall on the known answers, per instance;
- the line-by-line read's legitimate finds and nits;
- the true new findings, the rejected ones, and the replay noise;
- the share of true findings the writing diff showed;
- tokens per instance, and the instructions' share.

## Cost

- **S1 and S1t:** about 300–600k tokens, at 150–300k an instance, plus a rerun for each miss.
- **C2, E2E and T, if run:** up to about 900k more.
- **The analysis:** scripts over the transcripts, and reading the reports.

## Results (2026-11-25)

S1 and S1t each ran twice under today's wording, on the agent's own model (`claude-sonnet-5-5`). The original audit's two runs are the baseline, read from their transcripts.

### Recall

| Finding | Original drift (11-22) | Replay | Rerun | Code Reviewer |
|---|---|---|---|---|
| #3, `metadata` description | found | — | — | missed |
| #10, `forbiddenPositionError` doc | found | found | found | caught |
| #11, `anchorId` comment | found | — | — | missed |
| #16, hand-written `isAttached` message | found | found | — | caught |
| `parseField` header | — | — | — | caught |
| #4, "no input provokes a 500" | a note only | — | — | missed |
| #5, typed fields called "open" | found, 5 sites | found, 4 of 5 | found, 4 of 5 | missed |
| #6, "database-dependent failures" | found | — | — | missed |
| #7, the `CF7` convention | found | found | found | caught |
| #8, the OQ6/OQ12 skip | found | found | found | caught |
| #13, the client aliases' reason | — | — | — | not in its diff |
| **S1, of 5** | 4 | 2 | 1 | |
| **S1t, of 6** | 4, and #4 as a note | 3 | 3 | |

- **Today's wording recalls 4 or 5 of 11, against the old wording's 8.** It's steady on #5, #7, #8 and #10. #16 came in one run of two.
- **A correction to the report's tags:** the original S1t didn't raise #4 as a finding. It cited the "no 500" sentence as fact, and noted only that wiki §5 is still Planned. The merge folded that note into Correctness's #4.

### Misses, classified

Each was missed in both runs.

| Finding | Class | Why |
|---|---|---|
| #3 | No rule | Neither wording names a schema's `.describe()` text. `code-comments.md`'s list is "a comment, module header, test title, directive or `AGENTS.md` line". The old run found it anyway. The Code Reviewer missed it too |
| #11 | Salience | The rule was loaded and the file read whole in both runs. The comment reads as ambiguous rather than false, which may be why the Code Reviewer and both replays passed it |
| `parseField` header | Salience | The old wording missed it too. The Code Reviewer catches it, since Batch 4 edited the line, so leave it to that check |
| #4 | Outside the lens in practice | Seeing it takes a correctness trace: a gzip body that won't decompress still answers 500. Correctness found it. Leave it |
| #6 | Salience | Both runs read the header, and the old run found it. Checking it takes a count over the snapshots: 84 5xx outcomes before Batch 4, none after |
| #13 | Salience | `auditor.md`'s "beyond the scope" line was loaded, but neither run opened the file. The old wording missed it too, and Duplication found it |

### New findings

**True and in the lens, which the original audit missed:**
- `server/src/lib/mcpTools.ts:66-67`, in `list_workflows`, says "Whatever is named is forwarded", but `urlPart` refuses `.` and `..` before any request is made. That's a claim that one path in the code breaks: legitimate drift, minor. It came in one run of two; the rerun passed the same comment as matching.
- The test title at `server/tests/contracts/mcpTools.test.ts:319`, "an argument left out is not sent, and a null is", sits over an expectation that `create_item` sends `type: null` when `type` is left out. It has been false since M5's Batch 3: legitimate drift, minor. Only the S1t rerun found it.

**True, and already in the report:** `routes/items.ts:274` stores the raw `agentId` (the report's I4, from Correctness). Informational.

**Nits:** true, and misleading nobody, so Informational at most.
- `schemas/attachments.ts:20`, "The item is looked up first", is true for every body that reaches the field checks.
- `lib/requestBody.ts:3-5` and `index.ts:53-58` give "400 … and 413" after a true "the parser's own status", and the parser also passes a 415. The Code Reviewer filed the same point as a Consider.
- The `api*.test.ts` and `mcpStdio.test.ts` headers say the snapshots were "taken before" a move, and they have been re-recorded since. The report's I7 judged the same wording. It was Watch List in one run and Fix Now in the other.
- The `OQn` legends in `itemTypeCases.ts` and `projectWriteCases.ts` describe a naming convention no case uses now. Unlike `CF7`'s, they state no outcome.
- `itemWriteCases.ts:190` has the section label "(OQ1)".

**Ones the merge would reject:** none was false, and none was a convention complaint about a true comment. Two nits came tiered Fix Now: `requestBody.ts`, and the headers in the rerun.

**Replay noise, about a copied-in file:**
- `server/AGENTS.md:12-13` says a route returns the updated record "except a delete (204) and a batch reorder". Three runs of four raised it, and **it holds against today's tree:** comment create (`routes/items.ts:336`), label assign (`routes/labels.ts:77`) and the two notification reads (`routes/notifications.ts:21` and `:28`) return `{ success: true }`.
- `server/AGENTS.md`'s route table calls labels and attachments "CRUD", though neither has an update route. That's also true today, and a nit.
- Root `AGENTS.md` names E2E scripts that the old `package.json` lacks. Today's has them, so this one is noise only.

### What the line-by-line read turns up

This is measure 4, the one Nathan's ruling turns on.
- **Reading each changed comment against the code beside it** produced, over four runs, one legitimate find (`list_workflows`, in one run of two) and two nits (`attachments.ts:20` and `requestBody.ts`).
- **The known answers in that category** are #11, the `parseField` header and #4: comments Batch 4 wrote. Every replay run missed all three. The old wording found #11, and #4 as a note.
- **The checks beyond it carried the replay.** Those are comments the range made false without touching them: #10, #5, #7 and #8 came in every run that could find them, and the new test title in the S1t rerun.
- **From this replay alone, the ruling's middle case holds:** a few rare legitimate finds. The one find was in its writing commit's diff. The ruling also waits on the next real audits.
- **The read's own tokens can't be split out,** since the agent reads each file once for every check.

### The split with the Code Reviewer

This is measure 5.
- **Of the 7 true findings the replays made,** 5 were in the writing diff or the Code Reviewer caught them: #7, #8, #10, #16 and `list_workflows`. 2 were beyond the diff: #5 and the test title.
- **Of the 11 known answers,** the Code Reviewer caught 5 and the replays 5, with 4 in common (#7, #8, #10, #16). Only drift found #5. Only the Code Reviewer found the `parseField` header. Neither found #3, #4, #6, #11 or #13.

### Reach

| | S1 replay | S1 rerun | S1t replay | S1t rerun |
|---|---|---|---|---|
| `auditor.md`, first | yes | yes | yes | yes |
| `code-comments.md`, whole, so "A comment is true about the code" reached | yes | yes | yes | yes |
| `server/AGENTS.md` | read it itself | read it itself | read it itself | read it itself |
| `server/src/db/AGENTS.md`, by hook | yes | yes | no file there opened | no file there opened |
| `routes-and-errors.md` | yes | yes | yes | yes |
| `database.md` and `code-readability.md` | yes | no | no: it searched the guides for `Audit (drift)` | no |
| `testing-strategy.md` | not needed | not needed | no | no |
| `audit-workflow.md` | no | no | yes | no |
| its own definition, a second time | yes | yes | yes | yes |

- **Every run read `server/AGENTS.md` itself before opening a server file,** so the hook never delivered it. It still reached all four.
- **They acted only on `Audit (drift):` lines.** The one domain-guide finding (#16) cites `routes-and-errors.md`'s shared-message rule. No finding came from a Write or Review line, and provenance tags went to the notes, as "Not yours" says.
- **`testing-strategy.md` carries no `Audit` label of any kind,** so a pass that works from its labelled lines never opens it. Both S1t runs still reported no test-layer drift.
- **The original runs opened no guide:** only `auditor.md`, and root `AGENTS.md` in part.

### Cost

| Run | Peak context | Tokens processed | Instructions: characters, and share of what entered context |
|---|---|---|---|
| S1, original | 130k | 2.26M | 47k, 10.4% |
| S1 replay | 149k | 2.55M | 110k, 20.4% |
| S1 rerun | 140k | 2.46M | 99k, 19.1% |
| S1t, original | 184k | 4.10M | 38k, 5.8% |
| S1t replay | 200k | 4.59M | 142k, 18.6% |
| S1t rerun | 166k | 3.09M | 88k, 14.5% |

- **"Tokens processed"** counts cache reads, which are most of it. Peak context is the plan's 150–300k-an-instance measure.
- **"Instructions"** are the persona, the guides, the area files, root `AGENTS.md` and the definition read again, counted across what tool results and attachments brought in.
- **Today's wording brings in two to four times the instruction text,** for 7–15% more peak context in S1. Root `AGENTS.md` shrank from 27k characters to 15k, and the guides and area files more than make up the difference.

### Baseline from history

- **38 drift runs are on disk,** from 2026-09-11 to 11-24. `auditor.md` loaded in all 38, `code-comments.md` in 14, `documentation-standards.md` in 13, `testing-strategy.md` in 11, `react-patterns.md` and `tailwind-best-practices.md` in 8 each (H18's misapplication came through the second), and `drizzle-sqlite-patterns.md` in 7.
- **The 18 runs since 2026-11-07** opened `code-comments.md` once and `testing-strategy.md` twice. The 11-22 audit's S1 and S1t opened no guide, and still found 8 of these 11.

### Diagnosis

- **The list the drift lens turns on has moved.** On 11-22 the "ways a comment goes wrong" list sat in the definition, in the system prompt, under the lens. P2 moved it into `code-comments.md`. There it's 1.7k of 11.8k characters, and the rest is writer rules the audit is told not to apply.
- **Reach isn't the problem:** every replay run read the list. Recall fell from 8 to 4 or 5 of 11, and the misses are comments in files the agent read whole. That's salience.
- **What competes with it:** the rest of `code-comments.md`; three domain guides read whole, as `auditor.md` says, for three `Audit (drift):` lines between them; `server/AGENTS.md`; and the definition read a second time.
- **The limits hold.** This is one input and two runs an instance, and the old wording's 8 is from one run an instance, so chance may account for part of the gap.

## Proposed changes, for Nathan

Each waits for Nathan's approval.

1. **Salience: give drift the list without the rest of the guide.** The definition names `code-comments.md`'s "A comment is true about the code" and says to read that section only. The rule keeps its one home (documentation standards, "Each rule is stated once"). If recall doesn't recover in the next audit, the fallback is the 11-22 placement: the list in the definition, as an exception to the one-home rule.
2. **No rule: name contract descriptions.** Add "a contract description (a schema's `.describe()` text)" to the opening list of `code-comments.md`'s "A comment is true about the code". It's one line, and it reaches the writer, the Code Reviewer and drift. The Code Reviewer missed #3 too.
3. **Routing: the test-layer check.** Either label `testing-strategy.md`'s layer rule `Audit (drift):`, or cut the layer clause from the definition's "Tests" bullet. Labelling is the better of the two: the check is the definition's own, and neither S1t run opened the guide.
4. **Cut: the second read of its own definition,** which all four runs made. `auditor.md`'s "which your agent file names" is the likely prompt; reword it so a pass doesn't open its own file. The four passes share that line, so it fits their evaluations too.
5. **Hold the line-by-line read,** per Nathan's ruling. This replay is the middle case. For each drift finding in the next real audits, record whether the changed-comment read produced it.
6. **A fix for today's tree, outside the score:** `server/AGENTS.md`'s route-return bullet should name comment create, label assignment and notification reads among its exceptions, and its route table should drop "CRUD" for labels and attachments. The Architect drafts it on Nathan's go.

**Nathan's rulings (2026-11-25): all six approved.** For 1, a small guide of its own rather than a read of one section, since several readers point to it. The Architect applied them the same day:
1. **The rule moved to `.claude/guides/comment-truth.md`.** `code-comments.md` keeps a pointer section. The drift pass reads the new guide whole, and is told it doesn't need `code-comments.md`. Its "Not yours" no longer points at that guide's checker table. The Code Reviewer reads both guides, and the Coder and the QA Engineer point to the new one.
2. **The rule names contract descriptions** in its opening sentence and in its Write and Review lines, and the drift and Code Reviewer definitions name them too.
3. **`testing-strategy.md`'s "Which layer a test belongs in" has an `Audit (drift):` line,** and the drift definition's Tests bullet points to it.
4. **`auditor.md`:** "Your lens is in the instructions you started with, so there's no need to open your own agent file". It also says a pass needn't read the docs and comment conventions, since only `comment-truth.md` is an audit's.
5. **Held, as ruled.** After the next real audit, the Architect scores each drift finding from the audit's report and its transcripts: did the changed-comment read produce it, and is it legitimate drift or a nit? The orchestrator doesn't read this plan, so the scoring falls to the Architect.
6. **`server/AGENTS.md`:**
   - its route-return bullet names the four exceptions;
   - its route table lists what labels and attachments offer, in place of "CRUD";
   - whether those four routes should return the record instead is in the rework plan's Triage, leaning to defer to API Request Hardening.

`documentation-standards.md`'s "Domain guides" names the three guides that carry labels outside the area routing.

**A question for the other passes' evaluations:** `auditor.md` tells each pass to read every domain guide whole. Drift needs three labelled lines from them, and one run searched for its label instead. Whether a pass should read only its own labelled lines is a question for all four.

## Measures recorded, for the next evaluation

- **Guides and area files opened:** the reach table above.
- **Recall per instance:** S1 4 → 2 and 1 of 5; S1t 4 (and #4 as a note) → 3 and 3 of 6.
- **The line-by-line read:** 1 legitimate find, 2 nits.
- **New findings:** 2 true, 5 nits, none rejected, and 3 replay noise, 2 of which hold today.
- **The share the writing diff showed:** 5 of 7 true findings.
- **Tokens and the instructions' share:** the cost table above.
