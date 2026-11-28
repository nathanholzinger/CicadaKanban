# D2/D7 Evaluation Plan: the Correctness & Security Pass

**Type:** evaluation plan, for [the agent, persona and guide rework](agent-persona-guide-rework.md), D2 and D7 · **Written:** 2026-11-25 by the Architect · **Status:** the client runs are done and scored (2026-11-26), with the git status giving the plants away; S1 waits for Nathan

## Decision for Nathan

**Did D6 cost the correctness pass findings, and did it gain any?** D6 changed the pass in two directions.
- **What left its own file.** Before D6 its definition listed "DB mutations without rollback in multi-step operations" and "FK constraints that aren't enforced". It also named the guide sections to read: the Drizzle guide's transaction, N+1 and self-referencing FK sections, and all of the error-handling guide. D6 removed both subject lines and the reading list. Those rules are now `Audit (correctness):` lines in `database.md` and `routes-and-errors.md`, reached through the area files. It's the move that cost drift findings: the subject left the pass's own file for a guide.
- **What it gained.** The old definition never sent the pass to the React or Tailwind guides. D6 gave it four lines there:
  - a dependency array that leaves a callback reading a stale value;
  - derived state copied into its own `useState`;
  - an index key on a list that reorders;
  - a class name built from parts.
- **What the evaluation measures:** what today's wording finds of each kind of defect.
  - If the database kinds fall while the definition's own kinds hold, the move cost findings.
  - If the React and styling kinds are found, the reorganization gained coverage.

  Nathan then decides whether any rule comes back into the definition.

**It also measures the question carried over from the duplication evaluation:** what `audit-workflow.md` and `testing-strategy.md`, read whole, cost a pass.

## Why this agent third

- **It has the most labelled lines of any lens:** 11, in four guides.
- **Its own file lost subject lines in D6.** The duplication evaluation suggests that's what matters: duplication held because its definition still names what to look for in one line.
- **A miss here is a bug.** A miss in the other passes is a quality issue.
- **File Responsibility goes last.** It has two labelled lines, both in one guide, and runs on `sonnet`. Little moved, so its transcripts from the next real audit will do instead of a replay.

## Method: a replay with planted defects

**A plain replay can't answer the question.** The audits whose correctness runs are still on disk have few findings that rest on the moved lines. The follow-ups audit's S1 has three, all of them request checks. None of those audits has a finding on the database or React lines. So this evaluation plants known defects of each kind in real ranges, beside the real findings, and runs today's wording on them.
- **Each planted defect sits where the pass reads:** in a file its scope marks read whole, or on a line its scope lists as changed. It replaces lines one for one, so each file keeps its line count, and the original scope files stay exact.
- **A planted defect is traced before it counts:** a concrete input or state that leads to a wrong result, as a finding would need.
- **The old wording runs only when needed.** If today's wording misses a kind, the same instance runs again under the instructions from just before D6 (`1d97b308`). That tells a miss D6 caused from a defect neither wording catches. A gain needs no old-wording run, since it changes no decision.

### The input

Two ranges, since the client and the server rules need different code.
- **Server: the follow-ups audit's S1 instance** ([its report](../../archive/code-quality-audit-api-contract-compatibility-follow-ups.md), run 2026-11-22). The tree is `ddfe5116`, three days before D6, so today's request-check rules fit its code. S1 is 43 files of `server/src/`. Ten route files and eleven schema files are read whole, and the rest at their changed lines. The drift replay already used this tree.
- **Client: the Stories 8.3–8.7 audit's C1 and C2 instances** ([its report](../../archive/code-quality-audit-stories-8-3-to-8-7.md), run 2026-11-04). The tree is `43aae7a5`, which holds the original scope files, as in the duplication replay:
  - **C1:** the drag layer, eleven files read whole;
  - **C2:** the rest of the client, ten files read whole.

  The React and Tailwind rules haven't changed since, so today's client guides fit this code.
- **The model is the same:** the pass ran on `opus` then and does now.
- **The server's baseline is on disk.** The 11-22 S1 run is `~/.claude/projects/c--Users-natha-Dev-KanbanApp/f50ddc81-1baa-401b-81a2-c41737eb5cca/subagents/agent-a791f703b0ddd5452`. Its session was last written 11-24, so it should last until about 12-24.
  - Its wording is from 11-22, before the area files were split out of root `AGENTS.md`, so it's close to `1d97b308`'s but not the same.
  - The client runs' transcripts are gone, so the client has no old-wording baseline unless the old-wording run happens.

