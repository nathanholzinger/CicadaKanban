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
| `workflow/dragRegions.ts::offersNoPlacement` | Phase 4, D1: the one test for "this list offers no placement", true for the Done list alone. `CardList.tsx`'s no-shuffle strategy, `dragBands.ts::reservationFor` and `placement.ts`'s no-anchor paths ask it, and from Phase 5 the collision's candidates (`rowsNamed`) and the zoom candidate (`popSession.ts::zoomCandidate`). `statusList` still names the status a drop writes. |
| `workflow/dragRegions.ts::boundedByOuterBody` | Phase 4 and Phase 5, finding #3: a merged column and the Backlog and Done lists hold their context over their outer body. `dragStructure.ts::measureRegions` gives them `boundsRect`, and `dragOverlayGeometry.ts::clampToCurrentContext` leaves their y free. |
| `workflow/itemListOps.ts::byCompletedAtThenCreatedAt` | Phase 5, D2: the Done list's order, newest completion first, a tie newest created first, and an item with no `completedAt` (a previewed one) first. |
| `BandGuides.tsx::DragCarveFrame` (the `'status'` shape) | Phase 5, D2: the Done list's one zone of `h + gap` is drawn above its first card, where the ghost previews. `dragBands.ts::reservationFor` sizes it as before. |
| `workflow/popSession.ts::zoomCandidate`, `cardUnderCursorCandidate`, `heldCandidate` | Phase 5, D3 (G17): in the Done list the zoom keys on the Card whose region holds the cursor; in any other card list on the named relation (`namedCardCandidate`). `heldCandidate` is the dwell-then-cue clock both share. |
| `lib/effectiveStatus.ts::effectiveStatusOf`, `laterStatus` | Phase 6, D5: the board's copy of the server's G11 walk (`server/src/lib/effectiveStatus.ts`), with its cycle guard, over the status, parent and attachment the caller gives. Story 4's checkbox reads it, through the reader below. |
| `workflow/itemListOps.ts::effectiveStatusReader` | Phase 6, D5: the walk over each item as the board draws it (`renderedStatus`, `renderedParentId`, `renderedIsStub`), so a previewed item counts with its preview's status. `carried` is the dragged item's parent at a Card's Descendants layer, from the projection. Never the wire's `effectiveStatus`. |
| `workflow/EffectiveStatusContext.ts` (`useEffectiveStatusStore`, `useDrawnDone`) | Phase 6, D4 and D5: `BoardView.tsx` holds the reader and provides it around the board and the DragOverlay, so the carried copy reads as its ghost does. |
| `StubRows.tsx::StubBody` | Phase 6, D4: the done look's placeholder (the title struck through, muted) on every Stub-row render, the section's rows, the hierarchy modal's, the static rows under its backdrop, the ghost and the carried copy. The overflow row and a shortCard don't draw it. |
| `workflow/dragCollision.ts::CollisionSession` (`context.rowsNamed`) | Phase 5, D3: locked in the Done list, `over` is the list's container alone, so no row is named. No side highlight is drawn and a release names no anchor. `useBoardDnd.ts::collisionDetection` sets it from `offersNoPlacement`. |

## Results

**Phase 5, the Done list's Playwright fixes (QA Engineer, 2026-12-08).** Nathan: with Phase 4 committed and Phase 5's code done, fix the remaining Playwright tests; any that fail on the Stub's look wait for Phase 6. None did. The Coder's final tree is `7381d6520707c9c3ee1b51b9ac9e1d0be6f733e1`. This stop changed only `tests/` and this plan's QA sections; the tree id at the reviewers' last pass is `6b7551b0e05906d74054d0a65803cc64a62cf7f6`. Nothing is committed.

- **State: green.**
  - **The area run on the Coder's tree** (smoke, then DRAG and BCU, `tests/output/qa-s2p5-areas.json`): 409 passed, 20 skipped, 13 failed, 0 flaky, 382 s. `item-positioning.spec.ts`, outside those areas, failed TC-6.4 (`qa-s2p5-tc64.json`). All 14 failures assert the old Done list or the Backlog list's single band; none is a regression, and none is the Stub's look. An earlier start of this run overlapped the Coder's gate for about 3 minutes and was stopped; the Coder's server results matched Phase 4's.
  - **The area run on the fixed tree** (`6b7551b0`, `qa-s2p5-areas2.json`): 422 passed, 20 skipped, 0 failed, 0 flaky, 383 s. `item-positioning.spec.ts` 3 passed (`qa-s2p5-tc621.json`). The Coder reports this run as Phase 5's E2E.
  - **The gate's checks on test files:** `typecheck:root`, `lint` (`check:docs` 638 files, 0 hits; `check:e2e-areas` 483 tests, 0 findings) and `format:check` pass. No server Vitest ran, since only test files changed after the Coder's green gate.
  - **Times** against Phase 4's area run (`qa-s2p4-areas.json`): every changed test is within 0.4 s, except B04, at 6.0–6.8 s (`qa-s2p5-fix1.json`) from 4.8–5.3 s: its cue now runs 1600 ms instead of 350 ms, so the cue can be observed.
- **What changed.** Each expected value comes from the case's Then; where a case is replaced, the test now carries the replacing case:

  | Test | Now |
  |---|---|
  | `item-positioning.spec.ts` "TC-6.4: …oldest first" | "TC-6.21: …newest first": D1, D3, D2, with the completion order asserted first |
  | `board-status-lists.spec.ts` "BCU-8.3: …by completion" | "BCU-8.4: …newest completion first": d2, d3, d1 |
  | `drag-5-stub-detach.spec.ts` "DRAG-5.22: B24…" | Unchanged ID; X previews and lands first, X, Q, P |
  | `drag-band-contracts.spec.ts` "DRAG-3.26: done release at {aim}…" (4) | "DRAG-3.41: …reserves the newest completion at the top" (4): the zone above the first card, X, D2, D1, the Given order asserted |
  | `drag-band-contracts.spec.ts` "DRAG-3.28" (its Done half stands) | X, D2, D1, with a clock wait between the completions |
  | `drag-band-contracts.spec.ts` "DRAG-3.29" (its Done half stands) | Completed D2, X, D1, so the list still reads D1, X, D2, asserted before pickup |
  | `drag-band-contracts.spec.ts` "DRAG-3.30, DRAG-3.32: …" (3) | "DRAG-3.30, DRAG-3.32, DRAG-3.42: …" (3): the Backlog list with cards is carved as a positional region; the Done list's zone sits above its first card, and its ghost previews first on hover |
  | `drag-attach-placement.spec.ts` "DRAG-4.37, DRAG-4.38: B04…" (2) | "DRAG-4.42, DRAG-4.38: B04 the Done Card under the cursor, not beside the ghost, zooms in with no side highlight…" (2): no shuffle and no side highlight over the list, then the dwell, the cue on P and the zoom; the attach unchanged |
  | `tests/helpers/boardDragScenario.ts` | Two comments: the band-sizing note and `singleBandPoint`'s, which said the Backlog list is one band |

