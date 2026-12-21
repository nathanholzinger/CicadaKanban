# Epic 4 — Story Roadmap: Quick Items and the Status Rework

High-level story separation for Epic 4. Each story below is a discrete piece
of work that carries its own test-plan cases. Implementation detail lives
outside this file: each story gets its own plan under this folder when it's
picked up.

**Status: planning (opened 2026-11-12).** The status model is ruled
(Settled ground rules, and Story 1's Phase 0). The stories stay a draft
until each is groomed. Q15's drop rule and Q21 are open in the stories
they land in.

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
  - **Story 3, item ordering and placement,** keeps one stored item
    position (Q23, ruled 2026-12-14), and builds relative placement on
    create and the shared item/project move request. Q25 and Q27 apply
    them to writes and responses.
  - **Stories 4–6** use those contracts for Stub checkboxes, Free Quick
    Items and self-completion. Story 5 owns the board's create and
    convert actions under Q21.
- **Story 7, the migration cleanup,** can run at any point after Story 2.
- **Story 8 revisits the provisional decisions,** last before the close,
  once the checkbox has been used through the Quick Item stories.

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
- **G8. A board shows Backlog and Done** (Q5; Nathan, 2026-12-06). Every
  board shows both, Backlog first and Done last, and neither merges into a
  column with a workphase. Whether a board may hide either, reorder them
  among its columns or merge them waits in
  [Board Rework](../tech-debt-stories/board-rework.md). G8 first left
  Backlog a board's own choice.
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
| Q5 | Backlog and Done on a board | Ruled: G8. Story 1's placement stands; hiding, reordering and merging wait in Board Rework |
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
| Q18 | Where a checked Stub shows | Ruled for Story 4: it stays. Story 8 revisits it |
| Q19 | A parent that completes itself | Ruled: G19 |
| Q20 | The start datetime | Ruled: out of this epic, to the Tags & Type System epic |
| Q21 | Creating a Quick Item | Open, in Story 5's plan |
| Q22 | The names | Ruled in Story 1's D1 |
| Q23–Q28 | One or two stored item positions | Ruled: one stored position, and the sibling order goes to `epic-7-decisions.md` Q6. Q24–Q28 apply it |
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
- **Ruled (Nathan, 2026-12-18): (b), it stays,** for Story 4 (its plan's
  D1). Sized at grooming, sinking adds a drag-layer phase: a rule for
  the gaps between checked rows, a preview that follows it, and a carried
  Stub that changes group mid-drag. Staying forecloses nothing, since
  checking keeps the stored position either way (Q25). Story 8 weighs
  whether to re-decide it.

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
**Ruled (Nathan, 2026-12-14): keep one stored position.** Nothing in this
epic reads an order across a parent's Attached and Free children. Whether
the Sheet lists children in one order or in groups is the Work Item
Detail & Chat UI epic's to decide, as [`epic-7-decisions.md`](../epic-7-decisions.md)'s
Q6. Q6 carries what a sibling position would need, from the options
below and Q24–Q28. Those questions now apply the single position.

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
- **Ruled (Nathan, 2026-12-14): the scopes stay as they are.** An
  Attached child is ordered among its parent's Attached children (wiki
  item-positioning §3). A Free Backlog or Active item, top-level ones
  included, is ordered in its workflow's order (§2, G20). A Free Done
  item, a projectless one, or one whose project uses no workflow holds
  none. No order is kept among a project's top-level items.
- With one value, attachment and the status model determine its scope.
  With two, the proposed sibling order covers all of a parent's children
  across statuses. For a root item, the recommendation is to order it
  among its project's root items. Whether roots need this position is open.
- Q6 governs the Free board order under either design. A project changing
  workflows stays deferred under G9 (wiki item-positioning's second Open
  question).

