# Epic 4 — the epic-wide audit

**Type:** audit story: the epic close's code quality audit, in a plan of its own that also holds its fix batches · **Written:** 2026-12-24 by the Architect, from the strategy first recorded in the [Epic 4 roadmap](epic-4-roadmap.md)'s close section and a conversation with Nathan · **Sequenced:** after Story 5.1's sign-off (done 2026-12-24) and the epic-done checklist's Tests section: the end-of-epic test-plan pass, then one coverage review. Before the epic closes · **Status:** close. Batch 1, the coverage review and Batch 2 are committed, and Nathan ruled every Triage entry (2026-12-25). Next: the Auditor's Close-out table, then the rest of the epic-done checklist

## Goal

The epic-wide audit of Epic 4: Quick Items and the Status Rework. Every story had its own audit over its own range, so this one doesn't re-trace lines. It reads the finished code for what no story audit could see (`.claude/guides/audit-workflow.md` §10):
- each file's shape, after six stories added to it;
- duplication between features, and between stories: Stories 1, 4, 5 and 5.1 each wrote a status writer, a checkbox or a list, beside the ones before;
- comments, module headers and `AGENTS.md` files that drifted as stories added to them. The instructions rework just before Story 1 (`3c7efe79`) added `server/AGENTS.md`, `server/src/db/AGENTS.md` and `client/src/AGENTS.md`, the epic's stories edited all three, and the drag layer's grew.

**Out of scope:** tests, `docs/`, `scripts/` and any file a refactor only moved or renamed (D3); the rest of the epic-done checklist, which the roadmap's close section tracks.

The roadmap doesn't list this audit as a story, since a roadmap tracks feature stories (`.claude/guides/story-plan-template.md`). Its close section points here.

## Decisions

The Auditor reviewed these, and Nathan accepted every proposal it made (2026-12-24). The review changed D2, D3, D6, D7 and D9, added D11, and proposed no change to the rest. A decision marked Nathan's, or a proposal he accepted, is settled.

- **D1. The scope is the whole epic** (Nathan, 2026-12-24): the status model and Story 3's placement, as well as Quick Items.
- **D2. Files chosen from the rules, not the range** (the Architect's method, which Nathan approved with its plan; the Auditor's notes on it, accepted by Nathan, 2026-12-24). The epic's diff alone would take in files a refactor only moved or renamed, and leave out shared code the epic relies on but never changed. So the scope starts from the rules, and the diff only checks it:
  1. **The features,** from the wiki sections the roadmap's "Living docs this epic changes" names:
     - the status model and the Tracking choice;
     - Quick Items: Free items, the Stub's and the Card's checkboxes, and the Backlog and Done columns;
     - relative placement on create and move, for items and projects;
     - attach and detach under the status model.

     If the end-of-epic test-plan pass regroups the suites, the list follows it.
  2. **The seed,** from two searches over production code:
     - **rule pointers:** each `wiki <page> §N` pointer to one of those sections. Search by section, not by page, since board-drag-interaction covers all of drag;
     - **the epic's data, searched by name:** `ItemStatus`, `TrackingMode` and `trackingMode`, the helpers `isAttachedChild`, `isFreeActive`, `heldWorkphaseId`, `trackingInEffect`, `effectiveStatus`, `useItemCheck`, `renderedIsStub` and `isStub`, and the client's effective-status layer. A plain search for `status` takes in nearly every route through `res.status(...)`. Only a rule's main site carries a pointer, so this finds the other readers.
  3. **The shared layers** root `AGENTS.md` names, where the epic's rules run through them: `itemHierarchy.ts`, `itemWriteRules.ts`, `positionResolver.ts`, `itemTree.ts`, and the client's `hierarchy.ts`, `hierarchyPlacement.ts` and `positionedWrite.ts`.
  4. **A check against the diff, both ways.** Run `npm run audit:scope` over `e2e-smoke-suite-audited..<end-sha>`, from Story 1's base, into a scratch folder, as evidence only: it sets aside formatting and moved code, and flags files whose only changes are imports or comments. Each candidate gets a row in a table:
     - **changed but not in the seed:** out, with its reason (moved, renamed, imports only, or a tech-debt story reaching in), or in, if a look shows it serves a feature;
     - **in the seed but unchanged:** in, with the feature it's essential to.

     The base stays. The range's 14 commits before Story 1 (`e2e-smoke-suite-audited..b5414909`), the smoke suite's last fix batches and the instructions rework, changed only `mcpTools.ts`, `routes/items.ts` and `schemas/items.ts` in production code, which the seed takes anyway.

  Nathan approves the table, with the jobs' sections (D6), before any pass runs, since the jobs' cut is as much a scope decision as the file list. The table opens the report in place of a range. For sizing (2026-12-24): 118 candidates, about 17.8k lines, before pruning. 97 files point to the epic's six wiki pages, 18 of them unchanged by the epic (some essential, such as `isStub.ts`; some drag mechanics the epic never touched, such as `forcedStop.ts`), and 33 changed files point to none of them (mostly one-line edits, test helpers and `AGENTS.md` files; a few need a look, such as `BoardDragRoot.tsx`, from a "Groundwork – Extract board drag pickup" commit).
- **D3. What's left out** (Architect; the last two files named by the Auditor's review, accepted by Nathan, 2026-12-24):
  - **every test file, unit and E2E,** and `tests/AGENTS.md` with them. §10 takes production code only, the story audits read the tests, and Story 5.1's close sent the test duplication it found to the hardening stories;
  - **`docs/`,** which is outside a code quality audit. The orchestrator reads what D9 names to route findings, and audits none of it;
  - **`client/src/api/generated.ts`, the migrations and `scripts/`;**
  - **`server/src/routes/testHelpers.ts`,** test-only routes, with the tests;
  - **`server/src/db/deepSeed.ts`,** the deep stack's dev seed, as tooling like `scripts/`. It writes the attachment and status rules into its rows itself, and that copy isn't compared (Nathan, 2026-12-24);
  - **every changed file the table rules out** (D2, step 4).
- **D4. Three lenses, without Correctness & Security** (§10). The story audits gave it pass after pass, and a bug is the same bug in a story's range as in the epic's. Duplication, a file's shape and drift show only with the whole in view. The range has no merge commit, so §10's case for running it on a merge doesn't arise.
- **D5. Drift and File Responsibility by area.** Nathan left their split to whatever makes the most sense (2026-12-24). The Architect's proposal is the story audits' area groups (`scripts/audit-scope/config.mts`: C1, the drag layer; C2, the rest of the client; S1, the server), every file read whole, and one Drift instance for the code-governing `AGENTS.md` files, as Epic 3.5's audit had. A large area splits across instances (Planned split).
- **D6. Duplication by job, across the story audits' split** (Nathan, 2026-12-24). A story audit splits Duplication by area (`client-src`, `client-tests`, `server`), so none put client and server code in one instance, and each saw only its own story's code. This audit splits it into seams, each taking a thin section of many files and areas, to catch the duplication the story audits missed.
  - **Each instance takes one job's code, and the shared layer that job calls,** so a copy of a shared rule shows beside the rule. Its scope is a mix (the Auditor's proposal, accepted by Nathan, 2026-12-24):
    - **whole files** where most of a file is the job's, where it's under about 150 lines, or where it's the shared layer the job calls, marked read whole;
    - **sections named by symbol** for a file that serves several jobs, such as `itemHierarchy.ts`, `useBoardDnd.ts`, `itemListOps.ts`, `routes/items.ts`, `mcpTools.ts`, `schemas/items.ts`, `BoardView.tsx` and `ItemDetailPanel.tsx`. Each is listed as `file::symbol (lines a–b)`, such as `useBoardDnd.ts::checkItem (lines 819–825)`, which is easier to build from an outline, and to check, than a bare range;
    - **job 5 takes whole files,** since it looks for repeated JSX and class strings, which sections cut badly.

    The scope file's header says its files and sections are the job's code, not changed lines; the persona already reads a listed range "with enough around them to understand them, and the code they call". A section can sit in two jobs when both pass through it, and the merge folds a finding two instances report. The Auditor's cut decides where a job looks, and the map (D7) is the cold check on it.
  - **The Sheet beside the board takes no job of its own** (the Auditor's proposal, accepted by Nathan, 2026-12-24). Its controls are second sites in jobs 1, 3 and 5, which is the cut working, and those jobs name them.
  - **A job is capped at about 3,000 lines** with its shared layer, and split only if the table's sizing passes that (the Auditor's proposal, accepted by Nathan, 2026-12-24). Jobs 1 and 4, the largest, came to about 2,200 to 2,500 lines at the review, inside Epic 3.5's jobs (about 1,900 to 2,800).
  - **Why not by feature:** each instance would still take one feature from top to bottom, so the duplication between two features, such as the Stub's box beside the Card's, would fall between instances. §10 warns of the same.
  - **The jobs** are in Planned split: the Architect's draft, as the Auditor's review changed it (accepted by Nathan, 2026-12-24). Attach and detach joined job 1, since the server decides the attached flag in the same steps as status and Tracking, and a sixth job would take the same sections again.
- **D7. One map instance, over client and server** (the Architect's lean, backed by the Auditor's review and accepted by Nathan, 2026-12-24). It reads every chosen file's header, imports and signatures, and gives two things:
  - comparisons between jobs, as Epic 3.5's map nominated;
  - sections a job should hold but doesn't.

  It's the only cold reader of the job cut, which the Auditor builds with the plans in mind, and the only Duplication reader of a chosen file in no job. It stays one instance, since job 2 is client beside server and a split would part them. Its nominated sections join the job scopes before the job wave starts, as Epic 3.5's did.
- **D8. Names, the end SHA and no tag.** The report is `docs/audits/code-quality-audit-epic-4.md`, and the scope folder `docs/audits/epic-4-scopes/`. The Auditor records an explicit end SHA when it freezes the scope, and the report names it. The audit takes no `*-audited` tag (§10, where Epic 3.5's audit took one): the next story audit's base stays `epic-4-story-5-1-audited`, so its range holds Story 5.1's close batches, Story 7's migration (`79a281b9`) and this audit's fix batches.
- **D9. Where findings go.** This plan holds the audit's fix batches (Nathan, 2026-12-24). So its required findings, and requests for other roles, go in this plan's Triage too, each with its tier and lean, as a story audit's go in its story's plan. That's in place of §10's triage from the report's Close-out table alone. Deferrals land in a home that names them (`.claude/guides/deferral.md`). At Reconcile, the orchestrator reads this plan, [MVP Deferrals](../mvp-deferrals.md), the roadmap, the Inbound deferrals of [Quick Item Checkbox Behaviors](../tech-debt-stories/quick-item-checkbox-behaviors.md) and of the [hardening stories](../tech-debt-stories/hardening/), the epic close's coverage review, and an archived story plan only where a finding turns on that story's ruling. Story 5.1's close already deferred findings this audit may meet again, such as `KanbanCard.tsx`'s title line, written twice (in Quick Item Checkbox Behaviors' Inbound). A pass's finding that matches one is that deferral, not a new finding.
  - **It also reads the six story audits' Close-out tables,** in `docs/archive/`, for matching only (the Auditor's proposal, accepted by Nathan, 2026-12-24). The homes above hold every deferral, but not a finding a close dropped or ruled needed no action, which a pass that meets it again would raise as new. A finding that matches one is reported as that close's ruling, unless the epic's view brings evidence the ruling lacked, such as a third copy.
