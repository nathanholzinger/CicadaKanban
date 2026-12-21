# MVP Deferrals

**Type:** deferral catalog · **Written:** 2026-11-13, from Nathan's rulings in the [MVP test-process trim](../archive/mvp-test-process-trim.md) · **Status:** open until the MVP closes, then archived

What's ruled out of the MVP, what's built and frozen, and the stories deferred work waits in. Root `AGENTS.md` and the personas and agents that raise findings point here.

## How to use it

- **Read it before you raise a gap, a case, a rule question or a test variant.** A finding in an area ruled out below gets one line in the destination named for it, and nothing else: no Triage item, no verdict, no case, no Pending PO question and no session.
- **Ruled out doesn't mean removed.** Code that's already built stays. The area gets no new rule, case or test during the MVP.
- **Where other deferred work goes, and how a test is held back,** is `.claude/guides/deferral.md`.
- **Only Nathan adds or removes an entry.** Any role may propose one, in its plan's Triage or its report.

## Ruled out of the MVP

| Area | What it covers | Where a finding goes |
|---|---|---|
| Assistive tech and screen reading | Announcements, live regions, and how a control is exposed to assistive tech. Keyboard use isn't in this area: a control that takes no keyboard focus is a rule. `ForcedStopCue.tsx`'s `role="status"` may stay, with no rule and no test. | [Findings with no story yet](#findings-with-no-story-yet) |
| UI recovery after a server failure | How the UI shows a write that failed or timed out, beyond what's built, when the database stays correct and a refresh brings the UI back in line with it. | [Findings with no story yet](#findings-with-no-story-yet) |
| The final look | The drag's: the cues' final look, the zoom-in morph and the drag's other placeholder UI. | [Descendants Highlight Cue](tech-debt-stories/descendants-highlight-cue.md), its Inbound deferrals |
| | The board's: placeholder UI in how a board looks, behaves and is configured, outside a drag. | [Board Rework](tech-debt-stories/board-rework.md), its Inbound deferrals |
| | The rest: other placeholder UI and the system-wide consistency pass. | [Epic 8+ decisions](epic-8-decisions.md), its Deferred sections |
| Message banners | A banner's look, placement and kinds, the forced-stop banner's included. | [UI Message Banners](tech-debt-stories/ui-message-banners.md) |

## Built and frozen

What's listed here stays as it is, with its existing tests. During the MVP it gets no new case, no new variant and no new rule. A defect found in it goes to Nathan to route.

- **The forced-stop cue:** the banner, its text by cause, its lifetime, and the flash.
- **Out-of-order write reconciliation:** the reindex fold, and which answer wins a row's position and workphase when answers land out of order (`positionedWrite.ts::positionRecord` and `setLater`, `itemWriteReconciliation.ts`'s `workphaseSetBy`). Its two known defects are in [Findings with no story yet](#findings-with-no-story-yet).

## Deferred stories

- **Hardening stories,** one per area, in [`tech-debt-stories/hardening/`](tech-debt-stories/hardening/README.md). [Drag Automation Hardening](tech-debt-stories/hardening/drag-automation-hardening.md) holds Epic 3.5 Story 10's returned and deferred work, and takes the board and sidebar drag suites' deferred test work: unnamed variants, candidate cases, and tests re-weighed on cost or flakiness.
- [UI Message Banners](tech-debt-stories/ui-message-banners.md)
- [Descendants Highlight Cue](tech-debt-stories/descendants-highlight-cue.md): the Descendants layer's highlight cue, the drag's final cues and the zoom-in morph.
- [Board Rework](tech-debt-stories/board-rework.md): the column merge and expand rework, the board's presentation and placeholder UI, and the Backlog and Done columns' questions.
- [Epic 8+ decisions](epic-8-decisions.md): the rest of the placeholder UI.

## Findings with no story yet

One line each: the finding, where it came from, and the area it falls under, either one ruled out above or a feature area with no hardening story yet. A story is written for an area once Nathan schedules it.

- **Equal-timestamp activity ordering:** `server/tests/routes/items.test.ts`'s "lists entries written in the same millisecond in the order they were inserted" pins insertion order where wiki item-attachment §11a does not settle list ordering; defer this outside-drag PO-rule candidate from the [API compatibility close coverage review](../audits/coverage-review-api-contract-compatibility-follow-ups.md#candidate-new-cases), keeping the shipped test with no new case or ruling request in this close.
- **Selected-board reload failure:** existing `useBoardLoad.test.ts` tests keep the drawn board and finish loading/cue after a reload or repeated read fails, beyond the two BCU cases' specified outcomes; defer this outside-drag failure-recovery candidate from [Story 10 close slice 6](../archive/test-reconciliation-story-10-close-slice-6.md#candidate-new-cases), with the built cue frozen and no new case or ruling request.
- **Escape closes a hierarchy modal opened during a drag:** the one keypress cancels the drag and closes the modal the hold opened, where wiki board-drag-interaction §7.3 and §9 keep the modal open. Nothing is written, so no data is at risk. From [Story 10's closing audit](../archive/code-quality-audit-epic-3-5-story-10.md#fix-now), finding #1; Nathan deferred it with no area above, 2026-11-18.
- **A delayed move answer brings a deleted item back to the board:** a move answer that lands after the Sheet deleted the item, or one of its descendants, adds the row back to the board. The database stays correct, the server refuses any write to the restored card, and a refresh clears it. From [Story 10's closing audit](../archive/code-quality-audit-epic-3-5-story-10.md#fix-now), finding #2; its fix would change the frozen out-of-order write reconciliation (Built and frozen, above).
- **Two Sheet answers landing in reverse restore an older parent, workphase and position:** an agent answer held past a later parent change in the Sheet wins on arrival (`useItemManagement.ts::foldSheetAnswer`), so the board and the Sheet show the older hierarchy. The database holds the newer one, and a refresh clears it. From [Story 10's closing audit](../archive/code-quality-audit-epic-3-5-story-10.md#fix-now), finding #3; Built and frozen, above: out-of-order write reconciliation.
- **Dragging a project in the sidebar before the project cap is read:** `useProjectDragReorder.test.ts`'s "marks nothing invalid while the cap is unknown" pins permissive behavior that neither wiki project-tree §3 nor hierarchy-placement §6 settles. The create controls have their own rule for an unread cap; the drag has none. It stays as shipped, with no PO ruling. From [Story 10's baseline report](../archive/test-reconciliation-story-10-baseline.md#candidate-new-cases), by way of its close's Open questions; Nathan deferred it with no area above, 2026-11-18.
- **Two quick clicks on a Stub's checkbox can be saved in reverse:** each click sends its own write at once (`client/src/components/workflow/useBoardDnd.ts:787::checkStub`), sequenced as wiki board-drag-interaction §10 sequences a re-drag's. The board keeps the later click's answer and drops the earlier one, but the server may save the two requests in either order. If the second click's is saved first, the database keeps the first click's status while the board draws the second's, until a reload. A re-drag has the same window, and a double click is easier to make. The fix would send at most one check per Stub at a time, and send the latest click once the write in flight answers; §10's wording would need the PO first. From [Epic 4 Story 4's Triage](epic-4-stories/story-4-stub-checkboxes.md#triage), raised by its Phase 4 `/code-review`; Nathan left it as delivered and deferred it to hardening, 2026-12-20. Area: the board's writes, which have no hardening story yet.
- **Unchecking a Stub under a parent whose write is still in flight saves the parent's previewed status:** unchecking sets a Stub to its parent's effective status as the board draws it (`client/src/lib/effectiveStatus.ts:58::stubCheckOf`), and a pending parent counts with its preview's status (wiki item-attachment §12). If the parent's write is then refused, the board reloads, and the Stub keeps a status the parent never reached. For example, under an Active Card dropped in the Backlog list, an uncheck saves `backlog`, and the Card comes back Active. The Stub reads Active through its parent, so nothing shows until it's detached. The options at grooming: read the parent's stored status, or let the box not be changed while its parent has a write in flight; either needs the PO first. From [Epic 4 Story 4's Triage](epic-4-stories/story-4-stub-checkboxes.md#triage), raised by its Phase 4 `/code-review`; Nathan left it as delivered and deferred it to hardening, 2026-12-20. Area: the board's writes, which have no hardening story yet.
- **The Stub checkbox's state has a context of its own, and `BoardView.tsx`'s provider stack is ten deep:** `client/src/components/workflow/EffectiveStatusContext.ts:20::StubCheckContext` sits beside `EffectiveStatusContext`, both from one store, and `BoardView.tsx:310-405` provides both. One context would change its value from a function to an object, and the tests that provide it with a function would change their setup (`KanbanCard.test.tsx`'s "a Stub drawn as done" block, and `HierarchyModal.test.tsx`'s DRAG-7.36 test); QA checks them. With it, the stack's split: Epic 4 Story 2's audit #36 asked for the providers to be split out as a `BoardContexts` component if Story 4 added a context, and Story 4 added one without splitting them. From [Epic 4 Story 4's Triage](epic-4-stories/story-4-stub-checkboxes.md#triage); Nathan left both as delivered and deferred them to hardening, 2026-12-20. Area: the board's code structure, which has no hardening story yet.
