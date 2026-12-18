# Epic 4 Story 4 — Stub Checkboxes

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned from 2026-12-18 by the Architect · **Status:** planning. D1–D3 are ruled (Nathan, 2026-12-18), and D4–D6 and the phases wait for his approval. Phase 1, with the PO's Open questions, comes after it · **Sequenced:** after Stories 1–3 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Stub has a checkbox that sets its own status, within what its parent's status allows. Checking it sets the Stub Done, and unchecking it sets the Stub to its parent's effective status (D2). The box shows the Stub's effective status, and a Stub under a Done parent can't be unchecked (G11's UI half). It builds G11 and G12 at the surface, and the answer to Q18 (D1).

Story 1 gives an attached item a status the API can set, and a server-computed effective status. Story 2 draws a Stub by its effective status. This story adds the control, and no server change is expected (D4). It also takes the Inbound deferrals: the groundwork the checkbox would otherwise copy, two board findings from Story 2's audit, ATT-1.25, and Nathan's hands-on pass.

**Out of scope:**
- **A checked Stub sinking below its unchecked siblings** (D1). The roadmap's Story 8 weighs it.
- **The Sheet's status** (D3). The Sheet shows and sets none, and its children list gets no checkbox. The Work Item Detail & Chat UI epic designs the Sheet.
- **A Card's checkbox.** A Free Quick Item's Card gets one in Story 5 (G13), which takes ATT-1.25's Card half.
- **A parent that completes itself** when its last Stub is checked: Story 6 (G19).
- **The done look's final design,** and whether a Card has one: [Board Rework](../tech-debt-stories/board-rework.md).

## Wiki rulings carried here

Each is ruled in the roadmap. Story 1's wiki passages state the server half (wiki item-status §4.6 and §5) and leave the surface for this story.

- **The UI omits status choices earlier than the parent's effective status (G11, UI half).** The API accepts and stores an earlier status for the child, and the UI doesn't offer one. Touches wiki item-status §4.6 and §5, and wherever the Stub's checkbox is described (item-attachment §12, board-drag-interaction §9). The Sheet's children list gets no checkbox (D3).
- **A checked Stub is drawn as done within its parent's Card (G12 at the surface).** Story 2 draws a Stub as done by its effective status, struck through and muted. This story gives it the checkbox that sets its status.
- **What the checkbox shows** (Nathan, 2026-12-06). A checked box means the item is done, and the row keeps Story 2's strike and muted look beside the check. An unchecked box looks the same whether the Stub is effectively Backlog or effectively Active, with plain text that's neither muted nor struck through.

## Scope

- **Wiki passages** *(the PO fills these in, Phase 1; each a `**Planned:**` passage)*. Expected:
  - wiki item-attachment §12: a Stub row's checkbox, what it shows, what checking and unchecking set (D2), when it can't be changed, and that a check leaves the Stub where it is (D1);
  - wiki item-status §4.6 and §5: G11's UI half, that the UI offers no status earlier than the parent's effective status;
  - wiki board-drag-interaction §9: the modal's rows carry the checkbox, and whether the modal closes when its Card becomes a Stub (Open questions);
  - wiki board-drag-interaction §10: the checkbox's write previews and fails as a drag's does (Open questions).
- **Test-plan cases** *(the Test Planner, Phase 2)*: to be filled in. ATT-1.25 is in Scope, reworded (D3).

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

D1–D3 are ruled by Nathan, 2026-12-18, for this story. None is likely to be the final answer, and none forecloses a fuller one: a later answer needs no data change. The roadmap's Story 8 weighs whether to re-decide each before the epic closes, or defer the decision to another home. D4–D6 are the Architect's, for Nathan's approval with the plan.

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
  - **The pending marker** is a `Placement` with `slot: 'existing'` and the new status. `itemListOps.ts::renderedStatus` already reads a placement's status, so the effective-status store draws the Stub and its Attached descendants by the new status from the click (wiki item-attachment §12: "a previewed item counts with the status its preview shows"). `Placement.status`'s comment, which says the field is omitted for a Stub's own list, changes with it.
  - **Why a move and not an edit:** the board's writes share one tracker. A `PUT` from the board would need a second send beside `sendItemMove`, a copy of its tracking.
