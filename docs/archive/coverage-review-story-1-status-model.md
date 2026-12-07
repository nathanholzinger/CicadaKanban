# Coverage review: Epic 4, Story 1 (the status model)

**Scope:** the story's Phase 6 close, `docs/planning/epic-4-stories/story-1-status-model.md`.
**Tree judged:** `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6` (the working tree). The green run judged `3e1d9e6688e09e6fe8aa86a870e70240acde3181`: `npm run check` exit 0, and `npm run test:e2e` 624 passed, 0 failed, 27 skipped (`tests/output/qa-p6r3-full1.json`). Outside `docs/` the two trees are identical.
**Run in four parts,** one fresh Test Reviewer each, by catalog folder: Part A (`item-status/`, `project-tree/`, `boards-columns-unsorted/`, `item-sheet/`), Part B (`item-attachment/`), Part C (`item-positioning/`) and Part D (`board-drag-interaction/`). Each part below is that reviewer's report, word for word.

---

# Coverage review, Epic 4 Story 1: Part A (item-status, project-tree, boards-columns-unsorted, item-sheet)

## Tree

- **Tree judged:** `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`, the working tree. Outside `docs/` it matches the green run's tree, and nothing under `docs/test-plans/` differs.
- **Green run's tree:** `3e1d9e6688e09e6fe8aa86a870e70240acde3181`.
- **item-sheet has no cases.** Its `INDEX.md` holds no suites, so there's nothing to judge in that folder.

**How deep each test was read:**
- **Dissected,** because this review is the test's second dissection in the scope:
  - the STAT Playwright API specs (first dissected in pass 2);
  - `server/tests/routes/items.status.test.ts` (pass 1);
  - `server/tests/lib/statusMigration.test.ts` "STAT-9.6" (pass 4a);
  - `tests/ui/board-status-lists.spec.ts` (pass 2);
  - `tests/api/workflowItems.spec.ts` (pass 2);
  - `tests/ui/boards-layer.spec.ts` "BCU-3.6" (pass 4c);
  - `server/tests/routes/boards.test.ts` "BCU-1.1", "BCU-1.3", "STAT-1.2" and "BCU-1.11";
  - `server/tests/routes/workflows.test.ts` TREE-10.10, 10.11, 10.13 and BCU-7.3;
  - `tests/ui/unsorted-unknown-status.spec.ts`, as a new mapping.
- **Confirmed only,** per Nathan's ruling that tests dissected in passes 4b and 6 have had both dissections:
  - BCU-3.7, BCU-4.8, BCU-5.8 to 5.13, TREE-10.14 and TREE-10.15;
  - the STAT carriers in items.test.ts, items.workphase.test.ts, items.hierarchy.test.ts and items.positioning.test.ts.
  - Passes 7, 8 and 9 already confirmed every change made after pass 6, up to the green tree. Nothing has changed since.
- **Settled:** the Thens of BCU-1.5, 1.6, 1.10, the BCU-2 and BCU-4 setups, TREE-10.1, 10.10, 10.11 and TREE-9.2 changed only by a repointed link or by dropping "non-terminal". No clause was added or removed, so they stay settled and were surveyed.
  - BCU-1.7 to 1.10's `useBoardLoad.test.ts` changed only in its fixture's shape (the three lists, and `isTerminal` dropped). That keeps every clause, so those tests were surveyed too.

## Coverage Mapping

**Naming:** a test is named by its title's case-ID prefix, which is unique in its file, then the start of its title. Paths are from the repo root.

**Automation lines:** for every case marked Automated below, the line lists the files the coverage report's ID-to-files map gives for it. BCU-5.14 is the one exception: its line is `tests/ui/unsorted-unknown-status.spec.ts`, written after the stamp.

### item-status

- **STAT-1.1** (P0) — Automated. Proves the case: `tests/api/itemStatus.spec.ts` "STAT-1.1: every item holds exactly one status…". It reads A, B, the detached child, C (attached), D (in P0) and E (no project), and each status is one of the three values.
- **STAT-1.2** (P1) — Automated. Proves the case: `server/tests/routes/boards.test.ts` "STAT-1.2: a workphase held by a Backlog, Done or Attached item means nothing".
  - The Given is asserted.
  - After each direct edit (Doing, a foreign workphase, none): backlog is [X], done is [Y], attached is [Z]; Doing's column is empty and Todo's is [A]; `invalidItems` and `uncovered` are empty; `needsAttention` is false; statuses are unchanged on the list and on each item's read.
- **STAT-1.3** (P1) — Automated. Proves the case: `tests/api/itemStatus.spec.ts` "STAT-1.3: a workphase named Backlog or Done is an ordinary workphase".
  - Each step is asserted, including `column:<Done>` and `column:<Backlog>` rather than the board's own lists.
  - `placeOnBoard` tells a column row from an uncovered one.
- **STAT-1.4** (P2) — **Open.** No test carries the ID. The unasserted clauses are under Gaps.
- **STAT-1.5** (P1) — Automated. Proves the case: `tests/api/itemStatus.spec.ts` "STAT-1.5: …". Each step asserts X Active with no workphase: after the delete, after `status: active`, and after the new workphase, when the item is listed `invalid`.
- **STAT-2.1** (P2) — Automated. Proves the case: `tests/api/itemStatus.spec.ts` "STAT-2.1: … (Task)" and "(Story)". The Given's holdings are asserted, and they're equal after each of the four steps.
- **STAT-2.2** (P1) — stays Planned (Story 5).
- **STAT-3.1** (P0) — Automated. Proves the case: `tests/api/itemStatusWrites.spec.ts` "STAT-3.1: …". Every create answers 201 with the status named; every edit and move answers 200, each move changes the status, and each result is read back.
- **STAT-3.2** (P0) — Automated. Proves the case: "STAT-3.2: …" (same file). All five values are sent by create, edit and move. Each gets a 400 naming `status` and the three values; the item count is unchanged, and X's GET, activity included, is equal.
- **STAT-3.3** (P0) — Automated. Proves the case: "STAT-3.3: …". All five values, the exact message, the count, and X unchanged.
- **STAT-3.4** (P0) — Automated. Proves the case: "STAT-3.4: …".
  - The Given is asserted.
  - Title edits keep each status, and X stays in Doing, Z holds no workphase, Y keeps t.
  - Anchor-only moves keep X and Z.
  - Y's reparent keeps Done. Y's move also names `isAttached: false`, as pass 2 accepted.
- **STAT-3.5** (P1) — **Open, a test gap (the Given).** "STAT-3.5: …" asserts every clause of the Then for X, Y and S. S's attachment is never read before the edit (under Gaps).
- **STAT-3.6** (P1) — Automated. Proves the case: "STAT-3.6: …".
  - Q's edit and the matching move are each refused, and Q is unchanged.
  - Y's backlog + Doing edit is refused, and Y is unchanged.
  - Active with a legal parent is accepted in one edit.
- **STAT-3.7** (P0) — Automated. Proves the case: "STAT-3.7: …". The Given is at 4; backlog gives 200, no workphase and 4; done gives null and a `completedAt`.
- **STAT-3.8** (P0) — Automated. Proves the case: "STAT-3.8: …". Both fields are on the create, edit and move answers, X's detail and its child, C read alone (backlog/active), the board's items and the workflow list.
- **STAT-4.1** (P0) — Automated. Proves the case: `tests/api/itemStatusCreate.spec.ts` "STAT-4.1: …".
  - The P1 item: 201, backlog, null, null, `workflow`, and `['backlog']` on the board.
  - The P0 item: `none`.
  - The detached children: `none` under the P0 item and `workflow` under the P1 item, each with `completedAt` null.
- **STAT-4.2** (P0) — Automated. Proves the case: "STAT-4.2: …". With and without `active`, each create answers 201, Active in Doing, `completedAt` null, `workflow`; the detached child of the Todo item is Active in Doing.
- **STAT-4.3** (P1) — Automated. Proves the case: `tests/ui/board-status-lists.spec.ts` "STAT-4.3: …". Doing's add form draws a Card in Doing, and the workflow list reads the item Active in Doing.
- **STAT-4.4** (P0) — Automated. Proves the case: "STAT-4.4: …". The Given is asserted, and both the top-level item and A's detached child land in Todo.
- **STAT-4.5** (P1) — Automated. Proves the case: "STAT-4.5: …". 201, Active, no workphase, and scope `workflow`, `none`, `none`.
- **STAT-4.6** (P1) — Automated. Proves the case: "STAT-4.6: …". The backlog create gives all of STAT-4.1's P1 outcome, Backlog list included; the done create is Done, no workphase, `none`, with a `completedAt`.
- **STAT-4.7** (P0) — Automated. Proves the case: "STAT-4.7: …".
  - Doing raises notifications.
  - Each refusal is a 400 whose error matches `/status/`, `/workphase/i` and `/active/i`, with no `reindexed`.
  - The count and the notifications are unchanged.
  - The active and no-status creates are each Active in Doing.
- **STAT-4.8** (P1) — Automated. Proves the case: "STAT-4.8: …", with `server/tests/routes/items.workphase.test.ts` "STAT-4.8: …" (pass 6). There is a case gap on R in Todo (Gaps, Case gaps).
- **STAT-4.9** (P1) — Automated. Proves the case: "STAT-4.9: …". With no status, no project, top-level, backlog, no workphase and `none`; with active, Active with no workphase; with done, a `completedAt`.
- **STAT-5.1** (P0) — Automated. Proves the case: `tests/api/itemStatusEditsAndMoves.spec.ts` "STAT-5.1: …". It covers both write kinds, with and without `active`: B, D and A Active in Review, D's `completedAt` null, positions 2, 1 and 4.
- **STAT-5.2** (P0) — Automated. Proves the case: "STAT-5.2: …". Both kinds, each item and status: a 400 with the error's words, each GET equal, no notification.
- **STAT-5.3** (P1) — Automated. Proves the case: "STAT-5.3: …". A is Active with no workphase and `invalid`; B is still Backlog; D is still Done with t.
- **STAT-5.4** (P1) — Automated. Proves the case: "STAT-5.4: …". D and B are Active with no workphase, `completedAt` null, `invalid`; `active` alone puts each in Todo.
- **STAT-5.5** (P2) — Automated. Proves the case: "STAT-5.5: …". A is Backlog with no workphase; C is Done with no workphase, no position and a `completedAt`.
- **STAT-5.6** (P0) — Automated. Proves the case: "STAT-5.6: …", with `server/tests/routes/items.hierarchy.test.ts` "STAT-5.6: …" (pass 6). A, D, N, M, and B into P0, are each refused, and each GET is unchanged.
- **STAT-5.7** (P2) — Automated. Proves the case: "STAT-5.7: …". The Given is 1, 2, 3; the move answers 200, Done, 1.5, `attached-siblings`, with a `completedAt`.
- **STAT-5.8** (P1) — Automated. Proves the case: "STAT-5.8: …". Both kinds: Free and Active in Review; re-attached, the backlog detach is refused and X is unchanged.
- **STAT-6.1** (P0) — Automated. Proves the case: `tests/api/itemStatusActive.spec.ts` "STAT-6.1: …". Both kinds: Review → Backlog with no workphase → Todo; Done Y → Todo.
- **STAT-6.2** (P1) — **Open, a test gap (the Given).** "STAT-6.2: …" asserts every outcome. The Backlog items' starting status is never read (Gaps).
- **STAT-6.3** (P1) — Automated. Proves the case: `server/tests/routes/items.status.test.ts` "STAT-6.3: …" proves it whole on its own: the Given is asserted (X in Review, U with none, V foreign), and each keeps its workphase in the answer and the row, by move and by edit. `itemStatusActive.spec.ts` "STAT-6.3: …" adds X in Doing and U.
- **STAT-6.4** (P0) — Automated. Proves the case: "STAT-6.4: …". Both kinds, the move status-only; X and Y hold no workphase.
- **STAT-6.5** (P0) — Automated. Proves the case: "STAT-6.5: …". Both kinds: attached, no workphase, own status, effective status, `attached-siblings`.
- **STAT-6.6** (P0) — Automated. Proves the case: "STAT-6.6: …". The Given is asserted; the answer, the read and the nested copy are backlog/active; after the detach, backlog/backlog with no workphase.
- **STAT-6.7** (P1) — Automated. Proves the case: "STAT-6.7: …". Free, Done, no workphase, t, `none`, null.
- **STAT-6.8** (P0) — Automated. Proves the case: "STAT-6.8: …". backlog/done, then backlog/active, then detached backlog.
- **STAT-7.1** (P0) — Automated. Proves the case: `tests/api/itemStatusEffective.spec.ts` "STAT-7.1: …". D is active/active after each of P's writes, and P's two values are equal.
- **STAT-7.2** (P0) — Automated. Proves the case: "STAT-7.2: …". All four reads, both fields each.
- **STAT-7.3** (P1) — Automated. Proves the case: "STAT-7.3: …". C and G read backlog/done; E under Free D reads backlog.
- **STAT-7.4** (P0) — Automated. Proves the case: "STAT-7.4: …". C's and G's status, workphase, position, `completedAt`, `updatedAt` and activity are equal after each of P's three writes.
- **STAT-7.5** (P1) — Automated. Proves the case: "STAT-7.5: …". C and G read alone are done, and no object in either answer carries P's id.
- **STAT-7.6** (P2) — Automated. Proves the case: "STAT-7.6: …". Create, edit and move each carry "done", 7 and null; each is accepted and reads as the write leaves it.
- **STAT-8.1** (P0) — **Open, a test gap (the Given).**
  - `tests/api/itemStatusCompletion.spec.ts` "STAT-8.1: …" stamps the create, X's edit, Z's move and W's move inside the window.
  - Z's Backlog start is never read (Gaps).
  - The create and the move of an item in a workphase are also carried by `server/tests/routes/items.positioning.test.ts` "TC-2.18, STAT-8.1, TC-6.14: …" and "STAT-8.1, TC-6.14: …".
- **STAT-8.2** (P0) — Automated. Proves the case: "STAT-8.2: …" (each `completedAt` is read set first, then active, backlog and a workphase each give null), and `items.positioning.test.ts` "STAT-8.2, TC-6.17: …" (pass 6).
- **STAT-8.3** (P1) — Automated. Proves the case: "STAT-8.3: …". It waits until the clock passes t; then the title edit, done again and the reparent each keep t.
- **STAT-8.4** (P0) — Automated. Proves the case: "STAT-8.4: …". C is attached with null; done sets a stamp; detached, it is still done with t; active clears it; the attached done create is stamped at the create.
- **STAT-8.5** (P0) — Automated. Proves the case: "STAT-8.5: …", and `items.hierarchy.test.ts` "STAT-8.5: …" (pass 6).
- **STAT-9.1** (P1) — Automated. Proves the case: `tests/api/itemStatusActivity.spec.ts` "STAT-9.1: …". One entry `/backlog.*done/` with no workphase quote, then one `/done.*backlog/`.
- **STAT-9.2** (P1) — Automated. Proves the case: "STAT-9.2: …". One entry naming Todo and Doing with no status words; exactly `Moved from "Doing" to no workphase`; one naming Review and `no workphase`.
- **STAT-9.3** (P1) — Automated. Proves the case: "STAT-9.3: …". For X and Z, two entries in the API's order, `/backlog.*active/` then Todo.
- **STAT-9.4** (P1) — Automated. Proves the case: "STAT-9.4: …". Exactly one entry, `/created/i`.
- **STAT-9.5** (P1) — Automated. Proves the case: "STAT-9.5: …". C's attachment is asserted, and its activity is equal after P is made Done.
- **STAT-9.6** (P1) — Automated. Proves the case: `server/tests/lib/statusMigration.test.ts` "STAT-9.6: an entry recorded before items had a status reads as it was recorded". The internal mapping is approved (Nathan, 2026-11-30).
  - The Given's two legacy rows are asserted at migration 0011.
  - After 0012 both are equal to what was recorded, and no row is `item_status_change`.
  - "Reads" is read as the stored entry, as in pass 4a.
- **STAT-10.1, STAT-10.3** (P1) — stay Planned (Epic 8).
- **STAT-10.2** (P2) — Automated. Proves the case: `server/tests/routes/items.status.test.ts` "STAT-10.2: the notification names the title the write leaves…". One edit renames and files in Review, and the notification reads exactly `"New title" moved to "Review"`. The Given has X in Todo where the Then has Doing; both raise no notification, so it isn't a gap.

### boards-columns-unsorted

- **BCU-1.1** (P1) — Automated (stays). Proves the case: `server/tests/routes/boards.test.ts` "BCU-1.1: …". Three workphases are asserted first, and both boards have [[w1],[w2],[w3]] in order.
- **BCU-1.3** (P1) — Automated (stays). Proves the case: "BCU-1.3: …". 404, the columns are gone, B1 is unchanged. Three columns where the Given has two isn't a gap.
- **BCU-1.5, 1.6, 1.7, 1.8, 1.9, 1.10, BCU-2.x, BCU-3.1, 3.5, BCU-4.1 to 4.6, BCU-5.1** — Automated, settled (see Tree).
- **BCU-1.11** (P0) — Automated. Proves the case, by two tests together:
  - `boards.test.ts` "BCU-1.11: …" proves the read and "never in Unsorted, whatever workphase it holds": B and D are given Review, Doing, a foreign workphase and none, and `invalidItems` stays [U] each time.
  - `tests/ui/board-status-lists.spec.ts` "BCU-1.11: …" proves the drawn half: B in Backlog, D in Done, X in Doing with S's row in its Card, and U in Unsorted.
- **BCU-1.12** (P1) — **Open.** No test carries it (Gaps).
- **BCU-3.6** (P1) — Automated (stays). Proves the case: `tests/ui/boards-layer.spec.ts` "BCU-3.6: dragging a column reorders the board's columns". Given: Backlog, Todo, Doing, Review, Done, with items. After the drag and after a reload the order is Review, Todo, Doing, bracketed by the two lists, and each column holds the same cards.
- **BCU-3.7** (P1) — Automated. Proves the case: `server/tests/routes/columns.test.ts` "BCU-3.7: a column may be created over a range that holds a workphase named Done" and "BCU-3.7: a column edited to run to the workphase named Done…" (confirmed in pass 9 at the green tree).
- **BCU-4.8** (P2) — Automated. Proves the case: `server/tests/routes/workphases.test.ts` "BCU-4.8: …" (passes 4b and 6; unchanged since).
- **BCU-5.8** (P1) — Automated. Proves the case: `boards.test.ts` "BCU-5.8: invalidItems lists each Free Active item…" (pass 6). "TC-2.39, BCU-5.8: …" also carries X.
- **BCU-5.9** (P1) — Automated. Proves the case: `boards.test.ts` "BCU-5.9: …" (passes 4b and 6).
- **BCU-5.10** (P2) — Automated. Proves the case: `boards.test.ts` "BCU-5.10, ATT-9.16: …" (passes 4b and 6). The Given deviation was accepted.
- **BCU-5.11** (P2) — Automated. Proves the case: `tests/ui/attached-children.spec.ts` "BCU-5.11: …" (passes 6 and 7).
- **BCU-5.12, BCU-5.13** (P1) — Automated. Proves each case: `tests/ui/unsorted-filing.spec.ts` "BCU-5.12: …" and "BCU-5.13: …", one parameterised test (pass 6).
- **BCU-5.14** (P2) — Automated, with a stamp. Proves the case: `tests/ui/unsorted-unknown-status.spec.ts` "a rename shows on its Card at once".
  - Its `openLost` draws an Active item with no workphase in Unsorted, and asserts the item's Card and the text "Unknown workphase" in that group.
  - The template's default board covers every workphase, so the Unknown workphase group is Unsorted's only group, the item's.
- **BCU-7.1** (P0) — Automated. Proves the case: `tests/api/workflowItems.spec.ts` "BCU-7.1: …". The five items are the Given; the answer holds the workflow and Todo, Doing in order, no `items` key, and no object carrying any of the five ids.
- **BCU-7.2** (P0) — Automated. Proves the case: "BCU-7.2: …".
  - Each of the five once, with the statuses read back.
  - Scopes: a `workflow`, c `none`, d `attached-siblings`; d's effective status is the later of its own and b's.
  - Each row's `depth` is a number equal to the item read's.
