# Coverage review: Epic 4 Story 3, "Item ordering and placement"

## Tree

Judged tree `9dab61f72ff6ba9396a96bd94e3463146958eadc` (HEAD `b0a92ec4` plus the uncommitted working-tree changes). The scope runs from `d7e4bf8b` to that tree.

**What I read, in order:**
1. The catalog diff and the Thens of every case in Scope or touched by the range.
2. The cited wiki sections: positioning §1–§7, item-positioning §2, §2.1, §2.2, §3, §5, §5.1 and §6, project-tree §4–§7, and item-status §3.2 and §4.2.
3. The test diffs, the snapshot diff (only for the messages it pins), and the current spec bodies where a diff showed only part of a test.
4. The helpers and fixtures the tests observe through: `server/tests/fixtures.ts`, `tests/helpers/seed.ts`, `tests/helpers/apiWriteScenario.ts` and `tests/helpers/boardDragSurface.ts`.

I read no app source. The brief gave inputs and facts and argued no verdict, so it was in form. I take the green-run record as given: 670 passed, 0 failed, 0 flaky on `9dab61f7`.

## Coverage Mapping

### Scope cases (all `Open` on the tree)

**TC-2.47: Proves the case → `Automated`.**
- Test: `server/tests/routes/items.placement.test.ts`, "TC-2.47: a create can place a Free item by an anchor and a side".
- Given: A at 1 and B at 2 are asserted by `twoInOrder`.
- Asserted, each from a fresh start:
  - after A → 1.5 and before A → 0.5, both Backlog;
  - an Active create in Todo after B → 3;
  - in each, A and B keep 1 and 2, and the new item's `positionScope` is `workflow`.
- The "And given" is asserted: B in project Q, which inherits the same workflow, is accepted as an anchor, and the create lands at 1.5. If Q didn't use the workflow, B would hold no position and the final positions check would fail.

**TC-2.48: Proves the case → `Automated`.**
- Test: same file, "TC-2.48: a create with a side alone places a Free item first or last in its workflow's order".
- All five bullets are asserted, each from 1 and 2:
  - `side: before` → 0.5;
  - `side: after` → 3;
  - `{anchorId: null, side: before}` → 0.5;
  - `side: null` → 3;
  - `{anchorId: null, side: null}` → 3.
- "A workflow with no positioned Free item" → 1 is asserted for both sides.

**TC-2.49: Proves the case → `Automated`.**
- Test: same file, "TC-2.49: a create's anchor the new item can't be placed against is refused, and nothing is created".
- Each anchor gets a 400 on both sides: an unknown id, `""`, D (no position), E (W2's order) and S (F's attached children).
- The Free child of F that names S is refused.
- `countItems` is unchanged, and every item's position is unchanged.
- D, S and E aren't read back before the When. A wrong Given would make the create succeed and fail the test, so it can't pass vacuously.

**TC-2.50: Proves the case → `Automated`.**
- Test: same file, "TC-2.50: a create naming an anchor with no side, or a side that's neither before nor after, is refused".
- An anchor with no side → 400.
- `side: 'middle'`, alone and with anchor A → 400, with the error matching `side`.
- No item is created, and A's position is unchanged; A is the only item.

**TC-2.51: Proves the case → `Automated`.**
- Test: same file, "TC-2.51: a create's placement for an item that ends in no order is refused".
- Each of these is refused with a 400, and the count and positions are unchanged:
  - Done with an anchor;
  - Done with a side alone;
  - no project with a side alone;
  - in P0 with a side alone.
- An attached child of F created Done with `side: before` → 201, Done, at 0.5, with scope `attached-siblings`.

**TC-2.52: Proves the case → `Automated`.**
- Test: same file, "TC-2.52: a move with a side alone places a Free item first or last in its workflow's order".
- Given: A, X and C are asserted at 1, 2 and 3.
- Asserted:
  - before → 0.5 in W1;
  - after → 4 in W1;
  - `{anchorId: null, side: after}` → 4;
  - `{workphaseId: W2, side: before}` → W2 at 0.5;
  - A and C are unchanged in each.
- The true-first variant → 1 is asserted. Its Given (X 1, A 2, C 3) isn't read back, but a different layout gives a different number, so the test can't pass vacuously.

**TC-2.53: Proves the case → `Automated`.**
- Test: same file, "TC-2.53: a write that changes an item's scope places it by a side alone in its new scope".
- Given: P, Y, X, S and Z are asserted.
- All three bullets are asserted, with their scopes:
  - detach X → 0.5, scope `workflow`;
  - attach Y → 0.5 under P;
  - Z made active → 0.5.
- "Without the side, each takes the append fallback" points to TC-2.19, TC-2.20 and TC-6.17, which own it.

**TC-2.54: Test gap, for the QA Engineer → stays `Open`.**
- Test: same file, "TC-2.54: a move naming a side that's neither before nor after is refused, with an anchor or without".
- Proved: the Given (X at 2), the 400 for all three bodies, and X's row unchanged.
- Not proved: the clause "the move isn't read as one that names none", for `{side: 'middle'}` alone. The test checks `error` against `/side/`. The names-nothing refusal also contains "side" ("…, and/or side (with or without anchorId) required"), as the snapshot diff shows, so the test passes if the lone invalid side is read as naming nothing.
- Fix: assert something only the field's own refusal has. For example, the error doesn't contain `workphaseId`, or it matches `/before.*after/`, a detail the Then leaves open.