- **D5. What the box shows and what a click sets come from one pure function.** *The Architect's.* `stubCheckOf` in `client/src/lib/effectiveStatus.ts`, beside the walk, reads the Stub and the parent it's drawn under:
  - **checked** when the Stub's effective status is Done (Nathan, 2026-12-06: a checked box means the item is done);
  - **can change** when the parent's effective status isn't Done (G11's UI half);
  - **sets** `done` when unchecked, and the parent's effective status when checked (D2).

  The row reads it through `EffectiveStatusContext`, as the done look does, so every pending write and the live ghost count. It's #40's first new caller.
- **D6. The box sits in the Stub row, apart from its drag handle, and its handler reaches the row as `onCardClick` does.** *The Architect's.*
  - **Where:** in `client/src/components/StubRows.tsx::AttachedChildRow`, the row a Card's section and the hierarchy modal both draw. It sits beside the button that carries the drag listeners and the Sheet's click, not inside it, so a press on the box starts no drag and a click on it opens no Sheet. Whether the static rows, the ghost and the carried copy draw the box follows the PO's answer (Open questions).
  - **Its size and place:** the box fits the row's line, as the type pill does (`TypePill.tsx`'s `fitsLine`), so no row's height changes: the drag's bands and the overflow math read row sizes. It sits at the row's leading edge, after the indent, clear of the row's center, where `tests/helpers/dragGesture.ts::pickUp` presses.
  - **The handler:** `onStubCheck(itemId, status)`, a field of #36's shared `CardListRenderProps` beside `onCardClick`, through `KanbanCard.tsx`, `SectionRows` and `HierarchyModal.tsx`. No new context, so `BoardView.tsx`'s provider tower stays as it is.
  - **For tests:** a real checkbox input, with an accessible name that names the Stub, so a spec reads `checked` and `disabled` from the element. The done look stays on `data-done`.

### Phase 1 — The wiki *(PO)*

The PO answers the Open questions, writes D1–D3 and G11's UI half in as `**Planned:**` passages, and fills in Scope's wiki passages. Nothing in the code changes.

