# Quick Item Checkbox Behaviors

**Type:** tech-debt story · **Written:** 2026-12-23 by the Architect, from Epic 4 Story 6's grooming · **Status:** not groomed · **Sequenced:** after Epic 4, and part of the MVP (Nathan, 2026-12-23). It changes what the app does, so it closes by the full story-done checklist, audit included

## Goal

How the checkboxes behave once Epic 4's have been used. Two parts:
- **Assumed Done.** A checkbox shows what an item's parent and children imply about it, as well as the item's own status. An item is assumed Done when its parent is Done, or when every one of its children is, and the user can confirm the assumption or reject it. Nothing is written to an item because of another: what's assumed is worked out from the items' statuses and the times they were set.
- **Epic 4's provisional checkbox decisions.** Story 4 ruled three for its own purposes, and Nathan doesn't expect them to be final. This story re-decides each, or routes it on (Inbound deferrals).

It replaces G19 of the [Epic 4 roadmap](../epic-4-stories/epic-4-roadmap.md), under which a Free Quick Item became Done by itself when its last Attached child was checked. Nathan superseded G19 at Story 6's grooming, and cut [Story 6](../../archive/story-6-self-completing-quick-item.md). It also takes the epic's Story 8, which Nathan folded in the same day.

**Where Epic 4 leaves it,** the starting point:
- a box is unchecked for Backlog and Active, and checked for Done. A Stub's box sets its own status (Story 4), and so does the Card's box of a Free item saved as Quick (Story 5.1);
- a checked Stub stays where it is in its Card's list (Story 4's D1);
- under a Done parent, a Stub's box is checked and can't be changed (wiki item-attachment §12);
- unchecking a Stub sets its own status to its parent's effective status (Story 4's D2);
- the Sheet shows and sets no status, and its children list has no checkbox (Story 4's D3);
- a drag moves an item between Backlog and Active. There are no arrow buttons;
- nothing completes itself.

## Inbound deferrals

**From Epic 4's Story 8, folded in** (Nathan, 2026-12-23). Story 8 was to triage the decisions Nathan ruled for one story's purposes and doesn't expect to be final, each to be re-decided or deferred to a home outside the epic. It was sequenced last, so the triage would weigh the checkbox once the Quick Item stories had used it, and this story comes after the epic. Its inbound was Story 4's grooming (Nathan, 2026-12-18), that plan's D1–D3. Each was ruled because it forecloses nothing: a fuller answer later needs no data change. This story's grooming re-decides each, or routes it on:
- **A checked Stub stays where it is** (Q18, Story 4's D1). The alternative is that it sinks below its unchecked siblings, and returns to its place when unchecked. Sized at Story 4's grooming, sinking adds a drag-layer phase: a rule for the gaps between checked rows, a preview that follows it, and a carried Stub that changes group mid-drag. **A likely home, if routed on:** Board Rework.
- **Unchecking a Stub sets its own status to its parent's effective status** (Story 4's D2). Under an Active parent G11 leaves no choice. Under a Backlog parent the alternative is `active`, which the board draws the same. The Architect's proposal below has an uncheck always set `backlog`.
- **The Sheet shows and sets no status, and its children list has no checkbox** (Story 4's D3). **A likely home, if routed on:** the Work Item Detail & Chat UI epic, which designs the Sheet ([`epic-7-decisions.md`](../epic-7-decisions.md)).

**From Epic 4 Story 6's grooming** (Nathan, 2026-12-23):
- **G19, superseded by the model below.** Story 6's plan drafted G19's write: the server completing the parent, and a `completedParent` field in the write's answer. None of it is carried, since the model writes no parent because of its children.
- **Story 6's two open questions:**
  - whether unchecking a child reopens its parent. The model answers it: unchecking a child of an assumed-Done parent removes the parent's dash, and unchecking a child of a Done parent changes nothing on the parent;
  - whether a Free child counts, or only Attached ones. It's open (Open questions).

**From [Epic 4 Story 5.1's close](../../archive/story-5-1-close.md)** (Nathan, 2026-12-23), by [its code quality audit](../../archive/code-quality-audit-epic-4-story-5-1.md)'s finding numbers. They're the checkbox's readers and its client tests' shapes. The third look and the uncheck rule change exactly these, so consolidating them first makes each change one site. The copies agree today. Line numbers are at `66e37eab`. No test changed with these deferrals.
- **The readers** (`client/src/components/workflow/effectiveStatusReaders.ts`):
  - **#24:** `boardStatusLinks` writes `renderedStatus`'s layering out again (`:55-62`, `:89-96`, against `itemListOps.ts:123-125`, `:179-181`). Its status line copies `renderedStatus`'s body with the carried layer added, its Tracking read builds an item to call `renderedTracking`, and `itemCheckReader` builds a second `byId`. **Fix:** build the carried base once, and call both helpers on it.
  - **#29:** `effectiveStatusReaders.test.ts:262-272` and `:363` build the carried item by hand, as `EffectiveStatusContext.ts:45-57` does, and its `statuses` (`:18-19`) and `boxes` (`:201`) are one function. **Fix:** a pure `carriedItemOf(session)`, which the hook and the test both call.
  - **#46:** `itemListOps.ts` (481 lines) holds a rendered-reads layer at `:119-223`. **Fix:** a `renderedItem.ts`. `removeItemAndDescendants` and `computeChildCounts` (`:455-481`) are outside its header too.
- **The box's client tests:**
  - **#12:** `KanbanCard.test.tsx::drawCard` (`:432-441`, about ten callers) copies `StubRows.test.tsx::sectionsOver` (`:16-30`), but drops its `DragTuningContext` wrapper. The box lookup by its `Done: …` name is written in `KanbanCard.test.tsx`, `StubRows.test.tsx` and `HierarchyModal.test.tsx`, and the press dnd-kit's sensor needs in the first two. **Fix:** `sectionsOver`, a `checkboxOf(rendered, title)` and a `press` in `client/src/test/cardFrame.tsx`, beside `withBoardStatuses`.
  - **#26:** the box states `{ checked, canChange, sets }` are literals 34 times in three files, and `effectiveStatusReaders.test.ts::stubBox` equals its `unchecked`. The Quick fields, `{ trackingMode: 'quick', workphaseId: null }`, are defined four times and written inline about 20 times. **Fix:** export them from `client/src/test/itemFixture.ts`, with a `FIRST_WORKPHASE = 'todo'`.
  - **#27:** `useBoardDnd.writes.test.ts`'s Stub and Card describes run in parallel (`:128-156` against `:268-296`), with the in-flight move's setup written twice (`:305-316`, `:379-390`). **Fix:** a `describe.each` over the two boxes, and an `inFlightMove` beside `heldMove`.
- **The Card** (#25): `KanbanCard.tsx` writes its title line, box included, twice (`:118-121` in `ShortCard`, and `:338-341`). **Fix:** a `CardTitleLine` beside `CardPillsRow`. The box wrapper's class (`KanbanCard.tsx:59`, against `ItemCheckbox.tsx:11`) can ride along.
- **Level:** code and its tests. **Owner:** the Coder.

**From [Epic 4's epic-wide audit](../epic-4-stories/epic-4-audit.md)** (Nathan, 2026-12-24, its close's list), by [the audit](../../audits/code-quality-audit-epic-4.md)'s finding numbers. This story reworks the Card, its Stubs and the checkbox write, so each is taken when it does. Line numbers are at `b49e60d1`. No test changed with these deferrals.
- **A Card's section of Stubs is set up the same way twice** (#31). `KanbanCard.tsx:204, 271-276, 396-407` and `HierarchyModal.tsx:155-160, 205-215` each call `sectionEntries(...)`, give `SortableContext` its ids, and project the section while the Card is locked. Dropping `branch?.ids` from one would make the two lists disagree. **Fix:** a `SortableSectionRows` in `StubRows.tsx`, or a `useSectionEntries` hook.
- **`useBoardDnd.ts` (923 lines) holds four concepts beyond its header's plumbing** (#34):
  - the item checkbox write (`checkMarker`, `:176-180`; `checkItem`, `:819-825`);
  - the forced stop and resync;
  - release and commit (`:767-895`);
  - the overlay modifier (`:524-594`, `:897-905`).

  They're tied through shared refs, so a split today would mostly move refs. **Fix:** the checkbox write first, when this story grows it, then a `useDragRelease` and a `useDragOverlay`, with the header.
- **`KanbanCard.tsx` interleaves its section's open state with the Card's face** (#37), at `:161-276` and around the footer (`:343-378`). **Fix:** a `useCardSectionOpen` and a `CardFooter`, when the rule that attaching opens the list next changes.
- **#25 above takes the description line too** (#47). The ShortCard repeats the Card's description class (`KanbanCard.tsx:124`, against `:344`) as well as its title's. It can ride along with the `CardTitleLine`.
- **Level:** code. **Owner:** the Coder.

## Decisions

Not groomed. What's below is Assumed Done: Nathan's direction and the Architect's proposal for grooming, with what's still open. The three decisions from Story 8 are decided at grooming (Inbound deferrals).

### Assumed Done: Nathan's direction (2026-12-23)

From his doc, "The 3 (or 4) Statuses of an Item and how a Quick Item's status interacts with parent/children", and Story 6's grooming:

- **A box has three looks:**
  - **Open:** unchecked, with the title drawn normally;
  - **Closed:** checked, with the title greyed and struck through. The item is Done on its own;
  - **Assumed Done:** a dash in place of the check, greyed and struck through. The item isn't Done on its own, but its parent or its children say it is.
- **The assumption runs both ways, and can be confirmed or rejected each way:**
  - **a child is assumed Done when its parent is Done.** Confirming it sets the child Done. Rejecting it shows the child undone under its Done parent: "we're counting this list as complete, but we didn't actually do this item";
  - **a parent is assumed Done when all of its children are Done.** Confirming it sets the parent Done, and rejecting it shows the parent open.
- **Unchecking a child of an assumed-Done parent removes the parent's dash.** Unchecking a child of a Done parent changes nothing on the parent.
- **The dash sets a Free item's look, not its column.** Its column follows its own status.
- **A time specific to status changes, not to any edit,** so the newer assignment counts. A child given a status after its parent's Done reached it keeps its own status. Nathan named a different kind of override as the alternative. The Architect's proposal below takes the time.
- **Arrow buttons,** in the doc:
  - on a Backlog item, one that makes it Active. A Free item takes its Attached children with it, and an Attached child is detached first;
  - on an Active or Done Free item, one back to Backlog.
- **Not in Epic 4's dogfoodable version** (Story 6's grooming): the arrows, since a drag moves an item between Backlog and Active; the dash; and any database change.

### Assumed Done: the Architect's proposal (2026-12-23), for grooming

- **A new column: the time the item's own status last changed.**
  - **Set only by a write that changes the item's own status:** the board's box, a drag that lands it in another status, and an API or MCP write.
  - **Not set by:**
    - a write that names the status the item already holds, so a caller that sends an item back as it read it rejects no assumption;
    - a parent's status change, which reaches the item only through its effective status;
    - an attach or a detach;
    - a workphase move within Active;
    - a change of tracking.
  - **Neither existing time serves.** `updatedAt` changes on every write. `completedAt` is the new time's Done half, and it stays, with its meaning in the API and the Done list's order (G16).
  - **It's in every item answer,** read-only, since the board works a Stub's effective status out from what it holds (wiki item-attachment §12).
- **From above:** a parent's Done reaches a child that isn't Done on its own only if the parent was completed after the child's status last changed. Otherwise the child reads its own status. So G11's rule, the later of the two statuses, changes under a Done parent, and `effectiveStatus` with it.
- **From below:** an item that isn't Done shows the dash when:
  - it has at least one child;
  - every child is Done;
  - the last of them was completed after the item's own status last changed.

  The dash is only a look. The API's `effectiveStatus` and the item's column follow its own status.
- **A child's own Done always wins.** A plain "the newer counts" would uncheck a checked child whenever its parent reopens, since the reopen is newer than the check.
- **The clicks:**
  - a dash: sets Done, confirming it;
  - Closed: sets a status that isn't Done, which is now the newest, so the box shows Open, in either direction. That's the doc's "clicking again reopens the item".
- **An uncheck always sets Backlog.** An uncheck from long ago is older than a later completion, so it loses, and leaves no hidden state. It no longer reads the parent's status, which closes the box's known window in [`mvp-deferrals.md`](../mvp-deferrals.md): an uncheck under a parent whose write is in flight saves the parent's previewed status.
- **No null status.** The time does the job the doc's fourth status was for, so G1, that a status is never null, stands.
- **Nothing is written to an item because of another,** so there's no cascade, and the write answers gain nothing but the time.

### Flaws found in the doc (the Architect, 2026-12-23)

Each with the proposal's answer, or open:
1. **"All of its children are done" is true of an item with none,** so every unchecked leaf would show the dash. The proposal: at least one child.
2. **The dash could feed itself,** if a parent's dash counted as Done for its children. A new unchecked child would then show a dash, and so keep the parent's. The proposal: the parent clause reads the parent's real effective status, never its dash.
3. **The dash doesn't climb.** With `P` → `C` → `G1`, `G2`, checking both `G`s gives `C` a dash, but not `P`, since `C`'s own status isn't Done. Whether a dashed child counts for its parent is open. Counting it is safe as long as only the children clause reads it.
4. **A dashed box could never show Open,** since the condition still held after a click. The time answers it.
5. **Null and Backlog behave the same while Attached:** the doc's Stub table gives them the same row in every column. The time makes null unneeded.
6. **The status a null child takes when made Free wasn't named.** It's moot without null.
7. **Which children count,** Attached only or Free too. Open.
8. **The forward arrow on a Done child under a Backlog parent** detaches it as Done, so it lands in the Done column, not Active. Open.

Wording points, for the doc:
- the general click rule sets null on a Closed box, and a Free item can't hold null;
- "move Free to Open" means Active;
- the Free table's Backlog cell has no dash;
- the Done/Done cell's "Done" is Closed elsewhere;
- "bring all of its children" means its Attached children;
- what attaching does to the item's own status isn't stated.

## Work, in batches

Written at grooming.

## Code map

| File | Batch | Change |
|---|---|---|

## Acceptance

Written at grooming.

## Open questions

- **For Nathan, at grooming:**
  - **A create that names no status.** Does it count as set at the create, so a child added to a Done list shows open? Or does it have no time until a write changes its status, so the child shows the dash?
  - **Attaching an item to a Done parent.** One whose status changed after the parent's completion shows undone, where today it reads Done (wiki item-attachment §10).
  - **Ties.** Two writes in the same millisecond need an order. The server's clock is the one source.
  - **The backfill.** Every existing row needs a time. Done rows have `completedAt`. The rest can take their last status entry from the activity log, or their creation time.
  - **The board's preview.** A pending click counts as the newest change.
  - **An undone child under a Done parent:** still work to do, or skipped, closed without being done? [`epic-7-decisions.md`](../epic-7-decisions.md) Q4 holds how closing an item relates to Done.
  - **The Inbox.** The dash is a look, so an inbox that lists items that look done and wait to be confirmed needs an API field for it. Whether this story, or its arrows, waits for the Inbox epic.
  - **Which children count** (Story 6's question): the Architect's lean is Attached only. A Free child is drawn as its own Card, so a user checking the parent's Stubs can't see what holds the parent open. G19 named Attached children.
  - **Flaws 3 and 8** above.

## Triage

## Handoff