- **BCU-7.3** (P1) — Automated. Proves the case: `server/tests/routes/workflows.test.ts` "BCU-7.3: …". f is asserted Active in Todo in R; WF's list is exactly [the item in P], and WF2's is exactly [f].
- **BCU-7.4** (P1) — Automated. Proves the case: "BCU-7.4: …". Given asserted; g and h are in neither list.
- **BCU-7.5** (P1) — Automated. Proves the case: "BCU-7.5: …". The list is the five items, and the board's items equal it.
- **BCU-8.1** (P0) — Automated. Proves the case: `tests/ui/board-status-lists.spec.ts` "BCU-8.1: …". Of the board's columns, with Unsorted left out: Backlog, Todo, Doing, Done; and Backlog, Done with no columns.
- **BCU-8.2** (P1) — Automated. Proves the case: "BCU-8.2: …". Two columns plus the lists is the Given; after each write Backlog is first, Done last, and the count is the columns plus two; at the end, `columns: []`.
- **BCU-8.3** (P0) — **Open, a test gap (the Given).** "BCU-8.3: …" asserts every outcome. The Stub `s`'s Backlog status is never read (Gaps).

### project-tree

- **TREE-10.10, 10.11, 10.13** — Automated (stay). Each still proves its case: `workflows.test.ts` "TREE-10.10: …" (four tests), "TREE-10.11: …" (two) and "TREE-10.13: deletes an %s workflow…" (Z is now created Active; the `invalidItems` check would fail if it weren't).
  - The template's names are pinned (Test Quality Concerns).
- **TREE-10.14** (P1) — Automated. Proves the case: `workflows.test.ts` "TREE-10.14: clones phases from a template…" (passes 4b and 6). It also matches each phase's settings against the template as read, checks that no phase has `isTerminal`, and checks the ids are new.
- **TREE-10.15** (P1) — Automated. Proves the case: "TREE-10.15: clones phases from an existing workflow…" (passes 4b and 6).
- **TREE-10.16** (P0) — **Open.** No test carries it (Gaps).
- **TREE-9.2, TREE-10.1** — Automated, settled (link repointed only).

## Coverage Report Findings

None in Part A's folders. The report's four findings (DRAG-8.1's stale line; DRAG-7.10, 7.29 and 8.1's two statuses) are all in board-drag-interaction. Part A has no lost coverage: BCU-3.4, TREE-10.5 and TREE-10.6 are deleted from the catalog.

## Stamps to Add

- **BCU-5.14** on `tests/ui/unsorted-unknown-status.spec.ts` "a rename shows on its Card at once". It's a surface test, so it needs no approval.

## Review Log Answers

**Pass 1 (tree f86bb46…):**
- **Its partial verdicts on the `items.status.test.ts` route tests:** still accurate. The tests are unchanged except STAT-6.3, which now proves its case whole. They stand as partial carriers. Each case is proved by the Playwright specs, so their partial coverage is no gap.
- **STAT-1.5 and STAT-9.6 had no carrier:** resolved. STAT-1.5 by `itemStatus.spec.ts` "STAT-1.5", and STAT-9.6 by its approved test.
- **STAT-9.6's "can't tell":** settled in pass 4a, and I agree.
- **Its case gaps:**
  - STAT-2.2: deferred to Story 5 (Nathan).
  - STAT-4.1 and STAT-4.6: resolved by the Planner, and the tests follow.
  - The STAT-5 and STAT-6 preambles: resolved.
- **Its proposed mappings:**
  - STAT-4.1, STAT-4.8, STAT-8.1, STAT-8.2 and STAT-8.5: done (retitled).
  - STAT-9.6: approved.
  - STAT-3.7, STAT-4.2's child clause, STAT-4.3 (`boards.spec.ts`), STAT-6.1 and STAT-6.5: obsolete, since the new specs prove each case whole.
  - **STAT-1.4 → `workphases.test.ts` "a done setting": still open.** The test is partial (Gaps).
- **Its notes:** STAT-8.3's same-millisecond stamp is resolved by `after(t)` in the spec. STAT-9.3's dependence on SELECT order applies only to the route test; the spec reads the API's order.

**Pass 2:**
- **Its held-off clauses** (STAT-1.2, STAT-6.3's V clause, BCU-7.3, BCU-1.11's "never in Unsorted"): resolved by route tests (passes 4a and 4b, confirmed here).
- **Its case gaps:** STAT-4.1, and BCU-8.1/8.2's "of its columns", are resolved.
- **Its note that STAT-4.3's read isn't polled:** still a note. A race could only fail the test, never pass it falsely.

**Pass 3:** STAT-4.1 and the held-off clauses it listed as standing are resolved.

**Pass 4a:**
- The STAT-1.2 and BCU-1.11 read-back notes are accepted, with no gap.
- Its "Not in this brief" items are done: BCU-5.3/5.9 and BCU-5.4/5.10 were judged in 4b, and TREE-10.5/10.14 and TREE-10.6/10.15 in 4b and 6.

**Pass 4b:**
- BCU-3.2's partial reading toward BCU-3.7: resolved (passes 6 and 9).
- BCU-3.3: its ID was dropped.
- BCU-3.4's lost coverage: the case is deleted.
- The BCU-5.2 → BCU-5.8 and TC-2.16 → BCU-5.8 mappings: done.
- **TREE-10.10/10.11's pinned template names:** still open, as a quality note (below).

**Pass 4c:**
- BCU-5.11's partial reading: resolved (passes 6 and 7).
- The BCU-5.6/5.7 → BCU-5.12/5.13 restamps: done.

**Passes 6 to 9:** they leave nothing open in Part A. BCU-3.7's regression closed at pass 9.

**The Code Reviewer:**
- **2026-11-30, item 11:**
  - STAT-2.1's description is now asserted.
  - STAT-3.4 now asserts the positions it pins.
  - BCU-8.3 waits past each `completedAt` before the next.
- **2026-12-01:** F4 (BCU-3.7's third test) and F5 (BCU-5.11's names) are done.
- **2026-12-01, pass 4a's companion, item 6** (STAT-9.6 partly repeats an assertion): taste, so no action.

## Proposed Internal Mappings

None. STAT-9.6's mapping is already approved.
- Not proposed: `client/src/components/UnsortedBucket.test.tsx`'s Unknown-workphase tests for BCU-5.14. The surface test proves the case whole.
- Not proposed: `server/tests/lib/workflowItems.test.ts` for TREE-10.16. It tests the project-level function, not an item's read, and a route test can cover the case whole and cheaply.

## Proposed Manual

None.

## Proposed Reopenings

None. The settled tests surveyed in this footprint look sufficient:
- BCU-1.2, 1.4 to 1.10;
- the other TREE-10.13 tests;
- `board-read-order.spec.ts`;
- `useBoardLoad.test.ts`.

## Gaps

**Test gaps, for the QA Engineer** (route tests count without approval):

1. **STAT-1.4** — no carrier. `server/tests/routes/workphases.test.ts` "a done setting" > "is ignored by a create and an edit, which re-file no item and refuse no column" (untagged) asserts:
   - the create with `isTerminal: true` answers 201 with no Done setting;
   - edits with `true` and `false` answer 200 with none;
   - the items in the workphase are unchanged.

   It doesn't assert:
   - (a) a later read of the workphase, such as `GET /api/workflows/:id`, carries no Done setting;
   - (b) a Free item *moved* into the workphase is Active with `completedAt` null, and the board shows it in the column covering it (the test creates its items there and reads no board);
   - (c) edits with `7`, `null` and an array.

   Fix: extend the test and stamp it STAT-1.4.
2. **BCU-1.12** — no carrier. `boards.test.ts` "BCU-1.6: …" covers X only (off WF1's board, `invalid` on WF2's).
   - Not asserted: Backlog B and Done D in P1 leaving WF1's board and showing in WF2's backlog and done lists.
   - Fix: add B and D to that test and stamp BCU-1.12, or write a new route test.
3. **TREE-10.16** (P0) — no carrier. `server/tests/routes/items.test.ts`' untagged tests assert:
   - "computes depth via the parent chain and reads the item's effectiveWorkflowId…": i in P, and a Stub in P → WF;
   - "reads a null effectiveWorkflowId for an item with no project…": m → null, n → null;
   - "a detached child created with workphaseId: null…": a detached child → WF.

   Not asserted:
   - j in Q, which inherits WF, and s, a Stub in Q;
   - k in R → WF2's id;
   - the answer carrying no `workflowId`;
   - "the same whatever an item's status": no Done item is read.

   Fix: one route test, stamped TREE-10.16.
4. **The Given, not read** (each a one-line read before the When, as pass 6's TC-2.43 and ATT-6.6 were):
   - **STAT-3.5:** `tests/api/itemStatusWrites.spec.ts` "STAT-3.5: …" never asserts that S is attached. It's created under X with no flag, so it rests on the default. If S were Free, the attached variant would go untested and the test would still pass. Read `before.isAttached` as 1 for S.
   - **STAT-6.2:** `tests/api/itemStatusActive.spec.ts` "STAT-6.2: …" never asserts that the "Backlog" items in PE, P0 and with no project are Backlog. They're created with no status. If not, "a Free Backlog item enters Active" goes untested.
   - **STAT-8.1:** `tests/api/itemStatusCompletion.spec.ts` "STAT-8.1: …" never asserts that Z is Backlog before its move. Z is created with no status, and Backlog Z is a variant the Then names.
   - **BCU-8.3:** `tests/ui/board-status-lists.spec.ts` "BCU-8.3: …" never asserts that the Stub `s` is Backlog. It's created with no status. "s is in neither" can't fail for a Backlog Stub if s is Active.

**Case gap, for the Test Planner (minor):**
- **STAT-4.8:** the Given puts R, the root, in Todo, which is also WF's first workphase. A build that filed the detached Active child by its root's workphase would pass the Then as written ("Active in Todo, … not Doing"). Wiki item-status §4.1 and §4.3 rule that out: a detached child takes nothing from its parent, and starts at the first workphase.
  - It's ATT-9.19's gap again, and that one was fixed by moving the root. Put R in `Review` (or `Doing`) for this case.
  - The test proves the Then as written, so the status stands.

**Rule gaps:** none.

## Duplication

Reported, not judged:
- **The STAT route tests.** STAT-3.1 to 3.8, 4.1, 4.2, 4.4 to 4.7, 4.9, 5.1 to 5.8, 6.1 to 6.8, 7.1 to 7.6, 8.1 to 8.5 and 9.1 to 9.5 are each carried by `server/tests/routes/items.status.test.ts`, mostly partially (pass 1), and by the matching `tests/api/itemStatus*.spec.ts` test, which proves the case whole.
- **Other STAT cases with several carriers:**
  - STAT-4.1: also `items.test.ts`.
  - STAT-4.8: `items.workphase.test.ts`, whole as well.
  - STAT-5.6 and STAT-8.5: `items.hierarchy.test.ts`, whole as well.
  - STAT-8.1 and STAT-8.2: two `items.positioning.test.ts` tests.
  - STAT-6.3: the route test is whole, and the spec repeats X and U.
- **BCU-1.11:** the route test and the UI test are complementary.
- **BCU-5.8:** two `boards.test.ts` tests ("BCU-5.8: …" and "TC-2.39, BCU-5.8: …").
- **BCU-7.1 and BCU-7.2:** the Playwright API tests, and the untagged `workflows.test.ts` "returns workphases ordered by position, and no items" and "returns every item of every project that uses the workflow, in every status, with computed depth".
- **BCU-5.14:** the surface test, and `UnsortedBucket.test.tsx` "lists an item of no workphase…" (internal).
- **STAT-1.5:** overlaps the untagged `items.status.test.ts` "a workflow that gains or loses its last workphase…".
- **TREE-10.14:** the template copy's names are also asserted in "TREE-10.10: creates from the template when sourceWorkflowId is null" and in TREE-10.11's follow-up create.

## Test Quality Concerns

Each test is still counted for its case. For the plan's Triage, leaning to defer to the area's hardening story:

1. **A running test carries two Planned cases and proves neither.** `server/tests/routes/items.status.test.ts` "STAT-10.1, STAT-10.3: filing an item in a notifying workphase raises one, and a change of status raises none":
   - It asserts none of STAT-10.3's Then: Todo → Done and Done → Backlog aren't the Then's writes, and Todo raises nothing anyway.
   - It asserts only part of STAT-10.1's: a Backlog item filed in Review, where the Then's U is Active with no workphase.
   - The rule it should check is each Then, once Epic 8 builds §7.2. Lean: leave it for Epic 8, or drop STAT-10.3 from the title now.
2. **Route tests carry IDs they don't prove.** Some route tests in `items.status.test.ts` carry the IDs of cases they prove none or little of. For example, "STAT-5.3, STAT-5.4, STAT-5.5: …" sends active + null to an item already Active, which proves none of STAT-5.4 (pass 1). A reader who trusts the title gets less than the case. Lean: leave, since the surface tests prove each case; or drop STAT-5.4 from that title.
3. **Today's template names are pinned.** `server/tests/routes/workflows.test.ts` "TREE-10.10: creates from the template when sourceWorkflowId is null", and TREE-10.11's accepted create, pin the `flow` template's names `['Todo','In Progress','Review']`.
   - "TREE-10.14: …" also pins notification flags `[0,0,1]` beside its comparison with the template as read.
   - The rule is "a copy of T's workphases", so compare with `flow.workphases` read from the app (as `settingsOf` does). Lean: defer; the template is due for retirement.
4. **STAT-9.6 reads the stored rows,** not `GET /api/items/:id`'s `activity` (pass 4a's reading). It isn't a gap under the Then as written. If the Planner means a read through the API, a route test that inserts a legacy row and reads the item would show it.

## Uncatalogued Tests

**Gate-only or implementation tests, which match no standalone rule. Listed, not mapped:**
- `client/src/components/workflow/useBoardLoad.test.ts` "what a load hands the item state" › "collects the Backlog, Done and Attached lists…" and "derives the workflow's workphases from the columns alone…".
- `client/src/components/UnsortedBucket.test.tsx` "tells the user to choose a workphase". The tooltip's words were accepted as implementation (Triage).
- `server/tests/lib/statusMigration.test.ts`, every test but STAT-9.6 (Nathan, 2026-11-30: no migration cases).
- `server/tests/routes/workphases.test.ts` "updates name and coerces the notification flag to 1/0".

**Tests of real scenarios the catalog already holds:**
- `workphases.test.ts` "a done setting" > "is ignored…" → STAT-1.4 (Gaps).
- `items.test.ts`' effectiveWorkflowId tests → TREE-10.16 (Gaps).
- `tests/ui/unsorted-unknown-status.spec.ts` → BCU-5.14 (Stamps).
- `workflows.test.ts` "returns workphases ordered by position, and no items" (BCU-7.1's rule), and "returns every item of every project that uses the workflow…" (BCU-7.2's, with BCU-7.3's exclusion). A stamp is optional, since the API specs prove both cases whole.
- `items.status.test.ts`' untagged "a Backlog or Active create is appended to its workflow order…" and the three "order and placement across statuses" tests. Each tests an item-positioning rule, which is Part B's folder, so I didn't judge them.
  - For Part B: "a workflow that gains or loses its last workphase leaves its Free items positions alone" matches TC-2.45, which the coverage report shows with no carrier.

## Candidate New Cases

None. Every settled rule the tests in this footprint exercise already has a case. The Phase 5 behaviours they pin (the lists' places, Unsorted drawn after Done, the tooltips) were accepted as implementation, not rules.

## Totals

Part A's cases, with this review's statuses applied:

| Folder | Priority | Automated | Open | Manual | Planned | Total |
|---|---|--:|--:|--:|--:|--:|
| item-status | P0 | 25 | 1 | 0 | 0 | 26 |
| | P1 | 23 | 2 | 0 | 3 | 28 |
| | P2 | 5 | 1 | 0 | 0 | 6 |
| boards-columns-unsorted | P0 | 10 | 1 | 0 | 0 | 11 |
| | P1 | 28 | 1 | 0 | 0 | 29 |
| | P2 | 11 | 0 | 0 | 0 | 11 |
| project-tree | P0 | 8 | 3 | 0 | 0 | 11 |
| | P1 | 61 | 0 | 1 | 0 | 62 |
| | P2 | 30 | 0 | 0 | 0 | 30 |
| item-sheet | — | 0 | 0 | 0 | 0 | 0 |
| **Part A** | P0 | 43 | 5 | 0 | 0 | 48 |
| | P1 | 112 | 3 | 1 | 3 | 119 |
| | P2 | 46 | 1 | 0 | 0 | 47 |
| | **Total** | **201** | **9** | **1** | **3** | **214** |

**The 9 Open cases:**
- STAT-1.4, BCU-1.12 and TREE-10.16: no test carries them.
- STAT-3.5, STAT-6.2, STAT-8.1 and BCU-8.3: the Given isn't read.
- TREE-1.14 and TREE-9.4: outside this Scope, and the range didn't touch them.

**Manual:** TREE-2.8. **Planned:** STAT-2.2, STAT-10.1 and STAT-10.3.


---

# Coverage review, Epic 4 Story 1, Part B: `docs/test-plans/item-attachment/` (ATT-)

## Tree

- **Tree I judged:** the working tree, `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`. The green-run record says it differs from the green run's tree only under `docs/`, outside `docs/test-plans/`.
- **Tree the green run judged:** `3e1d9e6688e09e6fe8aa86a870e70240acde3181`. `npm run check` exited 0; `npm run test:e2e` had 624 passed, 0 failed, 27 skipped (`tests/output/qa-p6r3-full1.json`).
- **The brief** is in form: it gives no reasons for changes and argues no verdict.
- **What I dissected and what I confirmed.** I followed the plan's Triage ruling ("The retitling round's review findings", its "The coverage review" bullet).
  - Tests that passes 4b and 6 both dissected have had their two dissections. For those, I confirmed only what changed after pass 6 (the follow-up round, which passes 7–9 checked). I read every earlier verdict as evidence, not as a ruling.
  - I dissected here the tests that had had only one dissection:
    - ATT-5.11 and ATT-5.17 (pass 2 only);
    - ATT-9.22, ATT-2.1, ATT-7.1, ATT-8.1, ATT-3.1, ATT-3.5 and ATT-4.7 (pass 4b only);
    - ATT-5.18, whose Then gained a clause after its last verdict.
- **File keys.** Paths are from the repo root `c:\Users\natha\Dev\KanbanApp`.
  - Route tests are in `server/tests/routes/`: **H** = `items.hierarchy.test.ts`, **A** = `items.attached.test.ts`, **C** = `items.crossProject.test.ts`, **P** = `items.positioning.test.ts`, **W** = `items.workphase.test.ts`, **I** = `items.test.ts`, **B** = `boards.test.ts`.
  - Playwright API tests: **R** = `tests/api/itemReparenting.spec.ts`, **V** = `tests/api/apiRequestValidation.spec.ts`.
  - Playwright UI tests: **AC** = `tests/ui/attached-children.spec.ts`, **DTC** = `tests/ui/drag-target-classification.spec.ts`, **CAP** = `tests/ui/item-create-cap.spec.ts`.

## Coverage Mapping

### Scope cases: Automated (35), each "Proves the case"

- **ATT-1.17.** Three tests together prove it. I checked the stamp added after pass 6.
  - P "ATT-1.17: a top-level item is read as Free: …": `parentId` null, flag 0, `effectiveStatus` equals `status`; `workflow` for Backlog and Active, `none` for Done, no project and no workflow.
  - H "ATT-1.8, ATT-1.17: a move or an edit that would leave the flag on a parentless item is refused": "Free isn't a state it can leave". The flag on top-level X is refused by move and by PUT, and the row is unchanged.
  - AC "ATT-1.17, ATT-1.9: shows attached children nested under the parent card, …": it renders as a Card.
- **ATT-1.18.**
  - "Its own status governs it": H "ATT-7.10, ATT-1.18: a child detached in place under a Done parent is Active, …". `effectiveStatus` is `active` under a P read as Done with no workphase.
  - The scope by project: P "TC-2.41, ATT-1.18: GET returns positionScope = "none" …". Detached children with no project, and in a project that uses no workflow, read null and `none`.
  - The scope by status: H "ATT-1.18, ATT-1.23, ATT-7.1, ATT-7.9, ATT-9.17, TC-2.39, TC-7.13: detaches with placement …" reads `workflow` for Active, and H "ATT-7.9, ATT-1.18: a detached Done child takes no position" reads `none` for Done.
  - The Card: AC "ATT-1.18: a detached child renders as its own top-level card, not nested".
  - A Backlog detached child reading `workflow` is asserted only under other IDs. That's an optional stamp (Stamps to Add).
- **ATT-1.19.** A "ATT-1.19: a parent's moves, there and back, write nothing …".
  - The Given is read: P Active in W1; C1 and C2 attached with no workphase; D detached and Active in W1.
  - After the move to W2 and the move back, the rows of C1, C2 and D equal the rows before, timestamps included, and C1 and C2 hold no workphase.
- **ATT-1.20.** A "ATT-1.20, TC-6.15, TC-6.16: an attached child keeps its position, scope and completion time …". The Given is read: X at 1.0, P Active.
  - After P is set Done and again after it's set Active: position p, `attached-siblings`, `completedAt` null, and its own status unchanged.
- **ATT-1.21.** A "ATT-1.21: a Stub reads done under a done parent and not done once it reopens, …". The Given is read: C Active, with no `completedAt`.
  - With P Done, C reads `done` and its own status is `active`. With P Active again, it reads `active`.
  - C's row is equal after each write.
- **ATT-1.22.** A "ATT-1.22: a parent's moves write nothing to a detached child or to the Stub under it".
  - An Active D and a Done D, each with its Given read.
  - P changes workphase, is set Done, then Active.
  - The rows and `effectiveStatus` are unchanged after each.
- **ATT-1.23.** I checked the change after pass 6.
  - **Free → Attached:**
    - H "ATT-1.23, ATT-3.12, TC-7.11: attaches with placement: …": no workphase, `active`, `attached-siblings`, and a fresh 1.5, not the 50.0 it held;
    - AC "ATT-1.23: checking Attached in a detached child's own panel makes it a Stub in its nearest Free ancestor's Card": a Stub in G's Card, no Card of its own, and the same fields.
  - **Attached → Free:**
    - H "ATT-1.18, ATT-1.23, …: detaches with placement …": the status is kept, it's filed in the workphase it was shown in, `workflow`, a fresh 10.5;
    - W "ATT-9.17, ATT-1.23: a detach files an item by its own status, …": Backlog has no workphase and reads `workflow`; Done has no workphase and reads `none`; Active takes W2;
    - AC "ATT-1.23: unchecking Attached in the item's own panel detaches it onto the board": a Card.
  - A Backlog detach's fresh position is asserted only under P "ATT-7.9, TC-2.19". That's an optional stamp.
- **ATT-3.12.**
  - H "ATT-1.23, ATT-3.12, TC-7.11": the Given is read. After the attach: `parentId` P, attached, no workphase, `active`, 1.5 in P's scope, and X1's row unchanged.
  - C "ATT-2.2, ATT-3.12, ATT-5.13, ATT-5.14, TC-7.14: cascades projectId to the whole subtree, …": the project clause, in the same write.
- **ATT-3.13.** H "ATT-3.13, TC-7.10: rejects an anchor outside the resulting scope, committing nothing" and H "ATT-3.13, ATT-4.4: a depth-cap rejection leaves the item and its subtree byte-identical".
  - The Given is read, each write answers 400, and the full rows of X and X1 are equal afterwards.
- **ATT-3.14.**
  - H "ATT-3.14: a reparent that omits the flag keeps each child Free or Attached, and its own status; …". With the flag omitted, X is Free in Todo with `workflow` and `active`, and Y is attached with no workphase, `active`, at 3.0. The four flag combinations land as named.
  - AC "ATT-3.14: reparenting a detached child from its own panel keeps it a Card": the Card clause.
- **ATT-4.15.** DTC "DRAG-2.1, DRAG-2.2, DRAG-2.3, DRAG-2.7, DRAG-2.10, ATT-4.15: every visible target is classified at pickup and agrees with an attached-parent API move".
  - The Given is read: X Active in Todo.
  - Each Valid target leaves X attached, `active`, with no workphase.
  - A Cycle-forming or Depth-capped target answers 4xx, with the subtree unchanged.
  - It covers every visible target.
- **ATT-5.11** (second dissection). R "ATT-5.11: a Free item reparented from a project with no workflow into one that uses a workflow".
  - The Given is read.
  - X, Y, Z and V are each accepted: project P2, statuses active, backlog, done and backlog, no workphase.
  - X, Y and V each land after the item before it (B, then X, then Y); Z holds no position.
  - The board lists X in `invalid`, Y in `backlog` and Z in `done`.
  - Naming w2 leaves X2, a twin of X, Active in w2.
  - Note, not a gap: V's status isn't read before the write. "Keeps its status" for V rests on its creation default.
- **ATT-5.13.** C "ATT-2.2, ATT-3.12, ATT-5.13, ATT-5.14, TC-7.14".
  - The Given is read: X Free and Active in P1.
  - After the attach: `parentId` Q, attached, P2, no workphase, `active`.
- **ATT-5.14.** The same C test. I checked the change after pass 6.
  - X, X1, X2 and X2a read P2.
  - X2 and X2a keep their status, workphase and `completedAt`.
  - X1's Given `{isAttached: 1, workphaseId: null}` is read, and its row afterwards is equal apart from `projectId` and `updatedAt`.
- **ATT-5.15.** C "ATT-5.15: a cross-workflow reparent that leaves every moved item Attached is accepted, and changes no status", by move and by PUT.
- **ATT-5.17** (second dissection). R "ATT-5.17: a reparent between two places that use no workflow changes no status or workphase".
  - Each item takes its new parent's project, keeps its status (active, done, backlog), and has no workphase and no position. Z's `completedAt` is t.
  - V's status isn't read before the write, as in ATT-5.11.
- **ATT-6.4 and ATT-6.5.** H "ATT-6.4, ATT-6.5, TC-2.20, TC-7.22: attaching to a done parent keeps the child its own status and no workphase, …".
  - The Givens are read: P Done with no position; X Active.
  - With an anchor (1.5) and without one (3.0): `parentId` P, attached, no workphase, `completedAt` null, `active`, `effectiveStatus` `done`, `attached-siblings`.
- **ATT-6.6.** H "ATT-6.6: reopening a done parent makes its Stub not done, writing nothing on it". I checked the change after pass 6.
  - The Given is read: X reads `done` by GET.
  - After P is set Active, X reads `active` and its row is equal.
- **ATT-7.10.**
  - H "ATT-7.10: a detached Active child made Done is done like any Free item, and keeps its parent": the Given is read; Done, `completedAt` set, no position, `none`, the parent kept.
  - H "ATT-7.10, ATT-1.18: …": the Given is read; after the detach, `active`, `effectiveStatus` `active`, `completedAt` null, the first workphase.
- **ATT-7.11.**
  - H "ATT-7.11: moving a Stub into another Card as its Stub is one reparent, never a detach": the Given is read; `parentId` Q, attached, `active`, no workphase, `attached-siblings`, between 1 and 2; one "Reparented" entry.
  - H "ATT-3.1, ATT-3.5, ATT-7.11: reparents while attached against the NEW parent's scope, never the old".
- **ATT-7.12.**
  - H "ATT-7.12, ATT-8.1: a detached child re-attached to the parent it still names is a real attach": attached, workphase cleared, `active`, `attached-siblings`, last after S2; entries "Detached", then "Attached".
  - H "ATT-7.12, ATT-8.2, TC-2.23: a redundant re-attach to the same parent …": 1.0 kept, the status kept, no entry.
  - The Given's "workflow-scoped position" isn't read. Nathan ruled that Won't do.
- **ATT-7.13.**
  - A "ATT-7.13: a made-top-level Active child is filed in the workphase its Card was shown in, …", by PUT and by move: `parentId` null, flag 0, `active`, P's workphase, `workflow`, and a fresh position of P's + 1.
  - A "ATT-7.13: a made-top-level Done child is Done with no workphase and no position, …": `completedAt` kept.
  - Also carried by A "ATT-7.13: reparenting a Backlog Stub to null …", H "ATT-1.8, ATT-7.13: …" and H "ATT-7.13: reparent to root from under a done parent …".
- **ATT-8.5.** H "ATT-8.5: an attach that clears the workphase logs the workphase change beside the hierarchy entry, …". I checked the Given added after pass 6 (Y Active in Todo).
  - By PUT and by move: one hierarchy entry, `Moved from "Todo" to no workphase`, and no status entry.
  - With `done` named too: one status entry naming active and done.
- **ATT-9.14.** W "ATT-9.14: a write that leaves an item Attached cannot name a workphase, and null is accepted" and W "ATT-9.14: attaching a Free item clears its workphase, …".
- **ATT-9.15.** W "ATT-9.15: a create that makes an Attached child cannot name a workphase, and null is accepted".
- **ATT-9.17.**
  - W "ATT-9.17: a detach that names no workphase files an Active item in the one it was shown in", by move and by PUT: W2, not W1. After D moves, A is unchanged and X stays in W2. After the drift edit to W3, still W2.
  - W "ATT-9.17, ATT-1.23": the Backlog clause.
  - Also carried by H's detach test and AC "ATT-9.17: detaching a child via the detail panel keeps it in place when the parent moves".
- **ATT-9.18.** W "ATT-9.18: a reparent to root of an Attached item that names no workphase files it as a detach does", by both writes, drift included.
- **ATT-9.19.** W "ATT-9.19: no detach is refused for want of a workphase: …".
  - R is moved to W3 and read there.
  - For D Backlog, D Done and D Active with no workphase: the detach, the reparent to root and the detach under B, by move and by PUT, each land Active in W1.
  - Naming W3 lands in W3; naming null leaves no workphase.
- **ATT-9.20.** W "ATT-9.20: a detach that also reparents, naming no workphase, files the item by the workphase it was shown in before the write".
  - As set up and after the drift edit: W2.
  - The bare variant: R is read in W3 (line 374), D holds none, and X lands in W1.
- **ATT-9.21.** W "ATT-9.21: naming workphaseId: null leaves an item Free and Active with no workphase, …": the item is listed in `invalidItems`, and the Y create holds.
- **ATT-10.10.** I "ATT-10.10: a create names its project, its parent, or both, and makes an item with no project with neither".
- **ATT-10.11.** I "ATT-10.11: a child is created Attached unless the create clears the flag, and an Attached child holds no workphase".
  - The attached child: flag 1, no workphase, `backlog`, `attached-siblings`.
  - The detached child: Active in W2, `workflow`.
- **ATT-10.12.** CAP "ATT-10.12: the Sheet allows adding a child that reaches exactly the item cap".
  - The control is enabled, the child is created at depth CAP, and it reads `[parent, 1, null]`.
- **ATT-12.10.** V "ATT-12.10: each read field refuses other JSON types without conversion, …". I checked the change after pass 6.
  - The item edit's fields in `tests/helpers/apiWriteScenario.ts` now include `workphaseId` (line 149).
  - Every field answers 400 naming the field and its type, with every row unchanged; booleans give the exact message.
  - The title "7" holds on create and on edit.
  - Nullable fields clear, the edit's `workphaseId` included, and the move's clear is kept.

### Touched by the range, settled status left standing (Automated)

- **Dissected here.** Each still proves the case.
  - **ATT-2.1.** Its Then's link now points at ATT-1.23. H "ATT-2.1: attaching A to B writes A; B's own row is untouched, at move and at PUT" asserts A's `parentId`, flag, null workphase and `attached-siblings`, with B's row equal.
  - **ATT-7.1.** H "ATT-7.1, ATT-8.1: each parent or attachment change logs one entry …". After the detach step, the row holds `{parentId: P, isAttached: 0}`, by move and by PUT.
  - **ATT-8.1.** That test, plus H "ATT-8.1: logs attach, detach, reparent and top-level with the right content, at both entry points" and C "ATT-8.1: records the project change in the hierarchy activity entry".
  - **ATT-3.1 and ATT-3.5.** H "ATT-3.1, ATT-3.5, ATT-7.11": the position lands between 100 and 200 in B's scope, never A's. P "ATT-3.1, TC-2.21: …" gives 2.0 with no anchor.
  - **ATT-4.7.** H "ATT-4.7: a tree already past the cap loads, and takes every write that reparents nothing".
- **No dissection needed:** only a title, a link, a helper or an assertion beside the case's own changed.
  - ATT-1.8: its carriers' titles changed, and H "ATT-1.8, ATT-7.13: …" still asserts the flag cleared.
  - ATT-2.2, ATT-4.4, ATT-4.14, ATT-5.9, ATT-5.12 and ATT-8.2: link repoints and retitles.
  - ATT-9.8, ATT-9.9, ATT-9.12 and ATT-9.13: changes to `setupShownWithChain` and `setupWorkflow` only.
  - ATT-12.1, ATT-12.4 and ATT-12.9: the `apiWriteScenario.ts` change only. ATT-12.4's unread field is now `anchorId`; pass 4c found it proves the case as before.
  - ATT-1.9 and ATT-11.2: their tests are unchanged.
- **Deleted cases.** The ATT cases Scope names as replaced, and ATT-1.15, are gone from the catalog. No test title carries a retired ATT ID. The compatibility corpus's case names do (Test Quality).

### Scope cases: Open (4)

- **ATT-5.18: test gap.**
  - C "ATT-5.18: the moving item's detached descendants arrive as the item does" proves every bullet of the Free half:
    - the Given is read;
    - every item is in V;
    - X, C1 and G1 are in `invalidItems`, and C1 and G1 are Active with no workphase;
    - C2 and G2 are Backlog, past 6.0, with B and Q keeping 5.0 and 6.0;
    - C3 is Done, with t, no workphase, no position and `none`;
    - S is attached, Backlog, at s, with `attached-siblings`;
    - C1 and G1 gain one workphase entry each, and C2, G2, C3 and S gain no workphase or status entry.
  - **Not asserted:** "*And given* the same subtree again, *when* `X` is attached to `B` instead, … every bullet above holds". The test's only write is `{parentId: B, isAttached: false}`.
  - The clause was added to the Then after the last verdict (pass 5). Wiki item-attachment §9 states it, and the passage is built.
- **ATT-7.9: open, deferred to Story 5.**
  - **Proved:**
    - Active with an anchor: H's detach test, 10.5 and `workflow`;
    - Backlog by the append fallback: P "ATT-7.9, TC-2.19: detaching reassigns a fresh position scoped to the workflow", 3 and `workflow`;
    - Done: H "ATT-7.9, ATT-1.18" and P "ATT-7.9, TC-6.14: …", null and `none`.
  - **Not asserted by a running test:** "*And given* its project uses no workflow, *then* the same holds, whatever its status". Only H's `it.skip` "ATT-7.9, TC-2.41: a child detached in a project that uses no workflow …" carries it.
- **ATT-9.16: open, deferred to API Test Hardening.**
  - B "BCU-5.10, ATT-9.16: an Attached item is never an invalid item, whatever workphase it holds" proves the API clause.
  - Not asserted at a layer that counts: "`X` is still a Stub in `D`'s Card", "no column shows `X` as a Card" and "not in Unsorted".
  - The internal tests (`itemListOps.test.ts`, `UnsortedBucket.test.tsx`) aren't approved.
- **ATT-9.22: test gap.**
  - W "ATT-9.22: a write that names a workphase for an item with no project, or whose project uses no workflow, is refused, and one that names none is accepted" proves:
    - every refusal, with its message and nothing written: the creates in P0, with no project and as a detached child of F; and an edit and a move of F and of N naming w1, with and without a reparent;
    - the acceptances: F's and N's edits and moves naming null or no workphase, with and without a reparent; the detached-child create naming null and naming none; the P0 create naming null and naming none.
  - **Not asserted:** "*When* each of those writes names `workphaseId: null` … *then* it is accepted", for the create with no project. That create is sent naming no workphase but never naming null.
  - Passes 4b and 5 read null and "no workphase" as variants for each write, and I took the same reading.

## Coverage Report Findings

- **None in `item-attachment/`.** The report shows no lost coverage, no `Manual` case a running test carries, and no stale Automation line or disagreeing statuses here (those are DRAG-7.10, DRAG-7.29 and DRAG-8.1, Part A's).
- **The writes my statuses need.** Each of the 35 Scope cases above goes to `Automated`, in its summary row and on its own line. Its Automation line holds these files, from the report's ID-to-files map:
  - ATT-1.17 and ATT-1.18: H, P, AC.
  - ATT-1.19, ATT-1.20, ATT-1.21, ATT-1.22: A.
  - ATT-1.23: H, W, AC. Add P if the optional stamp is taken.
  - ATT-3.12: C, H.
  - ATT-3.13: H.
  - ATT-3.14: H, AC.
  - ATT-4.15: DTC.
  - ATT-5.11 and ATT-5.17: R.
  - ATT-5.13, ATT-5.14, ATT-5.15: C.
  - ATT-6.4, ATT-6.5, ATT-6.6, ATT-7.10, ATT-7.11, ATT-7.12, ATT-8.5: H.
  - ATT-7.13: A, H.
  - ATT-9.14, ATT-9.15, ATT-9.18, ATT-9.19, ATT-9.20, ATT-9.21: W.
  - ATT-9.17: H, W, AC.
  - ATT-10.10 and ATT-10.11: I.
  - ATT-10.12: CAP.
  - ATT-12.10: V.
- **The 4 Open cases** keep `Open` and `—`.

## Stamps to Add

- **None is required.**
- **Optional,** for Nathan: ATT-1.18 and ATT-1.23 on P "ATT-7.9, TC-2.19: detaching reassigns a fresh position scoped to the workflow".
  - Both are route tests, so no approval is needed.
  - The test asserts a Backlog detached child reading `workflow` at a fresh position, 3 rather than the 1.0 it held. That's the Backlog row of ATT-1.18's "follows its status and project", and of ATT-1.23's "a fresh workflow-scoped position, … when it is Backlog or Active".
  - Pass 7 found both cases whole without it, and I agree. The stamp would make the ID-bearing tests carry the Backlog row explicitly.

## Review Log Answers

- **ATT-7.9's no-workflow clause, with its "whatever its status" loop and the Code Reviewer's F3** (passes 6 and 7): still open. The test is skipped, and the clause is deferred to Story 5 (roadmap entry).
- **ATT-7.12, the unread Given** (passes 6 and 7): stands as Nathan ruled (Won't do). The case is proved.
- **ATT-9.16's board half and its internal mapping** (passes 6 and 7): still open, deferred to API Test Hardening. The mapping isn't approved.
- **ATT-9.20's third clause, the unread Given** (pass 7): resolved. H/W line 374 reads R in W3 (pass 8).
- **ATT-9.19's test gap and case gap** (pass 6): resolved. The case moves R to W3; the test reads R and loops the detach under B (passes 7 and 8).
- **ATT-9.22.**
  - The P0c case gap (pass 4b): resolved, P0c is gone from the Given.
  - The last open create (pass 5, second confirming pass): resolved, W lines 533–536.
  - A new gap is under Gaps.
- **ATT-2.1's "as ATT-1.7 sets it"** (pass 4b): resolved, it now points at ATT-1.23.
- **ATT-5.18 (a)–(e)** (pass 4b): resolved (pass 5). The clause added to the Then since is a new gap.
- **The test gaps on ATT-1.17, ATT-1.18, ATT-1.23, ATT-5.14, ATT-6.6 and ATT-12.10** (pass 6): resolved. Pass 7 confirmed each, and the tree holds each fix.
- **ATT-7.1's missing PUT detach** (pass 4b): resolved (pass 5).
- **ATT-9.10's regression** (pass 5): resolved, now carried as ATT-9.20.
- **ATT-9.17's partial UI test** (pass 4c): resolved. The route tests carry the other clauses (pass 6).
- **ATT-4.9 to ATT-4.15** (pass 4c, not judged there): resolved, ATT-4.15 is proved (pass 6).
- **ATT-1.15's lost coverage** (pass 4c): resolved. The case is deleted, and the report shows no lost coverage.
- **Pass 4b's partial replacing cases:** resolved, each proved above. They are ATT-1.19, ATT-1.20, ATT-1.23, ATT-3.12, ATT-3.14, ATT-5.13, ATT-5.14, ATT-5.15, ATT-7.10, ATT-7.11, ATT-7.12, ATT-7.13, ATT-8.5, ATT-9.19, ATT-9.20, ATT-9.21 and ATT-10.11.
- **Declined mappings in my folders:** none recorded.

## Proposed Internal Mappings

None. ATT-9.16's two internal tests aren't proposed again: Nathan deferred them with the case, and they wouldn't close it ("a Stub in D's Card" is asserted at no layer).

## Proposed Manual

None.

## Proposed Reopenings

None. My survey of the settled ATT tests in the footprint found none thin.

## Gaps

1. **ATT-5.18, the Attached variant** (for the QA Engineer or the Coder; the plan's Triage assigned it to the QA Engineer). A second run of C's ATT-5.18 subtree with `{parentId: B, isAttached: true}` would close it, asserting each bullet again with X attached to B in V. The rule is in wiki item-attachment §9 ("whether the moving item ends Free or Attached"), and the passage is built.
2. **ATT-9.22, a create with no project naming `workphaseId: null`** (for the QA Engineer or the Coder). One line beside W's `nullCreate` closes it: a POST with no `projectId` and `workphaseId: null`, expecting 201.
3. **ATT-7.9, the no-workflow clause:** deferred to Story 5 by ID, with its skipped test.
4. **ATT-9.16, the board half:** deferred to API Test Hardening by ID.
- **A catalog note for the Test Planner** (not a coverage field): ATT-5.11's heading reads "A Free item reparented between a project with no workflow and one with a workflow", where its summary row reads "A Free item reparented into a project that uses a workflow, from one that uses none or from no project, arrives with no workphase unless the write names one".

## Duplication

For the record only; most of it looks intended.

- **ATT-9.17** is carried across layers: W (two tests), H's detach test and AC "ATT-9.17: …".
- **ATT-7.13** has five carriers: three in A, and H "ATT-1.8, ATT-7.13" and H "ATT-7.13: reparent to root from under a done parent …".
- **ATT-1.19's rule** (a parent's move writes nothing to an attached child) is also in:
  - `tests/api/attachedChildren.spec.ts` "an attached child holds no workphase on create and a parent's move writes nothing to it; …";
  - AC "dragging a parent card across columns writes nothing to its attached child";
  - A "reparenting an attached item leaves it and its attached descendants with no workphase".
  - None of these carries an ID.
- **ATT-1.23 and ATT-7.12's attach clearing the workphase** is also in `tests/api/attachedChildren.spec.ts` "reattaching a child clears the workphase it held" and A "attaching clears the workphase of the item and writes nothing to its attached descendants". Neither carries an ID.
- **ATT-5.17's rule** is also in C "PUT accepts reparenting under a parent in a different project, on no workflow, and adopts its projectId", which carries no ID.
- **ATT-6.5 and ATT-1.21** overlap STAT-8.5's last clause, H "STAT-8.5: …" (an Active Stub of a Done parent reads `done` with `completedAt` null).
- **ATT-9.16's API clause and BCU-5.10** are one test.

## Test Quality Concerns

Each concerns a test still counted. Each goes in the plan's Triage, leaning to defer to the item-attachment hardening story.

- **C "ATT-5.14: PUT cascades projectId to detached descendants …"** runs in a Given ATT-5.14 doesn't name: neither project uses a workflow, and X2 holds no workphase. Its "changes no … workphase" can't fail. The move test proves ATT-5.14 whole. Lean: leave, or drop the ID.
- **I "ATT-10.11: …"** doesn't assert the attached child's `parentId` (only `isAttached` 1 and `attached-siblings`). Lean: defer, as a one-line addition.
- **R "ATT-5.11: …" and "ATT-5.17: …"** don't read V's status before the write, so "keeps its status" for V rests on the creation default. Lean: defer.
- **H "ATT-7.12, ATT-8.1: …"** doesn't read the Given's workflow-scoped position. Nathan already ruled Won't do.
- **Stale retired IDs in the compatibility corpus's case names,** `server/tests/contracts/compatibilityCases.ts` lines 115, 119, 145, 151, 157 and 162: ATT-1.3, ATT-1.6, ATT-9.11, ATT-9.1, ATT-9.4 and ATT-7.7, ATT-9.5. A corpus isn't counted for coverage. Nathan ruled that the next corpus change renames them (F2).
- **Cost verdicts.** No per-test times were handed over, so the 4-second signal can't be weighed.
  - C "ATT-5.18: …": **Keep.** The signal is a complicated setup; every item is in the Given, and the route test is fast.
  - DTC "…, ATT-4.15: …": **Keep.** The setup is complicated, but "every visible target" is the Then's own breadth.
  - V "ATT-12.10: …": **Keep.** It's a matrix with a 120 s timeout, but "each write … and each declared field" is the Then's own, and contract tests don't count for coverage.

## Uncatalogued Tests

- **Gate-only, or covered elsewhere (no mapping proposed):**
  - W "a detach under a parentId cycle still resolves its workphase, instead of walking forever": robustness for a state no write produces.
  - A "a title-only PUT does not rewrite or relocate an attached child, even if it holds a stale workphase". It pins today's output (the stale value echoed in the answer). The rule it touches, that a value an Attached item holds means nothing, is STAT-1.2's and ATT-9.16's.
  - The tests listed under Duplication, none carrying an ID. Each covers part of a case another test proves whole: A "attaching clears the workphase …", A "reparenting an attached item …", A "a detached child keeps its explicitly passed workphase, and is Active there", the two untagged tests in `tests/api/attachedChildren.spec.ts`, AC "dragging a parent card across columns writes nothing to its attached child", and C "PUT accepts reparenting under a parent in a different project, on no workflow, …".
- **Real scenarios the catalog missed:** none found.

## Candidate New Cases

None.

## Totals

My part's 90 cases, with my statuses applied. Scope's 39 cases: 35 Automated and 4 Open.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
| -------- | --------: | ---: | -----: | ------: | ---------: | ----: |
| P0       |        31 |    1 |      0 |       0 |          0 |    32 |
| P1       |        34 |    4 |      0 |       1 |          0 |    39 |
| P2       |        17 |    1 |      0 |       1 |          0 |    19 |
| Total    |        82 |    6 |      0 |       2 |          0 |    90 |

- **Open:** ATT-7.9 (P0); ATT-5.18, ATT-9.16, ATT-9.22 and ATT-1.16 (P1); ATT-12.2 (P2).
  - ATT-1.16 and ATT-12.2 aren't in this story's Scope and the range didn't touch them; their status is the coverage report's.
- **Planned:** ATT-5.16 (P1) and ATT-1.10 (P2).
- **For comparison, the coverage report's ATT counts before this review:** 47 Automated, 41 Open, 2 Planned.


---

# Coverage review, Epic 4 Story 1. Part C: `docs/test-plans/item-positioning/` (TC-)

**Brief:** in form. It gives no reasons for test changes and argues no verdict.

**Paths** are relative to the repo root, `c:\Users\natha\Dev\KanbanApp`. Route tests are in `server/tests/routes/`.

## Tree

- **Judged:** working tree `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`. It differs from the green run's tree only under `docs/`, outside `docs/test-plans/`.
- **Green run:** tree `3e1d9e6688e09e6fe8aa86a870e70240acde3181`, taken as given. `npm run check` exit 0. `npm run test:e2e`: 624 passed, 27 skipped.
- **How the sort was applied.** Nathan's ruling ("The retitling round's review findings", Triage) says the tests passes 4b and 6 dissected have had both their dissections. I read those verdicts as evidence and confirmed only what changed after pass 6 (tree `21c621c3…`). Those changes are:
  - TC-2.43's Given;
  - TC-2.38's pin of Y;
  - TC-5.16's Done item and attached child in the tight-gap test;
  - TC-2.39's Given reads, in two tests;
  - TC-6.17's title;
  - ATT-1.18 added to TC-2.41's title;
  - TC-7.21's skip comment.

  Each is confirmed below.
- **Dissected here.** Each test whose only earlier dissection was pass 2 or pass 4c: TC-6.20 and TC-6.4, and the 4c client carriers of TC-2.11, TC-2.28, TC-6.10 and TC-7.1–7.4. Also each case whose Then changed: TC-2.11, TC-5.5 and TC-5.13. The Thens of TC-2.24, TC-2.34 and TC-7.10 changed only in a link to a replaced case.

## Coverage Mapping

### The plan's Scope cases (24)

- **TC-2.36 (P1): Automated.** Proves the case.
  - Test: items.positioning.test.ts "TC-2.36: a create with no anchor goes after the true last Free item, whatever workphase or status either holds".
  - Three kinds of true last item at 4.2 (Active in another workphase, Backlog with none, Active with none) × three creates (Active in a workphase, Backlog naming nothing, Active with none). Each runs in a fresh workflow, reads the 4.2 Given, and lands at 5.
  - Pass 6; the body is unchanged since.
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-2.37 (P1): Automated.** Proves the case.
  - items.hierarchy.test.ts "TC-2.37: a done Free item cannot be an anchor, and the refused move writes nothing" names In Progress, which X doesn't hold, and X's row is unchanged.
  - items.positioning.test.ts "TC-2.37: move rejects anchoring to a done item (no position to anchor against)" sends the move alone, with `status: 'backlog'` and with Review. Each answers 400, and the row equals its row before.
  - items.positioning.test.ts "TC-2.37: move rejects a non-existent anchorId, and writes neither the workphase nor a position" sends Review, then backlog. X stays Active in Todo at its position.
  - That covers the 400, no status, workphase or position written, and no fallback (passes 5 and 6).
  - Automation: `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.positioning.test.ts`.
- **TC-2.38 (P0): Automated.** Proves the case.
  - Test: items.positioning.test.ts "TC-2.38: a Free item's true neighbor may be in another workphase or in none, and is never an attached child".
  - After A it lands at 1.5: B is in another workphase, and the child's 1.2 is ignored.
  - Y, placed after F (Active, no workphase), lands at 6.
  - Z, placed after E (Backlog, no workphase), lands between 4 and 5.
  - Confirmed: Y is now pinned at 2.5 before its move, so "after F → 6" can fail.
  - tests/api/itemRepositioningCrossColumn.spec.ts "TC-2.38, TC-2.28: 3.a — move C to after A" proves the first clause again. Only its title changed.
  - Automation: `server/tests/routes/items.positioning.test.ts`, `tests/api/itemRepositioningCrossColumn.spec.ts`.
- **TC-2.39 (P1): Automated.** Proves the case.
  - items.positioning.test.ts "TC-2.39: a Free Backlog or Active item in a project that uses a workflow reads positionScope "workflow", whatever workphase it holds": the four kinds and a detached child each read `workflow`.
  - Confirmed: each kind's status, workphase and flag are now read from its row before the GETs, the foreign workphase included.
  - Also carried by:
    - items.hierarchy.test.ts "TC-2.39: an Active item with no workphase is in its workflow's order, so a move may name an anchor for it". Its Given now reads X Free and Active in Todo.
    - items.hierarchy.test.ts "ATT-1.18, ATT-1.23, ATT-7.1, ATT-7.9, ATT-9.17, TC-2.39, TC-7.13: …".
    - boards.test.ts "TC-2.39, BCU-5.8: …".
  - Automation: `server/tests/routes/boards.test.ts`, `server/tests/routes/items.hierarchy.test.ts`, `server/tests/routes/items.positioning.test.ts`.
- **TC-2.40 (P1): Automated.** Proves the case.
  - Test: items.positioning.test.ts "TC-2.40: GET returns positionScope = "none" and no position for a Free Done item". It reads `done`, `none` and a null position.
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-2.41 (P1): Automated.** Proves the case.
  - Test: items.positioning.test.ts "TC-2.41, ATT-1.18: GET returns positionScope = "none" and no position for a Free item with no project, or whose project uses no workflow".
  - Backlog and Active items with no project and in a no-workflow project, plus a detached child of each, read `none` and a null position. An Attached child with no project reads `attached-siblings`.
  - Only the title changed since pass 6.
  - The skipped items.hierarchy.test.ts "ATT-7.9, TC-2.41: …" doesn't count, and isn't needed.
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-2.42 (P1): Automated.** Proves the case.
  - Test: items.positioning.test.ts "TC-2.42: a parentless item that holds the attachment flag has positionScope "workflow"" (passes 4b and 6; only the title changed).
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-2.43 (P0): Automated.** Proves the case.
  - Test: items.attached.test.ts "TC-2.43: a parent's workphase and status changes leave an attached child's position and row alone".
  - Confirmed: P is read as Free and Active in Todo before the loop.
  - The child is pinned at 0.37. After the workphase move, the backlog write and the done write, its row equals its row before, and GET reads 0.37.
  - Automation: `server/tests/routes/items.attached.test.ts`.
- **TC-2.44 (P1): Automated.** Proves the case.
  - Test: tests/api/itemUnreadFields.spec.ts "TC-2.44: an unread scope field supplies no move intent and cannot change a supported move or its position" (pass 6).
  - The Given is read: Active, W1, 2.37, Free.
  - `[null]` alone answers 400 with a JSON error naming all five fields, and the state is unchanged.
  - Each scope value beside W2 answers 200, in W2 at 2.37.
  - Automation: `tests/api/itemUnreadFields.spec.ts`.
- **TC-2.45 (P1): Open.** No test carries the ID. No clause is asserted under the case's Given:
  - after Todo is deleted, A, B (Backlog) and C keep 1.0, 2.0 and 3.0, and each reads `workflow`;
  - an item placed after A lands at 1.5;
  - the same holds after a workphase is created.

  Partial, untagged: items.status.test.ts "a workflow that gains or loses its last workphase leaves its Free items positions alone". It keeps one Active item's position through the delete and the new workphase, with no scope read, no Backlog item and no placement.
- **TC-2.46 (P0): Open.** No test carries the ID. Unasserted, under the case's Given (P owns W, Q inherits W, R owns W2):
  - A (Backlog, no workphase, in P), anchored on B (Active, in Q), is accepted beside B;
  - A anchored on E (in R) is refused, with A unchanged;
  - a reindex in W renumbers A, B and C together, and not E. C is in P and holds W2's workphase by a database edit;
  - C's `positionScope` is `workflow`;
  - the Attached-child sentence.

  Partial, under other Givens:
  - tests/api/itemRepositioningCrossProject.spec.ts TC-2.33: an anchor across projects on one workflow;
  - items.positioning.test.ts's TC-7.10 tests: an anchor in another workflow is refused;
  - items.crossProject.test.ts "TC-7.20, TC-7.23: …": an inheriting project's item that holds another workflow's workphase is renumbered with the owning project's item.
- **TC-5.16 (P0): Automated.** Proves the case, under both triggers.
  - Magnitude: items.positioning.test.ts "TC-5.16, TC-5.13, TC-5.14: the magnitude trigger renumbers the Free Backlog and Active items as one scope, …". A (Todo), B (In Progress), a Backlog item with no workphase and an Active one with none are disclosed exactly as 1–4, and the new item takes 5. The Done item stays null, and the attached child's row is unchanged.
  - Tight gap: "TC-2.12, TC-5.1, TC-5.16, TC-5.9, TC-5.13, TC-5.14: reindexes every workphase in the workflow, and the items holding none, …". T1, T2, P1, T3, B and N take 1–6.
  - Confirmed in the tight-gap test: a Free Done item and an attached child of T1 are seeded and read before the move (position null; attached at 1.0). After it, the Done item is still null, the child's row is unchanged, and neither is in the exact `reindexed` list.
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-5.17 (P2): Automated.** Proves the case.
  - Test: items.positioning.test.ts "TC-5.17: only the workflow's Free Backlog and Active items count toward the magnitude threshold" (passes 4a and 4b; unchanged).
  - Given read: five scope items, two holding no workphase; the last at 1040; 951 Done rows, an attached Done child among them.
  - The create answers 201 at 6, after a reindex to 1–5. The child is unchanged, and no Free Done item holds a position.
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-6.14 (P0): Automated.** Proves the case, one test per way in. Each reads a null position and `none`:
  - created Done: items.positioning.test.ts "TC-2.18, STAT-8.1, TC-6.14: POST a Done item gets no position, but a completedAt timestamp";
  - made Done: "STAT-8.1, TC-6.14: making an item Done clears its position and workphase, and sets completedAt";
  - detached while Done: "ATT-7.9, TC-6.14: detaching a Done child clears its position, and it keeps the completedAt it had".
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-6.15 (P0): Automated.** Proves the case.
  - Test: items.attached.test.ts "ATT-1.20, TC-6.15, TC-6.16: an attached child keeps its position, scope and completion time when its parent is made Done, then Active".
  - After P is made Done, the child's position equals its p, and its completedAt is null (passes 4b and 6).
  - See Test Quality Concern 1 and Stamps to Add.
  - Automation: `server/tests/routes/items.attached.test.ts`.
- **TC-6.16 (P0): Automated.** Proves the case.
  - Same test: after P is made Done, the child reads `attached-siblings`.
  - Automation: `server/tests/routes/items.attached.test.ts`.
- **TC-6.17 (P1): Automated.** Proves the case.
  - items.positioning.test.ts "TC-6.17: a Free Done item that leaves Done by naming a status or a workphase takes the append fallback, not the position it had before":
    - X was at 1.0 and is made Done; it reads Done with a null position.
    - The true last item is at 6.0.
    - `status: active` and `status: backlog` each give 7, and so does an extra workphase variant.
  - "TC-6.17: a Free Done item that leaves Done and names an anchor is placed there": `active` plus after A (2.0), with B at 3.0, gives 2.5.
  - Confirmed: the first test's new title matches its body.
  - Automation: `server/tests/routes/items.positioning.test.ts`.
- **TC-6.18 (P0): Open.** No test carries the ID. Unasserted, under the Given (Backlog X with no workphase, at a position the append fallback wouldn't give):
  - `status: active` alone keeps it exactly;
  - then `status: backlog` keeps it;
  - a workphase alone keeps it;
  - with an anchor and a side, X is placed there.

  Partial:
  - items.status.test.ts "Backlog and Active share one order: a move between them keeps the position, Done drops it and reopening appends": an Active item at 7.5 keeps 7.5 through `backlog`, then `active`;
  - tests/api/itemStatusEditsAndMoves.spec.ts "STAT-5.1: …": Backlog B at 2, named Review by edit and by move, keeps 2 where the append would give 4.

  No test covers the anchor clause.
- **TC-6.19 (P1): Open.** No test carries or covers it. Unasserted: X made Done, in a scope whose next append would cross the threshold, has a null position; no other position changes; no reindex is disclosed.
- **TC-6.20 (P1): Open (test gap).** Dissected here, its second dissection; pass 2 found it whole.
  - Test: tests/api/attachedChildren.spec.ts "TC-6.20: an Attached child keeps its position whatever its own status".
  - It asserts each clause by name: the Given (attached, a position, `attached-siblings`), and after `done`, `backlog` and `active`, the written status, a position equal to p, `attached-siblings`, and a GET of the position.
  - **But p can't be told from a re-placement.** X is the last of P's two attached children, at 2.0. That is what the append fallback among its siblings gives, since First sits at 1.0 and the item leaves itself out (wiki positioning §2).
  - So "X.position is still p" can't fail for a write that re-places X at its siblings' end, such as on leaving Done. Only a drop to null on entering Done is caught.
  - Fix: pin X off that value before the loop (`seed.ts::pinItemPosition`, for example 0.37, as TC-2.43's route test does), or seed a sibling after X.
- **TC-7.21 (P1): Open, by Nathan's ruling (clause 3 deferred to Story 5).**
  - Clauses 1, 2 and 4 are proved by tests/api/itemReparenting.spec.ts "TC-7.21: a Free item moved from a project that uses no workflow under an item of one that uses a workflow enters the order". X lands at 7 with `workflow`, Y at 8, and the anchored X2 between 3 and 6.
  - Clause 3 is unasserted: X moved back under an item in P0 reads a null position and `none`.
  - It is only in the skipped "TC-7.21: a Free item moved back under an item of a project that uses no workflow leaves the order". Only that test's comment changed since pass 6.
- **TC-7.22 (P0): Automated.** Proves the case.
  - Test: items.hierarchy.test.ts "ATT-6.4, ATT-6.5, TC-2.20, TC-7.22: attaching to a done parent keeps the child its own status and no workphase, with no completedAt and a position" (passes 4b and 6).
  - P is Done with no position, and the attach after S1 lands at 1.5.
  - Automation: `server/tests/routes/items.hierarchy.test.ts`.
- **TC-7.23 (P1): Automated.** Proves the case.
  - Test: items.crossProject.test.ts "TC-7.20, TC-7.23: an item a project move leaves in another workflow's workphase shows in Unsorted, and is in the order of the workflow its project uses" (pass 6).
  - X is Active (the Given) and reads `workflow` on the board read and by GET.
  - A move naming X as its anchor answers 200.
  - WF2's reindex discloses exactly [X:1, other:2, new:3].
  - Automation: `server/tests/routes/items.crossProject.test.ts`.
- **TC-7.24 (P0): Open.** No test carries the ID. Unasserted, under the case's Given (the true last item at 6.0 is another item):
  - X, Active in a workphase at 2.37, moved with `status: backlog` alone, is Backlog with no workphase at exactly 2.37;
  - D, Done, moved with `status: backlog` alone, is Backlog at 7.

  Partial:
  - items.status.test.ts "Backlog and Active share one order: …": Active at 7.5 becomes Backlog at 7.5 with `workflow`, but its workphase isn't read; a Done item made Backlog is appended, but its status isn't read;
  - tests/api/itemStatusWrites.spec.ts "STAT-3.7: a move that names only a status is valid": Active in Doing at 4 becomes Backlog with no workphase at 4, in a scope holding no other item;
  - items.positioning.test.ts "TC-6.17: … takes the append fallback …", its backlog step: Done to 7 after a true last at 6.0, but its status isn't read.

### Other cases the range touched

- **TC-2.11 (P0): Automated; the status stands. Its Then changed: "a status" joins the list.** Proves the case.
  - tests/ui/item-positioning.spec.ts "TC-2.11, TC-5a.1: an inline create sends no position, and the column takes the server's order without a reload" is unchanged. It sends `{workphaseId}` and no position.
  - The existing internal pointers stand:
    - client/src/components/workflow/dragRequest.test.ts, the describe "TC-2.11: toRequest". Each request is exact and position-free, including "DRAG-3.28: a Done list never anchors …" (`{status: 'done'}`) and "DRAG-3.27: a drop on the Backlog list writes the status alone …" (`{status: 'backlog'}`), which the widened list now names, and "DRAG-5.5: a Descendants-layer sibling reorder …".
    - placement.test.ts.
  - Pass 4c's case gap is closed.
- **TC-2.24 (P0): stands; only its link changed.** items.positioning.test.ts "TC-2.24, DRAG-3.3, DRAG-3.33: a workphase-only move keeps the position an item has, and gives one with none the append fallback" keeps 2.0 (the append would give 4), and gives an item with none 4. items.test.ts "TC-2.24: …" is unchanged.
- **TC-2.34 (P2): stands.** Only its link changed, and its test changed only through a helper.
- **TC-5.5 (P1): stands; its Then was reworded.** items.positioning.test.ts "TC-5.5: excludes a done item from an active-scope reindex" proves it (pass 4b): the Given is read, the whole row is unchanged, and the item isn't in the pairs. Only its setup and comment changed.
- **TC-5.13 (P0): stands; its Then was reworded.** Proves the case.
  - The two TC-5.16 tests disclose In Progress's items in exact lists, by a POST into Todo and by a move in Todo.
  - items.hierarchy.test.ts "TC-5.2, TC-5.10, TC-5.13, TC-5.14: PUT and POST disclose the same way" is unchanged and holds the attached-children half (S1's pair).
- **TC-7.10 (P1): stands; only its link changed.** Every clause is still proved:
  - items.hierarchy.test.ts "ATT-3.13, TC-7.10: …";
  - items.hierarchy.test.ts "TC-7.10: rejects the item as its own anchor …";
  - items.positioning.test.ts's two TC-7.10 tests.

  The test that asserted none of its Then is now "TC-2.39: an Active item with no workphase …".
- **TC-6.4 (P0): stands, dissected here.** Proves the case. tests/ui/item-positioning.spec.ts "TC-6.4: the Done column lists its items by when they were completed, oldest first":
  - D1–D3 are made Done by status in the order D2, D3, D1, each once the clock has passed the last stamp;
  - the Done column reads D2, D3, D1;
  - the positions are null.
- **TC-6.10 (P2): stands, dissected here.** Proves the case. client/src/components/workflow/itemListOps.test.ts "TC-6.10: breaks an exact completedAt tie by createdAt, oldest first": the rows are stored Done and read through the Done list, giving A, B, C and A, C, B.
- **TC-7.1–7.4 and TC-2.28 (internal carriers, dissected here): stand.**
  - Tests: dragRequest.test.ts "TC-7.1, TC-7.2, TC-7.4, DRAG-3.1, DRAG-3.2: …" and "TC-7.3, DRAG-3.1, DRAG-3.2: …", and itemWriteReconciliation.test.ts "TC-2.28: …".
  - Only the carried item gained `status: 'active'`, plus a list selector's call signature. Every expected request and order is unchanged.
- **Settled cases whose route tests changed:** TC-2.12, TC-5.1, TC-5.9, TC-5.14, TC-2.18, TC-2.19, TC-2.20, TC-2.23, TC-7.11, TC-7.13, TC-7.14 and TC-7.20. Each was dissected in pass 4b, pass 6 or both and found proved, with no regression. Each is unchanged since. TC-2.18's gap was closed in pass 5.
- **TC-5a.1's UI test** changed only how its Stub reaches Todo: it is now created Active.
- **The rest:** touched only through helpers (pass 4b's list). Every one stands.

## Coverage Report Findings

None in this folder.
- No lost coverage, no Manual case a running test carries, no stale Automation line and no disagreeing statuses. The report's findings, DRAG-7.10, DRAG-7.29 and DRAG-8.1, are another part's.
- No write follows from the report. Keep the skipped carriers off the Automation lines: TC-2.41's in items.hierarchy.test.ts, and TC-7.21's.

## Stamps to Add

- **TC-6.15 on items.attached.test.ts "TC-2.43: a parent's workphase and status changes leave an attached child's position and row alone".** It proves TC-6.15 whole:
  - the attached child sits at p = 0.37, off any value a re-placement gives;
  - after P's done write, the child's row equals its row before, so its position is p and its completedAt null.

  It's a route test, so it needs no approval. Its file is already on TC-6.15's Automation line.

## Review Log Answers

- **Pass 2 TC-6.20 "whole".** Superseded: this review finds a test gap (see Gaps).
- **Pass 2 TC-5.17 held off.** Resolved. The route test proves it (passes 4a and 4b).
- **Pass 4a TC-7.21 regression (the skip), and its option to split.** Resolved by the split (Triage). Clause 3 stays open, deferred to Story 5.
- **Pass 4b, TC-2.37 test gap.** Resolved (pass 5, pass 6).
- **Pass 4b, TC-2.18 minor gap.** Resolved by `toHaveProperty('positionScope')` (pass 5).
- **Pass 4b, TC-7.10's changed test asserted none of TC-7.10.** Resolved. It is now "TC-2.39: an Active item with no workphase …", which also closes the Living-docs handoff's TC-7.10 fixture item.
- **Pass 4b, boards.test.ts "TC-2.16" → TC-2.39 and BCU-5.8, asserting `active` first.** Resolved. The status is now asserted.
- **Pass 4b, the partials** (TC-2.25 → TC-2.43, TC-2.15 → TC-2.40, TC-6.3 → TC-6.14, TC-7.18 → TC-7.23, TC-6.9 not proving TC-6.17). Each resolved in the retitling round (passes 6 and 7).
- **Pass 4b, `itemPositionScope.test.ts`: drop the TC-7.18 pointer and don't map it to TC-7.23.** Done. The Code Reviewer's C2, to stamp it, stays declined: the test is unchanged since.
- **Pass 4b addendum, untagged crossProject reindex test → TC-5.14.** Still open, and optional. Leave it unstamped.
- **Pass 4c, TC-2.11 case gap.** Resolved: the Test Planner added "a status", and TC-2.11 proves.
- **Pass 6, TC-2.43, TC-2.38 and TC-5.16 test gaps.** Resolved (passes 7 and 8; confirmed here).
- **Pass 6, TC-7.21 partial, and clause 3 held off.** Still open, routed to Story 5 by Nathan's ruling. No internal test covers it.
- **Pass 6, the red ATT-7.9 / TC-2.41 test.** Skipped by ruling. TC-2.41 doesn't need it.
- **Code Reviewer F7 (TC-2.39's Givens), F8 (TC-6.17's title), and follow-up item 2 (TC-2.38's comment).** Resolved (passes 7 and 8; confirmed here).

## Proposed Internal Mappings

None.

## Proposed Manual

None. Each Open case can be pinned by a route test.

## Proposed Reopenings

None.

## Gaps

For the QA Engineer. Route tests count without approval.

- **TC-6.20 (test gap):** pin X off its siblings' append value. See the Coverage Mapping.
- **TC-6.18 (P0):** a route test under its Given: a Backlog X with no workphase, pinned (for example at 2.37), through `active`, `backlog`, a workphase alone, then a write with an anchor. It could extend items.status.test.ts "Backlog and Active share one order: …".
- **TC-7.24 (P0):** a route test under its Given, reading X's no workphase at exactly 2.37, and D's Backlog status at 7.
- **TC-2.46 (P0):** a route test: P owns W, Q inherits it, R owns W2. `fixtures.ts::setItemWorkphase` gives C W2's workphase, and pinned positions trip a reindex.
- **TC-2.45 (P1):** extend items.status.test.ts "a workflow that gains or loses its last workphase …" to A, B and C, their scope, and a placement after A, then stamp it. Or write a new test.
- **TC-6.19 (P1):** a route test near the threshold (as items.hierarchy.test.ts `setupNearThreshold` does): make X Done, then read every position and the absent `reindexed`.
- **TC-7.21, clause 3:** deferred to Story 5 by ruling. No action here.

For sign-off: 7 Scope cases stay Open. TC-7.21 is deferred by ID. The other six need a test, or Nathan's ruling.

## Duplication

Reported, not judged.
- **TC-2.38:** the route test, and tests/api/itemRepositioningCrossColumn.spec.ts "3.a" for the first clause, across layers.
- **TC-2.39:** four route tests (items.positioning, two in items.hierarchy, boards), plus the untagged internal itemPositionScope.test.ts "classifies a Free Backlog or Active item as workflow, …".
- **TC-6.14:** three route tests.
  - The created-Done and made-Done halves are also in items.status.test.ts "STAT-4.1, STAT-4.2, STAT-4.4, STAT-4.6: the table of what a create names" (its done row) and in the STAT-6.7 tests.
  - TC-2.40's test reads the same kind of item.
- **TC-6.17:** two TC-6.17 tests, "STAT-8.2, TC-6.17: …", and the reopen step of items.status.test.ts "Backlog and Active share one order: …".
- **TC-2.36:** the route test, and items.status.test.ts "a Backlog or Active create is appended to its workflow order, and a Done create has no place in it".
- **TC-2.41:** the route test, items.status.test.ts "a project that uses no workflow holds no order: …", the STAT-4.5 and STAT-4.9 scope reads, and the internal classifier test.
- **TC-6.15:** shares its Done write with TC-2.43, as the catalog says. With the proposed stamp, the TC-2.43 test carries both.
- **TC-6.20:** the internal "classifies an attached child as attached-siblings whatever its own status" covers its scope half only.

## Test Quality Concerns

All lean to defer except the first, whose fix is a stamp.

1. **items.attached.test.ts "ATT-1.20, TC-6.15, TC-6.16: …" (still counted).** The child is P's only attached child, at 1.0. That is also what a re-placement in its own empty sibling scope would give (the bootstrap), so "X.position is still p" can't fail on its own if a parent's status write re-placed it. TC-2.43's test closes this. Lean: stamp TC-6.15 there (Stamps to Add); then no test needs to change.
2. **items.status.test.ts "a project that uses no workflow holds no order: an item moved out of it, or into it, is placed when it enters one" (untagged).** The title claims moves the body doesn't make: it reads one create's `none` and a null position. Lean: retitle, or extend it to make the moves. Defer.
3. **boards.test.ts "TC-2.39, BCU-5.8: … (Unknown status)".** The title keeps the group's old name; it's "Unknown workphase" now. Title only. Lean: leave, or fix with the next edit.
4. **items.positioning.test.ts "TC-5.5: excludes a done item from an active-scope reindex".** "Active-scope" is wording TC-5.5's Then dropped. Title only. Lean: leave.

## Uncatalogued Tests

**Gate-only tests and variants (no mapping forced):**
- **server/tests/lib/itemPositionScope.test.ts, its seven untagged tests of `classifyPositionScope`.** Each branch is proved at the surface by TC-2.13, TC-2.39, TC-2.40, TC-2.41, TC-2.42 and TC-6.16. The stamp was declined (C2), so none is proposed.
- **items.positioning.test.ts "GET attaches positionScope to the item and to every child in its children array".** A variant of TC-2.13 and TC-2.40 that neither Then names: a child read inside its parent's answer. A stamp is optional.
- **items.crossProject.test.ts "a reindex that a detached descendant's place triggers is disclosed in the write's response".** A variant of TC-5.14 (pass 4b). A stamp is optional.
- **items.status.test.ts "a project that uses no workflow holds no order: …" and "a Backlog or Active create is appended to its workflow order, and a Done create has no place in it".** They repeat clauses TC-2.41, TC-2.36 and TC-6.14 already prove.
- **server/tests/contracts/compatibilityCases.ts.** Its corpus names still carry the retired TC-6.1 and TC-6.3. It's the contracts layer, which isn't counted, and F2 was ruled Won't do.

**Partial carriers of Open cases.** These aren't new cases. Each could carry the ID once it asserts the whole Then:
- items.status.test.ts "Backlog and Active share one order: …": TC-6.18 and TC-7.24;
- items.status.test.ts "a workflow that gains or loses its last workphase leaves its Free items positions alone": TC-2.45.

## Candidate New Cases

- **A write that keeps a Free item's position reindexes nothing near the threshold.** Such a write (Backlog ↔ Active, a workphase-only move) discloses no reindex when the scope's next append would cross the threshold.
  - The rule is in the wiki: item-positioning §2.1's last paragraph ("A write that keeps an item's position or drops it … reindexes nothing … That holds when the scope's next append would have crossed the magnitude threshold").
  - TC-6.19 holds only the drop half, and no test exercises the keep half.
  - A Test Planner gap. Lean: defer to the area's hardening story.

## Totals

All 84 item-positioning cases, by status and priority.

**From the coverage report, before this review:**

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|--:|--:|--:|--:|--:|--:|
| P0 | 34 | 10 | 0 | 0 | 0 | 44 |
| P1 | 21 | 13 | 0 | 0 | 0 | 34 |
| P2 | 5 | 1 | 0 | 0 | 0 | 6 |
| Total | 60 | 24 | 0 | 0 | 0 | 84 |

**With this review's statuses applied.** 17 Scope cases go to Automated: TC-2.36–2.44, TC-5.16, TC-5.17, TC-6.14–6.17, TC-7.22 and TC-7.23. Seven stay Open: TC-2.45, TC-2.46, TC-6.18, TC-6.19, TC-6.20, TC-7.21 and TC-7.24.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|--:|--:|--:|--:|--:|--:|
| P0 | 41 | 3 | 0 | 0 | 0 | 44 |
| P1 | 30 | 4 | 0 | 0 | 0 | 34 |
| P2 | 6 | 0 | 0 | 0 | 0 | 6 |
| Total | 77 | 7 | 0 | 0 | 0 | 84 |

The Open P0 cases are TC-2.46, TC-6.18 and TC-7.24. The Open P1 cases are TC-2.45, TC-6.19, TC-6.20 and TC-7.21.


---

# Coverage review, Epic 4 Story 1: Part D, `docs/test-plans/board-drag-interaction/` (DRAG-)

## Tree

- **Judged:** the working tree `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`. Outside `docs/` it is identical to the green run's tree.
- **Green run:** `3e1d9e6688e09e6fe8aa86a870e70240acde3181`. Taken as given: 624 passed, 27 skipped.
- **The brief** is in form. It argues no verdict.

**Which tests I dissected, and which I didn't.** I followed the Triage ruling, "The retitling round's review findings".
- **Already dissected twice, not dissected again here.** These had their first dissection in pass 2, 4a or 4c and their second in pass 6. I read those verdicts as evidence and confirmed only what changed after pass 6.
  - `tests/ui/drag-band-contracts.spec.ts`
  - `tests/ui/drag-5-stub-detach.spec.ts`
  - `tests/ui/drag-attach-placement.spec.ts`
  - `tests/ui/drag-card-zoom-in.spec.ts`
  - `tests/ui/drag-descendants-placement.spec.ts`
  - the DRAG carriers in `client/src/components/workflow/dragRequest.test.ts`, `placement.test.ts` and `dragBands.test.ts`
- **What changed after pass 6:** the DRAG-3.31 title in `drag-band-contracts.spec.ts`, and the DRAG-3.31 IDs dropped from `client/src/components/BoardColumn.test.tsx`. Pass 7 confirmed both. The working tree carries the confirmed titles.
- **Dissected here** (one earlier dissection each, or a changed Then):
  - all of `tests/ui/drag-backlog-list.spec.ts`;
  - all of `tests/ui/drag-stub-column-drops.spec.ts`;
  - the internal DRAG-6.32 tests;
  - the DRAG-7.9 and DRAG-7.31 tests in `tests/ui/drag-7-hierarchy-modal.spec.ts`;
  - the retitles in `popSession.test.ts` and `descendantsProjection.test.ts`, which pass 6 didn't reach.

## Coverage Mapping

### Scope cases

**DRAG-3.26 (P0): Automated.**
- Tests:
  - `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.26: done release at {top, bottom, D1, D2} has no positional bands or anchor and reserves newest completion at the bottom"
  - `tests/ui/drag-column-bands.spec.ts` "DRAG-3.26: the Done column produces no anchor — every band is a status-only move"
- Verdict: proves the case. Pass 4c dissected it, pass 6 proved it, and nothing changed since.
- The drag-column-bands test asserts part of the case, consistently: Done, no workphase, position null, completedAt set.
- Automation line: both files.

**DRAG-3.27 (P0): Automated.**
- Test: `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.27, DRAG-3.35, DRAG-6.32: a release at {top, bottom, B1, B2} of the Backlog list has no positional bands or anchor and keeps the item's position" (4 tests). Dissected here.
- Given, asserted: X is Active in Todo at 2, and the Backlog list reads B1, B2.
- At Board layer: no dividers, one zone, and that zone is below B2.
- Each aim's release sends exactly `{status: 'backlog'}`.
- Afterwards X is Backlog with no workphase, still at position 2.
- "Whatever its card count" is shown at 2 cards here and at 0 cards in the DRAG-3.33 tests.
- Automation line: `tests/ui/drag-backlog-list.spec.ts`.

**DRAG-3.28 (P0): Automated, with the stamp under Stamps to Add.**
- Done half: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.28: popping into the Done column previews and commits the newest completion without an anchor". Passes 4c and 6.
- Backlog half: `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.28: popping into the Backlog column commits a status write with no anchor, keeping the position". Dissected here.
  - The Given is asserted, and the drag locks into the Backlog list.
  - The release sends exactly `{status: 'backlog'}`, and X ends Backlog with no workphase at position 2.
- "Released anywhere in the column":
  - For Done, pass 6 took it from `client/src/components/workflow/placement.test.ts` "DRAG-3.28: the Done list never anchors, even onto one of its own cards …".
  - For Backlog it is `placement.test.ts` "DRAG-3.27: the Backlog list never anchors either: it keeps the item's position, or appends one with none". That test is a locked release aimed at a Backlog card, in the second approved category, but it doesn't carry DRAG-3.28.
- Automation line: `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/placement.test.ts`.

**DRAG-3.29 (P1): Automated.**
- Done half: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.29: an own Done-list ghost stays D1/X/D2 …". Passes 4c and 6.
- Backlog half: `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.29: an own Backlog-list ghost stays B1/X/B2 through up/down moves and a set-down writes nothing". Dissected here.
  - Given asserted: the list reads B1, X, B2, and X is Backlog.
  - Across three moves the painted order holds and the neighbours' boxes don't move.
  - The release writes nothing, every row is unchanged, and the list is unchanged.
- Automation line: both files.

**DRAG-3.30 (P2): Automated.**
- Tests:
  - `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.30, DRAG-3.32: exact Board reservations and dividers collapse in layout when locked in {lock} and return at Board". Passes 4c and 6.
  - `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.30: the Backlog list reserves one bottom zone of h + gap, which hovering never changes and a lock collapses". Dissected here: zone h + gap; height unchanged on hover, with no label; back to its pre-drag height when locked in Todo; restored at Board.
  - `tests/ui/drag-column-bands.spec.ts`, two tests titled "DRAG-3.30: the reservation invariant — …". These assert part of the case, consistently.
- Automation line: all three files.

**DRAG-3.31 (P2): Automated.**
- `tests/ui/drag-band-contracts.spec.ts`, passes 4c and 6, with the title change confirmed in pass 7:
  - "DRAG-3.31: labels distinguish the empty region name from the Done and Backlog lists' and yield to its ghost"
  - "DRAG-3.31, DRAG-3.33: empty Done list one-zone height …"
- `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.31: the Backlog list names its single zone "Move to Backlog"". Dissected here: at Board layer, with cards, there is exactly one label and it reads "Move to Backlog".
- Not counted: the `StatusColumn.test.tsx` DRAG-3.31 tests (Test Quality Concerns).
- Automation line: `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`.

**DRAG-3.32 (P2): Automated.**
- Test: `tests/ui/drag-band-contracts.spec.ts` "DRAG-3.30, DRAG-3.32: …". Pass 6 proves it, including no dividers on the Backlog list.
- Automation line: `tests/ui/drag-band-contracts.spec.ts`.

**DRAG-3.33 (P1): Automated.**
- `tests/ui/drag-band-contracts.spec.ts`, "DRAG-3.33: empty active one-zone …" and the Done variants. Passes 4c and 6.
- `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.33, DRAG-3.35: an empty Backlog list's one-zone height equals the carried Card and a release at {0.03, 0.5, 0.97} writes only its status". Dissected here: one zone, as tall as the carried Card; exactly `{status: 'backlog'}`; position kept.
- `server/tests/routes/items.positioning.test.ts` "TC-2.24, DRAG-3.3, DRAG-3.33: …", for the append fallback. Pass 6.
- `tests/ui/drag-column-bands.spec.ts` "DRAG-3.33: an empty column is a workphase-only move in any band". Asserts part, consistently: Review, position 2.5.
- Automation line: all four files.

**DRAG-3.34 (P1): Open. Test gap, the Given.**
- Test: `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.34: a Card from the {Backlog, Done} list, dropped in the middle of a {workphase, merged, expanded} column, ends Active there" (6 tests). Dissected here.
- Asserted:
  - the middle band;
  - B Active in the column's workphase, still at 1.5;
  - D Active, completedAt null, previewing last (A, C, Card) and landing past C;
  - the entry workphase in the merged column, and the sub-row's own workphase in the expanded one.
- Not asserted: the Given "Free Done Card D with completedAt set". `before` reads only the status and position. `seed.ts::seedDoneItem` doesn't check `completedAt` either. So "its completedAt is null" can't tell a drop that clears the stamp from a D that never had one.
- Automation line: `—`.

**DRAG-3.35 (P1): Automated.**
- `client/src/components/workflow/dragBands.test.ts`, four DRAG-3.35 tests. Nathan approved this internal mapping. Passes 4a and 6.
- `tests/ui/drag-backlog-list.spec.ts`, the DRAG-3.27 and DRAG-3.33 tests: no dividers on the Backlog list at 2 cards and at 0. Dissected here.
- Automation line: both files.

**DRAG-4.36 (P0): Automated.**
- Tests:
  - `tests/ui/drag-card-zoom-in.spec.ts` "DRAG-4.36: B01 own-column return …" and "DRAG-4.36, DRAG-4.39: B01 cross-column …"
  - `tests/ui/drag-attach-placement.spec.ts` "DRAG-4.36: B02 a detached child already parented to P reattaches last, holding no workphase"
  - `tests/ui/drag-descendants-placement.spec.ts` "DRAG-4.36, DRAG-4.30: B09 …"
- Passes 4c and 6.
- Automation line: all three files.

**DRAG-4.37 (P1): Automated.**
- Test: `tests/ui/drag-attach-placement.spec.ts` "DRAG-4.37, DRAG-4.38: B04 done-parent immediate last-child attach preserves sibling positions". Passes 4c and 6.
- Automation line: `tests/ui/drag-attach-placement.spec.ts`.

**DRAG-4.38 (P1): Automated.**
- Test: the same file, B04, both variants. Passes 4c and 6.
- Automation line: `tests/ui/drag-attach-placement.spec.ts`.

**DRAG-4.39 (P0): Automated.**
- Tests: `tests/ui/drag-card-zoom-in.spec.ts` "DRAG-4.36, DRAG-4.39: B01 cross-column …" and "DRAG-4.39, DRAG-4.22: B27 …". Passes 4c and 6.
- Automation line: `tests/ui/drag-card-zoom-in.spec.ts`.

**DRAG-4.40 (P0): Automated.**
- Test: `tests/ui/drag-descendants-placement.spec.ts` "DRAG-4.40 …: B13 {free, foreign-stub} from {above, below} follows the cursor to {first, middle, deep}". Passes 4c and 6.
- Pass 6's minor Given note (B13 doesn't read the start slot) stands as Nathan ruled, Won't do. B09 shows that start slot.
- Automation line: `tests/ui/drag-descendants-placement.spec.ts`.

**DRAG-5.17 (P0): Automated.**
- Test: `tests/ui/drag-5-stub-detach.spec.ts` "DRAG-5.17, DRAG-5.18, DRAG-5.24, DRAG-5.10: B17 {merged, expanded} detach files it in the parent's non-entry workphase and saves Q/after". Passes 4a, 4c and 6.
- Automation line: `tests/ui/drag-5-stub-detach.spec.ts`.

**DRAG-5.18 (P0): Automated.**
- Test: B17 merged, as above.
- Automation line: `tests/ui/drag-5-stub-detach.spec.ts`.

**DRAG-5.19 (P0): Automated.**
- `tests/ui/drag-stub-column-drops.spec.ts`, dissected here:
  - "DRAG-5.19, DRAG-5.24: {merged column, expanded sub-row} {top, middle, bottom} band detach takes that column's status and workphase" (6 tests):
    - Given asserted: X is attached to P, with its own status Backlog.
    - The drag pops to Todo (C1), then to Board, with the context null.
    - The band is asserted, and nothing is written before the release.
    - The release sends exactly `{isAttached: false, status: 'active', workphaseId: <entry or sub-row workphase>}`, plus A-before for the top band or B-after for the bottom one, and no anchor for the middle band.
    - Afterwards parentId is P, the flag is 0, and X is Active in that workphase.
  - "DRAG-5.19, DRAG-5.24: releasing a Stub on the {Backlog, Done} list detaches it with that list's status": exactly `{isAttached: false, status}`, and afterwards parentId is P, the flag is 0, and there's no workphase.
- The lock clause: `client/src/components/workflow/placement.test.ts` "DRAG-5.19: a Stub that pops out to its Card's column, then to Board, and rests in another column's middle band for popInDelayMs is locked there, and its release is that column's reposition".
  - Nathan approved this internal test (2026-11-30, recorded again 2026-12-01). It is in both approved categories.
  - Passes 4a and 6 proved the clause whole. The test is unchanged since.
- `drag-5-stub-detach.spec.ts` "DRAG-5.19: B18 …" is skipped and counts nothing. The case doesn't need it.
- Automation line: `tests/ui/drag-stub-column-drops.spec.ts`, `client/src/components/workflow/placement.test.ts`.

**DRAG-5.20 (P0): Automated.**
- Tests:
  - `tests/ui/drag-5-stub-detach.spec.ts` "DRAG-5.20: B19 populated target in {the same, another} column receives one immediate last-child reparent" and "DRAG-5.20, DRAG-4.12: B03 …"
  - `tests/ui/drag-descendants-placement.spec.ts`, the B13 foreign-stub variants
- Pass 6.
- Automation line: both files.

**DRAG-5.21 (P0): Automated.**
- Tests: `tests/ui/drag-5-stub-detach.spec.ts` "DRAG-1.1, DRAG-5.21: B16 native Stub {first, last, nested} placement never detaches", and `tests/ui/drag-descendants-placement.spec.ts` "DRAG-4.18, DRAG-4.32, DRAG-5.21: B15 …". Passes 4c and 6.
- Automation line: both files.

**DRAG-5.22 (P1): Automated.**
- Test: `tests/ui/drag-5-stub-detach.spec.ts` "DRAG-5.22: B24 detaching in the Done column previews and saves the newest Free completion without an anchor". Passes 4c, 5 and 6.
- Automation line: `tests/ui/drag-5-stub-detach.spec.ts`.

**DRAG-5.23 (P0): Automated.**
- Test: `tests/ui/drag-5-stub-detach.spec.ts` "DRAG-5.23, DRAG-1.14: B25 {title, padding} is inside the whole Card and releases the first-child gap". Passes 4c and 6.
- Automation line: `tests/ui/drag-5-stub-detach.spec.ts`.

**DRAG-5.24 (P0): Automated.**
- In place: B17, with a Backlog Stub that ends Active in Review. Passes 4a, 4c and 6.
- Backlog, Done, and C2's entry workphase: the 8 `tests/ui/drag-stub-column-drops.spec.ts` tests above, dissected here, each starting from an own status asserted as Backlog.
- The last sentence is STAT-6.6's.
- Automation line: `tests/ui/drag-5-stub-detach.spec.ts`, `tests/ui/drag-stub-column-drops.spec.ts`.

**DRAG-6.32 (P1): Automated.** Dissected here.
- X previews between B1 and B2:
  - `client/src/components/workflow/itemListOps.test.ts` "DRAG-6.32: a Backlog item previewed in the Backlog list is drawn where its kept position falls, and one with no position last" draws B1, X, B3.
  - `client/src/components/workflow/placement.test.ts` "DRAG-6.32: Board layer — the Backlog list previews an incoming item at its kept position, and one with none last" gives `existing` in every band.
  - The placement is both the ghost and the pending marker (wiki board-drag-interaction §10). Both tests are in the second approved category.
- The answer leaves X there: the 4 `tests/ui/drag-backlog-list.spec.ts` DRAG-3.27/3.35/6.32 tests (X Backlog at 2, and the list reads B1, X, B2).
- D previews last:
  - `tests/ui/drag-backlog-list.spec.ts` "DRAG-6.32: a Done Card released on the Backlog list previews last, after B2, and the answer leaves it there". The Given is asserted (Done, position null), and the painted order before release is B1, B2, D.
  - Internally, `append` from a Done origin is drawn last, with D first in the input.
- D's answer: exactly `{status: 'backlog'}`, Backlog, past B2, B1 still at 1, and the list reads B1, B2, D.
- Automation line: `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/workflow/placement.test.ts`.

### Cases whose Then changed in the range (dissected here)

**DRAG-7.9 (P0): Automated.** Tests in `tests/ui/drag-7-hierarchy-modal.spec.ts`:
- "DRAG-7.9, DRAG-7.28: a drag in the modal starts at the Descendants layer, and between R1 and R1a the one state is R1's first child": Descendants context, no pop; projection 4:4 at every offset; parent R1, before R1a; attached, null.
- "DRAG-7.9: in the gap R2 sits in, one tab right of its own depth, it is R1's last child, after R1a": Given read (R, attached, null); parent R1, after R1a; attached, null.
- "DRAG-7.9, DRAG-7.19: set back down in its own gap and depth, an item writes nothing, …": no write; attached and null before and after.
- "DRAG-7.9, DRAG-7.12: a tab state past the depth cap is reachable in the modal and writes nothing, …": the projection reads invalid; no write; X attached, null.
- The changed clause, "holding no workphase", is asserted for every placement.
- Automation line unchanged.

**DRAG-7.31 (P1): Automated.**
- Test: `tests/ui/drag-7-hierarchy-modal.spec.ts` "DRAG-7.31: a hidden Stub returned to its pickup slot after reopening the modal writes nothing, and the modal stays open showing it there".
- Given read: R, attached, null. It comes back in as P's last child (7:0), a hold reopens the modal, and the ghost returns to its original gap (5:3).
- No write; afterwards R, flag 1, position p, null; the modal is open with R2 between R1a and T, at its level.
- Automation line unchanged.

### Coverage report's cases (see Coverage Report Findings)

**DRAG-7.10 (P1): Open.**
- No running test asserts "From an expanded sub-row, reaching … a sibling sub-row requires another pop out of K". It is only in the skipped `tests/ui/drag-7-hierarchy-modal.spec.ts` "DRAG-7.10: in an expanded sub-row, the sibling sub-row beside it is not reached by the one pop: …". No running DRAG-7.10 test in `popSession.test.ts` carries it either.
- The hold-opened, Free, column variant of the leave test is also skipped.
- Automation line: `—`.

**DRAG-7.29 (P2): Open.**
- No running test asserts "from the gap between R and the overflow row, R's first child". It is only in the skipped `tests/ui/drag-7-overflow-row.spec.ts` "DRAG-7.29: the side highlight can name an overflow row, and a release still places by gap and depth".
- The running "DRAG-7.29: from the gap below the overflow row, …" proves the other gap.
- Automation line: `—`.

**DRAG-8.1 (P1): Open.**
- No counted running test. Its only surface test, `tests/ui/drag-8-carried-branch.spec.ts` "DRAG-8.1: keeps the attached branch absent through every layer switch and restores the list preference", is skipped.
- Its running internal carriers aren't on its line, and none is in an approved category: `HierarchyModal.test.tsx`, `KanbanCard.test.tsx`, `descendantsSection.test.ts`, `useBoardDnd.test.ts`.
- The whole Then is unproved.
- Automation line: `—`.

### Other DRAG cases the range's diffs touch: status as the range left it

**Settled cases, still Automated.**
- Which diffs:
  - an expected placement gained `status: 'active'`;
  - an Attached item's expected workphase became `null` in a test whose Then names no workphase;
  - setup moved to `seedUnknownWorkphaseItem` or `seedDoneItem`, and Done to Shipped;
  - viewports were widened;
  - a retitle replaced a retired ID with its replacement.
- None drops a clause. Pass 4c's per-test record agrees, and my reading of the `dragRequest.test.ts`, `drag-column-bands.spec.ts`, `drag-contexts.spec.ts` and drag-7 hunks agrees.
- Cases: DRAG-1.1, 1.4, 1.5, 1.9, 1.13, 1.14, 1.16, 1.17, 1.20, 1.35, 2.1, 2.2, 2.3, 2.7, 2.10, 2.16, 3.1, 3.2, 3.3, 3.11, 3.12, 3.15, 3.21, 4.5, 4.8, 4.11, 4.12, 4.18, 4.19, 4.20, 4.21, 4.22, 4.30, 4.32, 4.33, 5.5, 5.13, 5.16, 6.1, 6.6, 6.10, 6.11, 6.12, 6.13, 6.18, 6.20, 6.25, 6.26, 7.6, 7.12, 7.16, 7.19, 7.28. The viewport-only specs' cases stand as well.
- Catalog edits to DRAG-1.x, 3.3, 3.15, 3.21, 4.5, 4.11, 5.10, 5.13, 5.16, 6.6, 6.10, 6.11, 7.6 and the DRAG-7 preamble only repoint links to replacing cases. The Thens' meaning is unchanged.

**Open before the range, still Open.**
- DRAG-1.23, 1.24 and 3.7: their internal tests gained `status: 'active'` or a replacing ID.
- DRAG-6.15 and 6.16: `drag-forced-stop.spec.ts` changed its aim and `SERVER_COLUMNS`.
- DRAG-6.23, 6.24 and 2.8: their only surface tests are skipped.
- None of these Thens changed, and no diff adds an assertion toward an open clause. I didn't re-derive their open clauses: they belong to their routing stories, not to this Scope.
- DRAG-5.10's B17 stamp gained a Given and a status. Its open clauses are only in the skipped "DRAG-5.10: B21 both copies switch through Q and back to P before {cancel, nowhere} restores the original Stub":
  - the copies switching to Stub rows in Q, and back in P;
  - the restore on a cancel, or on a release that writes nothing.

**Retired in the range:** DRAG-3.5, 3.9, 3.10, 3.17, 3.18, 3.20, 3.23, 3.24, 4.1, 4.3, 4.13, 4.15, 4.34, 5.1–5.4, 5.9, 5.14 and 5.15. No test carries any of them (`check:docs` 0 hits).

## Coverage Report Findings

- **Lost coverage:** none in this folder.
- **Manual cases a running test carries:** none in this folder.
- **Stale Automation line, DRAG-8.1** (`tests/ui/drag-8-carried-branch.spec.ts`: only skipped tests carry it). Write: Automation line to `—`.
- **Two statuses, DRAG-7.10** (table Open, case line Automated). Write: case line to `Open`, Automation line to `—`. Evidence: the clause in the Coverage Mapping.
- **Two statuses, DRAG-7.29.** Write: case line to `Open`, Automation line to `—`, on the same kind of evidence.
- **Two statuses, DRAG-8.1.** Write: case line to `Open`, alongside the stale-line write.
- **Where these three are held:** `docs/planning/tech-debt-stories/hardening/drag-automation-hardening.md`, which already hands their statuses to the Reconciler (its line 462). So each Open case has a home outside this story's Scope.
- **Who writes them:** the Reconciler set the Automated lines, so it writes these. If it didn't set one of them, that one goes to the Test Planner.

## Stamps to Add

- **DRAG-3.28** on `client/src/components/workflow/placement.test.ts` "DRAG-3.27: the Backlog list never anchors either: it keeps the item's position, or appends one with none".
  - It is DRAG-3.28's locked release, aimed at a Backlog card, and it sends no anchor. That is the Backlog half's "anywhere".
  - It is in the second approved category, so it needs no approval.
  - Its DRAG-3.27 ID claims a When it doesn't reach. That can stay or go (Test Quality Concerns).

## Review Log Answers

- **Pass 2, partials on DRAG-3.27–3.34, 5.19 and 5.24:** resolved by later passes and this review. DRAG-3.34 is still a gap, a new one: D's completedAt Given (Gaps).
- **Pass 2, held-off cases:** resolved.
  - DRAG-3.35's and DRAG-6.32's internal tests are approved (2026-11-30) and proved.
  - DRAG-5.19's lock clause is proved by `placement.test.ts` "DRAG-5.19: …".
- **Pass 2, cost verdict on `drag-stub-column-drops.spec.ts`:** Keep stands. The tests are unchanged since. The optional timing change (`popDelayMs: 650`) wasn't taken and is still open as an option.
- **Pass 3, DRAG-5.24 in place:** resolved in pass 4a. B17's Given reads the Stub's own status as Backlog.
- **Pass 4a, drop DRAG-5.24 from the internal titles:** done (Living-docs handoff).
- **Pass 4a, "Not in this brief" (B16, B25, B24):** judged in passes 4c and 6. Resolved.
- **Pass 4c:**
  - DRAG-3.31 and DRAG-3.32 partial: resolved by the surface closes (pass 6).
  - DRAG-5.22's Given: resolved (pass 5).
  - DRAG-6.11's test gap: resolved (pass 5).
  - The `dragStructure.test.ts` stamp: dropped. The Living-docs handoff records it, and the report finds no lost coverage.
  - The DRAG-3.24 stamp on "DRAG-3.12: …": dropped.
  - The superseded old cases: deleted.
  - B03/B19 to DRAG-5.20, and B01/B02/B09 to DRAG-4.36: stamped, and pass 6 proves them.
  - The `StatusColumn.test.tsx` mapping: not approved, since Nathan chose the surface. The stamps are still on the tests (Test Quality Concerns).
- **Pass 4c, case gaps DRAG-7.9 and DRAG-7.31:** resolved. The Test Planner rewrote both Thens, and both are proved here. DRAG-5.13 was ruled to stay as written and stays Automated.
- **Pass 6, DRAG-5.19 partial (B18 skipped):** resolved, and proved whole.
  - The plan's Results line, "DRAG-5.19 … stays Open", is the QA Engineer's word, not evidence.
  - The verdict rests on `drag-stub-column-drops.spec.ts` plus the approved `placement.test.ts` lock test, as pass 4a found.
- **Pass 6, DRAG-4.40's minor Given note:** stays as Nathan ruled, Won't do. The case is Automated.
- **Pass 6, the internal carriers in `dragRequest.test.ts` and `placement.test.ts`:** stay, as ruled. I didn't put them on Automation lines where the surface proves the case whole.
- **Pass 6, "Not reached":**
  - `popSession.test.ts` "DRAG-5.17, DRAG-5.13: leaving the Card's box for popDelayMs is one pop, to the column the Card sits in": a retitle (DRAG-5.1 to DRAG-5.17), in the first approved category. It proves the one pop and is consistent. Not needed on the line.
  - `descendantsProjection.test.ts` "DRAG-1.5, DRAG-4.40: $axis pointer movement selects the new gap and depth without an entry hold": a retitle (DRAG-4.34 to DRAG-4.40). It is in no approved category for DRAG-4.40 and isn't counted.
- **Pass 6, cost verdicts (Keep):** stand.
- **Passes 7–9, for this folder:** the DRAG-3.31 title and the BoardColumn ID drops are confirmed. No later change.
- **Code Reviewer's C1 (DRAG-5.24):** ruled. No change.
- **Triage, coverage-report note** (the dropped DRAG-3.26 and DRAG-3.27 IDs): the report shows no lost coverage or stale line for them. Resolved.

## Proposed Internal Mappings

None needs approval. The DRAG-3.28 stamp above is in an approved category.

## Proposed Manual

None.

## Proposed Reopenings

None. DRAG-7.10, 7.29 and 8.1 go to Open on the coverage report's evidence, not by reopening.

## Gaps

1. **DRAG-3.34 (P1): test gap, the Given.** For the QA Engineer.
   - Where: `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.34: a Card from the Done list, dropped in the middle of a {workphase column, merged column, expanded column}, ends Active there".
   - D's `completedAt` is never read before the drop.
   - Fix, one line, for the Done origin: `expect(before.completedAt).not.toBeNull()`.
2. **DRAG-7.10, DRAG-7.29 and DRAG-8.1:** Open, because their clauses rest on skipped tests. They are held in Drag Automation Hardening, not this story.

## Duplication

Reported, not judged:
- **DRAG-3.26:** 4 drag-band-contracts tests, 1 drag-column-bands test, and placement.test.ts.
- **DRAG-3.30:** 3 drag-band-contracts tests, 1 drag-backlog-list test, and 2 drag-column-bands tests.
- **DRAG-3.33:** 6 drag-band-contracts tests, 3 drag-backlog-list tests, 1 drag-column-bands test, the route test, and dragRequest.test.ts.
- **DRAG-5.24:** B17 and 8 drag-stub-column-drops tests.
- **DRAG-5.17:** B17, popSession.test.ts, dragRequest.test.ts and placement.test.ts.
- **DRAG-4.40:** B13, descendantsProjection.test.ts and dragRequest.test.ts.
- **Surface plus second-category internal carriers:** DRAG-3.27, 3.28, 3.29 and 3.34 (itemListOps, placement, dragRequest).
- **DRAG-3.31:** surface tests plus StatusColumn.test.tsx.

## Test Quality Concerns

All lean to defer: to Drag Automation Hardening, or to a title-only handoff.
1. **`client/src/components/StatusColumn.test.tsx`, the two DRAG-3.31 tests, are component renders in no approved category.** Nathan dropped the same IDs from `BoardColumn.test.tsx`. Lean: drop the ID, as a handoff line. They aren't counted.
2. **`dragRequest.test.ts` "DRAG-5.19: append names no place among others, so a detach into a populated list sends no anchor, …"** feeds a placement that names no status, so its expected detach request lacks the `status: 'active'` that wiki board-drag-interaction §8 and DRAG-5.19 require. It isn't counted. Lean: add the status to the placement and the expected request, or drop the ID.
3. **`itemListOps.test.ts` "DRAG-3.27: lists the Backlog in the workflow's order, by position"** asserts only DRAG-3.27's Given. **`placement.test.ts` "DRAG-3.27: the Backlog list never anchors either: …"** is DRAG-3.28's When, hence the stamp above. Lean: leave the DRAG-3.27 IDs; the surface proves DRAG-3.27.
4. **`dragRequest.test.ts` "DRAG-5.18: …"** gives the Stub `workphaseId: 'w1'`, which an Attached item can't hold (wiki item-attachment §2a). It doesn't affect the request it checks.
5. **`tests/ui/drag-7-hierarchy-modal.spec.ts:935`**, the skipped DRAG-7.10 sibling-sub-row test, has no `// Skipped:` comment (`.claude/guides/deferral.md`). It predates the range. For Drag Automation Hardening.

## Uncatalogued Tests

**Gate-only:**
- `client/src/components/workflow/dragStructure.test.ts` "the Backlog and Done lists register as regions of no column, naming a status and no workphase"
- the untagged region-key tests in `dragRegions.test.ts`
- `itemListOps.test.ts` "reads a placement's status as the rendered one, and the item's own without one"
- the two untagged `BoardColumn.test.tsx` tests (component renders)

**Not a candidate case:** `dragRequest.test.ts` "writes nothing for a set-down whose request has nothing to say". A Backlog item with no position, set back down in its list, sends nothing. That is a variant of DRAG-3.29 the case doesn't name, under the same rule (wiki board-drag-interaction §2, rule 6). It is in an approved category, so a DRAG-3.29 stamp is optional and not needed.

## Candidate New Cases

None. An item from Unsorted, or a Backlog Card, dropped on the Done or Backlog column (wiki board-drag-interaction §5) is an origin variant of DRAG-3.26 and DRAG-3.27, not a separate rule. Zooming into a Card in either list is still an Open question in the wiki.

## Totals

All 190 DRAG cases, with this review's statuses applied: 23 Scope cases to Automated, and DRAG-7.10, 7.29 and 8.1 to Open.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|--:|--:|--:|--:|--:|--:|
| P0 | 50 | 9 | 0 | 0 | 0 | 59 |
| P1 | 85 | 16 | 5 | 0 | 0 | 106 |
| P2 | 19 | 2 | 4 | 0 | 0 | 25 |
| Total | 154 | 27 | 9 | 0 | 0 | 190 |

**Scope's 24 cases:** 23 Automated, and DRAG-3.34 Open (test gap).


---

# Follow-up: the confirming passes and the Code Reviewer on the gap tests

The coverage review's gaps went back to the QA Engineer for tests (2026-12-02). Each part's Test Reviewer then ran one confirming pass over only those changes, and a Code Reviewer reviewed the new test code. Each report below is word for word. The trees: `2d005c365091a44439b662e4edfbdd8315ac13b3` (the first confirming passes), `f96bfe938da301c3b5c7df8b681403243809ca56` (Part C's second) and `cf8de2810e416979dd398014ac5dec4dbc99bcd1` (the last: Parts A and C's final passes, and the tree `npm run check` and `npm run test:e2e` ran on).

## Part A, confirming pass

# Confirming pass, Part A

All eight Part A gaps from the coverage review are confirmed closed, and nothing regressed. Every Part A case in Scope is now `Automated` or still `Planned`.

- **Tree judged:** `2d005c365091a44439b662e4edfbdd8315ac13b3`.
- **The coverage review judged:** `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`.
- **What I read:** `gaps-changes.patch` and the working-tree files. Paths are from the repo root.
- **The brief is in form.** It names each change and gives no reasons.

## Gaps from the coverage review

1. **STAT-1.4: confirmed.** `server/tests/routes/workphases.test.ts` "a done setting" > "STAT-1.4: is ignored by a create and an edit, which re-file no item and refuse no column" now asserts every clause:
   - The create with `isTerminal: true` answers 201, with no Done setting in the answer.
   - A later `GET /api/workflows/:id` lists the workphase, and no workphase in it has `isTerminal`. The edit answers carry none either.
   - A Free item is moved into the workphase. Its Given is read first: Free and Active in `Next`. The move answers 200, Active in the workphase, `completedAt` null. The board read through the app (`fixtures.ts::columnOn`) holds exactly that item in the column's sub-row for the workphase.
   - Edits holding `true`, `false`, `7`, `null` and `['x']` each answer 200, with no Done setting and the name unchanged.
   - Each item's whole read is unchanged after the edits (`status`, `completedAt` and `position` included). The read before the edits has all three Active in the workphase with `completedAt` null.
2. **BCU-1.12: confirmed.** `server/tests/routes/boards.test.ts` "BCU-1.6, BCU-1.12: a project that comes to use another workflow takes its items to that workflow's boards":
   - The Given is read: X is Free and Active in w1, B is Free Backlog and D is Free Done.
   - Before the move, WF1's board holds exactly X, B and D, with B in `backlog` and D in `done`.
   - After the move, WF1's board holds none of them. WF2's board has `backlog` [B] and `done` [D], and X is in `invalidItems`, still holding w1.
3. **TREE-10.16: confirmed.** `server/tests/routes/items.test.ts` "TREE-10.16: an item's read returns the workflow its project uses as effectiveWorkflowId, and no workflowId":
   - The Given is read: Q sits under P with no workflow of its own, and s is a Stub in Q.
   - i, j and s read WF's id, k reads WF2's, and m and n read `null`. None of the answers carries `workflowId`.
   - Four more items in Q (Backlog with no workphase, Active with none, Active in a workphase, and Done) each read WF's id.
4. **The Givens that weren't read: confirmed, all four.**
   - **STAT-3.5:** `tests/api/itemStatusWrites.spec.ts` "STAT-3.5: …" reads S as attached to X and Y as Done before the edits.
   - **STAT-6.2:** `tests/api/itemStatusActive.spec.ts` "STAT-6.2: …" reads each Backlog item and each Done item as Free and in its status, for PE, P0 and no project, before the writes.
   - **STAT-8.1:** `tests/api/itemStatusCompletion.spec.ts` "STAT-8.1: …" reads X as Active, Z as Backlog and W as Active, each with `completedAt` null, before the writes.
   - **BCU-8.3:** `tests/ui/board-status-lists.spec.ts` "BCU-8.3: …" reads the Stub as Backlog and attached to the Card before the board is drawn.
5. **The BCU-5.14 stamp: confirmed.** `tests/ui/unsorted-unknown-status.spec.ts` "BCU-5.14: a rename shows on its Card at once" changed only its title. Its body still goes through `openLost`, which the coverage review found proves the case.

## Regressions

None.
- **BCU-1.6:** still proved. The same test still asserts X leaving WF1's board and arriving on WF2's holding w1, and "holds none" is stricter than the old check.
- **The other changed files** carry no case of these gaps and none of my cases' tests: `placement.test.ts`, `items.attached.test.ts`, `items.crossProject.test.ts`, the new TC tests in `items.status.test.ts`, `items.workphase.test.ts`, `attachedChildren.spec.ts` and `drag-backlog-list.spec.ts`. Their cases are another part's, so this pass doesn't judge them.

## The writes this pass settles, for the Reconciler

- **To `Automated`:** STAT-1.4, STAT-3.5, STAT-6.2, STAT-8.1, BCU-1.12, BCU-8.3, TREE-10.16 and BCU-5.14.
- **Automation lines for the newly carried cases:**
  - STAT-1.4: `server/tests/routes/workphases.test.ts`
  - BCU-1.12: `server/tests/routes/boards.test.ts`
  - TREE-10.16: `server/tests/routes/items.test.ts`
  - BCU-5.14: `tests/ui/unsorted-unknown-status.spec.ts`
- **Every other case:** its Automation line is as the coverage review gave it.

**Part A's totals with this pass applied:**

| Status | P0 | P1 | P2 | Total |
|---|--:|--:|--:|--:|
| Automated | 46 | 115 | 47 | 208 |
| Open | 2 | 0 | 0 | 2 |
| Manual | 0 | 1 | 0 | 1 |
| Planned | 0 | 3 | 0 | 3 |
| **Total** | **48** | **119** | **47** | **214** |

- **Open:** TREE-1.14 and TREE-9.4. Both are outside this Scope, and the range didn't touch them.
- **Manual:** TREE-2.8.
- **Planned:** STAT-2.2, STAT-10.1 and STAT-10.3.


## Part A, second confirming pass

Both changes are confirmed, and neither is a regression: each test only reads more of its Given, and every clause found proved last pass is still asserted. Nothing changes the statuses, Automation lines or totals from my last pass.

- **Tree judged:** `cf8de2810e416979dd398014ac5dec4dbc99bcd1`. My last pass judged `2d005c365091a44439b662e4edfbdd8315ac13b3`.
- **No patch came with this brief,** so I read the two tests in the working tree.
- **The brief is in form.** It names the changes and gives no reasons.

## The two changes

1. **BCU-1.6 and BCU-1.12: confirmed.** `server/tests/routes/boards.test.ts` "BCU-1.6, BCU-1.12: a project that comes to use another workflow takes its items to that workflow's boards":
   - **The Given now reads:** X, B and D in P1; X Free and Active in w1; B Free Backlog; D Free Done.
   - **Before the move:** WF2's board holds no item at all. The old check was only that it didn't hold X, so this is stricter.
   - **Unchanged since my last pass:** before the move, WF1's board holds exactly X, B and D, with B in `backlog` and D in `done`. After it, WF1's board holds none of them. WF2's board has `backlog` [B] and `done` [D], and X is in `invalidItems`, still holding w1.
2. **STAT-8.1: confirmed.** `tests/api/itemStatusCompletion.spec.ts` "STAT-8.1: a write that makes an item Done sets its completedAt":
   - **The Given now reads:** X Active in Doing, Z Backlog with no workphase, and W Active in Todo, each with `completedAt` null.
   - **Unchanged since my last pass:** the create, X's edit, Z's move and W's status-only move each answer as before, and each `completedAt` falls inside its write's window, widened by `CLOCK_SKEW_MS` as before.

## Regressions

None.


## Part B, confirming pass

# Confirming pass, Part B (`docs/test-plans/item-attachment/`)

Both gaps from my coverage review are closed, and nothing regressed. ATT-5.18 and ATT-9.22 can each go to `Automated` on this verdict.

- **Tree judged:** `2d005c365091a44439b662e4edfbdd8315ac13b3`. My coverage review judged `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`.
- **What I read:** `gaps-changes.patch` and the working-tree files. Route tests are in `server/tests/routes/` under the repo root `c:\Users\natha\Dev\KanbanApp`.
- **Brief:** in form. It describes each change and gives no reasons.
- **The rest of the patch** touches no test that carries an ATT ID. That's the BCU, TC, STAT, TREE and DRAG changes in `boards.test.ts`, `items.status.test.ts`, `items.test.ts`, `workphases.test.ts`, the TC-2.43 retitle in `items.attached.test.ts`, `tests/api/attachedChildren.spec.ts` (TC-6.20) and the specs and client tests. Those are outside Part B, so I didn't judge them.

## 1. ATT-5.18, the Attached variant: confirmed

The test is `items.crossProject.test.ts` "ATT-5.18: the moving item's detached descendants arrive as the item does, whether it ends Free or Attached". It runs the whole subtree twice, once with `{parentId: B, isAttached: false}` and once with `{parentId: B, isAttached: true}`. Each run builds its own fresh W, V and N, and reads the Given before the move.

The Attached run asserts the variant's clause, "*when* `X` is attached to `B` instead, … every bullet above holds":
- **X is attached to B and in V:** X's row reads `parentId` B, `isAttached` 1, `active`, no workphase, and V's project.
- **C1 and G1** are still Active with no workphase, and the board's `invalidItems` lists both.
- **C2 and G2:**
  - both are still Backlog;
  - each sits past Q's 6.0, at distinct positions, so neither keeps 2.0 or 3.0;
  - B and Q keep 5.0 and 6.0.
- **C3** is still Done, with `completedAt` t, no workphase, no position, and `none` by GET.
- **S** is still attached to X, Backlog, at position s, with no workphase, and reads `attached-siblings` by GET.
- **Activity:**
  - C1 and G1 each gain exactly one entry, `Moved from "Todo" to no workphase`;
  - C2, G2, C3 and S gain no workphase or status entry.

Two assertions differ in the Attached run, and both agree with the case and the wiki:
- **X isn't in the order check there.** An Attached X takes a place among B's attached children, and the case states no order among the placed items.
- **The run asserts X absent from `invalidItems`.** The case's bullets are about the descendants, and wiki item-attachment §2a says an Attached item is never in `unsorted.invalidItems`.

ATT-5.18 is proved whole. Its Automation line is `server/tests/routes/items.crossProject.test.ts`.

## 2. ATT-9.22, a create with no project naming `workphaseId: null`: confirmed

The test is `items.workphase.test.ts` "ATT-9.22: a write that names a workphase for an item with no project, or whose project uses no workflow, is refused, and one that names none is accepted".
- It now sends `POST /api/items` with `{title, workphaseId: null}` and no project, and expects 201 with `projectId` null and `workphaseId` null.
- That is the clause I found missing: "each of those writes names `workphaseId: null` … is accepted", for the create with no project.
- Every other assertion in the test is unchanged.

ATT-9.22 is proved whole. Its Automation line is `server/tests/routes/items.workphase.test.ts`.

## Regressions

None.
- **The ATT-5.18 Free run** keeps every assertion it made at my coverage review: X, C2 and G2 past 6.0 and distinct, and `invalidItems` holding X, C1 and G1. It also now reads X's own row.
- **ATT-9.22** only gained the one create.


## Part C, confirming pass

Part C (item-positioning) confirming pass: three of your fixes close their gaps fully, and two leave a one-line gap each. TC-6.18 and TC-2.46 are still a gap: each new test can't fail for a write that honours the case's anchor in the wrong place. No regressions.

Tree judged `2d005c365091a44439b662e4edfbdd8315ac13b3`; my last pass (the coverage review) judged `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`. I read `C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\gaps-changes.patch` and the working-tree files. Paths below are relative to the repo root, `c:\Users\natha\Dev\KanbanApp`. The brief is in form: it names each change and gives no reasons.

## Verdicts

1. **TC-6.20: confirmed.** Test: `tests/api/attachedChildren.spec.ts` "TC-6.20: an Attached child keeps its position whatever its own status".
   - The child is now pinned at 0.37. That is neither the 2.0 it was created at, nor the 2.0 a re-placement at the end of its siblings would give, nor the bootstrap's 1.0.
   - The Given reads the pin back through the app: position 0.37 and `attached-siblings`.
   - After `done`, then `backlog`, then `active`, each write answers its status, position 0.37 and `attached-siblings`, and a GET reads 0.37. "Still p" can now fail.
   - The case is proved. Automation: `tests/api/attachedChildren.spec.ts`.

2. **The five new tests in `server/tests/routes/items.status.test.ts`, describe "order and placement across statuses".**
   - **TC-7.24: confirmed.** Test: "TC-7.24: a status-only move to Backlog keeps the item's position, and gives one with none the append fallback".
     - The Given is read: X is Free and Active in Todo at 2.37, D is Free and Done with no position, and the true last item is at 6.0.
     - `status: backlog` alone for X answers Backlog, no workphase, exactly 2.37. The append fallback would give 7.
     - `status: backlog` alone for D answers Backlog at 7.
     - The case is proved. Automation: `server/tests/routes/items.status.test.ts`.
   - **TC-6.19: confirmed.** Test: "TC-6.19: a Free item that enters Done drops its position, and no other position changes or is disclosed".
     - X is read Free and Active at 1150. With n = 3 the next append already crosses `max(1000, 103)`, so X's read alone establishes the Given.
     - The Done write answers Done with a null position and `none`, and carries no `reindexed`.
     - A's and B's rows equal their rows before.
     - The case is proved. Automation: `server/tests/routes/items.status.test.ts`.
   - **TC-2.45: confirmed.** Test: "TC-2.45: a workflow that loses its last workphase, or gains its first, leaves its Free items' positions alone".
     - The Given is read: A and C are Active in Todo, B is Backlog, all Free, at 1.0, 3.0 and 2.0, each `workflow`.
     - After Todo is deleted, all three read the same positions and `workflow`.
     - An item placed after A lands at 1.5.
     - After a workphase is created, the same three still hold.
     - The case is proved. Automation: `server/tests/routes/items.status.test.ts`.
   - **TC-6.18: still a gap, in the anchor clause only.** Test: "TC-6.18: a write that moves a Free item between Backlog and Active keeps its position, or places it where it names".
     - **Proved.** The Given is read: Backlog, no workphase, at 2.37, where the append fallback gives 6. Then:
       - `active` alone: Active in Todo, the first workphase, at 2.37;
       - `backlog` alone: at 2.37 with no workphase;
       - In Progress alone: Active there at 2.37.
     - **The gap: "names an anchor and a side as well → placed there".** The write anchors after Last, the scope's true last item, and expects a position above 5.0.
       - Honoured, that anchor gives 6. A write that ignored the anchor and took the append fallback also gives 6, so the test can't tell the two apart.
       - That is the fallback wiki positioning §2 rules out: "A write that names a neighbor means that neighbor".
       - Only a write that kept 2.37 fails it.
     - **Fix:** name an anchor the append fallback can't stand in for. For example, `side: 'before'` Last, expecting a position below 5.0 and not 2.37; or add an item and anchor between two, as the second TC-6.17 test does.
   - **TC-2.46: still a gap, in one clause.** Test: "TC-2.46: projects that use one workflow share one order, and a project that owns another has its own".
     - **Proved:**
       - The Given is read for A, B, C and E: project, status and workphase, with C holding W2's workphase. C reads `workflow`.
       - A anchored on E is refused, with A's row unchanged.
       - The reindex in W's scope discloses A, B and C and not E. A, B and C read 1, 2 and 3, in their combined order, and E keeps 9.5.
       - An Attached child of B can't name the Free A as its anchor; it gets a 400 with its row unchanged.
     - **The gap: "A is placed beside B".** It is asserted only as a position greater than B's.
       - B (2) has a true successor, C (3), so beside B is between 2 and 3: 2.5.
       - A write that accepted the anchor but appended A past C, at 4, would pass.
     - **Fix:** also expect a position below C's 3.0, or exactly 2.5.

3. **TC-6.15 stamp: confirmed.** `server/tests/routes/items.attached.test.ts` is now titled "TC-2.43, TC-6.15: a parent's workphase and status changes leave an attached child's position and row alone".
   - Only the title changed, and the body still proves TC-6.15 whole: the child sits at 0.37, and after P's done write its row equals its row before, so its position is 0.37 and its completedAt null.
   - Automation is unchanged: `server/tests/routes/items.attached.test.ts`.

## Regressions

None in Part C. Every other change in the patch is outside the TC- cases, and no other test that carries a TC- ID changed.


## Part C, second confirming pass

Both gaps I left open in Part C are now confirmed closed, and nothing regressed.

I judged tree `f96bfe938da301c3b5c7df8b681403243809ca56`; my last pass judged `2d005c365091a44439b662e4edfbdd8315ac13b3`. I read the two tests as they stand in the working tree, in `c:\Users\natha\Dev\KanbanApp\server\tests\routes\items.status.test.ts`. The brief is in form: it names each change and gives no reasons.

1. **TC-6.18: confirmed.** The test is "TC-6.18: a write that moves a Free item between Backlog and Active keeps its position, or places it where it names". The open clause was "names an anchor and a side as well → placed there".
   - Mid sits at 3.0 and Last at 5.0. The write names `active` with an anchor after Mid, and expects exactly 4.0.
   - 4.0 is the coarsest fit between Mid and its true successor, Last.
   - A write that kept the position would give 2.37, and one that ignored the anchor and took the append fallback would give 6. Either now fails the test.
   - Mid changes nothing the earlier clauses read. The Given is still Backlog with no workphase at 2.37, where the append fallback would give 6. `active` alone, `backlog` alone and In Progress alone each still expect exactly 2.37.
   - The case is proved. Automation: `server/tests/routes/items.status.test.ts`.

2. **TC-2.46: confirmed.** The test is "TC-2.46: projects that use one workflow share one order, and a project that owns another has its own". The open clause was "A is placed beside B".
   - A's position after the move must now be above B's (2) and below C's (3), as read from C's row. Beside B means between B and its true successor C, so this pins it.
   - An anchor honored as an append past C, at 4, now fails the test.
   - The rest of the test is unchanged: the refusal of E as an anchor, the reindex of A, B and C without E, C's `workflow` scope, and the Attached child's refusal.
   - The case is proved. Automation: `server/tests/routes/items.status.test.ts`.

**Regressions:** none.


## Part C, third confirming pass

All three Part C changes are confirmed, with no regressions: each only adds a read before the write or tightens an expected status. TC-6.19, TC-2.45 and TC-2.46 remain proved.

I judged tree `cf8de2810e416979dd398014ac5dec4dbc99bcd1`; my last pass judged `f96bfe938da301c3b5c7df8b681403243809ca56`. I read the three tests as they stand in `c:\Users\natha\Dev\KanbanApp\server\tests\routes\items.status.test.ts`. The brief is in form: it names each change and gives no reasons.

1. **TC-6.19: confirmed.** The test is "TC-6.19: a Free item that enters Done drops its position, and no other position changes or is disclosed".
   - **The change:** the Given now reads A, B and X back from their rows, each Active and not attached, at 1100, 1200 and 1150. That shows the scope's next append would cross the magnitude threshold before the write.
   - **Every earlier clause still holds:** the Done write answers Done with a null position and `none`, it carries no `reindexed`, and A's and B's rows equal their rows before.
   - The case is still proved. Automation: `server/tests/routes/items.status.test.ts`.

2. **TC-2.46: confirmed.** The test is "TC-2.46: projects that use one workflow share one order, and a project that owns another has its own".
   - **The change:** the Given now also reads each item's `effectiveWorkflowId` through the API. A, B and C read W; E reads W2. That shows Q inherits W, R owns W2, and C's stored W2 workphase doesn't change the workflow it belongs to.
   - **Every earlier clause still holds:**
     - A, anchored on B, lands above B and below C;
     - E is refused as A's anchor, and A is unchanged;
     - the reindex discloses A, B and C and not E, A, B and C read 1, 2 and 3, and E keeps 9.5;
     - C reads `workflow`;
     - the Attached child's anchor on A is refused, and the child is unchanged.
   - The case is still proved. Automation: `server/tests/routes/items.status.test.ts`.

3. **TC-2.45: confirmed.** The test is "TC-2.45: a workflow that loses its last workphase, or gains its first, leaves its Free items' positions alone".
   - **The change:** the delete of Todo now expects exactly 204, where it took any status below 300. That is stricter, and no other expected value changed.
   - **Every earlier clause still holds:**
     - the Given is read;
     - A, B and C keep 1.0, 2.0 and 3.0 with `workflow` before the delete, after it, and after a workphase is created;
     - an item placed after A lands at 1.5.
   - The case is still proved. Automation: `server/tests/routes/items.status.test.ts`.

**Regressions:** none.


## Part D, confirming pass

Both changes are confirmed, and neither causes a regression. DRAG-3.34 is now proved whole, so Part D's 24 Scope cases are all Automated.

This is the confirming pass for Part D (board-drag-interaction, DRAG-). It judged tree `2d005c365091a44439b662e4edfbdd8315ac13b3`; my coverage review judged `cbb942cc98ad611dd7bb32ed4ec348f346c4baf6`. The brief was in form: it named each change and argued no verdict. I read `gaps-changes.patch` and the working-tree files.

**1. DRAG-3.34: confirmed.**
- Gap from the review: the Given "Free Done Card D with completedAt set" was never read before the drag. That meant "its completedAt is null" couldn't tell a drop that clears the stamp from a D that never had one.
- Change: `tests/ui/drag-backlog-list.spec.ts` "DRAG-3.34: a Card from the {Backlog, Done} list, dropped in the middle of a {workphase, merged, expanded} column, ends Active there" now asserts, for the Done origin, that the Card's completedAt is a number. The check runs on the fetched row before the board opens and before the drag (line 232).
- Before and after: every other assertion is unchanged.
  - Given: the status, and position 1.5 or null.
  - When: the middle band.
  - D previews last (A, C, Card).
  - Saved: Active in the expected workphase, completedAt null.
  - B keeps 1.5, and D lands past C.
- The six tests now prove the whole Then. DRAG-3.34 (P1) is Automated, and its Automation line is `tests/ui/drag-backlog-list.spec.ts`.

**2. The DRAG-3.28 stamp: confirmed.**
- Change: `client/src/components/workflow/placement.test.ts`, line 88, now reads "DRAG-3.27, DRAG-3.28: the Backlog list never anchors either: it keeps the item's position, or appends one with none". Only the title changed.
- The body is unchanged. A release locked in the Backlog list, aimed at a Backlog card, gives `{status: 'backlog', slot: 'existing'}` with no anchor. That proves the Backlog half's "released anywhere in the column".
- With the stamp, DRAG-3.28 is proved whole, as the coverage review said. Its Automation line stands: `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/placement.test.ts`.

**Regressions:** none. Those two hunks are the only changes in the patch that touch a DRAG case or a DRAG test file. Every other file in it carries BCU, TC, ATT, STAT or TREE cases, which are other parts' to judge.

**Totals for the DRAG cases, with this pass applied** (DRAG-3.34 moves from Open to Automated):

| Priority | Automated | Open | Manual | Total |
|---|--:|--:|--:|--:|
| P0 | 50 | 9 | 0 | 59 |
| P1 | 86 | 15 | 5 | 106 |
| P2 | 19 | 2 | 4 | 25 |
| Total | 155 | 26 | 9 | 190 |

The coverage review's other writes for DRAG-7.10, DRAG-7.29 and DRAG-8.1 are unchanged.


## Code Reviewer, on the gap tests (tree 2d005c365091a44439b662e4edfbdd8315ac13b3)

Review of the test-only diff (tree 2d005c365091a44439b662e4edfbdd8315ac13b3, change since cbb942cc98ad611dd7bb32ed4ec348f346c4baf6). I found no Fix-level problems and no dropped checks. Nothing was run, so every "passes" below is by reading the server code, not by executing it. The brief carried no reasons.

**Checked and clean**
- Every case ID in a changed title exists in `docs/test-plans`: DRAG-3.27, DRAG-3.28, BCU-1.6, BCU-1.12, BCU-5.14, TC-2.43, TC-2.45, TC-2.46, TC-6.15, TC-6.18, TC-6.19, TC-7.24, TREE-10.16, STAT-1.4 and ATT-5.18. The ATT-5.18 plan title ("whether it ends Free or Attached") matches the new test title.
- Every helper a changed test imports is exported. In `server/tests/fixtures.ts`: `getRow`, `move`, `setItemPosition`, `setItemWorkphase`, `createWorkflow`, `createWorkphase`, `createColumn`, `columnOn`, `readBoard`, `createBoard`, `workflowWithPhases`, `setupWorkflow`, `boardsOf`, `itemIdsOn`, `templatedWorkflow`. In `tests/helpers/seed.ts`: `pinItemPosition`, `fetchItem`, `seedItem`, `seedDoneItem`, `moveItem`. The import lists in `workphases.test.ts`, `items.status.test.ts`, `items.test.ts`, `boards.test.ts` and `board-status-lists.spec.ts` carry what the new code uses.
- **No code-readability breaks:** nothing nests three conditionals deep. The ATT-5.18 loop has `for > if/else`, which is two levels.
- **No AGENTS.md breaks:** `tests/AGENTS.md` and `server/AGENTS.md` ask for helpers over hand-rolled setup, and the new tests use the fixtures and seed helpers. The route tests use `request(app)`, which is allowed.
- **The new assertions agree with the code I read:**
  - TC-6.19: `SOFT_MAX_POSITION` is 1000, so the 1100 to 1200 positions do cross the append threshold.
  - TC-2.46: `reindexPositionsInScope` renumbers every positioned row in the scope, which gives a, b, c = 1, 2, 3, and the mover becomes 4. R's item E is outside the scope.
  - TC-6.18 and TC-7.24: `resultingWorkphaseId` and `resolveCreate` give the workphases and the append fallback (7) the tests expect. A create naming `status: 'active', workphaseId: null` really stores no workphase, so TREE-10.16's "Active with no workphase" label is true.
  - ATT-5.18 Attached variant: `crossWorkflowError` returns early because N uses no workflow. X keeps `status: 'active'` with no workphase, so the new `toMatchObject` on X holds.
  - `GET /api/projects/:id` does return `workflows`, so TREE-10.16's Given holds.

**Bugs:** none found.

**Rule breaks:** none.

**Stale text**
1. **Nit** — `server/tests/routes/workphases.test.ts:129`, the STAT-1.4 title: "is ignored by a create and an edit, which re-file no item and refuse no column". The test now also reads the workflow back, moves a Free item into the workphase, and checks the board column. The title is not wrong, but it undersells the test. You could add "…and reads and moves leave it unseen", or leave it.
2. **Consider** — `tests/ui/unsorted-unknown-status.spec.ts:37`. The title is now "BCU-5.14: a rename shows on its Card at once". BCU-5.14 is "Unsorted heads its group of unplaceable items Unknown workphase". The test body is about a rename. The heading assertion sits in the `openLost` helper, which all three tests in the file run. The plan names this file as the case's automation, so the ID is defensible. But the title now says rename while the ID says heading, and putting it on only the first test is arbitrary. A dedicated heading test, or moving the ID to a `describe` title, would read more honestly.

**Unasserted Givens** (nits)
- `boards.test.ts:387`, BCU-1.6/1.12: the Given says "all in P1", but `projectId` is never asserted (only status, workphase and `isAttached`). Before the move the test also never checks that B and D are absent from `board2`. It only checks X.
- `items.status.test.ts:641`, TC-2.46: the Given has Q inheriting W and R owning W2, and neither is asserted. TREE-10.16 does assert Q's `workflows: []`. The positive anchor step implies the inheritance, but only indirectly.
- `items.status.test.ts:579`, TC-6.19: the Given says "X is Free and Active among them, with A and B at the positions above". Only X is asserted. A and B's status and `isAttached` are not, though their rows are captured as `others`.
- `tests/api/itemStatusCompletion.spec.ts:~45`: the Given says "X is Active in a workphase" and "W is Active in Todo". Only `status` and `completedAt` are asserted, not the workphase ids.

**Judgment calls**
- `items.status.test.ts:599`, TC-2.45: `expect(delete status).toBeLessThan(300)` is loose. `server/AGENTS.md` says a delete returns 204, so `toBe(204)` would pin it.
- `items.crossProject.test.ts:~162`, ATT-5.18: one loop covers both variants, with six `ends === …` conditionals and an if/else on the Unsorted list. It is correct and keeps the shared checks in one place. Two small tests over a shared setup helper would fail with clearer names, but that is a style choice.
- `items.test.ts:58`, TREE-10.16: it partly overlaps the existing `effectiveWorkflowId` tests just above and below it (the child-inherits test at line 55 and the null-workflow test at line 489). Those are not wrong, only partly redundant.
- `items.status.test.ts:525–641`: five item-positioning cases (TC-2.45, TC-2.46, TC-6.18, TC-6.19, TC-7.24) go into `items.status.test.ts`'s "order and placement across statuses". Item-positioning plans such as TC-6.17 point to `items.positioning.test.ts`. The describe fits, but the plan's "Automation test:" lines will have to name `items.status.test.ts`.
- `placement.test.ts:78` and `:88`: two tests now carry DRAG-3.28, one for Done and one for Backlog. This matches the plan, which has both halves, so there is nothing to change.

Tree reviewed: 2d005c365091a44439b662e4edfbdd8315ac13b3


(The Code Reviewer's report above was acted on as follows, by the QA Engineer, 2026-12-02. The reviewer was not spawned again.)
- **Fixed:** the four unasserted Givens (BCU-1.6/BCU-1.12's `projectId` and WF2's empty board; TC-2.46's inheriting and owning projects; TC-6.19's A and B; STAT-8.1's workphases), and TC-2.45's delete, now exactly 204. The Test Reviewer's passes above then confirmed them (Parts A and C, the last pass of each).
- **Left as written:** the STAT-1.4 title; the ATT-5.18 loop (one test over two variants); TREE-10.16's partial overlap with the two `effectiveWorkflowId` tests beside it; the five item-positioning cases in `items.status.test.ts`; the second DRAG-3.28 stamp.
- **For Nathan (Triage):** BCU-5.14's stamp sits on the first of the three tests in `tests/ui/unsorted-unknown-status.spec.ts` ("a rename shows on its Card at once"), while the heading the case asks for is asserted by `openLost`, which all three tests run.

## Writes

The Reconciler's follow-up writes, on the confirming passes above. Each of the 16 cases went from `Open` to `Automated`, in its own line and its suite's table, and its `**Automation test:**` line was set to the files named. No test changed after tree `cf8de2810e416979dd398014ac5dec4dbc99bcd1`. No `Manual` or internal mapping was proposed or approved.

| Case | Priority | Automation test | Verdict |
|---|--:|---|---|
| STAT-1.4 | P2 | `server/tests/routes/workphases.test.ts` | Part A, `2d005c36` |
| STAT-3.5 | P1 | `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusWrites.spec.ts` | Part A, `2d005c36` |
| STAT-6.2 | P1 | `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusActive.spec.ts` | Part A, `2d005c36` |
| STAT-8.1 | P0 | `server/tests/routes/items.positioning.test.ts`, `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusCompletion.spec.ts` | Part A, `2d005c36` and `cf8de281` |
| BCU-1.12 | P1 | `server/tests/routes/boards.test.ts` | Part A, `2d005c36` and `cf8de281` |
| BCU-8.3 | P0 | `tests/ui/board-status-lists.spec.ts` | Part A, `2d005c36` |
| TREE-10.16 | P0 | `server/tests/routes/items.test.ts` | Part A, `2d005c36` |
| ATT-5.18 | P1 | `server/tests/routes/items.crossProject.test.ts` | Part B, `2d005c36` |
| ATT-9.22 | P1 | `server/tests/routes/items.workphase.test.ts` | Part B, `2d005c36` |
| TC-6.20 | P1 | `tests/api/attachedChildren.spec.ts` | Part C, `2d005c36` |
| TC-6.18 | P0 | `server/tests/routes/items.status.test.ts` | Part C, second pass, `f96bfe93` |
| TC-7.24 | P0 | `server/tests/routes/items.status.test.ts` | Part C, `2d005c36` |
| TC-6.19 | P1 | `server/tests/routes/items.status.test.ts` | Part C, `2d005c36` and `cf8de281` |
| TC-2.45 | P1 | `server/tests/routes/items.status.test.ts` | Part C, `2d005c36` and `cf8de281` |
| TC-2.46 | P0 | `server/tests/routes/items.status.test.ts` | Part C, second pass `f96bfe93` and third `cf8de281` |
| DRAG-3.34 | P1 | `tests/ui/drag-backlog-list.spec.ts` | Part D, `2d005c36` |

Left as they were: every other case, including the cases the parts listed as `Open` for a deferral (ATT-7.9, ATT-9.16, TC-7.21, DRAG-7.10, DRAG-7.29, DRAG-8.1), the `Planned` cases and the `Manual` ones.

**Totals for the whole catalog after these writes** (the coverage report's pre-write totals, with the 16 moved from `Open` to `Automated`):

| Priority | Automated | Open | Manual | Planned | Total |
|---|--:|--:|--:|--:|--:|
| P0 | 171 | 12 | 0 | 0 | 183 |
| P1 | 270 | 18 | 6 | 4 | 298 |
| P2 | 89 | 3 | 4 | 1 | 97 |
| **Total** | **530** | **33** | **10** | **5** | **578** |


# Follow-up 2: the title round (2026-12-02)

Nathan's rulings on the coverage review's Triage item (STAT-4.8's Given, and the titles and fixtures that said more or less than their tests) were carried out in one QA Engineer pass, then a fresh Test Reviewer gave the changed tests one confirming pass and the Code Reviewer reviewed the diff. The reports follow, word for word. The Reconciler's write for this round is under Writes.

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

## Writes

The Reconciler's write for the title round, 2026-12-02, on pass 10's tree `916f3e48dc6dea69aa56124948cb29d84c6a8a12`, the coverage report run on that tree, and Nathan's rulings in the story plan's Triage ("The coverage review's findings"). No status changed.

**Written**

| Case | Priority | Status | Automation test, before | Automation test, after |
|---|--:|---|---|---|
| STAT-5.4 | P1 | `Automated`, unchanged | `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEditsAndMoves.spec.ts` | `tests/api/itemStatusEditsAndMoves.spec.ts` |

- **Evidence:** the coverage report's one finding, the stale line "STAT-5.4 — server/tests/routes/items.status.test.ts: no running test in it carries the case", and its ID-to-files map, which gives STAT-5.4's one carrier as `tests/api/itemStatusEditsAndMoves.spec.ts`. Pass 10 (item 2) confirms that dropping STAT-5.4 from the title of `items.status.test.ts` "STAT-5.3, STAT-5.5: …" loses no counted carrier, and that `itemStatusEditsAndMoves.spec.ts` "STAT-5.4: …" is untouched. Nathan ruled the ID dropped.

**Checked, no write**
- **STAT-4.8:** `Automated` on its own line and in its suite's table row in `stat-4-a-create.md`, and its Automation line (`server/tests/routes/items.workphase.test.ts`, `tests/api/itemStatusCreate.spec.ts`) matches the report's map. Pass 10 (item 1) confirms both carriers prove it whole. Nothing disagrees.
- **STAT-10.3:** `Planned`, with Automation line "—". The report's map lists no file for it. No write.
- **STAT-10.1:** `Planned`, with Automation line "—". The report's map lists `server/tests/routes/items.status.test.ts`, because that test's title still carries the ID, but pass 10 (item 2) found it proves none of the case, so the line stays "—". No write.
- **DRAG-3.31:** `Automated` on its own line and in its table row. Its Automation line (`tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`) matches the report's map, and names neither `StatusColumn.test.tsx` file. No write.
- **Report findings other than the STAT-5.4 line:** none (no lost coverage, no `Manual` case a running test carries, no case with two statuses).

**Not written:** no title, stamp, case text, priority, `Planned` or `Pending PO`, and no test file.

**Totals after this write** (the coverage report's, unchanged, since no status changed):

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|--:|--:|--:|--:|--:|--:|
| P0 | 171 | 12 | 0 | 0 | 0 | 183 |
| P1 | 270 | 18 | 6 | 4 | 0 | 298 |
| P2 | 89 | 3 | 4 | 1 | 0 | 97 |
| **Total** | **530** | **33** | **10** | **5** | **0** | **578** |
