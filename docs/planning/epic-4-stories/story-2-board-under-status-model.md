# Epic 4 Story 2 — The Board Under the Status Model

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned 2026-12-06 by the Architect · **Status:** Phases 1 and 2 done (Nathan, 2026-12-07); Phase 3, the Coder's groundwork, is next. One check-back for the PO is open and holds nothing (Open questions) · **Sequenced:** after Story 1, done 2026-12-06 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

Finish the board's side of the status model. Story 1 gave every board a Backlog list and a Done list read from status, with only the behavior that kept the board working. This story gives:
- the Backlog list a manual order, dragged as a column with one workphase is (D1);
- the Done list its newest-first order (D2), and a drag in it that zooms into the Card under the cursor (D3);
- a Stub drawn as done whenever its effective status is Done (D4), worked out by the board from the statuses it holds (D5).

It builds the roadmap's G12, G16 and G17, and Phase 0's answers to the four questions its planning raised. It also takes the Story 1 audit's board findings routed here (Inbound deferrals).

**Out of scope:**
- **Hiding, reordering or merging the Backlog and Done lists** (G8). Every board shows both, Backlog first and Done last, and neither merges with a workphase column. Those questions wait in [Board Rework](../tech-debt-stories/board-rework.md).
- **The done look's final look, and a done look on a Card.** This story draws a placeholder on a Stub (D4). Its final look goes to Board Rework at close.
- **A Stub's checkbox** (Story 4). This story draws a Stub's status; Story 4 gives it a control.
- **Any API change.** Every write the new drags send exists today: a status write with an anchor, or with none. The board's lists promise no order and the client sorts them, so the Done list's order is the client's. The server's `effectiveStatus` stays as it is (D5).
- **An independent sibling position** (Story 3). The Backlog list orders by the existing single position.
- **Sort controls on the Done list.** G16 expects them later. Newest first is the order until then.
- **The drag cues' final look** ([Descendants Highlight Cue](../tech-debt-stories/descendants-highlight-cue.md)). The Backlog list's side highlight and zoom cue are the column's, as they look today.

## Scope

- **Wiki passages** *(the PO, Phase 1; each a `**Planned:**` passage)*:
  - **wiki item-positioning:**
    - §6: the Done list's order, its tie-break and a previewed item;
    - §7.1: its paragraph on the Done and Backlog columns;
    - §7.4: the Backlog column takes positioned inserts;
    - §7.5: its last paragraph, the Backlog column's middle band.
  - **wiki board-drag-interaction:**
    - §2: rule 6, and the outer-body bound for the lists;
    - §3 and §3.1: the bound, and the Done column's zoom keyed on the Card under the cursor;
    - §5: the zone shapes, and the paragraph on the Done and Backlog columns;
    - §5a: a Stub-row ghost and carried copy drawn as done;
    - §6.1: the Backlog column's zoom, and the Done column's under the cursor;
    - §9: the hierarchy modal's rows drawn as done;
    - §10: the Done list's preview.
    - Its Open question on zooming into a Card in the Done or Backlog column is removed, since it's answered.
    - §1 and §1.1 now name the lists as column regions at the Column/sub-row layer. They're unmarked, since this describes what Story 1 built (Amendments).
  - **wiki item-attachment §12:** a Stub drawn as done, and the effective status it's drawn by. A new Open question holds the done look's placeholder.
  - **wiki boards-columns-unsorted §3b:** the Done list's order, and the Backlog list's placement by drag.