**TC-2.55: Proves the case → `Automated`.**
- Test: same file, "TC-2.55: an unread scope field or a null placement supplies no move intent, and a move names at least one of five things".
- Four bodies are refused with a 400: `[null]` scope, `anchorId: null`, `side: null`, and both nulls. Each error contains all six field names, and every item row is unchanged (full rows).
- `workphaseId: W2` beside each scope value and beside `anchorId: null` → 200, in W2, at 2.37.

**TC-2.56: Proves the case → `Automated`.**
- Test: `tests/api/itemPlacement.spec.ts`, "TC-2.56: a move naming an anchor with no side is refused, with or without a workphase beside it".
- Given: X is Active in W1 at 2, and A is in the same workflow. Both are read back.
- Both bodies → 400 with a JSON error. X is still in W1 at 2, and `readApiState` is unchanged.

**TC-2.57: Proves the case → `Automated`.**
- Test: same file, "TC-2.57: an anchor with no position, outside the moved item’s scope, is refused naming anchorId".
- Given: X is Free in P, and E is Done with no position in R. The workflows differ. Everything is read back.
- 400, the error contains `anchorId`, and the state is unchanged.

**TC-3.6: Proves the case → `Automated`.**
- Whole carrier: `tests/api/itemPlacement.spec.ts`, "TC-3.6: a new Attached child of a parent with no workphase goes after its parent’s last child, or first at 1".
  - Given, all read back: P and P2 are Backlog with no workphase; C1 and C2 sit at 1 and 2 under P; every pin from 5 to 10 is confirmed; Q1 and Q2 are attached to Q.
  - A create under P → 3, and under the empty P2 → 1, each checked on the answer and on a re-read.
- Partial carrier: `server/tests/routes/items.positioning.test.ts`, "TC-3.6: an attached child of a parent with no workphase has none itself, and is still placed among its siblings". Its ID was re-stamped from TC-3.4.
  - It proves the "first at 1" clause, and "after its last child" in part.
  - It sets up no higher-positioned Q children, and it doesn't assert the parent's Given.

**TC-3.7: Proves the case → `Automated`.**
- Test: `server/tests/routes/items.placement.test.ts`, "TC-3.7: a create can place an attached child by an anchor and a side, or a side alone".
- Asserted:
  - after A → 1.5, before alone → 0.5, after alone → 3, each with scope `attached-siblings` and every other position unchanged;
  - F or S as the anchor on either side → 400, nothing created, positions unchanged.
- Note: F's 1.2 is set by a direct row write (`fixtures.ts::setItemPosition`) and not read back. The write has no failure path short of a wrong id, so I don't count it a gap.

**TC-3.8: Proves the case → `Automated`.**
- Test: same file, "TC-3.8: a move with a side alone places an attached child first or last among its siblings".
- Asserted:
  - C before → 0.5;
  - A after → 4;
  - X reparented to P with `side: before` → P's child at 0.5, `attached-siblings`.
- P and Q, the only Free items, keep their positions.

**TC-5.18: Proves the case → `Automated`.**
- Test: same file, "TC-5.18: a side alone can trigger a reindex, and discloses it".
- The create with `side: after` → 4, and `reindexed` holds A→1, P→2, B→3 and the new item's pair.
- The detach of X with `side: after` → 4, and `reindexed` holds A, P, B and X→4.
- The quality note is under Test Quality Concerns.

**TC-5.19: Proves the case → `Automated`.**
- Test: same file, "TC-5.19: a reindex leaves every renumbered item's updatedAt alone".
- Workflow scope: A, P and B → 1, 2 and 3 with `updatedAt` still t0, and X → 4 with `updatedAt` ≥ t1.
- Attached scope: C1 and C2 → 1 and 2 with `updatedAt` still t0, and Y → 3 with `updatedAt` ≥ t2.

**STAT-5.9: Proves the case → `Automated`.**
- Test: `server/tests/routes/items.status.test.ts`, "STAT-5.9: a move that names a side alone for an item left with no place in an order is refused".
- A's Given is asserted: Active, Todo, 1, `completedAt` null.
- Five moves → 400 with the moved row unchanged: A made done, D, N, M, and B under an item in P0.
- X, attached under A and made Done with `side: before` → 200, Done, 0.5, `attached-siblings`.
- I read "nothing is written" as the moved item's row, which is the only row these writes name.

**TREE-4.16: Proves the case → `Automated`.**
- Test: `server/tests/routes/projects.test.ts`, "TREE-4.16: a reindex leaves every renumbered project's updatedAt alone".
- The move under P: A and B → 1 and 2 with `updatedAt` t0, and X → 3 with `updatedAt` ≥ t1.
- The create under P: A and B → 1 and 2 with `updatedAt` t0.

**TREE-5.6: Proves the case → `Automated`.**
- Test: `server/tests/routes/projects.placement.test.ts`, "TREE-5.6: a create can place the new project by an anchor and a side, or a side alone".
- All seven bullets are asserted:
  - after A → 1.5;
  - before A → 0.5;
  - before alone → 0.5;
  - a null anchor with before → 0.5;
  - after alone → 3;
  - `side: null` → 3;
  - under A after A1 → 1.5;
  - under B, before alone → 1.
- In each, no other project's parent or position changes.
- The Given's positions aren't read back. A wrong layout gives different numbers, so the test can't pass vacuously.

**TREE-5.7: Proves the case → `Automated`.**
- Test: same file, "TREE-5.7: a create’s anchor or side that can’t be used is refused, and nothing is created".
- Each of these → 400 naming `anchorId`, on both sides: an unknown id, `""` and A under P, and P1 and N at the top level.
- An anchor with no side → 400.
- `side: 'middle'`, alone and with P1 → 400 naming `side`.
- The full project list's parents and positions are unchanged, which also shows no project was created.