- **D10. After the Tests section** (the epic-done checklist): the audit runs once the end-of-epic test-plan pass and its coverage review settle, so its Fix Now changes are protected by real regression coverage.
- **D11. Scope files written by hand, for every lens** (the Auditor's proposal, accepted by Nathan, 2026-12-24), from the approved table. The scope script works from a range, and §10 already sets it aside. It doesn't fit a scope of whole files:
  - it lists only the files the range changed (`scripts/audit-scope/scan.mts`), so the unchanged seed files, `isStub.ts` among them, can't be added;
  - it sends a file whose only changes are comments or imports to Drift alone (`scopes.mts::reads`), and drops a file whose changes all moved;
  - its changed lines and removal sites, over 106 commits at the review, would point a whole-file pass at the lines the story audits already read.

  A short script in the Auditor's scratchpad writes the scope files from the table: each instance's files and sections, with their lengths. From the evidence run (D2, step 4), each Drift scope keeps the production files the range deleted or renamed, so its instance searches for what still names them. The check that every chosen file has its readers (Acceptance) is by hand.

## Planned split

Sizes are whole files before the table's pruning, on the planning tree (2026-12-24). Refresh them at the end SHA. The Duplication jobs' sizes come with the table, since each takes a mix of files and sections, capped at about 3,000 lines (D6).

**The jobs** (D6):

| Job | Server and MCP | Client | What it looks for |
|---|---|---|---|
| 1. Deciding attachment, status and Tracking on a write | `itemCreate.ts`, `itemHierarchy.ts`, `itemWriteRules.ts`, `domain/itemStatus.ts`, `domain/hierarchyRequest.ts`, `schemas/items.ts`, the create, PUT and move handlers of `routes/items.ts`, `mcpTools.ts`, `projectWorkflowArrival.ts`, `itemWriteRecords.ts` | `lib/tracking.ts`, `TrackingSection.tsx`, the Sheet's attach controls (`ParentSection.tsx`, `ChildrenSection.tsx`'s toggle), the Sheet's child create (`ChildrenSection.tsx::handleCreate`) beside the board's inline create (`useItemManagement.ts::handleCreateItem`), a drop's claim (`placement.ts`), `useBoardDnd.ts::checkItem`, `dragRequest.ts` | Create beside move beside MCP, a route restating the primitive's rules, the Sheet's Tracking and create beside a drop's and the board's, and the client restating a rule the server owns, written by Stories 1, 4, 5 and 5.1 in turn |
| 2. Reading status: effective status and which list an item is in | `effectiveStatus.ts`, `itemFacts.ts`, `attachedChild.ts`, `boardContents.ts`, `workflowItems.ts`, `itemPositionScope.ts::classifyPositionScope` | `lib/effectiveStatus.ts`, `EffectiveStatusContext.ts`, `effectiveStatusReaders.ts`, `itemListOps.ts`'s rendered reads, `isStub.ts`, `descendantsSection.ts` | Client beside server: each works out effective status and which list an item belongs in |
| 3. A write's round trip, from the action to the fold | the answers' reindex disclosure (`positionResolver.ts`) | the checkbox, a drop, the Sheet's writes (`ParentSection.tsx`, `ChildrenSection.tsx`, `TrackingSection.tsx`, `ItemDetailPanel.tsx`), the create forms (the Sheet's child create beside the board's inline create) and the sidebar's project writes (`useProjectCollection.ts::writeInTurn`); `useItemManagement.ts`, `itemWriteReconciliation.ts`, `positionedWrite.ts`, `api/items.ts`, `api/projects.ts` | Whether every write path sequences its writes, folds the answer and rolls back the same way |
| 4. Placement: where an item or a project goes | `positionResolver.ts`, `itemPositionScope.ts`, `itemTree.ts` (`parentRefusal`, the depth cap), `itemCreate.ts::resolveCreatePlacement`, `projectPosition.ts`, `placementFields.ts`, `domain/positioning.ts`, the create and move handlers of `routes/items.ts` and `routes/projects.ts` | `hierarchy.ts`, `hierarchyPlacement.ts`, `placement.ts`, `dragRequest.ts`, `useProjectDragReorder.ts`, `projectTreeUtils.ts` | Items beside projects, create beside move, and the client's expected placement beside the server's |
| 5. Drawing a list of items (whole files) | what `boardContents.ts` gives each list | a column (merged or expanded), Backlog, Done, Unsorted, a Card's Stubs and the Sheet's children: `CardList.tsx`, `BoardColumn.tsx`, `StatusColumn.tsx`, `UnsortedBucket.tsx`, `boardBadges.tsx`, `StubRows.tsx`, `KanbanCard.tsx`, `ItemCheckbox.tsx`, `HierarchyModal.tsx`, `ChildrenSection.tsx`, `dragChrome.tsx` | Repeated JSX and class strings across the lists, each drawn by a different story |

**The instances:**

| Pass | Instance | Holds | Before pruning |
|---|---|---|---|
| Duplication | map (D7) | Every chosen file's header, imports and signatures, client and server | about 100 files |
| Duplication | jobs 1–5 | One job each, with the shared layer it calls | sized with the table, about 3,000 lines at most |
| File Responsibility | drag layer, in two | C1 | 40 files, about 8.5k lines |
| File Responsibility | client | C2 | 29 files, about 3.3k lines |
| File Responsibility | server, in two | S1 | 49 files, about 6.0k lines |
| Drift | drag layer, in three | C1 | 40 files, about 8.5k lines |
| Drift | client | C2 | 29 files, about 3.3k lines |
| Drift | server, in two | S1 | 49 files, about 6.0k lines |
| Drift | instructions | Root `AGENTS.md`, and `server/`, `server/src/db/`, `client/src/` and the drag layer's | 5 files, about 1,000 lines |