- **wiki item-attachment §12:** the checkbox. What it shows (Nathan's 2026-12-06 ruling), what checking and unchecking set (D2), when it can't be changed, and that a check leaves the Stub where it is (D1).
- **wiki item-status §4.6 and §5:** G11's UI half.
- **wiki board-drag-interaction §9:** the modal's rows, and the modal's close (#1).
- **wiki board-drag-interaction §10:** the checkbox's preview and failure.
- **The box as a control,** and how a box that can't be changed looks: a rule, or a working placeholder under an Open question.

**Stop:** Nathan reviews the passages.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes `Planned` cases for Phase 1's passages, and fills in Scope's cases.

- **Checking and unchecking:** under an Active parent and under a Backlog parent (D2); a Stub's own Attached descendants drawn by it; and the position kept (D1).
- **Under a Done parent:** every Stub checked, and no box can be changed. When the parent goes back, a Stub that's Done on its own stays checked (wiki item-status §5's example).
- **The control:** a press on the box starts no drag, and a click on it opens no Sheet.
- **The preview and a failure:** the box is drawn from the click, and a refusal draws it back as stored.
- **ATT-1.25, reworded** around a Stub with Stubs of its own (D3). Its Card half goes to Story 5 (roadmap, Story 5).
- **#1's close,** if the PO rules it in. **#22's pending window,** if board-drag-interaction §5a's rule needs a case for it (Inbound deferrals).

**Stop:** Nathan reviews the cases.

### Phase 3 — Groundwork *(Coder)*

Three changes that change no behavior, so existing tests stay green unchanged.

- **The answer fold** (Story 1's audit): one fold in `useItemManagement.ts`, which `writes.complete`, `handleCreateItem` and `foldSheetAnswer` call with their own `recorded`, `newer` and `sent`.
- **The card lists' render props** (#36): a `CardListRenderProps` type that `StatusColumn`, `BoardColumn` (both declarations), `CardList`, `WorkphaseCardList` and `UnsortedBucket` extend, and one `cardProps` spread in `BoardView.tsx`. The droppable props' two declarations share one type too. D6's handler then joins in one place.
- **The effective-status walk** (#40): `lib/hierarchy.ts::getAncestors` takes a lookup, and `effectiveStatusOf` folds `laterStatus` over its Attached chain. `getAncestors`' other callers, the project sidebar's among them, keep their behavior.

**Stop:** the gate, the E2E run the stop takes, review and commit.

### Phase 4 — The checkbox *(Coder)*

- **D5's `stubCheckOf`,** with its Vitest tests.
- **D6's box** in `AttachedChildRow`, and `onStubCheck` through `CardListRenderProps`, `KanbanCard.tsx`, `SectionRows` and `HierarchyModal.tsx`.
- **D4's write:** `BoardView.tsx`'s handler sends `{status}` through `sendItemMove`, with D4's pending marker. `sendItemMove`'s header and `workflow/AGENTS.md`'s "Sending a move" name the checkbox as a caller.
- **Vitest:** the box drawn from the click, the answer folded, a stale answer dropped after a second click, a refusal's reload, and a box that can't be changed under a Done parent.

**Stop:** the gate, the E2E run the stop takes, review and commit. A drag spec that fails once the box is in goes to Nathan, and the test isn't changed to make it pass.

### Phase 5 — Story 2's two board findings *(Coder)*

- **The re-drag preview** (#22): the pickup's drawn status rides in `carried`, and `itemListOps.ts::effectiveStatusReader`'s `linkOf` reads it for the carried id. The checkbox makes this reachable by a click and then a drag before the answer, as well as by a drop.
- **The modal's close** (#1), as the PO rules. If it closes, `HierarchyModalContext.ts::useHierarchyModalStore` also closes when its Card is drawn as a Stub (`renderedIsStub(card, placements)`), so a pending attach closes it too.
- **Vitest tests** for both.

**Stop:** the gate, the E2E run the stop takes, review and commit. Then **Nathan's hands-on pass** (Inbound deferrals): Story 2's board, with checking and unchecking Stubs. A finding goes to Triage.

### Phase 6 — Handoff and verification *(Coder, PO, Test Planner, QA Engineer)*

Steps 1–5 of `.claude/guides/story-done-checklist.md`: the Coder writes the living-docs handoff, the PO clears the built passages' markers, and the Test Planner applies the handoff. The QA Engineer writes the Playwright tests for Scope's `Open` cases, ATT-1.25's surface test among them. Each reads a row's done look through `tests/helpers/boardDragSurface.ts::doneLook`, and the box's state from the input (D6). Then the coverage review.

### Phase 7 — Close

Triage, the story's audit and its fix batches, and Nathan's sign-off (the checklist's steps 6–8). Every Inbound deferral is done, or re-routed to a destination that names it.

## Code map

| Symbol | Carries |
|---|---|

## Results

## Review log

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

## Open questions

- **For the PO: does the hierarchy modal close when its Card becomes a Stub?** Story 2's audit #1, in Inbound deferrals. The audit leans yes: read board-drag-interaction §9's "gone" as including a Card now drawn as a Stub.
- **For the PO: the checkbox is a control.** A press on it starts no drag, and a click on it opens no Sheet, as for the overflow row's count (board-drag-interaction §9). Whether the ghost and the carried copy draw the box, and that it takes no input there.
- **For the PO: the checkbox's preview and failure.** The Architect's lean: as a drag's (board-drag-interaction §10). The box and the done look show from the click, and a refusal rolls them back (D4).
- **For the PO: how a box that can't be changed looks** (D2, under a Done parent). Either a rule, or a working placeholder under the Open questions, as the done look is.

## Triage

## Living-docs handoff

- **Planned passages now built:**
- **Passages superseded:**
- **Implementation passages to place:**
- **Test-plan cases affected:**
- **Vitest tests whose assertions or setup changed:**
- **Wiki sections added, changed, moved or removed** (PO, at close):