**TREE-6.9: Proves the case → `Automated`.**
- Test: same file, "TREE-6.9: with no placement named, a move to a new parent appends, and one naming only its current parent keeps the project’s place".
- All four bullets are asserted:
  - X to the top level → 4;
  - X under Q → 1;
  - B with `parentId: null` → still 2, nothing changed;
  - X with `parentId: A` → nothing changed.

**TREE-6.10: Proves the case → `Automated`.**
- Test: same file, "TREE-6.10: a move with a side alone places the project first or last among its siblings".
- All five bullets are asserted:
  - B after → 4;
  - B before → 0.5;
  - B with a null anchor and after → 4;
  - C after → 3;
  - X to the top level, before → 0.5, top-level.

**TREE-6.11: Test gap, for the QA Engineer → stays `Open`.**
- Test: same file, "TREE-6.11: a move names a parent, a placement or both, and one that names neither is refused".
- Proved:
  - all six names-neither bodies → 400, with an error containing `parentId`, `anchorId` and `side`;
  - `parentId: Q` with `prevId` and an unknown `nextId` → 200, Q's child at 2.
- Not proved: "every stored row is unchanged". `placesOf` compares only each project's `parentId` and `position`, so a refused move that wrote another field, such as `updatedAt`, would pass.
- Fix: compare the full project rows before and after, either `listProjects()` whole or the `projects` table.

**TREE-6.12: Proves the case → `Automated`.**
- Test: same file, "TREE-6.12: an anchor the move can’t use is refused, and nothing changes".
- All four anchors and the two-fault N under P → 400 naming `anchorId`, on both sides, with every project's parent and position unchanged. That is what this Then names.

**TREE-6.13: Proves the case → `Automated`.**
- Test: same file, "TREE-6.13: a move naming the project itself as its anchor is refused".
- Both sides → 400 naming `anchorId` and `itself`, with nothing changed.

**TREE-6.14: Proves the case → `Automated`.**
- Test: same file, "TREE-6.14: an anchor given as an empty string names no project, and is refused".
- Both sides → 400 naming `anchorId`, with nothing changed.

**TREE-6.15: Proves the case → `Automated`.**
- Test: same file, "TREE-6.15: a move can’t name a position".
- All three bodies → 400 matching `anchorId and side`. The names-neither message lacks that phrase, so `position` alone gets its own refusal.
- X is still at 2.

**TREE-6.16: Proves the case → `Automated`.**
- Test: same file, "TREE-6.16: a move naming an anchor with no side, or a side that’s neither before nor after, is refused".
- Both anchor-only bodies → 400.
- `side: 'middle'`, alone and with A → 400 naming `side`.
- Nothing changed.
- Unlike TC-2.54, this Then doesn't ask that the lone invalid side be told apart from a move that names neither, so the `/\bside\b/` match meets it.

### Settled cases with tests changed by assertion, Given or expected value

**TREE-1.1: Proves the case; stays `Automated`.**
- Tests: `tests/ui/project-tree-drag.spec.ts`:
  - "TREE-1.1: the ghost shows the gap and depth, and a release saves exactly that placement": the Given, saved and drawn, before pickup; the slot and depth; `expectProjectLine`; B's slide; five handles; the saved parent and position; the drawn order `A, A1, A1a, X, B`; depth 2.
  - "TREE-1.1: a release with no movement after the last row was crossed saves the gap the ghost shows": the Given, saved and drawn; one write, exactly `{parentId: null, anchorId: B, side: 'after'}`; `B, A, C` after the settled writes and after a reload; `parentId` null.

**TREE-1.12: Proves the case; stays `Automated`.**
- Test: same file, "TREE-1.12: a release saves the placement as a move naming a neighbor, never a position".
- `{parentId: A1, anchorId: A1a, side: 'after'}` and `{parentId: null, anchorId: A, side: 'before'}`, with exact equality, so no `position`; the saved places; the line.
- The case gap from Phase 6 is still open (Review Log Answers).

**TREE-2.10: Proves the case; stays `Automated`.**
- Test: `tests/ui/project-tree-state.spec.ts`, "TREE-2.10: one count text line hangs outside the unchanged row box and lets B receive the drag".
- Only the expected move body changed, a detail beyond the Then.
- Every clause is still asserted: the count line is on the copy only; the copy's box equals a leaf copy's; the line is one line, below the copy; no sidebar space is added; the hit reaches B; the ghost takes B's slot.

**TREE-4.9: Proves the case; stays `Automated`.**
- Test: `tests/ui/project-tree-sidebar.spec.ts`, "TREE-4.9: the branch appears between A1 and A2 before the answer and never returns to pickup on success".
- `[anchorId, side]` is one of `[A1, after]` or `[A2, before]`, and there's no `position`: the relation the Then names.
- The drawn tree is checked while the answer is held, in every frame after the answer, and after a reload.

**ATT-12.4: Proves the case; stays `Automated`.**
- Test: `tests/api/itemUnreadFields.spec.ts`, "ATT-12.4: unread fields leave item create, edit and move results equal to omission".
- The create's unread field is now `scopeWorkphaseIds`. A create reads `anchorId` (wiki item-positioning §2), and no create reads `scopeWorkphaseIds`.
- Status, parent, workphase, attachment and position are compared with the omitted run, for `7`, `null`, an object and an array.

