# Epic 4 Story 4 — Stub Checkboxes

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned from 2026-12-18 by the Architect · **Status:** in progress. Phases 1–5 are committed (Phase 5: `4dfa42fb`). Triage is ruled (Nathan, 2026-12-20), apart from B13's skipped variants, which are with him and the QA Engineer. Phase 6, the handoff and verification, is next · **Sequenced:** after Stories 1–3 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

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

## Inbound deferrals

- **ATT-1.25 has no surface test, and this story closes it** (Story 2's plan, Triage, "Phase 7d, the weighing"; Nathan, 2026-12-09). The case stays `Open` until then.
  - **Where:** `docs/test-plans/item-attachment/att-1-free-attached-state.md`, ATT-1.25. Its only carrier is `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.25 test, which is partial: it folds a parent's status answer and reads the effective-status reader. It doesn't check that P is in the Done column, the Given before the write, or the rows as drawn.
  - **The clause no test checks:** the Then sets P's status "by a write that isn't a drag, such as its Sheet's". When Story 2 closed, the board had no such write. The Sheet writes the title, the description, the parent and the attachment, and a drag is the only status write for a Card.
  - **The fix:** a surface test of ATT-1.25 through the non-drag status write this story adds, with each Stub row's done look read from `data-done` (`tests/helpers/boardDragSurface.ts::doneLook`). If the checkbox only sets a Stub's own status, and no write reaches a parent's, the case's wording goes to the Test Planner at grooming.
  - **Highest level touched:** the test plan, and possibly the wiki. Item-sheet's Open questions leave unsettled whether the Sheet shows or sets an item's status.
  - **Owner:** the QA Engineer for the test; the PO first, if the Sheet's status question needs ruling.
  - **Ruled** (Nathan, 2026-12-18, D3): the Sheet isn't changed, so the checkbox is the write. The Test Planner rewords ATT-1.25 around a Stub with Stubs of its own, whose checkbox is a status write to a parent that isn't a drag. The case's Card half, a Card set Done and back by such a write, goes to Story 5 (roadmap, Story 5).
- **Nathan's fuller hands-on pass over Story 2's board, once the checkbox is built** (Story 2's plan, Phase 7a; Nathan, 2026-12-09). His quick pass in Story 2 found nothing, and he holds the fuller one for after this story.
  - **What it covers:** reordering the Backlog list and dropping into it from a column; completing a few items and reading the Done list's order; dragging within the Done list; and setting a Card with Stubs to Done and back. With the checkbox, it adds checking and unchecking Stubs.
  - **When:** in this story's own hands-on step, once the checkbox is built. A finding goes to this story's Triage.
  - **Owner:** Nathan.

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
  - Each reads a row's done look through `tests/helpers/boardDragSurface.ts::doneLook`, and the box's state from the input's `checked` and `disabled` (D6).
  - DRAG-6.36–DRAG-6.38 and DRAG-3.46 hold or refuse a write's answer.
  - B13's twelve variants in `tests/ui/drag-descendants-placement.spec.ts`, skipped since Phase 4, come back unskipped once Nathan and the QA Engineer settle the spec (Triage).

Then the coverage review.

### Phase 7 — Close

Triage, the story's audit and its fix batches, and Nathan's sign-off (the checklist's steps 6–8). Every Inbound deferral is done, or re-routed to a destination that names it.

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
  - **Open:**
    - Nathan is taking DRAG-4.40's case question (Review log, the Test Reviewer's first pass) to the Test Planner. Until it's answered, the three foreign-stub-from-below variants stay.
    - Phase 6's full suite is the first run with B13 back in beside every other spec.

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

## Living-docs handoff

*Known since planning: the superseded passage and the six revised cases. From Triage: the box's look.*

- **Planned passages now built:** board-drag-interaction §9's "The modal also closes when the board draws its Card as a Stub" (Phase 5).
- **Passages superseded:**
  - board-drag-interaction §10's "Three resyncs can land while the user is dragging" and "Each of the three resyncs shows it", which the checkbox's passage replaces once it's built.
  - item-attachment's Open question "How a Stub's checkbox looks (§12)": the PO writes the look it names as the rule (Triage, Nathan, 2026-12-20).
- **Implementation passages to place:**
- **Test-plan cases affected:** DRAG-6.15, DRAG-6.16, DRAG-6.22, DRAG-6.25, DRAG-6.26 and DRAG-6.27, each revised for the fourth resync (Scope).
- **Vitest tests whose assertions or setup changed:**
  - `itemWriteReconciliation.test.ts`'s ATT-1.25 test, rewritten to the reworded Given: `C`'s checkbox writes, with `C1` and `C2` under it, where it set Card `P`'s status (Phase 4).
  - `HierarchyModalContext.test.ts`'s `storeOver` helper passes `NO_PLACEMENTS` for the store's new parameter. Its four tests carry no ID (Phase 5).
- **Wiki sections added, changed, moved or removed** (PO, at close):
