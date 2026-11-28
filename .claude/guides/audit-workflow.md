# Code Quality Audit Workflow

How an audit runs: four focused passes in parallel, one reconciled report, then a close-out. Every pass reads the Auditor persona first (`.claude/personas/auditor.md`). The orchestrator, which spawns the passes and writes the report, is an Auditor session.

An audit is a transient doc (`.claude/guides/documentation-standards.md`). Its report is written to `docs/audits/` while the audit is open, moves to `docs/archive/` when it closes, and is never edited after that.

## 1. When an audit runs

- **A story's audit** runs at the step of `.claude/guides/story-done-checklist.md` that names it.
- **A tech-debt story** gets an audit of its own only when it restructures code or changes what the app does (the same checklist). Its commits still fall in the next audit's range, so no code goes unaudited (see Scope).
- **A cleanup refactor** follows a story only when that story's revisions probably left dead or vestigial code. It's never a standing step, so an audit never routes a finding to one that hasn't been planned. When one is planned:
  - it runs before the story's audit, and the audit covers both. An audit run first would find again what the cleanup removes;
  - the Architect and the Coder run it, not the Auditor. Its plan's Inbound deferrals hold each finding's disposition, and its Code map holds each phase's "Makes dead" list.
- **The epic-wide audit** runs at epic close (`.claude/guides/epic-done-checklist.md`). See The epic-wide audit.
- **An orientation audit** can cover named directories instead of a range.

## 2. Scope

**The range starts where the last audit ended.** Each range audit's end commit is tagged `<scope>-audited` (the epic-wide audit chooses its files instead, and takes no tag), with the same scope name as its report, `code-quality-audit-<scope>.md`. The next audit's base is the newest such tag:

```text
git describe --tags --match '*-audited' --abbrev=0
```

The range runs from that base to HEAD when the audit starts. It takes in the previous story's Fix Now batches and the tests written beside them, which no other audit reads. Nathan tags the end commit once the range is written down, before any fix batch lands, so the fixes fall in the next audit's range.

**Write the range in git's notation, and check its count.** `<base>..<end>` leaves out `<base>` itself, which is right for a base the last audit covered. A range named by its first commit is `<first>^..<end>`. `git rev-list --count` confirms how many commits a range holds.

**The range comes from tags and commits, never from commit messages,** since a message's label can lag the work. If the working tree holds uncommitted work, or the range holds commits from more than one story, confirm the scope with Nathan before spawning anything.

**Build the scope with the script.** `npm run audit:scope -- --out docs/audits/<scope>-scopes` sorts the range and writes one scope file per pass instance into that folder. It takes the base from the newest `*-audited` tag and the end from HEAD unless it's given others, and warns when the working tree has uncommitted changes, which it leaves out. How it finds each list is the script's own (`scripts/audit-scope/`, from `main.mts`). The rules it applies are these:

| What changed | Passes |
|---|---|
| Formatting only, in commits listed in `.git-blame-ignore-revs` | None |
| Code moved unchanged from another file, written before the base | None (see What each pass gets) |
| Comments, test titles and imports only, in any mix, with nothing else in the file changed over the range | Drift |
| An `AGENTS.md` file, root or directory | Drift |
| Any other code, tests or config | All four |
| Docs outside the code: the wiki, test plans, plans, guides, personas and agents | None |

A file is sorted on what's left once its formatting commits and moved lines are set aside, so one that received moved code and the imports it needs goes to Drift.

**The split is the orchestrator's.** A share too large for one pass runs as several instances of that pass, in parallel, each over its own part of the scope. Split it by code area, not by commit, so each file has one reader per lens however many commits changed it. Keep code that shares logic in one Duplication instance: a split between the two halves would hide the duplication that lens looks for.
- **The script's default split** is the area groups and instances in `scripts/audit-scope/config.mts`. A run that needs another passes a config file (`--config`), saved in the scope folder.
- **The script exits 1** when a file a pass should read falls in no instance of that pass, so a split can't drop a file unnoticed.

### What each pass gets

**A scope file per instance.** It lists the instance's files with line numbers as they stand at the end of the range, so a pass needs no git:
- **the files to read whole,** each with the reason it's marked;
- **changed lines:** the lines the range wrote. A copy counts as changed, since its source still holds the lines, and so does code the range wrote and then moved: both are new code to the passes. So do a few scattered lines that match another file: a move is a block of code, and short matches are usually edits;
- **removal sites:** where lines were deleted with nothing added in their place, the source side of a move included. Blame can't see them, so they're listed for a pass to check what's left around each one;
- **in a Drift scope only, the files the range deleted or renamed,** under their old paths, so the pass can search for what still names them.