**ATT-12.10: Proves the case; stays `Automated`.**
- Test: `tests/api/apiRequestValidation.spec.ts`, "ATT-12.10: each read field refuses other JSON types without conversion, strings retain their values and nullable fields clear". Its table is `tests/helpers/apiWriteScenario.ts`.
- `anchorId` and `side` are read and nullable on the item create, the item move and the project create, as wiki positioning §2 has `null` read as left out.
- The project move's `prevId` and `nextId` became `anchorId` and `side` (project-tree §6).
- `side`'s accepted-type pattern is the default string type, which the Then's "accepted type" asks for.

**ATT-1.26: Proves the case; stays `Automated`.**
- Tests: `tests/ui/stub-done-look.spec.ts`, two tests from one loop:
  - "ATT-1.26: P Active in Todo, its Stub C reordered after S and P then moved to Done, both answers held and P’s let through first: S then C with G under it, all drawn as done";
  - "ATT-1.26: P Done, its Stub C reordered after S and P then moved to In Progress, both answers held and P’s let through first: S then C with G under it, all drawn plain".
- What the surface tests assert:
  - The Given, before the When: P's status and workphase; C, S and G Active and attached; G under C; C before S; the section rows and their starting look.
  - The When: both writes held and saved in order, and C's answer carrying `effectiveStatus` equal to the start.
  - After each answer, applied once its pending mark clears: P's column; S, C, G with G under C; the done or plain look.
