# Coverage review: Epic 4 Story 2, "The Board Under the Status Model"

Paths are repo-relative, from `c:\Users\natha\Dev\KanbanApp`.

## Tree

- **Judged:** HEAD `b8a015f9f3963f1719d5478e370bb8fd1166fd16`, tree `31572a9cac0282f2608ad320c9c7522fd5fa4290`. The range runs from the scope's start, `e5bc21d6`, to that HEAD.
- **Green-run records, taken as given:**
  - the full Playwright run on that tree: 654 passed, 21 skipped, 0 failed, 0 flaky (`tests/output/qa-s2-close-full-nathan.json`);
  - `npm run check` on tree `5fd4ad1f`, which the brief says has the same test and app files (`tests/output/qa-s2p7e-check2.log`).
- **The brief was in form.** It listed the inputs, gave no reason for any test change and argued no verdict.
- **What I read, in this order:**
  1. the catalog diff and every Scope case's Then;
  2. the wiki sections they cite: board-drag-interaction §1, §1.1, §2, §3, §5, §5a and §6.1, and item-attachment §12;
  3. the test diffs, and the current text of the changed tests;
  4. the helpers' headers (`boardDragSurface.ts::expectDoneLook`, `releaseWhilePending`, `releaseHeld`) and `client/src/components/workflow/AGENTS.md`.
- I read no app source.

## Coverage Mapping

### Scope cases this review proves (Open → Automated)

**DRAG-3.36: proves the case.** `tests/ui/drag-backlog-list.spec.ts`, the loop "DRAG-3.36, DRAG-6.34: {an Active | a Done} Card released in the Backlog list's {top | bottom} band previews and lands {first | last}, anchored on the {first | last} item".
- The Given is asserted before the pickup by `expectBacklogBoardGiven`: X Active in Todo at 2, D Done with no position, and the list reading B1, B2.
- The request is matched exactly, so "no workphase" is asserted too: `{status: 'backlog', anchorId: B1, side: 'before'}` for the top band and `{…B2, 'after'}` for the bottom.
- After the response the item is Backlog with no workphase, and the column reads X, B1, B2 or B1, B2, X.
- D gets the same request and lands at the same end, with `completedAt` null.

**DRAG-3.37: proves the case.** `tests/ui/drag-backlog-list.spec.ts`:
- "DRAG-3.37, DRAG-6.34: an Active Card released in the Backlog list's middle band keeps its position, between B1 and B2":
  - the band is `middle` and the drag `popped-out` at release;
  - the body is exactly `{status: 'backlog'}`;
  - X is saved Backlog, with no workphase and `position` 2, and the column reads B1, X, B2.
- "DRAG-3.37, DRAG-6.34: a Done Card released in the Backlog list's middle band previews and lands last, after B2": the same request, and D is last, past B2's position.
- "DRAG-1.38, DRAG-3.37: B1, popped out of the Backlog list and released in its middle band, is set back down and writes nothing": no write, B1 deep-equal to its state before, and the column unchanged.

**DRAG-3.38: proves the case, through these two tests together.** `tests/ui/drag-backlog-list.spec.ts`:
- "DRAG-3.33, DRAG-3.35, DRAG-3.38: an empty Backlog list's one-zone height equals the carried Card and a release at ${fraction} writes only its status":
  - three release points;
  - the exact body `{status: 'backlog'}`;
  - X saved at exactly its prior `position`;
  - one zone, no divider, and the zone as tall as the carried copy (`h`).
- "DRAG-3.38: a Done Card with no position, released in the empty Backlog list, sends the same status-only request and lands by the append fallback":
  - the Given is asserted (D Done with no position, X at 6, an empty list);
  - the same request;
  - D saved at 7, TC-7.24's append fallback;
  - one zone, `h` tall, reading "Move to Backlog".

