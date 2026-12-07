# Code Quality Audit — Epic 4 Story 1 (The Status Model)

**Range:** `e2e-smoke-suite-audited..1efb7355` (base `71059f4e`), 21 commits, linear, no merges. The default base is right: the tag is reachable from `main` and from this branch, and no merge brought in a newer one. **The end-commit tag `epic-4-story-1-audited` did not exist when this report was written.** Nathan tags `1efb7355` before any fix batch lands (`git tag epic-4-story-1-audited 1efb7355`).

**What the range holds:** three pieces of work, which the audit workflow puts in one range on purpose.
- The e2e-smoke-suite story's Fix Now batches 4a and 4b (3 commits: `scripts/e2e-run`, `scripts/report-catalog`, `scripts/check-docs`, `scripts/audit-scope`, `tests/helpers`, a few server and client files).
- The agent-rework tech-debt story (10 commits, almost all docs; its non-doc files are scripts and `AGENTS.md` lines).
- Epic 4 Story 1: Phase 3's schema and migration 0012, Phases 4 and 5 (the server's rules, the board's minimum), and the triage and coverage-review follow-ups (40, 155, 43 and 46 non-doc files in its four code commits).

**Scope:** 209 files to read, 873 moved lines left out. Split as the script's default (no `--config`), 23 instances:

| Pass | Instance | Files | Changed lines | Removal sites |
|---|---|---|---|---|
| Correctness | C1 / C1t / C2 | 15 / 15 / 7 | 354 / 670 / 217 | 7 / 9 / 13 |
| | S1 / S1t | 32 / 43 | 2,464 / 4,588 | 25 / 165 |
| | E2E / T | 56 / 23 | 3,167 / 381 | 10 / 8 |
| Drift | C1 / C1t / C2 | 17 / 18 / 8 | 374 / 673 / 295 | 7 / 9 / 13 |
| | S1 / S1t | 40 / 43 | 2,748 / 4,588 | 28 / 165 |
| | E2E / T | 59 / 24 | 3,195 / 382 | 10 / 8 |
| Duplication | client-src / client-tests | 20 / 17 | 478 / 763 | 20 / 9 |
| | server / E2E / T | 75 / 56 / 23 | 7,052 / 3,167 / 381 | 190 / 10 / 8 |
| File Responsibility | client / server | 22 / 44 | 1,099 / 6,854 | 18 / 159 |
| | E2E / T | 25 / 10 | 3,010 / 275 | 3 / 6 |

**Files marked read whole** (from the scope files; a drift scope adds the changed `AGENTS.md` files):
- Server source (S1): `drizzle/0012_item_status.sql`, `drizzle/meta/0011_snapshot.json`, `drizzle/meta/0012_snapshot.json`, `domain/itemStatus.ts`, `lib/effectiveStatus.ts`, `lib/itemFacts.ts`, `lib/itemHierarchy.ts`, `lib/mcpTools.ts`, `lib/workflowItems.ts`, `routes/boards.ts`, `routes/items.ts`, `schemas/items.ts`; plus `server/AGENTS.md` and `server/src/db/AGENTS.md` for drift.
- Server tests (S1t): 8 contract snapshot files, 9 contract test and case files (`boardContents`, `columnCases`, `compatibilityCases`, `compatibilityFixture`, `itemWriteCases`, `mcpStdio`, `mcpTools`, `workflowCases`, `workphaseCases`), `fixtures.ts`, `lib/{deepSeed,runMigrations,statusMigration}.test.ts`, and 11 route test files (`boards`, `columns`, `items.{attached,crossProject,hierarchy,positioning,status,workphase}`, `items`, `workflows`, `workphases`).
- Client drag layer (C1): `BoardView.tsx` and `workflow/{dragRegions,dragRequest,dragStructure,itemListOps,itemWriteReconciliation,placement,useBoardDnd,useItemManagement}.ts`. Its tests (C1t): ten test and fixture files, `placement.test.ts`, `itemListOps.test.ts` and `dragRequest.test.ts` among them.
- Client rest (C2): `api/generated.ts`, `StatusColumn.tsx`, `StatusColumn.test.tsx`; plus `client/src/AGENTS.md` for drift.
- E2E: 25 files, including the eight new `tests/api/itemStatus*.spec.ts`, `itemReparenting.spec.ts`, `workflowItems.spec.ts`, `board-status-lists.spec.ts`, `drag-backlog-list.spec.ts`, `drag-stub-column-drops.spec.ts` and `tests/helpers/{itemStatusSetup,seed,apiSurfaceState}.ts`; plus `tests/AGENTS.md` for drift.
- Tooling (T): `bruno/items/create-item.bru`, `bruno/workflows/list-workflow-items.bru`, `scripts/e2e-run/{areas.test,args.test,grep.test,reachability,run,run.test}.mts`, `scripts/report-catalog/carriers.test.mts`, `server/contracts/openapi.json`.

**How it ran.**
- **The passes ran cold,** each given only its scope file. The usage limit stopped 9 instances partway, once each. Each was resumed from its saved state through `SendMessage`, so each pass is one continuous read.
- **Coverage caveats the passes recorded:**
  - correctness-S1t and drift-S1t did not read the `.snap` files whole. They searched them for invariant breaks and read the entries each case name depends on.
  - duplication-server skipped the drizzle meta snapshots and the contract `.snap` files as generated.
  - the file-responsibility passes did not judge `generated.ts` or `openapi.json`.
  - correctness-T took Playwright's behaviour (`-x`, "No tests found") from its own knowledge and ran nothing.
  - the drift passes had no shell, so none could run a diff. They checked removal sites by searching for names that still point at what was removed.
- **Re-traced by hand against the code:** #1 to #5 (every Fix Now correctness finding), #6's comment, #20's stale body, #21's two readers, #22's copies, and the wiki bucket of each correctness finding.
- **The merge step read:**
  - Story 1's plan: Inbound deferrals, Triage, Amendments, Open questions and the Living-docs handoff, "Planned passages now built" included.
  - The coverage review `docs/audits/coverage-review-story-1-status-model.md`, for the entries cited below.
  - The roadmap's Story 5 Inbound (lines 631–650) and the Story 7 stub.
  - The Cross-Project Item Moves hardening story.
  - The archived agent-rework plan: its Deferred follow-ups are addressed to the PO, Test Planner and QA Engineer, none to this audit.
  - The wiki passages named in each correctness finding.
  - The e2e-smoke-suite story was audited and tagged, so its plan wasn't read. The other docs-only stories in the range have no code.

