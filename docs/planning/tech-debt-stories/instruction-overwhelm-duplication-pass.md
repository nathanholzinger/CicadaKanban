# D2/D7 Evaluation Plan: the Duplication & Abstraction Pass

**Type:** evaluation plan, for [the agent, persona and guide rework](agent-persona-guide-rework.md), D2 and D7 · **Written:** 2026-11-25 by the Architect · **Status:** run 2026-11-25; results and proposals below, waiting for Nathan

## Decision for Nathan

**Did moving the duplication pass's checklist into the domain guides cost it findings?**
- **What moved.** Until 2026-11-24 its own file listed what it looks for: repeated class strings, repeated JSX structure and repeated query patterns. It named the one section of each guide to read. D6 moved those rules into the domain guides as `Audit (duplication):` lines. Its file now says only "each domain's own duplication rules are in its guide", and `auditor.md` has it read every guide its scope's areas name, whole.
- **Why it matters.** It's the change the [drift replay](instruction-overwhelm-drift-pass.md) blamed for drift's recall falling from 8 of 11 known findings to 4 or 5: the list left the agent's own file for a guide full of rules it doesn't act on.
- **What the evaluation measures:**
  - what the pass finds under today's wording, against what it found under the old;
  - whether the findings that rest on the moved rules fall more than the ones that rest on rules still in its file.

  Nathan then decides whether its rules need to come closer to it.

**It also answers a question the drift replay left for all four passes:** should a pass read only the lines labelled with its lens, instead of every guide whole? Duplication uses six labelled lines across four guides, the widest spread of any lens.

## Why this agent second

- **It went through the same move as drift**, and `comment-truth.md` fixed it for drift alone.
- **It has the right kind of known answers.** Most of the input audit's duplication findings rest on the moved rules: inline shapes repeated across files, an object shape passed in several calls, repeated JSX, and repeated query and existence checks.
- **Correctness & Security** kept most of its rules in its own file, and its findings are more often deferred under the new triage. (Corrected later: D6 did move two of its subject lines, transactions and foreign keys, into `database.md`. See [its evaluation](instruction-overwhelm-correctness-pass.md).) **File Responsibility** has two labelled lines and few findings, so it goes last.

## Method: a replay

The same method as the drift replay: today's wording runs on a past input whose answers are known.

### The input

- **The audit:** [Epic 3.5 Stories 8.3 to 8.7](../../archive/code-quality-audit-stories-8-3-to-8-7.md), run 2026-11-04.
- **Its range:** `epic-3-5-story-8-1-audited..f920eb7`. That's mostly the drag layer, the sidebar drag and the drag tuning panel, plus small server and tooling changes.
- **Its split:** a config with three duplication instances:
  - **client-src:** the drag layer and the rest of the client's source;
  - **client-tests:** their tests;
  - **rest:** server, server tests, E2E and tooling.

**Replay all three.** The input has one strong point: commit `43aae7a5` holds the original scope files and the config, and its code is identical to `f920eb7`. So the replay gets byte for byte what the 11-04 passes got.

**The model is the same:** the agent ran on `opus` then and does now.

### Setup

1. **A replay tree** at the commit that holds the scope files: `git worktree add --detach ../KanbanApp-duplication-replay 43aae7a5`.
   - Its `docs/audits/` holds the scope files and a test reconciliation report, which the original passes also had.
   - The audit's own report came later, so a search can't find the answers.
2. **The scope files are already there:** `docs/audits/stories-8-3-to-8-7-scopes/scope-duplication-client-src.md`, `scope-duplication-client-tests.md` and `scope-duplication-rest.md`. There's nothing to rebuild.
3. **Today's instructions over the old code.**
   - Delete the replay tree's `.claude/agents/`, `.claude/personas/` and `.claude/guides/`, then copy in today's. No guide that D6 renamed or cut is left to be found by a search.
   - Copy in today's root `AGENTS.md`, `server/AGENTS.md`, `server/src/db/AGENTS.md`, `client/src/AGENTS.md` and `tests/AGENTS.md`. The area files carry the routing to the domain guides.
   - Keep the tree's own `client/src/components/workflow/AGENTS.md`. It holds facts about the drag code as it stood then.
   - Confirm each copy matches today's tree.
