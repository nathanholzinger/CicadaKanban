# Board Rework

**Type:** tech-debt story. It changes what a board shows and how a board is configured, so it closes by the full story-done checklist, audit included · **Written:** 2026-12-06 by the Architect, at Nathan's direction, from Epic 4 Story 2's planning · **Sequenced:** not yet; Nathan schedules it · **Ready for:** grooming

## Goal

Rework how a board looks, behaves and is configured. The wiki holds the board's rules in full (boards-columns-unsorted, board-drag-interaction), and much of what the board draws over them is a working placeholder. This story collects the questions deferred until the board is reworked, so they're weighed together rather than one at a time. It's a stub: nothing is planned or decided yet.

**Out of scope:**
- the drag's final cues and the zoom-in morph, which are [Descendants Highlight Cue](descendants-highlight-cue.md)'s;
- the project page and the sidebar, and the system-wide UI consistency pass, which stay in `epic-8-decisions.md`'s Deferred sections;
- Epic 4 Story 2's board work: the Backlog list's manual order, the Done list's newest-first order and its drag, and which Stubs are drawn as done. How the done look looks is this story's, and so is the Stub's checkbox, from Epic 4 Story 4 (Inbound deferrals, "From Epic 4 Story 2").

## Inbound deferrals

Each entry stands alone. The two moved from `epic-8-decisions.md` are as they stood on 2026-12-06, with a *Since Epic 4 Story 1* note where the move found a fact out of date. Grooming checks the rest against the code and the wiki first (`.claude/guides/deferral.md`).

### Column merging and expanding

*Moved from `epic-8-decisions.md`'s "Deferred (not events-specific): column merging-expanding rework" (2026-12-06), which had it from `epic-4-decisions.md` §11 (2026-10-05). "This epic" in the first paragraph meant Epic 4.*

Right now a column can only merge-expand on one category - workphases. When
start time is implemented we will also like the ability to expand by start date
so a column can have date buckets. Column expanding eventually will have a
more generalized group-by-tag feature. This is probably not an effort to
implement for this epic, but we should figure out where the work will live.

**Where the drag-side work will live** (recorded 2026-09-21, from the
Story 4 code-quality audit discussion of #7/#8 — the `CardList`
consolidation and the `isCardList` predicate). The framing that keeps
those two fixes stable: a bucket is a **facet on a sub-row, not a new
region kind**. The layer stack (Board → Column/sub-row → Card →
Descendants) is untouched by group-by; a date bucket is still `kind:
'subrow'`. What varies per facet is the sub-row's *within-action write*
— workphase today, a date range or label later. So the region-kind
predicates, `placementRegion`, `DragCarveFrame` and the facet-agnostic
`CardList` never change for this; the four places that do:

1. **Region identity** — `subrowRegionKey` / `subrowContainerId`'s
   `<columnId>:<workphaseId>` format and `parseRegionKey`'s parse of it
   (`client/src/components/workflow/dragRegions.ts`, the format's one
   owner). Becomes `<columnId>:<bucketKey>` with the facet resolved from the
   column definition.