**DRAG-3.39: proves the case.** `tests/ui/drag-backlog-list.spec.ts`, the loop "DRAG-3.39: {an Active | a Done} Card popped into the Backlog list, its ghost {aim}, is placed {side} {anchor}" (8 tests).
- The Given (B1, B2, B3, and the Card's status) and the pop-in to `status:backlog` are asserted.
- The shuffle is read from `paintedCardOrder`, and the named neighbor from `dropLineOn`.
- The Backlog context is asserted again just before each release.
- Each aim's exact body: B1/after, B2/before, B1/before and B3/after.
- After the response: Backlog, no workphase, the column order, and `completedAt` null in the Done variants.

**DRAG-3.40: proves the case.** `tests/ui/drag-backlog-list.spec.ts`:
- "…X moved to between B2 and B3 with the side highlight on B2 is placed after B2":
  - the Given is asserted by `expectOwnListGiven`: B1, X, B2, B3, and U Active between B1 and X;
  - ghost order B1, B2, X, B3, and the line on B2/after;
  - the request names `{anchorId: B2, side: 'after'}`;
  - X is saved Backlog with no workphase, and the column reads B1, B2, X, B3.
- "…set back down in its own Backlog slot with the side highlight on B1 saves B1/after, so it now sorts before U": the request names B1/after, B1 < X < U on the server, and the column is unchanged.
- "…a card alone in the Backlog list, picked up and set back down in its own slot, writes nothing": no write, and X is unchanged.

**DRAG-3.41: proves the case.** `tests/ui/drag-band-contracts.spec.ts`, the loop "DRAG-3.41: done release at {top | bottom | D1 | D2} has no positional bands or anchor and reserves the newest completion at the top".
- Given D2, D1 is asserted.
- No divider and one zone, `h + gap` tall, ending at or above D2's top.
- The ghost first: X, D2, D1.
- The body is exactly `{status: 'done'}` at every aim.
- X is saved with no workphase and no position, its `completedAt` is past the last stamp, and the column reads X, D2, D1.
- The empty-column sentence is DRAG-3.33's, by reference.

**DRAG-3.42: proves the case, through the tests below together.**
- **Backlog paragraph:** `tests/ui/drag-backlog-list.spec.ts`, "DRAG-3.42: a Backlog list of {2 cards | 1 card} reserves two zones outside its list; hovering never changes its height, and a lock collapses the reservation":
  - the zones sit above the first card and below the last, each `(h + gap) / 2` with two cards;
  - the dividers sit `h` in from each edge, or `(h + gap) / 2` with one card;
  - hovered, the zones go and the ghost row comes, with the height equal;
  - on a lock, the list returns to its height before the drag.
- **Done paragraph:** `tests/ui/drag-band-contracts.spec.ts`, "DRAG-3.30, DRAG-3.32, DRAG-3.42: exact Board reservations and dividers collapse in layout when locked in {column | sub-row | Descendants} and return at Board":
  - one zone, `h + gap`, above D2, with no dividers;
  - hovered, the ghost is first (X, D2, D1) with the height equal;
  - on a lock, the list returns to its baseline height.

**DRAG-3.43: proves the case.** `tests/ui/drag-backlog-list.spec.ts`, the loop "DRAG-3.43: {a Backlog list with cards reads "Move Top" and "Move Bottom" | an empty Backlog list reads "Move to Backlog"}, the Done list "Move to Done", and each gives way to the ghost".
- Both lists' contents are asserted as the Given.
- The labels: "Move Top" and "Move Bottom" with exactly two `^Move ` labels, so the middle band has none; or one "Move to Backlog".
- "Move to Done" with cards and without.
- Hovering each list draws the ghost and leaves no labels.

**DRAG-4.42: proves the case, through the tests below together.** `tests/ui/drag-attach-placement.spec.ts`:
- **First Given:** "DRAG-4.42, DRAG-4.38: B04 the Done Card under the cursor, not beside the ghost, zooms in with no side highlight, and its immediate last-child attach preserves sibling positions":
  - X is popped in, with the ghost first: X, Newer, P;
  - no shuffle and no line over Newer, nor during the dwell on P;
  - the candidate is `descendants:P` in phase `dwell` with no cue, then phase `cue` with the cue drawn on P;
  - then the zoom;
  - the exact attach `{parentId: P, isAttached: true, anchorId: S2, side: 'after'}`, with X last among P's Stubs.
- **Second Given:** "DRAG-4.42: a Card already in the Done list, picked up there, zooms into the Card under the cursor with no shuffle or side highlight, and attaches last among its Stubs". It asserts the same clauses for X picked up in the list (X, P1, P2), zooming into P2.

**DRAG-6.33: proves the case at the internal layer, in approved category 2** (the ordinal preview).
- `client/src/components/workflow/placement.test.ts`, "DRAG-6.33: Board layer — the Done list previews no positioned insert in any band, whatever the item's own position": a release in any band of the Done list previews `{status: 'done', slot: 'existing'}`.
- `client/src/components/workflow/itemListOps.test.ts`:
  - "DRAG-6.33: draws an Active item carried to the Done list before the items already completed there": with that placement standing, the list reads x, d2, d1, so X is first, before D2;
  - "DRAG-6.33: draws an item with no completedAt first in the Done list, where the server will stamp it, and keeps it there once it is stamped": still x, d2, d1 after the stamp.
- **The pending marker:** the directory's `AGENTS.md` says the ghost is a Placement and becomes the pending marker on release, so both read this one selector.
- **Approval:** the `itemListOps.test.ts` mapping is approved outright (Phase 5's pass). Nathan kept the `placement.test.ts` stamp (Triage, 7b).

**DRAG-6.34: proves the case.**
- Tests in `tests/ui/drag-backlog-list.spec.ts`:
  - the DRAG-3.36/DRAG-6.34 loop;
  - "DRAG-3.37, DRAG-6.34: an Active Card released in the Backlog list's middle band keeps its position, between B1 and B2";
  - "DRAG-3.37, DRAG-6.34: a Done Card released in the Backlog list's middle band previews and lands last, after B2".
- Each asserts the painted order three times: before the release, while held with `data-pending="true"` (`releaseWhilePending`), and after the answer:
  - top band: X first;
  - bottom band: X last;
  - middle band: X between B1 and B2;
  - D in the middle band: after B2.

**DRAG-7.36: proves the case.** `tests/ui/drag-7-hierarchy-modal.spec.ts`, the loop "DRAG-7.36: with P {Active, R's branch is | in the Done column, every row of the section and the modal is} drawn as done, and the overflow row draws no done look".
- The Given is asserted: P's status, and every row's own status (active, except R done).
- **Section:** R is done, and A, Q, T and B are done only when P is.
- **Overflow row:** visible, with no `data-done` on it or inside it.
- **Modal:** R, R1, R1a and R2 are done, and A, Q, T and B only when P is.
- The read is `expectDoneLook`, whose header says it reads the `data-done` attribute the app sets.

**TC-6.21: proves the case.** `tests/ui/item-positioning.spec.ts`, "TC-6.21: the Done column lists its items by when they were completed, newest first".
- The completion stamps are asserted to rise strictly, D2 < D3 < D1, before the board opens.
- The list reads D1, D3, D2.
- All three positions are null.

**TC-6.22: proves the case at the internal layer, in approved category 2** (the tie-break). Nathan approved the mapping (the plan's 7f stop). `client/src/components/workflow/itemListOps.test.ts`, "TC-6.22: breaks an exact completedAt tie by createdAt, newest first":
- with B created before C, the list reads c, b, a;
- with C created before B, it reads b, c, a.

**TC-7.25: proves the case.** `tests/ui/drag-backlog-list.spec.ts`, "TC-7.25: X released on the Backlog list's {top | bottom} band is anchored {before B1 and saved at 1.5 | after B2 and saved at 3.5}".
- The Given is asserted: the status and position of each of Z, B1, A, B2, Y and X, and the list reading B1, B2.
- The exact request with its anchor and side.
- X saved Backlog, with no workphase, at 1.5 or 3.5, the Then's own values.

**BCU-8.4: proves the case.** `tests/ui/board-status-lists.spec.ts`, "BCU-8.4: the Backlog column lists the workflow's Free Backlog items in its order, and the Done column its Free Done items newest completion first".
- The Given is asserted: the completion order d1 < d3 < d2, and the Stub's attachment.
- Backlog reads b2, b1, b3, and Done reads d2, d3, d1.
- s is inside its Card, and r is on no board of WF.

**ATT-1.24: proves the case.** `tests/ui/stub-done-look.spec.ts`, "ATT-1.24: Stubs whose effective status is Done are drawn as done, and Backlog and Active ones are drawn alike, plain".
- The Given is asserted: each row's own status, and each Card visible in its column.
- `expectDoneLook` checks each row is visible, so each list is expanded, and that the rows are flat.
- S1, S1a, D1 and D2 are done.
- S2, K1 and K2 are plain, which is "drawn alike" as far as the done look goes.

**ATT-1.26: proves the case at the internal layer, on Nathan's approval of the mapping** (Triage, 7d weighing). `client/src/components/workflow/itemWriteReconciliation.test.ts`, the `it.each` in "ATT-1.26: an older answer for a Stub can't undo the look a later parent status write gives it":
- Both Givens are run, Active → Done with C's answer carrying `active`, and Done → Active with it carrying `done`, each in both answer orders.
- Asserted each time:
  - P ends `to`;
  - P's attached children read S, C;
  - C, G and S read `to` by `effectiveStatusReader`, including when C's older answer lands last.
- G reads `to` only if it is under C's chain up to P.
- Together, the two Givens rule out a pass from a wrong starting state.
- **Not asserted:** "P is in the Done column" and "P ends Active, in a workphase column" are asserted only as P's status. The column follows from status by BCU-8.4's rule, which is proved at the surface. See Test Quality Concerns.

### Scope cases that stay Open (7)

**DRAG-1.38: Open. Proved apart from the deferred clauses.**
- **Proved at the surface:** `tests/ui/drag-locked-contexts.spec.ts`:
  - "DRAG-1.38: X locked in a short Backlog list rests in its empty body…", the Backlog half:
    - the rest point is checked to lie more than 120 px below the list box;
    - `expectFollowing`;
    - locked in `status:backlog` for 3 × `popDelayMs`;
    - held sideways at the column's edge;
    - a release commits B2/after, the named neighbor.
  - "DRAG-1.38: X popped into a short Done list from Todo rests in its empty body…": the same checks, and the exact `{status: 'done'}` on release.
- **The pop-out at the gap:**
  - Backlog: `tests/ui/drag-backlog-list.spec.ts`, "DRAG-1.38, DRAG-3.37: B1, popped out…";
  - Done: `tests/ui/drag-attach-placement.spec.ts`, "DRAG-1.38, DRAG-4.43: a pop-out of the Done column while the cue runs on P1…".
- **No test asserts these, all deferred by Nathan** to Drag Automation Hardening, "Epic 4 Story 2 — surface tests deferred for their cost":
  - a Backlog column holding only X, the carried card following up and down;
  - the Done column with X a card already in it, resting in and released in the empty body, where nothing is written.
- **Partial internal carriers:** `popSession.test.ts` "DRAG-1.38: the %s list holds over its outer body…" (approved, clock logic). `dragStructure.test.ts` and `dragOverlayGeometry.test.ts` "DRAG-1.38: …" have no approval, and approving them would close nothing.

**DRAG-1.39: Open.** Proved:
- B and D each start at Column layer in their own list: `tests/ui/drag-locked-contexts.spec.ts`, "DRAG-1.39: B picked up in the Backlog list and D in the Done list each start at Column layer, in their own list". It asserts `data-drag-context` `status:backlog` or `status:done` and `locked`. "Its context is its own list's box" matches wiki §1's wording for these columns.
- The Stub S starts at D's Descendants layer and pops out into the Done list as a Free Card: `tests/ui/drag-5-stub-detach.spec.ts`, "DRAG-1.39, DRAG-5.22: B24 detaching in the Done column previews and saves the newest Free completion without an anchor". It asserts the pickup context `descendants:P`, then `status:done`, the `short-card` form and X in the Done list. `NO_POP` rules out a path through Board.

No test asserts "X zoomed into B's Descendants from the Backlog list, popped out, lands in the Backlog list". Deferred by Nathan, with DRAG-4.41's zoom, to Drag Automation Hardening.

**DRAG-3.44: Open. No surface test.** Deferred whole by Nathan, to Drag Automation Hardening.
- **Partial carriers, none approved:**
  - `client/src/components/workflow/itemListOps.test.ts`, the describe "DRAG-3.44: the carried Stub reads by where its ghost is";
  - `client/src/components/KanbanCard.test.tsx`, "DRAG-3.44: draws the carried copy in its Stub form…".
- **Not asserted:**
  - the ghost row's look at each step;
  - "at every point the ghost and the carried copy are drawn alike".
- 7b's "can't tell" on which input the drag gives the reader also stands.

**DRAG-4.41: Open.** Deferred by Nathan to Drag Automation Hardening.
- **Proved:** `client/src/components/workflow/popSession.test.ts`, "DRAG-4.41: in the Backlog list the zoom keys on the named relation as in any column…" (approved, clock logic). With B1/after or B2/before named and the cursor below both, X enters the named Card's Descendants.
- **Not asserted:**
  - the cue running on B1;
  - the stages and resets as in DRAG-4.20–4.22;
  - "a release before the cue completes commits the reposition by the named neighbor".

**DRAG-4.43: Open.** Proved:
- **Bullet 1, bullet 2 and the invalid-target clause:** `client/src/components/workflow/popSession.test.ts`, approved as clock logic:
  - "DRAG-4.43: moving onto another Card mid-cue starts a fresh dwell on it";
  - the `it.each` "over %s the cursor is over no Card…": the ghost, the gap and the empty body;
  - "a Card with no registered region, an invalid target, never starts the dwell".
- **Bullet 3:** `tests/ui/drag-attach-placement.spec.ts`, the loop "{DRAG-4.43: a cancel | DRAG-1.38, DRAG-4.43: a pop-out of the Done column} while the cue runs on P1 clears it, and nothing is left counting". Over a whole hold: no cue, and no drag machine or no zoom phase; no write; X unchanged.
- **The dwell release, for X from another column:** "DRAG-4.43: X popped into the Done list from Todo, released at the dwell on P1 before a zoom, writes status done and attaches nothing".

**Not asserted, all deferred by Nathan to Drag Automation Hardening:**
- the dwell release for a card already in the list, which writes nothing;
- the release at the cue, for both origins.

The invalid-target clause rests on the pop machine's not counting a Card with no region. That a Cycle-forming Done Card gets no region is `dragStructure.ts`'s, held by the DRAG-1.7 tests. I carry it as covered, as the 7d passes did.

**ATT-1.25: Open.**
- Held off by Nathan's ruling, routed to Story 4's Inbound deferrals.
- The 7d case gap stands: the When names a status write that isn't a drag, which the board doesn't have. Wiki item-sheet's Open questions leave unsettled whether the Sheet shows or sets an item's status.
- **Partial internal carrier:** `client/src/components/workflow/itemWriteReconciliation.test.ts`, "ATT-1.25: a parent's status write shows on its Stubs when its answer lands, with no reload", with no approval.
  - It doesn't assert P in the Done column, the Given, or the rows as drawn.
  - "Neither write changes C, C1 or S on the server" is ATT-1.21's.

**ATT-1.27: Open.**
- **Proved:** `tests/ui/stub-done-look.spec.ts`:
  - "ATT-1.27: P released on the Done column draws its Stubs S1 and S2 as done…": S1 and S2 done while P is `data-pending` with its answer held, and still done after the answer;
  - "ATT-1.27: E released from the Done column in a workphase column's middle band draws its Stub W plain…": the Given has W done; W is plain while pending and after the answer.
- **Not asserted:** the V Given, a Stub released under Done Card D. Deferred by Nathan to Drag Automation Hardening.
- `itemListOps.test.ts` "ATT-1.27: …" reads V's preview but not "stays done when the answer lands", and has no approval.

### Cases the range touched outside Scope: each status stands

- **DRAG-3.28: Automated stands.** Its Then was trimmed to the Done half, and its link repointed to DRAG-6.33. `tests/ui/drag-band-contracts.spec.ts`, "DRAG-3.28: popping into the Done column previews and commits the newest completion without an anchor", asserts:
  - the pop-in to `status:done`;
  - X, D2, D1 before the release;
  - the exact `{status: 'done'}`;
  - X saved with no position and no workphase;
  - X, D2, D1 after the release.
- **DRAG-3.29: Automated stands.** Its Then was trimmed. `tests/ui/drag-band-contracts.spec.ts`, "DRAG-3.29: an own Done-list ghost stays D1/X/D2 through up/down moves and set-down writes nothing", asserts:
  - the Given D1, X, D2 before the pickup;
  - the ghost held through three moves;
  - the neighbors' boxes unchanged;
  - no write, and the items unchanged.
- **DRAG-3.30: Automated stands.** Its Then was trimmed. The band-contracts loop above asserts:
  - the workphase and sub-row zones, `(h + gap) / 2`;
  - the empty zone, `h`;
  - hovering: the ghost present, the height equal, the labels gone;
  - on a lock: every other region back to its baseline, and the locked one gaining only its ghost row;
  - the pop-out restoring the reservation.

  `tests/ui/drag-column-bands.spec.ts`'s two DRAG-3.30 tests are unchanged.
- **DRAG-3.31: Automated stands.** Its Then was trimmed. `tests/ui/drag-band-contracts.spec.ts`, "DRAG-3.31: labels distinguish the empty region name from the Done and Backlog lists' and yield to its ghost", asserts:
  - "Move Top" and "Move Bottom", with exactly two labels in Todo;
  - "Move to Empty display";
  - hovered, the ghost visible, no labels, and every zone zero height.
- **DRAG-3.32: Automated stands.** Its Then changed. The band-contracts loop asserts:
  - two dividers on the positional regions;
  - none on the empty region or the Done list;
  - no visible divider once locked.
- **DRAG-3.33: Automated stands.** Only its links changed; the empty Done and empty Backlog geometry is asserted by the empty-list loops in both specs.
- **DRAG-3.34: Automated stands.** Its tests changed only by the `gapBeside` helper swap, which gives the same gaps, and a title's wording.
- **DRAG-3.35: Automated stands.** Its Then was trimmed. `client/src/components/workflow/dragBands.test.ts` is an existing pointer, treated as approved:
  - "DRAG-3.35, DRAG-3.15: switches exactly at the boundaries…";
  - "DRAG-3.35: moves with the shortCard height…";
  - "DRAG-3.35: the Done list has no dividers, whatever its card count";
  - "DRAG-3.35: with two or more cards, each dead zone is (heightPx + gapPx) / 2 tall…".

  Together they assert every remaining clause. See Test Quality Concerns for the Playwright ID.
- **DRAG-4.38: Automated stands.** B04 was reseeded, an assertion change, so I dissected it. "DRAG-4.42, DRAG-4.38: B04 …", both variants, asserts:
  - the exact attach requests;
  - X with P as parent, attached, no workphase, `completedAt` null, in the `attached-siblings` scope;
  - P, S1 and S2 unchanged;
  - the saved and painted orders, S1, S2, X or X, S1, S2.
- **DRAG-5.19: Automated stands.** Its Then was revised in 7c.
  - **The Backlog bands:** `tests/ui/drag-stub-column-drops.spec.ts`, "DRAG-5.19: a Stub released in a Backlog list's {top|middle|bottom} band…":
    - the Given is asserted: X Attached to P, own status `backlog`, and the list reading B1, B2;
    - the band is asserted before the release;
    - the exact body is `{isAttached: false, status: 'backlog'}`, plus B1/before or B2/after, or no anchor for the middle;
    - X is saved with P as parent, detached, Backlog, with no workphase.
  - **The Done list:** "DRAG-5.19, DRAG-5.24: releasing a Stub on the Done list detaches it with that list's status".
  - The rest of the Then is unchanged and settled.
- **DRAG-5.22: Automated stands.** Its expected order changed, so I dissected it. "DRAG-1.39, DRAG-5.22: B24 …" asserts:
  - the Given;
  - the exact `{isAttached: false, status: 'done'}`;
  - X with P as parent, detached, Done, no workphase, no position, and `completedAt` past Q's;
  - X, Q, P before and after: the newest completion first.
- **TC-7.24: Automated stands.** Only the wording of its When changed. `server/tests/routes/items.status.test.ts`, "TC-7.24: a status-only move to Backlog keeps the item's position, and gives one with none the append fallback", asserts:
  - the Given;
  - X at exactly 2.37 with no workphase;
  - D at 7.

## Coverage Report Findings

- **Lost coverage:** none.
- **Manual cases a running test carries:** none.
- **Status disagreements:** none.
- **Stale Automation lines (4).** Each write takes `tests/ui/drag-backlog-list.spec.ts` off the line. No test in that file carries these cases now; it carries the cases that replaced their Backlog halves.

| Case | Automation line after the write |
|---|---|
| DRAG-3.28 | `tests/ui/drag-band-contracts.spec.ts`, `client/src/components/workflow/placement.test.ts` |
| DRAG-3.29 | `tests/ui/drag-band-contracts.spec.ts` |
| DRAG-3.30 | `tests/ui/drag-band-contracts.spec.ts`, `tests/ui/drag-column-bands.spec.ts` |
| DRAG-3.31 | `tests/ui/drag-band-contracts.spec.ts` |

**Status and Automation-line writes from this review's verdicts above** (each Open → Automated):

| Case | Automation line |
|---|---|
| DRAG-3.36 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-3.37 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-3.38 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-3.39 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-3.40 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-3.41 | `tests/ui/drag-band-contracts.spec.ts` |
| DRAG-3.42 | `tests/ui/drag-backlog-list.spec.ts`, `tests/ui/drag-band-contracts.spec.ts` |
| DRAG-3.43 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-4.42 | `tests/ui/drag-attach-placement.spec.ts` |
| DRAG-6.33 | `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/workflow/placement.test.ts` |
| DRAG-6.34 | `tests/ui/drag-backlog-list.spec.ts` |
| DRAG-7.36 | `tests/ui/drag-7-hierarchy-modal.spec.ts` |
| TC-6.21 | `tests/ui/item-positioning.spec.ts` |
| TC-6.22 | `client/src/components/workflow/itemListOps.test.ts` |
| TC-7.25 | `tests/ui/drag-backlog-list.spec.ts` |
| BCU-8.4 | `tests/ui/board-status-lists.spec.ts` |
| ATT-1.24 | `tests/ui/stub-done-look.spec.ts` |
| ATT-1.26 | `client/src/components/workflow/itemWriteReconciliation.test.ts` |

The seven Open Scope cases keep `—` on their Automation lines.

## Stamps to Add

None. Every test this review counts already carries the IDs it covers. 7d's stamps (DRAG-1.38 on two tests, DRAG-1.39 on B24) are in the titles at HEAD.

## Review Log Answers

**Phase 4, first pass (Test Reviewer):**
- **DRAG-6.34, the pending marker:** resolved by `releaseWhilePending`, confirmed on `f4e8d490`.
- **DRAG-3.42's Done half:** resolved by Phase 5's band-contracts loop.
- **DRAG-1.38:** resolved by 7d's surface tests, apart from the clauses Nathan deferred. Still Open.
- **DRAG-4.41:** still open, deferred by Nathan to Drag Automation Hardening.
- **Case gaps on DRAG-3.35, 3.29, 3.31 and 3.32:** resolved by 7c's trims. Each Then now leaves the Backlog column to DRAG-3.36–3.43.
- **Proposed mappings for DRAG-1.38's `dragStructure.test.ts` and `dragOverlayGeometry.test.ts`:** not approved (Nathan: surface tests first), and moot, since the case is Open on its deferred clauses.
- **IDs `drag-backlog-list.spec.ts` no longer carries:** DRAG-3.27 and 6.32 were deleted in 7c. The four stale lines are under Coverage Report Findings.

**Phase 5, first pass (Test Reviewer):**
- **TC-6.21's Given, DRAG-3.29's Given:** resolved, confirmed on `6b7551b0`.
- **DRAG-4.42's second Given:** resolved by 7d's test.
- **DRAG-4.43's cancel clause:** resolved by 7d.
- **DRAG-4.43's release clause:** resolved for X from another column at the dwell. The rest was deferred by Nathan.
- **The `drag-column-bands.spec.ts` DRAG-3.26 test:** resolved; deleted in 7b.
- **TC-6.22's mapping:** resolved; approved, and Automated here.
- **The note on DRAG-3.28's link to DRAG-6.11:** resolved; it now points to DRAG-6.33.
- **B04's optional Simplify:** declined by Nathan.

**Phase 7b, first pass (Test Reviewer):**
- **Part A:** resolved as proposed. Nathan kept the `placement.test.ts` DRAG-6.33 stamp, and DRAG-6.33 is Automated here.
- **ATT-1.24:** resolved by a surface test.
- **DRAG-7.36's gaps:** resolved by a surface test.
- **The `line-through` precision point:** resolved; the Vitest tests read `data-done`, confirmed in 7d.
- **ATT-1.25:** still open, routed to Story 4.
- **ATT-1.26's internal mapping:** approved by Nathan; Automated here.
- **ATT-1.27's gaps:** resolved apart from the V Given, which is deferred.
- **DRAG-3.44's gap, its can't-tell, and the proposed untagged projection test:** still open. The case is deferred whole, and no mapping is approved.

**Phase 7d, first batch:**
- **ATT-1.24's can't-tell:** resolved; `expectDoneLook` asserts each row visible.
- **DRAG-4.43's surface gaps:** resolved in part. The rest are carried by `popSession.test.ts` or deferred.
- **The pop-out test's Simplify:** taken.
- **ATT-1.25's case gap:** still open, in Story 4's Inbound deferrals.

**Phase 7d, second batch, and the `expectDoneLook` confirmation:** nothing open beyond the deferred clauses listed above.

**Code Reviewer, 7d stop, Consider items 4 and 5** (the `settleOnBandOf` and shared `releaseHeld` helpers): still open, taken into Phase 8's fix batches (Triage).

## Proposed Internal Mappings (need approval)

None. No unapproved internal carrier would close a clause that an Open Scope case still lacks:
- DRAG-1.38's two `it.each` tests;
- DRAG-3.44's tests;
- ATT-1.25's test;
- ATT-1.27's test.

## Proposed Manual (need approval)

None.

## Proposed Reopenings (need approval)

None.

## Gaps

Each Open Scope case, and what no test asserts:
- **DRAG-1.38:** a Backlog column holding only X; the Done column with X already in it, resting in and released in the empty body. Deferred, Drag Automation Hardening.
- **DRAG-1.39:** X zoomed into B's Descendants from the Backlog list, then popped out. Deferred, Drag Automation Hardening.
- **DRAG-3.44:** every clause at the surface, and "the ghost and the carried copy are drawn alike" at any layer. Deferred whole, Drag Automation Hardening.
- **DRAG-4.41:** the cue on B1; the stages and resets; the release before the cue completes. Deferred, Drag Automation Hardening.
- **DRAG-4.43:** the release before a zoom for a card already in the list; the release at the cue, for both origins. Deferred, Drag Automation Hardening.
- **ATT-1.25:** the whole Then at the surface. It's a case gap: the When names a write the board doesn't have. Routed to Story 4.
- **ATT-1.27:** the V Given. Deferred, Drag Automation Hardening.

No new test gap was found among the tests this review counts.

## Duplication

Reported, not judged:
- **Internal tests carrying an ID beside a surface test that covers the whole case.** They are unmapped and stay off the Automation lines:
  - DRAG-3.36 and 3.37: `dragRequest.test.ts`;
  - DRAG-3.39 and 3.40: `placement.test.ts`;
  - DRAG-6.34: `placement.test.ts`;
  - DRAG-3.42: `dragBands.test.ts` and `StatusColumn.test.tsx`;
  - DRAG-3.43: `StatusColumn.test.tsx`;
  - DRAG-4.42: `dragCollision.test.ts` and `popSession.test.ts`;
  - DRAG-7.36: `HierarchyModal.test.tsx` and `KanbanCard.test.tsx`;
  - ATT-1.24: `KanbanCard.test.tsx` and `itemListOps.test.ts`;
  - TC-6.21: `itemListOps.test.ts`.
- **The empty Backlog list's one zone and "Move to Backlog" label** are asserted in three places:
  - `drag-backlog-list.spec.ts`'s "DRAG-3.33, DRAG-3.35, DRAG-3.38: …" loop;
  - the empty variant of its DRAG-3.43 loop;
  - `drag-band-contracts.spec.ts`'s "DRAG-3.31: labels distinguish…".
- **The Done list's "Move to Done" label** is asserted by the DRAG-3.43 loop, the "DRAG-3.31, DRAG-3.33: empty Done list…" loop and the "DRAG-3.31: labels distinguish…" test.
- **A Done-list release previewing and landing X first with `{status: 'done'}`** is asserted by:
  - the DRAG-3.41 loop;
  - "DRAG-3.28: popping into the Done column…";
  - the DRAG-1.38 Done test;
  - "DRAG-4.43: X popped into the Done list from Todo…".

  DRAG-6.33's Vitest tests hold the same order.
- **TC-7.25 and DRAG-3.36** both assert the top and bottom bands' anchors, on different Givens (the interleaved positions and the saved numbers are TC-7.25's).
- **DRAG-5.19's new Backlog-band loop** repeats DRAG-3.36 and 3.37's band meanings for a Stub.

## Test Quality Concerns

Each concerns a test still counted. Each goes to Triage, leaning to defer.

1. **IDs that claim no clause of a trimmed Then.** These are title-only fixes for the QA Engineer, then a living-docs handoff. No status changes.
   - **DRAG-3.35** on `tests/ui/drag-backlog-list.spec.ts`, "DRAG-3.33, DRAG-3.35, DRAG-3.38: an empty Backlog list's one-zone height…". The trimmed DRAG-3.35 Then is about a workphase column with two or more cards, plus the Done list's dividers. The test asserts an empty Backlog list, which is DRAG-3.33's and 3.38's. Once the ID is dropped, DRAG-3.35's Automation line loses `tests/ui/drag-backlog-list.spec.ts` and stays Automated on `dragBands.test.ts`.
   - **DRAG-3.31** on `tests/ui/drag-band-contracts.spec.ts`, the "DRAG-3.31, DRAG-3.33: empty Done list…" loop. Its only DRAG-3.31 assertion is the empty Done list's "Move to Done", now DRAG-3.43's. DRAG-3.31 stays carried by "DRAG-3.31: labels distinguish…".
   - **`client/src/components/workflow/dragRequest.test.ts`, "DRAG-3.29, DRAG-3.34: a card set back down in its own Backlog or Done list, naming no anchor, is identity…".** Its Backlog half is now DRAG-3.37 and 3.40's. No clause contradicts the Then, so it stays as it is unless the file is touched.
2. **ATT-1.26** (`itemWriteReconciliation.test.ts`):
   - "P is in the Done column" and "P ends Active, in a workphase column" are read only as P's status. One line each would assert the list: `getStatusItemsFrom(end.items, 'done')` and `getWorkphaseItemsFrom(end.items, 'todo')`.
   - The starting reading of C, G and S isn't asserted before the folds.
   - Neither changes the verdict.
3. **Small Given reads not made before the When.** The outcome can't pass from a wrong start either way:
   - DRAG-3.41's loop and "DRAG-3.28: popping into the Done column…" don't read X's Active, in-workphase state;
   - "DRAG-3.31: labels distinguish…" doesn't read Todo's two cards.
4. **Cost.** No test here shows a signal the authoring passes didn't already weigh. Those verdicts were all Keep, or the Simplify that was taken, and I didn't re-time the green run.

## Uncatalogued Tests

These exist for the gate, or support a case without matching a rule of their own. None is forced into a mapping:
- **Phase 3 groundwork:**
  - `client/src/components/workflow/dragPickup.test.ts` (all);
  - `client/src/components/workflow/HierarchyModalContext.test.ts` (all);
  - `client/src/components/WorkphaseManagerPanel.test.tsx` (all).

  Nathan ruled the related Triage items to be implementation.
- `client/src/components/workflow/dragRegions.test.ts`, "the card lists by kind" (`offersNoPlacement`, `boundedByOuterBody`), and the retitled "finds the column under a Card…".
- `client/src/lib/effectiveStatus.test.ts` (all), supporting ATT-1.24–1.27, with STAT-7's own surface tests.
- **`client/src/components/workflow/itemListOps.test.ts`:**
  - "reads no row's own `effectiveStatus`…";
  - "reads the carried item at a Card's Descendants layer by the parent its projection resolves to…";
  - "lists the Backlog in the workflow's order, by position";
  - "a Backlog item previewed in the Backlog list is drawn where its kept position falls…";
  - "leaves a Stub out of the Backlog and Done lists…".
- `client/src/components/KanbanCard.test.tsx`, "draws it as done in the static rows under the hierarchy modal's backdrop too", a variant of ATT-1.24's section that the Then doesn't name.
- `client/src/components/StatusColumn.test.tsx`, "at Board layer a populated Done list reads "Move to Done" in one zone".
- The `scripts/check-docs/*.test.mts` changes, which are tooling.
- `server/tests/contracts/compatibilityCases.ts`: the corpus names lost their IDs (7e). The corpus doesn't count for coverage.

## Candidate New Cases

None. The real scenarios the range's tests exercise all have cases, or were ruled implementation by Nathan:
- two items previewed into the Done list at once;
- a ghost over the depth cap read as done.

## Totals

The coverage report's totals, with this review's 18 Open → Automated applied (P0 10, P1 5, P2 3):

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
| -------- | --------: | ---: | -----: | ------: | ---------: | ----: |
| P0       |       177 |   12 |      0 |       0 |          0 |   189 |
| P1       |       272 |   25 |      6 |       4 |          0 |   307 |
| P2       |        91 |    3 |      4 |       1 |          0 |    99 |
| Total    |       540 |   40 |     10 |       5 |          0 |   595 |

## Follow-up

The one round the coverage review leaves, written by the Reconciler on HEAD `644670bf`, tree `24474063222b39c3207779202433435366b72441`. The coverage report run on that tree finds no lost coverage, no `Manual` case a running test carries, no status disagreement and no unread field, and one stale Automation line (DRAG-3.35, below). Its totals before these writes were Automated 539, Open 41, Manual 10, Planned 5, of 595.

The verdicts below are in the plan's Review log (`docs/planning/epic-4-stories/story-2-board-under-status-model.md`), under the headings named. The Test Reviewer ran its dissection and confirming pass fresh for each fix batch (Phase 8's batches 6 and 7), not by continuing the coverage review's own session.

### Written at first: 17 cases, not 18

The review's writes table lists 18 cases. The first Reconciler pass wrote 17 and left TC-6.22 `Open`: no ruling of Nathan's approved its `itemListOps.test.ts` mapping (the plan's Review log, "Test Reviewer, the close's coverage review", Disposition).

### TC-6.22, written on Nathan's approval

`Open` → `Automated`, on `client/src/components/workflow/itemListOps.test.ts`. Nathan approved the mapping on 2026-12-10 (the plan's Triage, "Phase 8, TC-6.22's mapping"). The review proved the case at the internal layer, in the README's approved category 2 (Coverage Mapping, above), and its test, "TC-6.22: breaks an exact completedAt tie by createdAt, newest first", is unchanged since.

### The six cases the fix batches settled

Each is `Open` → `Automated`. The gaps they close are this review's Gaps section.

| Case | Automation line | Verdict, with its tree id |
|---|---|---|
| DRAG-1.38 | `tests/ui/drag-locked-contexts.spec.ts`, `tests/ui/drag-backlog-list.spec.ts`, `tests/ui/drag-attach-placement.spec.ts` | "Test Reviewer, Phase 8 batch 6, dissection of the new tests", tree `0db5923b244710bb93c22fffd7b13e56a380e3fc`: "Proves the case (every clause, with the earlier carriers)". Its confirming pass on `1589ded9eece3011987ed4a38adc80def5e64688` rewords one title and finds no regression. |
| DRAG-1.39 | `tests/ui/drag-backlog-list.spec.ts`, `tests/ui/drag-locked-contexts.spec.ts`, `tests/ui/drag-5-stub-detach.spec.ts` | The same dissection (`0db5923b`), "Proves the case (every clause, with the earlier carriers)", and the same confirming pass (`1589ded9`): no regression. |
| DRAG-4.43 | `tests/ui/drag-attach-placement.spec.ts`, `client/src/components/workflow/popSession.test.ts` | The same dissection (`0db5923b`), "Proves the case (every clause, with the earlier carriers)". The confirming pass (`1589ded9`) keeps every clause. |
| DRAG-4.41 | `tests/ui/drag-backlog-list.spec.ts`, `client/src/components/workflow/popSession.test.ts`, `client/src/components/workflow/useBoardDnd.test.ts` | "Test Reviewer, Phase 8 batch 6, dissection of DRAG-4.41's clock tables", tree `db06f26d163ee2f7fa086617d7c151a402a36c36`: "proves the case, whole". It rests on the surface tests, whose three gaps the confirming pass on `1589ded9` found closed, and on the clock tables in form (b), which Nathan chose. |
| DRAG-3.44 | `tests/ui/stub-done-look.spec.ts` | "Test Reviewer, Phase 8 batch 7, confirming pass", tree `63d0123e6f23248ac54c69a4bbb4d0f102a292b2`: "proves the case whole", after the dissection on `3724e7431f9e14972a385b7f6da286ebcb6f7b1e`, whose two test gaps it closes. |
| ATT-1.27 | `tests/ui/stub-done-look.spec.ts` | "Test Reviewer, Phase 8 batch 7, dissection of the new tests", tree `3724e743`: "Proves the case (now whole)". The confirming pass on `63d0123e` finds no regression in its three tests. |

- **Tests changed since each verdict's tree,** as the brief's diffs show:
  - DRAG-4.41, `db06f26d` to `cc4caea2`, `popSession.test.ts` only: a comment, a describe title, two renamed locals, and the key literal `'status:backlog'` spelled `statusRegionKey('backlog')`, which returns `` `status:${status}` `` (`client/src/components/workflow/dragRegions.ts`).
  - DRAG-1.38, 1.39 and 4.43, `1589ded9` to HEAD: `drag-attach-placement.spec.ts`, `drag-backlog-list.spec.ts` and `drag-5-stub-detach.spec.ts` are unchanged. `drag-locked-contexts.spec.ts` changed only where `emptyBodyPoint` moved verbatim to `tests/helpers/boardDragScenario.ts` and a type alias was inlined. `boardDragSurface.ts::expectDoneLook`'s `data-done` read moved into `expectDrawnDone`, and no test of these three cases calls it. `popSession.test.ts`'s changes since `1589ded9` end before the DRAG-4.43 tests.
  - DRAG-3.44 and ATT-1.27: none since `63d0123e`.
- **Internal tests left off the lines,** since the surface tests cover the whole case and the Test Reviewer proposed no mapping: DRAG-1.38's `popSession.test.ts`, `dragStructure.test.ts` and `dragOverlayGeometry.test.ts`; DRAG-3.44's `KanbanCard.test.tsx` and `itemListOps.test.ts`; ATT-1.27's `itemListOps.test.ts`.
- **DRAG-4.41's two client files** are tests of a drag clock's logic, the README's category approved outright.

### The coverage report's stale line

DRAG-3.35's Automation line loses `tests/ui/drag-backlog-list.spec.ts` (no running test in it carries the case, since the Test Quality Concerns' title fix), leaving `client/src/components/workflow/dragBands.test.ts`. It stays `Automated`: the report's ID-to-files map shows `dragBands.test.ts` carries it.

### Still `Open`

ATT-1.25 stays `Open`, routed to Story 4 as this review had it: its When names a write the board doesn't have.

### Totals after these writes

The coverage report's totals, with these 7 `Open` → `Automated` writes applied (P1 6, P2 1):

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
| -------- | --------: | ---: | -----: | ------: | ---------: | ----: |
| P0       |       177 |   12 |      0 |       0 |          0 |   189 |
| P1       |       278 |   19 |      6 |       4 |          0 |   307 |
| P2       |        91 |    3 |      4 |       1 |          0 |    99 |
| Total    |       546 |   34 |     10 |       5 |          0 |   595 |