**Moved code isn't in the scope.** Code moved unchanged from another file, written before the base, was audited when it was written, and the gates and tests show the move safe. No pass reviews it, and it doesn't count toward a file's read-whole mark.

**How far to read.** A file is marked **read whole** when the range may have changed its shape: it's new, unless all its code moved there, or 10 or more of its changed lines are code: imports, comments, test titles and blank lines don't count. The orchestrator marks any other file whose growth calls its shape into question too, in the config's `readWhole`.
- **A marked file** is read whole, and each lens asks its questions of the file as a whole: whether it still owns one concept, whether its new code repeats code elsewhere, whether its header still covers it.
- **An unmarked file** is read at its listed lines, enough around them to understand them, and the code they call. A change of a few lines rarely changes what a file owns, and reading the whole file for it costs more than it finds.
- **File Responsibility's scope holds only the marked files.**

## 3. The four passes

Spawn the four audit agents in parallel:

| Agent | Its lens |
|---|---|
| `auditor-correctness-security` | Does the code do what it claims, and can it be made to misbehave? |
| `auditor-consistency-drift` | Does it match project convention, and do its comments, module headers and `AGENTS.md` files still tell the truth? |
| `auditor-file-responsibility` | Does a file own more than one concept? |
| `auditor-duplication-abstraction` | Is the same logic in more than one place, and would sharing it reduce risk? |

- **The prompt carries only the scope:** the path of the instance's scope file. The persona says how to read it, and each agent's definition names its lens, which labels its lines in the domain guides.
- **The passes run cold.** They get no story plan, no earlier audit, no ledger and no wiki page. A pass that has read the plan audits what was intended, not what was built. What was planned or ruled is the orchestrator's input, at Reconcile.
- **Run them in the foreground** unless the scope is large. The reconcile step needs all four results.
- **Launch a large audit's instances in waves of about five** when there are more instances than one usage window holds, so a usage limit stops some of them, not all. A window of about five hours holds roughly eight instances, at 150–300k tokens each, and the harness runs at most 20 subagents at once. Tell Nathan how many windows a run will take.
  - Order the waves: correctness on the riskiest code first, then duplication and drift, then file responsibility.
  - A stopped instance resumes where it left off, through `SendMessage` to its agent ID once the reset time in its error has passed.
  - Save each pass's report to the scratchpad as it arrives, with the agent IDs, so a lost context loses neither.

## 4. Test code

**The audit reviews test code as code:** duplication, fixtures and helpers, file shape, the layer a test sits in, and how it sets up state (`.claude/guides/testing-strategy.md`). Each pass applies its lens to a test file as to any other.

**What a test proves belongs to the Test Reviewer** (`.claude/agents/test-reviewer.md`): whether it covers its case, and whether it asserts the rule or restates the code. An audit doesn't file either as a finding. A pass that notices one adds a one-line note for the orchestrator. If the coverage review doesn't already answer it (see Reconcile), the orchestrator routes it to the QA Engineer, who puts it to the Test Reviewer (see Close-out).

## 5. Reconcile

The orchestrating session does this itself; it's never delegated.

**Merge.** Combine the lists into one. When more than one pass found the same issue, keep one finding and tag every pass that found it, for example `[File Responsibility + Duplication & Abstraction]`. A drift finding on a module header and a File Responsibility finding on the same file usually describe one problem, so they merge too.

**Re-trace by hand** every Fix Now correctness finding, and any claim a fix depends on, against the code before it goes in the report.

