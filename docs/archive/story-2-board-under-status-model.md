# Epic 4 Story 2 — The Board Under the Status Model

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; planned 2026-12-06 by the Architect · **Status:** Phases 1–7 done (2026-12-09). Phase 8's coverage review and audit are done, and Nathan has ruled every finding (2026-12-10). The audit's end is tagged. Phase 8's fix batches are built: 1–7 are committed, and batch 8, the Reconciler's writes, waits for Nathan's review (2026-12-14). Next: the Auditor's Close-out table, a green full `npm run test:e2e`, and Nathan's sign-off · **Sequenced:** after Story 1, done 2026-12-06 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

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
    - Links to the deleted cases are repointed, among them BCU-8's preamble, DRAG-3.28's Then (to DRAG-6.11), DRAG-3.33 and DRAG-5.22.
  - **Live case revised at close (7c):** DRAG-5.19, a Stub detached onto the Backlog column, now by the column's bands.

## Inbound deferrals

Each was routed to Story 2 in the roadmap before this plan existed, and moved here when it was written (2026-12-06).

- **`epic-4-decisions.md` §12's two questions on dragging within a done column, and the side highlight's ruling that goes with them.** Ruled as G15 (Q10) and G17 (Q12). G15 is built: a Card set back down in its own Done list writes nothing, and the list takes no manual order. D3 builds G17.
- **Story 6.1's C-6b:** the card-list facts derived in three places. Closed (D6).
- **A Stub's stale `effectiveStatus`** (deferred out of Story 1, Nathan, 2026-11-29). A parent's status write changes what its Attached descendants read, so an older answer for a child could put back an `effectiveStatus` read before the write. Story 1's ATT-1.15 guarded the same hazard under the workphase cascade and was retired with it (G10). No wiki rule said what the client does, and nothing drew an effective status until a Stub does, so the hazard couldn't be tested before this story's done look. **The same write leaves a second gap** (Nathan, 2026-11-30): Story 1's board doesn't refresh a loaded Stub's `effectiveStatus` after its parent's status write. The written row's answer is folded in, and its Stubs keep what the last board read gave them. **Built by D5,** which closes both. The PO writes the rule (Phase 1), and the Test Planner a case that replaces ATT-1.15's check (Phase 2).
- **`BoardView.tsx` holds state and wiring beside the board's rendering** (Story 1's code quality audit, Nathan, 2026-12-03). At 510 lines it holds the hierarchy modal's open state (`:64-65`, `:131-144`), the workphase notice (`:50`, passed to the panel at `:324`) and the board root's drag attributes (from `:354`). `useWorkphaseManagement.ts` holds `addingWorkphase` and `newWorkphaseName` (`:9-10`), drafts only the workphase panel uses. **Fix:** move the modal's state and the root attributes out, into a hook and a small component, and the drafts into the panel. `workflow/AGENTS.md` names `BoardView.tsx` as the owner of the modal's state, so that line changes with it. **Level:** code. **Owner:** the Coder. Phase 3.
- **`StatusColumn.tsx` copies `BoardColumn.tsx`'s frame** (same audit). The header row's classes (`mb-3 flex items-center gap-1.5 px-1`, `BoardColumn.tsx:88`, `StatusColumn.tsx:41`) and the body wrapper's (`relative flex min-h-[120px] flex-1 flex-col`, `BoardColumn.tsx:139`, `StatusColumn.tsx:45`) are each written twice, so the two column kinds drift whenever one changes. The title and body constants inside them already moved to `boardBadges.tsx` in the audit's fix batches, so this is the frame alone. The Backlog and Done lists don't reorder among a board's columns or turn off (G8, Nathan, 2026-12-06), so `StatusColumn` stays its own component rather than a variant of `BoardColumn`. **Fix:** share the frame. **Level:** code. **Owner:** the Coder. Phase 3.
- **`useBoardDnd.ts`'s pickup derivation is testable only by rendering the hook** (Story 1's code quality audit, Watch List 28, Nathan, 2026-12-03). The file is 964 lines, and by the audit's count holds seven jobs. The start of `handleDragStart` (`:642` to its `beginDragAt` calls, about `:745`) is its one clean seam: pure up to `beginDragAt`, it derives the active item as the board draws it, the classification, the `origin`, the containing Card and the carried branch. D1's drag edits that block. **Fix:** do it first in this story's build, so D1's changes land in a pure function with its own unit tests. Move the block into one, called from `handleDragStart`, and update the lines of `workflow/AGENTS.md` that name `handleDragStart` and `beginDragAt`. **Level:** code and tests. **Owner:** the Coder. Phase 3.
- **A drag locked in the Backlog or Done list holds its context only over the short list** (Story 1's code quality audit, finding #3, Nathan, 2026-12-03). A list is drawn as a content-sized list inside a full-height column body (`StatusColumn.tsx:45-60`), and its region kind is `'status'`. So `dragStructure.ts:155` gives `boundsRect` only to a `'column'`, and `dragOverlayGeometry.ts:165-168` clamps `y` for every kind but a column. The cursor going down into the empty body, and resting past `popDelayMs`, pops the drag out to Board. The carried copy can't follow, and a release writes nothing, where in a merged column the same release commits. With a one-card list the copy can't move vertically at all. No data is wrong. Wiki board-drag-interaction §2 and §3 give the outer-body bound to merged columns, and a DRAG-1 case holds it (DRAG-1.25, "merged column `K` whose cards fill only the top part of its body"); none names the lists. **Fix:** in Phase 1 the PO extends the bound to the lists. For the Backlog list it follows from D1. For the Done list it follows from the merged column's rule, so it can be a deduction recorded in Amendments, or a ruling if Nathan disputes it. The Test Planner adds a case for the lists beside DRAG-1.25 (DRAG-1.38). Then `dragStructure.ts:155` gives the lists the bound and `dragOverlayGeometry.ts:166` leaves their `y` unclamped, with a Playwright variant and a Vitest case. In the same pass the PO checks, from the audit, whether §1's region list should name the lists, and whether §1.1 and §3 should say a Descendants layer's parent can be a list (a Card in a list has the region key `status:backlog` or `status:done` as its parent's). **Level:** the wiki, then the test plan, then code and tests. **Owner:** the PO, then the Test Planner, the QA Engineer and the Coder. Phases 1, 2, 4 and 5.
- **The retired case IDs in `compatibilityCases.ts` name cases the plans no longer have** (Story 1's code quality audit, from the Code Reviewer's F2, Nathan, 2026-12-03). `server/tests/contracts/compatibilityCases.ts:115, 119, 121, 139, 145, 151, 157, 162, 334, 346` name ATT-1.3, ATT-1.6, ATT-9.1, ATT-9.4, ATT-9.5, ATT-9.11, ATT-7.7, TC-6.1, TC-6.2, TC-6.3, TC-6.9, TC-2.16 and TC-7.18. The names key entries in `apiCompatibility.test.ts.snap`, so renaming a case regenerates its snapshot. The renumbering the diff applied gives the likely replacements: ATT-1.3 and ATT-1.6 to ATT-1.19 and ATT-1.22, ATT-9.1 to ATT-9.14, ATT-9.4 to ATT-9.17, ATT-9.5 to ATT-9.18, ATT-9.11 to ATT-9.21, ATT-7.7 to ATT-7.13, TC-6.1 and TC-6.3 to STAT-8.1 and TC-6.14, TC-6.2 and TC-6.9 to STAT-8.2 and TC-6.17, and TC-2.16 and TC-7.18 to TC-2.39 or TC-2.41, and TC-7.23 (check these two against the plan). Nothing breaks: a stale ID in a case name is comment-truth. **Fix:** rename them in a corpus update. Each ID added to a title takes a Test Reviewer pass, since a corpus case may not prove the replacing case, and then the ID is dropped instead. **Level:** tests. **Owner:** the QA Engineer, with the Test Reviewer. Phase 7: this story changes no API, so nothing else here regenerates the corpus, and the rename is its own update. **Nathan, 2026-12-09:** the case IDs come out of the corpus names instead of being renamed (Triage, 7a; Phase 7e).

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

Phase 7 ends with the story done in good faith: every open question and Triage item answered, every taken item and handoff carried out, and the E2E suite complete. Only the coverage review, the audit, their findings and the checklist's housekeeping are left for Phase 8. The steps run in this order because each reads what the one before it settles.

**7a. Before any test is written against the code** *(in parallel)*:
- **Hands-on, by Nathan:** reorder the Backlog list and drop into it from a column; complete a few items and read the Done list's order; drag within the Done list; and set a Card with Stubs to Done and back. It comes first, since the code is final and a finding can still change it before 7d's tests are written against it. A finding goes to Triage, and a taken one runs its round before 7c. **Done:** a quick pass found nothing, and Nathan approved moving on (2026-12-09). He'll do a fuller one after Story 4's checkbox is built.
- **The Coder:**
  - adds Phases 4 and 5's built passages to the handoff's "Planned passages now built", which lists only Phase 6's: board-drag-interaction §2 rule 6 and the bound, §3, §3.1, §5, §6.1 and §10; item-positioning §6, §7.1, §7.4 and §7.5; and boards-columns-unsorted §3b;
  - makes `scripts/check-docs/extract.mts` report a test whose title it can't read, with a Vitest test (Triage, Phase 4's spec, taken).
  - **Stop:** the gate, and a commit.
- **The Architect** drafts `code-readability.md`'s line on a test's title and tags, for Nathan's approval (the same item). **Done:** Nathan approved it, and it's applied (2026-12-09).

**7b. Retire the deleted cases' IDs from the tests** *(QA Engineer, with the Test Reviewer)*. This goes before 7c, since `check:docs` flags a title naming a case the catalog no longer has.
- Cut `drag-column-bands.spec.ts`'s "DRAG-3.26: the Done column produces no anchor…" as a duplicate (Results, Nathan).
- Three Vitest tests still carry a deleted case's ID, and no handoff lists them:
  - `itemListOps.test.ts`'s "DRAG-3.27: lists the Backlog in the workflow's order, by position";
  - `itemListOps.test.ts`'s "DRAG-6.32: a Backlog item previewed in the Backlog list…";
  - `placement.test.ts`'s "DRAG-3.26: Board layer — the Done list previews no positioned insert…".

  Each one is retitled to the case that replaces it where the Test Reviewer finds it proves that case, and otherwise loses the ID or is cut.
- In the same pass, the Test Reviewer checks the Coder's ID-bearing Vitest changes from Phases 4–6 (the Triage's lists).
- **Stop:** the gate, and a commit.

**7c. The living docs** *(PO, then the Test Planner)*.
- **The PO** applies the handoff: it clears this story's built `**Planned:**` markers, and the Planned cases become `Open`. This can run alongside 7b. **Done** (PO, 2026-12-09): every marker in Scope is off, and the handoff's wiki line is filled in. Flipping the Planned cases to `Open` is a test-plan edit, so it's the Test Planner's.
- **The Test Planner** comes after both. It deletes the replaced cases, makes Scope's trims, repoints the links to the deleted cases, and returns the Open cases to the QA Engineer. **Done** (Test Planner, 2026-12-09):
  - Scope's 24 Planned cases are `Open`. The eight replaced cases are deleted, with their Automation lines, and Scope's trims are made.
  - The links to the deleted cases are repointed: BCU-8's and TC-7's preambles, the example in board-drag-interaction's INDEX, DRAG-3.28, 3.32, 3.33 and 3.35, and DRAG-5.22.
  - **One revision past Scope's list: DRAG-5.19.** Its last sentence said a Stub released on the Backlog column detaches with no anchor. That now holds for the middle band only, so the Then now gives the top and bottom bands' anchors (DRAG-3.36 and 3.37). Its status stays the Reconciler's.
  - **Returned to the QA Engineer, the Open cases:** DRAG-1.38, DRAG-1.39, DRAG-3.36–3.44, DRAG-4.41–4.43, DRAG-6.33, DRAG-6.34, DRAG-7.36, TC-6.21, TC-6.22, TC-7.25, BCU-8.4 and ATT-1.24–1.27. Also DRAG-5.19, still `Automated`: check whether its tests assert the Backlog column's bands.
  - **Left for the Reconciler (Phase 8):** the coverage report's four stale Automation lines, DRAG-3.28–3.31 naming `tests/ui/drag-backlog-list.spec.ts`, as the Stop below says.
  - `check:docs`: 0 hits. `report:catalog`: 595 cases, no lost coverage, no case with two statuses; the 5 left `Planned` are other stories'.
- **Stop:** the gate, and a commit.

**7d. The surface tests** *(QA Engineer, with the Test Reviewer)*: every Scope case with no surface test yet, using the shared drag helpers. A check of `tests/` on 2026-12-09 found these:
- **No test at all:** DRAG-1.39, and TC-7.25.
- **Vitest only:**
  - DRAG-1.38, DRAG-4.41, ATT-1.24, DRAG-3.44 and DRAG-7.36;
  - DRAG-4.43's cancel and release clauses (Results, Nathan).
- **A surface test that covers part of the case:**
  - DRAG-3.38, which the helpers name but no test carries;
  - DRAG-4.42's second Given (Results, Nathan).
- **Added from 7b's triage** (Nathan, 2026-12-09):
  - ATT-1.25, 1.26 and 1.27, reading `data-done`. Their Vitest tests aren't in an approved category, and keep their IDs as partial carriers;
  - the Phase 6 Vitest tests' "not drawn as done" checks switch from the `line-through` class to `data-done`, with a Test Reviewer pass;
  - DRAG-5.19, whose Then the Test Planner revised in 7c: check whether its tests assert the Backlog list's bands.

The other Scope cases are covered:
- DRAG-6.33 and TC-6.22 rest on Vitest tests in the README's approved categories, or approved by Nathan.
- Every remaining case has a surface test.

The Test Planner's returned list (7c) adds any case the handoff opens. The coverage review's gaps are misses to look into, not planned work, so none of these waits for it.

**Stop:** the gate and the affected areas, and a commit.

