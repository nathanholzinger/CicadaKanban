# Epic 4 Story 5.1 — Quick Cards on the board

**Type:** story · **Written:** 2026-12-21 by the Architect, as a stub; planned 2026-12-22 by the Architect · **Status:** in its close. Phases 0–6 are done, and the orchestration trial built Phases 3–5 (`53254f78`, `a141a0c8`, `de1b94b1`). Phase 7 runs in [its close doc](story-5-1-close.md), whose list Nathan ruled (2026-12-23), and the Triage below is ruled from it. Its fix batches 7.1 and 7.2 are committed, and their Triage is ruled. Next: the close doc's 7.3 · **Sequenced:** after Story 5, and before Story 7 ([`epic-4-roadmap.md`](../planning/epic-4-stories/epic-4-roadmap.md), Sequencing)

## Goal

A Quick Card has a checkbox that sets its status, and a drop sets an item's tracking by where it lands. While it's dragged, the item is drawn as it will land. The roadmap's Story 5.1 entry holds the scope.

Split out of [Story 5](story-5-free-quick-items.md) by Nathan, 2026-12-21, and numbered 5.1 so the later stories keep their numbers. Story 5 stores the tracking, builds its create and move rules, and gives the board its minimum: a Quick Card drawn where G13 puts it, and Story 5's D6 Unsorted group. It left one interim, its D14. A Quick item dragged into the first workphase's column from Backlog or Done, or a Quick Stub detached into it, becomes Workflow. This story ends that.

**One server and MCP change: D9, the Tracking choice a create saves when it names none.** Every rule the box and the drop rule need is built:
- **a move that names only a status** (wiki item-positioning §2.2);
- **a write that names no workphase** keeps a Quick item Quick, and files it in no workphase (wiki item-status §4.3, §4.7);
- **a write that names one** saves the item as Workflow (§4.7);
- **a Free item leaving Done** takes the end of the workflow's order (wiki item-positioning §2.1).

So, but for D9, the work is the board's: the box, the drop's request and the drag's copies.

**Out of scope:**
- **A Card's done look,** beyond its box. Whether a Card has one is [Board Rework](../planning/tech-debt-stories/board-rework.md)'s, beside the done look's final design.
- **The Sheet's status.** The Sheet shows and sets none (Story 4's D3), and the Work Item Detail & Chat UI epic designs it.
- **A Quick Item that completes itself** when its last Stub is checked: was Story 6 (G19). Story 6 is cut, and an item assumed Done from its children is [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md)'s.
- **A box on the hierarchy modal's Card.** The modal draws its Card's rows, and how it shows the Card at its root is an open question (wiki board-drag-interaction, Open questions).
- **The box's two known windows.** The Card's box uses the Stub's send (D4), so it shares both:
  - two quick clicks saved in reverse;
  - an uncheck under a parent whose write is still in flight. The Card's box adds a way into it: a Stub unchecked while its Card's uncheck is in flight.

  Both are in [`mvp-deferrals.md`](../planning/mvp-deferrals.md), with the board's writes, which have no hardening story yet.
- **One context for the effective status and the box, and `BoardView.tsx`'s provider stack,** in `mvp-deferrals.md` too. The Card's box reads the Stub box's context (D3), so the stack gains nothing.
- **Retiring the seeded quick workflow template:** [its own story](../planning/tech-debt-stories/retire-quick-workflow-template.md).

## Rulings carried here

Each was ruled at Story 5's grooming, or before it, and left for this story. The first two are restated from Story 5's Phase 0, where they were ruled, so this plan stands alone once Story 5's moves to the archive.

- **The drop rule, Story 5's D2. A drop keeps the item's saved tracking, except on a workphase column after the first, which makes it Workflow** (Nathan, 2026-12-21; Q15, with the Stub rule below). It holds for every drag, a Free Card's and a Stub's:
  - **the first workphase's column, Backlog and Done** can each hold a Quick or a Workflow item, so a drop there keeps the saved tracking. That's where a Stub saved as Quick lands as a Quick Card;
  - **a drop onto a Card** attaches the item, which then behaves as Quick whatever it's saved as (G10), so it keeps the saved tracking too;
  - **a workphase column after the first** holds only Workflow items, so a Quick item dropped there becomes Workflow, in that column's workphase.

  So a Free Quick Card can be dropped on any column. **While it's dragged, the item is drawn as it will land:** as a Card with its checkbox over a place where it stays Quick, and as one without over a column that makes it Workflow. Touches wiki board-drag-interaction §5, §5a, §8 and §10.
- **The checkbox rule, Story 5's D3. Every Quick Card has a checkbox,** whether it's Backlog, Active or Done (Nathan, 2026-12-21; G13). Checking it sets Done. Unchecking it sets Active, which shows the Card in the first workphase's column, at the end of the workflow's order (Q25). A Workflow Card has no checkbox. Touches wiki boards-columns-unsorted §3 and item-status §2.2.
- **The Stub rule. A Stub dragged out and set down in a column sets its tracking with it** (Nathan, 2026-11-29).
  - **The first workphase's column is the landing zone for an Active Quick Item.** A Stub set down there is read as a Quick landing and keeps its saved choice, which the drop rule confirms. A configuration option may one day pick another landing zone. None exists yet.
  - **Set down in any other workphase column,** it becomes Workflow-tracked, so the move sets `trackingMode` to `workflow`.
  - Story 1's wiki passage says only that the drop names the column's status and workphase (wiki board-drag-interaction §8), since Story 1 had no stored choice to set. Touches that section and item-status §2.3.

## Scope

- **Wiki passages** *(the PO, Phase 1; each a `**Planned:**` passage)*. The Architect's list, for the PO to confirm and add to:
  - **wiki board-drag-interaction:**
    - **§5:** the box is on the Card of a Free item saved as Quick, in any status (D1). §5 defines a Quick Card by the tracking in effect, and as Active only, and its drag rules read it so. So the box's passage names the saved choice, not that term. Also the drop rule's first-workphase half: an item saved as Quick, dropped on the region holding the first workphase from Backlog, from Done or by a Stub's detach, names no workphase and stays Quick (D6).
    - **§5a:** a shortCard copy draws a Quick Card's box as the Card would draw it where the ghost is (D7). Replaces "A shortCard copy draws no box".
    - **§8:** a detach by drag names its column's workphase only when the item lands tracked by Workflow (the Stub rule, D6). Replaces "`active` for a workphase column, with its workphase".
    - **§10:**
      - a click on a Card's box is previewed, reconciled and failed as a Stub's is (D4);
      - the fourth resync is a refused checkbox write's, a Stub's or a Card's.
  - **wiki item-attachment §14:** "a create made without it is saved as Workflow" follows D9. The add-child form's Quick option is unchanged (Open questions).
  - **wiki item-attachment §12:** a Card's contents gain a Quick Card's box: what it shows and sets (D2), that it's a control (D5), and its look, the browser's own checkbox, as a Stub's is.
  - **wiki boards-columns-unsorted §3:** a Card saved as Quick carries its box wherever the board shows it, Unsorted included (G13, D1). One saved as Workflow carries none, on a board whose workflow has no workphase too.
  - **wiki item-status:**
    - **§2.2:** the box is how the board checks a Quick item off. A create that names no Tracking choice saves one by its project (D9), replacing "A create that names none saves Workflow, on every surface" and its **Why Workflow**.
    - **§3.4:** the same, replacing "A create that leaves it out saves Workflow (§2.2)", and "a create there that names none is saved as Workflow (§2.2), and is tracked by Quick".
    - **§4.7:** "a drop on a workphase column" saves Workflow only on a workphase after the first (the drop rule).
    - **§2.3,** which the Stub rule touches: the PO checks it.
  - **Where the PO's passages differ from the list above** (Phase 1, 2026-12-23):
    - **Added:**
      - **wiki item-status §4.1:** a create that names no choice saves §2.2's, so one with no project is saved as Quick. Replaces "A create saves the tracking it names, or Workflow (§2.2, §4.7)".
      - **wiki item-positioning §4:** an item saved as Quick, dropped on the region that holds the first workphase from Backlog, from Done or as a detached Stub, takes no workphase and stays Quick. Replaces "takes the column's entry workphase …" for such an item.
      - **wiki board-drag-interaction §8:** the passage also replaces "Detaching in place files the Stub in the workphase its Card is shown in", for a Stub saved as Quick set down in the region that holds the first workphase.
      - **wiki board-drag-interaction §10:** two more passages. The placement carries the Tracking choice the drop leaves, so the pending Card is drawn with it from the release, and a re-drag starts from it (D7). A click on a Card's box while an earlier write is in flight keeps what that write does.
    - **Moved:** the box's own rule is in item-attachment §12, not in board-drag-interaction §5 (Phase 1's first question). §5 gets a line saying its "Quick Card" isn't the box's test.
    - **Checked, unchanged:**
      - **item-status §2.3:** it states the tracking in effect, which no ruling changes. The Stub rule's write is in §4.7 and board-drag-interaction §8.
      - **item-status §4.5's example:** a child created with no choice under `P` is still saved as Workflow under D9, since `P`'s workflow has a workphase.
    - **Not written:** D5's place on the Card (the title line's leading edge, clear of the center) and its test name. The first is the Card's layout, which the wiki doesn't state for a Stub's box either, and the second is a test surface.
- **Test-plan cases** *(the Test Planner, Phase 2)*. Written 2026-12-23. Each new case is `Planned`, from Phase 1's passages, but STAT-11.9, whose rule is built:
  - **item-status:**
    - STAT-2.6, which replaces STAT-2.2: its item in a project whose workflow has no workphase, created naming no choice, would now read `quick`, so it comes out. STAT-2.9 holds a Free item saved as Workflow and tracked by Quick.
    - STAT-2.7, which replaces STAT-2.3: D9's default, by a project's own workflow or an inherited one, and with no project.
    - STAT-2.8: a child's default, by its parent's project, kept once detached.
    - STAT-2.9: the choice kept when the workflow's workphases change, or the item moves to another project.
    - STAT-3.20, which replaces STAT-3.18: a create where Workflow can't track the item, naming none, is saved as Quick.
    - STAT-11.9, `Open`: the candidate case (Inbound), by wiki item-attachment §9 (Open questions).
  - **item-attachment:**
    - ATT-14.1–14.7, a new suite beside ATT-13's Stub box: the Card's box (D1, D2, D5). Where it's drawn and where it isn't, Unsorted and a workflow with no workphase included; checking and unchecking, and where the Card goes; `completedAt` and the activity entry; the Card's Stubs; and the box as a control.
    - ATT-1.28: ATT-1.25's Card half (Inbound), its Card saved as Quick.
    - ATT-10.16: the add-child form in a project whose workflow can't track the child.
  - **board-drag-interaction:**
    - DRAG-3.51 and DRAG-3.52: D14's drops from the Backlog and Done columns, by each band, in a merged column and in an expanded one's sub-rows (D6).
    - DRAG-3.53 and DRAG-3.54: the copies' box over each kind of region, and a Quick Stub popped out (D7).
    - DRAG-5.26 and DRAG-5.27: a Stub saved as Quick, detached in place under a Card in either of a merged column's workphases, and set down in another column (the Stub rule, D6).
    - DRAG-6.39–6.42: the box's write, DRAG-6.35–6.38 for a Card (D4). The pending pulse is DRAG-6.31's, which holds for every pending row.
    - DRAG-6.43: a click while an earlier write of the Card is in flight.
    - DRAG-6.44: the pending Card drawn with its drop's choice from the release, and a re-drag before the answer (D7).
  - **Not added:**
    - **An MCP variant of D9's default.** The test-plans README rules out a case that differs from another only by its surface, and STAT-3.16 says the default holds through the tools.
    - **A create that names a choice.** STAT-4.10 and STAT-3.20 hold it, unchanged.
    - **The Card's box's look.** ATT-13.9, the shared Manual case for a box's look, takes it at close (below).
    - **The Card's done look besides its box** (item-attachment's Open questions), and D5's place on the Card and its test name, which the wiki doesn't state.
  - **Live cases deleted at close:** STAT-2.2 → STAT-2.6, STAT-2.3 → STAT-2.7, and STAT-3.18 → STAT-3.20. The QA Engineer re-titles their tests.
  - **Revised at close:**
    - **Givens that name a saved choice,** since the drop and detach rules now turn on it. No Then changes. DRAG-3.34's Cards and DRAG-3.45's Stubs are saved as Workflow, and so is the Stub in DRAG-5.17, DRAG-5.18, DRAG-5.19 and DRAG-5.24. Each gains a pointer to the Quick case beside it.
    - **Pointers to the deleted cases:** STAT-3.12's to STAT-2.2 goes to STAT-2.6, and STAT-3.19's to STAT-3.18 go to STAT-3.20.
    - **ATT-13.9 takes the Card's box:** the browser's own checkbox, as a Stub's is. It stays `Manual`.
    - **The fourth resync** (board-drag-interaction §10): DRAG-6.15, DRAG-6.16 and DRAG-6.22, each `Open`, name a refused checkbox write, a Stub's or a Card's. DRAG-6.25 and DRAG-6.26 are `Automated`, so they keep the Stub's, and DRAG-6.42 holds the Card's column-drag half.
  - **Applied at close** (Test Planner, Phase 6's step 2, 2026-12-23): every change above, and:
    - **Every Planned case above is `Open`,** since its passage is unmarked: STAT-2.6–2.9, STAT-3.20, ATT-1.28, ATT-10.16, ATT-14.1–14.7, DRAG-3.51–3.54, DRAG-5.26, DRAG-5.27 and DRAG-6.39–6.44. STAT-2.2, STAT-2.3 and STAT-3.18 are deleted.
    - **Two more Givens name a saved choice,** by board-drag-interaction §5's drop-bands table, whose Middle row now excepts an item saved as Quick on the region that holds the first workphase: DRAG-3.1's and DRAG-3.3's `X` is saved as Workflow, each with a pointer to the Quick cases. No Then changes.
    - **The triage's two Givens** (Triage, "From Phase 4", the ATT-5.18 entry): ATT-5.18's `X`, `C1` and `G1`, and ATT-5.11's `X`, are saved as Workflow. No Then changes. ATT-5.19's Given already names each item's choice.
    - **ATT-10.16's last sentence** says how the form shows the option isn't a rule yet, and points to wiki item-sheet's Open questions. What it asserts is unchanged.
    - **No case is added, reopened, split, retired or renumbered** besides the three deletions.

## Inbound deferrals

Moved here from the roadmap's Story 5.1 entry when the plan was written (2026-12-22). **Checked against the current code, 2026-12-22:** each still stands.

**From Story 4's grooming** (Nathan, 2026-12-18, its plan's D3):
- **ATT-1.25's Card half: a Card's status set by a write that isn't a drag.**
  - **Why it waited:** Story 4 changed no Sheet, so a Stub's checkbox was the only such write, and ATT-1.25 closed there through a Stub with Stubs of its own. The case's Card, set Done and then Active, with its Stubs drawn by each answer, has had no write but a drag until this story's box.
  - **Fix:** the Test Planner places the half in this story's cases, from Story 4's rewording of ATT-1.25. Under D1 the case's Card is saved as Quick, since only such a Card has the box.
  - **Level:** the test plan, then a surface test. **Owner:** the Test Planner, then the QA Engineer. **Here:** Phases 2 and 6.

**From Story 4's code quality audit** (Nathan, 2026-12-21, [Story 4's close](story-4-close.md), its list's 3s). The Card's box joins the Stub's in the same code, so each split is named once both boxes are there.
- **`useBoardDnd.test.ts`'s two write describes go to a test file of their own** (#24).
  - **Where:** `client/src/components/workflow/useBoardDnd.test.ts`, 1,039 lines. The two are "useBoardDnd: a Stub's checkbox" and "useBoardDnd: a re-drag of a Card whose drop is still in flight". They run over the real `useItemManagement`, on a fixture Story 4's close gave them, which another describe shares.
  - **Fix:** a `useBoardDnd.writes.test.ts`, which the Card box's write tests join, with the shared fixture in a shared test module.
  - **Level:** tests. **Owner:** the Coder. **Here:** Phase 3 (D8), with Phase 4's tests.
- **`itemListOps.ts`'s status readers go to their own module, if this story adds one** (#24).
  - **Where:** `client/src/components/workflow/itemListOps.ts` holds the board's status readers (`effectiveStatusReader`, `stubCheckReader`) beside its list operations, and `workflow/AGENTS.md` names them there.
  - **Fix:** split the block and its tests. The QA Engineer hands the move to the Reconciler, since Automation lines name the test file.
  - **Level:** code. **Owner:** the Coder. **Here:** Phase 3 (D8). The condition holds: D3's reader of the Card's box is a new reader.

**From Story 5's close** (Nathan, 2026-12-22, [Story 5's close](story-5-close.md), its list's 3s and one item from its Triage). Each is in the Quick Card's code or its tests, which this story extends with its box and its drops, or in item-status §4.7, which the drop rule touches.
- **The status readers above, as Story 5's audit found them** (#28).
  - **Where:** `itemListOps.ts:216-279`, from `CarriedItem` through `boardStatusLinks` and `effectiveStatusReader` to `stubCheckReader`.
  - **Fix:** they move to an `effectiveStatusReaders.ts` that imports the `rendered*` readers one way.
  - **Level:** code. **Owner:** the Coder. **Here:** Phase 3 (D8).
- **`useBoardDnd.test.ts`'s harness repeats its own helpers** (#32).
  - **Where:** `dragOverP` copies `pointerTo` and `mountColumnWithCardP`, and `startColumnDrag` copies `startDrag`.
  - **Fix:** the harness moves to `client/src/test/`, with the write test file above.
  - **Level:** tests. **Owner:** the Coder. **Here:** Phase 3 (D8).