**Read what the passes didn't.** Only now does the orchestrator read:
- **The plans:** the plan of the story whose close runs the audit, and the plan of every story in the range that closed without an audit of its own, from `docs/archive/`. From each, where the plan has the section:
  - *Inbound deferrals:* each one is done, or re-routed to a destination that names it. One that has silently gone missing becomes a required finding. A pass's finding that matches a row deferred or rejected with a reason is that row, not a new finding. If the pass brings evidence the reason didn't consider, the row is reopened as a finding that cites it.
  - *Triage:* the items Nathan has already deferred or dropped. A pass's finding that matches one is that item, not a new finding, unless the pass brings evidence the ruling didn't consider. Then it's a new finding that cites the item.
  - *The handoff's Planned passages now built:* each has a `wiki <page> §N` index pointer at the rule's main enforcement site (`.claude/guides/code-comments.md`, rule (c)). A missing pointer is a small required finding. Read the handoff's list, not Scope's: the PO has already removed the built passages' markers, and a passage in Scope may have been deferred while the story was open.
  - *Amendments:* which rules changed while the story was open, when judging whether code is vestigial.
  - *Code map:* for a cleanup refactor, each item on a "Makes dead" list is gone.
  - *Handoff items addressed to the audit,* or to "the next story or audit" and not routed anywhere since. Each one matches a pass's finding, or the orchestrator rules on it and tiers the ruling.
- **The coverage review** from the close that runs the audit, in `docs/audits/` (`.claude/guides/test-coverage-workflow.md`). A finding that overlaps one of its entries, such as a drift finding on a test title that promises more than its test checks, merges into that entry by reference. The audit report's opening lists it with the entry it cites, and it needs no Close-out row: each finding has one home.
- **The wiki passage each correctness finding touches,** to classify it.

Nothing else in the archive gets read.

**Classify each correctness finding against the wiki.** Read the passage the behavior falls under. Where a feature's page points to a page of shared rules, read both: the feature's page may mark a shared rule Planned for that feature. Then:
- **The code breaks a rule that's in force:** a finding. Fix the code. A rule is in force when it has no `**Planned:**` marker, or when it's the passage a Planned marker will replace.
- **The code differs only from a Planned passage,** and follows the rule still in force: not a finding. That passage isn't built yet.
- **The question is already open:** a page's Open questions, a page whose feature isn't designed yet (what it does today is a placeholder), a `Pending PO` case in the test plans, or an Open question or Triage item in a plan the merge step read. That's not a new finding or a new request. Report it as Informational at most, citing where the question is. A fix that would change the behavior waits for the answer. A placeholder that has stopped working altogether is still a finding.
- **Anything else needs a PO ruling before its fix lands:**
  - the wiki says nothing about the behavior;
  - the fix would change something the wiki or a test-plan case states;
  - the orchestrator thinks the rule, not the code, is wrong. The code isn't assumed right either: which one changes is a ruling.

  The request goes in the plan's Triage, as an item that touches the wiki, for the PO (see Close-out).

The finding records its bucket and its `wiki <page> §N` pointer.

**Tier every finding** (see Tiers). Check each Covered-by tag against its destination yourself; a pass mistagging one is a one-line fix here, not a re-run.

**Check for lens bleed.** These are signs a pass left its lane:
- Correctness & Security reporting file length or naming;
- File Responsibility reporting logic bugs;
- Consistency & Drift proposing new abstractions, reporting what `npm run check` reports, the docs checker included, or reporting a comment that breaks a convention of `.claude/guides/code-comments.md` but says nothing wrong about the code;
- Duplication & Abstraction reporting a lone logic bug with no duplication angle;
- any pass judging whether a test proves its case.

Some overlap at a real boundary is expected, such as a file that's large because of duplicated logic. Cross-tag it. A finding entirely outside its pass's lens means that agent's definition needs tightening.

**Note what the Code Reviewer should have caught.** A Fix Now that the diff which wrote it already showed, such as a comment wrong about the code or a broken rule a `Review:` line names, also gets a one-line note for the Architect (`.claude/agents/code-reviewer.md`). The note is evidence for the Code Reviewer's next evaluation (`.claude/guides/persona-adherence-review.md`). One such finding isn't a miss: a `Review:` line changes when a pattern shows it isn't being weighed.

## 6. Tiers

Passes tag findings Fix Now, Watch List, Covered by `<epic>` or Informational. Only the orchestrator routes a finding to a story's plan, or tags it Covered by a story, because only the orchestrator reads plans.

**A tier is the audit's lean, and Nathan decides.** Every required finding goes in the plan's Triage (`.claude/guides/story-done-checklist.md`, "Triage"), where he takes it into the story, defers it or drops it. The tier says how much a finding matters, and the item's lean, from the checklist's rules, says whether to take it now. So a correctness or security finding that only a raw API caller reaches, or that needs a rare sequence or timing, is Fix Now and leans to defer.

