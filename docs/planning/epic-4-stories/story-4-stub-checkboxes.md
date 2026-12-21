# Epic 4 Story 4 — Stub Checkboxes

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned from 2026-12-18 by the Architect · **Status:** in progress. Phases 1–5 are committed (Phase 5: `4dfa42fb`), and so are B13's fix (`7c3f7e51`) and Phase 6's Playwright tests (`2bf1522c`). Phase 6's handoff, wiki and test-plan passes are done, and so are the coverage review (`821554cd`) and the story's audit. Triage is ruled (Nathan, 2026-12-21). The fix batches and the close continue in [Story 4's close](story-4-close.md) · **Sequenced:** after Stories 1–3 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Stub has a checkbox that sets its own status, within what its parent's status allows. Checking it sets the Stub Done, and unchecking it sets the Stub to its parent's effective status (D2). The box shows the Stub's effective status, and a Stub under a Done parent can't be unchecked (G11's UI half). It builds G11 and G12 at the surface, and the answer to Q18 (D1).

Story 1 gives an attached item a status the API can set, and a server-computed effective status. Story 2 draws a Stub by its effective status. This story adds the control, and no server change is expected (D4). It also takes the Inbound deferrals: the groundwork the checkbox would otherwise copy, two board findings from Story 2's audit, ATT-1.25, and Nathan's hands-on pass.

**Out of scope:**
- **A checked Stub sinking below its unchecked siblings** (D1). The roadmap's Story 8 weighs it.
- **The Sheet's status** (D3). The Sheet shows and sets none, and its children list gets no checkbox. The Work Item Detail & Chat UI epic designs the Sheet.
- **A Card's checkbox.** A Free Quick Item's Card gets one in Story 5 (G13), which takes ATT-1.25's Card half.
- **A parent that completes itself** when its last Stub is checked: Story 6 (G19).
- **The done look's final design,** and whether a Card has one: [Board Rework](../tech-debt-stories/board-rework.md).
- **Revisiting the box's look,** one that can't be changed included. It's the browser's own checkbox, which the wiki states as the rule at close (Phase 6). The revisit is [Board Rework](../tech-debt-stories/board-rework.md)'s, beside the done look (Triage).

## Wiki rulings carried here

Each is ruled in the roadmap. Story 1's wiki passages state the server half (wiki item-status §4.6 and §5) and leave the surface for this story.

- **The UI omits status choices earlier than the parent's effective status (G11, UI half).** The API accepts and stores an earlier status for the child, and the UI doesn't offer one. Touches wiki item-status §4.6 and §5, and wherever the Stub's checkbox is described (item-attachment §12, board-drag-interaction §9). The Sheet's children list gets no checkbox (D3).
- **A checked Stub is drawn as done within its parent's Card (G12 at the surface).** Story 2 draws a Stub as done by its effective status, struck through and muted. This story gives it the checkbox that sets its status.
- **What the checkbox shows** (Nathan, 2026-12-06). A checked box means the item is done, and the row keeps Story 2's strike and muted look beside the check. An unchecked box looks the same whether the Stub is effectively Backlog or effectively Active, with plain text that's neither muted nor struck through.

## Scope

- **Wiki passages** *(the PO, Phase 1; each a `**Planned:**` passage)*:
  - wiki item-attachment §12, four passages:
    - a Stub row's checkbox, and what it shows;
    - what checking and unchecking set (D2), and that a check leaves the Stub where it is (D1);
    - the box that can't be changed, under a Done parent;
    - the box as a control: a press starts no drag, and a click opens no Sheet.
  - wiki item-status §4.6: G11's UI half;
  - wiki board-drag-interaction §5a: the ghost and the carried copy draw the box;
  - wiki board-drag-interaction §9: the modal's rows carry the box, and the modal closes when its Card is drawn as a Stub (#1);
  - wiki board-drag-interaction §10: the box's preview, pending pulse, second click and failure.

  Not Planned, and not built by this story: item-attachment's Open questions name the box's working placeholder look, and item-sheet's say the Sheet shows and sets no status today (D3).