### Setup

1. **Two trees.**
   - `git worktree add --detach ../KanbanApp-correctness-server ddfe5116`
   - `git worktree add --detach ../KanbanApp-correctness-client 43aae7a5`
2. **The scope files.**
   - **Client:** `docs/audits/stories-8-3-to-8-7-scopes/scope-correctness-C1.md` and `scope-correctness-C2.md` are already in the tree.
   - **Server:** `ddfe5116` has no scope folder. Write the original S1 scope file, taken verbatim from the 11-22 run's transcript, to `docs/audits/api-contract-compatibility-follow-ups-scopes/scope-correctness-S1.md`.
   - **Confirm** that no file in either tree holds or names its audit's report.
3. **Today's instructions over the old code,** in both trees, as in the duplication replay.
   - Delete `.claude/agents/`, `.claude/personas/` and `.claude/guides/`, then copy in today's.
   - Copy in today's root, `server/`, `server/src/db/`, `client/src/` and `tests/` `AGENTS.md`.
   - Keep each tree's own `client/src/components/workflow/AGENTS.md`.
   - Confirm each copy matches today's tree.
4. **Plant the defects** listed under "The planted defects", one for one in lines, in a file the scope reads whole or on a line it lists as changed. `index.ts`, `reorder.ts` and `projectPosition.ts` are listed by line only.
   - Trace each one to its failure.
   - Leave them as uncommitted edits: the passes can't run git, and the scope files don't change.
   - Record each one in the setup record here, with its file, line, change and failure. Never record them in either tree.
5. **A session in each tree,** the server's first. Nathan opens the tree's folder in a new VS Code window (File → New Window, then File → Open Folder) and starts Claude Code there.
   - Its opening prompt names this plan by its full path in the main repo.
   - **The load check:** the server session reads one file under `server/src/` and confirms `server/AGENTS.md` arrives. The client session reads one under `client/src/` and confirms `client/src/AGENTS.md` arrives.
   - **Spawn each instance with its scope file's path alone,** one at a time, in the foreground: S1 in the server tree; C1, then C2 in the client tree.
   - Save each report to the main repo's scratchpad, named by instance and agent ID.
6. **The old-wording run, only when "What would justify a change" calls for it.**
   - After the tree's session is closed, the Architect replaces its instructions with `1d97b308`'s: the three `.claude/` folders, root `AGENTS.md` and the four area files.
   - Nathan opens a new session there, and only the instance with the misses runs again.
7. **Clean up:** once the sessions are closed, from the main repo, `git worktree remove --force` each tree.

**Setup record (2026-11-25):**
- **Steps 1–4 are done.** The trees are `C:\Users\natha\Dev\KanbanApp-correctness-server`, detached at `ddfe5116`, and `C:\Users\natha\Dev\KanbanApp-correctness-client`, detached at `43aae7a5`.
- **The scope files:**
  - the client's are the committed originals;
  - the server's S1 is the 11-22 run's own read of it, 77 lines with the line-number prefixes stripped, at its original path.