- The saved order, for both Givens, rests on `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.26: an older answer for a Stub can’t undo the look a later parent status write gives it › with P set from $from to $to, C’s answer carrying $carried". It now asserts P's `workphaseId` and G under C in both orders. It is an existing approved pointer in the README's second category.
- Write: the Automation line names only the internal file. Add `tests/ui/stub-done-look.spec.ts`.

**Internal client tests whose expected move body changed (existing pointers): no clause lost; statuses stand.**
- The cases: TREE-1.2, 1.3 and 1.6 (`client/src/components/sidebar/useProjectDragReorder.test.ts`), TREE-4.8 and 4.10 (`client/src/App.pendingMove.test.tsx`), TREE-4.12 (`client/src/App.pendingMove.test.tsx`, `client/src/lib/hierarchy.test.ts`, `client/src/components/sidebar/projectTreeUtils.test.ts`), and TREE-4.13 and 4.14 (`client/src/components/sidebar/useProjectCollection.test.ts`).
- Each change re-encodes the move one for one:
  - `prevId: X` → `{anchorId: X, side: 'after'}`;
  - `nextId: Y` → `{anchorId: Y, side: 'before'}`;
  - neither → `{parentId}` alone.
- Every expected slot, depth, drawn tree and position is unchanged.
- TREE-4.12's "the move sends the parent and named-neighbor relation, with no position" is met by the exact-argument `toHaveBeenCalledExactlyOnceWith`.
- The same one-for-one re-encoding is in the non-counting ID-bearing tests: `useProjectDragReorder.test.ts` under TREE-1.1, 1.5, 1.8, 1.10, 1.11, 1.15–1.18, 2.12 and 4.11, and TREE-1.14 and 9.4. TREE-1.14 and 9.4 stay `Open`; their status isn't this range's.

### Cases whose Then changed by wording only, "no anchor" → "no placement"

The cases: TC-2.7, 2.19, 2.20, 2.21, 2.24, 2.31, 2.36, TC-3.4, TC-6.17, TC-7.14, 7.19, ATT-3.1, 3.10, 7.8, TREE-4.5 and TREE-7.2.

**Proves the case; statuses stand (`Automated`).**
- In each, only the When's wording changed. I checked every ID-bearing carrier in these suites: `server/tests/lib/positionResolver.test.ts`, `server/tests/routes/items.positioning.test.ts`, `items.hierarchy.test.ts`, `items.crossProject.test.ts` and `projects.test.ts`.
- None of their "no placement" writes sends a `side`. Every `side` in those files sits beside an `anchorId`, apart from the non-ID project test "returns the full updated project, not a bare success flag".
- The rest of each Then is unchanged and its tests are unchanged, so the settled verdicts stand.
- TC-7.21 stays `Open`: its only carrier is skipped.

**TC-2.34: Proves the case; stays `Automated`.**
- Its last sentence now contrasts with `anchorId: null` (TC-2.24).
- Test: `server/tests/routes/items.positioning.test.ts`, "TC-2.34: an anchorId given as an empty string names no item, and a move is refused on either side, writing nothing".
- 400 on both sides, and X's row unchanged. That refutes both fallbacks.

**STAT-3.7: Pointer only.**
- TC-2.44 → TC-2.55. The status stands.

**Surveyed, unchanged in substance:**
- TREE-6.1, TREE-4.1 and TREE-3.7 in `server/tests/routes/projects.test.ts`: their request now sends `{anchorId, side}`, and the expected positions are unchanged. This is how the test reaches its state, so the statuses stand.
- TC-3.4's other two carriers still assert both clauses.

## Coverage Report Findings

- Lost coverage: none. The deleted cases (TC-2.44, TREE-6.2, 6.3, 6.5, 6.6, 6.7 and 6.8) are gone from the catalog with their tests.
- `Manual` cases a running test carries: none.
- Stale Automation lines: none.
- Two statuses for one case: none.
- Catalog fields not read: none.
- No write follows from the report itself.
- The report doesn't check a missing path, which is how ATT-1.26's line (above) went unflagged.

## Stamps to Add

None. Every test this review counts already carries its case's ID.

**Automation lines for the Reconciler**, from the verdicts above:
- **`server/tests/routes/items.placement.test.ts`:** TC-2.47, 2.48, 2.49, 2.50, 2.51, 2.52, 2.53, 2.55, TC-3.7, TC-3.8, TC-5.18 and TC-5.19.
- **`tests/api/itemPlacement.spec.ts`:** TC-2.56 and TC-2.57.
- **TC-3.6:** `tests/api/itemPlacement.spec.ts` and `server/tests/routes/items.positioning.test.ts`.
- **STAT-5.9:** `server/tests/routes/items.status.test.ts`.
- **TREE-4.16:** `server/tests/routes/projects.test.ts`.
- **`server/tests/routes/projects.placement.test.ts`:** TREE-5.6, 5.7, 6.9, 6.10, 6.12, 6.13, 6.14, 6.15 and 6.16.
- **ATT-1.26:** add `tests/ui/stub-done-look.spec.ts` beside the existing internal file.
- **TC-2.54 and TREE-6.11:** stay `Open` with `—`.

## Review Log Answers

1. **TREE-1.1's four test gaps** (tree `ce7a818c`): resolved. Closed on `5884a3d0`, confirmed by the confirming pass, and confirmed again here.
2. **TREE-1.12's case gap**, "a move naming no parent" reads two ways (tree `ce7a818c`): still open. It's in Triage for the Test Planner, and TREE-1.12's Then is unchanged in the range.
3. **ATT-12.10's `isTerminal` sentence** (tree `ce7a818c`): still open, in Triage for the Test Planner. I read it as STAT-1.4's clause, so nothing is missing for ATT-12.10.
4. **TREE-6.8's deleted test:** resolved. The case is deleted, and the report shows no lost coverage.
5. **ATT-12.9's timed run:** resolved, at 3.3 s in the area run.
6. **TC-2.57's and TC-3.6's Given gaps** (tree `d49d50a2`): resolved. Closed on `d8ab5996` and confirmed.
7. **The TC-3.6 re-stamp as a partial carrier:** stands, and it carries no TC-3.4 clause. TC-3.4 lost nothing.
8. **ATT-1.26's cost verdict:** resolved. Nathan ruled the Simplify, and two runs remain.
9. **ATT-1.26's saved-order clauses and the look checked before C's answer** (tree `ad140acf`): resolved. Both are closed on `5884a3d0` and confirmed.
10. **The note that P was never asserted pending** (tree `5884a3d0`): resolved on `647dd980`.
11. **The note that ATT-1.26's Automation line lacks the surface spec:** resolved by this review's write above.
12. **TREE-1.1's timed-interval caveat:** accepted as it is. The sidebar shows no folded-answer mark, and the reload pins the stored order.
13. **Keep verdicts with no recorded ruling:** still open, for Nathan. They are:
    - first pass on `ce7a818c`: ATT-12.10, ATT-12.4, TREE-2.10, TREE-1.1's changed test and TREE-4.9;
    - pass on `ad140acf`: both TREE-1.1 tests.

    The QA Engineer recommended Keep, and no ruling is in the Review log or Results. Keep needs no change.

## Proposed Internal Mappings (need approval)

None.

## Proposed Manual (need approval)

None.

## Proposed Reopenings (need approval)

None.

## Gaps

1. **TC-2.54, test gap.** The clause "the move isn't read as one that names none" is not asserted for `{side: 'middle'}` alone, because `/side/` also matches the names-nothing message. Test: `server/tests/routes/items.placement.test.ts`, "TC-2.54: a move naming a side that's neither before nor after is refused, with an anchor or without". Fix as above.
2. **TREE-6.11, test gap.** The clause "every stored row is unchanged" is asserted only for each project's parent and position. Test: `server/tests/routes/projects.placement.test.ts`, "TREE-6.11: a move names a parent, a placement or both, and one that names neither is refused". Fix as above.

The case gap still open from Phase 6 is TREE-1.12 (Review Log Answers, item 2).

## Duplication

Reported, not judged:
- **TC-3.6:** the route test (partial) and the API spec.
- **ATT-1.26:** the surface runs (P's answer first) and the internal test (both orders). They complement each other, by Nathan's Simplify.
- **The Scope cases and the compatibility corpus.** The cases are TC-2.47–2.56, TC-3.7, TC-5.18 and TREE-5.6–6.16. The corpus is `server/tests/contracts/compatibilityCases.ts`, `itemWriteCases.ts` and `projectWriteCases.ts`, with its snapshots. The corpus restates the same scenarios for items and projects: a side alone first or last, a null anchor or side, an anchor with no side, an invalid side, a move naming nothing, the kept place, and a reindex by a side alone.
- **TC-2.56 and the corpus case "item anchor-only intent requires side".**
- **TREE-4.9, 4.8 and 2.12:** each has a surface test beside an internal pointer in `client/src/App.pendingMove.test.tsx`.
- **TREE-1.1:** the surface tests, `SortableProjectRow.test.tsx` (on its line), and `useProjectDragReorder.test.ts` (ID-bearing but not on its line, so it doesn't count).

## Test Quality Concerns

1. **TC-5.18 pins the order of the `reindexed` pairs** (`toEqual` on an ordered array). Test: `server/tests/routes/items.placement.test.ts`, "TC-5.18: a side alone can trigger a reindex, and discloses it".
   - The rule (wiki positioning §7) is that the collection covers every renumbered entry plus the written one; it gives no order. So the expected value restates today's output.
   - A sort-agnostic check, such as `expect.arrayContaining` with the length, or the pairs sorted by id, would assert the rule.
   - The test is still counted, so this goes to Triage, leaning to defer.
2. **Not judged here:** the two drag tests that failed once each under full-suite load (DRAG-2.17, and DRAG-4.30 with DRAG-5.10). They are in Triage, and why a test fails is outside this review.

## Uncatalogued Tests

**Tests for the coverage or contract gate**, matching no standalone rule, listed and not mapped:
- **The new or renamed compatibility corpus cases in `server/tests/contracts/compatibilityCases.ts`, `itemWriteCases.ts` and `projectWriteCases.ts`.**
  - Among them are the field-order cases: "project parent shape wins over anchor and side", "a description shape wins over an anchor shape" and "a parent row wins over an anchor row". The order between fields is the route's (wiki api-standards §7, ruled in Triage).
  - Also among them: "item anchor with a null side is refused" and "project anchor with a null side is refused". These are a variant of TC-2.56 and TREE-6.16, under the null rule, that those Thens don't name. A variant isn't a gap.
- **The other contract test changes:** `server/tests/contracts/mcpTools.test.ts` (MCP coverage is never a gap), `parseParity.test.ts`, `requestEnforcement.test.ts`, `conversionEdges.test.ts`, `generationBoundary.test.ts`, `apiContracts.test.ts` and `brunoRequests.test.ts`.
- **`client/src/lib/hierarchy.test.ts`, "puts it first or last among the siblings for a side alone".** The sidebar never sends a side alone (the plan's Out of scope), so no surface rule covers it.
- **`client/src/components/sidebar/projectTreeUtils.test.ts`, the "releaseOf: what a release writes" tests.** They test the request the sidebar builds. Their rules (TREE-1.12, TREE-4.9, TREE-1.8) are carried by surface tests.
- **`server/tests/routes/projects.test.ts`, "returns the full updated project, not a bare success flag".** Its body is now `{side: 'after'}`.

**Tests of a real scenario the catalog missed:** none found.

## Candidate New Cases

None. Each Scope wiki passage, and the Triage ruling on the names-nothing message, has a case.

## Totals

The coverage report's totals, with this review's statuses applied: 26 Scope cases move `Open` → `Automated` (P0 8, P1 15, P2 3). TC-2.54 and TREE-6.11 stay `Open`.

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
| -------- | --------: | ---: | -----: | ------: | ---------: | ----: |
| P0       |       185 |   12 |      0 |       0 |          0 |   197 |
| P1       |       288 |   21 |      6 |       4 |          0 |   319 |
| P2       |        92 |    3 |      4 |       1 |          0 |   100 |
| Total    |       565 |   36 |     10 |       5 |          0 |   616 |

## Follow-up

### The confirming pass, word for word

Confirming pass, Epic 4 Story 3 close. Tree `2fbdb22a68cd1cc15f0a50b75dd9ddd08ef83a74`, checked against `9dab61f72ff6ba9396a96bd94e3463146958eadc`.

Both gaps the coverage review left open are closed. The changed TREE-1.12 Then is proved by its unchanged test. There are no regressions.

Inputs: the test diff (`C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\s3-71-tests.diff`) and the catalog entries for TC-2.54, TREE-6.11 and TREE-1.12 as they stand now. The brief described the changes and didn't argue for any verdict. I took the coordinator's correction on board: `.claude/settings.local.json` and `server/.env` are missing from this tree only because of how it was built. Neither is a test or catalog file, so they're outside this pass, and I judged nothing about them.

**TC-2.54: gap closed, proves the case.** Clause: each of `side: 'middle'` alone, `{workphaseId: W2, side: 'middle'}` and `{anchorId: A, side: 'middle'}` is refused with a 400 whose `error` names `side`, and isn't read as a move that names none. Test: `server/tests/routes/items.placement.test.ts`, "TC-2.54: a move naming a side that's neither before nor after is refused, with an anchor or without". For every body it now asserts 400, `error` matching `/\bside\b/`, and `error` not containing `workphaseId`. The message for a move that names none lists `workphaseId`, so a match on that message now fails. That separates the side's own refusal from it, which was the gap. The check also runs on the two bodies that carry an anchor or a workphase. That's harmless: it reads the error message, not the request, and the side's own refusal doesn't name `workphaseId`. "`X` is still in `W1` at `2.0`" is asserted by `getRow(x.id)` equalling the row from before. The Reconciler can write Automated, with `server/tests/routes/items.placement.test.ts` as the Automation test.

**TREE-6.11: gap closed, proves the case.** Clause: each of the six bodies that name neither a parent nor a placement answers 400, "and every stored row is unchanged, `X`'s parent and position included". Test: `server/tests/routes/projects.placement.test.ts`, "TREE-6.11: a move names a parent, a placement or both, and one that names neither is refused". `storedRows()` now reads every stored project row whole, ordered by id, and compares it with the rows from before after each of the six bodies, where it used to compare only parent and position. The other clauses are unchanged and still asserted: the 400 with an `error` naming `parentId`, `anchorId` and `side`, and the accepted `{parentId: Q, prevId: A, nextId: <none>}` landing `X` as `Q`'s child at `2`. The Reconciler can write Automated, with `server/tests/routes/projects.placement.test.ts` as the Automation test.

**TREE-1.12: changed Then proved, case gap resolved, stays Automated.** Clause: a release above the first row sends "a move naming the top level (`parentId: null`) as its parent and `A` as the sibling it goes before", with no position. Test: `tests/ui/project-tree-drag.spec.ts`, "TREE-1.12: a release saves the placement as a move naming a neighbor, never a position". The test is unchanged. Its exact match of the second move against `{ parentId: null, anchorId: A, side: 'before' }` pins `parentId: null`, and the exact match also rules out a position. Its other clauses still stand as dissected in the coverage review: the first move, both saved places, and the line. The Then now says what the test asserts.

**Regressions: none.** Each other change in the diff, checked against the clauses it carries:
- **TC-2.51** (`server/tests/routes/items.placement.test.ts`, its TC-2.51 test): each of the four refused creates now also asserts that the `error` names its field (`anchorId` for the Done create with an anchor, `side` for the other three). The count, the positions and the 201 for the attached Done create are unchanged. The test is stronger and no clause was lost.
- **STAT-5.9** (`server/tests/routes/items.status.test.ts`, its STAT-5.9 test): the loop over refused moves adds `error` matching `/\bside\b/`. Every refused body names a side alone, and the unchanged-row check is kept. Stronger, no clause lost.
- **TC-5.18** (`server/tests/routes/items.placement.test.ts`, "TC-5.18: a side alone can trigger a reindex, and discloses it"): `reindexed` is now compared without regard to order, by an exact length plus `arrayContaining` the same pairs (A at 1, P at 2, B at 3, the new item or X at 4), for both the create and the detach. Every renumbered pair and the length are still pinned. Only the order is no longer pinned, which wiki positioning §7 leaves open. This resolves the test quality concern raised at the coverage review.
- **TC-5.19** (`server/tests/routes/items.placement.test.ts`, "TC-5.19: a reindex leaves every renumbered item's updatedAt alone"): `updatedAt` is now read through `getRow(id)`, the same stored row as before. No change to what's asserted.
- **Helpers moved to `server/tests/fixtures.ts`** (`listProjects`, `moveProject`, `getProject`, `placeOf`): they send the same requests and read the same fields. `getProject`, and so `placeOf`, now fail on any answer other than 200, which is stricter. In `projects.placement.test.ts`, `placeOf` now reads a project by id rather than from the list, with the same parent and position fields. The assertions in TREE-6.1, TREE-3.7, TREE-4.1, TREE-4.5, TREE-4.16 and the other TREE-6 cases in `server/tests/routes/projects.test.ts` and `server/tests/routes/projects.placement.test.ts` are unchanged. TREE-6.1's change is to a comment only.
- **TC-2.24 and TC-2.32** (`server/tests/routes/items.test.ts`): they send the same move through the fixtures' `move` instead of `request(app).patch`. Assertions unchanged.
- **Not judged, because they carry no case ID:** the retitled test in `server/tests/routes/items.test.ts` ("returns 400 when no workphaseId, parentId, isAttached, status or placement is given"), and the two cases added to `server/tests/contracts/itemWriteCases.ts`, with their snapshot.

**Effect on the totals, if the Reconciler writes the two cases above** (both P1): Automated 567, Open 34, Manual 10, Planned 5, Total 616. By priority, P1 becomes Automated 290, Open 19, Manual 6, Planned 4. P0 and P2 are unchanged.

### What the Reconciler wrote from it

Evidence: the confirming pass above (tree `2fbdb22a`), which gives "gap closed, proves the case" for both. The brief states the test files are unchanged since that tree, and that `npm run check` and `npm run test:e2e:area -- TC-2 TC-5 STAT-5 TREE-6` passed on it. No approvals from Nathan, and no case reopened.

- **TC-2.54** (`docs/test-plans/item-positioning/part-2-anchor-resolution.md`): `Open` → `Automated`, in the summary row and the case's own line. Automation: `server/tests/routes/items.placement.test.ts`.
- **TREE-6.11** (`docs/test-plans/project-tree/tree-6-moving-a-project.md`): `Open` → `Automated`, in the summary row and the case's own line. Automation: `server/tests/routes/projects.placement.test.ts`.
- **Not written:** TREE-1.12 stays `Automated` as it was. The other changed tests need no write, since the pass found no regressions. The TC-5.18 quality concern is resolved by the pass, so nothing remains for Triage on it.

Totals after these writes, the coverage report's with this review's and the follow-up's statuses applied:

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
| -------- | --------: | ---: | -----: | ------: | ---------: | ----: |
| P0       |       185 |   12 |      0 |       0 |          0 |   197 |
| P1       |       290 |   19 |      6 |       4 |          0 |   319 |
| P2       |        92 |    3 |      4 |       1 |          0 |   100 |
| Total    |       567 |   34 |     10 |       5 |          0 |   616 |

### The second confirming pass, word for word

Confirming pass, Epic 4 Story 3 coverage review, fix batches 7.2 to 7.4. Tree `b51b850c3d938cb1edeb72c538214e09dd6483df`, checked against `2fbdb22a68cd1cc15f0a50b75dd9ddd08ef83a74`.

Every case's status stands. There are no regressions.

Inputs: the test diff (`C:\Users\natha\AppData\Local\Temp\claude\743ba354fb238307\53bf71d6-3192-4b48-b40b-8229f2a40519\scratchpad\s3-72to74-tests.diff`), the two new helpers, and the catalog entries for the cases the diff touches. I also read the header of `client/src/components/sidebar/projectTreeUtils.ts`, because a test now calls `fullChildrenOf` from it. The brief described the changes and didn't argue for any verdict. I ran nothing and took the Coder's runs as given.

**Changes to what is asserted**
- **DRAG-4.22 and DRAG-4.41 stand Automated.** Clause: a cancel leaves "nothing … counting toward a zoom in", and "the next pickup starts with fresh clocks" (DRAG-4.22's Then, which DRAG-4.41 takes for the Backlog column). Test: `client/src/components/workflow/useBoardDnd.test.ts`, "DRAG-4.41: a cancel leaves no clock counting toward a zoom in, and the next pickup starts with fresh clocks" and "DRAG-4.22: …" with the same wording (the `describe.each` over the merged column and the Backlog list). The assertions are unchanged:
  - after the cancel, the session is null and the timer count is 0;
  - after the next pickup of X and a full hold, `session.pop` is `{contextKey: listKey, hover: null, outsideSince: null, modalHold: null}`;
  - no `moveItem` is sent.

  The new title states that clause in the Then's own words, and it no longer claims more than the test checks. Only comments were added.
- **TREE-4.12 stands Automated.** Clause: no client-computed positions take the place of the given ones. Test: `client/src/lib/hierarchy.test.ts`, "TREE-4.12: does not change the nodes or the moves it is given, and skips a node that is gone". It still asserts that the nodes it was given are unchanged and that a missing node is skipped. It now also asserts that the moves it was given are unchanged. Stronger, no clause lost.
- **TREE-1.14 stays Open.** Test: `client/src/components/sidebar/useProjectDragReorder.test.ts`, the `describe` "TREE-1.14: a project added to the dragged subtree after pickup is drawn there, out of the held branch, and the next pickup carries it". Only the title changed. It now names what its `it.each` asserts, and the cyclic refusal is no longer claimed in this file. The fixture swap (`tree` → `projectTree`) builds the same rows, and the extra row Y is still `makeProject` with `createdAt: 9`.
- **"counts a parent no node has as the top level, as the sort does"** (`client/src/lib/hierarchy.test.ts`) carries no case ID, so I didn't judge it.

**Helpers moved, checked for regression**
- **`held` moved to `client/src/test/heldPromise.ts`:** the same `resolve` and `reject` as the copies in `App.pendingMove.test.tsx` and `useProjectCollection.test.ts`. It gives `useBoardLoad.test.ts` a `reject` it didn't have before, and that's all. BCU-1.7 to BCU-1.10 (in `client/src/components/workflow/useBoardLoad.test.ts`) stand Automated, assertions unchanged.
- **`projectTree` replaces `tree` in `useProjectDragReorder.test.ts`:** each row's position is its place in the list from 1, and its `createdAt` is its index, the same as the old `tree`. The rows are the same, so nothing changes for the cases in that file: TREE-1.1 to 1.11, 1.15 to 1.18, 2.1, 2.4 to 2.6, 2.9, 2.12, 2.13 and 4.11. Each stands as it was.
- **`projectTree` replaces `treeOf` in `client/src/App.pendingMove.test.tsx` and `client/src/components/sidebar/useProjectCollection.test.ts`:** every row still gives its position. The only change is `createdAt`, from 0 to the row's index, and that can only matter where two siblings tie on position. None does in any fixture the diff touches, nor against the answers the tests set up (for example X at 1.5, R at 3 after X 1 and Y 2, X at 5). So the drawn order is the same. TREE-4.8, 4.9, 4.10, 2.12, 11.5, 4.13 and 4.14 stand Automated, and TREE-1.14 and TREE-9.4 stand Open, with assertions unchanged.
- **`useProjectCollection.test.ts::childIds` now reads `fullChildrenOf`,** the real tree's `childrenOf` according to the module header. It reads the order of the rows the hook renders. The expected orders are still written out in the tests (for example `['A', 'X', 'B']` and `['P']` in TREE-4.14), so the order is still pinned by the test, not taken from the sort. The tie-break on `createdAt` doesn't come into play, since no sibling positions tie (see above). TREE-4.13 and 4.14 stand Automated, and TREE-9.4 stands Open.
- **`slotAmong` in `useProjectDragReorder.test.ts`:** during a drag, the project picked up last is the hook's active item, so `liveDrag`'s slot reads exactly as before. Before any pickup, both versions leave nothing out. After a release, the gap left out differs only when it isn't null, and the unchanged assertions pass on this tree. TREE-1.14, 1.15 and 1.16 stand.
- **`dragOverP` and `dragNamingP` in `useBoardDnd.test.ts`** now begin their drag through `startDrag`, with the same deps: `depsWith` plus the same board, items, tuning and `rootRef`. They pick up the same id at the same point (the default 5,5 for `dragOverP`, `awayFromP` for `dragNamingP`). `boardWithCap(4, columns)` builds the board the code used to write out by hand. DRAG-1.37, DRAG-4.22 and DRAG-4.41 stand Automated.

**Comments only:** TREE-1.14, TREE-1.15, TREE-9.4 and TREE-4.14. Nothing they assert changed, and their statuses stand.

**Batch 7.3 carries no case IDs, so I didn't judge it:** `server/tests/contracts/brunoRequests.test.ts`, `server/tests/contracts/mcpTools.test.ts` and `server/tests/contracts/apiContracts.test.ts`.

**Regressions: none.** The catalog's only changes in this range are the Reconciler's status writes for TC-2.54 and TREE-6.11, which the last pass called. The totals are unchanged by this pass.

### What the Reconciler wrote from the second pass

Evidence: the pass above (tree `b51b850c`). The brief states the working tree's test files are `b51b850c`'s, and that `npm run check` and `npm run test:e2e:area -- TREE DRAG-4` (159 passed) passed on that tree. No approvals from Nathan.

Nothing. The pass finds every status stands and no regressions, and I read it the same way: DRAG-4.22, DRAG-4.41 and TREE-4.12 stay `Automated`, and TREE-1.14 and TREE-9.4 stay `Open`. The pass proposes no mapping, `Manual` or reopening, and it gives no write. The catalog is unchanged by this pass, so the totals stand as after the first follow-up: Automated 567, Open 34, Manual 10, Planned 5, Pending PO 0, Total 616.
