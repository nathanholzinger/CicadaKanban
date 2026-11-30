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
  - wiki item-status §1, §2.1, §2.2 (its first passage), §2.3, §3, §4, §5 and §6, and §7.1 if the Architect confirms the activity log's pattern carries it (Open questions);
  - wiki api-standards §2.3a (G22);
  - wiki item-attachment §1 (the table's first row), §2 (its first three bullets), §2a, §6, §9 (what an attached result holds, and a project that uses no workflow), §10, §11 (its bullets and the reparent to root), §11a and §14, with its Open question on a project that uses no workflow answered and removed;
  - wiki item-positioning §2 (a Free item's scope, and `positionScope`), §2.1, §2.2, §4, §5, §6, §7.3, §7.4 and §7.5;
  - wiki boards-columns-unsorted §2, §3, §3a (the workflow's reads), §3b (the Backlog and Done columns), §6, §8 and §10;
  - wiki board-drag-interaction §2 (rule 6), §5, §6 and §8;
  - wiki project-tree §10 (`effectiveWorkflowId`, and what a project's change of workflow does to its items);
  - wiki row-references §2 (leaving a workphase out).
  - **Planned, and not built here:** wiki item-status §2.2's second passage (the **Tracking** label and `trackingMode`), which Story 5 builds, and §7.2, which waits for notifications to be built out in Epic 8. Its title passage is built here only if the OQ2 fix lands. Wiki item-sheet's Open question on the item's status has no Planned passage.
  - **Not touched:** wiki item-attachment §12. Its Stub and done looks are Stories 2 and 4's.
- **Test-plan cases** *(the Test Planner, Phase 2)*. Every case here is `Planned`, written beside the live case it replaces. At close the PO clears the built passages' markers, the cases become `Open`, and the Test Planner deletes each replaced or retired live case and repoints the links to it.
  - **The new page's catalog, [`item-status/`](../../test-plans/item-status/INDEX.md):**
    - built here: STAT-1.1–1.5 (§1, §2.1, §2.3), STAT-2.1 (§2.2's first passage), STAT-3.1–3.8, STAT-4.1–4.9, STAT-5.1–5.8, STAT-6.1–6.8, STAT-7.1–7.6 and STAT-8.1–8.5;
    - built here if the Architect confirms §7.1: STAT-9.1–9.6;
    - built here if OQ2's fix lands: STAT-10.2;
    - planned, not built here: STAT-2.2 (§2.2's second passage) and STAT-10.1 and STAT-10.3 (§7.2, Epic 8).
  - **item-attachment:** ATT-1.17–1.23, ATT-3.12–3.14, ATT-4.15, ATT-5.11 (ruled, both halves: its first half is ATT-9.22), ATT-5.13–5.15, ATT-5.17, ATT-6.4–6.6, ATT-7.9–7.13, ATT-8.5, ATT-9.14–9.22, ATT-10.10–10.12 and ATT-12.10. ATT-5.16 joins them only if the Coder builds the clear on the way out of a project that uses no workflow (wiki item-attachment §9; Phase 4).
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
- **A Coder's option worth sizing in Phase 3:** the board response synthesizes the Backlog and Done columns as columns with reserved ids, so the drag layer treats Done as a done card list and Backlog as a list in G20's order with no manual reorder. The Done region's `isTerminal` becomes "is the Done column", and each column's drop sends a status in place of a workphase.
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
- **Notifications.** Entering Done raises none (D5). Preserve workphase-triggered notifications. For OQ2, make a combined rename and qualifying move use the new title inside the same transaction, but only if that's a quick fix to the displayed text alone. If it's more, or changes when or why a notification is raised, defer it with wiki item-status §7.2 to Epic 8 (Amendments, 2026-11-29).
- **Activity history.** Distinguish a change of item status from a move between workphases within Active. When one write changes both, its activity must make both changes intelligible. Today `itemHierarchy.ts::applyHierarchyRequest` writes workphase moves as `status_change` with `fromWorkphaseId` and `toWorkphaseId`. `POST /items` also uses that event type for “Created”. Verify that an upgraded history still describes those rows as a workphase move and a creation, respectively. OQ3 owns the wording for a move to no workphase.
- **Positions.** Apply D3 to both `classifyPositionScope` (wire label) and `positionScopeFor` (rows used by the resolver). Use the resulting project's effective workflow for the subject and its owning and inheriting projects for candidate rows. Anchor validation, append, reindex and the threshold count must see the same order. Retain `ItemWrite.reindexed` when the resolver renumbers rows.
- **Inputs.** In `schemas/items.ts`, use the shared status enum as an optional, non-nullable input on create, update and move. Preserve omission in the request parser so G14 can resolve a workphase-only create and updates never receive the create default. Extend `hierarchyFieldsSchema`, `itemMoveIntentSchema`, the ordered parser, `toHierarchyRequest` and the neutral `HierarchyRequest` so a status-only move reaches the primitive. On PUT, read `status` and `workphaseId` too, and pass them to the primitive, including on an edit that changes only one of them. Anchor and side stay off PUT. Apply D5's update and move rule for a named workphase on both endpoints. Preserve the metadata-only edit path. POST and PUT use staged field parsing. Keep the object-body check, target 404, ordered field/reference/business 400s and no-write-on-refusal behavior. Unknown fields on loose write objects stay ignored unless explicitly forbidden.
- **Outputs.** Require both status fields in the shared strict `itemSchema` so `ItemWrite`, `ItemChild` and `ItemDetail` inherit them. Populate both fields in each producer, including board detail and the workflow's item list. `effectiveStatus` is a computed response field. Preserve depth, `positionScope`, activity and reindex disclosures where their contract defines them. Apply D5's reads: `effectiveWorkflowId` replaces item detail's `workflowId`, and the workflow read splits, with D6's legacy workphase references ignored for membership. Size D4 against `boardDetailSchema`: a resolved workphase column currently requires real range endpoints, an `entryWorkphaseId` and workphase sub-rows. Give Done and the attached tree a truthful response shape without manufacturing workphase data.
- **Routes:**
  - `POST /items` takes an optional status (G14) and allows a create without a project or parent (D5). Update the REST contract, MCP's create description and the compatibility cases for the former refusal and for D5's child-create bullet. `create_item`'s workphase description loses the shown-phase rule. Cover creating an Active item and setting an existing item to Active without a project or workphase. Keep G9's refusal for an explicitly named workphase;
  - remove `isTerminal` from workphase create/update inputs, runtime decisions and public workphase/template-phase outputs. Project the retained DB field out of responses, including nested workflow, board and template reads. Update workflow copy/seed paths. Remove the flip backfill and its workphase-specific 400 metadata. Retain unrelated column-overlap errors;
  - `columnRanges.ts` loses the done-and-active column rule and `findColumnsMixingTerminalAfterFlip`;
  - `GET /workflows/:id` drops its items. The new `GET /workflows/:id/items` returns them under D5's membership, with `status` and `effectiveStatus` on each row, and lands with its contract registration (`routeDiscovery.test.ts`). `workflowItems.ts::getWorkflowItems` goes. `server/AGENTS.md`'s route table names the item list in the same change.
- **MCP and Bruno.** Update both the advertised input and REST adapter for `create_item` and `move_item`. Today `move_item` requires `workphase_id` and reports a workphase in its success text. Support a status-only move, preserve existing workphase calls, and describe `move_item` as placing an item next to another, optionally changing its values in the same write. Expose optional status and workphase in `update_item`, and say a detach may name its workphase. `get_item`'s description names `effectiveWorkflowId`. `get_workflow` returns the workflow and its workphases, and a new `list_workflow_items` tool returns its items. Preserve raw argument forwarding and REST-owned validation. Refresh affected examples in `bruno/`, including the workphase create that currently sends `isTerminal`, and add a request for the workflow's item list.
- **Generation and verification.** After changing the server schemas and registrations, run `npm run contracts:generate` and `npm run contracts:check` from the root. Commit `server/contracts/openapi.json` and `client/src/api/generated.ts` with the changes. Use the existing request-enforcement and parse-parity suites for shape, wrong types, explicit null and invalid enum strings. Exercise real writes, strict responses and side effects through the compatibility corpus. Update OQ5 and rebuild OQ10's foreign-item fixture. Check MCP parity, stdio advertisements and Bruno requests. Review each intentional snapshot difference against the ruled behavior.

**Stop:** use the Phase 3 check-in rule for any slice that can land here.

### Phase 5 — The board's minimum *(Coder)*

- **The board response:** each item's `status` and `effectiveStatus`, attached items listed by tree, Unsorted membership and `needsAttention` by G7 using the tracking behavior in effect, and the Backlog and Done columns (D4).
- **Client contract consumers.** Update the narrowed create/update/move inputs in `client/src/api/transportTypes.ts`, the API wrappers and the UI models in `client/src/types.ts` against the regenerated declarations. Update `makeItem` and drag fixtures. Preserve the UI's optional `positionScope` and the wire response's required field. `transportTypes.ts`'s item detail picks `effectiveWorkflowId` in place of `workflowId`. `api/workflows.ts::fetchWorkflow` and the UI's `WorkflowWithDetails` follow the split; nothing in the UI calls them today. Verify `useBoardLoad` collects Done items and attached descendants from the new response even when they have no workphase sub-row.
- **The client:**
  - update the **Unknown workphase** heading, its tooltip and the `unknownStatusItems` prop and selector names. The tooltip should tell the user to choose a workphase. Carry the wording through component tests and the Playwright specs that find this group;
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
| `domain/itemStatus.ts`, `schemas/items.ts::itemStatusSchema` | G1: the three values, shared by the table and the wire. Built: the column and the response field. `status` is optional input on no write yet |
| `drizzle/0012_item_status.sql` | D5's backfill, D3's one-time placement, D6's drop of the templates' Done phases. Reads the terminal flag once |
| `db/runMigrations.ts::seedWorkflowTemplates` | D6's exception for a database with no templates yet: the same shape the SQL leaves an existing one |
| `tests/lib/statusMigration.test.ts`, `tests/lib/runMigrations.test.ts` | The backfill over every case D3 and D5 name; a start-up leaves an item with no project alone |
| `tests/helpers/seed.ts::addDonePhase` | A templated board's Done list, built as a user would, until Story 7 deletes terminal workphases |
| `itemHierarchy.ts::validateHierarchyRequest`, `resolveCreate` | G9's 400, D5's refusals, G14 |
| `itemHierarchy.ts::resolveCreatePlacement`, `applyHierarchyRequest` | Shared position/completion rules for create and move (#45, #24), including D2 |
| `itemHierarchy.ts::resolveCreateWorkphase` | D5's child create: G14 for a detached child, G10's refusal for an attached one |
| the status-in-effect walk, beside `itemTree.ts` | G11 |
| `itemPositionScope.ts::classifyPositionScope`, `positionScopeFor` and read helpers | D3 on reads and writes (#44, #25) |
| `attachedCascade.ts` | Deleted (G10) |
| `routes/workphases.ts::backfillItemsForTerminalFlip` | Deleted (G5) |
| `columnRanges.ts::findColumnsMixingTerminalAfterFlip` | Deleted (G5) |
| `routes/boards.ts` | G7; D4's Backlog and Done columns and attached items |
| `routes/items.ts` (PUT inputs, `GET /:id`) | D5's PUT fields and update/move rule; `effectiveWorkflowId` |
| `routes/workflows.ts` (`GET /:id`, new `GET /:id/items`) | D5's split workflow read |
| `workflowItems.ts::getWorkflowItems` | Deleted (D5: the list follows project membership) |
| `schemas/items.ts`, `schemas/boards.ts`, `schemas/workflows.ts`, `schemas/workphases.ts`, `schemas/workflowTemplates.ts` and their contract registrations | Item writes and projections, board/detail shapes and terminal-flag removal |
| `mcpTools.ts`, `api/transportTypes.ts`, `useBoardLoad.ts` | MCP advertisement and adapters, client input types, board reads |

## Results

## Review log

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

## Open questions

- **For the Architect:** whether the activity log's current pattern can carry wiki item-status §7.1 without overloading an event type: a status entry and a workphase entry, each recorded by the write that changes it, a create's single entry, and entries from before the upgrade reading as they were recorded. If it can, this story builds §7.1. If it can't, §7.1 keeps its Planned marker past this story, and Epic 7's activity-log question (Q5) takes it.
- **For the Coder and the Architect (Nathan's ruling, 2026-11-29):** build OQ2's fix now only if it's quick and changes the text a notification shows and nothing about when or why one is raised. Phase 4 lists it: a rename and a move in one `PUT` write the old title into the notification. If it takes modest effort, or changes more than the text, defer the fix with wiki item-status §7.2 to Epic 8. §7.2 is Planned until then. If the fix lands, the handoff lists the title passage as built, and the PO clears only that marker.
- **Settled in Phase 1:** OQ2's title and OQ3's words are in wiki item-status §7, pending Nathan's review of the page. Story 5 owns recovery when a workflow becomes usable, and the Inbox epic owns its projectless controls. Placement by drag within the Backlog column stays with [Story 2](story-2-board-under-status-model.md), as D4 has it (Nathan, 2026-11-29).
- **For Nathan, from Phase 3's Coder:** migration 0012 has already run on `server/data/kanban.db`. The dev backend runs under `tsx watch`, so it restarted on the Coder's save of `runMigrations.ts` (2026-11-29, 18:46) and applied the migration. A read-only check found it sound: 93 items, 76 Active and 17 Done, the 17 being the free items that were in a terminal phase; all 52 attached items Active; every item in a workflow's order holding its own position. No copy of the database from before the migration was taken, so the old positions of the items it placed can't be compared. Until Phase 4 lands the app writes no status, so an item created or moved on the dev stack stores `backlog` wherever it's filed. Stop the dev backend, or point it at a copy, while Phases 4 and 5 are edited: each save restarts it, and a half-written change reaches the real database.
- **For the Coder, Phase 4:** `tests/helpers/apiWriteScenario.ts` still sends and expects `isTerminal` on a workphase write, since the flag stays in the API until Phase 4 removes it from the workphase inputs and outputs. It changes with that removal, with the Bruno request the Approach names.

- **For the Architect (Nathan's referral, 2026-11-29): D4's board response shape.** Phase 3's regeneration added only `status` to the shared `Item`, which the board's rows inherit, so the shape is open and Phase 4's board producer and Phase 5's client wait on it. Today `resolvedColumnSchema` requires real range endpoints (`boardId`, `startWorkphaseId`, `endWorkphaseId`), an `entryWorkphaseId` and workphase sub-rows, and every item reaches the client through a workphase sub-row, `uncovered` or `invalidItems` (`useBoardLoad.ts`). The Coder sized two options:
  - **Top-level sections (the Coder's lean).** `BoardDetail` gains `backlog`, `done` and `attached` beside `columns` and `unsorted`, each a list of items carrying `status` and `effectiveStatus`: Backlog in G20's order, Done by completion, attached items by tree. `columns` and `unsorted` keep their shape, so no workphase data is manufactured, as Phase 4's Outputs bullet requires. The client's `useBoardLoad` maps the two sections to reserved-id regions for the drag layer, so the roadmap's reserved-id idea lands client-side. The server change is small; Phase 5 carries the mapping.
  - **Synthetic columns.** The server emits Backlog and Done as entries in `columns` with reserved ids, so the drag layer needs little change. `boardId`, the range endpoints, `entryWorkphaseId` and each sub-row's workphase become null or invented, which loosens the generated client type for every consumer of `columns` and forces each to tell a real column from a synthetic one.
  - **What it blocks.** Phase 4's board and workflow-item-list producers (the `status` and `effectiveStatus` population is the same either way), and Phase 5. The rest of Phase 4 (the primitive, effective status, inputs, workphase `isTerminal` removal, MCP and Bruno) doesn't depend on it.

## Triage

- **A stale `effectiveStatus` after an older child answer** (raised by the Test Planner; touches the wiki and the test plan). ATT-1.15 is retired with the cascade it guarded. Its hazard has a successor: a parent's status write changes what its Attached descendants read, and an older answer for a child could put back an `effectiveStatus` read before the write. No wiki rule says what the client does, and Story 1's board draws no effective status. Options: write the rule and a case now; defer both to the story that first draws an effective status on a Stub (Story 2's done look or Story 4's checkbox); leave it unruled. Lean: defer.
  - **Ruling (Nathan, 2026-11-29): defer to the story that draws it.** Landed in the Inbound of the roadmap's Story 2 entry, since its done look is the first to draw a Stub's effective status. It stays there until its plan is written.
- **A Free item filed in another workflow's terminal workphase backfills to Done** (raised by the Coder; touches the code and its test). D5 says a Free item whose old workphase had `is_terminal = 1` is stored `done`, and the migration reads it so, the workphase's workflow aside. Before the upgrade the app read such an item as unfiled, in Unsorted, since its workphase wasn't one of its project's workflow's (wiki item-positioning §2). It was completed when it entered that phase, and it holds its `completedAt`. Options: leave it as shipped, Done; or store it Active, as the old Unsorted reading had it. Lean: leave it. `statusMigration.test.ts` pins it as `doneForeign`.
- **The upgrade keeps the position of an item with no workphase** (raised by the Coder; touches the code and its test). D3 appends an item whose position is null or ranked in another workflow, and keeps the order of the rest. An item with no workphase and a position, one whose workphase was deleted from under it, is neither. The migration keeps its position in its project's workflow's order, since it was ranked there before the workphase went. Options: leave it as shipped; or append it with the unranked. Lean: leave it.
- **Items a legacy start-up homes after the migration aren't placed by it** (raised by the Coder; touches the code). `runMigrations` moves a workflow with no project, and the items with none beside it, into "Default Project" after the migrations run, so the SQL sees them as having no workflow, and D3's append skips any that hold no position. It affects only a database from before projects (migration 0003) that was never started since. Options: leave it as shipped, since no such database is known; or move the placement into start-up, after the homing. Lean: leave it.
- **The `quick` template's description changed** (raised by the Coder; touches the code and the snapshots). It read "Simple two-step workflow for quick tasks" and now has one phase, so the migration and the seed say "Single-phase workflow for quick tasks". The plan names only the dropped phases. Options: leave it as shipped; or restore the old text. Lean: leave it; the template is retired by [its story](../tech-debt-stories/retire-quick-workflow-template.md).
- **The backfill, D3's one-time placement and the templates' dropped phases have no test-plan case** (raised by the Coder; touches the test plan). `statusMigration.test.ts` covers them and carries no ID. STAT-9's upgrade case is about activity history, and nothing states the starting statuses or the placement as a case. Options: the Test Planner writes cases for D5's backfill and D3's placement, and the test takes their IDs; or leave them as an internal test. Lean: write the cases, since D5's starting statuses are a ruled outcome.
  - **Close the gap (Nathan, 2026-11-29):** the Test Planner writes the cases for D5's backfill, D3's one-time placement and D6's dropped template phases. The QA Engineer then titles the matching `statusMigration.test.ts` tests with their IDs, and the Test Reviewer checks them. The cases are written against wiki item-status §4 and item-positioning, so the PO confirms those pages state the starting statuses and the placement before the Test Planner begins.

## Living-docs handoff

- **For the PO and Test Planner:** update boards-columns-unsorted §10 and the BCU-5 cases that describe the renamed group. Verify that a Free, Active item using Workflow tracking in a workflow with phases but missing its own workphase reads as Active in the API and appears under **Unknown workphase** on its board. Cover a status-only change, a workphase-only move and pre-migration history in the status-model catalog. Review ATT-8 under item-attachment §11a where a hierarchy write also moves the item.
- **For the PO and Test Planner:** record the child's own status on an attachment-only detach, D2's named and unnamed workphase destinations, and D5's accepted inputs on PUT and move in wiki item-attachment §2a and the corresponding cases.
- **For the PO and Test Planner:** record D3's project-derived membership and G20's Backlog ↔ Active preservation in wiki item-positioning. Cover eligible missing and foreign workphases, inherited and separate workflows, and a move requesting placement. Revise the TC-7.10 server test that assumes a missing workphase always leaves an item without an anchor scope.
- **For the PO:** G22's rule for missing and contradicting request fields, in wiki api-standards (Phase 1).
- **For the PO and Test Planner:** record D4's Backlog column beside the Done column in boards-columns-unsorted and board-drag-interaction, and D5's item and workflow reads, with their cases.
- **For the QA Engineer:** TC-7.10 stays as written, but its server test assumes a Free item with no workphase has no anchor scope. Under D3 a Backlog or Active item in a project that uses a workflow is in its order whatever workphase it holds, so the test's fixture changes. Each ID-bearing test whose case is replaced is re-titled with the new ID once the replacing case is `Open`; the tests of TC-6.11, TC-6.13 and BCU-3.4 go with the backfill, and those of ATT-1.15 and BCU-3.3 are retired with their cases.
- **For the Architect at close:** update the root project context for item status, attachment, the reach of the hierarchy primitive (its guardrail names the fields a PUT routes through it) and position scopes once the implementation is verified. Two passages in root `AGENTS.md` name the old model and change then, not before, since they describe today's code:
  - **The `items` row of the Tables list** says an item derives its workflow via `workphase → workflow`. Once Backlog, Done and Attached items hold no workphase, an item uses its project's workflow (wiki project-tree §10).
  - **"Status is due to change"** under Architecture decisions, which the built status model retires.
- **Behavior decisions made while building, for the PO to rule on:**
- **Planned passages now built:**
- **Passages superseded:**
- **Implementation passages to place:**
- **Test-plan cases affected:** none lose a test or an ID in Phase 3.
- **Vitest tests whose assertions or setup changed:**
  - **ID-bearing, for the Test Reviewer.** Each expected value is the seeded `flow` or `quick` template's new content, which no longer ends with a Done phase (migration 0012).
    - `server/tests/routes/boards.test.ts`: BCU-1.1 expects 3 workphases and columns where it expected 4. BCU-1.3 builds from `flow` where it built from `quick`, and expects 3 columns where it expected 2.
    - `server/tests/routes/workflows.test.ts`: TREE-10.5 adds a terminal `Closed` phase to the `flow` template through `fixtures.ts::addTemplatePhase`, since no seeded template holds one, and asserts it before the create; it expects the template's phases, notification flags, terminal flags and board columns with `Closed` where `Done` was. TREE-10.10's first test and TREE-10.11's closing check expect the three phase names where they expected four.
  - **No ID.** `workflowTemplates.test.ts` expects `flow` as three phases and `quick` as one. `deepSeed.test.ts` expects the seeded workphases to hold no terminal one, and now asserts every seeded item is Active.
  - **Playwright, edited with Nathan's leave** (2026-11-29, to be confirmed by a test-reviewer): `tests/api/workflowTemplates.spec.ts`, `tests/api/workflows.spec.ts`, `tests/api/boards.spec.ts` and `tests/ui/workflow-creation.spec.ts` expect the templates' new content, and `tests/ui/boards-layer.spec.ts` and the drag scenarios' helpers build their Done list with `seed.ts::addDonePhase`.
- **Wiki sections added, changed, moved or removed** (PO, at close):