- **The Quick Card specs repeat their shapes** (#33).
  - **Where:** DRAG-5.25's gesture writes out `boardDragSurface.ts::popOutToColumn` (`tests/ui/drag-quick-card.spec.ts`), a judgment call since its names come from another seed. The merged-first-column board is built three times.
  - **Fix:** a helper for each, when this story's specs extend them.
  - **Level:** tests. **Owner:** the QA Engineer. **Here:** Phase 6.
- **`quick-items-board.spec.ts` holds a second concept** (#35).
  - **Where:** the column form's Quick option, ATT-10.13 and ATT-10.14, sits beside the board's drawing.
  - **Fix:** they move to a `quick-item-create` spec with ATT-10.15. Automation lines name the file, so the QA Engineer hands the move to the Reconciler.
  - **Level:** tests. **Owner:** the QA Engineer. **Here:** Phase 6.
- **A candidate case: a Free Active item made Workflow as it arrives in a workflow is filed in its first workphase** (the coverage review).
  - **Where:** `server/tests/routes/items.tracking.test.ts`'s test of that title asserts it, and no case states it. The rule is item-status §4.7 with item-attachment §9.
  - **Fix:** the Test Planner writes the case, unless an existing Then should state it, and the test takes its ID.
  - **Level:** the test plan. **Owner:** the Test Planner. **Here:** Phase 2.
  - **Ruled** (Nathan, 2026-12-23): the server test takes STAT-11.9's ID, as the fix above says. The QA Engineer stamps it before the coverage review's frozen run (Results, Phase 6 — QA Engineer, "For Nathan").
- **Where the E2E no-drag check lives** (the close's Triage, from batch 7.3).
  - **Where:** `expectPressStartsNoDrag` and `PAST_ACTIVATION` are in `tests/helpers/checkboxSurface.ts`, whose header covers a press on any target, since `drag-7-overflow-row.spec.ts` presses an overflow row with them.
  - **Fix:** this story's box is their next caller, since a press on it starts no drag of the Card. Once that caller lands, keep them there or move them to `tests/helpers/dragGesture.ts`. A move also changes `stub-checkbox.spec.ts`'s and `drag-7-modal-checkbox.spec.ts`'s imports.
  - **Level:** tests. **Owner:** the QA Engineer. **Here:** Phase 6.

## Approach and phases

### Phase 0 — Decisions

The three rulings above are Nathan's, and so are D1's ruling and D9. D2–D8 are the Architect's, for Nathan to approve or rule otherwise, and he approved D2–D8 as written. D1 and D2 read the checkbox rule onto the board, and D9 sets the choice a create saves. D3–D8 are the design.

- **D1. Every Card of a Free item saved as Quick carries the box, whatever its status.**
  - **Ruled** (Nathan, 2026-12-22): the box follows the saved choice, not the tracking in effect (wiki item-status §2.3). The Architect's proposal was the tracking in effect, which would have given every Card on a board whose workflow has no workphase a box.
  - **So the box is on a Card saved as Quick, in any workflow:** in the Backlog column, wherever the board shows the first workphase's items, Unsorted's row for it included, in the Done column, and, when the workflow has no workphase, in the Active (no workphases) group.
  - **And not on:**
    - a Card saved as Workflow, wherever it's shown. That includes one on a board whose workflow has no workphase, which is tracked by Quick there (G21), and has a drag as its only way to Done;
    - a Stub, which has its own box (Story 4).
  - **A workflow that gains or loses its workphases changes no Card's box,** since it changes no saved choice.
  - **"Quick Card"** in wiki board-drag-interaction §5 is read by the tracking in effect, and only for an Active item, and the drag's rules use it so. The box's rule names the saved choice instead (Scope).
  - **D9 goes with it:** a create that names no choice in a project whose workflow can't track it is saved as Quick, so a Card created there has the box.
- **D2. What a click sets, and where the Card goes.**
  - **Approved as written** (Nathan, 2026-12-22).
  - **The box is checked when the Card is drawn as Done.** A Free item's effective status is its own (wiki item-status §5). So the box reads the Card's status as drawn, a pending write's or the ghost's included.
  - **It can always be changed.** A Free item has no parent whose status bounds its own, as G11 bounds a Stub's.
  - **Checking sets `done`,** from Backlog or from Active. The Card goes first in the Done column, as the newest completion (wiki item-positioning §6), and holds no position.
  - **Unchecking sets `active`, never `backlog`.**
    - The Card takes the end of the workflow's order (wiki item-positioning §2.1) and holds no workphase (wiki item-status §4.3).
    - So it's drawn last wherever the first workphase's items are (G13): their column or sub-row, Unsorted's row for the first workphase when no column covers it, or the Active (no workphases) group when the workflow has no workphase.
  - **Its Stubs follow it** by their effective status (wiki item-attachment §12):
    - checking draws them checked, and their boxes can't be changed;
    - unchecking draws a Stub that isn't Done on its own unchecked.

    That's ATT-1.25's Card half (Inbound).
  - **A check is a status write like any other:** it sets or clears `completedAt` and records an activity entry, which the server already does.
- **D3. One box, one reader, one handler and one send, for a Stub and a Card.** Story 4 built each for the Stub, and the Card's box joins them rather than copying them.
  - **Approved as written** (Nathan, 2026-12-22).
  - **The reader:** `stubCheckReader` becomes the reader of every box, over the same links (`boardStatusLinks`).
    - An item drawn as a Stub reads `lib/effectiveStatus.ts::stubCheckOf`, as it does now.
    - A Free item drawn with the Quick choice (D7's reader of the choice as drawn) reads a new `cardCheckOf` beside it, which applies D2.
    - Any other item has no box.

    So a box and the done look still agree, a copy's included.
  - **The context:** `StubCheckContext` carries both. No context is added (Out of scope).
  - **The box:** `StubRows.tsx::StubCheckbox` becomes one piece that both tiers draw. It moves out of `StubRows.tsx`, since a Card draws it too.
  - **The handler:** `onStubCheck` becomes one handler on `CardListRenderProps`. It reaches every card list, Unsorted's included, and the Stub rows, through `KanbanCard.tsx`, `SectionRows` and `HierarchyModal.tsx`, as it does now.
  - **The send:** `useBoardDnd.ts::checkStub` becomes one send for both, with D4's marker for each.
  - **The names become the box's, not the Stub's:** the context, the hook, the reader and its type, the piece, the handler and the send.
    - `stubCheckOf` keeps its name, since it's still the Stub's rule.
    - The renames change no behavior, and `workflow/AGENTS.md`'s box lines follow them.
    - Two of `mvp-deferrals.md`'s entries cite `checkStub` and `StubCheckContext` (Living-docs handoff).
  - **Why:** a second box beside the first would bring a second context, handler, send and reader. Each would have to be kept in step with the Stub's.
- **D4. The Card's box sends a move that names only its status, through the board's one send,** as the Stub's does (Story 4's D4).
  - **Approved as written** (Nathan, 2026-12-22).
  - **The request:** `PATCH /items/:id/move` with `{status}`.
    - It names no workphase, since a Quick item holds none.
    - It names no placement. A Free item entering Done holds no position, and one leaving it takes the append (wiki item-positioning §2.1).
  - **The send:** `dragRequest.ts::sendItemMove`. So the box gets the per-item tracker, the numbering across items and the pending marker. A refusal reloads the board, silently with no drag running. A refusal that lands mid-drag stops the drag, with the failed write's cue (wiki board-drag-interaction §10).
  - **The pending marker,** so the Card is drawn where it lands from the click:
    - **a check:** `{status: 'done', slot: 'existing'}`. The Done list orders a pending item first, as the newest completion (§10).
    - **an uncheck:** `{status: 'active', slot: 'append'}`, drawn last, where the server's append puts it.
    - **over a write still in flight,** it keeps that write's parent opinion, so a Card whose detach is in flight isn't drawn back as a Stub. Its status and slot are the box's.
  - **The answer is folded as a drag's is,** through the tracker. A Card's marker is a Free item's, so the inversion check reads it as it reads a drop's (`itemWriteReconciliation.ts::freeItemOrder`).
- **D5. Where the box sits on a Card.**
  - **Approved as written** (Nathan, 2026-12-22).
  - **At the leading edge of the title's line,** in the full Card and in the shortCard, fitted to the line as a Stub row's box is.
    - A shortCard's height is fixed (wiki board-drag-interaction §5a) and its title truncates, so the box changes no copy's height.
    - A full Card's height isn't fixed, and nothing a drag measures reads it. So a title that wraps differently beside the box costs nothing.
  - **Clear of the Card's center,** where `tests/helpers/dragGesture.ts::pickUp` presses.
  - **A control, not part of the drag.** The Card's root carries the Card's drag listeners and its Sheet click. An element around the input stops a press and a click from reaching it, as around a Stub's box (ATT-13.8). So a press on the box starts no drag of the Card, and a click on it opens no Sheet.
  - **A copy's box takes no input:** it's read-only and out of the tab order, as a Stub copy's is. A live Card's box always takes input (D2).
  - **For tests:** the same input as a Stub's, named `Done: <title>`, `checked` when the Card is drawn as Done. It joins `workflow/AGENTS.md`'s test-surface list.
  - **Its look:** the browser's own checkbox, as a Stub's is (wiki item-attachment §12). A checked Card has no other done look (Out of scope).
- **D6. A drop's placement carries the tracking it lands with, and the request reads it.** It builds the drop rule and the Stub rule, and ends Story 5's D14.
  - **Approved as written** (Nathan, 2026-12-22).
  - **`Placement` gains `trackingMode`:** the saved choice the drop leaves, when the drop changes it.
    - Only one drop changes it: an item saved as Quick, a Card or a Stub, dropped on a workphase after the first. That drop leaves it `workflow` (wiki item-status §4.7).
    - Every other drop leaves the choice as it was, and the field is omitted.
    - `placement.ts::regionListFor` sets it, beside the status and workphase it already claims. It reads the item's saved choice and the first workphase, which `BoardView.tsx` already passes to `useBoardDnd`.
  - **The request names a workphase only for an item that lands tracked by Workflow** (`dragRequest.ts::requestFor`). That's the placement's `trackingMode`, or else the item's saved choice. An item that lands Quick in the first workphase names none, so the server keeps it Quick and files it nowhere. D14's drops then send:
    - **from Backlog or Done:** `{status: 'active'}`, with the band's placement, or none for the middle band. A Backlog item keeps its position, and a Done one takes the append (wiki item-positioning §2.1);
    - **a Stub's detach:** `{isAttached: false, status: 'active'}`, with its placement, or the append.
  - **The placement's `workphaseId` stays as it is.** It's also the list the item is drawn in, which `listHolds`, `drawsInList` and `isIdentity` read.
  - **Unchanged:**
    - a drop on a workphase after the first, which saves Workflow as it does now;
    - a drop on Backlog or Done, which names only a status;
    - an attach, which names no workphase;
    - every drop of a Workflow item, which names its workphase as it does now.
  - **The pickup reads the choice as drawn** (`itemListOps.ts::drawnItem`): on a re-drag, a pending drop's `trackingMode` is the item's choice, as its status and workphase are.
  - **Why a field, and not the workphase left off:** a Quick landing's placement without the first workphase would tell the request the same thing. But that workphase is also the placement's list, which three checks read. A field the request reads keeps the ghost's placement the request (`dragRequest.ts`), and changes nothing about which list holds the item.
- **D7. The dragged item is drawn as it will land.**
  - **Approved as written** (Nathan, 2026-12-22).
  - **One reader of the choice as drawn,** `itemListOps.ts::renderedTracking`: the placement's `trackingMode`, or else the saved choice.
    - `renderedWorkphaseId` reads `lib/tracking.ts::trackingInEffect` over it and the attachment as drawn, so a list and a box can't disagree.
    - D3's reader reads it too, and gives a Card its box only while it's drawn Free with the Quick choice (D1).
  - **So the copies draw what the ghost's placement says:**
    - over the region holding the first workphase, over Backlog and over Done, the shortCard copies of a Card saved as Quick draw its box, checked over Done (D2);
    - over a workphase after the first, they draw none;
    - at a Card's Descendants layer, both copies are Stub rows with a Stub's box, as Story 4 built;
    - a Stub saved as Quick, popped out of its Card, swaps a Stub's box for a Card's.
  - **From the release to the answer,** the pending marker keeps the placement's `trackingMode`. So a Card saved as Quick, dropped on a later workphase, is drawn without its box from the release. The fold already holds a written row's tracking to a later-sent write's (`itemWriteReconciliation.ts::withPlacedFields`).
- **D8. The moves the Inbound asks for come first, in a phase that changes no behavior.**
  - **Approved as written** (Nathan, 2026-12-22).
  - **The status readers** (Story 4's #24, Story 5's #28): `itemListOps.ts`'s block, from `CarriedItem` to `stubCheckReader`, moves to `components/workflow/effectiveStatusReaders.ts`. That module imports the `rendered*` readers one way, and the block's tests move with it. D3's reader of the Card's box is added there, in Phase 4.
  - **`useBoardDnd.test.ts`'s two write describes** (#24, #32) move to `useBoardDnd.writes.test.ts`.
    - The fixture they share with another describe, and the rendered-hook harness, move to `client/src/test/`.
    - `dragOverP` and `startColumnDrag` call the helpers they copy.
    - The Card box's write tests join the new file in Phase 4.
  - **The catalog follows the moves.** Automation lines name both files: `useBoardDnd.test.ts` for DRAG-1.37, DRAG-2.11, DRAG-4.22 and DRAG-4.41, and `itemListOps.test.ts` for several cases more. So the Coder lists which tests moved, and the Reconciler rewrites the lines from the move's diff (`.claude/guides/test-coverage-workflow.md`, "What the Reconciler accepts"). The QA Engineer hands it over in Phase 6.
  - **Why first:** both moves are in the code Phases 4 and 5 extend. Done later, they'd move the new code too, and done alone, the gate shows that a move kept every answer.
- **D9. A create that names no Tracking choice saves one by its project** (Nathan, 2026-12-22). A create that names one is unchanged, and wiki item-status §3.4's refusals still hold.
  - **The create's project owns or inherits a workflow with at least one workphase:** Workflow.
  - **It owns or inherits no workflow, or one with no workphase:** Quick.
  - **The create names no project:** Quick.
  - **Read as:**
    - "a valid workflow" is one with at least one workphase, the test item-status §2.3 and §3.4 already use (`itemWriteRules.ts::trackingRefusal`);
    - a child's project is its parent's (`POST /items`), so a child created Attached takes its default from that project;
    - a create that names a workphase still saves Workflow (§4.7), and only a workflow with one lets it name one.
  - **Existing items keep the choice they're saved with,** with no data change. Each is switched by hand, from its Sheet (Nathan, 2026-12-22, Open questions).
  - **The server:** `itemCreate.ts::resolveCreate` passes a default read from the project's effective workflow, where it passes `defaultTrackingMode` now. Then:
    - the comments that say a create saves Workflow follow it: `itemCreate.ts`'s `CreateRequest`, `routes/items.ts`'s tracking field, and `client/src/components/item-detail/ChildrenSection.tsx`'s create;
    - so do the contract's description (`server/src/schemas/items.ts`, the create's `trackingMode`) and the MCP tool's (`mcpTools.ts`, `create_item`'s `tracking_mode`), and `npm run contracts:generate`;
    - `items.tracking_mode`'s column default (`schema.ts`) stays `workflow`, which needs no migration. The Coder confirms no insert relies on it.
  - **The tests' Givens:** an item saved as Workflow in a project whose workflow can't track it can't be built by a create there any more. Naming `workflow` is refused there, and naming none now saves Quick. Such a Given is created where Workflow tracks it, then moved, or its workflow's workphases are deleted. About ten test files build such projects: the server's route tests, `tests/api`'s status and tracking specs, and three UI specs. The ones whose Given leans on the old default change.
  - **Where:** Phase 4, beside the box, since D1 reads the choice it saves.

### Phase 1 — The wiki *(PO)*

The PO writes the three rulings, D1, D2, D5's control and look, D7 and D9 in as `**Planned:**` passages, and fills in Scope's wiki passages. D3, D4, D6 and D8 are the code's. Nothing in the code changes.

- **The passages:** Scope's list.
- **For the PO** (both answered, Amendments, 2026-12-23):
  - whether a Card's box goes in item-attachment §12, beside the Stub's, or with the Quick Card in board-drag-interaction §5 and boards-columns-unsorted §3. **Answered:** item-attachment §12;
  - whether "Quick Card" gets a line in the wiki README's Vocabulary, beside Stub and Card. **Answered:** no.

**Stop:** Nathan reviews the passages.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes `Planned` cases for Phase 1's passages, and fills in Scope's cases.

- **The box (D1, D2, D5):**
  - where it's drawn: a Quick Card in Backlog, Active and Done, in a merged and an expanded column, in Unsorted's row for the first workphase, and in the Active (no workphases) group;
  - where it isn't: a Card saved as Workflow, one on a board whose workflow has no workphase included;
  - checking from Backlog and from Active: Done, first in the Done list, with `completedAt` and an activity entry;
  - unchecking: Active, last where the first workphase's items are, and never Backlog;
  - a press on the box starts no drag of the Card, and a click on it opens no Sheet.
- **Its write (D4):**
  - the preview from the click;
  - the pending pulse;
  - a second click;
  - a refusal with no drag running;
  - a refusal that lands mid-drag.

  These are the Stub's DRAG-6.35–DRAG-6.38, for a Card.
- **The drops (D6), the first-workphase drops Story 5's D14 left for this story:**
  - a Quick Card from Backlog and from Done into the region holding the first workphase, by each band, in a merged column and in an expanded one's first sub-row: it names no workphase and stays Quick;
  - a Stub saved as Quick detached in place under a Card shown in the first workphase, which lands as a Quick Card;
  - the same Stub detached to a later workphase, which saves it as Workflow.
- **Drawn as it lands (D7):**
  - the copies' box over each kind of region;
  - a Quick Stub popped out of its Card;
  - the box gone from the release, after a drop on a later workphase.
- **A create's default (D9):**
  - a create that names no choice, in a project whose workflow has a workphase, one whose workflow has none, one with no workflow, and with no project, by the API and by the MCP tool;
  - a child created Attached, by its parent's project;
  - a create that names a choice, unchanged;
  - revised: the existing cases that state a create saves Workflow when it names none (in STAT-2, STAT-4 and ATT-10 among others).
- **ATT-1.25's Card half** (Inbound).
- **The candidate case** on item-status §4.7 with item-attachment §9 (Inbound).
- **Revised, if the PO widens §10's fourth resync:** the DRAG-6 cases that name a refused Stub-checkbox write.

**Stop:** Nathan reviews the cases.

### Phase 3 — Groundwork *(Coder)*

D8's two moves. No behavior changes, so existing tests stay green, and only the files they're in change.

- **The status readers** to `effectiveStatusReaders.ts`, with their tests.
- **The write describes** to `useBoardDnd.writes.test.ts`, with the shared fixture and harness in `client/src/test/`, and `dragOverP` and `startColumnDrag` on the helpers they copy.
- **The return lists the tests that moved, and their files,** for the Reconciler in Phase 6.

**Gate, then continue** (The orchestration trial): the gate, the E2E run the stop takes and the commit check. Then the Orchestrator commits and starts Phase 4.

### Phase 4 — The Card's box *(Coder)*

- **D9's default,** its comments and descriptions, and the contract regenerated, with its server tests, and the tests whose Givens lean on the old default.
- **D3's reader, context, box, handler and send,** with the renames, and `cardCheckOf` (D2) with its tests.
- **D5's box** on a live Card. The shortCard draws its box in Phase 5, with D7, so a copy is never drawn with a box it won't land with.
- **D4's write and its marker.**
- **`workflow/AGENTS.md`:** the box lines, renamed, and the Card's box in the test-surface list.
- **Vitest:**
  - the box on each kind of Card D1 names, and on none other;
  - what it shows and sets (D2);
  - the preview from the click, a Card's Stubs drawn by it included;
  - the answer folded;
  - a stale answer dropped after a second click;
  - a refusal's silent reload;
  - a refusal that lands mid-drag stopping the drag with the `'write-failed'` cause, in `useBoardDnd.writes.test.ts`;
  - a check over a pending detach, which keeps the Card Free;
  - the control: a press on the box starts no drag of the Card, and a click opens no Sheet.

**Gate, then continue** (The orchestration trial): the gate, the E2E run the stop takes and the commit check. Then the Orchestrator commits and starts Phase 5. D9's known reds go forward, and the QA Engineer clears them in Phase 6.

- **For this trial only** (Nathan, 2026-12-23). A phase that settles a look is normally a stop for review. This one continues so the trial can run more phases back to back. It isn't a rule for other plans.
- **The risk accepted:** Phase 5 draws the box in the drag's copies. So a change to the box's place or look after Phase 5 costs more than one made right after Phase 4.
- **Nathan's look at the box** moves into Phase 5's pass.

### Phase 5 — The drops, drawn as they land *(Coder)*

- **D6:** `Placement.trackingMode`, set by `regionListFor` and read by `requestFor`, and the pickup's choice as drawn.
- **D7:** `renderedTracking`, read by `renderedWorkphaseId` and the box's reader, and the shortCard copies' box.
- **Vitest:**
  - each of D14's drops, sending no workphase for a Quick landing and the workphase for a Workflow one;
  - a Quick item on a later workphase, its placement leaving `workflow`;
  - a Workflow item's every drop, unchanged;
  - the copies' box over each kind of region, and a Quick Stub popped out;
  - the pending marker's tracking from the release, and a re-drag before the answer.

**Stop for review:** the gate, the E2E run the stop takes and the commit check. The Orchestrator commits, and the session stops for Nathan's hands-on pass:
- Phase 4's box: checking and unchecking Quick Cards in each column and in Unsorted, and a Card created in a project whose workflow has no workphase;
- D14's drops, and a Quick Stub's detach;
- the copies as they cross the board;
- the box, with the drags around it.

A finding goes to Triage. The stop's report names each drag spec the phase added to the known reds, and no test is changed to make it pass.

### Phase 6 — Handoff and verification *(Coder, PO, Test Planner, QA Engineer)*

Steps 1–5 of `.claude/guides/story-done-checklist.md`, with the build's Triage entries triaged first (Nathan, 2026-12-23). The phases already wrote the living-docs handoff. The QA Engineer's work comes last in the order, since it's complete only once the triage's changes to the wiki and the test plan are in. It starts at once, alongside the triage.

1. **Nathan triages the build's entries,** Triage's "From Phase 3" to "From Phase 5", with the Architect.
   - A taken item that changes the wiki or a case goes into the PO's or the Test Planner's pass in step 2.
   - A deferral lands where it's routed, so the PO and the Test Planner can point to it and move on.
2. **Once the triage is done,** in this order, under an Orchestrator (Running step 2, below):
   - **The PO** clears the built passages' markers, deletes the passages they replace, and makes the wiki changes the triage took. It took none.
   - **The Test Planner** then applies the handoff and the triage's case changes, and sets the Planned cases `Open`.
   - **The Coder:** one batch, for the checker's support for accepted failures (Triage, "From Phase 4"), the triage's follow-ups for it, and any test hook the QA Engineer asks for. It adds to the handoff.
3. **The QA Engineer,** from the start of step 1:
   - **takes the build's 2b's as taken,** and holds back a test that depends on an entry still open: one whose case, Given or setup that entry's options would change. It finishes the test once the entry is ruled and its change is in;
   - **may write tests for Planned cases** whose passages the handoff lists as built. Before the coverage review, it checks each of its tests against its case as the Test Planner's pass leaves it;
   - **clears the known reds** and the stale test text listed with them (Triage, "From Phase 4"), and words `tests/helpers/boardLocators.ts:67`'s Stub box for both boxes;
   - **writes the Playwright tests** for Phase 2's cases, ATT-1.25's Card half among them;
   - **takes its Inbound items:** #33's helpers, #35's move, and the no-drag check's home, once the Card box's test calls it;
   - **hands the Reconciler the moves' diffs,** Phase 3's and #35's, so it rewrites the Automation lines they change;
   - **sends a defect or a test hook to the Coder** through Open questions, as it finds one, so it's fixed before the audit. A case gap or a question for the PO goes in Triage. One raised while step 1 is still open joins that triage, and the rest wait for the close.

**Running step 2** (Nathan, 2026-12-23): an Orchestrator session spawns the PO, then the Test Planner, then the Coder, each once the one before it has returned and passed its check. The Coder keeps its E2E runs apart from the QA Engineer's. The trial section's rules hold for the run ("The orchestration trial"), with these changes, which are the Architect's:
- **The QA Engineer's session runs alongside, outside the Orchestrator.** Nathan started it. The Orchestrator doesn't brief it or message it. No writer edits a file the QA Engineer has changed: a pointer the Coder's change breaks in such a file is listed for the QA Engineer instead.
- **A writer's check:**
  - **the PO's and the Test Planner's:** each file it changed is its own, `check:docs` passes, and its return covers what step 2 asks of it;
  - **the Coder's:** the commit check.
- **The QA Engineer's work in progress is its own.** A gate hit or an E2E red in a file under `tests/` that the Coder didn't change, apart from the known reds, is listed in the report for Nathan, and isn't a trigger. A red in a spec file nobody changed goes to the triggers.
- **E2E runs don't overlap.** Every run starts slot 0's server on port 3010. Before each run, the Coder checks that nothing is listening there (`Get-NetTCPConnection -LocalPort 3010 -State Listen` in PowerShell), and waits while something is. A run that fails at its start on a taken port isn't a red run: it's run again once the port is free. Nathan asks the QA Engineer's session to check the same way.
- **Each step's commit holds only its writer's files,** added by path, never by `git add -A` or `git commit -a`. The plan and `tests/` stay out, since the QA Engineer writes in both, and Nathan commits them with its work. The message is `Story 5.1 Phase 6 - <the step>`.
- **The Orchestrator also writes Landed lines,** under the Triage follow-ups and the Open question its writers carry out. It re-reads the plan before each write to it, since the QA Engineer writes there too.
- **The run ends with a stop for review,** after the Coder's commit. The report names each step's files and commit, the Landed lines, and what it listed for the QA Engineer. The log of the Orchestrator's messages with its writers is generated from its transcript, into `C:\Users\natha\Dev\orchestration-logs\story-5-1-phase-6.md`, shaped like the earlier two.

Then the coverage review, once every test is in and the full suite is green.

### Phase 7 — Close

The story's audit, then one triage: the audit's findings, with the QA Engineer's and the coverage review's entries still open. Then the fix batches and Nathan's sign-off (the checklist's steps 6–8, its two triages taken as one). Every Inbound deferral is done, or re-routed to a destination that names it.

## The orchestration trial

Phases 3–5 run in one session, the **Orchestrator's**. It's the second trial. Story 5's close ran the first over its fix batches (2026-12-22), and its rules are in [Story 5's close](story-5-close.md), "The orchestration trial". This section restates them for a build, so it stands alone now that doc is archived. What both trials teach goes into an Orchestrator persona. Until then, this section is the whole of the role for Phases 3–5.

**What it tests** (Nathan, 2026-12-22): whether a marker at each phase's end is enough for one Orchestrator to follow both kinds of run, with no instructions for either. Each phase ends with one:
- **Gate, then continue:** once the commit check passes, the Orchestrator commits and starts the next phase.
- **Stop for review:** once the commit check passes, the Orchestrator commits, and the session ends with a report to Nathan. The next phase waits for his word.

Phases 3 and 4 continue. Phase 5 stops. Phase 4 continues for this trial only (its stop).

**The order:**
1. **Phase 3:** a fresh Coder. The commit check, the commit, and on to Phase 4.
2. **Phase 4:** a fresh Coder. The commit check, the commit, and on to Phase 5.
3. **Phase 5:** a fresh Coder. The commit check, the commit, and a stop for review.

A phase whose check fails isn't committed, and the session stops there. An idle writer is continued only to give it an answer it's waiting on.

**What the Orchestrator does:**
- **Briefs each writer** with its persona, its phase, the decisions the phase builds and this section. A writer reads root `AGENTS.md`, its persona, this plan's Goal, those decisions, its phase and this section, and the code its phase names, not the whole plan.
- **Spawns only the writers the phases name,** and the reviewers the Coder's persona names. Neither the Orchestrator nor a writer brings in another role. A question for the PO, the Test Planner or the Architect is a Triage entry.
- **Writes only this plan's Triage, and the commits.** The Coder keeps its own part of this plan, the Code map. The Orchestrator never edits code, tests or a living doc, and never settles a finding itself.
- **Writes to this plan only while the writer is idle.** A writer with a question ends its turn. The Orchestrator writes the entry, then continues the writer with the answer.
- **An interim notice isn't a return.** A writer waiting on a background run has ended its turn, but it isn't idle. The Orchestrator waits for its report.
- **Checks the writer's claims itself:** the files the tree diff names, the E2E run's JSON report, and its own run of the gate.

**Sorting what a Coder raises:** every question, decision point or disputed finding gets a Triage entry. The entry gives the options, "defer it" and "leave it as shipped, with no rule" among them, the level it touches and its lean. The writer suggests one of three tags, and the Orchestrator sets it:
- **2a, open:** nothing later in the trial depends on it. The writer carries on without an answer, and Nathan rules it at review.
- **2b, taken on its lean:** the writer goes ahead with its lean, and the entry records the options, the one taken and why. A 2b applies only where undoing it is cheap: a small change in the phase's own files, with nothing a later phase builds on that would come out differently. A ruling against the lean is a follow-up.
- **2c, stop:** considerable work, in this phase or a later one, depends on the answer. The phase isn't committed, the writer's work stays in the tree, and the session stops for Nathan.

**A question about the wiki or the test plan** is a 2b at most: the code says more than the doc, or reads it another way. The writer builds its best reading. The entry names the doc and its passage, and offers three options: amend the doc, rework the code, or leave both, where the code says more without disagreeing. No doc changes in the trial.

**The plan's triggers for Nathan are stops (2c).** Each reads a run apart from its known reds (the commit check).
- **a red run, after the flake check:**
  - the System log is read for standby during the run (Kernel-Power 506 and 507);
  - an existing test with no flake history then gets five repeats and its whole spec file;
  - a red test the phase changed is a stop at once;
- **a test noticeably slower** than in its last green run;
- **a failure the rules below can't settle.**

A test is never changed to make it pass.

**A failure at the stop** (Nathan, 2026-12-23), from the gate or from a test:
1. **The writer fixes what its persona lets it edit.**
   - For a regression, that means fixing the code.
   - For a test the story made out of date, it means updating the test, but only if the test is the writer's own: the Coder owns the Vitest suites and the QA Engineer the Playwright ones. The change goes on the ID-bearing list.
   - It never means changing a test just to make it pass.
   - **The Coder and QA Engineer overlap** (Nathan, 2026-12-23): a Coder may edit a pointer in a Playwright file's comment when its own move or rename broke it. A pointer is a file path or a `::` symbol name, and the edit changes nothing else. Each one goes on its return's list.
2. **Text the writer may not edit is an accepted checker failure, and a 2a.** That covers a comment, a `.md` file or any other non-code text outside its persona's permissions, beyond the overlap above. It includes a pointer fix that would need a wiki or test-plan change, or any other change in the QA Engineer's files. It's listed in the Triage, like a known red.
3. **A test the new code breaks, which the writer judges out of date rather than a regression, becomes a known red, and goes in the Triage.**
   - The writer ties it to the decision or the case that changes it.
   - The Orchestrator checks that tie against the plan. A test it can't tie to the plan is a regression (rule 1), or a 2c.
4. **Anything these rules can't settle is a 2c.**

No writer crosses into another role's files, and none brings in another agent, beyond what this section already allows. The Coder and QA Engineer overlap is the only crossing it allows. Accepted checker failures and known reds both go forward, and Phase 6 clears both. The story doesn't close while either list holds anything.

