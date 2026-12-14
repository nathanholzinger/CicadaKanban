# Code Quality Audit: Epic 4 Story 2, the Board Under the Status Model

## Range and scope

- **Range:** `epic-4-story-1-audited..b8a015f9`, 17 commits. The base tag sits on `e2e3ec85`, the commit that added Story 1's audit report, one commit after that audit's end (`1efb7355`). `e2e3ec85` also changed root `AGENTS.md` (the fused `labels`/`chat_threads` table row split, and the `scripts/` line). No pass read it; the orchestrator checked both edits against the code, and both are true.
- **What the range holds:**
  - Story 1's audit fix batches 1–9 (`e072347f`..`3a0312f9`, [`story-1-audit-fixes.md`](../archive/story-1-audit-fixes.md), which closed without an audit of its own): the drag guard on a Done or Backlog item's stale workphase, the server text and test fixes, the `itemHierarchy.ts` split into `itemCreate.ts` and `itemWriteRecords.ts`, the board read model (`boardContents.ts`), the client list-membership rule, the E2E helper moves and migration 0013.
  - `e5bc21d6` and `3c1ebea8`, which closed Story 1 and planned Story 2.
  - Story 2's Phases 3–7e: the pickup derivation (`dragPickup.ts`), the shared column frame, `BoardView.tsx`'s state moved out, the Backlog list's drag, the Done list's order and zoom, a Stub's done look and the client's effective-status walk, the docs checker's `test-title` rule, and the surface tests.
- **Files:** 166 to read, with 273 moved lines left out. The working tree held uncommitted plans and test plans only, which no pass reads.
- **The split:** the script's default config (`scripts/audit-scope/config.mts`), 23 instances:

| Pass | Instances (files, changed lines, removal sites) |
|---|---|
| Correctness & Security | C1 (20, 641, 15), C1t (18, 972, 5), C2 (8, 319, 1), S1 (16, 1583, 7), S1t (14, 492, 65), E2E (35, 1182, 19), T (11, 180, 1) |
| Consistency & Drift | C1 (26, 723, 15), C1t (20, 980, 5), C2 (10, 326, 1), S1 (22, 1597, 7), S1t (34, 513, 65), E2E (42, 1191, 20), T (12, 181, 1) |
| Duplication & Abstraction | client-src (25, 798, 16), client-tests (21, 1134, 5), server (30, 2075, 72), E2E (35, 1182, 19), T (11, 180, 1) |
| File Responsibility | client (27, 1662, 17), server (15, 2005, 66), E2E (12, 1085, 11), T (3, 115, 0) |

S1's and the server instances' line counts are mostly the generated `0013_snapshot.json` (1,261 lines) and `apiCompatibility.test.ts.snap`.

**Files marked read whole (57):**
- **Client:** `BoardDragRoot.tsx`, `WorkphaseManagerPanel.tsx` and its test, `workflow/EffectiveStatusContext.ts`, `workflow/HierarchyModalContext.ts` and its test, `workflow/dragPickup.ts` and its test, `lib/effectiveStatus.ts` and its test (new); `BoardView.tsx`, `boardBadges.tsx`, `workflow/itemListOps.ts`, `workflow/popSession.ts`, `workflow/useBoardDnd.ts`; the tests `HierarchyModal`, `KanbanCard`, `StatusColumn`, `dragBands`, `dragCollision`, `dragRegions`, `dragRequest`, `itemListOps`, `itemWriteReconciliation`, `placement`, `popSession`, `useItemManagement`.
- **Server:** `0013_done_items_hold_no_position.sql`, `0013_snapshot.json`, `lib/attachedChild.ts`, `lib/boardContents.ts`, `lib/itemCreate.ts`, `lib/itemWriteRecords.ts` (new); `lib/itemHierarchy.ts`; the tests `fixtures.ts`, `lib/attachedChild.test.ts`, `lib/partitionActiveItems.test.ts` (new), `lib/statusMigration.test.ts`, `routes/items.positioning.test.ts`, `routes/items.workphase.test.ts`, `contracts/compatibilityCases.ts` and `apiCompatibility.test.ts.snap`.
- **E2E:** `helpers/boardViewport.ts`, `ui/stub-done-look.spec.ts` (new); `helpers/boardDragScenario.ts`, `helpers/boardDragSurface.ts`; the specs `board-status-lists`, `drag-5-stub-detach`, `drag-7-hierarchy-modal`, `drag-attach-placement`, `drag-backlog-list`, `drag-band-contracts`, `drag-locked-contexts`, `drag-stub-column-drops`.
- **Tooling:** `scripts/check-docs/extract.mts`, `check.test.mts`, `extract.test.mts`.

## How it ran