**Required: each goes in Triage.**
- **Fix Now:** worth fixing. Once taken, it's worked in batches (see Working the taken findings).
- **Routed to a story's plan:** the fix belongs in a story that is certain to happen and reworks the same code, so doing it now would mean doing it twice. A cleanup refactor that hasn't been planned doesn't qualify. It leans to defer to that story.
- **Covered by `<story or epic>`:** the gap is already planned there.

**A deferral, a route or a Covered-by tag counts only once its destination names it.** That's either the destination plan's Inbound deferrals, or, for a feature story whose plan isn't written yet, its roadmap entry. Until then, the finding is still open.

**Optional: these may be skipped without comment.**
- **Watch List:** a correctness risk that isn't a defect yet, or structural work that's a judgment call: a split or a consolidation worth doing if the code grows, or when it's next reworked.
- **Informational:** confirmations and context, including structural work considered and judged not worth doing, with the reason.

**Ask whether a finding is a broadly agreed improvement,** or real only under a strict project rule. Every file a fix batch touches enters the next audit's scope, so each finding taken into the story also adds to the next audit's cost.

**A structural finding is Fix Now only when the code is already harder to change correctly because of it:** a shared rule written twice whose copies have started to differ, a helper copied rather than called whose copy has started to differ or has more than one caller, a file whose concepts are tangled enough that a change to one breaks the other. A copy that still agrees with its original and has one caller doesn't pass. Otherwise a file to split, or logic to consolidate, is a judgment call, and goes on the Watch List or Informational. A structural finding that passes this test is Fix Now, ordered after any correctness fixes that touch the same code, or Routed to a story certain to rework that code.

**A comment or test title that's wrong about the code is Fix Now, however small.** A reader who trusts it misunderstands the code, and a wrong case ID in a test title maps the case to the wrong tests. Its fix is usually one line. A comment that's still true is never a finding.

**An optional finding lasts only as long as its audit.** It's there for whoever plans this audit's fix batches. Once the report is archived, no later audit or session reads it, and the next audit judges the same code afresh: a structural problem that has grown until the code is harder to change correctly is Fix Now then. Anything that should outlive the audit is routed into a plan (see Close-out).

**A ruling is required until its site records it.** The orchestrator may rule on a question a pass raised: "deliberately separate", "looks wrong but isn't", "can't happen, because …". If no comment at the site records that ruling yet, the ruling is a required finding. Its fix is a one-line present-tense comment there, with the reason (`.claude/guides/code-comments.md`, rule (f)). Without it, the next cold audit works the same question out again.

## 7. The report

Write it to `docs/audits/code-quality-audit-<scope>.md`.

**Opening:**
- the range, `<base>..<end>`, and the tag the base came from;
- the split: the instances each pass ran as, and the config if the run used one (see Scope);
- what the passes got, from the script's summary: how many lines changed, how many removal sites there were, how many moved lines were left out, and which files were marked read whole;
- the number of files, and a sentence on what the range contains;
- how it ran: that the passes ran cold, which findings were re-traced by hand, and what the merge step read (which plans, and the coverage review). Findings merged into the coverage review are listed here, each with the entry it cites.

**Findings:**
- **Numbered once across the whole report,** not per section, so a finding's number identifies it on its own.
- **Sections, in this order:**
  1. Fix Now: correctness first, then drift, then structural;
  2. Routed to a story's plan;
  3. Watch List;
  4. Covered by;
  5. Informational.
- **Each finding has:**
  - a heading that states the problem, and the passes that found it;
  - `file:line` locations;
  - the problem, plus, for a correctness finding, a concrete failure scenario: which inputs or state lead to which wrong result;
  - the fix;
  - for a correctness finding, its wiki bucket and pointer;
  - for an optional finding in a file a Fix Now finding already changes, a note naming that finding: "can ride along with #N".
- **An optional finding keeps its own tier,** even when it sits beside a Fix Now. The ride-along note tells whoever plans the fix batches that it costs little to include; folding it into the Fix Now would make that choice for them.

**Close-out:** a table at the end, filled in as the audit closes (see Close-out).

## 8. Working the taken findings