**Q25. Which writes affect each order?** (was decision 6)
- **Ruled (Nathan, 2026-12-14): wiki item-positioning §2.1 and §6
  cover them.** Checking or unchecking a Stub keeps its position, as
  for any Attached child. Checking a Free Quick Item drops it, as
  entering Done does, and unchecking it appends it. A change of
  tracking mode changes no scope, so it keeps the position, as a
  workphase change with no anchor does. The wiki doesn't name that
  write yet, and Story 5, which builds `trackingMode`, hands the line
  to the PO.
- Cover create, reorder, reparent, attach, detach, status change, check,
  uncheck and change of tracking mode. G20 applies whichever model is chosen.
- With one value, a move has one resulting scope. With two, the
  recommendation is to keep a place in each order the item stays in
  unless the write requests another place there. For example, detaching
  could keep the sibling position and use the drop to set the Free
  position. Entering an order without explicit placement would append.

**Q26. What each surface reads** (was decision 7)
- **Ruled (Nathan, 2026-12-14).** The board's lists read the workflow
  order, and a Card's Stubs the Attached children's order. Whether a
  checked Stub sinks is Q18, in Story 4. The Sheet's children list is
  `epic-7-decisions.md`'s Q6. Whether the API sorts its lists stays with
  [Ordering of the API's Item Lists](../tech-debt-stories/api-list-ordering.md).
- The board's Free lists read the board order. With one value, the
  Card's Stubs read the attached-child order. With two, they could read
  the sibling order filtered to attached children, and the Sheet or MCP
  could read the full sibling list.
- Settle the Card's reading order with Q18, which asks where a checked
  Stub appears.

**Q27. The API's shape** (was decision 8)
- **Ruled (Nathan, 2026-12-14).** `position` and `positionScope` keep
  their shape, and no write names which order it means. Story 3 builds
  `anchorId` and `side` on an item create, and moves a project move from
  `prevId` and `nextId` to `anchorId` and `side`. A `side` with no
  anchor, or a null one, places an item or project at the start or end
  of its whole order, and an empty-string anchor stays a 400, as every
  reference's is (Nathan, 2026-12-14; Story 3's plan, Approach). The
  client's `Item.positionScope` becomes required (Nathan, 2026-12-14).
- Apply Q23–Q26 to the item and project contracts. With one value,
  the server can derive an item's order from its resulting state.
  With two, decide how a create or move identifies the intended order,
  how the response represents the positions and `positionScope`, and
  how it discloses a reindex in either order (wiki positioning §7).

**Q28. Does the chosen model require a data migration?** (was decision 9)
- **Ruled (Nathan, 2026-12-14): none,** since nothing new is stored.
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

### Story 1 — The status model ✅ (done 2026-12-06)
[Story 1 plan](../../archive/story-1-status-model.md). Phase 0's decisions, D1–D6, are ruled.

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

### Story 2 — The board under the status model ✅ (done 2026-12-18)
**Plan:** [`story-2-board-under-status-model.md`](../../archive/story-2-board-under-status-model.md)
(built and tested, and closing: the coverage review, the audit and
their fix batches are done, and sign-off is next).

**Goal:** a Backlog list takes a manual order, a Done list reads newest
first, and a Stub whose effective status is Done is drawn as done. Story 1 gave the board
minimal Backlog and Done columns; this story finishes the board's side of
the status model.

**Builds:** G12, G16 and G17. G8's Backlog choice left this story
(Nathan, 2026-12-06): Story 1's columns stay as built, the Backlog list
always shown and first, the Done list always shown and last, ahead of
Unsorted, neither with the column controls or an add-item form. Hiding,
reordering and merging them wait in
[Board Rework](../tech-debt-stories/board-rework.md).

**For its plan, and Inbound:** moved into the plan when it was written
(2026-12-06). Its Phase 0 holds the answers to the plan questions (the
Backlog list's drag, and the Done list's tie-break). Its Inbound
deferrals hold §12's drag questions, C-6b (closed), a Stub's stale
`effectiveStatus`, and the Story 1 audit's entries on `BoardView.tsx`'s
state, `StatusColumn.tsx`'s frame, `useBoardDnd.ts`'s pickup derivation,
the lists' bound (finding #3) and the retired case IDs (F2).

**Depends on:** Story 1.

