# Epic 4 Story 4 — Stub Checkboxes

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub · **Status:** stub; groomed when the epic reaches this story · **Sequenced:** after Stories 1–3 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Stub has a checkbox that sets its own status, within what its parent's status allows. The roadmap's Story 4 entry holds the scope.

Story 1 gives an attached item a status the API can set, and a server-computed effective status. This story adds the control.

## Wiki rulings carried here

Each is ruled in the roadmap. Story 1's wiki passages state the server half (wiki item-status §4.6 and §5) and leave the surface for this story.

- **The UI omits status choices earlier than the parent's effective status (G11, UI half).** The API accepts and stores an earlier status for the child, and the UI doesn't offer one. Touches wiki item-status §4.6 and §5, and wherever the Stub's checkbox is described (item-attachment §12, board-drag-interaction §9, item-sheet's children list).
- **A checked Stub is drawn as done within its parent's Card (G12 at the surface).** Story 2 draws a Stub as done by its effective status, struck through and muted. This story gives it the checkbox that sets its status.
- **What the checkbox shows** (Nathan, 2026-12-06). A checked box means the item is done, and the row keeps Story 2's strike and muted look beside the check. An unchecked box looks the same whether the Stub is effectively Backlog or effectively Active, with plain text that's neither muted nor struck through.

## Inbound deferrals

- **ATT-1.25 has no surface test, and this story closes it** (Story 2's plan, Triage, "Phase 7d, the weighing"; Nathan, 2026-12-09). The case stays `Open` until then.
  - **Where:** `docs/test-plans/item-attachment/att-1-free-attached-state.md`, ATT-1.25. Its only carrier is `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.25 test, which is partial: it folds a parent's status answer and reads the effective-status reader. It doesn't check that P is in the Done column, the Given before the write, or the rows as drawn.
  - **The clause no test checks:** the Then sets P's status "by a write that isn't a drag, such as its Sheet's". When Story 2 closed, the board had no such write. The Sheet writes the title, the description, the parent and the attachment, and a drag is the only status write for a Card.
  - **The fix:** a surface test of ATT-1.25 through the non-drag status write this story adds, with each Stub row's done look read from `data-done` (`tests/helpers/boardDragSurface.ts::doneLook`). If the checkbox only sets a Stub's own status, and no write reaches a parent's, the case's wording goes to the Test Planner at grooming.
  - **Highest level touched:** the test plan, and possibly the wiki. Item-sheet's Open questions leave unsettled whether the Sheet shows or sets an item's status.
  - **Owner:** the QA Engineer for the test; the PO first, if the Sheet's status question needs ruling.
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

## Open questions

- **For Nathan, with Story 3 (Q18, Q26):** where a checked Stub shows in its parent's list. A checked Stub either sinks below its unchecked siblings and returns to its place when unchecked, or stays where it is, drawn as done. Which position a Card's list reads (Q26) settles it, so it waits for Story 3.
- **For the PO:** whether the checkbox alone moves up into Story 2, if it's wanted sooner (roadmap, Story 4).

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-12-06:** Nathan ruled what the checkbox shows, alongside Story 2's done-look placeholder. It's in Wiki rulings carried here. The G12 line now says Story 2 draws a Stub by its effective status (Story 2's D4), not its own.
- **2026-12-09:** ATT-1.25 routed here from Story 2 (Nathan). It's in Inbound deferrals.
- **2026-12-09:** Nathan's fuller hands-on pass over Story 2's board routed here from Story 2. It's in Inbound deferrals.
- **2026-12-10:** Story 2's audit findings #1, #22, #36 and #40 routed here (Nathan). They're in Inbound deferrals.