- **The passes ran cold,** each with its scope file only: no plan, no earlier audit, no wiki page. They ran on 2026-12-09 and 2026-12-10, in waves. Five drift instances were stopped once each by the usage limit and resumed where they stopped.
- **Re-traced by hand:** the one correctness Fix Now (#1); correctness-E2E's Fix Now candidate (the DRAG-1.17/1.18 Board-origin fixture), which the re-trace moved to the Watch List (#23); every drift Fix Now's code lines; and the notes the passes left for one another, which settled #6, #7, #13 and #14 and ruled out three more (Informational).
- **What the merge step read:** Story 2's plan (Inbound deferrals, Triage, Amendments, the Living-docs handoff and the Code map); Story 1's audit-fixes plan (archived; its Triage, Handoff and Close-out); the roadmap's Story 4 and Story 5 entries; `cross-project-item-moves.md` and `api-test-hardening.md` for routes they hold; the coverage review (`coverage-review-story-2-board-under-status-model.md`); and wiki board-drag-interaction §9 for #1.

### Merged into the coverage review

Each lives in the coverage review's entry and needs no Close-out row here.
- **Drift-E2E's DRAG-3.35 on `drag-backlog-list.spec.ts:502`** (the empty-Backlog test) is Test Quality Concern 1, "IDs that claim no clause of a trimmed Then".
- **Correctness-E2E's and drift-E2E's note on ATT-1.27** (`Open`, while `stub-done-look.spec.ts` carries two ATT-1.27 tests) is the review's ATT-1.27 entry: partial carriers, with the V Given deferred.
- **Duplication-E2E's note that DRAG-3.33 is titled in three files** is the review's Duplication entry.

### Matched to rulings already made, so not new findings

- **The case-ID rules don't read a conditional or summed title** (Duplication-T, which tagged it Fix Now: `extract.mts:229-248` `testTitles` against `:384-393` `isTitle`). Story 2's Triage, Phase 7a: Nathan took it, for Phase 8's fix batches.
- **`stub-done-look.spec.ts::releaseHeld` repeats `drag-backlog-list.spec.ts::releaseWhilePending`, and the copies differ** (Duplication-E2E Fix Now 1, File Responsibility E2E's note). Triage, Phase 7d's stop: taken, for Phase 8's fix batches. The pass adds that only `releaseHeld` checks that the pending mark clears, so the shared helper should keep that check.
- **The middle band aimed two ways, and a `settleOnBand` that takes `'middle'`** (Duplication-E2E Watch 7). The same Triage item: taken.
- **A reparent under a parent with no project keeps the child's project** (Correctness-S1 Watch 1, `itemHierarchy.ts:197`). Story 1's audit #4, deferred to [Cross-Project Item Moves](../planning/tech-debt-stories/hardening/cross-project-item-moves.md), entry 3, which names it.
- **"Does an item hold a place in an order" is written at five sites** (Duplication-server Watch 1). Story 1's audit #27, routed to Story 5. The roadmap's Story 5 entry names it ("Also inbound").
- **Twelve local `GET /api/items/:id` readers in the server route tests** (Duplication-server Watch 6, its read half). Deferred to [API Test Hardening](../planning/tech-debt-stories/hardening/api-test-hardening.md) from Story 1's audit, which names `readItem`. Its raw-create half is new (#35).
- **`BoardView.tsx:132-133`'s order: "answers first, so the panel clears its draft before the reload unmounts it"** (Correctness-C2's note). Story 2's Triage, Phase 3: Nathan dropped the order as implementation. The comment is also true: `loadBoard`'s state change schedules a render, and the panel's `await` continuation runs before it.

### Inbound deferrals

All eight are done: G15 and G17 (D3); C-6b (closed, D6); the stale `effectiveStatus` (D5, `itemListOps.ts::effectiveStatusReader`); `BoardView.tsx`'s state (`HierarchyModalContext.ts`, `BoardDragRoot.tsx`, the drafts in `WorkphaseManagerPanel.tsx`; the notice stays, Triage); `StatusColumn`'s frame (`boardBadges.tsx::ColumnHeader`, `ColumnBody`); the pickup derivation (`dragPickup.ts::dragStartFor`); finding #3's bound (`dragRegions.ts::boundedByOuterBody`); and F2's corpus IDs (removed in 7e).

## Findings

### Fix Now: correctness

#### 1. The hierarchy modal stays open after its Card becomes a Stub `[Correctness C1]`
- **Where:** `client/src/components/workflow/HierarchyModalContext.ts:60-67`.
- **Problem:** the store closes the modal only when its Card is gone or has no attached children. It never checks that the item is still drawn as a Card.
- **Scenario:** open the modal for Card X; click a Stub row, so its Sheet opens above the modal; reach X's Sheet and give X a parent, which attaches it (`ParentSection.tsx:38-39`). X is now a Stub under P. P's section on the board draws X's descendants as rows, and the modal still draws them too, so each item registers two rows, against `workflow/AGENTS.md`'s "each item registers one row", and dnd-kit gets two droppables per id. X has no `DRAG_CARD_ATTR` element any more, so the modal's list region resolves to nothing (`dragStructure.ts::findParentRegionKey`), and a drag from a modal row starts in P's region under the backdrop.
- **Fix:** close when the Card is drawn as a Stub too: `card && !isStub(card)`, or better through placements (`renderedIsStub(card, placements)`), so a pending attach closes it as well.
- **Wiki:** needs a PO ruling. Board-drag-interaction §9 closes the modal "when its Card is gone, or has no attached descendants left, since it would have nothing to show", and says nothing of a Card that stops being one. The lean is to read that as "gone" (a Card that is now a Stub has no Card to show) and take the one-condition fix. It's reachable only by that sequence, so it may also be deferred.

### Fix Now: comments, titles and pointers wrong about the code

#### 2. `itemListOps.ts` still says `useBoardDnd.ts` does the drag start `[Drift C1]`
- **Where:** `client/src/components/workflow/itemListOps.ts:141-142` and `:154-157`.
- **Problem:** both say `useBoardDnd.ts`'s drag start reads `renderedParentId` and `renderedIsStub`, and walks to a Stub's containing Card. Phase 3.1 moved that code to `dragPickup.ts` (`dragStartFor`, `containingCardIdOf`). `useBoardDnd.ts` imports only types from `itemListOps.ts`.
- **Fix:** name `dragPickup.ts::dragStartFor` in both places, as `workflow/AGENTS.md` already does.

#### 3. The `origin` doc says a Free Card's origin holds the workphase its row holds `[Drift C1]`
- **Where:** `client/src/components/workflow/DragSessionContext.ts:77-86`.
- **Problem:** it says a Free Card's origin carries "the workphase its row holds, which a Backlog or Done row may still hold from before". Since Story 1's batch 1, `dragPickup.ts:77` and `:135` build the origin from `drawnItem`, whose workphase is null unless the item is drawn Active. A reader would expect `isIdentity` and `toRequest` to see the stale workphase, and they don't.
- **Fix:** say the origin carries the workphase as drawn: none for a Backlog or Done item, though its row may still hold one (as `dragPickup.ts:73-76` says).

#### 4. "Column/sub-row" where the code means every card list, the Backlog and Done lists included `[Drift C1]`
- **Where:** `client/src/components/workflow/popSession.ts:206-208` ("only a column/sub-row is hoverable … `cardListAt(regions, pointer)` finds exactly those"), which is plainly wrong: `cardListAt` uses `isCardList`, which matches the `status` kind (`dragRegions.ts:141-145`). The same shorthand at `popSession.ts:9-10`, `:14-16` and `:342`; `useBoardDnd.ts:20-22` (the release path) and `:586-589` (a Free Card's drag starts "in the column or sub-row under the cursor"); `dragTuning.ts:20-25` (`popInDelayMs`); `dragChrome.tsx:136-140` (`ACTIVE_CONTEXT_OUTLINE`, which `DragCarveFrame` draws for the lists too).
- **Fix:** "card list", or "column, sub-row or status list", at each.

#### 5. `DROP_HIGHLIGHT_CLASS`'s comment names two users of the highlight, and there are three `[Drift C2]`
- **Where:** `client/src/components/boardBadges.tsx:11-13`.
- **Problem:** "a sub-row's own list applies it to itself (`CardList.tsx`); a merged column applies it to its body (`ColumnBody`)". The Backlog and Done lists also apply it to their own list: `StatusColumn` passes `droppable` to `CardList` and calls `ColumnBody` without `highlighted`.
- **Fix:** "a sub-row's, or the Backlog or Done list's, own list applies it to itself".

#### 6. `dragPickup.ts` gives the depth cap as the reason a missing containing Card can't happen `[Orchestrator, from Correctness C1t's note]`
- **Where:** `client/src/components/workflow/dragPickup.ts:34-35`.
- **Problem:** "`null` only if every ancestor up to a dangling/missing parentId is itself a Stub, which the depth cap makes unreachable in practice". The depth cap bounds how long the chain is, not whether a parent is missing; `dragPickup.test.ts:22-25` builds exactly that case. What makes it unreachable on the board is that a Stub is drawn only inside its Free ancestor's Card, which the board holds.
- **Fix:** give that reason, or say the case is a dangling reference the walk stops at.

#### 7. `itemCreate.ts`'s header says the rules are all `itemHierarchy.ts`'s `[Orchestrator, from Duplication-server Watch 3's note]`
- **Where:** `server/src/lib/itemCreate.ts:5-6`: "The rules themselves are `itemHierarchy.ts`'s, which this file imports … so a create and a move can't disagree."
- **Problem:** the refusals are imported, but `resolveCreate` (`:55-64`) restates three of the move's derivation rules: an Attached item holds no workphase (`itemHierarchy.ts:245`), naming a workphase makes the item Active (`:202-203`), and entering Active with none named takes the first (`:254, 267`). They agree today, and `items.workphase.test.ts:552-627` checks that the refusals match, not what is stored.
- **Fix:** narrow the header to the checks ("the checks are `itemHierarchy.ts`'s"), or share the derivation (#31) so the header becomes true.

#### 8. `server/vitest.config.ts` says "these three files" over six, under "Epic 1" `[Drift T + Duplication T]`
- **Where:** `server/vitest.config.ts:38-41`.
- **Problem:** six entries now sit under it, and `lib/boardContents.ts` (line 46, added by Story 1's batch 6) isn't an Epic 1 file.
- **Fix:** drop the count and the label, or move `boardContents.ts` under a heading that fits. #44's `FLOOR` constant can ride along.

#### 9. `move-item.bru` says an omitted anchor appends `[Drift T]`
- **Where:** `bruno/items/move-item.bru:24-26`: "Omit `anchorId`/`side` to append to the end of the target scope."
- **Problem:** a Free item only reparented, a Backlog item made Active, or a status-only write keeps its position (`itemHierarchy.ts` `applyHierarchyRequest`, `:414-450`). Only an item entering an order, an Attached item's scope change or a move to its own workphase appends. Lines 28-38 cover the `workphaseId` case correctly.
- **Fix:** "Omit them and an item entering a position scope is appended to its end; otherwise it keeps its position, as below."

#### 10. `HierarchyModalContext.test.ts` says it tests a gone Card and doesn't `[Drift C1t + Correctness C1t]`
- **Where:** `client/src/components/workflow/HierarchyModalContext.test.ts:46-57`, "closes when its Card has no Stubs left, and when its Card is gone".
- **Problem:** the second half calls `open('c')` on a Card with no Stubs, which the store's effect closes at once (`HierarchyModalContext.ts:62-67`), so the rerender to `[]` asserts null on a store that was never open.
- **Fix:** open it on `withStub` again, rerender with `[]`, and assert `openCardId` is null; or drop "and when its Card is gone" from the title.

#### 11. `itemListOps.test.ts` names a "Late" workphase the test doesn't have `[Drift C1t]`
- **Where:** `client/src/components/workflow/itemListOps.test.ts:91-92`.
- **Problem:** Y holds `'w2'`; no workphase is called Late here.
- **Fix:** "from workphase w2 (a non-entry one of its column) to Backlog … a drag back onto w2's column".

#### 12. Two comments in `items.positioning.test.ts` wrong about their tests `[Drift S1t]`
- **Where:** `server/tests/routes/items.positioning.test.ts:223` ("nine hundred and fifty creates would cost 1,900 requests": a Done item is one POST, `createItem({ status: 'done' })`, as lines 184 and 221 do) and `:621` ("a workphase X doesn't hold": no X; the item is `active`).
- **Fix:** "950 requests", or drop the figure; "a workphase the item doesn't hold".

#### 13. `setItemWorkphase`'s comment lists a state a write now produces `[Orchestrator, from Correctness S1t's note]`
- **Where:** `server/tests/fixtures.ts:210-212`: "for the tests of a state no write produces: an item in another workflow's workphase, or in none, …".
- **Problem:** a move with `workphaseId: null` leaves an item in no workphase: the corpus case "item explicit null workphase clears it" (`apiCompatibility.test.ts.snap:1021-1061`) and ATT-9.21.
- **Fix:** drop "or in none".

#### 14. A corpus name says a Done anchor is in scope, and it's refused for being out of it `[Orchestrator, from Correctness S1t's note]`
- **Where:** `server/tests/contracts/compatibilityCases.ts:156`, "item done anchor in scope refused for missing position".
- **Problem:** a Free Done item holds no place in the workflow's order (`itemPositionScope.ts:53`), so `anchorRefusal` answers `'outside-scope'`, and `validateHierarchyRequest` turns that into `DONE_ANCHOR_TARGET_ERROR` for a Free Done anchor (`itemHierarchy.ts:319-321`). A wrong name maps a reader to the wrong rule, as Story 1's #17 found for three others.
- **Fix:** "item Done anchor refused for missing position". The name keys its snapshot, so the snapshot's key changes with it.

#### 15. Three built passages have no wiki pointer at their enforcement site `[Orchestrator]`
- **Where and what:** the handoff's "Planned passages now built" lists them.
  - wiki item-positioning §7.4 (the Backlog column takes positioned inserts; the Done column never does) and §7.5 (the Backlog column's middle band): `client/src/components/workflow/placement.ts:176-184` carries board-drag-interaction §5 only.
  - wiki board-drag-interaction §3.1 (both stages key on the Card under the cursor in the Done list): `popSession.ts:306-309`, `cardUnderCursorCandidate`, carries none (`zoomCandidate`'s comment at `:265-268` cites §6.1).
- **Fix:** add the pointers (`.claude/guides/code-comments.md`, rule (c)).

### Fix Now: structural

#### 16. `attachedChild.test.ts` writes a row its fixture writes `[Drift S1t + Duplication server]`
- **Where:** `server/tests/lib/attachedChild.test.ts:29-31`, `db.update(items).set({ isAttached: 1 })…`.
- **Problem:** `fixtures.ts::setItemParent(id, null, true)` builds exactly this row, "a parentless row that holds the attachment flag", `.claude/guides/testing-strategy.md` ("Setting up a state the API refuses") names it, and `items.positioning.test.ts:482` uses it.
- **Fix:** call it, and drop the `eq` import.

#### 17. `sessionAt` is copied, not shared `[Duplication client-tests]`
- **Where:** `client/src/components/StatusColumn.test.tsx:12-16`, a copy of `BoardColumn.test.tsx:14, 51-53` (with `CARRIED = makeItem('x')`); `BandGuides.test.tsx:16-18` is a near-copy. Each copy has several callers.
- **Fix:** `sessionAt(contextKey, overrides)` in `client/src/test/dragFixtures.ts`, beside `makeDragSession`.

#### 18. Hand-written `getAttachedChildren` callbacks skip the real selector's rule `[Duplication client-tests]`
- **Where:** `client/src/components/HierarchyModal.test.tsx:23, 196`, `KanbanCard.test.tsx:303, 359` and `workflow/useBoardDnd.test.ts:255`: `items.filter(i => i.parentId === parentId)`.
- **Problem:** the copy has already parted from `getAttachedChildrenFrom`: no `isAttached` filter and no position sort. Today's data gives the same rows, but a case with a Free child or rows out of order would draw what the board never draws, with no error. `HierarchyModalContext.test.ts:12` and `dragPickup.test.ts:13` call the real one.
- **Fix:** `parentId => getAttachedChildrenFrom(items, parentId)`.

#### 19. `columnKeyOf` reimplements `columnForWorkphase`, and fails differently `[Duplication E2E]`
- **Where:** `tests/helpers/boardDragScenario.ts:96-98` against `tests/helpers/seed.ts:466-470`.
- **Problem:** with no matching column the helper throws a named error; the copy throws a TypeError.
- **Fix:** `columnRegionKey(columnForWorkphase(board, workphaseId).id)`, with the parameter widened to `Pick<SeededBoard, 'columns'>`. #43's 39 inline calls can then use it.

#### 20. An inline copy of `expectCentered` that reads once where the helper polls `[Duplication E2E]`
- **Where:** `tests/ui/drag-7-hierarchy-modal.spec.ts:143-147`, against `tests/helpers/overflowTree.ts:177-190`, whose comment cites this case (DRAG-7.7). The same file imports the helper and uses it at line 1130.
- **Fix:** `await expectCentered(page, modal)`.

#### 21. `pickUpTargetCard`'s body is copied at four sites `[Duplication E2E]`
- **Where:** `tests/ui/stub-done-look.spec.ts:107, 141` (new) and `drag-8-carried-branch.spec.ts:204, 336`, each copying `tests/helpers/dragTargetScenario.ts:42-44`, for the reason its comment gives (the Card has Stubs that drag on their own). `tests/AGENTS.md`: never hand-roll a gesture a helper already does.
- **Fix:** move `pickUpTargetCard` to `boardDragSurface.ts`, since it isn't about target classification, and call it at all four.

### Watch List

#### 22. A re-drag during an in-flight write previews the carried Stub's done look from its stored status `[Correctness C1]`
- **Where:** `client/src/components/workflow/itemListOps.ts:190-195`, with `EffectiveStatusContext.ts:32-40`.
- **Scenario:** drop Free Card A into the Done list; before the answer, pick A up again (drawn done) and zoom into Active Card Y. The ghost's placement has replaced A's pending marker and carries no status, so the read falls back to A's stored `active`, and the ghost and copy draw plain. The release sends no status, since `toRequest` compares with the drawn `done`, so A lands Done. The preview contradicts the result inside the pending window only.
- **Fix:** carry the pickup's drawn status in `carried` and read it in `linkOf` for the carried id.
- **Wiki:** breaks board-drag-interaction §5a ("drawn as done whenever the item would read Done where the ghost is") inside that window.

#### 23. The Board-origin variant of DRAG-1.17/1.18 starts locked in the Backlog list `[Correctness E2E, which tagged it Fix Now]`
- **Where:** `tests/ui/drag-locked-contexts.spec.ts:269-273`.
- **Problem:** X is seeded with no workphase, which under the status model makes it a Backlog item, so the pickup starts locked in the Backlog list, not at Board. It reaches Board by the distance pop-out on its way to P (the test sets `popDistancePx` 1 or 24), so by the When it is at Board and the pop-in hold is what the test checks. The re-trace found the Then still tested, hence not Fix Now. But the arm now leans on a pop-out its fixture never meant to run.
- **Fix:** seed X with `seedUnknownWorkphaseItem`, already imported, as DRAG-1.16, 3.30 and 3.43 do for a Board start.

#### 24. `drag-5-stub-detach.spec.ts` runs its live tests at the default window `[Correctness E2E + Duplication E2E]`
- **Where:** `tests/ui/drag-5-stub-detach.spec.ts:19, 532`: `BOARD_VIEWPORT` is applied only inside the skipped B18 test. `boardViewport.ts:1-5` says a spec that keeps another size says why, and B24 already needs a `scrollIntoViewIfNeeded` (line 803).
- **Fix:** `test.use({ viewport: BOARD_VIEWPORT })` at file level, or the reason.

#### 25. `stableBoxOf` returns a moving box instead of failing `[Correctness E2E]`
- **Where:** `tests/helpers/boardDragScenario.ts:116-125`. After 20 polls it returns `previous`, and `singleBandPoint` and `bandDivider` aim at it, so a slow reflow fails far from its cause.
- **Fix:** throw, as `settleOnBand` does, with the locator and the last two boxes.

#### 26. The add-workphase row: no in-flight guard, and a hand-written button pair `[Correctness C2 + Duplication client-src]`
- **Where:** `client/src/components/WorkphaseManagerPanel.tsx:34-36, 47-67`.
- **Problem:** Enter twice, or Enter then a click, before the POST answers creates two workphases of that name and two reloads. The row also hand-writes the BTN_PRIMARY/BTN_CANCEL pair that `item-detail/DetailSection.tsx:68-79::FormActions` provides, already without its `type="submit"` and disabled styling; `BoardToolbar.tsx:162-213` does the same twice.
- **Fix:** a `<form onSubmit={create}>` using `FormActions`, with a `creating` flag that disables it.

#### 27. `placement.test.ts`'s `stub` helper builds a Stub drag the pickup never produces `[Correctness C1t]`
- **Where:** `client/src/components/workflow/placement.test.ts:388-389`, and `carriedItem(null)` at `:447` and `:487`. `dragStartFor` gives a Stub's drag its Card's drawn workphase, never null, so these tests always take `regionListFor`'s fallback branch, and a regression in the member branch for a Stub in a merged column would go unseen.
- **Fix:** `workphaseId: activeWorkphase`, and `carriedItem(activeWorkphase)` at both lines.

#### 28. A create picks its default workphase before its transaction opens `[Correctness S1]`
- **Where:** `server/src/lib/itemCreate.ts:59-63`, `routes/items.ts:132-151`. A workphase deleted between the check and the insert gives an FK failure and a 500. A move re-derives inside `tx`.
- **Fix:** re-derive the default inside `tx` when the request named none.

#### 29. `GET /boards/:id` queries once per Stub parent it already holds `[Correctness S1]`
- **Where:** `server/src/lib/boardContents.ts:66`, through `effectiveStatus.ts:19-31`: `itemFactsReader()` starts empty, so each distinct Attached item's parent is a `SELECT` although `scopedItems` holds it.
- **Fix:** seed the reader's cache from `scopedItems`.

#### 30. A reindex stamps `updatedAt` on rows it didn't move `[Correctness S1t]`
- **Where:** `server/src/lib/positionResolver.ts:298-303`; recorded at `apiCompatibility.test.ts.snap:305-313` and `:2249-2266`. Each item in the reindexed scope then reads "Updated just now" in its Sheet (`ItemDetailPanel.tsx:317`).
- **Fix:** write only a row whose position changed, or leave `updatedAt` alone. No site comment says it's intended.

#### 31. A create restates the move's status and workphase derivation, and `itemHierarchy.ts` hosts the rules both share `[Duplication server + File Responsibility server]`
- **Where:** `server/src/lib/itemCreate.ts:55-64` (see #7); `itemHierarchy.ts` (485 lines) holds the validate and apply halves, the resulting-state derivation (`:43-64, 74-83, 182-268`) and the create-shared rules (`:66-72, 85-124, 164-180`), so `itemCreate.ts` imports the move primitive to reach them.
- **Fix:** an `itemWriteRules.ts` with the shared rules and a `workphaseFor({ endsAttached, status, named, workflowId })` both call. Can ride along with #7.

#### 32. "Append to this project's workflow order" is built three times `[Duplication server]`
- **Where:** `server/src/lib/itemCreate.ts:89-96` (twice, once per branch), `itemHierarchy.ts:366-367`, `server/src/db/deepSeed.ts:229-234`.
- **Fix:** `appendToWorkflowOrder(projectId, tx, reindexed, excludeId?)` in `itemPositionScope.ts`.

#### 33. The workphase a Free Active item holds is computed three times in `itemHierarchy.ts` `[Duplication server]`
- **Where:** `:251-252`, `:386-390`, `:361, 369`; and the Free-descendants filter written as the flag alone at `:145` and `:355`.
- **Fix:** `heldWorkphaseId(item)` beside `isAttachedChild`, and `not(attachedChildSql)` at both filters.

#### 34. `phase()` is copied between two server unit tests `[Duplication server]`
- **Where:** `server/tests/lib/partitionActiveItems.test.ts:7-18`, a copy of `columnRanges.test.ts:13-24`. **Fix:** a database-free helper module under `tests/lib/`.

#### 35. Forty inline raw creates in the server route tests `[Duplication server]`
- **Where:** `request(app).post('/api/items')` across 8 files, 10 in `items.workphase.test.ts` (including the new `:617-619`). **Fix:** a raw `postItem(body)` in `fixtures.ts` beside `move` and `put`, with API Test Hardening's `readItem` (the deferral above).

#### 36. Every card list's render props are declared six times `[Duplication client-src]`
- **Where:** `itemTypes`, `childCounts`, `getAttachedChildren`, `defaultExpanded`, `onCardClick` in `StatusColumn.tsx:17-25` (new), `BoardColumn.tsx:18-30` and `:205-216`, `CardList.tsx:24-30`, `WorkphaseCardList.tsx:13-18`, `UnsortedBucket.tsx:16-20`, passed by hand at `BoardView.tsx:320-367`; the droppable props twice (`CardList.tsx:31-38`, `WorkphaseCardList.tsx:19-26`); and `StatusColumn.tsx:36-58` wires its droppable as `BoardColumn.tsx:218-247`'s `ExpandedSubRow` does.
- **Fix:** a `CardListRenderProps` type each extends, one spread `cardProps` in `BoardView.tsx`, and optionally a `CardList` that takes a `droppableId`.

#### 37. The column width is spelled in three components, and the column frame sits in `boardBadges.tsx` `[Duplication client-src + File Responsibility client]`
- **Where:** `flex w-72 shrink-0 flex-col` at `StatusColumn.tsx:41`, `BoardColumn.tsx:85`, `UnsortedBucket.tsx:43`; `boardBadges.tsx` now owns `ColumnHeader`, `ColumnBody` and `DROP_HIGHLIGHT_CLASS`, more than its badges.
- **Fix:** a `COLUMN_FRAME` constant beside them, and the frame in its own `columnFrame.tsx`. Can ride along with #5.

#### 38. A region's members are worked out twice `[Duplication client-src]`
- **Where:** `useBoardDnd.ts:578-584` `regionItems`, and `placement.ts:189-191` `membersOf`. They agree, and the ruling at `useBoardDnd.ts:570-577` keeps the release list apart from the render lists, which sharing this keeps.
- **Fix:** export `membersOf`, and a `getListItems(members)` in `useItemManagement.ts`.

#### 39. `popSession.ts`'s two dwell-then-cue clocks are copies of one shape `[Duplication client-src]`
- **Where:** `heldCandidate` (`:329-340`) and `nextModalHold` (`:454-466`), with their due-time math at `:164-166, 430-431` and `:468-475`. **Fix:** `holdPhase` and `holdDueAt` helpers.

#### 40. The client's effective-status walk hand-rolls `getAncestors`' cycle-safe walk `[Duplication client-src]`
- **Where:** `client/src/lib/effectiveStatus.ts:29-43` against `lib/hierarchy.ts:169-182`. `dragPickup.ts:25-29` states the policy it misses: build on the hierarchy walk "rather than a bespoke parentId walk, so a corrupted parentId cycle in the data degrades the same way". The file's header explains why it isn't shared with the server, not why it doesn't use `hierarchy.ts`. One caller; the copies agree.
- **Fix:** a `getAncestors` that takes a lookup, with `effectiveStatusOf` folding `laterStatus` over the Attached chain.

#### 41. "A Free Done item holds no position" is tested inline twice `[Duplication client-src]`
- **Where:** `itemListOps.ts:120` and `itemWriteReconciliation.ts:35`, both citing item-positioning §6. **Fix:** a `drawnHoldsNoPosition(item, placements)` in `itemListOps.ts`.

#### 42. Client test fixtures written out by hand `[Duplication client-tests]`
- `DescendantsProjection` inputs in full in `HierarchyModal.test.tsx:26-34`, `KanbanCard.test.tsx:491-499`, `dragChrome.test.tsx:208-216`: a `projection(gap, depth, overrides)` in `dragFixtures.ts`.
- A Stub's drag session three times (`HierarchyModal.test.tsx:39-49`, `KanbanCard.test.tsx:229-234, 304-312`): `stubDragSession(cardId)`.
- `makeItem` keeps `workphaseId: 'todo'` whatever the status, so 37 overrides restate that a Backlog or Done item holds none. A judgment call: tests about a stale workphase would then say so.
- `dragCollision.test.ts`'s `CollisionSession` ten times in two shapes; `itemWriteReconciliation.test.ts`'s tracker (`:389-397`, `:445-453`), state and `completeItemWrite` calls; `rowIds` three times; `HierarchyModal.test.tsx:190-205` writing all eight props beside its `modal()` helper; `dragRegions.test.ts:135-138`; `placement.test.ts:198` beside `statusOrigin`.

#### 43. E2E repeats `[Duplication E2E]`
- The zoom tuning preset (`dragTargetScenario.ts:39`) redeclared as `ZOOM_IN` in `drag-7-modal-hold.spec.ts:179` and written inline in seven specs: a preset in `dragGesture.ts`.
- The completion-order wait 13 times in 6 specs (new at `drag-attach-placement.spec.ts:104, 226-236, 349`, `board-status-lists.spec.ts:168-172`): `seedDoneInOrder` or `completedAfter`.
- `gapBeside` (`drag-backlog-list.spec.ts:89-93`) encodes the fixture's layout, which ten other sites copy: export it.
- Repeated blocks in `drag-attach-placement.spec.ts` (`:157-171`/`:261-276`, `:82-86`/`:200-204`) and openers in `drag-7-hierarchy-modal.spec.ts` (five, each given the same new viewport line).
- The empty-list zone body in `drag-backlog-list.spec.ts:501-535` and `drag-band-contracts.spec.ts:114-156`, where only the second checks the height holds on hover: an `expectOneZone` helper.
- `{ ...POP_OUT_ONLY, popSnapMs: 0 }` 16 times and `{ ...NO_POP, popSnapMs: 0 }` 14 times; the 39 inline column-key calls (#19); the `own` status reader twice; three column-group readers; an inline carve selector at `drag-column-bands.spec.ts:483`; a gap calculation at `drag-7-hierarchy-modal.spec.ts:1092-1094`.

#### 44. The docs checker and contract tooling `[Duplication T + Correctness T]`
- `extract.mts:307-309` and `:348-350` compose the same declaring-call predicate: `declaringParts(callee)`. Three copies of the 1-based position conversion (`:79-83, 235-239, 352-353`) and a `SourcePosition` that restates `Segment`'s and `IgnoreMarker`'s fields: `positionAt`. Both can ride along with Triage's `testTitles` item.
- `check.mts:50` reports `test-title` in every test file, while the catalog reads only `TEST_ROOTS` (`report-catalog/sources.mts:13`), so the message ("the catalog … misses the case IDs and tags") would be wrong for a `scripts/` test. None triggers it today. Either say at the site that the wider set is meant (`code-readability.md` asks it of every test), or share `TEST_ROOTS`.
- The 80% floor object 15 times in `server/vitest.config.ts:42-56`: a `FLOOR` constant (rides with #8).
- `tools/api-contracts/fieldDrills.ts:146-147, 155, 177`: the baseline run and its pass check twice, which the comment at `:141-142` needs to stay the same: `ranAndPassed` and one run constant.

#### 45. Files to split when next reworked `[File Responsibility]`
- **`client/src/components/workflow/useBoardDnd.ts`** (865): the forced-stop resync and the overlay clamp are its cleanest seams (`useForcedStopResync`, `useOverlayClamp`); keep the pop and projection core together.
- **`client/src/components/BoardView.tsx`** (441): a nine-deep provider tower (`:311-392`) and the workphase reload wrappers and notice (`:134-156`): a `BoardContexts` component and a `useWorkphaseBoardSync` hook. This and `useBoardDnd.ts` grow by a context a story.
- **`client/src/components/workflow/itemListOps.ts`** (393): the rendered reads (`:97-198`) as `renderedReads.ts`, with its test file.
- **`server/tests/routes/items.positioning.test.ts`** (~1040): the `positionScope` reads (`:733-883`) and the reindex scopes (`:885-1040`) as their own files, after sharing its local readers. **`server/tests/lib/statusMigration.test.ts`** (420): the harness to a module when a third migration test arrives.
- **`tests/ui/drag-7-hierarchy-modal.spec.ts`** (1222): "Leaving the modal" (`:444-810`) as its own spec, as Story 1's audit also suggested. **`tests/helpers/boardDragScenario.ts`**: the band aims as `boardBandAims.ts`; six importers take only them.
- **`scripts/check-docs/extract.mts`** (420) and its test: the test-declaration reader (`:250-420`) as `testCalls.mts`. Triage's `testTitles` item straddles the seam.

### Informational

- **Checked, and not findings:**
  - `extract.mts::extractCode` (Duplication-T's note) has a production caller, `scripts/audit-scope/lineKinds.mts`.
  - `client/src/test/itemFixture.ts:8-9` ("It is never 'none' for an item whose project uses no workflow, which the fixture doesn't know"), which Drift-C1t tagged Fix Now, is about the fixture's own `positionScope`, and that is true. It could name its subject.
  - `itemListOps.test.ts:604` ("A Done item has no position, so it is drawn last", Correctness-C1t's note): the `'append'` slot the test sets is what an item with no position takes, so the reason holds.
  - `itemCreate.ts:67` and `itemPositionScope.ts:3-4` (Drift-S1): loose, and the function comments state the exceptions.
  - `move-item.bru:31-33` (Drift-T): "came from another workflow" applies only with a `parentId`, which the Hierarchy section covers.
- **Considered and not worth doing:** `effectiveWorkflowIdForProject`'s query per ancestor (depth-capped); `extract.mts`'s `CONDITION_MEMBERS` exemption (its trade-off is recorded at `:339-341`); the client and server effective-status walks, separate by design (D5); Unsorted's frame, different on purpose (`boardBadges.tsx:3-7`); the `BOARD_VIEWPORT` move, complete; `drag-8-carried-branch.spec.ts:57` and `drag-target-classification.spec.ts:64`, which keep their own height without saying why (a writer's convention); and the File Responsibility passes' remaining files, each one concept.

## For other roles

- **PO:** #1, the hierarchy modal's close when its Card becomes a Stub (wiki board-drag-interaction §9).
- **QA Engineer, then the Test Reviewer** (tests that may not prove their case):
  - `tests/ui/drag-attach-placement.spec.ts:444-447`, DRAG-4.5's not-held arm: X is created between A and B, so `A < X < B` holds whether or not the move ran; only the write check at `:433` proves it.
  - `tests/ui/drag-attach-placement.spec.ts:384`, DRAG-4.43: asserts P1 has no Stubs, and P1 never had any; the write check at `:376` is what proves nothing attached.
  - `tests/ui/drag-locked-contexts.spec.ts:260-314`, DRAG-1.17's Given ("Card X at Board layer"): see #23.
- **Architect:**
  - Story 1's audit-fixes Handoff asked that the roadmap's Story 5 entry for #27 stop naming `itemHierarchy.ts::resolveCreatePlacement` at `:330-333`. It still does (`epic-4-roadmap.md:678`); the function is `itemCreate.ts::resolveCreatePlacement`.
  - `cross-project-item-moves.md`'s entries cite `itemHierarchy.ts` by line numbers that batch 5 moved (`:123`, `:434`, `:187`, `:560`; now about `:113-124`, `:131-152`, `:197`, `:455`).

## What the Code Reviewer should have caught

Each of these was visible in the diff that wrote it. Most are a comment left behind when code moved or when the Backlog and Done lists became card lists, the pattern Story 1's audit also found (its #12):
- #2 (Phase 3.1 moved the drag start out of `useBoardDnd.ts`); #3 (batch 1 changed what the origin holds); #4 (Story 1's batch 3 fixed this shorthand elsewhere and left these sites); #5 (Phase 3.2 and batch 7 gave the lists the highlight); #7 and #31 (batch 5's split); #8 (batches 5 and 6 added entries under the old comment).
- #10 and #17 (new tests in Phases 3.3 and 4); #16 (a new test file in batch 6, against a guide that names the helper); #18, #20 and #21 (7d and batch 8, against `tests/AGENTS.md` and the client's fixture rule).

## Close-out

Filled in as the audit closes. One row per required finding.

| # | Finding | Tier | Lean | Ruling | Landed in |
|---|---|---|---|---|---|
| 1 | Hierarchy modal stays open when its Card becomes a Stub (PO) | Fix Now | take, after a ruling | | |
| 2 | `itemListOps.ts` names `useBoardDnd.ts` for the drag start | Fix Now | take | | |
| 3 | The `origin` doc's workphase | Fix Now | take | | |
| 4 | "Column/sub-row" for every card list | Fix Now | take | | |
| 5 | `DROP_HIGHLIGHT_CLASS`'s comment | Fix Now | take | | |
| 6 | `dragPickup.ts`'s depth-cap reason | Fix Now | take | | |
| 7 | `itemCreate.ts`'s header | Fix Now | take | | |
| 8 | `vitest.config.ts`'s "three files" | Fix Now | take | | |
| 9 | `move-item.bru`'s omitted anchor | Fix Now | take | | |
| 10 | `HierarchyModalContext.test.ts`'s title | Fix Now | take | | |
| 11 | "Late" in `itemListOps.test.ts` | Fix Now | take | | |
| 12 | Two comments in `items.positioning.test.ts` | Fix Now | take | | |
| 13 | `setItemWorkphase`'s "or in none" | Fix Now | take | | |
| 14 | The corpus's "done anchor in scope" name | Fix Now | take | | |
| 15 | Missing wiki pointers (§7.4, §7.5, §3.1) | Fix Now | take | | |
| 16 | `attachedChild.test.ts`'s hand-written row | Fix Now | take | | |
| 17 | `sessionAt` copied | Fix Now | take | | |
| 18 | Hand-written `getAttachedChildren` | Fix Now | take | | |
| 19 | `columnKeyOf` | Fix Now | take | | |
| 20 | Inline `expectCentered` | Fix Now | take | | |
| 21 | `pickUpTargetCard` copied | Fix Now | take | | |