### Story 3 — Item ordering and placement ✅ (done 2026-12-18)
**Plan:** [`story-3-item-ordering-and-placement.md`](../../archive/story-3-item-ordering-and-placement.md)
(planned and approved 2026-12-14).

**Goal:** an item keeps one stored position (Q23, Nathan, 2026-12-14).
Define placement for it, including how to create beside a neighbor and
how items and projects name a neighbor on a move.

**Builds:** Q24–Q28's answers (Nathan, 2026-12-14), under Q23's ruling.

**Folded in from a tech-debt story** (Nathan, 2026-11-12). It was the
second half of `positioning-on-create-and-edit.md`. It changes what the
app does, so it closes by the full story-done checklist, audit included.

**Projects are in scope.** Item and project positions share one
anchor-and-side layer, and their tree operations are kept symmetrical.

**Out of scope:** the resolution math itself, which is wiki positioning
§3's coarsest fit and its fallbacks, and §6's reindex triggers.

**For its plan, and Inbound:** moved into the plan when it was written
(2026-12-14). Its Phase 0 holds the rulings as D1–D7. Its Inbound
deferrals hold the A6 entries carried in with the story, each checked
against the current code and catalog, with the positioning plan's
Decisions 1–3, OQ8, ATT-1.26's surface runs and Story 2's audit #32.

**Depends on:** Stories 1 and 2. The API contract migration it also
needed is complete.
**Unblocks:** Stories 4–6.

### Story 4 — Stub checkboxes
**Plan:** [`story-4-stub-checkboxes.md`](story-4-stub-checkboxes.md)
(planned 2026-12-18).

**Goal:** a Stub has a checkbox that sets its own status, within what
its parent's status allows.

**Builds:** G11 and G12 at the surface, and the answer to Q18.

**Ruled at grooming** (Nathan, 2026-12-18): Q18 and two more, its plan's
D1–D3. Each holds for this story, and Story 8 revisits them.

**Inbound,** from Story 1's code quality audit (Nathan, 2026-12-03): the
board's answer-fold, written three times. It moved to the plan's Inbound
deferrals when the plan was written (2026-12-18).

**Depends on:** Stories 1–3, all done.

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
  workflow (`server/src/lib/itemCreate.ts::resolveCreatePlacement`,
  `:93-94`). A write nulls the position only for Done, and leaves a
  no-workflow item's alone (`itemHierarchy.ts::applyHierarchyRequest`'s
  Free branch, `:425-450`, with the `wasInOrder` test at `:432-436`). Both
  follow `itemPositionScope.ts::classifyPositionScope` (`:24-34`) for the
  scope.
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