- **Each test change's check (the workflow's table):** every changed test, the Test Reviewer, a dissection and a confirming pass; the diff, the Code Reviewer (Review log). The helper change is comments only, so the gate.
- **Corrections after a red run:** B04's first run missed the cue between two polls at a 350 ms cue; it now runs 1600 ms, as the other cue tests do. The Test Reviewer accepted it, and every other corrected expected value (Review log).
- **Case state:**
  - TC-6.21, BCU-8.4, DRAG-3.41 and DRAG-4.38: authored, and the Test Reviewer finds each proved. DRAG-5.22, and DRAG-3.28's and 3.29's Done halves, still proved.
  - DRAG-3.42: now authored for both lists (this loop, with `drag-backlog-list.spec.ts`'s DRAG-3.42 tests), and proved.
  - DRAG-3.30 and DRAG-3.32: still hold, apart from the Backlog and Done text Scope trims at close.
  - DRAG-4.42: partial. The first Given (a Card popped in from a workphase column) is proved. The second, a Card already in the Done list picked up there, has no test.
  - DRAG-4.43: Open at the surface; `popSession.test.ts` covers its resets, but not the cancel or a release before the zoom.
  - DRAG-6.33 and TC-6.22: Vitest only (below).
- **Open for Nathan:**
  - **DRAG-4.42's second Given and DRAG-4.43's cancel and release clauses.** My recommendation: Phase 7's surface tests, with DRAG-3.38 and DRAG-1.38. The IDs stay on B04 and the Vitest tests as partial carriers until then.
  - **Internal mappings the Test Reviewer proposes:**
    - approved outright, by the README's second category: `itemListOps.test.ts`'s two DRAG-6.33 tests, which prove the case; and `popSession.test.ts`'s DRAG-4.42, DRAG-4.43 and DRAG-1.38 tests, which are partial;
    - `itemListOps.test.ts`'s "TC-6.22: breaks an exact completedAt tie by createdAt, newest first": approved outright if you read the tie-break as the second category; otherwise it needs your approval. A tie in `completedAt` can't be seeded through the API;
    - `dragStructure.test.ts` and `dragOverlayGeometry.test.ts`'s DRAG-1.38 tests, now over both lists: still need your approval, and still partial. My recommendation from Phase 4 stands: approve none yet, and take DRAG-1.38 at the surface in Phase 7.
  - **`drag-column-bands.spec.ts` "DRAG-3.26: the Done column produces no anchor…".** It still passes and keeps DRAG-3.26, which close deletes. It doesn't prove DRAG-3.41, and the DRAG-3.41 loop asserts everything it does. My recommendation: cut it at close as a duplicate.
  - **Smoke** (from Phase 4, unanswered): the `@smoke` tag stays on the Backlog list's Active-Card bottom-band release.
  - **B04's optional Simplify** (the Test Reviewer's): the first-child variant could drop the dwell and cue checks and carry DRAG-4.38 alone, saving about 1.25 s. Not taken; the cost verdict is Keep.
- **Files in scope:** `tests/ui/item-positioning.spec.ts`, `tests/ui/board-status-lists.spec.ts`, `tests/ui/drag-5-stub-detach.spec.ts`, `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-attach-placement.spec.ts`, `tests/helpers/boardDragScenario.ts`, and this plan.
- **Next command:** Nathan's review and commit of Phase 5; then Phase 6, the Coder's.
- **JSON reports:** `tests/output/qa-s2p5-areas.json` (the Coder's tree, 13 failed), `qa-s2p5-tc64.json`, `qa-s2p5-file1.json` (the changed specs, 50 passed, B04's 2 failed), `qa-s2p5-fix1.json` (B04 three times each, 6 passed), `qa-s2p5-areas2.json`, `qa-s2p5-tc621.json`. The last green full run is `qa-p7-full1.json` (Story 1).
- **Tree ids:** the Code Reviewer and the Test Reviewer's dissection judged `e02f8fc021c831790cc47288553c810bb5d25e66`; the confirming pass, `6b7551b0e05906d74054d0a65803cc64a62cf7f6`. After it, only this plan changed.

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

### Code Reviewer, Phase 5, the Done list's Playwright fixes, on tree `e02f8fc021c831790cc47288553c810bb5d25e66` against HEAD `d2c0c752`

Review of the six `tests/` files for the working tree e02f8fc021c831790cc47288553c810bb5d25e66, against HEAD d2c0c752.

**What I reviewed.** I have no shell, and the brief gave no diff file. I used `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\s2p5-diff.patch`, which touches exactly these six files. I checked every hunk against the current file contents, and they match. I can't confirm the tree id. If that patch isn't your diff, the findings below still hold for the files as they stand.

The case IDs the diff adds all exist in the catalog: BCU-8.4, DRAG-3.38, DRAG-3.41, DRAG-3.42, DRAG-4.42 and TC-6.21. Each retitled test starts with its case ID. Titles stay literal inside `test(`. The new "Given" comments and the new orders (`['X','D2','D1']`, `['d2','d3','d1']`, `['D1','D3','D2']`) match the seeding order in each test. No directive, provenance or wiki-pointer problems.

**1. Fix: `tests/helpers/boardDragScenario.ts:100-107`.**
- Rule: `.claude/guides/comment-truth.md`, a comment that says what the code doesn't.
- What's wrong: the comment says a band is sized by "whether it is a status list (Backlog or Done)". The diff rewrites the `singleBandPoint` comment at 184-190 for this same behavior change and leaves line 102 wrong.
- Why it's wrong now: `dragBands.ts::reservationFor` and `bandBoundaries` read `dragRegions.ts::offersNoPlacement`, which is true for the Done list alone. A Backlog list with cards is carved like any workphase list, and the diff's own new line 187 says so.
- Fix: change the clause to "whether it offers a placement (the Done list doesn't)". Keep the `offersNoPlacement` name out of the prose unless you write it as `dragRegions.ts::offersNoPlacement`.

**2. Consider: `tests/ui/drag-attach-placement.spec.ts:130`.**
- The comment reads "so P, second after Newer, isn't its neighbor". It's true but hard to read, because "second after" suggests P is second in the list.
- The painted order is `['X','Newer','P']`.
- Smallest fix: "so P, below Newer, isn't its neighbor".

**3. Consider: `tests/ui/drag-band-contracts.spec.ts:374, 431, 434`.**
- The list `[positional, sub, backlogRegion]` is now written three times.
- At 431-437 the pop-out check is two consecutive loops over the same list. The first loop only asserts the divider count and the second asserts the zone heights. The lock-time version at 374-378 does both in one loop. The split appears to be a line-width artifact of the edit.
- Smallest fix: `const carved = [positional, sub, backlogRegion];` once, and merge the two loops at 431-437 into one.