**Instance sizes** (the Auditor's proposal, accepted by Nathan, 2026-12-24): a Drift instance holds about 3,000 lines and a File Responsibility instance about 4,000, against Epic 3.5's Drift instances at 1,600 to 2,000 lines and its largest File Responsibility instance at 3,800. Drift checks every comment against its code. The splits are settled on the pruned sizes, so the counts may fall.

That's 18 instances, as Epic 3.5 had: about two and a quarter usage windows, so three (§3: a window holds about eight). The map finishes before the jobs start, so the waves, of about five each, run:
1. the map, the instructions instance and the first Drift instances, which need nothing from it;
2. the five jobs, with the map's nominated sections added;
3. the rest of Drift, then File Responsibility.

## Work

1. **Done (2026-12-24): the Auditor reviewed this strategy,** Nathan accepted every proposal, and the Architect applied them here (Amendments).
2. **The epic-done checklist's Tests section:** the Test Planner's end-of-epic test-plan pass, any re-titling it asks for, then one coverage review (`.claude/guides/epic-done-checklist.md`). The pass is done (2026-12-24), and asks for no re-titling. Its new case's test is Batch 1, and the coverage review follows it.
3. **Freeze and choose (the Auditor).** Record the end SHA. Build the table by D2, with the script's evidence over `e2e-smoke-suite-audited..<end-sha>` in a scratch folder, and the jobs' sections by D6. Nathan approves the table and the sections.
4. **Write the scope files by hand (the Auditor, D11)** in `docs/audits/epic-4-scopes/`: Drift and File Responsibility by area, every file read whole, with the range's deleted and renamed production files in each Drift scope; Duplication's jobs as whole files and sections, each header saying they're the job's code. Check that every chosen file has a Drift and a File Responsibility reader, and is in a job or the map.
5. **Run the instances (the Auditor)** in the waves above, cold. Add the map's nominated sections to the job scopes before the jobs start. Keep a resume record, `execution.json` in the scope folder, with each instance's agent ID, status and result path, so a usage limit loses nothing.
6. **Reconcile and report (the Auditor),** by §5 to §7, reading what D9 names. The report opens with the table and the features its files serve, and names the lens of each finding the story audits missed. The required findings go in this plan's Triage (D9).
7. **Done (2026-12-24 and 2026-12-25): Nathan triages.** The Architect ranks the list by Nathan's close tiers (4, fix now; 3, a later story, which for this epic means the next story that reworks the code; 2, a hardening story; 1, drop), and writes the fix batches below.
8. **Done (2026-12-24): work the batches,** committed as `ced081be` (Batch 1), `75b2cf85` (the coverage review) and `ad5afef7` (Batch 2). The review raised no 4, so no Batch 3 ran. A Coder session takes code and Vitest, a QA Engineer session Playwright, and each batch runs its writer's review checks, `npm run check`, the E2E run its stop takes, and a stop for Nathan's review and commit.
9. **Close.** The Auditor fills the report's Close-out table. Every required finding has a disposition (§9). This plan and the report move to `docs/archive/` at the epic's close, and the scope folder is deleted. Then the Handoff.

## Audit results

*The Auditor, 2026-12-24.* The report is [`code-quality-audit-epic-4.md`](../../audits/code-quality-audit-epic-4.md). All 17 instances ran cold over the frozen end `b49e60d1`, and production code didn't change before Reconcile. The epic close's coverage review isn't written yet, and no finding concerns a test.

**The required findings** are in Triage, by the report's numbers:
- **Fix Now:**
  - one correctness bug (#1). It predates the epic;
  - 13 comments wrong about the code (#2–#14);
  - two rulings to record at their sites (#15, #16);
  - one copied style that has started to differ (#17).
- **Covered by:** nine findings that match deferrals already named (#43–#51). One of them, #51, brings evidence its deferral lacks.

**Optional:** 25 Watch List findings (#18–#42) and five Informational (#52–#56). The report marks the ones that can ride along with a Fix Now. A Fix Now that's comment-only should stay comment-only (audit-workflow §8).

**Reconcile changed four tiers.** Job 4 tagged two findings Fix Now whose copies agree: one matches a ruling Story 3 dropped (#52), and the other is Watch List (#18). Two Drift findings were comments that are still true (#54).

## The close's list

Nathan approved the Architect's proposed ranks (2026-12-24). The list combines:
- the audit's findings (**A#**, the report's numbers);
- the Test Planner's end-of-epic pass (**TP**, [its packet](epic-4-test-plan-pass.md)).

The coverage review hasn't run. Its candidates are ranked the same way when it does, and any 4s join the batches below. Checked against the code at `b49e60d1`: A1, A13, A26, A27, A28 and A33, and A56's CF5.

**The tiers:**
- **4:** fix now.
- **3:** a later story that reworks the code: Quick Item Checkbox Behaviors, sequenced after the epic, or Board Rework, which Nathan hasn't scheduled.
- **2:** a hardening story, or a later epic's decisions doc.
- **1:** dropped. The next epic audit reads this audit's Close-out for matching (D9), so a dropped finding comes back as this ruling, not as a new one.

**Pulled forward:** a cheap item beside a 4, in a file the batch already opens, needing no ruling.

### 4 — Fix now

| ID | Item | Batch |
|---|---|---|
| A1 | `ItemDetailPanel.tsx::saveDesc` sends `description: newDesc ?? undefined`, so clearing a description in the Sheet never clears it. Send `null`, with a Vitest | 2 |
| A2–A14 | 13 comments wrong about the code. A13 is fixed in the comment, which marks `attachment_added` and `action_triggered` as reserved and unwritten, since `schema.ts:228-229` is a comment | 2 |
| A15, A16 | Two rulings recorded at their sites, a comment each: the Sheet's Attached controls show the stored flag, and `listHolds` is apart from `partitionActiveItems` on purpose | 2 |
| A27 | `itemTree.ts::parentRefusal` (`:179`) writes its existence check out, where `.claude/guides/database.md` names `existsById` for a body reference | 2 |
| A28 | The move's "… required" message is written in `schemas/items.ts:154` and `schemas/projects.ts:73`, while `placementFields.ts`'s header says the placement messages live there. An `intentRequiredError(valueFields)` there, each message's text unchanged | 2 |
| A33 | The item PUT stores `agentId` as taken off `req.body` (`routes/items.ts:262`), where `server/AGENTS.md` says never to. Use `agentField.value` | 2 |
| A56 (CF5) | `mcpTools.ts:8` cites "CF5", which only an archived doc defines. A comment fix | 2 |
| TP1 | TC-6.23: a write that keeps a Free item's position reindexes nothing. It's the epic's own rule, on the commonest writes, a status or a Tracking change, and untested it's a gap in the coverage review | 1 |

### Pulled forward

| ID | Item | Batch |
|---|---|---|
| A24 | The Sheet's `saveTitle` and `saveDesc` both end in `handleItemUpdated(updated)`, in place of picking fields out of the answer. A1 rewrites `saveDesc` | 2 |
| A25 | `ItemDetailPanelContentProps` becomes `Omit<ItemDetailPanelProps, 'itemId'> & { itemId: string }`, so a prop added to the outer type can't be dropped silently. In A1's file | 2 |
| A56 (a test note) | `ItemDetailPanel.test.tsx:207-210` hand-rolls `client/src/test/heldPromise.ts::held` (job 3's note). A swap in the test file A1 opens, so a run checks it | 2 |

### 3 — A later story

- **[Quick Item Checkbox Behaviors](../tech-debt-stories/quick-item-checkbox-behaviors.md),** which reworks the Card, its Stubs and the checkbox write: A31, a Card's section of Stubs set up twice; A34, `useBoardDnd.ts`'s four concepts; A37, `KanbanCard.tsx`'s section open state.
- **[Board Rework](../tech-debt-stories/board-rework.md),** which reworks the column frame and the board's lists: A17, Unsorted's label classes; A32, the empty-column message written twice; A19, the board answer's lists kept in four places; A38, `BoardView.tsx`'s workphase handlers. A17 was Fix Now in the report, and its Triage lean was this home: nothing shows it today, and the frame is due to change.

Each landed in its story's Inbound deferrals.

### 2 — Hardening, or a later epic's decisions doc

- **[Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md),** beside its #21, #22 and #24 from Story 5's close. Each is a pair of copies that agree:
  - A20 with A22, the Attached chain walked twice and its row typed three ways;
  - A21, `routes/workflows.ts::addDepths`;
  - A29, `resolveAfterTarget`'s query run twice.
- **[Epic 7's decisions](../epic-7-decisions.md), Q7:** A23, the Sheet's depth read with no guard for a mid-read answer; A30, the Sheet's type pill written twice; A39, `ItemDetailPanel.tsx`'s split. The Sheet is a placeholder that epic designs.
- **[Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md):**
  - TP2, ATT-1.16's entry, which now names the forced stop;
  - the test notes A56 lists outside this audit's scope: `useItemManagement.test.ts:143-144`'s hand-rolled `held`, `sessionAt` in three specs, and the empty `CardListRenderProps` in two.

Each landed in its home.

### Covered by

- **A43–A50:** no action. A47's detail (the ShortCard's description class) is added to Quick Item Checkbox Behaviors' #25. A48's (`drag-7-modal-hold.spec.ts:56-57` hard-codes `288 + 16`) is added to Board Rework's column-width entry.
- **A51:** one clause added to [MVP Deferrals](../mvp-deferrals.md)' "Dragging a project in the sidebar before the project cap is read": the tiers are classified at pickup with no cap, while the cue and the release read it live, so they disagree once the cap lands. It's evidence added to an existing entry, which the landing role writes (`.claude/guides/deferral.md`); only adding or removing an entry is Nathan's. No code changes.
- **A56's trim comment** (`schemas/projects.ts:90-91`) is API Request Hardening's OQ17.

### 1 — Dropped

- **Structural seams, each to take when its file is next reworked:** A35 (`dragCollision.ts`), A36 (`dragChrome.tsx`), A40 (`hierarchy.ts`'s overlay), A41 (`schemas/items.ts`'s hierarchy layer) and A42.
- **A26 and A18** (Nathan, 2026-12-24, Open questions): `useProjectCollection.ts:44`'s second `CreateProjectInput`, and the `{ gap, depth }` slot type written inline six times. Each would put code into a file whose only change in Batch 2 is a comment fix, A3's `useProjectCollection.ts` and A9's `descendantsProjection.ts`, and audit-workflow §8 keeps those comment-only.
- **A55:** `workflowItems.ts`'s name over-promises.
- **A56's small notes:**
  - `itemCreate.ts:137`'s redundant `isAttachedChild` wrap;
  - `columnRanges.ts::validateColumnRange`'s HTTP shaping;
  - `transportTypes.ts`'s agent-aliases comment, which reads correctly above `CreateAgentInput`;
  - the two `AGENTS.md` wordings.
- **TP3:** the two suites' retitles and the item-sheet index. They ask for nothing beyond ATT-1.16's link text, fixed with TP2.

A52, A53 and A54 are Informational and ask for nothing.

## Fix batches

*The Architect (2026-12-24). Each batch gets its Code map, Results and Review log here, as a close doc's do. The coverage review runs between Batches 1 and 2, so Batch 2's changes are protected by settled coverage (D10). Its 4s, if any, join Batch 2, or a Batch 3 for Playwright.*

### Batch 1 — TC-6.23's test *(the QA Engineer)*

- **Holds:** TP1.
- **The test:** one carrying TC-6.23, by the test coverage workflow. TC-6.19's, the drop into Done at the same threshold, is in `server/tests/routes/items.status.test.ts`, which is its likely home. The case's four writes each name no placement, and each checks the written item's position, every other position and `reindexed`. The catalog's status is the Reconciler's.
- **If the test fails,** the code breaks the rule. Stop, and the fix joins Batch 2.
- **The stop:** `npm run check`, then `npm run test:e2e:area -- TC`, and a stop for Nathan's review and commit.

*The QA Engineer, at the stop (2026-12-24).*

#### Code map

- **`tests/api/itemPlacement.spec.ts`:**
  - the test "TC-6.23: a write that keeps a Free item’s position reindexes nothing, though the next append would cross the magnitude threshold";
  - two spec-local observation helpers: `positionsIn`, every item `GET /workflows/:id/items` lists, with its position; and `everyItemPosition`, every item `readApiState` reaches, with the position `GET /items/:id` answers;
  - the header's last sentence, which now names what an edit or a move that names no placement keeps.
- **The layer** is a Playwright API test, where the plan named `server/tests/routes/items.status.test.ts` as the likely home. `reindexed` is what an API caller sees, and the persona writes a new Vitest test only for a case held off at the surface, once Nathan approves. No helper or fixture changed: the positions are pinned through `seed.ts::seedPositionedItems`.

#### Results

- **Trees:** start `e37a61ab9ee76058418586d9528b62db87f7381b`. The Test Reviewer's last pass judged `4f7b7e10c3db28d0576879c848f1cc8125ea4516`, and the spec hasn't changed since.
- **TC-6.23: authored, green.** It stays `Open` until the coverage review.
  - **The test:** one setup for each kind, edit and move. WF holds Todo and Doing, with Free items saved as Workflow: A and X Active in Todo, at 1100 and 1150; Y and B in Backlog, at 1175 and 1200. Four items put the threshold at 1000, so the next append crosses it.
  - **The writes:** the case's four. The first is always a move, since the case names one. The other three go by the setup's kind.
  - **After each write:**
    - the answer shows what the write names, and the written item's position as it was;
    - `reindexed` is absent or `[]`;
    - every item's position, across every workflow and board, is as it was.
  - **The Given:** each item's status, workphase, Tracking choice and position are read before the writes, and so is WF's list of exactly those four.
  - **The closing create:** it names no placement and must disclose a reindex naming all four items. That shows the order was still past the threshold.
- **§3 row:** a new test, so the Test Reviewer now and the coverage review at the close.
- **Runs:**

  | Run | Result | Time |
  |---|---|---|
  | The test alone, first form | pass | 318 ms |
  | Its file, first form | 5 pass | TC-6.23 186 ms |
  | The test alone, after the review fixes | pass | 1,425 ms |
  | Its file, after the review fixes | 5 pass | TC-6.23 1,316 ms |
  | `npm run check` | passed, every stage | 216 s |
  | `npm run test:e2e:smoke` | 28 passed | 34 s |
  | `npm run test:e2e:area -- TC --only` | 206 passed, 8 skipped, 0 failed | 212 s; TC-6.23 2,090 ms |

  - **The time rose** when the position check widened to every item `readApiState` reaches. It's a new test, so it has no earlier green run to compare with, and it's under the 4-second signal.
  - **The 8 skips** are tests already skipped in `tests/ui/`, which this batch didn't touch.
  - **No known reds, and no accepted checker failures.**
- **Reports:** `tests/output/qae-e4a-b1-smoke.json` and `tests/output/qae-e4a-b1-area.json`. The single-file runs are in `qae-e4a-b1-alone.json`, `-alone-2.json`, `-file.json` and `-file-2.json`.
- **The Test Reviewer:** the gaps from its dissection are fixed, and its confirming pass closed both, with no regression. No cost verdict and no proposed mapping.
- **The Reconciler wasn't run.** TC-6.23's status and Automation line need the coverage review's "Proves the case" verdict, and a verdict given while the test is written isn't evidence for them (`.claude/guides/test-coverage-workflow.md` §3, §8). The coverage review's Scope names TC-6.23.
- **The desk wasn't asked.** The Then gives a concrete value for each clause.

#### Review log

- **The Code Reviewer, fresh, on the spec's diff:**
  - two findings:
    - a Fix: name the Given's object before the call (`code-readability.md`). Done.
    - a Consider: the header's sentence didn't say what's kept, and didn't name an edit. Taken: "what an edit or a move that names none keeps: the item's position, with no reindex".
  - Its confirming pass: "The earlier findings are resolved and the fixes introduced nothing new. No findings."
  - `/code-review` didn't run, since no shared test infrastructure changed.
- **The Test Reviewer, dissection, tree `f58a32017e930a7655555f7f5e0b0de57aec9855`,** word for word:

  > **Test Reviewer, a review while tests are written, first pass. Tree f58a32017e930a7655555f7f5e0b0de57aec9855**
  >
  > The brief is in form. It gives no reasons and argues no verdict.
  >
  > What I read: TC-6.23 in `docs/test-plans/item-positioning/part-6-active-done-split.md`; wiki item-positioning §2.1, §5 and §5.1; wiki positioning §6 and §7; the test at the end of `tests/api/itemPlacement.spec.ts` with its local helper `positionsIn`; and the helpers it uses in `tests/helpers/seed.ts`, `tests/helpers/itemStatusSetup.ts` and `tests/helpers/apiSurfaceState.ts`. I read no app source.
  >
  > ## TC-6.23: Test gap (two narrow clauses). Every other clause is proved.
  >
  > Test: `tests/api/itemPlacement.spec.ts`, "TC-6.23: a write that keeps a Free item's position reindexes nothing, though the next append would cross the magnitude threshold". It runs once per kind in `KINDS`. The first write is always a move, and the other three are sent as edits in one pass and as moves in the other.
  >
  > **Given, proved before the When:**
  > - A, X, Y and B are created and pinned at 1100, 1150, 1175 and 1200. For each, `fetchItem` asserts it is Free (`parentId: null`, `isAttached: 0`), in the project, saved as Workflow, has the status and workphase the case names (X Active in Todo, Y Backlog with no workphase) and has its pinned position.
  > - `positionsIn` (header: "Every item GET /workflows/:id/items lists, by id, with the position the API answers for it") asserts with `toEqual` that WF lists exactly these four. So nothing else is in WF.
  > - The clause "where the next append would cross the magnitude threshold" is asserted through the app only at the end. A create with no placement must come back with `reindexed` naming all four ids. I accept this under the Given-before-When rule, for two reasons:
  >   - Running that append first would spend the Given.
  >   - The test asserts after every write that WF's list and positions are what they were at the start. So the final append runs on the start state, and the test can't pass from a wrong starting state.
  > - The magnitude threshold is never pinned as a number in an assertion. The comment's `max(1000, 4 + 100)` only explains the seeded values, and the app itself confirms the crossing.
  >
  > **When, each write with no placement, in the case's order:**
  > 1. A move with only `workphaseId: Doing` for X.
  > 2. Only `status: backlog` for X.
  > 3. Only `status: active` for Y. The answer is asserted to carry `workphaseId: todo.id`, which proves "filing it in Todo".
  > 4. Only `trackingMode: quick` for Y. The answer is asserted to carry `workphaseId: null`, which proves "clearing its workphase".
  >
  > Each answer is also matched on the fields the write named (`toMatchObject({ ...data, ...lands, ... })`).
  >
  > **Then:**
  > - **"The written item's position is as it was before the write": proved.** The answer is matched on `position: before[id]`, and `before` comes from the API through `positionsIn` just before the write. The read-back afterwards (`positionsIn(...)` `toEqual(before)`) also covers the written item.
  > - **"No other item's position changes": test gap.** The test observes only WF's items (`positionsIn(request, workflow.id)`). The Then says no other item, and the database holds others: the reset seed's items, and in the second pass the first pass's workflow and items. A write that renumbered another scope would pass. A cheap fix: compare the positions of every item `readApiState` reaches, before and after each write, leaving out the written item (it already reads every workflow's items, every board's, and their children). If the Planner meant only WF's items, the Then could say so, and this becomes a case wording point instead.
  > - **"The answer discloses no reindex: `reindexed` is absent or empty": test gap, minor.** `expect(answer.reindexed ?? [], step).toEqual([])` also passes when `reindexed` is `null`, which is neither absent nor empty. An assertion that accepts only `undefined` or `[]` would match the Then exactly.
  > - **The closing sentence, "A write that drops a position is TC-6.19's",** is a pointer and needs no test here.
  >
  > The extra assertions go beyond the Then without contradicting it: the fields each write named, the closing append's disclosure, and sending the last three writes as both edits and moves.
  >
  > **Rule:** wiki item-positioning §2.1 settles all four writes: the workphase-only change, Backlog to Active and back, and the Tracking change each keep the position. Its last paragraph says a write that keeps a position reindexes nothing and discloses nothing, even when the next append would cross the threshold. No rule gap.
  >
  > ## Corrections after a red run
  >
  > None in the brief.
  >
  > ## Held-off cases
  >
  > None.
  >
  > ## Proposed mappings
  >
  > None. The test carries TC-6.23 in its title and runs through the API surface, so it counts as it is.
  >
  > ## Cost verdicts
  >
  > None. The test shows none of the signals: it is an API test with no UI, no clocks, no gestures and no corrections. Its exact positions are the case's own Given and Then.
  >
  > ## Deferred
  >
  > None.

  The fixes:
  - each write's check reads `everyItemPosition`, before and after;
  - the disclosure check is `if ('reindexed' in answer) expect(answer.reindexed, step).toEqual([])`.
- **The Test Reviewer, confirming pass, tree `4f7b7e10c3db28d0576879c848f1cc8125ea4516`,** word for word:

  > **Test Reviewer, a review while tests are written, confirming pass. Tree 4f7b7e10c3db28d0576879c848f1cc8125ea4516 (last pass f58a32017e930a7655555f7f5e0b0de57aec9855)**
  >
  > Both gaps are closed and there's no regression. Test: `tests/api/itemPlacement.spec.ts`, "TC-6.23: a write that keeps a Free item's position reindexes nothing, though the next append would cross the magnitude threshold".
  >
  > ## Gap 1, TC-6.23, "no other item's position changes": closed.
  >
  > - **The new observation:** each of the four writes now compares `everyItemPosition(request)` before and after with `toEqual`.
  >   - The helper's header says what it reads: every item `readApiState` reaches, and the position `GET /items/:id` gives for each.
  >   - In `tests/helpers/apiSurfaceState.ts`, `readApiState` collects ids from every workflow's items list, every board's answer, and each item's children. It then reads each item through `GET /items/:id` into `details['item/<id>']`.
  >   - `canonical` keeps those keys, so the helper's `item/` filter gets every item that is reached.
  > - **What it covers:** the clause is now observed beyond WF. That includes the seed data's items and, in the second pass, the first pass's workflow.
  > - **What it doesn't reach:** an item that no workflow's list or board shows, and that isn't a child of one that is. The helper's header says where its reach ends.
  >
  > ## Gap 2, TC-6.23, "`reindexed` is absent or empty": closed.
  >
  > `if ('reindexed' in answer) expect(answer.reindexed, step).toEqual([]);` accepts the field absent or `[]`, and rejects `null` or any other value. That matches the Then exactly.
  >
  > ## Regressions
  >
  > None.
  >
  > - **"The written item's position is as it was":** still asserted on the answer, as `position: before[id]`. `before` now comes from `everyItemPosition`, which reaches X and Y because WF lists them. The read-back after each write still covers the written item, inside the full-map `toEqual`.
  > - **The Given:** the per-item check that now names `expected` first asserts the same fields as before. The `positionsIn` check that WF lists exactly the four items, and the closing append's disclosure of all four ids, are unchanged.
  > - **The file header's new last sentence:** a comment change only.

### The coverage review *(the QA Engineer)*

*The QA Engineer, 2026-12-24.* Run as the amendment "How the batches run" gives it, with no follow-up round in this run.

#### Results

- **Trees:** start `90f13354c61f850249dce2670c1dd1c002ed4e4f`, which is `ced081be` plus the untracked `docs/audits/epic-4-scopes/`. The green run, the coverage report and the review all judged that tree. The range runs from `5a259110cef4af834b7921d44478a29a8269c1fe`, the tree Story 5.1's coverage review judged.
- **The Scope's cases:**

  | Case | Status after the review | The verdict |
  |---|---|---|
  | TC-6.23 | `Automated` (was `Open`) | Proves the case: `tests/api/itemPlacement.spec.ts`, dissected |
  | ATT-1.16 | `Open` | Test gap: no test carries it. Its routing to Drag Automation Hardening stands |
  | TREE-1.14 | `Open` | Test gap: the deferred Coder work in Drag Automation Hardening's Batch 4g is still undone |
  | TREE-9.4 | `Open` | Test gap: two of the internal test's scenarios expect a value the Then contradicts, and the deferred fixture fix is still undone |
  | DRAG-4.23 | `Open` | Test gap: the hold past the full zoom-in hold is unasserted, as Drag Automation Hardening's slice 3 says |

  - **The whole catalog:** the coverage report flags nothing.
  - **The Review log's open verdicts:** none. Batch 1's two test gaps are resolved, and the review agrees.
- **The green run:**

  | Run | Result | Report |
  |---|---|---|
  | `npm run test:e2e`, first | 815 passed, 1 failed, 0 flaky, 20 skipped | `tests/output/qae-e4a-cr-full-1.json` |
  | DRAG-7.16 at the bottom edge, alone, five times | 5 passed | `tests/output/qae-e4a-cr-d716-repeat.json` |
  | `tests/ui/drag-7-modal-hold.spec.ts`, whole | 29 passed, 2 skipped | `tests/output/qae-e4a-cr-d716-file.json` |
  | `npm run test:e2e`, the green run | 816 passed, 0 failed, 0 flaky, 20 skipped, 533 s | `tests/output/qae-e4a-cr-full.json` |
  | client Vitest, `npx vitest run` | 1,327 passed | `tests/output/qae-e4a-cr-vitest-client.json` |
  | server Vitest, `npx vitest run` | 1,711 passed | `tests/output/qae-e4a-cr-vitest-server.json` |

  - **The first run's red:** "DRAG-7.16: a modal kept inside the window at the bottom edge reads the ghost afresh from the cursor". It expected the projection `3:3:true` and read `8:3:true`.
    - No standby in the System log during the run: no Kernel-Power events.
    - The test has a flake history: it failed in six earlier reports in `tests/output/`, and Story 10's flake investigation reads it (`docs/archive/story-10-drag-flake-investigation.md`).
    - Its spec file didn't change in the range.
    - It isn't a known red. It's a proposed Triage entry in the return.
  - **Times:** against `tests/output/qae-s51-c73-full.json`, the last green full run, the 815 tests in both sum to 1,978.9 s against 1,968.6 s. None is slower by more than half its time and 3 s. TC-6.23 is the one new test, at 2.2 s.
- **The coverage report:** `tests/output/qae-e4a-cr-catalog.md`, on the green run's tree. It finds no lost coverage, no `Manual` case a running test carries, no stale Automation line, no case with two statuses and no field it can't read. Totals: 660 `Automated`, 35 `Open`, 11 `Manual` and 3 `Planned`, of 709.
  - **After the Reconciler's writes:** `tests/output/qae-e4a-cr-catalog-after.md` flags nothing either. Totals: 661 `Automated`, 34 `Open`, 11 `Manual` and 3 `Planned`, of 709, the review's totals.
- **The saved review:** `docs/audits/coverage-review-epic-4.md`, which matches the reviewer's report byte for byte, line endings aside.
- **The Reconciler's writes:** TC-6.23's status, both on its own line and in its suite's table, and its Automation line, `tests/api/itemPlacement.spec.ts`, in `docs/test-plans/item-positioning/part-6-active-done-split.md`. It sent nothing back.
- **Stamps:** none, since the review lists none to add.
- **What it leaves open:** the review's gaps, test-quality concerns and notes are proposed Triage entries in the return, for Nathan after Batch 2. It proposes no internal mapping, no `Manual` call, no reopening and no candidate case.
- **The gate, after the writes and this section:** `npm run check:docs`, 0 hits in 685 files. Then `npm run check` from the repo root passed all eight stages, with no accepts. Its 7,843 s include the machine's standby from 18:53 to 21:04 (Kernel-Power 506 and 507), which began before the run and paused it.
- **Next:** the Orchestrator's commit check, then Batch 2.

#### Review log

- **The Test Reviewer, fresh and cold, the coverage review, tree `90f13354c61f850249dce2670c1dd1c002ed4e4f`.** The brief, word for word:

  > **The coverage review at Epic 4's close.** You are a fresh Test Reviewer, spawned cold. Follow `.claude/agents/test-reviewer.md` and `.claude/guides/test-coverage-workflow.md` §4, §5 and §7. Your message back is the report, in §7's sections; the Reconciler saves it word for word as `docs/audits/coverage-review-epic-4.md`. Every path below is under `C:\Users\natha\Dev\KanbanApp` unless it's absolute.
  >
  > ## Tree
  >
  > - **The tree to judge:** `90f13354c61f850249dce2670c1dd1c002ed4e4f`, the green run's tree, taken through a temporary index so it counts untracked files. It is commit `ced081be` (tree `5db19d07`) plus the untracked folder `docs/audits/epic-4-scopes/`, which holds no test or catalog file.
  > - **The range:** tree `5a259110cef4af834b7921d44478a29a8269c1fe` → `90f13354c61f850249dce2670c1dd1c002ed4e4f`. `5a259110` is the tree Story 5.1's coverage review judged (`docs/archive/coverage-review-story-5-1.md`). That review stands for its own range.
  >
  > ## The plan
  >
  > The plan is `docs/planning/epic-4-stories/epic-4-audit.md`. Read only these parts of it:
  > - **The Scope:** the last Amendments entry, "2026-12-24 — How the batches run (Orchestrator)", its bullet "The coverage review" and the three under it. Word for word:
  >   > **Its Scope:** TC-6.23 and ATT-1.16, which the test-plan pass added and revised; TREE-1.14, TREE-9.4 and DRAG-4.23 (the roadmap's close section); the whole catalog, through the coverage report; and the open verdicts in this plan's Review log.
  >
  >   "The roadmap's close section" is `docs/planning/epic-4-stories/epic-4-roadmap.md`, "### The close". Its paragraph on the three cases, word for word:
  >   > The close's Reconciler run also settles three cases whose tests carry their IDs while the catalog shows them `Open` (Story 3's code quality audit, routed here by Nathan, 2026-12-17). Their tests predate Story 3, and no story's coverage review has judged them. Each needs the Test Reviewer's verdict first.
  >   > - **TREE-1.14:** `client/src/components/sidebar/useProjectDragReorder.test.ts` and `client/src/App.pendingMove.test.tsx`.
  >   > - **TREE-9.4:** `client/src/components/sidebar/useProjectCollection.test.ts`. Drag Automation Hardening's "Batch 4g — deferred Coder work" holds both TREE cases' deferred work. If the verdict finds it still undone, they stay `Open` with it.
  >   > - **DRAG-4.23:** `client/src/components/workflow/dragCollision.test.ts` and `popSession.test.ts`.
  >
  >   "The test-plan pass" is `docs/planning/epic-4-stories/epic-4-test-plan-pass.md`, its "Cases added" and "Cases revised" bullets.
  > - **The Review log:** "## Fix batches", "### Batch 1 — TC-6.23's test", "#### Review log" (lines 270–364 at this tree). It holds the Code Reviewer's notes, the Test Reviewer's dissection of TC-6.23's test at tree `f58a32017e930a7655555f7f5e0b0de57aec9855`, and its confirming pass at tree `4f7b7e10c3db28d0576879c848f1cc8125ea4516`. `tests/api/itemPlacement.spec.ts` hasn't changed since `4f7b7e10`.
  > - **Mappings Nathan declined:** none in this plan.
  >
  > ## The coverage report
  >
  > `npm run report:catalog -- --out tests/output/qae-e4a-cr-catalog.md`, run on the tree above. The file is `tests/output/qae-e4a-cr-catalog.md`. Its command-line output:
  >
  > ```
  > > kanbanapp@1.0.0 report:catalog
  > > node scripts/report-catalog/main.mts --out tests/output/qae-e4a-cr-catalog.md
  >
  > report-catalog: wrote tests/output/qae-e4a-cr-catalog.md
  > ```
  >
  > ## The record of the green run
  >
  > - **The full Playwright suite,** `npm run test:e2e`, at tree `90f13354c61f850249dce2670c1dd1c002ed4e4f`: exit 0, 816 passed, 0 failed, 0 flaky, 20 skipped. Report: `tests/output/qae-e4a-cr-full.json`.
  > - **The client Vitest suite,** `npx vitest run` in `client/`, the same tree: exit 0, 1,327 tests passed, 0 failed. Report: `tests/output/qae-e4a-cr-vitest-client.json`.
  > - **The server Vitest suite,** `npx vitest run` in `server/`, the same tree: exit 0, 1,711 tests passed, 0 failed. Report: `tests/output/qae-e4a-cr-vitest-server.json`.
  > - **An earlier full run on the same tree,** `tests/output/qae-e4a-cr-full-1.json`, failed one test, "DRAG-7.16: a modal kept inside the window at the bottom edge reads the ghost afresh from the cursor" (`tests/ui/drag-7-modal-hold.spec.ts`), with 815 passed and 20 skipped. That test then passed five times of five alone (`tests/output/qae-e4a-cr-d716-repeat.json`), and its file passed whole, 29 passed and 2 skipped (`tests/output/qae-e4a-cr-d716-file.json`), before the green run above.
  >
  > ## The range's diffs
  >
  > In `C:\Users\natha\AppData\Local\Temp\claude\s\379388446928\scratchpad\`:
  > - `cr-diff-files.txt`: `git diff --name-status 5a259110 90f13354`, every file;
  > - `cr-diff-tests.patch`: the test files' diff, over `tests/`, `server/tests/`, `client/src/**/*.test.ts(x)` and `client/src/test/`;
  > - `cr-diff-catalog.patch`: the catalog's diff, over `docs/test-plans/`.
  >
  > No file under `docs/wiki/` changed in the range.
  >
  > ## Held-off cases, corrections after a red run, and Vitest changes listed by the Coder
  >
  > None handed to this review.

  **Its report** is saved word for word as `docs/audits/coverage-review-epic-4.md`, at tree `90f13354c61f850249dce2670c1dd1c002ed4e4f`. In short:
  - **TC-6.23:** "Proves the case. Open → Automated."
  - **ATT-1.16, TREE-1.14, TREE-9.4 and DRAG-4.23:** each a "Test gap. Stays Open." "All four are test gaps, routed to Drag Automation Hardening, which already holds each one." "There are no case gaps and no rule gaps in the range."
  - **Review Log Answers:** "No verdict in the Review log is still open."
  - **Stamps, internal mappings, `Manual`, reopenings and candidate cases:** "None."
  - **Test Quality Concerns, "leaning defer":** TREE-9.4's X scenarios; TREE-1.14's App test observing through its own mock; DRAG-4.23's clock-test title; DRAG-7.16's red in the first run, "a note, not a verdict"; and Story 5.1's concern 2 on DRAG-5.24, "resolved in this range".
  - **Totals:** 661 `Automated`, 34 `Open`, 11 `Manual`, 3 `Planned`, of 709.
- **The Reconciler**, after the review. The brief, word for word:

  > **A close's coverage review: Epic 4.** Follow `.claude/agents/test-reconciler.md` and `.claude/guides/test-coverage-workflow.md` §7 ("Then the Reconciler") and §8. Paths are under `C:\Users\natha\Dev\KanbanApp` unless absolute.
  >
  > ## 1. Save the report
  >
  > The fresh Test Reviewer's report, word for word as it sent it, is in `C:\Users\natha\AppData\Local\Temp\claude\s\379388446928\scratchpad\cr-report.md`. Save it word for word as `docs/audits/coverage-review-epic-4.md` (a new file). Change nothing in it.
  >
  > ## 2. The writes it lists
  >
  > The report's "Coverage Report Findings" lists one case's writes, and its "Coverage Mapping" gives the verdict:
  >
  > - **TC-6.23** (`docs/test-plans/item-positioning/part-6-active-done-split.md`):
  >   - its status `Open` → `Automated`, on the case's own line and in its suite's summary table;
  >   - its `**Automation test:**` line: `tests/api/itemPlacement.spec.ts`.
  > - **Evidence:** the report's verdict "**TC-6.23 — Proves the case. Open → Automated.**", given by this coverage review at tree `90f13354c61f850249dce2670c1dd1c002ed4e4f` (the report's "## Tree"), on the test `tests/api/itemPlacement.spec.ts`, "TC-6.23: a write that keeps a Free item’s position reindexes nothing, though the next append would cross the magnitude threshold".
  > - **The test since that tree:** unchanged. The working tree's snapshot id now is still `90f13354c61f850249dce2670c1dd1c002ed4e4f`, and `git status --short` shows only the untracked `docs/audits/epic-4-scopes/`, which holds no test.
  >
  > The report lists no other write: "Stamps to Add", "Proposed Internal Mappings", "Proposed Manual" and "Proposed Reopenings" are all "None", and the four other Scope cases (ATT-1.16, TREE-1.14, TREE-9.4, DRAG-4.23) stay `Open`, which is their status now.
  >
  > ## 3. The coverage report
  >
  > `npm run report:catalog -- --out tests/output/qae-e4a-cr-catalog.md` on that tree, read it at `tests/output/qae-e4a-cr-catalog.md`: no lost coverage, no Manual case a running test carries, no stale Automation line, no case with two statuses, no field it can't read. Totals 660 Automated, 35 Open, 11 Manual, 3 Planned, 0 Pending PO, of 709.
  >
  > ## Your message back
  >
  > What you wrote, with the evidence for each; anything you didn't write and why; and the totals after your writes.

  **Its reply,** in short: it saved the report and made TC-6.23's three writes, the summary row, the case's own status line and the Automation line, citing the verdict at `90f13354`. It wrote nothing else, and it left STAT-10.1, a `Planned` case, to the Test Planner. Totals after its writes: 661, 34, 11, 3, of 709. It retyped the report instead of copying it, so the QA Engineer diffed the saved file against the source: they're identical.
- **The desk wasn't asked,** since no reading question came up. **The Code Reviewer wasn't spawned,** since no test code changed.

### Batch 2 — Comments, rulings and the Sheet's description *(the Coder: client and server code, and Vitest)*

Runs once the coverage review settles.

**Comment-only files.** Each stays comment-only (audit-workflow §8):

| File | Finding |
|---|---|
| `client/src/components/BandGuides.tsx` | A2 |
| `client/src/components/sidebar/useProjectCollection.ts` | A3 |
| `client/src/components/InlineItemForm.tsx` | A4 |
| `client/src/lib/hierarchy.ts` | A5 |
| `client/src/components/workflow/DragSessionContext.ts` | A6, A7 |
| `client/src/components/workflow/AGENTS.md` | A8, under the code-comments rules |
| `client/src/components/workflow/descendantsProjection.ts` | A9 |
| `client/src/components/workflow/itemListOps.ts` | A10, A16 |
| `client/src/components/workflow/useBoardLoad.ts` | A11 |
| `client/src/components/workflow/useItemManagement.ts` | A12 |
| `client/src/components/item-detail/ParentSection.tsx`, `ChildrenSection.tsx` | A15 |
| `server/src/db/schema.ts` | A13 |
| `server/src/routes/workphases.ts` | A14 |
| `server/src/lib/mcpTools.ts` | A56 (CF5) |

**Code files, with each change's size and risk:**

| File | Finding | Size and risk |
|---|---|---|
| `client/src/components/ItemDetailPanel.tsx` | A1, A24, A25 | A1 is one argument: an emptied description sends `null`. A24 makes the two saves fold the whole answer, as the Sheet's other sections already do. A25 is a type |
| `client/src/components/ItemDetailPanel.test.tsx` | A1's Vitest, the `held` swap | A new test that an emptied description sends `null` and draws empty. The swap keeps every assertion |
| `server/src/lib/itemTree.ts` | A27 | One call, the same check. `parentRefusal` runs on every create and move that names a parent |
| `server/src/schemas/placementFields.ts`, `schemas/items.ts`, `schemas/projects.ts` | A28 | One helper, and each message byte for byte as it is, which the server tests pin |
| `server/src/routes/items.ts` | A33 | One line, the same value: it has passed `parseReferenceField` |

**The stop:**
- the Coder's review checks;
- `npm run check`, and `npm run contracts:check` for A28's messages;
- one area run naming the areas the code reaches: `npm run test:e2e:area -- item-sheet TC TREE ATT`, for the Sheet's saves (A1, A24), the move's message for items and projects (A28), and the legal-parent check (A27);
- a stop for Nathan's review and commit.

*The Coder, at the stop (2026-12-24).*

#### Code map

**Comment-only files** (each still comment-only):
- `BandGuides.tsx` (A2): the ghost row is `KanbanCard`'s root, drawn as a ShortCard, that is pinned to `SHORT_CARD_HEIGHT_PX`.
- `useProjectCollection.ts` (A3): a subproject's create opening its parent cites wiki project-tree §11.
- `InlineItemForm.tsx` (A4): `onSubmit`'s true fires `onDone`, which a caller typically uses to hide the form, and unmounting the form drops the draft. The form doesn't clear the draft itself.
- `lib/hierarchy.ts` (A5): `buildParentOptions`'s default suits a flat candidate list, such as the Sheet's same-project parent picker.
- `DragSessionContext.ts` (A6, A7): the header lists `firstWorkphaseId`. `useIsLockedAtCard` drops the count ("A Card reads it for:"), adds the `zoomedItem` read, and names `HierarchyModal.tsx` as another reader.
- `workflow/AGENTS.md` (A8): `dragTuning.ts` holds every tunable threshold and overlay value, with no "band".
- `descendantsProjection.ts` (A9): `seedFor` points to `useProjectDragReorder.ts::placementAt`.
- `itemListOps.ts` (A10, A16):
  - `Placement.workphaseId` and `status` drop "when it doesn't change". A card list's placement names each even where it's the item's own, and the move request leaves an unchanged one out (`dragRequest.ts::requestFor`).
  - `status` also names the Stub's origin, which omits it.
  - `listHolds` gains its ruling: it's deliberately separate from `boardContents.ts::partitionActiveItems`, because the board sorts items as drawn, with pending placements and the rendered Tracking choice.
- `useBoardLoad.ts` (A11): `loadBoard`'s synchronous part is `setLoading(true)`.
- `useItemManagement.ts` (A12): each section disables at most its own control (a child's Attached toggle disables none).
- `ParentSection.tsx`, `ChildrenSection.tsx` (A15): a JSX comment at each Attached control. It shows the stored flag, not `isStub`, because it edits that flag.
- `schema.ts` (A13): `attachment_added` and `action_triggered` are reserved, and nothing writes either.
- `routes/workphases.ts` (A14): the delete's items show in the unsorted bucket, under "Unknown workphase", or under "Active (no workphases)" when it was the workflow's last.
- `mcpTools.ts` (A56, CF5): the tag is replaced by its reason. The route refuses what it can't take, with a message the caller sees.

**Code files:**
- `ItemDetailPanel.tsx`:
  - A1: `saveDesc` sends `description: newDesc`, so an emptied draft sends `null`.
  - A24: `saveTitle` and `saveDesc` end in `handleItemUpdated(updated)`, and its comment names them as callers.
  - A25: `ItemDetailPanelContentProps` is `Omit<ItemDetailPanelProps, 'itemId'> & { itemId: string }`.
- `ItemDetailPanel.test.tsx`: A1's test, in a new `describe`, "the Sheet’s description". Also the `held` swap in `reparentedUpAndBackWithTheFirstReadHeld`.
- `itemTree.ts` (A27): `parentRefusal` calls `getOrNotFound.ts::existsById`.
- `placementFields.ts`, `schemas/items.ts`, `schemas/projects.ts` (A28): `intentRequiredError(valueFields)` builds the move's "… and/or side (with or without anchorId) required". It puts a comma before "and/or" only for a list of several fields, so both messages are unchanged byte for byte. The API compatibility snapshots pin them.
- `routes/items.ts` (A33): the PUT parses `req.body.agentId` and stores `agentField.value` (`const { value: agentId } = agentField`), beside the other fields. It's the same value, since the schema has no transform, and `''` is still refused.

#### Results

- **Trees:** start `f85ef9f508425c979d49bdab83c58fef2fcfdd00`. The reviews judged `45061779f182cbb9c5e52fedb541537b1349a514`. The end tree is in the return.
- **A1: reproduced, then fixed.** The new test failed against the old line, receiving `description: undefined` where `null` was expected, and passes against the fix.
- **Every other finding** is done as the Code map gives it.
- **Test changes, by `.claude/guides/test-coverage-workflow.md` §3:**
  - "the Sheet’s description" › "sends null for an emptied description, and draws it empty". **A new test**, outside the catalog: the Sheet's page states no rules, and its catalog has no suites. Its row is "a new test", but it carries no case, so no Test Reviewer verdict feeds a status (a Triage entry the Coder proposes, in its return).
  - the `held` swap in `reparentedUpAndBackWithTheFirstReadHeld`, shared by "ATT-10.9: stays disabled at the cap when the read after the first reparent lands after the read after the second" and "shows the current depth in the pills when an older read lands last". **An equivalent helper swapped in,** with the same state and every assertion. Check: a run of the file, which passed (20 tests).
- **ID-bearing Vitest tests whose assertions, Given or expected values changed:** none. ATT-10.9's first test changes only how it holds the read (the row above).
- **Runs:**

  | Run | Result |
  |---|---|
  | `ItemDetailPanel.test.tsx` | 20 passed |
  | A1's test against the old line (probe) | failed as expected, then restored |
  | `vitest related` on the server's changed files | 52 files, 1,683 passed |
  | `npm run check` | passed every stage, with no accepts |
  | `npm run contracts:check` | `openapi.json` and `generated.ts` current |
  | `npm run test:e2e:smoke` (`coder-e4a-b2-smoke.json`) | 28 passed, 0 failed, 0 flaky, 33 s |
  | `npm run test:e2e:area -- item-sheet TC TREE ATT --only` (`coder-e4a-b2-area.json`) | 447 passed, 1 failed, 9 skipped, 336 s |
  | The red test, five repeats (`coder-e4a-b2-d15-repeat.json`) | 20 passed |
  | Its file (`coder-e4a-b2-d15-file.json`) | 16 passed |
  | The area run again (`coder-e4a-b2-area-2.json`) | 448 passed, 0 failed, 0 flaky, 9 skipped, 320 s |

- **The one red was a flake.** It was "DRAG-1.5, DRAG-1.26, DRAG-1.28, DRAG-1.35, DRAG-3.22: one hold from column enters populated P with both Stub copies and whole-Card bounds" (`tests/ui/drag-layer-transitions.spec.ts`). It expected one `row` id and read another, after a 5 s wait.
  - The System log shows no standby (Kernel-Power) during the run.
  - The test has failed before, in `baseline-full.json`, `qae-s51-c72-full.json` and `trace-b1d-run2-retain.json`.
  - It then passed the repeats and its file, and the area run after them was green.
  - The batch changed only comments in the drag layer.
- **No test was noticeably slower.** Each of the first area run's 447 passes is within 1.5× or 1.5 s of its time in `qae-e4a-cr-full.json`.
- **No known reds, and no accepted checker failures.** No Playwright test broke, and nothing in `tests/` changed.

#### Review log

- **The Code Reviewer, fresh,** on `git diff f85ef9f5 45061779 -- client server`:
  - **Fix:** `InlineItemForm.tsx`'s "both callers" claimed a complete list. Done: "which a caller typically uses to hide the form".
  - **Consider:** `workphases.ts`'s "or under 'Active (no workphases)'" read as if that list were outside Unsorted. Taken: "in the board's unsorted bucket, under 'Unknown workphase', or under …".
  - **Consider:** A24 makes the two saves fold the whole answer into the Sheet, a behavior change rather than a comment error. Intended (A24).
  - Every other changed comment checked true. **The confirming pass:** "Confirmed. Both fixes are right, and neither introduced anything new."
- **`/code-review` at `medium`,** on the batch's files:
  - **"Important": a title or description save can now undo a newer change shown in the Sheet.** The whole answer carries the row's other fields, so an answer that lands after a later write's answer, a reparent's say, puts the older parent back in the Sheet. **Disputed, kept as the plan has it** (a Triage entry the Coder proposes, in its return). The board folds the same whole answer (`onUpdate`), numbered as it lands, so it already took the older parent in that order. A24 makes the Sheet and the board show the same row. Reverse landing is the hazard `useItemManagement.ts::foldSheetAnswer`'s comment states.
  - **Nit:** a title save's `parentId` check reads the `detail` it closed over, so a reparent that lands meanwhile starts one more depth read. No action. The extra read is sent after the reparent's answer, so it reads the latest depth. The Sheet's other sections close over `detail` the same way.
  - Nothing else: the messages, `existsById`, the `agentId` value and every comment checked out.

## Acceptance

- The report records the end SHA, and opens with the table Nathan approved and the features each file serves.
- Every chosen file had a Drift reader and a File Responsibility reader, and was in a Duplication job or the map; the table names each file in no job. The instructions instance read the five `AGENTS.md` files, and the map's nominated sections reached the jobs before they ran.
- Every required finding has a disposition, and every route has landed where it's named.
- After the last batch, the gate passes, and so does the E2E run its stop takes.

## Open questions

The Auditor's strategy review (2026-12-24) is resolved: Nathan accepted every proposal, and each is applied in the section it changes (Amendments).

- **For Nathan: A26 and A18 against audit-workflow §8** (the Architect, 2026-12-24). The close's list pulls both forward into Batch 2. Each would put code into a file whose only change there is a comment fix: A26 into `useProjectCollection.ts` (A3), and A18 into `descendantsProjection.ts` (A9), as well as `hierarchyPlacement.ts` and `useBoardDnd.ts`. §8 keeps a comment-only file comment-only, so the next audit gives it to the drift pass alone. *Lean (Architect):* drop both to 1. A26 is an unused duplicate, and A18's copies agree, which TypeScript checks where they meet. Either can ride along the next time its file's code changes.
  **Ruling (Nathan, 2026-12-24):** both dropped to tier 1, so the two files stay comment-only (The close's list).

## Triage

*The audit's required findings, each with its tier and lean (D9), by the report's numbers. Added by the Auditor, 2026-12-24.*

- **#1, clearing a description in the Sheet doesn't clear it** (Fix Now, correctness). `ItemDetailPanel.tsx::saveDesc` sends `description: newDesc ?? undefined`, so an emptied description is left out of the request, and the old text comes back. **Fix:** send `null`, plus a Vitest. One line in one file, with its test. **Lean: take.** A user hits it in ordinary use, and the edit is lost, though the line predates the epic. **Owner:** the Coder.
  **Ruling (Nathan, 2026-12-24, the close's list):** taken, tier 4, in Batch 2, with A24 and A25 pulled forward.
- **#2–#14, comments wrong about the code** (Fix Now, drift). Each fix is one or two lines, and comment-only:
  - #2: `BandGuides.tsx:18-21`;
  - #3: `useProjectCollection.ts:142`;
  - #4: `InlineItemForm.tsx:25-27`;
  - #5: `hierarchy.ts:248-249`;
  - #6 and #7: `DragSessionContext.ts:1-3` and `:161-170`;
  - #8: the drag layer's `AGENTS.md:195-196`;
  - #9: `descendantsProjection.ts:253-254`;
  - #10: `itemListOps.ts:44-59`;
  - #11: `useBoardLoad.ts:109`;
  - #12: `useItemManagement.ts:201-202`;
  - #13: `schema.ts:228-229`;
  - #14: `workphases.ts:101-103`.

  **Lean: take,** since a comment is wrong about the code. **Owner:** the Coder. #8 is in an `AGENTS.md` file, which the Coder edits under the code-comments rules.

  **Ruling (Nathan, 2026-12-24, the close's list):** taken, tier 4, in Batch 2. #13 is fixed in the comment: the two types are marked reserved and unwritten.
- **#15 and #16, rulings to record at their sites** (Fix Now, rulings). Each is a one-line comment:
  - #15: the Sheet's Attached controls show the stored flag on purpose (`ParentSection.tsx`, `ChildrenSection.tsx`);
  - #16: `itemListOps.ts::listHolds` is deliberately separate from `boardContents.ts::partitionActiveItems`.

  **Lean: take.** Without them, the next cold audit works each question out again. **Owner:** the Coder.

  **Ruling (Nathan, 2026-12-24, the close's list):** taken, tier 4, in Batch 2.
- **#17, Unsorted's labels replace the default label style and have lost its `truncate`** (Fix Now, structural). **Fix:** a `labelTone` prop on `WorkphaseCardList.tsx`, about five lines in two files. **Lean: defer, tier 3,** to Board Rework's Inbound deferrals, beside its column-frame entry (#48), since that story reworks these components. Nothing shows the difference today. **Owner:** the Coder, when that story runs.
  **Ruling (Nathan, 2026-12-24, the close's list):** deferred, tier 3, to [Board Rework](../tech-debt-stories/board-rework.md)'s Inbound deferrals, with A19, A32 and A38.
- **#43–#50, covered by deferrals that already name them** (Covered by). **Lean: no action:**
  - #43, #44 and #45: Cross-Project Item Moves #21, #22 and #24;
  - #46 and #47: Quick Item Checkbox Behaviors #46 and #25;
  - #48: Board Rework's column frame;
  - #49: Epic 7's Q7;
  - #50: MVP Deferrals' provider-stack line.

  #47 and #48 each bring a small detail their entries could take: the ShortCard's description class, and a spec that hard-codes the column width. Adding them is optional.

  **Ruling (Nathan, 2026-12-24, the close's list):** no action. Both details are added to their entries.
- **#51, the sidebar drag's tiers and over-cap cue disagree when the cap loads mid-drag** (Covered by MVP Deferrals, "Dragging a project in the sidebar before the project cap is read", with evidence it lacks). The tiers are classified at pickup with no cap, while the cue and the release read it live. **Lean: defer,** by adding one clause about the disagreement to that line. It needs a drag picked up before the app's first read of the cap answers. **Owner:** Nathan, who edits that catalog. No code changes.
  **Ruling (Nathan, 2026-12-24, the close's list):** deferred as covered. Nathan adds the clause.
  **Correction (Architect, 2026-12-25):** the Owner above is wrong, and so is the report's reason for it. MVP Deferrals reserves adding or removing an entry for Nathan; evidence added to an existing entry is the landing role's. The clause is in the entry.
- **TP1, TC-6.23 has no test** (raised by the Test Planner, at the end-of-epic pass, 2026-12-24). The pass added the case, `Open` and P2: a write that keeps a Free item's position reindexes nothing, though the next append would cross the magnitude threshold (wiki item-positioning §2.1). It needs a test before the coverage review, or routing by ID to a later story. **Highest level:** tests. **Options:** a test now, or a route to a hardening story by ID. The pass leaves the choice open.
  **Ruling (Nathan, 2026-12-24, the close's list):** taken, tier 4, as Batch 1 (the QA Engineer).
- **TP2, ATT-1.16's hardening entry leaves out the forced stop** (raised by the Test Planner, at the end-of-epic pass, 2026-12-24). The pass widened the case to a drag's forced stop (wiki board-drag-interaction §10), and its routing stays. Drag Automation Hardening's entry describes the Then without the stop. **Highest level:** the plan. **Lean (Test Planner):** name it when the entry is next groomed.
  **Ruling (Nathan, 2026-12-24, the close's list):** tier 2, landed: the entry gains a note naming the stop and the suite's new title (the Architect, 2026-12-24).

### From Batch 1

*The Orchestrator, 2026-12-24.* **The commit check passed.**
- **The files:** the tree diff names only `tests/api/itemPlacement.spec.ts` and this plan.
- **The E2E reports:** `qae-e4a-b1-smoke.json`, 28 passed, and `qae-e4a-b1-area.json` (TC, `--only`), 206 passed and 8 skipped, both with no failures and no flakes. TC-6.23 passed, at 2.1 s.
- **The gate:** the Orchestrator's own `npm run check` passed every stage, with no accepts.
- **Nothing is open:** no known reds, no accepted checker failures and no 2c. TC-6.23 stays `Open` until the coverage review's verdict, which its Scope names. A verdict given while a test is written isn't evidence for a status (test-coverage-workflow §8).

- **1. TC-6.23's layer: a Playwright API test, where Batch 1 named `server/tests/routes/items.status.test.ts` as the likely home** (raised by the QA Engineer). **2b, taken on its lean.**
  - **Why it went there:** `reindexed` is something an API caller sees, and the QA Engineer persona puts that in a Playwright API test. The persona also lets the QA Engineer write a new Vitest test only for a case held off at the surface, once Nathan approves. The plan's "likely home" isn't that approval.
  - **Level:** tests.
  - **Options:**
    - (a) keep it in `tests/api/itemPlacement.spec.ts` (taken);
    - (b) move it beside TC-6.19, in the server route test, with Nathan's approval under the persona's Vitest rule;
    - (c) defer it;
    - (d) leave it as shipped, with no rule.
  - **Lean (QA Engineer):** (a). It counts without an approval, and it costs about 2 s.
  - **Why a 2b:** undoing it is cheap, nothing later in the run builds on the file, and the coverage review dissects the test wherever it is.

### From the coverage review

*The Orchestrator, 2026-12-24.* **The commit check passed.**
- **The files:** the tree diff names this plan, `docs/audits/coverage-review-epic-4.md` (new, the Reconciler's) and `docs/test-plans/item-positioning/part-6-active-done-split.md`. The catalog diff is TC-6.23's three fields only: its summary row, its status line and its Automation line.
- **The green run:** `qae-e4a-cr-full.json`, 816 passed, 20 skipped, with no failures and no flakes. The first full run, `qae-e4a-cr-full-1.json`, had one red, DRAG-7.16's bottom edge (entry 1).
- **Standby:** the System log shows none over either full run. The QA Engineer's gate later ran through one, from 18:53 to 21:04.
- **The gate:** the Orchestrator's own `npm run check` passed every stage, with no accepts.
- **Nothing is open:** no known reds, no accepted checker failures and no 2c.

Every entry below is **2a, open**, for Nathan's pass after Batch 2 (Amendments, "How the batches run"). The options and leans are the QA Engineer's, from the review. The review itself, [`coverage-review-epic-4.md`](../../audits/coverage-review-epic-4.md), holds each verdict's clause, file and title.

- **1. DRAG-7.16's bottom edge failed once in the first full run, then passed seven times.**
  - **What happened:** "a modal kept inside the window at the bottom edge reads the ghost afresh from the cursor" (`tests/ui/drag-7-modal-hold.spec.ts`) expected the projection `3:3:true` and read `8:3:true`. No file in the range touches the spec.
  - **The flake check:**
    - there was no standby during the run;
    - the test has failed before, in `qa-b8-files.json`, `qa-p6-full2.json` and `trace-b1d-run2-retain.json`, and Story 10's flake investigation covers it;
    - it then passed five repeats alone (`qae-e4a-cr-d716-repeat.json`) and its whole file (`qae-e4a-cr-d716-file.json`, 29 passed, 2 skipped), and the green full run followed.
  - **Level:** tests.
  - **Options:** (a) note it on Drag Automation Hardening's watch list; (b) defer it; (c) leave it as shipped, with no rule; (d) investigate it now.
  - **Lean:** (a). It has a flake history and an existing home.

  **Ruling (Nathan, 2026-12-25):** (a). It's noted in [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md) as a single failure for 4i to weigh, with no test skipped. Batch 2's area-run red (the DRAG-1.5 group's column entry, in "From Batch 2" below) is noted beside it. The flake investigation doesn't name DRAG-7.16 or cite its three earlier reports, so the entry doesn't say it covers the test (the Architect).
- **2. ATT-1.16 has no test.** It stays `Open`, routed to Drag Automation Hardening, and TP2 already gives that entry the forced stop. The reviewer suggests extending `tests/ui/attached-children.spec.ts`'s "unchecking … collapses cards on the next load", or stamping that test as a partial carrier.
  - **Level:** tests, in the hardening plan.
  - **Options:** (a) add the suggestion to the ATT-1.16 entry; (b) defer it as routed; (c) leave it as shipped.
  - **Lean:** (b), with (a) as a note.

  **Ruling (Nathan, 2026-12-25):** (b), with (a). ATT-1.16 stays deferred as routed, and its [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md) entry gains a bullet naming that test and the one cell it asserts.
- **3. TREE-1.14 stays `Open`.** Its deferred Coder work (Drag Automation Hardening, Batch 4g) is still undone. What no test asserts:
  - Y as a candidate mid-drag;
  - the gap one level deeper;
  - the server's 400;
  - a read of what the server saved;
  - the create variant.

  Its App test reads the saved positions through its own mock (a test-quality concern).
  - **Level:** tests and Coder work, in the hardening plan.
  - **Options:** (a) add the reviewer's list of missing clauses to the Batch 4g entry; (b) defer it as routed; (c) leave it as shipped.
  - **Lean:** (b), with (a) as a note.

  **Ruling (Nathan, 2026-12-25):** (b), with nothing added. The Batch 4g entry already names all five missing clauses and calls the existing evidence partial (the Architect).
- **4. TREE-9.4 stays `Open`.** In `client/src/components/sidebar/useProjectCollection.test.ts`, the two scenarios "X under P" and "X under C" expect X to survive the delete, which the Then contradicts. They also assert the value their own mock returns. The test of several answers checks only ids, and no real project read is made. The deferred fixture fix is still undone.
  - **Level:** tests. They're Vitest tests, so the fix is the Coder's or the QA Engineer's, whoever Nathan asks first.
  - **Options:** (a) fix them now, in a later batch; (b) defer it to the hardening entry, which already holds the fixture fix; (c) leave it as shipped.
  - **Lean:** (b).

  **Ruling (Nathan, 2026-12-25):** (b), with nothing added. The Batch 4g entry already names the fixture fix, the per-answer checks and the real read (the Architect).
- **5. DRAG-4.23 stays `Open`.** Its tests check only time 0, not a hold past the full zoom-in hold, and the clock test's title claims more than the test checks.
  - **Level:** tests, in the hardening plan.
  - **Options:** (a) defer it to the hardening plan's slice 3; (b) also retitle the test then; (c) leave it as shipped.
  - **Lean:** (a) and (b) together, when slice 3 runs.

  **Ruling (Nathan, 2026-12-25):** (a), with (b) as a note. DRAG-4.23 stays deferred to slice 3, and its row in [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md)'s cost table gains the title: extending the test makes it true, otherwise it's retitled.
- **6. STAT-10.1 is `Planned`, but a running server test carries its ID** (`server/tests/routes/items.status.test.ts`). Story 5.1's review noted it too.
  - **Level:** the test plan.
  - **Options:** (a) a Test Planner check of whether the wiki's `**Planned:**` marker still holds; (b) defer it; (c) leave it as shipped.
  - **Lean:** (a), at the next pass.

  **Ruling (Nathan, 2026-12-25):** (c), with nothing routed. STAT-10.1 stays `Planned` until Epic 8 builds §7.2. The marker holds by Nathan's ruling of 2026-11-29 ([Story 1's plan](../../archive/story-1-status-model.md), D5), and [Story 1's coverage review](../../archive/coverage-review-story-1-status-model.md) already found that the test proves neither case and counts as no carrier. Clearing the marker is the PO's, at that build's close (the Architect).
- **7. Three tests carry no ID, but test rules the catalog has.** The review proposes no mapping for any of them:
  - `server/tests/routes/items.test.ts`: TC-2.58;
  - `client/src/components/StubRows.test.tsx`: DRAG-3.53 and 3.54, at the component level;
  - `tests/ui/attached-children.spec.ts`: part of ATT-1.16.
  - **Level:** tests.
  - **Options:** (a) map them, with Nathan's approval for the internal ones; (b) defer it; (c) leave them as shipped.
  - **Lean:** (c). None would change a status.

  **Ruling (Nathan, 2026-12-25):** (c), with nothing routed. TC-2.58, DRAG-3.53 and DRAG-3.54 are `Automated` by surface tests, and the ATT-1.16 test is named in that case's hardening entry (entry 2).

### From Batch 2

*The Orchestrator, 2026-12-24.* **The commit check passed.**
- **The files:** the tree diff names Batch 2's 22 files, the two tables' files, and this plan. `docs/planning/mvp-deferrals.md`, another session's edit, stays out of the commit.
- **Comment-only:** the 15 files the first table names changed only comments.
- **The E2E reports:**
  - **Smoke:** `coder-e4a-b2-smoke.json`, 28 passed.
  - **The areas** (`item-sheet TC TREE ATT --only`):
    - the first run, `coder-e4a-b2-area.json`, had one red: "DRAG-1.5, DRAG-1.26, DRAG-1.28, DRAG-1.35, DRAG-3.22: one hold from column enters populated P with both Stub copies and whole-Card bounds" (`tests/ui/drag-layer-transitions.spec.ts`);
    - the System log shows no standby during that run, and the test failed before, in `baseline-full.json` and `qae-s51-c72-full.json`;
    - it then passed five repeats (`coder-e4a-b2-d15-repeat.json`) and its whole file (`coder-e4a-b2-d15-file.json`);
    - the rerun, `coder-e4a-b2-area-2.json`, passed 448, skipped 9, with no failures and no flakes.

    The batch changed only comments in the drag layer.
- **The gate:** the Orchestrator's own `npm run check` passed every stage, with no accepts, and `npm run contracts:check` found both artifacts current.
- **Nothing is open:** no known reds, no accepted checker failures and no 2c. No ID-bearing Vitest test's assertions, Given or expected values changed. The `held` swap under ATT-10.9 is an equivalent helper (test-coverage-workflow §3), checked by a run.

- **1. A24's whole-answer fold can let an older title or description answer put back a stale parent in the Sheet** (`/code-review`, disputed by the Coder). **2a, open.** The Coder suggested 2b. A finding the writer disputes stays open, with a 2a (the trial's commit check).
  - **What it says:** `saveTitle` and `saveDesc` now fold the whole answer into the Sheet. If a save's answer lands after a later write's answer, such as a reparent's, the Sheet shows the older row.
  - **The Coder's reason for keeping it:** the board always took these saves' whole answer, folded in the order each lands, so it already showed the older parent in that order. A24 makes the Sheet show the same row as the board. Answers landing out of order is the hazard `useItemManagement.ts::foldSheetAnswer`'s comment already states.
  - **Level:** code, as the close's list defines A24.
  - **Options:**
    - (a) keep A24 as planned, which is what shipped;
    - (b) have the two saves put only their own field and `updatedAt` into the Sheet, still passing the whole answer to the board. That undoes A24's Sheet half;
    - (c) guard every Sheet write against an older answer, with the Sheet's design (Epic 7's Q7);
    - (d) defer it;
    - (e) leave it as shipped, with no rule.
  - **Lean (Coder):** (a), with (c) as a note for Q7. Undoing it is a few lines in `ItemDetailPanel.tsx`.

  **Ruling (Nathan, 2026-12-25):** (a), kept as shipped. The hazard is covered by [MVP Deferrals](../mvp-deferrals.md)' "Two Sheet answers landing in reverse restore an older parent, workphase, position and Tracking choice", which gains a clause naming the title and description saves. Epic 7's Q7 gets no note, so the hazard keeps one home (the Architect).
- **2. A1's new test carries no case** (raised by the Coder). **2a, open.** `ItemDetailPanel.test.tsx` › "the Sheet's description" › "sends null for an emptied description, and draws it empty" failed on the old line and passes on the fix. The item-sheet catalog has no suites, and the API's half of the rule is wiki api-standards §2.2.
  - **Level:** the test plan.
  - **Options:** (a) leave it uncatalogued, as shipped; (b) the Test Planner adds a case, and the test takes its ID; (c) defer it.
  - **Lean (Coder):** (a).

  **Ruling (Nathan, 2026-12-25):** (a), with nothing routed. The Sheet states no rules until Epic 7 designs it (Q7), and api-standards, a page of shared rules, has no catalog, so no case has a home yet.

## Handoff

- **The audit guide.** Once this audit closes, the Architect writes the method into §10, with the hand-written scope files (D11) and the persona's line on reading a scope file of job sections, from what the run showed. Both are `.claude/` changes, which Nathan approves.
- **The next story audit** takes its base from `epic-4-story-5-1-audited` (D8).
- **The passes' next evaluation** (`.claude/guides/persona-adherence-review.md`). The report's "For the Architect" section is the evidence: job 3 read planning docs; job 4 tiered two Fix Now findings whose copies agree; Drift had two misses and two false positives; and the Code Reviewer passed two wrong comments beside the lines it reviewed. One finding is no pattern, so it's kept as evidence for that evaluation, with the §10 write-up above.

## Amendments

- **2026-12-24 — The Auditor's strategy review applied (Architect).** Nathan accepted every proposal it made:
  - attach and detach joined job 1, the Sheet's controls are named in jobs 1, 3 and 5, the jobs gained the files they'd left out, and a job is capped at about 3,000 lines (D6, Planned split);
  - a job's scope mixes whole files and sections named by symbol, and job 5 takes whole files (D6);
  - one map instance runs, over client and server, in the first wave (D7, Planned split);
  - every lens's scope files are written by hand (D11);
  - the seed searches the epic's data by name, D3 names `testHelpers.ts` and `deepSeed.ts`, and Nathan approves the jobs' sections with the table (D2, D3);
  - Reconcile reads the six story audits' Close-out tables (D9);
  - Drift and File Responsibility instances are smaller, 18 instances in all over about three usage windows (Planned split);
  - Acceptance's reader rule fits the jobs, and Work steps 3 to 5 follow.

  The Goal's line on the three `AGENTS.md` files is corrected: the instructions rework before Story 1 added them. The Auditor's answers, in Open questions, are folded into the sections above.
- **2026-12-24 — The close's list (Architect).** Nathan approved the Architect's ranks of the audit's findings and the Test Planner's pass:
  - "The close's list" holds them, and each Triage item has its ruling, with TP1 and TP2 added;
  - Batches 1 and 2 are written, with the coverage review between them;
  - the deferrals have landed in Quick Item Checkbox Behaviors, Board Rework, Cross-Project Item Moves, Drag Automation Hardening and Epic 7's decisions;
  - A26 and A18 are held for Nathan under audit-workflow §8 (Open questions);
  - the Handoff gains the passes' evaluation evidence, and Work step 2 marks the pass done.
- **2026-12-24 — A26 and A18 dropped (Architect).** Nathan ruled both to tier 1, under audit-workflow §8. The close's list moves them from "Held for Nathan" to Dropped, and the Open question has his ruling.
- **2026-12-24 — How the batches run (Orchestrator).** Nathan's answers before the run:
  - **One Orchestrator session runs Batch 1, the coverage review and Batch 2,** under the rules in [Story 5.1's plan](../../archive/story-5-1-quick-cards-on-the-board.md), "The orchestration trial", with "phase" read as "batch". Each gets a fresh writer, and the Orchestrator commits each by path once its commit check passes.
  - **The markers:** Batch 1 and the coverage review are "Gate, then continue". Batch 2 is "Stop for review".
  - **Batch 1's QA Engineer may spawn the Reconciler** for TC-6.23's status and Automation line, as well as the desk, the Test Reviewer, the Code Reviewer and `/code-review`.
  - **The coverage review:** a fresh QA Engineer, with a fresh Test Reviewer and the Reconciler, which saves it as `docs/audits/coverage-review-epic-4.md`.
    - **Its range** runs from `5a259110`, the tree Story 5.1's coverage review judged, to the green run's tree. Each story's own review stands for its range.
    - **Its Scope:** TC-6.23 and ATT-1.16, which the test-plan pass added and revised; TREE-1.14, TREE-9.4 and DRAG-4.23 (the roadmap's close section); the whole catalog, through the coverage report; and the open verdicts in this plan's Review log.
    - **Its green run** is the full suite.
  - **What the review leaves for Nathan goes in the Triage, open:** its flagged mappings, its proposals and its candidate cases. Nathan works through the Triage after Batch 2, so none of it joins Batch 2.
- **2026-12-25 — A51's owner corrected (Architect).** Nathan pointed out that he isn't the only one who edits MVP Deferrals. Its rule reserves only adding or removing an entry for him. The close's list and #51's Triage item now say so, and the clause is in the entry.
- **2026-12-25 — The Triage after Batch 2 (Architect).** Nathan ruled the coverage review's seven entries and Batch 2's two:
  - **Noted in Drag Automation Hardening:** DRAG-7.16's single failure, with Batch 2's DRAG-1.5 group failure beside it; ATT-1.16's nearest test; DRAG-4.23's clock-test title.
  - **Deferred with nothing added:** TREE-1.14 and TREE-9.4, whose Batch 4g entry already holds the work.
  - **Left as shipped:** STAT-10.1 (`Planned` until Epic 8), the three tests with no ID, and A1's uncatalogued test.
  - **A24 kept:** MVP Deferrals' entry on Sheet answers landing in reverse gains a clause naming the title and description saves.

  The Status line and Work steps 7 and 8 are brought up to date.