**7e. The corpus's case IDs come out** *(QA Engineer)*, in place of F2's rename (Inbound deferrals; Nathan's ruling is in Triage, 7a). The work, in its own update with its own snapshot:
- **The names.** Take the case IDs out of the 31 entry names in `server/tests/contracts/compatibilityCases.ts` that carry them, keeping each description. The retired ones go with the rest, TC-2.15 included, which F2's list missed. The names must stay unique.
- **The snapshot.** Regenerate `apiCompatibility.test.ts.snap`, with the stale keys removed. The diff should change only keys, never a stored response.
- **The marker.** The ignore marker's reason in `apiCompatibility.test.ts` stops saying the names carry case IDs.
- **No Test Reviewer pass.** No ID is added, and the corpus doesn't count for catalog coverage.

It touches nothing 7d does, so it can run beside it.

**7f. Triage of Phase 7's own findings** *(Nathan)*: anything raised in 7a–7e. A taken item runs its round here, before the stop. **Nathan, 2026-12-09: skipped.** The Phase 7 items it would have run are taken in Phase 8's fix batches, after the audit:
- the case-ID rules reading a conditional or summed title (Triage, 7a);
- a tag given by name (Triage, 7a);
- the Code Reviewer's two 7d helper items (Triage, "Phase 7d, the stop").

**Stop:** the full `npm run test:e2e` for the coverage review, after the affected areas pass. Server Vitest runs share a database, so run the gate and Playwright one after the other. The Automation lines the handoff lists, for the cases these tests no longer carry and for TC-6.22's approved mapping, are written in the coverage review's Reconciler pass (Phase 8). A deleted case's line goes with it in 7c.

### Phase 8 — Close

Follow the [story-done checklist](../../../.claude/guides/story-done-checklist.md): the coverage review and the Reconciler's pass after a green full run, then Nathan's triage and any work he takes, then the audit, its findings dispositioned, and his sign-off before archiving. The fix batches after the audit also take the four Phase 7 items 7f lists. The done look's final look is in [Board Rework](../tech-debt-stories/board-rework.md)'s Inbound deferrals (2026-12-10).

**The fix batches** (Nathan, 2026-12-10; Triage, "Phase 8, the coverage review" and "Phase 8, the code quality audit"). Audit numbers are from `docs/audits/code-quality-audit-epic-4-story-2.md`, and C-numbers from the coverage review's follow-ups.
- **Before the first lands,** Nathan tags the audit's end, `b8a015f9`, as `epic-4-story-2-audited`.
- **Each batch** runs its writer's review checks, then `npm run check`, then the E2E run its stop takes (`.claude/guides/testing-strategy.md`, "Which run each stop uses"), and stops for Nathan's review and commit. Server Vitest and Playwright share a database, so they run one after the other. Where a change touches an ID-bearing test's setup or assertions, the Test Reviewer confirms it.
- **Order:** batch 2 before batches 4–7, since its checker reads the titles they write. Batch 5 before 6 and 7, so the new tests use the shared helpers. Batches 6 and 7 before 8. Batches 1 and 3 depend on nothing.

1. **Comments, pointers and client tests** *(Coder)*.
   - **The comments and pointers wrong about the code,** each one line or a few: #2 (`itemListOps.ts:141-142, 154-157` name `dragPickup.ts::dragStartFor`); #3 (`DragSessionContext.ts:77-86`'s `origin` carries the workphase as drawn); #4 ("card list" for "column/sub-row" in `popSession.ts`, `useBoardDnd.ts`, `dragTuning.ts` and `dragChrome.tsx`); #5 (`boardBadges.tsx:11-13`: the Backlog and Done lists apply the highlight too); #6 (`dragPickup.ts:34-35`'s reason); #7 (`itemCreate.ts:5-6`: the checks, not the rules, are `itemHierarchy.ts`'s); #9 (`bruno/items/move-item.bru:24-26`: an omitted anchor appends only for an item entering a position scope); #15 (wiki pointers for item-positioning §7.4 and §7.5 at `placement.ts:176-184`, and board-drag-interaction §3.1 at `popSession.ts:306-309`). Each app file stays comment-only.
   - **#10:** `HierarchyModalContext.test.ts:46-57`'s gone-Card half opens the store on `withStub`, rerenders with `[]`, and asserts it closed.
   - **#27:** `placement.test.ts:388-389`'s `stub` helper takes `workphaseId: activeWorkphase`, and `carriedItem(activeWorkphase)` at `:447` and `:487`, so the tests take the member branch a Stub's drag takes.
   - **#18:** the five hand-written `getAttachedChildren` callbacks call `getAttachedChildrenFrom(items, parentId)`: `HierarchyModal.test.tsx:23, 196`, `KanbanCard.test.tsx:303, 359` and `workflow/useBoardDnd.test.ts:255`. Today's data gives the same rows.
   - **The coverage review's Concern 1, its third ID** (Nathan, 2026-12-10): in `client/src/components/workflow/dragRequest.test.ts`, the loop's `backlog` pass in "DRAG-3.29, DRAG-3.34: a card set back down in its own Backlog or Done list…" (`:30-33`) becomes its own test with no case ID, beside it in the `isIdentity` block. The test it leaves keeps the Done list's set-downs and its "any other list is not" checks, and its title drops "Backlog or". No Automation line names the file, so the Reconciler has nothing to write.
2. **The docs checker** *(Coder, with tests in `scripts/`)*.
   - **Taken in 7a, moved here when 7f was skipped:** the case-ID rules read every title opening `testDeclarations` reads, conditions and sums included; and a tag given by name (`{ tag: SMOKE }`, `{ tag }`) is reported as `test-title` reports a title.
   - **#44's two:** `extract.mts`'s declaring-call predicate as `declaringParts(callee)` (`:307-309`, `:348-350`), and its three 1-based position conversions as `positionAt` (`:79-83, 235-239, 352-353`); and `check.mts:50`'s `test-title` message, which says the catalog misses the test, though the catalog reads only `TEST_ROOTS`: share `TEST_ROOTS` with `report-catalog/sources.mts:13`, or say at the site that every test file is meant.
3. **The server route tests' raw creates** *(Coder)*.
   - **#35:** a raw `postItem(body)` in `server/tests/fixtures.ts`, beside `move` and `put`, for the forty inline `request(app).post('/api/items')` calls across 8 files.
   - **Folded in** (Nathan, 2026-12-10): #13 (`fixtures.ts:210-212`: drop "or in none" from `setItemWorkphase`'s comment); #16 (`server/tests/lib/attachedChild.test.ts:29-31` calls `setItemParent(id, null, true)`, and drops its `eq` import); #14 (`server/tests/contracts/compatibilityCases.ts:156`'s "item done anchor in scope refused for missing position" becomes "item Done anchor refused for missing position", and its snapshot key is regenerated, as 7e did).
   - **May ride along:** API Test Hardening's `readItem`. If it does, its entry there comes out.
4. **Tests that can't fail, and titles that overclaim** *(QA Engineer, with the Test Reviewer)*.
   - **#23:** `tests/ui/drag-locked-contexts.spec.ts:269-273` seeds X with `seedUnknownWorkphaseItem`, so DRAG-1.17/1.18's Board-origin variant starts at Board, as DRAG-1.16, 3.30 and 3.43 do.
   - **The audit's two assertions for the QA Engineer,** in `tests/ui/drag-attach-placement.spec.ts`: DRAG-4.5's not-held arm (`:444-447`; X is created between A and B, so `A < X < B` holds whether or not the move ran) and DRAG-4.43's P1 check (`:384`; P1 never had Stubs). Each is made able to fail, or cut where the write check beside it (`:433`, `:376`) already proves the case.
   - **The coverage review's Concern 1** (C1, C2): DRAG-3.35 comes off `tests/ui/drag-backlog-list.spec.ts:502`'s empty-Backlog test, and DRAG-3.31 off `tests/ui/drag-band-contracts.spec.ts:116-117`'s empty Done list loop.
   - **Folded in** (Nathan, 2026-12-10): C10, an `expectOneZone` helper for the empty list's one zone, used in those same two tests. The Backlog test gains the check that the zone's height holds on hover, which only the Done loop makes today.
5. **Shared E2E helpers** *(QA Engineer, with the Test Reviewer)*. It edits most drag specs, so its stop is the drag area.
   - **Taken at 7d's stop:** `settleOnBandOf(page, region, band)` beside `tests/helpers/boardDragScenario.ts::settleOnBand`, for the band settling copied in `drag-stub-column-drops.spec.ts` and `drag-5-stub-detach.spec.ts`'s B18; and one shared `releaseHeld` taking a while-pending callback, for `stub-done-look.spec.ts::releaseHeld`, `drag-backlog-list.spec.ts::releaseWhilePending` and the copies in `drag-8-carried-branch.spec.ts` and `drag-layer-transitions.spec.ts`. It keeps `releaseHeld`'s check that the pending mark clears.
   - **#19:** `columnKeyOf` (`boardDragScenario.ts:96-98`) calls `columnRegionKey(columnForWorkphase(board, workphaseId).id)`, its parameter widened to `Pick<SeededBoard, 'columns'>`. **#21:** `pickUpTargetCard` moves to `boardDragSurface.ts` and is called at its four copies (`stub-done-look.spec.ts:107, 141`, `drag-8-carried-branch.spec.ts:204, 336`).
   - **#43's top part:** the timer presets in `dragGesture.ts` (`{ ...POP_OUT_ONLY, popSnapMs: 0 }` 16 times, `{ ...NO_POP, popSnapMs: 0 }` 14 times, and the zoom preset of `dragTargetScenario.ts:39`, written inline in seven specs and as `drag-7-modal-hold.spec.ts:179`'s `ZOOM_IN`); the completion-order wait, 13 times in 6 specs, as `seedDoneInOrder` or `completedAfter`; `gapBeside` (`drag-backlog-list.spec.ts:89-93`), exported for its ten copies; and the 39 inline column-key calls, through #19's helper.
   - **Folded in** (Nathan, 2026-12-10), each in a file this batch already edits: #43's repeated blocks in `drag-attach-placement.spec.ts` (`:157-171`/`:261-276`, `:82-86`/`:200-204`), where batch 6 adds tests; #43's five openers in `drag-7-hierarchy-modal.spec.ts` and its gap calculation at `:1092-1094`; #20, that spec's inline `expectCentered` at `:143-147`, which then polls; #24, `test.use({ viewport: BOARD_VIEWPORT })` at `drag-5-stub-detach.spec.ts`'s file level, or the reason it keeps the default; #25, `stableBoxOf` (`boardDragScenario.ts:116-125`) throws with the locator and its last two boxes, as `settleOnBand` does, rather than returning a moving box.
6. **New surface tests, one clock or two** *(QA Engineer, with the Test Reviewer)*. Taken back from Drag Automation Hardening (Nathan, 2026-12-10; C3, C5, C6). None is written yet, so each case stays `Open` until its tests are.
   - **DRAG-4.41's zoom from the Backlog list, with DRAG-1.39's last clause.** X locked in the Backlog list, with the side highlight held on B1 (after), the cursor over B2, enters B1's Descendants, with the cue on B1; the same on B2 (before); and a release mid-cue commits the reposition by the named neighbor. DRAG-1.39's clause shares the setup: X zoomed into a Backlog Card's Descendants, then popped out, lands in the Backlog list at Column layer. Two zoom tests of about two clocks each, the mid-cue release, and the pop-out. "The stages, the cue and the resets are as in any column" rests on `client/src/components/workflow/popSession.test.ts`'s clock logic, the README's approved category for it, which the Test Reviewer confirms covers them.
   - **DRAG-4.43's other three releases,** in the Done list, before a zoom: at the dwell for a Card already in the list (nothing written), and at the cue for a Card popped in (`status: done`) and for one already in the list (nothing written). Three tests beside its others in `drag-attach-placement.spec.ts`, one clock each. The release at the dwell is safe from the clock because the dwell is tuned long.
   - **DRAG-1.38's two set-downs that write nothing:** a Backlog list holding only X, where the carried card follows the cursor anywhere in the body and a set-down writes nothing; and X a card already in the Done list, resting in the empty body and released there. Two tests with `restInEmptyBody` in `drag-locked-contexts.spec.ts`, one clock each.
7. **New surface tests, five clocks** *(QA Engineer, with the Test Reviewer)*. Taken back the same way (C4, C7).
   - **ATT-1.27's V:** Stub V, own status active, carried from Active Card A's section into Done Card D's list of Stubs, is drawn as done from the release, while pending, and after the answer lands. A third test in `stub-done-look.spec.ts`, with batch 5's shared `releaseHeld`. Its path waits out two pop-outs, a pop-in, the zoom's dwell and its cue.
   - **DRAG-3.44, the whole case:** the ghost row's and the carried copy's form and `data-done` together, for S (a done Stub popped out to the Done list as a shortCard with no done look, then out to Board and zoomed into A, Stub rows with none), T (carried into A's section, both with `data-done`) and V (carried from A's section into P's, both with `data-done` from the zoom into P). One test per carried Stub. S's and V's paths each wait out five clocks.
8. **The Reconciler's writes** *(the QA Engineer spawns it)*.
   - DRAG-3.35's Automation line loses `tests/ui/drag-backlog-list.spec.ts` (batch 4).
   - The cases batches 6 and 7 prove, from the Test Reviewer's verdicts: DRAG-1.38, DRAG-1.39, DRAG-3.44, DRAG-4.41, DRAG-4.43 and ATT-1.27.
   - TC-6.22 `Automated` on `client/src/components/workflow/itemListOps.test.ts`'s "TC-6.22: …", on Nathan's approval (Triage).
   - The saved coverage review's follow-up section: 17 cases written at first, not 18; TC-6.22 on Nathan's approval; and the cases above.
   - **Then the Architect** drops Drag Automation Hardening's last Story 2 item once DRAG-4.41 is `Automated` (**done,** 2026-12-14), and the Auditor fills in the audit's Close-out table.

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
| `scripts/check-docs/extract.mts::unreadableParts`, `files.mts::isTestFile` | Phase 7a: the `test-title` rule `check.mts` reports, a test or `describe` in a test file whose title the catalog tooling can't read; from Phase 8's batch 2, or whose tags it can't (`tagsOf`'s `complete`). `report-catalog/sources.mts` reads test files by `isTestFile` too. |
| `scripts/check-docs/extract.mts::titlePieces` | Phase 8, batch 2: the strings and templates a title is written with. `isTitle` asks it, and `testTitles` makes a segment of each, so the rules read every title `testDeclarations` reads. |

## Results

**Phase 8, batch 8 (QA Engineer, 2026-12-13).** Nathan: batch 7 is committed (`644670bf`); continue to batch 8. Nothing from this batch is committed.

- **The Reconciler's writes,** from a brief that named each write and its evidence. It sent nothing back for missing evidence. Each case's own line and its suite's table row:
  - **DRAG-3.35:** its Automation line loses `tests/ui/drag-backlog-list.spec.ts`, from the coverage report's stale-line finding, and keeps `client/src/components/workflow/dragBands.test.ts`. It stays `Automated`.
  - **`Open` → `Automated`,** from the Test Reviewer's verdicts in this Review log, each cited with its tree id:
    - DRAG-1.38: `tests/ui/drag-locked-contexts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `tests/ui/drag-attach-placement.spec.ts`.
    - DRAG-1.39: `tests/ui/drag-backlog-list.spec.ts`, `tests/ui/drag-locked-contexts.spec.ts`, `tests/ui/drag-5-stub-detach.spec.ts`.
    - DRAG-4.43: `tests/ui/drag-attach-placement.spec.ts`, `client/src/components/workflow/popSession.test.ts`.
    - DRAG-4.41: `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/popSession.test.ts`, `client/src/components/workflow/useBoardDnd.test.ts`.
    - DRAG-3.44 and ATT-1.27: `tests/ui/stub-done-look.spec.ts`.
  - **TC-6.22 `Open` → `Automated`,** on `client/src/components/workflow/itemListOps.test.ts`, from Nathan's approval (Triage, "Phase 8, TC-6.22's mapping").
  - **The internal tests that carry these IDs stay off the lines:** the surface tests cover each case whole, and the Test Reviewer proposed no mapping for them. They are DRAG-1.38's `popSession.test.ts`, `dragStructure.test.ts` and `dragOverlayGeometry.test.ts`, DRAG-3.44's `KanbanCard.test.tsx` and `itemListOps.test.ts`, and ATT-1.27's `itemListOps.test.ts`.
  - **A Follow-up section** at the end of `docs/audits/coverage-review-story-2-board-under-status-model.md`. It records the first pass's 17 writes, not 18; TC-6.22 on Nathan's approval; the six cases with their verdicts and tree ids; DRAG-3.35's line; ATT-1.25 still `Open`, routed to Story 4; and the totals.
- **Each verdict holds for the tests at HEAD.** I checked each against the diffs since its tree and handed them over:
  - DRAG-3.44 and ATT-1.27: the tests at HEAD are the confirmed tree `63d0123e`'s.
  - DRAG-4.41, since `db06f26d`: a comment, a describe title, two renamed locals, and `'status:backlog'` spelled `statusRegionKey('backlog')`, which returns the same string.
  - DRAG-1.38, 1.39 and 4.43, since `1589ded9`: `emptyBodyPoint` moved verbatim to `boardDragScenario.ts`. Their `popSession.test.ts` tests fall outside the hunks that changed.
- **How the round ran.** The workflow's follow-up has the coverage review's own reviewer continue for one confirming pass. Instead, the Test Reviewer ran fresh for batches 6 and 7, a dissection and a confirming pass each, over just those gaps. The Reconciler accepted these passes under "What the Reconciler accepts", since each is a verdict with a tree id on unchanged tests. The Follow-up records how the round ran.
- **Nathan's batch 6 rulings, recorded here,** since batch 7's packet replaced batch 6's, which held them:
  - On DRAG-4.41's mapping, the Test Reviewer's form (b), the clock tests run again over a Backlog list: "since they're quick logic tests we can go with option b".
  - On DRAG-4.22's release clauses, read as the Backlog list's release rules: "drag 4.41 doesn't need to take in release rules".
- **Runs:**
  - **The coverage report** (`npm run report:catalog`), on HEAD's tree before the writes: one stale line (DRAG-3.35), nothing else. After them, on tree `8cbc08f6`: no findings.
  - **Totals after the writes:** P0 177 Automated, 12 Open; P1 278 and 19; P2 91 and 3. In all, 546 Automated, 34 Open, 10 Manual and 5 Planned, of 595.
  - **The gate,** on `8cbc08f6`: it passed. Server 1600 passed and 1 skipped; client 1225; scripts 409; check-docs 0 hits; check:e2e-areas 503 tests, 0 findings.
  - **No E2E run:** the batch changes no app or test code (`.claude/guides/testing-strategy.md`, "Which run each stop uses").
- **No Code Reviewer or Test Reviewer:** no test changed.
- **Settled, from batch 7:** DRAG-3.44's "at every point the ghost and the carried copy are drawn alike" is read as the points its bullets name, so nothing checks the copies at Board layer or in Todo between them. Nathan, 2026-12-14: "#3 is fine as it's tested, not a gap. True look and feel can only be tested manually and the current tests get at the heart of verifying the two drag copies look alike".
- **Files in scope:**
  - the catalog: `docs/test-plans/board-drag-interaction/drag-1-contexts-and-popping.md`, `drag-3-card-column-bands.md`, `drag-4-attach-and-stub-placement.md`, `docs/test-plans/item-attachment/att-1-free-attached-state.md` and `docs/test-plans/item-positioning/part-6-active-done-split.md`;
  - the saved coverage review;
  - this plan's Results.
- **Tree id:** `8cbc08f6`, for the coverage report after the writes and the gate.
- **Next command:** your review and commit of batch 8. Then the Architect drops Drag Automation Hardening's last Story 2 item, since DRAG-4.41 is `Automated`, and the Auditor fills in the audit's Close-out table.

**Phase 8, batch 3 (Coder, 2026-12-10).** Nathan: batch 2 is committed (`4870019a`); continue to batch 3. Nothing is committed.
- **Built,** in `server/tests/`:
  - **#35:** `fixtures.ts::postItem(body)`, beside `move` and `put`, sends a create through `connect` and leaves the response to the test. The 39 raw creates in seven route test files call it: `items.test.ts` (18), `items.workphase.test.ts` (10), `items.hierarchy.test.ts` (4), `items.positioning.test.ts` (3), `items.attached.test.ts` (2), `items.crossProject.test.ts` (1), and `items.status.test.ts`'s local `post` (9 uses), which is gone. `createItem` sends through it too.
  - **#13:** `setItemWorkphase`'s comment no longer lists an item in no workphase as a state no write produces. It still says the helper takes none, for `boards.test.ts`'s three loops that try each kind of value (`:445`, `:570`, `:617`).
  - **#16:** `attachedChild.test.ts` builds its flag-only row with `setItemParent(id, null, true)`, without the `eq` import. `setItemParent`'s comment names that row among its uses.
  - **#14:** the corpus entry is "item Done anchor refused for missing position". `apiCompatibility.test.ts -u` wrote one snapshot and removed one. The stored response is unchanged, line for line, and the key only moved (`tests/output/coder-s2b3-snap.log`).
  - **`readItem` didn't ride along.** API Test Hardening's entry pairs it with `activityOf` and `bothWrites`, its owner is the QA Engineer, and the twelve readers differ in what they return. Taking it alone would split the entry, so the entry stands as it is.
- **`/code-review` (medium, on `0850b45f`):** no bugs, one nit, taken. `setItemWorkphase`'s comment had dropped "or in none", but `boards.test.ts` still passes null in loops, so it says so again.
- **The Code Reviewer** (fresh, `47714057` to `5fb894b5`): one Fix, that no caller passes null to `setItemWorkphase`. It had read the call lines and not the loops. Shown `boards.test.ts`' three loops, it withdrew the Fix in its confirming pass, and offered one Consider, "each kind of value" for "every value". Taken.
- **Checks,** on `84997097`: the nine changed test files, 328 passed and 1 skipped (`tests/output/coder-s2b3-files.log`). The gate passed with EXIT 0: server 1600 passed, 1 skipped; client 1214; scripts 409; check-docs 0 hits (again after this entry); check:e2e-areas 495 tests, 0 findings (`tests/output/coder-s2b3-check.log`). **No E2E run:** the batch changes only server Vitest tests and their fixtures, which no E2E area runs.
- **For the QA Engineer:** no ID-bearing test's Given, assertions or expected values changed. In each, the create under test now goes through `postItem`: the same request with the same body, through `connect` rather than a bare `request(app)` (`server/tests/http.ts`: nothing a test asserts differs). These are the tests:
  - `items.test.ts`: ATT-10.10, ATT-10.4, ATT-10.5, ATT-4.10, ATT-4.14, ATT-5.6, ATT-5.7 and STAT-4.1.
  - `items.status.test.ts`: STAT-3.1, 3.2, 3.3, 4.1/4.2/4.4/4.6, 4.5, 4.7, 4.9 and 8.1/8.2/8.3.
  - `items.workphase.test.ts`: ATT-9.9, 9.15, 9.19 and 9.22.
  - `items.hierarchy.test.ts`: TC-5.2/5.10/5.13/5.14, TC-5.12 and ATT-4.10.
  - `items.positioning.test.ts`: TC-5.17, TC-5.16/5.13/5.14 and TC-2.18/STAT-8.1/TC-6.14.
  - `items.attached.test.ts`: ATT-1.14.
  - `items.crossProject.test.ts`: TC-7.20/TC-7.23.

  The runs above are green. `attachedChild.test.ts` and the corpus entry carry no ID.
- **Tree ids:** start `47714057` (HEAD `4870019a`); `/code-review` `0850b45f`; Code Reviewer `5fb894b5`, confirmed on the same tree; code final `84997097`. The tree also holds the QA Engineer's batch 4 edits to `tests/ui/`. This batch's diff is `-- server/tests`.

**Phase 8, batch 2 (Coder, 2026-12-10).** Nathan: batch 1 is committed (`64a76a50`); continue to batch 2. Nothing is committed.
- **Built,** in `scripts/check-docs/` (`extract.mts`, `check.mts`, `rules.mts`'s rule comment, and their tests):
  - **The case-ID rules read every title `testDeclarations` reads.** `titlePieces` gives the strings and templates a title is written with: through parentheses, casts and `satisfies`, both branches of a conditional and both sides of a `+`. `isTitle` asks it, and `testTitles` makes a segment of each piece where it sits. Every rule on titles reads them, and none reads the code between them. Four titles in the repo are newly read (`drag-backlog-list.spec.ts:202`, `drag-card-forms.spec.ts:129`, `drag-8-carried-branch.spec.ts:446, 509`). Their IDs are in the catalog, so `check:docs` still has 0 hits. `audit-scope`'s line kinds read the same segments, so those lines are title lines there now.
  - **A tag not written out as strings is a `test-title` finding,** with its own message, at the call's start as a title's is. `tagsOf` reads a call's tags and says whether it read them all. It isn't complete for a `tag` with a part that isn't a string (a name, a call or a substitution), the shorthand `{ tag }`, a computed key, a spread, or details given by name before a body. `unreadableParts` (was `unreadableTitles`) reports a call whose title it reads and whose tags aren't complete. No test in the repo has one: all 278 calls with details pass an object holding only `tag`.
  - **One change to what the tooling reads:** a tag's condition no longer gives strings. `{ tag: band === 'top' ? ['@smoke'] : [] }` gave `'top'` as a tag too. Only `check:e2e-areas` reads tags, and only `@area-` ones, so no finding changes.
  - **#44:** `declaringParts(callee)`, the declaring-call test `testDeclarations` and `unreadableParts` share; and `positionAt`, for the three 1-based conversions, with `Segment` and `IgnoreMarker` extending `SourcePosition`.
  - **`check.mts:50`:** the site says every test file is meant, not only `TEST_ROOTS`, since the checker's own rules read a title only where it's written in the call. The messages no longer say the catalog misses the test. Each says the catalog tooling reads titles and tags in the call, which holds for a `scripts/` test too.
- **`/code-review` (medium, on `b546c1a3`):** four taken. A quoted `'tag'` key is read, and a computed one isn't complete. Parentheses, casts, `satisfies` and `!` are seen through by one `unwrapped`, which `titlePieces`, `readTags` and `openingsOf` share. A tag keeps the strings beside a part it can't read, as the old reader did. Details by name before a body given as a name or a call count too. **Declined:**
  - `test.info().attach('x', …)` read as a declaration: pre-existing; no test calls `test.info()`, and the tag check can't fire on attach's options, which hold no `tag`.
  - Title segments on consecutive lines chained as one wrapped line for a `§` pointer: pre-existing between tests. Within one title it needs a branch that opens with `§` after one ending in "wiki <page>", and the one title holding a `§` is a one-line `describe` that names its page.
  - Checking tags only in Playwright files, since a Vitest `it(name, OPTIONS, fn)` would be flagged: no test passes details or options by name today, and the finding fails loudly, so inlining or a marker answers it. The tag check stays beside the title check, in every test file.
- **The Code Reviewer** (fresh, `abbcfd8a` to `4c2b84d1`): three Fix and one Consider. Taken: the header said `testDeclarations` drops a test whose tags it can't read; `TestDeclaration.tags` said "every string"; a test title left out two of its shapes. The third Fix is two lines in `.claude/guides/`, to Triage for the Architect. Its confirming pass, on `427817d0`, held all three, and found the header's new sentence ambiguous; reworded as it suggested.
- **Checks,** on `408e56a8`: the gate, EXIT 0: server 1600 passed, 1 skipped; client 1214; scripts 409 (6 new); check-docs 0 hits (again after this entry); check:e2e-areas 495 tests, 0 findings (`tests/output/coder-s2b2-check.log`). **No E2E run:** the batch changes only repo tooling and its `node:test` tests, which reach no area, as in 7a.
- **For the Test Reviewer:** nothing. No ID-bearing test changed.
- **Tree ids:** start `abbcfd8a` (HEAD `64a76a50`); `/code-review` `b546c1a3`; Code Reviewer `4c2b84d1`; confirmed `427817d0`; code final `408e56a8`.

**Phase 8, batch 1 (Coder, 2026-12-10).** Nathan: proceed with batch 1. The audit's tag `epic-4-story-2-audited` was already in place. Nothing is committed.
- **Built,** as the batch lists each item:
  - #2, #3, #5, #6, #7, #9 and #15: the comments and pointers. Each app file is comment-only.
  - #4: "card list" for "column/sub-row" at the sites the audit names, and at four more beside them that the Code Reviewer found (`KanbanCard.tsx` twice, `dragCollision.ts::CollisionSession.hoverContainerId`, `placement.ts::PlacementOver`). The reviewer found no other use of the shorthand that's wrong.
  - #10: the gone-Card half reopens the store on `withStub`, asserts it open, then rerenders with `[]`. It keeps the step before, an open on a Card with no Stubs shows nothing.
  - #27: the `stub` helper's `workphaseId: activeWorkphase`, `carriedItem(activeWorkphase)` at the first site, and `carriedItem(activeWorkphase, 'backlog')` at the second, whose Stub is Backlog. A comment above the block says the carried Stub holds its Card's workphase, as the pickup gives it.
  - #18: the five callbacks call `getAttachedChildrenFrom`. `dragChrome.test.tsx:319`'s filter, which keeps only D's rows on purpose, isn't one of them.
  - Concern 1's third ID: "a card set back down in its own Backlog list, naming no anchor, is identity", with no case ID, beside the test it left, now "DRAG-3.29, DRAG-3.34: a card set back down in its own Done list…".
- **`/code-review` (medium):** no bugs, five nits. Four taken: `placement.ts`'s middle band appends an item with no position to keep (the comment was then trimmed, below); `move-item.bru` says where an item already in a scope doesn't keep its position; #10's test keeps its no-Stubs step; `dragPickup.ts`'s note names a parentId cycle beside a dangling parent. **Declined:** starting the new Backlog test's title with DRAG-3.40, since your ruling gives it no case ID.
- **The Code Reviewer** (fresh, `43b9fc9f` to `8a4881e6`): four Fix, the leftover "column/sub-row" above, all fixed. Two Consider: `placement.ts`'s Board-layer comment restated §7.4 and §7.5, now a pointer (applied); and the same DRAG-3.40 suggestion (declined, as above). Its confirming pass on `4e27444b` was clean.
- **Checks,** on `4e27444b`:
  - the six changed client test files, 172 passed;
  - the gate: server 1600 passed, 1 skipped; client 1214; scripts 403; check-docs 0 hits (again after this entry); check:e2e-areas 495 tests, 0 findings;
  - `npm run test:e2e:area -- DRAG ATT`: smoke, then 39 spec files, 418 passed, 20 skipped, 0 failed, 0 flaky (6.4 min).
- **For the Test Reviewer, through the QA Engineer:** ID-bearing Vitest tests whose Given or assertions changed. No expected value changed.
  - `placement.test.ts`'s "a Stub drag" block (#27, the carried Stub's workphase): DRAG-5.20, DRAG-5.21, DRAG-7.6, DRAG-6.12, "DRAG-5.17, DRAG-6.12", "DRAG-5.19, DRAG-6.12", DRAG-5.19 (two tests), "DRAG-5.17, DRAG-5.18", "DRAG-3.2, DRAG-5.19" and DRAG-5.22.
  - `dragRequest.test.ts`'s "DRAG-3.29, DRAG-3.34" test loses its Backlog set-downs to the new test.
  - The rows callbacks (#18), the same rows today: `HierarchyModal.test.tsx`'s DRAG-7.25, DRAG-7.28, DRAG-7.32, DRAG-7.36 and "DRAG-7.15, DRAG-8.1"; `KanbanCard.test.tsx`'s three "DRAG-8.1, DRAG-8.5, DRAG-8.6" tests, ATT-1.24, DRAG-7.36 and DRAG-3.44.
- **Tree ids:** start `43b9fc9f`; reviewed `8a4881e6`; confirmed `4e27444b`.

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
  - Optional Simplify: the first-child variant doesn't make DRAG-4.42's immediate release, and repeats its dwell and cue checks. It could keep `cardPopInDelayMs: 350` and skip :154-163, which saves about 1.25 s. Its title would then carry DRAG-4.38 alone. **Nathan, 2026-12-09: not taken;** both variants stay as they are.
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

### Code Reviewer, Phase 7b, the retired IDs, on tree `f7145ed5509157c58de5f22d6daecb3372f7f077` against HEAD `5df920c3`

Code Review of tree f7145ed5509157c58de5f22d6daecb3372f7f077 (against HEAD 5df920c3). The brief carried no reasons for the change, only what to check. I found nothing that must be fixed and one judgment call.

**Consider**
- `c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\placement.test.ts:169`. Rule: `.claude/guides/comment-truth.md`, a test title that promises what its test doesn't check, and root `AGENTS.md`, a title starts with the ID of the case it covers.
  - The diff retitles "DRAG-3.26: Board layer — the Done list previews no positioned insert…" to "DRAG-6.33: …".
  - DRAG-6.33 (`docs/test-plans/board-drag-interaction/drag-6-preview-reconciliation.md:311`) reads "A done list previews an incoming item first, as the newest completion". It is about where the previewed item is drawn, which `itemListOps.ts` decides.
  - This test only asserts `placementFor(...)` returns `{ status: 'done', slot: 'existing' }` with no anchor, for every band and for position 1 or null. That is the "no anchor" half, which belongs to DRAG-3.41, not to the "first, as newest completion" preview.
  - The story plan (`story-2-board-under-status-model.md:298, 786, 865`) says the two `itemListOps.test.ts` DRAG-6.33 tests prove the whole case and that "No surface test carries DRAG-6.33". This retitle makes a third carrier.
  - Whether the test proves the case is the Test Reviewer's call. On the title alone, the ID points at a case whose Then the assertions don't state. Two options: keep the DRAG-6.33 ID only if the Test Reviewer accepts it as partial coverage, or drop the ID and keep the descriptive title, as was done for the other two. Nathan decides.

**Checked, no finding**
- **Imports and helpers:** every import the deleted test used is still used by the surviving tests in `tests/ui/drag-column-bands.spec.ts`. That covers `seed`, `seedDragTuning`, `POP_OUT_ONLY`, `moveItem` (lines 73 and 102), `openBoard`, `column`, `pickUp`, `article`, `hoverTo`, `gapBetween`, `awaitPoppedOut`, `singleBandPoint`, `dragRegion`, `release` and `fetchItem`. Nothing is left unused.
- **Reworded comment (lines 501-502):** it is true of the DRAG-3.33 test it sits in. The test seeds with Item X locked to Todo, then pops out through the Todo/In Progress gap and `awaitPoppedOut`, then hovers `singleBandPoint(dragRegion(review))`. `BandGuides.tsx:153-178` renders the single-band zone only when `pop.contextKey === null`, which is Board layer. The reworded comment no longer says "Done" or "via any point outside Todo", so it does not describe the deleted test.
- **References in code:** no comment, helper header or test title outside docs names DRAG-3.26, DRAG-3.27 or DRAG-6.32. The `boardDragScenario.ts::singleBandPoint` comment cites DRAG-3.41, DRAG-3.38 and DRAG-3.42, not the retired IDs. No remaining test title still reads "Done column produces no anchor".
- **Living docs, already in the plan's handoff and out of this review's scope:**
  - Test-plan Automation lines for DRAG-3.26 (`drag-3-card-column-bands.md:182`) and others still list `drag-column-bands.spec.ts`.
  - DRAG-6.32's Automation line still lists `itemListOps.test.ts` and `placement.test.ts`.
  - The plan itself still says the retitles are "to do".

Tree reviewed: f7145ed5509157c58de5f22d6daecb3372f7f077

**Disposition (QA Engineer):** the one point, kept. The Test Reviewer's 7b dissection judged `placement.test.ts:169` a partial carrier of DRAG-6.33, in the README's approved category 2, and proposed that mapping, with no ID as the fallback. The fallback is in the Results for Nathan.

### Test Reviewer, Phase 7b, first pass (dissect), on tree `839a9a27784bf6ec4a1d899ba3b179de1b911df5`

Test Reviewer, Epic 4 Story 2, Phase 7b. Review while tests are written. Tree `839a9a27784bf6ec4a1d899ba3b179de1b911df5`. Each Part B test was dissected on its first pass. The brief is in form and carried no reasons.

All 14 tests judged are Vitest internal tests, and no Playwright test carries a Part B case yet. Two cases are proved at the internal layer (ATT-1.24 and ATT-1.26), each on Nathan's approval of its mapping. The other four have test gaps (ATT-1.25, ATT-1.27, DRAG-3.44, DRAG-7.36). None of the three tests in Part A should keep a case ID beside the surface tests.

What I read: the cases' Thens in `docs/test-plans/` and their cited wiki sections, as they stand on this tree. Those were item-attachment §12, item-status §5 and board-drag-interaction §5, §5a, §9 and §10. The §12, §5a and §9 passages had no `**Planned:**` marker when I read them. I also read the tests, the fixtures `client/src/test/itemFixture.ts` and `client/src/test/overflowTreeFixture.ts`, and `client/src/components/workflow/AGENTS.md`. I read no app source.

**Part A: three Vitest tests carrying an ID deleted at close**

**A1. `client/src/components/workflow/itemListOps.test.ts`, "DRAG-3.27: lists the Backlog in the workflow’s order, by position" (`:205`)**
- **DRAG-3.36 and DRAG-3.37:** proves none of either. It asserts no band, no write and no anchor.
- **BCU-8.4:** proves part of its Backlog clause. `getStatusItemsFrom(…, 'backlog')` lists `first, second` by position, and leaves the Active and Done items out.
- **Adds nothing.** `tests/ui/board-status-lists.spec.ts`, "BCU-8.4: the Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items newest completion first" (`:149`) asserts the whole of BCU-8.4 through the board. That covers both projects, the Stub kept out and the other workflow's item kept out.
- **Proposed mapping: none. Drop the ID** and keep the test untagged.
  - It falls in no approved category, because the Backlog list's order is visible without a drag.
  - The README also bars an internal mapping beside a surface test that covers the whole case.

**A2. `itemListOps.test.ts`, "DRAG-6.32: a Backlog item previewed in the Backlog list is drawn where its kept position falls, and one with no position last" (`:595`)**
- **DRAG-6.34:** proves part, the two middle-band clauses. X previews between B1 and B3, at its kept position, and D previews last with `append`. It does this from placements the test builds by hand.
- **Not asserted here:** the top-band and bottom-band previews (first and last), and "the response leaves the item where it was previewed".
- **Adds nothing.**
  - `placement.test.ts:179` already proves which band yields which slot.
  - `tests/ui/drag-backlog-list.spec.ts` covers the whole of DRAG-6.34. The tests are "DRAG-3.36, DRAG-6.34: … released in the Backlog list's {top|bottom} band previews and lands …" (`:116`, X and D) and the two middle-band titles at `:149-150`. Each asserts the painted order before release, while pending, and after the answer.
  - Its "X and D both at once" assertion is a variant the Then doesn't name.
- **Proposed mapping: none. Drop the ID.** It would fall in approved category 2 (the ordinal preview, in the list-order module), but it can't be mapped beside a surface test that covers the whole case.

**A3. `client/src/components/workflow/placement.test.ts`, "DRAG-3.26: Board layer — the Done list previews no positioned insert in any band, whatever the item's own position" (`:169`)**
- **DRAG-3.41:** proves part of "no top or bottom band, whatever its card count", at the preview level only. Every band (top, middle, bottom), at position `1` and at `null`, yields the same `{status: 'done', slot: 'existing'}`.
- **Not asserted here:** the write itself (no `toRequest`), and the one zone at the top.
- **Adds nothing to DRAG-3.41.** `tests/ui/drag-band-contracts.spec.ts`, "DRAG-3.41: done release at ${aim} has no positional bands or anchor and reserves the newest completion at the top" (`:58`, top, bottom, D1 and D2) asserts the whole Then. That covers:
  - no dividers;
  - one zone, `h + gap` tall, above D2;
  - the one `{status: 'done'}` write;
  - the saved `workphaseId: null`, `position: null` and stamped `completedAt`.
- **It does supply part of DRAG-6.33.** It shows that any Done-list release previews with the status-only placement. `itemListOps.test.ts:243` takes that placement as given and sorts the item first.
- **Proposed mapping: DRAG-6.33**, partial. It falls in approved category 2 (which anchor a placement names, and the ordinal preview), so it needs no approval. If that isn't wanted, drop the ID.
  - DRAG-6.33 is outside this pass's case list, so the coverage review should dissect it.
  - The DRAG-3.41 loop also asserts the painted order `X, D2, D1` before release and after the answer. It doesn't assert it while the write is pending, and it doesn't carry the DRAG-6.33 ID.

**Part B: the Coder's Phase 6 Vitest tests**

**One note for every Part B case.** Every test here gives the component `EffectiveStatusContext` directly, or calls `effectiveStatusReader` itself. None observes the board feeding that reader its items, its pending placements and the drag's projection, around the board and around the carried copy (BoardView's store).
- Each case has a surface where the rule shows: the Stub-row title's `data-done`, the carried copy's included.
- The README prefers a surface test where the rule is visible. A Playwright test with `data-done` would prove each case whole, the board's wiring included. I recommend one per case. The internal mappings below are the alternative, on approval.

**ATT-1.24: Proves the case, at the internal layer.** It needs Nathan's approval to count: it's a rendering rule with a surface, so it falls in no approved category.
- **S1 drawn as done** (own Done, under an Active Card):
  - `client/src/components/KanbanCard.test.tsx`, "ATT-1.24: draws a Stub whose effective status is Done as done in its Card’s section, and a Backlog Stub as an Active one" (`:378`) asserts `data-done="true"` and `line-through`;
  - `itemListOps.test.ts`, "ATT-1.24: reads Done for a Stub completed under an Active Card, below it, and under a Done Card, whatever its own; Active or Backlog otherwise" (`:637`) asserts `done`.
- **S1a drawn as done, through S1:** `:378` asserts `line-through` (not `data-done`); `:637` asserts `done`.
- **D1 and D2 drawn as done, through a Card in the Done column:** `:637` asserts both `done`. No test draws a Done Card's list of Stubs.
  - I accept this by composition: `:378` shows that a Stub row draws by the reader's value, and D only changes the reader's input.
  - To observe it directly, add D, D1 and D2 to `:378`'s fixture.
- **S2, K1 and K2 not drawn as done:** `:637` asserts S2 and K1 `active` and K2 `backlog`. `:378` asserts S2 has no `line-through` and no `data-done`, and K2's title class equals S2's. K1 is not rendered; its reading is the same `active` as S2's.
- **"The three are drawn alike, and a Backlog and an Active Stub can't be told apart by the done look":** `:378` compares K2's class with S2's.
- **Precision note (not a gap):** K2 is never checked for `data-done`.

**ATT-1.25: Test gap**, for the QA Engineer. Test: `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.25: a parent’s status write shows on its Stubs when its answer lands, with no reload" (`:167`).
- **Asserted at the internal layer:**
  - once P's `done` answer is folded in, C, C1 and S read `done`;
  - once P's `active` answer is folded in, C and C1 read `active` and S reads `done`;
  - no reload sits in between: the fold is pure.
- **Not asserted:**
  - "P is in the Done column once its answer lands". Nothing reads P at all.
  - "Neither write changes C, C1 or S on the server". A client unit test can't reach this; it needs an API read in a surface test.
  - The Given (C and C1 plain, S already done before the first write) is never asserted before the When (`.claude/guides/testing-strategy.md`, "Two writing rules").
- **Category:** needs Nathan's approval. The Then names a write that isn't a drag, so approved category 2 can't apply.

**ATT-1.26: Proves the case, at the internal layer.** Test: the `it.each` inside `itemWriteReconciliation.test.ts`'s describe "ATT-1.26: an older answer for a Stub can’t undo the look a later parent status write gives it" (`:188`).
- **Both scenarios are run.** Active to Done with C's answer carrying `active`, and Done to Active with it carrying `done`. Each runs in both answer orders, with sent numbers 1 and 2.
- **Asserted:**
  - P's status ends `to`;
  - P's attached children read `S, C`;
  - C, G and S read `to`.
- **"The board draws C by the statuses it holds, not by the `effectiveStatus` the answer carried"** is proved by the P-first order: C's row then carries the stale value, and it still reads `to`.
- **Narrow gaps, each one line to close:**
  - "P is in the Done column" and "P ends Active, in a workphase column" are asserted only as P's `status`, never as the list P is in. `getStatusItemsFrom` or `getWorkphaseItemsFrom` would assert it.
  - "G under C" is asserted only through G's reading `to`.
  - The Given (all of them plain, or all done, before the writes) isn't asserted.
- **Category:** its sent-order half fits approved category 2 (the order responses are applied in, in the response-reconciliation module). What it guards, though, is the done look on the board, and a surface test can observe that with the existing `holdNextWrite` harness. I don't claim the category: it needs Nathan's approval.

**ATT-1.27: Test gap**, for the QA Engineer. Test: `itemListOps.test.ts`, "ATT-1.27: before an answer, a previewed item counts with the status its preview shows" (`:675`).
- **Asserted, from the release (placements standing in for the pending markers):**
  - S1 and S2 read `done`, with P previewed on the Done column;
  - V reads `done`, previewed under D;
  - W reads `active`, with E previewed in a workphase column.
- **Not asserted:**
  - The three "… stays drawn as done / stays plain when the answer lands" clauses. No answer is folded in. Fold each answer with `completeItemWrite`, clearing the placement, and read again.
  - The Given is not asserted before the release. S1 and S2 should read plain, V plain and W done. W matters most: its change from done to plain is the point of the third scenario.
- **Category:** needs Nathan's approval. It's a preview rule about status, not ordering, and the look is visible on the board while the write is pending.

**DRAG-3.44: Test gap**, for the QA Engineer, with one point I can't tell. Tests:
- the describe "DRAG-3.44: the carried Stub reads by where its ghost is" (`itemListOps.test.ts:703`) and its three tests:
  - "S reads Done in P’s section, and Active once its ghost is in A’s";
  - "T reads Done in A’s section, by its own status";
  - "V reads Active in A’s section, and Done once its ghost is in P’s";
- `KanbanCard.test.tsx`, "DRAG-3.44: draws the carried copy in its Stub form by the item’s effective status, and no done look as a shortCard" (`:407`).

Clause by clause:
- **S picked up, both copies done in P's section:** the reading is asserted (`:714`, `done`). The carried copy's Stub form is shown to draw done for a Done-reading item (`:407`, S1). The ghost row is never rendered.
- **S popped out to the Done column, both shortCard, no done look:** the carried copy's shortCard form has no `line-through` (`:407`). The ghost's in-list shortCard row is not asserted.
- **S into A, Stub rows again, neither done:** the reading is `active` (`:716`); the copy's Stub form is plain for an Active-reading item (`:407`, S2). The ghost is not rendered.
- **T into A, both done:** asserted as a reading only (`:720`).
- **V from A into P, plain in A's section and done from the zoom into P:** asserted as readings only (`:724-725`).
- **"At every point the ghost and the carried copy are drawn alike":** no test observes it. It holds only if the board gives the copy and the ghost the same reader over the same state, and that's the seam no test here exercises.

What I can't tell: which input the drag gives the reader at the Descendants layer.
- The directory's AGENTS.md describes the reader's contract this way: "the carried item, at a Card's Descendants layer, [counts] with the parent its projection resolves to".
- The three `:703` tests pass a placement instead.
- Only the untagged test (below) passes the projection, as the third argument.
- **What would settle it:** the tagged tests reading through the input the drag gives (the projection's `{id, parentId}`), or a Playwright test reading `data-done` on the ghost row and on `[data-drag-overlay]` at each step of the Then.

**Category:** needs Nathan's approval. It's a drawing rule during a drag, neither ordering nor a request.

**DRAG-7.36: Test gap**, for the QA Engineer. Tests:
- the `it.each` inside the describe "DRAG-7.36: the modal draws a Stub as done as a Card’s section does" (`client/src/components/HierarchyModal.test.tsx:176`);
- `KanbanCard.test.tsx`, "DRAG-7.36: an overflow row draws no done look, though the children it stands for are done" (`:400`).

Clause by clause:
- **Section, P Active, R drawn done:** asserted at `:400` (S1, `line-through`), but at `sectionLevels` 1. The case's tree needs `L` of at least 2.
- **Section, P Active, A … Q, T and B plain:** not asserted in either tagged test.
- **Section, R's overflow row draws no done look:** `:400` checks only that the element titled 'Show the whole hierarchy' lacks `line-through`. From what I may read, I can't tell whether that element is the whole row. Asserting no `[data-done]` inside `[data-overflow-row]` would settle it.
- **Modal, P Active, R, R1 and R1a done, and a plain:** asserted at `:176`.
  - R2, T, B and the A … Q chain are not in the test's tree, and R sits at level 1 rather than level `L`.
  - The Then names those rows, so this is a gap.
- **P in the Done column, every modal row done:** asserted at `:176` (a, r, r1, r1a), with the same missing rows.
- **P in the Done column, every section row done, and the overflow row still drawing none:** not asserted.

**The fix:** `client/src/test/overflowTreeFixture.ts` is the case's tree. Using it with R set to `done` would cover every clause in one setup:
- the section at the configured `sectionLevels`, plus the modal;
- P Active and P Done;
- asserting `data-done` present or absent on each row.

**Category:** needs Nathan's approval. It's a rendering rule with a surface.

**Precision note across Part B (not a gap).** Several assertions read the placeholder look (`line-through`) rather than the documented hook (`data-done`). They are:
- `HierarchyModal.test.tsx:176` throughout;
- `KanbanCard.test.tsx:400` and `:407`;
- S1a and K2 in `:378`.

The Thens leave the done look open, so a test may pin it. But the "not drawn as done" assertions go vacuous once the placeholder look changes. Asserting `data-done` would keep them meaningful.

**Corrections after a red run**
None in the brief.

**Held-off cases**
None in the brief.

**Proposed mappings**
- **`placement.test.ts:169`:** replace the DRAG-3.26 ID with **DRAG-6.33**, partial. Approved category 2, so no approval needed. The fallback is no ID.
- **`itemListOps.test.ts:205`:** drop the DRAG-3.27 ID, no mapping. BCU-8.4 is covered whole through the surface.
- **`itemListOps.test.ts:595`:** drop the DRAG-6.32 ID, no mapping. DRAG-6.34 is covered whole through the surface.
- **Part B, each needing Nathan's approval:**
  - ATT-1.24 to `itemListOps.test.ts:637` and `KanbanCard.test.tsx:378`;
  - ATT-1.26 to `itemWriteReconciliation.test.ts:188` (partly category 2, not claimed);
  - ATT-1.25 to `itemWriteReconciliation.test.ts:167`, ATT-1.27 to `itemListOps.test.ts:675`, DRAG-3.44 to `itemListOps.test.ts:703` and `KanbanCard.test.tsx:407`, and DRAG-7.36 to `HierarchyModal.test.tsx:176` and `KanbanCard.test.tsx:400`, each once its gaps above are closed.
- **Untagged tests:**
  - `itemListOps.test.ts`, "reads the carried item at a Card’s Descendants layer by the parent its projection resolves to, not its placement’s": propose **DRAG-3.44**, partial, needing approval. If the drag reads the reader through the projection, as the directory's contract says, this is the only test that exercises DRAG-3.44's route. Its nested ghost (under the done Stub R) is a variant the Then doesn't name.
  - `itemListOps.test.ts`, "reads no row’s own `effectiveStatus`, and a Free item by the status it is drawn with": no mapping. Its reader-level point is ATT-1.26's, which the tagged ATT-1.26 test already proves through the fold.
  - `KanbanCard.test.tsx`, "draws it as done in the static rows under the hierarchy modal’s backdrop too": no mapping. The rows under the backdrop are a variant neither ATT-1.24 nor DRAG-7.36 names.
  - `client/src/lib/effectiveStatus.test.ts` (all): no mapping. STAT-7.1–7.3 are about API answers and already have surface tests (`server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`). These tests support the cases above without matching a case of their own.

**Cost verdicts**
None. Every test judged is a Vitest test, and none shows a signal from "When a surface test costs more than it proves".

**Deferred**
None.

Not judged, as the brief asked: the deleted Playwright test `tests/ui/drag-column-bands.spec.ts`, "DRAG-3.26: the Done column produces no anchor — every band is a status-only move", which goes in the living-docs handoff.

**Disposition (QA Engineer):** Part A taken as proposed: `itemListOps.test.ts` drops DRAG-3.27 and DRAG-6.32, and `placement.test.ts`'s test carries DRAG-6.33. Part B goes to Nathan in the Results: the surface tests for ATT-1.25–1.27 beside 7d's, the internal mappings, and the `line-through` assertions.

### Test Reviewer, Phase 7d, first batch, on tree `7dc4aa0c8fb81d82b2c40d40e63f37e8a1355dbe`

Test Reviewer pass, Epic 4 Story 2, Phase 7d. A review while tests are written. Tree 7dc4aa0c8fb81d82b2c40d40e63f37e8a1355dbe.

**Out of form:** the brief said why the confirmed Vitest tests changed: Nathan ruled that the checks read the `data-done` hook. I judged each change from its before-and-after and its Then only. The hook's contract comes from `client/src/components/workflow/AGENTS.md`: "A Stub-row title drawn as done, the carried copy's included, carries `data-done` (`StubRows.tsx::StubBody`), absent otherwise". The header of `tests/helpers/boardDragSurface.ts::doneLook` says the same.

#### Dissections

##### ATT-1.24: Proves the case
`tests/ui/stub-done-look.spec.ts`, "ATT-1.24: Stubs whose effective status is Done are drawn as done, and Backlog and Active ones are drawn alike, plain".
- **The Given:** each row's own status is read from the API: A active, S1 done, S2 active, S1a active, K backlog, K1 active, K2 backlog, D done, D1 backlog, D2 active. Card A is asserted in Todo, K in Backlog and D in Done. All of this comes before the When.
- **S1, S1a, D1 and D2 are drawn as done:** asserted by `doneLook(cardA, [s1, s1a, s2])` giving S1 true and S1a true, and by `doneLook(cardD, [d1, d2])` giving both true.
- **S2, K1 and K2 aren't, and the three are drawn alike:** asserted by S2 false, K1 false and K2 false. The Then limits "alike" to the done look ("can't be told apart by it"), and no hook on any of the three meets that.
- Each value expected is the Then's. Each row is read inside its own Card, through the app's `data-item-id` and `data-done`.
- **Can't tell, one Given clause only:** "each with its list of Stubs expanded" is read only as each row being in its Card exactly once (`toHaveCount(1)`). It isn't asserted that the rows are visible. Whether a collapsed list's rows leave the DOM is past what I may read. A `toBeVisible()` on each row, or `setSectionExpanded(card, true)` before the reads, would settle it.

##### DRAG-7.36: Proves the case
`tests/ui/drag-7-hierarchy-modal.spec.ts`, the loop "DRAG-7.36: with P Active, R's branch is drawn as done, and the overflow row draws no done look" and "DRAG-7.36: with P in the Done column, every row of the section and the modal is drawn as done, and the overflow row draws no done look".
- **The Given:** P's status is read from the API (active or done). Each row's own status is read: all active but R, which is done. The tree is `seedGivenTree`. P is asserted in Todo, or in the Done column. All of this comes before the When.
- **The section, P Active: R drawn as done, A … Q, T and B not:** asserted by `doneLook(card, [a, q, r, t, b])`, with R true and the rest equal to `pDone` (false).
- **R's overflow row draws no done look:** asserted by `overflowRow(...)` being visible, carrying no `data-done`, and holding no `[data-done]` element. Both variants assert it, which also covers "the overflow row still draws none" for P in the Done column.
- **The modal, P Active: R, R1, R1a and R2 drawn as done, A … Q, T and B not:** asserted by `doneLook(modal, [...])` after a click opens the modal.
- **P in the Done column: every row of the section and of the modal drawn as done:** the same reads, with `pDone` true.
- A note, not a gap: the hook sits on `StubBody`'s title, so the overflow row's check catches the row drawn through the Stub's done path. It can't catch the row given a done look of its own. The look is open, so the hook is the only thing a test can read.

##### DRAG-3.38: Proves the case, through the two tests together
**First test:** `tests/ui/drag-backlog-list.spec.ts`, "DRAG-3.33, DRAG-3.35, DRAG-3.38: an empty Backlog list's one-zone height equals the carried Card and a release at ${fraction} writes only its status". Judged for DRAG-3.38 only.
- **The Given:** X is visible in the Todo column, and the Backlog list has no titles. Asserted before the drag. X's position `p` is `before.position`, read from the API.
- **X released anywhere in the Backlog column:** three release points, at 0.03, 0.5 and 0.97 of the zone.
- **The request is `status: backlog`, with no `anchorId` and no workphase:** asserted by `expectOneMove(..., { status: 'backlog' })`, which matches the body exactly.
- **After the answer, X is Backlog with `X.position` exactly `p`:** asserted by `toMatchObject({ status: 'backlog', workphaseId: null, position: before.position })`.
- **One zone, `h` tall:** asserted by one `data-carve-zone`, no divider, and a zone height equal to the carried copy's.

**Second test:** "DRAG-3.38: a Done Card with no position, released in the empty Backlog list, sends the same status-only request and lands by the append fallback".
- **The Given:** D is Done with no position, and X is Active in Todo at 6, both read from the API. D is visible in the Done column, and the Backlog list is empty. All before the When.
- **The request is the same:** asserted by `expectOneMove(..., { status: 'backlog' })`.
- **D takes the append fallback:** asserted by position 7, one past the workflow's true last Free Backlog or Active item, X at 6. That is TC-7.24's value. Backlog status and no workphase are asserted too.
- **One zone, `h` tall, labeled "Move to Backlog":** asserted by one zone, the zone's text "Move to Backlog", and its height equal to the carried copy's.

Between them the two tests assert the whole Then.

##### DRAG-4.42, second Given: Proves the case
Together with the first Given's carrier, the two assert the whole Then.

**Second Given:** `tests/ui/drag-attach-placement.spec.ts`, "DRAG-4.42: a Card already in the Done list, picked up there, zooms into the Card under the cursor with no shuffle or side highlight, and attaches last among its Stubs".
- **The Given:** the Done list paints X, P1, P2 (newest completion first), and P2's Stubs paint S1, S2. Asserted before the pickup. X is picked up in the list, and the drag is asserted locked to `status:done`.
- **No card shuffles, and no side highlight, as the cursor moves over the list:** `paintedCardOrder` stays X, P1, P2, and `dropLineOn` is null. Read over P1, and again during the dwell over P2.
- **Resting over P2, which isn't the ghost's neighbor: nothing new during the dwell:** asserted by zoom candidate `descendants:P2` with phase `dwell`, no shuffle, no line and no cue.
- **Then a visible cue on P2:** asserted by phase `cue` and `zoomCue(itemRow(page, p2.id))` visible.
- **X enters P2's Descendants layer:** asserted by `awaitDragContext(descendants:P2)`.
- **A release at once, with no cursor move, commits the attach, last among P2's Stubs:** asserted by the body `{ parentId: P2, isAttached: true, anchorId: S2, side: 'after' }`. The saved row has `parentId` P2, attached, scope `attached-siblings`, and a position past S2's. P2's rows then paint S1, S2, X.
- The durations aren't asserted, as `.claude/guides/testing-strategy.md` ("What stays manual") requires of a drag test. The order is: a dwell with nothing new, then the cue, then the zoom.

**First Given's carrier, read and not re-dissected:** "DRAG-4.42, DRAG-4.38: B04 …", its immediate last-child variant. It asserts the same clauses for X popped in from Todo: no shuffle and no line over Newer and during the dwell, the cue on P, the zoom, and the attach after S2.

##### DRAG-4.43, third bullet: Proves that clause. The rest of the case is a test gap at the surface
`tests/ui/drag-attach-placement.spec.ts`, "DRAG-4.43: a cancel while the cue runs on P1 clears it, and nothing is left counting" and "DRAG-4.43: a pop-out of the Done column while the cue runs on P1 clears it, and nothing is left counting".
- **The Given:** X is locked in the Done list, which paints X, P1, P2, and the cue runs on P1 (phase `cue`, cue visible on P1). Asserted before the When in both.
- **A cancel: the cue disappears, and nothing is left counting:** for a whole hold (dwell + cue + 500 ms), sampled throughout, there is no cue and no drag machine. No write is sent, and X is unchanged.
  - Once the drag has ended, a timer left running with no visible effect can't be seen at the surface. That part is the pop machine's clock logic.
- **A pop-out: the cue disappears, and nothing is left counting:**
  - The cue is gone while X is still in the Done column.
  - After the pop-out, for a whole hold, there is no cue and no zoom phase, and the state stays `popped-out`.
  - No write is sent, and X is unchanged.

**Not yet asserted at the surface (test gap, for the QA Engineer):**
- First bullet: the cursor moves onto P2, the cue on P1 disappears at once, and a fresh dwell starts on P2.
- Second bullet: the cursor moves onto the gap between two cards, onto X's ghost, or into the list's empty body; the cue disappears, and nothing counts while it stays there.
- A cycle-forming Card under the cursor, held well past the full hold: no dwell, no cue, no zoom.
- A release before a zoom: `status: done` for X from another column, and nothing written for a card already in the list.

The pop-out test's in-frame read happens when the cursor leaves the column, which isn't one of the second bullet's named places, so it doesn't assert that bullet. The `popSession.test.ts` carriers are under Proposed mappings.

#### Corrections after a red run

**DRAG-4.42, second Given (accepted):** the Given's read of P2's rows went from `[p2.id, s1.id, s2.id]` to `[s1.id, s2.id]`, and the final poll from `[p2.id, s1.id, s2.id, x.id]` to `[s1.id, s2.id, x.id]`.
- The scope is P2's Card. `paintedItemIds` reads the `[data-item-id]` elements inside it, never the scope itself. The file's DRAG-4.36 and B04 reads use the same form.
- The after form still asserts the Given (P2's Stubs are S1 then S2) and "last among P2's Stubs". No clause is weakened.

#### Confirmations (before and after; no regression)

- **`client/src/components/HierarchyModal.test.tsx`, DRAG-7.36's `it.each`:** each done row now has `data-done` 'true', and each plain row no `data-done`. The same rows as before, read from the hook. No regression.
- **`client/src/components/KanbanCard.test.tsx`, "ATT-1.24: draws a Stub whose effective status is Done as done…":** S1 and S1a have `data-done` 'true'; S2 and K2 have no `data-done`; K2's className still equals S2's. No regression.
- **"DRAG-7.36: an overflow row draws no done look…":** S1 has `data-done` 'true'; the overflow row has no `data-done` and holds no `[data-done]` element. No regression.
- **"DRAG-3.44: draws the carried copy in its Stub form…":** `data-done` is 'true' for S1 as a stub, and null for S2 as a stub and for S1 as a short-card. No regression.

#### Held-off case: ATT-1.25

**Case gap, for the Test Planner** (with a rule question noted). The When, "a write that isn't a drag, such as its Sheet's", names a status write the board doesn't have. Wiki item-sheet's Open questions leave whether the Sheet shows or sets an item's status unsettled. A drag's status write is previewed from the release (wiki item-attachment §12, ATT-1.27), so it can't show "once its answer lands". No surface test can pin the case as written.

**Internal coverage: part of the Then.** `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.25: a parent's status write shows on its Stubs when its answer lands, with no reload".
- **It asserts:**
  - After P's done answer is folded in, the board's reader gives C, C1 and S as done.
  - After P's active answer, C and C1 read active and S reads done.
  - No reload, since a pure fold calls no load.
- **It doesn't assert:**
  - That P is in the Done column once its answer lands. An internal test could read the list selectors after the fold.
  - The Given before the write: C and C1 plain, S done. An internal test could read these on `start`.
  - The rows as drawn. It reads `effectiveStatusReader`, not the rendered rows. The link from reader to row is the ATT-1.24 KanbanCard test, which has no approved mapping.
- The clause that neither write changes C, C1 or S on the server is ATT-1.21's, and a client test can't reach it.

#### Cost verdicts

- **DRAG-4.43, pop-out variant (6.6 s; signals: over 4 s, and a race against the pop-out clock): Simplify.**
  - The in-frame poll (`expect.poll(frame, { intervals: [16] })` for `{ context: doneKey, cues: 0 }`, and the zoom-phase check after it) races `popDelayMs` (650 ms). On a slow run, the pop-out can fire first and the poll never matches.
  - It buys "the cue is gone while X is still in the column", which isn't the third bullet's clause. The checks after the pop-out (no cue, no zoom phase, still `popped-out` over a whole hold) prove that bullet whole.
  - Simpler form: drop the frame poll and the check after it, or raise `popDelayMs` well past a slow sample. No clause would be left unproved.
- **DRAG-4.43, cancel variant (5.4 s; signal: over 4 s): Keep.**
  - The dwell buys the Given (the cue running), and the whole-hold window buys "nothing left counting".
  - A failure means the board's cancel path left a hold running, which is wiring the pop machine's tests don't reach.
  - A shorter cue would shorten the window, but the cue could then finish before the cancel.
- **DRAG-4.42, second Given (4.9 s; signal: over 4 s): Keep.**
  - Two clocks in a row, the dwell (650 ms) and the cue (1600 ms), and each buys a clause: nothing new during the dwell, the cue visible on P2, the zoom.
  - The path differs from the first Given's (picked up locked in the Done list, not popped in), so a failure says something the B04 loop's wouldn't.
  - A shorter cue would race the visibility check.
- ATT-1.24 (1.5 s), DRAG-7.36 (1.5 s, 0.7 s) and DRAG-3.38 (2.2 s): no signal.

#### Proposed mappings

- **None for ATT-1.24, DRAG-7.36 or DRAG-4.42.** Their surface tests cover the whole case, so their Vitest carriers aren't proposed (`docs/test-plans/README.md`, "Which tests count").
- **DRAG-4.43's `popSession.test.ts` carriers, for the QA Engineer:** these are "moving onto another Card mid-cue starts a fresh dwell on it", "over %s the cursor is over no Card: the cue goes, and nothing counts toward a zoom in", "a Card with no registered region, an invalid target, never starts the dwell" and "leaving the list mid-cue clears the cue, and only the pop-out clock runs".
  - The brief says they have no approved mapping. But the catalog README approves one category outright: a drag clock's logic, tested in the pop state machine with the threshold passed as a parameter.
  - If they're in that category, they may already count for the first bullet, the second bullet and the invalid-target clause. A dissection would settle it, and this pass wasn't briefed for one.
  - The release before a zoom isn't clock logic. It needs the planned surface tests, or Nathan's approval of an internal test.

#### Deferred

None.

**Disposition (QA Engineer):**
- **ATT-1.24's "can't tell":** taken. `doneLook` now also asserts that each row is visible, so a collapsed list fails the read.
- **DRAG-4.43's first and second bullets and its invalid-target clause:** already settled. Phase 5's pass (Review log, `popSession.test.ts`, DRAG-4.43) found those tests prove them and called them "approved outright", the clock-logic category. My brief was wrong to say they had no approved mapping. The release clause stays a gap, waiting on Nathan's ruling on the weighing.
- **The pop-out test's cost verdict, Simplify:** to Nathan, in Results and Triage. The test stays as written until he rules.
- **ATT-1.25's case gap:** added to its Triage item, for Nathan to route.

### Test Reviewer, Phase 7d, second batch, on tree `fade045a2d36725449703dd0270d2b77c0ff2a06`

Test Reviewer pass: Epic 4 Story 2, Phase 7d, second batch. Tree fade045a2d36725449703dd0270d2b77c0ff2a06.

All nine items prove the clauses they were brought for. I found no test gap, case gap or rule gap, and no regression. The only clauses left unasserted are the ones the user deferred, listed under Deferred.

The brief gave reasons for two changes: item 9's change was tied to my first-pass Simplify verdict, and the correction explained that a Card's title isn't a button. I judged both changes from the before-and-after and the Then alone.

#### Dissections

**DRAG-1.39**

- **Proves the case.** Clause: "B and D each start at Column layer, and the context is the list's own box." Test: `tests/ui/drag-locked-contexts.spec.ts`, "DRAG-1.39: B picked up in the Backlog list and D in the Done list each start at Column layer, in their own list".
  - The Given is asserted before the pickup: B Free and `backlog`, D Free and `done`, and each list reads its own card.
  - For each card, the test asserts `data-drag-context` = `statusRegionKey('backlog')` or `statusRegionKey('done')`, with `data-drag-state` `locked`. That is Column layer in the card's own list, not Descendants and not Board.
  - "As a merged column's is" (the list's bound) is not measured here. That is DRAG-1.38's to show, and DRAG-1.38's tests show it.
- **Proves the case.** Clause: "a Stub S of a Done Card starts at the Card's Descendants layer, and popping out lands at Column layer in the Done list, as a Free Card, not at Board." Test: `tests/ui/drag-5-stub-detach.spec.ts`, "DRAG-1.39, DRAG-5.22: B24 detaching in the Done column…".
  - The Given is asserted: X is an Attached Stub of Done Card P.
  - The test asserts the pickup context `descendantsRegionKey(p.id)`, then context `statusRegionKey('done')` after the pop.
  - It asserts the overlay form `short-card` and painted order X, Q, P in the Done region, which shows X as a Free Card.
  - "Not at Board" holds: `popInDelayMs` is `NO_POP` (never), so a pass through Board could never get back to the Done context.
- DRAG-1.39 is proved in full apart from the deferred clause (X zoomed into B's Descendants, then popped out).

**DRAG-1.38**

- **Proves the case.** Clause: "a short Backlog list, X locked, cursor resting in the empty body well past `popDelayMs`: X doesn't pop out, the carried card follows down and is held back only sideways, and the bound is the outer body, not the list box." Test: `tests/ui/drag-locked-contexts.spec.ts`, "DRAG-1.38: X locked in a short Backlog list rests in its empty body…".
  - The Given (list reads X, B1, B2) is asserted before the drag.
  - `emptyBodyPoint` asserts the rest point lies more than 120 px below the content-sized list box (`dragRegion`), inside the column's box.
  - `expectFollowing` measures the overlay's painted box against the cursor's change on both axes.
  - `observeTargetAbsence` checks `locked` and the backlog context over 3 × `popDelayMs`, which is read from the tuning, not pinned.
  - At the column's right edge, `expectWithin(..., 'x')` shows the sideways hold.
- **Proves the case.** Clause: "a release in the Backlog list's empty body commits the ghost's named neighbor's placement." Same test.
  - It asserts painted order B1, B2, X and the drop line on B2 `after`.
  - It asserts one move with `anchorId: B2, side: after`, the saved `status: backlog` with no workphase, and the rendered order.
- **Proves the case.** Clause: "the Done column, with X popped in from a workphase column: the same holds (no pop, follows down, sideways hold, outer-body bound)." Test: `tests/ui/drag-locked-contexts.spec.ts`, "DRAG-1.38: X popped into a short Done list from Todo rests in its empty body…".
  - The Given is asserted: X Active in Todo, and the Done list reads D1.
  - X pops out to the gap, then pops in at the Done region, with the context awaited and order X, D1.
  - The same `restInEmptyBody` checks follow.
- **Proves the case.** Clause: "a release in the Done list's empty body commits `status: done` for an item from another column." Same test.
  - It asserts exactly one move `{ status: 'done' }`.
  - It asserts the saved `status: done` with no workphase and no position, `completedAt` at or after D1's, and order X, D1.
- **Proves the case.** Clause: "the cursor leaves the outer body into the gap between columns for `popDelayMs`, so X pops out", Backlog list. Test: `tests/ui/drag-backlog-list.spec.ts`, "DRAG-1.38, DRAG-3.37: B1, popped out of the Backlog list…".
  - B1 is locked in `statusRegionKey('backlog')` in a short list (B1, B2, asserted by `expectBacklogBoardGiven`).
  - The cursor goes to the Backlog|Todo gap, and `awaitPoppedOut` follows.
- **Proves the case.** The same pop-out clause, Done list. Test: `tests/ui/drag-attach-placement.spec.ts`, "DRAG-1.38, DRAG-4.43: a pop-out of the Done column while the cue runs on P1…".
  - X, a card already in the Done list (X, P1, P2), is locked in `statusRegionKey('done')`.
  - The cursor goes to the Shipped|Done gap, and `awaitPoppedOut` follows.
  - This clause doesn't depend on the in-frame poll the change removed.
- DRAG-1.38 is proved in full apart from the deferred clauses (a Backlog column holding only X; a Done card already in the list resting in, and released in, the empty body).

**DRAG-4.43**

- **Proves the case.** Clause: "a release at any point before a zoom commits the Done list's own within-action: `status: done` for X from another column", at the dwell. Test: `tests/ui/drag-attach-placement.spec.ts`, "DRAG-4.43: X popped into the Done list from Todo, released at the dwell on P1 before a zoom, writes status done and attaches nothing".
  - The Given is asserted: X Active in Todo, and the Done list painted P1, P2.
  - X is locked in the Done context after popping in.
  - Before the release, `data-drag-zoom-candidate` is P1's Descendants and `data-drag-zoom-phase` is `dwell`. `cardZoomDwellMs` is 4000, so the release can't race the dwell's end.
  - It asserts exactly one move `{ status: 'done' }`.
  - It asserts the saved `parentId: null`, `status: done`, no workphase and no position.
  - It asserts painted order X, P1, P2, and that P1 has no Stub rows.
- What DRAG-4.43 leaves unasserted at the surface is all deferred or held by `popSession.test.ts` (below).

**TC-7.25**

- **Proves the case.** Clauses: "X placed first: `status: backlog` with `{anchorId: B1, side: before}`, Backlog with no workphase, at 1.5" and "placed last: `{anchorId: B2, side: after}`, at 3.5." Test: `tests/ui/drag-backlog-list.spec.ts`, "TC-7.25: X released on the Backlog list's top|bottom band…" (two tests).
  - The Given is asserted before the drag: each of Z, B1, A, B2, Y and X with its status and position, and the Backlog list reading B1, B2.
  - X pops out to Board and settles on the band, confirmed by `data-drag-band`.
  - It asserts exactly one move `{ status: 'backlog', anchorId, side }`.
  - It asserts the saved `status: backlog`, `workphaseId: null` and `position` 1.5 or 3.5. These are the Then's own values, and they show "between Z and B1, not ahead of Z" and "between B2 and Y".
  - It also asserts the rendered order.
- The empty-list sentence is TC-7.24's, by reference.

**DRAG-5.19 (the Backlog-band sentence only)**

- **Proves the case.** Clause: "released in one of the Backlog column's bands, the commit is a detach naming `status: backlog` and no workphase, with the band's anchor and side, or no anchor for the middle band." Test: `tests/ui/drag-stub-column-drops.spec.ts`, "DRAG-5.19: a Stub released in a Backlog list's top|middle|bottom band…" (three tests).
  - The Given is asserted: X Attached to P with its own status `backlog`, and the Backlog list reading B1, B2.
  - The route is shown: the Descendants context, then the origin column (`popOutToColumn`), then `awaitPoppedOut` with a null context.
  - Before the release, `data-drag-band` is asserted for the band, and no write has been made.
  - `expectOneMove` matches the body exactly: `{ isAttached: false, status: 'backlog' }` plus B1/`before` for top or B2/`after` for bottom, and no anchor for middle. "No workphase" holds because the exact match leaves no `workphaseId` key, and the saved `workphaseId` is null.
  - It asserts the saved `parentId: p.id`, `isAttached: 0`, `status: backlog`.

**ATT-1.27**

- **Proves the case.** Clause: "P released on the Done column: from the release, while P is pending, S1 and S2 are drawn as done, and they stay done when the answer lands." Test: `tests/ui/stub-done-look.spec.ts`, "ATT-1.27: P released on the Done column draws its Stubs S1 and S2 as done…".
  - The Given is asserted before the drag: P Active in Todo, S1 `active`, S2 `backlog`, both drawn plain.
  - P is released at Board layer on the Done region, with its answer held (`releaseHeld`). While P's row is `data-pending`, `doneLook` reads S1 and S2 as done and P is in the Done column.
  - After the answer and the pending mark clear, it reads both as done again, and the saved `status: done` is asserted.
  - `holdNextWrite` lets the write reach the server and holds only the answer. So the pending read can only come from the client's preview, which is the clause.
- **Proves the case.** Clause: "E, in the Done column, released in a workphase column's middle band: from the release W is drawn plain, and stays plain when the answer lands." Test: `tests/ui/stub-done-look.spec.ts`, "ATT-1.27: E released from the Done column in a workphase column's middle band draws its Stub W plain…".
  - The Given is asserted: E done, W `active` and drawn as done. W starting done makes the plain read a real change.
  - E pops out to Board, and `data-drag-band` is `middle` over In Progress, which holds A and C.
  - While pending: E is in In Progress, and W is plain.
  - After the answer: W is plain, and the saved `status: active` in In Progress is asserted.
- `doneLook` reads the app's `data-done` attribute, and its header says so. The look itself is open in the wiki, so reading the attribute is right.
- ATT-1.27 is proved apart from the deferred V Given.

#### Corrections after a red run

- **Accepted.** ATT-1.27, both tests in `tests/ui/stub-done-look.spec.ts`. The pickup now presses `itemRow(page, id).getByText('P' | 'E', { exact: true })` instead of `itemRowButton(...)`.
  - It changes only where the press lands. The Then doesn't say how the Card is picked up.
  - No assertion, tolerance or expected value changed, and every clause above still holds.
  - The exact text can't match a Stub row (S1, S2 or W).

#### Confirmations

- **No regression.** DRAG-4.43, third bullet ("when X pops out of the column, or the drag is cancelled, the cue disappears, and nothing is left counting"), pop-out half. Test: `tests/ui/drag-attach-placement.spec.ts`, "DRAG-1.38, DRAG-4.43: a pop-out of the Done column while the cue runs on P1…".
  - Before the pop, `data-drag-zoom-phase` `cue` and a visible cue on P1 are still asserted.
  - After `awaitPoppedOut`, `observeTargetAbsence` checks, over one whole hold plus 500 ms (dwell + cue length + 500, read from the tuning): no cue anywhere, no `data-drag-zoom-phase`, and `popped-out`. That asserts both "the cue disappears" and "nothing is left counting" after the pop.
  - The removed in-frame poll (Done context with cues 0) showed the cue gone while X was still in the column, before the pop. That is the second bullet's "cursor leaves every Card" clause, not the third's. The brief says the second bullet is carried by `client/src/components/workflow/popSession.test.ts`. The removed `not.toHaveAttribute('data-drag-zoom-phase')` duplicated the absence loop's own check.
  - The cancel half is unchanged.

#### Cost verdicts

- **Keep.** `tests/ui/drag-locked-contexts.spec.ts`, DRAG-1.39 (1.8 s). It shows no signal.
- **Keep.** `tests/ui/drag-locked-contexts.spec.ts`, DRAG-1.38 Backlog (3.5 s). The 3 × `popDelayMs` window buys "rests well past `popDelayMs`".
- **Keep.** `tests/ui/drag-locked-contexts.spec.ts`, DRAG-1.38 Done (4.3 s). This is at the signal, with a pop-out, a pop-in and the rest window in a row. Each buys a clause:
  - the pop-out and pop-in buy "popped into it from a workphase column";
  - the 900 ms window buys "well past `popDelayMs`".
  - The clocks are already short (300 and 250 ms). No cheaper layer shows a painted follow and clamp.
- **Keep.** `tests/ui/drag-attach-placement.spec.ts`, DRAG-4.43 dwell release (2.6 s). It shows no signal. The long dwell makes the release race-free.
- **Keep.** `tests/ui/drag-attach-placement.spec.ts`, DRAG-1.38 + DRAG-4.43 pop-out (6.5 s). It is over the signal.
  - The cost is the dwell and cue needed to reach "the cue runs on P1" (650 ms), the pop-out (650 ms), and the absence window of one whole hold (about 2.75 s). That window is what "nothing is left counting" needs: a leftover clock shows only when it would have fired.
  - It is the cancel twin's structure (Keep) plus one pop.
  - The first Simplify form is applied. A shorter seeded `cardPopInDelayMs` would shorten the window by the same amount, if Nathan wants the time back, but nothing in the Then needs that change.
- **Keep.** `tests/ui/drag-backlog-list.spec.ts`, TC-7.25 top and bottom (2.3 s each). They show no signal.
- **Keep.** `tests/ui/drag-stub-column-drops.spec.ts`, DRAG-5.19 Backlog top, middle and bottom (4.0, 4.5 and 4.0 s). They are at the signal, with two pop-outs in a row.
  - Both pops are the Then's own route (pop out to C1, then to Board).
  - Each variant buys a distinct band meaning (B1/`before`, no anchor, B2/`after`).
  - The gesture differs per band, so "one gesture, matrix inside" doesn't fit.
- **Keep.** `tests/ui/stub-done-look.spec.ts`, ATT-1.27 P and E (2.3 s and 1.9 s). They show no signal.
- **Keep.** `tests/ui/drag-5-stub-detach.spec.ts`, DRAG-1.39 + DRAG-5.22 (3.4 s). It shows no signal.
- **Keep.** `tests/ui/drag-backlog-list.spec.ts`, DRAG-1.38 + DRAG-3.37 (2.1 s). It shows no signal.

#### Proposed mappings

None. Every test in scope already carries the ID it covers.

#### Deferred

These clauses are deferred by the user to a hardening story. They are listed as left unasserted, not as gaps to act on now:

- **DRAG-1.39:** X zoomed into B's Descendants from the Backlog list, then popped out, landing in the Backlog list. No test asserts it.
- **DRAG-1.38:**
  - the Backlog column holding only X (the carried card follows up and down; set-down writes nothing);
  - the Done column with X a card already in it, resting in the empty body and released there (writes nothing).
- **DRAG-4.43:**
  - the release before a zoom at the dwell, for a card already in the Done list;
  - the release at the cue, for both an item from another column and a card already in the list.
  - The first and second bullets and the invalid-target clause rest on `client/src/components/workflow/popSession.test.ts`, in the clock-logic category approved in Phase 5's pass.
- **ATT-1.27:** the V Given (a Stub released under Done Card D, drawn as done from the release and after the answer).

**Disposition (QA Engineer):** nothing to act on. Every item proved, the correction accepted, the pop-out change confirmed with no regression, and every cost verdict Keep. The pop-out test's note, that a shorter seeded `cardPopInDelayMs` would trim its absence window, goes to Results as an option, with no change made.

### Code Reviewer, Phase 7d, the test changes, on tree `fade045a2d36725449703dd0270d2b77c0ff2a06` against HEAD `fc36f7d7`

Review of working tree fade045a2d36725449703dd0270d2b77c0ff2a06 against HEAD fc36f7d7, test code only. The brief carried no reasons.

I had no git access, so I judged each new or changed test from its full text. I read all of them, plus `doneLook` and the other helpers you listed, `StubRows.tsx::StubBody`, the matching test-plan cases, and wiki item-attachment §12. Case IDs all exist in the catalog. The titles of the new and changed tests match their assertions. The `data-done` and `data-pending` attributes the tests read exist in the app. Nothing left in the repo's code or tests names `line-through` as the look.

**Fix**

1. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-locked-contexts.spec.ts:459-463` (DRAG-1.38 Backlog test). Rule: code-readability.md, "An inline object argument that makes Prettier spread a call one argument per line".
   - What the diff does: `expectOneMove(` is spread one argument per line because of the inline `expect.objectContaining({ anchorId: rows.B2.id, side: 'after' })`.
   - Fix: name the object or the matcher in a `const` above the call, which brings the call onto one line. The title is not the part being spread, so the exception doesn't apply.

2. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-locked-contexts.spec.ts:413-418` (`restInEmptyBody`). Rule: code-readability.md, "An inline object type that repeats gets a name".
   - What the diff does: the `from` parameter is typed inline as `{ x: number; y: number }`.
   - Fix: import and use `type Point` from `../helpers/dragGesture`. The name `'Backlog' | 'Done'` is also written out in both `emptyBodyPoint` and `restInEmptyBody`. Naming it once would fix that too.

3. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts:292-293 and 318` (the DRAG-4.43 cancel and pop-out tests). Rule: comment-truth.md (a comment says nothing the code doesn't bear out).
   - Line 318: "Past a whole hold from the moment the cue went" reads as the moment the cue ended. The code measures from when the cue appeared (after the `zoomCue ... toBeVisible()` assertion). Write "from the moment the cue appeared".
   - Lines 292-293: "no hold is left to zoom X in, however long the cursor then rests" is wrong for the cancel branch, because the drag has ended and no cursor rests. Reword it to "however long the window is observed".

**Consider**

4. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-stub-column-drops.spec.ts:140-147`. Rule: tests/AGENTS.md ("Never hand-roll ... a gesture that a helper already does") and the code-readability duplication audit.
   - The new loop copies the top/middle/bottom band-settling block from lines 50-57 of the same file. The middle-band branch (`stableCenter`, then `bandDivider` top and bottom, then the midpoint) has no shared helper, and `drag-5-stub-detach.spec.ts:541-545` has a third copy. A `settleOnMiddleBand`, or a `settleOnBandOf(page, region, band)` that covers all three bands, in `helpers/boardDragScenario.ts` beside `settleOnBand` would replace the copies.

5. `c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts:73-87` (`releaseHeld`).
   - It repeats the hold, release, `held.arrived()`, `data-pending` check and let-through sequence in `drag-backlog-list.spec.ts::releaseWhilePending` (lines 95-108). `drag-8-carried-branch.spec.ts` and `drag-layer-transitions.spec.ts` have more copies. One shared helper taking a "while pending" callback would cover all of them.
   - Smaller: the `own` status reader is written the same way in `stub-done-look.spec.ts:48` and `drag-7-hierarchy-modal.spec.ts:180`.

No other findings. The client tests' `data-done` assertions, the `doneLook` header and the `seedDoneList` and `DONE_LIST_ZOOM` comments are true to their code. The TC-7.25 and DRAG-3.38 comments and numbers check out against the seeds.

Tree reviewed: fade045a2d36725449703dd0270d2b77c0ff2a06

**Disposition (QA Engineer):**
- **1 and 2:** taken. The matcher is `const afterB2`, and `restInEmptyBody` takes `from: Point` and `name: StatusListName`, a type named once for both helpers.
- **3:** taken, reworded. The loop's comment now says no hold shows "over a whole hold afterward". On line 318 the window starts after the cancel or the pop-out, when the cue goes, not when it appeared: `observeTargetAbsence` runs after `cancel` or `awaitPoppedOut`. So the comment now reads "A whole hold, observed from when the cue goes", which removes the ambiguity the reviewer read.
- **4 and 5:** not taken in this phase. Each shared helper would change the setup of tests outside 7d's scope (`drag-5-stub-detach.spec.ts`'s B18, `drag-backlog-list.spec.ts`, `drag-8-carried-branch.spec.ts`, `drag-layer-transitions.spec.ts`), and those would need their own confirming pass. For Nathan, in Results: route them to Drag Automation Hardening as a cleanup, or leave them as they are.

### `/code-review` (medium), `tests/helpers/boardDragSurface.ts`, on tree `fade045a2d36725449703dd0270d2b77c0ff2a06`

Its findings, word for word:

1. **important**, line 210. "doneLook reads each row's done look once and doesn't retry, so a look that is still updating can be read in its old state and the test fails at random. The read is `.count()` on `[data-done]`; the caller then runs a plain `toEqual` on the record it gets back, so neither step waits. The two-step pattern was already used for the overflow row (`expect(...).toHaveCount(0)` at drag-7:198); this helper drops the waiting half. Fix: wait on each row's state with `expect(itemRow(scope,id).locator('[data-done]')).toHaveCount(expected ? 1 : 0)`, or wrap the whole read in `expect.poll(() => doneLook(...)).toEqual(...)` / `toPass` at the call sites." Failure scenario: "stub-done-look.spec.ts ATT-1.27 calls doneLook inside releaseHeld's whilePending, right after `data-pending='true'` appears, and again right after `answered` resolves and data-pending clears. If React hasn't yet re-rendered S1/S2 (or W) with the previewed or committed effective status when `.count()` runs, the record reads {S1:false,S2:false} and the strict `toEqual({S1:true,S2:true})` fails, though the app is correct a few ms later. The same race applies after `openBoard` in drag-7, where the look depends on the item query landing."
2. **nit**, line 210. "doneLook calls a row done if any element under it carries `data-done`, not just the row's own title. The selector is `itemRow(scope, id).locator('[data-done]')`, which searches all of the row's descendants. That is only correct while the rows stay flat, which the comment assumes but nothing checks. Fix: scope the read to the row's own title (e.g. `itemRow(scope,id).getByText(title, { exact: true })` then check `data-done`), or check that the row contains no other `[data-item-id]`." Failure scenario: "Pass a Card (for example `{id: p.id, title: 'P'}`) or any row that holds nested item rows, such as a future indented modal tree or a Card used as a row. A done Stub inside it makes the parent read `true`, so a test claiming the parent is drawn done passes even though the parent's own title has no `data-done`."
3. **nit**, line 206. "doneLook keys its result by title, so two rows with the same title merge and only the last read survives. Nothing warns when that happens. `look[title] = ...` overwrites without checking. Fix: key by id, or assert that titles are unique before the loop." Failure scenario: "doneLook(card, [{id:a,title:'X'},{id:b,title:'X'}]) where a is done and b isn't returns {X:false}. `toEqual({X:false})` passes even though row a's done look was never checked."
4. **nit**, line 205. "This file describes itself as 'Shared fixtures and screen observations for board drags', but doneLook is a static look check that a drag-free spec also uses. stub-done-look.spec.ts's first test only opens a board and reads looks, yet imports from the drag helper. This makes the next writer less likely to find the helper when searching `helpers/` (tests/AGENTS.md: 'Search helpers/ and pages/ first'). Fix: consider moving it next to `itemRow` in boardLocators.ts, or widen this file's header comment to cover it." Failure scenario: "Not a runtime failure. A later spec that needs the done look outside drag tests won't look in boardDragSurface.ts, may hand-roll its own `[data-done]` read, and that copy can drift from this one, which tests/AGENTS.md's 'Never hand-roll ... a read that a helper already does' forbids."

**Disposition (QA Engineer):** all four taken, in one change. `doneLook` became `expectDoneLook(scope, rows, expected)`, a waiting assertion:
- each row's `[data-done]` count is awaited at 1 or 0 (1);
- each row is checked to hold no other `[data-item-id]` (2);
- `expected` holds one entry per row by title, and the titles must match it one for one, so a duplicate title fails (3).

The file's header now covers the board reads its helpers share (4). Each call site changed from `expect(await doneLook(S, R)).toEqual(E)` to `await expectDoneLook(S, R, E)`, with the same values. ATT-1.24, both ATT-1.27 tests and both DRAG-7.36 tests pass (`tests/output/qa-s2p7d-new7.json`), and the Test Reviewer confirms them below.

### Test Reviewer, Phase 7d, confirming the `expectDoneLook` change, on tree `8d4cefdc1693b63c03763933e676939d14bc961f`

Test Reviewer, confirming pass. Epic 4 Story 2, Phase 7d. Tree 8d4cefdc1693b63c03763933e676939d14bc961f (uncommitted working tree).

Read in this order: the Thens of ATT-1.24, ATT-1.27 and DRAG-7.36; the new `expectDoneLook` in `c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragSurface.ts` (lines 202-225) beside the old `doneLook` text in the brief; then the call sites. I had no diff tool. So I judged the call sites by their current S, R and E against each Then, not line by line against the old text. For `drag-attach-placement.spec.ts` and `drag-locked-contexts.spec.ts` I read only the current text (see the last section).

**The helper, before and after.** The new helper is at least as strong as the old read at every point, and stronger at three:
- **Same as before:** it checks the row is in the scope exactly once and visible, and it reads the `data-done` attribute, not classes.
- **Stronger, exact count:** a done row must hold exactly one `[data-done]`, and a plain row none. Before, a done row passed with any count above zero.
- **Stronger, flat rows:** it now asserts each row holds no other item's row (`[data-item-id]` count 0). The old helper only assumed rows were flat, in its comment. A nested descendant's `data-done` could have made the old read report a row as done. Now it can't.
- **Equivalent, the title check:** the up-front check that `expected` has one entry per row title does what the old `toEqual` on the whole record did. It also catches a duplicate title, which the old record would have merged.
- **Waiting:** each look is now a retrying `toHaveCount`, not a one-shot read. That doesn't weaken any check. Every read still follows the row's visibility check, as before. Inside `releaseHeld`'s while-pending callback, the answer is held until the callback returns, so a retry that settles still settles while the item is pending. That is the window the ATT-1.27 Then names ("from the release, while P is still pending").

**ATT-1.24, proves the case.** `tests/ui/stub-done-look.spec.ts`, "ATT-1.24: Stubs whose effective status is Done are drawn as done, and Backlog and Active ones are drawn alike, plain":
- Line 68 asserts S1 and S1a done and S2 plain.
- Line 69 asserts K1 and K2 both plain. That is the "drawn alike" clause.
- Line 70 asserts D1 and D2 done.

These are the same scopes and expectations as the old pass. No regression.

**ATT-1.27 (P Given), proves the case.** `tests/ui/stub-done-look.spec.ts`, "ATT-1.27: P released on the Done column draws its Stubs S1 and S2 as done from the release, while P is pending, and after its answer lands":
- Line 106: the Given, S1 and S2 plain.
- Line 115, inside `releaseHeld`'s while-pending callback, after the `data-pending` mark is checked and with the answer held: S1 and S2 done from the release, while pending.
- Line 117: still done after the answer lands and the mark clears.

No regression.

**ATT-1.27 (E Given), proves the case.** `tests/ui/stub-done-look.spec.ts`, "ATT-1.27: E released from the Done column in a workphase column's middle band draws its Stub W plain from the release, while E is pending, and after its answer lands":
- Line 140: the Given, W done.
- Line 149, inside the while-pending callback: W plain from the release, while pending.
- Line 151: W stays plain after the answer.

This test's pending read is the one where waiting matters most: W starts done and must turn plain. The answer is held for the whole wait, so the assertion can only pass on a look drawn while E is pending. No regression.

The V/D Given of this case was not in this brief's scope.

**DRAG-7.36, proves the case, both loop variants.** `tests/ui/drag-7-hierarchy-modal.spec.ts`, "DRAG-7.36: with P Active, R's branch is drawn as done, and the overflow row draws no done look" and "DRAG-7.36: with P in the Done column, every row of the section and the modal is drawn as done, and the overflow row draws no done look":
- **Section, line 202:** R done, and A, Q, T and B done only when P is Done.
- **Modal, lines 210-219:** R, R1, R1a and R2 done, and A, Q, T and B done only when P is Done.
- **Overflow row, lines 203-205:** checked by its own assertions as before (no `data-done` on it, and none inside it).

The new flat-row check passes in the modal, so each modal row's done look is its own title's, not a nested descendant's. No regression.

**The other two files, no assertion change seen.** I couldn't compare these against their before.
- **DRAG-4.43 cancel/pop-out loop** (`tests/ui/drag-attach-placement.spec.ts`, lines 292-340): the current assertions are those the earlier pass dissected. The cue is seen. Through a whole hold: no zoom cue, and either no drag machine (cancel) or no zoom phase while still popped-out (pop-out). After: no settled writes, and X unchanged on the server. Nothing in the current text conflicts with "comment-only".
- **DRAG-1.38 Backlog test** (`tests/ui/drag-locked-contexts.spec.ts`, lines 432-462): `const afterB2 = expect.objectContaining({ anchorId: rows.B2.id, side: 'after' })` feeds `expectOneMove`. That is the matcher the brief describes, and it matches the ghost's named neighbor, which line 454's drop-line read pins as B2/after.
- **`restInEmptyBody`** (lines 413-430): only its parameter types changed. Its body still asserts the drag stays locked in the list's context past three pop-out delays, the carried card follows the cursor, and the card is held inside the column sideways.

**Regressions:** none.

The brief described the change without arguing for any verdict, so it was in form.

**Disposition (QA Engineer):** nothing to act on.

### Code Reviewer, Phase 7e, the corpus names, on tree `57b1594c965c6ce72b3edfccd9ce263d1c210c20` against HEAD `7141d1d3`

One Fix and two Consider items, all described below. I had no shell and the brief gave no diff path. I reviewed the three files as they stand (`compatibilityCases.ts`, `apiCompatibility.test.ts` and the `.snap` keys), not the diff text.

**Fix**

1. `c:\Users\natha\Dev\KanbanApp\tools\api-contracts\fieldDrills.ts:141-150 and 154` still depends on one of the old names.
   - The drill selects its corpus example with `test('tests/contracts/apiCompatibility.test.ts', ['-t', 'ATT-9.11'])`, once at line 145 for the baseline and once at line 154 after the schema edit.
   - No title or snapshot key carries `ATT-9.11` any more. A search of `server/tests/contracts` for case IDs finds nothing.
   - So `npm run contracts:drill` now matches no test. The baseline check at 146 (status 0 and "N passed") fails loudly and the drill aborts with "Nullability drill baseline is not clean: ATT-9.11 must pass…".
   - `npm run check` doesn't run the drill, which is why it still passes.
   - The renamed entry is `item explicit null workphase clears it` (`compatibilityCases.ts:115`, `.snap:1021`), and that string appears in no other test under `server/tests`.
   - Fix: change both `-t` arguments to that name. `run` uses `spawnSync` with no shell, so the spaces are safe.
   - Also reword the comment at lines 141-142, "The example is chosen by its case ID in the title", and the failure message at line 147, which names ATT-9.11. Both now describe the old name. Say that the example is chosen by its corpus entry name instead.
   - Rule: `.claude/guides/comment-truth.md`, "Review: a comment … the diff … left stale". It is also a plain behavior break, which was the brief's "depends on the old names" question.

**Consider**

2. `c:\Users\natha\Dev\KanbanApp\server\tests\contracts\apiCompatibility.test.ts:11`: the reworded marker reason is true and the marker itself is unchanged.
   - The marker follows `.claude/guides/code-comments.md` under Directive comments. The `check-docs-ignore-next-line test-title` directive is intact and sits directly above the `it(` line. The reason is on the same line after ` -- `, and the first clause is the reason it is needed.
   - The added clause "; the corpus carries no case IDs" is true today: no entry in `compatibilityCases.ts` has an ID.
   - It says what is absent, not why the marker is needed. It goes false the moment someone adds an ID. The 13 sibling markers in the other `api*.test.ts` files and in `mcpStdio.test.ts` stop at "…which keys its snapshot".
   - I'd drop the clause, so this marker matches its siblings. Keep it only if you want it.

3. `c:\Users\natha\Dev\KanbanApp\server\tests\contracts\compatibilityCases.ts:203 and 288`: two names read oddly now.
   - `item a missing body is a 400` and `project a missing body is a 400` read clumsily without their prefix. They are fine as descriptions, and they are unique.
   - If you touch them, `item missing body is refused` and `project missing body is refused` would match the neighbors.
   - This is optional, and renaming changes snapshot keys again.

**Checked, no findings**
- **Uniqueness:** the `.snap` has 91 distinct keys. Within `compatibilityCases.ts` I found no duplicate names, and every remaining name still describes its case.
- **Other uses of the corpus:** `apiContracts.test.ts:37` and `contractCorpora.ts:5,39` import `compatibilityCases` but don't depend on any entry name. `brunoRequests.test.ts`, `mcpStdio.test.ts` and the other `*Cases.ts` files only import types or mention the file in a header. No file under `bruno/` or `docs/test-plans` names a corpus entry.
- **Headers:** `projectWriteCases.ts` and `workflowCases.ts` say "These cases carry no test-plan IDs". That is consistent with the change.
- **`.claude/guides/testing-strategy.md`, the server-contracts row:** it still says "a case ID in a corpus is a supplementary claim". That rule is already parked in `testing-process-revisit.md`, so I raised nothing.
- **Other files in the diff:** nothing else in the three files breaks a Review: line.

Tree reviewed: 57b1594c965c6ce72b3edfccd9ce263d1c210c20.

**Disposition (QA Engineer):**
- **1:** taken. `tools/api-contracts/fieldDrills.ts` isn't a QA Engineer file, but the break is 7e's own and the fix only follows the rename: a `nullWorkphaseExample` constant holds the entry's name, both `-t` arguments use it, and the comment and failure message say the example is chosen by its corpus entry's name. `npm run contracts:drill` passes (`tests/output/qa-s2p7e-drill1.log`): the baseline matched and passed, and the nullability edit was caught.
- **2:** taken. The clause is dropped; the marker matches its 13 siblings.
- **3:** not taken. 7e takes the IDs out and keeps each description; another rename would re-key two snapshots for wording alone.

### Code Reviewer, Phase 7e, confirming pass, on tree `5fd4ad1f52d9b04047ce843dcb17283afdf47b59`

Clean: no Fix or Consider items. Reviewed working tree 5fd4ad1f52d9b04047ce843dcb17283afdf47b59. I read the files and searched them. I did not run any commands.

1. Resolved. `c:\Users\natha\Dev\KanbanApp\tools\api-contracts\fieldDrills.ts`, lines 141-155.
   - The `nullWorkphaseExample` constant is 'item explicit null workphase clears it'. Both `-t` arguments (lines 146 and 155) use it, and the failure message at line 148 names it.
   - The comment at lines 141-142 says the example is chosen by its corpus entry's name. That is true of the code. It also states why the baseline pass is required, which the code enforces (`status !== 0`, plus the `[1-9]\d* passed` check).
   - It has no case ID, no provenance and no stale reference. I found no remaining `ATT-9.11` in the drill file.
2. The `-t` pattern is safe.
   - It contains no regex metacharacters, so Vitest's regex reading is the same as a literal substring match.
   - A repo-wide search for that string found it only in `server\tests\contracts\compatibilityCases.ts:115` (the one `itemMove(...)` entry) and in the snapshot key at `apiCompatibility.test.ts.snap:1021`. Both are the one corpus entry. The other hits are frozen archive docs, which are out of scope.
   - So the pattern selects exactly one test in `apiCompatibility.test.ts`.
3. Resolved. The marker at `c:\Users\natha\Dev\KanbanApp\server\tests\contracts\apiCompatibility.test.ts:11` now matches its siblings word for word in the other `api*.test.ts` files. `mcpStdio.test.ts` differs only in saying "scenario's".

The fixes introduced nothing new.

Tree reviewed: 5fd4ad1f52d9b04047ce843dcb17283afdf47b59

**Disposition (QA Engineer):** nothing to act on.

### Test Reviewer, the close's coverage review, on tree `31572a9cac0282f2608ad320c9c7522fd5fa4290` (HEAD `b8a015f9`)

Saved word for word by the Reconciler as `docs/audits/coverage-review-story-2-board-under-status-model.md`.

**Disposition (QA Engineer):** its writes went to the Reconciler, which made all but TC-6.22's (no recorded approval of that mapping; Triage, "Phase 8, TC-6.22's mapping"). Its Test Quality Concerns are in Triage, "Phase 8, the coverage review". Its Review Log Answers leave open only clauses Nathan deferred or routed, and the 7d helper items already in the fix batches.

### Test Reviewer, Phase 8 batch 1, confirming pass, on tree `abbcfd8a3dde5d5ffd73122f8a558e0ef578719a` (HEAD `64a76a50`)

No regressions. All twelve tests named in the brief still assert every clause they asserted before. No expected value changed in either file.

**What changed in `placement.test.ts`, for every test in section 1:**
- The only change in its inputs is the carried Stub's own workphase, from `null` to `activeWorkphase`. That applies to `subject`'s `activeItem.workphaseId` in every test, and to `carriedItem` in the three tests at :448 and :488.
- `subject` (`placement.test.ts:44`) uses the `origin` it's given, so every Stub test still starts from `stubOrigin(P)` = `{parentId: P, slot: 'existing'}`.
- P is column A's Card (`client/src/test/popFixtures.ts:26`), so `activeWorkphase` is the workphase P is shown in. Wiki board-drag-interaction §8 says a Stub counts as being in that workphase for a drop's resolution.

**1. `client/src/components/workflow/placement.test.ts`, describe "a Stub drag (origin carries parentId)"**

- **DRAG-5.20**, "DRAG-5.20: at a *different* Card, the within-action is attach as its last child" (:392). **Confirmed, no regression.** It still asserts that the within-action at a different Card is a reparent as that Card's last child, holding no workphase: `{parentId: Q, slot: 'last'}`, and the `toEqual` admits no `workphaseId`, now against a carried item that holds one.
  Read: DRAG-5.20's Then; wiki §8; `dragFixtures.ts::stubOrigin`.
- **DRAG-5.21**, "DRAG-5.21: at its own Descendants layer, mid-drag, it sits at origin — …" (:399). **Confirmed, no regression.** It still asserts that the placement is the Stub's own origin (`toBe(origin)`): attached, never Free, no workphase.
  Read: DRAG-5.21's Then; wiki §8; `stubOrigin`.
- **DRAG-7.6**, "DRAG-7.6: at its own Descendants layer with its own slot hidden, it previews as the last child" (:404). **Confirmed, no regression.** It still asserts that a Stub whose own slot is hidden previews as P's last child (`{parentId: P, slot: 'last'}`), and that one whose slot is drawn stays at its origin.
  Read: DRAG-7.6's Then; wiki §7.3 and §8.
- **DRAG-6.12**, "DRAG-6.12: reaching a card-list region previews Free (parentId: null) and rests at the append slot, never the position-sort's stale slot" (:411). **Confirmed, no regression.** It still asserts that the Stub, carrying a real position (3), previews Free and last: `slot: 'append'`, `parentId: null`.
  Read: DRAG-6.12's Then; wiki §10 ("An item whose kept position isn't *comparable*…").
- **DRAG-5.17, DRAG-6.12**, "DRAG-5.17, DRAG-6.12: a real anchor at the column layer resolves exactly like any Card's anchor+side" (:423). **Confirmed, no regression.** It still asserts DRAG-5.17's preview: Free, `status: active`, the workphase P is shown in, `{anchorId: 'q', side: 'after'}`. It also still asserts DRAG-6.12's second clause, that hovering places the Stub as for any Card.
  Read: DRAG-5.17's and DRAG-6.12's Thens; wiki §8 and §10.
- **DRAG-5.19, DRAG-6.12**, "DRAG-5.19, DRAG-6.12: at Board layer (genuinely popped out), it also previews Free at the append slot" (:432). **Confirmed, no regression.** It still asserts Free, `status: active`, B's entry workphase and `slot: 'append'`. B's workphase is now different from the one the carried Stub holds, so the expected value can come only from the region.
  Read: DRAG-5.19's Then; wiki §8, §5 and §10.
- **DRAG-5.19**, "DRAG-5.19: the Board-layer middle band sends the detach, the region's workphase and Active, with no anchor" (:450). **Confirmed, no regression.** It still asserts `{workphaseId: B's, status: 'active', isAttached: false}` with no anchor, and no `parentId`, so `X.parentId` stays P.
  Read: DRAG-5.19's Then; wiki §8; `dragFixtures.ts::carriedItem`.
- **DRAG-5.17, DRAG-5.18**, "DRAG-5.17, DRAG-5.18: a release on the bare container of the Card's own column names that workphase and Active too, with no anchor" (:459). **Confirmed, no regression.** The request's item argument at :461 was already `carriedItem(activeWorkphase)`; only the placement's subject changed. The request still names `isAttached: false`, `status: active` and the workphase P is shown in, with no anchor. It names that workphase even though the carried Stub already holds it.
  Read: DRAG-5.17's and DRAG-5.18's Thens; wiki §8 ("Detaching in place…").
- **DRAG-3.2, DRAG-5.19**, "DRAG-3.2, DRAG-5.19: the bottom band still sends the anchor after the last row" (:468). **Confirmed, no regression.** It still asserts `{anchorId: 'b', side: 'after'}` against the last rendered row, plus B's workphase, Active, and the detach. The workphase change now applies, since the carried Stub holds A's workphase.
  Read: DRAG-3.2's Then; DRAG-5.19's Then; wiki §5.
- **DRAG-5.19**, "DRAG-5.19: a Stub that pops out to its Card's column, then to Board, and rests in another column's middle band for popInDelayMs is locked there, and its release is that column's reposition" (:483). **Confirmed, no regression.**
  - The Given's assertion is unchanged: C's covered set doesn't hold `activeWorkphase`, which is now also the workphase the carried Stub holds.
  - It still asserts the Board-layer release as a detach into C, Active, with no anchor, then the lock in C at `popInDelayMs`.
  - It still asserts the locked release as C's reposition: C's workphase, Active, `{anchorId: 'c-card', side: 'after'}`, and no `parentId`. The Stub's own `backlog` status is still overridden to `active`.
  Read: DRAG-5.19's Then; wiki §8 and §5; `popFixtures.ts` (`threeColumnBoard`, `step`).
- **DRAG-5.22**, "DRAG-5.22: the Done list still previews existing (nothing anchorable there) even for a detaching Stub" (:529). **Confirmed, no regression.** It still asserts `{parentId: null, status: 'done', slot: 'existing'}`: Free, Done, no anchor, and no workphase. The `toEqual` admits no `workphaseId`, now against a carried item that holds one.
  Read: DRAG-5.22's Then; wiki §8.

**2. `client/src/components/workflow/dragRequest.test.ts`, describe `isIdentity`**

- **DRAG-3.29, DRAG-3.34**, "DRAG-3.29, DRAG-3.34: a card set back down in its own Done list, naming no anchor, is identity, and any other list is not". **Confirmed, no regression.**
  - DRAG-3.29: the Done set-downs the loop asserted are still asserted, with the same values: `existing` against others and `append` against none are both identity. A Done card into Backlog is not identity.
  - DRAG-3.34: its non-identity cases are unchanged. A Backlog card into a workphase column, and a Done card holding an old workphase dropped on that workphase's column, are both not identity.
  - The Backlog set-downs that left this test were never DRAG-3.29's or DRAG-3.34's proved clauses. The Phase 4 dissection read them as DRAG-3.37's and DRAG-3.40's rules, and the coverage review placed them the same way. DRAG-3.29's Then is now Done-only, which matches wiki §2 rule 6.
  - The new test, "a card set back down in its own Backlog list, naming no anchor, is identity", holds the same two Backlog expectations the loop held, with unchanged values. Per the brief, it gets no verdict here.
  Read: DRAG-3.29's and DRAG-3.34's Thens; wiki board-drag-interaction §2 rule 6; `dragFixtures.ts::statusOrigin` and `freeOrigin`.

Tree judged: `abbcfd8a3dde5d5ffd73122f8a558e0ef578719a`.

**Disposition (QA Engineer):** nothing to act on. No status changes, and nothing for the Reconciler.

### Code Reviewer, Phase 8 batch 4, the test changes, on tree `0850b45f717b07952dd5c69be38467299fbd92fe` against HEAD `4870019a`

Review of `s2b4-diff.patch` (HEAD `4870019a`, tree `0850b45f717b07952dd5c69be38467299fbd92fe`): 2 Fix, 3 Consider. The brief carried no reasons for the change.

**Fix**

1. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-locked-contexts.spec.ts:279`
   - Rule: comment-truth, a comment that says what the code doesn't bear out; code-comments, test comments.
   - The new comment reads `// Given: X locked in K, or at Board, picked up from Unsorted.` Nothing in this test defines `K`. The `K` convention is defined in `drag-7-hierarchy-modal.spec.ts` for the Todo sub-row.
   - Fix: write what it is, for example "X locked in its Todo column, or at Board, picked up from Unsorted". The Column variant is the locked one and the Board variant the one from Unsorted. The sentence should say so.

2. `c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragScenario.ts:194`
   - Rule: comment-truth, a hierarchy term used for something other than what the code handles.
   - The comment says "An empty list's one zone". The helper is also called for an empty workphase column (`drag-band-contracts.spec.ts:133`, the non-Done variant). The neighbouring `singleBandPoint` comment says "the Done list, an empty Backlog list or a truly-empty region".
   - Fix: say "An empty region's one zone".

**Consider**

3. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-band-contracts.spec.ts:134`
   - The comment is `// The empty Done list names itself, as an empty workphase column does (DRAG-3.43).` The clause "as an empty workphase column does" is DRAG-3.31's rule, and DRAG-3.31 is what the old title carried for this assertion. DRAG-3.43 only covers the Backlog and Done labels.
   - The Done variant's title now carries only DRAG-3.33, yet it still asserts "Move to Done". The catalog lists only `drag-backlog-list.spec.ts` under DRAG-3.43.
   - Options: keep DRAG-3.43 in the Done variant's title, or drop the label assertion since `drag-backlog-list.spec.ts:490` already asserts it. At minimum, cut the "as an empty workphase column does" clause. The non-Done variant doesn't assert that label.

4. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts:562-565`
   - Another test (the `DRAG-3.38` Done-Card test) hand-rolls nearly the same triple that `expectOneZone` now holds: zone count 1, `single` zone box, `height` is `h`. It also checks the "Move to Backlog" label. It skips the `[data-carve-divider]` count check.
   - Consider calling `expectOneZone(region, h)` there and keeping the label line. That leaves one copy of the geometry check.

5. `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts:389`
   - The `DRAG-4.5` title says the quick release "only repositions". The diff removes the `else` assertions that the saved position sits between A and B. What remains for the quick release is the one-move write `{anchorId: b, side: 'before'}` and the unchanged parent, attached flag and workphase.
   - The title still holds for the write. Nothing now checks that the saved position moved, so consider "sends only a reposition request" if the position check is meant to stay gone.

**Checked, no issue**
- The new `DRAG-3.33` titles, and `DRAG-3.35` dropped from the empty-Backlog title, match their tests: the empty-list cases don't cover the two-card dividers.
- No unused imports or variables after the removals. `paintedItemIds`, `carveZone`, `boxOf` and `seedUnknownWorkphaseItem` are all still used.
- The `DRAG-4.43` and `DRAG-4.5` removals leave no stale comment or title.
- `seedUnknownWorkphaseItem` for the Board variant matches its helper comment ("Unsorted"). A create with no workphase would have made the item Backlog.

Tree reviewed: `0850b45f717b07952dd5c69be38467299fbd92fe`

**Disposition (QA Engineer):** Fix 1 and Fix 2 fixed as suggested. Consider 3: the comment corrected; the title and the assertion unchanged. Consider 4: declined, since Nathan's C10 ruling names the two tests, and the Done-Card test would gain an assertion. Consider 5: declined; the title still holds for the request it checks.

### Code Reviewer, Phase 8 batch 4, confirming pass, on tree `253e45672a3a601b7dfc9ec93fc399ae526b0261`

Confirming pass on tree `253e45672a3a601b7dfc9ec93fc399ae526b0261`: both Fixes are resolved, and the changed comments hold. I found nothing new.

- **Fix 1, resolved.** `tests/ui/drag-locked-contexts.spec.ts:279` now reads "Given: X locked in its Todo column, or at Board, picked up from Unsorted." The undefined `K` is gone. The comment matches the test: the Column variant is seeded in Todo and locked, and the Board variant is seeded with `seedUnknownWorkphaseItem` and reads `popped-out`.
- **Fix 2, resolved.** `tests/helpers/boardDragScenario.ts:194` now reads "An empty region's one zone at Board layer: …". That covers both callers, the empty workphase column and the empty Done list.
- **Consider 3, addressed.** `tests/ui/drag-band-contracts.spec.ts:134` now reads `The empty Done list's one zone reads "Move to Done" (DRAG-3.43).` The comment is true of the assertion beside it, and the stale "as an empty workphase column does" clause is gone. The title still carries only DRAG-3.33, as you said it would. DRAG-3.43 is a qualified case ID in a comment, which the rules allow.
- **Considers 4 and 5:** unchanged, as you said.

Tree reviewed: `253e45672a3a601b7dfc9ec93fc399ae526b0261`

**Disposition (QA Engineer):** nothing to act on.

### Test Reviewer, Phase 8 batch 4, confirming pass, on tree `253e45672a3a601b7dfc9ec93fc399ae526b0261` (HEAD `4870019a`)

All five tests or loops are confirmed with no regression. The brief described the changes without arguing for a verdict.

**1. `tests/ui/drag-locked-contexts.spec.ts`, the loop "${'DRAG-1.17, DRAG-1.18' | 'DRAG-1.18'}: positive distance ${distance} never replaces the ${origin} zoom-in hold" (Column and Board, distance 1 and 24)**
- **Confirmed, no regression.** Every assertion from before is still there, unchanged:
  - the cursor is more than `popDistancePx` inside P's box;
  - after the hover the context and state still hold (Column locked in Todo, with the zoom candidate P's Descendants and the drop line on P; Board popped out, no context);
  - there is exactly one `PATCH /move`, with no `parentId` and no `isAttached: true`;
  - the body is `{anchorId: P, side}` in Column and `{workphaseId: todo}` at Board;
  - the saved `parentId` and `isAttached` are unchanged, with the workphase Todo.
- So DRAG-1.17's first bullet (a release at Board on P commits K's band meaning, never an attach) and DRAG-1.18 (the Column reposition, and distance never replacing the Board hold) are asserted as before.
- The new assertion after the pickup (context and state) is added only. It checks each case's Given: X locked in K, or X at Board. The Column seed is the same call as before, just restructured. The Board seed is now an Active item with no workphase. That changes only where X starts, and the new check after the pickup asserts it.
- Read: DRAG-1.17 and DRAG-1.18 in `docs/test-plans/board-drag-interaction/drag-1-contexts-and-popping.md`, wiki board-drag-interaction §1.1, and `tests/helpers/seed.ts::seedUnknownWorkphaseItem`.

**2. `tests/ui/drag-attach-placement.spec.ts`, "DRAG-4.43: X popped into the Done list from Todo, released at the dwell on P1 before a zoom, writes status done and attaches nothing"**
- **Confirmed, no regression.** The earlier verdict (Phase 7d, second batch, tree `fade045a…`) had this test proving one clause: "a release at any point before a zoom commits the Done list's own within-action: `status: done` for X from another column", at the dwell.
- That clause rests on assertions that are all still present:
  - exactly one move, with the exact body `{status: 'done'}`;
  - X saved with `parentId: null`, `status: done`, no workphase and no position;
  - the painted order X, P1, P2.
- The removed check (P1's section paints no rows) isn't a clause of the Then. "Attaches nothing" is still asserted by the exact body and the saved `parentId: null`.
- The Given (X Active in Todo, Done list P1, P2) and the pre-release checks (P1's zoom candidate, dwell phase) are untouched.
- Read: DRAG-4.43 in `docs/test-plans/board-drag-interaction/drag-4-attach-and-stub-placement.md`, wiki board-drag-interaction §6, and the Review log entry.

**3. `tests/ui/drag-attach-placement.spec.ts`, the loop "DRAG-4.5: B05 the same B/before aim ${'held through zoom attaches last' | 'released quickly only repositions'}"**
- **Confirmed, no regression.** The quick-release clause ("the commit is a reposition, `{anchorId: B, side: before}`, with `X.parentId` unchanged") is still asserted:
  - `expectOneMove(..., { anchorId: b.id, side: 'before' })`;
  - the saved `parentId: oldParent.id`, `isAttached: 0` and `workphaseId: todo`.
- The removed `A < X < B` position checks assert no clause the Then states. The Then specifies the commit, not where the server places X.
- The held arm (an attach to B as its last child, after S2, painted S1, S2, X) and the aim check (drop line `{row: B, side: before}`) are unchanged. Dropping A's binding changes only its name, not the seed.
- Read: DRAG-4.5 in `drag-4-attach-and-stub-placement.md` and wiki board-drag-interaction §6.

**4. `tests/ui/drag-backlog-list.spec.ts`, the loop "DRAG-3.33, DRAG-3.38: an empty Backlog list's one-zone height equals the carried Card and a release at ${fraction} writes only its status"**
- **Confirmed, no regression.** These are the first-test bullets of the earlier verdict (Phase 7d, first batch, tree `7dc4aa0c…`), and every one is still asserted:
  - **The Given:** X visible in Todo, no titles in the Backlog list, `before.position` read.
  - **Three release points:** 0.03, 0.5 and 0.97.
  - **The request:** `expectOneMove(..., { status: 'backlog' })`.
  - **The saved state:** `status: backlog`, `workphaseId: null`, `position: before.position`.
  - **One zone, `h` tall:** now through `expectOneZone(region, h)`. It asserts the same three things as the removed lines: no divider, exactly one zone, and a single zone whose height equals `h`. It returns the same `boxOf(carveZone(region, 'single'))` box, from the same `dragGesture.ts::boxOf`.
- The new check that the region's height holds while X hovers in the zone is added only.
- As briefed, DRAG-3.35's dropped ID isn't judged.
- Read: DRAG-3.33 and DRAG-3.38 in `docs/test-plans/board-drag-interaction/drag-3-card-column-bands.md`, wiki board-drag-interaction §5, and `tests/helpers/boardDragScenario.ts::expectOneZone`.

**5. `tests/ui/drag-band-contracts.spec.ts`, the loop "DRAG-3.33: empty ${'Done list' | 'active'} one-zone height equals the carried Card and release at ${fraction} changes only ${'status' | 'workphase'}"**
- **Confirmed, no regression.** The coverage review (`docs/audits/coverage-review-story-2-board-under-status-model.md`, tree `31572a9c…`) counts this loop among those asserting the empty Done region's single-band geometry for DRAG-3.33. That assertion holds:
  - `expectOneZone(region, h)` covers the same divider, zone-count and zone-height checks as the removed lines, and returns the same box for the aim.
- Everything else is untouched:
  - the "Move to Done" text check;
  - the steady height while hovering;
  - the exact bodies `{status: 'done'}` and `{workphaseId: target.id}`;
  - the saved workphase, status, position and `completedAt`.
- The comment change (DRAG-3.31 to DRAG-3.43 for "Move to Done") changes no assertion. As briefed, DRAG-3.31's dropped ID isn't judged.
- Read: DRAG-3.33 in `drag-3-card-column-bands.md`, wiki board-drag-interaction §5, `boardDragScenario.ts::expectOneZone`, and the coverage review's DRAG-3.33 entries.

**Files:**
- `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-locked-contexts.spec.ts`
- `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts`
- `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts`
- `c:\Users\natha\Dev\KanbanApp\tests\ui\drag-band-contracts.spec.ts`
- `c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragScenario.ts`
- `c:\Users\natha\Dev\KanbanApp\tests\helpers\seed.ts`

Tree judged: `253e45672a3a601b7dfc9ec93fc399ae526b0261` (HEAD `4870019a`), plus the working-tree diff at `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\s2b4-diff2.patch`.

**Disposition (QA Engineer):** nothing to act on.

### Code Reviewer, Phase 8 batch 5, the test changes, on tree `7b30f689635dd521dc19d1d037d566d695e76355` against HEAD `ff7a0df6`

Review of the uncommitted tests/ diff (tree 7b30f689). I found no AGENTS.md or code-comments rule breaks beyond the two Fix items below. I checked the diff against tests/AGENTS.md, the root AGENTS.md, code-comments.md, comment-truth.md and code-readability.md. The brief carried no reasons.

**What checked out**
- Each preset spread keeps its old values and key order: `NO_POP_NO_SNAP`, `POP_OUT_ONLY_NO_SNAP` and `CARD_ZOOM`, at `BACK_IN`, `caseTuning`, the drag-attach, drag-card-zoom-in, drag-descendants, drag-zoom-cues and drag-modal-hold sites. Later per-site keys (`popDelayMs`, `popInDelayMs`, `modalHoldDwellMs: NO_POP.cardZoomDwellMs`) still come after the spread, so they still win.
- `columnKeyOf` delegates to `columnForWorkphase`, and the `Scenario` callers in the unchanged drag-column-bands spec still fit `Pick<SeededBoard,'columns'>`.
- `gapBeside` returns the same three column pairs as before.
- `settleOnBandOf(…,'middle')` is the old inline sequence unchanged.
- `releaseHeld` and `answerHeldMove` keep the old sequence. `releaseHeld` also keeps stub-done-look's check that the pending mark clears, which the backlog copy lacked.
- `distanceOutside` is the same formula.
- No comment or doc still names `TARGET_ZOOM`, `ZOOM_IN` or `releaseWhilePending`, outside the story plan, audits and archive.
- The `awaitClockPast` comment is true: the Done list sorts by `completedAt`, then by `createdAt`.
- The `gapBeside`, `openLeaving`, `expectOnlyChildrenChanged` and `stableBoxOf` comments match their code.

**Fix**
1. `tests/ui/drag-7-modal-hold.spec.ts:178-180`: removing `ZOOM_IN` left its comment orphaned above `seedFreeCard`. The comment says "A Free Card zoomed into P from outside (DRAG-7.13): the Terms' `X`, held where the hold runs. The zoom seeds its ghost at the first level…". It described the zoom tuning, and now reads as describing `seedFreeCard`, which only seeds Z and checks it's Free (comment-truth: a statement the code doesn't bear out). Delete the comment, or rewrite it to say what `seedFreeCard` does.
2. `tests/helpers/boardDragScenario.ts:24-31`: the existing comment says "every preset (tests/helpers/dragGesture.ts) keeps [`cardPopInDelayMs`] absurdly high". The diff adds `CARD_ZOOM` to `dragGesture.ts` with `cardPopInDelayMs: 350`, so "every preset" is now false (comment-truth: an "every" claim that one path breaks). Reword it to say the presets that don't zoom keep it high.

**Consider**
1. `tests/helpers/dragGesture.ts:463-465`: "…so the carried card jumps to the cursor, as most specs seed them." "As most specs seed them" is a count about other files that goes stale as specs change (code-comments (e)). The `popSnapMs` meaning is true, so cutting the clause costs nothing.
2. `tests/ui/drag-stub-column-drops.spec.ts` (the Backlog/Done list test, ~line 87): `list === 'Backlog' ? await gapBeside(page, 'Backlog') : await gapBeside(page, 'Done')` is `gapBeside(page, list)`, since `list` is already `'Backlog' | 'Done'`.
3. `tests/ui/drag-8-carried-branch.spec.ts:44`: `WriteHold` is imported as a value in a mixed import, while `boardDragSurface.ts` uses `type WriteHold` and the same file uses `type Point` inline. Use `type WriteHold` for consistency.
4. `tests/ui/drag-attach-placement.spec.ts`, `expectDwellThenZoom(page, card: string, …)`: `card` is the Card's id, and the comment says "Card `card`". Rename it `cardId`.
5. `tests/ui/drag-7-hierarchy-modal.spec.ts`, `openLeaving`: eight positional parameters, with adjacent booleans `expanded, withZ` (call sites read `…, true, false, …`). An options object would be clearer.
6. `tests/helpers/boardDragScenario.ts`, `stableBoxOf`: the `last` array plus `[previous, current] = [last[last.length-1], …]` is harder to read than keeping `previous` and `current` across the loop and reporting those two in the error. Behavior is correct. Related: the comment above `settleOnBand` doesn't mention that it now returns the resting point (only `settleOnBandOf` says so).
7. `tests/ui/drag-card-forms.spec.ts:2`: the new `gapBeside` import sits above the `../fixtures` import, out of the file's usual order. Cosmetic.

Tree ids reviewed: 7b30f689

**Disposition (QA Engineer):** both Fixes fixed: the `seedFreeCard` comment now says what it seeds, and the `cardPopInDelayMs` comment excepts the presets that zoom into a Card. All seven Considers taken as suggested.

### Code Reviewer, Phase 8 batch 5, confirming pass, on tree `ab447a5d5f9ba3e496a940179f4d1b2e0f8cd5f9`

Confirming pass on tree 7b30f689 -> ab447a5d: no findings. Every earlier finding is resolved, and the fixes introduce nothing new.

- **Fix 1, drag-7-modal-hold.spec.ts:178-180:** Resolved. The comment says what `seedFreeCard` seeds: a Free Card Z, zoomed into P with `CARD_ZOOM`. The code and the callers match it. `CARD_ZOOM` still exists in dragGesture.ts and is used at line 203, so no reference is left dangling.
- **Fix 2, boardDragScenario.ts:28-29:** Resolved, and the claim is true. `NO_POP`, `POP_OUT_ONLY` and `SUSTAINED` all set `cardPopInDelayMs: NEVER_MS`. `CARD_ZOOM` is the only preset that doesn't (350 ms).
- **Consider 1, dragGesture.ts:463:** Resolved. The comment now says only that the carried card jumps to the cursor.
- **Consider 2, drag-stub-column-drops.spec.ts:87:** Resolved. `gapBeside(page, list)` takes the same `'Backlog' | 'Done'` values as before.
- **Consider 3, drag-8-carried-branch.spec.ts:46:** Resolved. `WriteHold` is now a `type` import.
- **Consider 4, drag-attach-placement.spec.ts:52-64:** Resolved. The `cardId` rename is complete in the comment, the parameter and the body, and no stray `card` identifier is left in the file.
- **Consider 5, drag-7-hierarchy-modal.spec.ts:537-548:** Resolved. All six call sites (lines 581, 1004, 1031, 1082, 1107 and the definition) use the options object. The `arrival = 'click'` default is kept, and the header comment ("carries the item `arrival` names") is still true.
- **Consider 6, boardDragScenario.ts:116-124 and 148-152:** Resolved. The `stableBoxOf` loop is correct. The destructuring assignment follows a semicolon-terminated statement, so there is no ASI hazard. The error reports `[previous, current]`, which matches "its last two boxes". The `settleOnBand` comment ends with "Returns the point it rests at", which matches its `Promise<Point>` return.
- **Consider 7, drag-card-forms.spec.ts:2-3:** Resolved. The imports are reordered, with no other change.

**Disposition (QA Engineer):** nothing to act on.

### Test Reviewer, Phase 8 batch 5, confirming pass, on tree `7b30f689635dd521dc19d1d037d566d695e76355` (HEAD `ff7a0df6`)

Confirming pass, tree 7b30f689. I judged each changed test from its before-and-after (s2b5-diff.patch) against the case's Then. I read the cases in docs/test-plans/board-drag-interaction/drag-3, drag-4, drag-6 and item-attachment/att-1. All five items are confirmed. There are no findings and no regressions.

**1. tests/ui/drag-backlog-list.spec.ts: confirmed**
- **DRAG-3.36, DRAG-6.34** (top/bottom band loop, call at :111): confirmed.
- **DRAG-3.37, DRAG-6.34** (middle band, call at :202): confirmed.
- The shared `releaseHeld` (tests/helpers/boardDragSurface.ts:127) runs the old `releaseWhilePending` steps in the same order: hold the move, release, wait for it to arrive, check `data-pending="true"` on the row in the Backlog region, run the painted-order poll, then let the answer through.
- Each test still asserts the same clauses after the release:
  - the one move, with `status: backlog` and the right anchor, or no anchor for the middle band
  - saved `status: backlog` with no workphase
  - `completedAt` null for D
  - X at exactly 2 in the middle band, or D after B2
  - the list reading the previewed order
- **The added check fits.** It waits for the mark to clear on `itemRow(region, id)`, scoped to the Backlog region. A negated `toHaveAttribute` on a row that isn't there doesn't pass, so the check also needs the row to still be in the Backlog list after the answer. That agrees with DRAG-6.34's "the response leaves the item where it was previewed". The mark clearing isn't stated in DRAG-6.34's Then, but it contradicts nothing and serves as the wait for the answer. It isn't a case gap.
- The `gapBeside` helper moved to boardDragScenario.ts with an identical body, and `POP_OUT_ONLY_NO_SNAP` equals the old `{...POP_OUT_ONLY, popSnapMs: 0}`.

**2. tests/ui/drag-attach-placement.spec.ts: confirmed**
- **DRAG-4.36 B02** (:73): confirmed.
- **DRAG-4.42, DRAG-4.38 B04** (loop at :123, checks near :186 and :216): confirmed.
- **DRAG-4.42** (:253): confirmed.
- `expectOnlyChildrenChanged`:
  - It compares `{...current, children: undefined}` to `{...before, children: undefined}` with `toEqual`, which treats an undefined property as absent. That is the same comparison as the old destructure: P's own fields unchanged, for DRAG-4.36's "P itself is unchanged" and DRAG-4.38's "P … unchanged".
  - It then checks that the sorted current child ids are the expected set.
  - Each test keeps its own check of the children before: sorted [S1, S2, X] in B02, and the ordered [S1, S2] in B04.
- `expectDwellThenZoom` makes the same steps, in the same order and with the same timeouts:
  - the zoom candidate is the Card's Descendants
  - the phase is `dwell`
  - the painted Done-list order is unchanged
  - there is no drop line and no cue
  - the phase becomes `cue` within `clocksMargin(cardZoomDwellMs)`
  - the cue is visible on that Card
  - the context becomes the Card's Descendants within `clocksMargin(dwell, popIn)`
- It reads `statusRegionKey('done')`, and both callers' `doneKey` is that same key (:138, :260). The orders passed in are the old literals: ['X','Newer','P'] in B04 and ['X','P1','P2'] in DRAG-4.42.
- `CARD_ZOOM` equals the old inline 650/350/0 values. `awaitClockPast` is the old `expect.poll(Date.now) > stamp`.

**3. tests/ui/drag-5-stub-detach.spec.ts: confirmed. No case depends on the default window.**
- I read every test in the file, and grepped the drag catalog for window, viewport, scroll and fold.
- None of the file's cases puts a window size or scroll in its Then. DRAG-1.10 (clipping) and DRAG-3.x content-move are the cases that do, and they aren't in this file.
- Every gesture aims at live boxes (`center`, `atFraction`, `topQuarter`, `gapBetween`, `boxOf`), never at a fixed window coordinate.
- The one window-sensitive spot is DRAG-1.14's sub-row distance test (:334). It moves to `box.x + box.width + 96`, which only gains room in a 2500-wide window.
- DRAG-1.39/DRAG-5.22 B24 (:801) keeps `scrollIntoViewIfNeeded`. In the wider window it is redundant and harmless.
- The file-level `test.use` (:65) also covers the top-level loops outside the describe, B18 included. So B18 dropping its inline `setViewportSize` leaves its Given unchanged.
- B18 (DRAG-5.19) is `test.skip`. Its middle-band aim, now `settleOnBandOf(…, 'middle')`, makes the same moves as the old inline steps (stableCenter, the two dividers, then halfway between them).
- `columnKeyOf` and `NO_POP_NO_SNAP` are equivalent swaps.
- Covered IDs: DRAG-1.1, 1.14, 1.39, 4.12, 5.10 (B17, and B21 skipped), 5.13, 5.16, 5.17, 5.18, 5.19 (skipped), 5.20, 5.21, 5.22, 5.23, 5.24. All are confirmed.

**4. tests/ui/stub-done-look.spec.ts: confirmed**
- **ATT-1.27, P released on Done** (call at :93): confirmed.
- **ATT-1.27, E released in a workphase column's middle band** (call at :127): confirmed.
- The shared `releaseHeld` has the same body as the removed local one, including the check that the mark clears after the answer. The default `scope = page` matches the old `itemRow(page, id)`.
- The `whilePending` callbacks didn't change, so each test still asserts the done look from the release, while the item is pending, and after the answer lands.
- `pickUpTargetCard(page, p | e)` builds the old locator from the seeded titles 'P' and 'E'. The `gapBeside` and tuning swaps are equivalent.

**5. tests/ui/drag-7-hierarchy-modal.spec.ts: confirmed**
- `openLeaving` (:485) keeps the old order: set the window to BOARD_VIEWPORT, `seedLeaving`, `seedDragTuning`, `openBoard`, P visible, `carryIntoModal`.
- Each caller passes its old arguments:
  - `expectLeavesOnce`: `expanded`, `withZ = arrival === 'hold-free'`, `leavingTuning(arrival, threshold)` and `arrival`
  - DRAG-7.10 sub-row to Board: `true, false`, clock tuning, click
  - the skipped sibling test: `true, false`, `popDistancePx: 60`
  - DRAG-7.10/DRAG-1.14 clock excursion: `false, false`, `popDelayMs: 3000`
  - DRAG-7.10 distance excursion: `false, false`, `popDistancePx: 600`
- **DRAG-7.7** (:147): `expectCentered` (tests/helpers/overflowTree.ts:183) checks the same values: the modal's middle within 2 px of the window's on both axes, as the max of the two offsets. The one difference is that a one-shot read became a poll, which waits for the modal to settle. Since the Then is "centered", that is acceptable and asserts the same clause.
- **DRAG-7.10 distance excursion** (:618): `distanceOutside` is the old gapX/gapY/hypot math word for word. It still asserts a gap above 0 and below `popDistancePx`.
- `BACK_IN = {...NO_POP, ...CARD_ZOOM, popDelayMs}` gives the same values as before.

Files:
- c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragSurface.ts
- c:\Users\natha\Dev\KanbanApp\tests\helpers\overflowTree.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-5-stub-detach.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-7-hierarchy-modal.spec.ts

**Disposition (QA Engineer):** nothing to act on. The Code Reviewer's fixes, which followed on tree `ab447a5d5f9ba3e496a940179f4d1b2e0f8cd5f9`, changed `openLeaving`'s booleans to named options with the same values, and renamed `expectDwellThenZoom`'s `card` to `cardId`; no Given or assertion changed.

### Code Reviewer, Phase 8 batch 6, the new tests, on tree `0db5923b244710bb93c22fffd7b13e56a380e3fc` against HEAD `e9505cf4`

No Fix findings. I read the diff, the three specs around each hunk, `restInEmptyBody`, `expectFollowing`, `leanAtGhost`, and test-plan cases DRAG-1.38, 1.39, 4.41 and 4.43. I checked every title and comment claim by claim against its test's assertions. No comment, title or header says something the code doesn't bear out, and none carries provenance. Case IDs are qualified and exist in the catalog. No conditional nests three deep. No `boundingBox()` is read in a spec, and none of the helpers added or used re-implements one in `tests/helpers/`. The brief carried no reasons.

**Consider** (Nathan decides):

1. `tests/ui/drag-attach-placement.spec.ts:342-385` and the new loop at `:392-440`.
   - The existing "DRAG-4.43 … from Todo, released at the dwell" test is one cell of the new loop's origin × stage matrix. Its body repeats the loop's `origin === 'Todo'` branch nearly line for line: seed, tuning, pick-up, pop, hover to P1, release, and the same assertions.
   - The new comment at `:387` ("beside the dwell release from Todo above") works around this.
   - Folding it in makes the loop a 2×2 and removes about 40 duplicated lines.
   - Cost: the loop body already branches on `origin` five times, which is why I'm raising it as a judgment call rather than a Fix.

2. `tests/ui/drag-backlog-list.spec.ts:461-462` (`leanToName`).
   - `expect(point.y < namedBox.y || point.y > namedBox.y + namedBox.height).toBe(true)` is a third copy of the "cursor off the named Card" check. The existing copies are at `tests/ui/drag-zoom-cues.spec.ts:66-67` and `tests/ui/drag-attach-placement.spec.ts:185`, with a related one in `tests/ui/drag-descendants-placement.spec.ts:87`.
   - A shared helper in `boardDragSurface.ts` next to `leanAtGhost` would serve all of them. The AGENTS.md rule against hand-rolling a read or gesture that a helper does isn't broken, since no such helper exists yet.

3. `tests/ui/drag-backlog-list.spec.ts:454`.
   - `Awaited<ReturnType<typeof seedOwnListBoard>>['rows']` now sits beside `Awaited<ReturnType<typeof seedOwnListBoard>>` in `expectOwnListGiven` at `:350`. The same type is written twice with a suffix.
   - A named `type OwnListBoard = Awaited<ReturnType<typeof seedOwnListBoard>>` would let `leanToName` take `OwnListBoard['rows']` (code-readability.md, repeated shape).

4. `tests/ui/drag-locked-contexts.spec.ts:287` (title wording).
   - The title says "followed by the carried card down and back up, and a set-down there". The test does `restInEmptyBody` (down), then body to start (up), then start to body (down again), and releases in the empty body.
   - Both directions are asserted and "there" resolves to the empty body, so the title is true.
   - Optional: "down, back up and down again" would match the sequence exactly.

Reviewed: working tree against HEAD e9505cf4 (tree 0db5923b), via `s2b6-diff.patch`. I don't have the working-tree id.

**Disposition (QA Engineer):** Considers 1, 3 and 4 taken as suggested. Consider 2 declined: the helper would edit `drag-zoom-cues.spec.ts` and `drag-descendants-placement.spec.ts`, outside this batch, for a two-line check.

### Test Reviewer, Phase 8 batch 6, dissection of the new tests, on tree `0db5923b244710bb93c22fffd7b13e56a380e3fc` (HEAD `e9505cf4`)

Test Reviewer: dissection of the nine new E2E tests (first pass), tree 0db5923b (HEAD e9505cf4 plus the working-tree diff)

The brief carried reasons: the note on test 1 explains why the test departs from the plan's "cursor over B2". I judged that test from DRAG-4.41's Then and the wiki alone. My reasoning is under DRAG-4.41 below.

Summary: DRAG-1.38, DRAG-1.39 and DRAG-4.43 are now proved whole. DRAG-4.41 is not. Its render clauses, the ones it takes from DRAG-4.20 and DRAG-4.21, are test gaps, and its clock clauses rest on internal tests that don't carry its ID yet.

#### DRAG-1.38: Proves the case (every clause, with the earlier carriers)

- **"Given a Backlog column holding only X, the carried card still follows the cursor up and down anywhere in the body"**, with no pop-out and a release that writes nothing. Proved by `tests/ui/drag-locked-contexts.spec.ts:495-522`, "DRAG-1.38: X alone in the Backlog list rests in its empty body without popping out, followed by the carried card down and back up, and a set-down there writes nothing".
  - Given asserted first: the Backlog list reads `['X']` and X's status is backlog (:505-507).
  - `restInEmptyBody` (:414-428) checks the empty body is more than 120 px below the list box, follows down, stays locked in `status:backlog` for 3 × `popDelayMs`, and is held sideways at the column's edge.
  - :513-514 follow back up to X's slot and down again.
  - :518-520: no write, and X deep-equal to before. A ghost alone names nothing, so "writes nothing" is the list's own within-action (wiki §2, rule 5).
- **"Given the Done column … with X a card already in it, the same holds", and "nothing for a card already in it" on release.** Proved by `tests/ui/drag-locked-contexts.spec.ts:524-550`, "DRAG-1.38: X already in a short Done list rests in its empty body without popping out, followed by the carried card, and a release there writes nothing".
  - Given: the list reads X, D1, and X is done (:536-538).
  - Then: the same `restInEmptyBody` checks, then no write and X unchanged (:546-548).
- **Earlier carriers, per the saved coverage review, not re-dissected:**
  - the Backlog half and the Done half popped in from Todo: the two earlier DRAG-1.38 tests at `drag-locked-contexts.spec.ts:430-493`;
  - the pop-out at the gap: `drag-backlog-list.spec.ts`, "DRAG-1.38, DRAG-3.37: B1, popped out…", and `drag-attach-placement.spec.ts`, "DRAG-1.38, DRAG-4.43: a pop-out of the Done column…".
- The surface tests cover the whole case, so I propose no internal mapping (README, "No internal test is mapped beside a surface test that covers the whole case").

#### DRAG-1.39: Proves the case (every clause, with the earlier carriers)

- **"Given Card X zoomed into B's Descendants from the Backlog list, when it pops out, then it lands in the Backlog list the same way"**: at Column layer, as a Free Card, not at Board layer. Proved by `tests/ui/drag-backlog-list.spec.ts:531-568`, "DRAG-1.39: X zoomed into B1's Descendants from its own Backlog list, then popped out, lands in the Backlog list at Column layer".
  - Given: :548 for the list; X leaves `status:backlog` (`leanToName`, :458) and reaches `descendants:B1` in Stub form (:552-557).
  - Then:
    - `data-drag-context` is `status:backlog` within one `popDelayMs` margin (:560);
    - `data-drag-state` is `locked` (:561);
    - the carried copy is in `short-card` form (:562);
    - X's row is in the Backlog region (:563).
  - "Not at Board layer" holds: `NO_POP` leaves `popInDelayMs` at 60 s, so a path through Board couldn't reach `status:backlog` within the wait.
- **Earlier carriers, per the coverage review:** B and D start at Column layer (`drag-locked-contexts.spec.ts`, "DRAG-1.39: B picked up in the Backlog list and D in the Done list…"). The Stub S pops out into the Done list (`drag-5-stub-detach.spec.ts`, "DRAG-1.39, DRAG-5.22: B24…").
- An observation, not a gap: X's cursor is already outside B1's box when the zoom completes, so the pop-out clock starts at the zoom and the hover to B3 (:559) is incidental. The When still holds.

#### DRAG-4.43: Proves the case (every clause, with the earlier carriers)

The loop at `tests/ui/drag-attach-placement.spec.ts:391-466`, "DRAG-4.43: X {already in the Done list | popped into the Done list from Todo}, released at the {dwell | cue} on P1 before a zoom, {writes nothing | writes status done and attaches nothing}", proves the release clause, "A release at any point before a zoom commits the Done list's own within-action":
- **Done at the dwell.**
  - Given: X done, list X, P1, P2 (:425-426); locked in `status:done` (:436); the candidate is `descendants:P1` and the phase `dwell` (:439-441), with `cardZoomDwellMs` 4000.
  - Then: no write, X deep-equal to before, list unchanged (:459-463).
- **Todo at the cue.**
  - Given: X Active in Todo, list P1, P2 (:422-423); popped in (:431-434); the cue phase reached and the cue visible on P1 (:443-446), with `cardPopInDelayMs` 4000.
  - Then: exactly one move, body `{status: 'done'}` (:451). X reads `parentId` null, done, no workphase, no position (:452-457).
- **Done at the cue:** as at the dwell, released mid-cue.

The earlier dwell release from Todo (:342-385) completes the four origin × stage combinations.

Earlier carriers, per the coverage review: bullets 1 and 2 and the invalid-target clause rest on `popSession.test.ts`'s approved clock-logic tests (:370, :378-388, :390). Bullet 3 rests on the cancel and pop-out loop in `drag-attach-placement.spec.ts`. I took those verdicts as given and didn't re-dissect them. The invalid-target one rests on "a Card with no registered region", as that review accepted.

#### DRAG-4.41: not proved whole. Three test gaps, and the clock clauses wait on a mapping

##### Your question: "whichever card the cursor is over at the time"

**Proves the clause.** The test is the loop at `tests/ui/drag-backlog-list.spec.ts:466-498`, "DRAG-4.41: X in its own Backlog list, the side highlight held on {B1 (after) | B2 (before)} with the cursor off {B1 | B2}, enters {B1 | B2}'s Descendants after the cue runs on {B1 | B2}".
- `leanToName` (:452-464) asserts the drop line names B1/after or B2/before (:460). It then asserts the cursor's y lies outside the named Card's painted box (:461-462).
- :487 asserts `data-drag-zoom-candidate` is the named Card's Descendants while the cursor is off it.
- The Then's point (wiki §6.1, and DRAG-4.19's "the card under the cursor plays no part") is that the zoom never keys on the card under the cursor. A cursor-keyed implementation would find X's own ghost under the cursor, have no candidate and fail here.
- The plan's "cursor over B2 while B1/after is named" is a variant the Then doesn't name, so its absence is not a gap. It is the same form the coverage review accepted for DRAG-4.19's B06 (`drag-zoom-cues.spec.ts:66-67`).
- `popSession.test.ts:305`, approved as clock logic, adds the cursor below both Cards in a `status:backlog` region.

##### Clause by clause

- **"X enters B1's Descendants layer … and the cue runs on B1", and the same for B2/before.** Proves the case: the loop at :488-494 (cue phase, the cue on the named row, one cue on the page, the `descendants:` context, the carried copy in Stub form), with `popSession.test.ts:305`.
- **"A release before the cue completes commits the reposition by the named neighbor (DRAG-3.39)".** Proves the case: `drag-backlog-list.spec.ts:500-529`, "DRAG-4.41: X in its own Backlog list, released while the cue runs on B2 (before), is placed before B2 and attaches nothing".
  - Given at :511; B2/before named before the cue (:460); the cue running on B2 (:514-517).
  - Then: one move with anchor B2, side before (:520-524). X has `parentId` null, `isAttached` 0, status backlog, no workphase (:526), and sorts before B2 (:527-528).
  - This also proves the release half of DRAG-4.21: what the cue's start named is what's committed.
- **"The stages, the cue and the resets are as in any column (DRAG-4.20, 4.21, 4.22)".** Answer to the plan's question: `popSession.test.ts` covers only the clock-logic part.
  - **Covered as clock logic:**
    - DRAG-4.20's stage order: `popSession.test.ts:247`, `:255` and `:332`;
    - DRAG-4.22's resets on a different card, on the other side, on leaving the column mid-cue and on a pop out: `:262`, `:270`, `:278` and `:290`;
    - the cancel: `useBoardDnd.test.ts:357`, the existing DRAG-4.22 pointer, which doesn't depend on the list.
  - Those tests run on column A, not on a `status:backlog` region. They count for the Backlog list only because `:305` shows the Backlog list keys on the named relation, as column A does. `client/src/components/workflow/AGENTS.md` backs that: `offersNoPlacement`, true for the Done list alone, is the one list kind the zoom candidate asks about. None of them carries DRAG-4.41 (see Proposed mappings).
  - **Not covered by any internal test**, since these aren't clock logic, and not asserted by the new surface tests. Each is a test gap:
    1. **Test gap (DRAG-4.20, first bullet, in the Backlog list): "during the first `cardZoomDwellMs` nothing new is shown beyond the side highlight".** The loop (:487-490) goes from the candidate straight to waiting for the cue. It never asserts phase `dwell` with `zoomCue(page)` at count 0, as `drag-zoom-cues.spec.ts:108-109` does. Adding it costs no clock time.
    2. **Test gap (DRAG-4.20, third bullet, in the Backlog list): "A takes the locked outline, opens with the ghost in its starting gap".** The loop (:493-494) asserts the context and the Stub form only. The missing checks are `data-active-context` on the named row and the section's rows, `paintedItemIds(itemRow(named))` equal to `[X]`, as `drag-zoom-cues.spec.ts:137-139` does.
    3. **Test gap (DRAG-4.21, in the Backlog list): "the positions and sizes of the cards, the ghost and the side highlight … none has changed … A is still the card named".** No Backlog test compares boxes from the cue's start to just before it completes, or re-reads the drop line then. The loop already waits out the whole cue (:488-493), so `drag-zoom-cues.spec.ts:117-132`'s comparison fits there with no added clock.
  - DRAG-4.22's resets need no surface test in the Backlog list, once the mapping below is made.

DRAG-4.41 stays `Open` until gaps 1-3 are closed and the mapping is made.

#### Corrections after a red run

None in the brief.

#### Held-off cases

None in the brief.

#### Proposed mappings

- **DRAG-4.41 onto `client/src/components/workflow/popSession.test.ts`** tests `:247`, `:255`, `:262`, `:270`, `:278`, `:290` and `:332`, and `client/src/components/workflow/useBoardDnd.test.ts:357`. These are internal tests of a drag clock's logic, a category approved outright. Two forms, for Nathan:
  - (a) stamp DRAG-4.41 on them as they are. The cover is inferred: `:305` plus the documented contract puts the Backlog list on the same path.
  - (b) the stronger form: run the stage and reset tests over both column A and a `status:backlog` region, stamped DRAG-4.41. That proves it directly, for little cost.
- **No mapping proposed** for DRAG-1.38's `popSession.test.ts` test, or its unapproved `dragStructure.test.ts` and `dragOverlayGeometry.test.ts` tests. The surface tests now cover that case whole.

#### Cost verdicts

- **Keep:** `drag-backlog-list.spec.ts:531-568` (DRAG-1.39).
  - Signals: it waits out three clocks in a row (dwell 1500, cue 350, pop-out 1200), and it races the 1500 ms dwell that restarts after the pop-out.
  - Each wait buys the Given (the zoom is the only way into B1's Descendants) or the When (the pop-out).
  - A lost race fails red: a zoom into B3 would turn the form to `stub` at :562. It can't pass falsely.
- **Keep:** `drag-attach-placement.spec.ts:391-466`, the Todo/cue variant.
  - Signal: three clocks in a row (pop-out 200, pop-in 250, dwell 650), about 1.1 s in all.
  - The Done variants wait on at most one clock, and Done/dwell on none.
- **Keep:** `drag-backlog-list.spec.ts:466-498` (DRAG-4.41 loop).
  - Two clocks, about 2.25 s per variant. Close to the runtime signal, inside the plan's budget.
  - Closing gap 3 here adds a progress poll on the cue, but no clock time.
- **No signal:** the two DRAG-1.38 tests, which wait on one observed clock, and the DRAG-4.41 release test, which waits one dwell.

#### Deferred

None.

Files:
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-locked-contexts.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-zoom-cues.spec.ts (the assertions gaps 1-3 can copy)
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\popSession.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\useBoardDnd.test.ts
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-1-contexts-and-popping.md
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-4-attach-and-stub-placement.md

**Disposition (QA Engineer):** gaps 1–3 closed in the DRAG-4.41 zoom loop, as the report suggests, with B07's checks. The loop's dwell is now 2000 ms: at 650 ms it ended before the lean that names the Card returned (the run read `cue` where it checked for `dwell`), so the variant costs about 3.6 s of clocks, not 2.25. The proposed mapping is Nathan's (Results, "Open for Nathan").

### Code Reviewer, Phase 8 batch 6, confirming pass, on tree `1589ded9eece3011987ed4a38adc80def5e64688`

Confirming pass on the s2b6-fixes.patch diff (tree 0db5923b to 1589ded9): no findings. I read the patch, the changed regions of the three specs, `tests/AGENTS.md` and the guides it names (`code-readability.md`, `code-comments.md`, `comment-truth.md`). Nothing was run.

Verdicts on the earlier Considers:
- **Consider 1** (DRAG-4.43 dwell-from-Todo folded into the loop): resolved.
  - `drag-attach-placement.spec.ts:345-350` adds `{ origin: 'Todo', at: 'dwell' }`. The generated title at line 352 is character-for-character the removed standalone title.
  - The Todo branch uses the same tuning as the removed test (popDelayMs 200, popInDelayMs 250, cardZoomDwellMs 4000, popSnapMs 0). It also makes the same assertions: one move writing `status: done`, the fetched item's fields, and the painted order X, P1, P2.
  - The test names stay unique per `origin` and `at`.
  - The rewritten comment at lines 342-344 matches the code: all four combinations, `status: done` for Todo and nothing for Done, and the stage the release comes in runs long.
  - The title keeps its case ID and tag, so the `test-title` rule can still read it.
- **Consider 2** (shared "cursor off the named Card" helper): declined, and I accept that. It would reach into two other specs for a two-line check.
- **Consider 3** (`type OwnListBoard`): resolved, in `drag-backlog-list.spec.ts` (declared at line 346). It is used by `expectOwnListGiven` and `leanToName` (line 451), the signatures now sit on one line, and the shape is no longer repeated inline.
- **Consider 4** (DRAG-1.38 title): resolved. "down, back up and down again" is a wording change only, and the case ID and tag are unchanged.

The new DRAG-4.41 zoom-loop assertions (`drag-backlog-list.spec.ts:483-513`):
- The imports resolve. `paintedItemIds` is added to the `boardDragSurface` import (line 40) and is exported there, taking a scope Locator as the call does. `dragBoxOf`, `dragOverlay`, `zoomCue` and `dropLineOn` were already imported and are exported.
- The comments at 483, 493 and 510, and the tuning comment at 471-472, say what the code beside them does. The 2000 ms dwell supports the "outlasting the lean" claim.
- The cue-progress poll mirrors the one in `drag-zoom-cues.spec.ts` (line 125). I didn't re-raise the shared-helper question, since Consider 2 is declined.
- `tests/AGENTS.md`: the new assertions use helpers (`dragBoxOf`, `paintedItemIds`) and hand-roll no drag and no `boundingBox()`.
- Root `AGENTS.md`: nothing in this diff touches it.
- The comments carry no provenance, history or doc pointers. The new `type` line has no comment to go stale, and the existing `expectOwnListGiven` comment still describes it.
- The title at line 462 is still true of the test: side highlight held, cursor off the named Card, enters Descendants after the cue.
- Neither the title nor the new comments overclaim.

No new issues came in with the fixes.

Tree reviewed: 1589ded9.

**Disposition (QA Engineer):** nothing to act on.

### Test Reviewer, Phase 8 batch 6, confirming pass, on tree `1589ded9eece3011987ed4a38adc80def5e64688` (HEAD `e9505cf4`)

Confirming pass, tree 0db5923b to tree 1589ded9 (`s2b6-fixes.patch`). The changes close all three DRAG-4.41 gaps, keep every DRAG-4.43 clause and reword one DRAG-1.38 title correctly. I found no regression.

The brief carried reasons: it explained why the dwell went from 650 ms to 2000 ms. I judged the change from the before-and-after and the Then alone. The Then fixes no value for `cardZoomDwellMs`, and the test reads the value it seeds.

**DRAG-4.41, gap 1 (DRAG-4.20's first bullet: during the dwell, nothing new is shown beyond the side highlight): closed, proves the clause.** The test is in `tests/ui/drag-backlog-list.spec.ts`, the loop "DRAG-4.41: X in its own Backlog list, the side highlight held on {B1 (after) | B2 (before)} with the cursor off {B1 | B2}, enters {B1 | B2}'s Descendants after the cue runs on {B1 | B2}". After `leanToName` names the Card, it checks that `data-drag-zoom-candidate` is the named Card's Descendants key, that `data-drag-zoom-phase` is `dwell`, and that `zoomCue(page)` has a count of 0. Only then does it wait for `cue`. These are B07's checks in `drag-zoom-cues.spec.ts` (the case's other test), read the same way. If a cue showed during the dwell, the count check would wait until the cue went at the zoom, and the next `cue` phase check would then fail. So a wrong order can't pass.

**DRAG-4.41, gap 2 (DRAG-4.20's third bullet: the named Card takes the locked outline and opens with the ghost in its starting gap): closed, proves the clause.** In the same loop, once `data-drag-context` is the named Card's Descendants key:
- `itemRow(named)` has `data-active-context="true"`, the suite's read for the locked outline, as in B07 and `drag-layer-transitions.spec.ts`.
- `paintedItemIds(itemRow(named))` equals `[X]`. B1 and B2 have no Stubs in `seedOwnListBoard`, so the only gap is the starting gap and the ghost is alone in it.
- The carried copy's Stub form (`data-drag-overlay-form="stub"`) was already asserted.

**DRAG-4.41, gap 3 (DRAG-4.21: from the cue's start to just before it completes, no box of the cards, the ghost or the side highlight changes, and the same Card stays named): closed, proves the clause.** The same loop does three things:
- Just after the cue shows on the named Card, it records the boxes of B1, X's ghost row, B2, B3, the carried copy and `[data-drop-side]`.
- It polls the cue animation's progress at 16 ms until it passes 0.8, then confirms the phase is still `cue`.
- It reads the boxes again, finds them equal, and asserts that `dropLineOn` is still `{named, side}`.

This is B07's method, applied to the Backlog list's Cards. DRAG-4.21's release clause stays with "DRAG-4.41: X in its own Backlog list, released while the cue runs on B2 (before), is placed before B2 and attaches nothing", as before.

**The Code Reviewer's Consider 1 (`tests/ui/drag-attach-placement.spec.ts`): accepted.** The `{ origin: 'Todo', at: 'dwell' }` variant of the DRAG-4.43 release loop builds exactly the removed test's title: "DRAG-4.43: X popped into the Done list from Todo, released at the dwell on P1 before a zoom, writes status done and attaches nothing". It has the same Given and asserts every clause the removed test did:
- **Seeding:** P2 Done, then the clock passes it, then P1 Done (no wait for P1 when X comes from Todo, as before), then X in Todo.
- **Tuning:** `NO_POP` with `popDelayMs: 200`, `popInDelayMs: 250`, `cardZoomDwellMs: 4000` and `popSnapMs: 0`.
- **Given checks:** X is `active` in Todo, and the Done list paints P1, P2.
- **Gesture:** the pop-out beside Todo, the pop into the Done list, a rest on P1, then the checks that the candidate is P1 and the phase is `dwell`.
- **Release checks:** `releaseMove`, then one move with `status: 'done'`, then the saved `parentId: null, status: 'done', workphaseId: null, position: null`, then the painted order X, P1, P2.

Only the board's name differs ("Done List Todo dwell Release"), which plays no part.

**DRAG-1.38 title rewording (`tests/ui/drag-locked-contexts.spec.ts`): accepted.** The new title is "DRAG-1.38: X alone in the Backlog list rests in its empty body without popping out, followed by the carried card down, back up and down again, and a set-down there writes nothing". It now matches the body:
- **Down:** `restInEmptyBody` follows the carried card from start to body.
- **Back up:** `expectFollowing(body, start)`.
- **Down again:** `expectFollowing(start, body)`.

The body didn't change.

**Regressions:** none. The rest of the patch only moves `seedOwnListBoard`'s return type into `OwnListBoard` and adds the `paintedItemIds` import.

**Every case at 1589ded9:**
- **DRAG-1.38:** every clause proved, unchanged from the dissection. Only one title is reworded.
- **DRAG-1.39:** every clause proved, unchanged.
- **DRAG-4.41:** every clause proved at the surface.
  - The two-test loop above proves both sides (B1 after, B2 before), the cursor off the named Card, the cue on the named Card, the dwell, the cue, the boxes holding still and the zoom in.
  - "DRAG-4.41: X in its own Backlog list, released while the cue runs on B2 (before), is placed before B2 and attaches nothing" proves the release before the cue completes (DRAG-3.39).
  - It needs no more tests. The internal mapping I proposed is left for Nathan to decide.
  - That covers what this pass judged, the three gaps and the brief's account of the dissection. The plan's Review log doesn't hold the 0db5923b dissection yet, so I couldn't check its other verdicts against it.
- **DRAG-4.43:** every clause proved. The release before a zoom is the four-variant loop, and the Todo/dwell variant carries the removed test's assertions word for word. The cancel and pop-out tests and the rest are unchanged.

Files:
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-attach-placement.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-locked-contexts.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-zoom-cues.spec.ts (B07, for comparison)
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-4-attach-and-stub-placement.md

**Disposition (QA Engineer):** nothing to act on in the tests. A reading to flag: the dissection held DRAG-4.22's resets in the Backlog list to the internal mapping it proposed ("DRAG-4.22's resets need no surface test in the Backlog list, once the mapping below is made"), and this pass doesn't mention the resets. I read DRAG-4.41 as proved at the surface apart from the resets, which wait on Nathan's call on the mapping.

### Code Reviewer, Phase 8 batch 6, DRAG-4.41's clock tables, on tree `db06f26d163ee2f7fa086617d7c151a402a36c36`

Code review of tree db06f26d (popSession.test.ts, useBoardDnd.test.ts): no Fix items, two Consider items.

The brief carried a description of what changed but no reasons, so it was in form.

I read both diffs against `code-comments.md`, `comment-truth.md`, and the `client/src/AGENTS.md` and `components/workflow/AGENTS.md` testing rules. I also checked the claims in the new comments and titles against the fixtures and the test-plan catalog.

**What holds**
- **popSession.test.ts comment (around line 247).** "The Backlog list stands where A does and holds P and Q, at the same keys and boxes, so every point and key below reads the same in both" is true.
  - `region(statusRegionKey('backlog'), A.rect)` reuses A's rect.
  - `descendantsRegion(card.cardId, card.rect, …)` rebuilds P and Q with the same `descendantsRegionKey`, so `P.key` and `Q.key` are unchanged.
  - `inA` and `gap` fall where they did.
- **Case IDs.** The `${inBacklog ? 'DRAG-4.41' : …}` titles are fine.
  - DRAG-4.41's Then says "The stages, the cue and the resets are as in any column (DRAG-4.20/.21/.22)", so putting only DRAG-4.41 on the Backlog dwell, cue, reset and `popDueAt` tests matches the case.
  - The column rows keep their earlier IDs (DRAG-1.4, 4.19, 4.20, 4.22).
  - The qualified IDs in the two comments are the sanctioned pointer, not provenance.
- **Title reader.** `scripts/check-docs/extract.mts::titlePieces` and `openingsOf` read a template with a conditional substitution, so the IDs stay visible to the catalog tooling. `describe.each` titles with `$list` are fine.
- **Titles against bodies.** Every retitled test matches its assertions.
  - "still locked in the list" asserts `contextKey` is `L.key`.
  - "leaving the list mid-cue" asserts the `gap` sample, a null hover, `contextKey` `L.key`, and the pop-out `popDueAt`.
  - "the list entered again" asserts `contextKey` `L.key`.
- **useBoardDnd.test.ts.**
  - The header comment ("It runs in a merged column and in the Backlog list alike") matches the `describe.each` rows.
  - The `dragOverP` comment ("the list of X, P and Q") is accurate for both rows.
  - The cancel test's `contextKey: listKey` matches each row.
- **Other rules.** `makeItem` is used for items, and there are no directives, wiki pointers or provenance.

**Consider**
1. **popSession.test.ts, standalone "DRAG-4.41: in the Backlog list the zoom keys on the named relation…" (about line 327).** The Backlog row of the nested test "holding it through the cue zooms straight into the named Card’s Descendants layer, wherever the bare cursor happens to be" now asserts nearly the same thing: the named Card, whatever the cursor is over. The standalone test adds two cards, the `before` side, and a cursor below both. Either keep it for that geometry, or fold the `before`/second-card case into the new `describe.each` and drop it. It also re-spells `'status:backlog'` as a literal, where the new code uses `statusRegionKey('backlog')` and `client/src/components/workflow/AGENTS.md` says to import region keys. The same file already imports `statusRegionKey`. Its local `inBacklog` array shares a name with the new row field, which is harmless but easy to misread.
2. **Titles that say "list" for column A.** The column A rows now read "still locked in the list", "leaving the list mid-cue" and "the list entered again". That is accurate, since the fixtures call a column, sub-row or status list a card list. But the outer describe is still titled "locked column/sub-row: the named-card zoom-in candidate" and its lead comment (lines 237-242) describes only a column or sub-row. That outer title and comment were already out of step with the Backlog standalone test, so this is not new. If the describe is retitled for the Backlog list, make the title and comment cover it.

Tree reviewed: db06f26d

**Disposition (QA Engineer):**
- **Consider 1:** taken in part. The standalone test stays: the Test Reviewer's dissection below counts on it for the `before` side and the second Card. Its `'status:backlog'` literal is now `statusRegionKey('backlog')`, and its local `backlog` and `inBacklog` are now `list` and `inList`.
- **Consider 2:** taken. The outer describe is now "a locked card list: the named-card zoom-in candidate", and its lead comment names the Backlog list beside a column or sub-row.


### Test Reviewer, Phase 8 batch 6, dissection of DRAG-4.41's clock tables, on tree `db06f26d163ee2f7fa086617d7c151a402a36c36` (HEAD `e9505cf4`)

Test Reviewer: dissection of the changed client tests for DRAG-4.41, tree db06f26d. I read the patch `s2b6-clock-w.patch`, both files as they stand now, and the fixtures (`client/src/test/popFixtures.ts`, `client/src/test/dragFixtures.ts`). I read them against DRAG-4.41, 4.19, 4.20, 4.22 and 1.4, and wiki board-drag-interaction §2 and §6.1. Nothing was run. The brief gave background and carried no argument for a verdict.

Summary: the Backlog rows prove DRAG-4.41's stages and resets directly, in a `status:backlog` region. With the surface tests already confirmed in `tests/ui/drag-backlog-list.spec.ts`, DRAG-4.41 is now proved whole. The column rows still prove every case they carried before. No regression.

#### DRAG-4.41: proves the case, whole

**What the Backlog rows set up.**
- Backlog row of `popSession.test.ts` (`describe.each` at :252-260, "in the Backlog list"):
  - The region is `status:backlog` at A's rect (:250).
  - Column A is left out of `cards`, so A can't be what the session finds.
  - P and Q are Descendants regions whose parent is the Backlog list (:251).
  - The Given "X locked in the Backlog column": every test starts `startPopSession(L.key)`, with L the Backlog list.
  - `inA` (50, 200) lies below both P (y 10-110) and Q (y 120-180). So every assertion that the hover is on P or Q is a named-relation result with the cursor off the Card. If the list keyed on the Card under the cursor, as the Done list does, the hover would be null and every row would fail. The rows can't pass falsely on the Done path.
- Backlog row of `useBoardDnd.test.ts` (:290-299): the DOM region is `status:backlog`, and X, P and Q are `status: 'backlog'`, `workphaseId: null`. Its cancel test's re-pickup asserts `contextKey: listKey` (:389-390), which shows the drag runs locked in the Backlog list.

**Clause by clause.** All `popSession.test.ts` titles below are in the describe "locked column/sub-row: the named-card zoom-in candidate > in the Backlog list".
- **Stages, as DRAG-4.20 has them.**
  - The dwell, then the cue on the named Card, still locked: `popSession.test.ts:261`, "DRAG-4.41: holding the named relation past the dwell shows the cue phase, still locked in the list — nothing pops on the dwell alone". It asserts phase `dwell` on P/after at 0, then `cue` at DWELL with `since` still 0, and the context still the Backlog list.
  - The schedule: `:319`, "DRAG-4.41: popDueAt schedules the dwell-end milestone first … then the final pop once the cue has started" (DWELL, then DWELL + CUE).
  - The zoom, wherever the cursor is: `:269`, "DRAG-4.41: holding it through the cue zooms straight into the named Card's Descendants layer, wherever the bare cursor happens to be". At DWELL + CUE the context is P's Descendants key and the hover is null.
  - At the surface: the "nothing new shown" during the dwell, the cue's look and the locked-layer visuals, in the `drag-backlog-list.spec.ts` zoom loop as confirmed on 1589ded9.
- **The cue, as DRAG-4.21 has it.** Surface only, in the same loop, as confirmed. Nothing in this change touches it.
- **Resets, as DRAG-4.22 has them, each from a cue running on P/after:**
  - A different card named: `:276`, "DRAG-4.41: a different named card resets the hold from the dwell, even mid-cue". The hover moves to Q in phase `dwell`, with `since` = DWELL + 20: the cue is gone and a fresh dwell has started.
  - The same card on its other side: `:284`, "DRAG-4.41: the same card on its other side resets the hold too". The hover is P/before in phase `dwell`, with `since` = DWELL + 20.
  - Leaving the list: `:292`, "DRAG-4.41: leaving the list mid-cue clears the cue at once, and nothing counts toward a zoom in but the pop-out". At `gap` (110, 200), outside the list, the hover is null at once and the context is still the Backlog list. `popDueAt` is the pop-out deadline alone.
  - The pop out: `:304`, "DRAG-4.41: a pop out leaves nothing of the hold, so the list entered again starts a fresh dwell". After the pop out the session equals a fresh Board session. Re-entering pops back into the Backlog list, and a fresh dwell starts at `back + IN`, so nothing carried over.
  - The cancel: `useBoardDnd.test.ts:372`, "useBoardDnd: the row a drag names in the Backlog list when only the carried copy changes > DRAG-4.41: a cancel leaves no clock counting toward a zoom in, and the next pickup holds nothing". Before the cancel a hover is running with timers pending. After it the session is null with no timer left. The next pickup, held through dwell + cue, has no hover in the Backlog list and sends no `moveItem`. That also covers "a cancel ends the drag with no request; the next pickup starts with fresh clocks".
- **The named Card is zoomed into, on both sides:** the standalone `popSession.test.ts:327` (B1/after, B2/before, cursor below both), unchanged, with the surface loop.
- **A release before the cue completes commits the reposition by the named neighbor:** surface, as confirmed. The test is "DRAG-4.41: X in its own Backlog list, released while the cue runs on B2 (before), is placed before B2 and attaches nothing".

**A reading Nathan can check.** DRAG-4.22's trailing paragraph covers what a release commits after a reset: the relation named at that moment, or the Board-layer meaning after a pop out. I read those as the Backlog list's release rules, not as resets. A release reads the relation named when it happens, whatever the clocks hold (wiki §6.1, "A release before the pop commits the reposition"). The surface release test proves that for the Backlog list. The Board-layer release after a pop out belongs to the Backlog list's Board-layer cases, not to DRAG-4.41. This matches the 0db5923b dissection's scope for the resets. If Nathan reads "the resets are as in any column" as also taking in those release clauses, the release after a card or side change in the Backlog list has no test of its own.

#### DRAG-4.19, DRAG-4.20, DRAG-4.22 and DRAG-1.4: the column rows still prove what they carried

The column row passes `L = A` and `cards = withCards`, the same inputs as before. Every assertion is unchanged, with `L.key` resolving to `A.key`.
- `popSession.test.ts:261`, "in column A > DRAG-1.4, DRAG-4.20: holding the named relation past the dwell shows the cue phase, still locked in the list — nothing pops on the dwell alone": proves DRAG-4.20's dwell-then-cue order, and DRAG-1.4's "a named card held less than the full hold never zooms".
- `:269`, "in column A > DRAG-4.19, DRAG-4.20: holding it through the cue zooms straight into the named Card's Descendants layer, wherever the bare cursor happens to be": proves DRAG-4.19's "the named Card, wherever the cursor is" and DRAG-4.20's zoom when the cue completes.
- `:276` and `:284`, "in column A > DRAG-1.4, DRAG-4.22: …": prove DRAG-4.22's resets on a different card and on the other side, and DRAG-1.4's "brief naming never accumulates".
- `:292` and `:304`, "in column A > DRAG-4.22: …": prove the pop-out reset and the fresh dwell on re-entry.
- `:319`, "in column A > DRAG-4.20: popDueAt schedules …": the same body, moved into the `describe.each`.
- `useBoardDnd.test.ts:372`, "useBoardDnd: the row a drag names in a merged column when only the carried copy changes > DRAG-4.22: a cancel leaves no clock counting toward a zoom in, and the next pickup holds nothing": same setup and assertions as before (merged column `a`, the region `column:a`).

The titles' "column" → "list" in three places changes no claim, since column A is a list. Each `it` title still starts with its IDs and no stamp is on a describe, so the README's rule holds row by row.

#### Corrections after a red run

None in the brief.

#### Held-off cases

None.

#### Proposed mappings

None new. Form (b), which Nathan chose, is now in the tests. For the Reconciler, once Nathan accepts this verdict:
- DRAG-4.41 to `Automated`.
- Its Automation line: `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/popSession.test.ts`, `client/src/components/workflow/useBoardDnd.test.ts`.

#### Cost verdicts

None. The added rows are Vitest runs of the pop machine and the hook under fake timers, with no wall-clock cost to judge.

#### Deferred

None.

Files:
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\popSession.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\useBoardDnd.test.ts
- c:\Users\natha\Dev\KanbanApp\client\src\test\popFixtures.ts
- c:\Users\natha\Dev\KanbanApp\client\src\test\dragFixtures.ts
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-4-attach-and-stub-placement.md
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-backlog-list.spec.ts

**Disposition (QA Engineer):** nothing to act on in the tests. The Code Reviewer's fixes after this pass change no Given or assertion: a key spelled through `statusRegionKey`, two local renames and the outer describe's title, so this verdict stands for them (the coverage workflow's equivalent-change row). For Nathan: the reading on DRAG-4.22's release clauses above.

### Code Reviewer, Phase 8 batch 6, DRAG-4.41's clock tables, confirming pass, on tree `cc4caea29e141adbf54e71ef6f6d4fce0ab0cea5`

Confirming pass on tree cc4caea2: both Considers are resolved, and nothing new came in. I read the file at the current tree; I did not open the patch.

1. **Standalone DRAG-4.41 test (about line 327): resolved.** It uses `statusRegionKey('backlog')` instead of the `'status:backlog'` literal, and `statusRegionKey` is imported from `./dragRegions` at line 3. The locals are now `list` and `inList`. No leftover `backlog` or `inBacklog` local remains in that test. The `inBacklog` that remains is the `describe.each` row flag, which is a different thing. The `list` local doesn't clash with the `list` field of the `describe.each` rows, since those sit in a separate scope.
   - The test still earns its place. It covers the `before` side and a second Card, and the `describe.each` Backlog rows don't.
   - Its title and assertions agree: both Cards are entered by the named Card with the cursor below both, and the zoom lands on the named Card.

2. **Outer describe title and lead comment (lines 237-243): resolved.** The title is "a locked card list: the named-card zoom-in candidate". The lead comment names "A locked column, sub-row or Backlog list". It says the zoom lands in the named Card's Descendants layer with no stop at the Card, and it points to the Done list as the exception below. The Done describe at line 359 follows and says the same: Card under the cursor, the named relation plays no part. No claim is stale against the code.

3. **New from the fixes: nothing.** The comment above the `describe.each` (lines 247-249) is accurate: the Backlog list is built at `A.rect`, so its points and keys read the same as in column A. The imports are all used. The `DRAG-4.41` prefix on the Backlog rows is unchanged.

Tree reviewed: cc4caea2. No findings.

**Disposition (QA Engineer):** nothing to act on.

### Code Reviewer, Phase 8 batch 7, the new tests, on tree `3724e7431f9e14972a385b7f6da286ebcb6f7b1e` against HEAD `a5c23460`

Review of tree 3724e743 against HEAD a5c23460. The brief carried no reasons, so I judged the diff alone. I found 1 Fix and 3 Consider items, and no problems in the `emptyBodyPoint` move. I read the patch, the three changed files, `tests/AGENTS.md`, `code-comments.md`, `comment-truth.md`, `code-readability.md`, the DRAG-3.44 and ATT-1.27 case text, and the `expectDoneLook`, `dropLineOn`, `releaseHeld` and `awaitDragContext` helpers.

**Fix**

1. `C:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts:26-27`. The rule is `comment-truth.md`: a comment that says what the code doesn't bear out.
   - The file header says these tests "read which rows carry [the done look], through `boardDragSurface.ts::expectDoneLook`".
   - The new `expectCopies` (lines 130-146) reads the done look itself, with its own `drawn.locator('[data-done]')` count. It does this for the ghost and for the carried copy, and `expectDoneLook` is not involved.
   - The header is now only partly true.
   - Fix: reword it so it names both reads. For example, "through `expectDoneLook`, or for the carried copy through the same `data-done` attribute".

**Consider**

2. `C:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts:130-146`. The rule is `tests/AGENTS.md`, "Never hand-roll … a read … that a helper already does".
   - `expectCopies` repeats `expectDoneLook`'s `[data-done]` count and its message wording.
   - `expectDoneLook(page, [item], {…})` could cover the ghost in the Stub form, because it has exactly one row in scope.
   - It can't cover the carried copy. A shared lower-level read (a "done look of this locator" helper in `boardDragSurface.ts`) would keep a single place that knows the attribute.
   - The `expectCopies` comment doesn't say that only Stub-form rows carry `data-done` (`StubRows.tsx::StubBody`), so "done = false" on a shortCard passes with nothing drawn at all. One clause saying so would keep the comment true. Whether the check proves its case is the Test Reviewer's call.

3. `C:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts:153`. The rule is `code-readability.md`, on shapes that repeat.
   - `projectSidebar: { openBoard(name: string): Promise<void> }` is written inline.
   - The repo already has `ProjectSidebarPage` as a type import (`tests/helpers/dragTargetScenario.ts`, `projectTreeDrag.ts`).
   - `boardDragScenario.ts::openBoard` writes a near-identical inline shape. Importing `type ProjectSidebarPage` would give one name.

4. `C:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts:238-252`. This is a judgment call on duplication.
   - The ATT-1.27 test repeats the seed for A and V, the `seedDragTuning(CARRY)` call, the Given checks for A and V, and the `openBoard` call, all of which `seedCarriedStubs` does.
   - It differs only by seeding D (Done) in place of P.
   - Extracting an A and V seed helper that both tests call would stop the two Givens drifting apart.

**Confirmed clean**

- Titles: the DRAG-3.44 loop and V tests, and the ATT-1.27 V test, each start with a qualified case ID and match their assertions. The pickup, Done-list, A-section and V-into-P steps line up with the five bullets of the case. The check-docs title rule is out of scope, and the brief says lint is clean.
- Comments: the `CARRY`, `pickUpStub`, `zoomInto` and `seedCarriedStubs` comments and the inline step comments are true to the code. They carry no provenance. The only case ID is the qualified `DRAG-3.44` in the `seedCarriedStubs` comment, which is allowed.
- The `zoomInto` claim about the Done list's zoom keying on the Card under the cursor matches `components/workflow/AGENTS.md` and `popSession.ts::zoomCandidate`.
- The `emptyBodyPoint` move: the body is unchanged, and its comment still holds in its new home. No other file references the old local copy or `StatusListName`, apart from the story plan. The plan's transient lines 1451, 1590 and 1610 name them, and it's not mine to edit.
- No comment-truth issue or stale `AGENTS.md` or guide listing for `boardDragScenario.ts` or `stub-done-look.spec.ts`.

Not mine to act on: the DRAG-3.44 and ATT-1.27 test-plan entries still read "Open" with "Automation test: —". Updating them is the test-plan owner's job.

Tree reviewed: 3724e743.

**Disposition (QA Engineer):**
- **Fix 1:** taken. The header now names `expectDoneLook`, and `expectDrawnDone` for a drag's ghost and carried copy.
- **Consider 2:** taken. `boardDragSurface.ts::expectDrawnDone(row, done, name)` is the one read of `data-done`; `expectDoneLook` calls it with the same message, and so does `expectCopies`. Its comment says a shortCard never carries the attribute.
- **Consider 3:** taken, `type ProjectSidebarPage`.
- **Consider 4:** declined. The two tests carry different cases' Givens (DRAG-3.44's P with S and T, ATT-1.27's D with none), and the part they share is three seeds and three checks.
- The plan lines it names are earlier Review log entries, quoted as they were.

### Test Reviewer, Phase 8 batch 7, dissection of the new tests, on tree `3724e7431f9e14972a385b7f6da286ebcb6f7b1e` (HEAD `a5c23460`)

Review of tree 3724e743 (HEAD a5c23460): the four new tests in tests/ui/stub-done-look.spec.ts

ATT-1.27 is now proved whole. DRAG-3.44 is not yet: its tests prove every done-look clause, but they leave two test gaps, both in the spec's `expectCopies` checks.

I read the cases, then wiki board-drag-interaction §5a and §10, item-attachment §12 and item-status §5, then the spec and the diff, then the helpers. The helpers were boardDragSurface.ts (`releaseHeld`, `expectDoneLook`), dragGesture.ts, boardDragScenario.ts (`emptyBodyPoint`, `gapBeside`, `columnKeyOf`), boardLocators.ts and overflowTree.ts (`dropLineOn`). I read no app source. The brief states what the tests are meant to cover and argues for no verdict, so it is in form.

#### DRAG-3.44: Test gap (two clauses). The other clauses are proved.

What is proved, in tests/ui/stub-done-look.spec.ts:
- **Given.** `seedCarriedStubs` checks the saved rows: P is done with no workphase, A is active in Todo, S and V are attached with own status active, and T is attached with own status done. It also checks the board: P is in Done, A is in Todo, S and T are drawn as done and V plain.
- **First bullet** (S picked up, both Stub rows in P's section drawn as done). Proved by the loop test "DRAG-3.44: S, own status active, carried out of Done Card P's section, … with no done look in A's section". `pickUpStub` waits for P's Descendants context. Then `expectCopies(…, 'stub', true)` checks three things: the copy's `data-drag-overlay-form` is `stub`, the ghost row is not an article, and both have one `[data-done]`.
- **Second bullet, done-look half** (in the Done column, no done look). Proved by the same test. The drag holds in the Done list's empty body under `statusRegionKey('done')`, and both copies are checked to have zero `[data-done]`.
- **Third bullet** (pops out to Board, into A's column, zooms into A; Stub rows again, neither drawn as done). Proved by the same test. It waits for the Board layer (context null), then `zoomInto` waits for Todo's key, the drop line on A and A's Descendants. Then `expectCopies(…, 'stub', false)`. A ghost left in P's section would read done there, so this check also confirms where the ghost is.
- **Fifth bullet** (V from A's section into P's: no done look in A's, drawn as done from the zoom into P). Proved by "DRAG-3.44: V, own status active, carried out of Active Card A's section into Done Card P's, …". It checks `'stub', false` right after pickup in A's section, then `'stub', true` once P's Descendants context is reached. A ghost left in A's section would read plain, so this check also confirms where the ghost is.
- **"At every point the ghost and the carried copy are drawn alike."** Every check above reads both copies together. I read "every point" as the points the bullets name. No ghost or copy check runs at the Board or Todo-column layers between them. I raise no case gap on this, but the Test Planner may want to confirm that reading.

**Test gap 1: second bullet, "both copies are shortCard".** Applies to the loop tests "DRAG-3.44: S, …" and "DRAG-3.44: T, …", via `expectCopies(page, stub, 'short-card', false)`.
- The copy's form is pinned by `data-drag-overlay-form`.
- The ghost is only checked to be an article. A full-height Card ghost would pass. drag-7-hierarchy-modal.spec.ts line 611 notes exactly this: a full Card is also an article.
- The suite already has the missing check in `expectForms` in tests/ui/drag-8-carried-branch.spec.ts (lines 872-877). It checks the ghost's `dragBoxOf` height against `SHORT_CARD_HEIGHT_PX` or `STUB_ROW_HEIGHT_PX` from client/src/components/cardMetrics.
- `expectCopies` should add that height check for both forms. That would also make the Stub-row form of the ghost exact in every other bullet.

**Test gap 2: fourth bullet, "both its copies are drawn as done there" (in A's section).** Applies to "DRAG-3.44: T, own status done, … and as done in A's section", via `expectCopies(page, stub, 'stub', doneInA)`.
- The ghost is read as `itemRow(page, item.id)`, anywhere on the page.
- For T the expected look is done whether the ghost is in A's section or still in P's. So unlike S and V, the done look doesn't show where the ghost is.
- The Descendants context the test waits for is the drag machine's report, not where the ghost is drawn. "There" is not asserted.
- Fix: give `expectCopies` a scope and read the ghost inside the target Card's row, e.g. `itemRow(itemRow(page, c.a.id), stub.id)`. P's row would be the scope at pickup and for V's zoom. Scoping the Done-list check to `column(page, 'Done')` would make the second bullet exact the same way.

Optional, not a gap: for the plain checks, also assert that the ghost and the copy show the Stub's title. Then a ghost drawn with no body could not pass as plain. The done checks in the same tests already show the ghost draws its body, so I don't raise it.

#### ATT-1.27: Proves the case (now whole)

- **V Given.** Proved by "ATT-1.27: V, an Active Stub carried out of Active Card A's section and released under Done Card D, in D's list of Stubs, is drawn as done from the release, while V is pending, and after its answer lands".
  - It checks the saved rows: D is done with no workphase, A is active in Todo, and V is attached to A with own status active. On the board, D is in Done, A is in Todo and V is plain in A's section.
  - The When: V is carried out of A's section to the Board layer and zoomed into D's Descendants through the Done list. It is released with the shared `releaseHeld`, as the plan asks.
  - "From the release V is drawn as done": `releaseHeld` holds the move's answer and confirms V's row has `data-pending="true"`. Inside `whilePending`, `expectDoneLook(itemRow(page, d.id), [v], { V: true })` checks that V is drawn once, visible, in D's list, and done.
  - "Stays drawn as done when the answer lands": after `releaseHeld` sees the pending mark clear, the same `expectDoneLook` runs again. The test also confirms on the server that V is attached to D.
- **P and E Givens.** Proved by the two earlier ATT-1.27 tests in the same file, as the brief says. I re-read both against the Then and they still match: P's S1 and S2 are drawn as done during the pending window and after the answer, and E's W is plain in both.

#### Corrections after a red run
None in this brief.

#### Held-off cases
None.

#### Proposed mappings
- ATT-1.27: `tests/ui/stub-done-look.spec.ts`, by all three ATT-1.27 tests, one per Given.
- DRAG-3.44: `tests/ui/stub-done-look.spec.ts`, by the S and T loop tests and the V test, once both test gaps above are closed. Not before.

#### Cost verdicts
None proposed. Each DRAG-3.44 test runs one full carry with short clocks (`CARRY`), and there are no redundant tests.

#### Deferred
None.

Files:
- c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts
- c:\Users\natha\Dev\KanbanApp\tests\ui\drag-8-carried-branch.spec.ts (the existing `expectForms` height check, lines 872-877)
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-3-card-column-bands.md
- c:\Users\natha\Dev\KanbanApp\docs\test-plans\item-attachment\att-1-free-attached-state.md

**Disposition (QA Engineer):** both gaps closed in `expectCopies`. It now takes a scope (P's row, the Done column or A's row), checks the ghost is drawn once on the board and once in that scope, and checks the ghost's height against `cardMetrics.ts`'s Stub-row or shortCard height, as `expectForms` does. The optional title check is not taken. For Nathan or the Test Planner: the reading of "at every point" as the points the bullets name.

### Code Reviewer, Phase 8 batch 7, confirming pass, on tree `63d0123e6f23248ac54c69a4bbb4d0f102a292b2`

Confirming pass on 63d0123e (earlier review on 3724e743): all three findings are resolved and nothing new came in.

- **Fix 1 (file header): resolved.** The header at `tests/ui/stub-done-look.spec.ts` lines 35-37 now says the specs read the look through `expectDoneLook`, and for a drag's ghost and carried copy through `expectDrawnDone`, "which reads the same attribute". Both claims match the code.
- **Consider 2 (repeated `[data-done]` read): resolved.** `expectDrawnDone(row, done, name)` is exported from `tests/helpers/boardDragSurface.ts` (line 259). `expectDoneLook` (line 252) and `expectCopies` (lines 195-196) both call it. The message text keeps its form, "<name> is drawn as done/plain".
  - Its comment's claims hold. `client/src/components/StubRows.tsx` line 41 sets `data-done` on the Stub row title, and `client/src/components/workflow/AGENTS.md` line 423 says it is "absent otherwise". A shortCard has no Stub-row title, so it reads plain.
  - The module header at `boardDragSurface.ts` line 30 already covers it ("such as a Stub row's done look").
- **Consider 3 (inline sidebar shape): resolved.** `seedCarriedStubs` now takes `ProjectSidebarPage`, imported as a type from `../pages/ProjectSidebarPage`.
- **Consider 4: declined, accepted.** The two tests carry different cases' Givens, so I'm not raising it again.

New code checked:
- The `expectCopies` comment (lines 179-182) matches its body. Four claims were read against the code:
  - The ghost is drawn once on the board (`itemRow(page, …)` count 1).
  - The ghost is drawn inside `scope` (`itemRow(scope, …)` count 1).
  - Its form is read from the article match, and its height from `STUB_ROW_HEIGHT_PX` or `SHORT_CARD_HEIGHT_PX`.
  - The copy's form is read from `data-drag-overlay-form`.
- `itemRow` takes `Page | Locator`, so passing a scope is supported, and `boardLocators.ts` documents that.
- `dragBoxOf`, `STUB_ROW_HEIGHT_PX` (24) and `SHORT_CARD_HEIGHT_PX` (96) all exist and are exported where the spec imports them. The spec already imports from `client/src` (`dragRegions`), so the new import isn't a new kind of dependency.
- The call sites pass a scope that fits each Given and DRAG-3.44 test title. That means P's row for S and T in P's section, the Done column for the shortCard, A's row for A's section, and P's row for V after the zoom into P.
- `Locator` and `ProjectSidebarPage` are imported as types and used.
- No stale comment or title found.

Tree reviewed: 63d0123e. No findings.

**Disposition (QA Engineer):** nothing to act on.

### Test Reviewer, Phase 8 batch 7, confirming pass, on tree `63d0123e6f23248ac54c69a4bbb4d0f102a292b2` (HEAD `a5c23460`)

Confirming pass on tree 63d0123e (HEAD a5c23460) for the gaps from my dissection on tree 3724e743. I read the patch at C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\s2b7-fixes.patch, c:\Users\natha\Dev\KanbanApp\tests\ui\stub-done-look.spec.ts and c:\Users\natha\Dev\KanbanApp\tests\helpers\boardDragSurface.ts. I re-read the DRAG-3.44 Then in c:\Users\natha\Dev\KanbanApp\docs\test-plans\board-drag-interaction\drag-3-card-column-bands.md before reading the tests.

**Gap 1: closed.** DRAG-3.44, second bullet, "both copies are shortCard". Tests: `tests/ui/stub-done-look.spec.ts`, "DRAG-3.44: S, own status active, carried out of Done Card P's section, through the Done list and Board into Active Card A's section, …" and the matching T test. At the Done-list point, `expectCopies(page, stub, column(page, 'Done'), 'short-card', false)` checks three things:
- the carried copy's `data-drag-overlay-form` is `short-card`;
- the ghost is a Card article;
- the ghost's `dragBoxOf` height equals `SHORT_CARD_HEIGHT_PX`.

So both copies are now pinned as shortCard, not just as an article. The same height check pins the Stub-row form at every other point (`STUB_ROW_HEIGHT_PX`, and not an article). That strengthens the first, third and fourth bullets' "Stub rows" too. The check reads the form the same way as `drag-8-carried-branch.spec.ts::expectForms`.

**Gap 2: closed.** DRAG-3.44, fourth bullet, "both its copies are drawn as done there", for T in A's section. Test: `tests/ui/stub-done-look.spec.ts`, "DRAG-3.44: T, own status done, carried out of Done Card P's section, through the Done list and Board into Active Card A's section, … and as done in A's section". The ghost is now `itemRow(itemRow(page, c.a.id), stub.id)`. It must have count 1 in A's row, and T's row must have count 1 on the whole page, so the row read is the only T row and it sits in A's section. `expectDrawnDone(ghost, true, 'the ghost')` then reads `[data-done]` inside that row. The other points are scoped the same way: P's row at S's and T's pickup, the Done column at the Done list, A's row at V's pickup and P's row after V's zoom into P. So "in P's section", "in A's section" and "from the zoom into P" are also read where the Then puts them.

**DRAG-3.44: proves the case whole.** Clause by clause, all in `tests/ui/stub-done-look.spec.ts`:
- Bullet 1, S at pickup: both copies are Stub rows in P's section, drawn as done. Asserted by the S test's first `expectCopies` (scope: P's row; `stub`; `true`).
- Bullet 2, S in the Done column: both copies are shortCard, with no done look. Asserted by the S test's second `expectCopies` (scope: the Done column; `short-card`; `false`).
- Bullet 3, S zoomed into A: both copies are Stub rows, and neither is drawn as done. Asserted by the S test's third `expectCopies` (scope: A's row; `stub`; `false`).
- Bullet 4, T carried the same way: both copies are drawn as done in A's section. Asserted by the T test's third `expectCopies` (scope: A's row; `stub`; `true`).
- Bullet 5, V: no done look in A's section, then drawn as done from the zoom into P. Asserted by "DRAG-3.44: V, own status active, carried out of Active Card A's section into Done Card P's, …", in its two `expectCopies` calls (scope: A's row, `false`; then P's row after `zoomInto` has waited for P's Descendants context, `true`).
- Closing sentence, the ghost and the carried copy drawn alike at every point: every `expectCopies` holds both copies to the same `form` and the same `done`.

**Regressions: none.**
- `expectDoneLook` now calls `expectDrawnDone(row, expected[title], title)`. It reads the same `row.locator('[data-done]')` with the same `toHaveCount(done ? 1 : 0)` and the same message text, `${title} is drawn as done|plain`. The count, visible and flat checks before it are unchanged, and so is its signature.
- The ATT-1.24 test, the three ATT-1.27 tests in `tests/ui/stub-done-look.spec.ts`, and the DRAG-7.36 test that calls `expectDoneLook` therefore observe exactly what they did before.
- `seedCarriedStubs` now types `projectSidebar` as `ProjectSidebarPage`. That is a type change only.
- No test title changed.

**Disposition (QA Engineer):** nothing to act on.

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
  - **A failed workphase create no longer reloads the board, and keeps its draft** (Nathan, 2026-12-07, his option A). The add form's drafts moved from `useWorkphaseManagement.ts` into `WorkphaseManagerPanel.tsx`, and every board reload unmounts the panel. So `handleCreateWorkphase` answers whether it made a workphase, and `BoardView.tsx` reloads only after one that did. Before, a failed create reloaded anyway, and the reload kept the typed name only because the drafts lived above it. Three small differences remain: closing the workphase panel now drops an unsent name; a create whose answer never arrives (the server made it, the response was lost) isn't on the board until the next reload; and `handleCreateWorkphase` answers before the reload finishes (`void loadBoard()`), so the panel clears its draft first and the reload then unmounts it. No wiki or test-plan rule says any of them. **Nathan, 2026-12-09: drop** the three differences: implementation, with no rule.
  - **The workphase notice stays in `BoardView.tsx`.** It is set after a delete's reload, which unmounts the panel, so it can't move into it. The Inbound entry named the drafts alone. **Nathan, 2026-12-09: drop**: implementation.
  - **The new Vitest tests carry no case IDs:** `dragPickup.test.ts`, `HierarchyModalContext.test.ts` and `WorkphaseManagerPanel.test.tsx`. The hook's pickup cases in `useBoardDnd.test.ts` (DRAG-1.36, 2.11, 2.12, 2.23, 8.x) stay where they are, still reaching the pickup through the hook. Only that file's header comment changed. Moving them down to the pure module would change an ID-bearing test's setup. **Nathan, 2026-12-09: drop**: implementation.
  - **ID-bearing Vitest changes:** none.
- **Phase 4, the Backlog list's drag (Coder).**
  - **The side highlight and the zoom needed no code of their own.** The live line and the zoom clock already read the named neighbor in every card list (`dragCollision.ts::namedAnchorFor`, `popSession.ts::namedCardCandidate`). What changed is the Backlog list's shuffle: its rows now slide, so the named neighbor is the ghost's, as in a column. DRAG-4.41's Vitest pins it. **Nathan, 2026-12-09: closed**: nothing to rule.
  - **The Done list's outer-body bound waits for Phase 5,** as the plan orders it, though Phase 1 has written it. `boundedByOuterBody` names the Backlog list alone until then. **Nathan, 2026-12-09: closed**: Phase 5 built it.
  - **An empty Backlog list's reservation is now the empty-region shape (`'empty'`), not the empty Done list's (`'none'`).** They draw the same, one bordered "Move to Backlog" zone, and differ only in name. **Nathan, 2026-12-09: drop**: implementation.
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
    - **Not caused by the change:** ten other failures in the 4-worker area run (DRAG-4.40/5.20 B13, DRAG-1.16, DRAG-6.5, DRAG-6.8, DRAG-6.9, DRAG-5.19/5.24 and DRAG-2.22). Run again by themselves at 2 workers, all 41 tests in those blocks passed. **Nathan, 2026-12-09: drop**: they didn't recur in Phase 5's or Phase 6's area runs.
- **Phase 5, the Done list (Coder).**
  - **The Done list draws no side highlight because its locked context collides with its container alone** (`dragCollision.ts::resolveBoardCollisions`, `rowsNamed`). dnd-kit's `over` there is never a row, so no row is named. One seam then covers the blue line, the pop machine's named relation and the release, which already ignored the anchor in this list. Leaning: implementation, with no rule of its own. **Nathan, 2026-12-09: drop**: implementation.
  - **The zoom keys on the Card under the cursor wherever `offersNoPlacement` holds,** since wiki §6.1's Planned passage gives the reason that the list's cards don't make room for the carried card. The Card is found by containment against the Descendants regions the drag already measures. So the ghost (the carried item is Cycle-forming to itself), an invalid target and a Card scrolled out of view register none, and the cursor over them starts nothing. **Nathan, 2026-12-09: drop**: implementation.
  - **Two items previewed into the Done list at once read newest created first, and the server's stamps can order them the other way** (from `/code-review`, pre-existing). Both have no `completedAt`, so the tie-break is by creation. The server stamps each write as it lands, so when the second answer arrives the pair can swap. The old order had the same gap the other way round (oldest created first). No wiki rule orders two pending previews. Leaning: leave it. **Nathan, 2026-12-09: drop**: implementation, with no rule. It needs two drops before the first answer, and a refresh shows the right order.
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
  - **The carried Stub, at a Card's Descendants layer, reads by the parent its projection resolves to** (`DescendantsProjection.resolved`), not its placement's. Mid-drag a section's placement keeps the origin's parent, or the Card for an item from outside (`placement.ts::placementFor`), while the ghost is drawn at the projected depth. So a ghost set one level in, under a Stub completed under an Active Card, is drawn as done there, as wiki §5a's "the Attached ancestors it would have there" reads. Leaning: implementation, with no rule of its own. **Nathan, 2026-12-09: drop**: implementation.
  - **Over the depth cap, the ghost still reads by the projected parent,** though a release there commits nothing (from `/code-review`). The ghost is drawn at that depth, with the invalid cue, so it can be drawn as done beside it. No wiki rule says which. Leaning: leave it. **Nathan, 2026-12-09: drop**: implementation, with no rule. It shows only mid-drag, beside the invalid cue, and saves nothing.
  - **The done look's test hook is `data-done`,** on `StubBody`'s title, set from the same condition as the look and absent otherwise (the QA Engineer asked, 2026-12-09), so a test needn't read the placeholder's classes. `workflow/AGENTS.md`'s test-surface list names it. **Nathan, 2026-12-09: closed**: done.
  - **Checks, on tree `c3d115d8`:** the gate green (server 1600 passed, 1 skipped; client 1213 passed; `check:e2e-areas` 483 tests, 0 findings). `DRAG ATT`, after smoke: 403 passed, 20 skipped, 0 failed, 0 flaky, 380 s (`tests/output/coder-s2p6-areas.json`). No Playwright test broke.
  - **The written row still carries the wire's `effectiveStatus`,** and `itemWriteReconciliation.ts::withPlacedFields` still holds it with the row's status. Nothing draws it. It stays on the item type, which the contract test holds to the wire. **Nathan, 2026-12-09: closed**: as planned.
  - **ID-bearing Vitest changes:** none changed. **New tests carrying IDs** (for the Test Reviewer):
    - ATT-1.24: `itemListOps.test.ts` (the reader over the case's board) and `KanbanCard.test.tsx` (a Card's section, and a Backlog Stub drawn as an Active one);
    - ATT-1.25 and ATT-1.26 (`it.each`, both givens, both answer orders): `itemWriteReconciliation.test.ts`, folding the answers and reading the reader;
    - ATT-1.27: `itemListOps.test.ts`, the three givens' pending placements;
    - DRAG-3.44: `itemListOps.test.ts` (a describe, three tests: S, T and V at their ghosts' placements) and `KanbanCard.test.tsx` (the carried copy in its Stub form, and no done look as a shortCard);
    - DRAG-7.36: `HierarchyModal.test.tsx` (`it.each`, P Active and P Done) and `KanbanCard.test.tsx` (the overflow row draws none).
    - **Untagged:** `lib/effectiveStatus.test.ts`; in `itemListOps.test.ts`, "reads no row's own `effectiveStatus`…" and the carried item read by its projected parent; in `KanbanCard.test.tsx`, the static rows under the hierarchy modal's backdrop.
- **Phase 4, the Backlog list's spec (QA Engineer).**
  - **A readability rule the catalog tooling can't follow** (from the Code Reviewer's finding 5, Review log). `.claude/guides/code-readability.md` asks for a computed `${…}` argument that spreads a call to be named above it. For a test title or tag, that hides the test from `scripts/check-docs/extract.mts`, which reads a test's title and tags from the `test(` call's own arguments. `report:catalog` and `check:e2e-areas` are built on it, so a named title drops that test's case IDs and tags from the coverage report and the area check, with no warning: `check:e2e-areas` counted 5 fewer tests and still reported 0 findings. I left the titles inline. **Options:** say in the guide that a test's title and tags stay in its call; teach the extractor to follow a local `const`; make the extractor report a test whose title it can't read; defer it; or leave it as it is, with no rule. **Lean:** say it in the guide, and have the extractor report a title it can't read, so the next test like this fails loudly. **Nathan, 2026-12-09: take**, both halves:
    - `.claude/guides/code-readability.md` says a test's title and tags stay in its call, an exception to naming a computed argument (Architect; Nathan approves the line);
    - `scripts/check-docs/extract.mts` reports a test call whose title it can't read as a finding, so `npm run check` fails. A step and a hook stay exempt (Coder, with a Vitest test in `scripts/`). No test today has a title the extractor can't read, so none changes.
- **Phase 7a, the unreadable-title finding (Coder).**
  - **Built:** `check:docs` has a new rule, `test-title`. `extract.mts::unreadableTitles` finds a test or `describe` call whose title `testDeclarations` can't read, such as a name or a call, and `check.mts` reports each one, in test files only (`files.mts::isTestFile`, which `report-catalog/sources.mts` now shares). A test call is told from other calls on `it`, `test` and `describe` by the body it passes after its first argument: a function, or a name or a call given last. `test.skip`, `fixme`, `fail` and `slow` given a condition and a reason, `test.use` and an `.each` table's own call aren't flagged. A step and a hook are exempt. The finding sits on the call's first line, so an ignore marker goes above the call. The tests are in `extract.test.mts`, `check.test.mts` and `files.test.mts`, on `node:test`, which `scripts/` runs (not Vitest).
  - **From `/code-review` (medium):** taken: a named body counts, test files only, the finding on the call's line, the header's wrap, and a test title that overclaimed.
    - **Declined: flag a title that opens with a substitution** (`` `${example.name}` ``). The catalog reads such a test, its tags included, just not a case ID at its start. Three tests open that way today, all descriptive titles (`${name}: every argument lands…`), so the rule would flag the right way of writing them. **Nathan, 2026-12-09: drop**: the catalog reads them.
    - **Checks:** the gate green, run after tree `591c5fa6` (server 1600 passed, 1 skipped; client 1213 passed; `scripts/` 403 passed; `check:docs` 0 hits; `check:e2e-areas` 482 tests, 0 findings). Other sessions' 7b and 7c edits were in the working tree. The one test fewer than Phase 6's 483 is 7b's cut in `drag-column-bands.spec.ts`. No E2E run, since no app code changed.
    - **Code Reviewer, on tree `f66c0f48`:** no Fix findings. Its four Consider findings were all taken: two comments and a test title made true, a marker's reason that said "corpus" for a scenario list, and a JSDoc line saying a variable named `it` isn't told from the test function. Its confirming pass, on tree `591c5fa6`, was clean.
    - **Pre-existing:** `testTitles` turns only a string or template title into a segment, so `case-id` and `bare-case-id` never read a conditional or summed title, which `testDeclarations` does read. Not this item's. Leaning: leave it. **Nathan, 2026-12-09: take**, in 7f's round with the tag finding below: a title may hold conditions, sums and substitutions, so the case-ID rules read every opening `testDeclarations` reads. Moved to Phase 8's fix batches when 7f was skipped (Nathan, 2026-12-09).
  - **Fourteen tests already had a title the extractor can't read,** where the plan expected none: the server's contract corpora name each test from a data table (`for (const example of …Cases) it(example.name, …)`), in the 13 `server/tests/contracts/api*.test.ts` files and `mcpStdio.test.ts`. Each now carries an ignore marker, reason given, so the gate passes and the exception stays visible. No test changed.
    - **Thirteen of them name no case.** `apiCompatibility.test.ts`'s corpus does: 31 entries in `compatibilityCases.ts` name ATT, TC and TREE cases. The catalog report has never seen those case IDs, and `check:docs`' `case-id` rule doesn't check them, since they're strings in the corpus, not titles or comments. That's how F2's retired IDs went unnoticed. 7e's rename touches the same names. **Options:** leave the marker, so the corpus stays outside the catalog; take the IDs out of the corpus names, which re-keys their snapshots; or teach the catalog tooling to read the corpus. **Lean:** leave the marker for now, and put the choice to the QA Engineer with 7e, since it's about whether the corpus carries cases at all. **Nathan, 2026-12-09: take the IDs out of the corpus names**, in 7e, in place of F2's rename; the marker stays. The catalog's mapping is there to show that every wiki-derived behavior case is automated, or manual, or tracked as still to be automated. A supplementary test that closes no gap the main tests leave doesn't need tracking. It still tells us something if it fails, so when only its mapped case has gone stale, the mapping is removed and the test kept. Other supplementary mappings that close no gap get the same treatment, but outside this story (Testing Process Revisit, "Supplementary case IDs that close no gap").
  - **A tag given by name still drops with no warning** (`{ tag: SMOKE }`, or `{ tag }`). The finding you took covers titles only. **Lean:** take it in 7f: the same finding for a `tag` that isn't written as strings in the call. **Nathan, 2026-12-09: take**, in 7f's round. Moved to Phase 8's fix batches when 7f was skipped (Nathan, 2026-12-09).
  - **A title or tags passed by name, or read from a table row** (`test(c.title, …)`), raised with Nathan while ruling the two above. **Nathan, 2026-12-09: defer** to [Testing Process Revisit](../tech-debt-stories/testing-process-revisit.md), "A test title read from a table". The current behavior is acceptable: `test-title` fails such a test, and `code-readability.md`'s exception stays as written.
  - **For the Architect, in `.claude/guides/`:**
    - `code-comments.md`'s "What the checker enforces" says `wiki-code-name` is "the checker's one other rule". There are now two.
    - `documentation-standards.md`'s "What the checker checks" lists what `check:docs` flags, and doesn't list the new rule.
    - `code-readability.md`'s new exception could name the check that holds it (`test-title`).
    - **Nathan, 2026-12-09: approved; done.** All three now name `test-title`.
- **Phase 7b, the deleted cases' IDs (QA Engineer).** From the Test Reviewer's first pass over the Coder's Phase 6 tests and the Code Reviewer's pass over 7b (Review log).
  - **ATT-1.25, ATT-1.26 and ATT-1.27 at the surface** (touches the plan, Phase 7d's list, and the tests). Phase 7d tests ATT-1.24, DRAG-3.44 and DRAG-7.36 at the surface, and counts ATT-1.25–1.27 as covered by Vitest tests in approved categories. The Test Reviewer finds none of the three in an approved category: the done look is visible on the board. ATT-1.26 is proved at the internal layer; ATT-1.25 and 1.27 are partial. ATT-1.25's "neither write changes C, C1 or S on the server" can't be reached from a client unit test at all, and ATT-1.27's three "when the answer lands" clauses aren't asserted. **Options:** add ATT-1.25–1.27 to 7d's surface tests; approve ATT-1.26's internal mapping and have the Vitest gaps in ATT-1.25 and 1.27 closed; defer them; or leave them as shipped, with no rule. **Lean:** add all three to 7d, reading `data-done`. The Coder's Vitest tests keep their IDs as partial carriers, with no approval asked for now. After 7d, the Test Reviewer can propose any of them again where a surface test misses a clause. **Nathan, 2026-12-09: take**, as leaned: added to 7d.
  - **The internal mappings for ATT-1.24, DRAG-3.44 and DRAG-7.36** (touches the test plan: each case's status and Automation line). ATT-1.24 is proved at the internal layer; DRAG-3.44 and DRAG-7.36 are partial (DRAG-3.44's ghost row and "the ghost and the carried copy are drawn alike"; DRAG-7.36's rows the tests' tree lacks, and the section with P in the Done column). The Test Reviewer also proposes the untagged "reads the carried item at a Card’s Descendants layer by the parent its projection resolves to…" (`itemListOps.test.ts`) as a partial DRAG-3.44 carrier. None falls in an approved category, so each counts only with your approval. Across all six Phase 6 cases, no test observes the board feeding the effective-status reader its items, pending placements and drag projection. **Options:** approve the mappings now; approve none and let 7d's surface tests prove the cases; defer them; or leave them as shipped, with no rule. **Lean:** approve none yet. 7d's surface tests come first, as you ruled for DRAG-1.38. **Nathan, 2026-12-09: none approved;** 7d's surface tests first.
  - **The `line-through` assertions in the Coder's Phase 6 tests** (touches the code's tests). Several "not drawn as done" checks read the placeholder's `line-through` class rather than `data-done`: `HierarchyModal.test.tsx`'s DRAG-7.36, and `KanbanCard.test.tsx`'s DRAG-7.36, DRAG-3.44 and ATT-1.24's S1a and K2. Once Board Rework changes the look, they pass whatever the Stub reads, so they can't fail. **Options:** switch them to `data-done` now, by the Coder or the QA Engineer; switch them when Board Rework changes the look; defer them; or leave them. **Lean:** switch them now. It's small, and a check that can't fail proves nothing. It changes ID-bearing assertions, so it takes a Test Reviewer pass. **Nathan, 2026-12-09: take**: in 7d, with a Test Reviewer pass.
  - **`placement.test.ts`'s DRAG-6.33 stamp** (touches the code's tests). The test "DRAG-6.33: Board layer — the Done list previews no positioned insert in any band, whatever the item's own position" carried DRAG-3.26, which is deleted at close. The Test Reviewer judged it a partial DRAG-6.33 carrier, in approved category 2: any release in the Done list previews with the status-only placement, which the sort then draws first. The Code Reviewer noted that DRAG-6.33's Then is where the item is drawn, while the test asserts the placement. **Options:** keep the stamp, as shipped; drop the ID, as `itemListOps.test.ts`'s two tests now do; or defer it. **Lean:** keep it, on the Test Reviewer's verdict. Dropping it is a title-only change. **Nathan, 2026-12-09: keep**, as shipped.
- **Phase 7d, the weighing (QA Engineer).** The clauses in Results' 7d table that show a cost signal from `.claude/guides/testing-strategy.md` ("When a surface test costs more than it proves"), for a ruling before their tests are written. Each touches the code's tests. The guide's three questions are answered in each item: which clause each wait or precise step buys, whether its failure would tell us something a cheaper test can't, and whether the precision is in the Then or only in the test.
  - **The long clock paths: DRAG-1.39's X (three clocks in a row), DRAG-3.44's S and V, and ATT-1.27's V (five each).** Every clock is a step the Then names: a pop-out, a pop-in or a zoom. A failure would show something no cheaper test can: the Coder's Vitest tests can't see the board feed the effective-status reader during a drag, the Test Reviewer's gap across all six Phase 6 cases. The precision is only in the timing, which the test tunes short, as DRAG-5.20's and DRAG-7's tests do. **Options:** keep them; simplify them; one gesture with the matrix inside; defer them; or leave the cases as shipped, with no surface test. **Lean:** keep them.
    - **Nathan, 2026-12-09: split by value now** (the ranking below). DRAG-1.39's B and D pickups and S's pop-out are written now; X's path is deferred with DRAG-4.41's zoom. ATT-1.27's P, E and W Givens are written now; V is deferred. DRAG-3.44 is deferred whole. Deferred to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md), "Epic 4 Story 2 — surface tests deferred for their cost".
  - **Repeated gestures: DRAG-1.38's six tests and DRAG-4.43's four releases.** Each variant changes the Given and the write, not just the result of one setup, and each test is short: one clock, or none. **Options:** keep them; one gesture, with the variants in `popSession.test.ts`, which needs your approval of those mappings; defer them; or leave them as shipped. **Lean:** keep them.
    - **Nathan, 2026-12-09: split by value now.** DRAG-1.38's two releases that write are written now: X popped into the Done list (`status: done`) and X in the Backlog list with cards (by the named neighbour). Its two set-downs that write nothing are deferred, and its two gap pop-outs are stamped on existing tests if those meet the Then, deferred if not. DRAG-4.43's release at the dwell with X popped in is written now; the dwell release for a Card already in the list and both cue releases are deferred. Same hardening section.
  - **ATT-1.26's four runs.** The order of the two answers is the variant, and the Then names both orders for both Givens. The runs have no clocks, so each is cheap. The order that can fail is P's answer first and C's older one second; the saved order is the ordinary path. **Options:** keep all four, as one loop; test the failing order at the surface and leave the saved order to `itemWriteReconciliation.test.ts`'s ATT-1.26 tests, which needs your approval of that mapping; defer it; or leave it as shipped. **Lean:** keep all four.
    - **Nathan, 2026-12-09: approve the Vitest mapping, and defer the surface runs to [Story 3](story-3-two-position-values.md).** `itemWriteReconciliation.test.ts`'s ATT-1.26 tests carry the case (the Test Reviewer's Phase 6 verdict: proved at the internal layer on that approval). The surface runs hang on a section's row order, which Story 3 (Q26) may change; they're in its Inbound deferrals.
  - **DRAG-4.41's "the stages, the cue and the resets are as in any column".** A full copy of DRAG-4.20–4.22's column tests in the Backlog list would add about six tests of a column's gesture. **Options:** copy them; prove at the surface the zoom by the named Card on both sides and the mid-cue release, and rest the stages and resets on `popSession.test.ts`'s clock logic, the README's approved category for it, with the Test Reviewer checking it covers them; defer them; or leave them as shipped. **Lean:** the second.
    - **Nathan, 2026-12-09: defer both.** The surface zoom on both sides and the mid-cue release go to the hardening section with DRAG-1.39's X path, since they share a setup. The full copy of a column's stages and resets goes there too, as the least worth doing; it adds no clause. DRAG-4.41 stays `Open`.
  - **Aims and exact positions: TC-7.25's and DRAG-5.19's bands, TC-7.25's seeded positions, and DRAG-4.41's named side.** The anchors, sides and positions are the Then's, so the precision is in the case. Each aim waits for the app to name the band or the neighbor before the test moves on, as the DRAG-3.36 and DRAG-4.20 tests do, so a slow run waits rather than misses. A failure would show the client naming the wrong neighbor, which only the surface shows end to end. **Options:** keep them; one gesture with the band matrix in `placement.test.ts`, which needs your approval of those mappings; defer them; or leave them as shipped. **Lean:** keep them.
    - **Nathan, 2026-12-09: keep TC-7.25's and DRAG-5.19's bands,** written now. DRAG-4.41's named side is deferred with DRAG-4.41. The assumption under it, not corrected: Story 3 keeps the neighbour-and-side contract for the Backlog list's order, though the saved numbers TC-7.25 pins may change.
  - **DRAG-4.43's pop-out test: the Test Reviewer's cost verdict, Simplify** (touches the code's tests). It runs 6.6 s. Its check that the cue is gone while X is still in the Done column races the pop-out clock, and buys no clause: the checks after the pop-out prove the bullet whole. **Options:** drop that check (and the zoom-phase check after it); raise the pop-out delay so the check can't lose; keep it as written; defer it; or leave it as shipped. **Lean:** drop it. No clause is left unproved.
    - **Nathan, 2026-12-09: drop it.**
- **Phase 7d, the stop (QA Engineer).**
  - **The Code Reviewer's two Consider items** (Review log, 7d test changes), both duplication in test code. First, the new DRAG-5.19 Backlog-band loop in `tests/ui/drag-stub-column-drops.spec.ts` copies that file's top, middle and bottom band settling; the middle band has no shared helper, and `drag-5-stub-detach.spec.ts`'s B18 has a third copy. A `settleOnBandOf(page, region, band)` beside `boardDragScenario.ts::settleOnBand` would replace them. Second, `stub-done-look.spec.ts::releaseHeld` repeats `drag-backlog-list.spec.ts::releaseWhilePending` and copies in `drag-8-carried-branch.spec.ts` and `drag-layer-transitions.spec.ts`; one shared helper taking a while-pending callback would cover them. Either change would alter the setup of tests outside 7d's scope, which would then need a confirming pass. **Options:** do both now, with a Test Reviewer confirmation of every test they touch; defer them to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md) as a cleanup; or leave them as shipped, with no rule. **Lean:** defer them. They don't affect what any test proves. **Nathan, 2026-12-09: leave them here in Triage;** likely taken up alongside the audit fixes. **Nathan, 2026-12-09: take,** in Phase 8's fix batches (7f).
  - **A shorter seeded `cardPopInDelayMs` for DRAG-4.43's pop-out test** (the Test Reviewer's note, Review log, 7d second batch). It would save about a second, and nothing in the Then needs it. **Nathan, 2026-12-09: drop.**
  - **ATT-1.25 can't be reached at the surface** (touches the test plan, and possibly the wiki). Its Then sets P's status "by a write that isn't a drag, such as its Sheet's", and the board has no such write: the Sheet's writes are the title, the description, the parent and the attachment, and a drag is the only status write. Story 4's checkbox sets a Stub's own status, so it doesn't give a Card one either. The Coder's Vitest test folds a parent's status answer and has the gaps the Test Reviewer named. I've held it off, so it stays `Open`. **Options:** keep it `Open` until the board has a non-drag status write for a Card, with a line in [Story 4](story-4-stub-checkboxes.md)'s Inbound in case its checkbox grows one; the Test Planner rewords the case to a write the board has today, where a drag of P is already ATT-1.27's; approve `itemWriteReconciliation.test.ts`'s ATT-1.25 mapping with its client gaps closed, and its "neither write changes C, C1 or S on the server" left to ATT-1.21's tests; defer it; or leave it as shipped, with no rule. **Lean:** keep it `Open`, with the Story 4 line. The case says what the board must do once such a write exists, and rewording it to a drag would only repeat ATT-1.27. **The Test Reviewer** (Review log, 7d first batch) calls it a case gap for the Test Planner, with a rule question: wiki item-sheet's Open questions leave unsettled whether the Sheet shows or sets an item's status. The internal test covers part of the Then: it doesn't assert P in the Done column, the Given before the write, or the rows as drawn. **Nathan, 2026-12-09: keep it `Open`;** closing it is [Story 4](story-4-stub-checkboxes.md)'s job, and it stays `Open` until then. Routed to Story 4's Inbound deferrals. The Vitest test keeps its ID as a partial carrier.
- **Phase 8, TC-6.22's mapping (QA Engineer).** The Reconciler left TC-6.22 `Open`: no ruling of yours approves its `itemListOps.test.ts` mapping. The plan read it as approved outright (Review log, Phase 5: "Approved outright if Nathan reads the tie-break as the README's second category; otherwise it needs his approval"), and the coverage review proved it on that reading. But the README's category 2 is a client ordering rule "whose only surface is a drag", and the Done list's tie-break shows on the board's render whatever the drag. The test, "TC-6.22: breaks an exact completedAt tie by createdAt, newest first", asserts both Givens (C, B, A and B, C, A). A surface test can't seed a tie today: `seedDoneItem` completes an item by a move, so the server stamps the time, and an exact tie needs a test hook from the Coder. **Options:** approve the mapping, and the Reconciler writes `Automated` in the follow-up; a surface test, after a Coder hook that seeds `completedAt`; defer it; or leave it as shipped, `Open`, with no rule. **Lean:** approve. The order is a pure sort in `itemListOps.ts`; TC-6.21's surface test already proves the board draws that sort; and a millisecond tie is reached only by seeding it. **Nathan, 2026-12-10: approve.** The Reconciler writes `Automated`, with the saved review's follow-up section, in Phase 8's fix batches.
- **Phase 8, the coverage review (QA Engineer).** The coverage review's Test Quality Concerns (`docs/audits/coverage-review-story-2-board-under-status-model.md`). Each concerns a test still counted, and none changes a status. The reviewer leans defer on all three, as the workflow has it for a test still counted.
  - **IDs that claim no clause of a trimmed Then** (touches the code's tests, titles only, then the Reconciler's line for DRAG-3.35):
    - DRAG-3.35 on `tests/ui/drag-backlog-list.spec.ts`'s "DRAG-3.33, DRAG-3.35, DRAG-3.38: an empty Backlog list's one-zone height…". 7c's trim leaves DRAG-3.35 a workphase column with two or more cards and the Done list's dividers, and the test asserts an empty Backlog list. DRAG-3.35 stays Automated on `dragBands.test.ts`.
    - DRAG-3.31 on `tests/ui/drag-band-contracts.spec.ts`'s "DRAG-3.31, DRAG-3.33: empty Done list…" loop. Its one DRAG-3.31 assertion, the empty Done list's "Move to Done", is now DRAG-3.43's. DRAG-3.31 stays carried by "DRAG-3.31: labels distinguish…".
    - `client/src/components/workflow/dragRequest.test.ts`'s "DRAG-3.29, DRAG-3.34: a card set back down in its own Backlog or Done list…": its Backlog half is now DRAG-3.37's and 3.40's, though no clause contradicts the Then.

    **Options:** drop the first two IDs in Phase 8's fix batches, the third left unless the file is touched; drop all three there; defer them to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md); or leave them as shipped, with no rule. **Lean:** the first. A test title that claims a case it doesn't prove is a title wrong about the code, which the checklist leans to take. It's a title-only change with the gate as its check, and a stale stamp is how F2's retired IDs went unnoticed.

    **Nathan, 2026-12-10: take the first two,** in Phase 8's batch 4. **The third: take,** in batch 1, by splitting the Backlog half into its own test with no case ID. That costs less than deferring it to [Testing Process Revisit](../tech-debt-stories/testing-process-revisit.md), and adds no supplementary ID.
  - **ATT-1.26's Vitest test** (`itemWriteReconciliation.test.ts`; touches the code's tests): "P is in the Done column" and "P ends Active, in a workphase column" are read only as P's status, and the starting reading of C, G and S isn't asserted before the folds. One list read each would close the first. The reviewer: neither changes the verdict. **Options:** add the reads in Phase 8's fix batches (the Coder's file, with a Test Reviewer confirmation); defer them to [Story 3](story-3-two-position-values.md) beside ATT-1.26's surface runs; or leave them as shipped, with no rule. **Lean:** defer to Story 3. Its deferred surface runs read P's column through the app, which proves the clause whole.
  - **Small Given reads not made before the When** (touches the code's tests): DRAG-3.41's loop and "DRAG-3.28: popping into the Done column…" don't read X's Active, in-workphase state; "DRAG-3.31: labels distinguish…" doesn't read Todo's two cards. The reviewer: the outcome can't pass from a wrong start either way. **Options:** add them in Phase 8's fix batches, with a Test Reviewer confirmation; defer them to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md); or leave them as shipped, with no rule. **Lean:** defer. No outcome depends on them.
  - **The Architect's rank on the two above:** drop, rather than defer. Neither changes what its test proves: BCU-8.4's surface test proves P's column, and no outcome can pass from a wrong start. **Nathan, 2026-12-10: drop both.**
  - **The cases that stay `Open`, and the review's Duplication section** (raised by the Architect from the review). **Nathan's rule** (2026-12-10): work that closes an existing case as Automated, or fixes a test that passes or fails wrongly, is done now, whatever other home it has.
    - **Drag Automation Hardening's items 1–5** (C3–C7): DRAG-4.41's zoom from the Backlog list with DRAG-1.39's last clause, ATT-1.27's V, DRAG-4.43's other three releases, DRAG-1.38's two set-downs, and DRAG-3.44 whole. Together about a dozen E2E tests, and they close six of the seven cases still `Open`. **Nathan, 2026-12-10: take,** reversing 7d's deferral of them: Phase 8's batches 6 and 7. Its item 6, DRAG-4.41's full copy of a column's stages, adds no clause: it stays there, and is dropped once DRAG-4.41 is `Automated`.
    - **ATT-1.25** (C8) stays with [Story 4](story-4-stub-checkboxes.md), where it's routed: its When needs a status write the board doesn't have yet.
    - **The empty list's one zone, asserted in three places** (C10): **taken,** batch 4, as an `expectOneZone` helper (with the audit's #43).
    - **Internal tests carrying an ID that a surface test proves in full** (C9, nine groups): **deferred** to Testing Process Revisit, "Supplementary case IDs that close no gap", as the list that entry is to find. Nathan kept that cleanup out of this story.
    - **The other repeats:** lean: drop, since each is an assertion its own case needs. **Nathan, 2026-12-10: drop.**
- **Phase 8, the code quality audit (Auditor).** `docs/audits/code-quality-audit-epic-4-story-2.md`, range `epic-4-story-1-audited..b8a015f9`. The Architect ranked each finding for Nathan, from 4 (take now) to 1 (drop); none rated 5. The rulings below are Nathan's, 2026-12-10. Where a ranked item was cheap to add to a batch that already edits its file, he folded it in.
  - **Fix Now, correctness: #1, the hierarchy modal stays open after its Card becomes a Stub** (a PO ruling on wiki board-drag-interaction §9). Lean: defer. It takes a rare sequence, and Story 4 rewrites §9 and the modal's rows for the checkbox. **Defer** to [Story 4](story-4-stub-checkboxes.md)'s Inbound deferrals, where the PO rules §9 at grooming.
  - **Fix Now, comments, titles and pointers:**
    - **#2–#7, #9 and #15: take,** batch 1. #7 narrows `itemCreate.ts`'s header; sharing the derivation it describes is #31, deferred below.
    - **#10: take,** batch 1. Its gone-Card half asserts on a modal that was never open.
    - **#13 and #14: take,** batch 3. Each is a one-line change of a kind batch 3 already makes.
    - **#8, #11 and #12:** lean: drop. None misleads a reader: a count and a label in `server/vitest.config.ts`'s comment, a workphase name in a test comment, and two figures in test comments. **Nathan, 2026-12-10: drop.**
  - **Fix Now, structural:**
    - **#16: take,** batch 3. **#18: take,** batch 1. **#19, #20 and #21: take,** batch 5.
    - **#17:** lean: drop. `sessionAt` is a test fixture copied between client tests, and the copies agree. **Nathan, 2026-12-10: drop.**
  - **For other roles:**
    - **The PO:** #1, above.
    - **The QA Engineer:** DRAG-4.5's not-held arm and DRAG-4.43's P1 check (`tests/ui/drag-attach-placement.spec.ts:444-447`, `:384`), and DRAG-1.17's Given (#23). **Take,** batch 4.
    - **The Architect:** the roadmap's Story 5 entry naming `itemHierarchy.ts::resolveCreatePlacement`, and `cross-project-item-moves.md`'s line numbers. **Done,** 2026-12-10.
  - **The Watch List** (optional; recorded here for the batches and the homes):
    - **Taken:** #27 (batch 1); #44's `extract.mts` duplicates and `check.mts:50` (batch 2); #35 (batch 3); #23 (batch 4); #24, #25, and most of #43 (batch 5, with `expectOneZone` in batch 4).
    - **Deferred:** #22, #36 and #40 to Story 4. #32 to Story 3, and #30 to Story 3's OQ8, which already held it. #28, #31, #33 and #41 to the [roadmap](epic-4-roadmap.md)'s Story 5 entry ("Also inbound, from Story 2's code quality audit"). #26 and #37 to [Board Rework](../tech-debt-stories/board-rework.md). #43's last three repeats (the `own` status reader, the column-group readers and a carve selector) to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md).
    - **Dropped** (ranked 1; Nathan, 2026-12-10): #29, #34, #38, #39 and #42; #44's `FLOOR` constant and `fieldDrills.ts`; and #45, which is advice for when each file is next reworked.
- **Phase 8, batch 2 (Coder).**
  - **For the Architect, in `.claude/guides/`:** the `test-title` rule also fails a tag not written out as strings in the call now (Results, "Phase 8, batch 2"). Three lines describe it as a title rule: `documentation-standards.md`'s "What the checker checks" ("a test's or a `describe`'s title that the catalog tooling can't read…"); `code-comments.md`'s "the catalog tooling must be able to read a test's or a `describe`'s title"; and `code-readability.md`'s "fails a title it can't read", in the line that already keeps tags in the call. **Nathan, 2026-12-14: approved; done.** All three now name tags too.

## Living-docs handoff

- **Planned passages now built:**
  - *(Coder, Phase 4)* D1, the Backlog list's drag: wiki board-drag-interaction §2's bound (the Backlog half) and rule 6 (the Backlog list ordered as any column), §5 (the Backlog list a positional region, with its "Move Top" and "Move Bottom" bands) and §6.1 (in the Backlog list, the Card the side highlight names); item-positioning §7.4 and §7.5 (the Backlog list takes a placement, and its middle band); boards-columns-unsorted §3b's Backlog paragraph.
  - *(Coder, Phase 5)* D2 and D3, the Done list: wiki board-drag-interaction §2's bound (the Done half) and rule 6 (no slot to choose), §3 (the outer body, and the Card under the cursor), §3.1 (both stages key on that Card), §5 (the Done list's one zone, at the top), §6.1's Done half and §10 (a missing `completedAt` reads first); item-positioning §6 (newest completion first) and §7.1; boards-columns-unsorted §3b's Done paragraph.
  - *(Coder, Phase 6)* wiki item-attachment §12's two Planned passages (a Stub drawn as done; the board works its effective status out), board-drag-interaction §5a's (both Stub-row copies drawn as done) and §9's (the modal's rows). The placeholder look stays under item-attachment's Open questions.
- **Passages superseded:**
  - *(PO, Phase 7c)* None. Each passage the build replaced had a Planned passage beside it, and went when its marker came off (below). The 7c pass found no other passage the build made wrong.
- **Implementation passages to place:**
  - *(PO, Phase 7c)* None. No passage this story wrote or changed holds implementation detail, so nothing leaves the wiki for a module header, a site comment or an `AGENTS.md`.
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
  - *(QA Engineer, Phase 7b)* The last tests carrying the deleted cases' IDs (the Results' table):
    - `tests/ui/drag-column-bands.spec.ts`'s "DRAG-3.26: the Done column produces no anchor — every band is a status-only move" is deleted, as a duplicate of the DRAG-3.41 loop in `tests/ui/drag-band-contracts.spec.ts`. DRAG-3.26's Automation line still names the file. No test carries DRAG-3.26 now.
    - `client/src/components/workflow/placement.test.ts`'s "DRAG-3.26: Board layer — the Done list previews no positioned insert…" now carries DRAG-6.33, a partial carrier in the README's approved category 2 (the Test Reviewer, Review log). DRAG-3.26's Automation line still names the file.
    - `client/src/components/workflow/itemListOps.test.ts` drops DRAG-3.27 from "lists the Backlog in the workflow’s order, by position" and DRAG-6.32 from "a Backlog item previewed in the Backlog list is drawn where its kept position falls…". Both stay, untagged. The Automation lines of DRAG-3.27 and DRAG-6.32 still name the file, and DRAG-6.32's also names `placement.test.ts`, whose DRAG-6.32 test became DRAG-6.34 in Phase 4.
    - All three cases are deleted at close (Scope), so `check:docs` finds no test title naming them once they go.
  - *(QA Engineer, Phase 8 batch 4)* Two case IDs dropped from titles (Concern 1):
    - DRAG-3.35 from `tests/ui/drag-backlog-list.spec.ts`'s "DRAG-3.33, DRAG-3.38: an empty Backlog list's one-zone height…". No other test in the file carries it, so its Automation line loses the file (batch 8, the Reconciler) and stays on `dragBands.test.ts`.
    - DRAG-3.31 from `tests/ui/drag-band-contracts.spec.ts`'s "DRAG-3.33: empty Done list…" loop. "DRAG-3.31: labels distinguish…" in the same file still carries it, so its Automation line stands.
- **Vitest tests whose assertions or setup changed:**
  - *(Coder, Phase 6)* None changed. New ID-bearing carriers for ATT-1.24–1.27, DRAG-3.44 and DRAG-7.36 are listed in Triage, "Phase 6, a Stub's done look".
  - *(QA Engineer, Phase 7d)* Four ID-bearing tests read the `data-done` hook where they read a `line-through` class: `client/src/components/HierarchyModal.test.tsx`'s DRAG-7.36 `it.each`, and `client/src/components/KanbanCard.test.tsx`'s ATT-1.24, DRAG-7.36 and DRAG-3.44 tests. The Test Reviewer confirmed each, with no regression (Review log, 7d first batch).
  - *(QA Engineer, Phase 7d)* **For the Test Reconciler:** ATT-1.26 is carried by `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.26 tests, on Nathan's approval of that mapping (Triage). New stamps on existing tests: DRAG-1.38 on `tests/ui/drag-backlog-list.spec.ts`'s DRAG-3.37 test and on `tests/ui/drag-attach-placement.spec.ts`'s DRAG-4.43 pop-out test; DRAG-1.39 on `tests/ui/drag-5-stub-detach.spec.ts`'s DRAG-5.22 B24 test.
  - *(Coder, Phase 8 batch 1)* Setup changed in `placement.test.ts`'s "a Stub drag" block and in the rows callbacks of `HierarchyModal.test.tsx` and `KanbanCard.test.tsx`. `dragRequest.test.ts`'s "DRAG-3.29, DRAG-3.34" test lost its Backlog set-downs to a new test with no case ID; no Automation line names the file. The tests are listed in the Results, "Phase 8, batch 1".
  - *(QA Engineer, Phase 8 batch 1)* The Test Reviewer confirmed the `placement.test.ts` and `dragRequest.test.ts` changes, with no regression (Review log, "Phase 8 batch 1"). The rows callbacks are an equivalent helper swap, which a green run of each file settles (Results). No status changes.
  - *(QA Engineer, Phase 8 batch 3)* The Coder's listed route tests: every create sends the same body through `fixtures.ts::postItem`, an equivalent helper swap, which the gate's green server run settles (Results). No status changes.
- **Wiki sections added, changed, moved or removed** (PO, at close):
  - *(PO, Phase 7c)* Every Planned passage in Scope is built, so every marker came off. The passages are as "Planned passages now built" lists them. Each passage a marker replaced is deleted:
    - **board-drag-interaction:** §2 (the bound for both lists; rule 6 rewritten), §3 and §3.1 (the Done list's zoom keys on the Card under the cursor), §5 (the zone shapes; the paragraph on the two columns rewritten), §5a (the Stub-row copies' done look), §6.1 (both lists' zoom), §9 (the modal's rows) and §10 (a missing `completedAt` first).
    - **item-positioning:** §6 (newest completion first; the example now reads `C, B, A`), §7.1 (the paragraph on the two columns), §7.4 (now headed "The Done column accepts drops, but never positioned inserts"; the Backlog column takes positioned inserts) and §7.5 (the Backlog column's middle band).
    - **boards-columns-unsorted §3b:** the Done order, and the Backlog column's placement by drag.
    - **item-attachment §12:** a Stub drawn as done, and the board working its effective status out. The done look's placeholder stays under that page's Open questions until Board Rework.
    - Nothing moved, and no section was added or removed.