**4. Consider: `tests/ui/drag-band-contracts.spec.ts:331`, the title cites DRAG-3.30 and DRAG-3.32.**
- The catalog text of those two cases still describes the old geometry. DRAG-3.30 says the Done and Backlog columns with cards have "one bottom zone". DRAG-3.32 says the Done and Backlog columns "retain their single-band geometry".
- The test now asserts the opposite, which is DRAG-3.42's text: two dividers on Backlog, and Done's zone above its first card.
- A living doc you don't own is the cause, so hand it off in the plan rather than editing it.
- Nathan or the planner decides whether to keep the two IDs until the Test Planner rewrites those cases, or to cite only DRAG-3.42 now.
- The same applies to `dragBands.test.ts`, which cites DRAG-3.35 and is outside this review.

**5. Consider: `tests/ui/drag-column-bands.spec.ts:492`, outside the diff, left as is.**
- The test is still titled `DRAG-3.26: the Done column produces no anchor…`.
- The catalog lists it, with the retitled drag-band-contracts test, as covering that case. The same Done-list case is now DRAG-3.41 (Planned, "replaces DRAG-3.26").
- Its assertions still hold, but the two tests of one case now carry different IDs.
- Smallest fix: retitle it `DRAG-3.41`.

**6. Consider: `tests/ui/drag-attach-placement.spec.ts:154-163`, duplication.**
- The dwell-then-cue sequence is now written out inline in three specs.
- The sequence is: phase `dwell`, then no `zoomCue`, then phase `cue` within `clocksMargin(cardZoomDwellMs)`, then `zoomCue(itemRow(...))` visible.
- The other two are `drag-zoom-cues.spec.ts:108-116` and `drag-card-zoom-in.spec.ts:148-155`.
- `tests/AGENTS.md` bullet 2 is not broken, since no helper exists today. One helper beside `zoomCue` would keep the copies from drifting.

**7. Consider: `tests/ui/drag-band-contracts.spec.ts:275-276`, the DRAG-3.28 test.**
- It now asserts `['X','D2','D1']`, which needs D2's completion stamp to be later than D1's.
- The other newest-first tests in the diff guard this with `await expect.poll(() => Date.now()).toBeGreaterThan(prev.completedAt)`. This one seeds D1 and D2 back to back without it.
- A tie is very unlikely, since each seed is two requests. Add the same one-line guard if you want the tests uniform.

No other findings.

Tree ids reviewed: e02f8fc021c831790cc47288553c810bb5d25e66, as named in the brief and unverified by me. I read the files as they stand, with `s2p5-diff.patch` as the diff.

**Dispositions (QA Engineer):**
1. Taken: the clause now reads "whether it offers a placement (the Done list doesn't)".
2. Taken: "so P, below Newer, isn't its neighbor".
3. Taken: `carved` is named once, and the two pop-out loops are merged.
4. Not taken: the IDs stay. Scope's "Live cases trimmed at close" already moves the Backlog-column and Done-zone text out of DRAG-3.30 and DRAG-3.32 into DRAG-3.42, and the Test Reviewer finds both still hold on the loop apart from that text. Nothing new for the handoff.
5. Not taken: the Test Reviewer finds the test doesn't prove DRAG-3.41 (its verdict below). It keeps DRAG-3.26 until close, and it's in the living-docs handoff.
6. Not taken: a shared helper would change `drag-zoom-cues.spec.ts` and `drag-card-zoom-in.spec.ts`, which this stop doesn't otherwise touch.
7. Taken: the clock wait between D1's and D2's completions.

### Test Reviewer, Phase 5, first pass (dissect), on tree `e02f8fc021c831790cc47288553c810bb5d25e66`

Test Reviewer, first pass (dissect). Tree id: e02f8fc021c831790cc47288553c810bb5d25e66 (HEAD d2c0c752).

**Summary.** Most of the changed tests prove their cases. There are four gaps:
- two small Given checks are missing, on TC-6.21 and the DRAG-3.29 test;
- DRAG-4.42's second Given ("a Card already in the Done list, picked up there") has no test;
- DRAG-4.43's cancel clause and release clause rest on no test.

DRAG-3.30 and DRAG-3.32 hold on the changed loop, except for the Backlog and Done text that Scope already trims.

**The brief was out of form.** It carried reasons for several changes, for example "so the cue phase can be observed. That matches drag-zoom-cues.spec.ts…", "so the list still reads D1, X, D2 as the case's Given names it" and "so … P isn't the ghost's neighbor". I judged each change from the diff and the Then alone.

**Verdicts**

**TC-6.21: proves the case. One test gap: the Given is unasserted.**
- Test: `tests/ui/item-positioning.spec.ts` "TC-6.21: the Done column lists its items by when they were completed, newest first" (:24-49).
- Proved, at :45: the list reads D1, D3, D2, newest first. That differs from both creation orders.
- Proved, at :46-48: the items hold no stored positions.
- Gap (check 3): the Given "completed at distinct times in the order D2, D3, D1" is set up by the poll loop at :36-40, but never asserted before the board opens.
- Smallest fix: keep the three `completedAt` values the loop gets back, and assert they strictly increase in the order D2, D3, D1, as BCU-8.4 does at :177-178.

**BCU-8.4: proves the case.**
- Test: `tests/ui/board-status-lists.spec.ts` "BCU-8.4: the Backlog column lists … newest completion first" (:149-189).
- Given, asserted at :177-179: d1 < d3 < d2 by completion, and Stub s attached, Backlog.
- Backlog order b2, b1, b3 (:183).
- Done order d2, d3, d1 (:184).
- s is in neither list, and sits inside its Card (:186-187). r is on no board of WF (:188).

