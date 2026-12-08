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

## Results

*(QA Engineer)* Nothing yet.

## Review log

*(QA Engineer)* Nothing yet.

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

## Living-docs handoff

- **Planned passages now built:**
- **Passages superseded:**
- **Implementation passages to place:**
- **Test-plan cases affected:**
- **Vitest tests whose assertions or setup changed:**
- **Wiki sections added, changed, moved or removed** (PO, at close):