**The commit check.** A phase is committed only when all of these hold:
- **The writer's return records:**
  - its start and end tree ids;
  - each review check, each finding and what was done with it;
  - the ID-bearing Vitest tests whose assertions or setup changed, for the handoff;
  - any Playwright test it broke;
  - in Phase 3, the tests that moved and their files.
- **The Living-docs handoff holds those lists:** the tests that moved, the ID-bearing Vitest changes and the known reds. The Coder writes them in the phase, so they outlast the session.
- **The gate passes, apart from accepted checker failures,** and the Orchestrator runs it itself to confirm.
  - `npm run check` runs every stage to its end, and reports each. While an accepted failure is open, the writer and the Orchestrator run `npm run check -- --accept <stage>=<text>`, with one `--accept` for each, and the gate fails only on a hit no entry accepts. `test:unit` takes none (Triage, "From Phase 6's step 2").
  - The report lists the hits each entry accepted. Every other stage is green.
- **The phase's E2E run is green, apart from its known reds:** the area run the stop takes (`.claude/guides/testing-strategy.md`, "Which run each stop uses"). Smoke's report and the area's are kept apart, each run with `--only` and its own report name. The Orchestrator reads the JSON report itself, not the run's output.
  - **A known red** is a Playwright test the story's own change breaks, or one the writer judges out of date (rule 3 above): the Coder persona's "otherwise" case, which the QA Engineer updates. The Coder's return lists it, with the decision or the Scope case that changes it, such as D9's Givens, or a case Scope replaces at close.
  - **The Orchestrator ties each one to the plan,** and reads its failure in the JSON report. A red it can't tie to the plan goes to the triggers.
  - **A known red skips the flake check,** since it fails every time.
  - **The list goes in the Triage,** under the phase, as one entry for the QA Engineer in Phase 6. Each later phase's run is judged against it. A known red that passes again is noted there, and a new red goes to the triggers.
- **No 2c is open,** and every 2a and 2b has its entry.
- **Every Fix finding is fixed.** A finding the writer disputes stays open in its return, with a 2a entry.

**What the commit holds:** the files `git diff <start tree> <end tree>` names, and this plan. Nothing else in the tree. The message is `Story 5.1 Phase N - <the phase's title>`.

**The review checks and runs:** the Coder runs its own, as its persona says: its Code Reviewer, `/code-review`, and its E2E runs in the background. The first trial showed that a subagent can do all three.

**Outside the trial:** Phases 1 and 2, the rest of Phase 6, and the close run as Approach and phases has them. Phase 6's step 2 runs under an Orchestrator too, with the changes Phase 6 gives ("Running step 2").

## Code map

Kept by the Coder from Phase 3.