- **Test-plan cases** *(the Test Planner, Phase 2)*:
  - **New, `Planned`:**
    - ATT-13.1–ATT-13.8, a new suite, `docs/test-plans/item-attachment/att-13-a-stubs-checkbox.md`: what the box shows, checking and unchecking under an Active and a Backlog Card (D2, G11's UI half), the Stub kept where it is (D1), `completedAt` and the activity entry, a checked Stub's descendants, the box under a Done Card and once it leaves Done, and the box as a control;
    - DRAG-3.45: the drag's copies draw the box, with the check's pending window (#22);
    - DRAG-6.35–DRAG-6.38: the box's preview, a second click, a refusal with no drag running, and a refusal that lands mid-drag (the fourth resync);
    - DRAG-7.37 (the modal's rows carry the box) and DRAG-7.38 (the modal closes when its Card is drawn as a Stub, #1).
  - **New, `Open`:** DRAG-3.46, #22's pending window after a drop. Its rules are live today.
  - **Reworded, still `Open`:** ATT-1.25, around a Stub with Stubs of its own, set Done and back by its box (D3).
  - **Revised at close,** once §10's fourth resync is built: DRAG-6.15, DRAG-6.16, DRAG-6.22, DRAG-6.25, DRAG-6.26 and DRAG-6.27. Each names "the three resyncs" or lists them, and gains the refused check.
  - **At close** *(the Test Planner, 2026-12-20)*:
    - every `Planned` case above is now `Open`;
    - the six DRAG-6 cases are revised: each names four resyncs, or lists the refused check among them, pointing to DRAG-6.37 or DRAG-6.38;
    - **new, `Manual`:** ATT-13.9, the box's look, which the PO's close made a rule (the browser's own checkbox, and its disabled checkbox, greyed, where it can't be changed). ATT-13.1, ATT-13.6, ATT-13.7, DRAG-3.45 and DRAG-7.37, which said the look was open, now point to it.

## Inbound deferrals

- **ATT-1.25 has no surface test, and this story closes it** (Story 2's plan, Triage, "Phase 7d, the weighing"; Nathan, 2026-12-09). The case stays `Open` until then.
  - **Where:** `docs/test-plans/item-attachment/att-1-free-attached-state.md`, ATT-1.25. Its only carrier is `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.25 test, which is partial: it folds a parent's status answer and reads the effective-status reader. It doesn't check that P is in the Done column, the Given before the write, or the rows as drawn.
  - **The clause no test checks:** the Then sets P's status "by a write that isn't a drag, such as its Sheet's". When Story 2 closed, the board had no such write. The Sheet writes the title, the description, the parent and the attachment, and a drag is the only status write for a Card.
  - **The fix:** a surface test of ATT-1.25 through the non-drag status write this story adds, with each Stub row's done look read from `data-done` (`tests/helpers/boardDragSurface.ts::expectDoneLook`). If the checkbox only sets a Stub's own status, and no write reaches a parent's, the case's wording goes to the Test Planner at grooming.
  - **Highest level touched:** the test plan, and possibly the wiki. Item-sheet's Open questions leave unsettled whether the Sheet shows or sets an item's status.
  - **Owner:** the QA Engineer for the test; the PO first, if the Sheet's status question needs ruling.
  - **Ruled** (Nathan, 2026-12-18, D3): the Sheet isn't changed, so the checkbox is the write. The Test Planner rewords ATT-1.25 around a Stub with Stubs of its own, whose checkbox is a status write to a parent that isn't a drag. The case's Card half, a Card set Done and back by such a write, goes to Story 5 (roadmap, Story 5).
- **Nathan's fuller hands-on pass over Story 2's board, once the checkbox is built** (Story 2's plan, Phase 7a; Nathan, 2026-12-09). His quick pass in Story 2 found nothing, and he holds the fuller one for after this story.
  - **What it covers:** reordering the Backlog list and dropping into it from a column; completing a few items and reading the Done list's order; dragging within the Done list; and setting a Card with Stubs to Done and back. With the checkbox, it adds checking and unchecking Stubs.
  - **When:** in this story's own hands-on step, once the checkbox is built. A finding goes to this story's Triage.
  - **Owner:** Nathan.
  - **Done** (Nathan, 2026-12-20): everything looks good. No finding, so nothing went to Triage.

From Story 2's code quality audit (Nathan, 2026-12-10). Each is in code this story reworks for the checkbox, so doing it first would mean doing it twice.

- **The hierarchy modal stays open after its Card becomes a Stub** (#1; a PO ruling first).
  - **Where:** `client/src/components/workflow/HierarchyModalContext.ts:60-67` closes the modal only when its Card is gone or has no attached children. It never checks that the item is still drawn as a Card.
  - **Scenario:** open the modal for Card X, and click a Stub row, so its Sheet opens above the modal. Reach X's Sheet and give X a parent, which attaches it (`item-detail/ParentSection.tsx:38-39`). X is now a Stub under P. P's section draws X's descendants as rows, and the modal still draws them too, so each item registers two rows, against `workflow/AGENTS.md`'s "each item registers one row", and dnd-kit gets two droppables per id. X has no `DRAG_CARD_ATTR` element any more, so the modal's list region resolves to nothing (`dragStructure.ts::findParentRegionKey`), and a drag from a modal row starts in P's region under the backdrop. Only that sequence reaches it.
  - **Wiki:** board-drag-interaction §9 closes the modal "when its Card is gone, or has no attached descendants left, since it would have nothing to show", and says nothing of a Card that stops being one. The audit's lean: read that as "gone", since a Card that is now a Stub has no Card to show. This story rewrites §9 for the checkbox's rows, so the PO rules it at grooming.
  - **Fix:** close when the Card is drawn as a Stub too, through placements (`renderedIsStub(card, placements)`), so a pending attach closes it as well, with a Vitest test.
  - **Highest level touched:** the wiki. **Owner:** the PO, then the Test Planner and the Coder.
- **A re-drag during an in-flight write previews the carried Stub's done look from its stored status** (#22).
  - **Where:** `client/src/components/workflow/itemListOps.ts:190-195`, with `EffectiveStatusContext.ts:32-40`.
  - **Scenario:** drop Free Card A into the Done list, and before the answer, pick A up again (drawn done) and zoom into Active Card Y. The ghost's placement has replaced A's pending marker and carries no status, so the read falls back to A's stored `active`, and the ghost and the carried copy draw plain. The release sends no status, since `toRequest` compares with the drawn `done`, so A lands Done. Inside the pending window only, the preview contradicts board-drag-interaction §5a ("drawn as done whenever the item would read Done where the ghost is").
  - **Fix:** carry the pickup's drawn status in `carried`, and read it in `linkOf` for the carried id, with a Vitest test. The pending window may need a case of its own.
  - **Highest level touched:** the code and its tests, and possibly the test plan. **Owner:** the Coder; the Test Planner if a case is needed.
- **Every card list's render props are declared six times** (#36).
  - **Where:** `itemTypes`, `childCounts`, `getAttachedChildren`, `defaultExpanded` and `onCardClick` in `client/src/components/StatusColumn.tsx:17-25`, `BoardColumn.tsx:18-30` and `:205-216`, `CardList.tsx:24-30`, `WorkphaseCardList.tsx:13-18` and `UnsortedBucket.tsx:16-20`, passed by hand at `BoardView.tsx:320-367`. The droppable props are declared twice (`CardList.tsx:31-38`, `WorkphaseCardList.tsx:19-26`).
  - **Why here:** the checkbox's handler has to reach `StubRows` the way `onCardClick` does today, through all six, or it becomes a seventh copy.
  - **Fix:** a `CardListRenderProps` type each extends, and one spread `cardProps` in `BoardView.tsx`, as this story's groundwork. If this story also adds a context to `BoardView.tsx`, its nine-deep provider tower (`:311-392`) is worth splitting in the same groundwork, as a `BoardContexts` component.
  - **Highest level touched:** the code. **Owner:** the Coder.
  - **Re-routed, the tower's split** (Nathan, 2026-12-20): Phase 4 added a context without splitting the tower. The split went to [`mvp-deferrals.md`](../mvp-deferrals.md)'s "Findings with no story yet", in the second context's line (Triage).
- **The client's effective-status walk hand-rolls `getAncestors`' cycle-safe walk** (#40).
  - **Where:** `client/src/lib/effectiveStatus.ts:29-43`, against `client/src/lib/hierarchy.ts:169-182`. `client/src/components/workflow/dragPickup.ts:25-29` states the policy it misses: build on the hierarchy walk, "rather than a bespoke parentId walk, so a corrupted parentId cycle in the data degrades the same way". It has one caller, and the two walks agree.
  - **Why here:** the checkbox's allowed choices (G11's UI half) are its first new caller.
  - **Fix:** a `getAncestors` that takes a lookup, with `effectiveStatusOf` folding `laterStatus` over the Attached chain. `hierarchy.ts` is table-generic and the project sidebar shares it, so the change keeps its other callers' behavior.
  - **Highest level touched:** the code. **Owner:** the Coder.

From Story 1's code quality audit (Nathan, 2026-12-03). It waited in the roadmap's Story 4 entry and moved here when the plan was written (2026-12-18).

- **The board's answer-fold is written three times, and the checkbox is a fourth write path.**
  - **Where:** in `client/src/components/workflow/useItemManagement.ts`, `complete` (a drag's answer, with the placement it recorded and `newer`), `handleCreateItem` (an inline create's) and `foldSheetAnswer` (the Sheet's, which passes no `newer`) each take the write's number, answer `positionWrites`, count the answer and call `completeItemWrite`. The sidebar does the same in one `foldWrite` (`sidebar/useProjectCollection.ts`).
  - **Why it matters:** the steps are the write-ordering guard (client `AGENTS.md`, Writes). A checkbox that copies them a fourth time leaves four places to keep in step, and a fix to one is missed in another.
  - **Fix:** one fold that the three callers pass their own inputs to (`recorded`, `newer`, `sent`). Under D4 the checkbox sends through `sendItemMove`, and so through `complete`, so it adds no fourth copy.
  - **Level:** code and its tests. **Owner:** the Coder.

**Checked against the current code, 2026-12-18.** Each entry above still stands. Their line numbers have moved since they were routed, so the phases name symbols.

## Approach and phases

### Phase 0 — Decisions

D1–D3 are ruled by Nathan, 2026-12-18, for this story. None is likely to be the final answer, and none forecloses a fuller one: a later answer needs no data change. The roadmap's Story 8 weighs whether to re-decide each before the epic closes, or defer the decision to another home. D4–D6 are the Architect's, approved by Nathan, 2026-12-18, as revised against Phases 1 and 2.

- **D1. A checked Stub stays where it is, drawn as done** (Q18, option (b)). A Card's Stubs read their attached-child order whatever their status (Q26).
  - **Why:** sinking adds a drag-layer phase of its own. An unchecked Stub dropped between two checked rows would jump above them once dropped, so the drag would need a rule for those gaps and a preview that follows it. A carried Stub would also change group mid-drag when it crosses into a Done Card.
  - **What stays open:** checking keeps the stored position either way (Q25), so sinking can come later as a drawing and drag change.
- **D2. Unchecking a Stub sets its own status to its parent's effective status.** Checking sets `done`.
  - Under an Active parent, G11's UI half already requires `active`, since the UI offers nothing earlier than the parent's effective status.
  - Under a Backlog parent it sets `backlog`, which the board draws the same as `active`.
  - Under a Done parent every Stub reads checked, and G11 leaves nothing to uncheck to, so the box can't be changed.
  - **Why:** one rule: unchecking makes the Stub follow its parent again.
- **D3. The Sheet isn't changed.** It shows and sets no status, and its children list gets no checkbox. The checkbox is on the board's Stub rows: a Card's section and the hierarchy modal.
  - **Why:** the Sheet is a working placeholder (wiki item-sheet), and the Work Item Detail & Chat UI epic designs it.
  - **ATT-1.25** closes through a Stub with Stubs of its own: its checkbox is a status write to a parent that isn't a drag. The case's Card half waits for Story 5's Quick Card checkbox (Inbound deferrals).
- **D4. The checkbox sends a move that names only the status, through the board's one send.** *The Architect's.*
  - **The request:** `PATCH /items/:id/move` with `{status}`. Story 1 built it: an API write may set an Attached item's own status (wiki item-status §4.6), and a status is one of the things a move names (wiki item-positioning §2.2). Checking or unchecking keeps the Stub's position (§2.1, Q25), so nothing is placed. **No server or MCP change.**
  - **The send:** `components/workflow/dragRequest.ts::sendItemMove`, the board's one "send, fold in, or resync" block. So the checkbox gets everything a drag's write has: the per-item tracker, which drops a stale answer when the box is clicked twice; the numbering across items; the pending marker; and a failure's reload, which draws the box back as stored.
  - **Where the send lives:** in `useBoardDnd`, as a `checkStub(itemId, status)` the hook returns, not in `BoardView.tsx`. It passes the hook's own `resyncBoard` to `sendItemMove`, as `commitRelease` does.
    - A refusal with no drag running then reloads silently (DRAG-6.37).
    - One that lands mid-drag stops the drag first, with the failed write's cue (DRAG-6.38, §10's fourth resync).
    - `BoardView.tsx` holds only `loadBoard`, and a reload under a live drag orphans its session (`useBoardDnd.ts::resyncBoard`'s comment).
  - **The pending marker** is the new status laid over the Stub's current marker, if a write of it is still in flight, or over `{slot: 'existing'}` if none is. That one names no parent, so the Stub stays in its list where the sort puts it.
    - `itemListOps.ts::renderedStatus` already reads a placement's status. So the effective-status store draws the Stub and its Attached descendants by the new status from the click (wiki item-attachment §12: "a previewed item counts with the status its preview shows").
    - **Over a drop still in flight,** the marker keeps the drop's parent and slot, or the Stub would jump back to its stored place until the answer (§10: "The Stub's place in the list doesn't change"). The drop's own answer is then stale and dropped, and the check's answer carries the row the server saved after both writes.
    - **The marker gives the pending pulse and `data-pending`,** which the board reads from whether an item holds a placement (`DragSessionContext.ts`). The inversion check reads only Free items (`itemWriteReconciliation.ts::freeItemOrder`), so a Stub's marker can't trip it.
    - `Placement.status`'s comment, which says the field is omitted for a Stub's own list, changes with it.
  - **Why a move and not an edit:** the board's writes share one tracker. A `PUT` from the board would need a second send beside `sendItemMove`, a copy of its tracking.
- **D5. What the box shows and what a click sets come from one pure function.** *The Architect's.* `stubCheckOf(id, linkOf)` in `client/src/lib/effectiveStatus.ts`, beside the walk, takes the same `linkOf` the walk takes, and reads the Stub and the parent that `linkOf` gives it:
  - **checked** when the Stub's effective status is Done (Nathan, 2026-12-06: a checked box means the item is done);
  - **can change** when the parent's effective status isn't Done (G11's UI half);
  - **sets** `done` when unchecked, and the parent's effective status when checked (D2).

  **Read through the same links as the done look.** `itemListOps.ts::effectiveStatusReader`'s `linkOf` gives the parent the board draws the Stub under. For the carried item at a Card's Descendants layer, that's the projection's parent (`carried`), so the ghost's box and the carried copy's read the parent where the ghost is (DRAG-3.45).
  - The context's store builds the check from those links beside the effective status.
  - A row reads it through a hook beside `useDrawnDone`, so every pending write and the live ghost count.
  - It's #40's first new caller.
- **D6. The box sits in the Stub row, apart from its drag handle, and its handler reaches the row as `onCardClick` does.** *The Architect's.*
  - **Every Stub-row render draws it** (wiki item-attachment §12, board-drag-interaction §5a). One shared piece beside `StubBody` draws it, so the renders can't drift apart, as `StubBody`'s own comment says of the title. The overflow row and a shortCard draw none. The renders are:
    - **the live row,** `client/src/components/StubRows.tsx::AttachedChildRow`, which a Card's section and the hierarchy modal both draw. The ghost is this row too.
    - **the static row** under the modal's backdrop, `StaticStubRow`;
    - **the carried copy,** `KanbanCard.tsx`'s overlay Stub.
  - **Only a live row that isn't being dragged takes input.** The ghost's box, the carried copy's and a static row's take none (§5a: "Neither copy's box takes input").
  - **Where in the row:** the box sits beside the button that carries the Stub's drag listeners and its Sheet click, not inside it.
  - **It keeps a press and a click from the Card.** The Card's root carries the Card's drag listeners and its Sheet click, and a section's rows sit inside it (`KanbanCard.tsx`). Being outside the Stub's button keeps the Stub's drag and Sheet off the box, but not the Card's. So an element around the input stops a press (`pointerdown`) and a click from reaching the Card's root (ATT-13.8).
    - The stops sit around the input, not on it, so they hold for a box that can't be changed too, whose disabled input may not handle a press itself (ATT-13.6, ATT-13.7).
    - In the modal no Card root wraps the rows, and the same box does the same.
  - **Its size and place:** the box fits the row's line, as the type pill does (`TypePill.tsx`'s `fitsLine`), so no row's height changes: the drag's bands and the overflow math read row sizes. It sits at the row's leading edge, after the indent, clear of the row's center, where `tests/helpers/dragGesture.ts::pickUp` presses.
  - **The handler:** `onStubCheck(itemId, status)`, a field of #36's shared `CardListRenderProps` beside `onCardClick`, through `KanbanCard.tsx`, `SectionRows` and `HierarchyModal.tsx`. `BoardView.tsx` passes `useBoardDnd`'s `checkStub` (D4). No new context, so `BoardView.tsx`'s provider tower stays as it is.
  - **For tests:** a real checkbox input, with an accessible name that names the Stub, in every render. The done look stays on `data-done`. The box joins `workflow/AGENTS.md`'s test-surface list. A spec reads two states from the element:
    - `checked` means checked;
    - `disabled` means it can't be changed (D5), in every render, so DRAG-3.45 can read a copy's box as one that can or can't be changed. A copy takes no input by other means, read-only and out of the tab order, never by `disabled`.

### Phase 1 — The wiki *(PO)*

The PO answers the Open questions, writes D1–D3 and G11's UI half in as `**Planned:**` passages, and fills in Scope's wiki passages. Nothing in the code changes.

- **wiki item-attachment §12:** the checkbox. What it shows (Nathan's 2026-12-06 ruling), what checking and unchecking set (D2), when it can't be changed, and that a check leaves the Stub where it is (D1).
- **wiki item-status §4.6 and §5:** G11's UI half.
- **wiki board-drag-interaction §9:** the modal's rows, and the modal's close (#1).
- **wiki board-drag-interaction §10:** the checkbox's preview and failure.
- **The box as a control,** and how a box that can't be changed looks: a rule, or a working placeholder under an Open question.

**Stop:** Nathan reviews the passages. **Done** (2026-12-18): the passages are listed in Scope, and the rulings in Amendments.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes `Planned` cases for Phase 1's passages, and fills in Scope's cases.

- **Checking and unchecking:** under an Active parent and under a Backlog parent (D2); a Stub's own Attached descendants drawn by it; and the position kept (D1).
- **Under a Done parent:** every Stub checked, and no box can be changed. When the parent goes back, a Stub that's Done on its own stays checked (wiki item-status §5's example).
- **The control:** a press on the box starts no drag, and a click on it opens no Sheet.
- **The preview and a failure:** the box is drawn from the click, and a refusal draws it back as stored.
- **ATT-1.25, reworded** around a Stub with Stubs of its own (D3). Its Card half goes to Story 5 (roadmap, Story 5).
- **#1's close,** if the PO rules it in. **#22's pending window,** if board-drag-interaction §5a's rule needs a case for it (Inbound deferrals).

**Stop:** Nathan reviews the cases. **Done** (2026-12-18): the cases are listed in Scope.

### Phase 3 — Groundwork *(Coder)*

Three changes that change no behavior, so existing tests stay green unchanged.

- **The answer fold** (Story 1's audit): one fold in `useItemManagement.ts`, which `writes.complete`, `handleCreateItem` and `foldSheetAnswer` call with their own `recorded`, `newer` and `sent`.
- **The card lists' render props** (#36): a `CardListRenderProps` type that `StatusColumn`, `BoardColumn` (both declarations), `CardList`, `WorkphaseCardList` and `UnsortedBucket` extend, and one `cardProps` spread in `BoardView.tsx`. The droppable props' two declarations share one type too. D6's handler then joins in one place.
- **The effective-status walk** (#40): `lib/hierarchy.ts::getAncestors` takes a lookup, and `effectiveStatusOf` folds `laterStatus` over its Attached chain. `getAncestors`' other callers, the project sidebar's among them, keep their behavior.

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 4 — The checkbox *(Coder)*

- **D5's `stubCheckOf`,** with its Vitest tests, and the context's hook that a row reads it through.
- **D6's box,** drawn by one shared piece in the live row, the static row and the carried copy. `onStubCheck` goes through `CardListRenderProps`, `KanbanCard.tsx`, `SectionRows` and `HierarchyModal.tsx`. The box joins `workflow/AGENTS.md`'s test-surface list.
- **D4's write:** `useBoardDnd`'s `checkStub` sends `{status}` through `sendItemMove`, with D4's pending marker and the hook's `resyncBoard`. `BoardView.tsx` passes it as `onStubCheck`.
  - `sendItemMove`'s header says every board write reaches it by way of `commitRelease`, so it names `checkStub` as the second way in.
  - `workflow/AGENTS.md`'s "Sending a move" does the same.
- **ATT-1.25's Vitest carrier,** `itemWriteReconciliation.test.ts`'s ATT-1.25 test, is rewritten to the reworded Given: `C` set Done and back by a status answer, with `C1` and `C2` under it. Its current Given sets Card `P`'s status, which is now Story 5's half (D3), so the title would name a case the test no longer checks.
- **Vitest:**
  - the box drawn from the click, its descendants' boxes with it;
  - the answer folded;
  - a stale answer dropped after a second click;
  - a refusal's reload, silent with no drag running;
  - a refusal that lands mid-drag stopping the drag with the `'write-failed'` cause, through `useBoardDnd.test.ts`'s rendered hook;
  - a check on a Stub whose drop is still in flight, keeping the drop's slot (D4);
  - a box that can't be changed under a Done parent;
  - the control: a press on the box starts no drag of the Stub or of its Card, and a click opens no Sheet, a box that can't be changed included.

**Stop:** the gate, the E2E run the stop takes, review and commit. A drag spec that fails once the box is in goes to Nathan, and the test isn't changed to make it pass.

### Phase 5 — Story 2's two board findings *(Coder)*

- **The re-drag's done look** (#22), in two halves. The checkbox makes it reachable by a click and then a drag before the answer, as well as by a drop. DRAG-3.46 and DRAG-3.45's second Given check it.
  - **During the re-drag:** the pickup's drawn status rides in `carried`, and `itemListOps.ts::effectiveStatusReader`'s `linkOf` reads it for the carried id when the ghost's placement names no status.
    - The pickup already draws that status: `session.activeItem` is `drawnItem`'s (`dragPickup.ts`).
    - `EffectiveStatusContext.ts::useEffectiveStatusStore` passes it.
  - **After the re-drag's release:** when the release names no status, the marker it leaves keeps the status the stashed marker (`session.priorPlacement`) previewed. That's in the release tail, `useBoardDnd.ts::commitRelease`.
    - Without it, the first write's answer lands after the release and is stale, so it's dropped.
    - The new marker names no status, so the item is drawn by its stored one until the second answer lands. DRAG-3.46 asserts the done look "from the release".
- **The modal's close** (#1), as the PO ruled (board-drag-interaction §9). `HierarchyModalContext.ts::useHierarchyModalStore` takes the placements, and closes when its Card is drawn as a Stub (`renderedIsStub(card, placements)`), at once, with a Sheet still open.
- **Vitest tests** for both. #1's tests cover two paths: an answer that attaches the Card, which is the Sheet's path from the audit's scenario, and a reload. DRAG-7.38 reaches the close only by a reload.

**Stop:** the gate, the E2E run the stop takes, review and commit. Then **Nathan's hands-on pass** (Inbound deferrals): Story 2's board, with checking and unchecking Stubs. A finding goes to Triage.

### Phase 6 — Handoff and verification *(Coder, PO, Test Planner, QA Engineer)*

Steps 1–5 of `.claude/guides/story-done-checklist.md`.
- **The Coder** writes the living-docs handoff. The two items already known are in it.
- **The PO** clears the built passages' markers. §10's checkbox passage replaces two sentences: "Three resyncs can land while the user is dragging" and "Each of the three resyncs shows it".
  - The PO also writes the box's current look as the rule, where item-attachment's Open questions hold it as a working placeholder (Triage).
- **The Test Planner** applies the handoff. It sets the Planned cases `Open`, and revises DRAG-6.15, DRAG-6.16, DRAG-6.22, DRAG-6.25, DRAG-6.26 and DRAG-6.27 for the fourth resync (Scope).
- **The QA Engineer** writes the Playwright tests: ATT-13.1–ATT-13.8, DRAG-3.45, DRAG-3.46, DRAG-6.35–DRAG-6.38, DRAG-7.37, DRAG-7.38 and ATT-1.25's surface test.
  - Each reads a row's done look through `tests/helpers/boardDragSurface.ts::expectDoneLook`, and the box's state from the input's `checked` and `disabled` (D6).
  - DRAG-6.36–DRAG-6.38 and DRAG-3.46 hold or refuse a write's answer.
  - B13's twelve variants in `tests/ui/drag-descendants-placement.spec.ts`, skipped since Phase 4, come back unskipped once Nathan and the QA Engineer settle the spec (Triage).

Then the coverage review.
- **ATT-1.25's Vitest carrier needs a verdict** (Nathan, 2026-12-20). `itemWriteReconciliation.test.ts`'s ATT-1.25 test was rewritten in Phase 4, and the Review log has no Test Reviewer pass on it. Its Playwright test was reviewed in Phase 6.
  - The QA Engineer's brief for the review names it.
  - The Reconciler confirms that the review gave it a verdict before counting it toward ATT-1.25's status or its Automation line.

### Phase 7 — Close

Triage, the story's audit and its fix batches, and Nathan's sign-off (the checklist's steps 6–8). Every Inbound deferral is done, or re-routed to a destination that names it.

**Continued in [Story 4's close](story-4-close.md)** (Nathan, 2026-12-21, since this plan passed 1,000 lines). It holds the close's ranked list, the fix batches, the Triage they raise, and the steps left before sign-off.

## Code map

| Symbol | Carries |
|---|---|
| `client/src/components/workflow/useItemManagement.ts::foldAnswer` | The answer fold (Story 1's audit): every board item write's answer is numbered, counted and folded through it. `writes.complete` passes its write's number and recorded placement, `handleCreateItem` its number, and `foldSheetAnswer` a number taken as the answer lands. D4's `checkStub` reaches it through `writes.complete`. |
| `client/src/components/CardList.tsx::CardListRenderProps`, `BoardView.tsx`'s `cardProps` | #36: what every card list hands its Cards. `StatusColumn`, `BoardColumn` and its `ExpandedSubRow`, `CardList`, `WorkphaseCardList` and `UnsortedBucket` extend it and pass it on whole. D6's `onStubCheck` joins it. |
| `client/src/components/CardList.tsx::CardListDroppableProps` | #36: the droppable props `CardList` and `WorkphaseCardList` share. |
| `client/src/lib/hierarchy.ts::getAncestors` | #40: the cycle-safe ancestor walk, over a collection or a lookup by id. |
| `client/src/lib/effectiveStatus.ts::effectiveStatusOf` | #40: folds `laterStatus` over the item's Attached chain, which `getAncestors` walks. D5's `stubCheckOf` sits beside it. |
| `client/src/lib/effectiveStatus.ts::stubCheckOf` | D5: what a Stub's box shows (checked), whether it can change, and what a click sets, through the walk's `linkOf`. |
| `client/src/components/workflow/itemListOps.ts::stubCheckReader` | D5: `stubCheckOf` over the board's links, the same ones `effectiveStatusReader` reads (placements, and the carried item's parent where its ghost is). |
| `client/src/components/workflow/EffectiveStatusContext.ts::useEffectiveStatusStore`, `StubCheckContext`, `useStubCheck` | D5: the store builds both readers. `BoardView.tsx` provides the check through its own context, beside the effective status's, around the board and the carried copy, and a row reads it through `useStubCheck`. |
| `client/src/components/StubRows.tsx::StubCheckbox` | D6: the box, drawn by every Stub-row render (`AttachedChildRow`, `StaticStubRow`, `KanbanCard.tsx`'s carried Stub). It takes input only when given a handler, on a live row that isn't being dragged. Its wrapper stops a press and a click from reaching the Card's root. |
| `CardListRenderProps::onStubCheck`, through `KanbanCard.tsx`, `StubRows.tsx::SectionRows` and `HierarchyModal.tsx` | D6: the box's handler. `BoardView.tsx` passes `useBoardDnd`'s `checkStub` in `cardProps` and to the modal. |
| `client/src/components/workflow/useBoardDnd.ts::checkStub` | D4: the box's write, `{status}` through `dragRequest.ts::sendItemMove`, with the pending marker laid over a write still in flight, and the hook's `resyncBoard`. |
| `client/src/components/workflow/itemListOps.ts::CarriedItem`, built by `EffectiveStatusContext.ts::useEffectiveStatusStore` | #22, during a re-drag: the carried item reads by the status its pickup drew it by (`session.activeItem`) wherever its ghost's placement names none, for the whole drag. At a Card's Descendants layer it also reads by the parent its projection resolves to, as before. |
| `client/src/components/workflow/useBoardDnd.ts::commitRelease` | #22, after the re-drag's release: a release that names no status keeps the stashed marker's status (`session.priorPlacement`) on its marker, while that earlier write is still in flight. |
| `client/src/components/workflow/HierarchyModalContext.ts::useHierarchyModalStore` | #1: takes the placements, and closes when its Card is drawn as a Stub (`renderedIsStub`), a pending attach included. |

## Results

- **Phase 3, groundwork (the Coder, 2026-12-18).** Start tree `4d7fd872`, end tree in the return. Client only. No test was changed, and none was added.
  - **The answer fold:** `useItemManagement.ts::foldAnswer` takes the answer, its write's number (`sent`) and the recorded placement. It works out `newer` from `sent` itself, as each of the three callers did. The Sheet's `newer` is now asked for, where it was left out before. It's always empty, since the Sheet's number is the latest sent, so nothing changes.
  - **The render props:** `CardList.tsx::CardListRenderProps` and `CardListDroppableProps`, with `BoardView.tsx`'s `cardProps` spread into the Backlog and Done lists, each column and Unsorted. The hierarchy modal still takes its three props by hand, since it isn't a card list. D6 adds `onStubCheck` to it.
  - **The walk:** `hierarchy.ts::getAncestors` takes a collection or a lookup, and its array callers are unchanged. `effectiveStatusOf` folds `laterStatus` over the item's chain from `getAncestors`, cut after the first Free ancestor.
  - **Checks:**
    - `npm run check` passed: server 1666 passed and 1 skipped, client 1227 passed.
    - The E2E area run over every area (`DRAG BCU ATT TC item-sheet STAT TREE`) passed after smoke: 642 passed, 21 skipped, none failed or flaky. Every area was named because the fold reaches each write path, and `getAncestors` reaches the project tree.
- **Phase 4, the checkbox (the Coder, 2026-12-18).** Start tree `856345ec`, end tree in the return. Client only: no server, MCP or contract change (D4).
  - **D5:** `effectiveStatus.ts::stubCheckOf` gives checked, can change and sets, through the walk's `linkOf`. `itemListOps.ts::stubCheckReader` reads it over the board's links, which `effectiveStatusReader` shares. The store builds both readers. The check reaches a row through its own context, `StubCheckContext`, and `useStubCheck` (Triage: a second context).
  - **D6:** `StubRows.tsx::StubCheckbox` is drawn by the live row, the static row and the carried copy's Stub form. It isn't drawn by a shortCard or the overflow row. It's a checkbox input named `Done: <title>`, `checked` when drawn done and `disabled` when it can't be changed. Only a live row that isn't being dragged passes a handler. Any other box is read-only and out of the tab order.
    - Its wrapper stops a press and a click from reaching the Card's root.
    - A box that can't be changed calls no handler, whatever reaches it.
    - It sits at the row's leading edge, before the Stub's button, at the carried copy's inset. The row's height is unchanged.
  - **The handler:** `onStubCheck` goes through `CardListRenderProps`, `CardList`, `KanbanCard`, `SectionRows` and `HierarchyModal`.
  - **D4:** `useBoardDnd.ts::checkStub` sends `{status}` through `sendItemMove`, with the marker laid over a write still in flight, and the hook's `resyncBoard`. `BoardView.tsx` passes it in `cardProps` and to the modal.
  - **Docs:** `workflow/AGENTS.md` names the box in the module entries, "One way to do each of these" (the check, and `checkStub` under "Sending a move") and the test-surface paragraph. `sendItemMove`'s header and `Placement.status`'s comment changed with it.
  - **ATT-1.25's carrier,** `itemWriteReconciliation.test.ts`, is rewritten to the reworded Given. `C`'s checkbox marker and answer are folded twice, and `C1` and `C2` read as the case says. Its title is unchanged, since the case's title is.
  - **New tests, none carrying a case ID:**
    - `effectiveStatus.test.ts`: `stubCheckOf`, 5 tests.
    - `itemListOps.test.ts`: `stubCheckReader`, 2 tests. A check's marker draws the box and its descendants', and the carried item reads by the parent its ghost is under.
    - `useBoardDnd.test.ts`: "a Stub's checkbox", 5 tests, over the real `useItemManagement`. They cover:
      - the move and the box drawn from the click, and the answer folded;
      - a stale answer dropped after a second click;
      - a drop in flight keeping its slot;
      - a silent reload on a refusal;
      - a refusal mid-drag stopping the drag with `'write-failed'`.
    - `KanbanCard.test.tsx`: "a Stub's checkbox", 8 tests. They cover:
      - the box in each render, checked, and disabled under a Done Card;
      - the click's handler, with no Sheet, and a box that can't be changed writing nothing;
      - a press starting no drag, of the Stub or of its Card, a box that can't be changed included. A press on the row's button does start the Stub's drag. With the wrapper's stop removed, the test fails.
      - the ghost, the static rows and the carried copy read-only;
      - none on a shortCard or the overflow row.
    - `HierarchyModal.test.tsx`: 1 test. The modal's boxes set what a click sets, open no Sheet and leave the modal open, and a box under a checked Stub can't be changed.
  - **No existing test's assertions changed,** apart from ATT-1.25's carrier. The DRAG-6 cases the fourth resync revises are the Test Planner's, at close.
  - **Checks:**
    - `npm run check` passed: server 1666 passed and 1 skipped, client 1248 passed, scripts 409 passed.
    - **The E2E area run (`DRAG BCU ATT STAT item-sheet`) failed:** 526 passed, 20 skipped, 6 failed, none flaky. Smoke passed.
      - The six are `tests/ui/drag-descendants-placement.spec.ts`'s B13 foreign-stub variants: DRAG-4.19, DRAG-4.40 and DRAG-5.20, from above and from below, to first, middle and deep. Each fails `boardDragSurface.ts::expectFollowing` ("the rendered copy follows the pointer on both axes") by exactly 2px, against a limit under 2. B13's free-Card variants pass.
      - **Not yet confirmed:** the foreign-stub variants pick X up by its Stub button (`itemRowButton`). The box now sits before that button, so the press lands about 9px right of the row's centre, where it was at the centre before. `dragOverlayGeometry.ts::reanchorOverlayTransform` keeps the pointer at its pickup fraction of the copy's width, so an off-centre pickup moves the copy when its width changes.
      - Per this phase's Stop, the test isn't changed. It's with Nathan (Triage).
    - **Nathan committed Phase 4 with B13 skipped** (`650fb6bb`): all twelve variants, the free-Card ones included, are `test.skip` while the drag alignment is investigated. Triage takes it up after Phase 5.
- **Phase 5, Story 2's two board findings (the Coder, 2026-12-18).** Start tree `9828f5c7`, end tree in the return. Client only.
  - **#22, during the re-drag:** `itemListOps.ts::CarriedItem` replaces the reads' `{id, parentId}`, with an optional `status` and an optional `parentId`. `boardStatusLinks` reads the carried item's status as its placement's, else `carried.status`, else the stored one.
    - `useEffectiveStatusStore` now passes the carried item for every drag, with `session.activeItem.status`, which is the status the pickup drew it by. It adds the projection's parent only at a Card's Descendants layer, as before.
    - Existing callers that pass `{id, parentId}` read as they did.
  - **#22, after the release:** `commitRelease` lays `session.priorPlacement.status` on the marker of a release that names no status, while the earlier write is still in flight (`writes.isPending`). A card-list release always names one.
  - **#1:** `useHierarchyModalStore(items, getAttachedChildren, placements)` treats an item drawn as a Stub as no Card, so the modal closes at once. `BoardView.tsx` passes the placements. Whether a Sheet is open makes no difference, since the store never reads it.
  - **Docs:** `workflow/AGENTS.md`'s effective-status entry names the carried item's status. `DragSessionContext.ts`'s `priorPlacement` doc and `Placement.status`'s doc name the kept status.
  - **New tests, none carrying a case ID:**
    - `itemListOps.test.ts`: 2 tests. The carried item reads by its pickup's status while its ghost names none, and by the ghost's status in a card list. Its box reads the same way, its descendants' boxes included.
    - `useBoardDnd.test.ts`: "a re-drag of a Card whose drop is still in flight", 2 tests, over the real `useItemManagement` and `useEffectiveStatusStore`.
      - The ghost and its box read Done in P's section.
      - The release's marker keeps `done` through the drop's stale answer, until its own answer lands.
    - `HierarchyModalContext.test.ts`: "closes at once when its Card is drawn as a Stub", 3 tests, over the real `useItemManagement`. The Sheet's answer attaching the Card, a reload, and a pending attach's placement.
    - Each fix was undone in turn, and its tests failed.
  - **Existing tests:** no assertion changed.
    - `HierarchyModalContext.test.ts`'s `storeOver` passes `NO_PLACEMENTS`, for the new parameter.
    - `useBoardDnd.test.ts`'s `ZERO_CLOCKS` moved, unchanged, from the zero-delay pop cycle's describe to module scope, so the new describe shares it.
  - **Checks:**
    - `npm run check` passed: server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed.
    - The E2E area run (`DRAG BCU ATT STAT item-sheet`) passed after smoke: 520 passed, 32 skipped, none failed or flaky. The skips are Phase 4's 20, plus the twelve B13 variants Nathan skipped.
- **Triage, B13's spec (the QA Engineer, 2026-12-20).** Start tree HEAD `4dfa42fb`, end tree `d357d330`. Tests only: three files, uncommitted.
  - **The diagnosis:** a throwaway run, since reverted, unskipped B13 and widened `expectFollowing`'s limit to 20px (`tests/output/qa-s4-b13-wide.json`).
    - All twelve variants passed, and every other assertion held.
    - In the six foreign-stub variants, a nudge of 4px right and 4px down moved the copy 2px right and 4px down. The free-Card copy moved 4px on both.
  - **Nathan (2026-12-20):** he checked the board by hand, and the look and feel are good. He asked for relative checks that stay green when a Stub's layout shifts by a few pixels.
  - **The change, in `tests/ui/drag-descendants-placement.spec.ts`'s B13 loop:**
    - All twelve variants are unskipped.
    - **Following the cursor:** `expectFollowing`'s 4px nudge is gone. In its place, `boardDragSurface.ts::expectUnderPointer` (new) checks that the copy's painted box holds the pointer, at S1's centre and then at S2's. The test also checks that those two points lie more than the copy's height apart. `expectFollowing` stays, for its other specs.
    - **The ghost's start:** after the zoom, `awaitProjection(page, '4:0:true')` checks the ghost starts as P's last child. That was the Test Reviewer's test gap.
    - **The origin gap:**
      - The even-gaps limit is 1px, where it was 0.01px.
      - The space above the column's first Card must now be under half a plain Card's height. That was the Test Reviewer's caveat for the free-from-above variants.
    - **Cleanup:** the diagnostic attachments, the screenshot and their bookkeeping are gone (the Test Reviewer's cost verdict).
  - **`overflowTree.ts::placementShown`:** its header and its parameter name both of its scopes, the hierarchy modal and a Card's Stubs section.
  - **Checks:**
    - Prettier, ESLint and tsc are clean on the three files.
    - The twelve variants, three times each, on `3bb50e4c`: 36 passed, none flaky (`tests/output/qa-s4-b13-followups.json`). Each run took 5.1 to 6.6s.
    - The change after that tree is a helper comment, so it took the gate only.
    - `npm run check` passed on `d357d330`: server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed. check-docs checked 648 files with 0 hits, and check:e2e-areas 505 tests with 0 findings.
  - **DRAG-4.40's case question** (Review log, the Test Reviewer's first pass) is settled (Nathan and the Test Planner, 2026-12-20). The tests assert more than the case requires, and nothing it contradicts, so neither the case nor the tests change. The three foreign-stub-from-below variants stay.
  - Committed in `7c3f7e51`. Phase 6's full suite is the first run with B13 back in beside every other spec.
- **Phase 6, the Playwright tests: the weighing (the QA Engineer, 2026-12-20).** Start tree HEAD `7c3f7e51`. Nathan opened the step. The cases are still `Planned` (the Test Planner's Phase 6 step hasn't run), which doesn't hold the tests up: a stamp on a `Planned` case is allowed.
  - **What proves each case.** Every case is proved at the surface. None is held off, and none is recommended `Manual`.
    - **ATT-13.1–ATT-13.8 and ATT-1.25:** clicks on the boxes, the rows read from `data-done` and each box's `checked` and `disabled`, and the stored rows read through the API. ATT-13.7 has one ordinary Card drag, `D` from the Done column into a workphase column. ATT-13.8 presses and moves 60 px off the box, as DRAG-7.22's test does for the overflow row. No signal.
    - **DRAG-6.35–DRAG-6.37:** a click with the answer held or refused (`requestHarness.ts::holdNextWrite`). The holds are let go by the test, so nothing races. No signal.
      - DRAG-6.35's "before the request leaves the client": a test sees the request only once the page has sent it. It reads the box while the request is held before the server, the earliest a test can see. The clause still holds, since an answer that hasn't come can't have drawn the box.
      - DRAG-6.36's "saved in the order sent": write 1 is held only after the server has saved it, before the second click. Its "never drawn checked from write 2's answer on" is read by an observer in the page, which records any checked frame until write 1's late answer has landed.
    - **DRAG-6.38:** a refused check held while a drag runs, then let go: an item drag, and a column drag. `forcedStopCause.ts::holdForcedStopCause` gains the check as a cause. The DRAG-6 loops that read the cause list (`CAUSES`) don't get it: those cases name three resyncs until the Test Planner revises them at close. No signal.
    - **DRAG-7.37:** the overflow tree, with `R` set Done, and the modal opened by a click. No signal.
    - **DRAG-7.38:** see the question below.
    - **DRAG-3.45 and DRAG-3.46:** drags. Both show signals, below.
  - **Signals, and my recommendation for each:**
    - **DRAG-3.45 waits out more than two of the app's clocks in a row, and will run past 4 s.** `S`'s leg pops out of `P` to the Done column, out to Board, into `A`'s column, and zooms into `A`: four clocks back to back. `T`'s leg is the same, and `V`'s pops out of `A` and zooms into `P`.
      1. Each wait buys a clause: the Then reads both copies at each of those layers.
      2. A cheaper test would miss the failure. The Vitest tests show which parent the carried item's box reads by (`itemListOps.test.ts`), but not that the ghost and the carried copy draw what that read gives, at each layer.
      3. The precision is the Then's: whether each copy's box is checked and can be changed. No pixel, offset or timing is asserted.
      - **I recommend keeping it,** with short seeded clocks, and one test per leg (`S`, `T`, `V`, and the pending `V`), so a failure names its leg. B13's journeys of the same length run 5–7 s and held 36 of 36.
    - **DRAG-3.46 will run past 4 s:** a pop out to the Done column, then a pickup and a zoom into `A`, with the first answer held throughout. The hold is the test's own, so nothing races. **I recommend keeping it.**
    - **Nathan's ruling (2026-12-20):** "ok, as you recommend". Both are kept as full drag tests, five in all: one per leg of DRAG-3.45, and one for DRAG-3.46. My estimate given with the question: about 20 s added in all, 4–6 s for each long leg and 2–3 s for the pending `V`.
  - **A question on DRAG-7.38, not blocking: what reloads the board.** The case says "the board reloads", and names no cause. Nothing the board does by itself reloads it; a resync after a refused write does. My lean is to attach `P` to `Z` through the API, then click `B`'s box in the modal with the write refused (DRAG-6.37's silent resync). The refused check is set off only to cause the reload, and it saves nothing. With `R1`'s Sheet open, the click needs a box the Sheet doesn't cover. If clicking outside the Sheet closes it, the second Given can't be reached this way, and I'll bring it back to you. (Answered below, in Progress.)
  - **The files I expect to change.** New specs: `tests/ui/stub-checkbox.spec.ts` (ATT-13, ATT-1.25), `tests/ui/stub-checkbox-writes.spec.ts` (DRAG-6.35–DRAG-6.38), `tests/ui/stub-checkbox-drag.spec.ts` (DRAG-3.45, DRAG-3.46) and `tests/ui/drag-7-modal-checkbox.spec.ts` (DRAG-7.37, DRAG-7.38). Helpers: `tests/helpers/boardLocators.ts` (the box's locator) and `tests/helpers/forcedStopCause.ts`. Changes to shared helpers get `/code-review` as well as the Code Reviewer.
  - **The order:** ATT-13 and ATT-1.25, then DRAG-6.35–DRAG-6.38, then DRAG-7.37 and DRAG-7.38, then DRAG-3.45 and DRAG-3.46. This packet is rewritten after each group.
  - **Progress:**
    - **ATT-13.1–ATT-13.8 and ATT-1.25: authored,** in `tests/ui/stub-checkbox.spec.ts`, one test each. New helpers: `boardLocators.ts::stubBox`, and `boardDragSurface.ts::expectBox` and `checkAndAnswer`.
      - The file, three times each: 27 passed, none flaky, 1.0–2.8 s a test (`tests/output/qa-s4-att13-repeat.json`).
      - **A correction after the first red run:** ATT-13.8 let its press go where it had moved it, inside `A`'s Card, and `A`'s Sheet opened, which blocked the next click. It now lets the press go below `A`'s Card, and checks that no Sheet is open. That's Triage's new item, "A press on a box let go elsewhere on its Card opens the Card's Sheet".
      - The Test Reviewer hasn't seen them yet. One dissecting pass will take every group's tests once they're all written.
    - **DRAG-6.35–DRAG-6.38: authored,** in `tests/ui/stub-checkbox-writes.spec.ts`: one test each for DRAG-6.35 and DRAG-6.37; two for DRAG-6.36, one per order the answers arrive in; two for DRAG-6.38, an item drag and a column drag.
      - `forcedStopCause.ts` is unchanged after all: a refused check is held the way a refused drop is, as the next item move refused, so DRAG-6.38 uses `holdForcedStopCause(page, 'failed-item-drop')`.
      - The column drag is a local copy of `drag-forced-stop.spec.ts`'s `dragReviewTowardFirst`, since that spec isn't in this step's files.
      - The file, three times each: 18 passed, none flaky, 0.9–2.1 s a test (`tests/output/qa-s4-drag6-repeat.json`). No red run.
    - **DRAG-7.37 and DRAG-7.38: authored,** in `tests/ui/drag-7-modal-checkbox.spec.ts`: one test for DRAG-7.37, and two for DRAG-7.38, one per Given.
      - **DRAG-7.38's reload:** B's box is clicked in the modal with its write refused and held, and the held refusal lands once `P` is attached to `Z` through the API. With `R1`'s Sheet open, the Sheet's backdrop covers the modal, so B's box is clicked before the Sheet is opened. The answer to the weighing's question: both Givens are reached, and none goes back to Nathan.
      - **Corrections after red runs,** none to an assertion:
        - the second variant reused the first's project name, and the spec seeded beside what earlier runs left. Each test now starts from the reset database (`resetAndSeedDb`), and each variant has its own project name;
        - the Sheet's backdrop blocked the click on B's box, so the click moved before the Sheet opens, as above;
        - DRAG-7.37's press no longer moves back onto `T`'s box before it's let go, which would have ended as a click on the box after the case's last clause.
      - The file, three times each: 9 passed, none flaky, 1.2–3.3 s a test (`tests/output/qa-s4-drag7-repeat.json`).
    - **DRAG-3.45 and DRAG-3.46: authored,** five tests, as Nathan ruled: one per leg of DRAG-3.45 (`S`, `T`, `V`, and the pending `V`), and one for DRAG-3.46.
      - **In `tests/ui/stub-done-look.spec.ts`, not the new `stub-checkbox-drag.spec.ts` named above.** DRAG-3.45 has DRAG-3.44's Given and journeys, and DRAG-3.46 is a done-look case, so both use that file's carry helpers (`seedCarriedStubs`, `pickUpStub`, `zoomInto`, `expectCopies`, `CARRY`) where they are, with none copied. DRAG-3.44's hop out to the Done list became the file's `popOutToDoneList`, which DRAG-3.45 shares, and `pickUpStub` now returns its start point. DRAG-3.44's assertions are unchanged.
      - **A helper moved:** DRAG-6.36's frame recorder is now `boardDragSurface.ts::recordRowFrames`, which DRAG-3.46 also uses, with an optional Card whose section the row must be in. Its `seen` now counts frames that found the row, where it counted frames that found the row's box.
      - **A correction after the first red run, to the gesture only:** DRAG-3.46's re-drag never popped into Todo, so the zoom into `A` never started.
        - **Before:** from Board layer, the cursor went straight to `A`'s title (`zoomInto`).
        - **After:** it rests on Todo's middle band until the drag is in Todo, then goes on to `A`'s title.
        - **Why:** at Board layer `F`'s ghost, a full Card, is drawn above `A`, so `A`'s title lies in Todo's top band, where a drag doesn't pop in. DRAG-3.44 gets through the same step because its carried copy is a short one.
      - The file and `stub-checkbox-writes.spec.ts`, three times each: 60 passed, none flaky (`tests/output/qa-s4-drag3-repeat.json`). The five new tests run 1.6–6.1 s each, about 20 s in all, as estimated. DRAG-3.44 and DRAG-6.36 pass after the moves.
    - **Every group is authored.**
    - **The first review round** (Review log, tree `d56c7ed4`):
      - The Test Reviewer found that all 22 tests prove their cases. It proposed Simplify for the DRAG-3.45 carry tests, which repeat DRAG-3.44's journeys.
      - **Nathan ruled (2026-12-20), "Merge into DRAG-3.44".** DRAG-3.44's S, T and V tests now read both copies' boxes at each stop and carry both IDs, and the three separate DRAG-3.45 carry tests are gone. DRAG-3.45 is carried by those three tests and the pending-`V` test. That saves about 13 s: the two tests still new, the pending `V` and DRAG-3.46, add about 8 s.
      - The Test Reviewer's notes, the Code Reviewer's findings and `/code-review`'s nits were taken as the Review log's dispositions say. That touched two more specs, whose helpers moved: `drag-forced-stop.spec.ts` (the column drag, now in `stopRun.ts`) and `drag-7-modal-sheet.spec.ts` (`sheetHeading`, now in `boardLocators.ts`).
      - The four Story 4 spec files, three times each: 87 passed, none flaky (`tests/output/qa-s4-review-repeat.json`). Every touched spec once: 74 passed, with 4 skipped, which are the skips already at HEAD (`tests/output/qa-s4-review-fixes.json`).
    - **Second review round, on tree `efc9f5cf`.** The Test Reviewer found that both cases are proved by the merged DRAG-3.44 / DRAG-3.45 tests, at cost Keep, and confirmed 12 of round 1's 13 changes. It found one regression: ATT-13.6's and ATT-13.7's single Sheet-closed check after all the clicks. The Code Reviewer's second pass found Fix 1–3 and Consider 4–12. Each was taken or not as the Review log's dispositions say. That touched two more shared helpers, `requestHarness.ts` (`settledLoads`) and `seed.ts` (`seedDoneItem`'s comment).
      - The four Story 4 spec files and `drag-forced-stop.spec.ts` (for `stopRun.ts`), once: 62 passed, with 4 skipped, the skips already at HEAD (`tests/output/qa-s4-round2.json`). The four Story 4 spec files, three times each: 87 passed, none flaky (`tests/output/qa-s4-round2-repeat.json`).
    - **Round-2 confirming passes, on tree `742ac20c`.** The Test Reviewer confirmed all 11 changes, with no regression. The Code Reviewer found every taken finding resolved, with one new comment-only Consider, taken. `/code-review` on the five shared helpers found 7 points; 1, 5 and 7 were taken in code, 2 and 3 as comments, and 4 and 6 not taken, as the Review log says.
    - **After the confirming passes,** `/code-review`'s taken points changed `checkAndAnswer` (an optional scope, which DRAG-7.37 passes), `expectChecks` (its expected entries checked first) and `expectSheetClosed` (the class matched on its own), and two comments. No reviewer has seen these; the area run below runs every test that calls them.
  - **Checks, on the final tree** (its id is in the stop report, since this line changes it):
    - Prettier, ESLint and tsc are clean on every touched file. check-docs: 651 files, 0 hits.
    - `npm run check` passed: server 1666 passed and 1 skipped, client 1255 passed, scripts 409 passed (`tests/output/qa-s4-check.log`).
    - The E2E area run (`DRAG ATT BCU`) passed after smoke: 498 passed, 20 skipped, none failed or flaky (`tests/output/qa-s4-area.json`, the area phase's report). The 20 skips are Phase 4's, which are still at HEAD; Phase 5's area run had these 20 plus the twelve B13 variants, which Triage unskipped.
  - **Every Phase 6 test is written and reviewed.** Uncommitted, for Nathan to commit. The catalog's Automation lines are the Reconciler's, at the close.
- **The coverage review (the QA Engineer, 2026-12-20).** After the PO's and the Test Planner's close passes.
  - **The green run, on tree `165f5531`:** the full suite, 690 passed and 21 skipped, none failed or flaky, in 7.6 min (`tests/output/qa-s4-close-full.json`). `npm run check` on the same tree passed: server 1666 passed and 1 skipped, client 1255, scripts 409 (`tests/output/qa-s4-close-check.log`). The coverage report on it found nothing (`tests/output/qa-s4-close-catalog-report.md`).
  - **The review,** by a fresh Test Reviewer over the range from `c4986fe8`, saved by the Reconciler as [the coverage review](../../audits/coverage-review-story-4-stub-checkboxes.md).
    - **`Automated`, from `Open`:** ATT-13.1–ATT-13.8, ATT-1.25, DRAG-3.45, DRAG-3.46, DRAG-6.35–DRAG-6.38, DRAG-7.37 and DRAG-7.38. ATT-1.25's line names its surface spec only: its Vitest test covers part of the case and isn't mapped beside a surface test that covers all of it.
    - **`Open`, from `Automated`:** DRAG-6.22 and DRAG-6.27, each short a clause for the refused check. They're routed to Drag Automation Hardening, as Triage's ruling on the forced-stop cases says.
    - **Stays `Automated`, stamped:** DRAG-6.25 and DRAG-6.26, on DRAG-6.38's column-drag test, whose title now opens with a conditional (`stub-checkbox-writes.spec.ts:176`). The Reconciler wrote the stamp. Prettier, ESLint and tsc are clean on it.
    - DRAG-3.44, DRAG-4.19, DRAG-4.40 and DRAG-5.20 stay `Automated`; DRAG-6.15 and DRAG-6.16 stay `Open`; ATT-13.9 is the Test Planner's `Manual`.
    - Every open verdict in the Review log is answered in the review's Review Log Answers.
  - **After the writes:** the coverage report finds nothing, with 582 `Automated`, 35 `Open`, 11 `Manual` and 5 `Planned` of 633 (`tests/output/qa-s4-close-catalog-report-after.md`). `npm run check:docs`: 651 files, 0 hits.
  - **For Triage:** DRAG-6.22's reading, the DRAG-6.27 internal mapping, a candidate new case, and a test-quality note on DRAG-6.38's column test. The review proposes no `Manual` case and no reopening.

## Review log

- **Phase 3 (the Coder, 2026-12-18).**
  - **`/code-review` at medium,** over the uncommitted diff: no correctness findings. One nit, left open for Nathan: `effectiveStatusOf` now looks up every ancestor to the root before cutting the chain at the first Free one, where the old loop stopped there. The result is the same, and the cost is more lookups per drawn item.
  - **The Code Reviewer, fresh,** over `4d7fd872`→`2d7a9ce2`:
    - **Fixes taken:** the fold's comment named client `AGENTS.md`, and the hook's header said every answer goes through the fold, though a stale answer doesn't and a delete is counted too.
    - **Considers:** a header claim about every other ancestor walk, reworded to the file's own fact (taken). The same full-chain cost as the nit (left for Nathan). `CardListRenderProps`'s comment naming `BoardView.tsx`'s local `cardProps` (left as is).
    - **Confirming pass** over `2d7a9ce2`→`cc1e7fcf`: no findings.
- **Phase 4 (the Coder, 2026-12-18).**
  - **`/code-review` at medium,** over the uncommitted diff (tree `e67cd8d8`):
    - **Important, left for Nathan:** a double click sends two writes at once, and the server may save them in either order. §10 rules this sequencing, the same as a re-drag's (Triage).
    - **Nit, left for Nathan:** unchecking under a parent with a write in flight sets the parent's previewed status (Triage).
    - **Nit, taken:** the carried copy's box sat about 6px from the rows'. The rows now lead with the box padding the copy has. The copy's own structure stays, since DRAG-3.25's test reads its indent.
    - **Nit, taken:** `sendItemMove`'s header named its callers as a complete list (code-comments rule (e)).
  - **The Code Reviewer, fresh,** over `856345ec`→`1e3310ef`:
    - **Fixes taken:** `StubCheckbox`'s header and the AGENTS test-surface line said a box that takes no input is never `disabled`. `Placement.status`'s comment still said "for membership only".
    - **Considers taken:** the AGENTS `itemListOps.ts` entry, the AGENTS modal line on a row's click, and `stubCheckOf`'s comment on a link that names no parent.
    - **Confirming pass** over `1e3310ef`→`92ae08c8`: no findings.
  - **The gate's first run** failed `check:docs`: three refs to `lib/effectiveStatus.ts::stubCheckOf` matched the client and the server file. They name `client/src/lib/` now.
- **Phase 5 (the Coder, 2026-12-18).**
  - **`/code-review` at medium,** over the uncommitted diff (tree `64a28fd7`):
    - **Nit, taken:** the release kept the stashed marker's status without checking that its write was still in flight, where `restorePriorPlacement` checks. It's gated on `writes.isPending` now.
    - **Nit, same finding, left:** the carried status stays frozen at the pickup's if the earlier answer lands mid-drag. The server saves the status sent, so the stored status then matches it. A refusal reloads, and that stops the drag.
    - **Nit, already in Triage:** `effectiveStatusOf`'s full ancestor walk, now called for the box as well. The reviewer adds that the two readers each build their own lookup map.
  - **The Code Reviewer, fresh,** over `9828f5c7`→`7568b672`:
    - **Fix taken:** `Placement.status`'s and `CarriedItem.status`'s docs said a ghost in a Card's section names no status. A Stub's ghost back in its own section can be its check's marker, which does, so both now name a foreign item's ghost.
    - **Consider taken:** a test header line rewrapped.
    - **Confirming pass** over `7568b672`→`e464cdca`: the fix holds. One Consider, taken: `Placement.status`'s doc also said a release there names none, beside the sentence on the status a release keeps. The clause is dropped. That's a deletion only, so no further pass.

### Test Reviewer, Story 4 Triage, B13, first pass (dissect), on tree `dc13e8efd00532a56e8856d7b9294776d91d5535` against HEAD `4dfa42fb`

Test Reviewer, first pass (dissection) on tree dc13e8efd00532a56e8856d7b9294776d91d5535, against HEAD 4dfa42fb

Scope: the B13 loop in tests/ui/drag-descendants-placement.spec.ts (lines 387-638), 12 variants titled `DRAG-4.40[, DRAG-5.20]: B13 <free|foreign-stub> from <above|below> follows the cursor to <first|middle|deep>`. The foreign-stub/above/first variant also carries DRAG-4.19. The new helper is tests/helpers/boardDragSurface.ts::expectUnderPointer. The brief gave no reasons for the change.

#### Verdicts by case

**DRAG-4.40: test gap (one Given, fixable in one line). Every clause of the Then is asserted.**
- Clause "the carried Stub follows it within P's whole box": proved by every B13 variant. `expectUnderPointer` shows the copy's painted box holds the pointer at S1's centre and again at S2's centre. `expectWithin(dragOverlay, itemRow(P))` shows it inside P's box at the final aim.
- Clause "the rows shuffle to open the chosen gap": proved by every B13 variant. `paintedItemIds(itemRow(P))` reads the painted order: `[X, S1, S1a, S1a1, S2]` for first, `[S1, S1a, S1a1, X, S2]` for middle and deep.
- Clause "the ghost shows the corresponding depth": proved by every B13 variant. `placementShown` reads the ghost row's painted indent and siblings: `{null, null, S1}` for first, `{null, S1, S2}` for middle, `{S1a1, null, null}` for deep.
- Clause "above S1, depth 0 → attaches X to P before S1": proved by `B13 * follows the cursor to first`. It asserts one move `{parentId: P, isAttached: true, anchorId: S1, side: before}`, then a saved `parentId: P`, `isAttached: 1`, `workphaseId: null` and a position below S1's.
- Clause "between S1a1 and S2, depth 0 → P's child after S1's subtree, before S2": proved by `B13 * follows the cursor to middle`. It accepts either anchor form of that one placement, which the Then leaves open, and asserts a saved position between S1's and S2's.
- Clause "same gap, depth 3 → S1a1's first child": proved by `B13 * follows the cursor to deep`. It asserts the body `{parentId: S1a1, isAttached: true}`, and that S1a1's children are `[X]`.
- Clause "each release lands exactly where the ghost showed": proved by every B13 variant. The test reads `placementShown` before the release, then checks the write and the saved state.
- Clause "the ghost neither stays in the starting last gap nor stays at the first row as the cursor moves to later rows": proved. All three destinations end outside the last gap. The middle and deep variants end away from the first row, after the cursor has crossed S1 and then S2.
- Clause "this holds after naming P from above or from below": proved by the above and below variants. `expect.poll(dropLineOn).toEqual({row: P, side: before|after})` runs before the zoom is awaited.
- Clause "X is absent from the origin column's list while inside P, and the origin gap closes": proved by `B13 free from below …`, `B13 foreign-stub from above …` and `B13 foreign-stub from below …`. Each checks `paintedCardOrder` without X, no X article in the region, and even gaps between the cards. One caveat: in `B13 free from above follows the cursor to first|middle|deep`, X's origin slot is the column's first, above P. The even-gap check measures only the space between cards, P–R–T, so it never sees the space X left above P. In those three variants that assertion proves nothing about the origin gap. The clause is still proved for a Free Card by the free-from-below variants, so it isn't a case gap. The fix is cheap: also compare the region's top to P's top with the same baseline.
- Clause "Given instead X is a Stub of another Card … the same placements reparent it to the selected parent in one write, and it holds no workphase": proved by the six `B13 foreign-stub …` variants. They check the pickup in Origin's Descendants, `awaitDragContext(column)` after the pop, `writes` empty before the release, exactly one move, and the saved parent with `workphaseId: null`.
- **Test gap, Given "its ghost starting as P's last child" (check 3):** no B13 variant asserts the seed before the cursor moves. After the zoom the test checks only the Descendants context and `data-drag-overlay-form="stub"`, then hovers S1 at once. The fix is `awaitProjection(page, '4:0:true')`, or `placementShown(itemRow(P), X)` equal to `{null, S2, null}`, straight after the zoom. Every variant needs it, since all of them share the zoom.
- Note for the Reconciler: at HEAD this loop was `test.skip`, and it is the only surface test carrying DRAG-4.40. The catalog marks DRAG-4.40 Automated, and a skipped test never counts. This change brings it back into force.

**DRAG-5.20: B13 proves the clauses it carries. The rest of the Then is on tests this pass didn't dissect.**
- Clause "Moving the cursor after the zoom places X precisely at the same Descendants layer": proved by the six `B13 foreign-stub …` variants, with the same assertions as DRAG-4.40's placements.
- Clauses "the commit is a reparent: parentId = Q, attached, holding no workphase" and "never passes through a committed detach": proved for the moved placements by the same six variants. They check `writes` empty before the release, exactly one move, the saved `parentId` (P, the case's Q), `isAttached: 1` and `workphaseId: null`.
- Clause "the side highlight names Q for the full zoom-in hold": proved by `DRAG-4.19, DRAG-4.40, DRAG-5.20: B13 foreign-stub from above follows the cursor to first`. Its per-frame history asserts every frame in the column names P with side before, and that it ends in P's Descendants. The other foreign-stub variants assert the line before the zoom only.
- Not asserted by B13: "releases immediately after the zoom … last among Q's children" and "its own status as it was". B13 always moves the cursor and never reads status. These clauses rest on tests/ui/drag-5-stub-detach.spec.ts (`DRAG-5.20: B19 …` and `DRAG-5.20, DRAG-4.12: B03 …`), which were outside this brief. I haven't judged them.

**DRAG-4.19: B13 proves the one clause it carries. The rest of the Then is on a test this pass didn't dissect.**
- Clause "when the side highlight instead names B (side: before) for the full hold, X enters B's Descendants layer": proved by `DRAG-4.19, DRAG-4.40, DRAG-5.20: B13 foreign-stub from above follows the cursor to first`. P plays B: every frame of the hold names P with side before, and the last frame's context is `descendantsRegionKey(P)`.
- Not asserted by B13: the `side: after` clause, and "whichever card the cursor is over … the card under the cursor plays no part". B13 never establishes which card is under the cursor during the hold. These rest on tests/ui/drag-zoom-cues.spec.ts `DRAG-4.19: B06 …`, which was outside this brief.

**Case gap, for the Test Planner (DRAG-4.40, low priority):** the Then reads two ways on its Stub sentence. "This holds after naming P from above or from below" comes before "*Given* instead X is a Stub of another Card … the same placements". It's unclear whether both approaches are part of the Stub variant's Then, or only the placements are. The answer decides whether the three foreign-stub-from-below variants are required or an unnamed variant (see the cost verdict).

#### Corrections after a red run

The brief didn't present these as before-and-afters, but the diff holds two changes to assertions in a test that was skipped at HEAD. I judged each by check 5.
- `expectFollowing(page, interior, {x+4, y+4})` became `expectUnderPointer(page, interior)`, then a hover to S2's centre and `expectUnderPointer(page, later)`. **Accepted.** The old form asked the copy to move by exactly the pointer's 4 px delta, within 2 px, on both axes. The Then asks only that the copy follows within P's whole box. Wiki board-drag-interaction §6 says the copy is "clamped, not frozen", so the copy may be held back sideways, and the old form's precision was beyond the Then. The new form still rules out a frozen copy: a one-row Stub copy can't hold both S1's centre and S2's centre, which lie rows apart. That rests on the comment's claim, "more than a Stub's height", which the test doesn't assert. Asserting `later.y - interior.y` exceeds the copy's height would make it self-evident, but this isn't a gap.
- The origin-gap evenness tolerance went from `< 0.01` to `< 1` px. **Accepted.** The Then says only "the origin gap closes". A gap left open is about a card's height, so 1 px still tells the two apart, and the Then states no sub-pixel precision. (See the free-from-above caveat under DRAG-4.40: it's independent of this tolerance.)

#### Held-off cases

None in the brief.

#### Proposed mappings

None.

#### Cost verdicts

**`B13 * follows the cursor to *`, all 12 variants: Simplify.**
- Signals:
  - It waits out three clocks in a row in the foreign-stub variants: `popDelayMs` 1000, then `cardZoomDwellMs` 1600, then `cardPopInDelayMs` 350. That is likely more than 4 s on one worker.
  - The setup is complicated: a re-aim loop of up to 3 passes after the pop, plus a `leanAtGhost` fallback.
  - The gap-evenness expectation is precise.
  - The zoom leg is repeated across the three destinations, which differ only in the last leg and the outcome.
- What buys no clause:
  - The diagnostic attachments `B13-entry-preparation`, `B13-named-relation`, `B13-held-copy-geometry` and `B13-stationary-named-history`.
  - The screenshot `B13-held-P-before-wrong-cue.png`.
  - The `frames`/`observe` bookkeeping inside the aim loop.
  - Dropping these loses nothing. Keep the per-frame history assertion itself in the foreign-stub/above/first variant: it buys DRAG-4.19's and DRAG-5.20's "for the full hold".
- Keep the destination × origin matrix. First, middle and deep are placements the Then names, and so is the Stub origin.
- Possible further cut, Nathan to decide after the case gap above: if the Stub sentence doesn't carry "from above or from below", the three `B13 foreign-stub from below …` variants are an unnamed variant. Cutting them would save about three ~3-clock runs. No clause would be left unproved: free-from-below still proves the origin gap closing.
- Option, not recommended now: "one gesture, and the matrix inside" would move the placements to client/src/components/workflow/descendantsProjection.test.ts and dragRequest.test.ts. Those files mention DRAG-4.40, but any mapping needs Nathan's approval. More to the point, "each release lands exactly where the ghost showed" and "the rows shuffle" are surface claims an internal test can't prove whole.

#### Deferred

None.

Minor, not a verdict: `tests/helpers/overflowTree.ts::placementShown` has a header describing a read of "the hierarchy modal". B13 applies it to the Card's section (`itemRow(P)`). It reads painted indents and order either way, so the observation is sound, but the header undersells where it's used.

Files read: docs/test-plans/board-drag-interaction/drag-4-attach-and-stub-placement.md, docs/test-plans/board-drag-interaction/drag-5-detach-and-overflow.md, docs/wiki/board-drag-interaction/README.md (§6, §6.1, §7, §7.1, §8), tests/ui/drag-descendants-placement.spec.ts, tests/helpers/boardDragSurface.ts, tests/helpers/dragGesture.ts, tests/helpers/overflowTree.ts, and the diff at C:/Users/natha/AppData/Local/Temp/claude/743ba354fb238307/53bf71d6-3192-4b48-b40b-8229f2a40519/scratchpad/s4-b13-tests.diff. No app source was read.

**Disposition (QA Engineer):**
- **Taken, by Nathan's ruling (2026-12-20):**
  - the test gap on DRAG-4.40's Given;
  - the free-from-above origin-gap caveat;
  - the optional distance assertion beside `expectUnderPointer`;
  - the cost verdict's diagnostic cleanup;
  - the minor note on `placementShown`'s header.
  All are made (Results, "Triage, B13's spec").
- **The DRAG-4.40 case gap:** Nathan is taking it to the Test Planner. Until it's answered, the three foreign-stub-from-below variants stay.
- **The note for the Reconciler:** no action, by Nathan's ruling. He skipped the loop himself during the story, so it wouldn't hold up development.
- **The "one gesture, and the matrix inside" option:** not taken, as the reviewer recommends.

### Code Reviewer, Story 4 Triage, B13's test change, on tree `3bb50e4c13e77b9c906a32d198fa9caa38305811` against HEAD `4dfa42fb`

Review of tree 3bb50e4c13e77b9c906a32d198fa9caa38305811 against HEAD 4dfa42fb. The brief carried no reasons.

**Fix:** none.

**Consider (1):** `tests/helpers/boardDragSurface.ts:217`, `expectUnderPointer`. The rule is `tests/AGENTS.md`, "Never hand-roll … a read or a gesture that a helper already does", and the thing to search is each helper's module header in its area.
- `tests/helpers/overflowTree.ts:175` already has `expectInside(locator, point)`: "The point is inside the box `locator` draws."
- The new helper asserts the same relation, with two differences. It reads the painted box (`dragBoxOf`) where `expectInside` reads the layout-space box (`boxOf`), which subtracts transforms. And it polls where `expectInside` asserts once.
- Both differences are needed for a carried copy, which sits under a transform and settles over frames. So the new helper is justified, but its header doesn't say why `expectInside` won't do. The next reader will either merge the two or wonder why there are two.
- Fix, if you take it: add a clause to the header, such as "Painted box, polled, unlike `overflowTree.ts::expectInside`, which reads layout space." Alternatively, give `expectInside` a painted, polling mode.
- Nathan can decide.

**Checked and clean:**
- **`expectUnderPointer` header:** the claim that a context may hold the copy back sideways is borne out by wiki board-drag-interaction §2, which exists and says so ("held back only sideways"). The pointer is in `wiki <page> §N` format and serves as a guard at code that would otherwise look wrong. The claim that the helper counts no pixels of movement matches the code, which only tests containment.
- **`placementShown` header and error text:** the rewritten text matches the body. The scope is the modal or the Card's section, and the callers pass the Card row, the modal or a list. "Which the board never draws" fits both. The thrown message "no row in its scope" is accurate. Nothing else in `overflowTree.ts` still says "modal" about this function.
- **B13 spec:**
  - The new comment "The ghost starts as P's last child, after S2, at the first level" matches `awaitProjection(page, '4:0:true')`: gap 4 is S1, S1a, S1a1 and S2 (the `data-drag-projection` format is gap:depth:valid), and depth 0 is the first level.
  - The comment on the two-point check matches its assertion: `later.y - interior.y` must exceed the copy's height.
  - The comment on the first Card's space above (line 555) matches the half-height bound on `plainCard.height / 2`. For the free-Card `above` variants, X is seeded ahead of P, so "X's slot may have been the column's first" holds.
  - The title still fits: the test now checks that the copy follows the cursor at two points and at the destination, and it names no removed behavior. The case-ID prefix is intact.
  - Removing `test.skip` and `testInfo` left no stale comment or dangling reference. `dragBoxOf`, `dropLineOn`, `paintedCardOrder`, `history` and `writes` are all still used. `expectFollowing` remains exported and used by other specs, so dropping it from this spec's imports is right.
- **Provenance:** none in the added comments, and no `.claude/` or `AGENTS.md` names.
- **Readability and stale references:** nothing the diff adds nests three conditionals deep or repeats an inline type. A search for `expectFollowing`, `placementShown`, and the removed "B13-…" attachment names found no comment or doc, outside the story plan, left describing the old behavior. `docs/planning/epic-4-stories/story-4-stub-checkboxes.md` line 300 still describes the B13 failure through `expectFollowing`. That plan is not mine to edit, and it is stale only if the QA Engineer closes that note out.

Tree reviewed: 3bb50e4c13e77b9c906a32d198fa9caa38305811

**Disposition (QA Engineer):**
- **The Consider** (`expectUnderPointer`'s header): taken. The header now says why `overflowTree.ts::expectInside` won't do: the helper reads the painted box and polls, where `expectInside` reads layout space once.
- **Phase 4's Results line on `expectFollowing`:** no change. It records that phase's run. The Triage entry in Results says what replaced the check.

### Code Reviewer, Story 4 Triage, B13, confirming pass, on trees `3bb50e4c13e77b9c906a32d198fa9caa38305811` to `d357d330132a33d89a386138ca285db177efe346`

Confirming pass on tree d357d330132a33d89a386138ca285db177efe346, against 3bb50e4c13e77b9c906a32d198fa9caa38305811. No findings.

The earlier Consider is resolved. The added sentence in the `expectUnderPointer` header (`tests/helpers/boardDragSurface.ts`, around lines 9-13) now says why `overflowTree.ts::expectInside` won't do. I checked each claim against the code:
- "reads the painted box": `dragBoxOf` calls `paintedBoxOf(locator, { layoutSize: true })`. That is a painted-box read.
- "polls": the helper wraps its read in `expect.poll`, so it re-reads until the check passes.
- "reads layout space once": `expectInside` (`overflowTree.ts`, line 175) calls `boxOf` once and asserts directly. Its own header says "in layout space (`boxOf`)". `boxOf` in `dragGesture.ts` subtracts ancestor transforms, which is layout space.
- "the copy sits under a transform and settles over frames": this matches the drag overlay, which a transform positions. A layout-space read would miss that transform, which is the reason the sentence gives.

The rest of the header still matches the code: it counts no pixels of movement, and its distance-to-box check is `<= 0` for a point inside the box. The sentence adds no provenance and makes no other claim. The two trees differ only by that sentence, so the fix introduced nothing new.

**Disposition (QA Engineer):** nothing to do.

### Test Reviewer, Story 4 Triage, B13, confirming pass, on tree `3bb50e4c13e77b9c906a32d198fa9caa38305811` against HEAD `4dfa42fb`

Test Reviewer, confirming pass on tree 3bb50e4c13e77b9c906a32d198fa9caa38305811, against HEAD 4dfa42fb

Scope: the B13 loop in tests/ui/drag-descendants-placement.spec.ts (lines 387-598), 12 variants titled `DRAG-4.40[, DRAG-5.20]: B13 <free|foreign-stub> from <above|below> follows the cursor to <first|middle|deep>`. The foreign-stub/above/first variant also carries DRAG-4.19. Before judging, I compared the v2 diff with the diff from my first pass. Nothing changed beyond the five items listed below. The brief listed what Nathan took and gave no reasons for any change.

#### Verdicts on the items taken

**DRAG-4.40, test gap on the Given "its ghost starting as P's last child": resolved.** Every B13 variant now runs `awaitProjection(page, '4:0:true')` straight after the overlay-form check and before the cursor moves to S1. By the helper's header (tests/helpers/dragGesture.ts::awaitProjection), the gap counts P's hierarchy rows without the dragged subtree. Here those rows are S1, S1a, S1a1 and S2, so gap 4 is after S2, and depth 0 is P's own children's level. That makes X P's last child, which is the Given. This is the first of the two forms I suggested. A reported state is enough for a Given, which is a starting state and not a Then clause. It also firms up the Then clause "the ghost neither stays in the starting last gap": that start is now asserted, not assumed.

**Free-from-above origin-gap caveat on "the origin gap closes": resolved.** A new poll checks that the space from the region's top to the first Card's top (`originOrder[0]`, which is P in the free variants) is under half of R's painted height. If X's slot above P were still open, that space would gain about a whole plain Card's height. So the check now sees the space the between-Card gaps couldn't. The 36 green runs show the closed baseline is below the threshold. In `B13 free from above follows the cursor to first|middle|deep`, the clause is now proved directly. The free-from-below and foreign-stub variants still prove it as before. The new check does no harm there.

**Optional distance assertion beside `expectUnderPointer`: resolved.** `expect(later.y - interior.y).toBeGreaterThan((await dragBoxOf(dragOverlay(page))).height)` now runs between the two `expectUnderPointer` calls. It is measured from the copy's layout box at the first point. So "a copy under the pointer at both points moved with it" is now asserted, not just claimed in a comment. The clause "the carried Stub follows it within P's whole box" is proved by every variant: `expectUnderPointer` at S1's and S2's centres, the distance assertion between them, and `expectWithin(dragOverlay, itemRow(P))` at the final aim. The helper's header cites wiki board-drag-interaction §2 for the copy held back sideways. §2 says it is "held back only sideways", so the citation is accurate.

**Cost verdict, diagnostic cleanup: resolved.** The `frames`/`observe` bookkeeping, the four attachments (`B13-entry-preparation`, `B13-named-relation`, `B13-held-copy-geometry`, `B13-stationary-named-history`), the screenshot `B13-held-P-before-wrong-cue.png`, the `capturedCue`/`heldOrigin` state and the unused `testInfo` parameter are all gone. The per-frame history assertion stays, as the verdict asked: every held frame names P with side before, and the last frame is P's Descendants. It still proves DRAG-4.19's and DRAG-5.20's "for the full hold" in `DRAG-4.19, DRAG-4.40, DRAG-5.20: B13 foreign-stub from above follows the cursor to first`. The re-aim loop and the `leanAtGhost` fallback stay. They are setup, not diagnostics, and the verdict didn't ask for them to go.

**Minor note on `placementShown`'s header (tests/helpers/overflowTree.ts): resolved.** The header now names `scope` as "the hierarchy modal or a Card's Stubs section", and the thrown message says "in its scope". The read itself is unchanged.

**Not judged, as the brief directs:** the DRAG-4.40 case question, which Nathan is taking to the Test Planner. The three `B13 foreign-stub from below …` variants stay until it's answered. The Reconciler note: Nathan ruled that it needs no action.

#### Regressions

None. Since my first pass, the changes only add assertions (the starting projection, the distance check, the top-of-region check) and remove diagnostics. No assertion I judged was removed or weakened. Every clause I judged proved on tree dc13e8efd00532a56e8856d7b9294776d91d5535 is still proved by the same tests: all DRAG-4.40 clauses, the DRAG-5.20 clauses B13 carries, and DRAG-4.19's side-before clause. The extra hover through S2's centre runs before the final aim in every variant. It only strengthens "nor stays at the first row as the cursor moves to later rows". `placementShown`, `paintedItemIds`, the write and the saved state are still read after the final aim, as before.

Files read: docs/test-plans/board-drag-interaction/drag-4-attach-and-stub-placement.md (DRAG-4.40), docs/wiki/board-drag-interaction/README.md (§2, for the helper's citation), tests/ui/drag-descendants-placement.spec.ts (lines 380-598), tests/helpers/dragGesture.ts, tests/helpers/boardDragSurface.ts, tests/helpers/boardLocators.ts, and the diffs at C:/Users/natha/AppData/Local/Temp/claude/743ba354fb238307/53bf71d6-3192-4b48-b40b-8229f2a40519/scratchpad/s4-b13-tests-v2.diff and C:/Users/natha/AppData/Local/Temp/claude/743ba354fb238307/53bf71d6-3192-4b48-b40b-8229f2a40519/scratchpad/s4-b13-tests.diff. I read no app source.

**Disposition (QA Engineer):** nothing to do. Every item taken is resolved, with no regression. The only change after `3bb50e4c` is a comment in `expectUnderPointer`'s header, which touches no assertion.

### Test Reviewer, Story 4 Phase 6, first pass (dissect), on tree `d56c7ed4408e1175fa39156014d7c042138f8c97` against HEAD `7c3f7e51`

Tree d56c7ed4408e1175fa39156014d7c042138f8c97. First pass, dissection. Story 4, Stub checkboxes, Phase 6.

All 22 tests prove their cases. No test gap, case gap or rule gap is open. Nine tests carry notes, each with a small fix the QA Engineer may take or leave. Most notes concern a check that samples too narrowly or a missing Given assertion. One cost verdict is proposed: Simplify, for the three DRAG-3.45 carry tests.

**The brief carried reasons.** Corrections 1, 3, 4 and 5 each give a "Why", and the DRAG-7.38 point argues how the reload is reached. I judged each correction from its before-and-after and the Then alone. None of the verdicts below rests on the reasons given.

#### Verdicts

##### tests/ui/stub-checkbox.spec.ts

**ATT-1.25**, "ATT-1.25: C set Done and back by its box draws C1 and C2 by it once each answer lands, with no reload". **Proves the case.**
- The Given is asserted through the API and the done look before the first click.
- After C's first answer (`checkAndAnswer`), C1 and C2 are drawn as done. After the second, C1 is plain and C2 is still done (`expectDoneLook`).
- `watchBoardLoads` records no board read across both writes and their answers.
- C1's and C2's whole stored rows equal the rows read before the writes. That covers status, `updatedAt` and activity, so a change one write made and the other undid would also show.

**ATT-13.1**, "ATT-13.1: every Stub row has a box, checked when it reads Done, and a Backlog row and an Active one are drawn the same". **Proves the case, with a note.**
- Every row in A's, K's and D's lists has exactly one checkbox.
- U, S2, K2, D1, D1a, D2 and D3 are checked with the done look. S, T, S1, S1a, K1 and K3 are unchecked with none (`expectChecks`).
- "A row that reads Backlog and one that reads Active are drawn the same" is asserted twice: K1 against K3, and K1 against S, by box state and the title's color, decoration and opacity (`drawnAs`).
- The `canChange` values it also asserts agree with wiki item-attachment §12.
- Note: the comment at line 240 says "T reads Active … as S does", but line 242 compares S1a with S1, which both read Active. The clause is still covered by the K1 pairs. The comment should name S1a and S1. That fix is gate-only.

**ATT-13.2**, "ATT-13.2: under Active A, a click checks S and T to done, and a second unchecks them to active". **Proves the case, with a note.**
- After S's first click, S's `status` and `effectiveStatus` are `done`, and its box is checked with the done look.
- After the second click, S's status is `active`, which is A's status as asserted in the Given. Its box is unchecked with no done look.
- T goes from `backlog` to `done`, then to `active`. The Given asserted T's `backlog`.
- Note on "No click changes another item's stored status" (line 273): it's checked once, after the fourth click, and by status alone. A change one click makes and a later click undoes would pass. Checking after each click, or comparing `updatedAt` as the ATT-13.5 test does, would close that.

**ATT-13.3**, "ATT-13.3: under Backlog K, unchecking K2 and K3 sets their own status to backlog, and K stays in Backlog". **Proves the case.**
- K2's click sets its status to `backlog`. Its box is unchecked with no done look, and `drawnAs` shows it drawn as K1 and K3 are.
- K3 goes from `active` to `done`, then to `backlog`.
- K stays in the Backlog column with stored status `backlog`.

**ATT-13.4**, "ATT-13.4: checking and unchecking T leaves it where it is, and no row on the board moves". **Proves the case.**
After each click:
- A's list reads S, S1, S1a, S2, T, U by painted order.
- T is checked with the done look after the first click, and unchecked after the second.
- T's `parentId`, `isAttached`, `position`, `positionScope` and `workphaseId` equal what was stored. The Given asserted `attached-siblings` and no workphase.
- Todo's Card order is unchanged.
- Every other row's layout box on the board is within 1 px of where it was.

**ATT-13.5**, "ATT-13.5: a check sets S’s completedAt and an uncheck clears it, each with an activity entry, and S’s descendants are untouched". **Proves the case.**
- The Given (`completedAt` null) is asserted before the click.
- After the check, `completedAt` falls between the click and the answer, within a 50 ms skew allowance. There is exactly one new entry, matching active then done.
- After the uncheck, `completedAt` is null, with exactly one more entry, matching done then active.
- S1's, S1a's and S2's `status`, `completedAt`, `updatedAt` and activity are as before.

**ATT-13.6**, "ATT-13.6: checking S checks S1, S1a and S2 so their boxes can’t be changed, until S is unchecked". **Proves the case.**
- After S's check, S1, S1a and S2 are checked with the done look.
- A real click on each box that can't be changed (`force`) sends no write (`settledWrites`), opens no Sheet, and leaves each checked. Their stored statuses are also unchanged.
- After S's uncheck, S1 and S1a are unchecked with no done look, S2 is still checked, and all three can be changed.
- S1's click then sets S1 to `done`.

**ATT-13.7**, "ATT-13.7: under Done D every box is checked and can’t be changed, until D is dropped Active in a workphase column". **Proves the case.**
- D1, D1a, D2 and D3 are checked.
- A click on each sends no write at all and opens no Sheet. D's and its Stubs' stored statuses are unchanged, and each box is still checked with the done look.
- D is dropped in In Progress's middle band and ends `active` with that workphase.
- D3 stays checked. D1, D1a and D2 are unchecked with no done look. All four can be changed.
- D2's click sets it to `done`.

**ATT-13.8**, "ATT-13.8: a press on S’s box starts no drag and a click opens no Sheet, where the rest of S’s row does both". **Proves the case, with notes.**
- While the press on S's box is held, past `pickUp`'s activation and a further 60/80 px, there is no drag machine and no carried copy.
- A click on the box opens no Sheet, and sets S to `done`.
- A press on the rest of S's row starts S's drag at A's Descendants layer, with a Stub-form copy holding S's box.
- A click on the rest of the row opens S's Sheet and not A's.
- Note on the When, line 492: the row press moves to `start + 60/80`, where `start` is the box's pickup point, not the row's. So it doesn't move "the same distance". If the box sits left of the title, the row's travel is shorter, and the contrast still holds. Taking the row's own `pickUp` point and offsetting from it would make the When literal.
- Note on "no row moves", lines 476–477: this is read as painted order and Todo's Card order. A row shifting without reordering would pass. The ATT-13.4 test's `boardBoxes` and `expectSameBoxes` would pin it.

##### tests/ui/stub-checkbox-writes.spec.ts

**DRAG-6.35**, "DRAG-6.35: a click on S’s box is drawn from the click, before the request reaches the server, and S keeps its place". **Proves the case, with a note.**
- The Given is asserted.
- With the request held short of the server (`holdNextDeferredWrite`), and the server still holding S as `active`:
  - S is checked with the done look;
  - S1 is checked, can't be changed, and has the done look;
  - A's list reads S, S1, T;
  - S carries `data-pending`.
- After the answer, the pending mark clears, and the boxes, looks and order are the same.
- Note: the Then says "before the request leaves the client". The test reads that as "before the request reaches the server". That shows the preview doesn't wait on the server or its answer. It can't tell a preview drawn just before the send from one drawn just after, and no surface read can. DRAG-6.1 uses the same words and pins the literal moment in `client/src/components/workflow/itemWriteReconciliation.test.ts`. If Nathan wants it literal here, that is the layer to do it in.

**DRAG-6.36**, "DRAG-6.36: a second click before the answer sends a second write, and with the answers in the order sent S ends unchecked". **Proves the case.**
- Two writes are sent in order, `{status: done}` then `{status: active}`. Each was saved before the next click.
- S is unchecked and plain from the second click.
- A recorder runs from before write 2's answer is released until after S's pending mark clears. It finds S's row, and no frame shows S checked or done.
- S ends plain, with stored status `active`, and only two writes were sent.

**DRAG-6.36**, "DRAG-6.36: a second click before the answer sends a second write, and with the answers write 2’s first S ends unchecked". **Proves the case, with a note.**
- Every clause is asserted as in the other variant. Here the recorder runs while write 1's late answer is applied, which is the clause's main risk.
- Note, lines 142–145: the recorder starts only after write 2's answer has reached the page. The frames between that answer and the first sample aren't watched, and the Then says "from write 2's answer on". Starting the recorder before `answer(early)` in this variant closes that window.
- The `recordRowFrames` change to count frames that found the row is sound here: `seen > 0` checks only that the selector matched.

**DRAG-6.37**, "DRAG-6.37: a refused check with no drag running resyncs the board silently, and keeps nothing from the preview". **Proves the case.**
- The board read is awaited after the refusal lands.
- S is unchecked and plain, and S1 is unchecked, can be changed, and is plain. S's stored status is `active`.
- No banner and no flashing row are present. `recordStopCue`, installed before the page loaded, shows none was ever added.

**DRAG-6.38**, "DRAG-6.38: a refused check that lands during an item drag stops it, with the failed write’s banner". **Proves the case, with a note.**
- The drag is over, with no machine, copy or ghost, both over "Loading board…" and on the reloaded board.
- The banner reads `WRITE_FAILED_SENTENCE` at both moments and was added once.
- X is in In Progress on screen and on the server.
- X is the only row with `data-stop-flash`.
- The only write is S's check, before and after the pointer is let go.
- Note, lines 235–240: the Given "the user starts dragging X" is never asserted before the refusal lands. The banner and X's flash show afterward that the drag was live, but only through the app's own rule. An `awaitDragContext` or a `dragMachine` count of 1 inside `pickUpX` would assert it first. The column variant already does this.

**DRAG-6.38**, "DRAG-6.38: a refused check that lands during a column drag stops it, with the failed write’s banner". **Proves the case.**
- The Given is asserted: Review is painted at slot 1 before the refusal lands.
- The drag ends at once, and the column order equals the order before.
- No reorder is sent, before or after the pointer is let go.
- The same banner shows, over the load and after it.
- No row flashes, and none was ever flashed.

##### tests/ui/drag-7-modal-checkbox.spec.ts

**DRAG-7.37**, "DRAG-7.37: the modal’s rows carry each Stub’s box, and a click on one leaves the modal as it is". **Proves the case.**
- The Given is asserted through the API, and the modal is opened by a click.
- The modal holds 8 checkboxes, one per row. R, R1, R1a and R2 are checked, R1, R1a and R2 can't be changed, and A, Q, T and B are unchecked.
- R's overflow row in P's section has no box.
- B's click sets its stored status to `done`. B is checked with the done look in the modal, and checked with the done look in P's section.
- No Sheet opens, the modal's box equals its earlier one, and `modalState` is unchanged.
- R1's click sends no write and opens no Sheet, and the modal is as it was.
- While a press on T's box is held past 100 px, there is no drag machine and no copy.
- The draft fix (B's section row asserted "checked" only) matches the Then. "Can't be changed" would have contradicted §12, since P is Active.

**DRAG-7.38**, "DRAG-7.38: with the modal open, the modal closes once a reload draws P as a Stub of Z". **Proves the case, with a note.**
- After the reload, P is drawn as a Stub row in Z's Card, P's Card is gone, and the modal is gone.
- The only write is the refused check, so closing wrote nothing. P is stored attached to Z.
- On the brief's point: the Then names no cause for the reload, and wiki board-drag-interaction §9 holds its reload rules "whatever caused the reload". A refused check's resync is a board reload, so the Given and When hold.
- Note, lines 156–159: the test can't tell a close caused by P's being drawn as a Stub from a close the refused check's resync might cause on its own. No test here shows a refused check in the modal leaving the modal open. That would be a variant of DRAG-7.23, not a gap in this case. The QA Engineer may put it in Triage.

**DRAG-7.38**, "DRAG-7.38: with R1’s Sheet open above the modal, the modal closes once a reload draws P as a Stub of Z". **Proves the case.**
- The Given is asserted: R1's Sheet heading is visible with the modal still open when the reload lands.
- After the reload, P is a Stub in Z's Card. The modal is gone while R1's Sheet is still open.
- The Sheet closes by its button, and the board shows no modal.
- Closing wrote nothing.
- The note on the other variant applies here too.

##### tests/ui/stub-done-look.spec.ts

**DRAG-3.45**, "DRAG-3.45: S, own status active, carried out of Done Card P's section, through the Done list and Board into Active Card A's section, has both copies draw a checked box that can't be changed in P's section, no box as shortCards in the Done list, and an unchecked box that can be changed in A's section". **Proves the case.**
- At pickup, both copies are Stub rows in P's section, checked and can't be changed.
- In the Done list, both are shortCards with no box.
- After the zoom into A, both are Stub rows, unchecked and can be changed.
- The ghost's box and the copy's box are each asserted against the same expected value, so they are drawn alike.

**DRAG-3.45**, "DRAG-3.45: T, own status done, … and a checked box that can be changed in A's section". **Proves the case.**
- After the zoom into A, both copies are checked and can be changed.
- It also asserts the copies in P's section and in the Done list, which agrees with the first leg.

**DRAG-3.45**, "DRAG-3.45: V, own status active, carried out of Active Card A's section into Done Card P's, …". **Proves the case.**
- In A's section, both copies are unchecked and can be changed.
- From the zoom into P, both are checked and can't be changed.

**DRAG-3.45**, "DRAG-3.45: V's box clicked, and V picked up and carried within A's section before that write's answer lands, …". **Proves the case.**
- The Given is asserted: V carries `data-pending` with its answer held.
- At pickup, and again after a move along V's row with the drag still in A's section, both copies are Stub rows with the done look and checked boxes.

**DRAG-3.46**, "DRAG-3.46: F released on the Done column and, before that answer lands, picked up again and zoomed into Active Card A’s section, …". **Proves the case, with a note.**
- The Given is asserted.
- The drop writes `{status: done}`, and F is pending in the Done list.
- After the re-drag's zoom into A, both copies are Stub rows with the done look.
- F is drawn as done in A's section after the release, after the stale drop answer, and after the re-drag's answer.
- A frame recorder runs from just before the release: every frame that found F's row in A's section drew it as done.
- On the server, F is attached to A with status `done`.
- Note, `stub-done-look.spec.ts` line 590 and `boardDragSurface.ts` line 328: frames where F's row isn't in A's section aren't counted, so a transient redraw of F elsewhere passes. One example is the stale drop answer briefly putting F back in the Done list. The snapshots on either side would catch such a state only if it lasted. Having `recordRowFrames` also count every frame, and asserting `seen` equals that count from the release on, would pin "as an attached Stub of A, from the release".
- The `seen` change itself makes this check stricter than before, not weaker.

#### Corrections after a red run
1. **ATT-13.8, release point moved below A's Card, and a no-Sheet check added. Accepted.** The Then's press clause ends at "while the press is held". The release point is open, and the added check doesn't contradict anything.
2. **DRAG-7.38 (both variants) and DRAG-7.37, a project name per variant and `beforeEach(resetAndSeedDb)`. Accepted.** This is setup only, and no assertion changed.
3. **DRAG-7.38 with R1's Sheet open, B's box clicked before the Sheet opens. Accepted.** The Given holds when the reload lands, and the test asserts it: the Sheet heading is visible with the modal open.
4. **DRAG-7.37, the press on T's box now let go where it moved. Accepted.** The last clause is asserted before the release, and the release is outside the Then.
5. **DRAG-3.46, the re-drag rests on Todo's middle band (`settleOnBandOf`) before the zoom. Accepted.** This changes the gesture's aim. `zoomInto` still waits for A's Descendants layer, and no assertion changed.

#### Held-off cases
None in the brief.

#### Proposed mappings
None. No test here covers a case whose ID it doesn't carry.

#### Cost verdicts
- **DRAG-3.45, the S, T and V carry tests (all three titles above): Simplify.**
  - Signals: each waits out more than two clocks in a row (pop-out, pop-out, pop-in, then the zoom's dwell and cue). Each repeats the exact gesture of a settled DRAG-3.44 test (`stub-done-look.spec.ts` lines 344–387), and they differ only in what is read at each stop.
  - The three questions: every wait buys a clause, so the gesture is needed. A cheaper layer wouldn't show the copies' boxes. The precision is the Then's.
  - So the cost is the duplicate run. Simpler form: read `expectCopyBoxes` at DRAG-3.44's stops, so one run carries both IDs, and drop these three. Every DRAG-3.45 clause stays proved.
  - The trade: the DRAG-3.44 tests would change by the table's last row and be dissected again. Nathan decides, with the QA Engineer's recommendation. If he keeps them, these tests prove the case as they stand.
- **DRAG-3.46: Keep.** It waits out several clocks and had one correction to its aim. Each step buys a clause: the drop on Done, the re-drag before the answer, and the zoom into A. A pending preview feeding a drag's copies is only seen whole at the surface.
- **DRAG-6.36, DRAG-6.38 and DRAG-7.38 variants: Keep.** Each pair differs by what the Then itself names (the answer order, the drag kind, the Given). Neither DRAG-6 pair waits on a clock: the answers they race are held.

#### Deferred
None.

Files judged:
- c:\Users\natha\Dev\KanbanApp\tests\ui\stub-checkbox.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\stub-checkbox-writes.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-7-modal-checkbox.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragSurface.ts
- c:\Users\natha\Dev\KanbanApp\tests\helpers\boardLocators.ts

**Disposition (QA Engineer):**
- **The cost verdict, Simplify for the DRAG-3.45 carry tests:** taken, by Nathan's ruling (2026-12-20), "Merge into DRAG-3.44". DRAG-3.44's S, T and V tests now read both copies' boxes at each stop, and carry both IDs. The three separate DRAG-3.45 carry tests are gone, and the pending-`V` test stays.
- **Taken:**
  - ATT-13.1's comment now names the three pairs compared.
  - ATT-13.2 checks the other items' stored statuses after each click. They're compared by status, the case's word, and not by `updatedAt`.
  - ATT-13.8's row press offsets from its own pickup point. While the box press is held, every row's painted box is checked as unmoved.
  - DRAG-6.36's recorder starts just before write 2's answer is let through, in both orders.
  - DRAG-6.38's item drag is asserted live before the refusal lands.
  - DRAG-3.46's recorder counts every frame. From just before the release, every frame must find F's row in A's section, drawn as done.
- **DRAG-7.38's note:** in Triage, "DRAG-7.38's tests can't tell the modal's close from a close the refused check's resync might cause by itself". My lean there is a DRAG-7.23 variant.
- **DRAG-6.35's note:** no change. As the reviewer says, no surface read can tell a preview drawn just before the send from one drawn just after. DRAG-6.1 pins that moment in Vitest, and Nathan can ask for the same here.
  - **Ruled** (Nathan, 2026-12-20): no change.
- **The red-run corrections:** all five accepted. Nothing to do.

### Code Reviewer, Story 4 Phase 6, the new tests, on tree `d56c7ed4408e1175fa39156014d7c042138f8c97` against HEAD `7c3f7e51`

Review of the uncommitted test changes against HEAD 7c3f7e51 (tree d56c7ed4408e1175fa39156014d7c042138f8c97). The working tree is uncommitted, so it has no tree id.

I have no shell, so I couldn't run `git diff` or see the HEAD side of the three modified files. I read the current files whole and judged which code is new by subject (`stubBox`, `expectBox`, `checkAndAnswer`, `recordRowFrames`, the DRAG-3.45 tests). If a finding in a modified file turns out to be old code, drop it.

Your brief carried no reasons, so it was in form.

Paths are relative to `c:\Users\natha\Dev\KanbanApp\tests\`.

#### Fix

1. **`ui/stub-checkbox.spec.ts:478-479`, `code-comments.md` rule (a).** The comment cites the plan: `(Triage, "A press on a box let go elsewhere on its Card opens the Card's Sheet")`. Replace the pointer with the reason in the present tense. For example: "a press on the box that's let go inside A's Card ends in a click on the Card, which opens its Sheet." I couldn't tell whether `check:docs` catches this.

2. **`ui/stub-checkbox-writes.spec.ts:143-148`, comment-truth.** The comment says "From write 2's answer on, S is never drawn checked: a recorder samples it on every frame until the last answer has been applied." But the recorder starts after write 2's answer has landed in both orders:
   - "in the order sent": `recordRowFrames` runs at line 148, after `await answer(late)`, and late is write 2.
   - "write 2's first": it starts at line 145, after `await answer(early)`, and early is write 2.

   So in the sent order it samples nothing between the answers. In the other order it misses the frames of write 2's own answer. Start the recorder before write 2's answer is released, and keep it until after the last answer. Use `const sent = order === 'in the order sent'` instead of the three repeated ternaries. This also drops the `recorder!` non-null assertion.

3. **`ui/stub-checkbox-writes.spec.ts:190-212`, `tests/AGENTS.md` ("Never hand-roll… that a helper already does") and duplication.** `dragReviewTowardFirst`, `paintedColumnNames` and `columnNames` are copies of `ui/drag-forced-stop.spec.ts:656-681`. The copies lose that file's comments explaining the `.nth(1)` and why the painted order is read. Move the three into a shared helper such as `helpers/stopRun.ts`, and import them in both specs.

4. **`ui/stub-checkbox-writes.spec.ts:265-269` and `ui/drag-7-modal-checkbox.spec.ts:172-174`.** Both hand-roll what `boardDragSurface.ts::expectOneMove` already does (used in about 15 specs). The first maps URLs to strings. The second matches a regexp built per test. Use `expectOneMove(await settledWrites(page, writes), id, { status: 'done' })`.

5. **`ui/drag-7-modal-checkbox.spec.ts:150`.** `itemRow(modal, id).getByRole('button', { name: 'R1', exact: true })` is `boardLocators.ts::itemRowButton(modal, tree.r1.id, 'R1')`.

6. **`ui/drag-7-modal-checkbox.spec.ts:142-146`, `code-readability.md` (inline object argument).** The `holdNextWrite` call is spread one argument per line. Name the object in a `const`. Better, add a `refuseNextMove(page, id)` helper beside `boardDragSurface.ts::holdMoveOf`. `stub-checkbox-writes.spec.ts:172` writes the same `{ method: 'PATCH', url: '**/api/items/${id}/move', outcome: 'refuse' }`.

7. **Repeated inline shapes, `code-readability.md` ("a shape the diff writes twice").**
   - `{ checked: boolean; canChange: boolean }` is written inline in `helpers/boardDragSurface.ts::expectBox`, in `stub-checkbox.spec.ts::expectChecks` (line 131) and in `stub-checkbox-writes.spec.ts::expectRows` (line 66). `stub-done-look.spec.ts:390` names it `Box`. Export one named type from `boardDragSurface.ts` (for example `BoxState`) and reuse it.
   - `{ id: string; content: string }[]` is written 3 times at `stub-checkbox.spec.ts:349, 362, 371`. Name it.

8. **`ui/stub-checkbox.spec.ts:87-93`.** The `name` parameter of `openCheckboxBoard` is never used. Every caller also passes `() => projectSidebar.openBoard(name)` as `open`, so the callback buys nothing. Take `projectSidebar` and `name` and call `openBoard` inside, or drop `name`.

9. **`ui/stub-checkbox.spec.ts:240`, comment-truth.** The comment says "T reads Active, its own Backlog under Active A, as S does: each pair alike." The code compares S1a with S1 (line 242) and K1 with S (line 243). It never compares T, and the K1/S pair isn't described. Make the comment name the three pairs that are asserted.

10. **`ui/stub-checkbox.spec.ts:152-155`, `dragGesture.ts::boxOf` vs `paintedBoxOf`.** `boardBoxes` is documented as "for telling that no row moved", but `boxOf` returns layout space with every transform subtracted. The `paintedBoxOf` doc says it's the one for "asserting where something is drawn". A row shifted by a transform would pass. Use `paintedBoxOf`. `drag-7-modal-checkbox.spec.ts:88, 101, 110` has the same issue with the modal's placement. Only if the modal carries a transform: it may be centered by `translate`, which `boxOf` would subtract.

11. **Negative checks that can pass before the effect lands.**
    - `stub-checkbox.spec.ts:400-401` and `:435-436` run `await sheetClosed(page)` right after a forced click and before `settledWrites`.
    - `:482-483` does the same right after `page.mouse.up()`.

    A Sheet opening a frame late would pass. `drag-7-modal-checkbox.spec.ts:105-108` has the right order: click, `settledWrites`, then the Sheet check. Do the same in these three places. At 482, use `release(page)`, which already waits for the post-drag click guard, in place of `page.mouse.up()`.

#### Consider

12. **Helpers duplicated across the new specs.**
    - `sheetHeading` is now in three files: `stub-checkbox.spec.ts:167`, `drag-7-modal-checkbox.spec.ts:29`, and the existing `drag-7-modal-sheet.spec.ts:35`.
    - The `translate-x-full` closed check is also inline in several specs.
    - `boxOfStub` (`stub-checkbox.spec.ts:123`) and `sBox` (`stub-checkbox-writes.spec.ts:78`) are the same function with the same comment. `stub-done-look.spec.ts:401, 464, 471` inline it.
    - Move `sheetHeading`, a `sheetClosed` and a `stubBoxOf(page, item)` into `boardLocators.ts` next to `itemPanel` and `stubBox`.

13. **`PLAIN`, `CHECKED` and `LOCKED`.**
    - Defined in `stub-done-look.spec.ts:391-393` and again in `stub-checkbox-writes.spec.ts:57-59`.
    - `stub-checkbox.spec.ts` builds its own `checked`, `unchecked`, `underDone`, `locked` and `free` locals.
    - Export one set from `boardDragSurface.ts` next to `expectBox`.

14. **The "press moves past the drag threshold and starts none" gesture** is written twice. It is `pickUp`, `hoverTo(+60, +80)`, then `dragMachine` and `dragOverlay` at count 0.
    - Locations: `stub-checkbox.spec.ts:472-476` and `drag-7-modal-checkbox.spec.ts:114-118`.
    - Make it one helper, which also gives the 60/80 offsets a name.

15. **`ui/stub-checkbox.spec.ts:491-492`.** The second press returns its own start, but the `hoverTo` target reuses the first press's `start` (the box's centre), not the new one. The comment calls it "the same press". Use the new return value, `rowStart.x + 60` and `rowStart.y + 80`.

16. **`ui/stub-checkbox.spec.ts:353`.** The comment says the clocks "can differ by a millisecond", but `SKEW_MS` is 50.

17. **`ui/stub-checkbox.spec.ts:94 and 310`.** The same 16-item list is written twice. Return `all` from `seedCheckboxBoard`.

18. **`ui/drag-7-modal-checkbox.spec.ts:136`.** `tree as CheckedTree` casts a tree from `seedGivenTree`, and `CheckedTree` is that same type. The cast is redundant and the name misleads. Type `openModal`'s parameter by what it reads (`{ r: SeededItem }`).

19. **`ui/drag-7-modal-checkbox.spec.ts:98`.** `cardP.getByText('B', { exact: true }).locator('xpath=..')` walks up to the static row's parent, which has no `data-item-id`. It couples the test to the markup depth and has no comment saying why. Add a one-line comment, or a helper for static rows.

20. **Holds not disposed on failure.** Most hold-and-dispose pairs sit at the end, outside `try`/`finally`: `stub-checkbox-writes.spec.ts:110, 156-157, 187`, and `drag-7-modal-checkbox.spec.ts:176`. The new V test in `stub-done-look.spec.ts:469-487` does use `try`/`finally`. The page closes with the test, so the cost is small, but a failed assertion leaves the held handler waiting.
    - `read` from `landStop` at `stub-checkbox-writes.spec.ts:235` is never disposed. `drag-forced-stop.spec.ts:694` doesn't dispose it either, so this follows precedent.
    - `answer` (137-141) repeats `boardDragSurface.ts::answerHeldMove`, which also disposes. `typeof first` should be `WriteHold`.

21. **`ui/stub-checkbox-writes.spec.ts:27-30`, header.** "Each holds or refuses the click's answer" isn't true of DRAG-6.35. That test holds the request before the server sees it (`holdNextDeferredWrite`). Say "holds or refuses the click's write".

Helper comments in `helpers/boardDragSurface.ts` (`expectBox`, `checkAndAnswer`, `recordRowFrames`, `RowFrames`) and `helpers/boardLocators.ts::stubBox` match their code. In `recordRowFrames`, the selector, the 10-frame wait in `stop`, and the checked and done counts all match the comment.

Tree reviewed: HEAD d56c7ed4408e1175fa39156014d7c042138f8c97, plus the uncommitted working tree.

**Disposition (QA Engineer):**
- **Fix 1–11:** all taken.
  - The refusal hold is `boardDragSurface.ts::refuseMoveOf`.
  - The box states are `BoxState`, `PLAIN_BOX`, `CHECKED_BOX` and `LOCKED_BOX`, beside `expectBox`.
  - The column drag and its two reads are in `stopRun.ts`, and `drag-forced-stop.spec.ts` imports them.
  - The modal's placement is read by `paintedBoxOf`.
- **Consider 12–19 and 21:** all taken.
  - `stubBoxOf` and `sheetHeading` are in `boardLocators.ts`, and `drag-7-modal-sheet.spec.ts` uses the shared `sheetHeading`.
  - The Sheet-closed check is `boardDragSurface.ts::expectSheetClosed`, since `boardLocators.ts` holds locators only. The other specs' inline `translate-x-full` checks are outside this change, so they're left alone.
  - The press that starts no drag is `boardDragSurface.ts::expectPressStartsNoDrag`, with the offset named `PAST_ACTIVATION`.
- **Consider 20:** in part.
  - Taken: DRAG-6.36 lets its answers through with `answerHeldMove`, which disposes each hold.
  - Not taken: the `try`/`finally` around the other holds, and disposing `landStop`'s read. The page closes with the test, and both follow the suite's precedent.

### `/code-review` at medium, the shared helpers `tests/helpers/boardDragSurface.ts` and `tests/helpers/boardLocators.ts`, on tree `d56c7ed4408e1175fa39156014d7c042138f8c97`

Six findings, all nits. Each finding's summary, word for word:
1. `boardDragSurface.ts:323`: "If an item's row holds other Stub rows, `recordRowFrames` can count a child's box or done mark as the item's own. The in-page sampler runs `row.querySelector('input[type=\"checkbox\"]')` and `row.querySelector('[data-done]')`, which return the first match anywhere under the row. Called on a Card's id, or with `withinId` pointing at a wrapper that holds several rows, the first checkbox found can belong to a child. Fix: match the row's own box by its accessible name (`input[aria-label=\"Done: <title>\"]`), as `stubBox` does, or limit the match to the row's own content."
2. `boardDragSurface.ts:321`: "A second `recordRowFrames` call in the same page leaves the first sampler running forever, and the first recorder's `stop` returns the second one's counts. Each call replaces `window.__rowFrames` with a new log, but the old `sample` loop keeps its own log, whose `running` is never set to false, and both `stop` closures read whatever `window.__rowFrames` is at that moment. Fix: give each recorder its own key (or return a handle), and stop any earlier log before replacing it."
3. `boardDragSurface.ts:340`: "If the page reloads or navigates between start and `stop`, `stop` crashes with an unclear TypeError. It reads `window.__rowFrames` without checking it, and after a navigation that property is undefined, so `log.running = false` throws. Fix: check for the log, and throw a clear error saying the recorder was lost to a navigation."
4. `boardDragSurface.ts:304`: "`checkAndAnswer`'s final pending check can pass without testing anything. It uses `expect(itemRow(page, id)).not.toHaveAttribute('data-pending')` with no check that the row exists. If the row isn't in the DOM (section collapsed, modal closed, wrong id), the negated assertion passes. Fix: assert `toHaveCount(1)` (or `toBeVisible`) on the row before the negated attribute check."
5. `boardDragSurface.ts:338`: "The window-log shape is written twice inline, once in each `page.evaluate`, as `{ __rowFrames: typeof log }` and `{ __rowFrames: RowFrames & { running: boolean } }`. Fix: name one type, such as `RowFramesLog = RowFrames & { running: boolean }`, and use it in both casts."
6. `boardLocators.ts:44`: "The `stubBox` comment says 'Every Stub-row render draws one', which isn't always true. `StubRows.tsx::StubCheckbox` returns null when `useStubCheck` gives nothing, for example outside the provider. So `stubBox` can resolve to no element even in a Stub-row render. Fix: say the box is drawn wherever the Stub's check is known, or name the case where it's missing."

**Disposition (QA Engineer):**
- **Taken: 2, 4, 5 and 6.**
  - Starting a recorder ends the one before it.
  - `checkAndAnswer` checks that the row is drawn once.
  - The log's type is named once, as `RowFramesLog`.
  - `stubBox`'s comment says every Stub-row render on the board.
- **Nit 1, taken as a comment.** The header now says `id`'s row holds no other item's row, which `expectDoneLook` checks for a Stub row. Every caller passes a Stub row.
- **Nit 3, not taken.** No test reloads the page while recording.

### Test Reviewer, Story 4 Phase 6, dissection of the merged DRAG-3.44 / DRAG-3.45 tests and confirming pass, on tree `efc9f5cf750f150cad2d460f50f8779a6692df9d` against HEAD `7c3f7e51`

The brief gave no reasons for any change. That Nathan took the earlier Simplify verdict is context, not an argument for a verdict.

One limit on A: my tools can't read git history, and the brief gave no before-and-after for DRAG-3.44's three tests. So I judged "no weaker" from three things: the current code, what `expectCopyBoxes` passes to `expectCopies`, and the plan's Results record of the earlier form (it called `expectCopies` at each stop).

#### A. Dissection: the merged DRAG-3.44 / DRAG-3.45 tests (tests/ui/stub-done-look.spec.ts)

##### Verdicts by test

**`DRAG-3.44, DRAG-3.45: S, own status active, carried out of Done Card P's section, …`: proves the case's clauses for S.**
- **DRAG-3.44, S picked up:** `expectCopyBoxes(…, itemRow(P), LOCKED_BOX)` runs `expectCopies(…, 'stub', true)`. Both copies are Stub rows, the ghost is in P's section and drawn once, and both are drawn as done.
- **DRAG-3.45, S picked up:** the same call then runs `expectBox` on the ghost's box and the carried copy's: both checked and disabled, so they can't be changed.
- **DRAG-3.44, popped out to the Done column (`popOutToDoneList`):** `expectCopyBoxes(…, column('Done'), null)` runs `expectCopies(…, 'short-card', false)`. The ghost is an article at shortCard height, the copy's form is `short-card`, and neither has a done look.
- **DRAG-3.45, the Done column:** neither copy has a box (`toHaveCount(0)` on each).
- **DRAG-3.44, out to Board, into Todo and zoomed into A:** this reaches the case's stop. `awaitDragContext(null)`, then `zoomInto(A, todoKey)`. `expectCopyBoxes(…, itemRow(A), PLAIN_BOX)` asserts Stub rows in A's section, neither drawn as done.
- **DRAG-3.45, the same stop:** both boxes unchecked and enabled.

**`DRAG-3.44, DRAG-3.45: T, own status done, …`: proves the case's clauses for T.**
- **DRAG-3.44 and DRAG-3.45, "T carried into A's section the same way":** `expectCopyBoxes(…, itemRow(A), CHECKED_BOX)`. Both copies are Stub rows drawn as done, with boxes checked and enabled.
- T's stops in P's section and in the Done list are variants the Then doesn't name, and they do no harm.

**`DRAG-3.44, DRAG-3.45: V, own status active, carried out of Active Card A's section into Done Card P's, …`: proves the case's clauses for V.**
- **DRAG-3.44 and DRAG-3.45, A's section:** `PLAIN_BOX` gives no done look on either copy, and both boxes are unchecked and enabled.
- **DRAG-3.44 and DRAG-3.45, from the zoom into P:** after `zoomInto(P, statusRegionKey('done'))`, `LOCKED_BOX` gives both copies drawn as done, with boxes checked and disabled.

**Both cases' "at every point the ghost and the carried copy are drawn alike":** proved at each stop the Then names, by all three tests. Each copy's done look and box are asserted to the same expected value, separately.

**Given (both cases):** `seedCarriedStubs` asserts it before any When:
- the saved rows: P Done with no workphase, A Active in Todo, and S, T and V attached to the right parents with own statuses active, done and active;
- the board: P in Done, A in Todo, S and T drawn as done, V plain.

**DRAG-3.44 is no weaker.** `expectCopyBoxes` derives the form from whether a box is expected, and the done flag from `box?.checked`. At every stop that gives exactly DRAG-3.44's expected values:

| Stop | Form | Drawn as done |
|---|---|---|
| P's section | stub | true |
| Done list | short-card | false |
| S in A's section | stub | false |
| T in A's section | stub | true |
| V in A's section | stub | false |
| V in P's section | stub | true |

Each stop still runs the full `expectCopies`: overlay form, ghost drawn once and in its scope, ghost form, ghost height, and both copies' done look. The box reads are only added.

**`popOutToDoneList`:** it's gesture only. It hovers the Done list's empty body, waits out `popDelayMs` for `statusRegionKey('done')`, then confirms the context. It sets up the stop, and asserts no clause by itself.

##### Verdicts by case

**DRAG-3.44: proves the case.**
- Every clause is asserted by the S, T and V tests, as above.

**DRAG-3.45: proves the case.**
- **First Given:** every clause is proved by the three merged tests, as above.
- **Second Given** (V's box clicked, then V carried within A's section before the answer): proved by the unchanged `DRAG-3.45: V's box clicked, and V picked up and carried within A's section before that write's answer lands, …`.
  - Its Given: the click, `held.arrived()`, and `data-pending` on V.
  - "From the pickup both copies draw a checked box, beside the done look": `expectCheckedCopies` straight after `pickUpStub`, and again after a move along V's row with the context still A's Descendants. It runs `expectCopies(…, 'stub', true)` and `toBeChecked` on the ghost's box and the carried copy's.
- The case's Automation line is still "—". That's the Reconciler's, at the close.

##### Corrections after a red run

None in the brief.

##### Held-off cases

None in the brief.

##### Proposed mappings

None. The three merged tests carry both IDs.

##### Cost verdicts

**The three merged tests: Keep.**
- The signal: S's and T's legs wait out four clocks in a row (pop to the Done list, pop to Board, pop into Todo, then the zoom's dwell and cue), and V's leg two pops and the zoom.
- Nathan has already ruled these stay full drag tests. The merge now proves DRAG-3.44 and DRAG-3.45 in three gestures where it took six.
- No simpler layer proves "both copies, as drawn, at the ghost's place" whole.

##### Deferred

None.

#### B. Confirming pass

1. **DRAG-3.46, `recordRowFrames` counts:** confirmed.
   - `frames > 0`, `seen === frames` and `done === frames` say that every sampled frame found F's row inside A's row and drew it as done. That runs from just before the release until both answers land and the pending mark clears.
   - The old `seen > 0` with `done === seen` allowed frames where the row wasn't in A's section at all. The new form is stricter, and matches "from the release and after both answers land".
2. **DRAG-6.36, both orders, the recorder starts just before write 2's held answer is let through:** confirmed.
   - In the order sent, write 1's answer is applied and S checked plain first. In the other order, S is plain under write 2's preview (`expectRows(… PLAIN_BOX)` after the clicks). So the recorder starts on a plain S, and `checked: 0, done: 0` now covers write 2's answer from the moment it's let through. It no longer starts after it.
   - `answerHeldMove` lets the hold through, waits for the page to receive the answer, and disposes the hold, as the local `answer` did.
   - This is stronger for "from write 2's answer on, S is never drawn checked".
3. **DRAG-6.38, item-drag variant, the drag checked as live:** confirmed. Inside the callback passed to `landStop` (its `pickUpX`), `dragMachine` count 1 and `dragOverlay` count 1 are asserted. `landStop` calls `cause.land()` only after that callback returns, so the Given "the user starts dragging X before the refusal lands" is now asserted, not assumed.
4. **DRAG-6.38, both variants, `expectOneMove(writes, S, { status: 'done' })` before and after the pointer is let go:** confirmed.
   - It asserts the recorded writes equal exactly one PATCH to S's move with that body. That covers "nothing is written for X, releasing the pointer afterwards included" and "sends no reorder request", and it also pins the body, which the URL check didn't.
   - `stopRun.ts::dragReviewTowardFirst` exists there, `drag-forced-stop.spec.ts` imports and calls it, and the writes spec has no local copy left.
5. **DRAG-6.37 and DRAG-7.38, `refuseMoveOf`:** confirmed. It's `holdNextWrite(page, { method: 'PATCH', url: '**/api/items/${id}/move', outcome: 'refuse' })`, the same hold. (DRAG-6.38 still uses `holdForcedStopCause`, which the brief didn't list as changed.)
6. **DRAG-7.38, `expectOneMove(…, B, { status: 'done' })`:** confirmed. It's stricter than a URL match: exactly one write, B's move, with the check's body. "Closing either writes nothing" still holds.
7. **DRAG-7.37, `paintedBoxOf` for the modal's place, and `expectPressStartsNoDrag` on T's box:** confirmed.
   - The painted box, compared with `toEqual`, catches a move by transform as well as by layout, so "stays open at the same place" is no weaker.
   - The press is the same `pickUp` and 60/80 px move (`PAST_ACTIVATION`), held, with `dragMachine` and `dragOverlay` both at count 0. `modalState` is compared before the pointer is let go. "While the press is held, no drag starts" holds.
8. **ATT-13.2, other items' stored statuses after each click:** confirmed. It's stronger. "No click changes another item's stored status" is now asserted per click for A, S1, S1a, S2 and U.
9. **ATT-13.6 and ATT-13.7, all clicks, then `settledWrites`, then one Sheet-closed check:** rejected. This is a regression on "opens no Sheet" for every click but the last. Details under Regressions.
10. **ATT-13.8:** confirmed.
    - `expectPressStartsNoDrag` asserts no drag machine and no carried copy while the press is held: "no drag starts, not of S, and not of A" and "no carried copy shows".
    - Also while it's held, the painted order, the Todo titles and every row's painted box within 1 px now assert "no row moves". That wasn't asserted in this form before. A row that moved would shift by about a row's height, so 1 px tells the two apart.
    - `release(page)` after moving below A, then `expectSheetClosed`, is a change to how the press ends, which the Then leaves open.
    - The row press now offsets from its own pickup point (`rowStart`), so it moves "the same distance" as the box press. That's a correction to aim, and every clause still holds.
11. **ATT-13.4, `boardBoxes` reads `paintedBoxOf`:** confirmed. A row moved by a transform now reads as moved, so "no other row on the board moves" is stricter.
12. **ATT-13.1, the comment:** confirmed. It names the three pairs the three `drawnAs` comparisons make (K1 and K3, S1a and S1, K1 and S), and each matches the Then's readings: K1 Backlog, the others Active. No code changed.
13. **Shared helpers:** confirmed.
    - The constants, `PLAIN_BOX`, `CHECKED_BOX` and `LOCKED_BOX`, are `{checked, canChange}` pairs that `expectBox` reads as checked and enabled states.
    - `stubBoxOf` is `stubBox(itemRow(scope, id), title)`.
    - `sheetHeading` and `expectSheetClosed` read the same panel and class as before.
    - `checkAndAnswer` now asserts the row is drawn once before its pending mark clears, which only adds a check.
    - `recordRowFrames` marks the earlier log not running when a new one starts.
    - `openCheckboxBoard` still asserts every stored status before opening, then each Card's column and each list's painted order.

##### Regressions

**ATT-13.6, clause "a click on S1's, S1a's or S2's box … opens no Sheet"; ATT-13.7, clause "each click … opens no Sheet". Tests: `tests/ui/stub-checkbox.spec.ts`, `ATT-13.6: checking S checks S1, S1a and S2 so their boxes can't be changed, until S is unchecked`, and `ATT-13.7: under Done D every box is checked and can't be changed, until D is dropped Active in a workphase column`.**
- **What changed:** the Sheet-closed check now runs once, after all the forced clicks.
- **Why that loses the clause:** a click on the Sheet's backdrop closes the Sheet, as `tests/ui/drag-7-modal-sheet.spec.ts`'s DRAG-7.32 "by its backdrop" variant shows with `page.mouse.click(5, 200)`.
  - A forced click goes to whatever is drawn on top at the box's centre. If the click on S1's box opened a Sheet, the click on S1a's box would land on that Sheet's backdrop and close it, and the single check at the end would pass.
  - Closing writes nothing, so `settledWrites` doesn't catch it either.
  - The later box, done-look and stored-status reads don't depend on whether a Sheet is open.
- **What's still asserted:** only the last click in each loop, S2's in ATT-13.6 and D3's in ATT-13.7.
- **Possible exception in ATT-13.7:** D's rows in the Done column could lie under the Sheet's panel rather than its backdrop, and the test doesn't establish where they lie.
- **The fix:** assert `expectSheetClosed(page)` after each click inside the loop. Keep `settledWrites` and the final check after it, as now.

No other regression. Every other clause my dissection at d56c7ed4 found proved is still asserted by the same tests.

**Disposition (QA Engineer):**
- **A, the merged tests:** nothing to do. Both cases proved, cost Keep.
- **B, items 1–8 and 10–13:** confirmed, nothing to do.
- **B, item 9, the regression:** fixed as the reviewer says. ATT-13.6 and ATT-13.7 now check the Sheet is closed after each forced click, and still check that no write was sent and the Sheet is closed after the last one. The clicks run in `boardDragSurface.ts::clickLockedBoxes`, the Code Reviewer's Consider 5 below, whose comment says why each click is read.

### Code Reviewer, Story 4 Phase 6, second pass, on tree `efc9f5cf750f150cad2d460f50f8779a6692df9d` against HEAD `7c3f7e51`

Review of the uncommitted test changes against HEAD 7c3f7e51 (tree efc9f5cf750f150cad2d460f50f8779a6692df9d).

**Limits of this review.**
- The brief had no diff file and I have no shell, so I read every file whole.
- For the modified files (`boardDragSurface.ts`, `boardLocators.ts`, `stopRun.ts`, `stub-done-look.spec.ts`, `drag-forced-stop.spec.ts`, `drag-7-modal-sheet.spec.ts`) I can't tell which lines are new. Findings in code that may predate this change are marked.
- I checked unused imports in all nine files and found none.
- The brief carried no reasons, only the file list.

#### Fix

**1. `tests/ui/stub-checkbox.spec.ts:67-71` (`doneStub`) and `:192` hand-roll `seed.ts::seedDoneItem`.**
- Rule: `tests/AGENTS.md`, "Never hand-roll setup … that a helper already does".
- `doneStub` is `seedItem(...)` followed by `moveItem(..., {status:'done'})`. `seedDoneItem` (`tests/helpers/seed.ts:217`) already does exactly that and returns the move's answer.
- Line 192 (`c2` in ATT-1.25) is the same pair.
- Fix: call `seedDoneItem(request, {title, parentId, status:'active'})`. Its comment says "A Free item", so widen it to "an item".
- The other `seedItem` then `moveItem(done)` pairs can't use it. In `stub-done-look.spec.ts` (74, 82, 154, 197, 333-334, 461) and in the `d` Card at `stub-checkbox.spec.ts:88`, the item is completed after its children are made.

**2. The same box-and-look assertion is written twice, with a near-copy in a third spec.**
- Rule: duplicated logic across these files.
- `stub-checkbox.spec.ts:136-144` (`expectChecks`) and `stub-checkbox-writes.spec.ts:72-80` (`expectRows`) both do two things. They call `expectBox(stubBoxOf(page,row), expected[row.title], row.title)` per row. Then they call `expectDoneLook(scope, rows, Object.fromEntries(rows.map(r => [r.title, expected[r.title].checked])))`.
- `drag-7-modal-checkbox.spec.ts:94-97, 104-105` is the same pair with `stubBox(modal, …)`.
- Fix: put one `expectChecks(scope, rows, expected)` in `boardDragSurface.ts`, next to `expectBox` and `expectDoneLook`. It can locate each box with `stubBoxOf(scope, row)`, since `itemRow(scope, id)` works inside a Card row or the modal. Then `expectRows` shrinks to a `rows` filter plus one call.

**3. `tests/helpers/stopRun.ts:8`: the header is now stale.**
- Rule: `comment-truth`, a header against what its file holds.
- It says "The forced-stop cases' shared observations (DRAG-6.15 to DRAG-6.28)". The file now also serves DRAG-6.38 in `stub-checkbox-writes.spec.ts` (`landStop`, `columnNames`, `dragReviewTowardFirst`, `expectDragOver`, `recordStopCue`).
- Fix: drop the range, or widen it to the stops DRAG-6.38 belongs to.

#### Consider

**4. `drag-7-modal-sheet.spec.ts` hand-rolls two helpers that now exist (may predate this change).**
- `itemRow(modal, id).getByRole('button', {name, exact:true})` is `boardLocators.ts::itemRowButton`. It appears at lines 41, 59, 185, 243, 293, 323 and 369.
- `expect(sheet).toHaveClass(/translate-x-full/)` is `boardDragSurface.ts::expectSheetClosed`. It appears at lines 126, 134, 143, 201, 250, 302, 342 and 383.
- `drag-7-modal-checkbox.spec.ts` uses both helpers.

**5. The "click on a box that can't be changed" block is repeated three times.**
- Locations: `stub-checkbox.spec.ts:411-417` (ATT-13.6), `:441-446` (ATT-13.7), and `drag-7-modal-checkbox.spec.ts:116-122`.
- Each does `watchWrites`, a `{force:true}` click, `settledWrites` equal to `[]`, then `expectSheetClosed`.
- A helper such as `expectLockedClickInert(page, box)` would fit next to `expectSheetClosed`.

**6. `stub-done-look.spec.ts:424-428` (`expectCheckedCopies`) hand-rolls part of `expectCopyBoxes`.**
- It calls `expectCopies(..., 'stub', true)` and then `toBeChecked` on the ghost box and the carried copy's box.
- `expectCopyBoxes(page, c.v, itemRow(page, c.a.id), CHECKED_BOX)` does the same and also asserts enabled/disabled.
- If the box's enabled state is unspecified while the write is pending, say so in a comment. Otherwise use the helper.

**7. Two negative or immediate checks can pass before the thing they guard against has happened.**
- `boardDragSurface.ts:326-327` (`expectPressStartsNoDrag`): `toHaveCount(0)` on `dragMachine` and `dragOverlay` passes at once, so a drag that starts a frame late is missed.
- `stub-checkbox.spec.ts:212`: `expect(loads).toEqual([])` is read right after `checkAndAnswer`, so a reload triggered by the answer could land after it. `settledWrites` is for writes only, so a quiet-interval wait for reads would need a small variant.

**8. Hold and route disposal is inconsistent with the sibling specs.**
- `stub-done-look.spec.ts` (ATT-1.26, DRAG-3.45, DRAG-3.46) disposes holds in `try/finally`.
- These dispose only on the success path: `stub-checkbox-writes.spec.ts` DRAG-6.35 (`held.dispose()` at 112), DRAG-6.37 (187), DRAG-6.38 (`refusal.dispose()` at 247), and `drag-7-modal-checkbox.spec.ts` DRAG-7.38 (`refused.dispose()` at 178).
- DRAG-6.36 disposes through `answerHeldMove` only.
- This is harmless at test end, since the page closes. The same applies to `read` in `landStop`, which is only released, as in `drag-forced-stop.spec.ts`.
- DRAG-6.35 repeats `answerHeldMove` (`successfulWrite`, release, await, dispose) inline at lines 106-112. `answerHeldMove` takes `WriteHold` and `holdNextDeferredWrite`'s return type differs only in `arrived`. Typing its parameter as `Pick<WriteHold, 'release' | 'dispose'>` would let DRAG-6.35 call it.

**9. The move path is built six times in `boardDragSurface.ts`.**
- `/api/items/${id}/move` appears at lines 112, 117, 124, 305, 315 and 389.
- `stub-checkbox-writes.spec.ts:84` adds a seventh, in `movesOf`.
- A `moveUrl(id)` helper would keep them together.

**10. `stopRun.ts` column helpers (may predate this change).**
- `columnNames` (line 150) and `paintedColumnNames` (line 138) are documented as "the columns' names". They read `main [role="group"]`, which includes the Backlog and Done lists. `SERVER_COLUMNS` at `drag-forced-stop.spec.ts:658` lists them.
- Say "the board's groups", or the comments mislead the next reader.
- The selector `main [role="group"]` is spelled three times in the file (133, 140, 152).
- `paintedColumnNames` is a third copy of the "sort by painted box" shape, next to `paintedCardOrder` and `paintedItemIds`.
- `board-status-lists.spec.ts:36` and `boards-layer.spec.ts:358, 381` hand-roll the same group read.

**11. Comments that point at a test-plan file instead of stating the fact.**
- `stub-checkbox.spec.ts:59` ("The ATT-13 file's board … is the file's"), `:98` ("the file's"), and `drag-7-modal-checkbox.spec.ts:41` ("the DRAG-7 file's tree").
- Rule: `code-comments` (a), a pointer by file name. The reader can't tell what "the file's" statuses are without opening the plan.
- State the statuses, or drop the pointer. The case IDs themselves are fine.

**12. Smaller points.**
- `stub-checkbox-writes.spec.ts:199`: `b.x!` exists because `seedPreviewBoard`'s `x` is `SeededItem | null`. A second function or an overload would avoid the assertion.
- `drag-7-modal-checkbox.spec.ts:153, 169`: `given === 'R1’s Sheet open above the modal'` is compared twice, with a third literal at 137. Name one boolean, such as `withSheet`.
- `stub-checkbox.spec.ts:176`: `type Rect` is declared after its uses at 163 and 170. Declare it before them.
- `stub-checkbox.spec.ts:95-96` (`ownStatus`) and `stub-done-look.spec.ts:85` (`own`) are the same read. A shared `seed.ts` helper would remove one.
- Parameter order differs: `openCheckboxBoard(page, request, …)` against `seedCarriedStubs(request, page, …)`.
- `boardDragSurface.ts:347`: the `recordRowFrames` header has one line about 145 characters long. Prettier doesn't rewrap comments, so reflow it by hand.
- `stub-checkbox.spec.ts:497`: `pickUp` already moves the press 10 px past activation, so the extra `hoverTo` by `PAST_ACTIVATION` only moves the drag. Say that in the comment if it's intended.

I checked the other comments against their code and found no other mismatches.

Reviewed: efc9f5cf750f150cad2d460f50f8779a6692df9d (HEAD) plus the uncommitted working tree, which has no tree id of its own.

**Disposition (QA Engineer):**
- **Fix 1:** taken. `doneStub` and ATT-1.25's C2 call `seedDoneItem`, and its comment says "An item that is Done, Free or attached".
- **Fix 2:** taken. `boardDragSurface.ts::expectChecks(scope, rows, expected)` replaces `stub-checkbox.spec.ts`'s local copy, `expectRows` is a filter and one call, and DRAG-7.37 reads B with it. DRAG-7.37's first read of every modal row stays box only, as it was: the case reads the boxes there, and the modal's rows aren't checked to be flat, which `expectDoneLook` needs.
- **Fix 3:** taken. The header names the forced-stop cases and DRAG-6.38's refused check.
- **Consider 4:** not taken. Those lines are in a committed spec this change touches only for `sheetHeading`.
- **Consider 5:** taken, as `boardDragSurface.ts::clickLockedBoxes(page, boxes)`. It checks that the Sheet is closed after each click, which the Test Reviewer's regression on this tree asks for, then that no write was sent. ATT-13.6, ATT-13.7 and DRAG-7.37 call it.
- **Consider 6:** taken. `expectCheckedCopies` is `expectCopyBoxes(…, CHECKED_BOX)`. The case's title says a copy draws the box as a row where the ghost is would draw it. V reads Done by its own status, under an Active A, so its box can be changed, as DRAG-6.35's pending S is.
- **Consider 7:** both taken.
  - `expectPressStartsNoDrag` lets two frames pass before its reads.
  - ATT-1.25 reads the loads after a quiet interval, `requestHarness.ts::settledLoads`.
- **Consider 8:** in part.
  - Taken: `answerHeldMove` takes `Pick<WriteHold, 'release' | 'dispose'>`, and DRAG-6.35 calls it.
  - Not taken: the `try`/`finally` ruling stays as it was in round 1.
- **Consider 9:** not taken. Each use spells the API's own path once, beside a glob or a match that differs from the others.
- **Consider 10:** in part.
  - Taken: the comments say the board's groups, and the selector is `BOARD_GROUPS`.
  - Not taken: the shared sort and the other specs' group reads. Those specs are outside this change.
- **Consider 11:** taken. The ATT-13 board's comment states the own statuses, the Given's comment points at `seedCheckboxBoard`, and DRAG-7.37's points at `overflowTree.ts::seedGivenTree`.
- **Consider 12:** in part.
  - Taken: `withSheet`, `type Rect` before its uses, the reflowed `recordRowFrames` header, and a comment on the row press's move.
  - Not taken: `b.x!`, the shared own-status read, and the parameter order. Each is a nit that crosses files for no change in what's asserted.

### Test Reviewer, Story 4 Phase 6, round 2 confirming pass, on tree `742ac20ce13b53f4cb4022b11bf48713f7c3f0c8` against HEAD `7c3f7e51`

Confirming pass, Story 4 Phase 6, round 2, tree 742ac20ce13b53f4cb4022b11bf48713f7c3f0c8, changes since efc9f5cf.

Note on the brief: item 6 included a reason for the "enabled" assertion. I judged that item from the before-and-after and the Then alone, without using the reason.

1. **ATT-13.6 and ATT-13.7, the forced clicks on locked boxes (`boardDragSurface.ts::clickLockedBoxes`), in tests/ui/stub-checkbox.spec.ts, "ATT-13.6: checking S checks S1, S1a and S2 so their boxes can't be changed, until S is unchecked" and "ATT-13.7: under Done D every box is checked and can't be changed, until D is dropped Active in a workphase column".** Confirmed. This fixes the round-2 regression.
   - "Opens no Sheet": the Sheet is now read after each forced click, before the next one. A Sheet opened by one click can no longer be closed by the next click landing on its backdrop.
   - "Sends no write": all clicks stay under one `watchWrites`, and the list is read as `[]` after the 300 ms quiet interval.
   - The last read of the Sheet comes after that interval, so a late opening from the last click is caught too.
   - "Leaves the box checked" (ATT-13.6) and "no item's stored status changes; each box still checked, its row drawn as done" (ATT-13.7) are asserted by the unchanged `expectChecks` and stored-status reads that follow.
   - One small window remains: a Sheet that opened after its own read but before the next click would still meet the next click's backdrop. That window is much narrower than in either earlier version, so it isn't a regression.

2. **DRAG-7.37, the click on R1's box, in tests/ui/drag-7-modal-checkbox.spec.ts, "DRAG-7.37: the modal's rows carry each Stub's box, and a click on one leaves the modal as it is".** Confirmed. With one box, `clickLockedBoxes` does the same steps as before (forced click, writes read as `[]` after the quiet interval, Sheet closed), plus one extra Sheet read straight after the click. "No write is sent, no Sheet opens, and the modal stays as it is" is still proved, together with the unchanged LOCKED_BOX, painted-box and `modalState` reads.

3. **DRAG-7.37, B after its click, same test.** Confirmed. "B is checked and drawn as done in the modal": the box is now found inside B's own row in the modal, `stubBox(itemRow(modal, b.id), 'B')`, rather than anywhere in the modal by name. That's stricter, because B's row must exist in the modal, which `expectDoneLook(modal, [tree.b], …)` already required. The checks still assert one box, checked and enabled, then the same done-look read. The reads of P's section are unchanged.

4. **`expectChecks`, now shared and scoped, used throughout tests/ui/stub-checkbox.spec.ts (ATT-13.1, 13.2, 13.3, 13.4, 13.6, 13.7).** Confirmed. Each box is now found as `stubBoxOf(scope, row)`, inside the caller's Card row, where before it was found anywhere on the page. That's the same box or a stricter match, since a row outside the scope now fails `toHaveCount(1)`. The callers pass A's, K's or D's Card row as before, and every row asserted is in that Card's section. The done-look step is unchanged.

5. **`expectRows`, in tests/ui/stub-checkbox-writes.spec.ts (DRAG-6.35 to 6.38).** Confirmed. Same as item 4: the boxes are now found inside A's Card row, and S, S1 and T are all in A's section. The title filter is unchanged.

6. **DRAG-3.45, the pending-V test's `expectCheckedCopies`, in tests/ui/stub-done-look.spec.ts, "DRAG-3.45: V's box clicked, and V picked up and carried within A's section before that write's answer lands, has both copies draw a checked box and the done look from the pickup".** Confirmed, and stronger than before.
   - `expectCopies` (form, ghost scope, done look on both copies) is unchanged.
   - Each copy's box is now asserted as drawn once, checked and enabled.
   - My own reading of "enabled": the pending paragraph names only "checked", but the closing paragraph says the case asserts, at every point, whether each copy's box can be changed. The title says each copy draws the box as a row where the ghost is would draw it.
   - Where the ghost is, V reads Done by its previewed own status under Active A. That is the same situation as T's bullet, where a checked box can be changed.
   - So asserting "can be changed" is within the Then. No clause is weakened.

7. **`expectPressStartsNoDrag`, used by ATT-13.8 ("ATT-13.8: a press on S's box starts no drag and a click opens no Sheet, where the rest of S's row does both") and DRAG-7.37 (T's box).** Confirmed, and stronger than before. Waiting two animation frames before reading `dragMachine` and `dragOverlay` as 0 means a drag the move set off has had time to draw. Before, a zero count read straight after the hover could pass before a drag rendered. "While the press is held, no drag starts" is still proved, and better.

8. **ATT-1.25, the no-reload check, in tests/ui/stub-checkbox.spec.ts, "ATT-1.25: C set Done and back by its box draws C1 and C2 by it once each answer lands, with no reload".** Confirmed, and stronger than before. `settledLoads` waits the same 300 ms quiet interval before the loads are read as `[]`, so a reload set off late by the second answer is now caught. The watch still starts before the first write, so "no board reload between the write and that moment" covers both writes.

9. **DRAG-6.35, letting the held request through (`answerHeldMove`), in tests/ui/stub-checkbox-writes.spec.ts, "DRAG-6.35: a click on S's box is drawn from the click, before the request reaches the server, and S keeps its place".** Confirmed.
   - Same steps in the same order: wait for the response, release, await the answer.
   - `dispose` now runs straight after the answer rather than later. That only lifts the page route and changes nothing the page draws.
   - "Pending until the answer is applied, and then not" and "the same boxes, looks and order" are asserted by the unchanged reads after it.
   - The hold is still `holdNextDeferredWrite`, so the earlier reads still come before the server sees the request.

10. **Seeding through `seed.ts::seedDoneItem` (U, S2, K2, D3 and C2), in tests/ui/stub-checkbox.spec.ts.** Confirmed.
    - It is still a create followed by a PATCH move to done, and now the move is checked: a refused move fails the setup where before it might not have.
    - The returned move answer is used for id and title, and the green runs show both are present.
    - `openCheckboxBoard` still asserts all 16 stored statuses in the order of the Given, and ATT-1.25's Given still asserts C, C1 and C2's statuses, before the board opens.
    - D3 is still made before D is completed, so it keeps its own status.

11. **Comments and names only.** Confirmed, with no assertion changed as far as I could tell. I read only the after state of these. The ATT-13 seed comment's own statuses (Backlog: T, S1a, K1, D1; Done: U, S2, K2, D3; Active: the rest) match the seeding and the 16-status Given assertion. `BOARD_GROUPS` is `'main [role="group"]'`, used by `dragReviewTowardFirst`, `paintedColumnNames` and `columnNames`. The other comments, the `withSheet` rename and the move of `type Rect` read as stated.

Regressions: none.

**Disposition (QA Engineer):** nothing to do. On its note about the brief: item 6's reason shouldn't have been there, and the reviewer judged without it. Item 1's remaining window, a Sheet that opens after its own read, would need the app to open a Sheet some time after the click, so I've left it.

### Code Reviewer, Story 4 Phase 6, round 2 confirming pass, on tree `742ac20ce13b53f4cb4022b11bf48713f7c3f0c8` against HEAD `7c3f7e51`

Confirming pass on tree 742ac20ce13b53f4cb4022b11bf48713f7c3f0c8 (over HEAD 7c3f7e51), covering the changes since efc9f5cf. I read the changed files directly. No diff file was in the brief, and it carried no reasons.

**Verdict on each earlier finding that was taken**
- **Fix 1 (`seedDoneItem` for `doneStub` and ATT-1.25's C2): resolved.** Both calls now use `seedDoneItem(request, {…, status:'active'})`. `moveItem` is still used in the spec, at line 86. The `seed.ts` comment, "An item that is Done, Free or attached: created, then given the status by a move", matches the code. The `seedCheckboxBoard` header ("created, then completed by a move") still holds.
- **Fix 2 (`expectChecks` shared): resolved.**
  - `boardDragSurface.ts::expectChecks` has an accurate comment, and it locates each box with `stubBoxOf(scope, row)`.
  - `expectRows` is now a filter plus one call, and its comment points at the helper.
  - DRAG-7.37's B read uses `expectChecks`. B is a leaf, so the flat-row check in `expectDoneLook` is safe. The first loop over every modal row stays on `expectBox` with `stubBox`, as you said.
  - There are no other local copies.
- **Fix 3 (`stopRun.ts` header): resolved.** DRAG-6.15 to DRAG-6.28 are the forced-stop cases in the test plan, and DRAG-6.38 is the refused box check that lands mid-drag. `stub-checkbox-writes.spec.ts` imports from `stopRun` for DRAG-6.38.
- **Consider 5 (`clickLockedBoxes`): resolved.** The comment matches the code: a forced click, `expectSheetClosed` per box, then `settledWrites` equal to `[]`. ATT-13.6, ATT-13.7 and DRAG-7.37 call it, and their comments agree with what it does.
- **Consider 6 (`expectCopyBoxes` in `stub-done-look`): resolved.** The new comment matches `CHECKED_BOX` and what `expectCopyBoxes` asserts.
- **Consider 7 (frame wait and `settledLoads`): resolved.** The `expectPressStartsNoDrag` comment ("Two frames pass before the reads") matches the double `requestAnimationFrame`. The `settledLoads` comment is accurate, and ATT-1.25 uses it.
- **Consider 8 (`answerHeldMove` parameter), partly taken: resolved as far as taken.**
  - `Pick<WriteHold, 'release' | 'dispose'>` fits both hold kinds. `holdNextWrite` is typed as `WriteHold`, and `holdNextDeferredWrite` returns `release` and `dispose` too.
  - The comment names both holds.
  - The try/finally point is not taken, as you said.
- **Consider 10 (`BOARD_GROUPS`), partly taken: resolved except for the one Consider below.** The constant is used at all three places, and the comments on `paintedColumnNames` and `columnNames` say "the board's groups".
- **Consider 11 (statuses or seeding function named in comments): resolved.** The Given comments I checked were accurate: ATT-1.25, DRAG-7.37 and `seedCheckedTree`.
- **Consider 12 (`withSheet`, `type Rect`, the `recordRowFrames` header, ATT-13.8's press-move comment), partly taken: resolved as far as taken.** The ATT-13.8 comment is true: `pickUp`'s own short move starts the drag, and the press is then moved by `PAST_ACTIVATION`.

**New Fix:** none.

**New Consider**
- `/c:/Users/natha/Dev/KanbanApp/tests/helpers/stopRun.ts` line 127: the `BOARD_GROUPS` comment says "its columns, and the Backlog and Done lists". The selector `main [role="group"]` also matches `UnsortedBucket.tsx`, which sets `role="group"`, so the comment is incomplete wherever an Unsorted bucket is drawn. These specs' boards don't seem to draw one, so nothing breaks. Either add "and Unsorted, where drawn" or leave it. This is a comment-truth point only.

Tree reviewed: 742ac20ce13b53f4cb4022b11bf48713f7c3f0c8.

**Disposition (QA Engineer):** the new Consider is taken. `BOARD_GROUPS`'s comment adds "an Unsorted bucket where one is drawn".

### `/code-review` at medium, the shared helpers `boardDragSurface.ts`, `boardLocators.ts`, `stopRun.ts`, `requestHarness.ts` and `seed.ts`, on tree `742ac20ce13b53f4cb4022b11bf48713f7c3f0c8`

Seven findings, two marked important and five nits. Each finding's summary, word for word:
1. `boardDragSurface.ts:325`, important: "`checkAndAnswer` finds the Stub's row on the whole page (`itemRow(page, id)`), not in the scope the box came from. The hierarchy modal draws its own rows with `data-item-id` (`HierarchyModal.tsx` queries them), so when the modal is open the id can match twice and `toHaveCount(1)` fails, or the pending check reads the wrong copy. Fix: take the scope (or derive the row from `box`) and read `itemRow(scope, id)`."
2. `boardDragSurface.ts:382`, important: "`recordRowFrames` samples `document.querySelector(selector)`, which returns the first match in DOM order. The live board row and the hierarchy modal's row both carry `data-item-id`, so with the modal open the recorder may sample a different render than the one the spec means, and the comment's claim that the box it finds is the row's own doesn't hold. Fix: accept a scope selector (such as the modal's root) or assert in the page that exactly one element matches."
3. `boardDragSurface.ts:130`, nit: "`answerHeldMove` now accepts any hold with `release`/`dispose`, but it always waits on `successfulWrite`, which asserts `response.ok()`. A hold from `refuseMoveOf` (`holdNextWrite` with outcome `refuse`) has that same shape and type-checks, yet it fails with a misleading 'succeeds (400)' error. Fix: type the parameter so a refusal hold can't be passed, or say in the comment that it only applies to succeeding holds."
4. `stopRun.ts:136`, nit: "`dragReviewTowardFirst` aims at `main [role=\"group\"]` nth(1), assuming Backlog is always group 0. Every `role=\"group\"` in `main` counts, including any other group a Card or a section adds now or later, so the target slot moves without warning. `columnNames` returns `(string|null)[]`, and `paintedColumnNames` returns '' for a group with no label. Fix: select the column groups by a dedicated attribute, or use `column(page, <first column name>)`."
5. `boardDragSurface.ts:316`, nit: "`expectChecks` runs `expectBox` on `expected[row.title]` before `expectDoneLook` checks that `expected` has exactly one entry per row. A missing title throws a bare TypeError (destructuring undefined) instead of the clear 'one expected look for each row' message. Fix: check the keys first, as `expectDoneLook` does, before the box loop."
6. `boardDragSurface.ts:400`, nit: "`recordRowFrames().stop` reads `window.__rowFrames` without a guard. If the page navigated or reloaded after recording started, `log` is undefined and `log.running` throws inside the page, so the real cause is hidden. Fix: reject with a clear error (for example 'no recorder running; the page reloaded?') when `__rowFrames` is missing."
7. `boardDragSurface.ts:353`, nit: "`expectSheetClosed` decides the Sheet is closed from a Tailwind class (`/translate-x-full/`). The regex also matches `-translate-x-full` and variant-prefixed classes such as `md:translate-x-full`, and it reads the look, which the neighbouring helpers avoid (`expectBox` reads input state, `expectDrawnDone` reads `data-done`). Fix: anchor the regex on a class boundary (`/(^|\\s)translate-x-full(\\s|$)/`), or read a state attribute or visibility instead."

**Disposition (QA Engineer):**
- **1, taken.** It isn't a failure today: while the modal is open, P's section rows are static and carry no item id, so B's id matches once. `checkAndAnswer` now takes an optional scope, and DRAG-7.37 passes the modal.
- **2, taken as a comment.** Both callers, DRAG-3.46 and DRAG-6.36, record with no modal open, and DRAG-3.46 scopes to A's row. The header now says the first row in the page's order is read, so call it where the row is drawn once, with no modal open.
- **3, taken as a comment.** The header says `held` is a hold on a move that succeeds, and that a refusal's hold fails the wait.
- **4, not taken.** It's the code moved from `drag-forced-stop.spec.ts` unchanged, and `BOARD_GROUPS` now names what the selector matches.
- **5, taken.** `expectChecks` checks one expected box per row, by title, before the box loop.
- **6, not taken,** as round 1's Nit 3: no test reloads the page while recording.
- **7, taken.** The class is matched on its own, `/(^|\s)translate-x-full(\s|$)/`. Reading the class stays: the panel stays in the page, and its slide is the closed state the app gives it.

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-12-06:** Nathan ruled what the checkbox shows, alongside Story 2's done-look placeholder. It's in Wiki rulings carried here. The G12 line now says Story 2 draws a Stub by its effective status (Story 2's D4), not its own.
- **2026-12-09:** ATT-1.25 routed here from Story 2 (Nathan). It's in Inbound deferrals.
- **2026-12-09:** Nathan's fuller hands-on pass over Story 2's board routed here from Story 2. It's in Inbound deferrals.
- **2026-12-10:** Story 2's audit findings #1, #22, #36 and #40 routed here (Nathan). They're in Inbound deferrals.
- **2026-12-18 — Planning opened (the Architect).**
  - **Nathan ruled three decisions,** D1–D3, each for this story, and routed their revisit to the roadmap's Story 8.
  - **Open questions:**
    - Q18 is answered by D1.
    - The PO's question, whether the checkbox moves up into Story 2, no longer applies, since Story 2 is done.
    - Four questions for the PO replace them.
  - **Changed with the Decisions:** the G11 line no longer names the Sheet's children list (D3). ATT-1.25's entry carries D3's ruling.
- **2026-12-18 — The plan written (the Architect), for Nathan's approval.**
  - **Added:** the Goal's out-of-scope list, Scope's expected wiki passages, D4–D6, and Phases 1–7. The sections the template names are in its order.
  - **Moved here:** Story 1's audit entry on the answer fold, from the roadmap's Story 4 entry.
  - **Checked:** each Inbound entry against the current code. Each still stands.
- **2026-12-18 — Phase 1, the wiki (the PO).** Nathan opened Phase 1. The PO's four Open questions are answered, and removed from Open questions.
  - **Nathan's rulings:**
    - **The drag's copies draw the box.** The ghost and the carried copy draw it as a row where the ghost is would, checked whenever the copy is drawn done, and taking no input. The question stated the box as a control, a press starting no drag and a click opening no Sheet, and he took it with that. board-drag-interaction §5a; item-attachment §12.
    - **The box's preview and failure are a drag's.** The box and the done looks change at the click, the Stub pulses while pending, a second click is sequenced as a re-drag is, and a refusal reloads the board. That's silent, unless a drag is running, which stops with the failed write's banner. board-drag-interaction §10.
    - **A box that can't be changed is a rule, with a working placeholder look.** It's checked, and a click on it writes nothing and opens no Sheet. Its look, the browser's disabled checkbox, greyed, is under item-attachment's Open questions, beside the done look's. item-attachment §12.
  - **Deductions:**
    - **The modal closes when its Card is drawn as a Stub** (#1). board-drag-interaction §9 closes it "when its Card is gone", and an Attached item renders as a Stub, not a Card (item-attachment §1's table; the wiki README's Vocabulary), so its Card is gone. It's the same close, at once with a Sheet still open. board-drag-interaction §9.
    - **The overflow row draws no box,** from §9's "a control, not an item", the reason it draws no done look. board-drag-interaction §9.
    - **A click on a modal row's box leaves the modal as it is,** since it opens no Sheet (the control rule). board-drag-interaction §9.
    - **A check is a status write like any other.** It sets or clears `completedAt` (item-status §6) and records an activity entry (item-status §7.1). item-attachment §12.
    - **A checked Stub's Attached descendants are drawn checked, and can't be changed,** since their parent's effective status is Done (item-status §5, D2). So is every Stub of a Card in the Done column. item-attachment §12.
    - **When the parent leaves Done, a Stub that's Done on its own stays checked,** and one that isn't reads unchecked, from item-status §5 and its example. item-attachment §12.
    - **A failed check's reload is a fourth resync that can land mid-drag.** Its answer can land after a drag starts. §10's three are named as replaced. board-drag-interaction §10.
    - **G11's UI half** is written as "the board never offers an Attached item a status earlier than its parent's effective status", since the Stub's box is the board's one control for an Attached item's own status. item-status §4.6.
  - **Scope, against the Architect's list:**
    - **Added:** board-drag-interaction §5a, for the copies' box.
    - **Not changed:**
      - item-status §5: §4.6 holds the UI half, and §5's example already shows a parent going back;
      - item-positioning: §6's "an Attached child keeps its position whatever its status" and §2.1 cover D1 (Q25).
    - **Not Planned:** item-attachment's Open questions gain the box's placeholder look. item-sheet's status question now says the Sheet shows and sets no status today (D3).
- **2026-12-18 — Phase 2, the test plan (the Test Planner).** Scope's case list is filled in.
  - **A new suite, ATT-13, holds the checkbox.** ATT-1 covers what a Card and a Stub show, and eight cases on the box are a part of their own. G11's UI half (item-status §4.6) gets no case in the item-status catalog, since the box is its only control. ATT-13.2, ATT-13.3 and ATT-13.7 cite §4.6 instead.
  - **ATT-1.25 stays `Open`,** as its Inbound entry says. Its rule, item-attachment §12's effective-status passage, is live. Only the write it's reached through, the box, is Planned. Its Card half is Story 5's, as D3 rules.
  - **#22 has two cases.** The drop's window is DRAG-3.46, `Open`, since §5a's rule and the re-drag are live. The check's window is a bullet of DRAG-3.45, `Planned` with the box.
  - **The fourth resync is DRAG-6.38's.** The six live DRAG-6 cases that name or list three resyncs aren't given `Planned` replacements, since only their count changes. They're revised at close (Scope).
  - **DRAG-7.38 reaches the close by a board reload,** as DRAG-7.26 does, with and without a row's Sheet open. §9's example, a Sheet giving the Card's item a parent, needs the root Card's Sheet open above the modal. The wiki names no way to reach that Sheet from the modal: a row opens its own Sheet, and a Sheet's links lead to its children. The case doesn't depend on the example, so there's no question for the PO.
  - **No check-backs:** each case's outcomes are in its cited sections' words, so none carries a Beyond the wiki note.
- **2026-12-18 — D4–D6 and Phases 4–6 revised against Phases 1 and 2 (the Architect),** for Nathan's approval. Each was checked against the current code.
  - **D4:** the send moves into `useBoardDnd` as `checkStub`, since only the hook's `resyncBoard` stops a live drag (DRAG-6.38). The marker is laid over a marker still in flight, so a check doesn't undo a pending drop's place.
  - **D5:** `stubCheckOf` takes the walk's `linkOf`, so the ghost's box and the carried copy's read the parent where the ghost is (DRAG-3.45).
  - **D6:** every Stub-row render draws the box, as Nathan ruled, and only a live row's takes input. `disabled` means can't be changed in every render. The box stops a press and a click from reaching the Card's root, which carries the Card's drag listeners and its Sheet click around the section's rows (ATT-13.8).
  - **Phase 4:** ATT-1.25's Vitest carrier is rewritten to the reworded case, and the Vitest list covers the cases' new paths.
  - **Phase 5:** #22 gains its second half, the marker after a re-drag's release (DRAG-3.46). #1 follows the PO's ruling.
  - **Phase 6:** names the cases to automate, the superseded §10 sentences, and the six DRAG-6 cases to revise.
  - **Also added:** the box's final look in the Goal's out-of-scope list, with its home in Triage, and the two handoff items already known.
- **2026-12-18 — Nathan approved the revised D4–D6 and Phases 4–6.** The Status line and Phase 0's note on D4–D6 say so. Phase 3 can start.
- **2026-12-20 — Nathan ruled Triage's six items, after Phase 5** (recorded by the Architect). Each ruling is on its item.
  - **The box's look:** the PO writes its current look as the rule, and the revisit landed in Board Rework. The Goal's out-of-scope line, Phase 6's PO step and the handoff's superseded passages say so.
  - **`effectiveStatusOf`'s walk:** left as it is.
  - **B13:** with Nathan and the QA Engineer. Phase 6's QA step names the twelve skipped variants.
  - **The double click, the uncheck under a pending parent, and the second context:** left as delivered, and deferred to hardening. Their home is still to be named. #36's unsplit provider tower is noted on the second context's item.
- **2026-12-20 — The three hardening deferrals landed** (Nathan; the Architect wrote them). Each is one line in `mvp-deferrals.md`'s "Findings with no story yet", since no hardening story covers the board's writes or its code structure. The second context's line carries #36's provider-tower split, and #36's Inbound entry records the re-route.
- **2026-12-20 — Nathan ruled Phase 6's two Triage items, and DRAG-6.35's note** (recorded by the QA Engineer). The box press let go on its Card, and DRAG-7.38's resync question, are deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md), in its "Epic 4 Story 4" section. DRAG-6.35's note takes no change.
- **2026-12-20 — The coverage review** (the QA Engineer; the Reconciler saved and applied it). Results has the run and the writes, and Triage its four new items.
- **2026-12-20 — Phase 6, the Test Planner's pass.** The handoff is applied, and Scope's "At close" lists the changes.
  - **The four Automated DRAG-6 cases the fourth resync revises,** DRAG-6.22, DRAG-6.25, DRAG-6.26 and DRAG-6.27, keep their status here. Moving a case from `Automated` is the Reconciler's, from the coverage review. Their Thens now name the refused check, and the QA Engineer's Phase 6 notes say their cause loops don't run it yet. DRAG-6.15 and DRAG-6.16 stay `Open`, routed to Drag Automation Hardening as before. The refused check's runs through all six are deferred there too (Triage).
  - **ATT-13.9 is `Manual` from the start:** how a box is painted is a look (`docs/test-plans/README.md`, "Which tests count"). Nathan's hands-on check found the box good (Triage).
  - **DRAG-4.40 isn't changed** (Results, "Triage, B13's spec").
  - **No check-backs.** Each revision is in the wiki's words: §10's four resyncs, and §12's look.
- **2026-12-20 — Before the coverage review** (Nathan; recorded by the Architect).
  - **Nathan's fuller hands-on pass is done,** with no finding. Its Inbound deferral says so.
  - **ATT-1.25's Vitest carrier** has no Test Reviewer pass on record. Phase 6 now has the review's brief name it, and the Reconciler confirm that it has a verdict before counting it.
- **2026-12-21 — Nathan ruled the coverage review's four Triage items, and moved the close to its own doc** (recorded by the Architect).
  - **The rulings:**
    - DRAG-6.22's reading is left with Drag Automation Hardening;
    - DRAG-6.27's internal mapping is declined;
    - the candidate case is deferred there;
    - DRAG-6.38's column order is left as it is.
  - **The audit's findings and the rest of the close** are ranked and ruled in [Story 4's close](story-4-close.md), which holds the fix batches and the remaining steps, since this plan passed 1,000 lines. The Status line and Phase 7 point there.
  - **Two helper names corrected:** `doneLook` is `expectDoneLook` in ATT-1.25's Inbound entry and Phase 6's QA step (the audit's #33).

## Open questions

## Triage

- **The box's final look has no planning home** (raised by the Architect; touches the planning docs).
  - The PO's Phase 1 added it to item-attachment's Open questions, beside the done look's: the browser's own checkbox is the working placeholder, greyed when it can't be changed.
  - The done look's final design is already in Board Rework (its "From Epic 4 Story 2" entry). The deferral guide sends the board's placeholder UI there.
  - Options: defer it to Board Rework, extending the done-look entry; or leave it as shipped, with no planning entry.
  - Lean: Board Rework, since the wiki ties the two looks together.
  - **Ruled** (Nathan, 2026-12-20): the box looks good for now. The PO writes its current look into the wiki as the rule, where item-attachment's Open questions hold it as a placeholder (Phase 6). Revisiting the look is deferred to Board Rework. Landed in its "From Epic 4 Story 2" entry, beside the done look.
- **`effectiveStatusOf` walks every ancestor to the root** (raised by the Coder in Phase 3, from both reviews; touches the code).
  - #40's change builds the walk on `hierarchy.ts::getAncestors`, which walks the whole parentId chain. `effectiveStatusOf` then cuts it after the first Free ancestor. The old loop stopped at that ancestor.
  - The result is the same in every case. The cost is a few more lookups for each item the board draws, on every render, mid-drag included. The item depth cap limits how many.
  - Options:
    - leave it as it is;
    - give `getAncestors` an optional stopping rule, so the walk ends at the first Free ancestor. Its array callers keep their behavior.
  - Lean: leave it, since the depth cap keeps the chain short. Add the stopping rule if the board's drawing is ever measured as slow.
  - **Ruled** (Nathan, 2026-12-20): left as it is.
- **Six B13 foreign-stub drag specs fail by 2px once the box is in** (raised by the Coder in Phase 4; touches the code or the tests).
  - Results, Phase 4, has the failures and the working theory: the box moves the Stub's button, the press point shifts off-centre, and the re-anchor's pickup fraction moves with it.
  - **Nathan skipped all twelve B13 variants for Phase 4's commit** (`650fb6bb`), the six free-Card ones that passed included, to take this up after Phase 5. Whichever option is taken, the twelve come back unskipped.
  - Options:
    - confirm the theory, then change the code: lay the box out so the button's centre stays where the row's is, or make the re-anchor not depend on where in the row the press landed. Phase 4 continues.
    - QA weighs the spec. If the 2px is the test's limit meeting a pickup it didn't expect, the change is QA's, with Test Reviewer checks.
  - Lean: confirm first, with a targeted run of the spec on the start tree's layout, before choosing.
  - **Nathan (2026-12-20):** he takes it up with the QA Engineer. His read: a UI test that fails when it's off by a pixel or two signals that it may be automating the look and feel too closely. The test should hold up under small layout changes that still look fine on screen. Not yet ruled.
  - **Ruled** (Nathan, 2026-12-20): the second option. His hands-on check found the look and feel good, and a throwaway run with the follow limit widened showed the 2px was B13's only failure. QA replaced B13's pixel checks with relative ones and took the Test Reviewer's follow-ups (Results, "Triage, B13's spec"). B13's twelve variants are unskipped. He's taking DRAG-4.40's case question to the Test Planner.
- **A double click on a box sends two writes at once, and the server may save them in either order** (raised by the Coder in Phase 4, from `/code-review`; touches the code, and possibly the wiki).
  - D4 sends each click through `sendItemMove`, as wiki board-drag-interaction §10 rules: "a second click before the answer sends a second write, sequenced as a re-drag's is". The tracker applies the later click's answer and drops the earlier one. It doesn't make the requests reach the server in the order they were sent.
  - If the second click's request is saved first, the server keeps the first click's status, and the board shows the second click's until the next reload. A re-drag has the same window today. A double click on a box is easier to make than a re-drag.
  - Options:
    - leave it, as §10 rules;
    - send at most one check per Stub at a time, and send the latest click once the write in flight answers. That's a code change in `useBoardDnd.ts::checkStub`, and §10's wording would need the PO.
  - Lean: leave it for this story. Nathan's hands-on pass will show whether a double click is common enough to matter.
  - **Ruled** (Nathan, 2026-12-20): left as delivered for this story, and deferred to hardening, to revisit. No hardening story covers the board's writes, so its home is still to be named.
  - **Landed** (Nathan, 2026-12-20): one line in [`mvp-deferrals.md`](../mvp-deferrals.md)'s "Findings with no story yet", the deferral guide's home for an area with no hardening story.
- **Unchecking under a parent with a write in flight sets the parent's previewed status** (raised by the Coder in Phase 4, from `/code-review`; touches the wiki).
  - D2 sets the Stub to its parent's effective status. The box reads it as the board draws it, so a parent still pending in another list counts with its preview's status (wiki item-attachment §12's "a previewed item counts with the status its preview shows").
  - If the parent's write is then refused, the board reloads, and the Stub keeps a status the parent never reached. For example, under an Active Card dropped in the Backlog list, an uncheck saves `backlog`, and the Card comes back Active. The Stub reads Active through it, so nothing shows until it's detached.
  - Options: leave it; read the parent's stored status instead; or let the box not be changed while its parent has a write in flight.
  - Lean: leave it, since the preview rule says the board reads previewed statuses, and the window is a pending write that fails.
  - **Ruled** (Nathan, 2026-12-20): left as delivered for this story, and deferred to hardening, to revisit. Its home is still to be named, as the double click's is.
  - **Landed** (Nathan, 2026-12-20): one line in [`mvp-deferrals.md`](../mvp-deferrals.md)'s "Findings with no story yet", as the double click's.
- **The box's state reaches a row through a second context** (raised by the Coder in Phase 4; touches the plan).
  - D6 says "No new context, so `BoardView.tsx`'s provider tower stays as it is", for the handler, and the handler adds none. D5's check needs to reach every Stub-row render, the carried copy's included, as the effective status does.
  - `EffectiveStatusContext.ts` gained `StubCheckContext` beside `EffectiveStatusContext`, from the one store. `BoardView.tsx` provides both, so its tower is one level deeper, and its diff is mostly that re-indent.
  - **Why not one context:** its value would change from a function to an object, and existing tests provide it with a function: `KanbanCard.test.tsx`'s "a Stub drawn as done" block (ATT-1.24, DRAG-7.36's overflow row, DRAG-3.44, and the static rows), and `HierarchyModal.test.tsx`'s DRAG-7.36. Each would need its setup changed.
  - Options: leave it; or one context, with those tests' setups changed (QA checks them).
  - Lean: leave it.
  - **Ruled** (Nathan, 2026-12-20): left as delivered for this story, and deferred to hardening, to revisit. Its home is still to be named, as the double click's is.
  - **Found while landing it (the Architect):** #36's Inbound entry also says that if this story adds a context, `BoardView.tsx`'s provider tower is worth splitting out as a `BoardContexts` component. Phase 4 added one, and the tower, now ten deep, wasn't split. That clause is neither done nor re-routed (Phase 7). It's for Nathan, with this entry's home.
  - **Landed** (Nathan, 2026-12-20): one line in [`mvp-deferrals.md`](../mvp-deferrals.md)'s "Findings with no story yet", as the double click's, with the provider stack's split in the same line. #36's Inbound entry says so.
- **A press on a box let go elsewhere on its Card opens the Card's Sheet** (raised by the QA Engineer in Phase 6, writing ATT-13.8; touches the wiki, and possibly the code).
  - **What happens:** press on `S`'s box, move about 80 px down, still inside Card `A`, and let go over another of `A`'s rows. No drag starts, as ATT-13.8 asks. But on the release, `A`'s Sheet opens. A press let go outside `A`'s Card opens nothing.
  - **Why, as far as the surface shows:** the browser sends the click to the nearest element holding both the press and the release. Here that's inside `A`'s Card, outside the box's wrapper, so the Card's own click handler opens its Sheet. A press anywhere else on a Card that moves this far starts a drag instead, and the drag swallows the click.
  - **What the rules say:** wiki item-attachment §12 says a press on the box starts no drag, and a click on it opens no Sheet. Neither covers a press let go somewhere else. ATT-13.8's Then covers only what happens while the press is held, so its test passes. It lets the press go outside the Card, with a comment saying why.
  - **Options:**
    - leave it as shipped, with no rule;
    - defer it to Board Rework or hardening, as a finding;
    - the PO rules that a press that starts on the box opens no Sheet wherever it's let go. Then the Coder fixes it, and the Test Planner adds the release to ATT-13.8's Then.
  - **Lean:** defer it. It takes a deliberate press, slide and release on a 12 px box. The Sheet that opens is the Card's own, and opening it writes nothing.
  - **Ruled** (Nathan, 2026-12-20): deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md).
  - **Landed** (Nathan, 2026-12-20): in its "Epic 4 Story 4" section, written by the QA Engineer. ATT-13.8's test stays as it is.
- **DRAG-7.38's tests can't tell the modal's close from a close the refused check's resync might cause by itself** (raised by the Test Reviewer in Phase 6, the first pass on the new tests; touches the test plan).
  - **What it is:** both DRAG-7.38 tests reach the reload through a refused check in the modal, and the resync it sets off reloads the board. The modal closing then shows P is drawn as a Stub only if a refused check in the modal leaves the modal open by itself. No test shows that.
  - **The reviewer's reading:** that would be a variant of DRAG-7.23, not a gap in DRAG-7.38, whose Then holds as written.
  - **Options:**
    - leave it: DRAG-7.38 proves its case;
    - the Test Planner adds a DRAG-7.23 variant, a refused check in the modal with the modal left open, and the QA Engineer automates it.
  - **Lean:** the variant. It's one short test on DRAG-7.38's board, and it makes DRAG-7.38's close mean what it says.
  - **Ruled** (Nathan, 2026-12-20): deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md), as the variant to add there. DRAG-7.38's tests stay as they are.
  - **Landed** (Nathan, 2026-12-20): in the same section, written by the QA Engineer.
- **The forced-stop cases don't run their shared details with the refused check as the cause** (raised by the Test Planner at close; touches the tests).
  - DRAG-6.15, DRAG-6.16, DRAG-6.22, DRAG-6.25, DRAG-6.26 and DRAG-6.27 now name the refused check as the fourth resync (Scope, "At close"). Their tests' cause loops run the first three only (Results, Phase 6, DRAG-6.38).
  - The refused check's own cases, DRAG-6.37 and DRAG-6.38, are tested. Not yet run with it: DRAG-6.26's click, next-drag and lifetime details, DRAG-6.27's flash window, and DRAG-6.15's and DRAG-6.16's section and modal drags. DRAG-6.22 and DRAG-6.25 may be carried by DRAG-6.37's and DRAG-6.38's tests.
  - **Ruled** (Nathan, 2026-12-20): deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md).
  - **Landed** (Nathan, 2026-12-20): in its "Epic 4 Story 4" section, written by the Test Planner. Whichever of the four `Automated` cases the coverage review finds short goes `Open`, routed there.
- **DRAG-6.22's "the preceding drag" reads two ways for a refused check** (raised by the Test Reviewer in [the coverage review](../../audits/coverage-review-story-4-stub-checkboxes.md), Gaps 1; touches the test plan).
  - **What it is:** DRAG-6.22 now lists the refused check, "including when the preceding drag has already been released or cancelled". A check isn't made by a drag. The clause may mean only the drag whose write failed, which a check has none of, or any drag ended before the resync lands, which is how the suite runs it for the other three causes.
  - **Where it stands:** DRAG-6.22 goes `Open`, routed to Drag Automation Hardening's "Epic 4 Story 4" section. DRAG-6.37's test, "DRAG-6.37: a refused check with no drag running resyncs the board silently, and keeps nothing from the preview", proves the bullet's base.
  - **Options:**
    - the Test Planner rules the first reading. Then DRAG-6.37's test, stamped DRAG-6.22, proves the case, and the Reconciler writes it `Automated` from the reviewer's verdict;
    - the second reading: a test with a drag picked up after the click and ended before the refusal lands, in the hardening story;
    - leave it with the hardening entry, and read it there.
  - **Lean:** leave it with the hardening entry. The reviewer calls it low priority, and that entry already holds DRAG-6.22's gap.
  - **Ruled** (Nathan, 2026-12-21): left with the hardening entry, and read there. DRAG-6.22 stays `Open`.
  - **Landed** (Nathan, 2026-12-21): in [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md)'s "Epic 4 Story 4" section, on the forced-stop entry's DRAG-6.22 verdict.
- **A proposed internal mapping for DRAG-6.27** (the Test Reviewer, [the coverage review](../../audits/coverage-review-story-4-stub-checkboxes.md), Proposed Internal Mappings 1; needs Nathan's approval).
  - **The test:** `client/src/components/workflow/useBoardDnd.test.ts`, "useBoardDnd: a Stub’s checkbox", "stops a drag running when its refusal lands, with the failed write’s cause, before the reload". It shows a check's refusal mid-drag reports the failed write's cause before the reload. `useForcedStop.test.ts`'s approved DRAG-6.27 tests run the window on that report.
  - **What it leaves:** no test shows the check's reload reaching the window's reload start and board draw. The reviewer says approval alone wouldn't make DRAG-6.27 `Automated` without you accepting that link.
  - **Options:** approve it, and accept the link; or decline, and leave DRAG-6.27 `Open` for the hardening story's surface run, the cause loop gaining the check.
  - **Lean:** decline. The surface run proves the clause whole, and it's the same fix the hardening entry names for DRAG-6.26's other details.
  - **Ruled** (Nathan, 2026-12-21): declined. DRAG-6.27 stays `Open`, for the hardening story's surface run.
  - **Landed** (Nathan, 2026-12-21): the decline is noted on the forced-stop entry's DRAG-6.27 verdict, in the same section.
- **A candidate new case: a check on a Stub whose drop is still in flight keeps the drop's place** (the Test Reviewer, [the coverage review](../../audits/coverage-review-story-4-stub-checkboxes.md), Candidate New Cases 1; touches the test plan).
  - **The rule:** wiki board-drag-interaction §10, "The Stub's place in the list doesn't change", with the second write's sequencing. No case names a check on a Stub whose drop hasn't answered. `useBoardDnd.test.ts`'s "keeps the parent and slot of the Stub’s drop still in flight, laying the status over them" tests it, with no ID.
  - **Reachable at the surface:** drop a Stub elsewhere in its section with the answer held, then click its box.
  - **Options:** defer it to Drag Automation Hardening, for a Test Planner case and a test there; or take it into this story.
  - **Lean:** defer it. The path works and has a Vitest test; the case adds a surface proof.
  - **Ruled** (Nathan, 2026-12-21): deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md).
  - **Landed** (Nathan, 2026-12-21): in its "Epic 4 Story 4's close" section, as a candidate case for the Test Planner.
- **DRAG-6.38's column test reads "the server-saved order" from the board before the drag** (the Test Reviewer, [the coverage review](../../audits/coverage-review-story-4-stub-checkboxes.md), Test Quality Concerns 2; the test is counted).
  - `tests/ui/stub-checkbox-writes.spec.ts`'s column-drag test compares the reloaded order with the one the board drew before the drag. `drag-forced-stop.spec.ts` compares it with the known `SERVER_COLUMNS`. Both observe through the app, and nothing else reorders the columns.
  - **Options:** leave it; or compare with the stored column order read through the API.
  - **Lean:** leave it, as the reviewer leans.
  - **Ruled** (Nathan, 2026-12-21): left as it is, and dropped. The order is observed through the app, and nothing else reorders the columns.

## Living-docs handoff

*Known since planning: the superseded passage and the six revised cases. From Triage: the box's look.*

- **Planned passages now built:** each was checked against the code on 2026-12-20.
  - item-attachment §12: "A Stub row carries a checkbox that sets the Stub's own status", "Checking the box sets the Stub's own status to Done", "Under a parent whose effective status is Done, a Stub's box is checked and can't be changed" and "The box is a control, not part of the drag" (Phase 4).
  - item-status §4.6: "The board never offers an Attached item a status earlier than its parent's effective status" (Phase 4).
  - board-drag-interaction §5a: "Both Stub-row copies draw the Stub's checkbox" (Phase 4, and Phase 5 for a re-drag's copies).
  - board-drag-interaction §9: "The modal's rows carry each Stub's checkbox" (Phase 4), and "The modal also closes when the board draws its Card as a Stub" (Phase 5).
  - board-drag-interaction §10: "A click on a Stub's checkbox is previewed, reconciled and failed as a drop is" (Phase 4).
- **Passages superseded:**
  - board-drag-interaction §10's "Three resyncs can land while the user is dragging" and "Each of the three resyncs shows it", which the checkbox's passage replaces now that it's built.
  - item-attachment's Open question "How a Stub's checkbox looks (§12)": the PO writes the look it names as the rule (Triage, Nathan, 2026-12-20).
- **Implementation passages to place:** none.
- **Test-plan cases affected:** DRAG-6.15, DRAG-6.16, DRAG-6.22, DRAG-6.25, DRAG-6.26 and DRAG-6.27, each revised for the fourth resync (Scope).
- **Vitest tests whose assertions or setup changed:**
  - `itemWriteReconciliation.test.ts`'s ATT-1.25 test, rewritten to the reworded Given: `C`'s checkbox writes, with `C1` and `C2` under it, where it set Card `P`'s status (Phase 4).
  - `HierarchyModalContext.test.ts`'s `storeOver` helper passes `NO_PLACEMENTS` for the store's new parameter. Its four tests carry no ID (Phase 5).
  - `useBoardDnd.test.ts`'s `ZERO_CLOCKS`, moved unchanged from a describe to the file's top so the new re-drag describe shares it (Phase 5).
  - No other existing Vitest test changed. The story's other test changes are new tests, and the imports and contexts they need.
- **Wiki sections added, changed, moved or removed** (PO, at close):
  - **Markers cleared** (Nathan, 2026-12-20: Story 4's development is complete, so every Story 4 passage is built, not only the §9 close listed above): item-attachment §12's four checkbox passages, item-status §4.6's G11 passage, and board-drag-interaction §5a's copies passage, §9's close and rows passages, and §10's checkbox passage. No section was added, moved or removed.
  - **Changed, board-drag-interaction §10:** the two superseded sentences now read "Four resyncs can land while the user is dragging", naming a refused Stub-checkbox write's as the fourth, and "Each of the four resyncs shows it". The checkbox passage's replacement note is gone.
  - **Changed, item-attachment §12:** the box is the browser's own checkbox, and one that can't be changed is the browser's disabled checkbox, greyed (Triage). Its Open question, "How a Stub's checkbox looks (§12)", is removed. The done look's Open question stays.