**DRAG-5.22: proves the case.**
- Test: `tests/ui/drag-5-stub-detach.spec.ts` "DRAG-5.22: B24 detaching in the Done column previews and saves the newest Free completion without an anchor" (:787-826).
- Given, asserted at :799: X is attached to P and Active.
- The detach pops out into the Done list (:806-808).
- The request is exactly `{isAttached: false, status: 'done'}`: no workphase, no anchor (`expectOneMove`'s exact body, :813).
- After the response: `parentId` is still P, X is Free and Done, `workphaseId` and `position` are null (:815-821), and `completedAt` is set (:822).
- "Previews and lands as the newest completion": X is first before release (:810) and after the response (:823). Under the planned order (wiki item-positioning §6 Planned, board-drag-interaction §10 Planned), first is the newest completion. Q against P can't tie the wrong way, because a tie reads newest created first and Q was created after P.
- The case links DRAG-6.11, whose text says "after D2". Scope's repoint list names DRAG-5.22, so nothing new is needed.

**DRAG-3.41: proves the case.**
- Tests: `tests/ui/drag-band-contracts.spec.ts`, the loop "DRAG-3.41: done release at {top | bottom | D1 | D2} has no positional bands or anchor and reserves the newest completion at the top" (:56-112).
- Given, asserted at :80: the list reads D2, D1, with a clock wait between the two completions.
- Board layer: `awaitPoppedOut`, and `awaitDragState('popped-out')` before release.
- Every aim sends exactly `{status: 'done'}`, with no `anchorId` and no workphase (:105).
- The server sets `completedAt` above the last stamp, and `workphaseId` and `position` are null (:106-108).
- No top or bottom band: no dividers and one zone (:87-88).
- One zone at the top: its bottom edge is at or above D2, the first card (:94).
- The ghost previews first, X, D2, D1 (:103), and the item lands there (:109).
- "An empty Done column has the empty region's one zone" points to DRAG-3.33. The same file's "DRAG-3.31, DRAG-3.33: empty Done list…" loop (:114) asserts it, so it's not a clause this loop owes.

**DRAG-3.28 (its Done half, which stands): proves the case.**
- Test: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.28: popping into the Done column previews and commits the newest completion without an anchor" (:269-294).
- Popped in: `awaitDragContext(status:done)` (:285).
- The request is exactly `{status: 'done'}` (:288).
- `completedAt` is set and `position` is null (:290-291).
- "Previews and lands as the newest completion": X, D2, D1 before release (:286) and after (:292).
- If X's stamp tied D2's, X would sort after D2, since it was created earlier, and :292 would fail. So the test can't pass falsely.
- The Then links DRAG-6.11 ("after D2"). Scope's general line covers repointing links to deleted cases. I note it for the Test Planner, since Scope's repoint list doesn't name DRAG-3.28.

**DRAG-3.29 (its Done half, which stands): proves the case. One test gap: the Given order is unasserted before pickup.**
- Test: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.29: an own Done-list ghost stays D1/X/D2 through up/down moves and set-down writes nothing" (:296-328).
- The seed completes D2, then X, then D1, with clock waits (:303-309). Newest first, the list reads D1, X, D2, as the Given names it.
- Proved:
  - the ghost stays between D1 and D2 through moves to D2, D1 and D2 (:318-320);
  - no card shuffles, since the neighbors' boxes are unchanged (:321);
  - no request (:324);
  - status, `completedAt` and place are unchanged (:325-326).
- Gap (check 3): this diff changed the Given, and the order D1, X, D2 is first observed only after pickup (:320). It's never observed before. Only positions are checked beforehand (:313).
- Smallest fix: before `pickUp`, add `await expect.poll(() => titlesIn(column(page, 'Done'))).toEqual(['D1', 'X', 'D2'])`.

**DRAG-3.42: proves the case, by this loop with `tests/ui/drag-backlog-list.spec.ts`'s DRAG-3.42 tests.**
- Tests: `tests/ui/drag-band-contracts.spec.ts`, the loop "DRAG-3.30, DRAG-3.32, DRAG-3.42: exact Board reservations and dividers collapse in layout when locked in {column | sub-row | Descendants} and return at Board" (:330-…).
- Done paragraph:
  - Given, asserted at :360: the list reads D2, D1, with a clock wait between the completions (:343-345).
  - One zone of `h + gap`, with no dividers (:379-384).
  - The zone sits above its first card: its bottom edge is at or above D2's top (:385).
  - Hover target: the ghost is present (:389), first in the list, X, D2, D1 (:390). The total height is unchanged (:391) and the label is gone (:392). A zone left in place would change the height, so the equal height also proves the zone gave way.
  - On a lock, the Done list's height returns to its height before the drag, in all three variants (:411-414).
- Backlog paragraph: this loop asserts two dividers and two zones of `(h + gap) / 2` (:374-378), the hover equality and the lock collapse. The dividers sitting `h` in from each edge, and the one-card edge, are proved by the `drag-backlog-list.spec.ts` DRAG-3.42 loop (Phase 4 review log).

**DRAG-3.30: still holds on the loop, apart from its third bullet, which Scope trims.**
- Proved:
  - the hover equality for a workphase column with cards and for a sub-row (:387-394);
  - the empty region's one zone of `h` (:382), and its ghost on hover;
  - on a lock, every other region returns to its pre-drag height (:411-414), and the locked region gains only its ghost row (:416-427);
  - popping out restores the reservation (:431-439).
- The live third bullet, "the Done column and the Backlog column, with cards: one bottom zone of `h + gap`", is now contradicted on purpose: the test asserts the Done zone at the top and the Backlog list carved as a positional region. That's Scope's "DRAG-3.30 … lose what they say about the Backlog column and the Done column's zone", so there's no new item.

**DRAG-3.32: still holds on the loop, apart from its Backlog text, which Scope trims.**
- Proved:
  - the positional regions show two dividers at Board layer (:374-375, :431-433);
  - the empty region and the Done list show none (:379-381);
  - after a lock into a column, a sub-row or a Descendants layer, no visible divider remains anywhere (:410).
- "The Done and Backlog columns retain their single-band geometry" is contradicted for the Backlog list. Scope's trim already holds it.

**DRAG-4.42: first Given proved. Test gap: the second Given.**
- Tests: `tests/ui/drag-attach-placement.spec.ts`, "DRAG-4.42, DRAG-4.38: B04 the Done Card under the cursor, not beside the ghost, zooms in with no side highlight, and its {immediate last-child | first-child} attach preserves sibling positions" (:91-218).
- Proved:
  - Given: X popped into the Done list from Todo, its ghost first: X, Newer, P (:127-131). P completed before Newer, with a clock wait (:101-102), so P isn't the ghost's neighbor.
  - "No card shuffles, and no side highlight is drawn on any card": the order is unchanged and `dropLineOn` is null, over Newer (:144-146) and over P (:157-158). `dropLineOn` reads any `[data-drop-side]` on the page.
  - "For the first `cardZoomDwellMs` nothing new is shown": the candidate is P's Descendants (:155), the phase is `dwell` (:156), and there is no cue element (:159). This is the same snapshot form that `drag-zoom-cues.spec.ts`'s settled DRAG-4.20 test uses. The Then states no tighter timing than the configured values, which the test reads from the tuning.
  - "Then a visible cue runs on P2": the phase is `cue`, within the dwell (:160-162), and the cue is drawn inside P's row (:163).
  - "When it completes, X enters P2's Descendants": `awaitDragContext` (:164-168).
  - "A release immediately after the zoom commits the same attach as DRAG-4.36": in the immediate variant, the request names `{parentId: P, isAttached: true, anchorId: S2, side: after}` (:179-184), X is saved attached (:186-192), and it's last among P's Stubs (:211-215).
- Gap: "*Given* `X` is instead a Card already in the Done list, picked up there, *then* the same holds for the Card under the cursor". No test picks up a Done Card in the Done list and zooms into another Done Card.
  - Can the ID carry it partly? Yes. A title's ID claims that the tests carrying it together assert the Then. A partial carrier is allowed, and the case stays Open at the coverage review until another test covers the second Given. Keep the ID on B04.
  - Smallest fix, now or in Phase 7: one test with Done items D (picked up), P1 and P2, where P2 isn't D's neighbor. Rest on P2 through the dwell and the cue, check that `dropLineOn` is null and the candidate is P2's Descendants, release after the zoom, and expect the attach to P2.

**DRAG-4.38: proves the case.**
- Same tests (:91-218).
- Immediate release: attaches after S2, and the saved order is S1, S2, X.
- Moved above S1: the placement shows `nextId: S1` (:169-177). The request names S1/before, and the saved order is X, S1, S2.
- Both variants:
  - `parentId` is P, X is attached, there's no workphase, `completedAt` is null, and the scope is `attached-siblings` (:186-210);
  - P and S1, S2 are unchanged (:195-199);
  - naming S1 or S2 under a Done P works.

**`tests/helpers/boardDragScenario.ts`, the comment above `singleBandPoint` (:184-187): comment only.** By the workflow's table it needs only the gate. The comment matches what DRAG-3.41, DRAG-3.38 and DRAG-3.42 state.

**`tests/ui/drag-column-bands.spec.ts` "DRAG-3.26: the Done column produces no anchor — every band is a status-only move" (:491-517), unchanged: keep DRAG-3.26 until close, and put the test in the handoff. Don't retitle it to DRAG-3.41.**
- It wouldn't prove DRAG-3.41 alone. It seeds one Done item, so the Given "D2, D1, newest first" isn't there. It asserts no request body, so "no `anchorId` and no workphase" are unasserted. It asserts neither the zone at the top nor the preview first. It reads only the server's saved fields (:511-515).
- Everything it asserts, the band-contracts DRAG-3.41 loop asserts too.
- At close, when DRAG-3.26 is deleted, the Reconciler removes the retired ID. What becomes of the untagged test, cut as a duplicate or kept, is the QA Engineer's call for Nathan.

**Vitest (the Coder's list, Triage "Phase 5, the Done list (Coder)")**

**`client/src/components/workflow/itemListOps.test.ts`:**
- **"DRAG-6.33: draws an item with no completedAt first in the Done list, … and keeps it there once it is stamped" (:227) and "DRAG-6.33: draws an Active item carried to the Done list before the items already completed there" (:241): together, they prove the case.**
  - The list of D2, D1 orders an item with no `completedAt` first (:234), and an Active item with a pending `status: done` placement first (:248).
  - Once stamped, it stays first (:238).
  - Per `workflow/AGENTS.md`, the ghost is a Placement, and on release it becomes the pending marker. So the preview and the pending marker read this order through the same selector.
  - Approved outright: the second category, "the ordinal preview". No surface test carries DRAG-6.33.
- **"TC-6.22: breaks an exact completedAt tie by createdAt, newest first" (:251): proves the case.** Both Givens are asserted: C, B, A (:260) and B, C, A (:261).
  - Approval: the README's second category names "the tie-break", so I read it as approved outright. Its surface is the board's render, not a drag, but a tie in `completedAt` can't be seeded through the API.
  - Nathan confirms if he reads "whose only surface is a drag" as ruling it out. It's a new mapping, though TC-6.10's pointer to this file stood.
- **"TC-6.21: sorts the Done list by completedAt, newest first, whatever the creation order" (:193): proves the order. Not proposed,** since the surface test covers the whole case.
- **"leaves a Stub out of the Backlog and Done lists…" (:213):** untagged, so no verdict.

**DRAG-1.38 (each now `it.each` over the Backlog and Done lists): partial.**
- `popSession.test.ts` "DRAG-1.38: the %s list holds over its outer body…" (:155-165) proves that, below the last card inside the outer body, the drag stays locked with no exit clock, and that past the outer body the pop-out clock starts, for both lists. Approved outright, as a drag clock's logic.
- `dragOverlayGeometry.test.ts` "DRAG-1.38: the %s list bounds x only…" (:70-80) proves the copy is held back sideways only.
- `dragStructure.test.ts` "DRAG-1.38: the %s list's boundsRect is its own outer body…" (:188-199) proves the bound is the outer body, not the list's box.
- These two need Nathan's approval.
- Not asserted by any test:
  - "a release in the empty body before that commits the list's own within-action", in both lists;
  - the Done variants "a card already in it" and "one popped into it", which the modules don't tell apart.
- The case stays Open on these alone. The surface test planned for Phase 7 is still the route.

**`client/src/components/StatusColumn.test.tsx` "DRAG-3.42: at Board layer a populated Done list reserves its one zone above its first card" (:66-77): partial.**
- It proves the zone precedes the first card in the document, and that there are no dividers.
- It doesn't assert `h + gap`, the hover giving way, or the lock.
- Not proposed: the surface tests cover the whole case.

**`client/src/components/workflow/dragCollision.test.ts` "DRAG-4.42: locked in a list that names no rows (`rowsNamed: false`…)…" (:267-280): partial.**
- It proves that with `rowsNamed: false` the only candidate is the container, so no row is named.
- The test sets `rowsNamed: false` itself on a generic container. That the Done list's context gets it is outside this test.
- Not proposed: B04 asserts the drawn side highlight's absence directly. If it were mapped, it reads as the second category, "which anchor a placement names".

**`client/src/components/workflow/popSession.test.ts`, DRAG-4.42, "resting over P2, which is not named, runs the dwell and then the cue on P2, and zooms into it" (:357) and "with nothing named at all, the Card under the cursor is still the candidate" (:366): partial.**
- They prove the clock keys on the Card under the cursor, dwell then cue then zoom, whether another Card or none is named.
- Approved outright: "what counts toward" the clock.
- Not covered:
  - no shuffle, and no drawn highlight;
  - the visible cue;
  - the attach;
  - the second Given. The describe models only a ghost resting first, from another column.

**`popSession.test.ts`, DRAG-4.43 (:370, the `it.each` at :378-388 over three points, :390, :397): partial.**
- Proved:
  - a move onto P2 mid-cue starts a fresh dwell on P2 (:370-376);
  - over the ghost, a gap or the empty body, the hover clears and nothing counts past the full hold (:378-388);
  - an invalid target, modeled as a Card with no region, never starts the dwell, as DRAG-1.7/1.8's test models it (:390-395);
  - leaving the list mid-cue clears the cue, and only the pop-out clock runs (:397-402).
- Approved outright: what resets the clock and what counts toward it.
- Not asserted by any test:
  - "or the drag is cancelled, then the cue disappears";
  - "a release at any point before a zoom commits the Done list's own within-action: `status: done` for X from another column, and nothing for a card already in the list".
- Closing them would take a release mid-dwell or mid-cue at the surface, for each origin, and a cancel mid-cue, at the surface or through `useBoardDnd.test.ts`.
- DRAG-4.43 stays Open until then.

**Corrections after a red run**

Each test changed after the Phase 5 area run's 13 failures, plus TC-6.4/6.21. Every changed expected value comes from the replacing or standing case's Then, so each is accepted:
- **TC-6.21:** D1, D3, D2.
- **BCU-8.4:** d2, d3, d1.
- **DRAG-5.22:** X, Q, P.
- **DRAG-3.41:** the zone above the first card, `gap` measured from D2 to D1, and X, D2, D1.
- **DRAG-3.28:** X, D2, D1.
- **DRAG-3.29:** the seed reordered, so the list still reads D1, X, D2. The Given check is still missing, as in its verdict.
- **DRAG-3.30/3.32/3.42 loop:**
  - the Backlog list moved to the positional group;
  - the Done zone is checked above D2;
  - the ghost is checked first on hover;
  - a Given check was added;
  - the Backlog single-zone checks were removed, as the planned rule requires.
- **B04:**
  - the Given reseeded so P isn't the ghost's neighbor;
  - dwell, cue and no-highlight observations added;
  - `cardPopInDelayMs` went from 350 to 1600. That doesn't widen any tolerance; it lengthens the window where `cue` is observed.
  - The attach assertions are unchanged.

**Held-off cases**

None in the brief.

**Proposed mappings**

- **TC-6.22:** `itemListOps.test.ts` "TC-6.22: breaks an exact completedAt tie by createdAt, newest first". Approved outright if Nathan reads the tie-break as the README's second category; otherwise it needs his approval.
- **DRAG-1.38:** `dragStructure.test.ts` and `dragOverlayGeometry.test.ts`'s DRAG-1.38 `it.each` tests need Nathan's approval. That's unchanged from Phase 4, and they're partial.
- **Approved outright, partial, so their cases stay Open on them:**
  - DRAG-6.33, both `itemListOps.test.ts` tests. These prove the whole case.
  - DRAG-4.42 and DRAG-4.43 in `popSession.test.ts`, and DRAG-1.38's `popSession.test.ts` test. These are partial.
- **Not proposed:**
  - `StatusColumn.test.tsx` DRAG-3.42, `itemListOps.test.ts` TC-6.21 and `dragCollision.test.ts` DRAG-4.42: the surface tests cover their whole cases or clauses.
  - The `drag-column-bands.spec.ts` DRAG-3.26 test as DRAG-3.41: see its verdict.
- **For the living-docs handoff:**
  - These tests no longer carry TC-6.4, BCU-8.3, DRAG-4.37 or the band-contracts loop's DRAG-3.26. Each of the first three loses its only carrier.
  - DRAG-3.26 is still carried by `drag-column-bands.spec.ts`.

**Cost verdicts**

- **B04, both variants (`drag-attach-placement.spec.ts` :91-218): Keep.**
  - Signal: four of the app's clocks wait in a row: pop out (650), pop in (350), dwell (650) and cue (now 1600). The brief gave no times, so I can't judge the 4-second signal.
  - Each wait buys a clause:
    - the pop-out and the pop-in, DRAG-4.42's Given, "popped into it from a workphase column";
    - the dwell, "nothing new is shown";
    - the cue, "a visible cue runs on P2";
    - the zoom, the attach.
  - Optional Simplify: the first-child variant doesn't make DRAG-4.42's immediate release, and repeats its dwell and cue checks. It could keep `cardPopInDelayMs: 350` and skip :154-163, which saves about 1.25 s. Its title would then carry DRAG-4.38 alone.
- No other test in scope shows a new signal. The DRAG-3.41 loop's four aims differ in the gesture, not the outcome, which is the Then's "anywhere".

**Deferred**

None.

**Files**

- c:\Users\natha\Dev\KanbanApp\tests\ui\item-positioning.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\board-status-lists.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-5-stub-detach.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-band-contracts.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-column-bands.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragScenario.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\itemListOps.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\popSession.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\dragStructure.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\dragOverlayGeometry.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\dragCollision.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\StatusColumn.test.tsx

**Dispositions (QA Engineer):**
- **TC-6.21's Given:** taken. The three `completedAt` values are asserted to increase, D2 < D3 < D1, before the board opens.
- **DRAG-3.29's Given:** taken. The Done list is checked to read D1, X, D2 before pickup.
- **DRAG-4.42's second Given, and DRAG-4.43's cancel and release clauses:** not taken here. They're Phase 7's surface tests, and the IDs stay on their tests as partial carriers. For Nathan, in the Results.
- **B04's optional Simplify:** not taken. Both variants keep the dwell and cue checks, and the 1.25 s.
- **The `drag-column-bands.spec.ts` DRAG-3.26 test:** kept as DRAG-3.26, and in the living-docs handoff.
- **The proposed mappings:** for Nathan, in the Results.
- **The IDs these tests no longer carry:** the living-docs handoff.

### Test Reviewer, Phase 5, confirming pass, on tree `6b7551b0e05906d74054d0a65803cc64a62cf7f6`

Test Reviewer, confirming pass. Tree id: 6b7551b0e05906d74054d0a65803cc64a62cf7f6 (HEAD d2c0c752). Dissect pass: e02f8fc021c831790cc47288553c810bb5d25e66.

The brief described item 3 as "setup only" and "assertions unchanged". I didn't rely on that. I checked both against the diff and the current file.

**TC-6.21, the Given "completed at distinct times in the order D2, D3, D1": closed. The test now proves the case.**
- Test: `tests/ui/item-positioning.spec.ts` "TC-6.21: the Done column lists its items by when they were completed, newest first" (:24-54).
- The loop keeps the three `completedAt` values in the order D2, D3, D1 (:37-42).
- :44-45 assert that they strictly increase, before the board opens (:47).
- The order D1, D3, D2 (:50) and the null positions (:51-53) are unchanged.

**DRAG-3.29 (its Done half), the Given "a Done column rendering D1, X, D2": closed. The test now proves the case's Done half.**
- Test: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.29: an own Done-list ghost stays D1/X/D2 through up/down moves and set-down writes nothing" (:297-330).
- :313 polls the Done list for D1, X, D2 after `openBoard` (:312) and before `pickUp` (:318).
- The rest is unchanged:
  - the ghost stays between D1 and D2, and the neighbors' boxes don't move (:320-324);
  - no request is sent (:326);
  - status, `completedAt` and place are unchanged (:327-328).

**Regressions: none. Items 3 and 4 change no verdict.**
- **DRAG-3.28 (its Done half): still proves the case.** Test: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.28: popping into the Done column previews and commits the newest completion without an anchor" (:269-295).
  - The new clock wait between D1's and D2's completions (:275-277) is setup only. The case's Given doesn't name the Done list's existing order.
  - Every assertion is unchanged: X, D2, D1 before release (:287), exactly `{status: 'done'}` (:289), the saved fields (:291-292) and X, D2, D1 after (:293).
  - The wait makes D2 strictly newer than D1. So D2, D1 now reads by completion rather than possibly by the creation tie-break. That strengthens the test.
  - My point from the dissect still holds: a tie between X and D2 would put X after D2, so :287 and :293 can't pass falsely.
- **The DRAG-3.30, DRAG-3.32, DRAG-3.42 loop: verdicts unchanged.** Tests: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.30, DRAG-3.32, DRAG-3.42: exact Board reservations and dividers collapse in layout when locked in {column | sub-row | Descendants} and return at Board" (:332-444).
  - `carved = [positional, sub, backlogRegion]` (:370) names the same three regions the dissected code listed.
  - At Board layer (:377-381), each still asserts two dividers and two zones of `(h + gap) / 2`.
  - After pop-out, the single merged loop (:434-438) asserts, for each region, two visible dividers and the same two zone heights. That's the same set of assertions the two loops made, over the same regions. Nothing was dropped.
  - The empty region, the Done zone and the hover, lock and height checks are unchanged (:382-397, :413-430, :439-441).
- **`tests/ui/drag-attach-placement.spec.ts`: comment only.** No assertion changed in the B04 tests. The DRAG-4.42 and DRAG-4.38 verdicts stand as given in the dissect.
- **`tests/helpers/boardDragScenario.ts`: comment only.**
  - The band comment (:99-104) now says a band's size depends on "whether it offers a placement (the Done list doesn't)". The `singleBandPoint` comment (:184-187) names the Done list, the empty Backlog list and an empty region.
  - Both match DRAG-3.41, DRAG-3.38 and DRAG-3.42, and neither changes any verdict.

**The points not taken stand as I gave them, for Nathan:**
- **DRAG-4.42:** the second Given is a test gap. The B04 tests in `tests/ui/drag-attach-placement.spec.ts` and the Vitest tests are partial carriers. The case stays Open at the coverage review until a test covers that Given.
- **DRAG-4.43:** the cancel and release clauses are test gaps. The `popSession.test.ts` tests are partial carriers. The case stays Open the same way.
- **B04:** the optional Simplify stays a recommendation, and the cost verdict is still Keep.

Files:
- c:\Users\natha\Dev\KanbanApp\tests\ui\item-positioning.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-band-contracts.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragScenario.ts
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-3-card-column-bands.md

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
- **Phase 5, the Done list (Coder).**
  - **The Done list draws no side highlight because its locked context collides with its container alone** (`dragCollision.ts::resolveBoardCollisions`, `rowsNamed`). dnd-kit's `over` there is never a row, so no row is named. One seam then covers the blue line, the pop machine's named relation and the release, which already ignored the anchor in this list. Leaning: implementation, with no rule of its own.
  - **The zoom keys on the Card under the cursor wherever `offersNoPlacement` holds,** since wiki §6.1's Planned passage gives the reason that the list's cards don't make room for the carried card. The Card is found by containment against the Descendants regions the drag already measures. So the ghost (the carried item is Cycle-forming to itself), an invalid target and a Card scrolled out of view register none, and the cursor over them starts nothing.
  - **Two items previewed into the Done list at once read newest created first, and the server's stamps can order them the other way** (from `/code-review`, pre-existing). Both have no `completedAt`, so the tie-break is by creation. The server stamps each write as it lands, so when the second answer arrives the pair can swap. The old order had the same gap the other way round (oldest created first). No wiki rule orders two pending previews. Leaning: leave it.
  - **ID-bearing Vitest changes** (for the Test Reviewer):
    - `itemListOps.test.ts`:
      - "DRAG-6.11: draws an item with no completedAt at the end of the Done list…" becomes "DRAG-6.33: draws an item with no completedAt first in the Done list…".
      - "DRAG-6.11: draws an Active item carried to the Done list after the items already completed there" becomes "DRAG-6.33: … before the items already completed there".
      - "TC-6.10: breaks an exact completedAt tie by createdAt, oldest first" becomes "TC-6.22: … newest first".
      - Each one's expected order is reversed.
    - `itemListOps.test.ts`, the untagged "sorts the Done list by completedAt instead of position", becomes "TC-6.21: sorts the Done list by completedAt, newest first, whatever the creation order". Its Given is now TC-6.21's.
    - **DRAG-1.38**, in `dragStructure.test.ts`, `dragOverlayGeometry.test.ts` and `popSession.test.ts`: each test now runs over the Backlog and the Done list (`it.each`), and its title reads "the %s list". Their Given widened to take in the Done half; the assertions are unchanged.
    - **New tests carrying IDs:**
      - DRAG-3.42 (`StatusColumn.test.tsx`): the Done list's one zone sits above its first card, with no dividers.
      - DRAG-4.42: in `dragCollision.test.ts`, the Done list's `over` is its container alone; in `popSession.test.ts`, two tests, the Card under the cursor zooming in whatever is named, or with nothing named.
      - DRAG-4.43 (`popSession.test.ts`): a move onto another Card resets the hold; over the ghost, a gap or the empty body nothing counts (`it.each`, three points); an invalid target never starts; leaving the list clears the cue.
    - **Untagged changes:** in `itemListOps.test.ts`, "leaves a Stub out of the Backlog and Done lists…" now expects the Done order reversed. In `dragRegions.test.ts`, the `boundedByOuterBody` test now counts the Done list, and the `cardListAt` title no longer says "by the named relation only".
  - **Playwright tests the change breaks, for the QA Engineer** (the QA Engineer's `DRAG BCU` run on tree `7381d652`: 409 passed, 20 skipped, 13 failed, 0 flaky; `tests/output/qa-s2p5-areas.json`). Each asserts the old Done list, so none is a regression:
    - `board-status-lists.spec.ts:149`, BCU-8.3: the Done order.
    - `drag-5-stub-detach.spec.ts:787`, DRAG-5.22 B24: a Stub detached into the Done list, in the old order.
    - `drag-attach-placement.spec.ts:91`, DRAG-4.37/4.38 B04, both variants: the Done order at `:128`.
    - `drag-band-contracts.spec.ts`:
      - `:57`, DRAG-3.26, all four aims: the zone now sits above the first card;
      - `:267`, DRAG-3.28, and `:294`, DRAG-3.29: the Done order;
      - `:328`, DRAG-3.30/3.32, three variants: the Backlog list's change, already listed under Phase 4.
    - **Outside these areas, not yet run:** `item-positioning.spec.ts:24`, TC-6.4, oldest first.
- **Phase 6, a Stub's done look (Coder).**
  - **The carried Stub, at a Card's Descendants layer, reads by the parent its projection resolves to** (`DescendantsProjection.resolved`), not its placement's. Mid-drag a section's placement keeps the origin's parent, or the Card for an item from outside (`placement.ts::placementFor`), while the ghost is drawn at the projected depth. So a ghost set one level in, under a Stub completed under an Active Card, is drawn as done there, as wiki §5a's "the Attached ancestors it would have there" reads. Leaning: implementation, with no rule of its own.
  - **Over the depth cap, the ghost still reads by the projected parent,** though a release there commits nothing (from `/code-review`). The ghost is drawn at that depth, with the invalid cue, so it can be drawn as done beside it. No wiki rule says which. Leaning: leave it.
  - **The done look's test hook is `data-done`,** on `StubBody`'s title, set from the same condition as the look and absent otherwise (the QA Engineer asked, 2026-12-09), so a test needn't read the placeholder's classes. `workflow/AGENTS.md`'s test-surface list names it.
  - **Checks, on tree `c3d115d8`:** the gate green (server 1600 passed, 1 skipped; client 1213 passed; `check:e2e-areas` 483 tests, 0 findings). `DRAG ATT`, after smoke: 403 passed, 20 skipped, 0 failed, 0 flaky, 380 s (`tests/output/coder-s2p6-areas.json`). No Playwright test broke.
  - **The written row still carries the wire's `effectiveStatus`,** and `itemWriteReconciliation.ts::withPlacedFields` still holds it with the row's status. Nothing draws it. It stays on the item type, which the contract test holds to the wire.
  - **ID-bearing Vitest changes:** none changed. **New tests carrying IDs** (for the Test Reviewer):
    - ATT-1.24: `itemListOps.test.ts` (the reader over the case's board) and `KanbanCard.test.tsx` (a Card's section, and a Backlog Stub drawn as an Active one);
    - ATT-1.25 and ATT-1.26 (`it.each`, both givens, both answer orders): `itemWriteReconciliation.test.ts`, folding the answers and reading the reader;
    - ATT-1.27: `itemListOps.test.ts`, the three givens' pending placements;
    - DRAG-3.44: `itemListOps.test.ts` (a describe, three tests: S, T and V at their ghosts' placements) and `KanbanCard.test.tsx` (the carried copy in its Stub form, and no done look as a shortCard);
    - DRAG-7.36: `HierarchyModal.test.tsx` (`it.each`, P Active and P Done) and `KanbanCard.test.tsx` (the overflow row draws none).
    - **Untagged:** `lib/effectiveStatus.test.ts`; in `itemListOps.test.ts`, "reads no row's own `effectiveStatus`…" and the carried item read by its projected parent; in `KanbanCard.test.tsx`, the static rows under the hierarchy modal's backdrop.
- **Phase 4, the Backlog list's spec (QA Engineer).**
  - **A readability rule the catalog tooling can't follow** (from the Code Reviewer's finding 5, Review log). `.claude/guides/code-readability.md` asks for a computed `${…}` argument that spreads a call to be named above it. For a test title or tag, that hides the test from `scripts/check-docs/extract.mts`, which reads a test's title and tags from the `test(` call's own arguments. `report:catalog` and `check:e2e-areas` are built on it, so a named title drops that test's case IDs and tags from the coverage report and the area check, with no warning: `check:e2e-areas` counted 5 fewer tests and still reported 0 findings. I left the titles inline. **Options:** say in the guide that a test's title and tags stay in its call; teach the extractor to follow a local `const`; make the extractor report a test whose title it can't read; defer it; or leave it as it is, with no rule. **Lean:** say it in the guide, and have the extractor report a title it can't read, so the next test like this fails loudly.

## Living-docs handoff

- **Planned passages now built:**
  - *(Coder, Phase 6)* wiki item-attachment §12's two Planned passages (a Stub drawn as done; the board works its effective status out), board-drag-interaction §5a's (both Stub-row copies drawn as done) and §9's (the modal's rows). The placeholder look stays under item-attachment's Open questions.
- **Passages superseded:**
- **Implementation passages to place:**
- **Test-plan cases affected:**
  - *(QA Engineer, Phase 4)* `tests/ui/drag-backlog-list.spec.ts` no longer carries DRAG-3.27, DRAG-3.28, DRAG-3.29, DRAG-3.30, DRAG-3.31 or DRAG-6.32. The Automation lines of all six still name it. Each test that carried them asserted the one-band Backlog list, and was rewritten to the case that replaces it (DRAG-3.36, 3.37, 3.39, 3.40, 3.42, 3.43 and 6.34; the Results' table). The DRAG-6.32 test of a Done Card in the middle band became part of DRAG-3.37's middle-band test. DRAG-3.35 left the band loop and stays on the empty-list test. DRAG-3.27 and DRAG-6.32 are deleted at close, and DRAG-3.28 to 3.31 lose their Backlog halves (Scope). This file was DRAG-3.27's only carrier, so the coverage report will find its coverage lost.
  - *(QA Engineer, Phase 5)* Five specs' tests that asserted the old Done list now carry the cases that replace them (the Results' table). The Automation lines of the cases they no longer carry still name them:
    - TC-6.4 is no longer carried by `tests/ui/item-positioning.spec.ts`, which carries TC-6.21 instead. It was TC-6.4's only carrier.
    - BCU-8.3 is no longer carried by `tests/ui/board-status-lists.spec.ts`, which carries BCU-8.4. It was BCU-8.3's only carrier.
    - DRAG-4.37 is no longer carried by `tests/ui/drag-attach-placement.spec.ts`, whose B04 tests carry DRAG-4.42 and DRAG-4.38. It was DRAG-4.37's only carrier.
    - DRAG-3.26 is no longer carried by `tests/ui/drag-band-contracts.spec.ts`, whose loop carries DRAG-3.41. `tests/ui/drag-column-bands.spec.ts`'s "DRAG-3.26: the Done column produces no anchor…" still carries it, and doesn't prove DRAG-3.41 (Review log). Whether to cut that test at close is in the Results.
    - `tests/ui/drag-band-contracts.spec.ts`'s DRAG-3.30/3.32 loop also carries DRAG-3.42 now. Its Backlog-column and Done-zone assertions are the planned rule, which Scope's trims of DRAG-3.30 and 3.32 match.
    - All four replaced cases are deleted at close (Scope).
    - **For the Test Planner:** DRAG-3.28's Then links DRAG-6.11 ("previews and lands as the newest completion"), and Scope's repoint list doesn't name DRAG-3.28.
- **Vitest tests whose assertions or setup changed:**
  - *(Coder, Phase 6)* None changed. New ID-bearing carriers for ATT-1.24–1.27, DRAG-3.44 and DRAG-7.36 are listed in Triage, "Phase 6, a Stub's done look".
- **Wiki sections added, changed, moved or removed** (PO, at close):