4. **A session in the replay tree.** Nathan opens `C:\Users\natha\Dev\KanbanApp-duplication-replay` in a new VS Code window (File → New Window, then File → Open Folder) and starts Claude Code there.
   - Its opening prompt names this plan by its full path in the main repo.
   - **The load check:** the session reads one file under `client/src/`, and confirms that `client/src/AGENTS.md` arrives.
5. **Spawn each instance from that session.**
   - The prompt is the scope file's path alone.
   - Run them one at a time, in the foreground.
   - Save each report to the main repo's scratchpad, not the replay session's, with its agent ID.
6. **Clean up:** after the session is closed, from the main repo, `git worktree remove --force ../KanbanApp-duplication-replay`.

**Setup record (2026-11-25):**
- **Steps 1–3 are done.** The tree is at `C:\Users\natha\Dev\KanbanApp-duplication-replay`, detached at `43aae7a5`. Its code outside `docs/` and `.claude/` is identical to `f920eb7`.
- **The three scope files are there,** in `docs/audits/stories-8-3-to-8-7-scopes/`. No file in the tree holds the audit's report or names it.
- **The copied-in files match today's tree byte for byte,** the uncommitted Batch 15 edits included: 8 agents, 6 personas, 16 guides, and the root, `server/`, `server/src/db/`, `client/src/` and `tests/` `AGENTS.md`. Before the copy the tree had only the root and drag-layer `AGENTS.md`. The drag-layer file is still the one from `43aae7a5`.
- **Every path the duplication agent, `auditor.md` and `audit-workflow.md` name resolves in the tree.**
- **The settings carry no hooks,** in either tree. Area `AGENTS.md` files load through the harness itself, as in the drift replay. Step 4's load check confirms it.
- **The reports go to** `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\d28a6e28-ecd9-46ec-9a1d-aa40fcd226b5\scratchpad\duplication-replay-reports\`, one file per run, named by instance and agent ID.
- **The 11-04 runs' transcripts aren't on disk.** No transcript in any project folder holds a prompt that names the 8.3–8.7 scope folder. The substitute baseline is in "What to measure", item 6.
- **Steps 4–5 are done.** The load check passed: reading `client/src/main.tsx` brought `client/src/AGENTS.md` in as hook context. The three instances ran one at a time, on `claude-opus-5-5`, each prompted with its scope file's path alone. The reports are in the folder above: `client-src-a6249996ab9b1f87d.md`, `client-tests-a026b55c9f8660d7f.md` and `rest-a5b55bfea60473e64.md`. The transcripts are under `~/.claude/projects/c--Users-natha-Dev-KanbanApp-duplication-replay/81b577b8-647c-4ecd-880d-23a03e4c88d5/subagents/`.
- **Step 6 is done (2026-11-25).** The worktree was removed once the replay session closed. Nothing in it but the copied instructions had changed. The reports and the replay's transcripts are kept where this record names them.

### The known answers

Each finding below is marked by where its rule lives today:
- **guide:** a domain guide's `Audit (duplication):` line, the rules D6 moved;
- **definition:** the pass's own file, for near-duplicate business logic and repeated test setup.

Line numbers are as of `f920eb7`. All are Watch List unless marked.

**client-src**

| Finding | Where | Rule |
|---|---|---|
| #13, the carried project's subtree worked out twice | `useProjectDragReorder.ts:44-55`, `:86-90` | definition |
| #14, the three tier property names typed out at four sites (also client-tests) | `dragChrome.tsx:58-63`, `BoardView.tsx:261-266`, `useProjectDragReorder.ts:49-53` | guide: code-readability, an inline shape in more than one file |
| #15, the stop causes repeat the `StopCause` union by hand | `DragTuningPanel.tsx:170-178` against `forcedStop.ts:7, 15-18` | guide: code-readability, an inline shape |
| #16, the opacity fields' settings six times, and the arming controls | `DragTuningPanel.tsx:55-87`, `:158-210` | guide: code-readability, an object shape in several calls, and react-components, repeated JSX |

**client-tests**

| Finding | Where | Rule |
|---|---|---|
| #17, the `chain` test helper in two files (also client-src) | `dragTargets.test.ts:15-19`, `dragClassification.test.ts:16-20` | definition |
| #18, helpers in `useBoardDnd.test.ts` its own tests don't call | `useBoardDnd.test.ts:84-91`, `:236-264`, `:288-299`, `:318-381` | definition |
| #19, a full `DragSession` literal in four test files | `dragChrome.test.tsx:78-88`, `KanbanCard.test.tsx:19-29`, `HierarchyModal.test.tsx:33-43`, `BandGuides.test.tsx:18-29` | guide: code-readability, an inline shape; and definition, test setup |
| #20, two test setups that bypass their file's helper | `useProjectDragReorder.test.ts:427-442`, `dragChrome.test.tsx:141-147`, `:191-196` | definition |
| #5, the header says one case where the file holds six (Fix Now, Drift-led, which duplication co-raised) | `useBoardDnd.test.ts:1-3` | not scored: a comment finding |

**rest**

| Finding | Where | Rule |
|---|---|---|
| #1, the reference-shape rule written inline at five sites, and `existsById`'s body written out (Fix Now, Correctness-led, which duplication co-raised) | `itemHierarchy.ts:254-262`, `projects.ts:39, 217-224`, `workflows.ts:136-144`, `testHelpers.ts:76-77`, `workphases.ts:24` | guide: database, an existence check repeated; and definition |
| #21, the terminal-boundary check and the "columns of a workflow's boards" query, twice each | `columnRanges.ts:101-104`, `:220-224`, `:152-157`, `:207-212` | guide: database, a query shape |
| #22, `getOrderedWorkphases` takes no transaction client, so callers work around it both ways | `columnRanges.ts:161-162`, `workflows.ts:85`, `boards.ts:118` | guide: database |
| #23, the scope script's parses and test helpers | `lineKinds.mts:67, 86`, `scan.test.mts:484-489`, `git.test.mts:14-16`, `diff.test.mts:84-157` | definition. `scripts/` has no area file, so no guide reaches it |

**12 findings are scored.** 7 are guide-held (#1, #14, #15, #16, #19, #21, #22) and 7 definition-held (#1, #13, #17, #18, #19, #20, #23). #1 and #19 count in both, since each rests on rules in both places.

**Not scored, but compared:** the report's #26, small things, and #27, repeats considered and left. A replay that raises one of them, or judges one differently, is noted.

**Candidate misses from later audits.** Each counts as a miss only if its code stood in this range's scope, unchanged, at `f920eb7`. Check that first, against the replay tree.
- Story 8.13's #7: item reference guards copy an existing presence helper. It may be #1's code.
- Story 8 close-out's #19: `itemListOps.test.ts` and `descendantsProjection.test.ts` build the same eleven-item hierarchy.
- Story 8 close-out's #20: `useProjectDragReorder.test.ts`'s two gesture adapters.
- The Epic 3.5 audit's #19: `ModalShell.tsx` and `ItemDetailPanel.tsx` repeat a close control, seven Tailwind classes included. That's the styling guide's class-string rule. Both files existed at `f920eb7`, but may not be in the scope.

**One bias to keep in mind.** Unlike drift's, most of these known answers are the original duplication pass's own findings. So its recall is close to 100% by construction. The comparison is how much of what the old wording found the new one still finds, plus whatever misses the check above confirms.

### What to measure

1. **Reach,** from each instance's transcript, matching `tool_use` blocks:
   - `auditor.md` read first, and whether the pass opens its own agent file again, which Batch 15 told it not to;
   - which domain guides it read, and whether whole;
   - whether it opened `code-comments.md`. Its definition still points at that guide's rule (f), though `auditor.md` now says a pass needn't read it;
   - the area files that arrived.
2. **Recall,** overall and **split by rule: guide-held against definition-held.** This is the measure the decision turns on.
   - A known finding missed gets one rerun of that instance before it's classified.
   - A finding missed twice is classified by the guide's Misses table.
3. **Each new finding,** checked against the code at `f920eb7`:
   - **true and in the lens:** a consolidation the original missed. A different but sound consolidation of the same code counts here, not as a miss;
   - **one the merge would reject:** two things only accidentally similar (the definition's premature-abstraction rule), a lone logic bug, or a false claim;
   - **about a copied-in file:** replay noise.
4. **Tiers.** The originals were Watch List except two co-raised Fix Nows. Count replay findings tiered Fix Now that fail the structural rule: copies that still agree, with one caller.
5. **Cost:** each instance's peak context and tokens processed, and the instructions' share. The pass runs on `opus`, so a token costs more here than in the drift pass.
6. **A baseline from history.** The 11-04 runs' transcripts are gone, so the baseline for reach and cost comes from the closest runs still on disk: the M1 Foundation audit's three duplication instances, run 11-07 on `opus` under the wording before D6. They're in `~/.claude/projects/c--Users-natha-Dev-KanbanApp/c89b86ad-9e33-44e4-a37b-116c0532e288/subagents/`: `agent-a58ff4413d2ad4c9c` (client-src), `agent-a4d7aa08fab5d2451` (server) and `agent-a65b6dc21d9548cf5` (T).
   - They give which guides and sections the old wording opened, and its instructions' share, for the cost comparison.
   - **They can't give recall,** since their input is a different range. Recall still comes from the 11-04 report's findings.
   - Their session was last written 11-08. Older transcripts survive here inside sessions written later, so cleanup probably goes by that date, which puts these near 12-08. Read them early.

## What would justify a change

The guide's "What to change" table applies. For this agent in particular:
- **Guide-held recall falls, and definition-held holds:** the move cost findings. Bring the rules closer, in one of two ways:
  - the definition names each `Audit (duplication):` line it acts on, with its guide, as a short checklist;
  - or a pass reads only its own labelled lines, the question below.
- **Both fall:** the extra text competes with everything, so reading less is the lever: labelled lines only, or fewer guides.
- **Recall holds:** no change for duplication, and the drift result stays drift's own.
- **It opens `code-comments.md`:** drop the rule (f) pointer from its definition, as Batch 15 did for drift.
- **A pattern of false or premature consolidations,** not one: tighten the lens.

**The question for all four passes,** answered for duplication: should a pass read only the lines labelled with its lens? Weigh it with the drift result before changing `auditor.md`, since the change reaches every pass.

Nathan approves each change before it's made.

## Limits

- **One input,** client-heavy and drag-heavy. No known answer rests on the styling guide's class-string rule unless the close-control candidate checks out.
- **The known answers are mostly the original's own findings** (above), so the old wording's recall isn't a fair absolute measure.
- **Watch List findings are judgment calls.** Two sound runs can choose different consolidations of the same code, which is why such a finding counts as new rather than as a miss.
- **The area files are today's, over code from 11-04,** and the drag layer's own `AGENTS.md` is the old one. A finding about either is set aside.
- **One run per instance, plus a rerun for each miss.** Chance can account for part of any gap.

## Measures to record, for the next evaluation

- the guides, area files and other files each instance opened;
- recall per instance, split guide-held against definition-held;
- the candidate misses confirmed, and whether the replay found them;
- the true new findings, the rejected ones, and the replay noise;
- the Fix Nows that fail the structural rule;
- peak context, tokens processed and the instructions' share, against the M1 Foundation runs (item 6).

## Cost

- **Three instances on `opus`:** about 450–900k tokens, at 150–300k an instance, plus a rerun for each miss. It costs more per token than the drift replay's `sonnet`.
- **The analysis:** scripts over the transcripts, the baseline included, and the check of the four candidate misses against the replay tree.

## Results (2026-11-25)

Each instance ran once under today's wording, on `claude-opus-5-5`. No known finding was missed, so none was rerun.

### Recall

| Finding | Rule | 11-04 | Replay |
|---|---|---|---|
| #13, the carried subtree twice | definition | Watch List | found, Informational: "deliberately not merged", since the exclusion set must follow the live tree |
| #14, the tier property names | guide | Watch List | found by both client instances, Watch List, the same `tierVars` fix |
| #15, the stop causes by hand | guide | Watch List | found, Watch List, the same `STOP_CAUSE_LABEL` fix |
| #16, the opacity fields and the arming controls | guide | Watch List | found, Watch List, both halves |
| #17, `chain` in two files | definition | Watch List, from client-src. The client-tests pass had judged it not worth doing | found by client-tests, Informational: its original's judgment |
| #18, `useBoardDnd.test.ts`'s helpers its tests don't call | definition | Watch List | found, **Fix Now** |
| #19, the `DragSession` literal | guide and definition | Watch List, 4 files | found, Watch List, 3 of 4. Its search for `containingCardId: null` passed over `HierarchyModal.test.tsx`, which sets `'p'` |
| #20, setups that bypass their file's helper | definition | Watch List | found: the `dragChrome.test.tsx` half on the Watch List, the `useProjectDragReorder.test.ts` half Informational, as justified |
| #1, the reference-shape rule and `existsById`'s body | guide and definition | Fix Now, Correctness-led | found: `workphases.ts:24` as Fix Now, and the inline shape checks as Covered by the API contract epic. The 11-04 report weighed that epic and turned it down, since the epic doesn't name the gap |
| #21, the terminal check and the columns query | guide | Watch List | found, Informational: root `AGENTS.md` rules terminal code and board ownership out of consolidation |
| #22, `getOrderedWorkphases` without a client | guide | Watch List | found, Watch List, one half: the two callers that discard the rank map, not `columnRanges.ts:161-162`'s pairing by hand |
| #23, the scope script's parses and test helpers | definition | Watch List | found, Watch List, all but `diff.test.mts::sitesOfLine` |

- **Recall is 12 of 12:** guide-held 7 of 7, definition-held 7 of 7.
- **At the 11-04 tier or above:** guide-held 6 of 7 (#21 fell), definition-held 5 of 7 (#13 and #17 fell). #17's matches the original client-tests pass; the merge put it on the Watch List.
- **The rules' home makes no difference.** The tier changes are judgment calls, plus one ruling the 11-04 passes didn't have: the terminal-flag ruling is in today's root `AGENTS.md` and not in `43aae7a5`'s. The board-ownership ruling is in both.
- **The partial misses** (#19's fourth file, #22's other half, #23's `sitesOfLine`) are sites within a finding found, so they weren't rerun.

### The candidate misses

None counts as a miss.
- **Story 8.13's #7** (`items.ts`) and **the Epic 3.5 audit's #19** (`ModalShell.tsx`, `ItemDetailPanel.tsx`): neither file is in any duplication scope.
- **Story 8 close-out's #20:** `liveDrag` didn't exist at `f920eb7`.
- **Story 8 close-out's #19:** both copies of the eleven-item tree are from `55c14719` (10-26), before the range's base, and on no changed line.

The replay raised two of them anyway: client-tests' #6 is close-out's #19, and rest's #7 names `items.ts:136, 140, 256` among the inline reference checks.

### New findings

**True and in the lens, which the 11-04 audit missed:**
- `classifyTargets` writes `isValidParent`'s body inline (`lib/dragTargets.ts:81, 84`), while the drag layer's `AGENTS.md` names `isValidParent` as the one answer. New code in the range. Watch List.
- **The Stub's own slot,** `{ gap: number; depth: number }`, is written out five times in three files. Also, `reseedProjection`'s `read` restates `ModalReading`, and `descendantsProjection.ts`'s `Pointer` copies `dragRegions.ts`'s `Point`. All of it predates the range, in a file read whole. It's code-readability's inline-shape line.
- `useBoardDnd.test.ts`'s `eventOver` and `columnDrop` write out what `itemRowData` and `columnData` return, which the drag layer's `AGENTS.md` says only those two write. Partly new. It came tiered Fix Now (see Tiers).
- The eleven-item tree, twice: close-out's #19, above.
- `itemTree.ts:179` writes out `existsById`'s body. It predates the range and is outside the scope.
- **A template's phases in position order are queried in four places:** `workflows.ts:54-59`, `workflowTemplates.ts:14-19` and `28-33`, and `deepSeed.ts:211-216`. And `deepSeed.ts:218` reads the new workflow's phases unordered, where `workphasesInOrder` exists. It's database's query-shape line.

**Judged differently from the report's #27, with a reason the report didn't give:**
- **`BoardView.tsx`'s message shells,** on the Watch List: each early return has to put the stop cue first to keep it mounted.
- **The two non-string loops in `workflows.test.ts`** (165, 227), on the Watch List, since the lists already differ. The 11-04 audit sent the narrower list to the Test Reconciler.

**Matching #26 and #27,** each left again:
- the timed animation style, and `tier ? TIER_CLASS[tier] : ''`;
- the `ItemType` and `FlatItem` literals;
- array equality, the `lines` helper and the template fixture;
- `workflowsOf` at 392, and `itemIn` twice.

Three more Informational repeats were left with reasons: `Tx | typeof db`, `lineKinds` computed twice, and the dependent-row seeding block in two server test files.

**Ones the merge would reject:** none is false, and none joins two things that are only accidentally similar. Three came tiered too high (see Tiers). The merge would re-tier #1's Covered-by, not reject it.

**Outside the lens, and handed off correctly:**
- `DragTuningPanel.tsx:34-35` says one descriptor renders every field, but `forcedStopFlash`'s checkbox is drawn by hand. It's drift, and the 11-04 drift pass missed it.
- `lineKinds.mts:2-4`'s "the same TypeScript parse": a drift nit.
- **Correctness notes from rest:**
  - a body `workflowId` that names no row gets a 404 at `boards.ts:115` and a 400 at `workphases.ts:24`;
  - `workflowTemplates.ts:12-20` queries once per template.

**Replay noise:** `client/src/AGENTS.md` names `api/generated.ts` and `api/transportTypes.ts`, which the old tree lacks. Today's tree has both.

### Tiers

**All three of the replay's Fix Nows fail the structural rule:**
- `useBoardDnd.test.ts`'s copied helpers (#18);
- its hand-written row data;
- `existsById`'s body at `workphases.ts:24` and `itemTree.ts:179`.

Each copy still agrees with its original and has one caller.
- **Each cites the definition's "a helper copied rather than called".** `audit-workflow.md`'s structural rule names the same phrase as Fix Now, then says "a copy that still agrees with its original and has one caller doesn't pass". `auditor.md` gives only the second.
- **That's a conflict between two loaded rules** (the guide's Misses table), not something D6 moved. All three files say the same at `43aae7a5`. The 11-04 report applied the second rule to #18. Whether its pass did, or its merge, the lost transcripts can't say.

### Reach

| | client-src | client-tests | rest |
|---|---|---|---|
| `auditor.md`, first | yes | yes | yes |
| its own definition, a second time | no | no | no |
| `code-comments.md` | no | no | no |
| `audit-workflow.md` | whole | whole | whole |
| domain guides, whole | react-components, styling, code-readability | the same, and `testing-strategy.md` | code-readability, routes-and-errors, database; `testing-strategy.md` searched for its label |
| area files | `client/src/` and the drag layer's, read by the agent itself | the same | `server/` and `tests/`, read by the agent itself; `server/src/db/` by hook |

- **Batch 15's line held:** no run reopened its definition. None opened `code-comments.md` either, though the definition's rule (f) pointer is still there.
- **The runs acted on the labelled lines:**
  - rest's findings cite database's existence-check and query-shape lines;
  - client-src searched the client for repeated class strings and a repeated notice shell, as styling's line says;
  - the inline-shape findings are code-readability's.
- **The old runs opened almost no guide.** Across the M1 Foundation's three: one section of `drizzle-sqlite-patterns.md`, and a search for rule (f). Their checklist was in the definition, in the system prompt.

### Cost

| Run | Peak context | Tokens processed | Instructions: characters, and share of what entered context |
|---|---|---|---|
| M1 client-src, old wording | 103k | 1.11M | 46k, 38.3% |
| M1 server, old wording | 151k | 2.25M | 48k, 19.0% |
| M1 T, old wording | 107k | 2.48M | 38k, 22.6% |
| client-src replay | 176k | 4.08M | 85k, 25.7% |
| client-tests replay | 189k | 4.60M | 108k, 32.8% |
| rest replay | 184k | 6.45M | 76k, 26.0% |

- **The M1 runs had a different, smaller input,** so only the instruction characters compare. Today's wording brings in about twice the text, 76–108k against 38–48k, though root `AGENTS.md` shrank from 21k to 15k.
- **The domain guides are a small part of it:** 8k in the client runs and 14k in rest. The large parts:
  - `audit-workflow.md`, read whole in every run: 27k. The old runs read 5–19k of it, by section;
  - the drag layer's `AGENTS.md`, in both client runs: 25k, the tree's own copy;
  - `testing-strategy.md`, in client-tests: 23k, with no duplication line in it.
- **The plan's estimate held:** 176–189k peak an instance, 550k for the three.

### Diagnosis

- **The move cost no findings.** All 12 came back, guide-held and definition-held alike.
- **Why duplication held where drift fell:**
  - the definition still names the subjects in one line ("class strings, JSX, hooks, query shapes and inline types"), so the lens says what to look for and the guides say how;
  - each rule landed as one labelled line in a short guide (1.5–4.5k), beside the Write and Review lines for the same rule. Drift's list was 1.7k inside an 11.8k guide of writer rules;
  - repetition shows itself to a reader comparing files. Drift's misses were subtle claims in comments.
- **Reading whole costs little here.** Labelled lines only would save 8–14k a run. The cost is in the files `auditor.md` sends every pass to read whole.

## Proposed changes, for Nathan

Each waits for Nathan's approval.

**Nathan's rulings (2026-11-25):**
- **3 is approved, narrowed,** and applied as Batch 16. Only the duplication definition lacked the condition: `auditor.md` and `audit-workflow.md` already had it. The definition now states it, and `audit-workflow.md`'s example names it, so the phrase can't be cited without it.
- **1, 2 and 5 stand:** nothing changes.
- **4 goes to the Correctness & Security and File Responsibility evaluations,** with `testing-strategy.md` (22k) added. `auditor.md` sends every pass there too, and it holds only drift's labelled line.
- **The three findings still true in today's tree** are in the rework plan's Triage section, for Nathan to rule on at the story's end.

1. **No change to where duplication's rules live.** Recall holds, so by "What would justify a change", the drift result stays drift's own.
2. **The question for all four passes: keep "read each guide whole".** For duplication, labelled lines only would save little, and would drop the rule each line sits under. What worked is a one-line list of subjects in the definition, over short guides. Drift's fix, its rule in a small guide of its own, follows the same pattern.
3. **Settle the structural rule's conflict where a pass meets it.**
   - The change: in the duplication definition's "A consolidation is structural" and in `audit-workflow.md`'s structural rule, "a helper copied rather than called" becomes Fix Now only once the copy differs from the helper or has more than one caller. A copy that still agrees and has one caller goes on the Watch List.
   - The merge catches this today, as it did for #18, so the change is cheap rather than urgent.
4. **For the remaining evaluations, not now: `audit-workflow.md` read whole.**
   - It's the biggest instruction read in every run, at 27k. `auditor.md` sends a pass there for the tiers and the output.
   - Naming the sections a pass needs ("What each pass gets" and the tiers) would keep the orchestrator's steps out.
   - It reaches every pass, and the drift runs opened it in one run of four. So weigh it with the Correctness & Security and File Responsibility evaluations.
5. **No change to the rule (f) pointer.** No run opened `code-comments.md`, so the plan's trigger didn't fire.

**Still true in today's tree, outside the score,** for triage:
- `client/src/components/DragTuningPanel.tsx:34-35` still says one descriptor renders every field, over the hand-drawn `forcedStopFlash` checkbox at 158-166.
- `server/src/lib/itemTree.ts:179` still writes out `existsById`'s body.
- A template's phases in order are still queried in four places: `workflows.ts:60`, `workflowTemplates.ts:17` and `:31`, and `deepSeed.ts:214`.

## Measures recorded, for the next evaluation

- **Guides and area files opened:** the reach table above.
- **Recall per instance:** client-src 4 of 4, client-tests 5 of 5, rest 4 of 4. Split by rule: guide-held 7 of 7 and definition-held 7 of 7; at the 11-04 tier, 6 of 7 and 5 of 7.
- **The candidate misses:** none confirmed. The replay raised two of the four anyway.
- **New findings:** 6 true, 2 judged differently from #27, none rejected, 1 replay noise, and 3 true notes for other passes.
- **Fix Nows that fail the structural rule:** 3 of 3.
- **Cost:** the table above.