**Also inbound,** from Story 2's code quality audit (Nathan, 2026-12-10).
Each is in the create and move derivation this story rewrites for
`trackingMode`, so doing it first would mean doing it twice.
- **A create picks its default workphase before its transaction opens**
  (#28). `server/src/lib/itemCreate.ts::settleCreate` resolves the first
  workphase for a create that names none, and `routes/items.ts`'s
  `POST /` opens the transaction after `resolveCreate` returns. **Scenario:** a workphase deleted between the two
  gives a foreign-key failure and a 500. A move re-derives inside `tx`.
  **Fix:** re-derive the default inside the transaction when the request
  named none. **Level:** code. **Owner:** the Coder.
- **A create restates the move's status and workphase derivation** (#31).
  `itemCreate.ts::settleCreate` repeats three of the move's rules: an
  Attached item holds no workphase (`itemHierarchy.ts::resultingWorkphaseId`),
  naming a workphase makes the item Active (`deriveResultingState`), and
  entering Active with none named takes the first (`resultingWorkphaseId`'s
  last line). They agree today, and
  `server/tests/routes/items.workphase.test.ts:552-627` checks that the
  refusals match, not what is stored. `itemHierarchy.ts` also hosts the
  rules both share (`namedWorkphaseRefusal`, `firstWorkphaseFor`,
  `completedAtFor`, `placementRefusal`) beside the resulting-state
  derivation, so `itemCreate.ts` imports the move primitive to reach them. **Fix:** an `itemWriteRules.ts` with
  the shared rules and one `workphaseFor({ endsAttached, status, named,
  workflowId })` that both call. Story 2 narrowed `itemCreate.ts`'s header
  to say the checks, not the rules, are `itemHierarchy.ts`'s; once the
  rules are shared it can say so again. **Level:** code. **Owner:** the
  Coder.
- **The workphase a Free Active item holds is computed three times in
  `itemHierarchy.ts`** (#33): in `resultingWorkphaseId`,
  `applyHierarchyRequest` (`heldWorkphaseId`) and
  `arriveDetachedDescendants`. The Free-descendants filter is written as
  the attachment flag alone in `crossWorkflowError` and
  `arriveDetachedDescendants`. **Fix:** a `heldWorkphaseId(item)` beside
  `isAttachedChild`, and `not(attachedChildSql)` at both filters.
  **Level:** code. **Owner:** the Coder.
- **"A Free Done item holds no position" is tested inline twice in the
  client** (#41): `client/src/components/workflow/itemListOps.ts:120` and
  `itemWriteReconciliation.ts:35`, both citing item-positioning §6. It's
  the client's half of the first "Also inbound" entry above, so it goes
  with it. **Fix:** a `drawnHoldsNoPosition(item, placements)` in
  `itemListOps.ts`, used at both. **Level:** code. **Owner:** the Coder.

**Also inbound,** from Story 3's grooming (Nathan, 2026-12-14, Q25).
- **A change of tracking mode keeps a Free item's position.** It changes
  no scope, so it keeps the position, as a workphase change with no
  anchor does (wiki item-positioning §2.1). The wiki names no such write yet. **Fix:** the
  PO adds it to §2.1 when this story builds `trackingMode`. **Level:**
  the wiki. **Owner:** the PO.

**Also inbound,** from Story 3's code quality audit (Nathan, 2026-12-17).
Each is in the create, move or arrival code this story rewrites for
`trackingMode`, so doing it first would mean doing it twice.
- **A cross-workflow reparent rebuilds the workflow order once per arriving
  descendant** (#26). `itemHierarchy.ts::arriveDetachedDescendants` calls
  `itemPositionScope.ts::appendToWorkflowOrder` for each Free descendant it
  moves: an ancestor walk and two full scans each, inside the transaction.
  `deepSeed.ts` does the same, dev-only. **Fix:** build the order's scope
  once, and place each row against it, each arriving row joining the scope
  before the next is placed. **Level:** code. **Owner:** the Coder.
- **"Place by side, or else append" is written in the create and in the
  project position** (#29). `itemCreate.ts::createPosition` and
  `projectPosition.ts::resolveProjectPosition` each choose between
  `resolvePositionByAnchorAndSide` and an append. `createPosition` also reaches
  one scope two ways: `createScope(false, …)` builds the query
  `appendToWorkflowOrder` does. `applyHierarchyRequest`'s two appends stay
  as they are (Story 3's Triage: the workflow order is defined once, in
  `positionScopeFor`). **Fix:** a table-generic
  `resolvePlacedPosition(table, scope, tx, placement, reindexed)` in
  `positionResolver.ts`, which both call. **Level:** code. **Owner:** the
  Coder.
- **The item and project move parsers run the same steps, built slightly
  differently** (#31). `schemas/items.ts::parseHierarchyShape` and
  `schemas/projects.ts::parseProjectMove` each check an anchor with no side
  after the fields' types, as `placementFields.ts::parsePlacement` does for
  a create. The differences, an array guard in one and a closing aggregate
  parse in the other, can't be reached through either route. **Fix:**
  `anchorWithoutSideError(fields)` in `placementFields.ts`, and a shared
  move-parse step if the field list above makes one natural. **Level:**
  code. **Owner:** the Coder.

**Also inbound,** from Story 4's grooming (Nathan, 2026-12-18, its plan's
D3).
- **ATT-1.25's Card half: a Card's status set by a write that isn't a
  drag.** Story 4 changes no Sheet, so a Stub's checkbox is its only such
  write, and ATT-1.25 closes there through a Stub with Stubs of its own.
  The case's Card, set Done and then Active, with its Stubs drawn by each
  answer, has no write but a drag until this story's Quick Card checkbox.
  **Fix:** the Test Planner places the half in this story's cases, from
  Story 4's rewording of ATT-1.25. **Level:** the test plan, then a
  surface test. **Owner:** the Test Planner, then the QA Engineer.

**Also inbound,** from Story 4's code quality audit (Nathan, 2026-12-21,
[Story 4's close](story-4-close.md), its list's 3s). This story's Quick
Card checkbox joins Story 4's Stub checkbox in the same code, so each split
is named once both checkboxes are there.
- **`useBoardDnd.test.ts`'s two integration describes go to a test file of
  their own** (#24). The checkbox's and the re-drag's describes
  (`client/src/components/workflow/useBoardDnd.test.ts`, from "useBoardDnd:
  a Stub's checkbox") run over the real `useItemManagement`, in a file of
  about 1,040 lines. A Card checkbox's write tests would join them. Story
  4's fix batch 7.1 gives them one fixture, which the zero-delay describe
  shares, so the split needs it in a shared test module. **Fix:** a
  `useBoardDnd.writes.test.ts`, with the Card checkbox's tests. **Level:**
  tests. **Owner:** the Coder.
- **`itemListOps.ts`'s status-reader block goes to its own module, if this
  story grows it** (#24). `client/src/components/workflow/itemListOps.ts`
  holds the board's status readers (`effectiveStatusReader`,
  `stubCheckReader`) beside its list operations. `workflow/AGENTS.md` names
  them there. The block is a clean seam toward a `boardEffectiveStatus.ts`.
  Its tests are named in six test-plan files' Automation lines, so moving
  them is a Reconciler step. **Fix:** if the Card checkbox adds a reader,
  split the block and its tests, and the QA Engineer hands the move to the
  Reconciler. **Level:** code. **Owner:** the Coder.

**Also inbound,** from Story 4's close (Nathan, 2026-12-21, [Story 4's
close](story-4-close.md), Triage). The Auditor found three tests that may
not prove what they say. No plan covers their code, so this story's
coverage review takes them up by name. Each was checked at `2726daac`.
- **`server/tests/routes/items.test.ts:527-532`,** "returns 400 when moving
  to a non-existent workphaseId". Its project has no workflow, so the 400
  may come from the no-workflow refusal and not the unknown id. It carries
  no case ID.
- **DRAG-6.36, `tests/ui/stub-checkbox-writes.spec.ts:145`.** Its frame
  recorder checks only that it found S's row in some frame (`seen > 0`),
  so a frame without the row passes "S is never drawn checked". DRAG-3.46's
  recorder checks `seen === frames`.
- **`client/src/lib/hierarchy.test.ts:258`,** titled with TREE-4.12. It
  checks that the nodes and moves it's given aren't changed, and that a
  node that's gone is skipped. Whether the second half is TREE-4.12's, a
  drawn move that keeps the client's positions, is open.

**Fix:** the QA Engineer names the three in the coverage review's brief.
The Test Reviewer judges each one, and a test it finds short goes to this
story's Triage. **Level:** tests. **Owner:** the QA Engineer.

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

### Story 8 — Revisit the provisional decisions
**Plan:** none yet. It's written when the epic reaches this story, and
this entry holds its scope until then.

**Goal:** a triage of the decisions Nathan ruled for one story's purposes
and doesn't expect to be final (Nathan, 2026-12-18). For each, he rules
either:
- **re-decide it before the epic closes,** with the new answer built in
  this story, by the standard order;
- **or defer the decision** to a home outside the epic, where it lands
  before the close.

**Kept apart from Story 7** (Architect, 2026-12-18). Story 7 deletes user
data and can run any time after Story 2. This triage needs the
decisions used first, so it runs last.

**Inbound,** from Story 4's grooming (Nathan, 2026-12-18), that plan's
D1–D3. Each was ruled because it forecloses nothing: a fuller answer
later needs no data change.
- **A checked Stub stays where it is** (Q18). The alternative is that it
  sinks below its unchecked siblings and returns to its place when
  unchecked. **A likely home, if deferred:** Board Rework.
- **Unchecking a Stub sets its own status to its parent's effective
  status.** Under an Active parent G11 leaves no choice. Under a Backlog
  parent the alternative is `active`, which the board draws the same.
- **The Sheet shows and sets no status, and its children list has no
  checkbox.** **A likely home, if deferred:** the Work Item Detail & Chat
  UI epic, which designs the Sheet (`epic-7-decisions.md`).

**Depends on:** Story 4. Sequenced after Stories 5 and 6, so the triage
weighs the checkbox once the Quick Item stories have used it.

### The close
The epic closes by the epic-done checklist: an epic-wide audit and a
Reconciler run. The checklist allows no `Pending PO` case at close, and
two are routed here today:
- **TC-6.13** is retired with the terminal flag (G5).
- **ATT-5.11** is ruled in both halves (G9), and Story 1's wiki and cases
  carry it. Re-filing between two workflows that each have workphases
  stays with Cross-Project Item Moves.

The close's Reconciler run also settles three cases whose tests carry their
IDs while the catalog shows them `Open` (Story 3's code quality audit,
routed here by Nathan, 2026-12-17). Their tests predate Story 3, and no
story's coverage review has judged them. Each needs the Test Reviewer's
verdict first.
- **TREE-1.14:** `client/src/components/sidebar/useProjectDragReorder.test.ts`
  and `client/src/App.pendingMove.test.tsx`.
- **TREE-9.4:** `client/src/components/sidebar/useProjectCollection.test.ts`.
  Drag Automation Hardening's "Batch 4g — deferred Coder work" holds both
  TREE cases' deferred work. If the verdict finds it still undone, they stay
  `Open` with it.
- **DRAG-4.23:** `client/src/components/workflow/dragCollision.test.ts` and
  `popSession.test.ts`.

---

## Living docs this epic changes

For sizing. Each owner makes its own changes, from a story's handoff.

- **The wiki (PO):**
  - a page for the status model and Quick Items, new;
  - item-positioning §2, §5, §6 and §7.4 for the status model. Its first
    Open question stays open, for the Work Item Detail & Chat UI epic (Q23);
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
  a catalog for the new page. Story 3's plan checked the scope cases its
  Inbound named: TC-3.4 waits for its Phase 2, and the rest are closed
  (its Inbound deferrals).
- **Root `AGENTS.md` (Architect):** the data model's notes on the
  terminal flag, the `items` row, the hierarchy-write primitive's reach,
  and "One position math layer".

---

## Routed out of this epic

- [Retire the seeded quick workflow template](../tech-debt-stories/retire-quick-workflow-template.md)
  follows Free Quick Items. Story 1 still removes the seeded Done phases under D6.
- **The column merging-expanding rework** (`epic-4-decisions.md` §11):
  in [Board Rework](../tech-debt-stories/board-rework.md).
- **Hiding, reordering or merging the Backlog and Done columns** (G8):
  [Board Rework](../tech-debt-stories/board-rework.md).
- **The start datetime** (§10): to the Tags & Type System epic
  (`epic-5-decisions.md`, "Deferred from the Quick Items epic").
- **Cross-workflow re-filing** (G9) belongs to
  [Cross-Project Item Moves](../tech-debt-stories/hardening/cross-project-item-moves.md).
  The [Sheet plan](../epic-7-decisions.md) may use those rules for a Move to Project dropdown or defer the control.
- **How "closed" fits the status model** (`epic-7-decisions.md`, on
  deleting an item): that epic's question. Story 1 gives it the three
  statuses to answer against.
- **How the Backlog and Done columns finally look:** the board's
  presentation, in [Board Rework](../tech-debt-stories/board-rework.md).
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