2. **Item selection** — `useBoardDnd.ts`'s `regionItems`: today a
   `kind === 'column' ? merged : byWorkphase` switch. A bucket sub-row is
   "the column's items filtered by bucket," so the selector becomes a
   fact the region carries (or a facet switch here), not a kind switch.
   This is the one *positive* kind test the audit's #8 didn't list; it is
   the site group-by touches.
   *Deferred here by Epic 3.5 Story 6.1 (ledger C-6b, 2026-09-24):* the
   same card-list facts (covered workphases, `isTerminal`) are derived in
   three places:
   - `BoardColumn.tsx`, for the render;
   - `dragRegions.ts::cardListStructure`, for the region;
   - `regionItems`, for the release's `others` list.

   All three call the same two selectors, so they agree only by
   convention. Make them read one derivation when this point reshapes
   item selection, or when the done-column rework settles `isTerminal`,
   whichever comes first. The done-column rework is Epic 4's, so
   `epic-4-decisions.md` §11 keeps a pointer to this.
   *Since Epic 4 Story 1:* nothing on the client reads `isTerminal`, and
   which items a list holds is one rule, `itemListOps.ts::listHolds`,
   which the render's and the release's selectors both ask. The covered
   workphases are still read from `column.subRows` in `BoardColumn.tsx`
   and in `cardListStructure`. C-6b is closed (the Architect, Nathan
   agreeing, 2026-12-06, in Epic 4 Story 2's planning): each of those is a
   one-line read of the column data the server sends, with no logic to
   drift. `regionItems`' choice between a merged column and a sub-row
   stays with this item, which reshapes it.
3. **List identity** — `Placement` (`itemListOps.ts`) carries
   `workphaseId` / `parentId`, and `isIdentity`'s `sameList` reads "same
   workphase = same list." Two date buckets in one column share a
   workphase, so a bucket-to-bucket move would read as identity and
   no-op. `Placement` gains the bucket; `isIdentity`, `toRequest` and
   `placementFor`'s card-list branch compare and emit it. The ghost /
   pending marker follows for free (wiki board-drag-interaction §10:
   placement is all three), but `itemListOps.ts`'s per-list selectors
   filter by bucket too.
4. **Server** — the board response's `subRows[].workphase` shape becomes a
   bucket, and `PATCH /items/:id/move` has to accept whatever a date/tag
   bucket writes (a `startAt`? a label?) — which is also the open product
   question: what a drop *into* a date bucket means for the item's date.

Not to be pre-built in Epic 3.5. The point of recording it is that Stories
4.1's `kind` discriminant plus the audit's #7/#8 leave the facet work
confined to these four, rather than a branch in twelve places.

### The board's presentation, from A5c

*Moved from `epic-8-decisions.md`'s "Deferred (not events-specific): the board's presentation, from A5c" (2026-12-06). "This epic" in its first paragraph meant the Dashboard, Navigation & Notifications epic.*

A5c writes the API's rules for boards, columns and Unsorted out in full, and treats the board's presentation as a minimum-viable placeholder (Nathan, 2026-10-05, A5c's D1). Each item below is under the wiki page's Open questions (boards-columns-unsorted). Nathan confirmed the deferrals at A5c's batch 1 stop (2026-10-05). They're decisions for this epic or later:

- **How columns merge and subdivide,** and how merged and expanded columns look. Nathan expects this reworked. The section above holds the facet idea.
- **A board's column order.** A board orders its columns freely, so it can show workphases out of the workflow's order. Nathan expects that to change.
- **The column editor** (A5c's G2 and G6). It offers ranges the API refuses, one that overlaps another column or spans done and active workphases, then shows the API's 400. It does stop a range whose start comes after its end.
  - **The 400 it shows names an unnamed column by its id** (G6). The messages for an overlap and for a terminal-flag change quote a column's own name, or its id when it has none. Every column a new board starts with has none, so the editor usually shows an id where the board shows the column's name.
  - An API caller has the response's `conflictingColumnId`, so the message matters only where a person reads it, which today is the editor.
  - *Since Epic 4 Story 1:* no rule depends on a workphase being done (wiki boards-columns-unsorted §6), so a range spanning done and active workphases is no longer refused, and the terminal-flag change's message is gone.
- **A board out of step with its workflow** (A5c's G1).
  - **Nathan's principle for the rework:** editing a workflow or its workphases shouldn't need to consider boards. A board recognizes when its configuration is out of sync with its workflow. How precisely is for the rework.
  - **Today a workphase reorder isn't checked against columns.** It can leave two columns overlapping, and the board response then lists that workphase's items in both. It can also leave a column spanning done and active workphases. No UI or MCP tool sends a reorder, so only a direct API call does this.
  - **`broken`** (a column whose start comes after its end) is today's one case of a board recognizing it's out of sync. A broken column keeps showing its items and takes no drop.
  - **Two rules today make a workphase write consider boards,** and both stay on the page until the rework weighs them against the principle (A5c's deduction h):
    - a terminal-flag change that would leave a column spanning done and active is refused. The Quick Items epic is expected to remove the terminal flag, which retires this rule;
    - a workphase delete shrinks the columns covering it, and deletes a column it was the only workphase of.
    - *Since Epic 4 Story 1:* the first is retired, and a column spanning done and active workphases can't arise: a workphase has no Done setting, and nothing reads the terminal flag (wiki boards-columns-unsorted §6, item-status §2.1). *Since Epic 4 Story 7:* the database holds no terminal flag. The delete's rule is the one left.
- **The Unsorted bucket, the "needs attention" badge and the "broken" badge:** how they look, and their tooltips (A5c's G3(b)).
  - The badge is raised by anything in `unsorted`, so it can show over a bucket that lists nothing.
  - **An inherited view:** the badge counts every project's drift, but the bucket lists only the project's own.
  - **An Attached item whose own workphase is missing or foreign** (A5c's deduction i): the API lists it in `unsorted.invalidItems`, but the board shows it with its parent, never in the bucket by itself. A5c ruled that by the wiki, with no code change (its G3(a)).
  - The tooltip mentions only uncovered workphases.
- **The inherited view** (A5c's G5). A project that inherits its workflow sees its ancestor's board, filtered to its own items, with board and workphase management hidden.
  - It shows only the project's own items, not those of its descendants that inherit the same workflow. The owner's board shows them all.
  - Boards are due to become project-owned, paired with URL routing (root `AGENTS.md`), which would rework this view.
- **A board's show-attached-children setting:** whether Cards open with their attached children showing.
- **A project that uses no workflow** (A5c's G4), its own or an ancestor's, has no board. An item created there with no workphase shows nowhere. For ATT-5.11, Quick Items Story 1 refuses a write that names a workphase there, and rules that a reparent into or out of such a project isn't cross-workflow (wiki item-attachment §2a, §9).

**A5c's calls 1, 3 and 5 stayed on the page:** the last board's 409, a column that can always be deleted, and the overlap 400. Nathan ruled each stays only if the code already does it, and A5c's batch 3 tests show it does.

### From Epic 4 Story 2

*Routed at Story 2's close (Nathan, 2026-12-10): the done look from its plan's D4, and two findings from its code quality audit.*

- **A Stub's done look, and whether a Card has one.** Story 2 draws a Stub whose effective status is Done with a working placeholder: the title struck through, in a muted text color (`client/src/components/StubRows.tsx::StubBody`). Every Stub-row render draws it: a Card's section, the hierarchy modal's rows, the static rows under the modal's backdrop, the ghost and the carried copy. The overflow row and a shortCard don't. Wiki item-attachment holds the look as a placeholder under its Open questions ("How a Stub drawn as done looks (§12)"), with whether a Card has a done look of its own.
  - **Story 4's ruling bears on it:** a checked Stub keeps the strike and the muted look beside its check, and an unchecked one is plain whether it's effectively Backlog or Active ([Story 4](../../archive/story-4-stub-checkboxes.md), "What the checkbox shows").
  - **Tests read the look's hook, not the look:** `data-done` on `StubBody`'s title, set from the same condition (`workflow/AGENTS.md`'s test-surface list; `tests/helpers/checkboxSurface.ts::expectDoneLook`). A new look shouldn't touch them.
  - **The Stub's checkbox is revisited with it** (Epic 4 Story 4's Triage; Nathan, 2026-12-20). Story 4 draws the browser's own checkbox in every Stub-row render (`client/src/components/StubRows.tsx::StubCheckbox`). One that can't be changed is the browser's disabled checkbox, greyed. Nathan: it looks good for now. The wiki states that look as the rule (item-attachment §12), and this story revisits it beside the done look.
    - **Tests read the input, not its look:** `checked`, and `disabled` for a box that can't be changed, on a real checkbox input named `Done: <title>` (`workflow/AGENTS.md`'s test-surface list). A new look should keep them.
    - **The row's height and the press point:** the box fits the row's line, so the drag's bands and the overflow math keep their row sizes, and it sits at the row's leading edge, clear of the row's centre, where `tests/helpers/dragGesture.ts::pickUp` presses. A box of another size or place moves them. Adding this one moved the Stub's button aside, and the drag specs that press that button were off by 2px (`tests/ui/drag-descendants-placement.spec.ts`'s B13 foreign-Stub variants).
  - **Highest level touched:** the wiki (its Open question, and the box's rule), then the code. **Owner:** the PO first.
- **The add-workphase row has no in-flight guard, and hand-writes its button pair** (Story 2's audit #26).
  - **Where:** `client/src/components/WorkphaseManagerPanel.tsx:34-36, 47-67`.
  - **Scenario:** Enter twice, or Enter then a click, before the POST answers, creates two workphases of that name, and two reloads. A slow answer is rare on localhost.
  - **The buttons:** the row writes the `BTN_PRIMARY`/`BTN_CANCEL` pair that `item-detail/DetailSection.tsx:69-80::FormActions` provides, and already lacks its `type="submit"` and disabled styling. `BoardToolbar.tsx:162-213` hand-writes the pair twice more.
  - **Fix:** a `<form onSubmit={create}>` using `FormActions`, with a `creating` flag that disables it, and a test for the double submit.
  - **Highest level touched:** the code and its tests. **Owner:** the Coder.
- **The column width is spelled in three components, and the column frame sits in `boardBadges.tsx`** (Story 2's audit #37).
  - **Where:** `flex w-72 shrink-0 flex-col` at `client/src/components/StatusColumn.tsx:28`, `BoardColumn.tsx:84` and `UnsortedBucket.tsx:42`. `boardBadges.tsx` owns `ColumnHeader`, `ColumnBody` and `DROP_HIGHLIGHT_CLASS`, more than its badges.
  - **Fix:** a `COLUMN_FRAME` constant, and the frame in its own `columnFrame.tsx`, when this story reworks the columns. A fourth column-like component would otherwise spell the width a fourth time.
  - **Highest level touched:** the code. **Owner:** the Coder.

### From Epic 4's epic-wide audit

*Routed at the audit's close's list (Nathan, 2026-12-24), by [the audit](../../audits/code-quality-audit-epic-4.md)'s finding numbers. Line numbers are at `b49e60d1`. Each is code this story's rework of the columns and the board's lists changes, and nothing shows any of them today. No test changed with these deferrals.*

- **Unsorted's labels replace the default label style, and have lost part of it** (#17).
  - **Where:** `client/src/components/UnsortedBucket.tsx:64, 74`, against `WorkphaseCardList.tsx:4, 10`. `labelClassName` replaces `DEFAULT_LABEL_CLASS` whole, so Unsorted writes `text-[11px] font-medium` out twice and drops `truncate`. The labels are short fixed strings, so nothing shows it, but a change to the default label's size or weight wouldn't reach them.
  - **Fix:** a `labelTone?: 'default' | 'attention'` prop mapped onto one base string with `truncate`.
- **The empty-column message is written twice** (#32): `BoardColumn.tsx:159-163` and `UnsortedBucket.tsx:81-85`. **Fix:** a `ColumnEmptyMessage` beside the column frame, with the column-width entry's move above.
- **The board answer's lists are written in four places, and nothing keeps them in step** (#19).
  - **Where:** built in `server/src/lib/boardContents.ts:105-117`, declared in `schemas/boards.ts:41-54`, gathered by hand in `client/src/components/workflow/useBoardLoad.ts:87-95`, and twice more in test helpers.
  - **The risk:** a list added on the server gets a generated field, but the board drops its items until `useBoardLoad` reads it.
  - **Fix:** when the answer next gains a list, a `boardItemsOf(board)` beside `BoardWithDetails`, checked against the item-array keys with `satisfies`.
- **`BoardView.tsx`'s workphase handlers could join a hook of their own** (#38): the reload wrappers at `:134-162`, where the delete builds the column notice's text. **Fix:** a companion to `workflow/useWorkphaseManagement.ts`, which `BoardView` already calls, when the next workphase handler is added.
- **The column-width entry above has a fourth spelling, in a spec** (#48): `tests/ui/drag-7-modal-hold.spec.ts:56-57` hard-codes `288 + 16`, from `w-72` and `gap-4`. The frame's move should reach it.
- **Highest level touched:** the code, and one spec. **Owner:** the Coder, with the QA Engineer for the spec.

## Open questions

- **For the PO, at grooming: the Backlog and Done columns** (Nathan, 2026-12-06, from Epic 4 Story 2's planning). For now every board shows both, Backlog first and Done last, and neither merges with a column that covers workphases (wiki boards-columns-unsorted §3b; the Epic 4 roadmap's G8). They aren't among the board's columns: no table holds them, and no column write makes, edits, reorders or deletes them. G8 first left a board the choice to show Backlog, and Nathan moved that choice here.
  - **Hiding either one.** Whether a board may turn Backlog off, and Done.
    - *What it costs:* the Sheet has no status control, so a board's Backlog list is the only way to make an item Backlog from the UI, and the Done list the only way back from Done. On a board with Backlog hidden, its Backlog items show nowhere, since a Backlog item never shows in Unsorted (wiki boards-columns-unsorted §3). That includes an item an agent creates, which starts as Backlog, and a child detached with the default status. They'd still show on any board of the workflow that shows Backlog.
    - *Its likely shape:* a board setting beside `show_attached_children` (`boards.show_backlog`, not null, default shown), sent through `PUT /boards/:id` and set from a toolbar checkbox.
  - **Reordering them among a board's columns.** Whether Backlog and Done can take any place in the column order.
    - *What it costs:* they'd need a place in that order. Either they become rows of `columns` with a kind and no workphase range, where `start_workphase_id` and `end_workphase_id` are not null and every range rule (wiki boards-columns-unsorted §4 to §9) assumes them, or `boards` holds two positions that the column reorder places among the columns. Either way it reworks `PATCH /columns/reorder` and the column drag, and makes `StatusColumn.tsx` a variant of `BoardColumn.tsx`.
  - **Merging either one with a workphase column,** for example a "Finish" column covering Review and Done. Status and workphase are apart today: a column's drop writes a workphase and makes the item Active, and the Done list's writes a status. A merged column would need to say what each of its drops writes, how one list orders Active items by position beside Done items by completion (wiki item-positioning §6 keeps them in separate lists), and whether its sub-rows include a status.
  - **This story's column questions bear on these:** the column merging and expanding rework and a board's column order (Inbound deferrals, above).

## Amendments

- **2026-12-06:** stub written (Nathan: a story for the board's rework, holding the Backlog and Done columns' questions and the board items from `epic-8-decisions.md`).
- **2026-12-10:** Epic 4 Story 2's done look, and its audit's #26 and #37, added to Inbound deferrals (Nathan). Out of scope now leaves the done look's look to this story.
- **2026-12-24:** Epic 4's epic-wide audit's #17, #19, #32 and #38, and #48's spec, added to Inbound deferrals (Nathan; written by the Architect).
- **2026-12-20:** Epic 4 Story 4's checkbox look added to the done look's entry (Nathan, at Story 4's Triage). Out of scope names it with the done look.
- **2026-12-21:** the done look's test hook names `expectDoneLook`, which replaced `doneLook` (Epic 4 Story 4's audit, #33).
- **2026-12-21:** `expectDoneLook` is in `tests/helpers/checkboxSurface.ts`, where Epic 4 Story 4's close moved it from `boardDragSurface.ts` (fix batch 7.3).