The findings Nathan's triage takes land in batches (`.claude/guides/story-done-checklist.md`). A stop after each lets Nathan ask questions, and reproduce a finding by hand before he approves its fix; when his reproduction misses, the reason is as useful as the fix. The audit itself is the Auditor's. The Architect writes the batch plan into the story plan's Work section, and a Coder session works it:
- **Plan the batches up front:** correctness first, then duplication of a shared rule, then drift, then structural. Ask the decisions the findings need at the start, not mid-batch.
- **Pull in the optional findings worth it.** One marked "can ride along with #N" changes a file that #N's batch already changes, so including it adds little to the batch or to the next audit's scope. Whether it's worth including is the planner's call, and Nathan's when he approves the plan.
- **A taken finding whose fix changes a level above,** such as a wiki rule, starts a round from that level (`.claude/guides/story-done-checklist.md`, "Triage").
- **Keep a comment-only file comment-only.** A file whose only change is its comments goes to the drift pass alone in the next audit, so don't pull a code ride-along into it.
- **Check that the batch before has landed** before the next one runs, and keep the plan's status line current, since a stale one reads as unfinished work.
- **Say how large and how risky each change is,** concretely: the lines and files it touches, and what gates it (for example, "only runs when a pending placement exists").
- **Each batch runs the Coder's review checks before its check-in** (`.claude/personas/coder.md`, "Code Review"), with the same record.
- **Each batch ends with `npm run check`,** plus, where it changes app or test code, the E2E run a stop takes (`.claude/guides/testing-strategy.md`, "Which run each stop uses"), **and a stop** for Nathan's review and commit.
- **A finding that can't be reproduced by hand is settled by a probe,** as any defect is (`.claude/personas/coder.md`, "Your Job").

## 9. Close-out

The audit stays open while the findings its triage took land. It closes when Nathan has ruled on every required finding, and each ruling is carried out:
- **taken:** fixed;
- **deferred** to a destination that names it (see Tiers);
- **dropped,** with the reason. A ruling about the code is also written at its site (see Tiers).

**The Close-out table** has one row per required finding: its ruling and, for a deferral, the plan section where it landed. Optional findings need no row.

**Every route lands in a plan before the audit closes.** At close the report goes to the archive, where nobody reads it again, so a route recorded only in the report is lost.
- **The required findings, requests for a PO ruling among them:** the Triage of the plan whose close runs the audit, each with its tier and lean.
- **Anything else for another role,** such as a test that may not prove its case, for the QA Engineer, or a wiki statement that looks wrong, for the PO: the same place, addressed to that role.
- **Deferrals:** the home `.claude/guides/deferral.md` names: a hardening story's Inbound deferrals, or a later story's. If it's a feature story whose plan isn't written yet, its roadmap entry; whoever writes the plan moves them in.

**Check each disposition against the current code** (root `AGENTS.md`, "Docs and Process"): read the file before writing the row.

**Then the report moves to `docs/archive/`, and the scope folder is deleted:** the tags and the config rebuild it. For a story's audit, that happens at the story's sign-off. After the move, nothing edits the report. A later audit that finds the same thing says so in its own report.

## 10. The epic-wide audit

- **It isn't a range audit.** It's a wide, deliberately redundant look at the epic as a whole: what no story audit could see, such as final file shapes, duplication between features, and docs that accreted.
- **Scope: the files most relevant to the epic,** read whole, production code only, and run cold like any other. Scope's range rules don't apply, and neither does the scope script, which works from a range. A file in the range since the last epic only because a tech-debt story or a refactor reached into it stays out.
- **Its report opens with the files it chose** and the features they serve, in place of a range.
- **It takes no `*-audited` tag.** The next story audit's base stays the last story audit's tag, so its range holds that audit's fix batches, the epic audit's fix batches and the new story's code.
- **Correctness & Security doesn't run.** The story audits gave it pass after pass, and it doesn't change with the zoom-out the way the other lenses do. It does run for an audit of a merge, where two sides that are each right alone can be wrong together.
- **Duplication & Abstraction splits on horizontal seams:** each instance takes one job across features, such as card movement beside project movement, or items beside projects on the server, with the shared layer in every instance. A split by feature hides the duplication between features that this audit is for.
- **Drift and File Responsibility split any way,** since their checks are local.
- **Close-out** is the same as a story audit's, except that no story plan is open: Nathan triages from the report's Close-out table, and deferrals land in the epic's roadmap or another destination that names them.
- **It should be light.** The report names the lens of each finding the story audits missed. That's evidence for that pass's next evaluation (`.claude/guides/persona-adherence-review.md`): a definition is tightened when a pattern shows, not for one finding.