- **Test-plan cases** *(the Test Planner, Phase 2)*. Every new case is `Planned`, beside the live case it replaces, except DRAG-1.39. At close the PO clears the built passages' markers, so the cases become `Open`. The Test Planner then deletes each replaced live case, trims the live cases listed below, and repoints the links to them.
  - **board-drag-interaction:**
    - DRAG-1.38: the lists' bound (finding #3);
    - DRAG-3.36–3.40: the Backlog list's bands, an empty list, a pop in, a reorder and a set-down;
    - DRAG-3.41–3.43: the Done list's zone at the top, and both lists' reservation and labels;
    - DRAG-3.44: the Stub-row copies drawn as done;
    - DRAG-4.41–4.43: the zoom in each list;
    - DRAG-6.33 and 6.34: the previews;
    - DRAG-7.36: the hierarchy modal's rows.
    - **Open, not Planned:** DRAG-1.39. A Card in either list starts at Column layer, and its Descendants pop out into the list. It comes from §1 and §1.1's unmarked text, which describes what Story 1 built.
  - **item-positioning:** TC-6.21 and 6.22 (the Done list's order) and TC-7.25 (the Backlog list's first and last).
  - **boards-columns-unsorted:** BCU-8.4.
  - **item-attachment:** ATT-1.24 (D4), and ATT-1.25–1.27 (D5, replacing retired ATT-1.15's check).
  - **Live cases deleted at close, each with its replacement:**
    - DRAG-3.26 by DRAG-3.41;
    - DRAG-3.27 by DRAG-3.36 and 3.37;
    - DRAG-4.37 by DRAG-4.42;
    - DRAG-6.11 by DRAG-6.33;
    - DRAG-6.32 by DRAG-6.34;
    - TC-6.4 and 6.10 by TC-6.21 and 6.22;
    - BCU-8.3 by BCU-8.4.
  - **Live cases trimmed at close, where only part of the Then changes:**
    - DRAG-3.28 and 3.29 lose their Backlog halves, which DRAG-3.39 and 3.40 hold. Their Done halves stand.
    - DRAG-3.30, 3.31, 3.32 and 3.35 lose what they say about the Backlog column and the Done column's zone. DRAG-3.42 and 3.43 hold it.
    - TC-7.24's "as a drop on the Backlog column does" becomes the middle band's, or an empty Backlog column's.
    - Links to the deleted cases are repointed, among them BCU-8's preamble, DRAG-3.33 and DRAG-5.22.

## Inbound deferrals

Each was routed to Story 2 in the roadmap before this plan existed, and moved here when it was written (2026-12-06).

- **`epic-4-decisions.md` §12's two questions on dragging within a done column, and the side highlight's ruling that goes with them.** Ruled as G15 (Q10) and G17 (Q12). G15 is built: a Card set back down in its own Done list writes nothing, and the list takes no manual order. D3 builds G17.
- **Story 6.1's C-6b:** the card-list facts derived in three places. Closed (D6).
- **A Stub's stale `effectiveStatus`** (deferred out of Story 1, Nathan, 2026-11-29). A parent's status write changes what its Attached descendants read, so an older answer for a child could put back an `effectiveStatus` read before the write. Story 1's ATT-1.15 guarded the same hazard under the workphase cascade and was retired with it (G10). No wiki rule said what the client does, and nothing drew an effective status until a Stub does, so the hazard couldn't be tested before this story's done look. **The same write leaves a second gap** (Nathan, 2026-11-30): Story 1's board doesn't refresh a loaded Stub's `effectiveStatus` after its parent's status write. The written row's answer is folded in, and its Stubs keep what the last board read gave them. **Built by D5,** which closes both. The PO writes the rule (Phase 1), and the Test Planner a case that replaces ATT-1.15's check (Phase 2).
- **`BoardView.tsx` holds state and wiring beside the board's rendering** (Story 1's code quality audit, Nathan, 2026-12-03). At 510 lines it holds the hierarchy modal's open state (`:64-65`, `:131-144`), the workphase notice (`:50`, passed to the panel at `:324`) and the board root's drag attributes (from `:354`). `useWorkphaseManagement.ts` holds `addingWorkphase` and `newWorkphaseName` (`:9-10`), drafts only the workphase panel uses. **Fix:** move the modal's state and the root attributes out, into a hook and a small component, and the drafts into the panel. `workflow/AGENTS.md` names `BoardView.tsx` as the owner of the modal's state, so that line changes with it. **Level:** code. **Owner:** the Coder. Phase 3.
- **`StatusColumn.tsx` copies `BoardColumn.tsx`'s frame** (same audit). The header row's classes (`mb-3 flex items-center gap-1.5 px-1`, `BoardColumn.tsx:88`, `StatusColumn.tsx:41`) and the body wrapper's (`relative flex min-h-[120px] flex-1 flex-col`, `BoardColumn.tsx:139`, `StatusColumn.tsx:45`) are each written twice, so the two column kinds drift whenever one changes. The title and body constants inside them already moved to `boardBadges.tsx` in the audit's fix batches, so this is the frame alone. The Backlog and Done lists don't reorder among a board's columns or turn off (G8, Nathan, 2026-12-06), so `StatusColumn` stays its own component rather than a variant of `BoardColumn`. **Fix:** share the frame. **Level:** code. **Owner:** the Coder. Phase 3.
- **`useBoardDnd.ts`'s pickup derivation is testable only by rendering the hook** (Story 1's code quality audit, Watch List 28, Nathan, 2026-12-03). The file is 964 lines, and by the audit's count holds seven jobs. The start of `handleDragStart` (`:642` to its `beginDragAt` calls, about `:745`) is its one clean seam: pure up to `beginDragAt`, it derives the active item as the board draws it, the classification, the `origin`, the containing Card and the carried branch. D1's drag edits that block. **Fix:** do it first in this story's build, so D1's changes land in a pure function with its own unit tests. Move the block into one, called from `handleDragStart`, and update the lines of `workflow/AGENTS.md` that name `handleDragStart` and `beginDragAt`. **Level:** code and tests. **Owner:** the Coder. Phase 3.
- **A drag locked in the Backlog or Done list holds its context only over the short list** (Story 1's code quality audit, finding #3, Nathan, 2026-12-03). A list is drawn as a content-sized list inside a full-height column body (`StatusColumn.tsx:45-60`), and its region kind is `'status'`. So `dragStructure.ts:155` gives `boundsRect` only to a `'column'`, and `dragOverlayGeometry.ts:165-168` clamps `y` for every kind but a column. The cursor going down into the empty body, and resting past `popDelayMs`, pops the drag out to Board. The carried copy can't follow, and a release writes nothing, where in a merged column the same release commits. With a one-card list the copy can't move vertically at all. No data is wrong. Wiki board-drag-interaction §2 and §3 give the outer-body bound to merged columns, and a DRAG-1 case holds it (DRAG-1.25, "merged column `K` whose cards fill only the top part of its body"); none names the lists. **Fix:** in Phase 1 the PO extends the bound to the lists. For the Backlog list it follows from D1. For the Done list it follows from the merged column's rule, so it can be a deduction recorded in Amendments, or a ruling if Nathan disputes it. The Test Planner adds a case for the lists beside DRAG-1.25 (DRAG-1.38). Then `dragStructure.ts:155` gives the lists the bound and `dragOverlayGeometry.ts:166` leaves their `y` unclamped, with a Playwright variant and a Vitest case. In the same pass the PO checks, from the audit, whether §1's region list should name the lists, and whether §1.1 and §3 should say a Descendants layer's parent can be a list (a Card in a list has the region key `status:backlog` or `status:done` as its parent's). **Level:** the wiki, then the test plan, then code and tests. **Owner:** the PO, then the Test Planner, the QA Engineer and the Coder. Phases 1, 2, 4 and 5.
- **The retired case IDs in `compatibilityCases.ts` name cases the plans no longer have** (Story 1's code quality audit, from the Code Reviewer's F2, Nathan, 2026-12-03). `server/tests/contracts/compatibilityCases.ts:115, 119, 121, 139, 145, 151, 157, 162, 334, 346` name ATT-1.3, ATT-1.6, ATT-9.1, ATT-9.4, ATT-9.5, ATT-9.11, ATT-7.7, TC-6.1, TC-6.2, TC-6.3, TC-6.9, TC-2.16 and TC-7.18. The names key entries in `apiCompatibility.test.ts.snap`, so renaming a case regenerates its snapshot. The renumbering the diff applied gives the likely replacements: ATT-1.3 and ATT-1.6 to ATT-1.19 and ATT-1.22, ATT-9.1 to ATT-9.14, ATT-9.4 to ATT-9.17, ATT-9.5 to ATT-9.18, ATT-9.11 to ATT-9.21, ATT-7.7 to ATT-7.13, TC-6.1 and TC-6.3 to STAT-8.1 and TC-6.14, TC-6.2 and TC-6.9 to STAT-8.2 and TC-6.17, and TC-2.16 and TC-7.18 to TC-2.39 or TC-2.41, and TC-7.23 (check these two against the plan). Nothing breaks: a stale ID in a case name is comment-truth. **Fix:** rename them in a corpus update. Each ID added to a title takes a Test Reviewer pass, since a corpus case may not prove the replacing case, and then the ID is dropped instead. **Level:** tests. **Owner:** the QA Engineer, with the Test Reviewer. Phase 7: this story changes no API, so nothing else here regenerates the corpus, and the rename is its own update.

## Approach and phases

### Phase 0 — Decisions

All six are ruled. D1 settles the Backlog list's drag, D2 and D3 the Done list's order and drag, D4 and D5 a Stub's done look and the status it's drawn by, and D6 closes C-6b.

**D1. The Backlog list drags as a column with one workphase does.** *Ruled, Nathan, 2026-12-06.* It replaces wiki board-drag-interaction's "offers no placement by drag" for the Backlog list: §2 rule 6, §5's zone shapes and its paragraph on the Done and Backlog columns, and §10, with item-positioning §7.1's paragraph on the two columns. Users prioritize the backlog by reordering it (Nathan, 2026-11-29). Backlog and Active items already share one order (G20), and a write that names an anchor already places a Backlog item, so the work is all in the drag:
- **inside the list,** rules 1–5 hold as in any column: rule 1's shuffle and a named neighbor. A Card set back down in its own slot saves the named anchor when it has a neighbor, since Active items share the order and can sit between two Backlog neighbors. Only a Card alone in the list writes nothing (rule 5; Nathan, 2026-12-07, Amendments);
- **a drop from elsewhere** takes a positional region's zones in place of the single "Move to Backlog" band: top places it first, bottom last, and a middle release keeps the item's position, today's drop, or places last one with none to keep (wiki item-positioning §2.1). An empty Backlog list takes the empty region's single zone;
- **the side highlight and the zoom into a Card** (§6.1) work as in a column. G17's zoom under the cursor is the Done list's alone;
- **the column's outer-body bound** (§2, §3) covers the Backlog list, which is the Backlog half of finding #3 (Inbound deferrals).

**D2. The Done list reads newest completion first (G16).** *G16 ruled (Q11); its tie-break ruled, Nathan, 2026-12-06.* It replaces wiki item-positioning §6's "oldest completion first":
- **a tie reads newest created first:** the whole order reverses. Today a tie reads in creation order (item-positioning §6);
- **an item previewed into the list reads first,** since board-drag-interaction §10 already orders it as the newest completion. Today it reads last. A deduction (the Architect, 2026-12-06), which Nathan didn't dispute;
- **the list's one drop zone moves from the bottom to the top,** where the previewed item lands. The same deduction. It changes §2 rule 6 and §5's zone shapes and paragraph, which place a dropped item at the list's bottom today.

**D3. In the Done list a drag zooms into the Card under the cursor, and the list draws no side highlight (G17).** *Ruled (Q12), the PO's recommendation.* It answers wiki board-drag-interaction's Open question on zooming into a Card in the Done or Backlog column: D1 gives the Backlog list §6.1's zoom, and the Done list takes this. It changes §2 rule 6 and §6.1. G15 stands: a set-down in the Done list writes nothing, and the list takes no manual order. **The PO settles in Phase 1** what §6.1's dwell, cue and resets become when the Card is the one under the cursor rather than the one the side highlight names, and what the cursor names over the ghost or over the list's empty body.

**D4. A Stub is drawn as done whenever its effective status is Done (G12).** *G12 ruled; which Stubs ruled, Nathan, 2026-12-06.* An attached Done item shows where its Free ancestor shows, in that Card's list, drawn as done. Touches wiki item-attachment §12 and board-drag-interaction §9's Stub rows.
- **Which Stubs:** every one whose effective status (G11) is Done. That's a Stub completed under an Active Card, and every Stub of a Card in the Done list. Not only where it differs from its Card, and not by its own status.
- **The look** is a working placeholder, and the wiki holds it as one, under its Open questions. The placeholder is the title struck through, in a muted text color (Nathan, 2026-12-06; Amendments).

**D5. The board works a Stub's effective status out from the statuses it holds.** *Ruled, Nathan, 2026-12-06.* The rule for wiki item-attachment §12, beside D4: a Stub is drawn by the effective status its own status and its Attached ancestors' give (G11), as the board holds them, never an older answer's. A parent's status write shows on its Stubs when its answer lands.
- **The board works it out itself,** rather than keeping the `effectiveStatus` the last answer gave. The server never stores it either (`server/src/lib/effectiveStatus.ts`), so this moves no data, only where the board's copy comes from.
- **It closes both gaps in the stale-`effectiveStatus` entry** (Inbound deferrals): the refresh after a parent's status write needs no reload, and an older answer for a Stub has no value of its own to put back. The out-of-order write reconciliation, Built and frozen in `mvp-deferrals.md`, is untouched.
- **The API and MCP still answer the server's calculated `effectiveStatus`.**
- **G11 then has two homes,** the server's walk and the board's, as the drag's legal-parent check does (`dragClassification.ts::isValidParent` beside `itemTree.ts::parentRefusal`). The board's is one function, and the case that replaces ATT-1.15's check covers it.

**D6. C-6b is closed.** *The Architect, Nathan agreeing, 2026-12-06.* Its trigger, the done-column rework settling `isTerminal`, was Story 1. Nothing on the client reads `isTerminal`, and which items a list holds is one rule, `itemListOps.ts::listHolds`, which drawing, the drag and the release all ask. The covered workphases are still read from `column.subRows` in `BoardColumn.tsx:60` and `dragStructure.ts:331`, each a one-line read of the column data the server sends, with no logic to drift. `useBoardDnd.ts::regionItems`' choice between a merged column and a sub-row stays with [Board Rework](../tech-debt-stories/board-rework.md)'s column merging and expanding entry, item 2, which reshapes it.

### Phase 1 — The wiki *(PO)*

The PO writes D1–D5 in as `**Planned:**` passages in the sections Scope lists, and fills in Scope's wiki passages. Story 1's passages state the behavior beside them that this story replaces. Nothing in the code changes.

- **D1's drag** for the Backlog list, and the lists' outer-body bound from finding #3: the Backlog list's from D1, the Done list's as a deduction recorded in Amendments, or a ruling if Nathan disputes it. Also the audit's checks on §1, §1.1 and §3 (Inbound deferrals).
- **D2's order,** with its tie-break, the previewed item and the zone at the top.
- **D3's zoom,** with what Phase 0 leaves to the PO, and the Open question it answers removed.
- **D4 and D5** in item-attachment §12 and board-drag-interaction §9: which Stubs are drawn as done, by which status, and which rows draw it (a Card's section, the hierarchy modal's list, and whether the carried Stub does). Say whether a Stub previewed under a new parent, before the answer, is drawn by that parent's status: §10's general rule says the preview shows where the write will land the item. The look goes under the Open questions as a working placeholder.

**Stop:** Nathan reviews the passages.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes `Planned` cases beside the live cases they replace, revises the cases under the changed sections, and fills in Scope's cases.

- **The Backlog list (D1):** a reorder within it; a drop from another column at its top, at its bottom and in its middle, the middle once with a position to keep and once with none; a set-down in its own slot saving the named anchor, and one alone in the list writing nothing (rule 5); a zoom into a Card in it by §6.1; and an empty list's single zone.
- **The Done list (D2, D3):** newest completion first; a tie newest created first; a previewed item first; the drop zone at the top; a zoom into the Card under the cursor, with no side highlight; and G15's set-down, which stays.
- **The lists' bound (finding #3):** a case beside DRAG-1.25 for the lists.
- **A Stub's done look (D4):** a Done Stub under an Active Card, the Stubs of a Card in the Done list, and an Active Stub under a Backlog Card, which isn't drawn as done.
- **D5, replacing ATT-1.15's check:** a parent's status write shows on its Stubs when its answer lands, with no reload; and an older answer for a Stub, landing after the parent's write, leaves the Stub drawn by the parent's new status.

**Stop:** Nathan reviews the cases.

### Phase 3 — Groundwork *(Coder)*

Three refactors from the Inbound deferrals, before any behavior changes, so D1's drag lands in code that's already split. Existing tests stay green unchanged.

1. **The pickup derivation first:** `handleDragStart`'s block into a pure function, with its own unit tests.
2. **`StatusColumn`'s frame,** shared with `BoardColumn`.
3. **`BoardView.tsx`'s state:** the modal's state and the root's drag attributes out, and the workphase drafts into the panel.

Each moves the `workflow/AGENTS.md` lines that name what it moves.

**Stop:** the gate, and a commit.

### Phase 4 — The Backlog list's drag *(Coder)*

D1, against Phase 1's passages and Phase 2's cases.

- **One test for "this list offers no placement."** Today a region's `statusList` stands for it in each place: `CardList.tsx:98`'s no-shuffle strategy, `dragBands.ts:60-61`'s zone shapes, `placement.ts`'s no-anchor paths (`:171`, `:180`) and `regionItems`. After D1 it means the Done list alone, so read it through one predicate, beside `dragRegions.ts::isCardList`, rather than writing `statusList === 'done'` at each site. `statusList` still names the status a drop writes.
- **The Backlog list's shuffle, zones and placement** become a column's: first, last, an anchor and side, or the kept position. The release sends `status: backlog` with the anchor and side. `dragRequest.ts::isIdentity` needs no new branch for rule 5: once the release names an anchor, a named neighbor is never identity, as in a column, and an empty list or the middle band's kept position still is.
- **The side highlight and the zoom** run in the Backlog list as in a column (§6.1).
- **The outer-body bound** for the Backlog list (`dragStructure.ts:155`, `dragOverlayGeometry.ts:165-168`). The Done list's follows in Phase 5, once Phase 1 has written it.
- **The comments and the `workflow/AGENTS.md` lines that say the lists offer no placement by drag:** `CardList.tsx:47`, `StatusColumn.tsx:4`, `dragBands.ts:70`, `dragRequest.ts:39-40`'s "set back down in its own Backlog or Done list", and `workflow/AGENTS.md`'s "The Backlog and Done lists are the exception" and "offers no placement by drag".
- **Vitest** for the pure modules, as the drag layer's `AGENTS.md` requires.

**Stop:** the gate and the board's drag E2E areas, and a commit.

### Phase 5 — The Done list *(Coder)*

D2 and D3.

- **The order:** `itemListOps.ts::byCompletedAtThenCreatedAt` reversed whole. Newest completion first, a tie newest created first, and an item with no `completedAt`, a previewed one, first.
- **The zone at the top:** `dragBands.ts`'s list shape and `BandGuides.tsx`'s reservation move from below the last card to above the first.
- **G17:** in the Done list the zoom candidate is the Card under the cursor, and no side highlight is drawn, by Phase 1's §6.1 passage.
- **The outer-body bound** for the Done list.
- **Vitest** for the pure modules.

**Stop:** the gate and the board's drag E2E areas, and a commit.

### Phase 6 — A Stub's done look *(Coder)*

D4 and D5, with the placeholder D4 names.

- **One client function for an item's effective status,** over the board's items: walk the Attached links up to the first Free ancestor, which it includes, taking the later status at each step, with a cycle guard, as `server/src/lib/effectiveStatus.ts` does. It sits beside the client's tree helpers, and the Code map names it. Story 4's checkbox reads it too. It follows Phase 1's ruling on a previewed Stub.
- **The rows draw the look by it,** on a row's content and not its root, and not by opacity, which the drag's tiers use (`dragChrome.tsx`, `contentClassName`). The rows are the ones Phase 1 names.
- **The board stops drawing from the wire's `effectiveStatus`.** The field stays on the item type, which the contract test holds to the wire (`client/src/AGENTS.md`, "Types"). `itemWriteReconciliation.ts:86-88`'s comment, that the Stubs' `effectiveStatus` "stays what the last read gave", changes with it.
- **Vitest** for the function and the rows.

**Stop:** the gate and the affected E2E areas. Record the Coder's handoff, including changed ID-bearing Vitest tests.

### Phase 7 — Handoff and verification *(PO, Test Planner, QA Engineer)*

- The PO applies the handoff and clears the built Planned passages. The Test Planner updates the affected cases and returns the Open ones to QA.
- QA covers Scope's Open cases with the shared drag helpers, and the Test Reviewer checks the changed ID-bearing tests, the Coder's Vitest changes included.
- QA renames F2's retired IDs in their own corpus update, each with a Test Reviewer pass (Inbound deferrals).
- **Hands-on, by Nathan:** reorder the Backlog list and drop into it from a column; complete a few items and read the Done list's order; drag within the Done list; and set a Card with Stubs to Done and back.

**Stop:** the full `npm run test:e2e` for the coverage review, after the affected areas pass. Server Vitest runs share a database, so run the gate and Playwright one after the other.

### Phase 8 — Close

Follow the [story-done checklist](../../../.claude/guides/story-done-checklist.md): the coverage review and the Reconciler's pass after a green full run, then Nathan's triage and any work he takes, then the audit, its findings dispositioned, and his sign-off before archiving. At close, the done look's final look goes into [Board Rework](../tech-debt-stories/board-rework.md)'s Inbound deferrals.

## Code map

The Coder fills it in as the phases land.

| Symbol | Carries |
|---|---|
| `workflow/dragPickup.ts::dragStartFor`, `DragStart` | Phase 3.1: the pickup derivation `useBoardDnd.ts::handleDragStart` held. Pure, with `dragPickup.test.ts`. `beginDragAt` takes a `DragStart`. D1's drag edits it here. |
| `boardBadges.tsx::ColumnHeader`, `ColumnBody` | Phase 3.2: the frame `BoardColumn` and `StatusColumn` shared by copy. `highlighted` is `BoardColumn`'s merged-column drop highlight. |
| `workflow/HierarchyModalContext.ts::useHierarchyModalStore` | Phase 3.3: the hierarchy modal's open state, `openAt` for the drag's hold, `shown`, and the close when its Card has no Stubs left. `BoardView.tsx` holds it. |
| `BoardDragRoot.tsx` | Phase 3.3: the board root element, its `data-drag-*` test surface and the tier and outline custom properties. |
| `WorkphaseManagerPanel.tsx` (add form), `useWorkphaseManagement.ts::handleCreateWorkphase` | Phase 3.3: the add form's drafts are the panel's, and the create answers whether it made a workphase. |
| `workflow/dragRegions.ts::offersNoPlacement` | Phase 4, D1: the one test for "this list offers no placement", true for the Done list alone. `CardList.tsx`'s no-shuffle strategy, `dragBands.ts::reservationFor` and `placement.ts`'s no-anchor paths ask it. `statusList` still names the status a drop writes. |
| `workflow/dragRegions.ts::boundedByOuterBody` | Phase 4, finding #3's Backlog half: a merged column and the Backlog list hold their context over their outer body. `dragStructure.ts::measureRegions` gives them `boundsRect`, and `dragOverlayGeometry.ts::clampToCurrentContext` leaves their y free. Phase 5 adds the Done list. |

## Results

**Phase 4, the Backlog list's spec (QA Engineer, 2026-12-08).** Nathan: fix `tests/ui/drag-backlog-list.spec.ts` within Phase 4. The other Playwright breaks in Triage (`drag-band-contracts.spec.ts:328` and its comments, `boardDragScenario.ts:184-186`) wait for Phases 5 and 6, whose changes may reshape them. Tree id of the working tree `3ec2c7d3c54668f04862e71d46112366f6a593c2`, untracked files included. Since the Coder's last tree (`fb31371b`), the spec is the only file this stop changed; `.claude/settings.local.json` and `server/.env` also differ, and they aren't mine. The plan edits below came after it. Nothing is committed.

- **State: green.**
  - **The spec, alone and in full runs:** the final tree's run (`tests/output/qa-s2p4-file4.json`) has 31 passed, 0 failed, 95 s, median test 2.2 s and the slowest 4.2 s. Two runs of `--repeat-each=3`, one before the review fixes and one after (`qa-s2p4-repeat3.json`, `qa-s2p4-repeat3b.json`), had 93 passed each, 0 failed, 0 flaky.
  - **The area run (smoke, then DRAG and BCU, `tests/output/qa-s2p4-areas.json`, on the reviewers' first tree):** 419 passed, 20 skipped, 3 failed, 0 flaky, 385 s. The three failures are the three variants of `drag-band-contracts.spec.ts`'s "DRAG-3.30, DRAG-3.32: exact Board reservations…", which Triage lists and which wait for Phases 5 and 6. The ten load failures of the Coder's area run didn't recur.
  - **`npm run check`:** exit 0 on tree `f4e8d490`. `check:docs` 638 files, 0 hits; server Vitest 1600 passed, 1 skipped; client 1177 passed; scripts 394 passed. After it, the titles went back inline (below); `tsc`, ESLint, Prettier, `check:docs` (0 hits) and `check:e2e-areas` (483 tests, 0 findings) are clean on the final tree.
  - **Times:** the tests whose gesture didn't change, DRAG-3.33/3.35's empty list and the DRAG-3.34 loop, ran at 0.86 to 1.07 times their last green run (`qa-b8-areas.json`).
- **What changed.** Each test that asserted the one-band Backlog list was rewritten to the case that replaces it, its expected values from that case's Then:

  | Old test | Now |
  |---|---|
  | "DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at top / bottom / B1 / B2…" (4) | "DRAG-3.36, DRAG-6.34: …top / bottom band…", an Active and a Done Card (4). The Active Card's bottom band keeps `@smoke`. |
  | "DRAG-6.32: a Done Card released on the Backlog list previews last…" | Folded into "DRAG-3.37, DRAG-6.34: …middle band…", an Active and a Done Card (2), plus "DRAG-3.37: B1, popped out… writes nothing" |
  | "DRAG-3.28: popping into the Backlog column commits a status write with no anchor…" | "DRAG-3.39: …popped into the Backlog list…", four aims, each for an Active and a Done Card (8) |
  | "DRAG-3.29: an own Backlog-list ghost stays B1/X/B2… a set-down writes nothing" | "DRAG-3.40": a reorder, a set-down that saves B1/after, and a card alone (3) |
  | "DRAG-3.31: the Backlog list names its single zone…" | "DRAG-3.43": with cards and empty (2) |
  | "DRAG-3.30: the Backlog list reserves one bottom zone of h + gap…" | "DRAG-3.42": two cards and one (2) |

  The DRAG-3.33/3.35 empty-list loop and the DRAG-3.34 loop are unchanged apart from the gap helper they reach Board layer through. The file's header now describes the positional list.
- **Each test change's check (the workflow's table):**
  - the rewritten and new tests: the Test Reviewer, a dissection and then a confirming pass (Review log);
  - the gap-helper swap in DRAG-3.33/3.35 and DRAG-3.34: a run, with the times above;
  - the IDs the file no longer carries: the living-docs handoff;
  - the Code Reviewer on the spec (Review log). There was no `/code-review`, since no shared helper changed.
- **Corrections after a red run,** both before any review and both accepted by the Test Reviewer:
  - DRAG-3.39's "below B3" aim rested on B3's bottom quarter, which left the ghost before B3. It now rests half a row below B3, in the list's body.
  - DRAG-3.42 measured the dividers from the first and last card. They are now measured from the region's own edges, its zones included, as DRAG-3.35's "the top divider cuts through the first card" requires.
- **Case state:**
  - DRAG-3.36, 3.37, 3.39, 3.40 and 3.43: authored, and the Test Reviewer finds each proved.
  - DRAG-6.34: authored. The first pass found the pending marker unasserted, and the confirming pass finds it closed.
  - DRAG-3.42: authored for the Backlog list. The Done half is unauthored until Phase 5 builds it.
  - DRAG-3.38, DRAG-1.38 and DRAG-4.41: unauthored at the surface, Phase 7's (DRAG-1.38's Done half after Phase 5). The unchanged empty-list test asserts DRAG-3.38's Active-Card half without carrying its ID. The Test Reviewer finds a surface test for DRAG-1.38 feasible.
- **Open for Nathan:**
  - **Internal mappings the Test Reviewer proposed.** `dragStructure.test.ts` and `dragOverlayGeometry.test.ts`'s DRAG-1.38 tests need your approval. Neither covers the Done half or the release in the body, so DRAG-1.38 stays `Open` on them. It reads `popSession.test.ts`'s DRAG-1.38 test, and its DRAG-4.41 test (which Card the zoom clock runs on), as clock logic, approved outright; confirm if you read DRAG-4.41's otherwise. My recommendation: approve none yet, and take DRAG-1.38 and DRAG-4.41 at the surface in Phase 7, where the Done halves land too.
  - **Smoke.** The `@smoke` tag stays on the Active Card's bottom-band release, the same gesture as before. It now proves a status write that names an anchor, where it proved one with none. Approve it, or name another Backlog test for the seam.
- **Case gaps, already in Scope:** the Test Reviewer found DRAG-3.35 and DRAG-3.29 (and with them DRAG-3.31 and 3.32) still describing the one-band Backlog list. Scope's "Live cases trimmed at close" covers each, so no new item.
- **Files in scope:** `tests/ui/drag-backlog-list.spec.ts`, and this plan.
- **Next command:** Nathan's review and commit of Phase 4; then Phase 5 (the Coder's), after which `drag-band-contracts.spec.ts` and `boardDragScenario.ts`'s comment come to the QA Engineer.
- **JSON reports:** `tests/output/qa-s2p4-file1.json` (the first run, 27 passed, 4 failed: the two corrections), `qa-s2p4-fix1.json`, `qa-s2p4-file2.json`, `qa-s2p4-file3.json`, `qa-s2p4-file4.json`, `qa-s2p4-repeat3.json`, `qa-s2p4-repeat3b.json`, `qa-s2p4-areas.json`. The last green full run is `qa-p7-full1.json` (Story 1).
- **Tree id at the reviewers' last pass:** `f4e8d4906c68c4342c2db411a51787393bba1895` (the Test Reviewer's confirming pass); the Code Reviewer judged `5f8415641863f039c927134745190e95e0f49a65`. After them, the five computed test titles went back inside their `test(` calls (Review log, the Code Reviewer's finding 5). No wording or assertion changed.

## Review log

### Code Reviewer, Phase 4, `tests/ui/drag-backlog-list.spec.ts`, on tree `5f8415641863f039c927134745190e95e0f49a65` against HEAD `e2910ead`

Review of the diff to `tests/ui/drag-backlog-list.spec.ts` (HEAD e2910ead against working tree 5f8415641863f039c927134745190e95e0f49a65). The brief gave scope only, no reasons. Line numbers are the working-tree file's (`C:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts`).

I read the spec whole, and these:
- the helpers the spec calls: `boardDragSurface.ts`, `boardDragScenario.ts`, `dragGesture.ts`, `overflowTree.ts::dropLineOn` and the `seed.ts` seeders;
- the `tests/AGENTS.md` bullets;
- `code-readability.md`, `code-comments.md` and `comment-truth.md`;
- the test-plan cases DRAG-3.36 to 3.43 and DRAG-6.34, and the wiki headings the header cites.

**Fix**

1. **Header, lines 45-50 (comment-truth: a summary of the usual path that omits the exception).**
   - It says the middle band "writes `status: backlog` alone, which keeps the item's position".
   - The spec's own middle-band test for D (lines 130-163) asserts the other path. A Done item holds no position, previews last and lands by the append fallback.
   - The old header said "or last when it holds none"; the rewrite dropped that clause.
   - Fix: restore it, for example "which keeps the item's position, or lands it last when it holds none".

2. **`gapBeside` comment, lines 87-88 (comment-truth: a statement the code doesn't bear out).**
   - It says the gap is "beside the list a card is picked up from", with "a Backlog card from its own list" for `'Backlog'`.
   - DRAG-3.39 (line 250) also calls `gapBeside(page, 'Backlog')` with an X or D that was picked up from Todo or Done. There it is a waypoint on the way into the Backlog list.
   - Fix: reword so it covers both uses, for example "the gap beside a list's column, where a drag is at Board layer: where X pops out of Todo, D out of Done, a Backlog card out of Backlog, and the way into the Backlog list".

3. **DRAG-3.42 title, line 545 (comment-truth: a test title that promises what its test doesn't check).**
   - It reads "reserves two zones outside its list, which hovering never changes and a lock collapses".
   - The test asserts the opposite for the zones. On hover `[data-carve-zone]` goes to count 0 (line 594), and only the region's height is unchanged.
   - The nearest plural antecedent for "which" is "zones".
   - Fix: say the height is what hovering never changes, for example "reserves two zones outside its list; hovering never changes its height, and a lock collapses the reservation".

4. **Smoke comment, line 95 (comment-truth: a claim a path breaks).**
   - It says "The release in the bottom band is the smoke test".
   - Only the Active Card's bottom-band release is tagged `@smoke` (line 101: `origin === 'Todo' && band === 'bottom'`). The Done Card's bottom-band release is not.
   - Fix: "An Active Card's release in the bottom band is the smoke test…".

5. **Readability, lines 99-126, 131-134, 228, 399 and 545 (code-readability, "name the inline object or computed `${…}` that spreads a call", Review line).**
   - Each of these `test(` calls carries a computed title, and the first also an inline `{ tag: … }` object. Prettier therefore spreads the call one argument or destructured parameter per line.
   - Naming the pieces above the call (`const title = …`, `const tag = …`) brings each back to one line, for example `test(title, { tag }, async ({ page, request, projectSidebar }) => {`.
   - Line 131 is a ternary of two string literals rather than a template. The same naming applies.
   - The file at HEAD already has this shape at old lines 479 and 504. Those lines are untouched by the diff, so the rule binds the diff's additions only.

**Consider**

6. **`expectOneAnchoredMove`, lines 304-319 (tests/AGENTS.md "Never hand-roll … a read that a helper already does"; code-readability, named type).**
   - `boardDragSurface.ts::expectOneMove(writes, id, body)` already asserts one PATCH to `/items/:id/move` with a body. The new helper repeats its URL regex and differs only in `expect.objectContaining`.
   - Calling `expectOneMove(writes, id, expect.objectContaining({ anchorId, side }))` should replace it, if the matcher type-checks against `Record<string, unknown>`. Otherwise, widen `expectOneMove`'s body type once, in the shared helper.
   - If the helper stays, type `writes` as `readonly RecordedWrite[]` (`requestHarness.ts`, as `expectOneMove` does) instead of `Awaited<ReturnType<typeof settledWrites>>`. The signature then fits one line.

7. **`gapBeside` repeats inside the same file.**
   - Lines 455 and 512-513 hand-roll the same two gap expressions (Todo to In Progress, Backlog to Todo, Shipped to Done) that `gapBeside` now names (lines 89-93).
   - Switching them to `gapBeside` would keep one definition per gap.

8. **Wording that reads ambiguous or garbled (no false claim).**
   - **Line 420:** "the two zones' are the list's only ones" drops its noun. For example, "the two zones' labels are the only ones the list shows".
   - **Line 228, the `aim` strings:** "its ghost between B1 and B2, above its middle" reads as the ghost being above its own middle. What leans is the carried Card, relative to the ghost's middle (`leanAtGhost`). For example, "the carried Card above the ghost's middle".
   - **Lines 192-195, `NEIGHBOR_AIMS` comment:** "the row at the far end from the aim" is literally true only for the two end aims. For the two "between B1 and B2" aims, `via` is B1, which is adjacent to the aim. "The row the ghost should arrive from" would be true for all four.

**Checked, no finding**
- **Case IDs:** DRAG-3.33, 3.34, 3.35, 3.36, 3.37, 3.39, 3.40, 3.42, 3.43 and 6.34 are all in the test-plan catalog and open the titles that cover them. There is no provenance, history, or forward reference in any comment.
- **Wiki pointers:**
  - Header: board-drag-interaction §2 and §5, item-positioning §7.4 and §7.5, and boards-columns-unsorted §3b all resolve to existing headings.
  - NEIGHBOR_AIMS comment: `dragGesture.ts::topQuarter` resolves, and the file name is unique in the repo.
- **Comments against the code:** each of these matches its code:
  - the `seedBacklogBoard`, `expectBacklogBoardGiven`, `seedOwnListBoard` and `expectOwnListGiven` comments;
  - the 3.42 comments at lines 542-543, 567-569, 584, 591, 597 and 608;
  - the Given comments in the 3.37, 3.39, 3.40 and 3.43 tests.
- **Titles against assertions:** the 3.36, 3.37 (all three), 3.39, the three 3.40 and 3.43 titles match what their tests assert. The 3.42 title is the exception, finding 3.
- **Imports and shapes:** every new import is used, and nothing nests conditionals three deep. No repeated inline object type was added.
- **Outside this diff, already tracked in the story plan:** these still describe the Backlog list as a single band or zone, which the new tests contradict.
  - `tests/helpers/boardDragScenario.ts` lines 100-103 and 184-186.
  - `tests/ui/drag-band-contracts.spec.ts` lines 252-255 and 373-378.
  - The test-plan "Automation test" lists for DRAG-3.27 to 3.31 still name this spec.

  I did not raise these against this diff.

Tree ids reviewed: working tree 5f8415641863f039c927134745190e95e0f49a65 against HEAD e2910ead (commit).

*QA Engineer's disposition:*
- **1 to 4:** taken. The header says the middle band "keeps the item's position, or lands it last when it holds none"; `gapBeside`'s comment names both uses; the DRAG-3.42 title now reads "…reserves two zones outside its list; hovering never changes its height, and a lock collapses the reservation"; the smoke comment names the Active Card.
- **5:** taken, then reverted. With a title or tag in a variable, `test(title, { tag }, …)`, the catalog tooling stopped seeing those tests. `scripts/check-docs/extract.mts`, which `report:catalog` and `check:e2e-areas` read, takes a test's title and tags from the `test(` call's own arguments. `check:e2e-areas` counted 478 tests instead of 483, and the five loops' case IDs and the `@smoke` tag dropped out of what it reads. The titles are back inside their calls, with the wording fixes kept. The rule and the tooling disagree: Triage.
- **6:** taken. The DRAG-3.40 tests call `expectOneMove(writes, id, expect.objectContaining({ anchorId, side }))`, which type-checks, and the local helper is gone.
- **7:** taken. DRAG-3.33/3.35 and DRAG-3.34 reach Board layer through `gapBeside`.
- **8:** all three taken: the DRAG-3.43 comment, the DRAG-3.39 aims ("the carried Card above the ghost's middle"), and the `NEIGHBOR_AIMS` comment ("the row the ghost should arrive from").

### Test Reviewer, Phase 4, first pass (dissect), on tree `5f8415641863f039c927134745190e95e0f49a65`

Test Reviewer, first pass (dissect). Tree id: 5f8415641863f039c927134745190e95e0f49a65.

Four cases fall short. DRAG-6.34 has a test gap: no test observes the pending marker. DRAG-3.42 and DRAG-1.38 have their Done halves untested, which the plan's Triage leaves to Phase 5. DRAG-4.41 rests only on one internal test, which leaves two clauses unproved. DRAG-3.36, 3.37, 3.39, 3.40 and 3.43 are proved. Both corrections are accepted. There are two case gaps: DRAG-3.35 and DRAG-3.29 still describe the old one-band Backlog list.

The brief is in form: it gives no reasons and argues no verdicts.

**Verdicts**

**DRAG-3.36: proves the case.** File: `tests/ui/drag-backlog-list.spec.ts`, the loop "DRAG-3.36, DRAG-6.34: {an Active | a Done} Card released in the Backlog list's {top | bottom} band previews and lands {first | last}, anchored on the {first | last} item".
- Given (B1, B2 in order; X Active in Todo; D Done): asserted before the pickup, by `expectBacklogBoardGiven`.
- Release at Board layer: `awaitPoppedOut`, and `settleOnBand` stops on the app's own band reading.
- Top band sends `status: backlog` with `{anchorId: B1, side: before}` and no workphase. Bottom band sends `{anchorId: B2, side: after}`. `expectOneMove` compares the whole body exactly, so "no workphase" is asserted too.
- After the response the item is Backlog with `workphaseId: null`. The column reads X, B1, B2 or B1, B2, X.
- D gets the same request, lands at that end, and has `completedAt` null (the Done variants).

**DRAG-3.37: proves the case.**
- Test: "DRAG-3.37, DRAG-6.34: an Active Card released in the Backlog list's middle band keeps its position, between B1 and B2".
  - The band is `middle` and the state `popped-out` at release, so it's released without popping in.
  - The request body is exactly `{status: 'backlog'}`: no anchor, no workphase.
  - After the response X is Backlog, `workphaseId` null, `position` exactly 2, and the column reads B1, X, B2.
- Test: "DRAG-3.37, DRAG-6.34: a Done Card released in the Backlog list's middle band previews and lands last, after B2".
  - Same request. D is Backlog, its position is above B2's (the append fallback), and the column reads B1, B2, D.
- Test: "DRAG-3.37: B1, popped out of the Backlog list and released in its middle band, is set back down and writes nothing".
  - It asserts the Backlog context at pickup, the pop-out, the middle band at Board layer, no writes, the item unchanged (deep-equal to its state before) and the column unchanged.

**DRAG-3.39: proves the case.** File: the loop "DRAG-3.39: {an Active | a Done} Card popped into the Backlog list, its ghost {…}, is placed {…}" (8 tests).
- Given: B1, B2, B3 and the Card's status are asserted. Popping in is asserted with `awaitDragContext(status:backlog)`.
- The shuffle and the ghost's slot: `paintedCardOrder`, which includes the transforms.
- The side highlight: `dropLineOn`.
- Each aim is asserted on the highlight, the write (exact body: no workphase) and the column order after the response:
  - between B1 and B2, above the ghost's middle: B1/after;
  - between B1 and B2, below its middle: B2/before;
  - above B1: B1/before;
  - below B3: B3/after.
- The item is Backlog with `workphaseId` null. In the Done variants, `completedAt` is null.

**DRAG-3.40: proves the case.** File: `tests/ui/drag-backlog-list.spec.ts`.
- "DRAG-3.40: within its own Backlog list, X moved to between B2 and B3 with the side highlight on B2 is placed after B2".
  - Given: B1, X, B2, B3, and U Active in Todo, between B1 and X by the API.
  - The ghost order is B1, B2, X, B3 and the highlight is B2/after.
  - The write names `{anchorId: B2, side: after}`; the case leaves the rest of the body open.
  - Afterwards the column reads B1, B2, X, B3, and X is Backlog with no workphase.
- "DRAG-3.40: X set back down in its own Backlog slot with the side highlight on B1 saves B1/after, so it now sorts before U".
  - Ghost in its own slot, highlight B1/after, write names B1/after.
  - B1.position < X.position < U.position. That is "directly after B1's" here, since U is the next item in the workflow's order.
  - The column still reads B1, X, B2, B3.
- "DRAG-3.40: a card alone in the Backlog list, picked up and set back down in its own slot, writes nothing".
  - Given: X alone. Context asserted, no writes, item unchanged.

**DRAG-3.42: Backlog paragraph proved; Done paragraph is a test gap.** File: the loop "DRAG-3.42: a Backlog list of {2 cards | 1 card} reserves two zones outside its list, which hovering never changes and a lock collapses".
- Proved, two cards, not the hover target:
  - the zones sit above the first card and below the last, each `(h + gap) / 2` tall;
  - the dividers sit `h` in from each region edge;
  - `h` is read from the carried copy and `gap` from Todo's cards.
- Proved, one card: each divider sits `(h + gap) / 2` in.
- Proved, hover target: the zones are gone, the ghost row is present and the height equals the unhovered height.
- Proved, lock: the Backlog list's height returns to its height before the drag.
- Test gap, the Done half: no test in scope asserts any of it:
  - the Done column's one zone of `h + gap` above its first card, with no dividers;
  - the zone giving way to the ghost, first in the list, with the height unchanged;
  - the Done column's reservation collapsing on a lock.
  The plan's Triage puts the Done list's change in Phase 5, so this is expected to stay open until then.
- The Vitest "DRAG-3.42" test in `dragBands.test.ts` doesn't touch the Done half either.

**DRAG-3.43: proves the case.** File: the loop "DRAG-3.43: {a Backlog list with cards reads "Move Top" and "Move Bottom" | an empty Backlog list reads "Move to Backlog"}, the Done list "Move to Done", and each gives way to the ghost".
- Given: titles asserted, both lists filled or both empty.
- Filled: the top zone reads "Move Top" and the bottom zone "Move Bottom". Only two `^Move ` labels exist, so the middle band has none.
- Empty: one "Move to Backlog".
- The Done list reads "Move to Done" in both variants.
- Hovering each column draws the ghost and leaves zero labels.

**DRAG-6.34: test gap, the pending marker.** Tests: the DRAG-3.36/DRAG-6.34 loop and the two DRAG-3.37/DRAG-6.34 tests.
- Proved, the preview:
  - top band: X first;
  - bottom band: X last;
  - middle band: X between B1 and B2;
  - D in the middle band: after B2.
  This is the ghost order before release, from `paintedCardOrder`.
- Proved, "the response leaves the item where it was previewed": `titlesIn` after the settled response equals the previewed order.
- Test gap: no test observes the order between release and the response. The Then states that "the preview **and the pending marker**" place the item. The wiki (§10) says "the placement is the ghost during the drag and the pending marker after release", so the pending marker is a separate observation.
  - How to close it: hold the move's answer (`requestHarness.ts::holdNextWrite`, the way `boardDragScenario.ts::ANSWER` is used elsewhere).
  - While it's held, assert the item's row has `data-pending="true"` and the painted order is the previewed one, then let the answer through.
- The Vitest "DRAG-6.34: Board layer — the Backlog list previews … by band" in `placement.test.ts` proves which slot each band's placement names. It doesn't prove the pending marker draws there after release, so it doesn't close this gap.

**DRAG-1.38: test gap. Only internal coverage, of the Backlog half.**
- `popSession.test.ts` "DRAG-1.38: the Backlog list holds over its outer body the same way…":
  - below the last card, inside the outer body: still locked, no exit clock running;
  - past the outer body: the pop-out clock starts.
- `dragOverlayGeometry.test.ts` "DRAG-1.38: the Backlog list bounds x only…": the carried card is held back sideways only, so it follows down the body.
- `dragStructure.test.ts` "DRAG-1.38: the Backlog list's boundsRect is its own outer body…": the context's bound is the column's outer body, not the content-sized list box.
- Not asserted by any test:
  - the whole Done half (Phase 5, per the plan);
  - "a release in the empty body before that commits the list's own within-action" (Backlog: the named neighbor's placement; Done: `status: done`, or nothing for a card already in it).
- No surface test carries the case. Reaching it through the UI looks feasible: lock in the Backlog list, rest in its empty body past `popDelayMs`, then assert the context still holds and the copy follows (`boardDragSurface.ts::withinExcess`).

**DRAG-4.41: test gap. Internal coverage only, partial.** Test: `popSession.test.ts`, "DRAG-4.41: in the Backlog list the zoom keys on the named relation as in any column: the named Card, wherever the cursor is".
- Proved:
  - with B1/after named and the cursor below both cards, the hold is on B1 and X enters B1's Descendants after the dwell plus the cue;
  - the same holds for B2/before.
- Not asserted:
  - that the cue runs on B1 (the test checks the hold's region, not the cue phase or a drawn cue on that Card);
  - "a release before the cue completes commits the reposition by the named neighbor".
- No surface test carries the case.

**DRAG-3.35: case gap, for the Test Planner.** Test: `client/src/components/workflow/dragBands.test.ts`, "DRAG-3.35: the Done list has no dividers, whatever its card count".
- The test still asserts the Done clause: no boundaries, and a middle band at both ends for 0, 1, 2 and 5 cards.
- It no longer asserts the Backlog clause, and that's right: the Then's last sentence ("The Done column and the Backlog column have no dividers, whatever their card count") contradicts wiki board-drag-interaction §5's Planned paragraph and DRAG-3.42.
- The Then needs its Backlog half dropped. The same root runs through these older cases' Backlog halves:
  - DRAG-3.31 says "Move to Backlog" with cards or none, which the DRAG-3.43 tests now contradict;
  - DRAG-3.32 says the Backlog column keeps single-band geometry.

**DRAG-3.29: case gap, for the Test Planner. No change to the test needed.** Test: `client/src/components/workflow/dragRequest.test.ts`, "DRAG-3.29, DRAG-3.34: a card set back down in its own Backlog or Done list, naming no anchor, is identity, and any other list is not".
- Only the title's wording outside the IDs changed, which by the workflow's table needs only the gate.
- The assertions are consistent with the planned rules:
  - the Backlog `existing` slot is identity, which is DRAG-3.37's set-down;
  - `append` with no others is identity, which is DRAG-3.40's lone card;
  - the Done half stands;
  - DRAG-3.34's non-identity cases stand.
- Case gap: DRAG-3.29's Then still says that in the Backlog column "the ghost stays in X's slot, no card shuffles, and a release anywhere in the column sends no request". That contradicts DRAG-3.40 and wiki §2's Planned replacement for rule 6.
- Separately, `tests/ui/drag-backlog-list.spec.ts` no longer carries these IDs, though their Automation lines name that file: DRAG-3.27, DRAG-3.28, DRAG-3.29, DRAG-3.30, DRAG-3.31 and DRAG-6.32. Per the workflow's table, that's a living-docs handoff item.

**Corrections after a red run**

1. **DRAG-3.39, the "below B3" aim: accepted.** It changes only where the gesture aims. Every clause is still asserted: slot 3 in the painted order, the drop line on B3/after, the exact write, and the column order. One note: the cursor now rests in the list's body below B3. A release from the Board-layer bottom band there would send the same `{B3, after}` request. So the in-context Given at release rests on the `dropLineOn` assertion, which holds only if no drop line is drawn at Board layer. An explicit `awaitDragContext(page, statusRegionKey('backlog'))` just before release would make that independent of it. This is a recommendation, not a gap.
2. **DRAG-3.42, the dividers: accepted.** The new measurement point, the region's edge with its reserved zones included, is the one the wiki uses. §5 says a divider a full `h` in from the edge "falls at the vertical midpoint of the real card", and that the one-card edge `(h + gap) / 2` keeps the card a whole middle band. Both hold only with the dead zone inside the edge, not from the first card's top. The tolerance (`toBeCloseTo(edge, 0)`) and the expected values are unchanged.

**Held-off cases**

None in the brief.

**Proposed mappings**

- **DRAG-1.38 (Backlog half):**
  - `popSession.test.ts` "DRAG-1.38: the Backlog list holds over its outer body…". This is a drag clock's logic (when the pop-out clock starts), so it's approved outright.
  - `dragStructure.test.ts` "DRAG-1.38: the Backlog list's boundsRect…" and `dragOverlayGeometry.test.ts` "DRAG-1.38: the Backlog list bounds x only…" need Nathan's approval.
  - Together they cover the Backlog half's bound and clamp. They don't cover the Done half or the release-in-the-body clause, so the case stays `Open` on these alone. A surface test is the better route, since one looks feasible.
- **DRAG-4.41:** `popSession.test.ts` "DRAG-4.41: …". I read which Card the zoom clock runs on as clock logic ("what counts toward it"), so approved outright. Nathan confirms if he reads it otherwise. It's partial (see the verdict), so the case stays `Open` on it alone.
- **Not proposed, because surface tests cover the whole case:**
  - `placement.test.ts` "DRAG-3.39: …" and "DRAG-3.40: …";
  - `dragRequest.test.ts` "DRAG-3.36: …" and "DRAG-3.37: …";
  - `StatusColumn.test.tsx` "DRAG-3.43: …".
- **Not proposed, because it covers nothing the surface tests miss:**
  - `dragBands.test.ts` "DRAG-3.42: …": like the surface test, it leaves the Done half untested;
  - `placement.test.ts` "DRAG-6.34: …": it doesn't reach the pending marker.

**Cost verdicts**

None. No test in scope shows a signal I can see. The DRAG-3.39 and DRAG-3.42 tests each wait out two clocks in a row, which is the limit, not over it. Their precise steps (the lean at the ghost's middle, the exact height equality) are precision the Then states. The brief gave no run times, so I couldn't judge the 4-second signal.

**Deferred**

None.

*QA Engineer's disposition:*
- **DRAG-6.34's pending marker:** a test gap, fixed. The three tests release through `releaseWhilePending`, which holds the answer and asserts the row's `data-pending` and the previewed order meanwhile. The confirming pass below finds it closed.
- **The recommendation on correction 1:** taken. DRAG-3.39 asserts the Backlog context just before its release.
- **DRAG-3.42's and DRAG-1.38's Done halves:** Phase 5 builds them; their tests follow it.
- **DRAG-1.38 and DRAG-4.41 at the surface:** Phase 7, with Scope's other Open cases.
- **The case gaps on DRAG-3.35 and DRAG-3.29** (and DRAG-3.31, 3.32): Scope's "Live cases trimmed at close" holds each.
- **The proposed internal mappings:** for Nathan, in the Results.
- **The IDs this file no longer carries:** the living-docs handoff.

### Test Reviewer, Phase 4, confirming pass, on tree `f4e8d4906c68c4342c2db411a51787393bba1895`

Test Reviewer, confirming pass. Tree id: f4e8d4906c68c4342c2db411a51787393bba1895. Previous pass: 5f8415641863f039c927134745190e95e0f49a65. Changed file: `tests/ui/drag-backlog-list.spec.ts`.

The DRAG-6.34 pending-marker gap is closed, and none of the other changes regresses anything.

**Gaps**

**DRAG-6.34, the pending marker: closed.** Tests:
- the loop "DRAG-3.36, DRAG-6.34: {an Active | a Done} Card released in the Backlog list's {top | bottom} band previews and lands {first | last}, anchored on the {first | last} item";
- "DRAG-3.37, DRAG-6.34: an Active Card released in the Backlog list's middle band keeps its position, between B1 and B2";
- "DRAG-3.37, DRAG-6.34: a Done Card released in the Backlog list's middle band previews and lands last, after B2".

These tests now release through `releaseWhilePending`. It holds the move's answer (`requestHarness.ts::holdNextWrite`, whose header says the write reaches the server and only the page's answer waits). It releases, waits for the held request, and then asserts two things while the answer is still held:
- the item's row in the Backlog region has `data-pending="true"`;
- `paintedCardOrder(region)` equals the order previewed before release.

That covers "the preview and the pending marker place X" for each band:
- first, before B1 (top band);
- last, after B2 (bottom band);
- between B1 and B2 (middle band);
- D after B2 (middle band).

After the answer lands, the test checks the column against the same order, which still covers "the response leaves the item where it was previewed". With the earlier preview and response clauses, the surface tests now assert DRAG-6.34's whole Then. The Vitest DRAG-6.34 test in `placement.test.ts` should therefore not be mapped beside them.

**Regressions**

None. Each change, before and after:
1. **DRAG-3.39 loop.** `awaitDragContext(page, statusRegionKey('backlog'))` now sits between the `dropLineOn` assertion and `releaseMove`. Every earlier assertion is unchanged. The added check pins the popped-in Given at release, so the "below B3" release can no longer pass as a Board-layer bottom-band release.
2. **DRAG-3.40's two anchored tests.** `expectOneMove(writes, id, expect.objectContaining({ anchorId, side }))` asserts what the local `expectOneAnchoredMove` did:
   - exactly one write;
   - a `PATCH` to `/api/items/<id>/move`;
   - a body containing the anchor and side, with the rest left open as the Then leaves it.
3. **Titles.** The DRAG-3.39 aim wording and the DRAG-3.42 wording changed outside the case IDs only, and the IDs are intact. The workflow's table sends that to the gate alone.
4. **DRAG-3.33/3.35 and the DRAG-3.34 loop.** `gapBeside('Todo')`, `gapBeside('Backlog')` and `gapBeside('Done')` return `gapBetween` over the same column pairs the inline calls used: Todo and In Progress, Backlog and Todo, Shipped and Done. The state and every assertion are unchanged.
5. **Comments only:** the file header, the `gapBeside`, `NEIGHBOR_AIMS` and smoke comments, and the DRAG-3.43 comment. No assertions changed.

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-11-29:** Nathan confirmed the Backlog list's placement by drag is this story's, not Story 1's.
- **2026-11-30:** the roadmap's Story 2 entry holds two items from Story 1's Triage: the stale-`effectiveStatus` entry in its Inbound now also covers the refresh after a parent's status write, and its first plan question says where Story 1 put the Backlog and Done lists. Whoever writes this plan moves them in.
- **2026-12-06:** G8's Backlog choice and its open question left this story (Nathan). Every board shows Backlog first and Done last, as Story 1 built them and wiki boards-columns-unsorted §3b states, and neither merges with a workphase column. Hiding, reordering and merging them went to [Board Rework](../tech-debt-stories/board-rework.md), with the board items from `epic-8-decisions.md`.
- **2026-12-06:** Nathan ruled the Backlog list's placement by drag: it drags as a column with one workphase does. It's in Wiki rulings carried here, and its open question is closed.
- **2026-12-06:** Nathan ruled the Done list's tie-break: newest created first. Where a previewed item reads, and where the list's drop zone sits, follow from G16 and §10. All three are under G16 in Wiki rulings carried here, and the open question is closed.
- **2026-12-06:** Nathan ruled which Stubs G12 draws as done: every one whose effective status is Done. It's under G12 in Wiki rulings carried here. The look's placeholder is an open question.
- **2026-12-06:** Nathan ruled the stale `effectiveStatus` and the refresh after a parent's status write, from the roadmap's Inbound: the board works a Stub's effective status out from the statuses it holds. It's in Wiki rulings carried here; the Inbound entry moves in with the plan.
- **2026-12-06:** C-6b closed (the Architect, Nathan agreeing). Story 1 removed the client's `isTerminal` reads and made list membership one rule (`itemListOps.ts::listHolds`). The covered workphases are read from `column.subRows` in two places, each a one-line read of server data. The rest stays with Board Rework's column merging and expanding entry, item 2.
- **2026-12-06:** plan written by the Architect, from the stub, the roadmap's Story 2 entry and the rulings above. "Wiki rulings carried here" became Phase 0's D1–D5, and D6 records C-6b. The roadmap's "For its plan" and Inbound items moved into Goal, Phase 0 and Inbound deferrals, with the lines the audit cited checked against the code and corrected where batch 7 moved them (`useBoardDnd.ts`, `BoardView.tsx`, the two column frames).
- **2026-12-06 — Nathan's rulings before Phase 1 (PO).**
  - **The done look's placeholder:** the title struck through, in a muted text color. A Stub whose effective status is Backlog and one whose effective status is Active are drawn the same, in plain text. Written in wiki item-attachment §12, with the placeholder under its Open questions. The plan's Open question is closed.
  - **The carried Stub copy matches the ghost:** both are drawn as done whenever the item would read Done where the ghost is. Written in wiki board-drag-interaction §5a. A shortCard copy draws no done look, since a Card has none.
  - **Story 4's checkbox,** given with the first ruling. It's recorded in [Story 4](story-4-stub-checkboxes.md)'s Amendments and isn't in this story's wiki.
- **2026-12-07 — Phase 1, the wiki (PO).** D1–D5 are written in as `**Planned:**` passages, in the sections Scope lists.
  - **Scope additions:** item-positioning §7.4 and §7.5's last paragraph, which said the Backlog column offers no placement by drag. Also board-drag-interaction §3.1's zoom clock and §5a's drag copies.
  - **Deductions:**
    - **The lists in board-drag-interaction §1 and §1.1 (finding #3).** Each list is a column region whose box is its list, and sits at the Column/sub-row layer, so a Card in a list has its Descendants below that list. This follows from boards-columns-unsorted §3b, which makes them columns, and from §2 rule 6 and §5, which already treat each list as a context. It describes what Story 1 built (the audit's finding #3), so it's unmarked.
    - **The Done list's outer-body bound** (board-drag-interaction §2, §3). It follows from the merged column's rule, since the geometry is the same: a content-sized list in a full-height body. The Backlog list's is D1's.
    - **D3's details** (§6.1, §3, §3.1). They follow from §6.1's stages, keyed on the Card under the cursor:
      - the dwell shows nothing new, since there's no side highlight;
      - both clocks reset when the Card under the cursor changes, the cursor leaving every Card included, and on a pop-out and a cancel;
      - over the ghost or the list's empty body there's no Card, so nothing starts;
      - an invalid target never starts the dwell (§3.2);
      - a release before the pop commits the list's own within-action (§1.1 rule 1).
    - **A previewed item's statuses** (item-attachment §12). Before an answer, a Stub counts with the status its preview shows, by §10's "the preview shows where the write will actually land the item". So a Card dropped on the Done column draws its Stubs as done from the release. Phase 1 asked for this.
    - **D1's set-down follows rule 5, not "writes nothing".** D1 says a Card set back in its own slot in the Backlog list "writes nothing, as there", and Phase 2 lists "a set-down in its own slot writing nothing". But in a column, board-drag-interaction §2 rule 5 saves the named anchor when the card has a neighbor, because unseen items can sit between the neighbors, and only a card alone in its list writes nothing. That reason holds in the Backlog list: Active items share its order (G20), so they can sit between two Backlog neighbors. D1's ruling is that the list drags as a column does, so the wiki's rule 6 applies rules 1–5 there. **For the Architect:** D1's bullet and Phase 2's line say otherwise. They're left as written for the Architect to correct, or for Nathan to dispute the deduction.
  - **Removed:** board-drag-interaction's Open question on zooming into a Card in the Done or Backlog column, which D1 and D3 answer. Rule 6's live text still points to it until the Planned rule 6 is built.
- **2026-12-07 — Phase 2, the test plan (Test Planner).** The cases are listed in Scope.
  - **The Backlog list's set-down follows the wiki** (Nathan, 2026-12-07). A card with a neighbor saves the named anchor (wiki board-drag-interaction §2, rule 5). Only a card alone in the list writes nothing. DRAG-3.40 holds it. **For the Architect:** D1's bullet and Phase 2's line still say a set-down "writes nothing".
  - **The lists' bound is its own case, DRAG-1.38,** beside DRAG-1.25 rather than a variant inside it. DRAG-1.25 is live, and a case carries one status.
  - **Scope's "ATT-12 (a Stub's look)" is ATT-1,** which holds item-attachment §12's cases. ATT-12 holds API requests.
- **2026-12-07 — the Architect, after Phases 1 and 2.** Both notes for the Architect above are applied.
  - **D1's set-down follows rule 5.** D1's bullet and Phase 2's line now say that a Card set back down with a neighbor saves the named anchor, and only one alone in the list writes nothing. The plan's first wording, "writes nothing, as there", misread rule 5: a column's set-down saves the anchor too.
  - **Phase 4's `isIdentity` line.** The function needs no new branch: once the Backlog list's release names an anchor, its existing check gives rule 5. Its comment at `dragRequest.ts:39-40` joins Phase 4's list of comments to change.
  - **The lists' bound is DRAG-1.38,** so Phase 2's line and finding #3's entry no longer say it's a variant of DRAG-1.25.
  - **The done look's placeholder is ruled** (D4), so Phase 6 and Out of scope no longer point to Open questions for it.
- **2026-12-08 — the Test Planner's check-back on DRAG-3.37 (PO, Nathan ruling).** The Backlog column's middle band follows the set-down rule. An item already in the Backlog list, released in the column's middle band, is being set back down, and nothing is written. The middle-band row of the band table tested that only by covered-set membership, a workphase column's term. Written into wiki board-drag-interaction §5's Planned paragraph on the Backlog column. The Open question is closed. DRAG-3.37's Beyond the wiki note can come off.

## Open questions

Nothing open.

## Triage

- **Phase 3, the groundwork (Coder).**
  - **A failed workphase create no longer reloads the board, and keeps its draft** (Nathan, 2026-12-07, his option A). The add form's drafts moved from `useWorkphaseManagement.ts` into `WorkphaseManagerPanel.tsx`, and every board reload unmounts the panel. So `handleCreateWorkphase` answers whether it made a workphase, and `BoardView.tsx` reloads only after one that did. Before, a failed create reloaded anyway, and the reload kept the typed name only because the drafts lived above it. Three small differences remain: closing the workphase panel now drops an unsent name; a create whose answer never arrives (the server made it, the response was lost) isn't on the board until the next reload; and `handleCreateWorkphase` answers before the reload finishes (`void loadBoard()`), so the panel clears its draft first and the reload then unmounts it. No wiki or test-plan rule says any of them.
  - **The workphase notice stays in `BoardView.tsx`.** It is set after a delete's reload, which unmounts the panel, so it can't move into it. The Inbound entry named the drafts alone.
  - **The new Vitest tests carry no case IDs:** `dragPickup.test.ts`, `HierarchyModalContext.test.ts` and `WorkphaseManagerPanel.test.tsx`. The hook's pickup cases in `useBoardDnd.test.ts` (DRAG-1.36, 2.11, 2.12, 2.23, 8.x) stay where they are, still reaching the pickup through the hook. Only that file's header comment changed. Moving them down to the pure module would change an ID-bearing test's setup.
  - **ID-bearing Vitest changes:** none.
- **Phase 4, the Backlog list's drag (Coder).**
  - **The side highlight and the zoom needed no code of their own.** The live line and the zoom clock already read the named neighbor in every card list (`dragCollision.ts::namedAnchorFor`, `popSession.ts::namedCardCandidate`). What changed is the Backlog list's shuffle: its rows now slide, so the named neighbor is the ghost's, as in a column. DRAG-4.41's Vitest pins it.
  - **The Done list's outer-body bound waits for Phase 5,** as the plan orders it, though Phase 1 has written it. `boundedByOuterBody` names the Backlog list alone until then.
  - **An empty Backlog list's reservation is now the empty-region shape (`'empty'`), not the empty Done list's (`'none'`).** They draw the same, one bordered "Move to Backlog" zone, and differ only in name.
  - **ID-bearing Vitest changes** (for the Test Reviewer):
    - `placement.test.ts`: "DRAG-3.27, DRAG-3.28: the Backlog list never anchors either" is replaced by two tests, "DRAG-3.39: in the Backlog list a release takes the anchor and side it names" and "DRAG-3.40: a Backlog card set back down in its own slot saves the neighbor it names". DRAG-3.27 and DRAG-3.28 leave that title. DRAG-3.28's Done half keeps its own test.
    - `placement.test.ts`: "DRAG-6.32: Board layer — the Backlog list previews an incoming item at its kept position" becomes "DRAG-6.34: … previews by band". The top band now expects `first` and the bottom `last`; the middle and the no-position cases are unchanged.
    - `dragRequest.test.ts`: "DRAG-3.27: a drop on the Backlog list writes the status alone" is replaced by "DRAG-3.36" (the top and bottom bands' anchors) and "DRAG-3.37" (the middle band, which keeps the old test's assertion, and a set-down that writes nothing).
    - `dragBands.test.ts`: "DRAG-3.35: the Backlog and Done lists have no dividers" becomes "DRAG-3.35: the Done list has no dividers". Its Given loses the Backlog list, which the new "DRAG-3.42" test carves as a workphase list.
    - **New tests carrying IDs:** DRAG-3.43 (`StatusColumn.test.tsx`, the Backlog list's "Move Top" and "Move Bottom"), DRAG-1.38 (`dragStructure.test.ts`, `dragOverlayGeometry.test.ts` and `popSession.test.ts`: the Backlog half only) and DRAG-4.41 (`popSession.test.ts`). `StatusColumn.test.tsx`'s untagged "a populated list reads 'Move to …' in one zone" is now the Done list's alone.
    - **Its title narrowed, its assertions unchanged:** `dragRequest.test.ts`'s "DRAG-3.29, DRAG-3.34: a card set back down in its own Backlog or Done list, naming no anchor, is identity". "naming no anchor" is new, since a set-down beside a neighbor in the Backlog list now writes. What it asserts for the Backlog list is DRAG-3.37's middle-band set-down.
  - **Playwright tests the change breaks, for the QA Engineer.** Each asserts the one-band Backlog list the story replaces, so none is a regression:
    - `tests/ui/drag-backlog-list.spec.ts`: the `@smoke` loop "DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at top / bottom / B1 / B2 of the Backlog list has no positional bands or anchor" (`:64`), "DRAG-3.28: popping into the Backlog column commits a status write with no anchor" (`:102`), "DRAG-3.29: an own Backlog-list ghost stays B1/X/B2 … and a set-down writes nothing" (`:122`), "DRAG-3.31: the Backlog list names its single zone" (`:153`) and "DRAG-3.30: the Backlog list reserves one bottom zone of h + gap" (`:304`). Its header (`:41-43`) describes the single band too.
    - `tests/ui/drag-band-contracts.spec.ts:328`, "DRAG-3.30, DRAG-3.32: exact Board reservations and dividers collapse …", in all three variants: it expects no dividers on the Backlog list. Its lines 252-255 and 373-378 also describe the Backlog list as a single band.
    - `tests/helpers/boardDragScenario.ts:184-186`: `singleBandPoint`'s comment says a status list (Backlog or Done) is one band and cites DRAG-3.27. A populated Backlog list has no single zone now.
    - **Not caused by the change:** ten other failures in the 4-worker area run (DRAG-4.40/5.20 B13, DRAG-1.16, DRAG-6.5, DRAG-6.8, DRAG-6.9, DRAG-5.19/5.24 and DRAG-2.22). Run again by themselves at 2 workers, all 41 tests in those blocks passed.
- **Phase 4, the Backlog list's spec (QA Engineer).**
  - **A readability rule the catalog tooling can't follow** (from the Code Reviewer's finding 5, Review log). `.claude/guides/code-readability.md` asks for a computed `${…}` argument that spreads a call to be named above it. For a test title or tag, that hides the test from `scripts/check-docs/extract.mts`, which reads a test's title and tags from the `test(` call's own arguments. `report:catalog` and `check:e2e-areas` are built on it, so a named title drops that test's case IDs and tags from the coverage report and the area check, with no warning: `check:e2e-areas` counted 5 fewer tests and still reported 0 findings. I left the titles inline. **Options:** say in the guide that a test's title and tags stay in its call; teach the extractor to follow a local `const`; make the extractor report a test whose title it can't read; defer it; or leave it as it is, with no rule. **Lean:** say it in the guide, and have the extractor report a title it can't read, so the next test like this fails loudly.

## Living-docs handoff

- **Planned passages now built:**
- **Passages superseded:**
- **Implementation passages to place:**
- **Test-plan cases affected:**
  - *(QA Engineer, Phase 4)* `tests/ui/drag-backlog-list.spec.ts` no longer carries DRAG-3.27, DRAG-3.28, DRAG-3.29, DRAG-3.30, DRAG-3.31 or DRAG-6.32. The Automation lines of all six still name it. Each test that carried them asserted the one-band Backlog list, and was rewritten to the case that replaces it (DRAG-3.36, 3.37, 3.39, 3.40, 3.42, 3.43 and 6.34; the Results' table). The DRAG-6.32 test of a Done Card in the middle band became part of DRAG-3.37's middle-band test. DRAG-3.35 left the band loop and stays on the empty-list test. DRAG-3.27 and DRAG-6.32 are deleted at close, and DRAG-3.28 to 3.31 lose their Backlog halves (Scope). This file was DRAG-3.27's only carrier, so the coverage report will find its coverage lost.
- **Vitest tests whose assertions or setup changed:**
- **Wiki sections added, changed, moved or removed** (PO, at close):