| Symbol | Carries |
|---|---|
| `components/workflow/effectiveStatusReaders.ts`: `CarriedItem`, `boardStatusLinks`, `effectiveStatusReader` | D8: the board's status readers, moved from `itemListOps.ts` unchanged. They read `itemListOps.ts::renderedParentId` and `renderedIsStub`, and `itemListOps.ts` imports nothing from them. |
| `components/workflow/effectiveStatusReaders.ts::itemCheckReader` | D3, Phase 4: the one reader of every box, `stubCheckReader` renamed. An item drawn as a Stub reads `stubCheckOf`, and one drawn Free with the Quick choice reads `cardCheckOf`. Phase 5, D7: it reads the choice as drawn, `itemListOps.ts::renderedTracking`, the carried item's as its pickup drew it (`CarriedItem.trackingMode`) while its ghost's placement names none. Its second parameter, `asCard`, asks for a Card's box alone, so a shortCard copy draws none for an item drawn as a Stub. |
| `components/workflow/effectiveStatusReaders.test.ts` | D8: the readers' tests, moved from `itemListOps.test.ts` unchanged, with the file's two local helpers (`item`, `placements`) restated. |
| `client/src/test/boardDndHarness.ts`: `boardWithCap`, `pickupOf`, `itemPickup`, `itemRelease`, `depsWith`, `startDrag`, `heldMove`, `overBoardState`, `pointerTo` | D8, #24 and #32: the rendered-hook harness, shared by both hook test files. `startDrag` now takes the pickup event (default `itemPickup`), so a column's drag can begin through it. A file that calls `heldMove` mocks `api/items`. |
| `client/src/test/boardDndHarness.ts`: `ZERO_CLOCKS`, `cardKey`, `awayFromP`, `insideP`, `overP`, `boardWithColumnA`, `mountColumnWithCardP` | D8: the fixture the re-drag describe shares with the zero-delay pop-cycle describe: column a's list with the Card P in its top. `mountColumnWithCardP` now takes `{ belowP, beside }`, so a further Card can sit in the list below P. |
| `components/workflow/useBoardDnd.writes.test.ts` | D8: the hook's two write describes, "a Stub’s checkbox" and "a re-drag of a Card whose drop is still in flight". Phase 4 adds "a Card’s checkbox", 6 tests. |
| `useBoardDnd.test.ts`: `dragOverP`'s describe, `startColumnDrag` | #32: `dragOverP` samples through `pointerTo`, and its describe mounts through `mountColumnWithCardP`. `startColumnDrag` is `startDrag` with the column's pickup. |
| `client/src/lib/effectiveStatus.ts`: `ItemCheck`, `ItemCheckOf`, `stubCheckOf`, `cardCheckOf` | D2, D3: `StubCheck` and `StubCheckOf` renamed. `cardCheckOf` is a Free item's box: checked when it's drawn Done, always changeable, setting Active from Done and Done otherwise. |
| `components/workflow/EffectiveStatusContext.ts`: `ItemCheckContext`, `useItemCheck` | D3: `StubCheckContext` and `useStubCheck` renamed. The store's `checkOf` is `itemCheckReader`'s. |
| `client/src/components/ItemCheckbox.tsx`: `ItemCheckbox`, `ItemCheckHandler` | D3, D5: the one box, a Stub's and a Card's, moved from `StubRows.tsx::StubCheckbox`. Its wrapper stops pointerdown and click, and takes a class, so a Card's sits one title line high. |
| `KanbanCard.tsx`: the full body's title line, `CARD_TITLE_LINE_CLASS`, `CARD_BOX_WRAPPER_CLASS` | D5: a live full Card draws `ItemCheckbox` at the leading edge of its title line. The prop is `onItemCheck`. Phase 5, D7: `ShortCard`, both copies, draws it read-only on the same title line, through `asCard`. |
| `CardList.tsx::CardListRenderProps`'s `onItemCheck`, through `KanbanCard.tsx`, `SectionRows`, `StubRows.tsx`, `HierarchyModal.tsx` and `BoardView.tsx` | D3: the one handler, `onStubCheck` renamed. |
| `components/workflow/useBoardDnd.ts::checkItem`, `checkMarker` | D3, D4: `checkStub` renamed, one send for both boxes. A Stub's marker is as it was. A Card's is `{status, slot}`, `existing` for a check and `append` for an uncheck, over a write in flight's parent opinion only. |
| `server/src/lib/itemWriteRules.ts::createTrackingDefault` (with the private `workflowCanTrack`, which `trackingRefusal` reads too) | D9: the choice a create that names none saves, read by `itemCreate.ts::settleCreate`. `itemStatus.ts::defaultTrackingMode` stays the column's default. |
| `server/tests/fixtures.ts`: `setItemTracking`, `createWorkflowItemWithNoWorkphase`, `createWorkflowItemIn` | D9's Givens: an item saved as Workflow where Workflow can't track it, which a create naming none no longer makes. The first writes the row, and the other two build the item through the API. |
| `components/workflow/itemListOps.ts`: `Placement.trackingMode`, `renderedTracking` | D6, D7: the Tracking choice a drop leaves, on the placement, and the choice each item is drawn with, the placement's or the saved one. `renderedWorkphaseId` and `drawnItem` read it, so a pending Workflow drop draws the item in its workphase and a re-drag starts from Workflow. |
| `components/workflow/placement.ts`: `regionListFor`, `PlacementSubject.firstWorkphaseId` | D6: `workflow` on the placement for an item saved as Quick dropped on a workphase region that doesn't hold the first workphase (`listHolds` over the region's members), none otherwise. The first workphase is the session's. |
| `components/workflow/DragSessionContext.ts::DragSession.firstWorkphaseId`, set by `dragPickup.ts::dragStartFor` | D6: the workflow's first workphase at pickup, which `regionListFor` reads for the drag's drops. |
| `components/workflow/dragRequest.ts::requestFor` | D6: names a workphase only for an item that lands tracked by Workflow (`placement.trackingMode ?? item.trackingMode`). A Quick landing names its status and band anchor, or nothing; a Quick Stub's detach names `isAttached: false` and its status. |
| `components/workflow/useBoardDnd.ts::commitRelease` | D6: a release whose placement names no choice keeps the in-flight marker's, as it keeps its status, so a re-drag of a pending Workflow drop stays drawn as Workflow through the first write's stale answer. |
| `client/src/lib/effectiveStatus.ts::ItemCheckOf`, `EffectiveStatusContext.ts::useItemCheck`, `ItemCheckbox.tsx::ItemCheckbox` | D7: each takes `asCard`. The store passes the carried item's pickup choice into `itemCheckReader`. |
| `client/src/test/dragFixtures.ts`: `makeDragSession`, `carriedItem`; `client/src/test/boardDndHarness.ts::releaseOf` | Phase 5's fixtures: the session's `firstWorkphaseId` (`todo`, its origin's), the carried item's choice (`workflow` by default), and a release over any item's id. |
| Phase 5's tests: `placement.test.ts` "an item saved as Quick, dropped where it keeps its choice or becomes Workflow"; `itemListOps.test.ts` `renderedTracking`; `effectiveStatusReaders.test.ts` "itemCheckReader: the drag’s copies"; `useBoardDnd.writes.test.ts` "useBoardDnd: the Tracking choice a drop leaves"; `KanbanCard.test.tsx` "a Card’s checkbox", two tests | D14's drops, the copies' box and the pending marker (Results, Phase 5). |
| `server/src/routes/testHelpers.ts`: `PATCH /api/test/items/:id/tracking-mode` | The row-write 2b's follow-up: an item's saved Tracking choice, written to the row, for STAT-2.4's V and STAT-3.19's U, an item with no project saved as Workflow. The body is checked by `schemas/items.ts::trackingModeSchema`. `routeDiscovery.test.ts` lists it with the other test routes. |
| `scripts/check/`: `stages.mts::STAGE_NAMES`, `expandStage`; `hits.mts`' readers; `args.mts::parseArgs`; `verdict.mts::judgeStage`, `report`; `main.mts` | Phase 4's 2a for Phase 6: `npm run check` runs every command of the eight stages, each on its own, following each root script's `&&` chain through `npm run` and `npm --prefix`, and fails only on a hit no `--accept <stage>=<text>` matches. A reader answers `null` for output it can't read whole, which fails its stage. `test:unit` takes no accepted failure. |

## Results

### Phase 3

- **D8's two moves, with no behavior change.**
  - The status readers, from `CarriedItem` through `stubCheckReader`, are in `effectiveStatusReaders.ts`, and their 11 tests in its test file. Every importer and every pointer to them follows.
  - The hook's two write describes, 7 tests, are in `useBoardDnd.writes.test.ts`. The harness and the shared fixture are in `client/src/test/boardDndHarness.ts`, and `dragOverP` and `startColumnDrag` call `pointerTo`, `mountColumnWithCardP` and `startDrag`.
  - Every moved test's title and assertions are as they were, by a diff of each block against the start tree. The one line that differs is the re-drag describe's mount call (the handoff).
  - **Test counts:** `itemListOps.test.ts` 92 → 81 with `effectiveStatusReaders.test.ts` 11, and `useBoardDnd.test.ts` 48 → 41 with `useBoardDnd.writes.test.ts` 7, as run.
- **Tree ids:** start `6484125d04e29d41c09d5f1fb994e6cf1d374af3`, end of code `c2283269b0c5e44af8c3a13fbe6937b4b3160886`.
- **The gate:** `npm run check` passed, at `c2283269`.
- **E2E,** at `c2283269`:
  - **Smoke** (`tests/output/coder-s51-p3-smoke.json`): 28 passed, 0 failed, 0 flaky, 0 skipped.
  - **Areas DRAG and ATT, `--only`** (`tests/output/coder-s51-p3-area.json`): 492 passed, 0 failed, 0 flaky, 20 skipped. The 20 are skipped in the baseline too.
  - **Why those areas:** the readers draw the board's done look and each Stub's box, item-attachment §12's rules (ATT), and the drag's copies and the hook's tests read them (DRAG).
  - **Times against `tests/output/baseline-s51-full.json`:** no test is noticeably slower, by more than half its baseline time and 3 s. The same tests sum to 40.1 s against 45.6 s for smoke, and 1,494 s against 1,575 s for the areas.
  - **Playwright tests broken:** none. No known red.
- **Decisions and questions** (for the Triage):
  - **2b, taken:** `workflow/AGENTS.md`'s Testing conventions name `useBoardDnd.writes.test.ts` and the harness, beyond the brief's "where it names the readers' home". The line read as if every rendered-hook test were in `useBoardDnd.test.ts`. Options: keep it, revert it, or defer it. Cheap to undo, and nothing later builds on it.
  - **2b, taken:** the harness's helper shapes. `startDrag` takes the pickup event, not an id and a point, so a column's drag can begin through it. `mountColumnWithCardP` takes `{ belowP, beside }`, since `dragOverP`'s Card Q sits inside the list. The cost is the setup lines the handoff lists, and one line of the moved re-drag describe. Options: keep them; or keep `startDrag`'s id form with a fourth pickup parameter and the rest-argument `mountColumnWithCardP` with a second helper; or leave it as shipped. Phase 4's write tests build on `overBoardState` and `heldMove`, not on these two shapes.
  - **2a, open:** `dragOverP` still builds `boardWithCap(4, [column('a', ['todo'], { displayMode: 'merged' })])`, which is `boardWithColumnA('merged')`. #32 named only `pointerTo`, `mountColumnWithCardP` and `startDrag`, so it's left. Options: swap it in, defer it, or leave it as shipped.
  - **2a, open:** the cleanup `/code-review` suggested, a guard in `heldMove` for a file that doesn't mock `api/items` (Review log).

### Phase 4

- **D9's default:** `itemWriteRules.ts::createTrackingDefault` gives a create that names no choice Workflow where its project owns or inherits a workflow with a workphase, and Quick otherwise, with no project included. A child takes its parent's project, so its default too. The route's, the schema's and `create_item`'s descriptions say so, and the contract is regenerated. No app insert relies on the column's default: the create names its choice, and `deepSeed.ts`'s inserts take the column's `workflow` in projects whose workflow has workphases, which D9 gives them too.
- **D3's one of each:** the reader `itemCheckReader`, the context `ItemCheckContext` with `useItemCheck`, the box `ItemCheckbox.tsx::ItemCheckbox`, the handler `onItemCheck` and the send `useBoardDnd.ts::checkItem`. `stubCheckOf` keeps its name, and `cardCheckOf` is D2's.
- **D5's box** on a live full Card saved as Quick, at the leading edge of its title line. The Card's `ShortCard` draws none until Phase 5.
- **D4's write:** `PATCH /items/:id/move` with `{status}`, through `sendItemMove`, with the marker `{status: 'done', slot: 'existing'}` or `{status: 'active', slot: 'append'}`. Over a write in flight it keeps only that write's parent opinion.
- **The Phase 5 seam:** `itemCheckReader` reads the saved choice, `byId.get(itemId)?.trackingMode`, for an item drawn Free. D7's `renderedTracking(item, placements)` replaces that one read. Its tests build the saved choice into each item, so a drop's marker that changes the choice is Phase 5's test to add.
- **Tests:** server, 1,709 passed; client, 1,309 passed. The new ones: `cardCheckOf`, 4 tests; the reader's Card box, 4; the hook's Card-box writes, 6; `KanbanCard.test.tsx`'s box, 5; and the server's STAT-2.8 and STAT-2.9.
- **Tree ids:** start `2c844611813d34e7df1fe1b281b4c2b33bbb32b6`, end of code `00155152eccc1c125504b84682e4af39c7dfcfb5`.
- **The gate:** `npm run contracts:check` passed. `npm run check` fails at `check:docs` on 2 `symbol-ref` hits, `tests/helpers/boardLocators.ts:67` and `tests/helpers/checkboxSurface.ts:51`, which name `StubRows.tsx::StubCheckbox` (the 2c below). The rest of the gate passes, run step by step: type-check, `check:e2e-areas`, each lint, the format check and the unit tests.
- **E2E,** at `00155152`:
  - **Smoke** (`tests/output/coder-s51-p4-smoke.json`): 28 passed, 0 failed, 0 flaky, 0 skipped.
  - **Areas STAT, BCU, ATT and DRAG, `--only`** (`tests/output/coder-s51-p4-area.json`): 630 passed, 14 failed, 0 flaky, 20 skipped. The 14 are D9's known reds (Living-docs handoff), and the 20 are skipped in the baseline too.
  - **Why those areas:** D9 changes what a create saves (STAT), and so every seed that builds an item saved as Workflow where Workflow can't track it (BCU's Active (no workphases) group, ATT's arrivals). The box is item-attachment §12's (ATT), boards-columns-unsorted §3 says where it's drawn (BCU), and it's a control on the board's drag element, previewed by the drag layer's markers (DRAG). TC and TREE aren't reached: an item's position scope never reads its tracking.
  - **The first area run's two drag reds, fixed:** "DRAG-1.5, DRAG-1.26, DRAG-1.28, DRAG-1.35, DRAG-3.22: one hold from column enters populated P with both Stub copies and whole-Card bounds", and its sub-row twin, in `tests/ui/drag-layer-transitions.spec.ts`, failed `expect(after.x).toBeGreaterThan(before.x)` at line 202. In the new flex title line the title's `<p>` shrank to its text, so the spec's hover at the title's center landed near the Card's left edge, where the copy's x is clamped. It takes `flex-1`, and fills the line as before. Both pass in the second run.
  - **Times against `tests/output/baseline-s51-full.json`:** no test is noticeably slower, by more than half its baseline time and 3 s. The same passing tests sum to 43.8 s against 45.6 s for smoke, and 1,632 s against 1,624 s for the areas.
- **Decisions and questions** (for the Triage):
  - **2c, the gate:** `tests/helpers/boardLocators.ts:67` and `tests/helpers/checkboxSurface.ts:51` name `StubRows.tsx::StubCheckbox`, which D3 moves to `ItemCheckbox.tsx::ItemCheckbox`. `check:docs` fails on them, and `tests/` is outside the Coder's files. Level: the E2E helpers' comments. Options: a comment-only edit of the two lines to `ItemCheckbox.tsx::ItemCheckbox`, by the Coder with leave or by the QA Engineer now; keep a `StubCheckbox` alias in `StubRows.tsx`, against D3; defer it to Phase 6, leaving the gate red until then; or leave it as shipped. Lean: the comment-only edit, now, since the commit check needs a passing gate. `boardLocators.ts:67` also calls the locator a Stub's box, and a Card's box has the same name now, which is the QA Engineer's to word. Everything else in the phase is done, so nothing waits on the answer but the commit.
  - **2b, taken, the test plan:** the server tests re-titled to the replacing cases' IDs, STAT-2.2 to STAT-2.6, STAT-2.3 to STAT-2.7 and STAT-3.18 to STAT-3.20, and written to their Givens, with STAT-2.8 and STAT-2.9 added. Options: keep them; keep the old IDs until Phase 6; or leave the old tests as shipped. Cheap to undo, and nothing later builds on the titles.
  - **2b, taken, the test plan:** STAT-2.4's V and STAT-3.19's U, an item with no project saved as Workflow, can't be built by any write under D9. The server tests write the row (`fixtures.ts::setItemTracking`). The Playwright tests will need the same, which `/api/test` may not offer yet: the QA Engineer's. Options: keep the row write; drop V and U from the cases; or defer it. Lean: keep them, since items saved before D9 hold that choice (Open questions, "items already saved as Workflow where Workflow can't track them").
  - **2b, taken, the test plan:** ATT-5.18's Then needs X, C1 and G1 saved as Workflow, and its Given doesn't name a choice. The test sets them by `setItemTracking`. Options: keep it, with the case's Given naming the choice; or rebuild each through `createWorkflowItemIn`, which the Given's attached tree makes long. Lean: keep it, and the Test Planner states the choice in the Given. ATT-5.11's Playwright X, created in a project with no workflow, is the same: saved as Quick now, it lands in Backlog, not Unsorted (Known reds).
  - **2a:** the Card box's Vitest tests carry no case IDs, as the Stub box's don't. DRAG-6's and ATT-14's cases are the E2E's.
  - **2a:** no Vitest test that the shortCard draws no box, since Phase 5 reverses it.
  - **2a, the names:** `ItemCheck`, `ItemCheckOf`, `itemCheckReader`, `ItemCheckContext`, `useItemCheck`, `ItemCheckbox`, `ItemCheckHandler`, `onItemCheck` and `checkItem`. Options: keep them, or another word for "an item's box", such as "Done box". Lean: keep them.

### Phase 5

- **D6, the choice a drop leaves:** `placement.ts::regionListFor` sets `Placement.trackingMode` to `workflow` for an item saved as Quick dropped on a workphase region that doesn't hold the first workphase, the session's `firstWorkphaseId` (set at pickup by `dragPickup.ts::dragStartFor`), and omits it otherwise. `dragRequest.ts::requestFor` names a workphase only for an item that lands tracked by Workflow, so a Quick Card from the Backlog or Done column, or a Quick Stub's detach, on the first workphase's region names `active` and its band's anchor, or `isAttached: false` and its status, and no workphase. The placement keeps its `workphaseId`, the list it's drawn in.
- **D7, the choice as drawn:** `itemListOps.ts::renderedTracking`, the placement's choice or the saved one, read by `renderedWorkphaseId`, `drawnItem` (a re-drag starts from it) and `itemCheckReader`. The carried item reads the choice its pickup drew while its ghost's placement names none (`CarriedItem.trackingMode`). Both shortCard copies draw `ItemCheckbox` read-only on their title line, through `asCard`, a Card's box only.
- **The pending marker:** the release's placement is the marker, so it carries the choice. `useBoardDnd.ts::commitRelease` keeps the in-flight marker's choice when the release names none, as it keeps its status, since the first write's answer lands stale. `itemWriteReconciliation.ts::withPlacedFields` already keeps the written row's choice against a later-sent write, so it's unchanged.
- **Tests:** client, 1,327 passed (1,309 before, 18 new). The new ones are in the Living-docs handoff. Probes, each a source edit reverted after: `requestFor` naming the workphase for every landing failed DRAG-3.51, DRAG-3.52, DRAG-5.26 and DRAG-5.27; `itemCheckReader` reading the saved choice failed DRAG-3.53, DRAG-3.54 and the reader's DRAG-6.44; and `commitRelease` dropping the kept choice failed the hook's re-drag DRAG-6.44. Not shown failing first: `renderedTracking`'s two tests and `drawnItem`'s DRAG-6.44, the two `KanbanCard.test.tsx` tests, the hook's other two DRAG-6.44 tests, and the reader's "draws no box on a shortCard copy while the ghost is a Stub in its Card’s section".
- **Tree ids:** start `87585834146b7b39694ca65fbca34d6ebb8060ab`, end of code `99a6cdbc88f51f37fb6b84d7221eae24767d2c6f`.
- **The gate:** `npm run check` passed in full, at `99a6cdbc`. Phase 4's two `check:docs` hits are gone.
- **E2E,** at `99a6cdbc`:
  - **Smoke** (`tests/output/coder-s51-p5-smoke.json`): 28 passed, 0 failed, 0 flaky, 0 skipped.
  - **Areas STAT, BCU, ATT and DRAG, `--only`** (`tests/output/coder-s51-p5-area.json`): 630 passed, 14 failed, 0 flaky, 20 skipped. The 14 are Phase 4's known reds, each failing at the same line, and the 20 are skipped in the baseline too.
  - **Why those areas:** the drops and their copies are the drag layer's (DRAG); a Quick Stub's detach and the box are item-attachment §8 and §12's (ATT); where a Quick item is shown and a drop's choice are boards-columns-unsorted §3's and item-status §4.7's (BCU, STAT). Running Phase 4's areas also checks its 14. TC and TREE aren't reached.
  - **Times against `tests/output/baseline-s51-full.json`:** no test is noticeably slower, by more than half its baseline time and 3 s. The same passing tests sum to 42.5 s against 45.6 s for smoke, and 1,635 s against 1,624 s for the areas.
  - **Playwright tests broken:** none. No Playwright test drives D14's drops or the copies' box yet, so Phase 5 adds no known red.
- **Decisions and questions** (for the Triage):
  - **2b, taken:** the first workphase is the session's (`DragSession.firstWorkphaseId`, read through `PlacementSubject`), set at pickup, so a drag's drops read one value. Options: keep it; pass it to `placementFor` as a parameter from the hook; or mark each region with whether it holds the first workphase. Lean: keep it, as the pickup already takes `firstWorkphaseId` from `BoardView.tsx`.
  - **2b, taken, board-drag-interaction §10:** D6 says the placement's choice is omitted for every drop but a Quick item's on a later workphase. A re-drag of that pending drop starts from Workflow (`drawnItem`), and a release that names no choice keeps the in-flight marker's (`commitRelease`), so the item is drawn as Workflow, with no box, until the second answer lands. Options: keep it; drop the keep, so such a release draws the stored Quick box until its answer lands; or defer it. Lean: keep it, since §10's "A re-drag before the answer starts from the choice the pending drop leaves" reads that way, and the status is kept the same way.
  - **2b, taken, board-drag-interaction §5a:** a shortCard copy draws a Card's box only (`asCard`), so it draws none for an item drawn as a Stub, as `StubRows.test.tsx`'s "is not drawn on a shortCard copy, or on an overflow row" asks. Options: keep it; draw a Stub's box on such a copy; or defer it. Lean: keep it, reading §5a's "as the Card would draw it" as a Card's box.
  - **2a, leave it as shipped:** a Free, Active Quick item with no position, released in the first workphase region's middle band, now writes nothing, and its in-flight marker comes back. It has no position only while an uncheck's write is in flight, whose marker already draws the append. Options: keep it; or send a status alone so the server appends; or leave it as shipped, with no rule.
  - **2a:** `workflow/AGENTS.md`'s "Never test `trackingMode` by hand in a list or a drag" now says it's for the workphase an item is in, since `regionListFor` and `requestFor` read the saved choice for the drop's outcome (the `/code-review` nit).

### Phase 6 — QA Engineer (step 3)

One current packet, rewritten after each family of tests. Done: every test is in, and none is held.

- **Tree ids:** start `7dd51a47` (`de1b94b1`'s tree; the plan's uncommitted edits are the triage's and mine). End of code `5a259110`, over `2881367f`, the Coder's step 2 commit, the tree the second full suite ran on. Only this plan's Results changed after it. The reviews' last passes read `df7fe227`, which differs only in `BOARD_TOUR`'s comment, reworded as the Test Reviewer asked.
- **Files in scope:** the Playwright specs and helpers below, and this plan's Results, Review log, Open questions and Triage. Nothing else.
- **Family 1, D9's known reds and the item-status cases** (`tests/api`, `tests/ui/quick-items-board.spec.ts`, `tests/helpers`):
  - **12 of the 14 known reds pass.** Each Given that built an item saved as Workflow by a create naming no choice now builds it through two new helpers in `tests/helpers/itemStatusSetup.ts`, the API twins of the server's fixtures:
    - `seedWorkflowItemWithNoWorkphase`: created while the workflow holds a workphase, which is then deleted;
    - `seedWorkflowItemIn`: created in a project of its own, then moved into a project that uses no workflow.

    They're used by `seedNoWorkphaseBoard`'s `X` (BCU-5.15, BCU-5.16, BCU-5.17, both BCU-5.18s), ATT-5.11's `X`, ATT-5.19's `Y`, BCU-1.14's `X` and `Y`, and BCU-4.9's `X`.
  - **Held, the other 2:** STAT-2.4 (`itemTrackingChanges.spec.ts`) and STAT-3.19 (`itemTracking.spec.ts`), untouched and still red, waiting on the test hook (Open questions). Each needs an item with no project saved as Workflow: `V` and `U`.
  - **Re-titled to the replacing cases, and rewritten to their Thens** (`itemTracking.spec.ts`):
    - STAT-2.2 → STAT-2.6: `E`, in `PE`, is dropped;
    - STAT-2.3 → STAT-2.7: the creates in `PC` and `PF` are added, the children are dropped (STAT-2.8 has them), and each create expects its project's choice;
    - STAT-3.18 → STAT-3.20: the creates naming no choice expect `quick`.
  - **New:** STAT-2.8 and STAT-2.9 (`itemTracking.spec.ts`), and STAT-11.9 (`itemTrackingChanges.spec.ts`). STAT-11.9's server test, "a Free Active item made Workflow as it arrives …" in `server/tests/routes/items.tracking.test.ts`, is now stamped `STAT-11.9: …`, the Vitest mapping Nathan approved (Inbound deferrals, the candidate case). It passed alone, by `npx vitest run -t "STAT-11.9"`.
  - **The stale text:**
    - `itemTracking.spec.ts:380`'s comment now says the creates are saved as Quick (STAT-2.7);
    - `boardLocators.ts::stubBox`'s header now covers both boxes, a Stub's and a Card's, and so does `stubBoxOf`'s. The names are kept;
    - `itemTrackingChanges.spec.ts:92`'s comment is STAT-2.4's Given, which stays true; the test is held.
  - **The rows of the workflow's table:**
    - the Givens built another way (BCU-1.14, BCU-4.9, BCU-5.15–5.18, ATT-5.19): a run of the file, with times;
    - ATT-5.11, whose Given also gains an assertion that `X` is saved as Workflow, and STAT-2.6, 2.7, 3.20, 2.8, 2.9 and 11.9: the Test Reviewer;
    - the comments: the gate.
- **Runs** (`npx playwright test`, by file, at the tree before STAT-2.8, 2.9 and 11.9):
  - `tests/output/qa-s51-p6-reds.json`: the six files holding the known reds, 71 passed and 2 failed, STAT-2.4 and STAT-3.19 at the lines the handoff lists. Against `tests/output/baseline-s51-full.json`, no test is slower by more than half its baseline time and 3 s. The compared tests sum to 53.3 s against 55.0 s.
  - `tests/output/qa-s51-p6-tracking.json`: `itemTracking.spec.ts`, 12 passed, STAT-3.19 failed.
  - `tests/output/qa-s51-p6-stat-11-9.json`: STAT-11.9 alone, passed.
- **What proves each clause** (Weighing a Surface Test), for the cases still to write:
  - **ATT-14.1–14.7, ATT-1.28 and ATT-10.16:** surface tests, by clicks and reads; ATT-14.7 by ATT-13.8's press. No signal.
  - **DRAG-3.51, DRAG-3.52, DRAG-5.26 and DRAG-5.27:** one surface drop per variant, the gestures of DRAG-3.48, DRAG-3.49, DRAG-5.25 and DRAG-5.19. Each variant aims differently, so none repeats one gesture. No signal.
  - **DRAG-6.39–DRAG-6.44:** surface tests with the move held, as DRAG-6.35–DRAG-6.38's are. The test lets each hold go, so nothing races. No signal.
  - **Flagged, for Nathan: DRAG-3.53 and DRAG-3.54, the copies' box over each region.** Each Then follows one carry across five or six places: the Backlog, Done, `B`, `A` and its two sub-rows, and a Card's section. That means a pop-out, a pop-in and a zoom in a row, more than two of the app's clocks, and likely more than 4 s.
    1. *What each wait buys:* each region is a clause, so every wait buys one.
    2. *What its failure tells you:* that the copies draw the wrong box over a region. Phase 5's `effectiveStatusReaders.test.ts` tests "DRAG-3.53" and "DRAG-3.54" pin the reader per region, but not the drawn copies, or the box taking no input.
    3. *The precision is the Then's:* both copies, at each place.

    **The options:** keep it as one carry for each item; simplify it into short carries, one test for each kind of region, each with one clock (lean); or one carry at the surface with the matrix left to the Vitest reader tests, whose mapping you'd approve.

    **Ruled** (Nathan, 2026-12-23): the lean, short carries, one test for each kind of region, if the split cuts the total run time and covers every clause of both cases.

    **The estimate:** it doesn't. Each short carry still needs its own board, a pick-up, and the pop-outs that reach its region, so the split came to about 50 s against about 30 s for one carry per item. **Ruled** (Nathan, 2026-12-23): one carry per item.
- **Family 2, the Card's box** (`tests/ui/card-checkbox.spec.ts`, new):
  - **New:** ATT-14.1–ATT-14.7, on ATT-14's board, and ATT-1.28. Each is the Test Reviewer's.
  - **Inbound #33's helpers** (`tests/helpers/boardDragSurface.ts`):
    - `seedMergedFirstColumnBoard` builds the merged-first-column board, which `drag-quick-card.spec.ts` (`seedQuickCardBoard` and DRAG-5.25) and `quick-items-board.spec.ts` (BCU-1.13) built by hand. ATT-14 and ATT-1.28 use it too.
    - `popStubOutToColumn` is `popOutToColumn` for any Stub, Card and neighbor, and DRAG-5.25's gesture calls it. `popOutToColumn` now calls it with the detach boards' names, so its four callers are unchanged.
  - **The no-drag check's home:** kept in `tests/helpers/checkboxSurface.ts`. ATT-14.7 is its new caller, and both specs that press a box already import that file, whose header covers a press on any target. `stub-checkbox.spec.ts`'s `boardBoxes` and `expectSameBoxes` moved there too, for ATT-14.7's no row moves. The file's header and its comments now name an item's box, a Stub's or a Card's.
  - **The rows of the workflow's table:** the new tests, the Test Reviewer. The helper swaps (DRAG-3.47–DRAG-3.50, DRAG-5.25, BCU-1.13, and ATT-13.4 and ATT-13.8 through the moved helpers): a run of the file, with times. The comments: the gate.
  - **Run** (`tests/output/qa-s51-p6-family2.json`): `card-checkbox`, `stub-checkbox`, `drag-quick-card` and `quick-items-board`, 41 passed. Against the baseline, no test is slower by more than half and 3 s. DRAG-3.47 (merged) took 5.7 s against 3.0 s. It's the first test its worker runs, and it took 4.7 s in `qa-s51-p6-reds.json` too, before its setup changed. The rest of the file holds its times.
- **Family 3, the add forms** (`tests/ui/quick-item-create.spec.ts`, new):
  - **Inbound #35's move:** ATT-10.13 and ATT-10.14 move from `quick-items-board.spec.ts`, unchanged, with their board (`seedQuickFormBoard`). ATT-10.15 moves from `item-sheet-tracking.spec.ts`, and its add-a-child steps become the file's `addChild`, which ATT-10.16 calls too. `item-sheet-tracking.spec.ts`'s `openSheet` moves to `boardLocators.ts`, beside `closeSheet`, since both specs open a Sheet. Both old files' headers now say what they hold.
  - **New:** ATT-10.16.
  - **The rows of the workflow's table:** ATT-10.13 and ATT-10.14, a run, then the Reconciler, from the move's diff. ATT-10.15, the same, with its helper swap. STAT-11.6–11.8, which now call the moved `openSheet`: a run. ATT-10.16: the Test Reviewer.
  - **Run** (`tests/output/qa-s51-p6-family3.json`): the new file and the two it came from, 13 passed. The moved tests' times, by title: ATT-10.13 2.2 s against 1.2 s (now its file's first test), ATT-10.14 1.0 s against 0.9 s, and ATT-10.15 1.2 s against 1.2 s. Nothing is slower by more than half and 3 s.
- **Family 4, the drops** (`tests/ui/drag-quick-card.spec.ts`, appended):
  - **New:**
    - DRAG-3.51: ten tests, one for each variant, and K saved as Workflow in `A`'s middle band;
    - DRAG-3.52: four tests, the middle band's preview read with the release held;
    - DRAG-5.26: five tests, `X`, `Y` and `Z` merged, and `X` and `Y` with `A` expanded. Each asserts the request carries the placement the drop line shows ("with the release's placement");
    - DRAG-5.27: `V` detached in place in `B`, and its four set-downs.

    Each is the Test Reviewer's.
  - **The gestures:** DRAG-3.48's, DRAG-3.49's, DRAG-5.25's and DRAG-5.19's, on the merged-first-column board.
    - A Stub's pop out into a region that holds only its own Card rests outside the Card, since the whole Card is its own Descendants region. In `B` that's the column's empty body, through `boardDragScenario.ts::emptyBodyPoint`, which now takes any column. In the `Doing` sub-row it's just inside the sub-row's bottom edge.
    - A set-down on the Done column leaves `B` by the gap between `B` and Done. Its first draft left by the gap before `B`, and crossing back over `B` popped it back in.
  - **The rows of the workflow's table:** the new tests, the Test Reviewer. `emptyBodyPoint`'s wider type and comment: the gate, since its callers' calls are unchanged.
  - **Run** (`tests/output/qa-s51-p6-family4.json`, after checking that port 3010 was free): the file, 40 passed. The 16 tests already in the baseline sum to 37.6 s against 41.4 s, and none is slower by more than half and 3 s. The new tests take 1.5–4.5 s; DRAG-5.27's set-downs are the longest, at 4.0–4.5 s, a pop out by the clock and then a second pop out. The side-highlight variant of DRAG-3.51 also passed three times of three alone (`qa-s51-p6-family4-beside.json`).
- **Family 5, the Card box's writes:**
  - **New:**
    - `tests/ui/card-checkbox-writes.spec.ts`: DRAG-6.39–DRAG-6.43, the Stub's DRAG-6.35–DRAG-6.38 tests' shape on DRAG-6.39's board: DRAG-6.39, both orders of DRAG-6.40, DRAG-6.41, both drags of DRAG-6.42, and DRAG-6.43;
    - `drag-quick-card.spec.ts`: DRAG-6.44's three, on DRAG-3.51's board with Q (`seedLandingBoard`'s new `withQ`).

    Each is the Test Reviewer's.
  - **Shared helper:** `checkboxSurface.ts::recordRowFrames` takes an options object, and with `inRegion` also counts the frames that draw the row inside a drag region. DRAG-6.40 uses it for "never drawn … in the Done column". `stub-done-look.spec.ts`'s one call that passed `withinId` now passes it in the options. A probe, run once and deleted, showed the count goes above 0 for a Card checked into the Done column (12 of 17 frames).
  - **The rows of the workflow's table:** the new tests, the Test Reviewer. `recordRowFrames`' callers, whose calls keep the same state: a run, with times.
  - **Run** (`tests/output/qa-s51-p6-family5.json`, after the port check): `card-checkbox-writes`, `drag-quick-card`, `stub-checkbox-writes` and `stub-done-look`, 67 passed. The tests in the baseline sum to 89.2 s against 86.5 s, and none is slower by more than half and 3 s.
- **Against the Test Planner's pass** (`7fd443fb`): it set this step's cases Open, and changed no Then they assert. ATT-5.11's Given now names `X` saved as Workflow, which its test asserts (family 1). ATT-10.16's last sentence is reworded, and its test asserts only the creates, as before.
- **The Test Planner's list** (Triage, "From Phase 6's step 2"):
  - **The Givens that now name the saved choice as Workflow:** each test reads its item back saved as Workflow before its gesture. DRAG-3.1 and DRAG-3.3 through `boardDragScenario.ts::seed`'s `X`; DRAG-3.34's `B` and `D` (`drag-backlog-list.spec.ts`); DRAG-3.45's `S`, `T` and `V` (`stub-done-look.spec.ts::seedCarriedStubs`); DRAG-5.17, 5.18 and 5.24 in the B17 test (`drag-5-stub-detach.spec.ts`); DRAG-5.19 and 5.24 through `boardDragSurface.ts::seedDetachBoard`'s `X`; and ATT-5.11's `X` and `X2` (family 1). No build changed: each item was already saved as Workflow. `itemStatusSetup.ts::seedWorkflowItemIn` now also saves the moved item as Workflow whatever `data` names.
  - **ATT-5.18** is a server Vitest test, `items.tracking.test.ts`, which already builds `X`, `C1` and `G1` saved as Workflow. No Playwright test carries it.
  - **The fourth resync's Card checkbox write** (DRAG-6.15, 6.16, 6.22): DRAG-6.42's tests carry it, and DRAG-6.38's the Stub's. Whether the three cases' own tests should is left for the coverage review (Triage, "From Phase 6").
  - **ATT-13.9** is Manual. **ATT-10.16, STAT-3.12 and STAT-3.19's** wording and pointers change nothing their tests assert.
  - **Run** (`tests/output/qa-s51-p6-givens.json`, after the port check): the eight specs, 138 passed and 10 skipped, the earlier held-back tests. Two tests are 1.7 s slower than the baseline, under the bar.
- **STAT-2.4 and STAT-3.19, un-held** on the Coder's route (Open questions, Used):
  - **`tests/helpers/seed.ts::pinItemTracking`,** new, wraps `PATCH /api/test/items/:id/tracking-mode`. `seed.ts`'s header lists it.
  - **STAT-2.4:** `N` is built by `seedWorkflowItemIn` into P0, and `V`'s choice by `pinItemTracking`. Both are read back Free, Backlog, with no workphase, saved as Workflow, before the write.
  - **STAT-3.19:** under D9, `W` and `G` were saved as Quick too, not only `U`. `W` is built by `seedWorkflowItemWithNoWorkphase` in PE, `G` by `seedWorkflowItemIn` into P0 and then attached to `N` by a move, and `U`'s choice by `pinItemTracking`.
  - **Runs:** `tests/output/qa-s51-p6-hook.json` and, after the review's changes, `qa-s51-p6-hook2.json`: `itemTracking.spec.ts` and `itemTrackingChanges.spec.ts`, 38 passed each.
  - **A probe,** run once and deleted: a Free item moved under an item with no project keeps its project, so no write leaves an item with no project saved as Workflow today (Triage, "From Phase 6", for `cross-project-item-moves.md` §3).
- **STAT-3.19's refusal, as STAT-3.20's** (Triage, "From Phase 6", the Test Planner's Then): each of the three refusals of `X` named `workflow` now also matches the `error` against "workflow" and "workphase", as STAT-3.20's test does, and reads `X` whole and the notifications' count before and after, so nothing is written. Runs: `tests/output/qa-s51-p6-stat-3-19.json`, STAT-3.19 three times, 3 passed; and, after the notifications' read, `qa-s51-p6-stat-3-19b.json`, `itemTracking.spec.ts` and `itemTrackingChanges.spec.ts`, 38 passed.
- **DRAG-3.53 and DRAG-3.54, one carry per item** (`tests/ui/drag-quick-card.spec.ts`, appended, on `seedLandingBoard` with the new `withW` and `withP`):
  - **New:**
    - DRAG-3.53, merged, for `Q` and `W`: picked up in `A`, read there, zoomed into `T1`'s section, then popped out to Board and read over the Backlog, Done, `B` and `A` columns, then cancelled;
    - DRAG-3.53, with `A` expanded, for `Q` and `W`: read in the item's own sub-row, then popped out and read over the `Todo` and `Doing` sub-rows;
    - DRAG-3.54, for Stubs `X` (Quick) and `Y` (Workflow) of `P`: read in `P`, popped out to `A`, then to Board over the Done column and `B`, popped into `B`, zoomed into `R1`'s section, then cancelled.
  - **Shared helpers** (`tests/helpers/checkboxSurface.ts`): `expectCopies`, moved from `stub-done-look.spec.ts`, now polls its ghost reads; `expectCopyBoxes` reads both copies' boxes over a region, with the form; `expectBoxTakesNoInput` reads a copy's box as taking no input; and `expectBoxesIn` now asserts the row is drawn once before it counts. `dragGesture.ts::CARD_ZOOM_CARRY` is the tuning DRAG-3.54 and `stub-done-look.spec.ts` share.
  - **The rows of the workflow's table:** the new tests, the Test Reviewer. `stub-done-look.spec.ts`'s calls through the moved helpers, and `expectBoxesIn`'s callers: a run of each file, and the Test Reviewer's confirming pass.
  - **Runs** (each after the port check):
    - `tests/output/qa-s51-p6-353b.json` and `qa-s51-p6-354.json`: the new tests, three times each, 18 passed;
    - `tests/output/qa-s51-p6-353-fixes.json`, after the review fixes: `drag-quick-card`, `stub-done-look`, `card-checkbox` and `card-checkbox-writes`, 75 passed. The new tests take 2.1–5.8 s, 24.7 s together. Nothing in the baseline is slower by more than half and 3 s;
    - `tests/output/qa-s51-p6-boxes-in.json`, after `expectBoxesIn`'s change: `card-checkbox` and `drag-quick-card`, 57 passed.
- **Held:** none.
- **For Nathan:**
  - **A cost verdict, "Simplify", DRAG-3.53's merged `W` test** (4.4 s). The Test Reviewer: for `W` the Then states only that its shortCard copies draw no box anywhere, so the zoom into `T1`'s section and the pop-out after it buy no clause. The option: drop the zoom for `W`, and pop straight out of `A` to Board. **Recommend:** take it. It saves the zoom's dwell and cue and one pop-out, about 1.5 s, and `Q`'s test still carries the zoom.
    **Ruled** (Nathan, 2026-12-23): take it. **Done:** `W`'s carry pops straight out of `A` to Board, on `POP_OUT_ONLY_NO_SNAP`, and its title drops the zoom. `Q`'s is unchanged. Run (`tests/output/qa-s51-p6-353w.json`, after the port check): DRAG-3.53's four tests three times each, 12 passed. The merged `W` test takes 3.3 s, against 4.4–4.6 s.
  - **A cost verdict, "Keep", DRAG-3.54** (5.8 s and 5.7 s), past the 4-second signal. Every route that covers the zoom into `R1` waits out the same seven clocks, and a split adds a board without saving a clock. **Recommend:** keep it. **Ruled** (Nathan, 2026-12-23): keep it.
  - **A Consider, STAT-11.9's split:** the server test carries the case's first half and `itemTrackingChanges.spec.ts` the second (Review log). **Recommend:** leave it to the coverage review, which judges a case across its tests.
  - **For the living docs:** STAT-2.2's, 2.3's and 3.18's tests are re-titled to STAT-2.6, 2.7 and 3.20 (family 1), and testing-strategy's "Setting up a state the API refuses" gains `pinItemTracking` (Living-docs handoff).
- **The stop's checks:**
  - **Reviews:** the Test Reviewer, the Code Reviewer and `/code-review` over `tests/helpers`, each with its confirming pass (Review log). The Reconciler rewrote ATT-10.13–10.15's Automation lines.
  - **The gate:** `npm run check` passed in full, all eight stages, at `4aa8e2b9`, and `check:docs` again after this plan's edits, 0 hits. An earlier run failed `test:unit` on the server suite while another session's server Vitest run was live, and `check:docs` on one of my comments, which is fixed.
  - **After the gate,** only `W`'s test and a comment changed, in `drag-quick-card.spec.ts`, which passed ESLint, Prettier and `npm run typecheck`.
  - **Full suite** (`npm run test:e2e`, each after the port check): at `4aa8e2b9` (`tests/output/qa-s51-p6-full.json`), and again after `W`'s Simplify, at `5a259110` (`tests/output/qa-s51-p6-full2.json`). Each: 815 passed, 0 failed, 0 flaky and 20 skipped, the earlier held-back tests in drag files this step didn't touch. Against `tests/output/baseline-s51-full.json` (763 passed, 20 skipped), no test is slower by more than half and 3 s. In the second, the compared tests sum to 1,702 s against 1,795 s, and 58 are new.
- **The coverage review's inputs** (Nathan committed `cc02b464`; `c559e2d2` is his next):
  - **Tree judged:** `5a259110`, the second full suite's, over the range `2da72cb1` → `5a259110`. Uncommitted in it: this plan, and two catalog files, ATT-10.13–10.15's Automation lines (the Reconciler's, from #35's move) and STAT-3.19's Then (the Test Planner's).
  - **The coverage report** (`npm run report:catalog`): no lost coverage, no Manual case a running test carries, no stale Automation line, no case with two statuses. 633 Automated, 61 Open, 11 Manual, 3 Planned, of 708.
  - **The green run:** the full suite (`tests/output/qa-s51-p6-full2.json`), and server and client Vitest, all files, on the same tests: 1,711 passed (`tests/output/qa-s51-close-vitest-server.json`) and 1,327 passed (`tests/output/qa-s51-close-vitest-client.json`).
  - **The range's diffs:** the test files', the catalog's and the file list, in the session's scratchpad.
- **The coverage review:** reported at `5a259110` (Review log).
  - **The Reconciler** saved it word for word as `docs/audits/coverage-review-story-5-1.md`. It wrote the 27 cases to `Automated`, both statuses and the Automation lines, in ten catalog files. It returned nothing for missing evidence.
  - **Checked after:** the saved file matches the reviewer's message. `npm run report:catalog` finds no lost coverage, no Manual case a running test carries, no stale line and no case with two statuses. It gives 660 `Automated`, 34 `Open`, 11 `Manual` and 3 `Planned`, of 708, the review's totals. `check:docs`: 0 hits.
- **Next:** Nathan decides Triage's "From the coverage review", then the one follow-up round: the gaps he sends back, the same reviewer's confirming pass, and the Reconciler's Follow-up section.

### Phase 6 — Coder (step 2)

- **The test route** (Open questions, the QA Engineer's ask): `PATCH /api/test/items/:id/tracking-mode`, body `{ "trackingMode": "quick" | "workflow" }`. It writes the row and answers 200 `{ "ok": true }`; 404 `{ "error": "Item not found" }` for no such item; 400 `{ "error": "trackingMode must be one of quick or workflow" }` for another string, and `{ "error": "trackingMode must be a string" }` for any other value or none, writing nothing. `testHelpers.test.ts` covers it, an item with no project saved as Workflow and back included, and `routeDiscovery.test.ts` lists it. The wrapper in `tests/helpers/seed.ts` is the QA Engineer's.
- **The checker** (Triage, "From Phase 4", the 2a for Phase 6): `npm run check` is `node scripts/check/main.mts`. It runs the eight stages in order, and each stage's `&&` chain is followed through `npm run` and `npm --prefix … run` into its commands, which run one by one, each to its end, so no failure hides another (the seven `tsc` runs included). A plain `npm run check` fails on any failure. `npm run check -- --accept <stage>=<text>`, repeated, accepts every hit of that stage whose line holds the text. A hit is the tool's line rewritten from the repo root, such as `tests/helpers/boardLocators.ts:67:12 symbol-ref …`, so a path, a path and line, or a rule can be named. It ends with a table of the stages (pass, accepted, or FAIL), the failures not accepted, those accepted with the entry that took each, and any entry that matched no hit. A reader that can't read a failed command's output whole (a line it doesn't know, or a count that isn't its hits) fails the stage, and `test:unit` takes no `--accept`. Its tests are `scripts/check/*.test.mts`, in `test:scripts`.
- **`dragOverP`'s board** (Triage, "From Phase 3"): `boardWithColumnA('merged')`, and `useBoardDnd.test.ts` no longer imports `column`.
- **Probes:** a scratch `scripts/check/zz-probe.mts` with a type error, two lint errors, a format hit and a `check:docs` hit, run under `npm run check` with four `--accept`s naming its path: each stage read its hits from the real tools' output, the check passed with 5 accepted hits, and the file was deleted. The run before it, with no list, failed `test:unit` on `database is locked` in the server suite, a second server Vitest run at the same time (server `AGENTS.md`), and reported it as a failure with no hit read. The checker's tests weren't shown failing first.
- **Tree ids:** start `58d0b032d2a071aebeee44a685b74e65c3656185`, end of code `5f415fa9fcdce286d6d47642a52a096401382605`.
- **The gate:** `npm run check`, with no list, passed in full: all eight stages pass.
- **E2E:**
  - **Smoke** (`tests/output/coder-s51-p6-smoke.json`): 28 passed, 0 failed, 0 flaky, 0 skipped.
  - **STAT and DRAG-4, `--only`** (`tests/output/coder-s51-p6-area.json`): 151 passed, 2 failed, 0 flaky, 0 skipped. The two are the known reds held for the route: STAT-3.19 (`tests/api/itemTracking.spec.ts:502`) and STAT-2.4 (`tests/api/itemTrackingChanges.spec.ts:100`), each expecting `trackingMode: 'workflow'` and receiving `quick`, until the QA Engineer's wrapper calls the route. No other red. No standby in the System log during either run.
  - **Why those areas:** the route serves STAT-2.4 and STAT-3.19 (STAT); `dragOverP`'s describe carries DRAG-4.22 and DRAG-4.41 (DRAG-4). The checker is tooling, which no Playwright test reaches.
  - **Times against `tests/output/baseline-s51-full.json`:** no test is noticeably slower. The same passing tests sum to 44.7 s against 45.6 s for smoke, and 276.2 s against 280.0 s for the area.
- **Playwright tests broken:** none, and no pointer.

## Review log

### Phase 3

- **`/code-review` at medium,** over the phase's 15 client files (start tree `6484125d`, reviewed at `f7a8641d`). No correctness finding. Four nits:
  - **`workflow/AGENTS.md`'s Testing conventions** named only `useBoardDnd.test.ts` for the rendered hook. **Done:** the line now names `useBoardDnd.writes.test.ts` and `client/src/test/boardDndHarness.ts` (a 2b, below).
  - **`effectiveStatusReaders.ts`'s header said what `itemListOps.ts` does** ("never reads this module"), against code-comments rule (e). **Done:** the header names the two readers it reads, and `itemListOps.ts`'s header says they're also read by `effectiveStatusReaders.ts::boardStatusLinks`. The direction rule stays in `workflow/AGENTS.md`.
  - **`Placement.status`'s doc comment** had one line past 120 columns after the pointer change. **Done:** reflowed.
  - **`heldMove` works only where the test file mocks `api/items`,** which the harness's header asks for in prose. **Left as it is:** a cleanup suggestion, not acted on mid-phase. A file that forgets the mock fails at once on its first `heldMove`.
- **Code Reviewer, fresh,** on the diff from `6484125d` to `16437dec`. One Fix:
  - **`itemListOps.ts`'s header said "the `rendered*` readers" are read by `boardStatusLinks`,** which reads only `renderedParentId` and `renderedIsStub`. **Fixed:** the header names the two.
  - Checked with no finding: every pointer to the moved symbols, the AGENTS.md lines, the new headers, the moved titles and assertions, and the imports.
- **Its confirming pass** on the fix (`16437dec` to `c2283269`): fixed, nothing new.

### Phase 4

- **`/code-review` at medium,** over the working tree's changes (start tree `2c844611`). Four findings:
  - **The E2E specs still assert the old create default,** `tests/api/itemTracking.spec.ts` and the seeds that build an item saved as Workflow where Workflow can't track it. **Left:** `tests/` is the QA Engineer's. They're the known reds (Living-docs handoff).
  - **Two `tests/helpers` comments name `StubRows.tsx::StubCheckbox`,** which D3 moves to `ItemCheckbox.tsx::ItemCheckbox`. `check:docs` reports both, so `npm run check` fails. **Left open:** `tests/` is outside the Coder's files (Results, the 2c).
  - **`createTrackingDefault` took no `tx`,** unlike the file's other query rules. **Done:** it takes `tx?` and passes it on.
  - **The route's tracking comment cited item-status §3.4** for the default, which §2.2 states. **Done:** it cites §2.2.
- **Code Reviewer, fresh,** on the diff from `2c844611` to `7cc9fc8e`. No finding in the diff's own files. Three Fix findings, all outside them:
  - **The two `tests/helpers` comments** above. `boardLocators.ts:67` also calls the locator a Stub's, and a Card's box has the same name now.
  - **`tests/api/itemTracking.spec.ts`:** STAT-2.3's title, ID and assertions, and line 380's comment, say a create naming none saves Workflow.
  - **`tests/api/itemTrackingChanges.spec.ts:92-99`** and the other E2E seeds that assume the old default.
  - **Left, all three:** `tests/` is the QA Engineer's, and the specs are the known reds. A Consider, `mvp-deferrals.md`'s two renamed names, is in the handoff.
- **Its confirming pass** at `7cc9fc8e`, unchanged: the diff's own files need no fix, and its findings stand as above.
- **The area run's two drag reds, fixed** (Results): the title's `<p>` shrank to its text in the new flex title line, so a hover at its center landed near the Card's edge. It takes `flex-1`, and fills the line as before.
- **The Code Reviewer's confirming pass on that fix** (`7cc9fc8e` to `00155152`): nothing to fix, and the comment above the title line still holds. Its earlier findings stand.

### Phase 5

- **`/code-review` at medium,** over the phase's 19 client files (start tree `87585834`, reviewed at `009c6b35`). Four findings:
  - **Important, a re-drag whose first write is refused mid-drag** would release from the pickup's `workflow`. **Dismissed:** a refusal or a reindex resyncs (`dragRequest.ts::sendItemMove`), and a resync stops a drag running, so no such release is made.
  - **Nit, a Quick item with no position released in the first region's middle band writes nothing.** **Left:** its in-flight marker comes back and draws the same append (Results, the 2a).
  - **Nit, `regionListFor` and `requestFor` test `trackingMode` by hand,** against `workflow/AGENTS.md`'s rule. **Done:** the rule now names the workphase an item is in, and points to the drop's choice.
  - **Nit, `makeDragSession` gave `firstWorkphaseId: null` with a `todo` origin.** **Done:** it's `todo`.
- **Code Reviewer, fresh,** on the diff from `87585834` to `82dfc9d4`. No Fix. Five Notes, all acted on:
  - **"is on no shortCard copy of a Card saved as Workflow"** drew only the overlay copy. **Done:** it draws the in-list ghost too.
  - **`workflow/AGENTS.md`'s testing-surface line** still said a Card "saved as Quick" draws its box. **Done:** "drawn with the Quick choice", and the Workflow choice.
  - **`toRequest`'s header** called the Tracking choice a field worth sending. **Done:** it decides whether a workphase is named.
  - **`ItemCheckbox.tsx`'s header** had an unclear "It", and **`makeDragSession`'s comment** an overlong line. **Done,** both.
- **Its confirming pass** on the fixes (`82dfc9d4` to `99a6cdbc`): all five settled, nothing new.

### Phase 6 — the coverage review

- **Test Reviewer, fresh and cold,** at `5a259110`, over the range `2da72cb1` → `5a259110`, from the inputs in Results ("The coverage review's inputs"). No test or catalog file has changed since. The report is saved word for word as `docs/audits/coverage-review-story-5-1.md`.
  - **Newly proved, `Open` → `Automated` (27):** STAT-2.6–2.9, STAT-3.20, STAT-11.9, ATT-1.28, ATT-10.16, ATT-14.1–14.7, DRAG-3.51–3.54, DRAG-5.26, DRAG-5.27 and DRAG-6.39–6.44, each on its "whole Then".
    - STAT-3.20's "no item is created" is carried by the server route test alone.
    - STAT-11.9 is carried by `itemTrackingChanges.spec.ts` and the server test's first half: "The case is Automated across both. The Automation line should list both files."
  - **Dissected, stay `Automated`:** STAT-3.19 (its Then revised), STAT-2.4 and ATT-5.11.
  - **Stamps to add, internal mappings, Manual, reopenings, candidate new cases:** "None."
  - **Gaps, three test gaps, for the QA Engineer:** DRAG-6.15's, 6.16's and 6.22's Card-write clauses, asserted only by DRAG-6.42's and DRAG-6.41's tests. Each "Stays Open." "There are no case gaps and no rule gaps in the range."
  - **Review Log Answers:**
    - STAT-3.20's "Can't tell": "settled";
    - the Given gaps of ATT-5.11, ATT-1.28 and DRAG-5.27: "closed";
    - STAT-3.19's Case gap: "Closed";
    - `W`'s Simplify: "done";
    - DRAG-3.54's and DRAG-3.51's Keep: stand;
    - STAT-11.9's split: "resolved … No coverage effect, so it can stay as it is."
  - **A cost verdict, duplication:** STAT-2.4, 2.6–2.9, 3.19, 3.20 and 11.9 are each carried by a server route test and a Playwright API test: "keep both layers for now … Revisit at the testing-process revisit."
  - **A question of form, for Nathan:** "should the internal stamps stay in the titles?", in `placement.test.ts`, `effectiveStatusReaders.test.ts`, `itemListOps.test.ts` and `useBoardDnd.writes.test.ts`. "Their precedent, DRAG-3.47 to 3.50, keeps them."
  - **Test quality concerns, "for Triage, and lean defer":** ATT-10.16's `addChild`, DRAG-5.24's `seedDetachBoard`, ATT-14.5's activity regex and ATT-14.7's contrast press (Triage, "From the coverage review").
  - **Outside the range:** "STAT-10.1 is Planned and has a server carrier. The report didn't flag it and I haven't swept it."
  - **Totals, after the writes:** 660 `Automated`, 34 `Open`, 11 `Manual` and 3 `Planned`, of 708.

### Phase 6 — QA Engineer (step 3)

- **Test Reviewer, first dissection,** over the working tree after family 5 (between `7c381a3a` and `7964ea92`; no id was taken at the pass). It judged the cases as `7fd443fb` leaves them.
  - **Proves the case:** STAT-2.6, STAT-2.7, STAT-2.8, STAT-2.9, STAT-11.9, ATT-14.1–ATT-14.7, ATT-10.16, DRAG-3.51, DRAG-3.52, DRAG-5.26, DRAG-6.44 and DRAG-6.39–DRAG-6.43.
  - **"proves the case, with a minor Given gap":** ATT-1.28 (C1's parent not read back) and DRAG-5.27 (A's order not read, so P as "the first Card in A" wasn't part of the Given). **Done,** both read.
  - **"Test gap", STAT-3.20:** "the `error` says the item has no workflow with a workphase" wasn't asserted. **Done:** each refusal's `error` must match "workflow" and "workphase".
  - **"Can't tell", STAT-3.20's "no item is created"** for the creates in `P0` and with no project: no API read lists those items. **Settled** in the confirming pass: `server/tests/routes/items.tracking.test.ts:368` carries STAT-3.20, and compares every item row.
  - **"Test gap", ATT-5.11:** the clause naming `w2` for `X` ran on X2, saved as Quick, and X2 wasn't read back; and B's place and V's status weren't read in the Given. **Done:** X2 is built as X is and read back, and B and V are read.
  - **Notes, not gaps:** ATT-14.7's contrast press runs on Q after it's moved to Done, which the clause doesn't depend on. ATT-10.16's `addChild` checks that the Quick option is drawn and off, which will fail if wiki item-sheet's open question is ruled another way.
  - **Cost verdict:** "Keep" for DRAG-3.51's popped-in variant, the one test of the no-workphase write on the popped-in path. No other signal.
  - **DRAG-6.39's "before the request leaves the client"** is read as before it reaches the server, the reading Nathan accepted for DRAG-6.35.
- **Code Reviewer, fresh,** on the `tests/` diff over `7fd443fb` (no tree id supplied). Two Fix, six Consider:
  - **Fix, `card-checkbox-writes.spec.ts` didn't reset the database,** and `seedMergedFirstColumnBoard` doesn't either. **Done:** a `beforeEach` reset.
  - **Fix, `seedLandingBoard`'s comment** said E is saved as Quick, but it's saved as `trackingMode`. **Done.**
  - **Consider, duplicated helpers:** `boxesIn` twice. **Done:** one, in `checkboxSurface.ts`. The rest are **left:** `expectOneBoxPerStubRow`'s loop inline in `stub-checkbox.spec.ts`, ATT-14.5's and ATT-13.5's shared block, and the workphase-left-out checks, two of which allow `null` and one doesn't.
  - **Consider, `stubBox` and `stubBoxOf` read a Card's box too,** so `itemBox` would fit. **Left:** the names are kept, as family 1 records.
  - **Consider, `boardDragSurface.ts`'s header** named only a Stub's box, and sat above `seedBoardFixture`. **Done:** it names both boxes, with a blank line after it.
  - **Consider, ATT-10.16's `addChild`** checks the option is drawn: the Test Reviewer's note above. **Left.**
  - **Consider, `drag-quick-card.spec.ts`'s header** didn't cover DRAG-6.44. **Done.**
  - **Consider, the expanded `Y` variant of DRAG-5.26's title** says "lands as a Quick Card", the catalog's title. **Left.**
- **Test Reviewer, confirming pass,** at `7964ea92`, over its gaps and the Code Reviewer's changes: every gap closed, no regression.
- **`/code-review` at medium,** over `tests/helpers`. Two important, five nits:
  - **Important, `boxesIn` read once,** with no retry, and gave 0 for a row not drawn. **Done:** `expectBoxesIn` waits for the row to be drawn, then for the count.
  - **Important, `recordRowFrames` on a Card's row** could read a Stub's box or done look. **Done:** it reads only the row's own.
  - **Nit, `seedWorkflowItemWithNoWorkphase`** never checked that the item ends with no workphase. **Done:** it asserts it.
  - **Nit, `seedWorkflowItemIn`'s `data`** could override the origin project. **Done:** `data` is spread first.
  - **Nit, `seedWorkflowItemIn` leaves the origin project.** **Done:** its comment says so.
  - **Nit, `stubBoxOf` on a Card** matches a Stub with the same title. **Left:** no spec gives a Stub its Card's title.
  - **Nit, `emptyBodyPoint` on an expanded column** reads the first sub-row. **Done:** its comment names a column drawn merged.
- **Confirming passes on those fixes,** at `24da9cae`, the tree of `tests/` and `docs/test-plans/` over `7fd443fb`, leaving out the other writers' uncommitted files:
  - **Test Reviewer,** over `expectBoxesIn`, `recordRowFrames` and the two seed helpers: "No regressions: each of the three helper changes leaves every clause that was proved still asserted." It checked DRAG-6.36's and `stub-done-look.spec.ts`'s recorder assertions only for this change.
  - **Code Reviewer,** over every fix since its first pass: "Every earlier finding I was asked about is resolved, and the changes since my first pass introduce nothing new." Its Considers left above stand, not re-raised.
- **The Reconciler,** from #35's move: ATT-10.13's, ATT-10.14's and ATT-10.15's Automation lines now name `tests/ui/quick-item-create.spec.ts`. No status changed. Phase 3's move has none to rewrite (Living-docs handoff).
- **Confirming passes on the saved-as-Workflow Given reads** (the Test Planner's list):
  - **Code Reviewer:** no finding, and one nit, `seedDetachBoard`'s comment. **Done:** it says the helper asserts `X` is saved as Workflow.
  - **Test Reviewer,** at `5c469037`: "All seven cases still pass. Each case's Given now names its item saved as Workflow, and each test reads that back through the API before its gesture. None of the changes touches a gesture or an assertion on the Then, so no clause is lost." Regressions: "None." On DRAG-5.24: `seedDetachBoard` doesn't read `X`'s own status back, which "isn't a regression, since the read only gained a field", noted for the coverage review (Triage, "From Phase 6").
- **STAT-2.4 and STAT-3.19, un-held on the test route:**
  - **Test Reviewer, dissection** at `7d277c55`: STAT-2.4 "proves the case", and STAT-3.19 "proves the case".
    - **"STAT-3.19: Case gap"** in "as STAT-3.20's writes are", for the Test Planner (Triage, "From Phase 6").
    - **A note on the setup, not a verdict:** wiki item-attachment §9 and item-status §3.4 seem to let a reparent under an item with no project leave the state the route pins, so the comments' "no write leaves" may overstate. **Done:** a probe, run once and deleted, showed such a move keeps the item's project. Each comment now says only that no create leaves it. What such a reparent should do is open in `cross-project-item-moves.md` §3 (Triage, "From Phase 6").
    - Cost verdicts: "None."
  - **Code Reviewer** at `7d277c55`: one Fix. `seed.ts`'s header didn't list the new pin among the test-only pins. **Done.**
  - **`/code-review` at medium,** over `tests/helpers/seed.ts`: one nit. `pinItemTracking`'s parameter spelled out `'quick' | 'workflow'`. **Done:** it's typed `TrackingMode`, from `client/src/types`.
  - **Confirming passes** at `edbabac8`:
    - **Code Reviewer:** "my earlier Fix is resolved and the changes since introduce nothing new."
    - **Test Reviewer:** "Both tests still prove their cases, with no regression." Its setup note is "resolved" by the probe.
- **DRAG-3.53 and DRAG-3.54, one carry per item,** at `8acf2e1c`:
  - **Test Reviewer, dissection:** DRAG-3.53 "proves the case", and DRAG-3.54 "proves the case". `stub-done-look.spec.ts`, through the moved helpers: no regression, with the form, the height and the no-input checks "possibly new strictness". Cost verdicts: "Keep" for both. On DRAG-3.54: "If a run shows the test well past about 4 s, the cheaper option is to split the R1 zoom into its own test."
  - **`/code-review` at medium,** over `tests/helpers/checkboxSurface.ts`. Two important, three nits:
    - **Important, `expectCopies` read the ghost's form and height once.** **Done:** both are polled.
    - **Important, a shortCard ghost could hold a nested `[data-done]`.** **Dismissed:** a shortCard draws no section rows (`KanbanCard.tsx`'s comment on `rows`).
    - **Nit, `expectBoxesIn` with 0 passes at once.** **Left:** it waits for the row first.
    - **Nit, `expectBoxesIn` counted every render.** **Done:** it counted the first, and then, on the Test Reviewer's caveat below, asserts the row is drawn once.
    - **Pre-existing, `boardBoxes`.** **Left.**
  - **Code Reviewer:** one Fix, two Consider. **Fix, `expectBoxTakesNoInput`'s comment** said "given no handler". **Done:** "given no `onCheck`". **Consider, the duplicated tuning** (`STUB_TOUR` and `CARRY`). **Done:** `dragGesture.ts::CARD_ZOOM_CARRY`. **Consider, both specs' headers.** **Done.**
  - **Confirming passes** at `cfe9e90d`:
    - **Code Reviewer:** "all four findings are resolved and the fixes introduce nothing new." One nit, a header line past 120 columns. **Done:** reflowed.
    - **Test Reviewer:** "My verdicts on DRAG-3.53, DRAG-3.54 and the `stub-done-look.spec.ts` tests stand, with no regression." Cost verdicts with the run times: "Keep" for DRAG-3.53's merged `Q`, both expanded tests, and DRAG-3.54's `X` and `Y`; **"Simplify"** for DRAG-3.53's merged `W`: "For W the Then states only 'its shortCard copies draw no box anywhere'. The zoom into T1's section … and the extra pop-out it needs buy no clause of DRAG-3.53 for W." Recorded for Nathan (Results, "For Nathan"); the test is left as it is. **A caveat on `expectBoxesIn`:** with `.first()`, a second render would go unread. **Done:** it asserts the row is drawn once, then counts.
- **STAT-3.19's refusal, as STAT-3.20's,** and the STAT-11.9 stamp, at `3fa461bd`:
  - **Test Reviewer, dissection of the change:** STAT-3.19 "proves the case, apart from one test gap": "no notification read after the refusals", which the STAT-3 suite's refusal names. **Done:** the `/notifications` count is read before and after each. The `expectBoxesIn` caveat: "resolved".
  - **Code Reviewer:** "No findings on the four changes." One Consider: STAT-11.9's server test covers the case's first half, "a Free Active item made Workflow as it arrives … is filed in its first workphase", and `itemTrackingChanges.spec.ts` the second. **Left:** a test that covers part of a case keeps its stamp, and the coverage review judges the case.
  - **Confirming passes** at `4aa8e2b9`:
    - **Test Reviewer:** "The STAT-3.19 test gap is closed, and the change broke nothing the test already proved." Regressions: "None."
    - **Code Reviewer:** "No findings on the change."
- **DRAG-3.53's merged `W`, simplified** on Nathan's ruling, at `df7fe227`:
  - **Test Reviewer, dissection:** "W's merged test still proves its part of DRAG-3.53 without the zoom, and Q's merged test is unchanged." Regressions: "None." Cost: merged `W` at 3.3 s, "The Simplify is done"; merged `Q`, "Keep stands, but the time needs explaining", 5.8–5.9 s against 4.4 s at the last pass. **Settled:** `Q` takes 5.5–6.0 s wherever it's its worker's first test (`qa-s51-p6-353b.json`, `qa-s51-p6-353w.json`, and 5.3 s in the full suite), and 4.3–4.4 s only later in a whole-file run (`qa-s51-p6-353-fixes.json`, `qa-s51-p6-boxes-in.json`). Its path is unchanged.
    - **A comment to correct:** `BOARD_TOUR`'s said a Workflow item "draws no box in the section's Stub rows by this case", where wiki board-drag-interaction §5a has its Stub-row copies draw a Stub's box. **Done:** "the case states no box for its Stub-row copies", the reviewer's wording.
  - **Code Reviewer:** "No findings on the change."

### Phase 6 — Coder (step 2)

- **`/code-review` at medium,** over the batch's files at tree `a3acdfeb`. Eight findings:
  - **Important, a `tsc` chained after an accepted one never runs,** so its errors go unread. **Done:** the checker follows each stage's chain into its commands and runs each on its own.
  - **Important, a crash printed beside an accepted hit** would pass. **Done:** each reader answers `null` for a line it doesn't know or a count that isn't its hits, and the stage fails.
  - **Important, one `--accept` accepts every hit holding its text.** **Left, by design:** an entry names a file, a line or a rule, and the report lists each hit it took (the 2b in the Coder's return).
  - **Nit, stdout and stderr interleaved, and chunks decoded alone.** **Done:** kept apart, as UTF-8.
  - **Nit, prettier's later unlocated `[error]` lines dropped.** **Done:** only code-frame lines are skipped.
  - **Nit, an entry that matched no hit doesn't fail.** **Left:** it's listed (the 2b in the Coder's return).
  - **Nit, a `tsc` path outside its directory** read `server/../…`. **Done:** normalized.
  - **Pre-existing, `req.body` read with no body is a 500,** in every test route. **Left:** the new route reads it as its siblings do.
- **Code Reviewer, fresh,** on the diff from `58d0b032` to `33be0c53`. One Fix, two Considers:
  - **Fix, `stages.test.mts`'s title** promised a tie to `STAGE_NAMES` its test didn't check. **Done:** it asserts the stages against `lint`'s chain.
  - **Consider, three `hits.test.mts` titles** named the second assertion. **Done:** reworded.
  - **Consider, root `AGENTS.md`'s Gates line and testing-strategy** don't name `--accept`. **Left:** both are still true. The handoff names it.
- **Its confirming pass** (`33be0c53` to `5f415fa9`): both settled, nothing new.

## Amendments

- **2026-12-21:** stub written at Story 5's split (Nathan). Its rulings came from Story 5's plan. Two items routed to Story 5 before the split are in the Inbound of the roadmap's Story 5.1 entry: ATT-1.25's Card half, and Story 4's audit #24's two splits. Whoever writes this plan moves them in.
- **2026-12-22:** planned by the Architect.
  - The roadmap entry's Inbound is moved in, each item checked against the code: the two from the stub's line above, and Story 5's close's six.
  - Phase 0's D1–D8 are written, for Nathan.
  - The orchestration trial's second run is planned over Phases 3–5, with a marker at each phase's end.
- **2026-12-22:** Nathan rules D1: the box follows the saved choice. He adds D9, the choice a create saves when it names none, which brings the story its one server and MCP change. D3, D7, Scope, and Phases 1, 2 and 4 follow.
- **2026-12-22:** Phase 0 is done. Nathan approves D2–D8 as written, and rules D9's two Open questions: existing items keep their choice, and the add-child form's Quick option stays as it is (`epic-7-decisions.md`, Q8).
- **2026-12-23:** Phase 1, the PO writes the three rulings, D1, D2, D5's control and look, D7 and D9 into the wiki as Planned passages.
  - **The passages:**
    - wiki item-status §2.2 (D9's default, and the box by the saved choice), §3.4, §4.1 and §4.7;
    - wiki board-drag-interaction §5, §5a, §8 and §10;
    - wiki item-attachment §12 (the box: where, what it shows and sets, its control and look) and §14;
    - wiki boards-columns-unsorted §3;
    - wiki item-positioning §4.

    Scope lists where these differ from the Architect's list.
  - **Phase 1's two questions:**
    - **The box goes in item-attachment §12, beside the Stub's.** §12 is what a Card shows, and the two boxes share their look, their control and how they're previewed. boards-columns-unsorted §3 lists where the board shows the box, and board-drag-interaction §5a and §10 draw it in a drag and preview its write. §5 holds the drops, not a Card's contents.
    - **"Quick Card" gets no Vocabulary line.**
      - The Vocabulary defines an item's four forms, and says a compact Card is still a Card. A Quick Card is a Card too.
      - board-drag-interaction §5 reads the term by the tracking in effect, for an Active item, and the box follows the saved choice in any status (D1). A wiki-wide term would carry one of the two senses and mislead about the other.
      - So §5 keeps its definition, and gets a Planned line saying the box isn't read by it.
  - **Deductions:**
    - **A Stub saved as Quick, set down in place in a merged column that holds the first workphase, under a Card in another of the column's workphases, stays Quick, and isn't filed in that workphase** (board-drag-interaction §8). It follows from:
      - the drop rule: the first workphase's column keeps the saved tracking;
      - the Stub rule: the first workphase's column is the landing zone;
      - D6: the region that holds the first workphase;
      - item-positioning §4: the Stub counts as in its Card's workphase, a member of the column's covered set.
    - **A new item that names no choice is saved as the tracking in effect for it** (item-status §2.2). D9's three cases are §2.3's.
    - **The choice is set by the create, and a later change to the project's workflow, or a move to another project, keeps it** (item-status §2.2). It follows from §2.3, where the saved choice is kept, and §4.7, where only a write that names a choice or a workphase changes it.
    - **A click on a Card's box while an earlier write is in flight keeps what that write does, so a Card whose detach is pending stays a Card** (board-drag-interaction §10). It follows from §10's general rule, that the preview shows where the write lands the item, and its re-drag rule, which keeps an earlier write's pending marker.
    - **A re-drag before the answer starts from the choice the pending drop leaves** (board-drag-interaction §10). It follows from the same two rules, with D7's drawn-as-it-lands.
    - **A middle-band drop from Done into the region that holds the first workphase places the item last** (board-drag-interaction §5). It follows from item-positioning §2.1, where a Free item leaving Done takes the append, and board-drag-interaction §10, where an item with no position to keep previews last.
    - **The add-child form's Quick option changes nothing where the project's workflow can't track the child** (item-attachment §14). It follows from D9. How the form shows that is left to the Sheet's placeholder, by Nathan's ruling.
  - **Not a rule:** whether a checked Card has a done look besides its box. The passage points to item-attachment's Open questions, which already hold whether a Card has a done look of its own.
  - **For Phase 2:** board-drag-interaction §10's fourth resync is widened to a refused checkbox write, a Stub's or a Card's. So the DRAG-6 cases that name a refused Stub-checkbox write are revised (Phase 2's last bullet).
- **2026-12-23:** Phase 2, the Test Planner writes the cases (Scope).
  - **The Card's box gets a suite of its own,** ATT-14, beside ATT-13's Stub box. item-attachment §12 holds both boxes, and ATT-13's board has no Card with a box.
  - **Phase 2's list, where the cases differ:**
    - "the pending pulse" is DRAG-6.31's Manual case, which holds for every pending row, so no case is added for it;
    - "by the API and by the MCP tool": no MCP case (Scope, "Not added");
    - the fourth resync's revisions land at close, since the DRAG-6 cases are live (Scope, "Revised at close").
  - **One check-back to the PO,** in Open questions: STAT-11.9.
- **2026-12-23:** Nathan gives D9's reason, and the PO writes it into wiki item-status §2.2's Planned passage as its **Why by its project** (Open questions).
- **2026-12-23:** the PO answers the Test Planner's STAT-11.9 check-back (Open questions), with one deduction in wiki item-attachment §9: **an Active item arriving in a project that uses a workflow, by a write that changes its saved choice from Quick to Workflow and names no workphase, is filed in the workflow's first workphase, and one already saved as Workflow arrives with none.** It follows from item-status §4.7, where a change of tracking that makes a Free Active item tracked by Workflow files it in the first workphase, and a write naming the choice an item holds changes no tracking, and from item-attachment §9's arrival with no workphase, which holds where no change of tracking files the item.
- **2026-12-23:** the orchestration trial, before Phase 3 (Nathan).
  - **Known reds:** the commit check accepts a Playwright test the story breaks by design, tied to the plan, listed in the Triage for the QA Engineer, and left out of the flake check and the triggers. Phase 4's D9 breaks some: STAT-2.2, STAT-2.3 and STAT-3.18 in `tests/api/itemTracking.spec.ts` among them. An audit follow-up breaks none, so the first trial had no rule for them.
  - **The handoff holds the return's lists,** so they outlast the session.
  - **Phase 4 continues, for this trial only.** Its look at the box moves into Phase 5's pass, and the risk is accepted that changing the box after Phase 5 costs more.
- **2026-12-23:** Phase 4 stopped on a 2c, and Nathan rules on it.
  - **The stop:** the gate's `check:docs` named two `tests/helpers` comments that pointed at the checkbox's old name.
  - **The ruling:** the trial section gains "A failure at the stop", his four rules:
    - the writer fixes what its persona lets it edit;
    - text it may not edit is an accepted checker failure and a 2a;
    - a test the writer judges out of date becomes a known red;
    - anything left is a 2c.
  - **What follows:**
    - the gate runs stage by stage while an accepted failure is open;
    - the drag-spec trigger is dropped;
    - the two pointers are fixed now, by the Orchestrator with his leave;
    - the checker's support for accepted failures goes to Phase 6 (Triage).
- **2026-12-23:** during Phase 5, Nathan allows the Coder and QA Engineer overlap ("A failure at the stop", rule 1): a Coder may fix a pointer in a Playwright comment that its own move or rename broke. Anything wider in the QA Engineer's files stays rule 2. Whether to write the overlap into an instruction file goes to the Triage. Phase 5 broke no pointer, so the rule wasn't used.
- **2026-12-23:** Phases 6 and 7 are reordered.
  - **Nathan:**
    - the build's Triage entries are triaged at Phase 6's start, so the PO and the Test Planner have the answers, the deferrals among them, and a taken doc change lands in their one pass;
    - the QA Engineer stays last in the order, and starts alongside the triage. It takes the delivered decisions as taken, and holds back a test that depends on an open entry, so a defect turns up sooner;
    - keeping the E2E runs apart is settled if a Coder runs while the QA Engineer is still going.
  - **The Architect, with it:** Phase 7 takes the QA Engineer's and the coverage review's remaining entries into the audit's triage, so the close has one triage. The story-done checklist changes only once this story has run the order.
- **2026-12-23:** Phase 6's triage begins. Nathan takes the build's nine 2b's. The follow-ups: the Test Planner names the Workflow choice in ATT-5.18's and ATT-5.11's Givens, and the Coder adds a test hook that saves an item's Tracking choice, for STAT-2.4's V and STAT-3.19's U.
- **2026-12-23:** Nathan rules the build's eight open 2a's on their leans (Triage). The Coder's batch gains `dragOverP`'s board, and the overlap goes into the Coder's and the QA Engineer's personas.
- **2026-12-23:** Phase 6's step 2 runs under an Orchestrator (Nathan): the PO, then the Test Planner, then the Coder, each spawned once the one before it is done, with the Coder's E2E runs kept apart from the QA Engineer's. The Architect writes the run's changes to the trial's rules into Phase 6 ("Running step 2"): the port check for E2E runs, the QA Engineer's work in progress as its own, commits by path, and a stop for review at the end.
- **2026-12-23:** Nathan takes the leans on what's left before the coverage review and the audit: STAT-3.19's Then takes STAT-3.20's refusal, STAT-11.9's server test takes its ID, and the PO's two unmarks and the Coder's six 2b's stand. testing-strategy takes the handoff's two lines. The rest of the Triage (the test routes' 500 with no body, the trial section's commit check, the route's premise for `cross-project-item-moves.md` §3, and `mvp-deferrals.md`'s two renamed pointers) is triaged with the audit's findings.
- **2026-12-23:** Phase 7's triage. Nathan approves the close's ranked list, which combines the audit, the coverage review and the rest of the Triage. The close moves to [its own doc](story-5-1-close.md), since this plan passed 1,000 lines, and this plan takes only rulings and status changes from here. The Triage's last entries are ruled from the list, the trial section's commit check gives `--accept`, and Story 6, now cut, leaves the Goal and the Sequenced line.

## Open questions

- **For Nathan: Story 5's two leftovers in wiki item-status.**
  - **What's left:** in §3.4 and §4.7, a passage's marker came off at Story 5's Open questions' round (`88112590`). Each passage still ends "Replaces …", with the text it replaces still beside it.
  - **So the page contradicts itself:** §4.7's example says `{ "trackingMode": "workflow" }` is refused once `X` is reparented into a project that uses no workflow, and the paragraph after it says that write is accepted.
  - **The code and the tests follow the new passages** (STAT-3.19, Automated).
  - **The options:**
    - a PO session folds both in before Story 5's archive, as its handoff asked;
    - this story's Phase 1 takes them, since the PO works on item-status there.
  - **Ruled** (Nathan, 2026-12-22): a PO session folds both in, in Story 5's archive commit.
- **For Nathan: items already saved as Workflow where Workflow can't track them.** D9 sets only a new item's choice. Every item created before it that named none was saved as Workflow, those in projects with no workflow, or one with no workphase, included. Under D1 their Cards have no box.
  - **The options:**
    - leave them: each one's Sheet, by its Tracking control, sets it Quick. No drag does, since a drop keeps the saved choice but on a workphase after the first;
    - a one-off data change sets them Quick, in this story or in Story 7, the migration's cleanup.
  - **Ruled** (Nathan, 2026-12-22): leave them. Each is switched by hand, from its Sheet.
- **For Nathan: the Sheet's add-child form's Quick option where D9 already saves Quick.** The option is off by default (wiki item-attachment §14). In a project whose workflow can't track the child, a create made without it is now saved as Quick too, so the option changes nothing there. Should it show checked there, show unchanged, or not show?
  - **Ruled** (Nathan, 2026-12-22): leave it as it is. How the form shows a choice the project fixes goes to the Sheet's design.
  - **Landed:** [`epic-7-decisions.md`](../planning/epic-7-decisions.md), Q8. Checked in the working tree: §3.4's bullet names the exception for an item already saved as Workflow, and §4.7's example says the write is accepted, with no "Replaces" passage left in either.
  - **Landed** (PO, Phase 6's step 2, `c0bb3019`): item-attachment §14's last sentence now says how the form shows the choice isn't a rule yet, and points to wiki item-sheet's Open questions, whose "Adding a child" names it as part of the placeholder.
- **For Nathan, from the PO: a reason for D9's default, in wiki item-status §2.2.**
  - **What's open:** §2.2's create default has a **Why Workflow** today, which D9's passage replaces. D9 came with no reason, so the Planned passage states the rule and gives none. A reader may well ask why the default depends on the project, when it could always be one value.
  - **The options:**
    - **leave it with no Why** (the lean). The passage already says a new item is saved as the tracking in effect for it (§2.3), which answers most of the question;
    - **a Why you give or approve,** such as: "**Why by its project:** a create that names no choice is saved as the tracking that can track it where it's made. Where Workflow can, the item moves through its workflow's workphases, and where it can't, its Card has the checkbox."
  - **D1's passages** (item-status §2.2, item-attachment §12) state the box by the saved choice without a reason too. If you want one there, it's the same question.
  - **Ruled** (Nathan, 2026-12-23): D9 gets a Why. Where Workflow can't track an item, the user is taken to want Quick, and where a workflow with a workphase is set up, to want it. A child created Attached is still tracked by Quick under its parent, and one is most often detached to be tracked in the workflow on its own.
  - **Landed:** item-status §2.2's Planned passage ends with a **Why by its project**. D1's passages keep none, since the reason given is D9's.

- **For the PO, from the Test Planner: STAT-11.9 says more than the wiki.**
  - **What it adds:** a Free Active item saved as Quick, reparented from a project that uses no workflow into one that does, by a move that names `trackingMode: workflow` and no workphase, is filed in the workflow's first workphase.
  - **Why it's a reading:** wiki item-attachment §9 says an item arriving in a project that uses a workflow holds no workphase unless the write names one. wiki item-status §4.7 files an item made tracked by Workflow in the first workphase. The case reads §4.7 as applying to an arrival whose write makes that change, as the Inbound's test does. An item already saved as Workflow, moved the same way, changes no tracking, so it arrives with no workphase, by both sections' words.
  - **The options:** write the reading into §4.7 or §9; rule that the wiki already says enough, and the case keeps its note; or rule otherwise, and the case and the test change.
  - The case isn't held meanwhile.
  - **Answered** (PO, 2026-12-23): the reading is written into wiki item-attachment §9, by the paragraph on a project that uses no workflow. A write that changes an arriving Active item's saved choice from Quick to Workflow, naming no workphase, files it in the new workflow's first workphase (item-status §4.7). One already saved as Workflow changes no choice by naming it, so it arrives with no workphase. The passage is unmarked, since it states what §4.7 and §9 already hold. So the Test Planner can remove STAT-11.9's **Beyond the wiki** note.
  - **Landed** (Test Planner, 2026-12-23): STAT-11.9's note is removed. Its Then is unchanged, and its Rule already cites wiki item-attachment §9.

- **For the Coder, from the QA Engineer: a test hook that saves an item's Tracking choice.**
  - **What's needed:** STAT-2.4's `V` and STAT-3.19's `U` are items with no project, saved as Workflow. The triage kept them (Triage, "From Phase 4", the row-write 2b). Under D9, no write makes such an item: a create with no project that names `workflow` is refused, and one that names nothing saves Quick. The server tests write the row (`server/tests/fixtures.ts::setItemTracking`). A Playwright test can't reach the database, and `/api/test` has no route for this (`server/src/routes/testHelpers.ts`).
  - **The ask:** a route under `/api/test` that sets an item's `trackingMode` to `quick` or `workflow` by writing the row, as `PATCH /api/test/items/:id/workphase` does for a workphase. I write its wrapper in `tests/helpers/seed.ts`.
  - **The options:**
    - add the route (lean);
    - drop `V` and `U` from the two cases, which is the Test Planner's call, and which the triage's 2b already passed over;
    - defer it, leaving the two tests red until the route comes.
  - **Held until it lands:** STAT-2.4 in `tests/api/itemTrackingChanges.spec.ts`, and STAT-3.19 in `tests/api/itemTracking.spec.ts`. Both stay known reds.
  - **Ruled** (Nathan, 2026-12-23): add the route, in Phase 6's Coder batch (step 2). It follows from the row-write 2b, taken (Triage, "From Phase 4").
  - **Landed** (Coder, Phase 6's step 2, `2881367f`): `PATCH /api/test/items/:id/tracking-mode`, with the body `{ "trackingMode": "quick" }` or `{ "trackingMode": "workflow" }`, in `server/src/routes/testHelpers.ts`, with server tests. It answers 200 `{ "ok": true }`, 404 for no such item, and 400 for any other value, and writes nothing on a 400. The QA Engineer writes its wrapper in `tests/helpers/seed.ts`. STAT-2.4 and STAT-3.19 stay known reds until the wrapper calls it.
  - **Used** (QA Engineer, Phase 6's step 3): `tests/helpers/seed.ts::pinItemTracking` wraps it. STAT-2.4's `V` and STAT-3.19's `U` are saved as Workflow through it, and both tests pass. The test's other items saved as Workflow are built by real writes: STAT-2.4's `N`, and STAT-3.19's `W` and `G` (Results).

## Triage

### From Phase 3

Tags are set by the Orchestrator, from the Coder's return. No 2c was raised and Phase 3 has no known reds.

- **2b: `workflow/AGENTS.md`'s Testing conventions name `useBoardDnd.writes.test.ts` and the harness.**
  - **What's done:** the line read as if every rendered-hook test were in `useBoardDnd.test.ts`, so the Coder fixed it. That's beyond the brief's file list, which named only "where it names the readers' home".
  - **The level:** the area's `AGENTS.md`, which is the Coder's to keep true.
  - **The options:** keep it; revert it; or defer it.
  - **Taken:** keep it. It's cheap to undo, and nothing later builds on it.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: the harness's helper shapes** (`client/src/test/boardDndHarness.ts`).
  - **What's done:**
    - `startDrag` takes the pickup event, defaulting to an item's, so a column's drag can begin through it;
    - `mountColumnWithCardP` takes `{ belowP, beside }`, since `dragOverP`'s Card Q sits inside the list.

    The cost is a setup line in the tests the handoff lists, each building the same event or DOM as before, and one line of the moved re-drag describe.
  - **The level:** tests.
  - **The options:**
    - keep them;
    - keep `startDrag`'s id form with a pickup parameter, and `mountColumnWithCardP`'s rest argument with a second helper;
    - leave it as shipped.
  - **Taken:** keep them.
  - **The Orchestrator's note:** Phase 4's write tests join this harness. Its mid-drag refusal test may call `startDrag` in the new shape. A ruling against the lean would then change those calls too. That's still mechanical, so the tag holds.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2a: `dragOverP` still builds its board by hand,** as `boardWithCap(4, [column('a', ['todo'], { displayMode: 'merged' })])`, which is `boardWithColumnA('merged')`.
  - **Why it's left:** #32 named only `pointerTo`, `mountColumnWithCardP` and `startDrag`.
  - **The options:** swap it in; defer it; or leave it as shipped.
  - **Ruled** (Nathan, 2026-12-23): swap it in, in Phase 6's Coder batch (step 2). `client/src/test/boardDndHarness.ts::boardWithColumnA` builds the same board.
  - **Landed** (Coder, Phase 6's step 2, `2881367f`): `dragOverP` builds its board through `boardWithColumnA('merged')` in `useBoardDnd.test.ts`, and the unused `column` import is gone. It's a change of setup only, with no assertion changed; the handoff lists it.
- **2a: a guard in `heldMove` for a test file that doesn't mock `api/items`.** It's a cleanup `/code-review` suggested. Only the harness header's prose asks for the mock.
  - **The options:** add the guard; keep the comment as the guard; or defer it.
  - **Ruled** (Nathan, 2026-12-23): keep the comment as the guard. A test file that doesn't mock `api/items` already fails at its first `heldMove` call, since the real `moveItem` has no `mockReturnValueOnce`.
- **2a: two planning docs still name the old test files.** `drag-automation-hardening.md` names `useBoardDnd.test.ts` for two Stub-checkbox tests, and `testing-process-revisit.md` names `itemListOps.test.ts` for ATT-1.24. Neither is the Coder's, and the handoff notes both.
  - **The options:** each doc's owner updates its pointer; or the pointer is left, since a planning doc's pointer goes stale until its story runs.
  - **Ruled** (Nathan, 2026-12-23): the pointers are updated.
  - **Landed** (Architect, 2026-12-23): `drag-automation-hardening.md`'s two now name `useBoardDnd.writes.test.ts`, and `testing-process-revisit.md`'s ATT-1.24 names `effectiveStatusReaders.test.ts`. Checked: each test is in its new file, and in neither old one.

### From Phase 4

Tags are set by the Orchestrator, from the Coder's return. Phase 4 stopped on the 2c below, before its commit, at the Coder's final tree `dcb5391c`. Nathan's ruling settled it, and the trial section now holds his rules for a failure at the stop.

- **Ruled, was 2c: the gate fails at `check:docs` on two comments in `tests/helpers`.**
  - **What's wrong:** `tests/helpers/boardLocators.ts:67` and `tests/helpers/checkboxSurface.ts:51` name `StubRows.tsx::StubCheckbox`. D3 moved and renamed it to `ItemCheckbox.tsx::ItemCheckbox`. `boardLocators.ts:67` also calls the locator a Stub's box.
  - **Why it stops the session:** the files are the QA Engineer's, and the trial brings in no other role. The Orchestrator edits no test.
  - **The options:**
    - the Coder makes a comment-only edit of the two lines, with Nathan's leave, and the phase is committed;
    - a QA Engineer session makes the edit now, outside the trial;
    - a `StubCheckbox` alias in `StubRows.tsx`, against D3;
    - defer it to Phase 6, and leave the gate red until then.
  - **Lean:** the Coder's comment-only edit, now. Only the pointer changes, and the rest of the helpers' wording stays the QA Engineer's for Phase 6. Everything else in Phase 4 is done, and only the commit waits on this.
  - **For the trial:** the lock kept the Coder out of `tests/`, but a rename reaches a symbol-ref in any file `check:docs` reads. A plan could name a rename's reach in another role's files when it plans the phase.
  - **Ruled** (Nathan, 2026-12-23):
    - from now on, such a hit is an accepted checker failure and a 2a (the trial section, "A failure at the stop", rule 2);
    - this time, the pointers are fixed now, before the trial resumes. The Orchestrator changed only the symbol name in each comment, to `ItemCheckbox.tsx::ItemCheckbox`, with Nathan's leave. `boardLocators.ts:67` still calls the locator a Stub's box, which is the QA Engineer's wording, for Phase 6.
- **2a, for Phase 6: the checker's support for accepted failures** (Nathan, 2026-12-23).
  - **What's missing:** `npm run check` stops at its first failure, so one accepted `check:docs` hit hides every stage after it. The writer and the Orchestrator run each stage on its own meanwhile (the commit check).
  - **The fix to plan:** the checker takes a list of accepted failures and runs every stage. It reports all their results, and fails only on a hit that isn't on the list.
  - **The level:** repo tooling (`scripts/`, `package.json`). **Owner:** the Coder. **Here:** Phase 6.
  - **Landed** (Coder, Phase 6's step 2, `2881367f`): `npm run check` is `node scripts/check/main.mts`. It runs all eight stages, each command to its end, and is a strict gate with no list. `npm run check -- --accept <stage>=<text>` accepts each hit in that stage whose line contains the text. Its choices are 2b's in Triage, "From Phase 6's step 2".
- **The known reds, for the QA Engineer in Phase 6:** 14 Playwright tests, all D9's. A create that names no choice now saves Quick where Workflow can't track the item. The Orchestrator checked each against the area run's JSON report, `tests/output/coder-s51-p4-area.json`. The handoff lists each, with its failing assertion.
  - **Replaced at close:** STAT-2.2 → STAT-2.6, STAT-2.3 → STAT-2.7 and STAT-3.18 → STAT-3.20, in `tests/api/itemTracking.spec.ts`.
  - **D9's Givens, each a Given that names no choice:**
    - STAT-3.19 (`itemTracking.spec.ts`) and STAT-2.4 (`itemTrackingChanges.spec.ts`);
    - ATT-5.11 and ATT-5.19 (`itemReparenting.spec.ts`);
    - BCU-1.14 and BCU-4.9 (`quick-items-board.spec.ts`).
  - **Through the shared seed** `tests/helpers/itemStatusSetup.ts:53` (`seedNoWorkphaseBoard`), whose X expects `workflow`:
    - BCU-5.15 and BCU-5.16 (`tests/api/boards.spec.ts`);
    - BCU-5.17 (`quick-items-board.spec.ts`);
    - both variants of BCU-5.18 (`drag-quick-card.spec.ts`).
  - **Also stale, with no test failing:**
    - `itemTracking.spec.ts:380`'s comment;
    - the Code Reviewer's Fix findings in `tests/`: STAT-2.3's title and assertions, and `itemTrackingChanges.spec.ts:92-99` and the other seeds that assume the old default.

    The Coder left them, since `tests/` isn't its.
  - **Phase 5's run** is judged against this list.
- **2b: the server's Vitest tests take the replacing cases' IDs.**
  - **What's done:**
    - STAT-2.2 → STAT-2.6, STAT-2.3 → STAT-2.7 and STAT-3.18 → STAT-3.20, each rewritten to its case;
    - STAT-2.8 and STAT-2.9 are added.

    The level is the test plan: Scope deletes the old cases only at close.
  - **The options:** keep them; keep the old IDs until Phase 6; or leave the old tests as shipped.
  - **Taken:** keep them.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: STAT-2.4's V and STAT-3.19's U are items with no project saved as Workflow.** No write can make one now, so the server tests write the row directly.
  - **What follows:** the Playwright tests will need the same, maybe through a new `/api/test` hook. The hook is the Coder's to add when the QA Engineer asks.
  - **The options:** keep the row write; drop V and U from the cases (a Test Planner question); or defer it.
  - **Taken:** keep the row write.
  - **Ruled** (Nathan, 2026-12-23): taken.
  - **Follow-up, the Coder** (Phase 6's batch, step 2): a route under `/api/test` that saves an item's Tracking choice by a row write, so the Playwright tests can build STAT-2.4's V and STAT-3.19's U. It's the QA Engineer's ask in Open questions, and the two tests stay known reds until it lands.
  - **Landed** (Coder, Phase 6's step 2, `2881367f`): `PATCH /api/test/items/:id/tracking-mode`, with the body `{ "trackingMode": "quick" }` or `{ "trackingMode": "workflow" }`. See Open questions, the QA Engineer's ask.
- **2b: ATT-5.18's Then needs X, C1 and G1 saved as Workflow, and its Given doesn't say so.** The test sets them by a row write. ATT-5.11's Playwright X has the same gap.
  - **The options:** keep it, with the Given naming the choice (for the Test Planner); or rebuild each item through the API.
  - **Taken:** keep it.
  - **Ruled** (Nathan, 2026-12-23): taken.
  - **Follow-up, the Test Planner** (Phase 6's pass, step 2): ATT-5.18's Given names `X`, `C1` and `G1` as saved as Workflow, and ATT-5.11's names its `X` so. ATT-5.19's Given already names each item's choice (checked).
  - **Landed** (Test Planner, Phase 6's step 2, `7fd443fb`): ATT-5.18's Given names `X`, `C1` and `G1` as saved as Workflow, and ATT-5.11's names its `X` so, each with no Then changed.
- **2a: the Card box's Vitest tests carry no case IDs,** as the Stub box's don't. ATT-14's cases are Planned, for the QA Engineer's Playwright tests.
  - **The options:** leave them; or ID the ones that cover a case.
  - **Ruled** (Nathan, 2026-12-23): leave them. ATT-14's Playwright tests carry its cases, as the Stub box's tests do.
- **2a: no Vitest test says the shortCard draws no box,** since Phase 5 reverses it.
  - **The options:** leave it to Phase 5; or add a test now and change it in Phase 5.
  - **Ruled** (Nathan, 2026-12-23): dropped, as moot. Phase 5 draws the box on both copies (DRAG-3.53), with Vitest tests in `effectiveStatusReaders.test.ts`.
- **2a: D3's names:** `ItemCheck`, `ItemCheckOf`, `itemCheckReader`, `ItemCheckContext`, `useItemCheck`, `ItemCheckbox`, `ItemCheckHandler`, `onItemCheck` and `checkItem`.
  - **The options:** keep them; or use another word, such as "Done box".
  - **Lean:** keep them.
  - **Ruled** (Nathan, 2026-12-23): keep them.
- **Ruled, was 2a: a stop trigger the Coder didn't stop at.** The first area run failed two `drag-layer-transitions.spec.ts` tests, "DRAG-1.5, DRAG-1.26, …: one hold from column enters populated P …" and its sub-row twin.
  - **What the trigger says:** "a drag spec that fails once the box or the drop change is in" goes to Nathan. The brief said the same.
  - **What the Coder did:** it read the failures as its own regression and fixed the code, not the tests. The new flex title line had shrunk the title, so a hover at its center landed near the Card's left edge. The fix is `flex-1` on the title. The reported area run postdates the fix, and both tests pass there. The Code Reviewer's confirming pass covered the fix.
  - **The options:** accept the fix; or rule otherwise on how the box sits on the title's line.
  - **For the trial:** the persona's rule, "a regression: fix the code", and the plan's drag-spec trigger point opposite ways.
  - **Ruled** (Nathan, 2026-12-23): the fix stands, under rule 1 of "A failure at the stop". The drag-spec trigger is dropped. The stop's report names each drag spec a phase adds to the known reds.

### From Phase 5

The Orchestrator set the tags from the Coder's return. No 2c was raised. Phase 5 adds no known red and no accepted checker failure, and broke no Playwright pointer.

- **The Orchestrator's check of the E2E runs:**
  - Phase 4's 14 known reds are still red, each at the same line, in `tests/output/coder-s51-p5-area.json`. No other test is red. No drag spec was added to the known reds.
  - Both runs overlapped Modern Standby: the System log has Kernel-Power 506 at 18:14:30Z and 507 at 18:28:53Z, and the runs started at 18:23:09Z and 18:23:43Z. Nothing new went red, each red is an assertion failure, and the passing tests' times held against the baseline, so neither run was repeated.
- **2b: the first workphase is held on the drag's session.** It's `DragSession.firstWorkphaseId`, set at pickup and read through `PlacementSubject`.
  - **The level:** code.
  - **The options:** keep it; pass it to `placementFor` as a parameter; or mark each region with whether it holds the first workphase.
  - **Taken:** keep it.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b, board-drag-interaction §10: a re-drag of a pending drop starts from the choice that drop leaves.**
  - **What's done:** D6 omits the choice on every other drop. Even so, a re-drag of a pending Workflow drop starts from Workflow (`drawnItem`), and a release that names no choice keeps the in-flight marker's (`commitRelease`).
  - **Why it's read so:** §10's Planned passage says "A re-drag before the answer starts from the choice the pending drop leaves", and status already works this way.
  - **The options:** keep it; drop the keep, so the stored Quick box shows until the second answer lands; or defer it.
  - **Taken:** keep it.
  - **Ruled** (Nathan, 2026-12-23): taken. No wiki change follows: §10's Planned passage already says it (checked), so its marker comes off with the rest.
  - **Landed** (PO, Phase 6's step 2, `c0bb3019`): §10's passage is unmarked, re-drag sentence included.
- **2b, board-drag-interaction §5a: a shortCard copy draws a Card's box only** (`asCard`), so it draws no box for an item drawn as a Stub.
  - **Why:** `StubRows.test.tsx`'s "is not drawn on a shortCard copy, or on an overflow row" needs it. That test failed before `asCard`, and it passes unedited.
  - **The options:** keep it; draw a Stub's box on such a copy; or defer it.
  - **Taken:** keep it.
  - **Ruled** (Nathan, 2026-12-23): taken. No wiki change follows: §5a's Planned passage has both copies draw "a Card's checkbox" (checked).
  - **Landed** (PO, Phase 6's step 2, `c0bb3019`): §5a's passage is unmarked, and "A shortCard copy draws no box" is deleted.
- **2b, retagged from 2a: `workflow/AGENTS.md`'s "Never test `trackingMode` by hand" is scoped to the workphase an item is in.** It's from a `/code-review` nit, since Phase 5's tests set the choice on purpose. The file is the Coder's to keep true, as in Phase 3.
  - **The options:** keep it; or revert it.
  - **Taken:** keep it.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2a: a Quick item with no position, released in the first workphase region's middle band, writes nothing.** The item is Free and Active. Its in-flight marker comes back, which already draws the append. It happens only while an uncheck's write is in flight.
  - **The options:** keep it; send a status alone; or leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-23): leave it as shipped, with no rule. It happens only while an uncheck's write is in flight, and the in-flight marker already draws the append.
- **2a: writing the Coder and QA Engineer overlap into an instruction file** (Nathan, 2026-12-23).
  - **The overlap:**
    - the Vitest suites, which both share (already in `coder.md`);
    - the `/api/test` hooks the QA Engineer asks the Coder for;
    - now, a pointer in a Playwright comment that a Coder's move or rename broke (the trial section, "A failure at the stop", rule 1).
  - **Where:** `.claude/personas/coder.md` and `qa-engineer.md`, or `tests/AGENTS.md`. It's a `.claude/` change, so Nathan approves it.
  - **The options:** write it in after the trial; fold it into the Orchestrator persona's draft; or leave it in the plan only.
  - **Ruled** (Nathan, 2026-12-23): write it into `.claude/personas/coder.md` and `qa-engineer.md` now, since it holds for any Coder session, not only an orchestrated one. The Architect brings Nathan the wording first.
  - **Landed** (Architect, 2026-12-23, with Nathan's approval of the wording): `.claude/personas/coder.md` gives the Coder its one edit in `tests/`, a pointer its own move or rename broke, listed at its stop. `qa-engineer.md`'s "What's Yours" names it.
- **For Phase 6's QA Engineer:** no Playwright test drives D14's drops or the copies' box yet.

### From Phase 6's step 2

The Orchestrator sets the tags, from each writer's return. Each step's commit holds only its writer's files, by path.

- **The PO** (`c0bb3019`): every passage the handoff lists as built is unmarked, and the text it replaced is deleted, in wiki item-status, item-attachment, boards-columns-unsorted, board-drag-interaction and item-positioning. item-sheet's Open questions gain the add-child form's line. The handoff's wiki line is written. The Orchestrator checked: the six wiki files are the only files the PO changed, besides that line; `check:docs` gives 0 hits; and no Planned marker is left on a passage this story built. The markers left on those pages are other work's: notifications (item-status), and a Card's tags (item-attachment).
- **2b: item-attachment §12's contents bullet, "a Card whose item is saved as Quick carries a checkbox that sets its status (below)", is unmarked.** It was marked Planned, but the handoff doesn't list it by name.
  - **Why:** it says nothing beyond §12's "A Card carries a checkbox …" passage, which is built, and "(below)" points there.
  - **The level:** the wiki.
  - **The options:** keep it unmarked; put the marker back and ask the Architect; or defer it.
  - **Taken:** keep it unmarked.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: board-drag-interaction §5's "A Quick Card here is read by how its item is tracked in effect, and is Active. The checkbox a Card carries follows its item's saved choice instead, in any status" is unmarked.** It was marked Planned, and isn't in the handoff's built list.
  - **Why:** its first sentence repeats §5's unmarked definition of a Quick Card, and its second repeats item-attachment §12's box rule, which is built.
  - **The level:** the wiki.
  - **The options:** keep it unmarked; put the marker back and ask the Architect; or defer it.
  - **Taken:** keep it unmarked.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **For the Test Planner:** the PO also made wording changes in the drop-bands table's Middle row (board-drag-interaction §5), the detach sentences in §8, and item-positioning §4's entry-workphase sentence. Each now carries the exception for an item saved as Quick, on the region that holds the first workphase. The handoff's wiki line lists them.
- **The Test Planner** (`7fd443fb`): the handoff and the PO's changes are applied, in 11 test-plan files. The handoff's "Test-plan cases affected" line and Scope's "Applied at close" are written. No question was raised. The Orchestrator checked: those files and lines are the only ones the Test Planner changed; `check:docs` gives 0 hits; and no deleted ID is still named in the test plans.
  - **Set `Open`:** STAT-2.6–2.9, STAT-3.20, ATT-1.28, ATT-10.16, ATT-14.1–14.7, DRAG-3.51–3.54, DRAG-5.26, DRAG-5.27 and DRAG-6.39–6.44.
  - **Deleted:** STAT-2.2, STAT-2.3 and STAT-3.18.
  - **For Nathan to pass on to the QA Engineer, each case whose Given, When or Then changed:**
    - **A Given now names the saved choice as Workflow, and no Then changed.** Each test should build its item saved as Workflow:
      - DRAG-3.1 and DRAG-3.3 (`X`);
      - DRAG-3.34 (`B` and `D`);
      - DRAG-3.45 (`S`, `T` and `V`);
      - DRAG-5.17, DRAG-5.18, DRAG-5.19 and DRAG-5.24 (Stub `X`);
      - ATT-5.11 (`X`);
      - ATT-5.18 (`X`, `C1` and `G1`).
    - **The fourth resync names a Card's checkbox write too:**
      - DRAG-6.15's When;
      - DRAG-6.16's first cause bullet (the banner text is unchanged);
      - DRAG-6.22's third bullet.
    - **ATT-13.9** (`Manual`) now covers a Card's box too, its title included, with ATT-14's board and the shortCard copies' box.
    - **Wording or pointers only, with nothing asserted changed:** ATT-10.16's last sentence, STAT-3.12's pointer to STAT-2.6, and STAT-3.19's two to STAT-3.20.
  - **Beyond Phase 2's list:** DRAG-3.1's and DRAG-3.3's Givens, by the drop-bands table's new Middle row. Without the change, their Thens would be wrong for a Quick Card from Backlog dropped on the first workphase's region.
- **The Coder** (`2881367f`): the batch's three items are built: the checker's accepted failures, the Tracking-choice test route and `dragOverP`'s board.
  - **The Orchestrator checked:**
    - the Coder's 19 files are the only ones it changed. The others the tree diff shows over its run are the QA Engineer's: `tests/` files, and an Automation-line rewrite in `att-10-creating-an-item.md`;
    - its own runs of the gate, on the Coder's files unchanged since its return. Taken together, every stage passes, apart from one `check:docs` hit in the QA Engineer's work in progress, `tests/api/itemTracking.spec.ts:501` (a bare `§2.2`, listed below). Three runs were needed, and none of the failures was the Coder's:
      - **run 1** failed `test:unit` on Vitest's "failed to find the runner": its shell started on a lowercase `c:\` drive. The old chain fails the same way from there (the Orchestrator checked with `npm run test:client`), so it isn't the checker's;
      - **run 2**, from PowerShell on `C:\`, passed every stage but `check:docs`. That stage crashed reading `tests/api/zz-probe.spec.ts`, a scratch file that vanished mid-run, and named the hit above;
      - **run 3**, with `--accept check:docs=tests/api/itemTracking.spec.ts`, accepted that hit, and failed `test:unit` on "database is locked", from another server Vitest run at the same time. Run 2's `test:unit` had passed on the same files;
    - the E2E reports. Smoke, `tests/output/coder-s51-p6-smoke.json`: 28 passed. Area run `STAT DRAG-4 --only`, `tests/output/coder-s51-p6-area.json`: 151 passed and 2 failed. The two failures are the known reds STAT-3.19 (`itemTracking.spec.ts:502`) and STAT-2.4 (`itemTrackingChanges.spec.ts:100`), each expecting `workflow` and receiving `quick`. Nothing is red in the QA Engineer's work in progress. The System log shows no standby during the runs.
  - **Review checks:** `/code-review` at medium found three Important findings and four nits. Two of the Important ones were fixed. The third, an entry that matches any number of hits, is Q1 below. A fresh Code Reviewer found one Fix, which was fixed, and its confirming pass settled it. The Results and the Review log have each finding.
  - **Listed for the QA Engineer:** the Coder listed no pointer, no gate hit and no red in its files. The Orchestrator's gate found one, `tests/api/itemTracking.spec.ts:501`'s bare `§2.2` ("wiki item-status §2.2"). For its `seed.ts` wrapper: the route (Open questions, Landed).
- **2b: an `--accept` entry is a text match, so it accepts every hit in its stage whose line contains it.**
  - **The level:** repo tooling.
  - **The options:** keep it, so an entry can name a file, a line or a rule; one entry per hit; an optional count; defer it; or leave it as shipped, with no rule.
  - **Taken:** keep it. Several hits in one work-in-progress file is the case it's for, and the report lists each hit each entry took.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: an entry that matches no hit is listed under "accepted failures that matched no hit", and doesn't fail the gate.**
  - **The options:** keep it; fail the gate; defer it; or leave it as shipped, with no rule.
  - **Taken:** keep it. Otherwise fixing a failure would fail the gate.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: the list is given on the command line only.**
  - **The options:** keep it; add `--accept-file <path>`; a committed file, which would outlive its phase; defer it; or leave it as shipped, with no rule.
  - **Taken:** keep it. Plain `npm run check` stays strict, and a phase's accepted failures stay in its Triage.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: `test:unit` takes no accepted failure,** and refuses `--accept`.
  - **The options:** keep it; add Vitest and `node --test` failure readers; defer it; or leave it as shipped, with no rule.
  - **Taken:** keep it. A failing unit test is the Coder's to fix, and no accepted-failure rule covers one.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: plain `npm run check` now runs every stage after a failure,** where it used to stop at the first.
  - **The options:** keep it; give the runner its own script and keep the old chain for `check`; defer it; or leave it as shipped, with no rule.
  - **Taken:** keep it. It shows every failure in one run.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2b: the route's path is `tracking-mode`,** the kebab case of the field, as `created-at` is.
  - **The options:** keep it; rename it `tracking`; defer it; or leave it as shipped, with no rule.
  - **Taken:** keep it. Until the wrapper exists, a rename touches only the route, its test and the route-discovery list.
  - **Ruled** (Nathan, 2026-12-23): taken.
- **2a: the trial section's commit check still says `npm run check` stops at its first failure,** and runs each stage on its own while an accepted failure is open.
  - **The level:** the plan's trial section, which is the Architect's.
  - **The options:** the Architect rewords it to use `--accept`; defer it; or leave it, since the trial is over.
  - **Lean:** the Architect rewords it, or the Orchestrator persona's draft takes it.
  - **Ruled** (Nathan, 2026-12-23, by [the close's list](story-5-1-close.md#the-closes-list)): the Architect rewords it.
  - **Landed** (Architect, 2026-12-23): the trial section's commit check gives `npm run check -- --accept <stage>=<text>`.
- **2a, from the Code Reviewer's Consider: root `AGENTS.md`'s Gates line and testing-strategy don't mention `--accept`.** Both are still true, and the handoff carries the implementation facts for testing-strategy.
  - **The options:** add a line to each; leave them, since `--accept` is for an orchestrated run; or defer it.
  - **Ruled** (Nathan, 2026-12-23): testing-strategy takes the handoff's two lines. Root `AGENTS.md`'s Gates line stays as it is, since it's still true and testing-strategy carries the detail.
  - **Landed** (Architect, 2026-12-23): `.claude/guides/testing-strategy.md`'s "Running the tests" says `npm run check` runs every stage to its end, and gives `-- --accept <stage>=<text>`. "Setting up a state the API refuses" names `pinItemTracking`, and `setItemTracking` for the server tests.
- **A cleanup note, from `/code-review`, about code that predates this batch:** every `/api/test` route answers 500 when a request has no body. The new route reads its body as the others do.
  - **The options:** a guard for all of them; defer it; or leave it as shipped, with no rule.
  - **Ruled** (Nathan, 2026-12-23, by the close's list): leave it as shipped, with no rule. They're test routes, and a bad call fails its own test, as Story 5's close ruled for its audit's #30.

### From Phase 6

The QA Engineer's, from step 3.

- **For the Test Planner, from the Test Reviewer: a Case gap in STAT-3.19's "*then* it is refused with a 400, as STAT-3.20's writes are, and `X` is still saved as Quick".**
  - **It reads two ways:**
    - refused with a 400, as STAT-3.20's are. The test proves this;
    - refused as STAT-3.20 refuses: its `error` says the item has no workflow with a workphase, and nothing is written. The test doesn't check the `error`, and reads only `X`'s `trackingMode` after.
  - **The level:** the test plan.
  - **The options:** say the first in the Then; say the second, and the QA Engineer adds STAT-3.20's error match and a before-and-after read of `X`; or leave it.
  - **Lean:** the second, since "as STAT-3.20's writes are" points to a refusal the case describes in full.
  - **Ruled** (Nathan, 2026-12-23): the second.
  - **Follow-up:** the Test Planner words STAT-3.19's Then as STAT-3.20's refusal: its `error` says the item has no workflow with a workphase, and nothing is written. The QA Engineer then adds STAT-3.20's error match and a before-and-after read of `X`. Both land before the coverage review.
  - **Done** (Test Planner, 2026-12-23): STAT-3.19's Then now says the refusal writes nothing, so `X` is still saved as Quick, and its `error` says the item has no workflow with a workphase to be tracked by, in STAT-3.20's words. Nothing else in the case changed. The QA Engineer's half is next.
  - **Closed** (the coverage review): the QA Engineer's half is in. `tests/api/itemTracking.spec.ts`'s STAT-3.19 test matches the refusal's `error` against /workflow/ and /workphase/, reads `X` before and after, and counts the notifications (checked 2026-12-23). The review closes the gap, and STAT-3.19 stays `Automated`.
- **For the coverage review: two clauses carried by other cases' tests.**
  - **The fourth resync's Card checkbox write** (DRAG-6.15's When, DRAG-6.16's first cause bullet, DRAG-6.22's third bullet). DRAG-6.42's tests carry it for a Card, and DRAG-6.38's for a Stub. DRAG-6.15's, 6.16's and 6.22's own tests press no Card's box.
  - **DRAG-5.24's `X` with own status Backlog,** in `drag-stub-column-drops.spec.ts`'s tests. `boardDragSurface.ts::seedDetachBoard` reads `X`'s parent, attachment and choice back, but not its status. The B17 test in `drag-5-stub-detach.spec.ts` reads it.
  - **Answered** (the coverage review): the Card's write is three test gaps, and `seedDetachBoard`'s missing read a test quality concern, with DRAG-5.24 still proved by the B17 test. Both are ruled under "From the coverage review" below.
- **A note on the test route's premise, for the PO and Nathan when they rule `cross-project-item-moves.md` §3.** A probe moved a Free item of a project, saved as Workflow, under an item with no project. The move was accepted, and the item kept its project. So no write leaves an item with no project saved as Workflow today. If §3 is ruled to cascade the null project, such a move would leave that state, and STAT-2.4's `V` and STAT-3.19's `U` could be built by it. The route would then still serve, but would no longer set up a state the API refuses. If §3 is ruled to refuse the move, nothing changes.
  - **Lean:** nothing now. §3's ruling decides.
  - **Ruled** (Nathan, 2026-12-23, by the close's list): deferred to `cross-project-item-moves.md`, entry 3, where §3's choice is.
  - **Landed** (Architect, 2026-12-23): entry 3's "A test route the choice affects".

### From the coverage review

The QA Engineer's, from the saved report (`docs/audits/coverage-review-story-5-1.md`). Nothing in it needs an approval: it proposes no internal mapping, no `Manual` and no reopening.

- **Three test gaps, the fourth resync's Card checkbox write:** DRAG-6.15's "the drag ends at once … Nothing is written for X", DRAG-6.16's banner over "Loading board…" and on the reloaded board, and DRAG-6.22's no banner and no flash. DRAG-6.42's item-drag run asserts the first two, in a column only, and DRAG-6.41's test the third. No test titled with the three IDs clicks a Card's box. The three were `Open` before the range, for other clauses, and stay `Open`.
  - **The options:**
    - stamp DRAG-6.42's item-drag run with DRAG-6.15 and DRAG-6.16, and DRAG-6.41's test with DRAG-6.22, as partial carriers, and route the section and modal settings;
    - leave the clause to DRAG-6.41's and 6.42's tests, and route all of it;
    - write the section and modal tests now.
  - **The home for the routed part:** `drag-automation-hardening.md`'s fourth-resync entry, which holds the Stub's write for the same cases.
  - **Lean:** the first. A title change costs no run time, and the ID map then shows where the Card's write is proved. The section and modal drags are what keep DRAG-6.15 and 6.16 `Open` already. The stamps count only with the reviewer's confirming pass, in the follow-up round.
  - **Ruled** (Nathan, 2026-12-23, by the close's list): the second. The clause stays with DRAG-6.41's and 6.42's tests, and all of it is routed. A stamp changes no case's status, and the Stub's same gap is already deferred there.
  - **Landed** (Architect, 2026-12-23): `drag-automation-hardening.md`'s forced-stop entry gains a Card's box. The stamps are one of its fixes.
- **A question of form: the internal stamps.** `placement.test.ts`, `effectiveStatusReaders.test.ts`, `itemListOps.test.ts` and `useBoardDnd.writes.test.ts` carry DRAG-3.51–3.54, 5.26, 5.27 and 6.44 IDs, unmapped.
  - **The options:** keep them, as DRAG-3.47–3.50's are; or take them out of the titles.
  - **Lean:** keep them. They run at gate speed, and they're the precedent.
  - **Ruled** (Nathan, 2026-12-23, by the close's list): keep them.
- **A cost verdict, "keep both layers for now":** STAT-2.4, 2.6–2.9, 3.19, 3.20 and 11.9, each carried by a server route test and a Playwright API test.
  - **The options:** keep both, and route the question to `testing-process-revisit.md`; or drop one layer now.
  - **Lean:** keep both, and route it.
  - **Ruled** (Nathan, 2026-12-23, by the close's list): keep both, and route it.
  - **Landed** (Architect, 2026-12-23): `testing-process-revisit.md`, "One case carried at two surface layers".
- **Four test quality concerns, leaning defer:**
  - **ATT-10.16's `addChild`** asserts the Quick option is drawn and off, which wiki item-sheet's Open questions leave open. A ruling the other way would fail the test falsely. Lean: narrow it when the question is ruled.
  - **DRAG-5.24's `seedDetachBoard`** reads `X`'s parent, attachment and Tracking choice back, but not its own status Backlog. The B17 test in `drag-5-stub-detach.spec.ts` reads it, so the case stays proved. Lean: add the read, in `drag-automation-hardening.md`.
  - **ATT-14.5's activity entries** are matched only by regex order (`/active.*done/`, then `/done.*active/`). The reviewer: "Minor."
  - **ATT-14.7's contrast press** runs on `Q` after it's moved to Done. The Then doesn't tie the contrast to a status, so it proves the clause. The reviewer: "a note, not a gap."
  - **Lean:** defer the first and the last two to the item-attachment area's hardening entry, or to "Findings with no story yet" if it has none (`.claude/guides/deferral.md`), and the second to `drag-automation-hardening.md`.
  - **Ruled** (Nathan, 2026-12-23, by the close's list):
    - **ATT-10.16's `addChild`:** deferred to [`epic-7-decisions.md`](../planning/epic-7-decisions.md) Q8, where the add-child form's question is. **Landed** (Architect, 2026-12-23): Q8's "A test that waits on it";
    - **DRAG-5.24's read:** taken now, in the close's batch 7.2, since a seed that doesn't check its Given can hand a test the wrong state;
    - **ATT-14.5's and ATT-14.7's:** dropped, as the reviewer weighs them.
- **Outside the range: STAT-10.1 is `Planned`, and `server/tests/routes/items.status.test.ts` carries its ID.** It has been listed so since Story 4's close, and no plan tracks it. The coverage report doesn't flag it, and no verdict covers it, so the Reconciler can't write it.
  - **Lean:** the Test Planner checks whether STAT-10.1's passage is built, so it's no longer `Planned`. Then a Test Reviewer verdict on the server test, in this story's follow-up round or the next close.
  - **Ruled** (Nathan, 2026-12-23, by the close's list): no action. STAT-10.1's Rule, wiki item-status §7.2, is marked Planned until Epic 8 confirms or replaces it ([`epic-8-decisions.md`](../planning/epic-8-decisions.md)), so the case stays `Planned`, and the check is answered.

## Living-docs handoff

- **Planned passages now built:**
  - **Phase 4, D9:** item-status §2.2's "A create that names no Tracking choice saves one by its project", §3.4's "A create that leaves `trackingMode` out saves the choice §2.2 gives it", §4.1's "A create that names no Tracking choice saves the one §2.2 gives it", and item-attachment §14's "A create made without the Quick option saves the choice item-status §2.2 gives it", but its last sentence: how the add-child form shows it is the Sheet's placeholder, which this story doesn't build.
  - **Phase 4, the live Card's box:** item-status §2.2's "On the board, the Card of a Free item saved as Quick checks its item off by a checkbox"; boards-columns-unsorted §3's "A Card whose item is saved as Quick carries its checkbox wherever the board shows it"; item-attachment §12's "Checking a Card's box sets its item's status"; board-drag-interaction §10's "The fourth resync is a refused checkbox write's, a Stub's or a Card's" and "A click on a Card's checkbox is previewed, reconciled and failed as a Stub's is".
  - **Built in part in Phase 4, the rest in Phase 5:** item-attachment §12's "A Card carries a checkbox that sets its item's status", but "the ghost's included", since the ghost is a shortCard; and "A Card's box is a control, not part of the drag", but its last two sentences, the drag's copies. board-drag-interaction §5a's "Both shortCard copies draw a Card's checkbox" is Phase 5's.
  - **Phase 5, D6 and D7:** board-drag-interaction §5's "A drop of an item saved as Quick on the region that holds the first workphase keeps it Quick"; §5a's "Both shortCard copies draw a Card's checkbox as the Card would draw it where the ghost is"; §8's "A detach by drag names its region's workphase only when the item lands tracked by Workflow"; §10's "The placement carries the Tracking choice the drop leaves too"; item-positioning §4's "An item saved as Quick dropped on the region that holds the first workphase … takes no workphase"; and item-status §4.7's "A drop makes an item saved as Quick Workflow only on a workphase column's region that doesn't hold the first workphase", but its last sentence, a create's, which is Phase 4's D9.
  - **Phase 5, the rest of Phase 4's parts:** item-attachment §12's "the ghost's included", and "A Card's box is a control, not part of the drag"'s last two sentences, the drag's copies. Its first passage's "The box follows the saved choice" now reads the choice as drawn, which a pending drop sets (board-drag-interaction §10's passage above).
- **Passages superseded:** the text each built passage above names in its "Replaces", in item-status §2.2, §3.4 and §4.1, item-attachment §14, and board-drag-interaction §10. Phase 5: board-drag-interaction §5's table line "An item from elsewhere takes the column's workphase", §5a's "A shortCard copy draws no box", and §8's "Detaching in place files the Stub in the workphase its Card is shown in" and "`active` for a workphase column, with its workphase", each for an item saved as Quick on the region that holds the first workphase; item-positioning §4's "takes the column's entry workphase, or the exact sub-row's in expanded mode, and becomes Active there", for such an item; and item-status §4.7's "by a drop on a workphase column".
- **Implementation passages to place:** none from Phase 4. The box's code facts are in `client/src/components/workflow/AGENTS.md`.
- **Implementation facts for a living doc** (Coder, Phase 6's step 2), in `.claude/guides/testing-strategy.md`, which isn't the Coder's:
  - **"Running the tests"** could say that `npm run check` runs every stage to its end and reports each, and takes `-- --accept <stage>=<text>` (Results, Phase 6 — Coder). Its line stays true as it is.
  - **"Setting up a state the API refuses"** lists the test routes' wrappers in `tests/helpers/seed.ts`. `PATCH /api/test/items/:id/tracking-mode` is new, and its wrapper is the QA Engineer's, so the line gains it with the wrapper. The wrapper is `pinItemTracking`, for an item's saved Tracking choice (QA Engineer, Phase 6's step 3).
  - **Applied** (Architect, 2026-12-23): both lines above are in testing-strategy (Triage, "From Phase 6's step 2").
  - **The trial section's commit check** still says `npm run check` stops at its first failure, and has each stage run on its own while an accepted failure is open. It's the Architect's.
  - **Applied** (Architect, 2026-12-23): the commit check gives `--accept` (Triage, "From Phase 6's step 2").
- **Test-plan cases affected** (Test Planner, at close; Scope, "Applied at close"):
  - **Deleted:** STAT-2.2, STAT-2.3 and STAT-3.18, replaced by STAT-2.6, STAT-2.7 and STAT-3.20.
  - **`Planned` to `Open`:** STAT-2.6–2.9, STAT-3.20, ATT-1.28, ATT-10.16, ATT-14.1–14.7, DRAG-3.51–3.54, DRAG-5.26, DRAG-5.27 and DRAG-6.39–6.44.
  - **A Given names a saved choice, Workflow,** with no Then changed: DRAG-3.1, DRAG-3.3, DRAG-3.34, DRAG-3.45, DRAG-5.17, DRAG-5.18, DRAG-5.19, DRAG-5.24, ATT-5.11 and ATT-5.18.
  - **The fourth resync names a Card's checkbox write too:** DRAG-6.15's When, and DRAG-6.16's and DRAG-6.22's cause bullets.
  - **ATT-13.9** (`Manual`) takes the Card's box's look, its title included.
  - **Pointers only:** STAT-3.12's to STAT-2.6, and STAT-3.19's two to STAT-3.20. **Wording only:** ATT-10.16's last sentence, and item-attachment's INDEX line for ATT-13.
- **Vitest tests whose assertions or setup changed:**
  - **Phase 3:** no test's assertion, Given or expected value changed, and no ID was dropped. These tests' setup changed, each to a harness helper that builds the same event or DOM (test-coverage-workflow, "Which check a test change needs": a run of the file, which the gate gave):
    - **`dragOverP`'s describe,** `useBoardDnd: the row a drag names in $list when only the carried copy changes`, both lists: its `beforeEach` mounts through `mountColumnWithCardP` with Q in `belowP`, and `dragOverP` samples through `pointerTo`. Its tests: "names the neighbor the line now names, and holds the zoom clock on that Card", "keeps the clock running when the name did not change", "DRAG-4.22" and "DRAG-4.41: a cancel leaves no clock counting toward a zoom in, and the next pickup starts with fresh clocks", and "names nothing for a column’s drag".
    - **`startColumnDrag`'s callers,** now `startDrag` with the column's pickup: "DRAG-6.26: is reported with the cause "refresh" and no item when an armed stop fires, once, and spends the arm" and "DRAG-6.22: is not reported when the column is released before an armed stop fires, which stays armed".
    - **`startDrag`'s callers that named an item's pickup,** now passing `pickupOf(...)`: `pickupSession`'s (DRAG-1.36 twice, "is the nearest Free ancestor when nothing is pending", DRAG-2.11 twice, and "DRAG-2.12, DRAG-2.23" twice), the branch describe's `pickup` (DRAG-8.1, DRAG-8.2, DRAG-8.8, three tests), and `dragNamingP`'s (DRAG-1.37 twice and DRAG-1.5, in both of its columns).
    - **The moved re-drag describe's `beforeEach`:** `mountColumnWithCardP(listKey, { beside: [...] })` for the Done list beside column a. Its tests carry no ID.
  - **Phase 4,** D9's server tests, in `server/tests/routes/`. Each item saved as Workflow where Workflow can't track it is now built by `fixtures.ts::createWorkflowItemIn` or `createWorkflowItemWithNoWorkphase` through the API, or by `setItemTracking`, a row write, where no write can make it: an item with no project saved as Workflow.
    - **Re-titled to the replacing case, with its Given and expected values** (`items.tracking.test.ts`):
      - "STAT-2.2: …" is now "STAT-2.6: …": item E, created in PE naming no choice, is dropped, and the expected choices are F, Q, A and B's.
      - "STAT-2.3: …" is now "STAT-2.7: …": a create naming none expects Workflow in P1, in each status, and in PC, a child project of P1, and Quick in PE, in PF, a child project of PE, in P0 and with no project.
      - "STAT-3.18: …" is now "STAT-3.20: …", titled as the case: the creates naming no choice where Workflow can't track the item expect `quick`, not `workflow`. The refusals are as they were.
    - **New:** "STAT-2.8: …" (a child's choice by its parent's project, kept once detached) and "STAT-2.9: …" (the choice kept through a change of the project's workflow and a move to another project).
    - **Setup only, the Given as before:**
      - `items.tracking.test.ts`: STAT-2.4 (N by `createWorkflowItemIn`, V by `setItemTracking`) and STAT-3.19 (W by `createWorkflowItemWithNoWorkphase`, G by `createWorkflowItemIn` then attached under N, U by `setItemTracking`).
      - `boards.test.ts`: BCU-1.14 (X and Y by `createWorkflowItemIn`), BCU-4.9 (X by `createWorkflowItemWithNoWorkphase`), and BCU-5.15 and BCU-5.16, through the `noWorkphaseBoard` fixture's X, built the same way.
      - `items.crossProject.test.ts`: ATT-5.18 (X, C1 and G1 set to Workflow by `setItemTracking`, which its Then needs and its Given doesn't name) and ATT-5.19 (Y by `createWorkflowItemIn`).
    - **Snapshots, by D9 or its descriptions:** `apiItemWrites.test.ts.snap`'s two "create: no project" entries, `workflow` to `quick`, and `mcpStdio.test.ts.snap`'s tool list, for `create_item`'s description, and its create with no project.
    - **Client, Phase 4:** no ID-bearing test's assertion or Given changed. `onStubCheck` is `onItemCheck` in `HierarchyModal.test.tsx` and `StubRows.test.tsx`, and `stubCheckReader` is `itemCheckReader` in `effectiveStatusReaders.test.ts` and `useBoardDnd.writes.test.ts`. One title with no ID changed, its assertions as they were: "…and has no box for an item drawn Free" is now "…and has no box for an item drawn Free and saved as Workflow". The new Card-box tests carry no ID.
    - **Client, Phase 5:** no ID-bearing test's assertion, Given or expected value changed, and no ID was dropped. Setup only, with the Given as before:
      - **`placement.test.ts`'s `subject` helper,** which every `placementFor` test there builds its pickup through, gives the carried item the Tracking choice `workflow` and the session's `firstWorkphaseId`, the test's first workphase. A Workflow item's drop reads neither, so each test's request and placement are as they were (a run of the file).
      - **`dragFixtures.ts::makeDragSession`** holds the new `firstWorkphaseId`, `todo` by default, and `carriedItem` the choice, `workflow` by default. Every test that builds a session or a carried item through them gets these, which only an item saved as Quick reads.
    - **New, Phase 5:** `placement.test.ts`, DRAG-3.51 (three tests), DRAG-3.52, DRAG-5.26 and DRAG-5.27; `itemListOps.test.ts`, DRAG-6.44 (`drawnItem`) and `renderedTracking`'s two, with no ID; `effectiveStatusReaders.test.ts`, DRAG-3.53, DRAG-3.54 and DRAG-6.44, and one with no ID; `useBoardDnd.writes.test.ts`, DRAG-6.44 (three tests); `KanbanCard.test.tsx`, two with no ID.
    - **Phase 6, the Coder's step 2:** no ID-bearing test's assertion, Given or expected value changed, and no ID was dropped. Setup only: `useBoardDnd.test.ts`'s `dragOverP` builds its board with `boardWithColumnA('merged')`, the same board (a run of the file), for "DRAG-4.22" and "DRAG-4.41: a cancel leaves no clock counting toward a zoom in, and the next pickup starts with fresh clocks" and the describe's three tests with no ID. New, with no ID: `testHelpers.test.ts`'s two tracking-mode tests, and the route's rows in its other three; the checker's 30 `node --test` tests in `scripts/check/`.
- **Tests moved, and their files** (Phase 3, for the Reconciler):
  - **From `client/src/components/workflow/itemListOps.test.ts` to `client/src/components/workflow/effectiveStatusReaders.test.ts`,** titles and bodies unchanged:
    - `effectiveStatusReader` › "ATT-1.24: reads Done for a Stub completed under an Active Card, below it, and under a Done Card, whatever its own; Active or Backlog otherwise"
    - `effectiveStatusReader` › "reads no row’s own `effectiveStatus`, and a Free item by the status it is drawn with"
    - `effectiveStatusReader` › "ATT-1.27: before an answer, a previewed item counts with the status its preview shows"
    - `effectiveStatusReader` › "DRAG-3.44: the carried Stub reads by where its ghost is" › "S reads Done in P’s section, and Active once its ghost is in A’s", "T reads Done in A’s section, by its own status", "V reads Active in A’s section, and Done once its ghost is in P’s"
    - `effectiveStatusReader` › "reads the carried item at a Card’s Descendants layer by the parent its projection resolves to, not its placement’s"
    - `effectiveStatusReader` › "reads the carried item by the status its pickup drew it by while its ghost’s placement names none"
    - `stubCheckReader` › "draws a checked Stub’s marker on its box and its descendants’ before the answer", "reads the carried item by the parent its ghost is under, and has no box for an item drawn Free", "draws the carried item’s box by the status its pickup drew it by, as its check left it"
  - **From `client/src/components/workflow/useBoardDnd.test.ts` to `client/src/components/workflow/useBoardDnd.writes.test.ts`,** titles and assertions unchanged, none with an ID:
    - "useBoardDnd: a Stub’s checkbox" › "sends a move naming only the status, and draws the box and its descendants’ boxes from the click", "drops the first answer when a second click lands before it, and draws the second click until its own answer", "keeps the parent and slot of the Stub’s drop still in flight, laying the status over them", "reloads the board on a refusal, silently with no drag running, and draws the box as stored", "stops a drag running when its refusal lands, with the failed write’s cause, before the reload"
    - "useBoardDnd: a re-drag of a Card whose drop is still in flight" › "draws the ghost and its box Done in P’s section, where its placement names no status", "keeps the drop’s status on the release’s marker, through the drop’s stale answer, until its own answer lands"
  - **No Automation line names an old file for a moved test** (checked 2026-12-23). ATT-1.24's, ATT-1.27's and DRAG-3.44's lines name only `tests/ui/stub-done-look.spec.ts`. The moved hook tests carry no ID. The lines that name `itemListOps.test.ts` and `useBoardDnd.test.ts` are for tests that stayed. So the Reconciler has no path to rewrite from this move, unless the coverage review maps these tests.
  - **Planning docs that name a moved test's old file:** `docs/planning/tech-debt-stories/hardening/drag-automation-hardening.md` names `useBoardDnd.test.ts` for two of the Stub-checkbox tests, "stops a drag running when its refusal lands …" and "keeps the parent and slot of the Stub’s drop …". `docs/planning/tech-debt-stories/testing-process-revisit.md` names `itemListOps.test.ts` for ATT-1.24. Each now lives in the file above.
- **Known reds** (Playwright tests the story breaks by design, for the QA Engineer):
  - **Phase 4, D9: a create that names no choice saves Quick where Workflow can't track the item.** Each red's Given builds an item saved as Workflow by a create in a project that uses no workflow with a workphase, or with no project, and reads Quick. From `tests/output/coder-s51-p4-area.json`:
    - `tests/api/itemTracking.spec.ts`, "STAT-2.2: an item’s trackingMode reads its saved Tracking choice, whatever its tracking in effect": line 66, E's `toBe('workflow')` receives `quick`. Replaced by STAT-2.6.
    - `tests/api/itemTracking.spec.ts`, "STAT-2.3: a create that names no tracking saves Workflow, wherever the item is made": line 89, "PE top level" `toBe('workflow')` receives `quick`. Replaced by STAT-2.7.
    - `tests/api/itemTracking.spec.ts`, "STAT-3.18: workflow is refused on a create, and for an item saved as Quick, that after the write has no workflow with a workphase": line 384, "in PE" `toBe('workflow')` receives `quick`. Replaced by STAT-3.20.
    - `tests/api/itemTracking.spec.ts`, "STAT-3.19: an edit or a move that names workflow for an item already saved as Workflow is not refused where Workflow cannot track it": line 410, `toMatchObject` expects `trackingMode: 'workflow'` and receives `quick`. D9's Given: W, G and U are built another way.
    - `tests/api/itemTrackingChanges.spec.ts`, "STAT-2.4: a Free item is tracked by its saved choice, and by Quick, whatever it is saved as, where Workflow cannot track it": line 99, `toMatchObject` expects `trackingMode: 'workflow'` and receives `quick`. D9's Given: N and V.
    - `tests/api/itemReparenting.spec.ts`, "ATT-5.11: a Free item reparented from a project with no workflow into one that uses a workflow": line 82, `placeOnBoard(…, x.id)` `toEqual(['invalid'])` receives a column, since X arrives saved as Quick and lands in Backlog. D9's Given: X saved as Workflow.
    - `tests/api/itemReparenting.spec.ts`, "ATT-5.19: an Active item that arrives in a project that uses a workflow is tracked by its saved choice": line 246, Y's `toMatchObject` expects `trackingMode: 'workflow'` and receives `quick`. D9's Given.
    - `tests/ui/quick-items-board.spec.ts`, "BCU-1.14: a project that comes to use a workflow, having used none, brings its items to the workflow’s boards": line 142, `toMatchObject` expects `trackingMode: 'workflow'` and receives `quick`. D9's Given: X and Y.
    - `tests/ui/quick-items-board.spec.ts`, "BCU-4.9: a workflow that gains its first workphase files no item into it": line 175, the same. D9's Given: X.
    - **At the shared seed, `tests/helpers/itemStatusSetup.ts:53`** (`seedNoWorkphaseBoard`), whose X, created in PE naming no choice, `toMatchObject` expects `trackingMode: 'workflow'` and receives `quick`. D9's Given: X.
      - `tests/api/boards.spec.ts`, "BCU-5.15: noWorkphaseItems lists each Free, Active item when the workflow has no workphase, whatever it is saved as"
      - `tests/api/boards.spec.ts`, "BCU-5.16: needsAttention is true when noWorkphaseItems holds anything"
      - `tests/ui/quick-items-board.spec.ts`, "BCU-5.17: Unsorted heads its group for a workflow with no workphase Active (no workphases), and the attention badge shows"
      - `tests/ui/drag-quick-card.spec.ts`, "BCU-5.18: an item dragged out of the Active (no workphases) group to the Backlog or Done column takes that status, and keeps its saved choice (Q to Backlog)", and its "(X to Done)" twin.
  - **Stale comments, no red:** `tests/api/itemTracking.spec.ts:380` ("accepted and saved as Workflow (STAT-2.3)") and `tests/api/itemTrackingChanges.spec.ts:92`, and `tests/helpers/boardLocators.ts:67` and `checkboxSurface.ts:51` (Results, the 2c).
  - **Phase 5:** none added. Each of Phase 4's 14 is still red, at the same line (`tests/output/coder-s51-p5-area.json`).
- **For Nathan, in `mvp-deferrals.md`:** two Stub-checkbox entries cite `useBoardDnd.ts::checkStub` and `EffectiveStatusContext.ts::StubCheckContext`, which D3 renames, with line numbers the phases move.
  - **Applied** (Architect, with Nathan's approval at the close, 2026-12-23): the three box entries name `useBoardDnd.ts::checkItem`, `effectiveStatus.ts::stubCheckOf` and `EffectiveStatusContext.ts::ItemCheckContext`, with no line numbers, and say a Card's box shares the first and the last.
- **Wiki sections added, changed, moved or removed** (PO, at close): no section added, moved, renumbered or removed. Changed, each by its built passages' markers coming off and the text they replace deleted, the rest of each rule as it stood:
  - **wiki item-status:** §2.2 (D9's create default and its **Why by its project** stand; "A create that names none saves Workflow …" and the **Why Workflow** are gone; the Card's box passage is unmarked); §3.4 (a create that leaves `trackingMode` out saves §2.2's choice, and the second bullet's create is saved as Quick); §4.1 (a create naming no choice saves §2.2's, so one with no project is Quick); §4.7 (a drop makes a Quick item Workflow only off the first workphase's region; "by a drop on a workphase column" now reads "by a drop", and the create sentence is §2.2's).
  - **wiki item-attachment:** §12 (the contents bullet for a Quick Card's box, and the three Card-box passages, unmarked; the box passage also points to board-drag-interaction §10 for a pending drop's choice); §14 (a create without the Quick option saves item-status §2.2's choice; "so a create made without it is saved as Workflow" is gone; the last sentence now says how the form shows it isn't a rule yet, and points to the Sheet page's Open questions).
  - **wiki item-sheet, Open questions:** "Adding a child" names how the form shows a choice the project fixes as part of the placeholder, and what it does today.
  - **wiki boards-columns-unsorted §3:** a Card saved as Quick carries its box wherever the board shows it, unmarked.
  - **wiki board-drag-interaction:** §5 (the drop-bands table's Middle row now excepts an item saved as Quick on the first workphase's region; the D6 passage and the "Quick Card here" passage unmarked); §5a ("A shortCard copy draws no box" gone; both shortCard copies draw a Card's box); §8 ("Detaching in place …" gains a sentence for a Quick Stub on the first workphase's region, and the detach's `active` names its workphase only when the item lands tracked by Workflow; the passage below unmarked); §10 (the fourth resync reads "a refused checkbox write's, a Stub's or a Card's"; the placement's Tracking choice and the Card checkbox's preview unmarked).
  - **wiki item-positioning §4:** a non-member dropped in a column takes its entry workphase "unless it's saved as Quick and dropped on the region that holds the first workphase"; the passage for that item unmarked.
