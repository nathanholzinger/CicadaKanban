# Epic 4 — Story Roadmap: Quick Items and the Status Rework

High-level story separation for Epic 4. Each story below is a discrete piece
of work that carries its own test-plan cases. Implementation detail lives
outside this file: each story gets its own plan under this folder when it's
picked up.

**Status: planning (opened 2026-11-12).** The status model is ruled
(Settled ground rules, and Story 1's Phase 0). The stories stay a draft
until each is groomed. Q15's drop rule, Q18, Q21 and Q23–Q28 are open in
the stories they land in.

Source material:
- The original §9–§13 proposals are in the [archived decision log](../../archive/epic-4-decisions.md). The numbered decisions below give the current rulings and open questions.
- Epic entry: `docs/planning/mvp-roadmap.md` § Epic 4

---

## Sequencing

- **The API contract migration is complete.** It preserved the existing
  item and project endpoints. Stories that change those endpoints now
  update their Zod schemas and callers together.
- **Each story follows the standard order:** wiki, then test plan, then
  code and Vitest, then the QA Engineer's Playwright tests, then the
  Reconciler and the audit.
- **Design before the build.** Nathan approved the shared create, update
  and move placement rules on 2026-11-27. The positioning plan records the
  decisions and where the remaining questions landed. [Positioning on Create and Edit](../../archive/positioning-on-create-and-edit.md#decisions)
- **Proposed build split** (Architect, 2026-11-27):
  - **Story 1, the status model,** adds optional status to item create, update
    and move, and the workphase to update, so a Sheet detach through PUT can
    name its workphase (its plan's D5). Story 2 follows with the rest of the
    board's behavior.
  - **Story 3, item ordering and placement,** decides whether a Free item
    needs a sibling order independent of its board order (Q23). Relative
    placement on create and the shared item/project move request fit
    either answer. Q25 and Q27 apply that choice to writes and responses.
  - **Stories 4–6** use those contracts for Stub checkboxes, Free Quick
    Items and self-completion. Story 5 owns the board's create and
    convert actions under Q21.
- **Story 7, the migration cleanup,** can run at any point after Story 2.

---

## Settled ground rules

Rulings that apply across every story. Nathan's, 2026-11-12, unless a
rule says otherwise. Each names the question it answers.

**The status model**

- **G1. Every item holds one of three statuses:** `backlog`, `active`
  or `done`, whatever its tracking mode. Their labels are Backlog, Active and Done (Q1, Q22).
- **G2. Backlog is the stored default.** Every item has a non-null status.
  Item create, update and move allow `status` to be omitted. A supplied value
  must be `backlog`, `active` or `done`. Invalid values return 400. The default
  applies on create when neither status nor a workphase is named (G14).
- **G3. A workflow subdivides Active.** Backlog and Done have no current
  workphase. A workflow can still have an ordinary workphase named
  "Backlog" or "Done". An Active item in either phase remains Active
  until its status changes.
- **G4. An item owns its status and tracking choice, `quick` or `workflow`.**
  A workflow-tracked item also owns its workphase (Q1).
- **G5. Done is an item status.** Story 1 reads the old terminal flag once
  to backfill existing items under D5, switches completion to item status,
  and drops the seeded templates' "Done" phases (Q4). Before Epic 4 closes,
  Story 7 deletes the formerly flagged workphases and drops the terminal
  flag from workphases and workflow template phases. Until then a
  board can show its old "Done" workphase beside the new Done column,
  which is awkward and harmless (Story 1's plan, D6). It retires
  boards-columns-unsorted §6's rule that no column mixes done and
  active, the terminal-flag refusal (BCU-3.4), TC-6.11 and TC-6.13. The
  Test Planner retires the cases once the wiki drops the rules.
  `completedAt` stays. It follows an item's own status, attached or not:
  set when the status becomes Done, and cleared when it leaves (Story 1's
  plan, D5).
- **G6. A Free workflow-tracked item entering Active without a named workphase
  starts at its effective workflow's first workphase** (Q2, Q3). Leaving Active
  clears its workphase. Q2 covers the destination for a detach.
- **G21. An item can be created without a project. Workflow tracking requires
  an owned or inherited workflow with at least one workphase** (Nathan,
  2026-11-28). Resolve the project's effective workflow first. If it has zero
  phases, the item can be Active and behaves as Quick regardless of its saved
  `trackingMode`. If the project loses access to the workflow entirely, Nathan
  favors Quick behavior. Story 5 owns that fallback and recovery.
  The Inbox epic designs the controls for items outside board scope.
- **G20. Free Backlog and Active items share one order per effective workflow**
  (Q6, Nathan, 2026-11-28). Their projects may own or inherit it. An item
  with a missing or foreign workphase still belongs to its project's workflow order.
  The workflow ID still scopes that order when the workflow has zero phases.
  Removing the last phase or adding the first preserves existing positions.
  A Free item without a project or effective workflow has no workflow order.
  A move between Backlog and Active keeps its position unless another part of
  the write requests or requires placement. An anchor and side can place it elsewhere.

**What a board shows**

- **G7. A board reads an item's status first, then the tracking mode in effect,
  then its workphase** (Q7). The Unsorted column holds only a Free, Active,
  workflow-tracked item whose workphase the board can't place. A Backlog item, a Done
  item and a Quick Item are never in it, except that an Active item behaving as
  Quick in a workflow with no workphase may or may not be (not ruled, Nathan, 2026-11-29;
  no work makes such an item findable before the Inbox epic).
- **G8. A board shows Done, and may show Backlog** (Q5). Done is
  probably required and Backlog probably optional, a board's own choice.
  Neither merges into a column with a workphase, for now.
- **G9. A move between workflows keeps today's behavior** (Q8). The
  [Cross-Project Item Moves hardening story](../tech-debt-stories/hardening/cross-project-item-moves.md)
  owns further rules and implementation for moving and re-filing a subtree.
  - **The board decides which workphases it can place,** and an item
    holding any other shows in Unsorted when G7 applies.
  - **One thing does change:** a write that names a workphase for an
    item whose project uses no workflow is refused with a 400. Today
    it's accepted. This is ATT-5.11's first half.
  - **ATT-5.11's second half is ruled** (Nathan, 2026-11-29). A project
    with no effective workflow isn't a workflow to cross. A Free item
    moving into or out of one isn't refused as cross-workflow, and the
    write clears the workphase of an item moved out into one. Wiki
    item-attachment §9 holds it. Nathan expects to allow cross-workflow
    moves eventually, and to revisit this then.

**The Done column**

- **G15. A Card set back down in its own Done column writes nothing,**
  as today, and a Done list takes no manual order (Q10).
- **G16. A Done list reads newest completion first** (Q11). Today it
  reads oldest first. The column will probably get sort controls later,
  and this is the order until then.
- **G17. In a Done list a drag zooms into the Card under the cursor,
  and the list draws no side highlight** (Q12). This is the PO's
  recommendation, as `epic-4-decisions.md` §12 records it.

**Attachment and tracking**

- **G10. An attached item behaves as Quick and keeps its saved tracking mode.**
  Attaching clears the item's workphase. On detach its saved tracking mode
  applies when the required workflow is available (Q2, Q9, Q16, Q17, G21).
- **G11. An attached item's effective status is the later of its own
  status and its parent's effective status** (Q14). The order is Backlog,
  Active, Done. The API accepts and stores an earlier status for the child.
  The UI omits choices earlier than the parent's effective status. Moving a
  parent forward or back recomputes what its attached descendants show without
  rewriting their own statuses. After an attachment-only detach, the child keeps
  its own stored status (Story 1's plan, D5).
- **G12. An attached Done item shows where its Free ancestor shows,** in
  that Card's list, drawn as done: struck through, greyed, or another cue.
- **G13. When the project's effective workflow has workphases, its first workphase
  is where a board shows a Free, Active Quick Item** (Q15). Its Card has a checkbox
  that makes it Done, and the Card can also be dragged to Done. Story 5 owns Quick
  Card placement on a board whose workflow has no first phase.
- **G14. A create may name a status, a workphase, both or neither**
  (Q29). One that names neither makes a Backlog item (G2). One that
  names only a workphase makes an Active item there, which is what the
  board's add-card in a column sends. One that names Active and no
  workphase follows G6 when Workflow tracking applies. Explicit Backlog or Done
  with a named workphase returns 400. The message explains that workphases
  apply only to Active items. An update or a move follows the same rule
  (Story 1's plan, D5): naming a workphase for a Free item with status left
  out makes it Active there, and explicit Backlog or Done with a named
  workphase returns the same 400. Naming a workphase for an item that stays
  attached returns a 400 (G10).
- **G18. A Quick Item keeps every feature a workflow-tracked item has today** (Q13):
  its description, labels, comments, attachments and Sheet. Tracking mode changes
  only how its status is set and how it's drawn. The Sheet's epic may
  later make some new features specific to Workflow tracking.
- **G19. A Free Quick Item with attached children becomes Done by itself
  when the last of them is checked** (Q19, option (b)). A workflow-tracked item
  never does, so no Card skips its later workphases. It's the last
  story, and can be cut if the epic runs long.

**Requests**

- **G22. A request missing information takes the default; a request with
  contradicting information is refused** (Nathan, 2026-11-29). Where a
  request leaves something out, the rules' default fills it, as G2's
  Backlog and D2's detach fallback do. Where two of its fields contradict
  each other, it's a 400, since the server can't know which side the caller
  meant, as G14's status-and-workphase conflict is. Story 1's Phase 1
  writes it into wiki api-standards.

**What the rulings change that's worth a second look.** These follow from
the rules above. Nathan hasn't ruled them one by one.

- **G2 changes A5a's R5.** A top-level create may still omit its
  workphase (2026-09-30). Such an item is now a Backlog item, shown in
  Story 1's Backlog column, where today it shows in Unsorted.
- **G10 changes every Stub.** Today a Stub shows an item holding a copy
  of its parent's workphase. Story 1 drops the workphase cascade, clears the
  phase on attachment and ignores existing copies. Story 7 clears those copies.
- **G19 keeps self-completion to a Free Quick Item.** Under G10 every
  item whose descendants are all attached would otherwise qualify.

---

## Decisions

Twenty-nine questions. Each has the Architect's recommendation, which is
a starting point and not a ruling. "Lands in" names the draft story that
builds the answer.

| # | Question | State |
|---|---|---|
| Q1 | Where a status lives | Ruled: G1, G4 |
| Q2 | A workphase outside Active, or on an attached item | Ruled in D2. Leaving Active or attaching clears the workphase |
| Q3 | Made Active with no workphase named | Ruled: G6 |
| Q4 | The terminal flag, and its migration | Ruled: G5. Split between Stories 1 and 7 |
| Q5 | Backlog and Done on a board | Ruled: G8. Placement is Story 2's plan's |
| Q6 | Which items hold a board position | Ruled in G20 and D3, including initial placement during the upgrade |
| Q7 | What needs-attention flags | Ruled: G7 |
| Q8 | A move between workflows | Ruled: G9 |
| Q9 | An attached item's workphase | Ruled: G10 |
| Q10–Q12 | The done column | Ruled: G15, G16, G17 |
| Q13 | What the tracking choice changes | Ruled: G18 |
| Q14 | An attached item's status | Ruled: G11 |
| Q15 | A Free Quick Item on a board | Ruled: G13. Whether it drops anywhere but Done is open |
| Q16 | Tracking modes for nested items | Ruled: G10 |
| Q17 | Tracking mode through attachment | Ruled in G10. Attachment preserves the saved mode |
| Q18 | Where a checked Stub shows | Open, ruled with Q26. Not needed for Story 1 |
| Q19 | A parent that completes itself | Ruled: G19 |
| Q20 | The start datetime | Ruled: out of this epic, to the Tags & Type System epic |
| Q21 | Creating a Quick Item | Open, in Story 5's plan |
| Q22 | The names | Ruled in Story 1's D1 |
| Q23–Q28 | One or two stored item positions | Open in Story 3. Q23 decides whether to add an independent sibling order |
| Q29 | The status a create gives | Ruled: G14 |

### Status, attachment and ordering

**Q2. Does a workphase outlive Active, or attachment?**

Ruled by Nathan on 2026-11-28. Leaving Active or becoming attached clears the workphase. A Free item returning to Active with Workflow tracking starts at the first workphase when the caller omits a destination (G6).

| Action | Destination under Story 1 |
|---|---|
| Drag a Done Card or an attached Stub onto a named workphase column, or detach through the Sheet naming a phase | Use the valid workphase the write names. |
| Reopen a Free workflow-tracked item through a status-only MCP move | Use the first workphase in its effective workflow. |
| Detach through the Sheet with no named phase, resulting in a Free, Active, workflow-tracked item | Take the nearest former Free ancestor's displayed phase if it belongs to the destination workflow. Otherwise use the destination workflow's first phase. |

On an attachment-only detach, use the child's own status (G11). If its effective workflow has zero phases, it behaves as Quick and needs no workphase (G21).

**Q17. Does attaching change an item's stored tracking mode?**

Ruled by Nathan on 2026-11-28. An attached item behaves as Quick and keeps its saved mode. A detached Workflow item resumes Workflow tracking when its project owns or inherits a workflow with at least one workphase. Story 1 applies the attachment and empty-workflow rules. Story 5 introduces `trackingMode` storage and the public field. It also handles a stored Workflow choice whose project loses its workflow (G21).

A Free item can change its tracking mode. Choosing Quick clears its workphase. Choosing Workflow requires an effective workflow with at least one phase and assigns its first workphase while Active (G6, G21).

**Q6. Which items hold a board position?**
- **Ruled for Backlog and Active (G20).** If A, B and C are in that
  order and B changes from Backlog to Active, B keeps its position
  between A and C. The same holds when B goes back to Backlog. A move
  that also requests placement follows that placement.
- **Membership follows the project's effective workflow.** Free Backlog and Active
  items in projects that own or inherit the same workflow share its order, including
  items with no workphase or a foreign one. Free Quick Items participate under the
  same rule. A projectless item or one whose project has no effective workflow has
  no workflow order. G7 separately governs which items appear in Unsorted.
- **Initial placement on upgrade (D3).** In each effective workflow, preserve the
  established order. Append eligible items with no comparable position, including a
  null or foreign rank, by `createdAt` ascending and then `id` ascending.
- **Story 1 details.** TC-5.15 uses G20 membership for the workflow threshold
  count. Done reads by completion time (G15–G16). Entering Done clears a Free
  item's stored board position (Story 1's D5).

**Ruled in Story 1's D5** (Nathan, 2026-11-28 and 2026-11-29), from rulings
whose details weren't ruled one by one:
- **Starting statuses for existing items** (G5, G21). A Free item already
  completed under the old terminal flag starts as Done. Every other item
  starts as Active, attached items included, so none starts as Backlog. An
  attached item reads its parent's effective status under G11, as it does today.
- **Entering Done and notifications** (G5). Story 1 adds no notification
  rule: entering Done raises none, and a workphase that triggers one still
  does. Status events wait for the Dashboard, Navigation & Notifications
  epic (`epic-8-decisions.md`, Q6).
- **Status response fields (D5, ruled 2026-11-28).** Item reads and write responses
  include the item's own `status` and the server-computed, read-only `effectiveStatus`
  (G11), including on nested rows. An Inbox can display that value even when its
  filter returns a child without its parent. The proposed Inbox status filter uses
  the effective value.

### Group 4 — Quick Items

**Q15. A Free Quick Item dropped on another column**
- G13 rules where it shows, its checkbox, and its drag to Done.
- **To be decided** (Nathan, 2026-11-12): whether it can be dropped on
  any column other than Done at all.
- **Ruled, if it can:** the drop makes it a workflow-tracked item in that column's
  workphase.
- **Recommendation:** allow it. The alternative is that every other column
  refuses it, which adds a kind of invalid target to the drag's
  classification. A drop on its own first column keeps it quick, and a
  drop on Backlog makes it a Backlog Quick Item.
- **Lands in:** Story 5.

**Q18. Where does a checked Stub show in its parent's list?**
- G12 rules that it stays in the Card and is drawn as done. The design
  doc adds that unchecked items read first and a checked one moves below
  them.
- **(a) It sinks.** A checked Stub reads after its unchecked siblings,
  and returns to its place when unchecked.
- **(b) It stays.** It's drawn as done where it is.
- **Recommendation: (a), with its cost known.** It's the most expensive
  rule here for the drag layer, since a Card's list would no longer read
  in position order. The nearest precedent is the Done list: a checked
  row keeps its position and takes no positioned insert beside it. The
  story's plan sizes it before the wiki is written, and (b) is the
  fallback.
- **Ruled with Q26,** which says which position a Card's list reads
  (Nathan, 2026-11-12). Neither is needed for Story 1.
- **Lands in:** Story 4.

### Group 5 — Scope

**Q19. A parent that completes itself**
- **Ruled (Nathan, 2026-11-12):** option (b), now G19. The other options
  were out of the epic, a setting on any item, and every item, which
  under G10 would let a workflow-tracked Card skip from "In Progress" to Done when
  its last Stub is checked.
- **For Story 6's plan:** does unchecking a child reopen the parent, and
  does a Free Quick Item child count, or only attached ones.
- **Lands in:** Story 6.

**Q20. The start datetime (§10)**
- **Ruled (Nathan, 2026-11-12):** not in this epic. It's deferred to the
  Tags & Type System epic, and `epic-5-decisions.md` holds it.
- **This epic's part** is that Backlog to Active is an ordinary status
  write, which Story 1 gives it.

**Q21. How is a Quick Item created?**
- Which controls offer it, and which tracking mode a new item defaults to.
- **Recommendation:** decide it in Story 5's plan. Nothing else depends
  on it.

**Q22. The names**
- **Ruled, Nathan, 2026-11-28.** Use **Backlog**, **Active** and **Done** for
  status labels and `backlog`, `active` and `done` in the API.
- **Inbox** names the cross-project query view. An item without a project
  can appear in any matching Inbox. Use **No Project** for a missing
  project and **No Workflow** for the absence of an owned or inherited workflow.
- **Unsorted** is the board column. Keep the API's `unsorted` field and
  `needsAttention` flag.
- **Tracking** is the UI label. The API field is `trackingMode`, with values
  `quick` and `workflow`. The existing `items.type` names a descriptive item
  type, such as Story or Task.

### Group 6 — Item ordering and placement

**Q23. Does a Free item need an independent place among its siblings?**
Nathan left this open for Story 3 on 2026-11-28. Stories 1 and 2 use
the existing single position. Q6 settles the Backlog and Active order
under either design.

- **Keep one stored position.** An attached child has a place among its
  parent's attached children. A positioned Free item has a place in the
  workflow order. A children's list can show the two groups or sort the
  whole list by an existing field such as creation time.
- **Add a sibling position.** A parent can have one manually ordered
  list of all its children, attached and Free. Two Free siblings could
  even appear as A, B in the parent's list and B, A on the board.
  Each write then needs to say which order it affects, and each reindex
  needs to identify the order it renumbered.

Epic 3.5's Story 9 raised the two-list alternative. The earlier direction
(2026-10-22) favored two positions because “there will be contexts outside
of the board where all children should be displayed amongst each other
regardless of attached/detached status.” At grooming, decide whether
those views need an independent *manual* order. Wiki item-positioning
§1 and §2 describe the existing model. Its first Open question is Q23.

**Q24. Each order's scope** (was decision 5)
- With one value, attachment and the status model determine its scope.
  With two, the proposed sibling order covers all of a parent's children
  across statuses. For a root item, the recommendation is to order it
  among its project's root items. Whether roots need this position is open.
- Q6 governs the Free board order under either design. A project changing
  workflows stays deferred under G9 (wiki item-positioning's second Open
  question).

**Q25. Which writes affect each order?** (was decision 6)
- Cover create, reorder, reparent, attach, detach, status change, check,
  uncheck and change of tracking mode. G20 applies whichever model is chosen.
- With one value, a move has one resulting scope. With two, the
  recommendation is to keep a place in each order the item stays in
  unless the write requests another place there. For example, detaching
  could keep the sibling position and use the drop to set the Free
  position. Entering an order without explicit placement would append.

**Q26. What each surface reads** (was decision 7)
- The board's Free lists read the board order. With one value, the
  Card's Stubs read the attached-child order. With two, they could read
  the sibling order filtered to attached children, and the Sheet or MCP
  could read the full sibling list.
- Settle the Card's reading order with Q18, which asks where a checked
  Stub appears.

**Q27. The API's shape** (was decision 8)
- Apply Q23–Q26 to the item and project contracts. With one value,
  the server can derive an item's order from its resulting state.
  With two, decide how a create or move identifies the intended order,
  how the response represents the positions and `positionScope`, and
  how it discloses a reindex in either order (wiki positioning §7).

**Q28. Does the chosen model require a data migration?** (was decision 9)
- Keeping the single value requires no sibling-position backfill.
- If Story 3 adds sibling positions, the proposed starting order keeps
  attached children in their existing order and appends Free children
  by creation time. Root items would take board order, with Done items
  after them by completion time, if Q24 gives root items a sibling
  position.

---

## Stories (draft)

Redrawn on 2026-11-12, after group 1's rulings. Not approved. G10 moved
the attached item's rules into Story 1, since a status model can't be
built without saying what an attached item holds. What was "Quick Items
on the server" is now split between Story 1 and Story 5.

Redrawn again the same day, after Story 1's plan's D4 and D6: Story 1
takes the board's minimum, Story 2 narrows to what's left of the board,
and Story 7 takes the migration's deletions.

### Story 1 — The status model
[Story 1 plan](story-1-status-model.md). Phase 0's decisions, D1–D6, are ruled.

**Goal:** every item holds a status. Done becomes an item status, and an
attached item's workphase plays no part while attached. Every write
that changes a status or a workphase goes through the hierarchy-write
primitive. The board keeps working: it shows a Backlog and a Done column
read from status, and a drop on either sets that status.

Story 1 uses the D1 status names in the API and board. Unsorted's **Unknown workphase**
group identifies Free, Active items using Workflow tracking whose phase is missing or
foreign. An item in an empty workflow behaves as Quick. Activity history distinguishes
status changes from workphase moves and preserves
the meaning of entries recorded before the migration. Item detail reports the
project's `effectiveWorkflowId`, and the workflow read splits into the workflow
with its workphases and a separate item list (the plan's D5).

**How it lands with Story 2** (Nathan, 2026-11-12, the plan's D4): this
story takes the board's minimum, so the board and the E2E suite are
never broken between stories, and no spec is skipped. It sets each
item's status from today's data and deletes nothing, and Story 7 takes
the deletions (the plan's D6).

**Builds:** G1–G6, G7, G8's minimum (an always-shown Backlog column and the
Done column), G9's 400, G10, G11, G14, G15, G20, G21 and G22, and the
answers to Q2, Q6 and Q17.

**Inbound, from `epic-4-decisions.md`:**
- §9 closes under G10 and G11. The workphase cascade goes, and nothing
  is written in its place;
- §12's TC-5.15 fix, and the retiring of TC-6.11, TC-6.13 and BCU-3.4;
- §12's ATT-5.11, both halves (G9);
- §12's ATT-1.15, revised or retired with the cascade (G10);
- the A6 audit's #44 and #45, with the re-run's #24 and #25: the
  workflow-membership rule written four ways, and the active/done split's
  three homes;
- the API contract migration's triage (2026-11-20): OQ2, OQ3, OQ5 and
  OQ10, with their evidence in the plan's Inbound.

**Depends on:** the API contract migration, now complete. **Unblocks:** every story here.
**Verified by:** API tests, and the board's Playwright tests it breaks,
fixed in the story.

### Story 2 — The board under the status model
**Plan:** [`story-2-board-under-status-model.md`](story-2-board-under-status-model.md)
(a stub; it holds the wiki rulings Story 1's Phase 1 leaves for it).

**Goal:** a board chooses whether to show Backlog, a Backlog list takes a
manual order, a Done list reads newest first, and a Stub is drawn by its
own status. Story 1 gave the board minimal Backlog and Done columns; this
story finishes the board's side of the status model.

**Builds:** G8's Backlog choice, G12, G16 and G17.

**For its plan:**
- where the Backlog column sits, how a board turns it on or off, and whether
  Backlog and Done reorder among a board's columns. Story 1 ships the
  Backlog list first and the Done list last, ahead of Unsorted, neither
  with the column controls or an add-item form (accepted as built, Nathan,
  2026-11-30);
- a manual order within the Backlog list, which Story 1's column doesn't take;
- how a newest-first Done list breaks a tie, and where an item previewed
  into it reads. Today a tie reads in creation order and a previewed
  item reads last (wiki item-positioning §6).

**Inbound:**
- §12's two drag questions, and the side highlight's ruling that goes
  with them;
- Story 6.1's C-6b: the card-list facts derived in three places
  (`epic-8-decisions.md`, the column rework's item 2), unless Story 1
  takes it with its `isTerminal` reads;
- a Stub's stale `effectiveStatus`, deferred out of Story 1 (Nathan,
  2026-11-29). A parent's status write changes what its Attached
  descendants read, so an older answer for a child could put back an
  `effectiveStatus` read before the write. Story 1's ATT-1.15 guarded the
  same hazard under the workphase cascade and is retired with it (G10).
  No wiki rule says what the client does, and nothing draws an effective
  status until a Stub does, so the hazard can't be tested before this
  story's done look. Needs the PO's rule, where the Stub's look is written
  (wiki item-attachment §12), and a Test Planner case that replaces
  ATT-1.15's check. The same write leaves a second gap, deferred with it
  (Nathan, 2026-11-30): Story 1's board doesn't refresh a loaded Stub's
  `effectiveStatus` after its parent's status write. The written row's
  answer is folded in, and its Stubs keep what the last board read gave
  them. Choose the refresh with the rule: read the board again after such a
  write (`writes.complete`'s `needsResync`) and accept the "Loading board…"
  flash, or something narrower. If Story 4's checkbox is the first to draw
  the value, both move there.
- **`BoardView.tsx` holds state and wiring beside the board's rendering**
  (Story 1's code quality audit, Nathan, 2026-12-03). At 513 lines it holds
  the hierarchy modal's open state (`:65-66`, `:131-144`), the workphase
  notice (`:51`, passed to the panel at `:321`) and the board root's drag
  attributes (`:370-384`), and `useWorkphaseManagement.ts` holds
  `addingWorkphase` and `newWorkphaseName` (`:9-10`), drafts only the
  workphase panel uses. The Backlog choice (G8) adds more state here.
  **Fix:** move the modal's state and the root attributes out, into a hook
  and a small component, and the drafts into the panel.
  `workflow/AGENTS.md` names `BoardView.tsx` as the owner of the modal's
  state, so that line changes with it. **Level:** code. **Owner:** the Coder.
- **`StatusColumn.tsx` copies `BoardColumn.tsx`'s frame** (same audit). The
  header row's classes (`mb-3 flex items-center gap-1.5 px-1`,
  `BoardColumn.tsx:93`, `StatusColumn.tsx:42`) and the body wrapper's
  (`relative flex min-h-[120px] flex-1 flex-col`, `BoardColumn.tsx:144`,
  `StatusColumn.tsx:46`) are each written twice, so the two column kinds
  drift whenever one changes. Whether the Backlog and Done lists reorder
  among a board's columns and turn on or off, the first plan question
  above, settles whether `StatusColumn` is a variant of `BoardColumn`.
  **Fix:** once that's decided, share the frame. The two title and body
  constants `StatusColumn` imports from `BoardColumn.tsx` move to
  `boardBadges.tsx` earlier, in the audit's fix batches, so this entry is
  the frame alone. **Level:** code. **Owner:** the Coder.
- **`useBoardDnd.ts`'s pickup derivation is testable only by rendering the
  hook** (Story 1's code quality audit, Watch List 28, Nathan, 2026-12-03).
  The file is 962 lines, and by the audit's count holds seven jobs. The
  start of `handleDragStart` (`:641-744`) is its one clean seam: pure up to
  `beginDragAt`, it derives the active item as the board draws it, the
  classification, the `origin`, the containing Card and the carried branch.
  This story's Backlog placement by drag edits that block. **Fix:** do it
  first in this story's build, so the Backlog drag's changes land in a pure
  function with its own unit tests. Move the block into one, called from
  `handleDragStart`, and update the lines of `workflow/AGENTS.md` that name
  `handleDragStart` and `beginDragAt`. **Level:** code and tests. **Owner:**
  the Coder.
- **A drag locked in the Backlog or Done list holds its context only over
  the short list** (Story 1's code quality audit, finding #3, Nathan,
  2026-12-03). A list is drawn as a content-sized list inside a full-height
  column body (`StatusColumn.tsx:46-60`) and its region kind is `'status'`,
  so `dragStructure.ts:155` gives `boundsRect` only to a `'column'` and
  `dragOverlayGeometry.ts:165-168` clamps `y` for every kind but a column.
  The cursor going down into the empty body, and resting past
  `popDelayMs`, pops the drag out to Board. The carried copy can't follow,
  and a release writes nothing, where in a merged column the same release
  commits. With a one-card list the copy can't move vertically at all. No
  data is wrong. Wiki board-drag-interaction §2 and §3 give the outer-body
  bound to merged columns, and a DRAG-1 case holds it
  (`docs/test-plans/board-drag-interaction/drag-1-contexts-and-popping.md`,
  "merged column `K` whose cards fill only the top part of its body"); none
  names the lists. **Fix:** in the same Phase 1 pass that edits §2's rule 6
  and §6.1 for G17, the PO extends the bound to the lists. It follows from
  the merged column's rule, so it can be a deduction recorded in the plan's
  Amendments, or a ruling if Nathan disputes it. The Test Planner adds a
  list variant to that case. Then `dragStructure.ts:155` treats `'status'`
  as `'column'` and `dragOverlayGeometry.ts:166` leaves `y` unclamped, with
  a Playwright variant and a Vitest case. In the same pass the PO checks, from
  the audit, whether §1's region list should name the lists, and whether §1.1
  and §3 should say a Descendants layer's parent can be a status list (a Card
  in a list has the region key `status:backlog` or `status:done` as its
  parent's). **Level:** the wiki, then the test plan, then code and tests.
  **Owner:** the PO, then the Test Planner, the QA Engineer and the Coder.
- **The retired case IDs in `compatibilityCases.ts` name cases the plans no
  longer have** (Story 1's code quality audit, from the Code Reviewer's F2,
  Nathan, 2026-12-03). `server/tests/contracts/compatibilityCases.ts:115,
  119, 121, 139, 145, 151, 157, 162, 334, 346` name ATT-1.3, ATT-1.6, ATT-9.1,
  ATT-9.4, ATT-9.5, ATT-9.11, ATT-7.7, TC-6.1, TC-6.2, TC-6.3, TC-6.9,
  TC-2.16 and TC-7.18. The names key entries in
  `apiCompatibility.test.ts.snap`, so renaming a case regenerates its
  snapshot. The renumbering the diff applied gives the likely replacements:
  ATT-1.3 and ATT-1.6 to ATT-1.19 and ATT-1.22, ATT-9.1 to ATT-9.14, ATT-9.4
  to ATT-9.17, ATT-9.5 to ATT-9.18, ATT-9.11 to ATT-9.21, ATT-7.7 to ATT-7.13,
  TC-6.1 and TC-6.3 to STAT-8.1 and TC-6.14, TC-6.2 and TC-6.9 to STAT-8.2 and
  TC-6.17, and TC-2.16 and TC-7.18 to TC-2.39 or TC-2.41, and TC-7.23 (check
  these two against the plan). Nothing breaks: a stale ID in a case name is
  comment-truth. **Fix:** whoever next regenerates the corpus renames them in
  that update. Each ID added to a title takes a Test Reviewer pass, since a
  corpus case may not prove the replacing case, and then the ID is dropped
  instead. **Level:** tests. **Owner:** the QA Engineer, with the Test
  Reviewer.

**Depends on:** Story 1.

### Story 3 — Item ordering and placement
**Plan:** [`story-3-two-position-values.md`](story-3-two-position-values.md)
(a placeholder; it holds the API contract migration's OQ8, and takes
the Inbound below when it's groomed).

**Goal:** decide whether to keep one stored item position or add an
independent sibling position. Define placement for the chosen model,
including how to create beside a neighbor and how items and projects
name a neighbor on a move.

**Builds:** Q23–Q28.

**Folded in from a tech-debt story** (Nathan, 2026-11-12). It was the
second half of `positioning-on-create-and-edit.md`. It changes what the
app does, so it closes by the full story-done checklist, audit included.

**Projects are in scope.** Item and project positions share one
anchor-and-side layer, and their tree operations are kept symmetrical. A
project has no attached or Free state, so its one position is already a
sibling order. If items gain a separate sibling position, it can share
the projects' positioning code. The Free order stays items-only.

**Out of scope:** the resolution math itself, which is wiki positioning
§3's coarsest fit and its fallbacks, and §6's reindex. Both designs
use the existing resolver.

**Inbound,** carried in with the story. Each was routed to it because
its answer may change with the chosen model. The first six came from A6's plan
(`a6-audit-guidance-and-first-run.md`, Open questions) on 2026-10-22.

- **For the PO: does a workphase write disclose its reindex?** (A6
  first-run audit, [archived](../../archive/code-quality-audit-a6.md).)
  `PUT /workphases/:id`'s terminal-flag backfill appends items without
  disclosing the reindex it can trigger
  (`routes/workphases.ts::backfillItemsForTerminalFlip`). Wiki positioning §7
  and item-positioning §5.1 list only item writes. Q4 retires the flag (G5),
  so Story 1 removes the backfill and the question with it. Drop this item
  at grooming once Story 1 has shipped.
- **A project move naming both `prevId` and `nextId`** (A6 first-run
  audit) places by `prevId` and checks only that `nextId` exists.
  Nathan approved a single `anchorId` and `side` for both trees in the
  positioning plan. If Q23 adds an independent order, Q27 decides how
  to identify it. Projects have just the sibling order. If a pair of
  neighbors survives anywhere, G22 refuses one that disagrees rather than
  picking `prevId`.
- **For the Test Planner: wiki item-positioning §2's third `"none"`
  case** (the Coder, A6 batch 3a), an item filed in a workphase of a
  workflow its project doesn't use, has no case among TC-2.13 to
  TC-2.17. `workflows.test.ts`'s positionScope test checks it and
  carries no ID. TC-7.18 states it for an item left in its old workflow
  by a project move, and its route test is `Automated` (A6's Reconciler
  run, 2026-10-22). Review the scope cases against the model Q23 selects.
- **For the Test Planner: TC-3.4's setup has a parent with a workphase**
  (the Coder, A6 batch 3a). Its ID is on the test for a parent with none
  (wiki item-positioning §3: the scope is the parent's children, not a
  workphase). If that variation wants a case of its own, the test's ID
  follows. If the sibling scope widens to every child, revise TC-3.4.
- **For the PO: an anchor with two faults** (the Coder, A6 batch 3d).
  wiki positioning §2 lists four ways a neighbor fails and orders none.
  A neighbor outside the scope that also has no position is now refused
  as outside the scope, for items as for projects. With two scopes,
  "outside the scope" depends on which order the anchor names.
- **For the Test Planner, TC-7.10.** One of its server tests assumes an item with
  no workphase has no comparison scope. Story 1 revisits that premise under D3, which gives a
  Free Backlog or Active item its project's workflow order. Story 3 revisits the
  case for a sibling order if Q23 adds one.
- **For Nathan: whether the UI's `Item.positionScope` becomes required** (A6
  re-run, [archived](../../archive/code-quality-audit-a6-rerun.md) #12, routed
  2026-10-23; `client/src/types.ts`'s `Item`). Nathan ruled on 2026-10-21
  that it stays optional. The re-run then traced every route that
  returns an item, and each attaches it: `routes/items.ts::respondWithItem`,
  `GET /items/:id` and its children, the board and the workflow detail
  (the workflow's item list, after Story 1's D5). The API contract
  migration has since made it required on the wire (`schemas/items.ts`'s
  `itemSchema`), so only the UI model's type is open. A required type would
  let the compiler guard `isStub`. Q27 considers the field and its type
  together under the chosen model.
- **Nathan's note on dual position values,** from Epic 3.5's Story 9,
  which he took out of that roadmap on 2026-10-28. It's Q23.

**Depends on:** Stories 1 and 2. The API contract migration it also
needed is complete.
**Unblocks:** Stories 4–6, and the Sheet's children list.

### Story 4 — Stub checkboxes
**Plan:** [`story-4-stub-checkboxes.md`](story-4-stub-checkboxes.md)
(a stub; it holds the wiki rulings Story 1's Phase 1 leaves for it).

**Goal:** a Stub has a checkbox that sets its own status, within what
its parent's status allows.

**Builds:** G11 and G12 at the surface, and the answer to Q18.

**Inbound,** from Story 1's code quality audit (Nathan, 2026-12-03).
- **The board's answer-fold is written three times, and the checkbox is a
  fourth write path.** In
  `client/src/components/workflow/useItemManagement.ts`, `complete`
  (`:101-118`, a drag's answer, with the placement it recorded and
  `newer`), `handleCreateItem` (`:155-165`, an inline create's) and
  `foldSheetAnswer` (`:172-177`, the Sheet's, which passes no `newer`) each
  take the write's number, answer `positionWrites`, count the answer and
  call `completeItemWrite`. The sidebar does the same in one `foldWrite`
  (`sidebar/useProjectCollection.ts:123`). The steps are the write-ordering
  guard (client `AGENTS.md`, Writes), so a checkbox that copies them a
  fourth time leaves four places to keep in step, and a fix to one is
  missed in another. **Fix:** one fold that the three callers and the
  checkbox pass their own inputs to (`recorded`, `newer`, `sent`).
  **Level:** code and its tests. **Owner:** the Coder.

**Depends on:** Stories 1–3. The checkbox alone could move up into Story
2 if it's wanted sooner. Q18's order waits for Story 3.

### Story 5 — Free Quick Items
**Plan:** [`story-5-free-quick-items.md`](story-5-free-quick-items.md)
(a stub; it holds the wiki rulings Story 1's Phase 1 leaves for it).

**Goal:** a Free item can be a Quick Item. Its tracking mode is stored. On a board
with workphases it shows as a Card with a checkbox in the first workphase's
column. The board offers creation and conversion.

Label the mode selector **Tracking** and expose `trackingMode` in the item
contract with values `quick` and `workflow`. Store the mode in this story and
verify that an attach/detach round trip retains the user's choice (Q17).
The existing `items.type` continues to describe what the item is.

**Builds:** G13, G18, G21's tracking rules, and the answers to Q15, Q17's
stored choice and Q21. Require at least one phase for explicit selection of
Workflow tracking. Verify Quick behavior in an empty workflow with each saved
mode. Settle how an Active Quick Card is presented when there is no first phase,
and how existing items are filed when the first phase becomes available. Story 5
also handles loss and restoration of workflow access. A missing or foreign item
workphase in a populated workflow follows G7 when Workflow tracking applies.

**Inbound,** from Story 1's Triage (Nathan, 2026-11-30). Each is about what
a Free item holds when its project has no usable workflow, or gains one,
which this story's G13 and G21 decide.
- **The clear on the way out of a workflow.** Wiki item-attachment §9 has a
  Free item reparented out into a project that uses no workflow keep its
  status and lose its workphase and its place in an order. Story 1 didn't
  build it. Such an item keeps both, which its `positionScope` of `none`
  and the board ignore, and the API and MCP show it holding another
  workflow's workphase. The moving item, reparented into a project that
  uses a workflow, arrives with no workphase, and Story 1 gives its
  detached descendants the same arrival (its Triage, 2026-11-30).
  The build is a branch in `itemHierarchy.ts::resultingWorkphaseId`, which
  this story rewrites for `trackingMode`, the moved item's position, and a
  loop over the moved subtree's Free descendants. This story's migration
  clears the rows written in the meantime. The §9 passage and
  item-positioning §7.3's last sentence stay Planned for it, with ATT-5.16.
  So does TC-7.21's third clause, an item moved back out reading a null
  `position`: that clause's test in `tests/api/itemReparenting.spec.ts` is
  skipped until the clear is built. So does ATT-7.9's last clause: a child
  detached in a project that uses no workflow reads a null `position`,
  whatever its status. It's the same drop of a stored position when an
  item ends in no order, reached by a detach in place rather than a move.
  Its test in `server/tests/routes/items.hierarchy.test.ts` is skipped
  until then, and Story 5 adds its Backlog and Done variants (Story 1's
  Triage, 2026-12-01).
- **An Active item in a workflow with no workphase is drawn nowhere.** The
  board response lists it in `unsorted.invalidItems` without raising
  `needsAttention`, and the client draws it in no column, list or group.
  G13's presentation with no first workphase decides where it shows, and
  whether the response keeps listing it (wiki boards-columns-unsorted §10).
- **A Free item of a project that gains a workflow holds no position.**
  Order membership is by project (Story 1's D3), so a project that comes to
  use a workflow, by creating one or by moving under another's, brings its
  Free Backlog and Active items into that order, and no write places them.
  One created while the project used none has a null position, so it can't
  be an anchor. G21's recovery places them, by the model Story 3 chooses. A
  project switching between two workflows stays with
  [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md)
  ("A project changes effective workflow").
- **STAT-2.2's Then names no item's tracking.** It accepts `quick` or
  `workflow` for every item, so a build that answered `quick` for all would
  pass. Wiki item-status §2.3 settles each: the Free item in a project whose
  workflow has a workphase is `workflow`, and the Attached one `quick`. The
  Test Planner names each value when this story builds §2.2's second
  passage.

**Also inbound,** from Story 1's code quality audit (Nathan, 2026-12-03).
- **The rule "where a Free item that holds no place in an order is placed"
  is written three times, and the copies disagree.** A create answers
  `position: null` for a Free item that is Done or in a project with no
  workflow (`server/src/lib/itemHierarchy.ts::resolveCreatePlacement`,
  `:330-333`). A write nulls the position only for Done, and leaves a
  no-workflow item's alone (`applyHierarchyRequest`'s Free branch,
  `:532-555`, with the `wasInOrder` test at `:539-543`). Both follow
  `itemPositionScope.ts::classifyPositionScope` (`:23-33`) for the scope.
  The disagreement is the clear in the first item above, which Story 1
  deferred, so sharing the decision before it is built would build the
  clear. **Scenario:** child C, created Attached under Q in a project with
  no workflow, holds position 1. `PATCH /items/C/move {isAttached: false}`
  answers `position: 1, positionScope: 'none'`, where a create of the same
  detached child answers `position: null`. Giving the project a workflow
  later puts C in the order at its old sibling number, the hole in "A Free
  item of a project that gains a workflow holds no position". **Fix:**
  build the clear and the decision together, so a create and a write read
  one rule. **Level:** code. **Owner:** the Coder.
- **The hierarchy fields are spelled out at each place that carries them,
  so a new one is edited in all.** `server/src/schemas/items.ts` lists them
  at `:65` (`intentFields`), `:80` (the order an error names them), `:104`
  (the message) and `:116-118` (the shape handed on); `routes/items.ts` at
  `:196` and `:205-206` (the `PUT`) and `:125-136` (the create, one field
  at a time); `lib/mcpTools.ts` at `:140` and `:176`. If `trackingMode` is
  written through the same request shape, each site takes it, and a site
  missed is a field that one write accepts and another drops. **Fix:** one
  field list in `schemas/items.ts` that the others read. **Level:** code.
  **Owner:** the Coder.

**Depends on:** Stories 1–3.

### Story 6 — A Quick Item that completes itself
**Plan:** [`story-6-self-completing-quick-item.md`](story-6-self-completing-quick-item.md)
(a stub; it holds the wiki ruling Story 1's Phase 1 leaves for it).

**Goal:** a Free Quick Item with attached children becomes Done by
itself when the last of them is checked. The last story, cut if the epic
runs long.

**Builds:** G19.

**Depends on:** Stories 4 and 5.

### Story 7 — The migration's cleanup
**Plan:** [`story-7-migration-cleanup.md`](story-7-migration-cleanup.md)
(a stub; no new wiki rule is expected).

**Goal:** the old model's leftovers go. The terminal workphases are
deleted, so no board shows a double Done, and the terminal flag's
database columns are dropped. Clear the remaining legacy workphase copies on
attached items (Q2, D6).

**Split out of Story 1** (Nathan, 2026-11-12, that plan's D6), so no
user data is deleted in the story that changes what the data means.
Story 1's code stops reading everything this story deletes, so it's
safe at any point after Story 2.

**For its plan:**
- a column covering only a deleted workphase is deleted with it, as a
  workphase delete does today (wiki boards-columns-unsorted §8). A
  column covering an old "Done" workphase and others shrinks;
- what Nathan's own data holds: any workflow with two terminal
  workphases, or a "Done" workphase someone has since used as an
  ordinary column, is checked before the delete;
- the backfill left Done items holding their old terminal workphase.
  The delete clears it (`ON DELETE SET NULL`).

**Depends on:** Story 2.

### The close
The epic closes by the epic-done checklist: an epic-wide audit and a
Reconciler run. The checklist allows no `Pending PO` case at close, and
two are routed here today:
- **TC-6.13** is retired with the terminal flag (G5).
- **ATT-5.11** is ruled in both halves (G9), and Story 1's wiki and cases
  carry it. Re-filing between two workflows that each have workphases
  stays with Cross-Project Item Moves.

---

## Living docs this epic changes

For sizing. Each owner makes its own changes, from a story's handoff.

- **The wiki (PO):**
  - a page for the status model and Quick Items, new;
  - item-positioning §2, §5, §6 and §7.4 for the status model. Story 3 answers
    its first Open question and revises §1–§3 if it adds a sibling order;
  - positioning §2 for relative placement, and §7 if Q23 changes what
    a reindex must disclose;
  - item-attachment §2, §2a, §9, §10, §11a, §12 and §14, and its Open
    question on a project that uses no workflow;
  - boards-columns-unsorted §3, §6, §8 and §10, with the Backlog and Done
    columns;
  - board-drag-interaction §2's rule 6, §6.1, the drops on the Backlog and
    Done columns, and its Open question on zooming into a done Card;
  - the item and workflow reads, which no page describes yet (Story 1's D5).
- **The test plans (Test Planner):** the cases under those sections, and
  a catalog for the new page. Story 3 reviews the scope cases (TC-2.13
  to TC-2.17, TC-3.4, TC-7.10 and TC-7.18) for changes under Q23.
- **Root `AGENTS.md` (Architect):** the data model's notes on the
  terminal flag, the `items` row, the hierarchy-write primitive's reach,
  and "One position math layer".

---

## Routed out of this epic

- [Retire the seeded quick workflow template](../tech-debt-stories/retire-quick-workflow-template.md)
  follows Free Quick Items. Story 1 still removes the seeded Done phases under D6.
- **The column merging-expanding rework** (`epic-4-decisions.md` §11):
  already moved to `epic-8-decisions.md`.
- **The start datetime** (§10): to the Tags & Type System epic
  (`epic-5-decisions.md`, "Deferred from the Quick Items epic").
- **Cross-workflow re-filing** (G9) belongs to
  [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md).
  The [Sheet plan](../epic-7-decisions.md) may use those rules for a Move to Project dropdown or defer the control.
- **How "closed" fits the status model** (`epic-7-decisions.md`, on
  deleting an item): that epic's question. Story 1 gives it the three
  statuses to answer against.
- **How the Backlog and Done columns finally look:** the board's
  presentation rework, with the rest of `epic-8-decisions.md`'s list.
- **Events for status changes,** such as entering Done: the Dashboard,
  Navigation & Notifications epic (`epic-8-decisions.md`, Q6). Story 1 adds
  no notification rule.
- [HTTP Verb Convention for Writes](../tech-debt-stories/http-verb-convention.md):
  whether partial edits move from PUT to PATCH, decided after Story 1.
- [Filters for a Workflow's Item List](../tech-debt-stories/workflow-items-filters.md):
  filters on the item list Story 1 adds, starting with Done.
- [Ordering of the API's Item Lists](../tech-debt-stories/api-list-ordering.md):
  whether the API sorts its lists or promises no order, such as the item
  list Story 1 adds, which promises none.