**Merged into an existing Triage item or coverage-review entry, not new findings:**
- A Free item moved out of a workflow keeps its workphase and position (correctness-S1 #3, correctness-E2E #5, the behavioural half of duplication-server #1): **Triage "The clear on the way out of a workflow is not built"** (ruled 2026-11-30, defer to Story 5; Amendments 2026-11-30 and 2026-12-01), and the roadmap's Story 5 Inbound (lines 634–649), which names it, TC-7.21's third clause and ATT-7.9's last clause. Item-attachment §9 and item-positioning §7.3 carry the matching `**Planned:**` passages, and the code follows the rule in force. Checked against the roadmap: the tag holds.
- The retired case IDs in `compatibilityCases.ts` (drift-S1t #8): **Triage "Won't do" F2**, and the coverage review's entries at lines 644 and 966. They are Nathan's ruling. #17 below brings evidence the ruling didn't consider for the names that misdescribe their snapshots, and nothing for the ID-only ones.
- BCU-5.14's stamp (drift-E2E note): **Triage, 2026-12-02, "leave"**. ATT-9.16's two internal tests carrying the ID (drift-C1t note): **Triage, deferred to API Test Hardening**. STAT-10.3's ID on `items.status.test.ts` (drift-S1t note): dropped by the QA Engineer's 2026-12-02 pass (Triage and handoff).
- The skipped B18 "counts nothing" (coverage review, DRAG-5.19 entry, lines 1143–1156): #20 below is a separate finding about its stale body and its comments. The entry doesn't consider either.

**Inbound deferrals** (plan lines 54–69), each done or re-routed:
- epic-4-decisions §9 (the cascade): done. Nothing in the tree names `attachedCascade.ts` or the cascade function (drift-S1).
- §12: TC-5.15's threshold derives `n` from workflow membership (TC-5.16 and TC-5.17 hold); TC-6.11 and TC-6.13 are deleted with the backfill; ATT-5.11's two halves are ATT-9.22 and ruled; ATT-1.15 and BCU-3.4 retired. All done per the handoff.
- A6 #44 and #25: done. `itemFacts.ts::itemFactsReader` is the one producer of `effectiveStatus` and `positionScope`, and `getBoardScopeItems` the one membership read (duplication-server, Informational).
- **A6 #45 and #24: half done.** `completedAtFor` is shared, and entering Done places nothing, so no discarded reindex. The plan's Code map says the two paths "share the status-dependent position rules", but the position decision is still written separately in `resolveCreatePlacement` (`itemHierarchy.ts:326-333`) and `applyHierarchyRequest` (`:532-555`). The copies differ only where Story 5's clear applies. **Routed to Story 5 as #27**, which the Story 5 Inbound doesn't yet name.
- Story 6.1's C-6b: settled in Open questions as Story 2's.
- OQ2, OQ3 and OQ5: done (STAT-10.2, the `Moved from … to no workphase` words, D5's rule). OQ10: closed by the model, since an Attached item now holds no workphase.

---

## Fix Now

### Correctness

#### 1. The drag reads the workphase and the position that a Done or Backlog item still holds, so a drop lands, and previews, somewhere the rules don't put it [Correctness: C1 + C1t]
- **Where:**
  - `client/src/components/workflow/useBoardDnd.ts:670-674` (`activeItem.workphaseId = renderedWorkphaseId(stored, placements)`, read whatever status the item is drawn under), `:715-719` (a Stub takes its containing Card's), `:740` (`origin`).
  - `placement.ts:199-206` (`regionListFor`: `member = activeWorkphaseId !== null && region.coveredWorkphaseIds.includes(activeWorkphaseId)`, never asking the status) and `:56-63` (`noAnchorSlot` hands `activeItem.position`, the stored row's, to `workphaseOnlySlot`).
  - `itemWriteReconciliation.ts:24-25` (`freeItemOrder` counts every item whose `position !== null`, a positioned Done item included).
- **Problem:** a Backlog or Done item holds no workphase, and a Free Done item holds no position, so the wiki has the drag ignore both. Migration 0012 left both on every row it made Done: its own comment says "The workphase reference stays", and no statement nulls a Done row's `position` (see #40).
- **Failure scenario A (migrated rows, with a merged column over the old terminal workphase):**
  1. A merged column "Finish" covers Review (its entry workphase) and the old terminal workphase `Done-wp`.
  2. Item D was filed in `Done-wp` before 0012. It is now Done, still holds `Done-wp`, and still holds `position: 5`.
  3. Drag D from the Done list to Finish's middle band. `regionListFor` finds `Done-wp` in the covered set and claims `{status: 'active', workphaseId: Done-wp}`. `noAnchorSlot` returns `'existing'` because the position is non-null, so the ghost draws at position 5 among Finish's cards.
  4. The server appends: D lands Active in `Done-wp` at the end of the order. It should be Active in Review, previewed last.
  5. The same stale position previews a Done item dragged into the Backlog list at slot 5, where the wiki has an item with none rest last, and puts D in `freeItemOrder`'s "before" list, which can log a false inversion on unrelated drags.
  6. This also needs no legacy data: drag Card Y out of "Late"'s non-entry workphase `W` into Backlog, and while that write is in flight drag it back onto "Late". `renderedStatus` is Backlog, `renderedWorkphaseId` falls back to `W`, and Y returns to `W`, not the entry workphase. A Stub of a Card in the Done list does the same through #715-719.
- **Reach (checked read-only against `server/data/kanban.db`):** all 17 Done rows hold the old terminal workphase `Done` and a non-null `position` (0.0001 to 4), so Nathan's own board is in the legacy state. Story 7 clears the stale workphase references (its stub), not the positions, and the in-flight case needs no stale data.
- **Fix:**
  - read the workphase only while the item is drawn Active: a helper beside `renderedWorkphaseId` returning `renderedStatus(item, p) === 'active' ? renderedWorkphaseId(item, p) : null`, used for the Free Card's `activeItem.workphaseId`, `origin` and the containing Card read at `:718`;
  - pass `position: null` while the item is drawn Done, and leave items drawn Done out of `freeItemOrder`;
  - add `placement.test.ts` cases: a Done item holding a covered non-entry workphase and a stale position, dropped on a merged column's middle band, gives `{workphaseId: entry, status: 'active', slot: 'append'}`. The coverage review notes DRAG-3.34's tests cover a stale workphase only on that workphase's own single-workphase column.
  - optionally a follow-up migration (not an edit of 0012) nulling `position` on Free Done rows: see #40.
- **Wiki:** the code breaks a rule in force, not Planned: item-positioning §4 ("An item that holds no workphase counts as a member of no column's covered set: a Backlog or Done item … takes the column's entry workphase"), §6 ("A Free Done item holds none" and leaving Done "gives it the append fallback"), item-status §2.1 ("no board, list or rule reads it"), board-drag-interaction §2 rule 6. The Amendments (2026-11-29) say a workphase held outside Free and Active "means nothing", from D6's "readers ignore". Triage's accepted decision "a drag out of Done or Backlog names its destination … even when the row still holds that workphase" covers the request's content, not the membership test or the preview, so the ruling didn't consider this.
- **Lean: take** (a user hits it through the UI, with the dev database's own rows).

#### 2. A column dragged past either end and released over the Backlog or Done list is discarded [Correctness: C2]
- **Where:** `client/src/components/StatusColumn.tsx:37` (a plain `useDroppable({id: statusContainerId(status)})`), `workflow/dragCollision.ts:165` (`if (!session) return container.id !== args.active.id`), `workflow/useColumnManagement.ts:61-63` (`newIndex === -1` returns).
- **Problem:** a column drag has no session, so `resolveBoardCollisions` offers every droppable but the column itself to `closestCorners`. The two status lists are new droppables at the two ends of the board and are not in the columns' `SortableContext`. A column held mostly over the Backlog list scores nearer that list than the first column: for a 700 px column and a 230 px list, the average corner distance is about 235 px against 304 px. `over` becomes `status::backlog`, `onColumnDrop` finds no column at that id and returns, and the columns slide back.
- **Failure scenario:** a board with a few Backlog cards; drag the third column left past the first and release over the Backlog list. Nothing is saved, and the column snaps back. Before the lists existed, nothing lay beyond the first column to be nearer, so an overshoot still landed on it. The same past the last column over the Done list. No data is written.
- **Fix:** let a column drag collide only with columns: return `isColumnData(data) && container.id !== args.active.id` at `:165`. That also stops Cards inside columns competing during a column drag, which was already possible. `onColumnDrop` only acts on a column id, so nothing that works is lost.
- **Wiki:** says nothing. Boards-columns-unsorted §7 says columns are reordered by dragging a column, and nothing about a drop past an end. **Needs a PO ruling** that overshooting an end means first or last place, as before the story. The fix doesn't change anything the wiki states.
- **Lean: take** (UI, ordinary use of a surface this story built).

#### 3. A drag locked in the Backlog or Done list leaves its context in that list's own empty column body, and its carried copy is clamped as a sub-row's [Correctness: C1 + C1t + C2; Drift: C1's note]
- **Where:** `workflow/dragStructure.ts:155` (`boundsRect` is set only for `kind === 'column'`), `dragOverlayGeometry.ts:165-168` (y is clamped for every kind `!== 'column'`, `'status'` included), `popSession.ts:342-344` (`containmentRect` falls back to `rect`), `StatusColumn.tsx:46-60` (a full-height body around a content-sized list).
- **Problem:** a status list is drawn like a merged column: a content-sized list inside a tall column body. Its region kind is `'status'`, so both kind tests send it down the sub-row path. The context holds only while the cursor is over the short list, and the copy cannot follow the cursor down.
- **Failure scenario:**
  1. A Backlog list holds two cards; pick one up.
  2. Move the cursor down into the column's empty body and rest past `popDelayMs`.
  3. The drag pops out to Board: the active-context outline goes and the band carve-outs appear across every column, while the carried copy never followed the cursor. A release there writes nothing. In a merged column the same release commits.
  4. With a one-card Backlog list a drag can't move the copy vertically at all.
- **Fix, once ruled:** treat `'status'` like `'column'` at `dragStructure.ts:155` (give it its scroll ancestor as `boundsRect`) and at `dragOverlayGeometry.ts:166` (leave y unclamped).
- **Wiki:** says nothing about a status list's containment. Board-drag-interaction §2 gives the outer-body bound to merged columns and sub-rows only. Rule 6 calls the lists "columns" but rules only their slot, and its Open question covers which Card the highlight names, not containment. Not an open question, so **needs a PO ruling**. The passes' notes also say §1's region list doesn't name the status lists.
- **Lean: take** (UI, ordinary use, no data wrong); the fix waits for the ruling. The three correctness passes tiered it Fix Now once and Watch List twice.

#### 4. A reparent under a parent that has no project leaves the child in its old project, so a hierarchy spans two [Correctness: S1]
- **Where:** `server/src/lib/itemHierarchy.ts:187` (`parent?.projectId ?? item.projectId`; old code, 2026-09-11), and the cascade guard at `:560` (`projectChanged && resulting.projectId`).
- **Problem:** a parent whose `projectId` is null is read by `??` as "no parent row", so the child keeps its own project. `parentRefusal` has no same-project check, and the comment at `:347-348` says the project "is derived from the parent below". Create refuses the same state (`routes/items.ts:110`).
- **Failure scenario:** an agent runs `create_item {title: 'P'}` (no project), then `update_item {item_id: C, parent_id: P, is_attached: true}`, with C in project A on workflow W. `projectId` stays A, `projectChanged` is false and nothing cascades, and `crossWorkflowError` returns null. C is Attached to P but stays in A. W's board lists C in `attached`, but its nearest Free ancestor is on no board, so C shows nowhere: the state `routes/items.ts:89-91` exists to prevent. Without `is_attached`, C is a detached child of an item in no project.
- **Fix:** take the parent's project as it is, null included, and let `:560` cascade when `resulting.projectId` is null; arrival is already gated on a non-null workflow at `:570`. The alternative is to refuse a parent whose project differs from the item's, as create does.
- **Wiki:** the code breaks a rule in force, item-attachment §9 ("cascades the new project to the moving item's entire descendant subtree"; "a hierarchy can't straddle two projects") and §14 (create refuses). The wiki doesn't say what the new project is when the parent has none, so **which fix is a PO ruling**: cascade a null project, or refuse as a create does.
- **Lean: defer.** Only the API or MCP reaches it: the Sheet's parent picker lists the item's own project, and an item with no project is on no board. The Cross-Project Item Moves hardening story is the natural home, but its table names no project-less parent, so it would need a row.

#### 5. `move_item` says it can change a parent or the attach state, and cannot send either [Correctness: S1 + Drift: S1; duplication-server's note]
- **Where:** `server/src/lib/mcpTools.ts:186` (the description) and `:187-203` (input and adapter). The description first appears in `440c63ad`, in this range.
- **Problem:** the description says a move optionally changes "a workphase, a status, a parent or the attach state". The input advertises `workphase_id`, `status`, `anchor_id` and `side`, the adapter sends only those, and `server/tests/contracts/mcpTools.test.ts:107` records `parentId` and `isAttached` as deliberately not exposed. The input is a `looseObject`, so an agent's `parent_id` is accepted and dropped.
- **Failure scenario:** `move_item {item_id: X, parent_id: P, status: 'active'}` sends `{status: 'active'}`, answers "Moved item: …" and leaves X under its old parent: a silent partial success. With `anchor_id` beside P's child, it is refused "not in this item's resulting position scope", never mentioning the dropped parent.
- **Fix:** take "a parent or the attach state" out of the description and point at `update_item` for a reparent. Or expose and forward them, and drop them from the test's `documented.exposure`.
- **Wiki:** no rule on the tool's arguments beyond boards-columns-unsorted §2 and §3a (the tools work at the level of status and workphase); the fix is the description. The code reviewer should have caught this (it is a line the diff wrote).
- **Lean: take** (a description wrong about the code).

### Drift (a comment, title or doc line wrong about the code)

Each bundle is one batch's worth of one-line edits. Where one pass found it and the line is old, the entry says so.

#### 6. `itemHierarchy.ts:554-555` gives a reason that isn't true, and doesn't record the ruling that explains the behaviour [Duplication: server; correctness-S1 and E2E for the behaviour]
- **Where:** `itemHierarchy.ts:554-555` (written by `440c63ad`), and the silent branch at `:238`.
- **Problem:** the comment says that for a Free item with no workflow "the scope didn't change and nothing asked for placement — position is left alone". The scope did change in two cases this branch handles: an Attached child detached in a project with no workflow (`attached-siblings` becomes `none`), and a Free item reparented from a workflow project into one with none (`workflow` becomes `none`). The position stays because Nathan deferred the drop to Story 5 (Triage 2026-11-30 and 2026-12-01; roadmap Story 5 Inbound, lines 631–650), not because nothing changed. `resultingWorkphaseId:238` keeps `item.workphaseId` when `workflowId` is null for the same reason and says nothing.
- **Fix:** replace the reason with the ruling and its reason, in the present tense (`.claude/guides/code-comments.md`, rule (f)): such an item keeps its stored position and workphase until Story 5 builds the clear, which is item-attachment §9 and item-positioning §7.3's Planned passage. A ruling stays a required finding until its site records it.
- **Lean: take.**

#### 7. `itemHierarchy.ts:380-381` says a Done item can never be an anchor [Drift: S1]
- An Attached Done item keeps its position and is accepted as an anchor in its sibling scope (item-positioning §6, §7.4; `anchorRefusal`). Only a Free Done item is refused, as `isFreeDone` at `:397` says. Fix: "A Free Done item has no position, so it can't be an anchor". The first line of the pair was changed by `440c63ad`.

#### 8. Two `routes/items.ts` comments leave out what the code does [Drift: S1]
- `:73-75` says "the flag and the workphase go through `resolveCreate`"; the status does too (root `AGENTS.md`'s guardrail says so). Fix: "the flag, the status and the workphase".
- `:179-182` says "A create records one entry, the item's creation" directly above `if (parent) logCreatedUnderParent(...)`, which records a second. Wiki item-status §7.1 states both, narrowed by Nathan on 2026-11-30. Fix: "records its creation, none for the status or workphase it starts with, and under a parent the hierarchy entry below".

#### 9. Leftovers of the cascade's removal [Drift: S1]
- `server/src/db/deepSeed.ts:56`: "a Stub takes its Card's" workphase. The code at `:242-243` gives a Stub none, and says so. Fix: "The workphase a Card or Free child sits in; a Stub holds none."
- `client/src/components/item-detail/ChildrenSection.tsx:52-53` (outside the server scope, found by searching for what the removal left): "An attached child takes its parent's workphase, and naming another is refused". An attached child holds none and naming any is refused (item-status §4.1, item-attachment §2a). Fix: "An attached child holds no workphase, and naming one is refused, so the create names none."

#### 10. `server/src/schemas/items.ts:1-2` header (old text) [Drift: S1]
- It says "Entity existence, hierarchy policy, positioning and writes remain in the hierarchy primitive". The route checks the parent's, project's, type's and agent's existence (`routes/items.ts:93, 103, 118-123`) and does the create's insert and a PUT's field edits; the primitive owns the hierarchy checks and the hierarchy write. Fix: say row existence is mostly the route's.

#### 11. Three lines of `server/AGENTS.md` [Drift: S1]
- `:12-14` says "except a delete (204)": `routes/workphases.ts:114-116` answers 200 with `{ shrunkColumns, deletedColumns }` when a delete changed columns (the route re-read by hand; the pass says the contract documents the 200).
- `:28-29` names the shared tuples as `positioning.ts` and `columns.ts`; the range added `domain/itemStatus.ts` (used by `db/schema.ts` and `schemas/items.ts`), and `domain/agents.ts` is missing too.
- `:94` gives `/api/notifications` as "Mark read / mark all read"; it also serves the list the frontend polls (`routes/notifications.ts:9`). Fix: "List, mark read, mark all read".

#### 12. The Backlog and Done lists are described as a column or sub-row in places that make an exclusive or complete claim [Drift: C1; Correctness: C2's note]
- `client/src/components/workflow/dragRegions.ts:106-113, 119`: the Descendants region is reachable "only … from the column/sub-row that contains the Card" and `parentRegionKey` names "the column/sub-row"; a Card in a status list has `parentRegionKey` `status:backlog` or `status:done`.
- `dragRegions.ts:47-55`: `boundsRect` is "Undefined for a sub-row … and a Card's own box"; it is also undefined for a status list (`dragStructure.ts:155`).
- `dragStructure.ts:270-271`: `findParentRegionKey` is "its column/sub-row".
- `dragStructure.ts:121-124, 130-131`: `measureRegions` calls the card count "(column/sub-row only)" and "the three facts"; `cardCountOf` runs for every `isCardList` region, `LiveFacts` holds a fourth fact, and at Board the scan includes the status lists.
- `dragOverlayGeometry.ts:163-164`: "A sub-row bounds both axes; so does a Card's Descendants layer — a merged column bounds x only". A status list is clamped on both (see #3).
- `workflow/AGENTS.md:15-16, 19-21`: a Free Card's start context is "the column or sub-row under the cursor", and a pop out of Descendants "lands in the Card's column or sub-row"; for a Backlog or Done Card both are the status list.
- `workflow/AGENTS.md:398` (the contract the tests read) and `:364`: `data-drag-context` is "a `column:`, `subrow:` or `descendants:` key", and the "never re-spell" examples leave out `status:`. It can be `status:backlog` or `status:done`.
- `BandGuides.tsx:94` calls `DragCarveFrame` "the column/sub-row site of `dragRegionProps`"; status lists go through it via `CardList`.
- **Fix:** add the list to each, or say "card list". Whatever #3's ruling is, these describe today's code. The wiki's §1.1 and §3 may also need to say a Descendants layer's parent can be a status list (PO check, below).

#### 13. The Backlog ghost doesn't "preview last" [Drift: C1; drift-E2E for the E2E side]
- `workflow/dragBands.ts:35-36, 52-53` and `BandGuides.tsx:179-180` say a status list's ghost previews last, "exactly where the zone is". That holds for Done only. A card dragged into Backlog rests at its kept position, or last only if it has none (`placement.ts::noAnchorSlot`, wiki board-drag-interaction §2 rule 6, item-positioning §7.4). `BandGuides.tsx:44-46` already says so, so the files contradict each other.
- `tests/ui/drag-backlog-list.spec.ts:40-42` says a release "keeps the item's position"; for a Done Card, which has none, the file's own DRAG-6.32 and DRAG-3.34 cases show it takes the end.
- **Fix:** describe the zone as the height the ghost adds; Done lands last, Backlog at its kept position or last if none.

#### 14. Smaller client comments wrong about the code [Drift: C1, C2]
- `itemWriteReconciliation.ts:16-23`: "Unpositioned items (done, or no workphase) … are left out". The filter is `position !== null`; a Free Backlog item has no workphase and a position and is included. Fix: "a Free Done item, or one with no position".
- `dragRegions.ts:66-67`: "Free items are the ones with a workphase and a workflow-scoped position". Only a Free Active item holds a workphase, and a Free Done item no position. Fix: "Free and Active".
- `BoardView.tsx:155`: "which statuses a board's columns cover"; columns cover workphases.
- `CardList.tsx:55-56` lists the callers as `BoardColumn` and `WorkphaseCardList`; `StatusColumn.tsx:48` is a third and the only one passing `region.statusList`. Also `:35`, the `droppable` doc, names only an expanded column's sub-row. `boardBadges.tsx:3` lists its consumers without `StatusColumn`, which imports `COUNT_BADGE`.
- `workflow/useBoardDnd.ts:594-597` attributes `getStatusItems` to `BoardColumn.tsx`; the status lists render through `StatusColumn.tsx` from `BoardView.tsx`.
- `placement.ts:84-86`: the `placementFor` header says the mid-drag ghost is at `'existing'`; `noAnchorSlot` returns `'append'` for a popped-out Stub and for an item with no position, in a status list as well as a column (low severity).
- `client/src/types.ts:47-49`: "the `effectiveStatus` the board shows for it". Nothing draws it (`itemWriteReconciliation.ts` copies it and the fixture sets it), and `types.ts:69-72` says "no surface draws a Stub's yet". Fix: "the `effectiveStatus` the API returns".

#### 15. Client test comments and titles wrong about their tests [Drift: C1t, C2; duplication-client-tests' note]
- `itemListOps.test.ts:248` says "Unknown-status list" (it is Unknown workphase); `:326` says "given a status" where the test gives a workphase.
- `dragRegions.test.ts:87-89` says `cardListAt` is "only a column or sub-row"; it includes the status lists.
- `test/dragFixtures.ts:3` says "the two `origin` shapes"; there are three (`freeOrigin`, `statusOrigin`, `stubOrigin`).
- `test/itemFixture.ts:8-11` says `positionScope` is never `'none'` "since the fixture knows neither". It reads `status` (line 18), so a Free Done item built here carries `'workflow'`, where the API gives `'none'`; derive it, or reword. It also cites wiki item-status "§3" for effective status, which is §5.
- `itemWriteReconciliation.test.ts:91-93` cites item-status §3 for the same; the right section is §5. `:151-161` says "only its status changed", but the answer also changes the workphase (`todo` to `null`), so a check reading only the workphase would pass.
- `dragRequest.test.ts:102-105` says `item` is "only consulted for its own current `workphaseId`"; `toRequest` now also reads `status`. `:179-183` says "first/last" but asserts only `first`.
- `UnsortedBucket.test.tsx:41-50` says it "counts it"; the count badge is never asserted.
- `useBoardLoad.test.ts:122` says the workphases come "from the columns alone" (the loader also reads `unsorted.uncovered`, which is `[]` in the fixture); `:104` names `unsorted` and `invalid items` the expected list doesn't hold.
- `placement.test.ts:28-34` says every case's `origin` "names its own workphase"; the DRAG-6.32 case names a status.
- `StatusColumn.test.tsx:58-63` says "in one bottom zone"; nothing checks "bottom", and the test would pass with the zone above the cards. `:47-53` says "registers one drag region" and asserts two. Related: the coverage review dropped DRAG-3.31 from these titles but left their wording.
- `workflow/AGENTS.md:366-367` says `threeColumnBoard` "holds … one Card's section"; both P and Q register Descendants regions (`test/popFixtures.ts:18-27`). Check what the line means.
- **Fix:** one-line edits.

#### 16. Server test comments and titles wrong about their tests [Correctness: S1t; Drift: S1t]
- `routes/items.positioning.test.ts:759-782`: says two distinct workphases catch a batching mistake. The setup now has one (line 770 made the detached child Done), and `itemFacts.ts` no longer looks up workphases. Fix: restate the purpose, that each child row carries its own scope. (Correctness found this; drift did not.)
- `contracts/boardContents.test.ts:155-160`: the project named "Own workflow project" has no workflow (`createProject` alone), so the setup is not an own-workflow case. The own-workflow half is covered by the `foreignItem` checks at `:161-173`. Fix: `createWorkflow(own.id)` or rename.
- `routes/workflows.test.ts:94-99`: the "foreign" item is Backlog, so it isn't filed in a workphase. Fix: `status: 'active'` before `setItemWorkphase`, as BCU-7.3 does.
- `routes/workflows.test.ts:604-605`: the item "surfaces as 'Unknown status'"; the label is Unknown workphase, and the test deletes the workflow, so the board is 404 and no board lists the item. Fix: say it survives with a null workphase.
- Terminal-workphase vocabulary the code no longer has: `routes/items.hierarchy.test.ts:21-23` ("done columns"), `routes/items.positioning.test.ts:21-23` and `:911`, `routes/columns.test.ts:30`, `routes/workphases.test.ts:19`. Related: `routes/items.status.test.ts:22-23` lists neither its notifications block nor its order-and-placement block.
- `routes/items.test.ts:542`: the 400 title omits `status` from the five fields a move may name (STAT-3.7 makes a status-only move valid).
- `contracts/itemWriteCases.ts:454` and `:205`: the `OQ2` and `OQ1` tags mark behaviour that "looks wrong and is kept until a later story rules"; both are ruled (STAT-10.2, `items.status.test.ts:493`; the flag's mistype refusals). Dropping them renames snapshot keys, so do it with #17.
- `lib/statusMigration.test.ts:197-198`: the stray completion time (`completed_at: 123`) is on the Stub `stubOfDone`, not on its Done parent, as the comment reads. `contracts/parseParity.test.ts:181-183` says "the name and flags"; a workphase create has one flag. `tests/api/itemStatusActive.spec.ts:14` cites item-status "§4.3–§4.5, §5" and its STAT-6.8 asserts §4.6 (two passes; re-read before editing).

#### 17. Three corpus case names state what their snapshots disprove [Correctness: S1t; Drift: S1t; duplication-server's note]
- `server/tests/contracts/compatibilityCases.ts:333-338`: "TC-2.16: unsorted item detail has null workflow and no scope"; its snapshot (`apiCompatibility.test.ts.snap:629-672`) records `effectiveWorkflowId: "<workflow>"` and `positionScope: "workflow"`.
- `:345-351`: "TC-7.18: foreign item detail derives stored workflow but no scope"; the snapshot (`:1105-1189`) shows the project's workflow decides both.
- `contracts/itemWriteCases.ts:98-102`: "child attaches by default and takes its parent project and workphase"; the snapshot (`apiItemWrites.test.ts.snap:1577-1656`) has `workphase_id: null`. (Also found as drift-S1 #4.)
- **Fix:** rename all three for what they record, and regenerate their snapshot keys (the name is the key).
- **A ruling on record:** Triage "Won't do" F2 (Code Reviewer, 2026-12-01) deferred "the old IDs in `compatibilityCases.ts`" to whoever next changes the corpus, because renaming regenerates the snapshots. This finding brings what F2 didn't consider: three names assert the opposite of what their snapshots pin, and one has no ID at all. The same regeneration can take F2's retired IDs (ATT-1.3, ATT-1.6, ATT-9.11, TC-6.1, TC-6.3, TC-6.2, TC-6.9, ATT-9.1, ATT-9.4, ATT-7.7, ATT-9.5, TC-2.15 at `compatibilityCases.ts:115-162, 340`), but those stay F2's unless Nathan reopens it.
- **Lean: take** the three names (a title wrong about the code); defer the ID-only ones with F2.

#### 18. E2E helper and spec comments wrong about the code [Drift: E2E]
- `tests/helpers/boardDragScenario.ts:112-116, 196-198`: names only the Done list and calls a release in it "a workphase-only move"; both lists collapse to one band, and a release writes `{status: 'done'}` or `{status: 'backlog'}` with no workphase (DRAG-3.26, 3.27). (correctness-E2E found the same lines.)
- `tests/ui/drag-column-bands.spec.ts:39`: "Four columns and the sidebar must fit"; with the two lists the board has six column-width elements, and the sibling specs updated their comments.
- `tests/helpers/itemRepositioningScenario.ts:121-124`: "`position` is null by design for a done/unsorted item". A Free Backlog or Active item, an Active one with no workphase included, holds a position; null is a Free Done item or one with no workflow.
- `tests/helpers/itemStatusSetup.ts:41-44`: the paragraph "A write sent as it is, whatever it answers…" sits above `bodyOf`, which sends nothing; it describes `createItemRaw`, `editItemRaw` and `moveItemRaw`.
- `tests/helpers/seed.ts:224-227`: the `seedUnknownWorkphaseItem` header implies a create can't make an Active item with no workphase; a create naming `status: 'active'` and `workphaseId: null` does too (correctness-E2E's note).
- **Fix:** one-line edits.

#### 19. A Bruno doc and a tooling test title [Drift: T]
- `bruno/items/move-item.bru:28-34`: says a workphase-only move "keeps the item's existing `position` unchanged" and an anchor "for an item that ends Done or has no workflow" is refused. The code appends when the item held no position or the named workphase is the one it holds (`itemHierarchy.ts:539-552`; item-positioning §2.1), and refuses the anchor only for a **Free** item (`:382-385`; item-status §4.2). Fix: add the exceptions and "Free". It is the doc twin of #7.
- `scripts/e2e-run/args.test.mts:7`: "hands every argument after smoke to Playwright", but a grep flag is refused (`args.mts:21-24`, asserted at `args.test.mts:45-57`). Fix: "…, a grep apart".

#### 20. The skipped B18 and B21 copy a detach matrix the new spec now runs, and B18's body has fallen behind [Duplication: E2E; Drift: E2E; File Responsibility: E2E]
- **Where:** `tests/ui/drag-5-stub-detach.spec.ts:508-514, 653-663, 754-757` against `tests/ui/drag-stub-column-drops.spec.ts:34-108`.
- **Problem:**
  - `drag-stub-column-drops.spec.ts` rebuilds B18's setup (P and Q in Todo, Stub X under P, A and B in Review) and its top, middle and bottom variants line for line, and both claim DRAG-5.19.
  - This range added `status: 'active'` to every detach expectation in the older file (B23, B17, B26), and not to B18's `expectOneMove` (`:653-663`, an exact `toEqual`), so un-skipping B18, as its comment promises, would fail.
  - The skip comment (`:508-510`) explains only the `locked-after-A` variants; `test.skip` at `:513` is unconditional, so all four actions are skipped. B21's comment names one of its two skipped variants.
  - The titles still carry DRAG-5.19, which the catalog's Automation line gives to the new spec and `placement.test.ts`.
- **Fix:** narrow B18's skip to `locked-after-A`, or drop the top, middle and bottom variants as superseded; add `status: 'active'` to the retained body; make each skip comment cover every variant it skips (`.claude/guides/deferral.md`, "Skipping a test"). Move `seedDetachBoard` and `popOutToColumn` into `tests/helpers/boardDragSurface.ts` so B18 calls them.
- **Coverage review:** its DRAG-5.19 entry (lines 1143–1156) says B18 "counts nothing. The case doesn't need it", and Pass 6 resolved the partial. It doesn't consider the stale body or the comments.
- **Lean: take** (a title wrong about the code, and a copy that has started to differ).

### Structural

#### 21. The "unknown workphase" rule is written twice in adjacent functions, and the copies already differ [Duplication: client-src; client-tests' note]
- **Where:** `client/src/components/workflow/itemListOps.ts:279-293` (`getUnknownWorkphaseItemsFrom`, Unsorted's list) and `:298-304` (`hasUnknownWorkphaseItem`, the "needs attention" badge). Both are new. Re-read: the list's predicate runs over `selectBoardItems`, which reads each item as drawn; the badge reads `item.status` and `item.workphaseId` as stored.
- **Problem:** the three-part check is spelled twice, and the copies differ on a pending move. The list drops an item at its release (`itemListOps.test.ts:280-286`); the badge drops it when the answer lands (`useItemManagement.test.ts:297-305`). Between the two, Unsorted shows "No uncovered items" under a "needs attention" badge. `itemListOps.test.ts:299-319` asserts the two agree case by case, so the copies are already kept in step by hand. Nothing records whether the difference is intended.
- **Fix:** one predicate in `itemListOps.ts`, `isUnknownWorkphase(status, workphaseId, known)`, called by both. Then choose the badge's inputs explicitly, as the list's (pass `placements`) or the stored row's with a one-line comment at `:295` saying why the badge waits for the answer. A ruling stays required until its site records it. Ride-along: `BoardView.tsx:426, 432` maps `workphases` to ids twice for the two calls.
- **Lean: take** the comment and the shared predicate. Story 5's G13 may rework the rule; if Nathan prefers, route it there, which needs the roadmap's Story 5 entry to name it.

#### 22. Two stale or duplicate copies in the client tests [Duplication: client-tests]
- `itemWriteReconciliation.test.ts:275` (`{ workphaseId: 'todo', slot: 'existing' }`) and `:317` (`{ workphaseId: 'doing', slot: 'existing' }`) hand-write a Free-Card origin. `test/dragFixtures.ts::freeOrigin` gained `status: 'active'` in this range to match `useBoardDnd.ts:740`, and the `item` argument beside them got `status` (lines 283, 339), but these two origins were missed. Today `isIdentity` and `requestFor` read a missing status as unchanged, so the requests match; the tests no longer feed `toRequest` the origin the board builds. Fix: `freeOrigin('todo')` and `freeOrigin('doing')`.
- `itemListOps.test.ts:510` redeclares `placements`, identical to `:24`, inside a describe with seven callers (lines 514–554). Fix: delete line 510.
- **Lean: take.**

#### 23. Two server test fixtures copied rather than called [Duplication: server]
- `server/tests/contracts/boardContents.test.ts:14-31, 69-77, 162-169` keeps a local `Board` type, `readBoard` and an "every item on a board" walk, inlined twice, beside `tests/fixtures.ts:151-186` (`BoardBody`, `readBoard`, `itemIdsOn`). Adding `backlog`, `done` and `attached` took five parallel edits in this range, and a walk that misses a list still passes `expect(everyId).not.toContain(ids.foreignItem)` at `:170`. Fix: give `BoardBody` the fields the file reads, add `itemsOn(board)` to `fixtures.ts`, and import them.
- `server/tests/routes/items.positioning.test.ts:26-39`: `setupTwoPhases` and `setupThreePhases` copy `fixtures.ts::setupWorkflow` (`:142-149`) in a different phase order, with seven callers; the same file calls `setupWorkflow` at `:139`. No test relies on the order. Fix: replace both with `setupWorkflow()`.
- **Lean:** the second leans take (it deletes code); the first leans defer (the copies agree today).

#### 24. Two E2E board-drag helper modules build the same board, and a spec hand-rolls a helper [Duplication: E2E; Drift: E2E]
- `tests/helpers/boardDragSurface.ts:30-36` (`seedBoardFixture`) and `boardDragScenario.ts:57-62` (`seed`) both reset, seed the flow template, add the `Shipped` column and read the default board; `foldReviewIntoInProgress` (`boardDragScenario.ts:82-99`) reimplements `mergeRange` (`boardDragSurface.ts:81-93`). This range made the same Done-to-Shipped edit in both, and each has several callers. Fix: build `seed()` on `seedBoardFixture`, and `foldReviewIntoInProgress` on `mergeRange`.
- `tests/ui/boards-layer.spec.ts:350-358` hand-rolls `PATCH /columns/reorder` with its own status check; `seed.ts::reorderColumns` (`:162-171`, written in this range) does exactly that, and `tests/AGENTS.md` says never to hand-roll what a helper does.
- **Lean: defer** the helper-module merge (a shared helper change reaches many specs and needs E2E runs); take the one-call swap.

#### 25. A dead fixture helper with a comment naming tests that are gone [Drift: S1t; Correctness: S1t and Duplication: server noted it]
- `server/tests/fixtures.ts:84-107`, `addTemplatePhase`: exported, with no caller outside its definition. Its comment says it serves "the tests of a template no write produces"; the one test the plan named for it (TREE-10.5) was deleted (coverage review, line 170). Its `isTerminal` option writes the flag root `AGENTS.md` says nothing may read or extend, and its position arithmetic copies `positionResolver.ts::nextPosition`. The plan (line 2701) still says `workflows.test.ts` uses it. Fix: delete it. (Three passes noticed it.)
- **Lean: take.**

#### 26. Built passages with no `wiki <page> §N` pointer at their enforcement site [orchestrator, from the handoff's "Planned passages now built"]
- A search of the non-test code in `server/src` and `client/src` for the pointer finds none for: item-attachment §2's bullets and §10; item-positioning §5 (only §5.1 is cited), §7.5; board-drag-interaction §6 (only §6.1). Each is a passage the handoff lists as built (`.claude/guides/code-comments.md`, rule (c): one index pointer at a rule's main enforcement site).
- **Fix:** add one pointer at each rule's site, or note that a rule has no enforcement site (item-attachment §10's rule is that an Attached child under a Done parent is *not* refused, so it may have none).
- **Lean: take** (comment-only).

---

## Routed to a story's plan

#### 27. The rule "where a Free item that holds no place in an order is placed" is written three times, and the copies disagree [Duplication: server; Inbound A6 #45/#24's remainder]
- **Where:** `itemHierarchy.ts:326-333` (`resolveCreatePlacement`), `:532-555` (`applyHierarchyRequest`'s Free branch, with `wasInOrder` at `:539-543`), `itemPositionScope.ts:23-33` (`classifyPositionScope`).
- **Problem:** all three say a Free item that is Done, or in a project with no workflow, has scope `none`. A create and the classification give it `position: null`; a write nulls the position only for Done and leaves a no-workflow item's alone. That is exactly the behaviour Nathan deferred (see "Merged", above), so the disagreement is the ruling, and sharing the decision now would build the Planned clear.
- **Route:** Story 5, which rewrites `resultingWorkphaseId` for `trackingMode`, owns G21 and builds the clear. Building it forces the three to agree. Story 5's Inbound (roadmap lines 631–650) names the clear but not this. **It counts as routed only once that entry names it**, so Nathan adds a line there (or defers it elsewhere). Until then it is open.
- **Scenario for the Story 5 plan:** child C, created Attached under Q in a no-workflow project, gets position 1; `PATCH /items/C/move {isAttached: false}` answers `position: 1, positionScope: 'none'`, while a create of the same detached child answers `position: null`. Giving N a workflow later puts C in the order at its stale sibling number.
- **Lean: defer** (to Story 5).

---

## Watch List

*Optional: a correctness risk that isn't a defect yet, or structural work that is a judgment call. Each lasts as long as this audit.*

- **28. File shapes the Fix Now batches will touch anyway** [File Responsibility: server, client]. `server/src/lib/itemHierarchy.ts` (640 lines) owns five concepts beside its banner's two halves: refusals, the resulting-state derivation, the create path, the records of a write (the activity entries and the inline notification insert at `:603-617`) and a 137-line apply transaction. Split the records first, beside `activityLog.ts`; then the create half. `workflow/useBoardDnd.ts` (962 lines) holds seven jobs; the pickup derivation at `:645-731` is the clean seam, pure up to `beginDragAt` and testable only by rendering the hook. `workflow/itemListOps.ts` (352 lines) has a placement model (`:20-186`) and selectors (`:188-351`), and three importers use only the first half; if split, `workflow/AGENTS.md` needs a matching update. `BoardView.tsx` (513 lines): the hierarchy-modal state, the workphase notice and the board-root attributes could leave; `useWorkphaseManagement` owns draft state only the panel renders (old code). `routes/boards.ts:51-117` holds a 65-line read-model assembly. **Can ride along with** #1 and #21 (`useBoardDnd.ts`, `itemListOps.ts`) and #4, #6, #7 (`itemHierarchy.ts`).
- **29. Test files that mix concepts** [File Responsibility: server, E2E]. `tests/ui/drag-7-hierarchy-modal.spec.ts` (1,152 lines; the "leaving the modal" cluster and reload recovery are the seams), `drag-forced-stop.spec.ts` (957; the column-drag stop is the best seam; no module header), `drag-5-stub-detach.spec.ts` and `drag-stub-column-drops.spec.ts` now share the concept "a Stub released in a column or list" (**can ride along with #20**), the Done and Backlog list drop tests split by list rather than concept (`drag-band-contracts.spec.ts`, `drag-backlog-list.spec.ts`; no header on the first), `server/tests/routes/items.hierarchy.test.ts` (1,189) and `items.positioning.test.ts` (1,069), and a positioning block inside `items.status.test.ts:506-736`. `tests/helpers/itemStatusSetup.ts` holds two generic readers (`placeOnBoard`, `holdsRowOf`) that two non-status specs import; move them beside `readBoardItems` before a third does. `tests/helpers/seed.ts` is 478 lines with 73 importers; split by resource, keeping `seed.ts` as the re-exporting entry, when it passes about 600.
- **30. Server duplication** [Duplication: server]. "Attached with a parent" is written about ten times (`itemHierarchy.ts:83, 185, 237, 403, 412, 494`, `effectiveStatus.ts:38`, `itemPositionScope.ts:27, 48, 53`, `routes/boards.ts:68`; two use `!== null`) beside the client's `lib/isStub.ts`; the null-project guard around `effectiveWorkflowIdForProject` is copied eight times; a create's named-workphase checks copy `validateHierarchyRequest`'s (`:283-293`, `:362-371`; the header promises they can't disagree); "the nearest Free ancestor" is walked twice (`shownWith`, `effectiveStatus.ts:32-46`); the board's placement of an Active item is split between `routes/boards.ts:75-83` and `columnRanges.ts:111-112`, which must stay exact opposites; the template-phases query is written four times and `deepSeed.ts:208-219` copies `POST /workflows`' sequence; the hierarchy-field list is spelled six times (`schemas/items.ts`, `routes/items.ts`). Server tests: thirteen local "read an item" lambdas and no shared item POST, four readers of an item's activity entries, and `[['move', move], ['PUT', put]] as const` written 15 times. **Can ride along with** #4, #6, #23.
- **31. Client duplication** [Duplication: client-src, client-tests]. `StatusColumn` copies `BoardColumn`'s frame classes (two 5-class strings meet the styling threshold) and imports two constants from a component file, which the styling guide and File Responsibility both flag (move to `boardBadges.tsx` or a sibling constants file); the "which list holds an item" rule is written in the selectors and `placement.ts::drawsInList`; `useItemManagement.ts` spells the answer-fold steps three times where the sidebar has `foldWrite`; the same card props are re-declared in six prop interfaces; `DragCarveFrameProps` repeats `CardListRegionProps`; the card-list kinds are spelled three times in `dragRegions.ts`. Tests: `toRequest`'s `item` argument is spelled inline at about 13 sites (this range edited every one to add `status`), origin builders miss a Done-with-workphase shape, `sessionAt` and the drag-provider frame are copied into six files, `dragStructure.test.ts` hand-builds elements `regionEl` could, `Workphase` literals in two files, `BoardWithDetails` cast in three, and `region()` repeats its shared fields in both branches. **Can ride along with** #21 and #22.
- **32. E2E duplication** [Duplication: E2E]. The Backlog-list spec is a per-list copy of the Done-list tests and has started to differ (the Done copy checks the zone height and the hover height, the Backlog copy doesn't); a Stub pop-out gesture is inline in seven places; create-then-pin for Backlog items is hand-rolled at six sites because `seedPositionedItems` requires a workphase; "complete in order, waiting for the clock" is copied in seven places; three local readers of the column order; in-file copies in `drag-forced-stop.spec.ts`; viewport overrides in 23 specs, about 20 of them edited for one reason; `readApiState` walks the board apart from `readBoardItems` (`apiSurfaceState.ts:80-90` against `:18-42`); and the item-status specs repeat `entriesSince` and a conflict assertion. **Can ride along with** #20 and #24.
- **33. Tooling duplication and robustness** [Duplication: T; Correctness: T]. `e2e-run` rewrites parts of the case-ID grammar (`grep.mts:15, 27`, `areas.mts:41`) instead of building on `repoIndex.mts` and `carriers.mts`: widen the tail to `\d+[a-z]?` and `test:e2e:area` silently skips a test the reachability gate counts; `run.mts` builds a phase's argument list three times (`:37, 41, 60`) beside a comment saying two must match; four copies of building a `TestFile`; the agent-file regex is written in three places (`config.mts:51`, `classify.mts:25`, `files.mts:105`). Robustness: an area run's smoke phase can select no test and is reported as "smoke failed" (`run.mts:50-68`; `--headed <file>` with no `@smoke` test); `--workers` and `-j` pass through though the guide forbids them (`args.mts:14-24`: a third worker talks to ports where no stack listens); the reachability check skips a test whose title is a variable (`extract.mts:293-298`; none exists today). Playwright's behaviour here is from the pass's own knowledge. **Can ride along with each other:** all sit in `scripts/e2e-run`.
- **34. Test races** [Correctness: E2E]. DRAG-1.14 (a smoke test) reads the row after `release(page)` without waiting for the move to finish (`drag-5-stub-detach.spec.ts:295-301`; use `releaseMove`); BCU-3.6 reloads before the reorder is saved (`boards-layer.spec.ts:398-405`); BCU-8.1 reads the column order once after a wait any board satisfies (`board-status-lists.spec.ts:99-101`). `tests/helpers/itemRepositioningScenario.ts:113-127`'s `orderOf` now reads Attached and Done items too, so `fullOrder` and `projectOrder` could mix scopes (no caller seeds either today). **Can ride along with** #18, #20 and #24.
- **35. The effective-status reader fetches one parent at a time** [Correctness: S1]. `effectiveStatus.ts:18-30` re-reads, through `rowOf`, rows `getBoardScopeItems` already holds (the "repeated round trips" shape in `database.md`); cheap at this scale. Seed it with the caller's rows.
- **36. An older answer takes its own attachment fields** [Correctness: C1t]. `itemWriteReconciliation.ts:85-109`: `withPlacedFields` holds status and workphase to a later-sent write but takes the older answer's `parentId`, `isAttached` and `positionScope`. A Sheet attach that lands before an earlier drag's answer leaves P Free and in Unsorted's Unknown-workphase list until a reload, while the server has it under Q. Practically unreachable on localhost. Keep the attachment fields with status and workphase.
- **37. `makeItem` builds rows the API no longer returns** [Correctness: C1t, C2]. `client/src/test/itemFixture.ts:15-38` gives a Done item `workphaseId: 'todo'`, `positionScope: 'workflow'` and `completedAt: null`, and a Backlog or Attached item `'todo'`. No in-scope test is affected, but a test of the fix for #1 built from it would test the stale shape. Derive the fields from status and attachment. Related: `placement.test.ts:42-46`'s `subject` builds an `origin` that disagrees with the item when none is passed.
- **38. Older specs hand-roll setup `tests/AGENTS.md` now forbids** [Drift: E2E]. `workflow-creation.spec.ts:105` (a raw delete), `tests/api/boards.spec.ts:38-45` (a bare item POST, the shape `seedItem`'s comment names as the failure), `items.spec.ts:13-27, 43-47` and `workflows.spec.ts:34-40`. The code predates the rule.
- **39. A rule that reads as universal** [Drift: C2]. `client/src/AGENTS.md:10`: "Update local state first, then call the API. A drag never waits on the network." Only a drag or move is drawn before its answer; creates, edits and the Sheet's writes await it (`useProjectCollection.ts:135-157`). A rule, not a statement about the code; scope it to drags and moves.
- **40. Migration 0012 leaves a position on every item it made Done** [Correctness: S1]. `0012_item_status.sql:6-9` sets `status` and `completed_at` but not `position`, where `schema.ts:144-145` and `itemHierarchy.ts:533` say a Free Done item has none and every runtime path to Done nulls it. It is harmless in the server (`positionScopeFor` excludes Done, `anchorRefusal` answers first), and it is the data cause of #1's preview (confirmed on `kanban.db`: all 17 migrated Done rows hold a position). The migration is applied and frozen (Triage's "left as shipped" covers four other upgrade items and gives the same reason), so a fix is a **new** migration nulling Free Done positions. `statusMigration.test.ts` seeds no Done row that holds a position. **Can ride along with #1** as the alternative to the client guard's position half.

## Covered by

None new. The only gap a pass found that the roadmap already names is the clear on the way out of a workflow, which merged into its Triage item (see the opening).

## Informational

- **41. The cross-workflow refusal blocks Backlog and Done Free items with a reason that only fits Active ones** [Correctness: S1]. `itemHierarchy.ts:116-142`: "a Free item can't take its workphase with it" is untrue for a Backlog or Done mover, and a detached Done descendant "would keep a workphase". Item-attachment §9 refuses a cross-workflow reparent whenever the subtree would hold any Free item, so the rule in force is wider than its reason; the Cross-Project Item Moves hardening story owns the remaining rules (plan, Out of scope). A question for the PO if that story narrows the boundary; reword the messages if it stays.
- **42. Comments that are true but incomplete or imprecise.** `client/src/AGENTS.md:17-18` and `lib/positionedWrite.ts:43-44` say the board holds an item's workphase to the same rule; the record holds status too (drift-C2 filed these Fix Now, drift-C1t declined: a comment that's still true is never a finding, so they are optional). `schema.ts:227-230` lists activity types `attachment_added` and `action_triggered` that nothing writes, a vocabulary rather than a claim (low confidence). `contracts/mcpTools.test.ts:554` names a move to Done `reopened`. `routes/items.attached.test.ts:294` says "in W1" for the second workphase. `routes/items.crossProject.test.ts:215` says "as Active items always do". `board-status-lists.spec.ts:31-32` calls Unsorted "the bucket for workphases no column covers", and it also holds Unknown-workphase items. `tests/api/itemStatusActive.spec.ts:14` (see #16). `workflow/useBoardLoad.test.ts`'s header covers only overlapping loads; `dragStructure.ts:3-4` says it is "the only code that reads the DOM for regions" and `cardWidthOf` reads a width. The `tests/ui` drag specs `drag-forced-stop.spec.ts`, `drag-band-contracts.spec.ts` and `tests/helpers/seed.ts` have no module header (a convention, not an audit check).
- **43. Documents outside the code, for their owners.** Root `AGENTS.md:52` fuses two table rows: the `labels / item_labels` row ends `… don't consolidate or refactor it || \`chat_threads\` / \`chat_messages\` |`, so the chat row doesn't render (a rendering defect, not a claim about the code). Its Repo Layout line for `scripts/` lists only `check-docs` and `audit-scope`. `.claude/guides/testing-strategy.md:39` lists the areas without `item-status` / `STAT` (about ten specs depend on it; two passes), and its layers table has no row for `server/tests/lib/`'s migration tests. `docs/planning/mvp-roadmap.md:38` names `client/AGENTS.md`, now `client/src/AGENTS.md`.
- **44. Confirmations** (so nobody re-checks them): validate-then-apply has no async gap and every check runs before its transaction; the migration's SQL is static; no catch in scope drops an error; the removal sites leave no guard on the terminal flag; the snapshot chain 0000 → 0011 → 0012 is linked; `inArray` with an empty list is safe on drizzle 0.45; the board read puts each item in exactly one list; the client's answer ordering (`withPlacedFields`, `placedBy`, `replaceItems`) holds; no client path sends a workphase with `backlog` or `done`; test setup stays out of the real API (the only test routes are the existing pins); the new files `itemStatus.ts`, `effectiveStatus.ts`, `itemFacts.ts`, `StatusColumn.tsx` and migration 0012 each own one concept; every wiki pointer in scope resolves, every case ID in the new titles matches the catalog, and no file names a deleted path.

---

## Notes for other roles

*Addressed in the plan's Triage when it is written; not findings.*

- **PO:** #2, #3 and #4 each need a ruling (past-end column drop; a status list's containment; a null project cascaded or refused). Check whether wiki board-drag-interaction §1.1 and §3 should say a Descendants layer's parent can be a status list (drift-C1), and whether §1's region list should name the lists. Item-attachment §9's reason for refusing a cross-workflow move only fits Active items (#41).
- **QA Engineer, then the Test Reviewer** (tests that may not prove their case; not an audit finding): `tests/ui/drag-attach-placement.spec.ts:203-264` B05's quick-release variant asserts positions that hold whether or not the write ran, and the same spec shows a Card set back in its own slot sends an anchor write where DRAG-7.19 and DRAG-3.29 send nothing; `tests/api/items.workphase.test.ts:40-78` says "every write that can name a workphase" and sends no PUT; `scripts/e2e-run/run.test.mts:96-101` ("not a declared skip") passes whether or not a skipped file is counted (`ceil(√2)` equals `ceil(√3)`); `itemListOps.test.ts:158` says "the Backlog and Done lists" and asserts Done; `UnsortedBucket.test.tsx:10-24` copies `BoardView.tsx:426-434`'s wiring; STAT-10.1 and DRAG-5.10 are carried by tests while the catalog has them Planned or `Open`; the same case ID is titled in several files (STAT-5.6, STAT-4.1, STAT-8.1) and `items.status.test.ts:606` and `:722` assert the same case; DRAG-3.30 and DRAG-3.31's Backlog checks sit in two files. `reachability.test.mts:55-59` checks an unknown tag on a test only, not on a describe, so correctness-T's output-noise case is untested.
- **Architect / guide owners:** #43.
- **For #1's fix:** the coverage review's note that DRAG-3.34's tests don't cover a stale workphase on a merged column means the fix needs a Vitest case, which the Coder writes with it.

## What the Code Reviewer should have caught

The diff that wrote each of these already showed it (`.claude/agents/code-reviewer.md`; `.claude/guides/persona-adherence-review.md`). One such finding isn't a miss; the pattern below is evidence for that review's next evaluation.
- Written by the range's own commits: #5 (`mcpTools.ts:186`, `440c63ad`), #6 (`itemHierarchy.ts:554-555`, `440c63ad`), #7 (`:380`, `440c63ad`), #9 (a cascade-removal leftover), #12 to #15 (the status lists became card lists and a dozen comments still said column and sub-row), #17 (names left on re-recorded snapshots), #20 (B18 left behind when its three siblings gained `status`), #22 (two origins missed when `freeOrigin` gained `status`) and #25 (a helper left with a comment naming deleted tests).
- Of 26 Fix Now items, 17 are a comment, title or doc line wrong about the code (#5 to #20 and #25), which matches the prior audits' pattern (59 of 92 in the two contract-migration passes). Correctness found three wrong comments in server tests that the drift pass missed (#16's first three).
- **Lens notes:** correctness-S1t's four Fix Nows are drift-lens (names and comments). correctness-E2E's findings #1 to #4 are test races, which is correctness for test code. drift-S1 #8 (the fused table row) is a rendering defect, not a claim about the code, so it is #43. No pass judged whether a test proves its case; each routed that to a note.

---

## Close-out

*One row per required finding (Fix Now and Routed). Optional findings need no row. Rulings are Nathan's; none is recorded yet.*

| # | Finding | Tier | Lean | Ruling | Landed in |
|---|---|---|---|---|---|
| 1 | Drag reads a Done/Backlog item's stale workphase and position | Fix Now | take | — | — |
| 2 | Column dropped past an end over Backlog/Done is discarded (PO) | Fix Now | take | — | — |
| 3 | Backlog/Done list containment and clamp (PO) | Fix Now | take, after the ruling | — | — |
| 4 | Reparent under a parent with no project (PO) | Fix Now | defer | — | — |
| 5 | `move_item` description | Fix Now | take | — | — |
| 6 | `itemHierarchy.ts:554-555` reason, and the ruling's site | Fix Now | take | — | — |
| 7 | `itemHierarchy.ts:380-381` | Fix Now | take | — | — |
| 8 | `routes/items.ts:73-75, 179-182` | Fix Now | take | — | — |
| 9 | Cascade leftovers: `deepSeed.ts:56`, `ChildrenSection.tsx:52-53` | Fix Now | take | — | — |
| 10 | `schemas/items.ts:1-2` header | Fix Now | take | — | — |
| 11 | `server/AGENTS.md` three lines | Fix Now | take | — | — |
| 12 | Status lists described as column/sub-row | Fix Now | take | — | — |
| 13 | Backlog ghost "previews last" | Fix Now | take | — | — |
| 14 | Smaller client comments | Fix Now | take | — | — |
| 15 | Client test comments and titles | Fix Now | take | — | — |
| 16 | Server test comments and titles | Fix Now | take | — | — |
| 17 | Corpus names that disprove their snapshots (cites F2) | Fix Now | take (three names); F2's IDs stay deferred | — | — |
| 18 | E2E helper and spec comments | Fix Now | take | — | — |
| 19 | `move-item.bru`, `args.test.mts:7` | Fix Now | take | — | — |
| 20 | Skipped B18 and B21: stale body, comments, duplicated setup | Fix Now | take | — | — |
| 21 | Unknown-workphase rule twice, copies differ | Fix Now | take (or route to Story 5) | — | — |
| 22 | Stale origins; duplicate `placements` helper | Fix Now | take | — | — |
| 23 | `boardContents` fixtures; `setupThreePhases` copy | Fix Now | take the second; defer the first | — | — |
| 24 | E2E helper modules build the same board; `reorderColumns` hand-rolled | Fix Now | defer the merge; take the swap | — | — |
| 25 | Dead `addTemplatePhase` | Fix Now | take | — | — |
| 26 | Missing wiki pointers | Fix Now | take | — | — |
| 27 | Position rule written three times | Routed (Story 5) | defer | — | needs the Story 5 Inbound to name it |