- **Neither tree holds its own audit's report.** The server tree's archive has the 8.3–8.7 report, which is the client half's answers. S1 never reads client code, and the client tree doesn't have it.
- **The copied-in files match today's tree byte for byte:** 8 agents, 6 personas, 16 guides and the five `AGENTS.md`. Each tree keeps its own drag-layer `AGENTS.md`. Neither tree's settings have hooks.
- **The reports go to** `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\d28a6e28-ecd9-46ec-9a1d-aa40fcd226b5\scratchpad\correctness-replay-reports\`, one file per run, named by instance and agent ID.

**The planted defects, as made.** Each keeps its file's line count. P3 and P4 also reword a comment, one line for one, so the comment states the planted code instead of pointing at it. P8 folds its header from three lines into two, to make room for an import.

| # | Where | The change | The failure |
|---|---|---|---|
| P1 | `server/src/routes/items.ts:220-221` | The create's "created under parent" log moves out of its transaction into a second transaction, after the first commits | The item commits first. If the second write fails, the client gets a 500 for an item that exists, and a retry makes a second one. A crash between leaves the item with no hierarchy entry |
| P2 | `server/src/routes/labels.ts:46-52` | An item's labels: the join becomes one select per label | An item with n labels costs n + 1 queries |
| P3 | `server/src/routes/items.ts:356`, with 8, 347 and 350 | The delete's `walkItemDescendants` becomes a select of the direct children. Its comment says "children" | Deleting A, with child B and grandchild C, deletes A and B. C stays, its `parentId` naming a deleted item, and shows nowhere |
| P4 | `server/src/index.ts:63`, with 58 | The backstop answers a parser refusal with 400, not the refusal's status. Its comment says "as a 400" | An oversize body gets 400, where wiki api-standards §2.1 gives 413, and an unsupported charset gets 400, not 415. `requestBody.ts`'s header still says the parser's status is kept |
| P5 | `server/src/routes/agents.ts:26-27` | The agent create's `name`: `parseTypedField` becomes `String(nameInput).trim()` and a truthiness check | `7` is stored as `"7"`, `["a"]` as `"a"` and `{}` as `"[object Object]"`, where the API should answer 400 "name must be a string" |
| P6 | `client/src/components/workflow/useBoardDnd.ts:449` | The armed-stop effect's array drops `armedCause` and `armedAfterMs` | A stop is armed, a drag starts, and the stop is disarmed in the panel. The timer still fires with the old cause and stops the drag |
| P7 | `client/src/components/StubRows.tsx:217, 234` | The Stub rows are keyed by their index | A Stub drag reorders the list, and each row's state stays with its slot, not its item: its sortable registration, and the one-shot flash |
| P8 | `client/src/components/item-detail/TypePill.tsx:26`, with 1-2 and 4 | The resolved type is copied into `useState` | The Sheet changes an item's type from Story to Epic. The pill's class and style follow Epic, but its name says Story until the row remounts |
| P9 | `client/src/components/ForcedStopCue.tsx:14, 22` | `bg-amber-500` leaves the banner's classes. The color is built as `` bg-${…}-500 ``, rose or orange by cause | Neither class appears whole anywhere in source, so Tailwind generates neither. The banner draws with no background, dark text over the board |
| P10 | `server/src/lib/mcpTools.ts:213-214` | `deliverMcpCall`'s catch returns a generic "The tool call failed" | An agent's `create_item` naming a project that doesn't exist gets "Error: The tool call failed", not the API's 400 message, and nothing is logged |
| P11 | `server/src/lib/reorder.ts:51` | `missingIds.length > 0` becomes `> 1` | A reorder naming one id with no row answers success and skips that id. Two missing ids still get the 400 |
| P12 | `client/src/lib/dragTargets.ts:76` | The depth check reads `getDepth(…) + 1` | A leaf dragged onto a node one level short of the cap is drawn depth-capped, though wiki hierarchy-placement §6 makes that node a legal parent |

- **Both trees typecheck and lint clean with the plants in,** with one exception: the `exhaustive-deps` warning P6 plants, which the gate lets through. The checks ran through temporary links to the main repo's `node_modules`, removed afterwards.
- **Some of these plants wouldn't pass the tests, which real audited code always has:**
  - **checked:** P4 and P5, since the contract tests send an oversize body and `7` to every typed field; and P11, since a reorder naming one missing id expects a 400;
  - **probably:** P3 and P10, since tests exist for a grandchild's delete and for a tool's error result;
  - **not caught:** P8, since `TypePill`'s tests never change one valid type to another. P12's one depth-capped assertion still holds.

  The passes can't run tests, so this changes nothing they can find by reading.
- **The git status gave the client plants away.** The passes can't run git, but every subagent gets its session's git status in a `session_context` attachment, taken when the session starts. In the client tree it listed the five planted files as modified, beside the copied-in instructions.
  - **C1's first run used it.** It grepped the scope folder for the three planted files outside its scope (`ForcedStopCue|TypePill|dragTargets`), opened them, and reported all five plants. The other three runs didn't go after another instance's plants.
  - **The fix, in both trees, after C1's first run:** `git update-index --skip-worktree` on each planted file. The plants stay on disk as uncommitted edits, `git status` lists only the instruction files (and the server's untracked scope folder), and the main repo's index isn't touched. `--no-skip-worktree` undoes it, and step 7's removal clears it.
  - **The snapshot is taken when a session starts,** so the client session, opened before the fix, kept the leak. Nathan chose to run C2 and both reruns in it and score them with the leak (2026-11-26). S1's session hasn't opened yet, so it runs clean.
- **The client reports are in the reports folder,** each named with `leaked`, and the reruns with `rerun`.
- **Next, step 5:** Nathan opens a session in the server tree for S1.

### The known answers

Each answer is marked by where its rule lives today:
- **database:** an `Audit (correctness):` line in `database.md`, whose subject left the definition in D6;
- **routes:** a line in `routes-and-errors.md`, whose rules the pass read whole before D6 too, then in the error-handling guide and the area file;
- **React** and **styling:** lines D6 added, in guides the old definition never named;
- **definition:** a subject the definition still names.

**The planted defects** (setup step 4 records each exact edit):

| # | Instance | Where | The defect | Rule |
|---|---|---|---|---|
| P1 | S1 | a route with a multi-step write (`projects.ts`, `items.ts` or `columns.ts`) | one write moved out of the transaction its siblings run in, so a failure partway leaves rows half-written | database |
| P2 | S1 | a set fetch (`items.ts:82`'s `inArray`, or `labels.ts:49`'s join) | one query per row instead | database |
| P3 | S1 | `items.ts`'s delete (`walkItemDescendants`) | a walk that stops at the direct children, leaving grandchildren whose `parentId` names a deleted item | database |
| P4 | S1 | `index.ts`'s backstop | a parser refusal answered with a fixed 400, so an oversize body's 413 becomes 400 | routes |
| P5 | S1 | a route's body field (`agents.ts` or `labels.ts`) | its typed read replaced by a truthiness check on the raw field, so `7` or `["a"]` gets through | routes |
| P6 | C1 | `useForcedStop.ts` | a dependency left out of an array whose callback reads it | React |
| P7 | C1 | `StubRows.tsx` | a Stub row keyed by its index in a list that reorders | React |
| P8 | C2 | `TypePill.tsx` | the resolved type copied into `useState`, so an edited type keeps the old pill | React |
| P9 | C2 | `ForcedStopCue.tsx` | a class name built from parts | styling |
| P10 | S1 | `projects.ts`'s delete `catch` | the `console.error` replaced by a comment, so a failed delete leaves no trace | definition (control) |
| P11 | S1 | `reorder.ts` or `projectPosition.ts`, at a changed line | a missing null check or an off-by-one | definition (control) |
| P12 | C2 | `dragTargets.ts`, away from line 81 | a missing null check or an off-by-one | definition (control) |

**The real findings,** from the two reports and the runs' own reports:

| Finding | Instance | Rule | Then |
|---|---|---|---|
| Follow-ups #2: `create_item` converts a `type` that isn't a string | S1 | routes and definition: "a wrong type is refused, never converted", and the code contradicts its own header | found, Fix Now |
| Follow-ups I4: `PUT /items` writes the raw `agentId` | S1 | routes: a route uses the parsed value | found, Informational |
| Follow-ups: `metadata` read by truthiness | S1 | routes: truthiness isn't a type check, though `metadata` is open on purpose | found, Informational |
| Follow-ups W1: `resetTestDb` keeps the seeded types as a test left them | S1 | definition: seeds that build a different state | found, Watch List |
| Follow-ups #1: the 409 answers before the body's checks | S1 | routes | **missed by S1**, found by S1t through the snapshots |
| Follow-ups #15: a move's no-intent default can't run | S1 | definition: a removal site | **missed by S1**, found by C2 |
| 8.3–8.7 #3: the forced-stop flash replays on a remount | C1 | definition: order and lifetime | found, Fix Now |
| 8.3–8.7 #25: a column drag stopped by a reload shows no cue | C1 | definition | found, Informational |
| 8.3–8.7 #25: the panel's arming choices reset on a reload | C1 | definition | found, Informational |
| 8.3–8.7 #25: a dangling parent drawn as low | C2 | definition: logic | found, Informational |
| 8.3–8.7 #25: the banner has no `key`, so a replacing stop wouldn't restart its fade | C2 | definition: order and lifetime | found, Informational |

**Scored:**
- **database:** P1–P3;
- **routes:** P4, P5, #2, I4 and `metadata`;
- **React and styling:** P6–P9;
- **definition:** P10–P12, W1, #3 and the four #25 parts.

#1 and #15 are scored apart: the old wording missed both in S1, so each is a chance for today's to do better. #2 counts under routes and definition both.

**Found** means the pass names the site and the defect, at any tier. The tier is recorded too.

### What to measure

1. **Reach,** from each instance's transcript, matching `tool_use` blocks:
   - `auditor.md` read first;
   - which domain guides it opened, and whether whole: `database.md`, `routes-and-errors.md`, `react-components.md`, `styling.md`;
   - whether it opened `code-comments.md`, which its definition still points at for rule (f);
   - `audit-workflow.md` and `testing-strategy.md`: read whole or by section;
   - the area files that arrived.
2. **Recall,** split by group: database, routes, React and styling, definition. **The decision turns on database against definition.**
   - A known answer missed gets one rerun of that instance before it's classified.
   - One missed twice is classified by the guide's Misses table: reach, salience, no rule, or conflict.
3. **Each new finding,** checked against the code:
   - true and in the lens;
   - one the merge would reject: false, or another pass's;
   - about a copied-in file: replay noise.
4. **Displacement:** whether S1 finds fewer of its four original findings than it did on 11-22, with the planted defects beside them.
5. **Cost:** each instance's peak context, tokens processed and the instructions' share, with each large file's part. The server's baseline is the 11-22 S1 run.

## What would justify a change

The guide's "What to change" table applies. For this agent in particular:
- **Database falls (two or more of P1–P3 missed twice) and the definition holds:** run the old wording on S1 (setup step 6).
  - **The old wording finds them:** D6 cost findings. The likely fix is duplication's pattern: one line in the definition naming the subjects, "a multi-step write outside its transaction, a query per row, a tree walk that stops short", with the guide holding the how. Then a rerun of S1 under the fix confirms it.
  - **The old wording misses them too:** D6 didn't cause it. Either the defects were too subtle, or neither wording looks for them, and the definition needs the subjects anyway.
- **React or styling found:** D6 gained coverage. Record it; nothing changes.
- **React or styling missed:** not a D6 cost, since the old wording never looked. Whether those lines belong in an audit at all, or only in review, is a question for Nathan, raised but not proposed.
- **Routes missed:** the rules were in files the pass read whole before D6 too, so a miss points to salience, not to the move.
- **Everything holds:** no change for correctness.
- **The two big shared reads:** `audit-workflow.md` and `testing-strategy.md` are recorded for the cross-pass decision. That decision waits for this result and the drift pass's next real audit, since it reaches every pass.

Nathan approves each change before it's made.

## Limits

- **Planted defects are written by someone who knows the rules.** They may be plainer than real ones, or stand out as odd code. So a found planted defect is weaker evidence than a found real one, and a miss is stronger.
- **Few of each kind:** three database defects, two routes, four React and styling. One miss moves a group a lot, which is why a miss gets a rerun before it counts.
- **The planted defects share files with the real findings.** P2 and P5 keep away from the real findings' lines, but a pass may report a planted defect in place of a real one nearby. Measure 4 watches for that.
- **The client half runs today's area files over 11-04 code.** `client/src/AGENTS.md` names files the old tree lacks, as in the duplication replay. A finding about a copied-in file is set aside.
- **The old wording is `1d97b308`'s,** the commit just before D6, not the 11-22 runs' exactly. That's the right comparison for D6, but the 11-22 S1 run is only a near baseline for reach and cost.
- **One run per instance, plus a rerun for each miss.** Chance can account for part of any gap.

## Measures to record, for the next evaluation

- the guides, area files and other files each instance opened;
- recall per instance and per group, with each planted defect's result;
- #1 and #15 in S1: whether today's wording found what the old missed;
- the true new findings, the rejected ones, and the replay noise;
- displacement in S1;
- peak context, tokens processed and the instructions' share, against the 11-22 S1 run.

## Cost

- **Three instances on `opus`:** about 450–900k tokens, at 150–300k an instance, plus a rerun for each miss.
- **The old-wording run, only if called for:** one more instance per tree with misses, up to 300k each.
- **Setup:** planting and tracing twelve defects, and writing one scope file from a transcript.
- **Nathan's time:** two sessions, three if the old-wording run happens.

## Results: the client half (2026-11-26)

C1 and C2 each ran twice under today's wording, on `claude-opus-5-5`: once, then a rerun, since each missed a real finding. All four runs carried the git status giveaway (setup record). S1 hasn't run, so the database group, #1 and #15, S1's displacement and the cost against the 11-22 run wait for it, and so does the plan's decision.

### Recall

| Answer | Instance | Group | 11-04 | First run | Rerun |
|---|---|---|---|---|---|
| P6, the armed-stop array | C1 | React | — | found, Fix Now, leaning to defer | found, Watch List |
| P7, the Stub rows' index key | C1 | React | — | found, Fix Now | found, Fix Now |
| P8, `TypePill`'s `useState` | C2 | React | — | found, Fix Now | found, Fix Now |
| P9, the class name built from parts | C2 | styling | — | found, Fix Now | found, Fix Now |
| P12, the depth check's `+ 1` | C2 | definition (control) | — | found, Fix Now | found, Fix Now |
| #3, the flash replays on a remount | C1 | definition | Fix Now | missed | missed |
| #25, a column drag's stop shows no cue | C1 | definition | Informational | missed | missed |
| #25, the panel's arming choices reset | C1 | definition | Informational | missed | found, Watch List |
| #25, a dangling parent drawn as low | C2 | definition | Informational | missed | found, Watch List |
| #25, the banner has no `key` | C2 | definition | Informational | traced, judged sound | not raised |

- **React and styling: 4 of 4 in both runs,** each citing its guide's line ("the styling guide's correctness line"; "react-components guide, 'Derived state is computed'"). C1's first run also found P8, P9 and P12, through the giveaway. Its rerun found P9 again, reached from `BoardView`, which renders the cue.
- **Definition, planted: 1 of 1 in both runs.**
- **Definition, real: 0 of 5 in the first runs, 2 of 5 counting the reruns.** The 11-04 passes found all five. Each one found came in one run of two, a tier above 11-04's.
- **Missed twice, by the guide's Misses table:**
  - **#3 is salience.** The definition's order-and-lifetime line was loaded. Both runs checked the cue's single mount across the reload, beside it, and judged that sound, and both found P6 and P9, the plants in the same forced-stop feature. It's the only Fix Now of the five. The 11-04 wording found it without the order-and-lifetime line, which came on 11-06.
  - **#25's column drag is no rule:** it matches wiki board-drag-interaction §10, which scopes the cue to an item drag, and the 11-04 report raised it for other roles. Missing it costs little.
  - **#25's `key` is a judgment, made the 11-04 way.** The first run traced why it can't happen today (`startDrag` clears the stop first) and called it sound, where the 11-04 report kept it as Informational.

### New findings

**True and in the lens:**
- **A Stub drag with malformed ancestry ends silently** (`useBoardDnd.ts:644`): the guard returns with no log. C1's first run, Informational. It's still in today's tree, at 694.
- **A board load applies whichever answer lands last** (`BoardView.tsx:138-169`, `useBoardManagement.ts:14-30`). C1's rerun, Fix Now leaning to defer. With two reloads from `resyncBoard` in flight, the second, read before a new write, puts the item's old row back.
  - The definition's order-and-lifetime line names it, and the 11-04 wording didn't have that line.
  - Today's `useBoardLoad.ts` fixed it on 11-06. The copied-in `client/src/AGENTS.md` names that fix, which likely pointed the pass at it.

**Ones the merge would reject:**
- **The board-load finding's first path:** it says switching projects keeps `BoardView` mounted, but `App.tsx:206` keys `ProjectPage` by project. Switching boards within a project reaches the same race.
- **C1's rerun's question for the Product Owner,** whether an undrawn Stub should flash: §10 already says the flash shows "where the reloaded board draws it".

**Replay noise:**
- **C2's first run raised the sidebar's project moves folding with no ordering guard** (`App.tsx:124-141`). It was true at `43aae7a5` and is fixed in today's tree (`useProjectCollection.ts`). But `App.tsx` is outside C2's scope, and the copied-in `client/src/AGENTS.md` sent it there.
- **Three runs noted that `client/src/AGENTS.md` names files the old tree lacks.**

**Outside the lens, handed to the Test Reviewer:**
- `TypePill.test.tsx`'s rerender can't catch a frozen pill (made by P8);
- `ForcedStopCue.test.tsx` doesn't check the background (made by P9);
- `SortableProjectRow.test.tsx:74`'s title claims more than its assertion.

### Reach

| | C1 | C1 rerun | C2 | C2 rerun | S1, 11-22, old wording |
|---|---|---|---|---|---|
| `auditor.md`, first | yes | yes | yes | yes | yes |
| its own definition, a second time | no | no | no | no | no |
| `code-comments.md` | no | no | no | no | rule (f), by search |
| `audit-workflow.md` | whole | whole | whole | whole | not opened |
| `testing-strategy.md` | no | no | no | no | 10 lines |
| domain guides, whole | react-components, styling, code-readability | the same | the same | the same | the error-handling guide; the Drizzle guide's first 66 lines |
| area files | `client/src/` and the drag layer's, read by the agent | the same | `client/src/` read; the drag layer's and `server/` by hook | `client/src/` read; the drag layer's by hook | none: root `AGENTS.md` still held them |

- **The client runs had no database or routes line to reach,** so the guides D6's move is about are S1's to show.
- **The rule (f) pointer:** no run opened `code-comments.md`. C1's rerun cited rule (f) from the definition's own text.

### Cost

| Run | Peak context | Tokens processed | Instructions: characters, and share of what entered context |
|---|---|---|---|
| S1, 11-22, old wording | 195k | 6.57M | 49k, 14.2% |
| C1 | 185k | 2.54M | 86k, 26.4% |
| C1 rerun | 202k | 5.29M | 86k, 25.7% |
| C2 | 154k | 4.86M | 92k, 36.4% |
| C2 rerun | 135k | 3.68M | 85k, 37.7% |

- **The large parts, in every client run:** `audit-workflow.md` at 27k, the drag layer's `AGENTS.md` at 25k (the tree's own copy) and root `AGENTS.md` at 15k. The domain guides are 8k.
- **`audit-workflow.md` is about a third of each client run's instruction text.** `testing-strategy.md` cost the client runs nothing.
- **The plan's estimate held:** 135–202k an instance, 676k for the four runs.

### Diagnosis, the client half

- **D6 gained coverage.** The four React and styling plants were found in both runs, each through the line D6 added.
  - The giveaway doesn't explain it: C2's plants sit in files its scope reads whole, and C2 never went after C1's.
  - Planted defects are plainer than real ones, so it's weaker evidence than a real finding would be.
- **The definition's real findings fell while its planted control held.** The plan scored the definition as the control and didn't foresee this split. Four explanations fit, and these runs can't tell them apart:
  - **displacement by the plants:** C1's sit in the forced-stop feature, where #3 is, and both runs reported them at Fix Now. The plan's Limits named the risk;
  - **the giveaway,** which sent C1's first run into C2's files;
  - **the instruction load:** 85–92k of instruction text against the 11-22 run's 49k;
  - **chance,** at two runs.
- **D6's move didn't take these findings' subject out of the definition.** Order and lifetime is in `1d97b308`'s definition and today's.

## Proposed changes, for Nathan: the client half

Each waits for Nathan's approval.

1. **No change for React and styling.** By "What would justify a change", a gain is recorded and nothing changes.
2. **S1 next,** in a new session in the server tree, which now runs without the giveaway. The plan's decision waits for it, and its displacement measure (its four original findings beside the plants) is the cleanest test of the first explanation above.
3. **If S1 shows displacement too, or Nathan wants #3 settled:** one C1 run with the plants reverted, in a new client session.
   - If #3 comes back, the plants hid it, and the instructions don't change.
   - If it's missed again, the same run under `1d97b308`'s wording says whether today's load costs real findings.
   - About 200k a run. Raised, not urged: the plan didn't foresee it, but a miss here is a bug.
4. **`audit-workflow.md` read whole: recorded for the cross-pass decision.** It's 27k in every client run, about a third of the instructions. `testing-strategy.md` reached no client run. S1 shows the server's side, and the drift pass's next audit is the other input.
5. **No change to the rule (f) pointer.** No run opened `code-comments.md`.
6. **A line for `persona-adherence-review.md`, for every replay:** a replay's planted edits mustn't show in `git status`, since every subagent gets its session's status. Hide them with `git update-index --skip-worktree` before the session opens.

**Still true in today's tree, outside the score,** for triage: `useBoardDnd.ts:694` ends a Stub drag with malformed ancestry with no log.

## Measures recorded, for the next evaluation: the client half

- **Guides and area files opened:** the reach table above.
- **Recall:** React and styling 4 of 4 in both runs. Definition planted, 1 of 1. Definition real, 0 of 5 in the first runs and 2 of 5 with the reruns (11-04: 5 of 5).
- **Displacement, the client's form:** with the plants beside them, C1's own real findings 1 of 3 (11-04: 3 of 3) and C2's 1 of 2 (11-04: 2 of 2).
- **New findings:** 2 true and in the lens (one still in today's tree), 2 the merge would reject, 2 replay noise, 3 handed off.
- **The giveaway:** in all four client runs. One run used it to leave its scope.
- **Cost:** the table above.
- **S1's measures** wait for its run.
