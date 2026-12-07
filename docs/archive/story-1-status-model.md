# Epic 4 Story 1 — The Status Model

**Type:** story · **Written:** 2026-11-12 by the Architect · **Status:** planning. Phase 0's decisions, D1–D6, are ruled · **Sequenced:** first in Epic 4. The positioning decisions and the API contract migration it waited on are complete ([Epic 4 roadmap](epic-4-roadmap.md#sequencing)).

## Goal

Every item holds a status, `backlog`, `active` or `done`. A workflow's workphases subdivide Active. Done stops being a property of a workphase. The backfill reads the old terminal flag once. The running app uses item status, and Story 7 removes the terminal workphases and the flag columns (D6). An attached item has its own status and reads as the later of that status and its parent's effective status. Attaching clears its workphase and preserves its tracking choice.

It builds the roadmap's ground rules G1–G6, G7, G8's minimum, G9's 400, G10, G11, G14, G15, G20, G21 and G22, and the answers Phase 0 gives to Q2, Q6, Q17 and Q22. It also takes the board's minimum: the change that keeps the board working once Backlog and Done are statuses (D4).

**Out of scope:**
- **A board's choice to show Backlog, the Backlog column's place and manual order, the Done column's new behaviors, and a Stub's done look** (G8's Backlog choice, G12, G16, G17). They're Story 2's. This story takes only the board change that keeps the board working: a Backlog and a Done column read from status (D4).
- **Filters on a workflow's item list.** Story 1 adds the list unfiltered (D5). [Filters for a Workflow's Item List](../tech-debt-stories/workflow-items-filters.md) adds them.
- **The verb of the item edit.** `PUT /items/:id` stays a partial edit under its current verb. [HTTP Verb Convention for Writes](../tech-debt-stories/http-verb-convention.md) decides whether it becomes PATCH.
- **Notifications for status changes.** Story 1 adds no notification rule (D5). They wait for the Dashboard, Navigation & Notifications epic.
- **Deleting the terminal workphases and dropping the flag's database columns** (Story 7, D6). Until then a board can show its old "Done" workphase beside the new Done column.
- **An independent sibling position.** Stories 1 and 2 use the existing single position. Story 3 decides whether to keep it or add a second value.
- **Stored `trackingMode` and Free Quick Items** (Story 5). Story 1 applies Quick behavior on attachment and when the project’s effective workflow has zero workphases. Story 5 introduces storage and preserves the saved mode through attachment (G10, Q17).
- **A Stub's checkbox** (Story 4). This story gives an attached item a status the API can set. The board's control for it comes later.
- **Cross-workflow re-filing** (G9). Preserve the current guard between distinct effective workflows. Story 1 owns the 400 for an explicitly named workphase with no effective workflow, and the ruling that a project with no workflow isn't a workflow to cross (ATT-5.11's second half; Amendments, 2026-11-29). Cross-Project Item Moves owns the remaining reparent and cascade rules.

## Scope

- **Wiki passages** *(written by the PO in Phase 1; every one is a `**Planned:**` passage)*:
  - wiki item-status §1, §2.1, §2.2 (its first passage), §2.3, §3, §4, §5, §6 and §7.1;
  - wiki api-standards §2.3a (G22);
  - wiki item-attachment §1 (the table's first row), §2 (its first three bullets), §2a, §6, §9 (what an attached result holds, and a project that uses no workflow), §10, §11 (its bullets and the reparent to root), §11a and §14, with its Open question on a project that uses no workflow answered and removed;
  - wiki item-positioning §2 (a Free item's scope, and `positionScope`), §2.1, §2.2, §4, §5, §6, §7.1 (what a refused request commits), §7.3, §7.4 and §7.5;
  - wiki boards-columns-unsorted §2, §3, §3a (the workflow's reads), §3b (the Backlog and Done columns), §6, §8 and §10;
  - wiki board-drag-interaction §2 (rule 6), §5, §6 and §8;
  - wiki project-tree §10 (`effectiveWorkflowId`, and what a project's change of workflow does to its items);
  - wiki row-references §2 (leaving a workphase out).
  - **Planned, and not built here:** wiki item-status §2.2's second passage (the **Tracking** label and `trackingMode`), which Story 5 builds, and §7.2, which waits for notifications to be built out in Epic 8, except its title passage, which this story builds (OQ2). Wiki item-sheet's Open question on the item's status has no Planned passage.
  - **Not touched:** wiki item-attachment §12. Its Stub and done looks are Stories 2 and 4's.
- **Test-plan cases** *(the Test Planner, Phase 2)*. Every case here is `Planned`, written beside the live case it replaces. At close the PO clears the built passages' markers, the cases become `Open`, and the Test Planner deletes each replaced or retired live case and repoints the links to it.
  - **The new page's catalog, [`item-status/`](../../test-plans/item-status/INDEX.md):**
    - built here: STAT-1.1–1.5 (§1, §2.1, §2.3), STAT-2.1 (§2.2's first passage), STAT-3.1–3.8, STAT-4.1–4.9, STAT-5.1–5.8, STAT-6.1–6.8, STAT-7.1–7.6, STAT-8.1–8.5, STAT-9.1–9.6 (§7.1) and STAT-10.2 (§7.2's title passage);
    - planned, not built here: STAT-2.2 (§2.2's second passage) and STAT-10.1 and STAT-10.3 (§7.2, Epic 8).
  - **item-attachment:** ATT-1.17–1.23, ATT-3.12–3.14, ATT-4.15, ATT-5.11 (ruled, both halves: its first half is ATT-9.22), ATT-5.13–5.15, ATT-5.17, ATT-5.18, ATT-6.4–6.6, ATT-7.9–7.13, ATT-8.5, ATT-9.14–9.22, ATT-10.10–10.12 and ATT-12.10. ATT-5.16 isn't built here: the clear on the way out into a project that uses no workflow went to Story 5 (wiki item-attachment §9; Triage).
  - **item-positioning:** TC-2.36–2.46, TC-5.16 and TC-5.17 (the fix of TC-5.15), TC-6.14–6.20 and TC-7.21–7.24. TC-7.10 stays as written, and its server test's fixture is the QA Engineer's (Living-docs handoff).
  - **boards-columns-unsorted:** BCU-1.11–1.12, BCU-3.7, BCU-4.8, BCU-5.8–5.14, BCU-7.1–7.5 and BCU-8.1–8.3.
  - **project-tree:** TREE-10.14–10.16.
  - **board-drag-interaction:** DRAG-3.26–3.35, DRAG-4.36–4.40, DRAG-5.17–5.24 and DRAG-6.32.
  - **Live cases deleted at close, each with its replacement:**
    - item-attachment: ATT-1.1–1.7 by ATT-1.17–1.23; ATT-1.12 by STAT-8.5; ATT-3.6, 3.7 and 3.9 by ATT-3.12–3.14; ATT-4.9 by ATT-4.15; ATT-5.1, 5.2 and 5.10 by ATT-5.13–5.15; ATT-6.1–6.3 by ATT-6.4–6.6; ATT-7.2, 7.4, 7.5, 7.6 and 7.7 by ATT-7.9–7.13; ATT-8.4 by ATT-8.5; ATT-9.1–9.5, 9.7, 9.10 and 9.11 by ATT-9.14–9.21; ATT-9.6 by STAT-4.8; ATT-10.1, 10.2 and 10.6 by ATT-10.10–10.12; ATT-10.3 by STAT-4.1; ATT-12.3 by ATT-12.10;
    - item-positioning: TC-2.6, 2.8, 2.10, 2.14–2.17, 2.25 and 2.35 by TC-2.36–2.44; TC-5.4 and 5.15 by TC-5.16 and 5.17; TC-6.1 and 6.2 by STAT-8.1 and 8.2; TC-6.3, 6.5, 6.6 and 6.9 by TC-6.14–6.17; TC-7.15 and 7.18 by TC-7.22 and 7.23;
    - boards-columns-unsorted, project-tree and board-drag-interaction: BCU-3.2 by BCU-3.7; BCU-4.7 by BCU-4.8; BCU-5.2–5.7 by BCU-5.8–5.13; TREE-10.5 and 10.6 by TREE-10.14 and 10.15; DRAG-3.5 by DRAG-3.35; DRAG-3.9, 3.10, 3.17, 3.18, 3.20, 3.23 and 3.24 by DRAG-3.26 and 3.28–3.33; DRAG-4.1, 4.3, 4.13, 4.15 and 4.34 by DRAG-4.36–4.40; DRAG-5.1–5.4, 5.9, 5.14 and 5.15 by DRAG-5.17–5.23.
  - **Live cases deleted at close, with no replacement:** TC-6.11, TC-6.13, BCU-3.3 and BCU-3.4, whose rules go with the terminal flag (G5), and ATT-1.15, whose cascade goes (G10).

## Inbound deferrals

Each is also listed in the roadmap's Story 1 entry. Most were routed to Epic 4 before this plan existed. Each item that came later says when.

- **`epic-4-decisions.md` §9: an attached item's workphase, copy or inherit.** It closes under G10 and G11. The workphase cascade (`attachedCascade.ts::cascadeWorkphaseToAttachedDescendants`) goes, and nothing is written in its place.
- **`epic-4-decisions.md` §12:**
  - **TC-5.15** (A3's Open question 18). The workflow magnitude threshold currently counts Done Free items. Derive `n` from the workflow membership in D3. Attached siblings retain their own ordering scope, including a checked Stub.
  - **TC-6.11 and TC-6.13.** Retired with the terminal flag (G5). TC-6.11's tests are the three backfill tests under `describe('isTerminal flip')` in `server/tests/routes/workphases.test.ts`. They carry no ID, and they go with the backfill.
  - **ATT-5.11.** First half: a write that names a workphase for an item whose project uses no workflow is refused with a 400 (G9). Second half, ruled here (Amendments, 2026-11-29): a project with no workflow isn't a workflow to cross, so a Free item moving into or out of one isn't refused as cross-workflow. The [Cross-Project Item Moves hardening story](../tech-debt-stories/hardening/cross-project-item-moves.md) keeps re-filing between two workflows that each have workphases.
  - **ATT-1.15** (routed after this plan was written, from Epic 3.5 Story 10's close, 2026-11-17). An older child answer can't undo the parent's workphase cascade. With the cascade gone (§9, above), the Test Planner revises or retires the case. Its one open gap, the no-workphase variant's Unsorted fields, goes with it if that variant does.
- **BCU-3.4** (the terminal-flag refusal; `epic-4-decisions.md` §12 records its leaving that list). Retired with the flag.
- **[A6 audit](../../archive/code-quality-audit-a6.md) #44 and #45, and [re-run](../../archive/code-quality-audit-a6-rerun.md) #24 and #25:**
  - **#44 and #25:** item writes, item detail and children, board detail and workflow detail each supply workflow information to `withPositionScope`. Under D5 the workflow detail's items move to the new item list. Share the D3 classifier across them. It must work for an item whose project owns or inherits a workflow even when the item has no workphase.
  - **#45 and #24:** the terminal-flip backfill goes with the flag. Share the status/placement decision between `itemHierarchy.ts::resolveCreatePlacement` (already called by `POST /items`) and `applyHierarchyRequest`. Decide whether the item enters a positioned order before resolving placement, so entering Done cannot trigger a discarded reindex.
- **Story 6.1's C-6b** (the card-list facts derived in three places, `epic-8-decisions.md`'s column-rework item 2) is due "when the done-column rework settles `isTerminal`". It's Story 2's under the roadmap's split. Under D4 the client's `isTerminal` reads change here, so Phase 5 says whether C-6b comes with them.
- **From the completed API contract migration** (Nathan, 2026-11-20). These are deliberate changes to behavior captured in the compatibility corpus. See [the archived questions](../../archive/open-questions.md) and [their dispositions](../../archive/api-contract-compatibility-follow-ups.md).
  - **OQ2: a rename and a move in one `PUT` write the old title into the notification.** The route writes the title, then calls `applyHierarchyRequest` with the row read before that write, and the notification text is built from that row's title. MCP's `update_item`, given a title and an attach change, reaches it. Pass the title being written; the PO confirms the text names the new title.
  - **OQ3:** a move explicitly setting `workphaseId: null` logs `Moved from "Todo" to "unknown"`. Unsorted is a drag source. The PO picks the words for a workphase being cleared. ATT-9.11's corpus snapshot pins today's string.
  - **OQ5: `workphaseId: null` on a write that leaves an item attached** is refused with ATT-9.1's message when the parent has a workphase. G10 removes the need to match a parent’s workphase. D2 clears the workphase on attachment. The corpus case "ATT-9.1: item attached child rejects explicit null workphase" is retitled or retired with ATT-9.1. D5's update and move rule closes it: `null` is accepted, and a named workphase is refused.
  - **OQ10: the corpus's `foreign-item` fixture** (`server/tests/contracts/compatibilityFixture.ts`) moves only the parent into another workflow's workphase. That leaves its attached child in a workphase its parent isn't in, a state no write produces. This story changes what an attached item holds, so its corpus updates rebuild the fixture.

## Approach and phases

### Phase 0 — Decisions

All six are ruled. D1 settles the names, D2 the workphase and tracking rules, D3 the Free order and its migration, D4 and D6 the board split and cleanup timing, and D5 the status, write and read rules.

**D1. The names (the roadmap's Q22).** *Ruled, Nathan, 2026-11-28.*
- **Status and view.** The status labels are **Backlog**, **Active** and **Done**. The API values are `backlog`, `active` and `done`. **Inbox** names the cross-project query view. A saved Inbox can include items both with and without projects.
- **Project and workflow filters (ruled).** Use **No Project** for an item with `projectId: null` and **No Workflow** for a project that neither owns nor inherits a workflow. A root project with no workflow of its own meets that condition. A child project can inherit a workflow.
- **Tracking (ruled).** Use **Tracking** in the UI and `trackingMode` in the API. Its values are `quick` for checking an item off and `workflow` for tracking it through workphases while Active. Both modes have the same item properties (G18). The existing `items.type` references a descriptive entry in `item_types`, such as Task or Story. A Task can use either tracking mode.
- **Board terminology (ruled).** Keep **Unsorted** for the column, `unsorted` for the board response field and `needsAttention` for its badge flag. Rename its **Unknown status** group to **Unknown workphase**. Under G7 these are Free, Active items using Workflow tracking in a workflow with at least one phase. The item's own workphase is missing or foreign. Valid workphases outside the board's column ranges still appear under their own names.
- **Seeded workflow template.** Retire the `quick` template after Free Quick Items are available. The [deferred template story](../tech-debt-stories/retire-quick-workflow-template.md) owns the removal and the test fixtures that rely on it. D6 still removes the seeded Done phases here.

**D2. What survives leaving Active or becoming attached? (Q2, Q17).** *Ruled, Nathan, 2026-11-28.*

| Action | Workphase after the write |
|---|---|
| A Free item leaves Active for Backlog or Done | Clear `workphaseId`. A later status-only return to Active with Workflow tracking starts at the effective workflow's first workphase (G6). |
| An item becomes attached | Clear `workphaseId`. While attached it behaves as Quick. Preserve the saved `trackingMode` so it applies again on detach when the workflow is available. Story 5 introduces storage and the Tracking control. |
| A detach leaves a Free, Active, workflow-tracked item and names a valid destination workphase | Use that workphase. A Stub dropped on a workphase column lands in the phase the board sends. |
| The same detach omits the workphase | Use the workphase the Stub was displayed in under its nearest Free ancestor **before** detaching, if it belongs to the destination workflow. Otherwise use that workflow's first workphase. This also covers nested Stubs and a detach that reparents in the same write. |

The fallback to the first workphase replaces today's refusal when the displayed ancestor has no phase. A detach that changes only attachment uses the child's own status (D5). If the destination workflow has zero phases, the detached item uses Quick tracking and needs no workphase (D5). The one-time Story 1 upgrade retains old workphase references (D6). Readers ignore legacy copied or terminal values while attached or outside Active, and Story 7 clears the remaining attached copies and deletes the legacy terminal phases. [Current detach rule](../../wiki/item-attachment/README.md#2a-the-workphase-a-write-leaves-an-item-in)

**D3. Which Free items share a position? (Q6).** *Ruled, Nathan, 2026-11-28.*
- **One order per effective workflow (G20).** Include every Free Backlog or Active item whose project owns or inherits that workflow, regardless of tracking mode or stored workphase. An item with a missing or foreign workphase belongs to its project's order. A Free item without a project or effective workflow has no workflow order. Free Done items are outside it, and attached children use their own sibling order.
- **Moving within the order.** Changing only Backlog ↔ Active preserves the position, including when entering Active assigns a default workphase. An explicit anchor and side request a new position. Board filters, column boundaries and Unsorted do not change membership. G7 still decides which items the board displays in Unsorted.
- **Today and after the change.** Today `classifyPositionScope` reports `none` for a Free item with a missing, foreign or terminal workphase. The resolver's `positionScopeFor` follows the stored workphase's workflow. A null phase gives it no Free candidates, and a foreign phase can put the row in another workflow's query. For Story 1, use the same project inheritance as `workflowItems.ts` for both reads and writes. No workphase lookup is needed to include a row. Use that membership for anchors, append, reindex and TC-5.15's threshold count.
- **Legacy placement.** Within each effective workflow, preserve the relative order of already-positioned eligible items. Append eligible items with no comparable position, including a null position or a rank from a foreign workflow, oldest `createdAt` first and then by ascending `id` for ties. Apply this once during the migration. Story 3 owns the separate sibling-position question.
- **Empty workflow and ordering (ruled, Nathan, 2026-11-28).** Free Backlog and Active items keep their shared order while the workflow their projects own or inherit has zero workphases. Removing the last phase and adding the first phase both preserve the items' positions. D3 uses the effective workflow ID for ordering. D5 uses the phase count to determine whether Workflow tracking is available.

**D4. How this story and Story 2 land.** *The decision with the most effect on this plan.*

The status cutover affects the board's Done gesture, attached items and consumers of the terminal flag.
- **The board's Done gesture stops making an item Done.** Once the server reads status rather than the terminal flag, a drop on a terminal workphase's column is an ordinary workphase move. The client still draws that column as a done list, ordered by completion and with no reorder, so the item looks done while it's Active.
- **Attached items lose the cascade.** The board client gathers every item out of the board response's sub-rows, `uncovered` and `invalidItems` (`useBoardLoad.ts`), and finds attached items in the sub-row of the workphase they copied. An attached item created with no workphase lands in `invalidItems`, and its board raises `needsAttention`.
- **The board and its callers read `isTerminal`** in the UI row types, column rendering, drag bands, regions, placement and item management. The affected Vitest, contract and Playwright fixtures build Done through workphases today.

The options:
- **(A) Expand here, contract in Story 2.** This story adds `status` and runs the server's rules on it, but keeps the terminal workphases and the cascade, kept in step by a temporary shim: a write to Done also files the item in a terminal workphase. Story 2 moves the board over, then deletes the shim and the flag. The board never breaks, at the price of throwaway code with two meanings of "done" at once.
- **(B) Back to back.** This story is server-only, as the roadmap's first draft had it, and Story 2 follows at once. The board, and the E2E suite with it, is broken in between, and the specs that break are skipped. That's Story 8's code-first route, which left Story 10 its catch-up.
- **(C) One story.** Stories 1 and 2 merge. Nothing breaks, and nothing is thrown away, but it's the epic's largest story by far.
- **(D) This story takes the board's minimum.** The server half as planned, plus the smallest board change that keeps every surface working:
  - the board response carries each item's status, lists attached items by tree, and counts only a Free, Active, workflow-tracked item toward `needsAttention` (G7);
  - the board shows a Done column after its configured columns, reading status rather than a terminal workphase. A drop on it is a status write. It keeps today's done-list rules: no manual order, oldest first, a set-down writes nothing;
  - the board shows a Backlog column before its configured columns, reading status. A drop on it writes `status: backlog` and keeps the item's position (G20). Its list reads in G20's order and offers no placement by drag until Story 2.
  - an old terminal workphase's column, which stays until Story 7 (D6), is drawn as an ordinary column.

  Story 2 keeps a board's choice to show Backlog, the Backlog column's place and manual order, newest-first (G16), the zoom into a done Card (G17), the side highlight in a done list and a Stub's done look (G12). It owns C-6b unless the Phase 5 changes already require the shared card-list derivation.

**Ruled: (D)** (Nathan, 2026-11-12). The board and its producers and consumers switch together. The status-based Done column replaces the old gesture. D6 keeps existing terminal workphase rows as ordinary workphases until Story 7.
- **The minimum includes a Backlog column** (Nathan, 2026-11-29). Without one, a Free Backlog item shows nowhere on the board: G7 keeps it out of Unsorted, and the board is the app's only item view. Story 1 makes such items reachable from the UI, through a Sheet detach of any child created after the upgrade (G2's default and D5's detach rule), and through a bare MCP create. The column is always shown, before the configured columns, until Story 2 gives the board its choice and settles where the column sits.
- **The board response's shape: top-level lists, not synthetic columns** (Nathan, 2026-11-29, after the Coder sized both in Phase 3). The board read gains `backlog`, `done` and `attached` lists beside its columns, rather than drawing Backlog and Done as columns with reserved ids. Reserved ids stay in the client's drag layer, where the Done region's `isTerminal` becomes "is the Done column" and each column's drop sends a status in place of a workphase. Phase 4's Outputs bullet has the shape.
- **The roadmap's Story 1 and Story 2 entries** are redrawn to match.

**D6. Does the destructive half of the migration wait for a follow-up story?** *Nathan's suggestion (2026-11-12).*
- **Nothing guards a workphase's name.** G3 allows a workflow its own "Backlog" or "Done" workphase. Identify legacy terminal phases by their flag. Story 7 owns their deletion.
- **The suggestion:** leave existing workflows as they are, so a board can show its old "Done" workphase beside the new Done column. Verify the new behavior on a new test board without the doubles, and verify that the doubles look awkward but break nothing. The migration becomes its own story.
- **The status backfill belongs in Story 1.** G2 gives new items a Backlog default. Applying that default to all existing items would move them out of their current board columns (G7). The migration sets each existing item's status from its current data under D5 and preserves its workphase reference.
- **After the backfill, the old "Done" columns are empty.** Their items are Done, so they show in the new Done column. The old column stays as an ordinary workphase, and a card dropped on it is an Active item there.
- **What Story 7 takes:**
  - deleting the terminal workphases;
  - dropping the flag's database columns, which this story's code stops reading;
  - clearing the remaining copied workphases on attached items (D2).
- **Ruled: split** (Nathan, 2026-11-12), with the exception below, as the Architect recommended. No user data is deleted in the same story that changes what the data means, and the doubles are harmless once the backfill has run.
- **The exception, taken here:** drop the "Done" phase from the two seeded workflow templates. They're system data, not anyone's work. Otherwise every new workflow is born with the double, and a new test board without one is just a new workflow.

**D5. Status and write rules for this story's wiki.** *Ruled, Nathan, 2026-11-28 and 2026-11-29.*
- **The rule behind D5's defaults and refusals (Nathan, 2026-11-29; the roadmap's G22).** A request that leaves something out takes the default the rules give it. A request whose fields contradict each other is refused with a 400, since the server can't know which side the caller meant. G14's create conflict, the attached-workphase refusal and D2's detach fallback each follow it. Phase 1 writes it into wiki api-standards as a general rule.
- **Project membership (Nathan, 2026-11-28).** Allow creation without a project. A status-only write to Active has no project prerequisite. Assign a default workphase under G6 only when Workflow tracking applies. An explicit workphase still needs an effective workflow (G9). A child takes its parent's project and a supplied project ID must identify a real project.
- **Selecting Workflow tracking (G21).** Resolve the workflow the resulting project owns or inherits. Explicitly selecting Workflow requires that workflow to contain at least one workphase. If the project later loses access to the workflow entirely, Nathan favors Quick behavior. Story 5 owns that fallback and recovery, and Cross-Project Item Moves owns the subtree consequences.
- **Status storage and request validation (ruled, Nathan, 2026-11-28).** `items.status` is `NOT NULL DEFAULT 'backlog'`. `status` is optional on `POST /items`, `PUT /items/:id` and `PATCH /items/:id/move`. On create, omitting both status and workphase stores `backlog`, including for a projectless item. Naming only a valid workphase stores `active` (G14). The create default applies only on POST. On all three endpoints, a supplied status must be exactly `backlog`, `active` or `done`. An invalid value, including explicit null, returns HTTP 400 without writing.
- **One-time backfill for existing items (ruled, Nathan, 2026-11-29)** (G5, D6). Read the database as it stood before the upgrade.
  - **A Free item whose old workphase had `is_terminal = 1`:** store `done` and preserve `completedAt`. One with no `completedAt` takes its `updatedAt`.
  - **Every other Free item,** including one with no workphase: store `active`, and clear any `completedAt`.
  - **An attached item:** store `active` as well. While attached it reads as its parent's effective status under G11, as it does today. An attachment-only detach under an Active parent leaves it Active, also as today, where `backlog` would drop every existing Stub into Backlog on detach. A child created after the upgrade defaults to Backlog (G2), so an old Stub and a new one detach differently.
  - **The upgrade makes no Backlog item,** since none exists before it.

  Story 1 preserves the old workphase references during the backfill. From then on, item status determines completion. Story 7 removes the formerly flagged phases and the flag columns before Epic 4 closes.
- **Setting an attached item's own status (ruled, Nathan, 2026-11-28).** An API write that accepts status may set the child's own status earlier than its parent's effective status. Store the requested value. G11 still determines the child's effective status while attached. The UI omits choices earlier than the parent's effective status.
- **Status response fields (ruled, Nathan, 2026-11-28).** Return the item's own `status` and a read-only `effectiveStatus` wherever the API returns an item, including write responses and nested item rows. The server computes `effectiveStatus` from G11 even when the response omits the ancestors. For a Free item the fields are equal. The UI displays `effectiveStatus` directly.
- **Status on detach (ruled, Nathan, 2026-11-28).** When a write changes only attachment from attached to Free, the child keeps its stored status. A Backlog child displayed as Active under its parent reads as Backlog after detach. D2 selects a workphase only if the result is Free, Active and workflow-tracked.
- **Conflicting create inputs (ruled, Nathan, 2026-11-28).** When `POST /items` names a workphase and explicitly sets `status` to `backlog` or `done`, return HTTP 400 and create no item. The message explains that a named `workphaseId` requires Active status. A valid named workphase with `status` omitted still implies Active (G14).
- **Active in a workflow with zero phases (ruled, Nathan, 2026-11-28).** A project can own or inherit an empty workflow (TREE-10.7). Creating a Free item as Active or moving it to Active succeeds with no workphase assigned. It behaves as Quick regardless of its saved `trackingMode`. Preserve that preference while the workflow is empty. Apply this when the last phase is removed as well. Whether a board surfaces these items in Unsorted and `needsAttention`, or shows nothing, isn't ruled (Nathan, 2026-11-29), and no work here makes them findable. A missing or foreign item workphase in a workflow that has phases still follows G7.
- **Done and completion (ruled, Nathan, 2026-11-29).**
  - **`completedAt` follows the item's own status, attached or not.** A write that changes its own status to Done sets it, and one that changes it from Done clears it. A write that leaves the status Done keeps it (G15). Attaching or detaching doesn't touch it. This changes G5's "set when a Free item becomes Done".
  - **A Free Done item holds no board position or workphase.** Entering Done, or detaching while Done, clears both (D2).
  - **Leaving Done** takes the destination order if there is one: an explicit placement is honored, otherwise the item is appended.
  - **An attached item keeps its sibling position** whatever its status. Backlog and Active transitions follow G20.
- **Notifications (ruled, Nathan, 2026-11-29: not yet).** Story 1 adds no notification rule. Entering Done raises none, since Done isn't a workphase. A write that changes an item's workphase to one whose `triggersNotification` is set raises one, as today. Notifications for status changes wait for the Dashboard, Navigation & Notifications epic, whose decisions doc holds the question (`epic-8-decisions.md`, Q6).
- **What PUT and move take (ruled, Nathan, 2026-11-29).** The split is by the kind of data, not by the field.
  - **`PUT /items/:id` takes the item's own values:** title, description, assignment, parent, attachment, status and workphase.
  - **`PATCH /items/:id/move` takes the same hierarchy values plus placement relative to another item** (anchor and side), since a drop changes values and placement in one write.
  - **Neither takes a raw position:** it stays ignored on create and edit and refused on move.
  - **Leaving a field out of either keeps it,** unless another field in the same write changes it by rule (D2, G6).
  - **Which PUTs reach the primitive:** one that names parent, attachment, status or workphase goes through it. One that edits only title, description or assignment doesn't.
  - **A detach through PUT may name its destination workphase** (D2's explicit destination). Leaving it out takes D2's fallback, so no detach needs a refusal or a remedy.
  - Story 3 owns create anchors and the changes to move placement. [Positioning decisions](../../archive/positioning-on-create-and-edit.md#decisions)
- **A named workphase on an update or a move (ruled, Nathan, 2026-11-29).** G14's create rule applies to PUT and move as well.
  - **A write that names a workphase for a Free item and leaves status out** makes it Active there.
  - **One that names a workphase with an explicit `backlog` or `done`** returns the create's 400 and writes nothing.
  - **A write that leaves an item attached and names a workphase** returns a 400, since an attached item holds none (G10). Naming `null` is accepted. This replaces ATT-9.1's refusal and closes OQ5.
  - **A board drag out of the Done column sends `status: active` with its workphase.** Under D6 the item's stored workphase can equal the one the drop names, and the client leaves an unchanged workphase out of the request.
- **A child's create (ruled, Nathan, 2026-11-29; follows from G14 and G10).** Today a detached child's create that names no workphase takes the one its parent is shown in, and is refused when that has none. An attached child's create takes its parent's workphase, and naming a different one is refused.
  - **A detached child's create follows G14 like any Free create.** Naming neither status nor workphase makes a Backlog item. Naming only `active` starts at the effective workflow's first workphase (G6), not the parent's. The shown-phase rule and its refusal go. D2's displayed-phase fallback stays for a detach, where the item was already on screen.
  - **An attached child's create holds no workphase** (G10). One that names a workphase returns the same 400 as an update or move that leaves an item attached. Naming `null`, or leaving it out, is accepted.
- **Reads (ruled, Nathan, 2026-11-29).** The stored workphase can't say which workflow an item belongs to: under D2 it's null for Backlog, Done and attached items, and under D6 a legacy row can hold an old copy. Many projects use a workflow only by inheritance.
  - **`GET /items/:id` returns `effectiveWorkflowId` in place of `workflowId`:** the workflow the item's project owns or inherits, or null for No Project or No Workflow.
  - **`GET /workflows/:id` returns the workflow and its workphases, with no items.** An agent looking up phase IDs no longer receives every item with them.
  - **`GET /workflows/:id/items` returns its items:** every item of every project that owns or inherits the workflow, in every status, attached items included, each with `status`, `effectiveStatus`, `positionScope` and `depth`. An item filed into this workflow's workphases from a project on another workflow belongs to its own project's workflow. This is the board's item set without G7's placement, so one membership serves both reads, and the list chosen by stored workphase goes.
  - **MCP:** `get_workflow` returns the workflow and its workphases, and a new `list_workflow_items` returns the items.
  - **The list is unfiltered in Story 1.** [Filters for a Workflow's Item List](../tech-debt-stories/workflow-items-filters.md) adds filters, starting with Done.
  - The PO documents both reads for REST and MCP readers. The board's G7 placement stays distinct.

### Phase 1 — The wiki *(PO)*

The PO writes the decisions in as `**Planned:**` passages, on a new status-model page and in the sections Scope lists, and fills in Scope's wiki passages. The roadmap's ground rules and Phase 0's answers are the source. Nothing in the code changes.

Define status, workphase and Tracking together. Use the same terms in the item contract, MCP descriptions and board UI. Story 5 introduces the Tracking control and public `trackingMode` field.

For each item write, record accepted inputs, omission versus explicit null, conflicting combinations, and what the answer returns after a successful write. Use wiki api-standards §1, §2.2 and §7 for error shape, field types and validation order. Settle OQ2's notification title and OQ3's cleared-workphase wording here.

Write G22 into wiki api-standards beside §2.3: a request that leaves something out takes the default its feature's rules give, and a request whose fields contradict each other is refused with a 400. Then each Story 1 refusal of contradicting fields can point to it.

Also write in D5's reads (item detail's `effectiveWorkflowId`, and the workflow read with its item list) for REST and MCP readers. Write D4's Backlog column into boards-columns-unsorted and board-drag-interaction, beside the Done column.

**Stop:** Nathan reviews the passages.

### Phase 2 — The test plan *(Test Planner)*

The Test Planner writes the new page's catalog, revises the cases under the changed sections, retires TC-6.11, TC-6.13 and BCU-3.4 once the passages drop their rules, and fills in Scope's cases. For ATT-5.11, cover G9's explicit-workphase refusal and the ruling on a reparent into or out of a project that uses no workflow (wiki item-attachment §9), in both directions, and take the case off Pending PO.

Map the D2/D3/D5 outcomes to writes and subsequent reads. Include a status-only move in both directions under G20, an explicit placement, an attached chain whose effective status changes without a descendant write, a projectless create and an Active create or status-only move in an owned or inherited zero-phase workflow. Distinguish expected behavior from the compatibility snapshots that will change.

Cover G7's Unknown workphase case: with at least one workphase, a Free Active item using Workflow tracking whose own phase is missing appears under **Unknown workphase**. In a workflow with no workphase, the Active item behaves as Quick: a case checks that the write succeeds and the item reads Active with no workphase, and none checks what the board shows for it, which isn't ruled. Story 5 checks the empty-workflow behavior for both saved tracking values.

For status validation, cover POST, PUT and move with a valid status and with explicit null, a wrong type and an unknown enum value. Verify each invalid request returns 400 and writes nothing. On omission, cover a bare create, a workphase-only create, a metadata edit and a reorder of an Active item.

For the create conflict, use a valid workphase in the project's effective workflow. Pair it with `backlog` and then `done`. Both requests must return 400, explain the status/workphase conflict and leave no item or write side effects. With `active` or with status omitted, the same Free item create succeeds in that workphase.

For D2, exercise a Free item leaving and re-entering Active without a named phase, then an attach and detach. Compare an explicit column drop, an unnamed detach under a nested Stub, and a detach where the former ancestor supplies no usable phase. Verify the resulting workphase on a fresh read.

Start with an Active child attached to an Active parent. Use the API to set the child to Backlog. Assert `status: backlog` and `effectiveStatus: active` on the write and on a direct read of that child. Check the same pair when the child is nested in a response. After an attachment-only detach, both fields read `backlog` and the workphase is null.

For D3, use two projects sharing an inherited workflow and a third using its own. Give one Free item no phase and another a phase from the third project. Check their reported scope and which rows participate in placement and reindex. Cover a Free item with no project or effective workflow and keep the attached sibling order separate.

Record the positions of Free Backlog and Active items in the same workflow. Remove its last workphase, verify the items still report workflow scope with the same positions, then add its first workphase and verify both again.

For the update and move rule, name a workphase on PUT and on move for a Backlog item and for a Done item, first with status left out and then with an explicit `backlog` or `done`. The first makes the item Active there; the second returns 400 and writes nothing. Name a workphase for an item that stays attached (400) and `null` (accepted). Detach through PUT with a named workphase and without one.

For a child's create: create a detached child with neither status nor workphase (Backlog), and with `active` alone (the first workphase, whatever its parent shows). Create an attached child naming a workphase (400), and naming none (accepted, no workphase).

For completion, set an attached child's own status to Done, detach it, and check its `completedAt` survives both. Reopen a Done item and check `completedAt` clears and the item is appended, or placed where an anchor says.

For the reads, check `effectiveWorkflowId` for an item whose project owns its workflow, one that inherits it, one with No Workflow and one with No Project. Check `GET /workflows/:id` carries no items. Check `GET /workflows/:id/items` holds Backlog, Active, Done and attached items from owning and inheriting projects, and leaves out an item from another workflow's project filed into its phases.

For the Backlog column, drop an Active item on it and check the write is `status: backlog` with the position kept. Check the column lists Backlog items in G20's order.

**Stop:** Nathan reviews the cases.

### Phase 3 — Schema and migration *(Coder)*

- **Contract baseline.** The Zod migration is complete. Status values shared by the DB, hierarchy code and HTTP schemas belong in a neutral `server/src/domain/` module, following the position-scope tuple. `server/src/schemas/` imports only Zod, neutral domain modules and other schemas. The hierarchy primitive takes domain input. Operation metadata lives in `schemas/contract/`. [Contract tooling](../../../tools/api-contracts/README.md)
- **Schema.** Define `items.status` in `server/src/db/schema.ts` as a non-null column with the `backlog` default. Generate the Drizzle migration with the server's `npm run db:generate`, and append the backfill to the generated file before anything applies it. `drizzle/meta/0011_snapshot.json` is the baseline the generator diffs against (Amendments, 2026-11-29). Keep the terminal flag columns available to the backfill and Story 7. The regeneration here adds only `status` to the shared `Item` row, which the board's rows inherit, so the D4 board response shape is chosen at Phase 4's start, before the board's columns change.
- **A SQL migration** in `server/drizzle/`, in this order:
  1. Add the status column and backfill it under D5. Apply D3 separately in each effective workflow. Keep existing comparable items in order. Append newly eligible items with null or noncomparable ranks by `createdAt` ascending, then `id` ascending.
  2. delete the seeded templates' "Done" phases (D6's exception).

  Nothing else is deleted. Story 7 deletes the terminal workphases, drops the flag's columns, and clears any remaining workphase copies on attached items.
- **The seeds and the fixtures that build Done:**
  - `runMigrations.ts`'s templates, `deepSeed.ts`, and the server tests' fixtures. `server/tests/fixtures.ts` builds a terminal "Done" phase.
  - The Playwright helpers. `tests/helpers/boardDragScenario.ts` and `boardDragSurface.ts` pick the template's "Done" phase, which D6's exception deletes. `apiWriteScenario.ts` sends and expects `isTerminal`.
- **Preserving an intentionally empty project.** The startup backfill in `runMigrations.ts` currently assigns every item without a project to “Default Project” when it finds a workflow without an owner. Verify that a legitimately created item without a project keeps that state across startup, including an upgrade with a legacy ownerless workflow.
- **A migration test** over a seeded database with every case: Done Free items, one with no `completedAt`, active ones with and without a workphase, attached items under each (stored `active`, and reading their parent's effective status), a column covering only Done. Include comparable ranks, a foreign rank, a null rank and equal creation times. Verify that each workflow preserves its established order and appends the remaining eligible rows in D3 order.
- **Build/check-in order for Phases 3–5.** These phases are work packages for the same status cutover. Land an independently green slice where possible. A new SQLite column can appear in a handler's raw row before the strict response schema accepts it. Carry coupled producer, contract, client and fixture changes in the same check-in, including affected existing specs. At each app/test check-in run the root `npm run check`, then the touched E2E areas per the testing strategy. D4 keeps the board and the E2E suite working at every check-in.

### Phase 4 — The server's rules *(Coder)*

- **The hierarchy primitive** (`itemHierarchy.ts`) takes a status:
  - `validateHierarchyRequest` and `resolveCreate` refuse what D5 and G9 refuse. ATT-9.1's check, that an attached item's named workphase match its parent's, becomes D5's refusal of any named workphase for an item that stays attached. The refusal for a detach whose former ancestor shows no workphase (`noShownWorkphaseError`) goes, replaced by D2's fallback. `resolveCreateWorkphase` follows D5's child-create bullet;
  - `resolveCreatePlacement` and `applyHierarchyRequest` share the status-dependent position and completion rules (#45, #24). The primitive clears the workphase when leaving Active or attaching. Resolve the project's owned or inherited workflow before checking its phases. If it has none, use Quick behavior and skip default phase assignment. When a detach needs a workphase, apply D2's explicit destination, former displayed phase and first-phase fallback in that order.
  - remove `attachedCascade.ts` and its workphase propagation. G11 computes effective status without writing descendants. An attachment-only detach uses the child's stored status to determine its resulting status and workphase. Preserve the existing all-descendant project update when a reparent changes project.
  - a reparent into or out of a project that uses no workflow, or an item with no project, isn't refused as cross-workflow (wiki item-attachment §9). The hardening story says the guard already skips the workflow comparison when either side has none, so confirm that, and add what's new: out into a project that uses none, clear each moved Free item's workphase and drop its place in an order. The Coder says whether that clear is the app's current behavior or a small fix to match the wiki. If it looks like a modest effort, make it a Triage item and don't build it (Nathan, 2026-11-29). Into a project that uses a workflow, the item arrives with no workphase unless the write names one, and takes the append fallback if it's Backlog or Active.
- **Effective status.** Compute `effectiveStatus` in one server helper beside `itemTree.ts`, using the item's own status and its attached ancestor chain up to the depth cap. A filtered result can omit those ancestors.
- **Notifications.** Entering Done raises none (D5). Preserve workphase-triggered notifications. For OQ2, a combined rename and qualifying move names the new title (wiki item-status §7.2's title passage, STAT-10.2): the PUT hands the primitive the title it writes, or the primitive reads the row's title inside the transaction. It changes only the text, not when or why a notification is raised (Amendments, 2026-11-29). The rest of §7.2 stays Planned for Epic 8.
- **Activity history** (wiki item-status §7.1, STAT-9). Today `status_change` serves two meanings: a workphase move (`itemHierarchy.ts::applyHierarchyRequest`, with `fromWorkphaseId` and `toWorkphaseId`) and a creation (`POST /items`). New writes stop using it, and each meaning takes its own type (Amendments, 2026-11-29). The names below are examples; the Coder picks them, one meaning each:
  - a status change records a new type, such as `item_status_change`, with the status left and the one entered in its metadata. Not `status_changed`, a letter away from the legacy name;
  - a workphase move records one such as `workphase_change`, worded as §7.1 has it, with `no workphase` for none (OQ3);
  - a create records one such as `created`, and no status or workphase entry. A create under a parent still records item-attachment §11a's entry;
  - a write that changes both records the status entry first. The read's rowid order keeps two entries from one write in the order written;
  - rows written before the upgrade keep `status_change` and their wording, and aren't re-typed, so they read as recorded (STAT-9.6). The comment on `schema.ts::activityLog`'s `type` lists the types and marks `status_change` as legacy. Epic 8's events table replaces `activity_log`, and it and Epic 7's Q5 own any migration of history.
- **Positions.** Apply D3 to both `classifyPositionScope` (wire label) and `positionScopeFor` (rows used by the resolver). Use the resulting project's effective workflow for the subject and its owning and inheriting projects for candidate rows. Anchor validation, append, reindex and the threshold count must see the same order. Retain `ItemWrite.reindexed` when the resolver renumbers rows.
- **Inputs.** In `schemas/items.ts`, use the shared status enum as an optional, non-nullable input on create, update and move. Preserve omission in the request parser so G14 can resolve a workphase-only create and updates never receive the create default. Extend `hierarchyFieldsSchema`, `itemMoveIntentSchema`, the ordered parser, `toHierarchyRequest` and the neutral `HierarchyRequest` so a status-only move reaches the primitive. On PUT, read `status` and `workphaseId` too, and pass them to the primitive, including on an edit that changes only one of them. Anchor and side stay off PUT. Apply D5's update and move rule for a named workphase on both endpoints. Preserve the metadata-only edit path. POST and PUT use staged field parsing. Keep the object-body check, target 404, ordered field/reference/business 400s and no-write-on-refusal behavior. Unknown fields on loose write objects stay ignored unless explicitly forbidden.
- **Outputs.** Require both status fields in the shared strict `itemSchema` so `ItemWrite`, `ItemChild` and `ItemDetail` inherit them. Populate both fields in each producer, including board detail and the workflow's item list. `effectiveStatus` is a computed response field. Preserve depth, `positionScope`, activity and reindex disclosures where their contract defines them. Apply D5's reads: `effectiveWorkflowId` replaces item detail's `workflowId`, and the workflow read splits, with D6's legacy workphase references ignored for membership. D4's board shape (Amendments, 2026-11-29): `boardDetailSchema` gains top-level `backlog`, `done` and `attached` lists of items beside `columns` and `unsorted`, which keep their shape. `backlog` and `done` hold Free items by status, `attached` every Attached item whatever its status, and a Free Active item stays in a sub-row, `uncovered` or `invalidItems`. Each item in the board's scope appears once, and a board-route test checks it. The lists promise no order: the client sorts them, as it sorts sub-rows.
- **Routes:**
  - `POST /items` takes an optional status (G14) and allows a create without a project or parent (D5). Update the REST contract, MCP's create description and the compatibility cases for the former refusal and for D5's child-create bullet. `create_item`'s workphase description loses the shown-phase rule. Cover creating an Active item and setting an existing item to Active without a project or workphase. Keep G9's refusal for an explicitly named workphase;
  - remove `isTerminal` from workphase create/update inputs, runtime decisions and public workphase/template-phase outputs. Project the retained DB field out of responses, including nested workflow, board and template reads. Update workflow copy/seed paths. Remove the flip backfill and its workphase-specific 400 metadata. Retain unrelated column-overlap errors;
  - `columnRanges.ts` loses the done-and-active column rule and `findColumnsMixingTerminalAfterFlip`;
  - `GET /workflows/:id` drops its items. The new `GET /workflows/:id/items` returns them under D5's membership, with `status` and `effectiveStatus` on each row, and lands with its contract registration (`routeDiscovery.test.ts`). `workflowItems.ts::getWorkflowItems` goes. `server/AGENTS.md`'s route table names the item list in the same change.
- **MCP and Bruno.** Update both the advertised input and REST adapter for `create_item` and `move_item`. Today `move_item` requires `workphase_id` and reports a workphase in its success text. Support a status-only move, preserve existing workphase calls, and describe `move_item` as placing an item next to another, optionally changing its values in the same write. Expose optional status and workphase in `update_item`, and say a detach may name its workphase. `get_item`'s description names `effectiveWorkflowId`. `get_workflow` returns the workflow and its workphases, and a new `list_workflow_items` tool returns its items. Preserve raw argument forwarding and REST-owned validation. Refresh affected examples in `bruno/`, including the workphase create that currently sends `isTerminal`, and add a request for the workflow's item list.
- **Generation and verification.** After changing the server schemas and registrations, run `npm run contracts:generate` and `npm run contracts:check` from the root. Commit `server/contracts/openapi.json` and `client/src/api/generated.ts` with the changes. Use the existing request-enforcement and parse-parity suites for shape, wrong types, explicit null and invalid enum strings. Exercise real writes, strict responses and side effects through the compatibility corpus. Update OQ5 and rebuild OQ10's foreign-item fixture. Check MCP parity, stdio advertisements and Bruno requests. Review each intentional snapshot difference against the ruled behavior.

**Stop:** use the Phase 3 check-in rule for any slice that can land here.

### Phase 5 — The board's minimum *(Coder)*

- **The board response:** each item's `status` and `effectiveStatus`, attached items in the `attached` list, Unsorted membership and `needsAttention` by G7 using the tracking behavior in effect, and the Backlog and Done columns (D4).
- **Client contract consumers.** Update the narrowed create/update/move inputs in `client/src/api/transportTypes.ts`, the API wrappers and the UI models in `client/src/types.ts` against the regenerated declarations. Update `makeItem` and drag fixtures. Preserve the UI's optional `positionScope` and the wire response's required field. `transportTypes.ts`'s item detail picks `effectiveWorkflowId` in place of `workflowId`. `api/workflows.ts::fetchWorkflow` and the UI's `WorkflowWithDetails` follow the split; nothing in the UI calls them today. Verify `useBoardLoad` collects Done items and attached descendants from the new response even when they have no workphase sub-row: it adds the `backlog`, `done` and `attached` lists to its item list, and builds no regions.
- **Membership from status, not only from `workphaseId`.** The client doesn't draw from the response's lists. Each column, the Unknown workphase group and the needs-attention badge re-derive membership from each live item's `workphaseId` (`itemListOps.ts::getWorkphaseItemsFrom`, `getUnknownStatusItems` and `hasUnknownStatusItem`, read by `BoardView.tsx`). Until Story 7 a backfilled Done item keeps its old terminal workphase (migration 0012 leaves it), and an Attached item its copy. So a workphase column takes Free, Active items only, and the Unknown workphase selectors apply G7. Otherwise every backfilled Done item also shows in its old Done column and raises the badge.
- **The client:**
  - update the **Unknown workphase** heading, its tooltip and the `unknownStatusItems` prop and selector names. The tooltip should tell the user to choose a workphase. Carry the wording through component tests and the Playwright specs that find this group;
  - the Backlog and Done regions take reserved keys in `dragRegions.ts`'s vocabulary, beside `column:`, `subrow:` and `descendants:`. No reserved id is on the wire;
  - the Done column draws from status, and a drop on it writes `status: done`. A drag out of it sends `status: active` with its workphase (D5);
  - a Stub dragged out and set down in a column sends that column's status with the move: `active` and the workphase for a workphase column (the Card's own workphase, when it's set down in the column that holds its Card), `backlog` for the Backlog column and `done` for the Done column (Nathan, 2026-11-29; wiki board-drag-interaction §8). Setting `trackingMode` for a drop outside the first workphase's column waits for Story 5's stored field;
  - the Backlog column draws from status, before the configured columns, in G20's order. A drop on it writes `status: backlog` and keeps the position, and the list offers no placement by drag until Story 2 (D4);
  - the done list keeps today's rules;
  - an old terminal workphase's column is an ordinary column until Story 7 deletes it;
  - replace workphase-flag reads in rendering, drag targets and placement with the appropriate status or Done-column check. C-6b stays in Story 2 unless cheaper here;
  - remove the obsolete descendant-workphase mirror in `itemWriteReconciliation.ts`. When a parent write changes what attached descendants display, refresh the affected view to obtain their server-computed `effectiveStatus`. Keep `applyWriteResponse` and its reindex fold on every write. Preserve the frozen out-of-order rules for still-applicable fields.
- **Hands-on, by Nathan:** a new test board, with no double, for the new behavior, and an existing board, with its old "Done" column, to see the double is only awkward.
- **Vitest** for the client's pure modules, as the drag layer's `AGENTS.md` requires.

**Stop:** verify the integrated contract, API and board under the Phase 3 check-in rule. Record the Coder's handoff, including changed ID-bearing Vitest tests and any tests retired with their rules.

### Phase 6 — Handoff and verification *(PO, Test Planner, QA Engineer)*

- The PO applies the handoff and clears the built Planned passages. The Test Planner updates affected cases, including ATT-1.15 and ATT-5.11, then returns the remaining Open cases to QA.
- QA covers the Scope's Open cases, API cases first. Run the affected board, Sheet and drag paths with the shared helpers. Verify the Backlog and Done drops, a drag out of Done, the new Unsorted label, effective child status and a fresh read. Cover the item and workflow reads with API specs. The Test Reviewer checks changed ID-bearing tests, including the Coder's Vitest changes.

**Stop:** run the full `npm run test:e2e` for the coverage review after the affected areas pass. Server Vitest runs share a database. Run the gate and Playwright sequentially.

### Phase 7 — Close

Follow the [story-done checklist](../../../.claude/guides/story-done-checklist.md). After the green full run, complete the coverage review and Reconciler pass, then Nathan's triage and any taken work. Audit the finished story, disposition its findings, verify the root gate and full-suite evidence and obtain Nathan's sign-off before archiving.

At close the Reconciler checks ATT-5.11's cases against wiki item-attachment §2a and §9. Re-filing between two workflows that each have workphases stays with Cross-Project Item Moves.

## Code map

Planned, and kept current once coding starts.

| Symbol | Carries |
|---|---|
| `schema.ts::items` (`status`) | G1, G2 |
| `domain/itemStatus.ts` (`laterStatus`), `schemas/items.ts::itemStatusSchema` | G1: the three values, shared by the table and the wire; the order G11 reads them in. `status` is optional input on create, edit and move, and `effectiveStatus` a response field |
| `drizzle/0012_item_status.sql` | D5's backfill, D3's one-time placement, D6's drop of the templates' Done phases. Reads the terminal flag once |
| `db/runMigrations.ts::seedWorkflowTemplates` | D6's exception for a database with no templates yet: the same shape the SQL leaves an existing one |
| `tests/lib/statusMigration.test.ts`, `tests/lib/runMigrations.test.ts` | The backfill over every case D3 and D5 name; a start-up leaves an item with no project alone |
| `tests/helpers/seed.ts::addDonePhase` | A templated board's Done list, built as a user would, until Story 7 deletes terminal workphases |
| `itemHierarchy.ts::validateHierarchyRequest`, `resolveCreate` | G9's 400, D5's refusals, G14, and D5's child create: G14 for a detached child, G10's refusal for an attached one |
| `itemHierarchy.ts::resolveCreatePlacement`, `applyHierarchyRequest`, `completedAtFor` | Shared position/completion rules for create and move (#45, #24), including D2 |
| `itemHierarchy.ts::resultingWorkphaseId` | D2 and wiki item-status §4.3: leaving Active and attaching clear the workphase, entering Active files by Tracking, a detach by the workphase it was shown in |
| `itemHierarchy.ts::arriveDetachedDescendants`, `logWorkphaseChange` | The moving item's arrival rule for its detached descendants (Triage: the Architect's finding, option 1): in the write's transaction, after the project cascade, an Active one holds no workphase, a Backlog or Active one is appended to the new workflow's order (the write's `reindexed` discloses a renumber), a Done one is left. `logWorkphaseChange` is the one workphase entry, for the moving item and for a descendant whose workphase is cleared |
| `tests/routes/items.crossProject.test.ts` | ATT-5.18 over the subtree of the case, and a reindex the descendants' places trigger |
| `effectiveStatus.ts::effectiveStatusReader` | G11, beside `itemTree.ts` |
| `itemFacts.ts::itemFactsReader` | The computed fields every item answer carries: `effectiveStatus` and `positionScope` |
| `itemPositionScope.ts::classifyPositionScope`, `positionScopeFor` | D3 on reads and writes (#44, #25): a Free item's order is its project's workflow's |
| `workflowItems.ts::getBoardScopeItems`, `workflowIdForWorkphase`, `firstWorkphaseOf` | D5's one membership for the board and the item list; G6's first workphase |
| `workphaseOrder.ts::publicWorkphase`, `workflowWorkphases.ts::copyWorkphases` | G5: the flag answered nowhere and copied nowhere |
| `attachedCascade.ts` | Deleted (G10) |
| `routes/workphases.ts::backfillItemsForTerminalFlip` | Deleted (G5) |
| `columnRanges.ts::findColumnsMixingTerminalAfterFlip`, `validateColumnRange`'s terminal rule | Deleted (G5) |
| `routes/boards.ts`, `schemas/boards.ts::boardDetailSchema` | G7; D4's `backlog`, `done` and `attached` lists |
| `itemListOps.ts::getWorkphaseItemsFrom`, `getMergedColumnItemsFrom`, `getStatusItemsFrom`, `getUnknownWorkphaseItemsFrom`, `hasUnknownWorkphaseItem`, `renderedStatus`, `Placement.status` | Membership from status: a workphase column's Free, Active items, the Backlog and Done lists, and G7's Unknown workphase group and badge, over the live items |
| `dragRegions.ts` (`statusRegionKey`, `statusContainerId`, `CardListRegion.statusList`), `StatusColumn.tsx`, `dragStructure.ts::cardListStructure` | D4's Backlog and Done lists: reserved region keys beside `column:`, `subrow:` and `descendants:`, no id on the wire, no column write |
| `placement.ts::regionListFor`, `dragRequest.ts::toRequest`, `isIdentity` | What a drop claims, the list's status or Active in a workphase, and the write it sends: D5's drag out of Done, wiki board-drag-interaction §8's Stub set down in a column |
| `itemWriteReconciliation.ts::withPlacedFields` | G10 on the client: the written row alone, its status and workphase held to a later-sent write's; the descendant mirror is gone |
| `UnsortedBucket.tsx` | The Unknown workphase group's heading and tooltip (D1's vocabulary) |
| `schema.ts::activityLog` (`type`), `routes/items.ts` (`POST /`), `itemHierarchy.ts::applyHierarchyRequest` | §7.1: a type per meaning; `status_change` only on rows from before the upgrade |
| `routes/items.ts` (PUT inputs, `GET /:id`) | D5's PUT fields and update/move rule; `effectiveWorkflowId` |
| `routes/workflows.ts` (`GET /:id`, new `GET /:id/items`) | D5's split workflow read |
| `workflowItems.ts::getWorkflowItems` | Deleted (D5: the list follows project membership, `getBoardScopeItems`) |
| `schemas/items.ts`, `schemas/boards.ts`, `schemas/workflows.ts`, `schemas/workphases.ts`, `schemas/workflowTemplates.ts` and their contract registrations | Item writes and projections, board/detail shapes and terminal-flag removal |
| `mcpTools.ts`, `api/transportTypes.ts`, `useBoardLoad.ts` | MCP advertisement and adapters, client input types, board reads |

## Results

**QA Engineer, Phase 8, the title round after the coverage review (2026-12-02).** Tree id of the tests `169ae8c38e65574384017874da43b06d8317f5f0` (the working tree, untracked files included; the files outside `docs/` that changed since the reviewers' tree are a Prettier re-indent and a comment, below). Nothing is committed.

- **State: green.**
  - `npm run check` on that tree: exit 0. Typecheck, lint (`check:docs` 0 hits, `check-e2e-areas` 480 tests, 0 findings) and format pass. Server Vitest 1593 passed, 1 skipped (the ATT-7.9 no-workflow test); client 1137 passed; scripts 394 passed.
  - **The E2E run this round takes:** the one Playwright spec changed, `tests/api/itemStatusCreate.spec.ts`, ran whole (`tests/output/qa-p8-stat48.json`: 8 passed, 0 failed, 0 flaky, 15 s). No full `npm run test:e2e` this round: it changed no other Playwright test, and the last full run (`qa-p7-full1.json`: 624 passed, 0 failed, 0 flaky, 27 skipped, 398 s) judged every other spec.
  - `npm run report:catalog` on the final catalog: no lost coverage, no `Manual` case a running test carries, no stale Automation line, no case with two statuses. Totals across 578 cases: Automated 530, Open 33, Manual 10, Planned 5, unchanged.
- **What this round did (Nathan's rulings, Triage "The coverage review's findings", 2026-12-02):**
  - **STAT-4.8's `R` moved to `Review`** in `server/tests/routes/items.workphase.test.ts` (a move to W3 before the Given, and the Given asserts it) and `tests/api/itemStatusCreate.spec.ts` (`R` seeded in `Review`, and read back). Both still assert `Y` in `Todo`, the first workphase, under `A` and under `D`.
  - **Titles:** DRAG-3.31 dropped from the two `StatusColumn.test.tsx` titles, STAT-10.3 from `items.status.test.ts` "STAT-10.1: …", STAT-5.4 from its "STAT-5.3, STAT-5.5: …"; the "holds no order" test retitled to what it does; the `boards.test.ts` TC-2.39/BCU-5.8 and `items.positioning.test.ts` TC-5.5 titles (and that file's `describe` and a comment) cleaned of the wording the cases dropped.
  - **Fixtures:** `dragRequest.test.ts` DRAG-5.19's placement gains `status: 'active'` (its two expected requests too), and DRAG-5.18's Attached Stub holds no workphase.
  - **Handoff:** a Living-docs handoff line for each dropped ID (DRAG-3.31, STAT-10.3, STAT-5.4).
- **Check for each test change (the workflow's table):** the Test Reviewer's pass 10 (a fresh reviewer, one confirming pass over this round's seven files, not a dissection): all three items confirmed, no regression, STAT-4.8 stays proved whole by both carriers. The Code Reviewer on the diff found two fixes (a Prettier re-wrap of one call in `StatusColumn.test.tsx`; "active scope" left in a `describe` and a comment beside the retitled TC-5.5), both fixed, and two judgment calls (STAT-5.4's Automation line, which the Reconciler wrote; DRAG-5.18's title, "anyway", which stays: the Stub now holds no workphase and the title is accurate). Both reports are in the Review log, and in the saved report's "Follow-up 2". No helper changed, so no `/code-review`.
  - **Changed after the reviewers' tree `916f3e48dc6dea69aa56124948cb29d84c6a8a12`,** by formatting and comment only: the Prettier re-indent of `StatusColumn.test.tsx`'s second `it.each`, and the `describe` name and a comment in `items.positioning.test.ts`. No assertion changed, so the verdicts stand.
- **The Reconciler's write:** one. STAT-5.4's `Automation test:` line drops `server/tests/routes/items.status.test.ts`, the file whose title no longer carries the case (the coverage report's one stale line). STAT-4.8, STAT-10.1, STAT-10.3 and DRAG-3.31 needed no write; STAT-4.8 stays `Automated`, as expected. Its `## Writes` is in the saved report's Follow-up 2.
- **Case state:** unchanged from the Phase 7 close. Every case in Scope is `Automated`, except three `Open` and deferred by ID: ATT-7.9 and TC-7.21 (to Story 5) and ATT-9.16 (to API Test Hardening). ATT-5.16, STAT-2.2, STAT-10.1, STAT-10.3 and ATT-1.10 stay `Planned`. DRAG-7.10, DRAG-7.29 and DRAG-8.1 are `Open` outside Scope, held by Drag Automation Hardening.
- **Open for Nathan:** nothing from this round. The Triage items still open there are the earlier ones the plan lists.
- **Files in scope:** the seven test files of this round (`StatusColumn.test.tsx`, `dragRequest.test.ts`, `boards.test.ts`, `items.positioning.test.ts`, `items.status.test.ts`, `items.workphase.test.ts`, `itemStatusCreate.spec.ts`) and, under `docs/`, STAT-5.4's catalog file, the saved coverage review and this plan.
- **Next command:** the story's audit (`.claude/guides/story-done-checklist.md`, step 7). I don't start it.
- **JSON reports:** `tests/output/qa-p8-stat48.json` (`itemStatusCreate.spec.ts`), `qa-p7-full1.json` (the last full run).
- **Tree id at the reviewers' last pass:** `916f3e48dc6dea69aa56124948cb29d84c6a8a12` (the Test Reviewer's pass 10 and the Code Reviewer); the formatting and comment changes above came after it.

## Review log

- **2026-11-30 — Test Reviewer, pass 1 (dissect), on the Coder's STAT route tests.** Tree `f86bb46aad6dbe6aa1fc8b0a9937bb536c05e140`. The verdicts, word for word:

  Test Reviewer: first pass (DISSECT) on tree f86bb46aad6dbe6aa1fc8b0a9937bb536c05e140, docs/test-plans/item-status/ (STAT-1.1 to STAT-10.3)

  **Result:** 3 cases are proved whole: STAT-9.4, STAT-9.5 and STAT-10.2. Three have carriers that prove none of their Then: STAT-5.4, STAT-10.3 and STAT-1.5 (whose only test has no ID). Every other case is partial. There are no rule gaps, four case gaps (list at the end), and no cost verdicts.

  The brief gives no reasons for changes and argues no verdict, so it's in form.

  **Files** (all paths from the repo root c:\Users\natha\Dev\KanbanApp):
  - items.status.test.ts = server/tests/routes/items.status.test.ts
  - items.test.ts = server/tests/routes/items.test.ts
  - items.workphase.test.ts = server/tests/routes/items.workphase.test.ts
  - items.positioning.test.ts = server/tests/routes/items.positioning.test.ts
  - items.hierarchy.test.ts = server/tests/routes/items.hierarchy.test.ts
  - workphases.test.ts = server/tests/routes/workphases.test.ts
  - boards.spec.ts = tests/ui/boards.spec.ts
  - statusMigration.test.ts = server/tests/lib/statusMigration.test.ts
  - workphaseCases.ts = server/tests/contracts/workphaseCases.ts

  A test is named by its title's ID prefix, which is unique in its file. An untagged test is named by its full title.

  **How I read three things, for every verdict:**
  - `setupWorkflow` makes Todo, In Progress and Review. I read In Progress as the cases' `Doing`.
  - The STAT-9 and STAT-10 tests read the activity_log and notifications tables directly. That is what the app stored, not what the test set, so I accept it.
  - The STAT-5 and STAT-6 preambles say "Each case holds for an edit and for a move that names the same values." I read that as a variant each case names. So a test that sends only one kind of write leaves "the other write kind" as a gap. STAT-5.1, 5.2 and 6.3 loop over both; STAT-5.6 and 5.7 name a move themselves.

  ##### Verdicts

  `ID | whole / partial / none | gaps | proofs, mapping and notes`

  - **STAT-1.1** | none | No test reads A to E (P1: top-level, detached child, attached child; top-level in P0; no project) with GET /api/items/:id and asserts a non-null `status` that is one of the three values. | Confirmed: no carrier. items.status.test.ts "STAT-3.8: …" checks only that the key is present, and `key in row` passes a null.
  - **STAT-1.2** | none | Every clause: X in the Backlog column, Y in Done, Z a Stub in A's Card after each of the three direct database edits; none of them in invalidItems; needsAttention false; the Doing column shows none; statuses unchanged. | Confirmed: no carrier. fixtures.ts::setItemWorkphase can build the Given.
  - **STAT-1.3** | none | Every clause. | Confirmed: no carrier.
  - **STAT-1.4** | partial, no carrier | (a) A later read of the workphase carries no Done setting. (b) A Free item *moved* into the workphase is Active with completedAt null; the test creates items in it instead. (c) The board shows that item in the column covering the workphase; a column covers it but the board is never read. (d) Edits with `7`, `null` and an array; only true and false are sent. (e) Each edit is "accepted as the same edit without the field would be"; the workphase isn't compared with its state before the edit. | Proves: workphases.test.ts "a done setting" > "is ignored by a create and an edit, which re-file no item and refuse no column" (route test, untagged). It shows a create with isTerminal true answers 201 with no Done setting, and an edit with true answers 200 without it, with the workphase's items' status, completedAt and position unchanged (read by GET). workphaseCases.ts is a contract corpus: testing-strategy says contract tests don't count toward catalog coverage, and its header disclaims coverage. Don't map it. Correction to the brief: this case has no carrier either.
  - **STAT-1.5** | none | Every clause: X still Active after Todo is deleted; a `status: active` write accepted, X still Active with no workphase; after a new workphase, X still Active with no workphase and in unsorted.invalidItems. | Confirmed: no carrier. items.status.test.ts "a workflow that gains or loses its last workphase leaves its Free items positions alone" asserts only workphaseId null after the delete (its positions are TC-2.45's). It asserts no status, no write and no board. Don't map it as it stands.
  - **STAT-2.1** | none | Every clause. | Confirmed: no carrier.
  - **STAT-2.2** | none | Each item carries `trackingMode`, `quick` or `workflow`. | Not built in this story (wiki item-status §2.2 is Planned). No test reads the field. Case gap below.
  - **STAT-3.1** | partial | (a) Moves: each test item takes an edit and then a move naming the same status, so every move names the status the item already holds. No move is shown to apply the status it names; the case's X changes status on every write. (b) The 200 for each edit and move isn't asserted. | Proves: items.status.test.ts "STAT-3.1: …" shows a create naming backlog, active or done with no workphase answers 201 with that status, and an edit sets the status it names.
  - **STAT-3.2** | partial | (a) "DONE" and "complete" aren't sent; "finished" is sent instead. (b) "Nothing is written": by the suite preamble that includes no activity entry, and X's activity isn't checked. | Proves: "STAT-3.2: …" shows a 400 whose error names `status` and the three values, X's row unchanged and the item count unchanged, for a create, an edit and a move with "Done", "" and " done".
  - **STAT-3.3** | partial | (a) No item is created: the item count isn't checked. (b) X's activity is unchanged. | Proves: "STAT-3.3: …" shows a 400 with `status must be a string` for 7, true, {}, ["done"] and null, across a create, an edit and a move. X's row is unchanged, and null isn't read as left out.
  - **STAT-3.4** | partial | (a) After the title edit: X still in Doing, Z with no workphase, Y with completedAt t. (b) A move naming only an anchor and a side, for X and for Z. The test's move names a workphase instead, which makes any item Active by §4.2, so it can't show a left-out status is kept. (c) A move naming only a new parent for Y, leaving it Free, keeps it Done. | Proves: "STAT-3.4: …" shows a title-only edit keeps the status of Backlog, Active and Done items.
  - **STAT-3.5** | partial | (a) Y (Free Done) and S (attached to X) aren't edited. (b) The edit names no assignment. (c) Parent, attachment flag, position and completedAt aren't compared. | Proves: "STAT-3.5, STAT-3.6: …" shows, for an Active item, a title and description edit accepted, status and workphase unchanged, and no new activity.
  - **STAT-3.6** | partial | (a) An edit of Q naming `status: active` and parentId Q1 (a descendant) is refused with a 400, as a move naming the same is, and Q stays Done with the same parent. (b) An edit of Y naming `active` and a legal parentId is accepted, and Y is Active with the new parent. (c) The second clause is asserted in another state: an Active item with `done` + Todo, where the Given has Done Y with `backlog` + Doing. It's a one-line change. | Proves: "STAT-3.5, STAT-3.6: …" shows a refused edit leaves the whole row unchanged, the title included.
  - **STAT-3.7** | partial | (a) Position p is kept after the backlog move. (b) The following status-only move to done gives Done, completedAt set and no position. | Proves: "STAT-3.7: …" shows 200, Backlog and no workphase. The untagged items.status.test.ts "Backlog and Active share one order: a move between them keeps the position, Done drops it and reopening appends" shows a status-only move keeps a pinned position (7.5), and a move to done drops it. Stamping STAT-3.7 on it closes (a) and "no position", leaving status done and completedAt.
  - **STAT-3.8** | partial | (a) GET of C: status backlog with effectiveStatus active. (b) The board's items (GET /api/boards/:id) carry both. (c) An item returned without its ancestors (C read alone) carries effectiveStatus, in a test that carries 3.8. | Proves: "STAT-3.8: …" shows both keys on a create's, an edit's and a move's answer, on X's detail and each child in it, and on every item of GET /api/workflows/:id/items.
  - **STAT-4.1** | partial | (a) completedAt null for the P1 item. (b) Status backlog for the P0 item. (c) The detached child created naming neither. | Proves: items.status.test.ts "STAT-4.1, STAT-4.2, STAT-4.4, STAT-4.6: …" (its "neither" row) shows 201, backlog, workphaseId null and positionScope workflow. items.test.ts "ATT-10.3: a create may omit the workphase" shows the item in the board's Backlog column with invalidItems empty, and the P0 item with workphaseId null and positionScope none. Mapping: stamp STAT-4.1 on the ATT-10.3 test when ATT-10.3 retires. Case gap on "a child of it".
  - **STAT-4.2** | partial | (a) completedAt null and positionScope workflow for the Doing create. (b) The "Doing + `status: active`" row names Todo, the first workphase, so it can't tell the named workphase from §4.3's default. (c) A detached child of an item shown in Todo, naming Doing, is Active in Doing. | Proves: the table row with a workphase alone shows 201 and Active in In Progress. items.test.ts "ATT-10.2: a child is created Attached unless the create clears the flag" shows a detached child naming In Progress holds it, but not its status. Asserting `status: 'active'` there and stamping STAT-4.2 closes (c).
  - **STAT-4.3** | none, no carrier | (a) A fresh read shows the new item Active in the workphase. (b) The Given is a column covering Doing alone; the test uses Todo, the first workphase, so an add form that sent only `status: active` would pass. (c) The Card: the test uses getByText in the column, not the Card's article role. | boards.spec.ts "adds an item to a workphase via the inline form" shows the title appears in the Todo column. Stamp STAT-4.3 once it's extended. No cost signal.
  - **STAT-4.4** | partial | A detached child of Stub A (in D's Card, D in Doing), naming active, is Active in Todo, not Doing. | Proves: the table's "active alone" row shows Active in Todo. items.workphase.test.ts "ATT-9.6: …" makes its active create under D, not A.
  - **STAT-4.5** | partial | positionScope `workflow` in PE, `none` in P0 and with no project. | Proves: "STAT-4.5: …" shows 201, Active and no workphase for all three.
  - **STAT-4.6** | partial | completedAt set for the done create. | Proves: the table rows show backlog with no workphase, and done with no workphase, position null and positionScope none. completedAt for a done create is asserted only in "STAT-8.1, STAT-8.2, STAT-8.3: …", which doesn't carry STAT-4.6; adding it to the done row closes the gap. A minor case gap on "as in STAT-4.1".
  - **STAT-4.7** | partial | (a) The error names both fields; the regex checks only the phrase. (b) No notification is raised: the Given has Doing notifying, and `setupWorkflow` makes none. (c) No reindex is disclosed: the refusal body isn't checked. (d) The accepted creates (Doing + active, Doing + no status, each Active in Doing) aren't in a test carrying STAT-4.7. | Proves: "STAT-4.7: …" shows a 400 for backlog and for done, the phrase "a workphase applies only to an Active item", and the item count unchanged.
  - **STAT-4.8** | partial, no STAT carrier | A create under A with the flag clear and `status: active` is Active in Todo, not Doing. | Proves: items.workphase.test.ts "ATT-9.6: a detached child created with no workphase takes none from its parent". Its setup matches the Given. It shows creates under A and under D naming neither give a detached Backlog child with no workphase, and an active create under D goes to Todo. Restamp it STAT-4.8 when ATT-9.6 retires, and add the A + active row.
  - **STAT-4.9** | partial | (a) A create naming no status gives Backlog; the test always names one. (b) The item is top-level (parentId null). (c) completedAt set for the done create. | Proves: "STAT-4.9: …" shows 201, projectId null, the named status, no workphase and positionScope none for backlog, active and done.
  - **STAT-5.1** | partial | (a) Positions: B keeps 2.0 and A keeps 1.0, and D is appended at 4. (b) The same writes also naming `status: active`. | Proves: "STAT-5.1: …" shows 200, Active in Review and completedAt null, for Backlog, Active and Done items, by edit and by move.
  - **STAT-5.2** | partial | (a) Only D is tried: B (Backlog at 2.0) and A (Active in Todo at 1.0) aren't. (b) The error naming both fields and the rule. (c) No notification: the Given has Review notifying, and the test doesn't set it. (d) Activity unchanged. | Proves: "STAT-5.2: …" shows a 400 and D's row unchanged, for backlog and done, by edit and by move.
  - **STAT-5.3** | partial | (a) A board of WF lists A in invalidItems. (b) B (Backlog) given null alone stays Backlog with no workphase. (c) D keeps completedAt t. (d) The other write kind (edit). | Proves: "STAT-5.3, STAT-5.4, STAT-5.5: …" shows, by move, an Active item becomes Active with no workphase, and a Done item stays Done.
  - **STAT-5.4** | none | Every clause: D given active + null is Active with no workphase, completedAt null, in invalidItems; the same for B; only `active` for D or B gives Todo; edit and move. | The carrier "STAT-5.3, STAT-5.4, STAT-5.5: …" sends active + null to an item that is already Active. That shows only null clearing a workphase, not a Backlog or Done item entering Active with none. The only-`active` clause is shown for a Done item in "STAT-6.1, STAT-6.2: …", which doesn't carry STAT-5.4.
  - **STAT-5.5** | partial | (a) backlog + null goes to an item that already holds no workphase (the Given's A holds Todo), so "no workphase" isn't shown. (b) done + null goes to a Backlog item, not C (Active in Todo at 3.0). (c) C's completedAt set and no position. (d) The edit variant. | Proves: the resulting statuses, backlog and done, each with no workphase.
  - **STAT-5.6** | partial | (a) D (Done) with an anchor alone. (b) N (no project) and M (in P0) with an anchor. (c) B reparented into P0 with an anchor. | Proves: "STAT-5.6: …" shows A with done + anchor gets a 400 and its row is unchanged.
  - **STAT-5.7** | partial | (a) completedAt set. (b) Position 1.5, after S1 and between S1 and S2. The test anchors `before` the first of two siblings and asserts a position below it. | Proves: "STAT-5.7: …" shows 200, Done, positionScope attached-siblings, and that the anchor was applied.
  - **STAT-5.8** | partial | (a) The refused detach naming Review + backlog: 400, X still attached to A, status unchanged. (b) The move variant. | Proves: "STAT-5.8: …" shows, by edit, that detach + Review gives a Free item Active in Review.
  - **STAT-6.1** | partial | (a) X in Review, made backlog, is Backlog with no workphase, then made only active is Active in Todo, not Review. No test carrying 6.1 runs this. (b) The edit variant. | Proves: "STAT-6.1, STAT-6.2: …" shows, by move, Done Y made active alone is Active in Todo. "STAT-6.4: …" runs X's path but asserts only workphaseId. Stamp STAT-6.1 on it and assert the statuses.
  - **STAT-6.2** | partial | (a) Backlog and Done items in PE. (b) A Backlog item in P0. (c) A Done item with no project. (d) The Done item's completedAt is null. (e) Each item by edit and by move. | Proves: a Done item in P0 (by move) and a Backlog item with no project (by edit) both become Active with no workphase.
  - **STAT-6.3** | partial | (a) U (Active, no workphase) keeps none. (b) V (holding another workflow's workphase, by a database edit) keeps it. | Proves: "STAT-6.3: …" shows X in Review (not the first workphase) keeps it, by move and by edit.
  - **STAT-6.4** | partial | (a) Y made done holds no workphase. (b) The edit variant. | Proves: "STAT-6.4: …" shows a status-only move to backlog clears the workphase.
  - **STAT-6.5** | partial | (a) Z (Backlog) and Y (Done) attached keep their own status, with no workphase. (b) positionScope attached-siblings. (c) effectiveStatus is the later of the item's own and P's. (d) The edit variant. | Proves: "STAT-6.5, STAT-6.6: …" shows X attached by move is attached, with no workphase and status active. items.hierarchy.test.ts "ATT-1.12: …" asserts Y's part: done, effectiveStatus done, no workphase, attached-siblings. Stamp STAT-6.5 on it for that part.
  - **STAT-6.6** | partial | (a) When C (own status active) is set to backlog, the answer carries backlog/active, and so do a direct read and C nested in P's detail. (b) The move variant. | Proves: "STAT-6.5, STAT-6.6: …" shows, by edit, a detached Backlog child reads backlog/backlog with no workphase.
  - **STAT-6.7** | partial | (a) completedAt is still t. (b) C is Free: isAttached isn't asserted. (c) The move variant. | Proves: "STAT-6.7: …" shows, by edit, Done with no workphase, position null and positionScope none.
  - **STAT-6.8** | partial | (a) When P is set active, C reads backlog/active. (b) When C is detached, its status is backlog. (c) The move variant. | Proves: "STAT-6.8: …" shows P Done (200 asserted), then C set to backlog reads backlog/done and is stored as backlog. Note: C's own status active isn't asserted before the write, so a create that ignored it would still pass.
  - **STAT-7.1** | partial | (a) The test's D has own status backlog, not active, so it asserts both backlog where the Then says both active. (b) The step where P is set to backlog. (c) A top-level item's two values are equal. | Proves: "STAT-7.1: …" shows, by GET, a detached child reads its own status for both after P is set done.
  - **STAT-7.2** | partial | C's own `status` at each read (backlog, backlog, backlog, then done). The test's read helper returns effectiveStatus only. | Proves: "STAT-7.2, STAT-7.3: …" shows C's effectiveStatus goes active, done, backlog, done, read fresh after each write.
  - **STAT-7.3** | partial | C's and G's own statuses are still backlog while P is done. | Proves: "STAT-7.2, STAT-7.3: …" shows C and G read done while P is done, and after C is detached (as backlog), G under it reads backlog with P done.
  - **STAT-7.4** | partial | (a) G, a second-level descendant. (b) The rows compared after each write; the test compares only after the last of three. | Proves: "STAT-7.4, STAT-9.5: …" shows C's full row (status, workphaseId, position, completedAt, updatedAt) and its activity unchanged after P is set done, backlog and active.
  - **STAT-7.5** | partial | (a) G read alone reads done. (b) That the answer holds no P isn't asserted. | Proves: "STAT-7.5, STAT-7.6: …" shows C read alone reads effectiveStatus done.
  - **STAT-7.6** | partial | (a) A create and a move carrying effectiveStatus. (b) The values "done", 7 and null; the test sends "backlog", to an edit only. (c) In the case's Given (P Active), sending "done" leaves C reading active. | Proves: an edit carrying "backlog" is accepted, and the answer reads backlog with effectiveStatus done (derived, not the value sent).
  - **STAT-8.1** | partial | (a) An edit makes Free Active X Done; the test's edit names done for an item that is already Done. (b) A move makes Free Backlog Z Done. | Proves: the create clause, timed to the write, in items.positioning.test.ts "TC-2.18, TC-6.1, TC-6.3: POST a Done item gets no position, but a completedAt timestamp". The move of an item in a workphase, timed, in items.positioning.test.ts "TC-6.1, TC-6.3: making an item Done clears its position and workphase, and sets completedAt". items.status.test.ts "STAT-8.1, STAT-8.2, STAT-8.3: …" asserts only `> 0`. Restamp both TC tests STAT-8.1 when TC-6.1 retires.
  - **STAT-8.2** | partial | Another Done item made Backlog has completedAt null. | Proves: Done made active in "STAT-8.1, STAT-8.2, STAT-8.3: …". A workphase named for a Done item in items.positioning.test.ts "TC-6.2, TC-6.9: reopening a Done item clears completedAt and assigns a fresh position". Restamp it STAT-8.2 when TC-6.2 retires.
  - **STAT-8.3** | partial | (a) A title-only edit: the test's edit also names done. (b) A reparent leaving Y Free. | Proves: "STAT-8.1, STAT-8.2, STAT-8.3: …" shows naming done again, by edit and by move, keeps the stamp. Note: t comes from a write a few milliseconds earlier, so a reset landing in the same millisecond would equal it. Pinning t to an old value by a database edit rules that out.
  - **STAT-8.4** | partial | (a) An item created attached with done gets its completedAt from the create. (b) C is still Done after the detach: its status isn't asserted. | Proves: "STAT-8.4, STAT-8.5: …" shows C set done gets a completedAt, keeps it on detach, and loses it when set active.
  - **STAT-8.5** | partial | (a) P set done and then active while X holds t: the test sets P done before the child has a completedAt, and never sets it active. (b) W (Active) attached to Done Q reads Done with completedAt null. | Proves: detach and re-attach keep the stamp, in "STAT-8.4, STAT-8.5: …". The attach of a Free Done item (Done, no workphase, attached-siblings) in items.hierarchy.test.ts "ATT-1.12: …". Its first half compares the answer with `getRow(x.id).completedAt` read after the move, so it doesn't show t unchanged. Its second half captures the value before, under a Done parent, and does. Restamp it STAT-8.5 when ATT-1.12 retires, capturing t first.
  - **STAT-9.1** | partial | A following write making X Backlog records one entry naming done and backlog. | Proves: "STAT-9.1, STAT-9.2, STAT-9.3, STAT-9.4: …" shows Backlog to Done records exactly one entry, `Status changed from backlog to done`, and no workphase entry.
  - **STAT-9.2** | partial | A write that leaves the status as it was and files Active X (no workphase) in Review records one entry naming Review and `no workphase`. That wording is shown only in a write that also changed the status. | Proves: Todo to In Progress records one workphase entry naming both, and null records `Moved from "In Progress" to no workphase`, with no status entry.
  - **STAT-9.3** | partial | (a) X starts Done, not Backlog, so the status entry reads done to active, not the Then's backlog to active. (b) Z: only `active` for a Backlog item records the same two entries. | Proves: the status entry is recorded before the workphase entry. Note: the order depends on an unordered SELECT returning insertion order.
  - **STAT-9.4** | whole | none | Proves the case: items.status.test.ts "STAT-9.4: a create that makes an item Active in a workphase records its creation alone" shows exactly one `created` entry.
  - **STAT-9.5** | whole | none | Proves the case: "STAT-7.4, STAT-9.5: …" shows the Attached child's activity equals the noted entries after P is set done.
  - **STAT-9.6** | partial, no carrier, internal | (a) No creation entry is seeded or read after the upgrade. (b) "Neither reads as a status change": the move entry's type after the upgrade isn't asserted. It's seeded with the old type `status_change`, and only its content is checked. | statusMigration.test.ts "stores each item its starting status and each workflow its order, and leaves the rest as it was" shows the move's content `Moved from "Todo" to "Doing"` survives the upgrade. No surface test can build a database from before items had a status, so this internal layer is the right one. The mapping needs Nathan's approval. Can't tell from what I may read whether the app reads the old type `status_change` as a workphase move. What settles it: the type asserted after the upgrade, plus the documented reading of activity types, or a GET /api/items/:id `activity` read of such a row.
  - **STAT-10.1** | partial | (a) Active X moved from Doing to Review raises one. (b) Active U with no workphase filed in Review raises one; the test's item is Backlog, so its write also changes status. (c) X moved from Review to Doing, and to Todo, raises none. | Not built in this story. "STAT-10.1, STAT-10.3: …" shows a Backlog item filed in a notifying workphase raises exactly one.
  - **STAT-10.2** | whole | none | Proves the case: "STAT-10.2: …" shows the notification reads exactly `"New title" moved to "Review"`.
  - **STAT-10.3** | none | Every clause: X in Review made Done raises none; a Backlog item made Done raises none; a Backlog item made Active in Doing raises none. | Not built in this story. The carrier "STAT-10.1, STAT-10.3: …" asserts none for Todo to Done and Done to Backlog. Todo doesn't raise notifications, and neither write is one of the Then's.

  ##### The brief's "no test at all" list
  - **Confirmed:** STAT-1.1, 1.2, 1.3, 1.5, 2.1 and 2.2 have no carrier.
  - **Corrections:**
    - STAT-1.4 and STAT-9.6 have no carrier either. Each has a partial untagged test.
    - STAT-4.3 has no carrier.
    - STAT-4.8 has no STAT carrier.
    - The carriers of STAT-5.4 and STAT-10.3 prove none of their Then.

  ##### Corrections after a red run
  None.

  ##### Held-off cases
  None.

  ##### Proposed mappings
  Every one of these is partial until its gaps close.
  - **STAT-1.4** → workphases.test.ts "a done setting" > "is ignored by a create and an edit, which re-file no item and refuse no column" (route test).
  - **STAT-3.7** → items.status.test.ts "Backlog and Active share one order: a move between them keeps the position, Done drops it and reopening appends".
  - **STAT-4.1** → items.test.ts "ATT-10.3: …".
  - **STAT-4.2**, for the child clause → items.test.ts "ATT-10.2: …", once it asserts the status.
  - **STAT-4.3** → boards.spec.ts "adds an item to a workphase via the inline form".
  - **STAT-4.8** → items.workphase.test.ts "ATT-9.6: …".
  - **STAT-6.1** → items.status.test.ts "STAT-6.4: …".
  - **STAT-6.5** and **STAT-8.5** → items.hierarchy.test.ts "ATT-1.12: …".
  - **STAT-8.1** → both items.positioning.test.ts TC-6.1 tests.
  - **STAT-8.2** → items.positioning.test.ts "TC-6.2, TC-6.9: …".
  - **STAT-9.6** → statusMigration.test.ts (internal, so it needs Nathan's approval).
  - **Not proposed:** workphaseCases.ts, because contract tests don't count toward catalog coverage.

  ##### Cost verdicts
  None. No test shows a signal: the route tests are fast, and the one Playwright test is a single short form entry.

  ##### Deferred
  None.

  ##### Case gaps (for the Test Planner)
  1. **STAT-2.2:** the Then accepts `quick` or `workflow` for each item. Wiki item-status §2.3 settles which: the Free item in a project whose workflow has a workphase is `workflow`, and the Attached item is `quick`. As written, a build that answered `quick` for everything would pass. The Then should name each item's value.
  2. **STAT-4.1:** "a child of it … is the same" reads two ways. A child of the P1 item gives positionScope `workflow`, and a child of the P0 item gives `none`, so the expected positionScope isn't pinned.
  3. **STAT-4.6 (minor):** "as in STAT-4.1" could mean only "Backlog with no workphase". It could also mean STAT-4.1's whole P1 outcome: completedAt null, positionScope `workflow`, and the Backlog column.
  4. **STAT-5 and STAT-6 preambles:** I read "Each case holds for an edit and for a move" as a variant each case names, which is the source of every "other write kind" gap above. If that isn't the intent, the Planner should say so.

  ##### Rule gaps
  None.

- **2026-11-30 — Test Reviewer, pass 2 (dissect), on the new Playwright tests.** Tree `24c58c2969f558260aba67da5cb58462a5fc78c4`. The verdicts, word for word:

  Test Reviewer: first pass (DISSECT), tree 24c58c2969f558260aba67da5cb58462a5fc78c4

  **Result:** 37 of the cases in this pass are proved whole and 21 are partial. No test needs a rule gap raised. The brief is in form: it gives no reasons for changes and argues no verdict.

  **Files** (all paths from the repo root):
  - `<name>.spec.ts` with no folder is in `tests/api/`. `board-status-lists.spec.ts`, `drag-backlog-list.spec.ts`, `drag-stub-column-drops.spec.ts` and `drag-band-contracts.spec.ts` are in `tests/ui/`.
  - Route tests are in `server/tests/routes/`, and client unit tests in `client/src/components/workflow/`.
  - A test is named by its title's ID prefix. An untagged test is named by its full title.

  ##### Verdicts
  `ID | whole / partial / none | gaps | proof, mapping or cost notes`

  **item-status**
  - **STAT-1.1** | whole | none | `itemStatus.spec.ts` "STAT-1.1: …" reads A, B, a detached child, C (attached), D (P0) and E (no project) by GET. Each `status` is one of the three, so none is null or missing.
  - **STAT-1.3** | partial | "Shown in the column covering `Done`" and "covering `Backlog`" can't be told from Unsorted. `itemStatusSetup.ts::placeOnBoard` returns `column:<id>` for an `unsorted.uncovered` row as well as for a column's sub-row, though its header says a column's. A build that left a workphase named Done uncovered would still pass. | `itemStatus.spec.ts` "STAT-1.3: …" proves every other clause: the Given asserted; Active in `Done` with completedAt null; still there after the title edit; Done with completedAt set, in the Done list; Active in `Backlog`. Fix: give uncovered rows their own tag in the helper.
  - **STAT-1.5** | whole | none | `itemStatus.spec.ts` "STAT-1.5: …": still Active with no workphase after the delete; a `status: active` write accepted and it stays so; after a new workphase, still so and listed under `invalid`.
  - **STAT-2.1** | whole | none | `itemStatus.spec.ts` "STAT-2.1: … (Task)" and "(Story)": the type, description, label, comment and attachment are equal after each of the four steps.
  - **STAT-3.1** | whole | none | `itemStatusWrites.spec.ts` "STAT-3.1: …". Creates answer 201. Edits, then moves, answer 200, and each one changes X's status, read back by GET.
  - **STAT-3.2** | whole | none | "STAT-3.2: …" sends all five values to a create, an edit and a move. Each gets a 400 whose error names `status` and the three values. The item count is unchanged, and X's GET, activity included, is equal.
  - **STAT-3.3** | whole | none | "STAT-3.3: …": all five values, the exact message, the item count, and X's GET with its activity.
  - **STAT-3.4** | whole | none | "STAT-3.4: …". After the title edits: X in Doing, Z with no workphase, Y keeps t. Anchor-only moves keep the statuses of X and Z. Note: Y's move also names `isAttached: false`, where the case names only a parent. It still leaves the status out, so I accept it; dropping the field matches the When exactly.
  - **STAT-3.5** | whole | none | "STAT-3.5: …" edits X, Y and S with a title, a description and an assignment. The six held fields are unchanged, and the only new entry is `assignment`.
  - **STAT-3.6** | whole | none | "STAT-3.6: …": the refusal for Q naming Q1 (move and edit, Q unchanged); backlog with Doing refused, Y unchanged; active with a legal parent accepted in one edit.
  - **STAT-3.7** | whole | none | "STAT-3.7: …": the Given is position 4. The move to backlog keeps position 4 with no workphase. The move to done gives position null and a completedAt.
  - **STAT-3.8** | whole | none | "STAT-3.8: …": both fields carried on each of the write answers, X's detail and its children, C read alone (backlog / active), the board's items and the workflow list.
  - **STAT-4.1** | partial | The children's `positionScope` isn't asserted. If "the child is the same" includes it, a P0 child should read `none` and a P1 child `workflow` (the case gap below). | `itemStatusCreate.spec.ts` "STAT-4.1: …" proves the rest: the P1 item (201, backlog, no workphase, completedAt null, `workflow`, in the Backlog list only), the P0 item, and a detached child of each.
  - **STAT-4.2** | whole | none | "STAT-4.2: …": Doing with no status, and Doing with `active`, each 201, Active in Doing, completedAt null, `workflow`; the detached child of an item in Todo is Active in Doing.
  - **STAT-4.3** | whole | none | `board-status-lists.spec.ts` "STAT-4.3: …": the Doing column's form adds a Card (article) in that column, and a fresh API read shows it Active in Doing. Note: the read isn't polled, so it may race a Card drawn before the create answers. That would fail the test, never pass it falsely.
  - **STAT-4.4** | whole | none | "STAT-4.4: …": the Given asserted; the top-level item goes to Todo; the detached child of Stub A goes to Todo.
  - **STAT-4.5** | whole | none | "STAT-4.5: …": 201, Active, no workphase, positionScope `workflow` / `none` / `none`.
  - **STAT-4.6** | whole | none | "STAT-4.6: …". The backlog create asserts all of STAT-4.1's P1 outcome, so the test holds under either reading of "as in STAT-4.1". The done create is Done with no workphase, positionScope `none` and a completedAt.
  - **STAT-4.7** | partial | The error saying a workphase applies only to an Active item isn't asserted. The test checks only `/status/` and `/workphase/i`, and a message naming both fields for any reason would pass. Add `/active/i`. | "STAT-4.7: …" proves the rest: Doing raises notifications; 400 for backlog and for done; no item created; no notification; no `reindexed`; the active and no-status creates accepted.
  - **STAT-4.8** | whole | none | "STAT-4.8: …": the Given asserted. Under A and under D, a create naming neither gives a detached Backlog child with no workphase, and `active` goes to Todo.
  - **STAT-4.9** | whole | none | "STAT-4.9: …": a create with no status (parentId null, projectId null, backlog, no workphase, `none`); with `active`; with `done` and a completedAt.
  - **STAT-5.1** | whole | none | `itemStatusEditsAndMoves.spec.ts` "STAT-5.1: …", by edit and move, with and without `status: active`: B, D and A Active in Review; D's completedAt null; positions 2, 1 and 4.
  - **STAT-5.2** | partial | The same wording gap as STAT-4.7. | "STAT-5.2: …" proves the rest: Review raises notifications; B, D and A refused for backlog and for done, by edit and move; each GET (with activity) equal; no notification.
  - **STAT-5.3** | whole | none | "STAT-5.3: …", by edit and move: A Active with no workphase, listed under `invalid`; B still Backlog; D still Done with t.
  - **STAT-5.4** | whole | none | "STAT-5.4: …", by edit and move: D and B Active with no workphase, completedAt null, listed under `invalid`; `active` alone puts each in Todo.
  - **STAT-5.5** | whole | none | "STAT-5.5: …", by edit and move: A becomes Backlog with no workphase; C becomes Done with no workphase, no position and a completedAt.
  - **STAT-5.6** | whole | none | "STAT-5.6: …" refuses A, D, N, M, and B reparented into P0 with an anchor. Each GET is equal after, and A's Given is re-asserted.
  - **STAT-5.7** | whole | none | "STAT-5.7: …": the Given at 1, 2 and 3; 200, Done, a completedAt, position 1.5, `attached-siblings`.
  - **STAT-5.8** | whole | none | "STAT-5.8: …", by edit and move: a detach naming Review gives a Free item Active in Review; re-attached, the detach naming Review with backlog is refused and X is unchanged.
  - **STAT-6.1** | whole | none | `itemStatusActive.spec.ts` "STAT-6.1: …", by edit and move: X in Review goes to Backlog with no workphase, then Active in Todo; Y from Done goes to Todo.
  - **STAT-6.2** | whole | none | "STAT-6.2: …", by edit and move: Backlog and Done items in PE, in P0 and with no project become Active with no workphase, and the Done item's completedAt is null.
  - **STAT-6.3** | partial | The V clause (an item holding another workflow's workphase) is held off. See Held-off cases. | "STAT-6.3: …", by edit and move: X keeps Doing, and U keeps no workphase.
  - **STAT-6.4** | whole | none | "STAT-6.4: …", by edit and move (status-only): X made backlog and Y made done each hold no workphase.
  - **STAT-6.5** | whole | none | "STAT-6.5: …", by edit and move: X, Z and Y attached keep their own status, hold no workphase, read `attached-siblings`, and read effective active / active / done.
  - **STAT-6.6** | whole | none | "STAT-6.6: …", by edit and move: the write's answer, a direct read and the copy nested in P's detail all read backlog / active; after the detach, backlog / backlog with no workphase.
  - **STAT-6.7** | whole | none | "STAT-6.7: …", by edit and move: Free, Done, no workphase, t kept, `none`, position null.
  - **STAT-6.8** | whole | none | "STAT-6.8: …", by edit and move: backlog / done; P set active gives backlog / active; detached, backlog.
  - **STAT-7.1** | whole | none | `itemStatusEffective.spec.ts` "STAT-7.1: …": D reads active / active after P is set done and after P is set backlog; P, top-level, has its two values equal.
  - **STAT-7.2** | whole | none | "STAT-7.2: …": all four reads, each status and effectiveStatus.
  - **STAT-7.3** | whole | none | "STAT-7.3: …": C and G read backlog / done; E under Free D reads backlog.
  - **STAT-7.4** | whole | none | "STAT-7.4: …": C's and G's status, workphaseId, position, completedAt, updatedAt and activity are equal after each of the three writes.
  - **STAT-7.5** | whole | none | "STAT-7.5: …": C and G read alone show done, and no object in either answer carries P's id.
  - **STAT-7.6** | whole | none | "STAT-7.6: …": a create, an edit and a move each carry `"done"`, 7 and null. Each is accepted and reads as the write leaves it, never done.
  - **STAT-8.1** | whole | none | `itemStatusCompletion.spec.ts` "STAT-8.1: …": the create, the edit of Active X, the move of Backlog Z, and the item in a workphase each get a stamp between clock readings taken either side of the write.
  - **STAT-8.2** | whole | none | "STAT-8.2: …": to active, to backlog, and a workphase named for a Done item each give completedAt null.
  - **STAT-8.3** | whole | none | "STAT-8.3: …". It waits until the clock has passed t, then shows t kept after the title edit, after done named again and after the reparent.
  - **STAT-8.4** | partial | The Then sets C active straight after the detach, while C is Free. The test re-attaches C first, so the completedAt is cleared on an Attached item instead. Drop the re-attach, or set C active before it. | "STAT-8.4: …" proves the rest: done sets a completedAt; after the detach C is still Done with t; the attached create with `done` is stamped at the time of the create.
  - **STAT-8.5** | whole | none | "STAT-8.5: …": the attach keeps Done, t, no workphase, `attached-siblings` and a numeric position; P set done then active, t kept; detached, t kept; W under Done Q reads active / done with completedAt null.
  - **STAT-9.1** | partial | The direction isn't asserted: which status the item left and which it entered. Each entry is checked only for containing both words. | `itemStatusActivity.spec.ts` "STAT-9.1: …" proves one entry per write, no workphase entry, and both status words.
  - **STAT-9.2** | whole | none | "STAT-9.2: …": one entry naming Todo and Doing with no status words; exactly `Moved from "Doing" to no workphase`; one entry naming Review and `no workphase`.
  - **STAT-9.3** | whole | none | "STAT-9.3: …", for X (with a workphase) and Z (status only): two entries in the API's order, the backlog-to-active entry first, then Todo.
  - **STAT-9.4** | whole | none | "STAT-9.4: …": exactly one entry, recording the creation.
  - **STAT-9.5** | whole | none | "STAT-9.5: …": C's activity is equal after P is set done.

  **boards-columns-unsorted**
  - **BCU-1.11** | partial | "A Backlog or Done item is never in Unsorted, whatever workphase it holds" is held off. | `board-status-lists.spec.ts` "BCU-1.11: …" proves the rest: the API holds all five once, each with its status and effectiveStatus, and invalidItems holds U alone; the screen draws B in Backlog, D in Done, X in Doing with S's row inside X's Card, and U in Unsorted.
  - **BCU-7.1** | partial | "Holds no items" is checked only as no top-level `items` key. An item nested in a workphase would pass. Checking that no object in the answer carries one of the five item ids closes it. | `workflowItems.spec.ts` "BCU-7.1: …" proves the Given (five items), the workflow, and Todo and Doing in order.
  - **BCU-7.2** | partial | Each row's `depth` is compared with the item read's `depth` but never shown to be present, so if both lacked it the test would pass. Assert it's a number. | "BCU-7.2: …" proves the rest: a to e each once; the statuses; a `workflow`, c `none`, d `attached-siblings`; d's effectiveStatus the later of its own and b's.
  - **BCU-7.4** | whole | none | "BCU-7.4: …": the Given asserted; g and h are in neither WF's nor WF2's list.
  - **BCU-7.5** | whole | none | "BCU-7.5: …": the board's items equal WF's list, each once.
  - **BCU-8.1** | whole | none | "BCU-8.1: …": Backlog, Todo, Doing, Done; and Backlog, Done for the board with no columns.
  - **BCU-8.2** | whole | none | "BCU-8.2: …": after the create, the range edit, the reorder and the deletes, Backlog is first, Done last, and the count is the columns plus two; the last read holds `columns: []`.
  - **BCU-8.3** | partial | "`s` … is a Stub inside its Card" isn't asserted. The test checks only that `s` is no Card. Add `itemRow(card, s.id)`, as BCU-1.11's test does. | "BCU-8.3: …" proves the rest: the Given's completion order; Backlog lists b2, b1, b3; Done lists d1, d3, d2; `r` is absent.

  **item-attachment, item-positioning**
  - **ATT-5.11** | whole | none | `itemReparenting.spec.ts` "ATT-5.11: …": X, Y, Z and V each accepted, in P2, keeping their status, with no workphase. The Backlog and Active items go past B's position in order; Z holds none. The board lists X under `invalid`, Y in Backlog and Z in Done. Naming w2 puts the item Active in w2; the test uses X2, a twin of X.
  - **ATT-5.17** | whole | none | "ATT-5.17: …": the new parent's project, the status unchanged, no workphase, no position, and Z's t.
  - **TC-7.21** | whole | none | "TC-7.21: …": 7 with `workflow`; 8; back under an item of P0, null with `none`; with an anchor, placed between 3 and 6 (on X2). It asserts the red clause as the Then states it. The red goes to Nathan as briefed.
  - **TC-6.20** | whole | none | `attachedChildren.spec.ts` "TC-6.20: …": position p and `attached-siblings` after done, backlog and active.

  **board-drag-interaction**
  - **DRAG-3.27** | partial | "Its one reserved zone is at the bottom": the four aims count one zone but never show where it sits. `drag-band-contracts.spec.ts` "DRAG-3.9: …" does this for Done with `zone.y >= d2.y + d2.height`. | `drag-backlog-list.spec.ts` "DRAG-3.27: … at top / bottom / B1 / B2 …" proves the rest: the Given asserted; no dividers; each release sends exactly `{status: 'backlog'}`; Backlog with no workphase at position 2.
  - **DRAG-3.28** | partial | The Done half has no carrier. | "DRAG-3.28: …" proves the Backlog half: popped into the list, the release sends exactly `{status: 'backlog'}` and keeps position 2. The Done half is in `drag-band-contracts.spec.ts` "DRAG-3.23: …" (see mappings).
  - **DRAG-3.29** | partial | The Done half has no carrier. | "DRAG-3.29: …" proves the Backlog half: the Given asserted; the painted order stays B1, X, B2 and the neighbours' boxes stay put through the moves; no write; each item read is equal. The Done half is in "DRAG-3.24: …".
  - **DRAG-3.30** | partial | (a) The shapes of a workphase column with cards, an empty region and the Done list. (b) A lock into a sub-row and into a Card. (c) "Every region" on a lock: only the Backlog list is measured. (d) The Backlog zone sitting at the bottom. | "DRAG-3.30: …" proves for the Backlog list: a zone of h + gap; the height unchanged when hovered; collapsed to its height before the drag when locked in Todo; restored on popping back out. (a) to (c) are in "DRAG-3.17, DRAG-3.20: …".
  - **DRAG-3.31** | partial | (a) The Backlog list with no cards. (b) The Done list with no cards. (c) The Backlog label giving way to the hovered ghost; that's asserted under DRAG-3.30's ID. (d) The positional, empty-region and Done labels, which are in "DRAG-3.18: …". | "DRAG-3.31: …" proves "Move to Backlog" with cards, and only one label.
  - **DRAG-3.33** | partial | (a) The core clause: an empty *workphase* column gives a workphase-only move with no anchor, through one zone h tall, and the position is kept. (b) An empty Done list. Both are in "DRAG-3.10: …". | "DRAG-3.33: … at 0.03 / 0.5 / 0.97" covers only the case's last sentence for Backlog: one zone of height h, exactly `{status: 'backlog'}`, the position kept.
  - **DRAG-3.34** | partial | (a) "`D` previews last in the column": the order is read only after the answer. (b) In a merged column, the entry workphase. (c) In an expanded column, the exact sub-row's. | "DRAG-3.34: … Backlog / Done list …" proves the Given; the middle band; Active in Doing with completedAt null; B keeps 1.5 between A and C; D lands past C, last.
  - **DRAG-5.19** | partial | The lock clause is held off: resting `popInDelayMs` in C2's middle band locks X there, and the release is C2's reposition. | `drag-stub-column-drops.spec.ts` "DRAG-5.19, DRAG-5.24: B18 merged column / expanded sub-row top / middle / bottom …" proves: the pops through C1 to Board; exactly `{isAttached: false, status: 'active', workphaseId}` with the entry or sub-row workphase, A-before / B-after / no anchor; parentId still P. "… on the Backlog / Done list …" proves exactly `{isAttached: false, status}` with parentId kept.
  - **DRAG-5.24** | partial | The in-place set-down: X, whose own status is Backlog, released in P's own column ends Active in W2. No Playwright test carrying the ID does it. | The same eight tests prove Backlog, Done, and Active in C2's entry workphase, from an own status asserted as Backlog.

  ##### Corrections after a red run
  - **BCU-8.2: accepted.** Unsorted isn't a column (wiki boards-columns-unsorted §10), and §3b's "a board with no column shows only these two" counts columns. The old form counted Unsorted. The new one still asserts first, last and count among the columns.
  - **DRAG-3.27, DRAG-3.29, DRAG-3.33: accepted.** Polling, and waiting for a Card in Todo, change only how the test reaches its state. Every clause still holds.
  - **STAT-3.5: accepted.** The Then rules out hierarchy, status and workphase entries, not an assignment entry. Exactly one new `assignment` entry excludes all three.
  - **STAT-7.5: accepted.** "Doesn't hold P" means P's row. P's title can appear in C's own entry about the parent it was created under (wiki item-attachment §11a), which isn't P. No object carrying P's id is the Then's claim.

  ##### Held-off cases
  Four of these can be reached by a server route test, which counts without approval. `server/tests/fixtures.ts::setItemWorkphase` makes the direct database edit, so no new test route is needed.
  - **STAT-1.2:** no test covers it. A route test covers it whole: the edit, then GET /api/boards/:id for the Backlog, Done and attached lists, invalidItems, needsAttention and the Doing column, and GET /api/workflows/:id/items. `boards.test.ts` "BCU-5.4: an Attached item is never an invalid item, whatever workphase it holds" covers part of Z's half only.
  - **STAT-6.3, the V clause:** no test covers it. Extend `server/tests/routes/items.status.test.ts` "STAT-6.3: …" with `setItemWorkphase` and a `status: active` write, by edit and move.
  - **BCU-7.3:** partly covered. `workflows.test.ts` "returns every item of every project that uses the workflow, in every status, with computed depth" shows f absent from WF's list, but its f is Backlog, not Active, and it never reads WF2's list. Extending that test and stamping BCU-7.3 closes it.
  - **BCU-1.11's clause:** no test covers it. `boards.test.ts` "BCU-5.2: …" shows only a Backlog item with no workphase. A route test giving a Backlog and a Done item a WF workphase, and another workflow's, then reading the board, covers it.
  - **STAT-9.6:** as in my first pass. `server/tests/lib/statusMigration.test.ts` covers part. It needs a creation entry seeded, and both entries' type and content asserted after the upgrade. It's internal, so it needs Nathan's approval.
  - **TC-5.17:** no test covers it. A route test can insert the 950 Free Done rows directly with `db.insert`, as `server/tests/lib/positionResolver.test.ts` "TC-5.3: …" does for filler items, then make one POST /items. The 1,900-request cost goes away.
  - **DRAG-3.35:** `client/src/components/workflow/dragBands.test.ts` covers part.
    - It covers the boundaries at h from each edge and mirrored, top / middle / bottom, a dead zone of (h + gap) / 2, and everything derived from h and gap.
    - Missing: the Backlog list's single band, since only `statusList: 'done'` is tested, and "whatever card count", since only one count is tested.
    - The Playwright "DRAG-3.27: …" and "DRAG-3.33: …" tests already assert no dividers on the Backlog list, with 2 cards and with none. Stamping DRAG-3.35 on them covers that clause at the surface.
    - The dragBands mapping needs Nathan's approval.
  - **DRAG-6.32:** covered in part, by tests in the second approved internal category.
    - `placement.test.ts` "DRAG-6.32: …" covers the `existing` and `append` placements.
    - `itemListOps.test.ts` "DRAG-6.32: …" draws X at B1, X, B3.
    - Missing: D drawn last in the Backlog list, and either item staying in place after the answer. The answer for X is shown only under DRAG-3.27's ID.
    - A Playwright drop of a Done card on the Backlog list, with one pop-out, closes D's half.
  - **DRAG-5.19's lock clause:** covered in part, by tests in both approved categories.
    - The lock: `popSession.test.ts` "DRAG-1.11: resting in a middle band past the pop-in threshold locks the card into that column" (category 1).
    - The request a locked-column detach sends: `dragRequest.test.ts` "DRAG-5.1: detach (parentId: null on the placement): isAttached false, plus the list it names and the anchor" (category 2).
    - Neither carries a Stub through Board into a *different* column, so together they prove the logic but not the combination.
    - A Playwright test would add a third timed pop to tests that already take about 4 s. Nathan decides.
  - **STAT-10.1 and STAT-10.3:** no new test is right while they aren't built. `server/tests/routes/items.status.test.ts` "STAT-10.1, STAT-10.3: …" still carries both IDs.

  ##### Proposed mappings
  - **Restamps:** `drag-band-contracts.spec.ts` holds, under the old IDs, the halves of these replacement cases. Each needs a dissection when it's stamped (workflow §4):
    - "DRAG-3.23: …" → DRAG-3.28 (Done half)
    - "DRAG-3.24: …" → DRAG-3.29 (Done half)
    - "DRAG-3.17, DRAG-3.20: …" → DRAG-3.30 (other shapes and locks) and DRAG-3.32
    - "DRAG-3.18: …" → DRAG-3.31
    - "DRAG-3.10: …" → DRAG-3.33 (core clause and Done)
    - "DRAG-3.9: …" → DRAG-3.26
  - **DRAG-3.35** → `drag-backlog-list.spec.ts` "DRAG-3.27: …" and "DRAG-3.33: …" (surface), plus `dragBands.test.ts` (internal, needs approval).
  - **Not in this brief:** client unit tests already carry new IDs:
    - `dragRequest.test.ts` carries DRAG-3.27, 3.34 and 5.24.
    - `itemListOps.test.ts` carries DRAG-3.27, 3.28, 3.34 and 6.32.
    - `placement.test.ts` carries DRAG-3.27, 5.24 and 6.32.
    - `dragStructure.test.ts` carries DRAG-3.26 and 3.27.
    - `client/src/components/StatusColumn.test.tsx` carries DRAG-3.31.

    They weren't in the brief or the Coder's list. Whether each falls in an approved category needs a pass briefed on them.

  ##### Cost verdicts
  - **The DRAG-5.19 / DRAG-5.24 band tests and list tests in `drag-stub-column-drops.spec.ts`** (8 tests, about 4 s each; signal: about 4 s on one worker): **Keep.**
    - The two pop-outs are the case's When ("pops out to C1, then … to Board").
    - Each band and column mode is a variant the Then names, and buys a distinct write.
    - A failure here, a Stub's detach carried through two pops and combined with C2's band, can't come from the request-builder unit tests.
    - Optional timing-only Simplify: the specs use `popDelayMs: 650`, where other band specs use 150. If 650 isn't needed for the cursor's travel, lowering it brings each test under the signal without dropping a clause.
  - No other test reported a signal.

  ##### Deferred
  None.

  ##### Case gaps (for the Test Planner)
  1. **STAT-2.2:** still open from my first pass. The Then accepts `quick` or `workflow` for each item, though wiki item-status §2.3 settles each one.
  2. **STAT-4.1:** "a child of it … is the same" still reads two ways for positionScope (`none` or `workflow`). The new test covers both parents for status and workphase.
  3. **BCU-8.1 and BCU-8.2 (minor):** "Done column last" and "shows only those two" hold only if they count columns, since Unsorted is drawn after the Done list. The wiki's §10 makes that the reading, and the tests follow it. A Then that said "of its columns" would remove the doubt.
  4. **Resolved:** my earlier STAT-4.6 point ("as in STAT-4.1") and the STAT-5/STAT-6 preamble point. The tests now hold under either reading, or loop both write kinds.

  ##### Rule gaps
  None.

- **2026-11-30 — Code Reviewer, on the same new tests.** Tree `24c58c2969f558260aba67da5cb58462a5fc78c4`. Its findings, summarized (the Code Reviewer isn't a Test Reviewer verdict). Each is applied in the confirming pass's tree, except finding 12's repeated `Parameters<typeof seedBoardFixture>[0]` type, which the suite's other specs also use:

  Review of the uncommitted test changes, most important first. **Fix:** (1) `itemStatusSetup.ts`: the `eslint-disable-line` had no reason. (2) `WriteKind` and `expectItem` were dead exports. (3) `KINDS`, `Kind` and `write` were repeated in `itemStatusEditsAndMoves.spec.ts` and `itemStatusActive.spec.ts`. (4) Hand-rolled copies of existing helpers: `readItemState` is `seed.ts::fetchItem`; `setStatus` is `seed.ts::moveItem`; many setup writes could be `moveItem` or `updateItem`; the `triggersNotification` PUT was hand-rolled twice; `PATCH /columns/reorder` was hand-rolled in `board-status-lists.spec.ts`. (5) `itemReparenting.spec.ts` read the board by hand where `placeOnBoard` answers exactly. (6) Provenance: "B18" in the titles of `drag-stub-column-drops.spec.ts`. (7) Stale comments and names: `seedFive` seeds four items; the header at `itemStatusEditsAndMoves.spec.ts:18` says "each runs once for both" though STAT-5.6 and 5.7 are move-only and 5.8 mixes the two; "Todo and Doing" where `seedStatusSetup` builds Todo, Doing and Review; the A and B comment in `drag-stub-column-drops.spec.ts`; a plan path and "the catalog's" in headers. **Consider:** (8) board traversal written three times; (9) the "bare workflow, N phases, a column over each" setup hand-rolled repeatedly; (10) the title "whatever its own was" on the Backlog-list variant, where X's own status is Backlog; (11) weak or vacuous spots: an unguarded `for (const child of readX.children)`, the Given in STAT-2.1 never asserting the description, STAT-3.4 pinning positions it never asserts, and a strict `<` between consecutive `completedAt` values that can tie within a millisecond; (12) cosmetic: an annotation kept only for an import, and a repeated `Parameters<typeof seedBoardFixture>[0]` type. Checked and fine: the `readBoardItems` header, the `TC-6.20` test, the `drag-backlog-list` imports and the loops over fixed constants.

- **2026-11-30 — Test Reviewer, pass 3 (confirm).** Tree `15eed41ec2007c32feefaf4bd0e617783a497b20`; the last pass judged `24c58c2969f558260aba67da5cb58462a5fc78c4`. The verdicts, word for word:

  Test Reviewer: confirming pass, tree 15eed41ec2007c32feefaf4bd0e617783a497b20 (last pass: 24c58c2969f558260aba67da5cb58462a5fc78c4)

  **Result:** every gap named in the brief is resolved except DRAG-5.24's in-place clause, which stays open. None of the other changes caused a regression.

  ##### Gaps from my last pass
  `ID | resolved / open | the change | note`

  - **STAT-1.3** | resolved | `tests/helpers/itemStatusSetup.ts::placeOnBoard` now tags a column's row `column:<id>` and Unsorted's uncovered row `uncovered:<id>`, and its header says so. | The unchanged `[column:<id>]` expectations in `tests/api/itemStatus.spec.ts` "STAT-1.3: …" now prove the item is in the column covering the workphase, and not uncovered.
  - **STAT-4.7** | resolved | `tests/api/itemStatusCreate.spec.ts` "STAT-4.7: …" also matches the error against `/active/i`. | The error now names both fields and says a workphase applies only to an Active item.
  - **STAT-5.2** | resolved | `tests/api/itemStatusEditsAndMoves.spec.ts` "STAT-5.2: …" makes the same addition, for each item and status, by edit and by move. | none
  - **STAT-8.4** | resolved | `tests/api/itemStatusCompletion.spec.ts` "STAT-8.4: …" sets C active right after the detach, while C is Free; the re-attach is gone. | completedAt null is asserted after it.
  - **STAT-9.1** | resolved | `tests/api/itemStatusActivity.spec.ts` "STAT-9.1: …" matches `/backlog.*done/` and `/done.*backlog/`. | The direction, from the status left to the one entered, is now asserted. The regexes also cover the "contains both words" checks they replaced.
  - **STAT-9.3** | resolved | "STAT-9.3: …" matches `/backlog.*active/` for X and Z. | none
  - **BCU-7.1** | resolved | `tests/api/workflowItems.spec.ts` "BCU-7.1: …" checks with `holdsRowOf` that no object in the workflow read carries any of the five item ids. | none
  - **BCU-7.2** | resolved | "BCU-7.2: …" asserts each row's `depth` is a number before comparing it with the item read. | none
  - **BCU-8.3** | resolved | `tests/ui/board-status-lists.spec.ts` "BCU-8.3: …" asserts `itemRow(article(column(page, 'Todo'), 'Card'), stub.id)` is visible. | none
  - **DRAG-3.27** | resolved | `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.27: … at top / bottom / B1 / B2 …" asserts the zone's top is at or below B2's bottom. It's measured at Board layer, before the list becomes the hover target. | none
  - **DRAG-3.34** | resolved | "DRAG-3.34: …" now runs Backlog and Done origins × an ordinary column, a merged column and an expanded column. | The merged column expects the entry workphase (Doing) and the expanded column the sub-row's (Review). For a Done Card, the painted order A, C, Card is asserted before release, in every mode.
  - **DRAG-5.24, the in-place set-down** | open | No test was written. The QA Engineer proposes stamping the detach tests in `tests/ui/drag-5-stub-detach.spec.ts` (B17) with DRAG-5.24. | A test proposed for a case whose ID it doesn't carry needs a dissection, which this confirming pass can't give. The clause turns on X's own status being Backlog, so that pass should check the Stub in those tests holds it.

  The other gaps from my last pass weren't in this brief and stand as they were: STAT-4.1, the Done halves of DRAG-3.28 to 3.33, and the held-off clauses of BCU-1.11, STAT-6.3 and DRAG-5.19.

  ##### Regressions
  No regression. I checked each of the other changes as a before-and-after:
  - **`fetchItem` for `readItemState`:** the same GET /api/items/:id, activity included.
  - **`moveItem`, `updateItem` and `writeOk` for the hand-written 200 checks:** each still checks the status.
  - **`writeBy` and `KINDS` moved into `tests/helpers/itemStatusSetup.ts`:** `writeBy` sends the same writes as the local helper it replaced. `KINDS` is unchanged.
  - **`holdsRowOf` moved into `tests/helpers/itemStatusSetup.ts`:** the code is the same.
  - **`seedWorkflowWithColumns`, `setWorkphaseNotifies` and `reorderColumns`:** each makes the same requests and checks the status. In STAT-2.1 the column it adds over Todo touches no clause.
  - **`readBoardItems`:** it also returns the column and uncovered rows. The item list it builds is the same, so BCU-1.11, BCU-7.5 and STAT-3.8 are unaffected.
  - **`tests/api/itemReparenting.spec.ts` "ATT-5.11: …":** it now expects exactly `['invalid']`, `['backlog']` and `['done']` for X, Y and Z. That's stricter than the old `toContain` checks.
  - **STAT-3.4, STAT-3.8 and STAT-2.1:** each gains a Given or count assertion and keeps every other assertion.
  - **BCU-8.3:** the waits past each completedAt make the completion order certain, and the order is still asserted.
  - **`tests/ui/drag-stub-column-drops.spec.ts`:** only the titles changed. Each still starts with `DRAG-5.19, DRAG-5.24:`, and the test bodies are the same.

- **2026-12-01 — Code Reviewer, on the new and changed test code, and `/code-review` on the repair's helpers.** Tree `c897b176bbdc33ff2cc14c9e239db339ea4c30d9`. Summarized (neither is a Test Reviewer verdict).

  **Code Reviewer** (TC-5.17, DRAG-5.19's lock test, the DRAG-6.32 Playwright test, the `@smoke` tag, `CLOCK_SKEW_MS`, the B17 stamp and Given, STAT-6.3, STAT-9.6, the `dragBands` and `itemListOps` changes). **Fix:** (1) `itemStatusCompletion.spec.ts`: the `CLOCK_SKEW_MS` comment says "a few" milliseconds and the constant is 50, so a stamp taken a few tens of milliseconds before the write would pass. **Consider:** (2) the `itemListOps` DRAG-6.32 title omits the Done item it now draws, and its D check can't fail on order, since D is last in the input; (3) TC-5.17's attached child is Done, so the "own scope" half of the case isn't proved apart from the Done half; (4) a `placement.test.ts` comment says the release "names no parentId" where the request does; (5) the `@smoke` tag is a new smoke member, so the plan's "no new test is tagged `@smoke`" is stale; (6) STAT-9.6 partly repeats an assertion in the big migration test; (7) the B17 title's IDs are in an odd order. Checked and fine: DRAG-5.19's chain of samples, STAT-6.3's setup, the DRAG-3.35 stamps, the DRAG-6.32 Playwright test, TC-5.17's arithmetic.

  **`/code-review medium tests/helpers`:** four nits, no correctness bug. (1) `itemStatusSetup.ts`'s raw write helpers parse JSON unguarded, so a non-JSON refusal reports a parse error and hides the status; (2) `seed.ts::seedWorkflowWithColumns` repeats `addPhaseColumn`'s loop and re-reads the default board id per phase; (3) `placeOnBoard`'s comment says the answer holds each item once where it returns an array; (4) `readBoardItems` spreads lists off untyped JSON, so a renamed list fails with a TypeError that names no field.

- **2026-12-01 — Test Reviewer, pass 4a (dissect and confirm), on the new and stamped tests.** Tree `c897b176bbdc33ff2cc14c9e239db339ea4c30d9`; the last pass on these tests judged `15eed41ec2007c32feefaf4bd0e617783a497b20`. The verdicts, word for word:

  Test Reviewer: first pass (DISSECT) on the brief's seven items, plus a confirming pass on three changes. Tree c897b176bbdc33ff2cc14c9e239db339ea4c30d9. The last pass on these files judged tree 15eed41ec2007c32feefaf4bd0e617783a497b20.

  **Result:** every case dissected in this pass is proved whole. DRAG-5.19, DRAG-5.24, BCU-1.11 and STAT-6.3 are now whole once their tests are taken together with pass 2's. I also dissected DRAG-5.17 and DRAG-5.18: the brief doesn't name them, but the B17 tests carry them (workflow §4). Both are proved. The STAT-8.1 / STAT-8.4 correction is accepted. The TC-7.21 skip removes every clause pass 2 found proved, and that is the only regression. There are no case gaps, rule gaps or cost verdicts. The brief is in form: it gives no reasons for changes and argues no verdict.

  **Files** (short name = absolute path):
  - placement.test.ts, dragBands.test.ts, itemListOps.test.ts, dragRequest.test.ts = c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\<name>
  - drag-backlog-list.spec.ts, drag-5-stub-detach.spec.ts, drag-stub-column-drops.spec.ts, board-status-lists.spec.ts = c:\Users\natha\Dev\KanbanApp\tests\ui\<name>
  - itemStatusCompletion.spec.ts, itemReparenting.spec.ts, itemStatusActive.spec.ts = c:\Users\natha\Dev\KanbanApp\tests\api\<name>
  - items.positioning.test.ts, boards.test.ts, items.status.test.ts, workflows.test.ts = c:\Users\natha\Dev\KanbanApp\server\tests\routes\<name>
  - statusMigration.test.ts = c:\Users\natha\Dev\KanbanApp\server\tests\lib\statusMigration.test.ts

  A test is named by its title's ID prefix.

  ##### Verdicts

  - **TC-5.17, whole Then** | Proves the case | items.positioning.test.ts "TC-5.17: only the workflow's Free Backlog and Active items count toward the magnitude threshold".
    - **The Given is asserted before the When.** Five Free scope items: one Backlog and one Active with no workphase, and three Active in Todo. None is attached. The last is pinned at 1040. There are 950 Free Done rows, with no position, in the project, which with the child makes 951 Done rows. The child is Done and attached to A1.
    - **The When and Then.** The POST answers 201 with position 6. `reindexed` lists the five at 1–5 in order, then the new item at 6, so the reindex came first. The rows read afterwards agree. The child's position is unchanged, and no Free Done item holds a position.
    - **The test tells a correct count from a wrong one.** If the Done items counted (n = 955), the threshold would be 1055 and the item would take 1041. The values are the Then's own. The formula is wiki positioning §6's rule, not a tunable.
    - **Counts as it is.** It's a route test, so it counts without approval. No cost signal: the 950 rows go in with one insert.
  - **DRAG-5.19, the lock clause** | Proves the case | placement.test.ts "DRAG-5.19: a Stub that pops out to its Card's column, then to Board, and rests in another column's middle band for popInDelayMs is locked there, and its release is that column's reposition". This one test proves the clause whole.
    - **The Given is asserted.** C's covered set doesn't hold the workphase of A, P's column. The drag is a Stub of P that starts in P's Descendants layer.
    - **The When.** At `popDelayMs` the Stub reaches A. At `popDelayMs` again it pops to Board, hovering C's middle band from that moment. It's still unlocked at `popInDelayMs − 1` and locked in C at `popInDelayMs`. Every wait is read from `POP_TEST_TUNING`.
    - **The Then.** The locked placement is `{parentId: null, C's workphase, active, the named anchor}`. The request is exactly `{workphaseId: C, status: active, isAttached: false, anchorId, side}`, with no parentId. The same anchor at Board layer gives the middle band's request with no anchor, so the test tells the locked release from the band's.
    - **Counts without separate approval.** It falls in both approved internal categories: a clock's logic in the pop machine, and the placement and request rules.
    - **DRAG-5.19 is now whole.** This test proves the lock clause, and pass 2's eight tests in drag-stub-column-drops.spec.ts prove the rest. popSession.test.ts "DRAG-1.11: …" and dragRequest.test.ts "DRAG-5.1: …" each prove only one half of the lock clause, and DRAG-5.19 doesn't need them.
  - **DRAG-3.35, whole Then** | Proves the case.
    - **The dividers sit `h` in from each edge, and a release just above or below one resolves by the band on that side, mirrored at the bottom:** dragBands.test.ts "DRAG-3.5, DRAG-3.35, DRAG-3.15: switches exactly at the boundaries…". Content runs 100–300 and h is 40, so the boundaries are 140 and 260. 139 is top, 141 and 259 middle, 261 bottom.
    - **They move with h:** "DRAG-3.5, DRAG-3.35: moves with the shortCard height…". At h = 80 the boundaries are 180 and 220.
    - **Each dead zone is (h + gap) / 2, and each divider h in, at any count from two up:** "DRAG-3.5, DRAG-3.35: with two or more cards…". It gives 24 / 40 for metrics 40 / 8, and 46 / 80 for 80 / 12 with five cards.
    - **No tunable value moves them.** None of the three functions takes a tuning value. The `dragBands.ts` header documents the metrics as fixed facts of the shortCard and the list gap, never tuning.
    - **The Backlog and Done lists have no dividers, whatever their card count:** "DRAG-3.35: the Backlog and Done lists have no dividers, whatever their card count", for both lists at 0, 1, 2 and 5 cards. For the Backlog list at the surface:
      - drag-backlog-list.spec.ts "DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at top / bottom / B1 / B2 …" (2 cards);
      - "DRAG-3.33, DRAG-3.35: an empty Backlog list's one-zone height … at 0.03 / 0.5 / 0.97" (0 cards).
    - **Not asserted, by design:** "the top divider cuts through the first card is intended" states an intent, with no outcome to assert.
    - **Mapping:** Nathan approved the internal mapping.
  - **DRAG-6.32, whole Then** | Proves the case.
    - **X's preview and pending marker, between B1 and B2:**
      - itemListOps.test.ts "DRAG-6.32: a Backlog item previewed in the Backlog list is drawn where its kept position falls": `{backlog, existing}` draws B1, X, B3.
      - placement.test.ts "DRAG-6.32: Board layer — the Backlog list previews an incoming item at its kept position, and one with none last": an item with a position previews `existing` in every band.
      - The placement is the ghost, and after the release the pending marker (wiki board-drag-interaction §10).
    - **The response leaves X there:** drag-backlog-list.spec.ts "DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at top / bottom / B1 / B2 …" (4 tests). The Given is asserted: X Active in Todo at 2, and the list reads B1, B2. After the answer, X is Backlog at 2 and the list reads B1, X, B2.
    - **D's preview, after B2:** drag-backlog-list.spec.ts "DRAG-6.32: a Done Card released on the Backlog list previews last, after B2, and the answer leaves it there" asserts the painted order B1, B2, D before the release. In placement.test.ts, a Done-origin item with no workphase and no position previews `append` in every band. itemListOps.test.ts draws `{backlog, append}` last, alone and beside X's placement.
    - **D's pending marker:** the same internal placement and list draw. The surface can't see it, since `releaseMove` waits for the answer.
    - **The response leaves D there:** the write is exactly `{status: backlog}`, D is Backlog with no workphase and a position past B2's, B1 is still 1, and the list reads B1, B2, D.
    - **Counts without separate approval:** the internal tests are in the second approved category, the ordinal preview.
    - **Note:** X's preview is observed only internally. Asserting the painted order before the release in one X test, as D's test does, would add it at the surface. That's not a gap.
  - **DRAG-5.24, whole Then** | Proves the case.
    - **In place:** drag-5-stub-detach.spec.ts "DRAG-5.1, DRAG-5.17, DRAG-5.2, DRAG-5.18, DRAG-5.24, DRAG-5.10: B17 merged detach …" and "… B17 expanded detach …".
      - The Given is asserted: X is attached to P with its own status `backlog`. P is in Review, in the column covering In Progress and Review.
      - X pops to that column, or to Review's sub-row, and is released after Q. The request is exactly `{isAttached: false, status: active, workphaseId: Review, anchorId: Q, side: after}`.
      - Afterwards X is Free (`isAttached` 0), Active, in Review, with parent P.
    - **Backlog, Done, and C2's entry workphase:** pass 2's tests in drag-stub-column-drops.spec.ts, unchanged.
    - **Not a DRAG-5.24 clause:** the Then's last sentence, the Sheet toggle, is STAT-6.6's, proved in pass 2.
    - **The internal tests prove only the request and preview halves:** dragRequest.test.ts "DRAG-5.2, DRAG-5.24: …" and "DRAG-5.22, DRAG-5.24: …", and placement.test.ts "DRAG-5.24: a detaching Stub in the Backlog list previews the append…".
      - Each "ends" outcome is the surface tests'.
      - The placement test's `append` is wiki §10's Stub rule, not a DRAG-5.24 clause.
      - The "DRAG-5.2, DRAG-5.24" test gives the Stub workphase `w1`, which a Stub no longer holds. That's harmless to the request it checks.
  - **DRAG-5.17, whole Then** | Proves the case | both B17 tests.
    - **One pop, straight to the column.** NO_POP's pop-in never fires, so the column key, or Review's sub-row key in the expanded variant, is reached at `popDelayMs` only by a direct pop from P's Descendants layer.
    - **Free and bounded.** X is absent from P's section, a Card (article) in the column, with a short-card copy held inside it.
    - **The release.** The drop line is on Q, after. The request is exactly `{isAttached: false, status: active, workphaseId: Review (P's), anchorId: Q, side: after}`, with no parentId. Afterwards X has parent P and `isAttached` 0, sits past Q, and is still a Card.
  - **DRAG-5.18, whole Then** | Proves the case | the merged B17 test. In Progress is the entry workphase and P is in Review. The request names `active` and Review. X is Active in Review afterwards, not In Progress.
    - The old IDs on the same titles aren't judged here: DRAG-5.1 and 5.2 (Automated) and DRAG-5.10 (Open). The change adds a Given assertion and a status assertion only.
  - **STAT-9.6, whole Then** | Proves the case | statusMigration.test.ts "STAT-9.6: an entry recorded before items had a status reads as it was recorded".
    - **The Given is asserted before the upgrade.** The database stands at migration 0011, with a creation entry ("Created") and a move entry (`Moved from "Todo" to "Doing"`, with both workphases in its metadata), both of the legacy type `status_change`.
    - **After the upgrade to 0012:** both rows are equal to what was recorded: type, content, metadata, time and order. No row has the type `item_status_change`, which today's status changes carry (contract snapshot c:\Users\natha\Dev\KanbanApp\server\tests\contracts\__snapshots__\apiCompatibility.test.ts.snap). This settles pass 1's "can't tell" about the type.
    - **How I read "reads":** as the stored entry. The test reads the table, not the `activity` of GET /api/items/:id, and I can't see whether that read maps legacy types. If the Planner means a read through the API, a route test that inserts a `status_change` row directly, as TC-5.17's test inserts rows, and reads the item's activity would show it. Under the Then as written, that's not a gap.
    - **Mapping:** Nathan approved the internal mapping.
  - **STAT-1.2, whole Then** | Proves the case | boards.test.ts "STAT-1.2: a workphase held by a Backlog, Done or Attached item means nothing".
    - **The Given.** WF has Todo, Doing and Review, with a column over each; the fixture's board starts with none. A is Active in Todo. X Backlog, Y Done and Z attached to A are asserted.
    - **The When.** Each of the three is given Doing, then another workflow's workphase, then none.
    - **The Then, after each edit:**
      - the board's `backlog` is [X], `done` is [Y] and `attached` is [Z];
      - Todo's column is [A], and Doing's is empty;
      - `invalidItems` and `uncovered` are empty, and `needsAttention` is false;
      - the statuses in the workflow's list and in each item read are as before.
    - **Note:** "Z is a Stub inside A's Card" is read as Z in the board's `attached` list, with A in Todo. Z's parent is asserted in the Given, and no edit touches it.
    - **Note:** the edit isn't read back before each board read. A `getRow(id).workphaseId` check after `setItemWorkphase`, as STAT-6.3's and BCU-7.3's tests have, would assert the Given in place. The fixture's update can't silently miss, so this isn't a gap.
  - **BCU-1.11, "a Backlog or Done item is never in Unsorted, whatever workphase it holds"** | Proves the case | boards.test.ts "BCU-1.11: a board places each item by its status first, then how it is tracked, then its workphase".
    - **The clause.** B and D are given Review (uncovered), then Doing (covered), then another workflow's workphase, then none. After each, `invalidItems` is [U], no `uncovered` row holds an item, `backlog` is [B] and `done` is [D].
    - **The case is now whole.** This test proves the clause and the API half, and pass 2's board-status-lists.spec.ts "BCU-1.11: …" proves the drawn half.
    - **Note:** the same read-back note as STAT-1.2.
  - **STAT-6.3, the "V" clause** | Proves the case | items.status.test.ts "STAT-6.3: an item that is already Active keeps the workphase it holds when a write names active".
    - **The Given is asserted:** X Active in Review, U Active with none, and V Active in another workflow's workphase, set by a direct edit.
    - **The Then.** `status: active` alone, by a move and then an edit, answers 200 for each item, and each keeps its workphase in the answer and in the row.
    - **This route test proves the whole case on its own.** The Then's X is in Doing and this X is in Review, but both are past the first workphase. itemStatusActive.spec.ts "STAT-6.3: …" has X in Doing (pass 2).
  - **BCU-7.3, whole Then** | Proves the case | workflows.test.ts "BCU-7.3: an item filed in a workflow's workphases from a project on another workflow isn't in its list".
    - **The Given is asserted.** f is in R, on WF2, and is given WF's Todo by a direct edit; it's asserted Active, in Todo, in project R.
    - **The Then.** WF's list is exactly [the item in P], and WF2's is exactly [f].
    - **Its setup is the part the case turns on.**

  ##### Corrections after a red run
  - **STAT-8.1 and STAT-8.4: accepted.** itemStatusCompletion.spec.ts "STAT-8.1: a write that makes an item Done sets its completedAt" and "STAT-8.4: an Attached item's completedAt follows its own status": the window bracketing each stamp is widened by `CLOCK_SKEW_MS` (50) on each side.
    - **The Then supports the new form.** It says "set to the time of that write" and names no precision. That time is read from the server's clock, and the test brackets it with its own, so some skew allowance is inherent.
    - **No clause turns on the window being narrower.**
      - In STAT-8.1, none of the four items holds a stamp before its write: X and W are Active, Z is Backlog, and the create is new.
      - In STAT-8.4, the attached create is a new item, and nothing it could copy holds a stamp: P is Active, and C's was cleared.
    - Every other clause of both tests is unchanged.

  ##### Confirmed changes
  - **TC-7.21, itemReparenting.spec.ts "TC-7.21: …", now `test.skip`:** none of TC-7.21 stays proved.
    - No running test carries TC-7.21, so all four clauses are unproved: X at 7 with `workflow`, Y at 8, X back to null with `none`, and the anchor's placement. TC-7.21 stays `Open`.
    - The skip follows the catalog's README: the ID stays on the title, and the `// Skipped:` comment names the red clause.
    - **An option, for Nathan:** the first, second and fourth clauses pass. A test of those three alone, not skipped, would keep them proved, leaving only the third waiting for Story 5.
  - **drag-backlog-list.spec.ts "DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at bottom …": only the `@smoke` tag changed.** Every clause passes 2 and 3 found proved is still asserted:
    - the Given;
    - no dividers;
    - the one zone at or below B2's bottom, measured at Board layer;
    - exactly `{status: backlog}` for each aim;
    - Backlog with no workphase at position 2.

  ##### Regressions
  - **TC-7.21:** every clause pass 2 found proved, through the skip above. It follows Nathan's ruling.
  - **No other regression.** I checked each of these as a before-and-after:
    - placement.test.ts "DRAG-6.32: …" builds its `append` case from a Done origin, closer to the Then's D, and still asserts `append`.
    - The untagged single-band test in dragBands.test.ts, which covered Done with two cards, is replaced by a test that covers both lists at four counts.
    - The itemListOps.test.ts changes only add assertions.
    - items.status.test.ts "STAT-6.3: …" still asserts X kept by a move and by an edit (pass 1's proof), and adds U and V.
    - The B17 tests only add assertions.

  ##### Held-off cases
  - **STAT-2.2, STAT-10.1 and STAT-10.3:** not built, and no internal test covers them. A route test can pin each once it's built. items.status.test.ts "STAT-10.1, STAT-10.3: …" still carries both IDs; pass 1 found it proves none of STAT-10.3's Then and part of STAT-10.1's.
  - **No longer held off:** DRAG-6.32's Playwright half and DRAG-5.19's lock clause, both above.

  ##### Proposed mappings
  - **None needs approval.**
    - The internal tests above for DRAG-5.19 and DRAG-6.32 are in approved categories, and each covers a part the surface tests miss.
    - Nathan already approved the internal mappings for DRAG-3.35 (dragBands.test.ts) and STAT-9.6 (statusMigration.test.ts).
  - **DRAG-5.24: don't map its internal tests.** The surface tests cover the whole case (the catalog's README: "No internal test is mapped beside a surface test that covers the whole case"). Proposed, for Nathan:
    - leave dragRequest.test.ts "DRAG-5.2, DRAG-5.24: …" and "DRAG-5.22, DRAG-5.24: …", and placement.test.ts "DRAG-5.24: …", off DRAG-5.24's Automation line;
    - drop DRAG-5.24 from their titles.

  ##### Cost verdicts
  None. The new Playwright test, drag-backlog-list.spec.ts "DRAG-6.32: …", is one drag with a 150 ms pop-out. The route tests are fast.

  ##### Deferred
  None.

  ##### Not in this brief
  These changes in the files changed since the last pass add case IDs or new tests, and no pass has judged them. I can't tell from the patch which ones predate tree 15eed41. Each needs a pass briefed on it:
  - drag-5-stub-detach.spec.ts: DRAG-5.21 on "… B16 native Stub …", DRAG-5.23 on "… B25 …", DRAG-5.22 on "… B24 …".
  - boards.test.ts: "BCU-5.3, BCU-5.9: …" and "BCU-5.4, BCU-5.10: …", whose assertions changed too.
  - items.crossProject.test.ts: "ATT-5.18: …", plus the untagged "a reindex that a detached descendant's place triggers is disclosed in the write's response".
  - workflows.test.ts: "TREE-10.5, TREE-10.14: …" and "TREE-10.6, TREE-10.15: …", whose assertions changed too.
  - items.positioning.test.ts: "TC-2.17, TC-2.42: …", and TC-2.37 on two "TC-2.8" tests.

- **2026-12-01 — Test Reviewer, pass 4b (dissect), on the Coder's server route tests (ATT, TC, TREE, BCU) and ATT-5.18.** Tree `c897b176bbdc33ff2cc14c9e239db339ea4c30d9`. The verdicts, with the addendum for the brief's addition, word for word:

  Test Reviewer: first pass (DISSECT) on tree c897b176bbdc33ff2cc14c9e239db339ea4c30d9, the Coder's server route tests for the ATT, TC, TREE and BCU cases

  **Result:** 31 cases in the brief are proved whole, and 4 more need only small additions. 45 old cases are "Case gap (planned)", meaning their Then states a rule the wiki no longer has. I judged the test against each one's replacing case instead: 16 of those replacements are proved whole and the rest are partial. There are three real test gaps on cases that are still live: ATT-7.1, ATT-9.10 (a clause was deleted) and TC-2.37 (a request now names the workphase the item already holds). BCU-3.4 has lost coverage. I raised no rule gaps. There are two small case gaps, listed at the end. The only cost verdict is a Keep.

  The brief is in form. It gives no reason for any change and argues no verdict.

  **Files** (all paths from the repo root c:\Users\natha\Dev\KanbanApp; route tests are in `server/tests/routes/`):
  - boards.test.ts, columns.test.ts, workphases.test.ts, workflows.test.ts, items.test.ts, items.attached.test.ts, items.hierarchy.test.ts, items.crossProject.test.ts, items.positioning.test.ts, items.workphase.test.ts
  - `server/tests/lib/itemPositionScope.test.ts` (an internal test)
  - Helpers: `server/tests/fixtures.ts` and `server/tests/itemHierarchyFixtures.ts`
  - A test is named by its title's ID prefix. An untagged test is named by its full title.

  **How I read four things, for every verdict:**
  - **I read the files as they stand.** They include the uncommitted changes, so several titles already carry the replacing case's ID beside the old one.
  - **An old case can need a terminal workphase, or state the cascade or an Attached item's inherited workphase.** The wiki now says a workphase has no Done setting and an Attached item holds no workphase (wiki item-status §2.1, §4.4; item-attachment §2, §2a). So no test can prove such a case as written. I mark it **Case gap (planned)**: the plan's Scope already deletes it at close and names its replacement. I then judge the test against the replacement under the same entry. No new work is asked of the Planner for these.
  - **Where an old case's words still hold under the wiki, I judge it as written.** For example, "a done item" means a Done status, and every workphase now counts as non-terminal.
  - **The helpers observe through the app.** `cardWithTwoStubs` now creates its Stubs Active. It asserts their positions through the create answer but not their status. Every test that relies on that status would fail at a later assertion if a Stub weren't Active, so no test can pass from the wrong state. In `fixtures.ts`, `itemIdsOn` reads the board's own `backlog`, `done` and `attached` lists. `setupWorkflow` now builds Todo, In Progress and Review, and I read In Progress as the cases' `Doing`.

  ##### Verdicts

  `ID | verdict | clause | test, mapping or note`

  **server/tests/lib/itemPositionScope.test.ts**
  - **TC-7.18** | Case gap (planned, TC-7.23) | The Then says `positionScope` is `"none"`; the test asserts `"workflow"`. | "TC-7.18: classifies a Free Backlog or Active item as workflow, whatever workphase it holds or lacks". Don't map this internal test to TC-7.23. It proves nothing the route test doesn't, and since `classifyPositionScope` no longer takes a workphase, it can't show that a stored foreign workphase is ignored. Drop its TC-7.18 pointer when TC-7.18 is deleted.

  **boards.test.ts**
  - **BCU-1.1** | Proves the case | Three single-workphase columns in the workflow's order, on the board made with the workflow and on one made by `POST /api/boards`. | "BCU-1.1: …" asserts the three workphases before anything else, then each board's columns. The expected 3 is the Then's.
  - **BCU-1.3** | Proves the case | B2 reads 404, its columns are gone, B1 is unchanged. | "BCU-1.3: …". The Given has two columns and the test builds three (from `flow`). The extra column changes nothing the Then states, so it isn't a gap.
  - **TC-2.16** | Case gap (planned, TC-2.41) | The Then says `positionScope` is `"none"` for a Free item with no workphase; the test asserts `"workflow"`. | "TC-2.16: surfaces items whose workphase was deleted as invalidItems (Unknown status)". This test proves nothing of TC-2.41, which is about an item with no project or no workflow. Its `positionScope` assertion matches one row of TC-2.39, the Active item with no workphase. The item's `status: active` isn't asserted.
  - **BCU-5.2** | Proves the case | `invalidItems` is exactly X and Y; Z is on the board; Q1 is not on the board. | "BCU-5.2: …". X is made Active with no workphase, a detail the case leaves open and the wiki now needs. Toward BCU-5.8 (not stamped) it is partial: the Backlog item is in the Backlog list and not in Unsorted, but no Done D1 is built.
  - **BCU-5.3** | Case gap (planned, BCU-5.9) | The Then's third clause says an item created with no workphase makes `needsAttention` true; the test asserts false for such a create. | "BCU-5.3, BCU-5.9: …". The test follows BCU-5.9, which is another reviewer's.
  - **BCU-5.4** | Case gap (planned, BCU-5.10) | The Then says X is listed in `invalidItems` and `needsAttention` is true; the test asserts the reverse. | "BCU-5.4, BCU-5.10: …". BCU-5.10 is another reviewer's.

  **columns.test.ts**
  - **BCU-3.2** | Case gap (planned, BCU-3.7) | The Then says both writes are refused; the test accepts them. | "BCU-3.2: a column write may make a column cover any contiguous run of workphases". **Toward BCU-3.7 it is partial:**
    - **The edit changes nothing.** It sets A's end to `w[1]`, which is already A's end. No edit carries a range across into the other workphases, as the Then's "A edited to run from Todo to Done" does.
    - **No workphase is named `Done`.** The Given names one, and the test's workphases are W1–W3, D1 and D2.
  - **BCU-3.3** | Case gap (planned: retired with no replacement) | The Given needs terminal workphases, and no write can make one. | "BCU-3.3: …" now only shows two ordinary ranges accepted. Retire the test or drop its ID at close, as the handoff says.

  **workphases.test.ts**
  - **BCU-4.7** | Case gap (planned, BCU-4.8) | The Given needs a terminal D1. | "BCU-4.7, BCU-4.8: …" proves BCU-4.8 whole: both reorders are accepted, A and C both cover W3 and W2, and A covers W1, Done and W2. The test doesn't start again from the setup, but a reorder sets the whole order, so it reaches the same state.
  - **Deleted tests:**
    - **BCU-3.4 has lost coverage.** It is Automated and its only test is gone. Its rule is gone from the wiki (boards-columns-unsorted §6 "No rule depends on a workphase being done", §8 "never checked against columns for a done setting"). It is to be deleted at close, not reopened.
    - **TC-6.11 (Open) and TC-6.13 (Pending PO) lose nothing.** The backfill tests carried no ID.

  **workflows.test.ts**
  - **TREE-10.5** | Case gap (planned, TREE-10.14) | "Its terminal flag among them" contradicts wiki item-status §2.1. | "TREE-10.5, TREE-10.14: …" proves TREE-10.14 whole: names in T's order, settings compared with the template as the app reads it, and no `isTerminal` on any answer. Note: "none carries a Done setting" can't fail whatever the copy stores, because no answer carries the field. That is all a surface test can see, so it isn't a gap.
  - **TREE-10.6** | Case gap (planned, TREE-10.15) | The terminal-flag clause, as for TREE-10.5. | "TREE-10.6, TREE-10.15: …" proves TREE-10.15 whole: names and order, notification settings, no Done setting, W1 unchanged, and a rename of W2's workphase leaves W1's name alone.
  - **TREE-10.10** | Proves the case | Null names none on each field. A template with a null source, and a source with a null template, each copy that one. | Four "TREE-10.10: …" tests. Note: "creates from the template when sourceWorkflowId is null" pins today's template names. Comparing with `flow.workphases` read from the app, as the TREE-10.5 test does, would follow the template. Not a gap.
  - **TREE-10.11** | Proves the case | Refused with nothing created; then `T` alone is accepted; both naming rows that don't exist are refused too. | Both "TREE-10.11: …" tests. Same note on the pinned names.
  - **TREE-10.13** | Proves the case | Every clause, owned and ownerless. Z is now created Active, which "holding W2" means under wiki item-status §2.1. Z's status isn't asserted before the delete, but a Backlog Z would fail the `invalidItems` check, so the test can't pass from the wrong state. | The `it.each` "TREE-10.13: deletes an %s workflow …".

  **items.test.ts**
  - **ATT-10.1** | Case gap (planned, ATT-10.10) | "Refused with neither" is reversed. | "ATT-10.1, ATT-10.10: …" proves ATT-10.10 whole. I read "follow STAT-4.9" as a pointer, not a clause.
  - **ATT-10.2** | Case gap (planned, ATT-10.11) | "In W1" for the Attached child is reversed. | "ATT-10.2: …" is partial toward ATT-10.11. It doesn't assert the Attached child's own `status: backlog` or the detached child's `status: active` ("Active in W2").
  - **ATT-10.3** | Case gap (planned, STAT-4.1) | `positionScope` "none", Unsorted, and a child naming W1 being "in W1" are all reversed. | Pass 1's mapping of this test to STAT-4.1 stands.

  **items.attached.test.ts**
  - **ATT-1.3** | Case gap (planned, ATT-1.19) | The Then says C1 and C2 take the new workphase; the test asserts their rows are unchanged with no workphase. | "ATT-1.3: …" and "ATT-1.3, ATT-1.6, ATT-1.22: …". **Toward ATT-1.19 they are partial:**
    - The attached chain has only one parent move. The move back to W1 isn't made for it.
    - D, a detached child of the Attached C1 in W1, isn't built.
  - **TC-2.25** | Case gap (planned, TC-2.43) | "X.workphaseId follows P" is reversed. | "TC-2.25: …" asserts only the position. **Toward TC-2.43 it is partial:** P isn't set to backlog or to done, and "X's row is otherwise as it was" isn't asserted.
  - **ATT-1.4** | Case gap (planned, ATT-1.20) | Its When is a terminal-workphase cascade. | "ATT-1.4, ATT-1.5, TC-6.5, TC-6.15, TC-6.6, TC-6.16: …" is partial toward ATT-1.20: P isn't set back to `active`.
  - **ATT-1.5** | Case gap (planned, ATT-1.21) | The cascaded workphase. | "ATT-1.5, ATT-1.21: …" proves ATT-1.21 whole: the Given is asserted, the row (modification timestamp included) is unchanged, and the Stub reads `active`/`done`, then `active`/`active`.
  - **ATT-1.6** | Proves the workphase-move clause; Case gap (planned, ATT-1.22) for the terminal half | "Including a terminal one and back" needs a terminal workphase. | "ATT-1.3, ATT-1.6, ATT-1.22: …" proves ATT-1.22 whole. After a move, Done and then Active again, the Active and the Done detached children each keep their status, effective status, workphase, position and completion time. The Active child's Given isn't asserted.
  - **TC-6.5** | Case gap (planned, TC-6.15) | Its When is a terminal cascade. | The ATT-1.4 test proves TC-6.15 whole: position p, and completion time null.
  - **TC-6.6** | Case gap (planned, TC-6.16) | Same. | The same test proves TC-6.16 whole: the scope stays `attached-siblings`.
  - **ATT-7.7** | Case gap (planned, ATT-7.13), judged across both files | "W1 terminal: completion set and position null" is reversed. | Two "ATT-7.7: …" tests here, plus items.hierarchy.test.ts "ATT-1.8, ATT-7.7: …" and "ATT-7.7: reparent to root from under a done parent …". **Toward ATT-7.13 they are partial:**
    - No test covers X with own status `done`, which should end Done, with no workphase, its completion time and no position.
    - The PUT test of an Active child doesn't assert `parentId` null or a fresh workflow position.
    - The move test doesn't assert `status: active`.

  **items.hierarchy.test.ts**
  - **TC-7.10** | Proves the case | Every clause: the attach naming Q's Stub; F naming T1; an anchor in another workflow; the item's own id. | Carried by items.hierarchy.test.ts "ATT-3.7, TC-7.10: …" and "TC-7.10: rejects the item as its own anchor …", and items.positioning.test.ts's two TC-7.10 tests. The changed test, "TC-7.10: rejects an anchor for a Free item that ends in no order, and accepts one for an item with no workphase", asserts none of TC-7.10's Then. Move its ID (see Proposed mappings).
  - **ATT-2.1** | Proves the case | B's row is unchanged at move and at PUT (its timestamp is pinned so any write shows), and A's parent, flag, workphase and scope are written. | "ATT-2.1: …". A's `workphaseId: null` follows the wiki. The case's "as ATT-1.7 sets it" still points at the old ATT-1.7 (case gap 1 below).
  - **ATT-1.7** | Case gap (planned, ATT-1.23) | "Its effective workphase becomes its parent's" is reversed. | "ATT-1.7, ATT-3.6, TC-7.11: …" (the attach) and "ATT-1.2, ATT-1.7, …: …" (the detach) are partial toward ATT-1.23. Neither asserts that the item keeps its own status, in either direction. The render clauses are the UI's.
  - **ATT-3.6** | Case gap (planned, ATT-3.12), judged across both files | "Inherited" W2 and "cascaded" X1. | "ATT-1.7, ATT-3.6, TC-7.11: …" and items.crossProject.test.ts "ATT-2.2, ATT-3.6, …: …" (the project lands in the same commit). **Toward ATT-3.12 they are partial:**
    - X's own status `active` isn't asserted, before or after.
    - Only X1's workphase is checked, where the Then says "X1's row is as it was".
  - **TC-7.11** | Proves the case | Accepted, and 1.5 from P's children, not 50.0. | "ATT-1.7, ATT-3.6, TC-7.11: …" and "TC-7.11: validates the anchor …".
  - **ATT-7.5** | Case gap (planned, ATT-7.11) | "Its workphase inherited from Q" is reversed. | "ATT-7.5: moving a Stub into another Card …" and "ATT-3.1, ATT-3.5, ATT-3.9, ATT-7.5: …" are partial toward ATT-7.11: the item's "own status as it was" isn't asserted.
  - **ATT-1.2** | Proves the route-test clauses | A detached child is in the workflow scope and holds its own workphase. | "ATT-1.2, ATT-1.7, ATT-7.1, ATT-7.2, ATT-9.4, TC-2.14, TC-7.13: …". The Card render is tests/ui/attached-children.spec.ts's, outside this brief. The Then's unconditional `"workflow"` is wrong for a Done child (case gap, planned, ATT-1.18). Toward ATT-1.18 the test is partial: "effectiveStatus equals status" isn't asserted.
  - **ATT-7.1** | **Test gap** | "Whichever write makes the change": no PUT detach is asserted. | The one carrier, "ATT-1.2, ATT-1.7, ATT-7.1, …: …", detaches by move. The gap was already there before this change. items.hierarchy.test.ts "ATT-8.1: each parent or attachment change …" makes a PUT detach but asserts only the log entry. Asserting the flag and the parent there, and stamping ATT-7.1, closes it.
  - **ATT-7.2** | Proves the case | Workflow scope, placed against the anchor (here) or appended (the unchanged items.positioning.test.ts "ATT-7.2, TC-2.19: …"). | Both children are Active or Backlog. The unconditional `"workflow"` is wrong for a Done item (planned, ATT-7.9). Toward ATT-7.9 they are partial: the Done and no-workflow variants aren't asserted.
  - **ATT-9.4** | Case gap (planned, ATT-9.17) | See items.workphase.test.ts below. This carrier files the Active S2 in P's Todo, as ATT-9.17 has it. | —
  - **TC-2.14** | Proves the case | A detached child here, and a top-level item in items.positioning.test.ts "ATT-1.1, TC-2.14: …", both read `"workflow"`. | —
  - **TC-7.13** | Proves the case | Free, still names P, at 10.5 and not 2.0. | "ATT-1.2, …, TC-7.13: …".
  - **ATT-7.6** | Case gap (planned, ATT-7.12) | "Its workphase inherited from P again" is reversed. | "ATT-7.6, ATT-8.1: …" and "ATT-7.6, ATT-8.2, TC-2.23: …" are partial toward ATT-7.12. The Given is asserted, and so are the cleared workphase, the scope, the last place and the log entry, plus the redundant re-attach. Not asserted: "its own status as it was".
  - **ATT-8.1** | Proves the case | One entry per change at both entry points, and none on the parents. | The unchanged "ATT-8.1: each parent or attachment change …" holds every clause, and the changed "ATT-7.6, ATT-8.1: …" agrees with it.
  - **ATT-3.9** | Case gap (planned, ATT-3.14) | Y "inherits B's workphase" is reversed. | "ATT-3.9: …" is partial toward ATT-3.14: neither X nor Y is shown to keep its own status. Workphase, scope, place and all four flag combinations are asserted.
  - **ATT-1.8** | Proves the case | Both refusals leave both rows unchanged, by move and by PUT; a parentId null that leaves out the flag is accepted with the flag clear. | "ATT-1.8: a move or an edit …" and "ATT-1.8, ATT-7.7: …".
  - **ATT-6.1** | Case gap (planned, ATT-6.4) | `W_done` inherited. | "ATT-6.1, ATT-6.4, ATT-6.2, ATT-6.5, TC-2.20, TC-7.15, TC-7.22: …" proves ATT-6.4 whole, with an anchor (1.5) and without (3.0). X's Given (Active, no completion time) isn't asserted.
  - **ATT-6.2** | Case gap (planned, ATT-6.5) | `W_done` inherited. | The same test proves ATT-6.5, reading the move's answer as the read: own status `active`, effective status `done`, no completion time, no workphase.
  - **TC-2.20** | Proves the case | Placed at 3 after a last of 2.0 (here, under a Done parent), at 1.0 with no children ("TC-2.20: attaching into an empty Stub list …"), and 5.0 not kept (items.positioning.test.ts "TC-2.20: …"). | —
  - **TC-7.15** | Case gap (planned, TC-7.22) | P "in a terminal workphase". | The ATT-6.1 test proves TC-7.22 whole: P is asserted Done with no position, and the attach after S1 lands at 1.5.
  - **ATT-6.3** | Case gap (planned, ATT-6.6) | The cascaded `W_open` is reversed. | "ATT-6.3, ATT-6.6: …" proves ATT-6.6 whole: the Given is asserted, P is set `active`, the row is unchanged and the effective status reads `active`.
  - **ATT-7.4** | Case gap (planned, ATT-7.10), judged across both files | Both of its Whens need a terminal workphase. | items.hierarchy.test.ts "ATT-7.4: a detached child made Done …" and items.positioning.test.ts "ATT-7.4, TC-6.3: …". **Neither proves ATT-7.10:**
    - The hierarchy test's detached X is Backlog with no workphase, where the Given has it "Free Active in a workphase".
    - Nothing covers P Done with X's own status `active`, detached in place.
  - **ATT-1.12** | Case gap (planned, STAT-8.5) | Clearing the completion time and taking P's workphase are both reversed. | Pass 1's verdict on this test stands. Its first half reads the completion time after the move.
  - **TC-2.8** | Case gap (planned, TC-2.37), judged across both files | D "in a terminal workphase". | See TC-2.37 under the replacing IDs below.
  - **ATT-4.7** | Proves the case | Every member reads; the root is in a column and the rest are in the board's attached list; nothing is flagged or repaired. A sibling reorder, a title edit and the root's workphase move are each accepted. | "ATT-4.7: …". The new expected value, the attached list, is how the board lists Stubs (wiki boards-columns-unsorted §3).
  - **ATT-8.4** | Case gap (planned, ATT-8.5) | "Inherits W2". | "ATT-8.4: …" is partial toward ATT-8.5. Asserted, at PUT and at move: one hierarchy entry, `Moved from "Todo" to no workphase`, and no status entry. Not covered: "the write also names `status: done`", which should add a status entry naming active and done.

  **items.crossProject.test.ts**
  - **ATT-2.2** | Proves the case | B's project cascades onto A's subtree (here), with the subtree and depth-cap checks in items.hierarchy.test.ts's two ATT-2.2 tests. | —
  - **ATT-3.6** | See items.hierarchy.test.ts. | —
  - **ATT-5.1** | Case gap (planned, ATT-5.13) | "X.workphaseId = B.workphaseId" is reversed. | "ATT-2.2, ATT-3.6, ATT-5.1, ATT-5.2, TC-7.14: …" is partial toward ATT-5.13: "its own status is still `active`" isn't asserted. The unchanged "ATT-5.1: PUT accepts reparenting …" doesn't reach the When: it attaches nothing, and neither project uses a workflow. Don't restamp it ATT-5.13.
  - **ATT-5.2** | Case gap (planned, ATT-5.14) | "X1 takes B's workphase" is reversed. | The same test is partial toward ATT-5.14:
    - Its X2a is attached to X2, where ATT-5.14's X2a is Free and Active in w1.
    - No status is asserted for X2 or X2a.
  - **TC-7.14** | Proves the case | 1.5 among Q's children, and a Free reparent with no anchor keeps 5.0 in P2. | The cascade test and "TC-7.14: a Free item reparented …".
  - **ATT-5.10** | Case gap (planned, ATT-5.15) | "In w2" is reversed. | "ATT-5.10: …" is partial toward ATT-5.15: "their statuses are as they were" isn't asserted.
  - **TC-7.18** | Case gap (planned, TC-7.23) | `"none"` is reversed. | "TC-7.18, TC-7.20: …" proves TC-7.23's `positionScope` clause, on the board and by GET. **Partial toward TC-7.23:**
    - No placement names X as its anchor.
    - No reindex of WF2's order is shown to renumber X.
    - X's status isn't asserted.
  - **TC-7.20** | Proves the case | Accepted, X still holds w1, and WF2's board lists X in Unsorted. | Same test.
  - **ATT-5.18** | Partial (test gaps) | The Given is built as the case has it; the moved project's workphase is named Todo, not Doing. Proved: accepted; every item is in V; C1 and G1 are Active with no workphase and listed in `invalidItems` with X; C2 and G2 sit after 6.0, with B and Q kept; C3 is Done with its completion time, no workphase and no position; S's parent, flag, workphase and position; one workphase entry each on C1 and G1, and none on C2, G2, C3 or S. | "ATT-5.18: the moving item's detached descendants arrive as the item does". **Gaps:**
    - (a) C2 and G2 "still Backlog": not asserted.
    - (b) C3's `positionScope` `"none"`: not asserted.
    - (c) S keeps its status and its `positionScope` `"attached-siblings"`: not asserted.
    - (d) "gain no workphase **or status** entry" for C2, G2, C3 and S, and "one entry" on C1 and G1: no status entry is checked.
    - (e) The Given isn't asserted before the When: X Active with no workphase, and C1 and G1 holding the workphase after the database edit.

  **items.positioning.test.ts**
  - **TC-6.9** | Proves the case | A Done item with no position, the true last at 6.0, a move to a workphase with no anchor gives 7. | "TC-6.9: …". TC-6.17 isn't proved by this test: its When names a status, not a workphase.
  - **TC-2.18** | **Test gap (minor)** | `position` is a number or null: proved, by "TC-2.7, TC-2.18, TC-3.4: …" and "TC-2.18, TC-6.1, TC-6.3: …". "`positionScope` sits beside it": no test carrying TC-2.18 asserts the field is there. | This gap was already there before this change; one `toHaveProperty('positionScope')` closes it.
  - **TC-6.1** | Case gap (planned, STAT-8.1) | Its When is entering a terminal workphase. | Pass 1's mapping of both TC-6.1 tests to STAT-8.1 stands.
  - **TC-6.3** | Case gap (planned, TC-6.14) | Same. | "TC-2.18, TC-6.1, TC-6.3: …", "TC-6.1, TC-6.3: …" and "ATT-7.4, TC-6.3: …" are partial toward TC-6.14. They cover all three ways in (created, made Done, detached while Done), but none asserts `positionScope` `"none"`.
  - **ATT-7.4** | See items.hierarchy.test.ts. | —
  - **TC-6.2** | Proves the case | A Done item moved to a workphase has a null completion time. | "TC-6.2, TC-6.9: …". Pass 1's mapping to STAT-8.2 stands.
  - **TC-2.15** | Case gap (planned, TC-2.40) | "In a terminal workphase". | "TC-2.15: …" is partial toward TC-2.40: the Then's `position` null isn't asserted.
  - **TC-5.5** | Proves the case | The Done item's whole row is unchanged through a reindex, and it isn't in the disclosed pairs. | "TC-5.5: …". The Given is asserted.
  - **TC-2.8** (both) | Case gap (planned, TC-2.37) | See TC-2.37 below. | —
  - **TC-2.12** | Proves the case | Reindexed to 1–4, then 1.5 between the same neighbors, and the write is accepted. | "TC-2.12, TC-5.1, TC-5.4, TC-5.9, TC-5.13, TC-5.14: …". The setup change only swapped a workphase the test doesn't use.
  - **TC-5.1** | Proves the case | 1, 2, 3, 4 in the order the items held before. | Same test.

  **items.workphase.test.ts**
  - **ATT-9.1** | Case gap (planned, ATT-9.14) | "W2 is accepted and X is in W2" is reversed. | "ATT-9.1, ATT-9.14: a write that leaves an item Attached …" proves ATT-9.14 whole:
    - W3 and W2 are refused with the row unchanged; null and no workphase are accepted with none.
    - F naming W2 or W1 is refused and unchanged; F naming null or nothing is attached with no workphase and still `active`.
    - A detach naming W3 leaves X Free and Active in W3.
    - Each of these at move and at PUT.
  - **ATT-9.2** | Case gap (planned, ATT-9.15) | "Or name the parent's" is reversed. | "ATT-9.2, ATT-9.15: …" proves ATT-9.15 whole.
  - **ATT-9.4** (two tests) | Case gap (planned, ATT-9.17) | "A follows it" is reversed. | "ATT-9.4, ATT-9.17: a detach that names no workphase …" and "ATT-9.4, ATT-9.17: a detach files an item by its own status …" together prove ATT-9.17 whole: Active in W2 not W1, still W2 after the drift edit, nothing written to A, X stays in W2, and a Backlog item stays Backlog with no workphase. The Backlog clause is shown for a Stub attached directly to D rather than X under A. Its facts are the same: own status Backlog, nearest Free ancestor D in W2.
  - **ATT-9.5** | Proves the case, for an Active X | Top-level, Free, in W2, and still W2 after the drift edit, at move and at PUT. | "ATT-9.5, ATT-9.18: …" also proves ATT-9.18 whole.
  - **ATT-9.6** | Case gap (planned, STAT-4.8) | "Takes the one its parent is shown in" is reversed. | Pass 1's verdict stands: toward STAT-4.8 it is missing a row under A with `active`.
  - **ATT-9.7** | Case gap (planned, ATT-9.19) | Its refusal is reversed. | "ATT-9.7: no detach is refused …" is partial toward ATT-9.19. **Gaps:**
    - D is only made Active with no workphase. The case's main Given, D Backlog, isn't built, and neither is D Done.
    - "The detach names W3" and "names `workphaseId: null`" with D showing none were deleted. The case still states both.
  - **ATT-9.10** | **Test gap (a clause was deleted)** | "X's own workphase changed to W1 by a direct database edit, then X is still left in W2": that check was deleted. Both ATT-9.10 and ATT-9.20 state it. | "ATT-9.10: …". Its "D has no workphase: refused" clause is reversed (Case gap, planned, ATT-9.20). **Toward ATT-9.20 it is partial:**
    - The drift-edit clause is missing.
    - "Free and Active": no status is asserted for either write.
  - **ATT-9.11** | Proves the case | A detach naming null leaves X Free with no workphase, and a detached create under A naming null has none. | "ATT-9.11: …". **Toward ATT-9.21 it is partial:**
    - No board read shows X in `invalidItems`.
    - Y's create names no `status: active`.
  - **ATT-9.22** | Partial (test gaps) | Proved: a create in P0 and a create with no project, each naming w1, refused with the message and nothing created; an edit and a move of F and of N naming w1, refused with nothing written. | "ATT-9.22: …". **Gaps:**
    - A create of a detached child of F naming w1.
    - The same writes with a reparent.
    - "Each of those writes naming null, or no workphase, is accepted": only one move naming null is sent.
    - See case gap 2 on P0c.

  **Replacing cases whose IDs the tree's titles already carry.** The stamps came in with the uncommitted changes, and the brief doesn't list them. I judge them because a dissection takes in every case a test carries; read them as evidence if they are another reviewer's.
  - **Proved whole:**
    - TC-6.15 and TC-6.16 (the ATT-1.4 test).
    - ATT-1.21; ATT-1.22.
    - ATT-6.4, ATT-6.5 and TC-7.22 (the ATT-6.1 test); ATT-6.6.
    - ATT-9.14; ATT-9.15; ATT-9.17; ATT-9.18.
    - TREE-10.14; TREE-10.15.
    - BCU-4.8.
    - ATT-10.10.
    - TC-2.42: items.positioning.test.ts "TC-2.17, TC-2.42: …" asserts the flag and `"workflow"` on a direct-edit Active item.
  - **TC-2.37** | **Test gap** | "No status change, no workphase change": in neither Done-anchor refusal can that clause fail. | **The two Done-anchor refusals:**
    - items.hierarchy.test.ts "TC-2.8, TC-2.37: a done Free item cannot be an anchor …" now names Todo, the workphase X already holds, where it named another.
    - items.positioning.test.ts "TC-2.8, TC-2.37: move rejects anchoring to a done item …" names neither a status nor a workphase.
    - Fix: name In Progress in the first, and add a status to one of them. The test with an anchor no item has does name another workphase (Review), but no status.
  - **BCU-5.9 and BCU-5.10:** not judged here (another reviewer's).

  ##### Corrections after a red run
  None in the brief.

  ##### Held-off cases
  None in the brief.

  ##### Proposed mappings
  All route tests, so none needs Nathan's approval. Restamp at close, once each replacing case is Open.
  - **items.hierarchy.test.ts "TC-7.10: rejects an anchor for a Free item that ends in no order, …" → STAT-5.6 and TC-2.39, partial for each.** Drop TC-7.10 from its title; the case is proved without it.
    - STAT-5.6: it covers A with `done` and an anchor. Its no-workflow item is Backlog where the case's M is Active, and N, D and B aren't covered.
    - TC-2.39: it covers the Active-with-no-workphase row.
  - **boards.test.ts "TC-2.16: …" → TC-2.39 (its Active-with-no-workphase row) and BCU-5.8 (X).** Assert `status: 'active'` first. Nothing in it covers TC-2.41.
  - **boards.test.ts "BCU-5.2: …" → BCU-5.8,** once a Done D1 is added and shown in the Done list and not in `invalidItems`.
  - **items.workphase.test.ts "a detach under a parentId cycle still resolves its workphase, instead of walking forever"** isn't a case's; leave it untagged.
  - **items.crossProject.test.ts "a reindex that a detached descendant's place triggers is disclosed in the write's response"** is a variant of TC-5.14's "any write that reindexed" that the Then doesn't name. A stamp is optional.
  - **Not proposed:** `itemPositionScope.test.ts` to TC-7.23 (see TC-7.18 above).

  ##### Cost verdicts
  - **ATT-5.18, items.crossProject.test.ts "ATT-5.18: …": Keep.** The signal is a complicated setup. Every item and every pinned position is part of the Given the Then names, and the route test is fast, so no simpler form proves the same clauses.
  - No other test shows a signal.

  ##### Deferred
  None.

  ##### Case gaps, for the Test Planner
  1. **ATT-2.1's "each as ATT-1.7 sets it" reads two ways.** ATT-1.7 still states an inherited workphase, and the wiki and the test clear it. Repoint it to ATT-1.23 when ATT-1.7 is deleted; the plan already has the Planner repoint links at close.
  2. **ATT-9.22's Given names P0c, "a child project that inherits none", and no When or Then uses it.** Either a clause is missing, such as a create in P0c naming w1 being refused, or P0c should go.

  Every other case gap in this pass is a planned replacement: the plan's Scope already deletes the old case at close for the replacement named in its entry.

  ###### Addendum (same pass, for the brief's addition)

  Test Reviewer: first pass (DISSECT) on tree c897b176bbdc33ff2cc14c9e239db339ea4c30d9, addendum for the brief's addition

  **This adds to my earlier message from the same pass, and it stands alone.** It covers the tests the addition names, and every other ID-bearing test in boards.test.ts, workflows.test.ts, items.positioning.test.ts and items.crossProject.test.ts that the two diffs change. The addition says "seven files" but names four. I took the other three to be items.attached.test.ts, items.hierarchy.test.ts and items.workphase.test.ts. My earlier message already judged every ID on their changed tests, the replacing IDs included.

  It also corrects that message in one place. My BCU-5.3 and BCU-5.4 entries, and the replacing-ID list, called BCU-5.9 and BCU-5.10 "another reviewer's". They are judged below and both are proved whole.

  **Result:** Proved whole: STAT-1.2, BCU-5.9, BCU-5.10, BCU-7.3, TC-5.17, TC-2.17, TC-2.42, TREE-10.14 and TREE-10.15. BCU-1.11 is proved in every clause a read can show, the clause the Results list as held off included. TC-2.37 has a test gap. The untagged reindex test carries no case: I give what it shows and a mapping that is optional. There are no new case gaps or rule gaps. The only cost verdict is a Keep.

  The addition gives no reason for any change and argues no verdict, so it's in form.

  **Files** (paths from the repo root c:\Users\natha\Dev\KanbanApp): `server/tests/routes/boards.test.ts`, `workflows.test.ts`, `items.positioning.test.ts`, `items.crossProject.test.ts`. A test is named by its title's ID prefix, and an untagged test by its full title.

  ##### Verdicts

  `ID | verdict | clause | test and note`

  **boards.test.ts**
  - **BCU-5.9** | Proves the case | All four steps:
    - The board starts with `needsAttention` false.
    - A deleted column makes it true.
    - Once the board is covered again, a create naming no workphase is Backlog with no workphase (asserted) and leaves it false.
    - A move naming `status: active` and `workphaseId: null` makes it true, with `uncovered` empty and the written answer asserted.
    - | "BCU-5.3, BCU-5.9: needsAttention is true when uncovered or invalidItems holds anything". The test re-adds the deleted column instead of starting again. That reaches the same state the Then names: every workphase covered and no invalid item. The extra Done create contradicts nothing.
  - **BCU-5.3** | Case gap (planned, BCU-5.9) | Its third clause, an item created with no workphase making `needsAttention` true, is reversed. | Same test. The verdict is unchanged from my earlier message.
  - **BCU-5.10** | Proves the case | X holds V1, then no workphase. Either way `invalidItems` is empty and `needsAttention` is false, and before the edits it is false too. | "BCU-5.4, BCU-5.10: an Attached item is never an invalid item, whatever workphase it holds". A's and X's own status `active` is asserted. D is top-level, where the setup from ATT-9.14 on makes D a detached child of an item R. D is Free in the second workphase either way, which is all the Then depends on, so that isn't a gap.
  - **BCU-5.4** | Case gap (planned, BCU-5.10) | `invalidItems` listing X is reversed. | Same test. Unchanged.
  - **STAT-1.2** | Proves the case | The Given is built and asserted: a column over each of Todo, Doing and Review; X Backlog, Y Done, Z attached to A. After each database edit (Doing, then another workflow's workphase, then none), the board read and `GET /api/workflows/:id/items` show:
    - X alone in the Backlog list, Y alone in the Done list, and Z alone in the attached list.
    - A alone in Todo's column, and nothing in Doing's.
    - `invalidItems` and `uncovered` empty, and `needsAttention` false.
    - Each status as it was, on the list and on each item's own read.
    - | "STAT-1.2: a workphase held by a Backlog, Done or Attached item means nothing". The case asks for the board to be read, not drawn. In a read, "a Stub inside A's Card" is Z in the attached list, with its parent A asserted before the edits. Nathan's ruling (a) settles that this layer reaches the case.
  - **BCU-1.11** | Proves every clause a read can show | The read holds exactly the five items, each with its `status` and `effectiveStatus` (S reads `backlog`/`active`). B is in the Backlog list, D in the Done list, X alone in Doing's column, S in the attached list, and `invalidItems` lists U alone. "A Backlog or Done item is never in Unsorted, whatever workphase it holds" is shown with B and D given Review (uncovered), Doing (covered), another workflow's workphase and none: `invalidItems` stays [U], and no `uncovered` row holds an item. | "BCU-1.11: a board places each item by its status first, then how it is tracked, then its workphase". The last clause is the one the Results list as held off, and it is now proved. The drawn clauses are tests/ui/board-status-lists.spec.ts's, outside this brief. S's parent isn't asserted, though S is created under X.

  **workflows.test.ts**
  - **BCU-7.3** | Proves the case | f, Free and Active in R, holds `Todo` of WF, and its project, status and workphase are asserted after the database edit. WF's list is exactly [the item in P], without f. WF2's list is exactly [f]. | "BCU-7.3: an item filed in a workflow's workphases from a project on another workflow isn't in its list". The setup's other items, and Q, aren't built. The Then is about f alone, so that isn't a gap.
  - **TREE-10.14** | Proves the case | The workphase names are in T's order. Each copy's settings (name, position, notification) equal the template's as the app reads them, and its id is its own. No answer carries `isTerminal`. | "TREE-10.5, TREE-10.14: clones phases from a template when templateId is given". "None carries a Done setting" can't fail whatever the copy stores, since no answer carries the field. That is all a surface test can see, so it isn't a gap.
  - **TREE-10.5** | Case gap (planned, TREE-10.14) | "Its terminal flag among them" contradicts wiki item-status §2.1. | Same test. Unchanged.
  - **TREE-10.15** | Proves the case | Names and order. Notification settings [1, 0], set in the setup. No `isTerminal`, the workphase named Done included. W1 is unchanged. A rename of W2's workphase leaves W1's name alone. | "TREE-10.6, TREE-10.15: clones phases from an existing workflow when sourceWorkflowId is given".
  - **TREE-10.6** | Case gap (planned, TREE-10.15) | The terminal-flag clause. | Same test. Unchanged.

  **items.positioning.test.ts**
  - **TC-2.17** | Proves the case | An item in a workphase of its project's workflow, with no parent and the flag set by a database edit, reads `isAttached` 1, asserted after the edit, and `positionScope` `"workflow"`. | "TC-2.17, TC-2.42: a parentless item that holds the attachment flag has positionScope "workflow"". Every workphase is non-terminal now.
  - **TC-2.42** | Proves the case | The same, for an Active item. "A Backlog or Active item" names one item of either status, not two variants. | Same test.
  - **TC-2.37** | **Test gap** | "Nothing in it is written: no status change, no workphase change and no position". The no-position clause is shown, but in neither Done-anchor refusal can the status or workphase clause fail. | **The tests:**
    - "TC-2.8, TC-2.37: move rejects anchoring to a done item (no position to anchor against)" names neither a status nor a workphase.
    - items.hierarchy.test.ts "TC-2.8, TC-2.37: a done Free item cannot be an anchor, and the refused move writes nothing" now names Todo, which X already holds, where it named another workphase.
    - "TC-2.8, TC-2.37: move rejects a non-existent anchorId, and writes neither the workphase nor a position" names Review, so it does show no workphase change for that refusal, but it names no status.
    - Fix: name In Progress in the items.hierarchy.test.ts test, and send a status that would change X (for example `backlog`) in one Done-anchor refusal and in the non-existent-anchor refusal. Every other clause is proved: the 400, the row unchanged, and no fallback.
  - **TC-2.8** (both tests) | Case gap (planned, TC-2.37) | D "in a terminal workphase". | Unchanged.
  - **TC-5.17** | Proves the case | The Given is built and asserted before the append:
    - Five Free items with none Done: one Backlog and one Active with no workphase, and three Active in Todo.
    - The last of them at 1040.
    - An attached child that is Done.
    - 951 Done items: 950 Free ones inserted, plus that child.
    - The append answers 201 at 6, with `reindexed` renumbering the five to 1–5 in their order and then the new item at 6. The child's position is unchanged, and no Free Done item holds a position.
    - | "TC-5.17: only the workflow's Free Backlog and Active items count toward the magnitude threshold". 1040, 6 and `max(1000, 5 + 100)` are the case's own numbers, so pinning them follows the Then.

  **items.crossProject.test.ts**
  - **Untagged: "a reindex that a detached descendant's place triggers is disclosed in the write's response"** | No case carries it | It shows a 200, and that `reindexed` includes B and X, with each disclosed pair matching its stored row. C sits after X. | **Notes:**
    - It is a variant of TC-5.14's "any write that reindexed" and TC-5.9's "every item the reindex renumbered" that neither Then names, so a stamp is optional. If it carries TC-5.11 one day, it should compare X's pair with `res.body.position`, not the stored row.
    - Can't tell, and it matters only for the title: the test can't show that C's place, not X's own append, triggered the renumber. Either way the result is B = 1, X = 2 and C after them. A comparison with the same move of an X that has no descendant would settle it.

  **Tests the two diffs touch only through a helper.** `setupWorkflow`'s, `setupTwoPhases`'s and `setupThreePhases`'s third workphase changed from a terminal "Done" to an ordinary "Review" (or "In Progress"), and none of these tests uses that workphase. Each keeps its state and asserts every clause it did, so this is the workflow table's second row: a run of the file, not a dissection.
  - items.positioning.test.ts: every other ID-bearing test that calls those helpers, for example TC-2.5, TC-2.6, TC-2.7, TC-2.10, TC-2.31, TC-3.4, TC-5.4, TC-7.1, TC-7.2, TC-X.1, TC-2.13, both TC-7.10 tests and TC-5.7.
  - items.crossProject.test.ts: ATT-8.1, ATT-5.12, ATT-5.9 and TC-7.19.

  ##### Corrections after a red run
  None in the addition.

  ##### Held-off cases
  - **TC-5.17:** closed whole by the route test above. It needs no approval, being a route test, and Nathan approved it anyway.
  - **BCU-7.3, STAT-1.2, and BCU-1.11's "never in Unsorted" clause:** each closed by the route test above. STAT-6.3's "V" clause sits in items.status.test.ts, which is outside this addition.

  ##### Proposed mappings
  - The untagged reindex test → TC-5.14. This is optional, since the Then doesn't name the variant.

  ##### Cost verdicts
  - **TC-5.17, items.positioning.test.ts "TC-5.17: …": Keep.** The signal is a complicated setup. One bulk insert builds the 950 Done items the Then names, in place of about 1,900 requests, and the route test is fast.

  ##### Deferred
  None.

- **2026-12-01 — Test Reviewer, pass 4c (dissect), on the Coder's client Vitest changes and the Phase 5 repair of the Playwright specs.** Tree `c897b176bbdc33ff2cc14c9e239db339ea4c30d9`. The verdicts, word for word:

  Test Reviewer: first pass (DISSECT), tree c897b176bbdc33ff2cc14c9e239db339ea4c30d9

  ##### Result

  - **Replacement cases proved whole by the changed or restamped tests (12):** DRAG-3.26, DRAG-4.37, DRAG-4.38, DRAG-4.39, DRAG-4.40, DRAG-5.17, DRAG-5.18, DRAG-5.21, DRAG-5.23, DRAG-5.24 (together with `drag-stub-column-drops`, judged in pass 2), ATT-10.12 and ATT-12.10.
  - **Partial (5):** DRAG-3.31, DRAG-3.32, DRAG-5.22, BCU-5.11 and ATT-9.17.
  - **Case gaps (4):** DRAG-7.9, DRAG-7.31, TC-2.11 and DRAG-5.13. There are no rule gaps and no cost verdicts.
  - **Old cases the status model replaces:** many old-ID tests now assert the replacing case's form, so they no longer assert one clause of their old case as written. Each of those old cases has a Planned replacement in the Scope's deletion list, so that isn't a test gap. Each is marked "superseded" below.

  **The brief:**
  - It is partly out of form. It describes changes ("with every assertion kept") and gives a reason ("the case is retired with no replacement"). I judged every change from the diffs and the Thens alone.
  - It doesn't match the diff on one point. `seed.ts::addDonePhase` was removed, not used. Done lists are now built from items given status Done by `seed.ts::seedDoneItem`. The fixture's fourth workphase is now an ordinary one, "Shipped" (`seed.ts::addPhaseColumn`).

  **Files** (all paths from the repo root):
  - `dragRequest.test.ts`, `placement.test.ts`, `itemListOps.test.ts`, `itemWriteReconciliation.test.ts`, `dragBands.test.ts` and `dragStructure.test.ts` are in `client/src/components/workflow/`.
  - `UnsortedBucket.test.tsx`, `BoardColumn.test.tsx` and `StatusColumn.test.tsx` are in `client/src/components/`.
  - A `.spec.ts` with no folder is in `tests/ui/`, unless it's marked `tests/api/`.
  - A test is named by its title's ID prefix. "Cat 2" is the second approved internal category: a client ordering or request rule, tested in the pure modules for list order, response reconciliation and drag requests. No test here falls in Cat 1 (the pop state machine).

  ##### (A) The Coder's client Vitest changes

  `ID | verdict | clauses and tests | category`

  - **ATT-9.3** | Proves the case, as before | `UnsortedBucket.test.tsx` "ATT-9.3: …" > "is not listed in Unsorted, and raises nothing there": the bucket stays empty with an attached X that has no workphase, under a filed parent. That proves "the board doesn't show it in Unsorted" for the "to none" variant. `itemListOps.test.ts` "ATT-9.3: never counts an Attached item, whatever workphase its row holds": no Unknown-list entry and no attention. The unchanged describe "ATT-9.3: …" > "is a Stub in its parent's list and a Card in no column" holds the Stub and no-column clauses for W3 and for none. The flip from "raises attention" to "raises nothing" is outside ATT-9.3's Then, which hands the API's list to BCU-5.4, and it is what ATT-9.16 states. Two notes. The new itemListOps title says "whatever workphase its row holds" but seeds only none; W3 is in the describe. ATT-9.3's last sentence no longer matches wiki boards-columns-unsorted §10, and ATT-9.16 replaces it. | none (where a board shows an item); the existing pointers stand
  - **DRAG-3.18** | Not affected: `BoardColumn.test.tsx` isn't on its Automation line | `BoardColumn.test.tsx` "DRAG-3.18: a populated column over a workphase named Done keeps Top and Bottom, as any column (%s)", merged and expanded, asserts bullet 1's "Move Top" and "Move Bottom". It also asserts "Move to Done" is absent; it doesn't show that the middle band has no label. Bullet 3 ("a done region … the workphase's name") is no longer asserted here. The test now asserts the opposite for a workphase merely named Done, which is wiki boards-columns-unsorted §3b's live rule. The second test moved to `StatusColumn.test.tsx`. The surface carrier is judged in (B), so this test isn't proposed. | none (component render)
  - **DRAG-3.31** | Partial | `StatusColumn.test.tsx` "DRAG-3.31: at Board layer a populated list reads "Move to %s" in one bottom zone" proves bullet 3 with cards, for the Backlog and Done lists, with no Move Top or Move Bottom. "DRAG-3.31: an empty list names itself too, and the label gives way to the incoming ghost (%s)" proves bullet 3 with no cards, for both lists. It shows the label giving way only once the test puts the carried item into the list's items. That stands in for the hover target, so it doesn't show that the board puts the ghost there on hover. Bullets 1 and 2 (a workphase column with cards, an empty workphase column) are in `drag-band-contracts.spec.ts` "DRAG-3.18: …" (B). | none, so a mapping needs Nathan's approval. A cheaper close at the surface is under Proposed mappings.
  - **DRAG-3.23** | Superseded as written | `placement.test.ts` "DRAG-3.23: the Done list never anchors, even onto one of its own cards — same fallback as a bare container" gives `{status: 'done', slot: 'existing'}` over a Done card. `dragRequest.test.ts` "DRAG-3.23: a Done list never anchors — …" gives exactly `{status: 'done'}`. "No anchor" holds. "A workphase-only move to the done workphase" is now a status write, which is DRAG-3.28's Done half at the internal layer. Neither test is on DRAG-3.23's line. | Cat 2
  - **DRAG-3.9** | Superseded as written | `placement.test.ts` "DRAG-3.9: Board layer — the Done list previews no positioned insert in any band, whatever the item's own position": top, middle and bottom, each with position 1 and null, give `{status: 'done', slot: 'existing'}`. No anchor holds. The workphase-only move is now DRAG-3.26's status write. Not on DRAG-3.9's line. | Cat 2
  - **DRAG-3.26 and DRAG-3.27, in `dragStructure.test.ts`** | Asserts no clause of either Then | "DRAG-3.26, DRAG-3.27: the Backlog and Done lists register as regions of no column, naming a status and no workphase" checks a structural precondition only. It has no release, no write, no band count and no preview. The stamp claims coverage the test doesn't give: drop the two IDs, or leave the test uncounted. | none
  - **DRAG-3.27** | The client tests aren't needed: the surface proves the case | `drag-backlog-list.spec.ts` "DRAG-3.27: …" proved the case whole (pass 3). The client tests:
    - `itemListOps.test.ts` "DRAG-3.27: lists the Backlog in the workflow's order, by position, whatever workphase a row holds" asserts the Given's order only. Its title overclaims: the rows hold no workphase.
    - `placement.test.ts` "DRAG-3.27: the Backlog list never anchors either: …" is a release locked in the list. That is DRAG-3.28's Backlog When, not DRAG-3.27's Board layer.
    - `dragRequest.test.ts` "DRAG-3.27: a drop on the Backlog list writes the status alone, with no workphase and no anchor" proves clause 1's request shape.

    Not proposed. | Cat 2 for these three
  - **DRAG-3.28** | Partial internally; the surface proves it (B) | `itemListOps.test.ts` "DRAG-3.28: an Active item previewed in the Done list leaves its column for it, with its data untouched" shows that a status placement moves X into the Done list and keeps its own status. X is the only Done item, so "previews … as the newest completion" isn't shown. The request halves are the DRAG-3.23 and DRAG-3.27 tests above. Not proposed. | Cat 2
  - **DRAG-3.24** | Proves the no-request clause at the identity layer | `dragRequest.test.ts` "DRAG-3.24: a card set back down in its own Backlog or Done list is identity, and any other list is not": a Done origin set down in the Done list, at the existing slot or by append, is identity, so nothing is sent. The ghost-stays clause is the surface's. The Backlog half is DRAG-3.29's. The last three assertions belong to DRAG-3.34. The older "DRAG-3.12, DRAG-3.24: same workphase, slot existing: …" gained `status: 'active'` in its placement; its DRAG-3.24 stamp no longer fits, because the Done list holds no workphase. Not proposed: the surface covers the case. | Cat 2
  - **DRAG-3.34** | Partial internally; the surface proves it | `dragRequest.test.ts` "DRAG-3.34: a drag out of Done or Backlog names the column it lands in and its status, even a workphase the row still holds" gives `{workphaseId: 'w1', status: 'active'}` for a Done row and for a Backlog row. That is the request clause, middle band, no anchor. `itemListOps.test.ts` "DRAG-3.34: a Done item previewed in a column, as Active in it, …" uses slot `'last'`. A middle-band release of a Done item with no position previews by `'append'` (see `placement.test.ts`'s DRAG-6.10 tests). So the Given placement isn't the one D's release makes, though it draws the same order. Not proposed: `drag-backlog-list.spec.ts` "DRAG-3.34: …" proved the case whole (pass 3). | Cat 2
  - **DRAG-5.1** | Request clauses asserted; the added fields are consistent | `dragRequest.test.ts` "DRAG-5.1: detach (parentId: null on the placement): isAttached false, plus the list it names and the anchor" sends exactly `{workphaseId, status: 'active', isAttached: false, anchorId: Q, side: after}`, with no parentId. `placement.test.ts` has "DRAG-5.1, DRAG-6.12: a real anchor at the column layer …" and "DRAG-5.1, DRAG-5.2: a release on the bare container of the Card's own column names that workphase and Active too, with no anchor". DRAG-5.1's clauses hold (isAttached false, parentId untouched, anchor and side). The status and workphase are DRAG-5.17's. Not on DRAG-5.1's line. | Cat 2
  - **DRAG-5.2** | Superseded as written | `dragRequest.test.ts` "DRAG-5.2, DRAG-5.24: detaching in place names the Card's workphase and Active anyway, whatever the Stub's own status" (own status backlog) sends `{workphaseId: w1, status: 'active', isAttached: false, anchor Q after}`. The placement test is "DRAG-5.1, DRAG-5.2: …". "The request carries no workphase change" was asserted as the field's absence; the field is now named, which is DRAG-5.18's form. Neither test has a Card in a merged column's non-entry workphase, so "never moved back to W2" is only at the surface (B17). Not on DRAG-5.2's line. | Cat 2
  - **DRAG-5.3** | Partial, as before (Open, due for deletion) | `dragRequest.test.ts` "DRAG-5.3: append names no place …" changed only its item argument. `placement.test.ts` has "DRAG-5.3, DRAG-6.12: at Board layer …", "DRAG-5.3: the Board-layer middle band sends the detach, the region's workphase and Active, with no anchor" and "DRAG-3.2, DRAG-5.3: the bottom band still sends the anchor after the last row". Together they show the middle and bottom bands' request with no parentId. Still missing: the top band, the pops through C1 to Board, the lock clause, and an expanded sub-row. | Cat 2
  - **DRAG-5.22** | Request clause proved; the surface proves the rest (B24) | `placement.test.ts` "DRAG-5.22: the Done list still previews existing (nothing anchorable there) even for a detaching Stub" gives `{parentId: null, status: 'done', slot: 'existing'}`. `dragRequest.test.ts` "DRAG-5.22, DRAG-5.24: a Stub set down in the Backlog or Done list takes that status and no workphase" gives exactly `{status, isAttached: false}`, from own status active. completedAt, no position and the newest completion are the surface's. Not proposed. | Cat 2
  - **The cases whose tests only gained `status: 'active'`** | Each still proves what it proved before. No assertion was dropped. Naming a workphase list makes an item Active (wiki item-status §4.2), and a request for an already-Active item still sends no status.
    - `placement.test.ts`: DRAG-1.4, TC-2.11, DRAG-3.11, DRAG-3.7, DRAG-1.23, DRAG-3.3, DRAG-6.10, DRAG-6.12, DRAG-6.13 and DRAG-3.2.
    - `dragRequest.test.ts`: DRAG-3.3, TC-7.1–7.4, DRAG-3.1, DRAG-3.2, DRAG-1.23, DRAG-3.10, DRAG-4.1, DRAG-4.12, DRAG-4.34, DRAG-5.3, DRAG-5.4 and DRAG-5.5. The attach requests send no status, so the item keeps its own (DRAG-4.36).
    - `itemWriteReconciliation.test.ts`: DRAG-6.1 and TC-2.28.
    - `dragBands.test.ts`: DRAG-3.5 and DRAG-3.15, where `isTerminal: false` became `statusList: null`.
    - Notes: the DRAG-6.13 test "locked in a list the prior placement doesn't draw it in …" now takes `B.coveredWorkphaseIds[0]`, which plays the same role. In "what an item with no position asks the server for", the "reopened" item is now Active. It stands for an item with no position, which is all DRAG-6.10 and DRAG-3.2 need.
    - | Cat 2 for the placement, request and reconciliation tests. `dragBands` is in no approved category; the existing pointers for DRAG-3.5 and DRAG-3.15 stand.
  - **TC-2.11** (describe "TC-2.11: toRequest") | Proves "carries no position value"; case gap on the rest | Every new test in the describe carries TC-2.11 and sends no position. The DRAG-3.23 and DRAG-3.27 tests send a status alone (`{status: 'done'}`, `{status: 'backlog'}`). That names nothing in the Then's list ("an anchor and a side, a workphase, a parent, or a combination"). See Case gaps.
  - **DRAG-6.11** | Proves the sort clause; test gap (it predates this change) | `itemListOps.test.ts` "DRAG-6.11: draws an item with no completedAt at the end of the Done list, …" reads `getStatusItemsFrom(…, 'done')` over rows stored as Done. The order is shipped-first, shipped-later, then being-dropped, and it holds after the stamp. The Then's previewed X is an Active item carried by a status placement. No test sorts such an X among D1 and D2. The old test also used a stored row, so this isn't a regression. Closing it takes one case: `placements([['X', {status: 'done', slot: 'existing'}]])` with an Active X and two Done rows. | Cat 2
  - **TC-6.10** | Proves the case, as before | Both tie orders, read by status. | Cat 2
  - **ATT-1.15**, for the record: the describe "ATT-1.15: …" was deleted from `useItemManagement.test.ts`. The case is still in the catalog until close, so the coverage report will list it as lost coverage. It belongs in the living-docs handoff.
  - **Outside this brief, not judged:** the uncommitted client changes. They are the DRAG-3.35 stamps in `dragBands.test.ts`, the DRAG-6.32 additions, and the new `placement.test.ts` "DRAG-5.19: …" test.

  ##### (B) The repair of existing Playwright specs

  **Helpers.** Each reads what its header says.
  - `seed.ts::addPhaseColumn`: an ordinary workphase plus a column.
  - `seed.ts::seedDoneItem`: a create, then a move with `status: 'done'`, returning the answer with `completedAt`.
  - `seed.ts::seedUnknownWorkphaseItem`: a create, then a move with `{status: 'active', workphaseId: null}`. It's needed because a create naming no workphase now makes a Backlog item.
  - `boardDragSurface.ts::seedBoardFixture` and `boardDragScenario.ts::seed`: the fourth phase is now "Shipped".
  - `dragTargetScenario.ts::seedNonTargetPlaces` makes its Unsorted item with `seedUnknownWorkphaseItem`. `targetChild` expects an attached child to hold no workphase.
  - `apiSurfaceState.ts::readApiState` and `itemRepositioningScenario.ts::orderOf` take items from `GET /workflows/:id/items`. That is the same set of rows, now that the workflow detail holds no items (wiki boards-columns-unsorted §3a).
  - `apiWriteScenario.ts` drops `isTerminal` from the workphase writes.
  - The uncommitted `readBoardItems`, `seedWorkflowWithColumns`, `reorderColumns` and `setWorkphaseNotifies` were judged in pass 3.

  **Window size.** Many files widened their viewport for the two added lists:
  - the drag-band, zoom, attach, descendants, layer, locked, context, target, zoom-cue, forced-stop, preview, row-height, card-forms and drag-8 specs;
  - `unsorted-filing.spec.ts` and `boards-layer.spec.ts`;
  - both drag-7 specs.

  That changes how the tests reach their state and touches no clause. A run with times is the check.

  `ID | verdict | clauses and tests`

  **`drag-band-contracts.spec.ts`**
  - **DRAG-3.26** | Proves the case | "DRAG-3.9, DRAG-3.26: done release at {top, bottom, D1, D2} …" (four tests).
    - Given: D1 and D2 made Done in order; X Active in Todo.
    - At Board layer, the Done list shows no dividers and one zone of h + gap, at or below D2's bottom.
    - At each aim, the ghost previews D1, D2, X.
    - The release sends exactly `{status: 'done'}`. X is saved Done, with no workphase, no position, and a completedAt after the stamp. The list then reads D1, D2, X.
    - `drag-column-bands.spec.ts` "DRAG-3.9, DRAG-3.26: the Done column produces no anchor — …" adds the saved result.
    - Note on "whatever its card count": these tests use 2 cards. 0 cards is in the DRAG-3.10 Done-list variants, which carry DRAG-3.33's last sentence. 1 card is shown only by `dragBands.test.ts`'s DRAG-3.35 test.
  - **DRAG-3.9** | Superseded as written | The same tests. "Workphase-only move" is now status-only, and the Given's terminal covered set is gone.
  - **DRAG-3.10** | Proves the case, as before | "DRAG-3.10: empty {active, Done list} … at {0.03, 0.5, 0.97} …" (six tests). The empty Review column takes exactly `{workphaseId}`, keeps the position, and leaves completedAt null. The empty Done list takes exactly `{status: 'done'}`: Done, no position, completedAt set. In both, one zone h tall, no dividers, and the height is unchanged with the ghost. The Done variant stands in for "an empty terminal region … completes the incoming item". These tests also prove DRAG-3.33's core clause and its empty-Done sentence.
  - **DRAG-3.18** | Proves bullets 1, 2 and 4; bullet 3 superseded | "DRAG-3.18: labels distinguish the empty region name from the Done list's and yield to its ghost". X is picked up from Unsorted (an Unknown-workphase item).
    - Todo with A and B reads "Move Top" and "Move Bottom", with exactly two labels.
    - The renamed empty Review column reads "Move to Empty display".
    - The Done list with D reads "Move to Done".
    - Hovering each region shows the ghost and no label, and the zones collapse to height 0.
    - Bullet 3's "the workphase's name", as against a column override, can't be shown any more: the Done list's name is fixed.
  - **DRAG-3.23** | Proves every clause but the superseded "workphase-only move" | "DRAG-3.23: popping into the Done column previews and commits the newest completion without an anchor". X pops into `status:done` and the preview reads D1, D2, X. The release sends exactly `{status: 'done'}`. X is Done with no workphase and no position, its completedAt is at least D2's, and the list then reads D1, D2, X. This proves DRAG-3.28's Done half whole.
  - **DRAG-3.24** | Proves the case | "DRAG-3.24: an own Done-list ghost stays D1/X/D2 …". The three positions are asserted null. Across three moves the painted order stays D1, X, D2 and the neighbours' boxes don't move. The release writes nothing, all three rows are unchanged, and the list reads D1, X, D2. This proves DRAG-3.29's Done half whole.
  - **DRAG-3.17 and DRAG-3.20** | Prove as before | "DRAG-3.17, DRAG-3.20, DRAG-3.32: … locked in {column, sub-row, Descendants} …". The Done list with D1 and D2 stands in for "done, with cards": one zone of h + gap, no dividers, the height unchanged on hover, collapsed when locked, restored at Board.
  - **DRAG-3.32** (the ID was added) | Partial | The same three tests show two dividers on the positional column and sub-row, none on the empty sub-row or the Done list, and none anywhere when locked in a column, a sub-row or Descendants. Missing: "the … Backlog column[s] retain their single-band geometry". The board's Backlog list is empty here and never read.

  **`drag-column-bands.spec.ts`**
  - **DRAG-3.17** "the reservation invariant — …": A is now made Done by status, so the Done list holds A. The shape is kept, and the test proves the case as before. The DRAG-3.9 and DRAG-3.26 test is covered above.

  **`drag-5-stub-detach.spec.ts`**
  - **DRAG-5.21** | Proves the case | "DRAG-1.1, DRAG-5.9, DRAG-5.21: B16 native Stub {first, last, nested} placement never detaches" proves `{S1 before}` and `{S2 after}` under P, and the nested case: `S1a` as parent, as its first child. Each is exactly one write that never detaches, and X holds no workphase. `drag-descendants-placement.spec.ts` "…, DRAG-5.21: B15 …" adds the over-cap state: marked invalid, nothing written, X unchanged. DRAG-5.9's "X.workphaseId stays P's" is superseded: it now reads null. DRAG-1.1 is unchanged.
  - **DRAG-5.17 and DRAG-5.18** | Prove both cases | "DRAG-5.1, DRAG-5.17, DRAG-5.2, DRAG-5.18, DRAG-5.24, DRAG-5.10: B17 {merged, expanded} …".
    - X is a Stub of P, which sits in Review, the non-entry workphase of Doing–Review.
    - One pop lands in the column, or in P's sub-row when expanded.
    - X is drawn as a Card and is gone from P's section.
    - The release with the side highlight on Q sends exactly `{isAttached: false, status: 'active', workphaseId: Review, anchor Q after}`.
    - Afterwards X still has parent P, is Active in Review (not the entry, Doing), and sits after Q.
  - **DRAG-5.24** | Proves the case | B17's Given asserts X's own status is Backlog, and X ends Active in Review: the in-place clause. With the `drag-stub-column-drops` tests (Backlog, Done and C2's entry workphase, pass 2), the case is whole.
  - **DRAG-5.1** proves as written; the extra fields are consistent with it. **DRAG-5.2**: its outcome holds (Review afterwards, never Doing), and its "carries no workphase change" request form is superseded. **DRAG-5.10** is unchanged.
  - **DRAG-5.13** | Proves the listed clauses; case gap | "DRAG-5.13: B23 nested Stub pops directly to its containing column, …" now sends exactly `{isAttached: false, status: 'active', workphaseId: Todo, anchor Q after}`. Parent S1 and the unchanged S1b are still asserted.
  - **DRAG-4.12** is unchanged, in "DRAG-5.4, DRAG-4.12: B03 …".
  - **DRAG-5.4** in B03 and in "DRAG-5.4: B19 …": "workphase inherited from Q" is superseded; it now reads null, as DRAG-5.20 states.
  - **DRAG-5.16** | Proves as before | "DRAG-5.16: B26 …": the Given's detach request now names Active and Todo, as wiki board-drag-interaction §8 requires. Every clause of the case is still asserted.
  - **DRAG-5.23** | Proves the case | "DRAG-5.15, DRAG-5.23, DRAG-1.14: B25 {title, padding} …".
    - The cursor sits over P's title or padding, more than `popDistancePx` above the rows, for twice `popDelayMs`: the drag stays at Descendants and both copies are Stubs.
    - The painted order is X, S1, S2.
    - The release sends exactly `{S1 before}`, and X stays attached, holding no workphase.
    - DRAG-5.15's "in P's workphase" is superseded.
  - **DRAG-5.22** | Partial (minor) | "DRAG-5.14, DRAG-5.22: B24 detaching in the Done column …".
    - Proved: the pop to `status:done`; the preview P, Q, X; exactly `{isAttached: false, status: 'done'}`; parent P; Done, with no workphase and no position; a completedAt after Q's; the list P, Q, X; X gone from P.
    - Missing: the Given "own status is `active`" is set at creation but never read before the drag. B17 asserts its Given; this test should too. DRAG-5.14 is superseded.

  **`drag-attach-placement.spec.ts`**
  - **DRAG-4.37 and DRAG-4.38** | Prove both cases | "DRAG-4.3, DRAG-4.37, DRAG-4.13, DRAG-4.38: B04 done-parent {immediate last-child, first-child} …".
    - Older, then P, are made Done. X pops into the Done list and the preview reads Older, P, X. A hold over P zooms in.
    - Released at once, X becomes the last of P's Stubs; moved first, the release sends `{S1 before}`. The order is saved in each case.
    - X, S1 and S2 are attached, holding no workphase, completedAt null, in `attached-siblings`. S1, S2 and P are unchanged.
    - DRAG-4.3's terminal Given and DRAG-4.13's "X.workphaseId = W_done" are superseded.
  - **DRAG-4.1** in "DRAG-4.1: B02 …": "inherited again" is superseded; it now reads null.
  - **DRAG-4.5** in "DRAG-4.5: B05 …": null for the held attach. The case names no workphase, so it is unchanged.

  **`drag-card-zoom-in.spec.ts`**
  - **DRAG-4.39** | Proves the case | The cross-column "DRAG-4.1, DRAG-4.15, DRAG-4.39: B01 …" covers the attach path: pop out of Todo, pop in to Doing–Review (merged), zoom into P (in Review), and release at once. It sends exactly `{parentId: P, isAttached: true, anchor S2 after}`, with no band anchor. X holds no workphase (neither Review nor Doing), it is last, and P, S1 and S2 are unchanged. "DRAG-4.15, DRAG-4.39, DRAG-4.22: B27 …" covers the Board-layer release over P: it commits the band meaning, a workphase-only move to Doing, and no attach. DRAG-4.15's and DRAG-4.1's inherited workphase is superseded. The "outside region" aim is now Shipped.

  **`drag-descendants-placement.spec.ts`**
  - **DRAG-4.40** | Proves the case | "…DRAG-4.34, DRAG-4.40…: B13 {free, foreign-stub} from {above, below} follows the cursor to {first, middle, deep}". DRAG-4.40's text is DRAG-4.34's word for word, except its last clause. I took the shared clauses from these tests' settled DRAG-4.34 coverage; the assertions I read match them. The changed clause, "holds no workphase", is asserted for both origins. DRAG-4.34's last clause is superseded.
  - **B09** (DRAG-4.1, DRAG-4.30), **B11** (DRAG-4.8), **B12** (DRAG-4.33) and **B15**'s valid release now save null. None of DRAG-4.30, 4.8, 4.33, 4.18 or 4.32 names a workphase, so they are unchanged. B15's ancestor chain moved from the old Done phase to Shipped, which is setup only.

  **The drag-7 specs**
  - **DRAG-7.9** | Case gap | These tests now assert that R2 or X is attached with `workphaseId: null`: "DRAG-7.9, DRAG-7.28: …", "DRAG-7.9: in the gap R2 sits in, …", "DRAG-7.9, DRAG-7.19: set back down …" and "DRAG-7.9, DRAG-7.12: a tab state past the depth cap …". The Then says "each saved placement leaves R2 attached, with P's workphase", and no Planned case replaces it. DRAG-7.12, 7.19 and 7.28 name no workphase and are unchanged.
  - **DRAG-7.31** | Case gap | "DRAG-7.31: a hidden Stub returned to its pickup slot …" asserts null. The Then says "remains attached with position p and P's workphase".
  - **DRAG-7.16** | Unchanged | "DRAG-7.16: a modal kept inside the window at the right edge …": the window is widened by the Backlog list's CSS width (288 + 16 px), and the edge check uses that width. The Given (the modal is pulled inside the edge) is still shown by the depth change from 6:3 to 6:4. A pinned width that drifted would make the test fail, not pass falsely.

  **Unsorted items now made by `seedUnknownWorkphaseItem`**
  - **Unchanged, the same Given (an item in Unsorted):**
    - DRAG-1.13 and DRAG-1.17: `drag-layer-transitions.spec.ts` "DRAG-1.13, DRAG-1.17: Unsorted follows freely …";
    - DRAG-1.1: `drag-contexts.spec.ts`, the `unsorted` kind;
    - DRAG-1.9: `drag-contexts.spec.ts`, the Unsorted place. Its broken-column reorder now includes Shipped;
    - DRAG-1.16: `drag-locked-contexts.spec.ts` "DRAG-1.16: release from a locked …";
    - DRAG-1.9 again: `item-repositioning-cross-column-dnd.spec.ts` "DRAG-1.9: 5.a — …".
  - **Attaches that now save null, unchanged, since none of these Thens names a workphase:**
    - `drag-layer-transitions.spec.ts`: DRAG-1.5 (two tests);
    - `drag-locked-contexts.spec.ts`: DRAG-1.16 "leaving a Card sideways …" and DRAG-1.20;
    - `drag-zoom-cues.spec.ts`: DRAG-4.20 and 4.21 (B07);
    - `drag-target-classification.spec.ts`: DRAG-2.16.
  - **ATT-4.9** in `drag-target-classification.spec.ts` "DRAG-2.1, DRAG-2.2, DRAG-2.3, DRAG-2.7, DRAG-2.10, ATT-4.9: …": "inherits its workphase" is superseded; the API attach now expects null. ATT-4.15 is its Planned replacement. The DRAG-2 cases are unchanged.

  **`drag-forced-stop.spec.ts`**
  - The column-reorder handle moved from "Done" to "Shipped", and "elsewhere" now points at Shipped. Both change only the aim.
  - The first column slot is now `nth(1)`, after the Backlog list.
  - `SERVER_COLUMNS` now brackets the columns with Backlog and Done. That affects "DRAG-6.25, DRAG-6.26: … stops a column drag, …" and the DRAG-6.26 click and lifetime tests. The server-saved column order is still asserted, and the brackets follow wiki boards-columns-unsorted §3b. Nothing is lost for DRAG-6.15, 6.16, 6.18, 6.20, 6.25 or 6.26.

  **`attached-children.spec.ts`, `unsorted-filing.spec.ts` and `boards-layer.spec.ts`**
  - **BCU-5.11** | Partial (Given) | "BCU-5.5, BCU-5.11: a Free child left in Unknown workphase renders with its attached grandchild only nested, never duplicated".
    - Proved: the Free item is Active with no workphase, the attached item holds none, the Unsorted bucket shows the Free item's Card with the Stub inside, and the Stub never appears as a Card of its own.
    - The Given's D is a top-level item; the test's is a detached child.
    - BCU-5.5 is proved as before. Its Given had the same difference and was accepted when the case was settled.
  - **ATT-9.17** | Partial | "ATT-9.4, ATT-9.17: detaching a child via the detail panel keeps it in place when the parent moves". The child is now created Active.
    - Proved: the Sheet detach, then the parent's move. The child stays in Todo, the parent's workphase, and is drawn there.
    - Not in this test: "Free and Active" (the status isn't read after the detach); "not W1, the root's" (the parent is the root here); the W3 edit; the own-status-Backlog clause. The route tests that carry ATT-9.4 are outside this brief.
    - ATT-9.4's "A follows it" is superseded.
  - **BCU-5.6 and BCU-5.7** | Superseded as written | `unsorted-filing.spec.ts` "{BCU-5.6, BCU-5.7}: filing an Unknown-workphase parent …". `invalidItems` now holds exactly P, or P and D, and the Stubs hold no workphase before and after. That contradicts "contains exactly P, A and G", "All three now hold W1" and "D and D1". These tests prove BCU-5.13 whole and BCU-5.12 in part (see Proposed mappings).
  - **BCU-3.6** | Proves as before | `boards-layer.spec.ts` "BCU-3.6: dragging a column reorders the board's columns". The expected groups are now Backlog, the columns, then Done. The new order E, A, C shows before and after the reload, with the same items.
  - The two ATT-1.15 tests in `attached-children.spec.ts` were deleted (for the record).

  **Other**
  - **ATT-10.12** | Proves the case | `item-create-cap.spec.ts` "ATT-10.6, ATT-10.12: the Sheet allows adding a child that reaches exactly the item cap". The only Then difference from ATT-10.6, "holds no workphase", is now asserted: `[deepest, 1, null]`. The rest is ATT-10.6's settled coverage of identical text. ATT-10.6's "takes P's workphase" is superseded.
  - **ATT-12.10** | Proves the case | `tests/api/apiRequestValidation.spec.ts` "ATT-12.3, ATT-12.10: …" through `apiWriteScenario.ts`. Its workphase writes no longer list `isTerminal`, which matches ATT-12.10's bullet. Status values go to STAT-3.2 and STAT-3.3, and the scenario lists no `status`. The rest is ATT-12.3's settled coverage of identical text. ATT-12.3's `isTerminal` bullet is no longer asserted, so it is superseded.
  - **ATT-12.4** | Proves as before | `tests/api/itemUnreadFields.spec.ts` "ATT-12.4: …": the edit's unread field changed from `workphaseId`, which an edit now reads, to `anchorId`. The Then leaves the field open.
  - **TC-6.4** | Proves the case | `item-positioning.spec.ts` "TC-6.4: the Done column lists its items by when they were completed, oldest first": made Done by status in the order D2, D3, D1, then the list reads D2, D3, D1, with positions null.
  - **TC-5a.1** | Unchanged | "TC-5a.1: a detach from the item's own panel …": the Stub is created Active, so the detach still files it in Todo.
  - The changed tests in `unsorted-unknown-status.spec.ts`, `tests/api/attachedChildren.spec.ts` and `tests/api/items.spec.ts` carry no ID.

  ##### Corrections after a red run
  None in this brief.

  ##### Held-off cases
  None in this brief.

  ##### Proposed mappings
  - **Restamps, once each replacing case is Open.** This pass dissected each against the replacing case.
    - `drag-band-contracts.spec.ts` "DRAG-3.23: …" → DRAG-3.28 (the Done half; whole with `drag-backlog-list`).
    - "DRAG-3.24: …" → DRAG-3.29 (the Done half).
    - "DRAG-3.18: …" → DRAG-3.31 (bullets 1 and 2, Done with cards, and the labels giving way).
    - "DRAG-3.10: …" → DRAG-3.33.
    - "DRAG-3.17, DRAG-3.20, DRAG-3.32: …" → DRAG-3.30.
    - `unsorted-filing.spec.ts` "BCU-5.7: …" → BCU-5.13 (whole).
    - "BCU-5.6: …" → BCU-5.12 (partial). A and G's "no workphase before" isn't read, and "nothing is written to them" is shown only for workphase, parent and attachment.
  - **Candidates, with one clause each missing:**
    - B03 and B19 → DRAG-5.20: all but "its own status as it was".
    - `drag-attach-placement.spec.ts` B02, `drag-card-zoom-in.spec.ts` B01 (own-column) and `drag-descendants-placement.spec.ts` B09 → DRAG-4.36: all but "own status still `active`".
    - `drag-target-classification.spec.ts` "…, ATT-4.9: …" → ATT-4.15: not judged, since ATT-4.15's Then wasn't read for this pass.
  - **Cheap closes at the surface:**
    - DRAG-3.31's empty-list bullets: read "Move to Backlog" on the empty Backlog list in "DRAG-3.18: …", and "Move to Done" on the empty Done list in a "DRAG-3.10: … Done list …" variant.
    - DRAG-3.32's Backlog clause: add the Backlog list to the no-divider check, or stamp DRAG-3.32 on `drag-backlog-list.spec.ts` "DRAG-3.27: …" and "DRAG-3.33: …".
    - DRAG-5.22: assert X's own status is Active before the drag in B24.
    - BCU-5.11: make D top-level.
  - **Internal, needs Nathan's approval:** `StatusColumn.test.tsx`'s two DRAG-3.31 tests, for the empty lists and the labels giving way. They fall in no approved category (a component render). Not needed if the surface closes above are made.
  - **Not proposed:** the client tests of DRAG-3.26, 3.27, 3.28, 3.34 and 5.22, whose surface tests cover the cases whole or will. The `dragStructure.test.ts` stamp should be dropped.

  ##### Cost verdicts
  None. The changes add no gestures, the brief gave no times, and the widened windows don't change what a test costs.

  ##### Deferred
  None.

  ##### Case gaps (for the Test Planner)
  1. **DRAG-7.9 and DRAG-7.31:** their Thens say an attached R2 keeps "`P`'s workphase". Wiki item-attachment §2a says an Attached item holds none, and the tests now assert null. No Planned case replaces either one. Until the Thens say "holding no workphase", the coverage review can't call these cases proved as written.
  2. **TC-2.11:** the Then lists what a placing request names: an anchor and a side, a workphase, a parent, or a combination. A drop on the Backlog or Done list sends a status alone. Either a status joins the list, or the Then says that a status drop isn't "a write that places an item".
  3. **DRAG-5.13 (minor):** the Then lists the write's fields (`isAttached: false`, `parentId`, anchor and side). It doesn't name `status: active` and the workphase, which wiki board-drag-interaction §8 now requires and the test asserts. DRAG-5.17 carries them; DRAG-5.13 doesn't.
  4. **Superseded old cases (no new work):** DRAG-3.9, 3.18 (bullet 3), 3.23, 4.1, 4.3, 4.13, 4.15, 4.34, 5.2, 5.4, 5.9, 5.14, 5.15, ATT-4.9, ATT-9.3 (its last sentence), ATT-9.4, ATT-10.6, ATT-12.3, BCU-5.6 and BCU-5.7. Each states the terminal-workphase or inherited-workphase form. Each has a Planned replacement in the Scope's deletion list, and its tests now assert the replacement's form.

  ##### Rule gaps
  None.

- **2026-12-01 — Test Reviewer, pass 5 (confirm), on the changes made for pass 4's gaps.** Tree `3d32b9195806579ef03b030daa675679132de56c`; the last pass judged `c897b176bbdc33ff2cc14c9e239db339ea4c30d9`. A later change to `items.workphase.test.ts` (the ATT-9.10 correction and the ATT-9.22 additions) went to a second confirming pass on the file as it stood; one detached-child create under F naming no workphase, which that pass named, was added after it and no pass has read it. The verdicts, word for word:

  **Client Vitest and helpers (the reviewer of pass 4c):**

  Test Reviewer: confirming pass, tree 3d32b9195806579ef03b030daa675679132de56c (last pass: c897b176bbdc33ff2cc14c9e239db339ea4c30d9)

  **Result:** every gap in this brief is resolved, and none of the changes caused a regression. The two helper changes keep every clause the tests read through them.

  Files: `itemListOps.test.ts` and `dragStructure.test.ts` are in `client/src/components/workflow/`; `drag-5-stub-detach.spec.ts` is in `tests/ui/`; the helpers are in `tests/helpers/`.

  ##### Gaps from my last pass
  `ID | resolved / open | the change | note`

  - **DRAG-6.11** | resolved | `itemListOps.test.ts` has a new test, "DRAG-6.11: draws an Active item carried to the Done list after the items already completed there". It takes an Active X (in Todo, no completedAt), carried by `{status: 'done', slot: 'existing'}`, among Done rows d2 (200) and d1 (100), listed in that order. The Done list then reads d1, d2, X. | The previewed X now sorts after the existing completions, and it's no longer a row stored as Done. "Stays where it was previewed once stamped" is still asserted by the existing DRAG-6.11 test.
  - **DRAG-5.22** | resolved | `drag-5-stub-detach.spec.ts` "DRAG-5.14, DRAG-5.22: B24 …" now reads X before the drag: `{parentId: P, isAttached: 1, status: 'active'}`. | The Given is asserted before the When, so DRAG-5.22 is now proved whole by B24.
  - **The `dragStructure.test.ts` stamp** | resolved | "the Backlog and Done lists register as regions of no column, naming a status and no workphase" no longer carries DRAG-3.26 or DRAG-3.27. Its body is unchanged. | It no longer claims coverage it doesn't give.
  - **Title wording, from my notes** | resolved | In `itemListOps.test.ts`:
    - "DRAG-3.27: lists the Backlog in the workflow's order, by position" drops "whatever workphase a row holds".
    - "ATT-9.3: never counts an Attached item that holds no workphase" now names the one variant it seeds.
    - "DRAG-6.32: … and one with no position last" names the Done item, and D now comes first in the input.

    | The bodies are otherwise unchanged. Putting D first means "drawn last" can't come from the input order.

  ##### Helpers
  - **`itemStatusSetup.ts`, `createItemRaw`, `editItemRaw` and `moveItemRaw`**: no clause changed.
    - A JSON answer parses exactly as `res.json()` did, and the status is still returned for the spec to assert.
    - Only a non-JSON answer reads differently: it becomes `{ error: <text> }`, where it used to throw a parse error.
    - No item-status Then requires a JSON body, and the cases that do (ATT-12) don't read through these helpers.
    - The new header says what a non-JSON answer reads as.
  - **`itemStatusSetup.ts`, `placeOnBoard`**: only the comment changed. The function still returns every place an item has, so a spec that expects one entry still catches a duplicate.
  - **`apiSurfaceState.ts::readBoardItems`**: it now asserts that `columns`, `unsorted.uncovered`, `unsorted.invalidItems`, `backlog`, `done` and `attached` are each an array before reading them. It builds the item list exactly as before. A missing list used to fail when it was read; it now fails with a message naming the list. No clause changed for BCU-1.11, BCU-7.5, STAT-3.8, or the cases read through `placeOnBoard`.

  The other gaps from my last pass weren't in this brief and stand as they were:
  - DRAG-3.31, DRAG-3.32, BCU-5.11 and ATT-9.17 are partial;
  - the case gaps on DRAG-7.9, DRAG-7.31, TC-2.11 and DRAG-5.13 are open.

  ##### Regressions
  None. I checked each change in `since-pass4.patch`'s client and tests parts as a before-and-after. Beyond the items above, the only changes are comments in `placement.test.ts` (the DRAG-5.19 test) and `tests/api/itemStatusCompletion.spec.ts`; `CLOCK_SKEW_MS` is unchanged. The server test changes in the patch aren't in this brief.

  **Server route tests, first confirming pass (the reviewer of pass 4b):**

  Test Reviewer: confirming pass on tree 3d32b9195806579ef03b030daa675679132de56c (the last pass judged c897b176bbdc33ff2cc14c9e239db339ea4c30d9)

  I read the server/tests parts of `since-pass4.patch`. Route tests are in `server/tests/routes/` under the repo root c:\Users\natha\Dev\KanbanApp. The brief names each gap and the change made for it, and gives no reasons and argues no verdict, so it's in form.

  **Result:** 4 gaps are closed: ATT-7.1, TC-2.37, TC-2.18 and ATT-5.18. ATT-9.22 is mostly closed and ATT-9.10 partly. There is one regression, in ATT-9.10.

  ##### Gap verdicts

  - **ATT-7.1 (no detach by PUT was asserted): closed.**
    - items.hierarchy.test.ts "ATT-7.1, ATT-8.1: each parent or attachment change logs one entry on the moving item, at both entry points, and none on the parents; a detach leaves parentId" now reads the row after each step, by move and by PUT.
    - After the detach step (`{ isAttached: false }`) the row holds `parentId` P and `isAttached` 0.
    - The step before it holds P with `isAttached` 1, so the Given, Stub X attached to P, is asserted.
  - **ATT-9.10 (the drift-edit clause was deleted): partly closed, with a regression.**
    - **Closed:** in items.workphase.test.ts "ATT-9.10: …", X's own workphase is set to W1 by a database edit before the reparenting detach. Each entry point then asserts `parentId` B, `isAttached` 0, `status: 'active'` and W2. So "still left in W2" after the edit, and ATT-9.20's "Free and Active", are both shown for that write.
    - **Still open (part of the earlier gap):** toward ATT-9.20, the write where D shows no workphase asserts `workphaseId` W1 but still not `status: 'active'` ("X is Active in W1").
    - **Regression:** see below.
  - **TC-2.37 (in the Done-anchor refusals, no status or workphase change could fail): closed.**
    - items.hierarchy.test.ts "TC-2.8, TC-2.37: a done Free item cannot be an anchor, and the refused move writes nothing" now names In Progress, which X doesn't hold. A write that went through would change X's workphase, and the row is asserted unchanged.
    - items.positioning.test.ts "TC-2.8, TC-2.37: move rejects anchoring to a done item (no position to anchor against)" adds a write naming `status: 'backlog'`, refused with the whole row unchanged. So "no status change" can fail for the Done anchor.
    - items.positioning.test.ts "TC-2.8, TC-2.37: move rejects a non-existent anchorId, and writes neither the workphase nor a position" already named Review. It adds `status: 'backlog'`, refused with X still `active` in Todo at its position. So "rejected the same way" now shows both clauses.
  - **TC-2.18 (nothing asserted that `positionScope` sits beside `position`): closed.** items.positioning.test.ts "TC-2.7, TC-2.18, TC-3.4: …" asserts `toHaveProperty('positionScope')` on the same answer whose `position` is a number.
  - **ATT-5.18 (a)–(e): all closed**, in items.crossProject.test.ts "ATT-5.18: the moving item's detached descendants arrive as the item does".
    - **(a)** C2 and G2 read `backlog` after the move.
    - **(b)** C3 reads `positionScope` `"none"` by GET, still Done.
    - **(c)** S reads `backlog`, its status before, in its row and by GET, and `positionScope` `"attached-siblings"` by GET.
    - **(d)** C2, G2, C3 and S have no `workphase_change` entry and no `item_status_change` entry. None had one before, since a create records neither. C1 and G1 each gain exactly one entry, the counts compared with those taken before the move, and that entry is `Moved from "Todo" to no workphase`.
    - **(e)** The Given is asserted before the move:
      - X, C1 and G1 are Active; X holds no workphase, and C1 and G1 hold W's Todo.
      - C2 and G2 are Backlog.
      - S is attached and Backlog, with no workphase.
      - C3 is Done, with no workphase and no position.
  - **ATT-9.22: mostly closed.**
    - **Closed,** in items.workphase.test.ts "ATT-9.22: …":
      - A create of a detached child of F naming w1 is refused with the message and nothing created; so is the same create under N.
      - A reparenting move and PUT of F naming w1 are refused, with F's row unchanged.
      - `workphaseId: null` is accepted by a move and by a PUT, for F and for N.
      - A create in P0 naming null is accepted.
      - The Given's creates already show creates naming no workphase accepted: in P0 and with no project.
    - **Still open (parts of the earlier gap):**
      - N with a reparent naming w1. The Then has "an edit and a move of F, and of N, … with or without a reparent", and only F is reparented.
      - "Naming `workphaseId: null`, or no workphase, … accepted" for the detached-child create, for the reparenting writes, and for an edit or move naming no workphase. Only null on writes that don't reparent is sent.
    - The P0c case gap stands, as the brief says.

  ##### Regressions

  - **ATT-9.10's first clause (and ATT-9.20's), in items.workphase.test.ts "ATT-9.10: …".**
    - The clause: "Given the setup, when a write gives X parent B, clears its attachment flag and names no workphase, then X is a detached child of B, Free in W2."
    - The last pass found it proved with X holding no stored workphase, as the setup has it. The change moved the drift edit into that same write, so every run now starts with X holding W1, and none runs with X as the setup has it.
    - The case names the two Givens apart. A build that files the item correctly only when it holds a stored workphase would now pass.
    - Fix: run the write once without the edit, as before, and once with it.

  No other assertion was weakened or dropped. Every change in the four files adds to what the tests assert, apart from the ATT-9.10 rearrangement above.

  **Server route tests, second confirming pass, on items.workphase.test.ts only (the same reviewer):**

  Test Reviewer: second confirming pass, on server/tests/routes/items.workphase.test.ts only, read as it stands

  The repo root is c:\Users\natha\Dev\KanbanApp. The brief names each item and the change made for it, and gives no reasons and argues no verdict, so it's in form.

  **Result:** the ATT-9.10 regression and its open item are closed. ATT-9.22 is closed except one detached-child create. There is no new regression.

  ##### Verdicts

  - **ATT-9.10, the regression (the setup's own Given was no longer run): closed.** "ATT-9.10: a detach that also reparents, naming no workphase, files the item by the workphase it was shown in before the write" now runs the reparenting detach twice at each entry point, from a fresh setup each time. Once is as the setup has it, and once after X's own workphase is set to W1 by a database edit. Each run asserts `parentId` B, `isAttached` 0, `status: 'active'` and W2. Both Givens the case names are asserted again, and ATT-9.20's "Free and Active" with them.
  - **ATT-9.10, the open item (no status on the write where D shows no workphase): closed.** The same test now asserts `isAttached` 0, `status: 'active'` and W1 for that write, at both entry points. That is ATT-9.20's "X is Active in W1, the first workphase".
  - **ATT-9.22, N with a reparent naming w1: closed.** "ATT-9.22: a write that names a workphase for an item with no project, or whose project uses no workflow, is refused" now sends the reparenting move and PUT naming w1 for both items: F under an item of its project, and N under an item with no project. Each is refused with the message, and both rows are unchanged after each entry point.
  - **ATT-9.22, "naming `workphaseId: null`, or no workphase, … accepted": closed, but for one create.**
    - **Closed:** by move and by PUT, for F and for N, each of these answers 200:
      - null alone;
      - a reparent naming null;
      - `parentId: null`, a write naming no workphase;
      - a reparent naming no workphase.
    - A detached-child create under F naming null answers 201.
    - **Still open:** a detached-child create under F naming no workphase. It is the last piece of the gap as I raised it, since the last pass named the detached-child create and read null and "no workphase" as variants for each write. It is a one-line addition beside the null create.

  ##### Regressions
  None. Every assertion these two tests made at the last pass is still made: the refusals of an edit and a move naming w1, the four refused creates and the count, F's reparent refusal, the null writes and the create in P0 naming null.

- **2026-12-01 — Test Reviewer, pass 6 (dissect), on the retitling round.** Tree `21c621c3e198a3f58018b660a3d62dd2dedffe9a`; the last pass judged `3d32b9195806579ef03b030daa675679132de56c`. The reviewer hit a usage limit once and was resumed. It didn't reach `popSession.test.ts` and `descendantsProjection.test.ts`, which it says no verdict needs. Not acted on yet: each gap below is for Nathan's call (Triage). The verdicts, word for word:

  Test Reviewer: first pass (dissect), tree 21c621c3e198a3f58018b660a3d62dd2dedffe9a. The repo root is c:\Users\natha\Dev\KanbanApp.

  **Result:** most cases in the brief are proved. The rest:
  - 12 cases have a test gap: TC-2.43, ATT-5.14, ATT-1.17, ATT-1.18, ATT-1.23, ATT-7.9, ATT-7.12, ATT-6.6, TC-2.38, TC-5.16, ATT-9.19 and ATT-12.10.
  - 1 case gap: ATT-9.19, which also touches ATT-9.20.
  - 3 cases stay partial with no test gap here: ATT-9.16 (it rests on internal tests), DRAG-5.19 (its surface test B18 is skipped) and TC-7.21 (its third clause is in a skipped test).
  - No rule gaps.

  **Not reached:** `client/src/components/workflow/popSession.test.ts` (DRAG-5.17) and `client/src/components/workflow/descendantsProjection.test.ts` (DRAG-4.40). Neither is needed for either case's verdict: the surface tests prove both cases whole.

  **Brief:** in form. It names each change and gives no reasons.

  File keys used below: route tests are in `server/tests/routes/`, Playwright specs in `tests/api/` and `tests/ui/`, and client tests in `client/src/components/` and `client/src/components/workflow/`.

  ##### Verdicts — route tests

  **items.attached.test.ts**
  - **ATT-1.19 — proves the case.** "ATT-1.19: a parent's moves, there and back, …" builds P, C1, C2 and D (a detached child of C1 in W1), and asserts that Given. It moves P to W2, then W1, and after each move every row of C1, C2 and D equals its row before, timestamp included. C1 and C2 hold null throughout.
  - **TC-2.43 — test gap (the Given).** "TC-2.43: a parent's workphase and status changes leave …" asserts every clause of the Then: after the workphase move, the backlog write and the done write, X's whole row equals the row before, and GET reads 0.37.
    - It never reads P as Free and Active before the first write. Started any other way, the first write would change P's status as well, so a pure workphase change would go untested.
    - Fix: assert `parent` is `{status: 'active', workphaseId: todo, isAttached: 0}` before the loop.
  - **ATT-1.20, TC-6.15, TC-6.16 — proves all three.** "ATT-1.20, TC-6.15, TC-6.16: an attached child keeps its position, scope and completion time …":
    - after P is set done, X still has position 1.0, scope `attached-siblings`, completedAt null and status backlog, with effectiveStatus `done`;
    - after P is set active, the same hold;
    - P's own Done transition is asserted.
  - **ATT-1.21 — proves the case.** "ATT-1.21: a Stub reads done under a done parent …": C is Active with no completedAt (the Given). After P is set done, and again after P is set active, C's row equals the row before, its status is `active`, and its effectiveStatus is `done`, then `active`.
  - **ATT-1.22 — proves the case.** "ATT-1.22: a parent's moves write nothing to a detached child …":
    - an Active D and a Done D, each with its Given asserted;
    - P moves workphase, is set done, then set active in a workphase;
    - after each, the rows equal the rows before and effectiveStatus is unchanged.
  - **ATT-7.13 — proves the case.**
    - "ATT-7.13: a made-top-level Active child is filed in the workphase its Card was shown in …": by PUT and by move, with the Given asserted, the result is parentId null, flag 0, status `active`, P's workphase, scope `workflow`, and position equal to P's position + 1 (fresh, not 1.0).
    - "ATT-7.13: a made-top-level Done child …": by both writes, the child is Done with no workphase, position null, scope `none` and completedAt kept.

  **items.crossProject.test.ts**
  - **ATT-5.13 — proves the case.** "ATT-2.2, ATT-3.12, ATT-5.13, ATT-5.14, TC-7.14: cascades projectId …": X's Given (Free and Active in P1) is asserted. After the attach, X has parentId B, flag 1, projectId P2, no workphase and status `active`.
  - **ATT-5.14 — test gap.** In the same test, X, X1, X2 and X2a read P2, and X2 and X2a keep their workphase and status.
    - "X1, attached, still holds none" is never asserted. X1's row is compared before and after, but neither row is checked for `isAttached: 1` or `workphaseId: null`.
    - Fix: assert `getRow(x1)` matches `{isAttached: 1, workphaseId: null}` before the move.
    - The PUT variant, "ATT-5.14: PUT cascades projectId to detached descendants …", has no X1.
  - **ATT-3.12 — proves the case, with items.hierarchy.test.ts "ATT-1.23, ATT-3.12, TC-7.11: …".**
    - That test asserts the Given: X Free and Active in W1, and X1 attached with none.
    - After the anchored attach it shows parentId P, attached, no workphase, status `active`, scope `attached-siblings`, position 1.5, and X1's row unchanged.
    - The crossProject test carries the project clause.
  - **ATT-5.15 — proves the case.** "ATT-5.15: a cross-workflow reparent that leaves every moved item Attached …", by move and by PUT:
    - X is attached to B, Y is reparented and stays attached;
    - each is in P2, attached, with no workphase and its status as it was;
    - X1's and Y1's statuses are as they were, and each holds no workphase.
  - **ATT-2.2 (already Automated):** this test still asserts the project-cascade clause (B's project onto A's subtree). No regression. Its other clauses are in items.hierarchy.test.ts tests outside this brief.
  - **TC-7.14 (already Automated):** the anchored 1.5 is here, and the unanchored 5.0 is in "TC-7.14: a Free item reparented across projects with no anchor …". No regression.
  - **TC-7.20 (already Automated) — proves the case.** "TC-7.20, TC-7.23: …": the project move is accepted, X keeps w1, and X is listed in `invalidItems`.
  - **TC-7.23 — proves the case.** Same test:
    - X's scope is `workflow` on the board read and on GET;
    - a move naming X as its anchor answers 200;
    - the reindex's disclosure is exactly `[X:1, other:2, new:3]`;
    - X is Active (the Given).

  **items.hierarchy.test.ts**
  - **ATT-3.13 — proves the case.** "ATT-3.13, TC-7.10: rejects an anchor outside the resulting scope …" and "ATT-3.13, ATT-4.4: a depth-cap rejection …" each assert the Given (X Free and Active with attached X1). After each rejection, X's and X1's full rows equal their rows before.
  - **STAT-5.6 — proves the case (this route test).** "STAT-5.6: a move that names an anchor …": the Given is asserted for A, B, D, M and N. Each of the five refusals answers 400, and all five rows are unchanged.
  - **ATT-7.11 — proves the case.** "ATT-7.11: moving a Stub into another Card as its Stub …": with the Given asserted, the result is parentId Q, flag 1, status `active`, no workphase, scope `attached-siblings`, position between 1 and 2, and one entry, "Reparented …", with no detach.
  - **ATT-1.18 — test gap (two clauses).** The Card clause is proved by attached-children.spec.ts "ATT-1.18: a detached child renders as its own top-level card".
    - **"Its own status governs it" can't fail as tested.** The two route tests carrying ATT-1.18 are "ATT-1.18, ATT-1.23, ATT-7.1, …: detaches with placement …" and "ATT-7.9, ATT-1.18: a detached Done child …". They read an Active child under an Active parent, and a Done child. In both, the later-of-own-and-parent rule gives the same answer.
    - **"Scope follows its project" isn't carried.** No detached child with no project, or in a project that uses no workflow, is read under this ID.
    - Fix: the mappings below.
  - **ATT-1.23 — test gap.** The Free → Attached half is proved:
    - route: "ATT-1.23, ATT-3.12, TC-7.11: …" (no workphase, own status, `attached-siblings`, 1.5);
    - surface: attached-children.spec.ts "ATT-1.23: checking Attached in a detached child's own panel …" (a Stub in G's Card, no Card of its own, no workphase, `active`, `attached-siblings`).

    For the Attached → Free half, Active is proved by the route test "ATT-1.18, ATT-1.23, …" (status kept, the workphase it was shown in, `workflow`, 10.5) and by "ATT-1.23: unchecking Attached …" (a Card). Two clauses are missing:
    - "filed in a workphase only when it is Active and tracked by Workflow": a Backlog or Done detach holding none;
    - "`none` otherwise".

    No ATT-1.23 test detaches a non-Active item, or one in a project that uses no workflow. Fix: the mapping below.
  - **ATT-7.9 — partial (test gap), plus a red test.** Proved:
    - Active with an anchor: "ATT-1.18, ATT-1.23, …" (10.5, `workflow`);
    - Backlog by the append fallback: items.positioning.test.ts "ATT-7.9, TC-2.19: …" (3, `workflow`, status backlog);
    - Done: "ATT-7.9, ATT-1.18: …" and items.positioning.test.ts "ATT-7.9, TC-6.14: …" (null, `none`).

    The no-workflow clause:
    - **The red test asserts it correctly.** "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow …" expects position null and scope `none`, which is the Then's form. It can't count until it runs green.
    - **The test gap:** the Then says "whatever its status", but only an Active child is run. Fix: loop over backlog, active and done.
  - **TC-2.41 — proves the case.** items.positioning.test.ts "TC-2.41: GET returns positionScope = "none" …": Backlog and Active, with no project and in a no-workflow project, top-level and detached, each read null and `none`. An Attached child with no project reads `attached-siblings`. The red hierarchy test adds a detach variant.
  - **ATT-7.10 — proves the case.**
    - "ATT-7.10: a detached Active child made Done …" (Given asserted): parentId kept, done, no workphase, position null, `none`, completedAt set.
    - "ATT-7.10: a child detached in place under a Done parent …": P is Done and X Active (the Given). After the detach X is Active with effectiveStatus `active`, completedAt null, and in the first workphase.
  - **ATT-7.12 — proves the case, with a minor test gap (the Given).**
    - "ATT-7.12, ATT-8.1: a detached child re-attached …" asserts attached, workphase cleared, status `active`, `attached-siblings`, position greater than S2's (last), and the entries "Detached", then "Attached".
    - "ATT-7.12, ATT-8.2, TC-2.23: …" proves the redundant re-attach: position 1.0, status kept, no entry.
    - The Given's "a workflow-scoped position" isn't read before the re-attach. Fix: assert scope `workflow` after the detach step.
  - **ATT-3.14 — proves the case.**
    - "ATT-3.14: a reparent that omits the flag keeps each child …":
      - with the flag omitted, X is Free in todo with `workflow`, and Y is attached with no workphase at 3.0;
      - the four flag combinations each land in the state they name.
    - attached-children.spec.ts "ATT-3.14: reparenting a detached child from its own panel keeps it a Card" carries the Card clause.
    - Two notes, neither a gap. The route test asserts its Given on a twin created the same way. The UI test doesn't observe whether its request omits the flag; the Card outcome doesn't depend on that.
  - **ATT-6.4, ATT-6.5, TC-7.22 — prove all three.** "ATT-6.4, ATT-6.5, TC-2.20, TC-7.22: …":
    - P is Done with no position (the Given), and X is Free and Active (the Given);
    - with the anchor and without it, X has parentId P, flag 1, no workphase, completedAt null, status `active`, effectiveStatus `done`, `attached-siblings`, and position 1.5 or 3.0.
  - **TC-2.20 (already Automated) — proves the case.** That test, plus "TC-2.20: attaching into an empty Stub list …" and items.positioning.test.ts "TC-2.20: …".
  - **ATT-6.6 — test gap (the Given).** "ATT-6.6: reopening a done parent …" asserts X's effectiveStatus `active` after P reopens, and that X's row equals its row before.
    - The Given is never read: P Done, and X reading Done before the write. If P weren't Done, the "reopen" would be a no-op that writes nothing, and the test would still pass.
    - Fix: assert X's effectiveStatus is `done`, by GET, before the reopen.
  - **TC-2.37 — proves the case.** "TC-2.37: a done Free item cannot be an anchor …" and items.positioning.test.ts's two TC-2.37 tests: the Done anchor and a missing anchor, each with a workphase or a status write. Each answers 400 with the row unchanged.
  - **STAT-8.5 — proves the case (this route test).** "STAT-8.5: attaching a Done Free item …":
    - the attach keeps done and t, with no workphase, position 1.0 and `attached-siblings`;
    - after P is set done, then active, t is kept;
    - after the detach, t is kept;
    - W under a Done Q reads `done` with completedAt null.
  - **ATT-8.5 — proves the case.** "ATT-8.5: an attach that clears the workphase logs …", by PUT and by move: one hierarchy entry, `Moved from "Todo" to no workphase`, and no status entry. With `status: done` also named, there is one status entry naming active and done.
  - **TC-2.39 — proves the case.** items.positioning.test.ts "TC-2.39: …" reads `workflow` for all four kinds and a detached child. The hierarchy test, the boards test and "ATT-1.18, …" add more.

  **items.positioning.test.ts**
  - **TC-2.36 — proves the case.** "TC-2.36: …": three kinds of true last item at 4.2, by three kinds of create, each in a fresh workflow, each landing at 5.
  - **TC-2.38 — test gap.** "TC-2.38: a Free item's true neighbor …" asserts:
    - after A, 1.5 (B in another workphase; not beside the child's 1.2);
    - E as an anchor, between 4 and 5;
    - F accepted as an anchor.

    "Placed after F → 6" can't fail: Y is created at 6 before its move. Fix: pin Y elsewhere before the move, for example 0.5. tests/api/itemRepositioningCrossColumn.spec.ts "TC-2.38, TC-2.28: 3.a …" proves the first clause again.
  - **TC-2.24 (already Automated) — proves the case.** "TC-2.24, DRAG-3.3, DRAG-3.33: …": 2.0 is kept, and an item with no position gets 4.
  - **TC-5.16 — test gap.**
    - The magnitude trigger is proved whole: "TC-5.16, TC-5.13, TC-5.14: …" discloses exactly A, B, the Backlog item, the Active item with none and the new item, while the Done item stays null and the child's row is unchanged.
    - The tight-gap trigger, "TC-2.12, TC-5.1, TC-5.16, …", renumbers every workphase and both no-workphase items, but holds no Done item or attached child. The exclusion is therefore asserted under one trigger only.
    - Fix: seed a Done item and an attached child in that test, and assert both untouched.
  - **TC-5.13, TC-5.14 (already Automated):** both tests above disclose the W2 items, by POST and by move. No regression.
  - **TC-6.14 — proves the case.** Created Done ("TC-2.18, STAT-8.1, TC-6.14"), made Done ("STAT-8.1, TC-6.14"), detached while Done ("ATT-7.9, TC-6.14"): each null and `none`.
  - **TC-6.17 — proves the case.**
    - "TC-6.17: … takes the append fallback …": X was at 1.0, made Done; a write of active, and of backlog, each gives 7.
    - "TC-6.17: … names an anchor …" gives 2.5.
  - **STAT-8.1 — partial here; whole elsewhere.** The two route tests carry the create and a move in a workphase. The edit of Active X and the move of Backlog Z are carried by tests/api/itemStatusCompletion.spec.ts "STAT-8.1", which an earlier pass found whole.
  - **STAT-8.2 — proves the case.** "STAT-8.2, TC-6.17: …": active, backlog and a workphase, each from a fresh Done item, each with completedAt null.
  - **TC-2.40 — proves the case.** "TC-2.40: …": done, `none`, null.
  - **TC-2.42 — proves the case.** "TC-2.42: …": GET shows flag 1 and `workflow`.
  - **ATT-1.17 — test gap.** "ATT-1.17: a top-level item is read as Free …" proves:
    - status equals effectiveStatus;
    - scope is `workflow` for Backlog and Active, and `none` for Done, no project and no workflow.

    attached-children.spec.ts "ATT-1.17, ATT-1.9" proves the Card. "Free isn't a state it can leave while it has no parent" isn't carried. Fix: the mapping below.

  **items.test.ts**
  - **ATT-10.10 — proves the case.** "ATT-10.10: …": project alone, project plus parent, and neither (projectId null). Each answers 201, and three items are counted.
  - **ATT-10.11 — proves the case.** "ATT-10.11: …": P's Given asserted.
    - The create with no flag is attached, with no workphase, `backlog` and `attached-siblings`.
    - The create that clears the flag and names W2 is detached, Active in W2, with `workflow`.
  - **STAT-4.1 — proves the case, with itemStatusCreate.spec.ts.** The route test asserts everything except the 201, since `createItem` checks only 2xx. tests/api/itemStatusCreate.spec.ts "STAT-4.1" proves the whole Then, the 201 and both children's scope included.

  **items.workphase.test.ts**
  - **ATT-9.14 — proves the case.** "ATT-9.14: a write that leaves an item Attached …", by move and by PUT:
    - W3 and W2 are refused, with and without the flag, X unchanged and the message matched;
    - null and no workphase are accepted, with none held;
    - F attached naming W2 or W1 is refused and unchanged; F naming null or nothing is accepted, attached and `active`;
    - the detach naming W3 lands Free and Active in W3.
  - **ATT-9.15 — proves the case.** "ATT-9.15: …": W3 and W2 are refused and nothing is created; null and no workphase each make an attached child with none.
  - **ATT-9.17 — proves the case.** The two ATT-9.17 tests here:
    - by move and by PUT, X lands in W2, not W1;
    - after the drift edit to W3, still W2;
    - after D moves, A is unchanged and X stays in W2;
    - a Backlog detach holds none.

    The Backlog row detaches a Stub of D rather than X under A; a Backlog item holds no workphase whatever its ancestors, so it reads the same. The UI test "ATT-9.17: detaching a child via the detail panel …" adds the Sheet path.
  - **ATT-9.18 — proves the case.** "ATT-9.18: …", both writes: W2, and W2 after the drift edit.
  - **STAT-4.8 — proves the case.** "STAT-4.8: …": the Given asserted. Under A and under D, a create naming neither gives a detached Backlog child with no workphase, and `active` gives W1, not W2.
  - **ATT-9.19 — test gap, and a case gap.** "ATT-9.19: no detach is refused …" loops over D made Backlog, made Done, and Active with none. Each loop runs:
    - a detach and a reparent to root, by move and by PUT, each landing Active in W1;
    - a detach naming W3, landing in W3;
    - a detach naming null, Active with none.

    - **Test gap:** "a detach that also reparents (ATT-9.20) … accepted the same way" isn't in the loop. "ATT-9.20: …"'s bare variant runs it only with D Active with none, not under the case's Given, D Backlog. Fix: add `{parentId: B, isAttached: false}` to the loop.
    - **Case gap:** see below.
  - **ATT-9.20 — proves the case.** "ATT-9.20: …", both writes: W2 as set up, W2 after the drift edit to W1, and W1 when D shows none. The third clause shares the case gap.
  - **ATT-9.21 — proves the case.** "ATT-9.21: …": the detach naming null is Active with none, and listed in `invalidItems`. Y is created detached, Active, with none.

  **boards, columns, workflows, workphases**
  - **BCU-5.8 — proves the case.** boards.test.ts "BCU-5.8: invalidItems lists each Free Active item …": the lists are exactly
    - `invalidItems` = X and Y;
    - Z on the board;
    - backlog = [B1];
    - done = [D1];
    - Q1 absent.
  - **BCU-5.9 — proves the case.** boards.test.ts "BCU-5.9: …": false, then true after a column delete, false again, false after a Backlog create (asserted Backlog with none) and a Done create, then true after active with null, with `uncovered` empty.
  - **BCU-5.10 — proves the case.** boards.test.ts "BCU-5.10: …": with X drifted to V1, and to none, `invalidItems` is empty, `needsAttention` false, and X in the attached list. D is top-level rather than a detached child of R; that doesn't bear on the rule.
  - **BCU-3.7 — proves the case.** The three columns.test.ts tests: created Doing → Done covers both; A edited to Todo → Done covers all three (A's Given asserted); and a range over all four.
  - **TREE-10.14 — proves the case.** workflows.test.ts "TREE-10.14: …": name, position and notification settings equal the template's as read through the API, there's no Done setting, and the ids are new.
  - **TREE-10.15 — proves the case.** workflows.test.ts "TREE-10.15: …": names in order, the notification settings, no Done setting, the source unchanged, and renaming the copy's workphase leaves the source's name.
  - **BCU-4.8 — proves the case.** workphases.test.ts "BCU-4.8: …": both reorders are accepted, A and C both cover W3 and W2, and A covers W1, Done and W2.

  ##### Verdicts — client Vitest

  - **DRAG-3.31, BoardColumn.test.tsx (two tests):** they assert Move Top and Move Bottom on populated columns (one over a workphase named Done) and "Move to {name}" on an empty one.
    - The surface proves the case whole (below), so these aren't proposed.
    - They're component renders, in no approved category, so their stamps claim an unapproved mapping. Drop the ID, or Nathan approves.
  - **ATT-10.12, ItemDetailPanel.test.tsx "ATT-10.12: is offered for an item one level short of the cap":** asserts the control is enabled with no title. The surface proves the case whole, so it isn't proposed.
  - **ATT-9.16 — partial, internal only, no surface carrier.**
    - itemListOps.test.ts "ATT-9.16: never counts an Attached item that holds no workphase" and the describe block "ATT-9.16: an attached item shows with its parent …": the drifted X (W3, or none) is in A's attached list, in no W3 column, in no merged column, and not counted as Unknown.
    - UnsortedBucket.test.tsx's describe block "ATT-9.16: …": the bucket stays empty.
    - Not asserted at any layer: X drawn as a Stub in D's Card. The API clause is asserted by boards.test.ts "BCU-5.10: …", which doesn't carry the ID.
    - These are list-membership and render rules whose surface is the board, not a drag, so they're in no approved category.
    - A surface test needs a test route to drift an item's workphase.
    - Form: both stamps sit on `describe` blocks, and a new stamp goes on each test's own title.
  - **DRAG-3.35, dragBands.test.ts (four tests; the mapping Nathan approved) — proves the case.**
    - The boundaries sit exactly h in: 140 and 260, with the band switching at each side.
    - They move with h, not with the gap.
    - Backlog and Done have no dividers at counts 0, 1, 2 and 5.
    - The dead zone is (h + gap) / 2 and the edge is h, from the metrics alone.
  - **dragRequest.test.ts (second approved category) — partial for each case it carries.**
    - DRAG-3.28: a Done placement sends `{status: 'done'}`.
    - DRAG-3.29: a set-down in its own list is identity, for Backlog and Done.
    - DRAG-3.33: empty, so a bare workphase.
    - DRAG-4.36: the anchor after S2.
    - DRAG-4.40: a different parent with an anchor is a full reparent.
    - DRAG-5.17: the detach with anchor Q.
    - DRAG-5.18: Card's workphase plus active, for a Backlog Stub.
    - DRAG-5.19: append sends no anchor.
    - DRAG-5.20: an empty Card sends no anchor.
    - DRAG-5.22: status alone, with the flag.

    Each matches its Then. Every one of these cases is proved whole at the surface, so none is proposed. They are harmless as carriers in an approved category.
  - **placement.test.ts (both approved categories):**
    - DRAG-3.26: no positioned insert in any band, at either position.
    - DRAG-3.28: no anchor even onto its own card. This backs the Then's "anywhere" for the locked release.
    - DRAG-5.17: the anchor resolves.
    - DRAG-5.18: the bare container sends its workphase and `active`.
    - DRAG-5.20: a different Card means its last child.
    - DRAG-5.21: it sits at its origin mid-drag.
    - "DRAG-5.19: a Stub that pops out to its Card's column, then to Board, … locked there, and its release is that column's reposition" covers DRAG-5.19's lock clause whole: the context key becomes C's only at popInDelayMs, and the release names C's workphase, `active`, the anchor, and no parentId. It's proposed below. The earlier partial reading of this clause was taken before this pass.

  ##### Verdicts — Playwright

  - **STAT-4.1 — proves the case.** itemStatusCreate.spec.ts "STAT-4.1: …": 201 with every field; on the board, `['backlog']` alone; P0 `none`; both children's scope.
  - **TC-2.44 — proves the case.** itemUnreadFields.spec.ts "TC-2.44: …":
    - the Given is asserted: Active, W1, 2.37, Free;
    - `[null]` alone answers 400 JSON naming all five fields, with state unchanged;
    - each of the four scope values, and the omitted one, gives 200, W2 and 2.37.
  - **ATT-12.10 — test gap.** apiRequestValidation.spec.ts "ATT-12.10: each read field refuses …" proves:
    - the type refusals, with no writes;
    - the string-field object and array cases;
    - the exact boolean message;
    - the reference-field object and array cases;
    - the title "7" on create and edit;
    - nullable fields clearing.

    The item edit's field list in `tests/helpers/apiWriteScenario.ts` leaves out `workphaseId`, which an edit reads (wiki item-status §3.2). So `7` is never sent for it. Fix: add `ref('workphaseId', w1.id, true)` to the edit's fields. `status` isn't a gap: the case leaves its values to STAT-3.2 and STAT-3.3.
  - **TC-7.21 — partial, open.** itemReparenting.spec.ts "TC-7.21: … enters the order":
    - X lands at 7 with `workflow`, and Y at 8;
    - the anchored write lands between 3 and 6. It's made on X2, a twin of X in X's state.

    Clause 3 (back into P0: null and `none`) is only in the skipped "TC-7.21: … leaves the order", so it doesn't count.
  - **ATT-1.17, ATT-1.18 (UI):** the Card clauses, as above.
  - **BCU-5.11 — proves the case.** attached-children.spec.ts "BCU-5.11: …": D is Active with none, top-level and Free, and A is attached (both asserted by API). Unsorted shows D's Card with A inside it, and A has no article anywhere.
  - **ATT-1.23, ATT-3.14, ATT-9.17 (UI):** as above.
  - **DRAG-5.17 — proves the case.** drag-5-stub-detach.spec.ts "DRAG-5.17, DRAG-5.18, DRAG-5.24, DRAG-5.10: B17 …", merged and expanded:
    - the Given is asserted;
    - one pop goes into the column, or the sub-row containing P;
    - there it's a Card, inside the region;
    - the request is exactly `{isAttached: false, status: 'active', workphaseId: Review, anchorId: Q, side: 'after'}`;
    - the saved item has parentId P, is Active in Review, sits after Q, and is a Card.
  - **DRAG-5.18 — proves the case.** B17 merged: the request names W3, not the entry W2, and X is saved Active in W3.
  - **DRAG-5.24 — proves the case.** B17 has a Backlog Stub ending Active in W2. The rest is in drag-stub-column-drops.spec.ts's DRAG-5.19 and DRAG-5.24 tests: Backlog, Done, and the entry workphase in C2.
  - **DRAG-5.20 — proves the case.** "DRAG-5.20: B19 …" in the same column and in another:
    - the request is `{parentId: Q, isAttached: true, anchorId: S2, side: 'after'}`;
    - the status is kept and no workphase is held;
    - S1 and S2 are unchanged, the order is S1, S2, X, and nothing is written before the release.

    B03 (immediate) and B13 (foreign Stub) add more.
  - **DRAG-5.21 — proves the case.** "DRAG-1.1, DRAG-5.21: B16 …" (first, last, nested) and "DRAG-4.18, DRAG-4.32, DRAG-5.21: B15 …" (over the cap writes nothing). Each stays attached with no workphase.
  - **DRAG-5.22 — proves the case.** "DRAG-5.22: B24 …": the Given is asserted; the request is `{isAttached: false, status: 'done'}`; parentId P, done, position null, a newer completedAt; previewed and landed P, Q, X.
  - **DRAG-5.23 — proves the case.** "DRAG-5.23, DRAG-1.14: B25 …" (title, padding): still in the Descendants layer after 2 × popDelayMs, both copies Stubs, beyond popDistancePx; the request is the anchor before S1, attached, with none.
  - **DRAG-5.19 — partial.** "DRAG-5.19: B18 …" is skipped and doesn't count.
    - drag-stub-column-drops.spec.ts (outside this brief) proves the bands (merged entry, expanded sub-row, the three bands) and both lists.
    - The lock clause rests on placement.test.ts (proposed below).
  - **DRAG-4.36 — proves the case.**
    - B01 (own-column return and cross-column): Given asserted; anchor S2 after; Active with no workphase; P unchanged; order S1, S2, X; a Stub.
    - B02 (detached child): Given asserted; the same attach; workphase cleared.
    - B09: the start slot is after S2's subtree.
  - **DRAG-4.37 — proves the case.** "DRAG-4.37, DRAG-4.38: B04 …", immediate: previewed Older, P, X; held over P; the attach is last after S2.
  - **DRAG-4.38 — proves the case.** B04, both variants: the anchor S2 after, or S1 before; attached, no workphase, completedAt null, `attached-siblings`; P and its siblings unchanged; the order as saved and as painted.
  - **DRAG-4.39 — proves the case.** "DRAG-4.36, DRAG-4.39: B01 cross-column": out, in and zoom, with no workphase and no band anchor. "DRAG-4.39, DRAG-4.22: B27 …": a Board release over P gives C2's middle band, `{workphaseId: doing}`, not an attach.
  - **DRAG-4.22 (already Automated):** B27 asserts that popping out clears the cue and the zoom attributes. No regression.
  - **DRAG-4.40 — proves the case, with a minor test gap (the Given).** "… B13 …" (2 origins × 2 approaches × 3 destinations):
    - each placement's painted order and placement match its request and its saved result;
    - the copy follows within P;
    - X is absent from the origin column and the gaps close;
    - the foreign Stub is one write with no workphase.

    B13 doesn't read the ghost's start slot after the zoom; B09 does, for a stationary entry. Fix: assert `placementShown` reads prevId S2 after the zoom.
  - **DRAG-3.26 — proves the case.** drag-band-contracts.spec.ts "DRAG-3.26: done release at {top, bottom, D1, D2} …": no dividers, one zone; previewed D1, D2, X; exactly `{status: 'done'}`; Done with no workphase, null and a newer completedAt. drag-column-bands.spec.ts "DRAG-3.26: …" duplicates part of it.
  - **DRAG-3.28 — Done half proved here.** "DRAG-3.28: popping into the Done column …": locked in the Done context; previewed D1, D2, X; exactly `{status: 'done'}`; saved Done, null, at or after D2. The "anywhere" comes from placement.test.ts. The Backlog half is in drag-backlog-list.spec.ts (outside this brief).
  - **DRAG-3.29 — Done half proved here.** "DRAG-3.29: an own Done-list ghost stays D1/X/D2 …": the order holds through each move, the neighbours' boxes don't move, no write, unchanged. The Backlog half is in drag-backlog-list.spec.ts.
  - **DRAG-3.30 — proves the case.** "DRAG-3.30, DRAG-3.32: exact Board reservations …" (locked in column, sub-row and Descendants):
    - zone heights are (h + gap) / 2, h, and h + gap for Done and for Backlog;
    - heights don't change on hover, and the labels go;
    - when locked, the other regions are at their pre-drag height and the target grows by exactly h + gap (Descendants: the sum of its cards);
    - popping out restores them.

    drag-column-bands.spec.ts's two DRAG-3.30 tests duplicate part of it.
  - **DRAG-3.31 — proves the case.** "DRAG-3.31: labels distinguish …": Top and Bottom with exactly two labels; "Move to Empty display"; "Move to Done" with cards; "Move to Backlog" empty; each gives way to the ghost. The empty-Done test adds "Move to Done". The Backlog with cards is in drag-backlog-list.spec.ts "DRAG-3.31".
  - **DRAG-3.32 — proves the case.** The same test: positional regions have two dividers, the empty, Done and Backlog regions none, and none anywhere once locked.
  - **DRAG-3.33 — proves the case.** "DRAG-3.33: empty active one-zone …" at three fractions: one zone, h tall; exactly `{workphaseId: review}`; position kept. The Done variants are here too. The append for an item with no position is in items.positioning.test.ts "TC-2.24, DRAG-3.3, DRAG-3.33". The empty Backlog is in drag-backlog-list.spec.ts.
  - **ATT-4.15 — proves the case.** drag-target-classification.spec.ts "…, ATT-4.15: …":
    - the full visible set is classified;
    - for each target, from the restored baseline, Valid gives attached, `active` and no workphase;
    - Cycle-forming and Depth-capped answer 4xx, with X, S, D and D1 unchanged;
    - no overflow rows are drawn.
  - **ATT-10.12 — proves the case.** item-create-cap.spec.ts "ATT-10.12: …": the control is enabled with the project cap answered as 3; the child is created at exactly the cap, attached, with no workphase.
  - **BCU-5.12 — proves the case.** unsorted-filing.spec.ts, BCU-5.12 variant:
    - before: the Stubs' rows read; `invalidItems` exactly P; `uncovered` empty; `needsAttention` true; the badge;
    - the filing sends exactly `{workphaseId: W1}`, with no load and no navigation;
    - after: P with A and G in W1; the badge gone; a fresh read empty and false; the Stubs' rows equal their rows before.
  - **BCU-5.13 — proves the case.** The same spec, BCU-5.13 variant:
    - P and A are in W1;
    - D stays in Unsorted with D1, with no workphase and parentId P;
    - the badge stays;
    - a fresh read has exactly D, empty `uncovered`, and true.

  ##### Corrections after a red run
  None in the brief.

  **The red test** (items.hierarchy.test.ts "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow …") asserts position null and `positionScope: "none"`, which is the Then's form for both cases. The test is right as written. It counts once it runs green.

  ##### Held-off cases
  **TC-7.21, clause 3**, held off by Nathan:
  - No internal test covers it.
  - A route test could, in items.crossProject.test.ts, once the clear on the way out exists. That clear is Story 5's (ATT-5.16, Planned).
  - The case stays Open until then.

  ##### Proposed mappings
  All route tests, so none needs approval, except as marked.
  1. **ATT-1.17** → items.hierarchy.test.ts "ATT-1.8: a move or an edit that would leave the flag on a parentless item is refused", for "Free isn't a state it can leave while it has no parent".
  2. **ATT-1.18**, two stamps:
     - items.hierarchy.test.ts "ATT-7.10: a child detached in place under a Done parent …": effectiveStatus `active` under a Done parent, so its own status governs;
     - items.positioning.test.ts "TC-2.41: GET returns positionScope = "none" …": detached children with no project, and in a no-workflow project, read `none`.
  3. **ATT-1.23** → items.workphase.test.ts "ATT-9.17: a detach files an item by its own status, so a Backlog or Done one holds no workphase", once it also asserts `positionScope` (`workflow` for backlog, `none` for done).
  4. **ATT-9.16** → boards.test.ts "BCU-5.10: an Attached item is never an invalid item …", for the API clause.
  5. **DRAG-5.19** → client/src/components/workflow/placement.test.ts "DRAG-5.19: a Stub that pops out to its Card's column, then to Board, … locked there …". It falls in the two approved categories, and covers the lock clause that B18's skip leaves unproved.

  **Needs Nathan's approval:** ATT-9.16 to itemListOps.test.ts's two ATT-9.16 tests and UnsortedBucket.test.tsx's. With them and mapping 4, the case is still partial: "a Stub in D's Card" isn't asserted at any layer.

  **Not proposed:** BoardColumn.test.tsx for DRAG-3.31, and ItemDetailPanel.test.tsx for ATT-10.12. In each case the surface proves the whole.

  ##### Cost verdicts
  No times were given, so the 4-second signal can't be weighed.
  - **Waiting out more than two of the app's clocks in a row:**
    - B01 (both variants), B04, B19 foreign, B03, the B13 foreign-Stub variants, and DRAG-3.30/3.32 locked in Descendants;
    - each clock is a pop the case's When names (for example DRAG-4.39's "three pops"), and none asserts a duration;
    - **Keep.**
  - **B13's 12-run matrix:** each origin, approach and destination is named in DRAG-4.40's Then. **Keep.**
  - **B25's fixed wait of 2 × popDelayMs:** it buys DRAG-5.23's "no pop-out clock runs", a negative only waiting can show. **Keep.**

  ##### Case gaps (for the Test Planner)
  1. **ATT-9.19**, and ATT-9.20's third clause: the setup puts R, the root, in W1, which is also `WF`'s first workphase. A build that skipped a D showing none and walked on to the root would also give W1. A test following the Given can't tell "the first workphase applies" from "the root's workphase applies". The wiki rules out the second: item-attachment §2a says "the nearest Free one, not the root". Put R in W3 for these cases, or allow a test variant that does.

  The earlier passes' case gaps (DRAG-7.9, DRAG-7.31, TC-2.11, DRAG-5.13) weren't in this brief and stand as they were.

  ##### Rule gaps
  None.

  ##### Deferred
  None.

- **2026-12-01 — Code Reviewer, on the retitling round's test code.** Tree `21c621c3e198a3f58018b660a3d62dd2dedffe9a` (the brief named no tree id, so the reviewer didn't). Not acted on yet: each finding is for Nathan's call (Triage). The report, word for word:

  Review of round2-tests.patch (36 files, tests only). The brief gave no tree ids, so I couldn't name the trees I reviewed. The brief carried no reasons for the change; I judged the diff alone.

  I checked every new case ID in the diff against the current test plans under `docs/test-plans`. Each one exists and fits its title, with the exceptions noted below. I found no `waitForTimeout`, sleep or duration added to any drag test. I found no real bugs (a test that passes or fails for the wrong reason) except F1, which drops a post-condition check.

  ## Fix (rule breaks, stale text, unasserted Givens)

  **F1. A removed assertion leaves "X1 holds no workphase" unchecked.** `server/tests/routes/items.crossProject.test.ts:56-82`
  - The Given block asserts X, X2 and X2a. Its comment says "X1 is attached, holding none", but nothing asserts X1.
  - The old `expect(getRow(x1.id).workphaseId).toBeNull()` is gone. It is replaced by `toEqual({ ...x1Before, projectId, updatedAt })`, which only compares X1 to a row that was never checked.
  - If X1 started with a workphase, the test would pass.
  - Fix: assert `x1Before` has `isAttached: 1, workphaseId: null` before the move. This is the "Given asserted before the When" rule.

  **F2. Stale case IDs in a file the diff didn't touch.** `server/tests/contracts/compatibilityCases.ts:115, 119, 121, 139, 145, 151, 157, 162, 334, 346`
  - It still names IDs the plans no longer have: ATT-1.3, ATT-1.6, ATT-9.1, ATT-9.4, ATT-9.5, ATT-9.11, ATT-7.7, TC-6.1, TC-6.2, TC-6.3, TC-6.9, TC-2.16 and TC-7.18.
  - This is the same renumbering the diff applies everywhere else. Using the diff's own mappings, the likely replacements are:
    - ATT-1.3 and ATT-1.6 become ATT-1.19 and ATT-1.22.
    - ATT-9.1 becomes ATT-9.14.
    - ATT-9.4 becomes ATT-9.17.
    - ATT-9.5 becomes ATT-9.18.
    - ATT-9.11 becomes ATT-9.21.
    - ATT-7.7 becomes ATT-7.13.
    - TC-6.1 and TC-6.3 become STAT-8.1 and TC-6.14.
    - TC-6.2 and TC-6.9 become STAT-8.2 and TC-6.17.
    - TC-2.16 and TC-7.18 become TC-2.39 or TC-2.41, and TC-7.23. Check these two against the plan.
  - It is a comment-truth issue.

  **F3. A title that promises more than the test checks.** `server/tests/routes/items.hierarchy.test.ts:435`
  - The title is "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow takes no position, whatever its status". The test only creates an Active child.
  - Narrow the title, or add a Backlog child. The Done case lives in the next test, but in a workflow project.

  **F4. Misleading title and redundant test.** `server/tests/routes/columns.test.ts:534`
  - The title is "BCU-3.7: a range over any other workphases is accepted too…". The range is Todo to Review, which includes the workphase named Done.
  - The BCU-3.7 plan case describes two clauses, both covered by the first two tests, so this third test adds nothing.
  - Delete it, or change it to a range that really excludes Done (Todo to Doing) and retitle it.

  **F5. Stale names and comments after the setup changed.** `tests/ui/attached-children.spec.ts:66-117`
  - BCU-5.11 now seeds a top-level Free item with an attached child, with no grandchild. The variables and text still use the old shape:
    - `grandchild` and `'Diverged Attached Grandkid'`.
    - `'Diverged Free Kid'` for a top-level item.
    - The project name `'Invalid Workphase Child Project'`.
    - The comment at lines 101-103: "the grandchild never doubles up… nested under the Free child's Unknown-workphase card".
  - Rename these, and rewrite that comment, to match the new setup.

  **F6. Stale skip comment.** `tests/api/itemReparenting.spec.ts:141`
  - It says "Skipped: red at its third clause". The skipped test now holds a single write, so no third clause exists.
  - Reword it, for example "red at the move out", so the deferral guide's "state of the test" line is true.

  **F7. Unasserted Givens in the new tests.**
  - `server/tests/routes/items.positioning.test.ts:811` (TC-2.39 kinds): the `Active holding another workflow workphase` item is never checked to hold the foreign workphase after `setItemWorkphase`. The Active and Backlog statuses of the other kinds aren't asserted either. If the DB write silently did nothing, the test would still pass on the title's main claim.
  - `server/tests/routes/items.hierarchy.test.ts:722` (ATT-7.10): the comment says "P shows no workphase, so the first one applies". Only `status: 'done'` is asserted for P. Add `workphaseId: null`.
  - `server/tests/routes/items.workphase.test.ts:290-334` (ATT-9.19): the Given comment reads "D, A and X show no workphase", but only D is asserted.
  - `server/tests/routes/items.hierarchy.test.ts:1008` (ATT-8.5): the Given for Y (Active in W1) is not asserted, though it is for X.
  - `server/tests/routes/items.hierarchy.test.ts` (the TC-2.39 move test): X's Active-in-W1 state is not asserted.

  **F8. Titles that now under-describe their test.**
  - `server/tests/routes/items.hierarchy.test.ts:756` (STAT-8.5): the test now also toggles P done then active, detaches X, and checks that an Active Stub of a Done parent reads Done. The title mentions none of it.
  - `server/tests/routes/items.positioning.test.ts:286` (TC-6.17): the title ends "…or the anchors place", but this test only covers the append fallback. The anchor case is the next test. Also the grammar should be "anchor's".
  - `tests/ui/drag-band-contracts.spec.ts:230` (DRAG-3.31): the title says "from the Done list's" but the test now asserts the Backlog list too.
  - `server/tests/routes/items.workphase.test.ts:370` (ATT-9.21): the test now asserts Unsorted `invalidItems`, which the title doesn't say.
  - `server/tests/routes/items.workphase.test.ts:439` (ATT-9.22): the title says "refused", but the added assertions are accepted writes.

  ## Consider (judgment calls for Nathan)

  **C1. DRAG-5.24 dropped from tests that cover it.**
  - DRAG-5.24 is "A Stub set down in a column ends in that column's status, whatever its own status was", with Backlog and Done clauses.
  - It was removed from `client/src/components/workflow/dragRequest.test.ts:262`. That title says "…whatever the Stub's own status", which is the case's wording.
  - It was removed from `dragRequest.test.ts:274`. That test covers the Backlog or Done list, where DRAG-5.22 covers only Done.
  - It was removed from `client/src/components/workflow/placement.test.ts:486`, which has no ID at all now.
  - `tests/ui/drag-5-stub-detach.spec.ts:209` still names DRAG-5.24, so the treatment is inconsistent.
  - Consider restoring DRAG-5.24 on these three, or confirm it was meant to leave unit tests.

  **C2. TC-7.18 dropped, leaving no case ID.** `server/tests/lib/itemPositionScope.test.ts:27`
  - The title lost TC-7.18 and has no ID. It checks "Free Backlog or Active item is workflow, whatever workphase it holds or lacks", which TC-2.38 and TC-2.39 state. Consider citing one.

  **C3. No case ID where one may apply.** `server/tests/routes/items.crossProject.test.ts:113`
  - "PUT accepts reparenting under a parent in a different project, on no workflow" lost ATT-5.1. Both projects use no workflow, which looks like ATT-5.17.

  **C4. Shared helper available.** `server/tests/routes/items.workphase.test.ts:370-393`
  - ATT-9.21 builds a new board with `createBoard` and reads it with a raw `request(app).get`. `readBoard` and `boardsOf` exist in `server/tests/fixtures.ts`. `items.test.ts` already follows the `createBoard` pattern, so this is minor.

  **C5. Readability of ATT-9.19.** `server/tests/routes/items.workphase.test.ts:~322`
  - `if (dState !== 'Active with no workphase') continue;` hides part of the test (the create and "D filed again" checks) behind a loop guard. Nothing in the title says only one variant runs them. Consider a separate test.

  ## Nits

  - `server/tests/routes/items.attached.test.ts` (ATT-1.19): `expect(before.slice(0, 2)…[null, null])` repeats inside the loop, after the first When. The Given block already asserts it.
  - `server/tests/routes/items.test.ts:354`: inner `const child` in the loop is redeclared as `const child` at line 365 in the same test. Rename one.
  - Variable names `unTracked` (items.positioning) and `t` (STAT-8.5) are unclear.
  - The TC-2.43 comment says "still p", and the ATT-9.22 comment says "F… N…". Those letters are plan names that don't match the variables.

  ## Checked, no finding

  - Old IDs across `client/src`, `tests` and `server`: besides F2, none remain, and `ATT-10.4` / `ATT-10.5` / `TC-6.4` / `DRAG-5.5` / `DRAG-5.10` are still valid.
  - Imports of new helpers: `getRow`, `createBoard`, `setItemWorkphase`, `createProject`, `put` and `move` are all exported and imported.
  - No loop reuses state it should rebuild. The `[put, move]` and entry-point loops build fresh projects (`setupShownWithChain(label)`, `workflowWithPhases()`).
  - TC-2.44's added `'status'` field in the 400 message matches `server/src/schemas/items.ts:104`.

- **2026-12-01 — Test Reviewer, confirming pass 7 (confirm), on the retitling round's follow-up.** Tree `6f5959fc87b0938e5622493a6bea292524bdc257`; the last pass (6) judged `21c621c3e198a3f58018b660a3d62dd2dedffe9a`. Its one open gap, ATT-9.20's unread Given, was fixed after this tree (see the next pass). The verdicts, word for word:

  Test Reviewer: confirming pass, tree 6f5959fc87b0938e5622493a6bea292524bdc257. The last pass (pass 6) judged 21c621c3e198a3f58018b660a3d62dd2dedffe9a. The repo root is c:\Users\natha\Dev\KanbanApp. Route tests are in `server/tests/routes/`, Playwright specs in `tests/api/` and `tests/ui/`, and client tests in `client/src/components/`.

  **Brief:** in form. It names each change and gives no reasons.

  **Result:** 11 of the earlier gaps are closed. One Given is still unread, in ATT-9.20's third clause, in the same file as ATT-9.19. These stand as Nathan ruled: ATT-7.9's no-workflow clause, ATT-7.12, DRAG-4.40, TC-7.21's clause 3 and ATT-9.16's board half. Every other change still proves what its title carries. No regressions.

  ##### Earlier gaps

  1. **TC-2.43: confirmed.** items.attached.test.ts "TC-2.43: a parent's workphase and status changes leave an attached child's position and row alone" now reads P as `{isAttached: 0, status: 'active', workphaseId: todo}` before the loop. So the first write is a pure workphase change. After the workphase move, the backlog write and the done write, X's row equals its row before, and GET reads 0.37. The case is proved.

  2. **ATT-5.14: confirmed.** items.crossProject.test.ts "ATT-2.2, ATT-3.12, ATT-5.13, ATT-5.14, TC-7.14: cascades projectId to the whole subtree, …" now asserts X1 as `{isAttached: 1, workphaseId: null}` in the Given. After the move, X1's row equals that row except for projectId (P2) and updatedAt, so "X1, attached, still holds none" is asserted. All four items read P2, and X2 and X2a keep their workphase and status. The case is proved.

  3. **ATT-1.17: confirmed.** items.hierarchy.test.ts "ATT-1.8, ATT-1.17: a move or an edit that would leave the flag on a parentless item is refused" carries "Free isn't a state it can leave while it has no parent". Setting the flag on top-level X is refused with a 400, by move and by PUT, and X's row is unchanged. The rest of the case is carried by items.positioning.test.ts "ATT-1.17: a top-level item is read as Free: …" (effectiveStatus equals status, and the scope for each status and project) and attached-children.spec.ts "ATT-1.17, ATT-1.9: …" (the Card). The case is proved whole.

  4. **ATT-1.18: confirmed, both clauses.**
     - **"Its own status governs it":** items.hierarchy.test.ts "ATT-7.10, ATT-1.18: a child detached in place under a Done parent is Active, …". The Given reads P as Done with no workphase, and X as Attached and Active. After the detach, X reads effectiveStatus `active`. The later-of-own-and-parent rule would give `done`, so this can fail.
     - **"Its positionScope follows its status and project":**
       - items.positioning.test.ts "TC-2.41, ATT-1.18: GET returns positionScope = "none" …": a detached child with no project, and one in a project that uses no workflow, each read null and `none`;
       - the workflow-project branch: "ATT-1.18, ATT-1.23, ATT-7.1, …" (`workflow`) and "ATT-7.9, ATT-1.18: a detached Done child takes no position" (`none`).
     - **The Card:** attached-children.spec.ts "ATT-1.18: …".

     The case is proved whole.

  5. **ATT-1.23: confirmed.** items.workphase.test.ts "ATT-9.17, ATT-1.23: a detach files an item by its own status, so a Backlog or Done one holds no workphase" asserts:
     - a Backlog detach: `{status: backlog, workphaseId: null, isAttached: 0, positionScope: workflow}`;
     - a Done detach: the same, with `none`;
     - an Active detach: filed in D's W2.

     That covers both missing clauses: "filed in a workphase only when it is Active and tracked by Workflow", and "`none` otherwise". The Free → Attached half, the fresh position for Active and the Card are as pass 6 found. The case is proved whole.

     Pass 6 also mentioned a detach in a project that uses no workflow. "Otherwise" doesn't name that variant, so it's no gap here. It's what the skipped ATT-7.9 test holds (item 13).

  6. **ATT-9.16: the mapping is confirmed, and the case is still partial, as Nathan ruled.**
     - boards.test.ts "BCU-5.10, ATT-9.16: an Attached item is never an invalid item, whatever workphase it holds" carries the API clause. With X drifted to V1, and to none, `invalidItems` is empty, `needsAttention` is false, and X is in the attached list.
     - No counting test asserts the board clauses: "X is still a Stub in D's Card", "no column shows X as a Card" and "the board doesn't show it in Unsorted". itemListOps.test.ts and UnsortedBucket.test.tsx assert part of them, but their mapping isn't approved. "A Stub in D's Card" is asserted at no layer.
     - Nathan deferred the case to API Test Hardening, and it stays Open.

  7. **ATT-6.6: confirmed.** items.hierarchy.test.ts "ATT-6.6: reopening a done parent makes its Stub not done, writing nothing on it" now reads X's effectiveStatus as `done`, by GET, before the reopen. That asserts the Given: P is Done and X reads Done. A reopen that did nothing would now fail the test. After P is set active, X reads `active`, and its row equals its row before. The case is proved.

  8. **TC-2.38: confirmed.** items.positioning.test.ts "TC-2.38: a Free item's true neighbor may be in another workphase or in none, and is never an attached child" now pins Y at 2.5 before the move after F. A move that left Y in place would read 2.5, so "placed after F → 6" can now fail. The other clauses hold: 1.5 after A, and E accepted as an anchor, landing between 4 and 5. The case is proved.

  9. **TC-5.16: confirmed.** items.positioning.test.ts "TC-2.12, TC-5.1, TC-5.16, TC-5.9, TC-5.13, TC-5.14: reindexes every workphase in the workflow, …" is the tight-gap trigger.
     - It now seeds a Free Done item and an attached child of T1, and reads both before the move: the Done item with position null, and the child attached at 1.0.
     - After the reindex, the Done item's position is still null, and the child's row equals its row before.
     - The exact `reindexed` list names neither.

     With the magnitude-trigger test, the exclusion is asserted under both triggers. The case is proved whole.

  10. **ATT-9.19: confirmed, the test gap and the case gap both.** items.workphase.test.ts "ATT-9.19: no detach is refused for want of a workphase: when the former ancestor shows none, the first applies" runs with D made Backlog, made Done, and Active with no workphase. For each:
      - R is moved to W3 first, and the Given reads R in W3 and D, A and X with no workphase. So the first workphase, W1, can't be the root's.
      - The detach and the reparent to root, by move and by PUT, each answer 200, with X Free and Active in W1. So does the new detach under B, a top-level item in W3, by move and by PUT.
      - A detach naming W3 lands in W3, and one naming null leaves X Active with no workphase.

      The case is proved whole.

      **ATT-9.20, third clause: still a gap (the Given only).** "ATT-9.20: a detach that also reparents, naming no workphase, …" has a bare variant. It now moves R to W3, reads D with no workphase, and lands X Active in W1. But it checks only the 200 of R's move, never R's workphase. If R stayed in W1, the test would still pass, and it couldn't tell the root's workphase from the first one again. Fix: read R's row after the move (`getRow(bare.r.id).workphaseId` is W3), as the ATT-9.19 test does. ATT-9.20's other clauses are proved, as pass 6 found.

  11. **ATT-12.10: confirmed.**
      - tests/helpers/apiWriteScenario.ts now lists `workphaseId` in the item edit's fields, as a nullable reference.
      - So apiRequestValidation.spec.ts "ATT-12.10: each read field refuses other JSON types without conversion, strings retain their values and nullable fields clear" sends `7`, an object, and a one-element array holding W1 for the edit's workphaseId. Each must answer 400 naming workphaseId and the string type, with every stored row unchanged.
      - The nullable-fields step now clears the edit's workphaseId and reads it back null. It then files the item in W1 again by PUT, reads that back, and clears it by move. The move's clear is still asserted, so this is no regression.
      - The edit's first field is still title, so ATT-12.9's "title must be a string" check is unaffected.

      The case is proved.

  12. **Unchanged since pass 6, so its verdicts stand:**
      - **ATT-7.12: still the minor Given gap.** "A workflow-scoped position" isn't read after the detach step in items.hierarchy.test.ts "ATT-7.12, ATT-8.1: …". Nathan ruled Won't do.
      - **DRAG-4.40: still the minor Given gap.** "… B13 …" doesn't read the ghost's start slot after the zoom. B09 does, for a stationary entry. Nathan ruled Won't do.
      - **TC-7.21: still partial.** Clause 3 (moved back into P0, position null and positionScope `none`) is only in itemReparenting.spec.ts's skipped "TC-7.21: a Free item moved back under an item of a project that uses no workflow leaves the order", which doesn't count. "TC-7.21: … enters the order" proves clauses 1, 2 and 4. The clause is deferred to Story 5, and the case stays Open.
      - **DRAG-5.19: as pass 6 found.**
        - drag-5-stub-detach.spec.ts "DRAG-5.19: B18 …" is skipped and doesn't count.
        - drag-stub-column-drops.spec.ts carries the bands and both lists.
        - The lock clause rests on placement.test.ts "DRAG-5.19: a Stub that pops out to its Card's column, then to Board, …". The plan records that mapping as approved (2026-11-30).

  13. **ATT-7.9: still a gap, the no-workflow clause** ("given its project uses no workflow, the same holds, whatever its status").
      - items.hierarchy.test.ts "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow takes no position, whatever its status" is now `it.skip`, so it doesn't count. It still runs only an Active child.
      - Its `// Skipped:` comment gives the test's state (red at the detach, where the child keeps the sibling position 1). It names no plan or date, as the deferral guide asks.
      - Nathan deferred this clause and its variants to Story 5, and the case stays Open. ATT-7.9's other clauses are proved, as pass 6 found.
      - The skip only takes away the detach variant this test added to TC-2.41. TC-2.41 is still proved by items.positioning.test.ts "TC-2.41, ATT-1.18: …", so this is no regression.

  ##### Other changes since pass 6

  - **columns.test.ts, BCU-3.7: no regression.** The deleted third test asserted a range from Todo to Review, a variant the Then doesn't name. Both of the Then's clauses are still asserted:
    - "BCU-3.7: a column may be created over a range that holds a workphase named Done": the create answers 201 and covers Doing and Done.
    - "BCU-3.7: a column edited to run to the workphase named Done is accepted, and covers the range": with A's Given read, the edit answers 200, A is alone on the board, and A covers Todo, Doing and Done.

    The case is proved.
  - **BoardColumn.test.tsx (DRAG-3.31 dropped from two titles) and ItemDetailPanel.test.tsx (ATT-10.12 dropped from one): no regression.** Neither carrier counted, since both are component renders in no approved category. drag-band-contracts.spec.ts and drag-backlog-list.spec.ts still prove DRAG-3.31. item-create-cap.spec.ts "ATT-10.12: the Sheet allows adding a child that reaches exactly the item cap" still proves ATT-10.12.
  - **Given assertions added: no regression.**
    - items.positioning.test.ts "TC-2.39: a Free Backlog or Active item in a project that uses a workflow reads positionScope "workflow", whatever workphase it holds" now reads each kind's status, workphase and flag from its row before the GETs, including the foreign workphase the test wrote directly. Every kind still reads `workflow`. It still proves TC-2.39.
    - items.hierarchy.test.ts "TC-2.39: an Active item with no workphase is in its workflow's order, so a move may name an anchor for it" now reads X Free and Active in Todo before the move. The test still asserts workphaseId null, `active`, `workflow` and a position past B.
    - items.hierarchy.test.ts "ATT-8.5: an attach that clears the workphase logs the workphase change beside the hierarchy entry, …" now reads Y Active in Todo from its create response before the write that names `done`. By PUT and by move, the test still asserts the hierarchy entry, the workphase entry, and one status entry naming active and done. It still proves ATT-8.5.
  - **Reworded titles: no regression.** Each was checked against its body, which didn't change:
    - items.hierarchy.test.ts "STAT-8.5: attaching a Done Free item leaves its status and completedAt, …": the body asserts each part the new title names. It still proves STAT-8.5.
    - items.positioning.test.ts "TC-6.17: a Free Done item that leaves Done by naming a status or a workphase takes the append fallback, not the position it had before": the body asserts 7 for active, backlog and a workphase. The anchor clause stays with the second TC-6.17 test, which gives 2.5. TC-6.17 is still proved.
    - drag-band-contracts.spec.ts "DRAG-3.31: labels distinguish the empty region name from the Done and Backlog lists' and yield to its ghost": the body asserts "Move to Backlog" on the empty Backlog list, as the title now says. It still proves DRAG-3.31.
    - items.workphase.test.ts "ATT-9.21: …, and the board lists it as invalid": the body asserts that X is in `invalidItems`. It still proves ATT-9.21.
    - items.workphase.test.ts "ATT-9.22: …, is refused, and one that names none is accepted": the body asserts that a write naming null, or leaving the workphase out, is accepted. It still proves ATT-9.22.
  - **attached-children.spec.ts "BCU-5.11: a Free item left in Unknown workphase renders with its attached child only nested, never duplicated": no regression.** Only names, titles and a comment changed.
    - The Given is asserted as before: D Active with no workphase, top-level and Free, and the Stub attached with no workphase.
    - So is the outcome: D's Card is in Unsorted with the Stub inside it, and the Stub has no article anywhere.
    - Neither new title contains the other, so the not-visible check can't match the wrong article.

    It still proves BCU-5.11.
  - **itemReparenting.spec.ts, the skipped TC-7.21 test: no regression.** Only the skip comment changed. It now says "red at the move out", the test's state, and names no plan or date. TC-7.21 stands as in item 12.

  ##### Regressions
  None.

- **2026-12-01 — Code Reviewer, on the retitling round's follow-up test code.** Tree `6f5959fc87b0938e5622493a6bea292524bdc257` (the change since `21c621c3…`). Fixed after this tree: items 1 to 5 (items 6 and 7 are judgment and taste; no change). The report, word for word:

  Review of the round-3 test diff (tree 6f5959fc87b0938e5622493a6bea292524bdc257, from 21c621c3e198a3f58018b660a3d62dd2dedffe9a). The brief carried no reasons, so it was in form. I could only read, so none of the new assertions or skips was run.

  Case IDs: every ID the diff names exists in `docs/test-plans`: DRAG-3.31, ATT-10.12, BCU-3.7, ATT-9.16, ATT-1.17, ATT-1.18, ATT-1.23, STAT-8.5. The three IDs dropped from component tests (`BoardColumn.test.tsx` x2, `ItemDetailPanel.test.tsx`) are consistent with where the other tests carry them: `StatusColumn.test.tsx` and `drag-backlog-list.spec.ts` for DRAG-3.31, `item-create-cap.spec.ts` for ATT-10.12.

  **Fix**

  1. `server/tests/routes/items.workphase.test.ts:339-341` (ATT-9.19) is a dropped check.
     - Before the diff, R was in W1 and D was moved to W3, so "a Stub detached after that is filed where D is shown" could only pass if the detach used D's workphase.
     - The diff now moves R to W3 at the top of the loop. At line 340 D is also moved to W3, so a walk to the root (R, in W3) passes that last assertion as well as a walk to D does.
     - Fix: move D to a workphase that is neither R's nor the first. W2 works: `move(d.id, { workphaseId: w2.id })` and expect `w2.id`. `w2` is in `setupShownWithChain`'s return, but it isn't in the loop's destructure at line 301. Add it.

  **Stale text / nits**

  2. `server/tests/routes/items.positioning.test.ts:113` (TC-2.38). The comment reads "Y starts off 6, mid-order". The code puts Y at 2.5. Reword it, for example "Y starts at 2.5, mid-order, so a move that left it where it was could not read 6."
  3. `server/tests/routes/columns.test.ts:497-501`. After the BCU-3.7 third test was deleted, `setupWithDonePhase` still destructures and returns `review`, and no caller uses it. The plan's setup names the Review workphase, so keeping the workphase is defensible. Drop the dead return field, or leave it.
  4. `server/tests/routes/items.hierarchy.test.ts:762` (STAT-8.5). The title is accurate but very long, and it says "through the parent's reopening" where the test closes then reopens P. It could read "through the parent's closing and reopening". Taste only.
  5. `server/tests/routes/items.workphase.test.ts:371-373` (ATT-9.20 "bare"). The ATT-9.19 block asserts that R sits in W3 as a Given. This block only checks that the move returns 200. Nit: add `expect(getRow(bare.r.id).workphaseId).toBe(bare.w3.id)`.

  **Consider**

  6. Stamps that cover only part of their case. This matches what the plan routes (ATT-1.17 to the ATT-1.8 test, ATT-1.18 to ATT-7.10 and TC-2.41, ATT-1.23 to ATT-9.17), but a reader who trusts the ID gets less than the case's full text.
     - ATT-1.17 on the `items.hierarchy.test.ts:139` refusal test covers only "Free isn't a state it can leave while it has no parent". It doesn't cover `effectiveStatus` equal to `status`, or the `positionScope` cases.
     - ATT-1.23 on the `items.workphase.test.ts:220` detach test covers the detach half only. Its title doesn't mention `positionScope`, which the diff added.
     - ATT-9.16 on `boards.test.ts:545` checks the `attached` list and `invalidItems`. It doesn't check a Stub rendered in D's Card.
  7. `tests/ui/drag-band-contracts.spec.ts:230`. The title "…from the Done and Backlog lists' and yield to its ghost" is true but awkward ("lists'" and "its"). A plainer wording is "from the Done and Backlog lists' names". Taste only.

  **Verified, no finding**
  - The skip comments (`items.hierarchy.test.ts:437-438`, `itemReparenting.spec.ts:141-142`) are in the `// Skipped:` form `.claude/guides/deferral.md` asks for. They name state only, and the case ID stays in the title. `itemHierarchy.ts` bears out the claim: with no workflow, a detach and a move out leave `position` alone (lines 554-555).
  - `apiWriteScenario.ts` adds `item edit` `workphaseId`, nullable. Every importer is unaffected.
    - `apiRequestValidation.spec.ts` ATT-12.1 counts writes, not fields.
    - ATT-12.9 uses `fields[0]`, which is still `title`.
    - `apiRequestReferences.spec.ts` and `itemUnreadFields.spec.ts` don't read `fields`.
    - `PUT /items/:id` reads `workphaseId` through the hierarchy shape (`routes/items.ts:196-206`).
    - In the ATT-12.10 clear loop, the new field clears first. The order of the later clears means the added "stays null" assertion is true, and the re-file to W1 afterward is sound.
  - The `attached-children.spec.ts` renames are consistent. No stale references to the old names remain outside the archived plan text.
  - The TC-6.17 and TC-2.12 title and assertion changes match their bodies.
  - The added Givens are all asserted.
  - The deleted BCU-3.7 third test leaves the two remaining tests as full coverage of the plan case.

  Reviewed tree: 6f5959fc87b0938e5622493a6bea292524bdc257

- **2026-12-01 — Code Reviewer, confirming review of the fixes above.** Tree `eeeab0d83fdfd38cb0c9681a49c60f89be719ad7` (the change since `6f5959fc…`, a fresh reviewer). The report, word for word:

  No findings. This is a confirming review of the working tree eeeab0d83fdfd38cb0c9681a49c60f89be719ad7 against the diff from 6f5959fc87b0938e5622493a6bea292524bdc257. The brief carried no reasons, so it was in form. I read all four changed files around each hunk, `fixtures.ts::workflowWithPhases` and `setupWorkflow`, and `code-comments.md` and `comment-truth.md`.

  **columns.test.ts (`setupWithDonePhase`)**
  - Dropping `Review` leaves Todo, Doing and Done.
  - Only the two BCU-3.7 tests use the setup. They destructure `todo`, `doing` and `done`, and nothing else in the file uses `review`.
  - Both tests still prove their titles. The first covers `[doing, done]` and the second extends a column to Done and covers `[todo, doing, done]`. Neither needed a later workphase.
  - The rewritten comment is true. `workflowWithPhases` creates no columns and the board starts empty.

  **items.hierarchy.test.ts (STAT-8.5 title)**
  - "the parent's closing and reopening" matches the loop that sets P to done, then active, and asserts X's `completedAt` stays `t`. The title's other claims (live or done parent, detach, Active Stub reading Done) still match the assertions.

  **items.positioning.test.ts (TC-2.38 comment)**
  - "Y starts at 2.5, mid-order" now matches `setItemPosition(y.id, 2.5)`. The earlier "starts off 6" was wrong, so this fixes a stale comment. The assertion of 6 after F still can't pass by leaving Y where it was.

  **items.workphase.test.ts, ATT-9.19**
  - `w2` is now destructured and used only in the last block, which runs only for the `Active with no workphase` case. The unused `w2` in the Backlog and Done iterations is harmless.
  - The last block moves D to W2 and asserts the 200. It then asserts the detached Stub files at W2. W2 is neither R's workphase (W3, asserted in the Given) nor the first (W1).
  - The check can't pass by walking to the root or by taking the first workphase. The earlier W3 check could pass if the file-by-D logic fell through to R's workphase, so the change tightens it.
  - D is Free and Active at that point, so the move to W2 is legal. The updated comment, "neither R's nor the first", is true.
  - The Givens are asserted: R in W3, and D, A and X holding none.

  **items.workphase.test.ts, ATT-9.20**
  - The added `expect(getRow(bare.r.id).workphaseId).toBe(bare.w3.id)` asserts the Given the comment states ("R is moved to W3, so the first workphase isn't the root's"). The move's 200 alone didn't prove it.
  - The bare case's result of `w1` is distinguishable from R's W3 and from B's W3.
  - In the shown and drifted loop, the result `w2` is distinct from B's W3 and from the drifted W1. The title and comments match the assertions.

  **`setupShownWithChain`**
  - It still asserts A and X hold no workphase, and its header comment matches what it builds.

  **Rule checks**
  - The diff adds no provenance, history, wiki pointers, directives or `.claude`/`AGENTS.md` names.
  - The case IDs ATT-9.19, ATT-9.20, STAT-8.5, TC-2.38 and BCU-3.7 are unchanged and sanctioned.

  Trees reviewed: 6f5959fc87b0938e5622493a6bea292524bdc257 to eeeab0d83fdfd38cb0c9681a49c60f89be719ad7.

- **2026-12-01 — Test Reviewer, confirming pass 8 (confirm), on the fixes to pass 7 and the Code Reviewer's.** Tree `eeeab0d83fdfd38cb0c9681a49c60f89be719ad7`; the last pass (7) judged `6f5959fc87b0938e5622493a6bea292524bdc257`. The BCU-3.7 regression was mine (the Code Reviewer's item 3, applied) and was undone after this tree; the next pass checks it. The verdicts, word for word:

  Test Reviewer: second confirming pass, tree eeeab0d83fdfd38cb0c9681a49c60f89be719ad7. My last pass judged 6f5959fc87b0938e5622493a6bea292524bdc257. The repo root is c:\Users\natha\Dev\KanbanApp, and the four files are in `server/tests/routes/`.

  **Result:** ATT-9.20's last gap is closed, and the ATT-9.19 change keeps every clause. There's one regression, in BCU-3.7: dropping Review from `setupWithDonePhase` moves the tests off the case's Given in a way that matters (below).

  **Brief:** in form, except for one reason. It says "neither remaining BCU-3.7 test used Review". I judged that change from the before-and-after and the Then alone.

  ##### Earlier gap and change

  1. **ATT-9.20, third clause: confirmed.** items.workphase.test.ts "ATT-9.20: a detach that also reparents, naming no workphase, files the item by the workphase it was shown in before the write" now reads `getRow(bare.r.id).workphaseId` as W3 after R's move, before the detach. D is still read with no workphase. With R known to be in W3, X landing Active in W1 shows that the first workphase applied, not the root's. The Given is asserted, and ATT-9.20 is proved whole.

  2. **ATT-9.19: no regression.** items.workphase.test.ts "ATT-9.19: no detach is refused for want of a workphase: when the former ancestor shows none, the first applies".
     - The last step now files D again in W2, not W3, and expects the detached Stub in W2. W2 is neither R's workphase (W3) nor the first (W1), so this step now tells all three apart. Before the change, W3 was also R's workphase.
     - The step goes beyond ATT-9.19's Then, and no clause depends on it.
     - Every clause pass 7 confirmed is asserted as before:
       - the Given (R in W3; D, A and X with no workphase);
       - the detach, the reparent to root and the detach under B, by move and by PUT, each landing Active in W1;
       - the detach naming W3, and the one naming null.

     The case is still proved whole.

  ##### Other changes

  - **items.hierarchy.test.ts, STAT-8.5's title: no regression.** "STAT-8.5: …, through the parent's closing and reopening and the item's detach, …" matches the body, which didn't change: P is set to done and then to active, and X's completedAt is still t after each. It still proves STAT-8.5.
  - **items.positioning.test.ts, TC-2.38: no regression.** Only a comment changed ("Y starts at 2.5"). Y is still pinned at 2.5 before the move after F, and the move still has to read 6. It still proves TC-2.38.
  - **columns.test.ts, BCU-3.7: a regression (the Given).** The case's Given is a workflow with Todo, Doing, Done and Review, in that order. `setupWithDonePhase` now builds Todo, Doing and Done only, so Done is the workflow's last workphase. That changes what the two tests can catch:
    - "BCU-3.7: a column may be created over a range that holds a workphase named Done" still asserts a 201 and covers `[Doing, Done]`.
    - "BCU-3.7: a column edited to run to the workphase named Done is accepted, and covers the range" still asserts a 200 and covers `[Todo, Doing, Done]`.
    - With Review after Done, those covers also showed that each range stops at Done. Now a range that ran on to the workflow's end would read the same, so "covers Doing and Done" and "covers Todo, Doing and Done" no longer exclude the workphase after Done.
    - Neither test named the `review` variable, but the workphase was part of the Given that both covers assertions are read against.
    - Fix: put Review back in `setupWithDonePhase`, after Done. The helper doesn't have to return it.

  ##### Regressions
  - BCU-3.7, as above: both columns.test.ts BCU-3.7 tests no longer follow the case's Given, so their covers assertions can't tell a range that stops at Done from one that runs to the workflow's end.

- **2026-12-01 — Test Reviewer, confirming pass 9 (confirm), on the BCU-3.7 setup restored.** Tree `3e1d9e6688e09e6fe8aa86a870e70240acde3181`; the last pass (8) judged `eeeab0d83fdfd38cb0c9681a49c60f89be719ad7`. The verdicts, word for word:

  Test Reviewer: third confirming pass, tree 3e1d9e6688e09e6fe8aa86a870e70240acde3181. My last pass judged eeeab0d83fdfd38cb0c9681a49c60f89be719ad7. The file is c:\Users\natha\Dev\KanbanApp\server\tests\routes\columns.test.ts.

  **Brief:** in form. It names the change and gives no reasons.

  **BCU-3.7: confirmed, so the regression is closed.**
  - `setupWithDonePhase` builds Todo, Doing, Done and Review again, in that order, which is the case's Given. It still returns only board, todo, doing and done, and its comment now says the workphase after Done is what a range that stops at Done leaves out.
  - Review comes after Done, so a range that ran on to the workflow's end would add Review and fail both exact covers checks:
    - "BCU-3.7: a column may be created over a range that holds a workphase named Done": 201, covers exactly `[Doing, Done]`.
    - "BCU-3.7: a column edited to run to the workphase named Done is accepted, and covers the range": A's Given is read as `[Todo, Doing]`. The edit answers 200, A is alone on the board from Todo to Done, and it covers exactly `[Todo, Doing, Done]`.
  - Both of the Then's clauses are asserted under the case's Given. BCU-3.7 is proved whole.

  **Regressions:** none.

- **2026-12-02 — The coverage review (four Test Reviewers, by catalog folder), its confirming passes, and a Code Reviewer on the gap tests.** Tree `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6` for the review (the tests of the green run's tree `3e1d9e6688e09e6fe8aa86a870e70240acde3181`), then `2d005c365091a44439b662e4edfbdd8315ac13b3`, `f96bfe938da301c3b5c7df8b681403243809ca56` and `cf8de2810e416979dd398014ac5dec4dbc99bcd1` for the confirming passes. Every report is saved word for word in `docs/audits/coverage-review-story-1-status-model.md` (Parts A to D, then its Follow-up section), which the Reconciler's two writes cite. The review ran in four parts, not one, since a single reviewer can't hold 119 changed test files and about 170 cases; each part judged its own catalog folders. Outcome: the Scope cases it proved were written `Automated` in the first write (the four Reconcilers' reports give the counts per part); 16 test gaps found and fixed (STAT-1.4, STAT-3.5, STAT-6.2, STAT-8.1, BCU-1.12, BCU-8.3, TREE-10.16, ATT-5.18, ATT-9.22, TC-6.18, TC-6.19, TC-6.20, TC-7.24, TC-2.45, TC-2.46, DRAG-3.34), each confirmed (the Test Reviewer's passes: Part A twice, B once, C three times, D once); the Code Reviewer found no bug in the gap tests and four unasserted Givens, which I fixed. The coverage report finds no lost coverage, no stale Automation line and no case with two statuses. Every open verdict in this log is answered in the saved report's Review Log Answers. Nathan's Triage items are above.

- **2026-12-02 — Test Reviewer, confirming pass 10 (confirm), on the title round after the coverage review.** Tree `916f3e48dc6dea69aa56124948cb29d84c6a8a12`; the last pass judged `cf8de2810e416979dd398014ac5dec4dbc99bcd1`. A fresh Test Reviewer, over the seven files this round changed. The verdicts, word for word:

  Result: all three items are confirmed. There is no regression, and every case keeps the carriers that were counted for it.

  **1. STAT-4.8: Confirmed. It stays proved whole, by both carriers.**
  - **The Given, "top-level item `R` in `Review`, so the root's workphase is neither the first one nor `D`'s, a detached child `D` of `R` in `Doing`, and `A`, attached to `D`":**
    - `server/tests/routes/items.workphase.test.ts` "STAT-4.8: a child created detached is a Free create: it takes no workphase from its parent" moves R to W3 (Review) and checks the 200. It then reads the rows before any create: R is `{parentId: null, workphaseId: w3}`, D is `{parentId: r, isAttached: 0, workphaseId: w2}`, and A is `{parentId: d, isAttached: 1}`. The rows show D still in W2 after R's move.
    - `tests/api/itemStatusCreate.spec.ts` "STAT-4.8: …" seeds R in `setup.review` and reads it back through `GET /items/:id` as `{parentId: null, workphaseId: review}`. It reads D as `{parentId: r, isAttached: 0, workphaseId: doing}`, and A's create answer shows `isAttached` 1.
  - **"`Y` is a detached child of `A`, Backlog, with no workphase: it takes nothing from `A` or `D`":** both carriers assert `parentId`, `isAttached: 0`, `status: 'backlog'` and `workphaseId: null` for the bare create, under A and again under D.
  - **"`Y` is Active in `Todo`, `WF`'s first workphase, not `Doing`, where `D` is, or `Review`, where `R` is":** both carriers assert `status: 'active'` with `workphaseId` equal to the first workphase (`w1` / `setup.todo.id`), under A and again under D. Todo, Doing and Review are three separate workphases, and R now sits in the third. So this exact match rules out a Y in Review or in Doing, and a Y filed by R's workphase or by D's.
  - **"When the same creates are made under `D`, then the outcomes are the same":** both carriers loop over `[a, d]`.
  - The coverage review's case gap ("the Given puts R, the root, in Todo") is closed in both carriers. Nothing that was proved is lost.

  **2. Title-only changes and dropped IDs: Confirmed. No counted carrier is lost.**
  - **`items.status.test.ts` "STAT-5.3, STAT-5.5: workphaseId null names none, and active with it leaves an Active item with none":** the body is unchanged and the title says what it does.
    - It proves exactly what it proved before: STAT-5.3 and STAT-5.5 in part. The surface tests in `tests/api/itemStatusEditsAndMoves.spec.ts`, "STAT-5.3: …" and "STAT-5.5: …", still prove each case whole.
    - Dropping STAT-5.4 loses no carrier. Pass 1 found that this test proved none of STAT-5.4 ("sends active + null to an item already Active"). STAT-5.4's counted carrier, `itemStatusEditsAndMoves.spec.ts` "STAT-5.4: …", is untouched.
  - **`items.status.test.ts` "STAT-10.1: filing an item in a notifying workphase raises one, and a change of status raises none":** the body is unchanged and the title says what it does.
    - This test does not prove STAT-10.1. That was true before the change too. It files a Backlog item in Review, where the Then's `U` is "Free Active item `U` with no workphase". It asserts neither "a write moves `X` to `Review`" from Doing nor "moves `X` from `Review` to `Doing`, or to `Todo` … none is raised". STAT-10.1 stays Planned, with no carrier counted.
    - Dropping STAT-10.3 loses nothing. The case is Planned with no Automation line, and the coverage review found that this test asserts none of STAT-10.3's Then.
  - **`items.status.test.ts` "an item created in a project that uses no workflow holds no position, where one in a workflow project is placed first":** the new title matches the body. That is a create in a fresh workflow project at position 1, and a create in a project with no workflow at `{position: null, positionScope: 'none'}`. The old title claimed moves in and out that the body never made. The test carries no ID, so counting doesn't change.
  - **`boards.test.ts` "TC-2.39, BCU-5.8: lists an Active item whose workphase was deleted as an invalid item, still in the workflow order":** the new title matches the body. That is the id in `unsorted.invalidItems`, `needsAttention` true, and a read of `{status: 'active', workphaseId: null, positionScope: 'workflow'}`. The IDs are unchanged, so counting doesn't change.
  - **`items.positioning.test.ts` "TC-5.5: excludes a done item from a reindex of the workflow's scope":** the new title matches the body and TC-5.5's Then ("when the workflow's scope is reindexed … the done item still has no position, and nothing else about it changes"). The body is unchanged and still proves the case.
  - **`client/src/components/StatusColumn.test.tsx`, the two retitled `it.each` tests:** each title says what its test does. Apart from the dropped ID, the wording is unchanged.
    - In the first, "bottom" names the zone. The test reads the one "Move to %s" label and the absence of "Move Top" and "Move Bottom", but not where the zone sits.
    - The coverage review never counted these two tests ("Not counted: the `StatusColumn.test.tsx` DRAG-3.31 tests").
    - DRAG-3.31 still rests on its surface carriers: `drag-band-contracts.spec.ts` "DRAG-3.31: labels distinguish …", "DRAG-3.31, DRAG-3.33: empty Done list one-zone height …", and `drag-backlog-list.spec.ts` "DRAG-3.31: the Backlog list names its single zone …". All three are still present.

  **3. DRAG-5.18 and DRAG-5.19 in `client/src/components/workflow/dragRequest.test.ts`: Confirmed. The fixtures are now consistent with the cases, and there is no regression.**
  - **"DRAG-5.19: append names no place among others, …":** the placement now names `status: 'active'` with `w2`. The expected requests are `{workphaseId: 'w2', status: 'active', isAttached: false}` for `append` (no anchor) and the same plus `anchorId: 'C', side: 'after'` for `last`. That matches the case's "`status: active` with `C2`'s entry workphase, with the band's anchor and side, or no anchor for the middle band". The carried Stub is `active(null)`, which holds no workphase, as an Attached item must (wiki item-attachment §2a). This closes the coverage review's Test Quality Concern 2.
  - **"DRAG-5.18: detaching in place names the Card's workphase and Active anyway, whatever the Stub's own status":** the Stub is now `{workphaseId: null, status: 'backlog'}`, which is consistent with §2a ("A write that leaves an item Attached leaves it with no workphase"). The expected request is unchanged: `{workphaseId: 'w1', status: 'active', isAttached: false, anchorId: 'Q', side: 'after'}`, matching "the request names `status: active` and `W3`, the workphase `P` is shown in". This closes Concern 4.
  - Neither test is counted for its case.

  I read the files as they are on disk now, and they match the after side of the patch.

  Tree reviewed: 916f3e48dc6dea69aa56124948cb29d84c6a8a12

  **Routing (QA Engineer):** nothing for the Test Planner or the PO. The coverage report on the final tree shows one stale Automation line, STAT-5.4's `items.status.test.ts`, which the Reconciler's write removes.

- **2026-12-02 — Code Reviewer, on the title round's test-only diff.** Tree `916f3e48dc6dea69aa56124948cb29d84c6a8a12`, the change since `cf8de2810e416979dd398014ac5dec4dbc99bcd1`. The report, word for word:

  Review of tree 916f3e48dc6dea69aa56124948cb29d84c6a8a12, the diff since cf8de2810e416979dd398014ac5dec4dbc99bcd1. I read the patch, the surrounding code and tests, the two comment guides, the three area `AGENTS.md` files, and the test-plan cases. I searched for each changed title and each name left behind. The brief carried no reasons for the changes. Nothing is committed and I wrote nothing.

  **Fix**

  1. `c:\Users\natha\Dev\KanbanApp\client\src\components\StatusColumn.test.tsx:66-79`: the second `it.each` is wrapped where Prettier now keeps it on one line. This is a format-check failure, not a comment problem.
     - Dropping the `DRAG-3.31: ` prefix shortens the title to 84 characters with its quotes.
     - The joined line `  ] as const)('an empty list names itself too, and the label gives way to the incoming ghost (%s)', (status, name) => {` is 119 characters. I counted it from line 70, which is 89 characters, so I did not run Prettier.
     - The root `.prettierrc` sets `printWidth` to 120, so the whole call fits on one line.
     - The first `it.each` (line 58) is already on one line.
     - Fix: run `npm run format` on the file, or join the call by hand.

  2. `c:\Users\natha\Dev\KanbanApp\server\tests\routes\items.positioning.test.ts:990` and `:903`: the diff renames the TC-5.5 title away from "active-scope", but the same term is left behind.
     - Line 990 reads "The reindex ran over the workflow's active scope…".
     - Line 903 is `describe('multi-workphase active-scope reindex'…)`. It wraps the TC-5.5 test.
     - The scope the test exercises is the workflow's scope, which holds Backlog and Active items. The new title says "the workflow's scope", so the comment and the `describe` now contradict it.
     - Fix: say "workflow's scope" in the comment at 990. Rename the `describe` too, or leave it if you treat it as a separate name.

  **Judgment call**

  3. `c:\Users\natha\Dev\KanbanApp\server\tests\routes\items.status.test.ts:221`: dropping STAT-5.4 from the title leaves the test plan out of step.
     - The title still says "and active with it leaves an Active item with none". The body asserts that at lines 226-229, which is the STAT-5.4 case's own claim.
     - STAT-5.4's `Automation test:` line in `docs/test-plans/item-status/stat-5-an-edit-or-a-move.md` still lists `server/tests/routes/items.status.test.ts`. No title in that file carries `STAT-5.4` any more.
     - Dropping the ID is defensible, because the case uses items `D` and `B` (Done and Backlog) and checks `invalidItems`, and this test uses an Active item and checks neither.
     - If you keep it dropped, hand the plan owner a line to remove that file from STAT-5.4's automation list. The test plans aren't ours to edit.
     - Otherwise restore the ID.
     - The same rule makes the `STAT-10.3` drop at line 477 fine. STAT-10.3 lists no automation test, and the body still asserts what the title says.

  4. `c:\Users\natha\Dev\KanbanApp\client\src\components\workflow\dragRequest.test.ts:268-272`, the DRAG-5.18 title: "detaching in place names the Card's workphase and Active anyway, whatever the Stub's own status".
     - The origin item is now `{workphaseId: null, status: 'backlog'}`. That is a legal Stub state, where the old `w1` with Backlog was not.
     - The test no longer shows a detach naming the workphase when the Stub already holds the same one. Nothing else in the file covers that: DRAG-5.17 and DRAG-5.19 both change the workphase.
     - The code names `placement.workphaseId` unconditionally in that branch (`dragRequest.ts` `requestFor`), so nothing is wrong. The "anyway" is just now proved only for status.
     - Rewording the title is optional.

  **Checked, no findings**

  - `dragRequest.test.ts` DRAG-5.19: the placement and both expectations now carry `status: 'active'`, which matches the detach branch of `requestFor`.
  - STAT-4.8 in `items.workphase.test.ts` and `tests/api/itemStatusCreate.spec.ts`:
    - R now sits in W3 (Review). The `move` call and the Given lines agree with the new setup. In the Playwright spec, `setup.review` exists in `seedStatusSetup`.
    - The header at `items.workphase.test.ts:21` ("`r` is top-level in w1") still describes the fixture, which is true.
    - The STAT-4.8 case text in the test plan already says "`R` in `Review`".
  - `boards.test.ts` TC-2.39 / BCU-5.8: the new title matches the body's `invalidItems` and `positionScope: 'workflow'` assertions.
  - `items.status.test.ts:713`: the new title matches the body, which checks a bare-project create and a workflow-project create.
  - The `DRAG-3.31` IDs dropped from `StatusColumn.test.tsx` are not named anywhere in the file's comments or in the test plans as carried by that file.

  Tree id reviewed: 916f3e48dc6dea69aa56124948cb29d84c6a8a12

  **Action (QA Engineer):** finding 1 fixed (`prettier --write`, a re-indent of the one call). Finding 2 fixed: the comment now says "the workflow's scope" and the `describe` is "multi-workphase workflow-scope reindex". Finding 3: the ID stays dropped, as Nathan ruled; STAT-5.4's Automation line is the Reconciler's, and the coverage report names it as stale. Finding 4: left. The title is accurate for what the test now proves, since the Stub holds no workphase and the placement names the Card's.

## Amendments

- **2026-11-21 — the migration's Q2 closed (Nathan).** Wiki api-standards §1 and §2.2 set the message policy this story would have decided: a refusal's message names the field, and a type refusal's names the type it takes, rather than a library's default. The status field follows it.
- **2026-11-21 — OQ1 went back to the API contract migration (Nathan).** Its post-migration story's Batch 4 refuses a request field of the wrong type with a 400, so a create's `isAttached`, the workphase flags and a board's `showAttachedChildren` are checked there, before this story. `isTerminal` still retires here under G5.
- **2026-11-20 — six items from the API contract migration's triage (Nathan).** OQ1, OQ2, OQ3, OQ5, OQ10 and Q2 joined the Inbound deferrals. Each sits in code this story rewrites.
- **2026-11-12 — D4 and D6 ruled (Nathan).** This story takes the board's minimum, and the migration's destructive half moves to the epic's Story 7, with the templates' "Done" phases dropped here. The Goal, Out of scope, D2's table, Phase 3 and Phase 5 changed to match, and the roadmap's Stories 1, 2 and 7 were redrawn.
- **2026-11-28 — Q6 partly ruled (Nathan).** A Backlog–Active transition alone keeps a Free item's board position in both directions. Story 3 will decide whether to add a separate sibling position.
- **2026-11-28 — ATT-5.11 handoff (Nathan).** Cross-Project Item Moves owns the reparent question so it can be settled independently of the optional Sheet dropdown.
- **2026-11-28 — D1 and project membership (Nathan).** Keep Inbox for the view and Unsorted and its badge for the board. D5 now covers creating an item without a project and the project requirement for Active. Removing the seeded `quick` template has a separate story.
- **2026-11-28 — Revised project rule and tracking names (Nathan).** The project prerequisite for Active is withdrawn. Selecting Workflow tracking requires an effective workflow. Quick and Workflow are the two values, and No Project and No Workflow are the filter labels. The field name and the fallback when a workflow becomes unavailable remain open.
- **2026-11-28 — Tracking field name (Nathan).** D1 adopts **Tracking** for the UI label and `trackingMode` for the API field.
- **2026-11-28 — Naming changes land with the feature that uses them (Nathan).** Story 1 owns the shared vocabulary, the Unknown workphase group and the status/workphase distinction in activity history. Story 5 owns the Tracking control and API field. Q17 can bring storage forward.
- **2026-11-28 — Architect's post-migration review.** Phases now use the shipped Zod contract, generated artifacts, MCP adapters, current compatibility suites and story-close order. D5 calls out the existing empty-workflow and detail-read cases. Product rulings remain in Phase 0.
- **2026-11-28 — Status names and Free position scope (Nathan).** D1 names Backlog, Active and Done. D3 groups Free Backlog and Active items by their project’s effective workflow, including a missing or foreign workphase. D2 compares the workphase, tracking and detach choices. D5 follows this discussion.
- **2026-11-28 — D2 and D3 ruled (Nathan).** Clear the phase on leaving Active or attaching, preserve tracking, and use D2's destination order on detach. The upgrade appends eligible legacy items with no comparable position by creation time, then ID, within each effective workflow.
- **2026-11-28 — D5 status on detach (Nathan).** Detaching through the attachment toggle keeps the child's own status. The parent's contribution to effective status ends when the child becomes Free.
- **2026-11-28 — D5 attached-status writes (Nathan).** The API accepts a child's own status earlier than the parent's effective status. This choice is available through the API only.
- **2026-11-28 — D5 status response fields (Nathan).** Item reads and write responses include the server-computed `effectiveStatus` alongside the item's own `status`, including for children returned without their ancestors.
- **2026-11-28 — D5 storage and write validation (Nathan).** Store a non-null status with a Backlog default. Item create, update and move accept optional status and reject an invalid value with 400. G14 supplies Active on a workphase-only create.
- **2026-11-28 — D5 create conflict (Nathan).** A create naming a workphase with explicit Backlog or Done returns 400. The message explains that workphases apply only to Active items.
- **2026-11-28 — D5 empty workflow (Nathan).** Active is allowed in an owned or inherited workflow with zero phases. The item behaves as Quick regardless of saved mode. Workflow tracking requires at least one phase.
- **2026-11-28 — D3 empty-workflow ordering (Nathan).** The effective workflow ID continues to scope Free Backlog and Active positions even while the workflow has zero phases.
- **2026-11-29 — Migration and epic end state clarified (Nathan).** The old terminal flag is an input to the one-time status backfill. Story 7 completes its removal within Epic 4. The proposed starting statuses for existing items remain open in D5.
- **2026-11-29 — D5 ruled, and D4's minimum takes a Backlog column (Nathan).**
  - **Backfill:** attached items are stored `active` too, so no item starts as Backlog.
  - **Completion:** `completedAt` follows an item's own status, attached or not.
  - **Notifications:** Story 1 adds no notification rule.
  - **PUT and move:** PUT takes the item's own values, workphase included, and move adds placement relative to another item. G14's workphase rule applies to update and move.
  - **Reads:** item detail returns `effectiveWorkflowId`, and the workflow read splits into the workflow and its item list.
  - **The Backlog column:** a Free Backlog item had nowhere to show on the board until Story 2, so Story 1's board takes a minimal Backlog column.
  - **New tech-debt stories:** two take the HTTP verb convention and the item list's filters.
  - Out of scope, Scope, Phase 0, the guidance for Phases 2–5, the Code map and Open questions changed to match.
- **2026-11-29 — Architect's sweep after Phase 0.**
  - **Header:** says the work Story 1 waited on is complete.
  - **Scope:** adds item-attachment §9, item-positioning §7.4, ATT-1.15, TC-7.10 and the BCU-5 cases. It notes that no wiki page describes the item and workflow reads yet.
  - **D5:** gains a child-create bullet derived from G14 and G10, for Nathan to confirm.
  - **Phases 1–6:** carry D5's reads, the Backlog column, the refusals the primitive drops or replaces, the Playwright helpers that build Done from a template phase, and the `server/AGENTS.md` route table.
  - **The Inbound OQ5 entry** says D5 closes it.
- **2026-11-29 — D5's child create ruled, and a general rule for requests (Nathan).** Both parts of the child-create bullet stand. Nathan set the rule they follow: a request missing information takes the default, and a request with contradicting information is refused. It's the roadmap's G22, and Phase 1 hands it to wiki api-standards.
- **2026-11-29 — Phase 1's shape (Nathan).**
  - **Story 1's slice only.** Phase 1 writes the rulings this story builds, plus Tracking's definition and names. The roadmap's later-story rulings (G8's Backlog choice, G11's UI half, G12, G13, G16–G19, the stored Tracking choice and Q17's mode changes, G21's recovery) went to stubbed plans: [Story 2](story-2-board-under-status-model.md), [Story 4](story-4-stub-checkboxes.md), [Story 5](story-5-free-quick-items.md), [Story 6](story-6-self-completing-quick-item.md) and [Story 7](story-7-migration-cleanup.md). Story 3's placeholder is unchanged.
  - **The page is `item-status`.** The Test Planner's folder takes the same name. Workflow reads go in wiki boards-columns-unsorted §3 and project-tree §10, not a page of their own.
  - **A mid-phase stop.** Nathan reviews `item-status` and api-standards §2.3a before the other pages are written.
- **2026-11-29 — PO deductions in `item-status` and api-standards §2.3a.** Each follows from rules already ruled, and none adds something a user would see that no rule states.
  - **Tracking in effect (item-status §2.3)** is derived until Story 5 stores a choice: Attached, or a workflow with no workphase, or no project, is Quick; otherwise Workflow. From G7, G10, G21 and D5.
  - **An explicit `workphaseId: null` names none (§4.2, §4.3).** It doesn't make a Backlog or Done item Active, since only a named workphase does. `status: active` with `null` leaves an Active item with no workphase, where leaving the field out takes G6's first workphase. From wiki row-references §2, item-attachment §2a, G6 and G14.
  - **A workphase held outside Free and Active means nothing (§2.1).** The wire isn't promised `null` for it. From D2 and D6's "readers ignore", and Story 7's clearing.
  - **A status-only edit or move is valid, and a status is the fifth thing a move can name (§3.2).** From D5. Wiki item-positioning §2.2 carries the list when the other pages are written.
  - **Activity and notification wording (§7).** Each of a write's two changes, status and workphase, records its own entry. A cleared workphase reads `Moved from "<name>" to no workphase` (OQ3). A notification names the title the write leaves (OQ2). A status change raises none (D5).
  - **Where a write that names an anchor for an item left with no order is refused:** wiki positioning §2's "isn't in the entry's resulting scope", applied to Done and to an item with no effective workflow. Written with item-positioning's pass.
  - **G22 is api-standards §2.3a,** a new section between §2.3 and §2.4, with a pointer from §2.5.
- **2026-11-29 — Nathan's review of `item-status` and api-standards §2.3a.**
  - **§7.2 is all Planned until Epic 8 builds notifications.** It holds the workphase-notification rule, the title OQ2 asks for, and "a status change raises none". Epic 8's Q6 points at it.
  - **OQ2's fix is conditional (Nathan).** The notification's title only changes how a notification appears, not when or why it's raised, so the Coder builds it now if that's a quick, easy fix. The Coder and the Architect decide. If it's a modest effort, or it changes more than the text, defer the fix with all of §7.2 to Epic 8. If it lands, only the title passage's marker comes off at close.
  - **§7.1 stays, if the activity log has a proper pattern.** The Architect answers that (Open questions). Epic 7's [Q5](../epic-7-decisions.md#q5-does-the-activity-log-need-a-pattern-as-its-actions-multiply) holds the wider question of redesigning the pattern as actions grow.
  - **An Active item with no workphase and no usable workflow needs no UI.** Nathan: it's the result of an incomplete workflow configuration, the API may create it, and a board may surface it in Unsorted and `needsAttention` or show nothing. No work in this epic makes such an item findable before the Inbox epic. I read "this state" as an Active item tracked by Quick with no workphase: in a workflow with no workphase, in a project that uses no workflow, or with no project. In a workflow that has workphases, an Active item the board can't place still shows in Unknown workphase (G7). Whether Nathan meant that case too is open.
    - **Wiki:** item-status §2.3 no longer says a board ignores a missing workphase, §4.3's example drops its "no board treats that as wrong", and the Open question on what a board shows for such an item is rewritten as "may list it or may show nothing". §4.3's explicit-`null` rule stands.
    - **Plan:** D5's zero-phase bullet no longer says G7 excludes these items, and Phase 2's pair of G7 cases becomes one case plus a write-and-read check. The roadmap's G7 gains the same exception. D4's and Phase 5's "counts only a Free, Active, workflow-tracked item toward `needsAttention`" stays right for the Workflow-tracked case and is read with this.
- **2026-11-29 — ATT-5.11 ruled in both halves (Nathan), and Phase 1 written.**
  - **A project with no workflow isn't a workflow to cross.** A Free item reparented into a project that uses a workflow, from one that uses none or has no project, arrives with no workphase unless the write names one of the new workflow's. One reparented out into a project that uses none keeps its status, and the write clears its workphase and its place in an order. Two projects that use none: nothing changes. Wiki item-attachment §9, with §2a's refusal of a named workphase there and §14; item-positioning §2.1 and §7.3. Its Open question is deleted.
  - **Nathan expects to allow cross-workflow moves eventually, and to revisit this then.** Moves between two workflows that each have workphases stay refused, with re-filing in Cross-Project Item Moves. Its row 3 and acceptance, the roadmap's G9, Epic 7's Q1 and Epic 8's note now say so.
  - **Nathan's condition was that this match current behavior.** Accepting both directions does, per the hardening story. The clear on the way out is the one new behavior, and the Coder confirms the guard (Phase 4). **Why clear:** a workphase kept past the move could travel through a project that uses no workflow into a third workflow.
  - **PO deductions in the rest of Phase 1,** each from the rulings above:
    - **A detach files by the resulting status (item-attachment §2a).** A detach that names no workphase files an Active, Workflow-tracked item in the workphase its nearest Free ancestor was shown in, when it belongs to the new project's workflow, and in the first workphase otherwise. A Backlog, Done or Quick result holds none. From D2 and D5.
    - **A Stub set down by drag (board-drag-interaction §8).** In the column that holds its Card it ends Active in the workphase its Card is shown in, whatever its own status, since the gesture names that workphase (G14, D2). On the Backlog or Done column it takes that status. Only the Sheet's attachment toggle keeps the child's own status.
    - **The Backlog column is dragged as a done list (board-drag-interaction §2 rule 6, §5).** D4's minimum, a column that offers no placement by drag, gives it one band, no slot to choose, and a set-down that writes nothing. Its items keep positions, so an item dragged in previews where its kept position falls, and one with none previews last.
    - **boards-columns-unsorted gains §3a and §3b.** §3a holds the workflow's two reads, and `GET /workflows/:id/items` promises no order, since D5 states none. §3b holds the Backlog and Done columns.
    - **A move that names an anchor for an item left in no order is refused (item-positioning §2.1),** by positioning §2's "resulting scope".
    - **A Free item's order scope is its project's workflow (item-positioning §2),** from D3.
  - **Old text stays until built.** Each replaced passage keeps its text, and its Planned passage names it. At close the PO deletes what each marker names. Also revised at close: boards-columns-unsorted's Open questions on the column editor, a board out of step with its workflow and the Unsorted badge, and item-sheet's "Adding a child", which still describe terminal workphases or an Attached child's workphase.
- **2026-11-29 — Nathan's review of the Phase 1 pages.**
  - **ATT-5.11's clear is the Coder's to size.** The Coder says whether it's the app's current behavior or a small fix to match the wiki. If it looks modest, it becomes a Triage item and isn't built. The Planned passage in wiki item-attachment §9 stays until Nathan rules. Phase 4 says so.
  - **A Stub set down in a column names that column's status.** `active` with the workphase for a workphase column, `backlog` or `done` for those columns. Wiki board-drag-interaction §8 says so, and Phase 5 carries it to the client. Nathan also ruled that a Stub set down in a workphase column other than the workflow's first becomes Workflow-tracked, since the first column is the default landing zone for an Active Quick Item. That needs the stored `trackingMode`, so it's in [Story 5's stub](story-5-free-quick-items.md), and a landing-zone setting is later still.
  - **Backlog reordering.** Backlog and Active share one order (G20), and Nathan expects users to prioritize the backlog by reordering. Wiki item-positioning §2 holds the shared order, and a write that names an anchor places a Backlog item. D4's minimum column offers no placement by drag, and Story 2 adds it. The wording in boards-columns-unsorted §3b, item-positioning §7.4 and board-drag-interaction §2 rule 6 and §5 now says "offers no placement by drag" and not "takes no manual order", so it doesn't read as a limit on the order. Nathan confirmed the drag stays with Story 2.
  - **`GET /workflows/:id/items` promises no order,** which Nathan accepted. A new tech-debt story, [Ordering of the API's Item Lists](../tech-debt-stories/api-list-ordering.md), decides when the API sorts and when it promises nothing.
  - **A move that names an anchor for an item left in no order is a 400** (Nathan confirmed). Wiki item-status §4.2 now states it as a contradiction (api-standards §2.3a), beside item-positioning §2.1.
- **2026-11-29 — Phase 2: the cases written (Test Planner).**
  - **Scope's cases are filled in,** with the old-to-new IDs of every live case a new one replaces.
  - **BCU-3.2 and BCU-3.3 join the retired cases.** Wiki boards-columns-unsorted §6 drops the refusal of a column covering both done and active workphases, so BCU-3.2 is replaced by BCU-3.7 and BCU-3.3 is deleted at close, beside BCU-3.4. BCU-4.7's setup built a terminal workphase, so BCU-4.8 replaces it.
  - **ATT-1.15 is retired, with no replacement.** Its cascade goes (G10), and the stale-answer hazard it guarded has a successor that no wiki rule states yet (Triage).
  - **ATT-5.11 is finalized in place as its second half's "into a project that uses a workflow" case.** Its first half is ATT-9.22, the way out is ATT-5.16, and a move between two places that use no workflow is ATT-5.17. ATT-5.16 is in Scope only if the Coder builds the clear (Phase 4).
  - **Rules that moved pages keep their cases with the rule.** `completedAt` is wiki item-status §6 now, so TC-6.1 and TC-6.2 are replaced by STAT-8.1 and STAT-8.2, and ATT-1.12 by STAT-8.5. A detached child's create is item-status §4.1's, so ATT-9.6 is replaced by STAT-4.8 and ATT-10.3 by STAT-4.1.
  - **The Architect's follow-up.** DRAG-3.5 changes its rule, since the Backlog column has a single band as the Done column does, so DRAG-3.35 replaces it. The "non-terminal" and "active scope" wording in BCU-1.10, BCU-2's and BCU-4's setups, TC-5.5 and TC-5.13 is true in both models, so it was reworded in place and those cases keep their IDs. BCU-3's and ATT-9's setups, the three INDEX descriptions that name a terminal workphase, and the links from live cases to replaced ones change at close.
- **2026-11-29 — The Test Planner's three check-backs answered (PO).** Each is now in the wiki, so no case is held for it.
  - **An anchor is refused for a Free item only (STAT-5.7).** An Attached child keeps its place among its siblings whatever its status, so an anchor for one made Done is accepted. Wiki item-status §4.2 said "an item that ends Done", wider than item-positioning §2.1 and §6 meant. Both now say a Free item, and that an Attached item is never refused for this reason. **For the Test Planner:** STAT-5.7's Beyond-the-wiki note is covered, and its Rule line gains wiki item-status §4.2.
  - **A wrong type gets api-standards §2.2's message, and a wrong string gets the three values (STAT-3.2, STAT-3.3).** Wiki item-status §3.1 had asked both of a wrong type. The type check runs before the value check (api-standards §7), so `7`, `true`, `{}`, `["done"]` and `null` get `status must be a string`, and `"Done"`, `""` and `" done"` get a message naming `status` and `backlog`, `active` and `done`. **For the Test Planner:** STAT-3.3 can pin its message, and STAT-3.2's keeps naming the three values.
  - **A write that places nothing reindexes nothing (TC-6.19).** Positioning §6's two triggers are an insert and an append, and a write that drops or keeps a position does neither, so entering Done discloses no reindex whatever the scope holds. Wiki item-positioning §2.1 now says so. **For the Test Planner:** TC-6.19's Beyond-the-wiki note is covered, and its Rule line gains item-positioning §2.1's new passage.
- **2026-11-29 — The Architect's five stale passages (PO).** Each described the old model with no Planned passage replacing it, so each gained one. The old text stays until built.
  - **board-drag-interaction §5.** The Planned passage now also replaces the "Done columns accept attach-drops and card-drops" paragraph, since a drop on Done is a status write (item-positioning §7.4), and narrows "A positional region (1 or more real cards, not terminal)" to one that's neither the Done nor the Backlog column. That is the wiki side of DRAG-3.5.
  - **item-positioning §7.1.** A Planned passage replaces "not the workphase change, not the cascade" with the status, attachment and workphase changes, and says there's no cascade to hold back (item-status §5).
  - **item-positioning §7.4.** A Planned passage replaces the second paragraph: an Attached child holds no workphase, and keeps its position whatever its status. The rule stands, and only the wording changes. The first Planned paragraph also said the paragraph "below", and now says "next".
  - **project-tree §10.** The Planned passage now replaces "still holding the old workflow's workphases, so they show in Unsorted" whole. A Backlog or Done item holds no workphase and shows in its status's column, and only a Free, Active item that uses Workflow tracking holds an old workphase and shows in Unsorted. boards-columns-unsorted §3's passage says the same, so the two pages agree.
- **2026-11-29 — The PO's answers applied, and the stale-answer case deferred (Test Planner, Nathan).**
  - **STAT-5.7 and TC-6.19 lost their Beyond-the-wiki notes.** STAT-5.7's Rule line now cites item-status §4.2 and item-positioning §2.1 and §6, and says the refusal is a Free item's, pointing at STAT-5.6. TC-6.19's cites positioning §6 beside item-positioning §2.1, and says a write that places nothing triggers neither cause of a reindex.
  - **STAT-3.3 pins `status must be a string`** for `7`, `true`, `{}`, `["done"]` and `null`. STAT-3.2 keeps naming `status` and the three values, for the strings.
  - **The stale-`effectiveStatus` case goes to Story 2** (Nathan). It's in the Inbound of the roadmap's Story 2 entry, and the Triage item carries the ruling.
- **2026-11-29 — Drizzle's snapshots re-baselined, so `db:generate` works again (Nathan).** `server/drizzle/meta/` held only the original 0000 snapshot (`work_items` and its era's tables), because migrations 0001–0011 were written by hand. `drizzle-kit generate` diffed against it and stopped to ask whether `items` was renamed from `work_items`. Phase 3 adds `meta/0011_snapshot.json`, a snapshot of `schema.ts` as it stood after 0011, so the generator diffs against current state. A comparison of the tables the real migrations 0000–0011 build with `schema.ts` found every column and foreign key of all 17 tables the same. The one difference it reported was how `item_labels`' composite primary key is read back, which isn't a difference in the table. Stories 5 and 7 can generate their migrations. Story 7's drop of the flag columns is the one a hand-written rebuild would get wrong most easily.
- **2026-11-29 — The Architect's three questions before Phase 4 (Nathan).** None changes the wiki or a case. Each is built from what they already say.
  - **§7.1 is built here.** The log carries it: an entry's text is stored, and the Sheet shows only the text, so old entries read as recorded with no work. Two entries from one write keep their order. The one thing in the way was `status_change`, which already means both a creation and a workphase move. A status entry under it would make every old row read as a status change to anything reading the type, as the API and MCP do. So new writes take a type per meaning, and `status_change` stays only on old rows. They aren't re-typed: Epic 8 replaces `activity_log` with a new events table and says not to invest in migrating the current rows. Phase 4's Activity bullet has it. STAT-9.1–9.6 join the cases built here. Epic 7's Q5 says so.
  - **OQ2's title is built here.** It's one line and changes only the text, as wiki item-status §7.2's title passage and STAT-10.2 have it. Phase 4 makes the case common, once a PUT can name a workphase. The rest of §7.2 stays Planned for Epic 8.
  - **D4's board response takes top-level `backlog`, `done` and `attached` lists,** the Coder's lean and closer to what the UI draws. Synthetic columns were set aside: the client reads the workflow's workphases off the columns' sub-rows, a column is a stored row the column routes look up by id, and Story 2's Backlog choices are board settings. Phase 4's Outputs bullet has the shape. Phase 5 gains the client's membership rule, since the client re-derives a column from `workphaseId`, which a backfilled Done item and an Attached item still hold until Story 7.
  - **The §7.1 wording gap** on a create under a parent went to Triage.
- **2026-11-30 — The handoff applied to the wiki (PO), Phase 6.** Markers are off the built passages, and each passage one replaced is deleted, as `.claude/guides/story-done-checklist.md` step 2 has it. `npm run check:docs` is clean.
  - **Built, so unmarked:** item-status §1–§6, §7.1 and §7.2's title passage; api-standards §2.3a; item-attachment §1, §2, §2a, §6, §9 (what an attached result holds, and the arrival in a project that uses a workflow of the moving item and, once the Triage round built it, of its detached descendants; but not the clear on the way out), §10, §11, §11a and §14; item-positioning §2, §2.1, §2.2, §4, §5, §6, §7.1, §7.3 (but its last paragraph), §7.4 and §7.5; boards-columns-unsorted §2, §3, §3a, §3b, §6, §8 and §10; board-drag-interaction §2 (rule 6), §5, §6 and §8; project-tree §10; row-references §2.
  - **Still Planned, as Scope says:** item-status §2.2's second passage (Story 5), and §7.2's first and third passages (Epic 8).
  - **Still Planned, since the clear is deferred to Story 5 (Triage, ruled 2026-11-30):** item-attachment §9's passage on an item that goes out into a project that uses none, and the last sentence of its example; item-positioning §7.3's last paragraph. They stay Planned for Story 5, and ATT-5.16 stays out of Scope. **One reading, confirmed by Nathan 2026-11-30:** item-positioning §2.1's last bullet and §7.3's first sentence say such an item "holds no place" in an order, and I left them unmarked, since its `positionScope` is `none` whether or not the write drops the position it held (Triage; the Coder's account of what ships). What stays Planned is the drop of the position itself.
  - **Built since, so unmarked (2026-12-01):** item-attachment §9's passage on a detached descendant, and item-positioning §7.3's paragraph before the last. The Triage round built the descendants' arrival (ATT-5.18, `itemHierarchy.ts::arriveDetachedDescendants`). §9's paragraph says a detached descendant arrives this way whether the moving item ends Free or Attached, as Nathan ruled (Triage), and §7.3's says the same by pointing at it. The example's sentence on `C` now reads "if `X` has a detached child `C`", since the example names none.
  - **Cleared although the handoff's lists don't name them,** each in Scope or shown built by the handoff's test lines. **The Architect confirmed them (2026-11-30), with the two findings below:** boards-columns-unsorted §2, §6 and §8 (the handoff has BCU-3.2's test reversed and BCU-3.4's deleted with the refusal), board-drag-interaction §6 (the Stub specs), item-positioning §7.1 (the Architect's note, which came after Scope; added to it), item-attachment §9's passage on an Attached result (it follows from §2's bullets), project-tree §10's restatement and boards-columns-unsorted §3's passage on a project that comes to use another workflow (one rule, so the two pages agree), and boards-columns-unsorted §3a's MCP passage (Phase 4's MCP changes).
  - **PO deductions, each a passage no Planned one replaced that the status model made false.** No new rule: each follows from the passage named.
    - **item-status §7.1: a create records one entry for its creation, and one for a parent** (item-attachment §11a), and none for the status or workphase it starts with. It was the Architect's Triage item on §7.1's wording, narrowed as its lean says.
    - **item-positioning §2:** a null position means "not ordered", and "an item with no workphase at all" is one that holds no place in an order (§2). **§2.2:** `workphaseId: null` leaves the item with none, where it said it "files the item in Unsorted" (item-status §4.3, row-references §2). **§7.1:** the "Done columns" paragraph names the Done and Backlog columns, as §7.4's passage had it.
    - **item-attachment §10:** a reopened parent leaves the child reading as its own status, where it said "not-done" (item-status §5).
    - **boards-columns-unsorted §2:** MCP tools work at the level of status and workphase. **§10:** the second bullet's item is an Active one, as `invalidItems` has it. **Open questions:** the column editor, a board out of step and the Unsorted badge no longer name a terminal workphase, an Attached item's workphase or the old tooltip (Phase 1's list).
    - **board-drag-interaction's Open question on zooming into a done column** names the Backlog column too, since rule 6's passage gives it the same ghost.
    - **item-sheet's "Adding a child"** says the Attached child holds no workphase (Phase 1's list).
    - **Two section titles changed,** both for rules the cleared passages dropped: item-positioning §7.4 and boards-columns-unsorted §6. Their numbers stand.
    - **Nathan confirmed the wording of both decisions that were his** (2026-11-30): the §7.1 narrowing, and "holds no place" for an item moved out.
- **2026-11-30 — The Architect's two findings on the cleared wiki (PO).**
  - **A detached descendant keeps its workphase and position when its moving item arrives in a workflow project.** item-attachment §9 said "a Free item in the subtree" arrives with no workphase and at the end of the order, as Phase 1 wrote it, and I cleared it on the Coder's account of the moving item alone. The code applies the arrival to the moving item, and a detached descendant only has its `projectId` changed. A descendant can then carry `Doing` through a project that uses none into a third workflow, which §9's refusal exists to prevent. That reaches the API and MCP only, since a board's reparents stay in one workflow and the Sheet's parent picker lists the item's own project. **The wiki now has the rule for the moving item only, and the descendants' arrival Planned** (item-attachment §9, item-positioning §7.3), so what's unmarked is true. It's Triage (below), where Nathan ruled to build it. **Applied (2026-12-01):** the Triage round built it, so the two Planned passages are unmarked, and §9's says a detached descendant arrives this way whether the moving item ends Free or Attached.
  - **boards-columns-unsorted §10 said `invalidItems` holds only Workflow-tracked items and `needsAttention` is true whenever either list holds anything,** where the board response also lists a Quick-tracked Active item in a workflow with no workphase and leaves `needsAttention` false. §10 now says what either list holds for such an item, and whether it raises `needsAttention`, isn't a rule yet, and the Open question on that item names `invalidItems` and `needsAttention` as well. A case written from §10 can't assert either. The state is the one the Coder's Triage item on a Quick-tracked Active item raises, and its ruling stays Nathan's.
- **2026-11-30 — Triage ruled (Nathan), as the Architect recommended.** No item needs a hardening story.
  - **Deferred to Story 5** (the Inbound of the roadmap's Story 5 entry): the clear on the way out of a workflow, an Active item in a workflow with no workphase, and a Free item of a project that gains a workflow. Item-attachment §9's passage and item-positioning §7.3's last sentence stay Planned for Story 5 rather than being deleted, and ATT-5.16 stays out of Scope.
  - **Deferred to Story 2** (merged into the stale-`effectiveStatus` entry in its Inbound): a loaded Stub's `effectiveStatus` after its parent's status write.
  - **Left as shipped:** the four upgrade items. Migration 0012 has run on `kanban.db`, so a change to its SQL wouldn't reach that database.
  - **Accepted as implementation:** both lists of behavior decisions.
  - **§7.1's narrowing stands.**
  - **The PO's reading of item-positioning §2.1's last bullet and §7.3's first sentence is confirmed.** An item moved out of a workflow holds no place in an order, since its `positionScope` is `none`, whether or not the write drops the position it held.
- **2026-11-30 — The Architect's check of the passages the PO cleared beyond the handoff's lists.** Each was read against the code, and each holds:
  - **boards-columns-unsorted §2:** the MCP item tools take `status`.
  - **§6 and §8:** nothing reads the terminal flag. It's stored, stripped from every response by `workphaseOrder.ts::publicWorkphase`, and checked by no column or workphase write.
  - **§3's passage on a project that comes to use another workflow, and project-tree §10's restatement:** `routes/boards.ts` lists Free Backlog and Done items by status, and puts only Free Active items in `invalidItems`.
  - **§3a's MCP passage:** `get_workflow` returns the workflow and its workphases, and `list_workflow_items` the items.
  - **board-drag-interaction §6:** an attach-drop sends `parentId` and `isAttached` only, and the primitive keeps the status and clears the workphase.
  - **item-positioning §7.1:** a drop on the Backlog or Done list sends a status and no anchor, and the move route refuses before its transaction opens.
  - **item-attachment §9's passage on an Attached result:** `itemHierarchy.ts::crossWorkflowError`.
  - **Two findings:** the subtree's detached descendants on the way into a workflow (Triage), and boards-columns-unsorted §10 on an Active item tracked by Quick, which the PO has fixed (the PO's entry above).

## Open questions

- **Settled before Phase 4:** wiki item-status §7.1 and OQ2's title are built here, and D4's board response takes top-level lists (Amendments, 2026-11-29).
- **Settled in Phase 1:** OQ2's title and OQ3's words are in wiki item-status §7, pending Nathan's review of the page. Story 5 owns recovery when a workflow becomes usable, and the Inbox epic owns its projectless controls. Placement by drag within the Backlog column stays with [Story 2](story-2-board-under-status-model.md), as D4 has it (Nathan, 2026-11-29).
- **For Nathan, from Phase 3's Coder:** migration 0012 has already run on `server/data/kanban.db`. The dev backend runs under `tsx watch`, so it restarted on the Coder's save of `runMigrations.ts` (2026-11-29, 18:46) and applied the migration. A read-only check found it sound: 93 items, 76 Active and 17 Done, the 17 being the free items that were in a terminal phase; all 52 attached items Active; every item in a workflow's order holding its own position. No copy of the database from before the migration was taken, so the old positions of the items it placed can't be compared. Until Phase 4 lands the app writes no status, so an item created or moved on the dev stack stores `backlog` wherever it's filed. Stop the dev backend, or point it at a copy, while Phases 4 and 5 are edited: each save restarts it, and a half-written change reaches the real database.
- **Settled, Phase 4 and the QA Engineer's repair:** the Bruno request changed with the flag's removal from the workphase inputs and outputs, and `tests/helpers/apiWriteScenario.ts`, a Playwright helper and so the QA Engineer's, no longer sends or expects `isTerminal` (a search of `tests/` finds none).
- **Settled, Phase 5: C-6b did not come with the client's flag reads.** The card-list facts (covered workphases, and the status list that replaced `isTerminal`) are still derived in three places: `BoardColumn.tsx` and `StatusColumn.tsx` for the render, `dragStructure.ts::cardListStructure` for the region, and `useBoardDnd.ts::regionItems` for the release's `others` list. They agree because all three call the same selectors in `itemListOps.ts` (`getWorkphaseItems`, `getMergedColumnItems`, `getStatusItems`), as before, and Phase 5 swapped the flag for the status list in each place without merging them. C-6b stays Story 2's, as Phase 0 had it; Story 2's plan lists it for the Architect "unless Story 1 takes it", and Story 1 doesn't.
- **For Nathan, from the QA Engineer (Phase 6):** four clauses need an item holding a workphase by a direct database edit: STAT-1.2, STAT-6.3's "V" clause, BCU-7.3, and BCU-1.11's "never in Unsorted" clause. No test route does it. Options: (a) Vitest route tests, using `server/tests/fixtures.ts::setItemWorkphase` (the Test Reviewer says a route test reaches all four, and counts without approval; I write a new Vitest test only for a held-off case, once you approve it); (b) the Coder adds a test route such as `PATCH /api/test/items/:id/workphase`, and I write Playwright API tests; (c) defer them. Lean: (a). It touches no app source, and the route tests already hold the fixture. **Ruling (Nathan, 2026-11-30): (a).** The tree has internal tests titled STAT-1.2 and BCU-1.11 (`boards.test.ts`) and BCU-7.3 (`workflows.test.ts`). The QA Engineer recorded which test carries each clause in Results, and the Test Reviewer judged them whole (Review log, pass 4a; 2026-12-01).
- **Ruled, from the QA Engineer (Phase 6): TC-7.21's third clause is red, and the test is skipped.** Expected, from the Then: an item reparented back under an item of a project that uses no workflow reads `position` null and `positionScope` `"none"`. Observed through `PATCH /api/items/:id/move`: 200, `position` 7. Reproducer: the TC-7.21 test in `tests/api/itemReparenting.spec.ts`. It's the clear on the way out that the Coder's Triage item says isn't built (wiki item-attachment §9, ATT-5.16, which isn't in Scope unless built). Options: build the clear before the commit (the Coder, adding ATT-5.16 to Scope), or hold it back: skip the test and leave TC-7.21's clause for the story that builds it (`.claude/guides/deferral.md`, "Skipping a test"). **Ruling (Nathan, 2026-11-30):** skip the test; the clear on the way out is deferred to Story 5, whose Inbound already names it. Done: `test.skip` with its `// Skipped:` comment. Story 5's plan should name TC-7.21 by ID, with the skip's state, when its Inbound is moved in. Landed meanwhile: the roadmap's Story 5 Inbound names TC-7.21 and the skip (2026-11-30).
- **Defect for the Coder, from the QA Engineer (Phase 6, retitling round): a child detached in a project that uses no workflow keeps its sibling position.** Clause: ATT-7.9's last sentence ("*And given* its project uses no workflow, *then* the same holds, whatever its status": no position, `positionScope` `"none"`), with TC-2.41 (`position` null) and wiki item-attachment §11 ("takes … none when … its project uses no workflow"). Expected, from the Then: `position` null and `positionScope` `"none"`. Observed, through `PATCH /api/items/:id/move`: 200, `positionScope` `"none"` and `position` `1`, the sibling-scoped value the Stub held. Reproducer: in a project that uses no workflow, create a Free Active item `Q`, create its attached child (it takes `position` 1), then `PATCH /api/items/<child>/move` with `{"isAttached": false}`. The test, `server/tests/routes/items.hierarchy.test.ts` "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow takes no position, whatever its status", was left as written and red until Nathan's ruling, below. It looks like the mechanism of TC-7.21's third clause (nothing clears a stored position when an item ends in no order), which Nathan deferred to Story 5 with the clear on the way out (above). Options: fix it before the commit (the Coder: a detach into no order drops the position as an item made Done does); defer it with TC-7.21 to Story 5 and skip the test as TC-7.21's was; leave it as shipped, with no rule. Lean: size it with the Coder, and defer it with TC-7.21 if it shares that fix.  - **Ruling (Nathan, 2026-12-01): defer it to Story 5, with TC-7.21's third clause.**
    - **The same mechanism:** nothing drops a stored position when an item ends in no order. Nathan's 2026-11-30 reading left that drop Planned.
    - **The test:** the QA Engineer skips it with a `// Skipped:` comment naming the red clause, and keeps both IDs in its title so Story 5 finds it. **Done (QA Engineer, 2026-12-01):** `it.skip` in `items.hierarchy.test.ts`; `npm run check` no longer fails on it.
    - **The case:** ATT-7.9 stays `Open`, routed by ID to Story 5. The "whatever its status" variants (the Test Reviewer's loop, the Code Reviewer's F3) go with it.
    - **Landed:** the roadmap's Story 5 entry names ATT-7.9's clause and the skip (2026-12-01).
- **Watch, from the QA Engineer (Phase 6): old drag specs failed in the two full runs and passed on a rerun.** In the two full runs after the new tests, 12 and 14 tests of `drag-target-classification`, `drag-7-*`, `drag-8-carried-branch` and `drag-layer-transitions` failed, a different set each time, and a clean checkout of the commit failed one of them (DRAG-2.17) too. Nathan says the machine was unplugged and prone to shutting down in those runs. It was plugged in for the rerun of the six files (`tests/output/qa-p6-rerun.json`): 114 passed, 8 skipped, 0 failed, including all 14 that had failed. Nathan's ruling: not flaky for now. If any of them fails again on a machine that is plugged in and quiet, that is the proof, and it goes to a repeat bar (`--repeat-each 20`) and a fix of its aim in `dragGesture.ts`. The 14 are DRAG-2.4, 2.12, 2.17, 2.19, 2.20, 2.22, 2.23, DRAG-7.3, 7.10, 7.13, 7.16, DRAG-8.2, 8.3 and DRAG-1.17.

## Triage

- **A stale `effectiveStatus` after an older child answer** (raised by the Test Planner; touches the wiki and the test plan). ATT-1.15 is retired with the cascade it guarded. Its hazard has a successor: a parent's status write changes what its Attached descendants read, and an older answer for a child could put back an `effectiveStatus` read before the write. No wiki rule says what the client does, and Story 1's board draws no effective status. Options: write the rule and a case now; defer both to the story that first draws an effective status on a Stub (Story 2's done look or Story 4's checkbox); leave it unruled. Lean: defer.
  - **Ruling (Nathan, 2026-11-29): defer to the story that draws it.** Landed in the Inbound of the roadmap's Story 2 entry, since its done look is the first to draw a Stub's effective status. It stays there until its plan is written.
- **A Free item filed in another workflow's terminal workphase backfills to Done** (raised by the Coder; touches the code and its test). D5 says a Free item whose old workphase had `is_terminal = 1` is stored `done`, and the migration reads it so, the workphase's workflow aside. Before the upgrade the app read such an item as unfiled, in Unsorted, since its workphase wasn't one of its project's workflow's (wiki item-positioning §2). It was completed when it entered that phase, and it holds its `completedAt`. Options: leave it as shipped, Done; or store it Active, as the old Unsorted reading had it. Lean: leave it. `statusMigration.test.ts` pins it as `doneForeign`.
  - **Ruling (Nathan, 2026-11-30): leave it as shipped.** Migration 0012 has run on `kanban.db`, so a change to its SQL wouldn't reach that database and would make a fresh database differ from an upgraded one.
- **The upgrade keeps the position of an item with no workphase** (raised by the Coder; touches the code and its test). D3 appends an item whose position is null or ranked in another workflow, and keeps the order of the rest. An item with no workphase and a position, one whose workphase was deleted from under it, is neither. The migration keeps its position in its project's workflow's order, since it was ranked there before the workphase went. Options: leave it as shipped; or append it with the unranked. Lean: leave it.
  - **Ruling (Nathan, 2026-11-30): leave it as shipped,** for the reason the first upgrade item gives.
- **Items a legacy start-up homes after the migration aren't placed by it** (raised by the Coder; touches the code). `runMigrations` moves a workflow with no project, and the items with none beside it, into "Default Project" after the migrations run, so the SQL sees them as having no workflow, and D3's append skips any that hold no position. It affects only a database from before projects (migration 0003) that was never started since. Options: leave it as shipped, since no such database is known; or move the placement into start-up, after the homing. Lean: leave it.
  - **Ruling (Nathan, 2026-11-30): leave it as shipped.**
- **The `quick` template's description changed** (raised by the Coder; touches the code and the snapshots). It read "Simple two-step workflow for quick tasks" and now has one phase, so the migration and the seed say "Single-phase workflow for quick tasks". The plan names only the dropped phases. Options: leave it as shipped; or restore the old text. Lean: leave it; the template is retired by [its story](../tech-debt-stories/retire-quick-workflow-template.md).
  - **Ruling (Nathan, 2026-11-30): leave it as shipped.**
- **The backfill, D3's one-time placement and the templates' dropped phases have no test-plan case** (raised by the Coder; touches the test plan). `statusMigration.test.ts` covers them and carries no ID. STAT-9's upgrade case is about activity history, and nothing states the starting statuses or the placement as a case. Options: the Test Planner writes cases for D5's backfill and D3's placement, and the test takes their IDs; or leave them as an internal test. Lean: write the cases, since D5's starting statuses are a ruled outcome.
  - **Close the gap (Nathan, 2026-11-29):** the Test Planner writes the cases for D5's backfill, D3's one-time placement and D6's dropped template phases. The QA Engineer then titles the matching `statusMigration.test.ts` tests with their IDs, and the Test Reviewer checks them. The cases are written against wiki item-status §4 and item-positioning, so the PO confirms those pages state the starting statuses and the placement before the Test Planner begins.
  - **Re-ruled (Nathan, 2026-11-30): drop.** Migration 0012 has run, Nathan's hands-on check and the suites found it sound, and its SQL is frozen (the upgrade items above), so no migration-specific cases are written. `statusMigration.test.ts` stays an internal test, and nothing was written for this item. STAT-9.6, the one upgrade case already in Scope, keeps its approved mapping (Mappings, below).
- **Wiki item-status §7.1 says a create records one entry** (raised by the Architect; touches the wiki). Item-attachment §11a has a create under a parent also record the parent it was created under, and the app does, so such a create records two entries. STAT-9.4's create names no parent, and ATT-8.3 holds the parent's entry, so neither case changes; only the rule's wording is wider than meant. Options: the PO narrows §7.1 to "one entry for its creation, and none for the status or workphase it starts with", pointing at §11a for a create under a parent; or leave it. Lean: narrow it, when the PO clears §7.1's markers at close.
  - **Ruling (Nathan, 2026-11-30): confirmed.** §7.1 is narrowed as the lean has it, since its "one entry" contradicted item-attachment §11a, a wiki rule already (Amendments, 2026-11-30). Nothing more to carry out.


- **The clear on the way out of a workflow is not built** (raised by the Coder, Phase 4; touches the code, wiki item-attachment §9 and ATT-5.16). Nathan's rule (2026-11-29): if sizing it looks modest, it becomes a Triage item and isn't built. It isn't the app's current behavior: a reparent keeps a Free item's `workphaseId` and position, whichever workflow the new project uses. The build is modest: a branch in `itemHierarchy.ts::resultingWorkphaseId` and the position rule for the moved item, and a loop over the moved subtree's Free descendants, which the project cascade today only re-parents. What ships: an item reparented out into a project that uses no workflow keeps the workphase and position it held, which `positionScope` `none` and the board both ignore. An item arriving in a project that uses a workflow does arrive with no workphase and takes the append fallback, as the wiki says, so the stale value can't travel to a third workflow. Options: leave it; or build the clear for the moved item and its Free descendants, and add ATT-5.16 to Scope. Lean: build it when ruled, since the wiki already states it.
  - **Ruling (Nathan, 2026-11-30): defer to Story 5,** which rewrites `resultingWorkphaseId` for `trackingMode` and owns G21's loss of a workflow. In the Inbound of the roadmap's Story 5 entry. Item-attachment §9's passage and item-positioning §7.3's last sentence stay Planned for it rather than being deleted, and ATT-5.16 stays out of Scope.
- **A detached descendant keeps its workphase and position when its moving item arrives in a workflow project** (raised by the Architect, Phase 6; touches the code, wiki item-attachment §9 and item-positioning §7.3, and ATT-5.11). The wiki says each Free item in the moved subtree arrives with no workphase and, if Backlog or Active, at the end of the workflow's order. The code does that for the moving item, and a detached descendant only has its `projectId` changed. **How it leaks:** a Free item with a detached child Active in `W`'s `Doing` is reparented into a project that uses no workflow, and then into one that uses `W2`. The item arrives clean. The child arrives holding `Doing` and sits in Unsorted on `W2`'s boards, which §9's cross-workflow refusal exists to prevent. It reaches the API and MCP only: a board's reparents stay in one workflow, and the Sheet's parent picker lists only the item's own project. It also removes the ground for deferring the clear on the way out, which assumed a stale workphase can't reach a third workflow. **Options:** (1) build the arrival for the moved subtree's detached descendants in this story, a small loop the clear would need anyway, which closes the leak and lets the deferral of the clear stand, and the Test Planner adds a detached descendant to ATT-5.11; (2) defer the descendants' half with the clear on the way out; (3) leave it as shipped, with the descendants' half struck from the wiki. **The wiki meanwhile:** the descendants' half is Planned, so the unmarked text is true as built (Amendments, 2026-11-30). **Lean (the Architect's): option 1.**
  - **Ruling (Nathan, 2026-11-30): option 1, built in this story** as a Triage round with the handoff's follow-ups. The PO's Planned passages in item-attachment §9 and item-positioning §7.3 are the rule, so the round starts with the Test Planner's case, then the Coder, then the QA Engineer. The markers come off once it's built. The clear on the way out stays with Story 5. **Done (PO, 2026-12-01):** the markers are off the two passages.
    - **The Test Planner's case (2026-11-30): ATT-5.18, beside ATT-5.11 and not inside it.** ATT-5.11's moving-item half is built and goes `Open` at close, and the descendants' half isn't, so one case for both couldn't. ATT-5.18 covers an Active descendant holding a stale workphase (seeded, so it holds once Story 5 builds the clear), a Backlog one placed at the end, a Done one with no position, a grandchild, an attached descendant left alone and the descendants' activity. It asserts no order among the items placed at the end. ATT-5.14's Given now names both projects' one workflow, so it stays true beside the new case.
    - **For the PO (check-back):** ATT-5.18's activity entries on a descendant whose workphase is cleared (`Moved from "Doing" to no workphase`) carry a Beyond-the-wiki note. Item-status §7.1 has a write that changes an item's workphase record an entry, and says a parent's status change records nothing on an Attached descendant since nothing is written to it. It doesn't say a descendant a reparent clears counts. The case isn't held. The PO may write it into §7.1, rule differently, or rule that §7.1 already says it. One more for the PO: item-attachment §9's sentence on descendants says they arrive "the same way" as the moving item, which it states for one that "ends Free". It isn't stated whether a descendant arrives clean when the moving item ends Attached. ATT-5.18 leaves that out.
      - **Ruling (Nathan, 2026-11-30), as the Architect recommended.** §7.1 already says it: the reparent writes the descendant's workphase, and the clause on a parent's status change covers Attached descendants because nothing is written to them. The Test Planner may drop the Beyond-the-wiki note. On §9, a detached descendant arrives this way whether the moving item ends Free or Attached. A move from a project that uses no workflow that ends Attached isn't refused (`crossWorkflowError`), and the code applies the arrival there. The PO writes it into §9's descendant paragraph as the marker comes off (done, 2026-12-01; item-positioning §7.3's paragraph says the same), and the Test Planner may add the Attached variant to ATT-5.18.
      - **Done (Test Planner, 2026-12-01).** ATT-5.18's Beyond-the-wiki note is dropped, since §7.1 already says it, and no note remains in the catalog. The Attached variant is in ATT-5.18 itself, as a second Given of the same subtree with `X` attached to `B`, so its title now reads "as a Free item does, whether it ends Free or Attached". The Coder's test covers the Free half. The QA Engineer adds the Attached variant to it.
    - **Built (Coder, 2026-11-30).** `itemHierarchy.ts::arriveDetachedDescendants`, in the write's transaction after the project cascade, with ATT-5.18's Vitest test in `items.crossProject.test.ts`. An Active detached descendant holds no workphase and logs `Moved from "Doing" to no workphase`; a Backlog or Active one takes a place at the end of the new workflow's order, and the write's `reindexed` discloses any renumber; a Done one is left as it is. The clear on the way out isn't built. Behavior decisions made while building, each leaning to leave as implementation (**ruled, Nathan, 2026-11-30: accepted as implementation**; the second stands with the §9 ruling above):
      - **The order among the items appended is walk order:** the moving item first, then its descendants breadth-first, which ATT-5.18 asserts none of.
      - **It runs whenever the moving item arrives in a workflow its project didn't use, and not only when the item ends Free.** Item-attachment §9 states the rule for an item that "ends Free". A descendant is Free either way, and a Backlog one that arrived with no place would sit in a workflow's order without one, so the code answers the PO's second question above by applying the rule. If the PO rules the other way, the condition gains `isAttachedWithParent`.
      - **A Backlog descendant's stored workphase is left as it was,** since only an Active item holds one that means anything (wiki item-status §2.1).
      - **A descendant's new project and place are logged nowhere,** as the project cascade never has, and an Active descendant that held no workphase gets no entry, since none changed.
      - **The condition is the moving item's own:** the destination uses a workflow and the source's differed (the source's none). Two projects on different workflows with a detached descendant are refused before the write, so that is the only case that reaches it.
- **A Free Active item with no workphase, in a workflow with no workphase, is listed in `unsorted.invalidItems` and doesn't raise `needsAttention`** (raised by the Coder, Phase 4; touches the code and wiki boards-columns-unsorted §10). D5 leaves open whether a board lists such an item or shows nothing, so the code kept today's list (the item isn't dropped from the response) and applied G7's exception to the badge, which counts only an item tracked by Workflow. The client draws it nowhere (Phase 5): it is in no column, in neither status list and out of Unknown workphase, so such an item can't be found on the board. Options: leave it; or list it nowhere in the response too. Lean: leave it until the Inbox epic gives it a surface.
  - **PO note (2026-11-30, not a ruling):** wiki boards-columns-unsorted §10 now says what `invalidItems` holds for such an item, and whether it raises `needsAttention`, isn't a rule yet, so a case written from §10 doesn't assert either (Amendments, 2026-11-30). Leaving it needs no further wiki change. Listing it nowhere would need §10 to say so.
  - **Ruling (Nathan, 2026-11-30): defer to Story 5,** whose G13 settles how an Active Quick Item shows with no first workphase. In the Inbound of the roadmap's Story 5 entry.
- **A Free item of a project that gains a workflow holds no position** (raised by the Coder, Phase 4; touches the code). Order membership is by project (D3), so a project that comes to use a workflow, by creating one or by moving under another's, puts its Free Backlog and Active items in that order. The migration places the items that exist when it runs, and no write places these: their `position` stays whatever it held, null for an item created while the project used none. A null-positioned item can't be an anchor ("no position to anchor against"). Options: leave it; or place a project's Free items at the end of its workflow's order when the workflow is created or the project moves, in the same transaction. Lean: leave it until a surface can reach the state, since the Inbox epic's controls are the first to create such items without a workflow.
  - **Ruling (Nathan, 2026-11-30): defer to Story 5,** as G21's recovery, placed by the model Story 3 chooses. In the Inbound of the roadmap's Story 5 entry.
- **A loaded descendant's `effectiveStatus` isn't refreshed after its parent's status write** (raised by the Coder, Phase 5; touches the code). Phase 5 says to refresh the affected view for it. No surface reads it in Story 1: the board places Free items by `status`, and a Stub draws no status until Story 2's done look and Story 4's checkbox. A refresh would reload the whole board (`loadBoard` shows "Loading board…") after every Done or Backlog drop of a Card that has Stubs. What ships: the written row's answer is folded in, and its attached descendants keep the `effectiveStatus` the last board read gave them, until the next one. Options: leave it until a surface draws it; or have a write whose `effectiveStatus` changed on an item with loaded descendants ask for the board to be read again (`writes.complete`'s `needsResync`), and accept the flash. Lean: leave it, and let Story 2 choose its refresh when it draws the value.
  - **Ruling (Nathan, 2026-11-30): defer to Story 2,** merged into the stale-`effectiveStatus` entry in the Inbound of the roadmap's Story 2 entry, since both wait for the first surface that draws the value.
- **Behavior decisions made while building the board** (raised by the Coder, Phase 5; each leans to leave as implementation). **Ruling (Nathan, 2026-11-30): accepted as implementation.** Story 2's question on where the Backlog column sits revisits the first, and Story 7's delete of the terminal workphases ends the fifth.
  - **The Backlog list is the board's first column and the Done list its last, ahead of Unsorted.** Neither has the column controls or an add-item form: no column write reaches them, and the inline create files an item in a workphase.
  - **A drag out of Done or Backlog names its destination.** The request carries `status: 'active'` and the column's workphase even when the row still holds that workphase (a backfilled Done item keeps its old terminal one until Story 7), since the write is the only place that says which.
  - **A Stub set down in any card list names that list's status, and its workphase when it is a workphase list,** whatever its own status. Wiki board-drag-interaction §8 says so; the request always carries both, where it used to leave out a workphase the Stub's Card already held.
  - **A write's status is held to the later-sent write with its workphase.** `placedBy` records both, since one write sets them together; the plan says to keep the rule for "still-applicable fields".
  - **An old terminal workphase's column is an ordinary column.** A backfilled Done item that still holds it is listed in the Done list only, and the column draws Active items.
  - **A Backlog item with no position previews last in the Backlog list** and sends no write when put back in it, as the wiki has an item with none previewing last.
  - **Unsorted's tooltips.** The group reads "These items' workphase is missing or no longer belongs to this workflow — choose a workphase to file them", and the badge "…or some items have no workphase in it".
- **Behavior decisions made while building** (raised by the Coder, Phase 4; each leans to leave as implementation). **Ruling (Nathan, 2026-11-30): accepted as implementation.**
  - **The activity entries' types and words.** `created` ("Created", or "Created as <type>"), `item_status_change` ("Status changed from backlog to done", with `fromStatus` and `toStatus`) and `workphase_change` ("Moved from "Todo" to no workphase", with `fromWorkphaseId` and `toWorkphaseId`). The wiki asks only that an entry name what it left and entered.
  - **A Done anchor says so.** A move that anchors on a Free Done item is refused with "anchorId has no position to anchor against: it is a Done item", where the scope check alone would say "outside the item's resulting position scope".
  - **A workphase copied from a template or a workflow carries no done flag.** `copyWorkphases` leaves the column at its default, so a workflow made from one that still holds an old terminal phase gets that phase as an ordinary one.
  - **`move_item` answers with the item.** Its success text was "Moved item X to workphase Y", which a status-only move can't say, so it answers `Moved item: <the item as JSON>`, as `create_item` and `update_item` do. `workphase_id` is optional on it now, and it takes `status`, `anchor_id` and `side`.
  - **`GET /workflows/:id/items` computes `depth` over the list it returns.** Every item shares its parent's project, so a parent is in the list whenever its child is.
  - **A workphase named for an item with no project, or whose project uses no workflow, is a 400** with "this item has no workflow to take a workphase from" (wiki item-attachment §2a, ATT-9.22).
- **A case gap: STAT-2.2's Then doesn't name each item's tracking** (raised by the Test Reviewer; touches the test plan). It accepts `quick` or `workflow` for every item, so a build that answered `quick` for all would pass. Wiki item-status §2.3 settles each one. STAT-2.2 isn't built in this story. Options: the Planner names each item's value when the case is built; defer it to Story 5; leave it as written. Lean: defer to Story 5.
  - **Ruling (Nathan, 2026-11-30): defer to Story 5,** which builds STAT-2.2 with item-status §2.2's second passage. In the Inbound of the roadmap's Story 5 entry.
- **A case gap: STAT-4.1's "a child of it … is the same"** (raised by the Test Reviewer; touches the test plan). It reads two ways for the child's `positionScope`: `workflow` for a child of the P1 item, `none` for a child of the P0 item. STAT-4.1's test asserts status and workphase for both, and no `positionScope`. Options: the Planner says which; defer it; leave it as written. Lean: the Planner says which.
  - **Ruling (Nathan, 2026-11-30): the Test Planner says which,** in its Phase 6 pass, and STAT-4.1's test gains the child's `positionScope`.
    - **Done (Test Planner, 2026-12-01).** STAT-4.1 names both: a detached child of the `P1` item reads `workflow` and a detached child of the `P0` item reads `none`, each from its parent's project, and wiki item-positioning §2 joins its Rule. The QA Engineer's test asserts the value for each child.
- **A case gap, minor: BCU-8.1 and BCU-8.2's "Done column last" and "shows only those two"** (raised by the Test Reviewer; touches the test plan). They hold only if they count the board's columns, since Unsorted is drawn after the Done list when a workphase is uncovered. Wiki boards-columns-unsorted §10 makes that the reading, and the tests follow it. Options: the Planner adds "of its columns"; leave it as shipped. Lean: add it.
  - **Ruling (Nathan, 2026-11-30): add it,** in the Test Planner's Phase 6 pass.
    - **Done (Test Planner, 2026-12-01).** BCU-8.1 and BCU-8.2 say "of its columns", and BCU-8.1 says why: Unsorted isn't a column anyone creates, so it isn't counted or placed in the order. Both Rules gain wiki boards-columns-unsorted §10.
- **Mappings to approve** (Test Reviewer's proposals, `.claude/guides/test-coverage-workflow.md`): DRAG-3.35 to `dragBands.test.ts` (internal) and to the two Backlog-list tests; STAT-9.6 to `statusMigration.test.ts` (internal); DRAG-6.32 to the client's ordinal-preview tests (the approved category, so listed for the record). Options for each: approve; defer it. Lean: approve all three.
  - **Ruling (Nathan, 2026-11-30): approved, all three.** The tree already carries the stamps: DRAG-3.35 on four `dragBands.test.ts` tests, and a new STAT-9.6 test in `statusMigration.test.ts`. The Test Reviewer hasn't judged them yet.
- **Smoke proposal** (`.claude/guides/testing-strategy.md`, "Smoke and areas"). The Backlog and Done lists are a new seam: a drop on a list writes a status. Proposed: tag one DRAG-3.27 test (`at bottom`) `@smoke`, and time smoke again. The guide's seam list still names "Unsorted filing, with its attached workphase cascade", which the status model removes. Options: approve the tag; defer it; leave smoke as shipped, with no seam for the lists. Lean: approve it.
  - **Ruling (Nathan, 2026-11-30): approved.** The DRAG-3.27 `at bottom` test carries `@smoke` in the tree. Smoke's time was taken (2026-12-01): 28 tests, 29.2 s wall, in Results. `.claude/guides/testing-strategy.md`'s seam list now names the lists, and drops the cascade from Unsorted filing (the Architect).
- **Suggested variants, for the record, leaning to defer:** DRAG-3.34's Backlog and Done Cards from a merged or an expanded column with items of the covered set's other phases (written for one origin per mode); the Backlog list at one card.
  - **Ruling (Nathan, 2026-11-30): dropped.** They were raised for the record. Each is a variant its case doesn't name, and no later story would take them.
- **Held-off cases** (the QA Engineer's Results, Phase 6): TC-5.17, STAT-9.6, DRAG-3.35, DRAG-6.32, DRAG-5.19's locked-after-A clause and DRAG-5.24's in-place clause, beside the four clauses in Open questions. **Ruling (Nathan, 2026-11-30): approved as internal tests, all.** The QA Engineer records which test carries each, and the Test Reviewer judges whether it proves its clause. The tree has stamps or tests for STAT-9.6, DRAG-3.35, DRAG-6.32 (`itemListOps.test.ts`, `placement.test.ts`) and DRAG-5.24 (`dragRequest.test.ts`'s in-place detach). TC-5.17 and DRAG-5.19's clause were written (2026-12-01), and are judged whole (Review log, pass 4a).

- **Pass 4's partial cases and case gaps** (raised by the Test Reviewer; touches the test plan and the Coder's route tests). Beyond the test gaps fixed above, the Test Reviewer judged the Coder's route tests and the Phase 5 repair against the replacing cases they are stamped with, and many are partial because they don't assert one clause, mostly "its own status as it was". Each is a replacing case that isn't `Open` yet. Examples: ATT-1.19, ATT-1.20, TC-2.43, ATT-3.12, ATT-5.13 to ATT-5.15, ATT-7.9 to ATT-7.13, ATT-8.5, ATT-9.19, ATT-9.21, TC-7.23, BCU-5.8, DRAG-3.31, DRAG-3.32, DRAG-5.20, DRAG-4.36, BCU-5.11 and ATT-9.17. The case gaps for the Test Planner: **DRAG-7.9 and DRAG-7.31** say an attached item keeps its parent's workphase, and no Planned case replaces them; **TC-2.11**'s list of what a placing request names has no status; **DRAG-5.13**'s Then doesn't name `status: active` and the workphase; **ATT-2.1**'s "as ATT-1.7 sets it" points at a case being deleted; **ATT-9.22**'s Given names a project P0c that no clause uses. Options: the QA Engineer adds the missing assertions now, before the cases are `Open`; leave them for the coverage review, which gives each case a status from what the tests assert; defer. Lean: leave them for the coverage review, and send the case gaps to the Test Planner.
  - **Ruling (Nathan, 2026-12-01), the partial cases: strengthen them after the Test Planner's pass, before the coverage review.**
    - A server route test counts without approval (the catalog README), so the Coder's route tests are these cases' carriers: 18 of the 20 named have no other.
    - When the Test Planner's pass makes a replacing case `Open`, the QA Engineer moves its old-ID tests to the new ID and adds the missing assertions (mostly "its own status as it was") in the same edit.
    - The Test Reviewer then gives the changes one pass, before the coverage review, so that review confirms them and doesn't send them back.
  - **Ruling (Nathan, 2026-12-01), the case gaps:**
    - **To the Test Planner, in its pass:**
      - DRAG-7.9 and DRAG-7.31: their attached Stub keeps "`P`'s workphase", which the status model removed.
      - TC-2.11: its list of what a placing request is relative to gains a status.
      - ATT-9.22: drop `P0c` from its Given; no clause needs it, and `P0` already covers a project that uses no workflow.
    - **DRAG-5.13: leave as written.** Its Then is where a nested Stub's drag starts and pops. The status and workphase its request now carries are DRAG-5.24's, which its tests prove.
    - **ATT-2.1:** no ruling needed. The Test Planner's pass repoints links to the cases it deletes.
    - **Done (Test Planner, 2026-12-01).** DRAG-7.9 and DRAG-7.31 say `R2` is left holding no workphase, and wiki item-attachment §2 joins their Rules. Both stay `Automated`, since their tests already assert null. TC-2.11's list gains a status. ATT-9.22's Given no longer names `P0c`. ATT-2.1's link points at ATT-1.23.
  - **Done (QA Engineer, 2026-12-01), the partial cases.** Every old-ID test now carries its replacing case's ID, in the same edit as the assertions the Test Reviewer named missing, mostly the item's own status as it was: ATT-1.19, ATT-1.20, TC-2.43, ATT-3.12 to ATT-3.14, ATT-5.13 to ATT-5.15, ATT-6.4 to ATT-6.6, ATT-7.9 to ATT-7.13, ATT-8.5, ATT-9.19 to ATT-9.21, TC-7.23, BCU-5.8, BCU-5.12, DRAG-4.36, DRAG-5.20 and the rest of the 87 retired IDs. `npm run check:docs` is at 0 hits. The one clause that failed against the app is ATT-7.9's no-workflow clause (Open questions, above).
- **STAT-4.1's child `positionScope`** (Nathan, 2026-12-01; touches a test). The detached children in `tests/api/itemStatusCreate.spec.ts` "STAT-4.1: …" now read `positionScope` `"workflow"` under the P1 item and `"none"` under the P0 item, and `completedAt` null, as the case's Then says. **Done (QA Engineer, 2026-12-01).** The server route test of the same create, `items.test.ts` "STAT-4.1: …", holds the same.
- **TC-7.21's three passing clauses** (raised by the Test Reviewer; touches a test). The skip covers a test whose first, second and fourth clauses pass; only the third is red. Options: split the test, keeping those three running and skipping only the third; leave the whole test skipped, as ruled. Lean: split, since three clauses then count until Story 5 builds the clear.
  - **Ruling (Nathan, 2026-12-01): split.** Clauses 1, 2 and 4 run. Clause 3 goes in a skipped test of its own with its own setup, TC-7.21 in its title, and a `// Skipped:` comment naming the red clause (`.claude/guides/deferral.md`, "Skipping a test"). The case stays `Open`, routed to Story 5 by its roadmap entry.
    - **Done (QA Engineer, 2026-12-01).** `tests/api/itemReparenting.spec.ts`: the running test "TC-7.21: … enters the order" holds clauses 1, 2 and 4, and the skipped one "TC-7.21: … leaves the order" holds clause 3, with its own setup.
- **DRAG-5.24's internal tests** (raised by the Test Reviewer; touches test titles). `dragRequest.test.ts` ("DRAG-5.2, DRAG-5.24" and "DRAG-5.22, DRAG-5.24") and `placement.test.ts` ("DRAG-5.24: …") carry DRAG-5.24, which the surface tests prove whole; the catalog's README maps no internal test beside a surface test that covers the whole case. Options: drop DRAG-5.24 from those three titles; keep the stamps. Lean: drop. (Dropping an ID from a title is a handoff item.)
  - **Ruling (Nathan, 2026-12-01): drop.** The B17 Playwright tests prove the in-place clause (pass 4a), so the 2026-11-30 approval of an internal test for that clause is no longer needed. The tests stay, without the ID, and the drop goes in the Living-docs handoff.
    - **Done (QA Engineer, 2026-12-01).** Dropped from `dragRequest.test.ts` ("DRAG-5.18: …", "DRAG-5.22: …") and `placement.test.ts` ("a detaching Stub in the Backlog list previews the append, …"). Handoff written.
- **The surface closes the Test Reviewer names for DRAG-3.31, DRAG-3.32 and BCU-5.11** (touches tests). DRAG-3.31's empty-list bullets would need a read of "Move to Backlog" and "Move to Done" on the empty lists, or Nathan's approval of `StatusColumn.test.tsx` as an internal mapping; DRAG-3.32's Backlog clause would take a stamp on the Backlog-list tests or a no-divider check on the Backlog list in `drag-band-contracts.spec.ts`; BCU-5.11's Given wants D top-level in its test. Options: write them; defer them to the close's round. Lean: write them at the close if the cases are `Open` by then.
  - **Ruling (Nathan, 2026-12-01): write them after the Test Planner's pass, before the coverage review,** in the same round as the partial cases above.
    - **DRAG-3.31:** a Playwright read of "Move to Backlog" and "Move to Done" on the empty lists, not the `StatusColumn.test.tsx` mapping.
    - **DRAG-3.32:** a check that the Backlog list shows no dividers.
    - **BCU-5.11:** `D` made top-level, once the Test Planner has deleted BCU-5.5, which the test also carries.
    - Left to the close, the coverage review would find them partial, they'd stay `Open`, and sign-off needs each Scope case `Automated`, `Manual` or deferred by ID.
    - **Done (QA Engineer, 2026-12-01).** DRAG-3.31: the empty Done list's "Move to Done" is read in the Done-list variants of `drag-band-contracts.spec.ts` "DRAG-3.31, DRAG-3.33: …", and the empty Backlog list's "Move to Backlog" in "DRAG-3.31: labels distinguish …", which also checks both labels give way to the ghost. DRAG-3.32: the Backlog list joins the Board-layer divider check (none, one zone `h` + gap) and the lock check of "DRAG-3.30, DRAG-3.32: …". BCU-5.11: `attached-children.spec.ts` "BCU-5.11: …" now builds `D` top-level and drops BCU-5.5. Not yet judged (Review log).
- **The clock window in STAT-8.1 and STAT-8.4's tests** (raised by the QA Engineer in Results; touches a test). `itemStatusCompletion.spec.ts` widens each side of the window around a `completedAt` stamp by `CLOCK_SKEW_MS`, 50 ms, against a 1 ms skew seen once between the test's clock and the server's. Options: leave it; lower it to about 5 ms. Lean: leave it.
  - **Ruling (Nathan, 2026-12-01): leave it at 50 ms.** It's a tolerance, not a wait, so it costs no run time, and a narrower one is stricter and more likely to flake. Narrowing it would catch only a stamp taken from a write a few milliseconds earlier: a contrived bug, which 5 ms wouldn't reliably catch either. The Then names no precision.
- **A coverage-report note, for the close.** The deleted ATT-1.15 tests (client and Playwright), BCU-3.4's only test, and the dropped DRAG-3.26 and DRAG-3.27 IDs on `dragStructure.test.ts` will show as lost coverage or stale pointers: each case is retired, or its replacement carries its own tests.
- **The Test Planner's Phase 6 pass** (2026-12-01; touches the test plan, and the QA Engineer's retitle).
  - **Opened:** 166 of the 171 `Planned` cases are `Open`, in their own status lines and their summary rows. They are Scope's cases exactly. Five stay `Planned`, since their wiki passages are still marked: ATT-5.16 (the clear on the way out), STAT-2.2 (§2.2's Tracking passage), STAT-10.1 and STAT-10.3 (§7.2) and ATT-1.10 (a Card's tags, which isn't in this story). TC-7.21 is `Open`, as Nathan ruled, with its third clause skipped for Story 5. ATT-5.18 is `Open`.
  - **Deleted:** 92 cases, the 87 that Scope names as replaced, and ATT-1.15, BCU-3.3, BCU-3.4, TC-6.11 and TC-6.13. Their IDs stay retired, and each suite's `Next ID` is unchanged. 48 references in 20 suite files point at the replacing case. The BCU-3 and ATT-9 setups, and the INDEX lines of BCU-3, ATT-6 and TC-6, no longer speak of a terminal workphase. The INDEX lines of ATT-5, TC-7, DRAG-3 and TREE-10 name what their suites cover now. DRAG-4's preamble no longer lists inheritance among an attach's consequences.
  - **The small gaps from the Review log:** STAT-4.6 says what "as in STAT-4.1" meant: a create naming `backlog` makes exactly what a create naming neither makes, `completedAt` null, `positionScope` `workflow` and the Backlog column included. The STAT-5 and STAT-6 preambles say each case holds for both kinds of write, an edit and a move that names the same values, and both are part of the case unless it names one kind, which is the reading the Test Reviewer took.
  - **Returned to the QA Engineer:** the strengthening round Nathan ruled (the partial cases and the three surface closes) can start. `npm run check:docs` has 175 hits, every one a `case-id` in a test file ("no case … in the test-plan catalog"): 87 old IDs, in 34 files (10 in `client/src`, 11 in `server/tests`, 3 in `tests/api`, 10 in `tests/ui`). The old → new map is Scope's "Live cases deleted at close, each with its replacement". `npm run check` fails at `check:docs` until each is re-titled with the new ID, or dropped where the case is retired. BCU-3.3 is the one retired case a test still carries (`server/tests/routes/columns.test.ts`): its ID is dropped, or the test is re-titled with BCU-3.7's, as the QA Engineer judges.
  - **Not mine, in `npm run report:catalog`:** no lost coverage. Three cases show one status in the summary row and another on their own line, DRAG-7.10, DRAG-7.29 and DRAG-8.1, all committed that way, and DRAG-8.1's Automation line names a file where only a skipped test carries it. They are the Reconciler's fields, and I left them.
  - **Check-back for the PO:** wiki item-positioning §7.3's paragraph before the Planned one says an item moved between a project that uses no workflow and one that uses a workflow "holds no place leaving it". It carries no marker, which says it is built. TC-7.21's third clause shows it isn't: a Free item moved back under an item of a project that uses no workflow keeps `position` 7 (the skipped test, Open questions). The PO may mark the sentence `Planned` with item-attachment §9's clear, or rule that it means only that the item is in no order. TC-7.21 isn't held either way.
    - **Ruling (Nathan, 2026-12-01): no marker.** His 2026-11-30 reading (the Living-docs handoff's "Still Planned") covers it.
      - An item in no order "holds no place" because its `positionScope` is `none`, whether or not the write drops the position it held.
      - What stays Planned is the drop of the position itself, item-positioning §7.3's last paragraph.
      - TC-7.21's third clause and ATT-7.9's last clause are that drop, deferred to Story 5.

- **The retitling round's review findings** (raised by the Test Reviewer, pass 6, and the Code Reviewer; touches tests, and one case for the Test Planner). Options for each group were: fix it in a QA Engineer session, then a confirming pass; defer it to the coverage review; leave it as shipped. Leans, and then Nathan's ruling (2026-12-01) with what was done, below:
  - **Fix, then confirm (small, each makes a test prove its case):** TC-2.43 (assert P Free and Active before the loop), ATT-5.14 and the Code Reviewer's F1 (assert X1 attached with no workphase before the move), ATT-6.6 (assert X reads Done before the reopen), ATT-7.12 (assert scope `workflow` after the detach step), TC-2.38 (pin Y off 6, so "after F is 6" can fail), TC-5.16 (a Done item and an attached child in the tight-gap reindex test), ATT-9.19 (add `{parentId, isAttached: false}` to the loop), ATT-7.9 (loop the no-workflow child over backlog, active and done), ATT-12.10 (add `workphaseId` to the item edit's fields in `tests/helpers/apiWriteScenario.ts`), DRAG-4.40 (read the ghost's start slot after the zoom in B13).
  - **Fix, then confirm (stamps the reviewer proposes; route tests need no approval):** ATT-1.17 to the ATT-1.8 route test; ATT-1.18 to ATT-7.10's detach under a Done parent and TC-2.41's detached children; ATT-1.23 to ATT-9.17's detach test, once it asserts \`positionScope\`; ATT-9.16 to \`boards.test.ts\` "BCU-5.10"; DRAG-5.19 to \`placement.test.ts\`' lock test.
  - **Fix as comment and title truth (the Code Reviewer's F2 to F8):** the stale IDs in \`server/tests/contracts/compatibilityCases.ts\`, the BCU-5.11 test's leftover grandchild names and comment, the skipped TC-7.21 test's "third clause" comment, the titles that now under- or over-describe their tests, and the unasserted Givens it lists. Lean: fix, since each is mine and small.
  - **For Nathan's approval:** ATT-9.16's two internal tests (\`itemListOps.test.ts\`, \`UnsortedBucket.test.tsx\`). With them the case is still partial ("a Stub in D's Card" isn't asserted at any layer), and a surface test needs a test route to drift a workphase. Lean: don't approve; send the surface half to the coverage review, and leave the case \`Open\`.
  - **Drop or keep stamps on component renders:** \`BoardColumn.test.tsx\`'s two DRAG-3.31 tests are in no approved category. Lean: drop the ID (the surface proves the case).
  - **The Code Reviewer's C1, DRAG-5.24:** it suggests restoring the ID on the three internal titles. Nathan ruled to drop it; no change.
  - **The Code Reviewer's C2 and C3:** cite a case on \`itemPositionScope.test.ts\` (TC-2.38 or TC-2.39) and on the crossProject PUT test (ATT-5.17). Lean: leave both unstamped, as the Test Reviewer's earlier pass advised.
  - **A case gap for the Test Planner: ATT-9.19** (and ATT-9.20's third clause). The setup puts the root R in W1, also the first workphase, so a build that walks to the root can't be told from one that applies "the first". Options: move R to W3 in the setup; allow a test variant; leave it. Lean: move R to W3.
  - **A repeat bar for DRAG-2.4** (above, Results): it failed once in the full run and passed 10 of 10 alone. Nathan's rule: a failure on a quiet machine goes to \`--repeat-each 20\` and a fix of its aim. Options: run the bar now; leave it on the Watch list one more run. Lean: run the bar.
  - **Ruling (Nathan, 2026-12-01), from the Architect's sort.** 91 of pass 6's 98 cases had been judged before, mostly in pass 4b, so several findings are second opinions on tests whose bodies didn't change.
    - **Taken: fix, then one confirming pass** on this round's changes, not a new dissection:
      - **TC-2.38:** pin Y off 6 before the move, so "after F is 6" can fail. **Done (QA Engineer, 2026-12-01):** Y is pinned at 2.5 before the move.
      - **ATT-6.6:** assert X reads Done before the reopen. **Done (QA Engineer, 2026-12-01):** the Given reads X's `effectiveStatus` as `done` before the reopen.
      - **ATT-9.19:** the Test Planner adds "with R moved to W3" to ATT-9.19, and to ATT-9.20's third clause, not to the shared ATT-9 setup. The test moves R to W3, and its loop gains `{parentId: B, isAttached: false}`. **Done (Test Planner, 2026-12-01):** both cases say `R` is moved to `W3`, so the first workphase isn't the root's. The shared ATT-9 setup is unchanged. **Done (QA Engineer, 2026-12-01):** `items.workphase.test.ts` "ATT-9.19: …" moves `R` to `W3` before `D` is made Backlog, Done or Active with none, and asserts `R` in `W3` and `D`, `A` and `X` holding none. Its loop gains the detach under `B` (Free, Active, in `W3`) by move and by PUT. ATT-9.20's third clause moves `R` the same way.
      - **Stamps on existing tests:**
        - ATT-1.17 on the ATT-1.8 refusal test;
        - ATT-1.18 on ATT-7.10's detach under a Done parent and on TC-2.41's detached children;
        - ATT-1.23 on the ATT-9.17 detach test, with a `positionScope` assertion added;
        - ATT-9.16 on `boards.test.ts` "BCU-5.10", for its API clause.
        - DRAG-5.19 on `placement.test.ts`'s lock test is the 2026-11-30 approval, recorded.
        - **Done (QA Engineer, 2026-12-01):** ATT-1.17 is on `items.hierarchy.test.ts` "ATT-1.8, ATT-1.17: …"; ATT-1.18 on its "ATT-7.10, ATT-1.18: a child detached in place under a Done parent …" (whose Given now asserts P holds no workphase) and on `items.positioning.test.ts` "TC-2.41, ATT-1.18: …"; ATT-1.23 on `items.workphase.test.ts` "ATT-9.17, ATT-1.23: …", which now asserts `positionScope` (`workflow` for Backlog, `none` for Done); ATT-9.16 on `boards.test.ts` "BCU-5.10, ATT-9.16: …". DRAG-5.19's stamp was already on the lock test.
      - **One-line fixes the rules require:**
        - TC-2.43: P Free and Active, asserted before the loop.
        - ATT-5.14, with the Code Reviewer's F1: X1 attached with no workphase. This is the assertion the round's edit removed.
        - TC-5.16: a Done item and an attached child in the tight-gap test.
        - ATT-12.10: `workphaseId` in the edit's fields in `tests/helpers/apiWriteScenario.ts`, with `/code-review`, since it's a shared helper.
        - **Done (QA Engineer, 2026-12-01):**
          - **TC-2.43:** the Given asserts P Free and Active in Todo before the loop.
          - **ATT-5.14 and F1:** the Given asserts X1 attached with no workphase.
          - **TC-5.16:** the tight-gap test holds a Free Done item and an attached child of T1, and asserts the Done item's position null and the child's row unchanged after the reindex.
          - **ATT-12.10:** `workphaseId` is the item edit's second field. The spec's nullable-fields step, which expected the item to still hold W1 after the loop, now expects null (the edit's own clear), re-files W1 by an edit, and goes on to the move's null clear.
      - **IDs dropped from component renders,** which are in no approved category and whose cases the surface proves: `BoardColumn.test.tsx`'s two DRAG-3.31 tests, and `ItemDetailPanel.test.tsx`'s ATT-10.12 test. Each gets a Living-docs handoff line. **Done (QA Engineer, 2026-12-01):** dropped from the three titles; handoff written.
      - **The Code Reviewer's items:**
        - F4: delete BCU-3.7's third test, or narrow its range to one that leaves Done out.
        - F5: BCU-5.11's leftover names and comment.
        - F6: the skip comment's "third clause".
        - F7's TC-2.39 Given: read back the direct database edit.
        - The rest of F7, and F8, while in those files.
        - **Done (QA Engineer, 2026-12-01):**
          - **F4:** BCU-3.7's third test is deleted. Its two clauses are the first two tests'; handoff written.
          - **F5:** the BCU-5.11 test's variables, item titles and project name say Free item and Stub, and its comment is reworded.
          - **F6:** the skipped TC-7.21 test's comment says "red at the move out".
          - **F7:** TC-2.39's kinds read each item's status, workphase and flag back, the foreign workphase included; its move test asserts X Free and Active in Todo; ATT-7.10's P asserts no workphase; ATT-9.19 asserts R, D, A and X; ATT-8.5's Y asserts Active in Todo.
          - **F8:** the titles of STAT-8.5, TC-6.17 (its first test), DRAG-3.31 (`drag-band-contracts.spec.ts`), ATT-9.21 and ATT-9.22 say what their tests do.
      - **DRAG-2.4's repeat bar,** `--repeat-each 20`. **Done (QA Engineer, 2026-12-01):** 20 of 20 passed (`tests/output/qa-p6r3-dr24x20.json`), so its aim isn't changed. It stays on the Watch list for the full run.
    - **Deferred:**
      - **ATT-7.9's no-workflow clause, the red test, its "whatever its status" variants and F3:** to Story 5, with TC-7.21's third clause (Open questions, the defect's ruling). Landed in the roadmap's Story 5 entry. **Done (QA Engineer, 2026-12-01):** the test is `it.skip` in `items.hierarchy.test.ts`, with a `// Skipped:` comment naming the detach, and both IDs in its title.
      - **ATT-9.16, by ID, to API Test Hardening.**
        - Its drift state comes only from a direct database edit, and "X is still a Stub in D's Card" can't be reached at the surface without a test route.
        - Approving its two internal tests (`itemListOps.test.ts`, `UnsortedBucket.test.tsx`) wouldn't close it, so they wait for that story.
        - The case stays `Open`. Landed in `docs/planning/tech-debt-stories/hardening/api-test-hardening.md` (2026-12-01).
    - **Won't do:**
      - **ATT-7.12** (the scope read after the detach) **and DRAG-4.40** (B13's start slot): the Test Reviewer judged both cases proved. B09 already reads the start slot, and B13 would add a read to each of its 12 drag runs.
      - **The internal carriers in `dragRequest.test.ts` and `placement.test.ts`:** they're an approved category, and the surface proves each case, so they stay as they are. `popSession.test.ts` and `descendantsProjection.test.ts` weren't needed.
      - **The Test Reviewer's note that the earlier case gaps "stand as they were":** stale. The Test Planner applied TC-2.11, DRAG-7.9, DRAG-7.31 and ATT-9.22, and DRAG-5.13 stays as written (2026-12-01).
      - **The Code Reviewer's C1 to C5 and its nits:**
        - C1, restore DRAG-5.24: Nathan ruled to drop it.
        - C2 and C3: they'd stamp an internal test and an unscoped one.
        - C4, C5 and the nits.
      - **F2, the old IDs in `server/tests/contracts/compatibilityCases.ts`:** those names key entries in `apiCompatibility.test.ts.snap`, so renaming them means regenerating the compatibility corpus's snapshots. Whoever next changes the corpus renames them in that update.
      - **What the Test Reviewer accepted:** the Given deviations in BCU-5.10, ATT-9.17's Backlog row and ATT-3.14, and STAT-8.1's split across two files.
    - **The coverage review:** the tests passes 4b and 6 dissected have had both their dissections in this scope (`.claude/guides/test-coverage-workflow.md` §4), and Nathan isn't asking for a third. The coverage review reads those verdicts as evidence and confirms only what changed after pass 6.

- **The coverage review's findings** (2026-12-02; the saved report is `docs/audits/coverage-review-story-1-status-model.md`; touches tests, the test plan and handoff lines). The review ran in four parts, by catalog folder. It found 16 test gaps, each fixed and confirmed (Follow-up section of the saved report). What it leaves for Nathan, with leans (none is a gap in a counted case):
  - **For the Test Planner:**
    - **STAT-4.8's Given** puts the root `R` in `Todo`, the first workphase, so a build that filed the detached child by its root's workphase would pass. It's ATT-9.19's gap again, which moving `R` closed. Lean: put `R` in `Review` or `Doing`, and the QA Engineer moves it in the test (the test proves the case as written, so its status stands). **Ruling (Nathan, 2026-12-02): take, as leaned.** **Done (Test Planner, 2026-12-02):** STAT-4.8's Given puts `R` in `Review`, which is neither the first workphase nor `D`'s `Doing`, and its Then says `Y` isn't in `Review` either. The QA Engineer moves `R` to `Review` in the test. The status stays `Automated`.
    - **ATT-5.11's heading and its summary row** read differently ("between a project with no workflow and one with a workflow" against "into a project that uses a workflow, from one that uses none or from no project"). Lean: make them agree. **Ruling (Nathan, 2026-12-02): take, as leaned.** **Done (Test Planner, 2026-12-02):** the heading now reads as the summary row does. The status stays `Automated`.
    - **A candidate case:** a write that keeps a Free item's position (Backlog ↔ Active, a workphase-only move) discloses no reindex when the scope's next append would cross the threshold. The rule is in wiki item-positioning §2.1's last paragraph, and TC-6.19 holds only the drop half. Lean: defer to the area's hardening story.
    - **Ruling (Nathan, 2026-12-02): defer, as leaned.** Only a raw API caller reaches it. No hardening story covers item positioning yet, so it landed in [API Test Hardening](../tech-debt-stories/hardening/api-test-hardening.md), the test-gap catalog, as an untested clause with the Test Planner as the first step (2026-12-02).
  - **Test titles that say more or less than their tests (a handoff line each, or a QA Engineer edit).** Lean: fix with the next edit to each file.
    - **Ruling (Nathan, 2026-12-02): take all of them but the DRAG-7.10 comment and the BCU-5.14 stamp, as one QA Engineer pass before the audit,** since nothing guarantees a next edit and the audit's consistency-drift pass reads titles. The Test Reviewer gives the changed titles and fixtures one confirming pass, and the Reconciler writes what it settles. An ID dropped from a title (DRAG-3.31 on `StatusColumn.test.tsx`, STAT-10.3, STAT-5.4) gets a line in the Living-docs handoff. `dragRequest.test.ts`'s DRAG-5.19 test gains `status: 'active'` on its placement, and DRAG-5.18's Attached Stub loses its workphase. For the "holds no order" test, retitle it to what it does (it creates two items and makes no move), since TC-7.21 holds the moves. **Done (QA Engineer, 2026-12-02):** all of it, in one pass. STAT-4.8's `R` moved to `Review` in `items.workphase.test.ts` and `itemStatusCreate.spec.ts`; DRAG-3.31 dropped from the two `StatusColumn.test.tsx` titles, STAT-10.3 and STAT-5.4 from the two `items.status.test.ts` titles; the "holds no order" test retitled to what it does; the TC-2.39/BCU-5.8 and TC-5.5 titles cleaned of the dropped wording; DRAG-5.19's placement gains `status: 'active'` and DRAG-5.18's Attached Stub loses its workphase. A handoff line for each dropped ID is in the Living-docs handoff. The Test Reviewer's pass 10 and the Code Reviewer are in the Review log; the Reconciler's write is in the saved report's Follow-up 2.
    - `client/src/components/StatusColumn.test.tsx`'s two DRAG-3.31 tests are component renders in no approved category, as `BoardColumn.test.tsx`'s were: drop the ID (Nathan's ruling for the sibling file, 2026-12-01).
    - `items.status.test.ts` "STAT-10.1, STAT-10.3: …" proves none of STAT-10.3 and part of STAT-10.1, both `Planned` (Epic 8): drop STAT-10.3 from its title, or leave it for Epic 8. "STAT-5.3, STAT-5.4, STAT-5.5: …" proves none of STAT-5.4: drop it from the title.
    - `items.status.test.ts` "a project that uses no workflow holds no order: an item moved out of it, or into it, …" claims moves its body doesn't make.
    - `boards.test.ts` "TC-2.39, BCU-5.8: … (Unknown status)" and `items.positioning.test.ts` "TC-5.5: … active-scope …" keep wording the cases dropped.
    - `dragRequest.test.ts` "DRAG-5.19: append names no place …" feeds a placement with no status, so its detach request lacks `status: 'active'`; "DRAG-5.18: …" gives an Attached Stub `workphaseId: 'w1'`. Neither is counted: add the status and drop the workphase, or drop the ID.
    - `tests/ui/drag-7-hierarchy-modal.spec.ts`'s skipped DRAG-7.10 sibling-sub-row test has no `// Skipped:` comment (deferral guide). It predates this story and belongs to Drag Automation Hardening.
      - **Ruling (Nathan, 2026-12-02): defer, as leaned.** The skip is the approved one of batch 4g, and its entry was already in [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md). The missing comment went there as evidence on that entry (2026-12-02), so the QA Engineer's pass doesn't touch the test.
    - BCU-5.14's stamp is on the first of the three tests in `tests/ui/unsorted-unknown-status.spec.ts` ("a rename shows on its Card at once"), while the heading the case asks for is asserted by `openLost`, which all three tests run. Options: a dedicated heading test; leave it. Lean: leave. **Ruling (Nathan, 2026-12-02): leave.**
  - **Quality concerns about tests still counted** (lean defer, to the hardening story for the area): the `PUT` test "ATT-5.14: PUT cascades projectId …" runs in a Given ATT-5.14 doesn't name, so its "no status or workphase change" can't fail (drop the ID, or leave it); "ATT-10.11: …" doesn't assert the attached child's `parentId`; the two ATT-5.11 and ATT-5.17 route-less specs don't read `V`'s status before the write; the `flow` template's names and notification flags are pinned in TREE-10.10, TREE-10.11 and TREE-10.14 (the template is due for retirement); STAT-9.6 reads the stored rows, not `GET /api/items/:id`'s `activity` (a gap only if the Planner means a read through the API).
    - **Ruling (Nathan, 2026-12-02): defer, as leaned.** Landed in [API Test Hardening](../tech-debt-stories/hardening/api-test-hardening.md), one entry each (2026-12-02). Dropping the ATT-5.14 ID was weighed and not taken, since it could leave the case with a carrier short of a clause.
  - **Optional stamps the review named and didn't need** (route tests count without approval): ATT-1.18 and ATT-1.23 on `items.positioning.test.ts` "ATT-7.9, TC-2.19: …", for the Backlog row. Lean: leave. **Ruling (Nathan, 2026-12-02): leave.**
  - **A departure in the Reconciler's Automation lines (Part D).** The Reconciler wrote the review's Mapping files for the DRAG cases, not the coverage report's ID-to-files map, since the map adds internal carriers (`dragRequest.test.ts`, `placement.test.ts`, `itemListOps.test.ts`, `popSession.test.ts`, `StatusColumn.test.tsx`, `descendantsProjection.test.ts`) that no approved mapping covers beside a surface test that proves the case whole. Those files are only missing from the lines. The same holds for BCU-1.9 (`useBoardLoad.test.ts`). Lean: leave. **Ruling (Nathan, 2026-12-02): leave.**
  - **Held by their own stories, not this one:** DRAG-7.10, DRAG-7.29 and DRAG-8.1 are `Open` on the coverage report's evidence (their clauses rest on skipped tests) and sit in `docs/planning/tech-debt-stories/hardening/drag-automation-hardening.md`. ATT-9.16 is deferred to API Test Hardening, and ATT-7.9 and TC-7.21 to Story 5.
  - **The `/code-review` nits on `tests/helpers/apiWriteScenario.ts`** (Results, 2026-12-01): the item edit's baseline body carries no `workphaseId`; the nullable-clear loop depends on field order; `withField` throws an opaque error for a nested path `data` lacks. Lean: leave all three. **Ruling (Nathan, 2026-12-02): leave all three.**

- **The code quality audit's findings #2, #3 and #4** (raised by the Auditor; touch the code, and #3 and #4 also the wiki and the test plan). Nathan ruled each on 2026-12-03, after the Architect weighed whether the story should have caught it: #4 is old code, #2 restores behavior no rule ever stated, and #3 is the one small gap.
  - **A column dragged past either end and released over the Backlog or Done list is discarded** (#2). A column drag has no session, so `client/src/components/workflow/dragCollision.ts:165` offers every droppable but the column itself, and the two lists at the board's ends score nearer than the first or last column. `over` becomes `status::backlog`, `useColumnManagement.ts::onColumnDrop` finds no column at that id and returns, and the column snaps back with nothing saved. Before the lists existed an overshoot landed on the first or last column, by geometry alone: no wiki rule, case or test stated it (wiki boards-columns-unsorted §7 is silent, and BCU-3.6 is a plain reorder). Options: leave the restored behavior as implementation, with no rule, case or test; defer it to Story 2, whose plan already asks whether the lists reorder among columns; or write it in as a rule. Lean (the Auditor's): take.
    - **Ruling (Nathan, 2026-12-03): leave it as implementation.** The Coder restores the old overshoot in the audit's fix batch (a column drag collides only with columns), with a Vitest case on the collision. No wiki change, no case and no Playwright test.
  - **A drag locked in the Backlog or Done list holds its context only over the short list** (#3). `dragStructure.ts:155` gives `boundsRect` only to a `'column'`, and `dragOverlayGeometry.ts:165-168` clamps `y` for every kind but a column, so a `'status'` list, drawn as a content-sized list inside a full-height body (`StatusColumn.tsx:46-60`), loses the context when the cursor goes down into the empty body. The drag pops out to Board and a release writes nothing, where in a merged column the same release commits. Wiki board-drag-interaction §2 and §3 give the outer-body bound to merged columns, and a DRAG-1 case holds it; neither names the lists, which Phase 1 added beside that page's other column rules. Options: the PO extends the bound to the lists as a deduction, with a Test Planner variant, a QA Engineer test and the Coder's two lines; or defer it to Story 2, whose Phase 1 edits the same page's rule 6 and §6.1. Lean (the Auditor's): take.
    - **Ruling (Nathan, 2026-12-03): defer to Story 2.** Landed in the Inbound of the roadmap's Story 2 entry (2026-12-03).
  - **A reparent under a parent that has no project leaves the child in its old project** (#4). `server/src/lib/itemHierarchy.ts:187` reads `parent?.projectId ?? item.projectId`, so a null project reads as no parent row, and the cascade guard at `:560` sees no project change. The line dates from 2026-09-11, before this story, and the wiki has never said what the project becomes when the parent has none. Options: cascade the null project to the child and its subtree; refuse the reparent, as a create does; or defer the choice. Lean (the Auditor's): defer, since only the API or MCP reaches it.
    - **Ruling (Nathan, 2026-12-03): defer to Cross-Project Item Moves.** Landed as its entry 3, with a row in entry 2's questions for the PO and Nathan (2026-12-03).
  - **The rest of the audit's findings** are batched, triaged and closed out in [the audit-fixes story](story-1-audit-fixes.md), which this plan keeps as its reference. That plan's Close-out is the record for all of them, #2 to #4 included.

## Living-docs handoff

- **Test IDs dropped from titles (QA Engineer, Phase 8, the title round after the coverage review, 2026-12-02).** Each is a test whose case its body doesn't prove, or one Nathan ruled to drop (Triage, "The coverage review's findings"). The tests stay.
  - `client/src/components/StatusColumn.test.tsx` "at Board layer a populated list reads "Move to %s" in one bottom zone" and "an empty list names itself too, and the label gives way to the incoming ghost (%s)": DRAG-3.31 (Nathan's ruling, 2026-12-02, as for `BoardColumn.test.tsx`'s two on 2026-12-01; a component render is in no approved category, and the surface tests prove the case).
  - `server/tests/routes/items.status.test.ts` "STAT-10.1: filing an item in a notifying workphase raises one, and a change of status raises none": STAT-10.3 (the Test Reviewer's first pass found it proves none of STAT-10.3's Then; the case stays `Planned` for Epic 8).
  - `items.status.test.ts` "STAT-5.3, STAT-5.5: workphaseId null names none, and active with it leaves an Active item with none": STAT-5.4 (the Test Reviewer's first pass found it proves none of STAT-5.4's Then; "STAT-5.4: …" in `tests/api/itemStatusEditsAndMoves.spec.ts` carries it).
- **Test IDs dropped from titles (QA Engineer, Phase 6, the retitling round, 2026-12-01).** Each is a test whose old case is deleted and whose replacement it doesn't prove, or one Nathan ruled to drop. The tests stay.
  - `server/tests/routes/items.crossProject.test.ts` "PUT accepts reparenting under a parent in a different project, on no workflow, and adopts its projectId": ATT-5.1 (the Test Reviewer, pass 4b: don't restamp it ATT-5.13, whose When it doesn't reach, since neither project uses a workflow).
  - `server/tests/lib/itemPositionScope.test.ts` "classifies a Free Backlog or Active item as workflow, whatever workphase it holds or lacks": TC-7.18 (pass 4b: it proves nothing TC-7.23's route test doesn't, and `classifyPositionScope` no longer takes a workphase).
  - `client/src/components/workflow/dragRequest.test.ts` "DRAG-3.12: same workphase, slot existing: always identity": DRAG-3.24 (pass 4c: the Done list holds no workphase, so the stamp no longer fits).
  - `dragRequest.test.ts` "DRAG-5.18: …" and "DRAG-5.22: …", and `placement.test.ts` "a detaching Stub in the Backlog list previews the append, …": DRAG-5.24 (Nathan's ruling, 2026-12-01; the B17 Playwright tests prove the case).
  - `server/tests/routes/columns.test.ts`: BCU-3.3. The two tests that carried it, BCU-3.2 and BCU-3.3, are now two titled BCU-3.7 (the case's two writes: a column created over a range that holds a workphase named Done, and one edited to run to it). A third BCU-3.7 test, a range over every workphase, was deleted: the first two prove both clauses (the Code Reviewer's F4).
  - `client/src/components/BoardColumn.test.tsx` "a populated column over a workphase named Done keeps Top and Bottom, as any column" and "an empty active region names the region and populated active regions keep Top and Bottom": DRAG-3.31 (Nathan's ruling, 2026-12-01; a component render is in no approved category, and the surface test proves the case). `client/src/components/ItemDetailPanel.test.tsx` "is offered for an item one level short of the cap": ATT-10.12 (same ruling). The tests stay.
- **Old IDs re-titled to their replacing cases (QA Engineer, Phase 6, 2026-12-01).** 175 `check:docs` hits in 34 files, each old ID moved to the replacing case in Scope's "Live cases deleted at close, each with its replacement", with the assertions the Test Reviewer named added in the same edit. The Test Reconciler's Automation lines for the replaced cases go with the cases' deletion at close.
- **Tests added or changed under a new ID, for the coverage report:** TC-2.36, TC-2.38 to TC-2.41, TC-2.44 (`items.positioning.test.ts`, `itemUnreadFields.spec.ts`), STAT-5.6 (`items.hierarchy.test.ts`), STAT-4.1 (`items.test.ts`, with its child's `positionScope`, `itemStatusCreate.spec.ts`), ATT-7.9 to ATT-7.13, ATT-1.19, ATT-1.20, ATT-9.19, ATT-9.21, ATT-8.5 and BCU-3.7 (route tests), DRAG-3.31 and DRAG-3.32 (`drag-band-contracts.spec.ts`: the empty lists name themselves, and the Backlog list shows no dividers), BCU-5.11 (`attached-children.spec.ts`, D top-level) and TC-7.21 (split into two tests in `itemReparenting.spec.ts`, the second skipped).
- **Stamps added and tests skipped, for the coverage report (QA Engineer, Phase 6, the retitling round's follow-up, 2026-12-01):** ATT-1.17 on `items.hierarchy.test.ts` "ATT-1.8, ATT-1.17: …"; ATT-1.18 on its "ATT-7.10, ATT-1.18: …" and `items.positioning.test.ts` "TC-2.41, ATT-1.18: …"; ATT-1.23 on `items.workphase.test.ts` "ATT-9.17, ATT-1.23: …"; ATT-9.16 on `boards.test.ts` "BCU-5.10, ATT-9.16: …". Skipped, so counting nothing: `items.hierarchy.test.ts` "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow …" (ATT-7.9 stays `Open`) and the TC-7.21 test of its third clause.
- **Test IDs dropped from titles (QA Engineer, Phase 6, pass 5):** DRAG-3.26 and DRAG-3.27 from `client/src/components/workflow/dragStructure.test.ts`'s "the Backlog and Done lists register as regions of no column…" test, which asserts a structural precondition and none of either case's Then (the Test Reviewer, pass 4c). The test stays, with no case ID.
- **Tests added under new case IDs (QA Engineer):** the new tests carry the IDs of Planned cases, and keep none of a replaced case's. Old-ID tests that hold a replacing case's halves stay under the old IDs until each replacing case is Open, then each is dissected and stamped (Review log, pass 2, "Proposed mappings"): DRAG-3.23 to 3.28, 3.24 to 3.29, 3.17 and 3.20 to 3.30 and 3.32, 3.18 to 3.31, 3.10 to 3.33, 3.9 to 3.26. No ID-bearing test was deleted this stop.
- **For the Architect or the Planner:** `.claude/guides/testing-strategy.md`'s smoke seam list names "Unsorted filing, with its attached workphase cascade". The cascade is gone (G10, G11), so the seam needs rewording when the smoke proposal in Triage is settled. **Done (the Architect, 2026-11-30):** Unsorted filing's seam is "with the filed item's attached branch", which the BCU-5.6 smoke test proves, and the Backlog and Done lists are a seam of their own.
- **Deleted tests that carried an ID (QA Engineer):** the two `ATT-1.15` UI tests in `tests/ui/attached-children.spec.ts`, "an older child reorder answer leaves the later parent cascade in its new workphase" and "child then parent answers reach the same cascaded workphase". They guarded the workphase cascade, which the status model removes, and the case is retired with no replacement. Their Vitest counterparts went in the Coder's Phase 5.
- **For the PO and Test Planner:** update boards-columns-unsorted §10 and the BCU-5 cases that describe the renamed group. Verify that a Free, Active item using Workflow tracking in a workflow with phases but missing its own workphase reads as Active in the API and appears under **Unknown workphase** on its board. Cover a status-only change, a workphase-only move and pre-migration history in the status-model catalog. Review ATT-8 under item-attachment §11a where a hierarchy write also moves the item.
- **For the PO and Test Planner:** record the child's own status on an attachment-only detach, D2's named and unnamed workphase destinations, and D5's accepted inputs on PUT and move in wiki item-attachment §2a and the corresponding cases.
- **For the PO and Test Planner:** record D3's project-derived membership and G20's Backlog ↔ Active preservation in wiki item-positioning. Cover eligible missing and foreign workphases, inherited and separate workflows, and a move requesting placement. Revise the TC-7.10 server test that assumes a missing workphase always leaves an item without an anchor scope.
- **For the PO:** G22's rule for missing and contradicting request fields, in wiki api-standards (Phase 1).
- **For the PO and Test Planner:** record D4's Backlog column beside the Done column in boards-columns-unsorted and board-drag-interaction, and D5's item and workflow reads, with their cases.
- **For the QA Engineer:** TC-7.10 stays as written, but its server test assumes a Free item with no workphase has no anchor scope. Under D3 a Backlog or Active item in a project that uses a workflow is in its order whatever workphase it holds, so the test's fixture changes. Each ID-bearing test whose case is replaced is re-titled with the new ID once the replacing case is `Open`; the tests of TC-6.11, TC-6.13 and BCU-3.4 go with the backfill, and those of ATT-1.15 and BCU-3.3 are retired with their cases.
- **For the Architect at close:** update the root project context for item status, attachment, the reach of the hierarchy primitive (its guardrail names the fields a PUT routes through it, and status joins them) and position scopes once the implementation is verified. The Coder fixed three passages in root `AGENTS.md` in Phase 5, since the built model made them false (Coder persona):
  - **The `items` row of the Tables list** said an item derives its workflow via `workphase → workflow`. It now says an item has a `status` and derives its workflow via the project's effective workflow (wiki project-tree §10).
  - **The diagram's `items` line** now says an item is filed in a workphase only while Free and Active.
  - **"Status is due to change"** under Architecture decisions is now "Status is an item's own field": `items.status` is outside the workflow, a workphase holds an item only while Free and Active, and the terminal flag stays in the database with nothing reading or answering it, so it isn't to be read or extended.
  - **Done (the Architect, 2026-11-30, with Nathan's approval).** The one-primitive guardrail names status beside parent, attachment and workphase, for `PUT` and move and for `resolveCreate`. "Status is an item's own field" points at wiki item-status, and the repo layout lists item status among the wiki's read-first topics. Attachment and position scopes needed no change: the root file points at the wiki for both and states nothing the status model made false.
- **Behavior decisions made while building:** ruled in Triage (Nathan, 2026-11-30). Both lists are accepted as implementation, and the clear and three other open items went to Stories 2 and 5. Item-attachment §9's passage on the way out, and item-positioning §7.3's last sentence, stay Planned for Story 5.
- **Planned passages now built** (the descendants' arrival, the Triage round after Phase 5): wiki item-attachment §9's paragraph on a detached descendant ("Each detached descendant of the moving item arrives the same way") and item-positioning §7.3's paragraph before the last ("Its detached descendants take the append fallback"), with ATT-5.18. The clear on the way out stays Planned: item-attachment §9's two paragraphs on it (the one on a subtree going out, and the example's last) and item-positioning §7.3's last. The markers on the descendants' arrival are off, and the "Still Planned" line below says so (PO, 2026-12-01).
- **Planned passages now built** (client side, Phase 5): wiki boards-columns-unsorted §3's placement list (what a board shows by status, tracking and workphase), §3b, §10's **Unknown workphase** group and badge; board-drag-interaction §2 rule 6 and §5 (the Backlog and Done lists are single bands that offer no placement by drag), §8 (a Stub set down in a column takes that column's status) and the drag out of Done or Backlog; item-positioning §7.4 and §7.5's Backlog counterpart. The cases: DRAG-3.26–3.35, DRAG-5.17–5.24, DRAG-6.32 and BCU-5's renamed group.
- **Planned passages now built** (server side, Phase 4; the board's half is Phase 5's): wiki item-status §1–§6, §7.1 and §7.2's title passage; api-standards §2.3a; item-attachment §1's row, §2 (its three bullets), §2a (the workphase a write leaves an item in, except the clear on the way out of §9), §6, §10, §11, §11a and §14; item-positioning §2, §2.1, §2.2, §4, §5, §6 and §7.3; boards-columns-unsorted §3a's two reads; project-tree §10's `effectiveWorkflowId`; row-references §2.
- **Passages superseded:** the passages each Planned passage names, as Phase 1 recorded.
- **Implementation passages to place:** none.
- **Test-plan cases affected (Phase 5):** the client's ATT-1.15 tests are deleted with the cascade mirror they guarded (`useItemManagement.test.ts`'s `describe('ATT-1.15: …')`, the case being retired with no replacement), and `itemWriteReconciliation.test.ts`'s four cascade tests with it (they carried no ID). The Vitest tests of ATT-9.3, DRAG-3.9, DRAG-3.18, DRAG-3.23 and DRAG-5.2 now assert the rule that replaces their case's, and `BoardColumn.test.tsx`'s second DRAG-3.18 test, the done label giving way to the ghost, moved to `StatusColumn.test.tsx` as DRAG-3.31.
- **Test-plan cases affected:** none lose a test or an ID in Phase 3. In Phase 4 the Vitest tests of ATT-1.3, ATT-1.6 (merged into one), ATT-9.1, ATT-9.2, ATT-9.4–9.7, ATT-9.10, ATT-9.11, TC-2.25, TC-6.11 and TC-6.13 (the three backfill tests under `describe('isTerminal flip')`, deleted with the backfill), BCU-3.4 (its test deleted with the refusal) and BCU-5.4 now assert the rule that replaces their case's.
- **Vitest tests, the descendants' arrival:** new, `server/tests/routes/items.crossProject.test.ts`: ATT-5.18 (a test of a Planned case, so it carries the new ID) and one with no ID, for the reindex the descendants' places can trigger. No ID-bearing test changed, and none was deleted. ATT-5.18 has no Playwright spec yet, the QA Engineer's. `tests/api/itemReparenting.spec.ts` is unaffected: the ATT-5 and ATT-9 suites ran with `--only`, 3 passed.
- **Vitest tests whose assertions or setup changed:**
  - **ID-bearing, for the Test Reviewer.** Each expected value is the seeded `flow` or `quick` template's new content, which no longer ends with a Done phase (migration 0012).
    - `server/tests/routes/boards.test.ts`: BCU-1.1 expects 3 workphases and columns where it expected 4. BCU-1.3 builds from `flow` where it built from `quick`, and expects 3 columns where it expected 2.
    - `server/tests/routes/workflows.test.ts`: TREE-10.5 adds a terminal `Closed` phase to the `flow` template through `fixtures.ts::addTemplatePhase`, since no seeded template holds one, and asserts it before the create; it expects the template's phases, notification flags, terminal flags and board columns with `Closed` where `Done` was. TREE-10.10's first test and TREE-10.11's closing check expect the three phase names where they expected four.
  - **No ID.** `workflowTemplates.test.ts` expects `flow` as three phases and `quick` as one. `deepSeed.test.ts` expects the seeded workphases to hold no terminal one, and now asserts every seeded item is Active.
  - **Playwright, edited with Nathan's leave** (2026-11-29, to be confirmed by a test-reviewer): `tests/api/workflowTemplates.spec.ts`, `tests/api/workflows.spec.ts`, `tests/api/boards.spec.ts` and `tests/ui/workflow-creation.spec.ts` expect the templates' new content, and `tests/ui/boards-layer.spec.ts` and the drag scenarios' helpers build their Done list with `seed.ts::addDonePhase`.
  - **Phase 4, ID-bearing, for the Test Reviewer.** Each changed because the rule it covers changed, or because its setup built a Done phase, which is a status now, or an Attached item's workphase, which it holds none of. A test of a Planned case that replaces one keeps the old ID until the replacing case is Open.
    - **`server/tests/lib/itemPositionScope.test.ts`:** TC-7.18 (the classification reads the project's workflow and the status, never a stored workphase).
    - **`server/tests/routes/boards.test.ts`:** TC-2.16 (a stranded Active item is in its workflow's order), BCU-5.2 and BCU-5.3 (an Active item with no workphase is what an invalid item is; Backlog and Done items aren't), BCU-5.4 (reversed: an Attached item is never an invalid item).
    - **`server/tests/routes/columns.test.ts`:** BCU-3.2 (reversed: a column may cover any run), and BCU-3.3's setup, which no longer sets a terminal flag.
    - **`server/tests/routes/workphases.test.ts`:** BCU-3.4 deleted with the refusal and TC-6.11, TC-6.13 with the backfill; BCU-4.7's setup builds an ordinary phase.
    - **`server/tests/routes/workflows.test.ts`:** TREE-10.5 and TREE-10.6 (a copy carries no done flag), and TREE-10.13's setup (its stranded item is Active).
    - **`server/tests/routes/items.test.ts`:** ATT-10.1 (a create with neither a project nor a parent is accepted), ATT-10.2 and ATT-10.3 (an Attached child holds no workphase, a create with none is Backlog).
    - **`server/tests/routes/items.attached.test.ts`:** ATT-1.3, ATT-1.4, ATT-1.5, ATT-1.6, TC-2.25, TC-6.5, TC-6.6 and ATT-7.7 (a parent's move or status writes nothing to its descendants; a made-top-level child is filed by its own status).
    - **`server/tests/routes/items.hierarchy.test.ts`:** TC-7.10 (an anchor is refused for an item that ends Done or has no workflow, and accepted for an Active one with no workphase), ATT-2.1, ATT-1.7, ATT-3.6, TC-7.11, ATT-7.5, ATT-1.2, ATT-7.1, ATT-7.2, ATT-9.4, TC-2.14, TC-7.13, ATT-7.6, ATT-8.1, ATT-3.9, ATT-1.8, ATT-7.7 (an Attached item holds no workphase, a detach files an Active one where it was shown), ATT-6.1, ATT-6.2, TC-2.20, TC-7.15, ATT-6.3, ATT-7.4, ATT-1.12, TC-2.8 (Done is a status), ATT-4.7 (the Attached links are in the board's attached list), ATT-8.4 (the attach logs a workphase entry), and the helper `itemHierarchyFixtures.ts::cardWithTwoStubs`, whose Stubs are Active.
    - **`server/tests/routes/items.crossProject.test.ts`:** ATT-2.2, ATT-3.6, ATT-5.1, ATT-5.2, TC-7.14, ATT-5.10 (attached items hold no workphase) and TC-7.18, TC-7.20 (the item is in its project's workflow's order).
    - **`server/tests/routes/items.positioning.test.ts`:** TC-6.9, TC-2.18, TC-6.1, TC-6.3, ATT-7.4, TC-6.2, TC-2.15, TC-5.5 and both TC-2.8 (a Done item is made one by its status, not by a terminal workphase); TC-2.12, TC-5.1 and the rest of the multi-phase reindex test keep their rule, over a setup with no terminal phase.
    - **`server/tests/routes/items.workphase.test.ts`:** ATT-9.1, ATT-9.2, ATT-9.4, ATT-9.5, ATT-9.6, ATT-9.7, ATT-9.10, ATT-9.11 (rewritten for the new rules, one test per old one except ATT-9.4, which has a second), and ATT-9.22 (new).
    - **The compatibility corpus's case names carry IDs and were re-recorded:** ATT-1.3/ATT-1.6/TC-2.24 (a workphase-only move writes nothing to descendants), ATT-9.1 (an Attached child accepts `null`, and a named workphase is a 400), and TC-6.1/TC-6.3 (done by status). Every other snapshot change was reviewed against the ruled behavior: the new `status`, `effectiveStatus` and `effectiveWorkflowId` fields, `isTerminal` gone, the activity types, an Attached item's null workphase, an Active item with no workphase now holding a position, the board's `backlog`, `done` and `attached` lists, and the corpus fixture's Done phase, which is an ordinary one beside a Done item.
  - **Phase 5, ID-bearing, for the Test Reviewer.** A test of a Planned case that replaces one keeps the old ID until the replacing case is Open; a new test of a Planned case carries the new one.
    - **The assertion's meaning changed:**
      - `client/src/components/UnsortedBucket.test.tsx` and `workflow/itemListOps.test.ts`: ATT-9.3 (reversed: an Attached item no longer opens the bucket or raises its badge, whatever its own workphase says).
      - `components/BoardColumn.test.tsx`: DRAG-3.18's first test (a column over a workphase named Done keeps Top and Bottom, where a terminal one named its workphase), and its second test, the done label giving way to the ghost, which moved to `StatusColumn.test.tsx`.
      - `workflow/dragRequest.test.ts`: DRAG-3.23 (a Done list's drop writes `{status: 'done'}`), DRAG-5.1 and DRAG-5.2 (a detach names the list's workphase and status, where it left out a workphase its Card already held, and DRAG-5.2 now says so).
      - `workflow/placement.test.ts`: DRAG-3.9 (the Done list, not a terminal column, previews no positioned insert), the Done-list case for DRAG-3.23 and the Stub detach in the Done list (DRAG-5.22), which had no ID, and DRAG-5.1, DRAG-5.2 and DRAG-5.3's request expectations (a detach names Active and its workphase).
    - **The expected placement gains `status: 'active'`** (a workphase list claims Active in a workphase), or the item given to `toRequest` names its status, with every assertion kept: `workflow/placement.test.ts` DRAG-1.4, TC-2.11, DRAG-3.11, DRAG-3.7, DRAG-1.23, DRAG-3.3, DRAG-6.10, DRAG-6.13, DRAG-6.12 and DRAG-3.2; `workflow/dragRequest.test.ts` DRAG-3.3, TC-7.1, TC-7.2, TC-7.3, TC-7.4, DRAG-3.1, DRAG-3.2, DRAG-1.23, DRAG-3.10, DRAG-4.1, DRAG-4.12, DRAG-4.34, DRAG-5.3, DRAG-5.4 and DRAG-5.5; `workflow/itemWriteReconciliation.test.ts` DRAG-6.1 and TC-2.28; `workflow/dragBands.test.ts` DRAG-3.5 and DRAG-3.15 (`isTerminal: false` is `statusList: null`).
    - **The Done list reads items by status:** `workflow/itemListOps.test.ts` DRAG-6.11 and TC-6.10 (the same order, over items whose status is Done).
    - **New tests of Planned cases:** DRAG-3.26 and DRAG-3.27 (`dragStructure.test.ts`), DRAG-3.27, DRAG-3.28, DRAG-3.34 and DRAG-6.32 (`itemListOps.test.ts`), DRAG-3.23, DRAG-3.27, DRAG-6.32, DRAG-5.22 and DRAG-5.24 (`placement.test.ts`), DRAG-3.24, DRAG-3.27, DRAG-3.34, DRAG-5.22 and DRAG-5.24 (`dragRequest.test.ts`) and DRAG-3.31 (`StatusColumn.test.tsx`).
  - **Phase 5, no ID.** New: `StatusColumn.test.tsx`, the region keys in `dragRegions.test.ts`, the load's three lists in `useBoardLoad.test.ts`, the Unknown workphase group's heading and tooltip in `UnsortedBucket.test.tsx`. Changed: `test/itemFixture.ts::makeItem` (`effectiveStatus` follows `status`), `test/dragFixtures.ts` (`region()` builds status lists, `statusOrigin`) and the load fixture's three lists.
  - **Phase 4, no ID.** New: `items.status.test.ts` (STAT-3.1–3.8, 4.1, 4.2, 4.4–4.7, 4.9, 5.1–5.8, 6.1–6.8, 7.1–7.6, 8.1–8.5, 9.1–9.5, 10.1–10.3 over HTTP, titled with each case's ID). Changed: `fixtures.ts::setupWorkflow` builds Todo, In Progress and Review, and `compatibilityFixture.ts` the Done item and an Active Stub.
  - **Playwright specs this change breaks, for the QA Engineer** (Phase 4's; Phase 5's are below): everything that sends or expects `isTerminal` (`tests/helpers/apiWriteScenario.ts`, `tests/api/workphases.spec.ts`, `tests/helpers/seed.ts::addDonePhase`), a Done list built by a terminal workphase, `GET /workflows/:id`'s `items`, item detail's `workflowId`, and an Attached item's workphase.
  - **Playwright specs this change breaks, Phase 5's, for the QA Engineer** (Nathan, 2026-11-30: the suite need not be green at this check-in, and the QA Engineer fixes it from this list). The smoke run fails 11 of its 27 tests and stops the area run, so the areas ran with `--only` (DRAG, ATT, BCU, TC, TREE): 342 passed, 26 skipped and 192 failed. The failures group by cause, none of them a behavior the plan didn't rule:
    - **A helper or spec reads `items` off `GET /workflows/:id`** (53, "reading 'filter'": the boundary scenarios of `drag-descendants-placement`, `drag-5-stub-detach`, `drag-forced-stop`, `drag-band-contracts`, `drag-target-classification`, `drag-preview-reconciliation`, `drag-column-bands` and the cross-column and cross-project API specs). The list is `GET /workflows/:id/items`.
    - **A spec expects `isTerminal`** on a workphase (13: `apiRequestReferences`, `apiRequestValidation`, `apiWriteScenario.ts`, `seed.ts::addDonePhase`).
    - **A spec expects an Attached item to hold its parent's workphase, or the cascade** (about 70): `attachedChildren.spec.ts`, `items.spec.ts`'s derived workphase, `attached-children.spec.ts` (ATT-1.15's two UI tests are retired with the case; ATT-9.4, ATT-11.2, BCU-5.5), `unsorted-filing.spec.ts` (BCU-5.6, BCU-5.7), `item-create-cap.spec.ts` (ATT-10.6), and the Given of many `drag-*` specs (`[parentId, isAttached, workphaseId]` now ends in `null`, DRAG-7.9 among them).
    - **A Done list built by a terminal workphase** (about 20): `seed.ts::addDonePhase` now builds an ordinary column named Done, which sits beside the board's own Done list, so `getByRole('group', { name: 'Done' })` finds two and `main [role="group"]` counts five where it counted three (`boards-layer.spec.ts`, BCU-3.6; DRAG-3.9, DRAG-3.10, DRAG-3.18, DRAG-3.23, DRAG-3.24, DRAG-5.14, DRAG-4.3, TC-6.4).
    - **A spec reads the old group's wording:** "Unknown status" is "Unknown workphase" (`unsorted-unknown-status.spec.ts`, BCU-5.5).
    - **An item created with no workphase is Backlog now, not Unknown** (about 20): the specs that make an Unknown-status item for Unsorted by creating one without a workphase (`drag-contexts`, `drag-layer-transitions`, `drag-locked-contexts`, `unsorted-unknown-status`, DRAG-1.9, DRAG-1.16, and the forced-stop specs whose column read "Review" and now reads "Backlog"). An Active item with a workphase the workflow doesn't have is the Unknown one.
    - **A detach through the Sheet keeps the child's own status** (D5), so the child lands in the Backlog list, not a column (TC-5a.1, ATT-9.4).
    - **Checked by hand, not by a spec:** a throwaway probe (deleted) dragged a Card to the Done list, a Done Card to a column, a Backlog Card to a column and a column Card to Backlog on the real stack, and each wrote what the request in `dragRequest.test.ts` says. The remaining failures read as the causes above; any that doesn't should be read against the board by the QA Engineer before it is called a spec change.
- **Wiki sections added, changed, moved or removed** (PO, at close; for the Test Planner's pass, written 2026-11-30):
  - **Added:** the page `item-status` (§1–§7), api-standards §2.3a, boards-columns-unsorted §3a and §3b, and project-tree §10's `effectiveWorkflowId` paragraph.
  - **Changed, a passage replaced:**
    - item-attachment §1 (the table's first and second rows), §2 (its first three bullets), §2a (what a write leaves an Attached item, an Attached item's own workphase, how a detach files an item, and an item with no workflow), §6, §9 (the Attached result, and a project that uses no workflow as a destination), §10, §11 (its bullets, and the reparent to root) and §14;
    - item-positioning §2 (the comparison scope, and `positionScope`), §2.1 (the table's cascade and Active-to-done rows, and the status writes added), §2.2 (five things a move names), §4, §5, §6 (the split follows status), §7.1 (a refused request, and the Done and Backlog columns) and §7.4;
    - boards-columns-unsorted §2, §3, §6 (the second rule and its refusals), §8 (the terminal-flag check) and §10 (`invalidItems`, an item with no workphase, an Attached item);
    - board-drag-interaction §2 rule 6, §5 (the terminal region, the Done and Backlog band), §6 (an attach's workphase) and §8 (a detach files by the column's status);
    - project-tree §10 (a project's items come along with their statuses), and row-references §2 (leaving a workphase out).
  - **Changed, wording only:** item-attachment §10 (the reopened parent); item-positioning §2's null-position sentence, §2.2's `workphaseId: null` and §7.1's "Done columns"; boards-columns-unsorted §2's MCP sentence and §10's second bullet; item-status §7.1's create; item-sheet's "Adding a child"; the Open questions of boards-columns-unsorted (the column editor, a board out of step, the Unsorted badge) and board-drag-interaction (zooming into a done column).
  - **Retitled:** item-positioning §7.4 ("The Done and Backlog columns accept drops, but never positioned inserts") and boards-columns-unsorted §6 ("A board's columns don't overlap"). The section numbers are unchanged.
  - **Moved:** none.
  - **Removed:** item-attachment's Open question on a project that uses no workflow; boards-columns-unsorted §6's second rule and its two refusals, §8's terminal-flag check; item-positioning §6's terminal-flag bullets and §2.1's two rows; the "inherits its parent's workphase" bullets of item-attachment §2.
  - **Still Planned:** item-status §2.2's second passage (Story 5) and §7.2's first and third (Epic 8); item-attachment §9's clear on the way out, its two paragraphs, and item-positioning §7.3's last paragraph (Story 5, ruled in Triage). The descendants' arrival is built and unmarked.
