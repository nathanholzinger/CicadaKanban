# Code quality audit — Epic 4

**Started:** 2026-12-24 · **Status:** closed (Work step 9 of [the audit plan](../planning/epic-4-stories/epic-4-audit.md)). Nathan ruled every required finding, and each ruling is carried out (Close-out) · **Next owner:** the Architect, to archive this report with the plan at the epic's close and delete the scope folder

## Scope

- **Frozen end:** `b49e60d18ca7606645af17be0bce7637c2a110d3`, Story 5.1's archive commit. Production code at that commit matches the working tree, whose uncommitted changes are planning docs. Nathan started the audit while the Test Planner's end-of-epic pass runs (2026-12-24), so the audit starts before the point D10 sets. That pass changes test plans and tests, which this audit doesn't read. If production code changes before the passes run, the end moves and the table is checked again.
- **The features** (D2, step 1), from the roadmap's "Living docs this epic changes":
  - the status model and the Tracking choice;
  - Quick Items: Free items, the Stub's and the Card's checkboxes, and the Backlog and Done columns;
  - relative placement on create and move, for items and projects;
  - attach and detach under the status model.
- **The seed** (D2, steps 2 and 3) came from four sources:
  - **pointers** in production code to the epic's sections:
    - item-status: every section;
    - item-positioning §2, §5, §6 and §7.4;
    - positioning §2 and §7;
    - item-attachment §2, §2a, §9, §10, §11a, §12 and §14;
    - boards-columns-unsorted §3, §3a, §3b, §6, §8 and §10;
    - board-drag-interaction §2, §5 and §6.1.

    The roadmap's list doesn't give section numbers for two things, so I added them: §3a is the workflow's reads (Story 1's D5) and §3b is the Backlog and Done columns. Drag §5 holds the drops on those columns;
  - **the data names** D2 lists;
  - **the shared layers** D2 lists;
  - **the files D3 leaves out**, which the search skipped: tests, `client/src/test/`, `generated.ts`, the migrations, `testHelpers.ts` and `deepSeed.ts`.
- **The check against the diff** (D2, step 4): `npm run audit:scope` over `e2e-smoke-suite-audited..b49e60d1` (106 commits), written to the scratchpad, as evidence only.
  - **What it found:** 104 changed production files and `AGENTS.md` files, once tests, migrations and generated code are set aside. The range deleted one production file, `server/src/lib/attachedCascade.ts`, and renamed none. No production code still names that file or the dropped terminal flag.
  - **How the candidates sorted:**

    | Candidates | Files | Ruling |
    |---|---|---|
    | In the seed and changed | 70 | In, except `contract/items.ts`, which the data names picked up but which holds only the contract's registrations |
    | In the seed but unchanged | 7 | In, each with the feature it serves |
    | Changed but not in the seed | 34 | 13 code files and the 5 `AGENTS.md` files ruled in after a look at their diffs; 16 ruled out |

    That's 17 files out in all.
- **The result:** 94 files and 16,215 lines. That's 89 code files (15,212 lines) and the 5 `AGENTS.md` files (1,003 lines). D2's sizing was 118 candidates and 17.8k lines. The difference comes from searching by section rather than by page, which leaves out drag mechanics the epic never touched, such as `forcedStop.ts`.

### Nathan's rulings on the scope

Nathan approved the table and the jobs' sections with each lean below (2026-12-24): job 4 stays whole, the map-only files stay with the map, the split is 17 instances, and both ruled-out files stay out.

1. **Job 4 is 3,252 lines, about 8% over D6's cap of 3,000.**
   - **What takes it over:** `descendantsProjection.ts` (326 lines), the board's Descendants placement. It's what job 4 compares with the sidebar's `useProjectDragReorder.ts`.
   - **Why not split:** the job is items beside projects, and a split would separate them.
   - **Lean:** keep it whole. The other choice is to leave `descendantsProjection.ts` to the map.
2. **20 chosen files are in no job.** They're the "map only" rows below:
   - most are the drag layer's mechanics, which the Backlog and Done drags changed;
   - the others are `BoardView.tsx`, `types.ts`, `schema.ts`, and the workflow and workphase routes and schemas.

   The map reads their headers and signatures, and can nominate their sections to a job. I added `dragRegions.ts` and the workflow-items read to job 2 myself, since each names the list an item is in.
3. **The split is 17 instances, against the plan's 18.** File Responsibility mixes areas, which §10 allows since its checks are local: FR-3 takes the rest of the client together with the server's schemas. That gives 4 instances of about 3.5k to 4.0k lines in place of 5. Drift keeps its 7, each at 3,000 lines or less.
4. **Two ruled-out files that may be worth a second look:**
   - `runMigrations.ts`: the seeded templates lost their Done phases and the terminal flag, and the changes are removals only;
   - the `contract/*.ts` files: their changes are registrations only.

   Both are ruled out. Ask, and they go back into a Drift instance.

### The waves

That's 17 instances in about three usage windows. A window holds about eight (§3).

1. **Wave 1:** the map, D-instr, D-C1a, D-C2 and D-S1a. None of these needs the map's output.
2. **Wave 2:** jobs 1 to 5, once the map's nominated sections have been added.
3. **Wave 3:** D-C1b, D-C1c, D-S1b, then FR-1 to FR-4. That's seven instances. If the window is close to its limit, the File Responsibility instances wait for the next one.

### The table

Every file is read whole by its Drift and File Responsibility instances. "Jobs" names the Duplication jobs a file is in, whole or as sections. The map reads every file. "Serves" is the feature, taken from the file's pointers and data names, or the reason for ruling in a file the seed missed.

**C1, the drag layer** (33 files, 7,774 lines):

| File | Lines | In the epic | Serves | Jobs | Drift | File Resp. |
|---|---|---|---|---|---|---|
| `BandGuides.tsx` | 229 | changed | the board's drops | map only | D-C1a | FR-1 |
| `BoardColumn.tsx` | 224 | changed | attachment and the Stub | 5 | D-C1a | FR-1 |
| `BoardView.tsx` | 442 | changed | status and Tracking, the board's lists | map only | D-C1a | FR-1 |
| `CardList.tsx` | 136 | changed | the board's drops | 5 | D-C1a | FR-1 |
| `HierarchyModal.tsx` | 219 | changed | the hierarchy modal's Stubs and their boxes | 5 | D-C1a | FR-1 |
| `KanbanCard.tsx` | 415 | changed | attachment and the Stub | 5 | D-C1a | FR-1 |
| `StubRows.tsx` | 277 | changed | attachment and the Stub, status and Tracking | 5 | D-C1a | FR-1 |
| `UnsortedBucket.tsx` | 89 | changed | the board's lists | 5 | D-C1a | FR-1 |
| `dragChrome.tsx` | 289 | changed | the board's drops | 5 | D-C1a | FR-1 |
| `workflow/CardExpansionContext.ts` | 32 | unchanged | which Cards' Stubs are open | map only | D-C1c | FR-1 |
| `workflow/DragSessionContext.ts` | 208 | changed | the drag session, with the drops on Backlog and Done | map only | D-C1b | FR-2 |
| `workflow/EffectiveStatusContext.ts` | 63 | changed | attachment and the Stub, status and Tracking | 2, 3 | D-C1c | FR-1 |
| `workflow/HierarchyModalContext.ts` | 76 | changed | attachment and the Stub | 2 | D-C1c | FR-1 |
| `workflow/descendantsProjection.ts` | 326 | changed | status and Tracking, the board's drops | 4 | D-C1b | FR-2 |
| `workflow/descendantsSection.ts` | 116 | changed | attachment and the Stub | 2 | D-C1c | FR-1 |
| `workflow/dragBands.ts` | 109 | changed | the board's drops | map only | D-C1b | FR-2 |
| `workflow/dragClassification.ts` | 55 | unchanged | drag-target classification, which reads `isStub` | 2 | D-C1b | FR-2 |
| `workflow/dragCollision.ts` | 317 | changed | the board's drops | map only | D-C1b | FR-2 |
| `workflow/dragOverlayGeometry.ts` | 179 | changed | the board's drops | map only | D-C1b | FR-2 |
| `workflow/dragPickup.ts` | 147 | changed | attachment and the Stub, the board's drops | map only | D-C1b | FR-2 |
| `workflow/dragRegions.ts` | 283 | changed | status and Tracking, the board's drops, the board's lists | 2 | D-C1b | FR-2 |
| `workflow/dragRequest.ts` | 214 | changed | attachment and the Stub, placement, status and Tracking, the board's drops | 1, 3, 4 | D-C1c | FR-1 |
| `workflow/dragStructure.ts` | 355 | changed | the board's drag structure, with the Backlog and Done lists | map only | D-C1b | FR-2 |
| `workflow/dragTuning.ts` | 147 | changed | the board's drops | map only | D-C1b | FR-2 |
| `workflow/effectiveStatusReaders.ts` | 99 | changed | attachment and the Stub, status and Tracking | 2 | D-C1c | FR-1 |
| `workflow/itemListOps.ts` | 481 | changed | attachment and the Stub, placement, status and Tracking, the board's drops, the board's lists | 2, 3 | D-C1c | FR-1 |
| `workflow/itemWriteReconciliation.ts` | 178 | changed | attachment and the Stub, status and Tracking | 3 | D-C1c | FR-1 |
| `workflow/placement.ts` | 244 | changed | attachment and the Stub, placement, status and Tracking, the board's drops | 1, 4 | D-C1b | FR-2 |
| `workflow/popSession.ts` | 477 | changed | the board's drops | map only | D-C1b | FR-2 |
| `workflow/useBoardDnd.ts` | 923 | changed | attachment and the Stub, placement, status and Tracking, the board's drops | 1, 3 | D-C1c | FR-2 |
| `workflow/useBoardLoad.ts` | 120 | changed | the board's lists | map only | D-C1c | FR-1 |
| `workflow/useItemManagement.ts` | 248 | changed | attachment and the Stub, status and Tracking, the board's lists | 1, 2, 3 | D-C1c | FR-1 |
| `workflow/usePendingGhostGuard.ts` | 57 | changed | a re-drag's pending marker, which keeps a drop's status | 3 | D-C1c | FR-1 |

**C2, the rest of the client** (25 files, 2,913 lines):

| File | Lines | In the epic | Serves | Jobs | Drift | File Resp. |
|---|---|---|---|---|---|---|
| `api/items.ts` | 45 | unchanged | the item writes' client calls | 3 | D-C2 | FR-3 |
| `api/projects.ts` | 41 | changed | project placement on create and move (anchor and side) | 3 | D-C2 | FR-3 |
| `api/shared.ts` | 73 | unchanged | the client's reading of a write's answer and its reindex disclosure | 3 | D-C2 | FR-3 |
| `api/transportTypes.ts` | 112 | changed | status and Tracking | 3 | D-C2 | FR-3 |
| `BoardDragRoot.tsx` | 71 | changed | the board's drag root, which the Backlog and Done drags changed | map only | D-C2 | FR-3 |
| `InlineItemForm.tsx` | 89 | changed | attachment and the Stub | 1 | D-C2 | FR-3 |
| `ItemCheckbox.tsx` | 56 | changed | attachment and the Stub, status and Tracking | 3, 5 | D-C2 | FR-3 |
| `ItemDetailPanel.tsx` | 415 | changed | attachment and the Stub, status and Tracking | 3 | D-C2 | FR-3 |
| `StatusColumn.tsx` | 46 | changed | the board's drops, the board's lists | 5 | D-C2 | FR-3 |
| `WorkphaseCardList.tsx` | 42 | changed | a workphase's list, given the lists' shared props | 5 | D-C2 | FR-3 |
| `boardBadges.tsx` | 46 | changed | a Card's and a Stub's badges | 5 | D-C2 | FR-3 |
| `item-detail/ChildrenSection.tsx` | 129 | changed | attachment and the Stub, status and Tracking | 1, 3, 5 | D-C2 | FR-3 |
| `item-detail/DetailSection.tsx` | 98 | changed | `CheckboxField`: the Sheet's Attached box and an add form's Quick option | 5 | D-C2 | FR-3 |
| `item-detail/ParentSection.tsx` | 91 | changed | the Sheet's attach toggle | 1, 3 | D-C2 | FR-3 |
| `item-detail/TrackingSection.tsx` | 55 | changed | status and Tracking | 1, 3 | D-C2 | FR-3 |
| `sidebar/projectTreeUtils.ts` | 134 | changed | placement: the sidebar's drag | 4 | D-C2 | FR-3 |
| `sidebar/useProjectCollection.ts` | 202 | changed | the sidebar's project writes (`writeInTurn`) | 3 | D-C2 | FR-3 |
| `sidebar/useProjectDragReorder.ts` | 246 | changed | placement: the sidebar's drag | 4 | D-C2 | FR-3 |
| `lib/effectiveStatus.ts` | 89 | changed | attachment and the Stub, status and Tracking | 2 | D-C2 | FR-3 |
| `lib/hierarchy.ts` | 278 | changed | shared layer | 4 | D-C2 | FR-3 |
| `lib/hierarchyPlacement.ts` | 245 | changed | shared layer | 4 | D-C2 | FR-3 |
| `lib/isStub.ts` | 11 | unchanged | whether an item is drawn as a Stub | 2 | D-C2 | FR-3 |
| `lib/positionedWrite.ts` | 71 | unchanged | the shared fold of a write’s answer | 3 | D-C2 | FR-3 |
| `lib/tracking.ts` | 16 | changed | status and Tracking | 1, 2 | D-C2 | FR-3 |
| `types.ts` | 212 | changed | attachment and the Stub, status and Tracking, the board's lists | map only | D-C2 | FR-3 |

**S1, the server** (31 files, 4,525 lines):

| File | Lines | In the epic | Serves | Jobs | Drift | File Resp. |
|---|---|---|---|---|---|---|
| `db/schema.ts` | 249 | changed | placement, status and Tracking | map only | D-S1b | FR-3 |
| `domain/hierarchyRequest.ts` | 21 | changed | status and Tracking | 1 | D-S1b | FR-3 |
| `domain/itemStatus.ts` | 23 | changed | status and Tracking | 1, 2 | D-S1b | FR-3 |
| `domain/positioning.ts` | 13 | changed | placement | 4 | D-S1b | FR-3 |
| `lib/attachedChild.ts` | 37 | changed | attachment and the Stub, status and Tracking | 1, 2 | D-S1a | FR-4 |
| `lib/boardContents.ts` | 124 | changed | attachment and the Stub, status and Tracking, the board's lists | 2, 5 | D-S1a | FR-4 |
| `lib/columnRanges.ts` | 167 | changed | the board's lists | 2 | D-S1a | FR-4 |
| `lib/effectiveStatus.ts` | 48 | changed | attachment and the Stub, status and Tracking | 2 | D-S1a | FR-4 |
| `lib/itemCreate.ts` | 139 | changed | attachment and the Stub, placement, status and Tracking | 1, 4 | D-S1a | FR-4 |
| `lib/itemFacts.ts` | 38 | changed | placement, status and Tracking | 2 | D-S1a | FR-4 |
| `lib/itemHierarchy.ts` | 429 | changed | shared layer; attachment and the Stub, placement, status and Tracking | 1, 4 | D-S1a | FR-4 |
| `lib/itemPositionScope.ts` | 87 | changed | attachment and the Stub, placement, status and Tracking | 2, 4 | D-S1a | FR-4 |
| `lib/itemTree.ts` | 250 | changed | shared layer | 4 | D-S1a | FR-4 |
| `lib/itemWriteRecords.ts` | 168 | changed | attachment and the Stub, status and Tracking | 1 | D-S1a | FR-4 |
| `lib/itemWriteRules.ts` | 201 | changed | shared layer; attachment and the Stub, placement, status and Tracking | 1 | D-S1a | FR-4 |
| `lib/mcpTools.ts` | 284 | changed | status and Tracking | 1 | D-S1a | FR-4 |
| `lib/positionResolver.ts` | 336 | changed | shared layer; placement | 3, 4 | D-S1a | FR-4 |
| `lib/projectPosition.ts` | 89 | changed | placement | 4 | D-S1a | FR-4 |
| `lib/projectWorkflowArrival.ts` | 50 | changed | attachment and the Stub | 1 | D-S1a | FR-4 |
| `lib/workflowItems.ts` | 106 | changed | status and Tracking, the board's lists | 2 | D-S1a | FR-4 |
| `routes/items.ts` | 347 | changed | attachment and the Stub, placement, status and Tracking | 1, 3, 4 | D-S1b | FR-4 |
| `routes/projects.ts` | 212 | changed | placement | 3, 4 | D-S1b | FR-4 |
| `routes/workflows.ts` | 231 | changed | the board's lists | 2 | D-S1b | FR-4 |
| `routes/workphases.ts` | 121 | changed | the board's lists | map only | D-S1b | FR-4 |
| `schemas/boards.ts` | 68 | changed | the board read's lists: Backlog, Done, Attached, Unsorted | 2 | D-S1b | FR-3 |
| `schemas/common.ts` | 133 | unchanged | the refusal of a write's `position` (relative placement) | 4 | D-S1b | FR-3 |
| `schemas/items.ts` | 262 | changed | attachment and the Stub, placement, status and Tracking | 1, 4 | D-S1b | FR-3 |
| `schemas/placementFields.ts` | 71 | changed | placement | 4 | D-S1b | FR-3 |
| `schemas/projects.ts` | 124 | changed | project placement on create and move | 4 | D-S1b | FR-3 |
| `schemas/workflows.ts` | 51 | changed | the board's lists | map only | D-S1b | FR-3 |
| `schemas/workphases.ts` | 46 | changed | status and Tracking | map only | D-S1b | FR-3 |

**The instructions** (5 files, 1,003 lines):

| File | Lines | In the epic | Serves | Jobs | Drift | File Resp. |
|---|---|---|---|---|---|---|
| `AGENTS.md` | 247 | changed | instructions | — | D-instr | — |
| `client/src/AGENTS.md` | 79 | changed | instructions | — | D-instr | — |
| `client/src/components/workflow/AGENTS.md` | 481 | changed | instructions | — | D-instr | — |
| `server/AGENTS.md` | 108 | changed | instructions | — | D-instr | — |
| `server/src/db/AGENTS.md` | 88 | changed | instructions | — | D-instr | — |

**Ruled out** (changed by the epic, not in the seed or ruled out by D3):

| File | Lines | Why it's out |
|---|---|---|
| `client/src/components/workflow/useWorkphaseManagement.ts` | 48 | Groundwork: the workphase add form's drafts moved out |
| `client/src/components/ProjectSidebar.tsx` | 144 | a one-line edit at a call site (project placement) |
| `client/src/components/WorkphaseManagerPanel.tsx` | 132 | Groundwork: the workphase add form's drafts moved into the panel |
| `server/src/db/deepSeed.ts` | 265 | D3: the deep stack's dev seed |
| `server/src/db/runMigrations.ts` | 137 | removals only: the templates' Done phases and the terminal flag |
| `server/src/lib/activityLog.ts` | 28 | comments only, one line |
| `server/src/lib/projectCascade.ts` | 46 | comments only, one line |
| `server/src/lib/workflowCascade.ts` | 27 | comments only, two lines |
| `server/src/lib/workflowWorkphases.ts` | 28 | removals only: the terminal flag |
| `server/src/routes/boards.ts` | 101 | its read moved to `boardContents.ts`; the handler is one call |
| `server/src/routes/columns.ts` | 168 | a call's argument dropped with the terminal flag |
| `server/src/routes/testHelpers.ts` | 127 | D3: test-only routes |
| `server/src/schemas/columns.ts` | 52 | comments only, one line |
| `server/src/schemas/contract/items.ts` | 116 | the contract's registrations only |
| `server/src/schemas/contract/projects.ts` | 108 | the contract's registrations only |
| `server/src/schemas/contract/workflows.ts` | 110 | the contract's registrations only |
| `server/src/schemas/contract/workphases.ts` | 82 | the contract's registrations only |

**The jobs' sections** (D6). "Whole" files are read whole; a sectioned file lists its symbols with their lines at the end SHA, each from the comment above it to its closing line, with the header and imports:

- **Job 1. Deciding attachment, status and Tracking on a write** — 2,617 lines:
  - `server/src/lib/itemHierarchy.ts`, whole (429): shared layer: the hierarchy-write primitive
  - `server/src/lib/itemWriteRules.ts`, whole (201): shared layer: the rules a create and a move share
  - `server/src/lib/itemCreate.ts` (90 of 139): header and imports, CreateRequest (1–46); SettledCreate (48–49); resolveCreate (51–68); settleCreate (70–93). a create's attachment, status and Tracking
  - `server/src/domain/itemStatus.ts`, whole (23): under 150 lines
  - `server/src/domain/hierarchyRequest.ts`, whole (21): under 150 lines
  - `server/src/lib/attachedChild.ts`, whole (37): under 150 lines: the attached and Free Active facts the rules read
  - `server/src/schemas/items.ts`, whole (262): most of it is the job's: the status, Tracking and hierarchy fields
  - `server/src/routes/items.ts` (277 of 347): header and imports (1–34); post('/') (74–213); put('/:id') (215–292); patch('/:id/move') (294–318). the create, PUT and move handlers
  - `server/src/lib/mcpTools.ts` (210 of 284): header and imports (1–21); hierarchyValuesOf (56–65); trackingChange (74–80); mcpTools (82–253). the MCP tools' create, update and move
  - `server/src/lib/projectWorkflowArrival.ts`, whole (50): under 150 lines
  - `server/src/lib/itemWriteRecords.ts`, whole (168): most of it is the job's: what a write records
  - `client/src/lib/tracking.ts`, whole (16): under 150 lines
  - `client/src/components/item-detail/TrackingSection.tsx`, whole (55): under 150 lines: the Sheet's Tracking
  - `client/src/components/item-detail/ParentSection.tsx`, whole (91): under 150 lines: the Sheet's attach toggle
  - `client/src/components/item-detail/ChildrenSection.tsx`, whole (129): under 150 lines: a child's attach toggle and the Sheet's child create
  - `client/src/components/InlineItemForm.tsx`, whole (89): under 150 lines: the add form's Quick option
  - `client/src/components/workflow/useItemManagement.ts` (44 of 248): header and imports (1–31); handleCreateItem (182–194). the board's inline create
  - `client/src/components/workflow/placement.ts` (156 of 244): header and imports (1–22); placementFor (85–187); drawsInList (195–201); regionListFor (203–226). a drop's status and Tracking claim
  - `client/src/components/workflow/useBoardDnd.ts` (158 of 923): header and imports (1–132); checkMarker (169–180); checkItem (812–825). the checkbox's status write on the board
  - `client/src/components/workflow/dragRequest.ts` (111 of 214): header and imports (1–26); toRequest (75–97); requestFor (99–160). what a drop's request names
- **Job 2. Reading status: effective status and which list an item is in** — 1,879 lines:
  - `server/src/lib/effectiveStatus.ts`, whole (48): under 150 lines
  - `server/src/lib/itemFacts.ts`, whole (38): under 150 lines
  - `server/src/lib/attachedChild.ts`, whole (37): under 150 lines
  - `server/src/domain/itemStatus.ts`, whole (23): under 150 lines: `trackingInEffect`
  - `server/src/lib/boardContents.ts`, whole (124): under 150 lines: the board read's lists
  - `server/src/lib/workflowItems.ts`, whole (106): under 150 lines: the workflow's reads
  - `server/src/lib/itemPositionScope.ts` (35 of 87): header and imports (1–22); classifyPositionScope (25–37). which scope an item's status puts it in
  - `server/src/lib/columnRanges.ts` (21 of 167): header and imports (1–8); computeUncovered (97–109). what Unsorted holds
  - `server/src/schemas/boards.ts`, whole (68): under 150 lines: the board read's shape
  - `client/src/lib/effectiveStatus.ts`, whole (89): under 150 lines
  - `client/src/components/workflow/EffectiveStatusContext.ts`, whole (63): under 150 lines
  - `client/src/components/workflow/effectiveStatusReaders.ts`, whole (99): under 150 lines
  - `client/src/components/workflow/itemListOps.ts`, whole (481): most of it is the job's: the rendered reads and the lists
  - `client/src/components/workflow/useItemManagement.ts` (60 of 248): header and imports (1–31); getWorkphaseItems (145–147); getMergedColumnItems (149–151); getStatusItems (153–155); getUnknownWorkphaseItems (157–159); getNoWorkphaseItems (161–163); hasUnknownWorkphaseItems (165–172); hasNoWorkphaseItems (174–176); getAttachedChildren (178–180). the board's list getters
  - `client/src/lib/isStub.ts`, whole (11): under 150 lines
  - `client/src/lib/tracking.ts`, whole (16): under 150 lines
  - `client/src/components/workflow/descendantsSection.ts`, whole (116): under 150 lines
  - `client/src/components/workflow/HierarchyModalContext.ts`, whole (76): under 150 lines: which of the modal's rows are Stubs
  - `client/src/components/workflow/dragClassification.ts`, whole (55): under 150 lines: which items are drawn as a Stub
  - `client/src/components/workflow/dragRegions.ts`, whole (283): the list a drop region names: a workphase, Backlog or Done
  - `server/src/routes/workflows.ts` (30 of 231): header and imports (1–20); get('/:id/items') (93–102). the workflow's items read
- **Job 3. A write's round trip, from the action to the fold** — 2,063 lines:
  - `server/src/lib/positionResolver.ts` (31 of 336): header and imports (1–16); ReindexedPosition (30–32); withReindexDisclosure (134–145). the answer's reindex disclosure
  - `server/src/routes/items.ts` (40 of 347): header and imports (1–34); respondWithItem (37–42). an item write's answer
  - `server/src/routes/projects.ts` (24 of 212): header and imports (1–18); projectResponse (21–26). a project write's answer
  - `client/src/lib/positionedWrite.ts`, whole (71): shared layer: the fold
  - `client/src/api/items.ts`, whole (45): under 150 lines
  - `client/src/api/projects.ts`, whole (41): under 150 lines
  - `client/src/api/shared.ts`, whole (73): under 150 lines
  - `client/src/api/transportTypes.ts`, whole (112): under 150 lines
  - `client/src/components/workflow/itemWriteReconciliation.ts`, whole (178): most of it is the job's
  - `client/src/components/workflow/useItemManagement.ts`, whole (248): most of it is the job's: the write tracker and the folds
  - `client/src/components/sidebar/useProjectCollection.ts`, whole (202): most of it is the job's: the sidebar's project writes
  - `client/src/components/ItemDetailPanel.tsx` (112 of 415): header and imports (1–26); saveTitle (171–187); saveDesc (189–210); handleDelete (212–225); handleItemUpdated (230–236); refreshDepths (238–249); handleChildCreated (251–255); handleChildUpdated (257–265). the Sheet's writes and folds
  - `client/src/components/item-detail/ParentSection.tsx`, whole (91): under 150 lines
  - `client/src/components/item-detail/ChildrenSection.tsx`, whole (129): under 150 lines
  - `client/src/components/item-detail/TrackingSection.tsx`, whole (55): under 150 lines
  - `client/src/components/workflow/EffectiveStatusContext.ts`, whole (63): under 150 lines: `useItemCheck`
  - `client/src/components/ItemCheckbox.tsx`, whole (56): under 150 lines
  - `client/src/components/workflow/useBoardDnd.ts` (276 of 923): header and imports (1–132); resyncBoard (748–765); releaseDescendants (767–775); commitRelease (777–810); checkItem (812–825); handleDragEnd (827–895). a drop's and a check's write
  - `client/src/components/workflow/dragRequest.ts` (78 of 214): header and imports (1–26); pendingPlacementFor (162–176); sendItemMove (178–214). a drop's write
  - `client/src/components/workflow/usePendingGhostGuard.ts`, whole (57): under 150 lines
  - `client/src/components/workflow/itemListOps.ts` (81 of 481): header and imports, PlacementSlot (1–40); Placement (42–80); Placements (115–115); NO_PLACEMENTS (117–117). the pending marker
- **Job 4. Placement: where an item or a project goes** — 3,252 lines:
  - `server/src/lib/positionResolver.ts`, whole (336): shared layer
  - `server/src/lib/itemTree.ts`, whole (250): shared layer: `parentRefusal`, the depth caps
  - `server/src/lib/itemPositionScope.ts`, whole (87): under 150 lines
  - `server/src/lib/itemCreate.ts` (76 of 139): header and imports (1–32); createScope (95–99); resolveCreatePlacement (101–139). a create's placement
  - `server/src/lib/itemHierarchy.ts` (169 of 429): header and imports (1–43); applyHierarchyRequest (304–429). a move's placement
  - `server/src/lib/projectPosition.ts`, whole (89): under 150 lines
  - `server/src/schemas/placementFields.ts`, whole (71): under 150 lines
  - `server/src/domain/positioning.ts`, whole (13): under 150 lines
  - `server/src/schemas/projects.ts`, whole (124): under 150 lines
  - `server/src/schemas/common.ts` (23 of 133): header and imports (1–13); forbiddenPositionError (47–56). the refusal of a write's `position`
  - `server/src/schemas/items.ts` (83 of 262): header and imports (1–41); anchorIdSchema, placementSideSchema (56–63); itemMoveFieldsSchema, itemMoveIntentSchema, itemMoveSchema (107–122); parseItemMove (143–160). an item's placement fields
  - `server/src/routes/items.ts` (199 of 347): header and imports (1–34); post('/') (74–213); patch('/:id/move') (294–318). the create and move handlers
  - `server/src/routes/projects.ts` (164 of 212): header and imports (1–18); post('/') (49–94); put('/:id') (96–141); patch('/:id/move') (143–196). the create, PUT and move handlers
  - `client/src/lib/hierarchy.ts`, whole (278): shared layer
  - `client/src/lib/hierarchyPlacement.ts`, whole (245): shared layer
  - `client/src/components/workflow/placement.ts`, whole (244): most of it is the job's
  - `client/src/components/workflow/dragRequest.ts` (95 of 214): header and imports, anchorFor (1–35); isIdentity (37–73); toRequest (75–97). a drop's anchor and side
  - `client/src/components/workflow/descendantsProjection.ts`, whole (326): most of it is the job's: the board's Descendants placement
  - `client/src/components/sidebar/useProjectDragReorder.ts`, whole (246): most of it is the job's: the sidebar's placement
  - `client/src/components/sidebar/projectTreeUtils.ts`, whole (134): under 150 lines
- **Job 5. Drawing a list of items (whole files)** — 2,190 lines:
  - `server/src/lib/boardContents.ts`, whole (124): what the board read gives each list
  - `client/src/components/CardList.tsx`, whole (136)
  - `client/src/components/BoardColumn.tsx`, whole (224)
  - `client/src/components/StatusColumn.tsx`, whole (46)
  - `client/src/components/UnsortedBucket.tsx`, whole (89)
  - `client/src/components/WorkphaseCardList.tsx`, whole (42)
  - `client/src/components/boardBadges.tsx`, whole (46)
  - `client/src/components/StubRows.tsx`, whole (277)
  - `client/src/components/KanbanCard.tsx`, whole (415)
  - `client/src/components/ItemCheckbox.tsx`, whole (56)
  - `client/src/components/HierarchyModal.tsx`, whole (219)
  - `client/src/components/item-detail/ChildrenSection.tsx`, whole (129)
  - `client/src/components/item-detail/DetailSection.tsx`, whole (98): `CheckboxField`: the Sheet's and an add form's boxes
  - `client/src/components/dragChrome.tsx`, whole (289)

**The instances:**

| Instance | Holds | Files | Lines |
|---|---|---|---|
| D-C1a | the board's components | 9 | 2,320 |
| D-C1b | the drag layer's mechanics | 12 | 2,847 |
| D-C1c | the drag layer's state, lists and writes | 12 | 2,607 |
| D-C2 | the rest of the client | 25 | 2,913 |
| D-S1a | the server's `lib/` | 16 | 2,553 |
| D-S1b | the server's schema, domain, routes and schemas | 15 | 1,972 |
| D-instr | the five `AGENTS.md` files | 5 | 1,003 |
| FR-1 | the board's components, and the drag layer's state, lists and writes but `useBoardDnd.ts` | 20 | 4,004 |
| FR-2 | the drag layer's mechanics, and `useBoardDnd.ts` | 13 | 3,770 |
| FR-3 | the rest of the client, and the server's schema, domain and schemas | 36 | 3,974 |
| FR-4 | the server's `lib/` and routes | 20 | 3,464 |
| map | every chosen code file's header, imports and signatures, client and server | 89 | 15,212 (read in outline) |
| job-1 to job-5 | one Duplication job each, as in the sections above, with the map's additions | 14–21 | 2,097–3,312 |

**The map's additions.** The map's nominated sections joined the job scopes before wave 2, so the jobs' sizes above are before them. After them: job 1, 2,952 lines; job 2, 2,097; job 3, 2,173; job 4, 3,312; job 5, 2,260. Each nomination went to its job's scope as a comparison to read in full:
- **job 1:** the "Free Backlog or Active" predicate and append loop, the workflow-arrival bracket, the first-workphase test, the Sheet's attachment reads, and the anchor-refusal maps;
- **job 2:** the projects walk in `workflowItems.ts`, the two depth reads, "needs attention", and the board answer's lists;
- **job 3:** the re-read on a mid-read answer, and the two pending tests;
- **job 4:** the anchor-refusal maps, and `resultingScope` beside `createScope`, with the sections the map named (`settleDetachedDescendants`, `projectWorkflowArrival.ts`, `placementRefusal`, `routes/workflows.ts`'s create);
- **job 5:** the raw-id type pill.

Not assigned: the map's comparison 12 (recorded at `hierarchy.ts:70-72`) and 14 (client and server, the rule only).

## How it ran

- **Every instance ran cold** in three waves, as above. All 17 finished. Their reports are in `epic-4-scopes/results/`.
- **Re-traced by hand against the end SHA:**
  - every Fix Now a pass raised: 14 from Drift and 3 from Duplication;
  - the five leads one pass passed to another's area that the receiving Drift pass didn't raise;
  - the correctness points the passes raised outside their lenses.

  Two Drift findings and two Duplication Fix Now findings didn't hold up as Fix Now (#52, #54, #18).
- **What the merge read** (the plan's D9):
  - the plan;
  - [MVP Deferrals](../planning/mvp-deferrals.md);
  - the roadmap: nothing in it is addressed to this audit;
  - the Inbound deferrals of [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md) and of the hardening stories, [Cross-Project Item Moves](../planning/tech-debt-stories/hardening/cross-project-item-moves.md) among them;
  - [Board Rework](../planning/tech-debt-stories/board-rework.md) and [Epic 7's decisions](../planning/epic-7-decisions.md), where the MVP deferrals point;
  - the six story audits' Close-out tables, for matching;
  - Stories 3 and 4's closes, where a finding turned on their rulings (#52, #53).
- **The epic close's coverage review isn't written yet.** The Test Planner's end-of-epic pass is still running. No finding here concerns a test title or what a test proves, so none merges into it.
- **Production code didn't change** between the frozen end and Reconcile.
- **Lens per finding:** every finding below is one the story audits missed, unless it matches an earlier ruling or deferral, which the finding names. Its heading names the passes that found it.

## Fix Now

### Correctness

#### 1. Clearing a description in the Sheet doesn't clear it [Duplication & Abstraction, job 3, outside its lens]
- **Where:** `client/src/components/ItemDetailPanel.tsx:194-202`, `saveDesc`.
- **Problem:** an emptied draft gives `newDesc` null, and the write sends `description: newDesc ?? undefined`, so the request leaves the field out and the server changes nothing. The Sheet then takes `updated.description` from the answer, which is the old text.
- **Scenario:** open an item with a description, empty the field and click away. The old description comes back, and the database keeps it.
- **Fix:** send `description: newDesc`. `UpdateItemInput` takes null, and the PUT route stores it. Add a Vitest in `ItemDetailPanel.test.tsx`.
- **Wiki:** item-sheet, Open questions: the Sheet is a working placeholder. A placeholder that has stopped working altogether is still a finding, and clearing a description never works. The API's half is api-standards §2.2: null clears a `description`. The fix needs no PO ruling.
- **Not the epic's code:** the line predates the epic (`88e3c277`, 2026-07-05), so no story audit's range held it.

### Drift

#### 2. `BandGuides.tsx` says the ShortCard pins its own height [Consistency & Drift, D-C1a]
- **Where:** `client/src/components/BandGuides.tsx:18-21`.
- **Problem:** it says the ghost row (`KanbanCard.tsx::ShortCard`) "is pinned to exactly `SHORT_CARD_HEIGHT_PX`". `ShortCard` sets no height. The pin is in `KanbanCard`'s root style (`KanbanCard.tsx:232`), as `KanbanCard.tsx:100-104` says.
- **Fix:** "the ghost row (`KanbanCard`'s root, drawn as a ShortCard) is pinned to …".

#### 3. A subproject's create cites project-tree §2 for opening its parent [Consistency & Drift, D-C2]
- **Where:** `client/src/components/sidebar/useProjectCollection.ts:142`.
- **Problem:** §2 is what the drag shows. A create opening its parent is §11 (and §5), which the file's header already cites for edits.
- **Fix:** `wiki project-tree §11`. `useProjectDragReorder.ts:205` cites §2 for a drop, and §2 does state that rule, so it stays.

#### 4. `InlineItemForm`'s `onSubmit` says true clears the draft [Consistency & Drift, D-C2]
- **Where:** `client/src/components/InlineItemForm.tsx:25-27`, against `:59`.
- **Problem:** true only calls `onDone()`. Nothing resets `title`, `type` or `quick`. The draft goes because both callers' `onDone` unmounts the form.
- **Fix:** "true fires `onDone`, which both callers use to hide the form, and that drops the draft; false leaves the form open with the draft intact".

#### 5. `buildParentOptions`'s default names a caller that doesn't exist [Consistency & Drift, D-C2]
- **Where:** `client/src/lib/hierarchy.ts:248-249`.
- **Problem:** the default is "enough for a same-parent-scoped list (e.g. an item's sibling candidates)". Its only default-mode caller, `ParentSection.tsx:18-20`, passes every item in the project.
- **Fix:** "enough for a flat candidate list, such as the Sheet's same-project parent picker".

#### 6. `DragSessionContext.ts`'s header lists the session's fields, without `firstWorkphaseId` [Consistency & Drift, D-C1b]
- **Where:** `client/src/components/workflow/DragSessionContext.ts:1-3`, against `:66-70`.
- **Problem:** the list reads as complete. `firstWorkphaseId`, which `dragPickup.ts` sets and `placement.ts::regionListFor` reads, is missing.
- **Fix:** add it, or drop the enumeration.
- **For the Code Reviewer:** the diff that added the field (`de1b94b1`, Story 5.1) touched the interface the header lists.

#### 7. `useIsLockedAtCard` says KanbanCard reads it four ways [Consistency & Drift, D-C1b]
- **Where:** `client/src/components/workflow/DragSessionContext.ts:161-170`.
- **Problem:** `KanbanCard.tsx:257-263` also reads it to set `zoomedItem`, a fifth way, and `HierarchyModal.tsx:149` reads it too.
- **Fix:** drop the count ("a Card reads it to: …") and add the zoom.

#### 8. The drag layer's `AGENTS.md` puts band values in `dragTuning.ts` [Consistency & Drift, D-C1b; D-instr read the file and passed it]
- **Where:** `client/src/components/workflow/AGENTS.md:195-196`.
- **Problem:** "every tunable threshold, band and overlay value". `dragTuning.ts` holds no band value, and its header (`:9-11`) says the band reservation's height "isn't here".
- **Fix:** drop "band".

#### 9. `seedFor` puts the sidebar's seed in `handleDragMove` [Consistency & Drift, D-C1b]
- **Where:** `client/src/components/workflow/descendantsProjection.ts:253-254`.
- **Problem:** the sidebar's seed, its own depth at pickup, is passed to `computeProjection` in `useProjectDragReorder.ts::placementAt` (`:167-174`). Move, over and end all reach it. `handleDragMove` holds one call to `drawPlacement`.
- **Fix:** point at `useProjectDragReorder.ts::placementAt`.

#### 10. `Placement` says its `workphaseId` and `status` are left out when they don't change [Consistency & Drift, D-C1c]
- **Where:** `client/src/components/workflow/itemListOps.ts:44-47`, `:58-59`.
- **Problem:**
  - a card-list placement always names both. `placement.ts::regionListFor` returns the status for every one, and the item's own workphase when the region holds it (`placement.ts:196`). A Free card's origin names both too (`dragPickup.ts:143`);
  - it's the request that leaves out an unchanged field (`dragRequest.ts:111-112`).
- **Fix:** drop the two "doesn't change" clauses, or say the move request leaves an unchanged field out. #16 adds a line to the same file.

#### 11. `useBoardLoad.ts` says every load sets the board to null [Consistency & Drift, D-C1c]
- **Where:** `client/src/components/workflow/useBoardLoad.ts:109`.
- **Problem:** "loadBoard's synchronous setBoard(null)/setLoading(true) at the top". `setBoard(null)` runs only when no board is selected (`:57`). A load with a board sets only `setLoading(true)` and keeps the board drawn, as the file's header says.
- **Fix:** "loadBoard's synchronous `setLoading(true)`".

#### 12. `foldSheetAnswer`'s premise says each Sheet section disables its own control [Duplication & Abstraction, job 1's note; D-C1c held the file and passed it]
- **Where:** `client/src/components/workflow/useItemManagement.ts:201-202`, against `item-detail/ChildrenSection.tsx:40-48, 98-108`.
- **Problem:** the children's Attached toggles disable nothing while their write is out. Two toggles in the same section can have writes out at once, as well as two sections. The comment's conclusion, that writes can land in reverse, still holds.
- **Fix:** "each section disables at most its own control (a child's Attached toggle disables none), so …". Epic 7's Q7 already records the toggle's missing guard.

#### 13. `activity_log.type` lists two types nothing writes [Consistency & Drift, D-S1b]
- **Where:** `server/src/db/schema.ts:228-229`.
- **Problem:** `'attachment_added'` and `'action_triggered'` are listed, but no production code writes either. The attachments route and `mcpTools.ts` never call `logActivity`. A reader would take adding an attachment to be logged.
- **Fix:** drop the two, or mark them reserved and unwritten.

#### 14. The workphase delete says its items all surface as "Unknown workphase" [Consistency & Drift, D-S1b]
- **Where:** `server/src/routes/workphases.ts:101-103`.
- **Problem:** when the delete removes the workflow's last workphase, `boardContents.ts::partitionActiveItems` puts every Free Active item in `noWorkphase`, which the client draws as "Active (no workphases)".
- **Fix:** "… as 'Unknown workphase', or under 'Active (no workphases)' when it was the workflow's last, until re-filed".

#### 15. Ruling: the Sheet's Attached controls show the stored flag on purpose [Duplication & Abstraction, job 1 and the map]
- **Where:** `client/src/components/item-detail/ParentSection.tsx:79-84` and `ChildrenSection.tsx:98-107`, against `client/src/lib/isStub.ts:5-8`.
- **Question:** `isStub.ts` says never to re-derive "renders as a Stub" from `isAttached && parentId` inline. `ParentSection` shows its box only with a parent, checked by `isAttached`, which reads as that expression. Two passes worked the question out.
- **Ruling:** looks wrong but isn't. Each control edits the stored flag, so it shows that flag. `ItemDetailPanel.tsx:373` asks whether the item is a Stub, and uses `isStub`.
- **Fix:** a one-line comment at each control, with the reason (code-comments rule (f)).

#### 16. Ruling: `listHolds` is the client's copy of the server's list rule, on purpose [Duplication & Abstraction, jobs 2 and 5]
- **Where:** `client/src/components/workflow/itemListOps.ts:289` (`listHolds`, with `renderedWorkphaseId` at `:133`), beside `server/src/lib/boardContents.ts:42-64` (`partitionActiveItems`).
- **Question:** both decide which list an Active item is in, and neither names the other. `lib/tracking.ts` and `lib/effectiveStatus.ts` each name their server original, and two passes worked this one out.
- **Ruling:** deliberately separate. The board sorts items as drawn, with pending placements and the rendered Tracking choice, which the server never sees.
- **Fix:** a one-line comment at `listHolds`, naming `boardContents.ts::partitionActiveItems` and the reason. It goes in the same file as #10.

### Structural

#### 17. Unsorted's labels replace the default label style, and have lost part of it [Duplication & Abstraction, job 5]
- **Where:** `client/src/components/UnsortedBucket.tsx:64, 74`, against `WorkphaseCardList.tsx:4, 10`.
- **Problem:** `labelClassName` replaces `DEFAULT_LABEL_CLASS` whole, so Unsorted writes `text-[11px] font-medium` out twice and drops `truncate`. The labels are short fixed strings, so nothing shows it today. A change to the default label's size or weight wouldn't reach them.
- **Fix:** a `labelTone?: 'default' | 'attention'` prop mapped onto one base string with `truncate`.
- **Could ride along:** #32 (the empty-column message) changes the same file.

## Routed to a story's plan

None. No story that's certain to happen reworks this code before the next audit.

## Watch List

Optional. Each is a judgment call: copies that still agree, or a split worth making when the code is next reworked.

#### 18. The `{ gap, depth }` slot type is written inline six times [Duplication & Abstraction, job 4]
- **Where:** `client/src/lib/hierarchyPlacement.ts:147`, `client/src/components/workflow/descendantsProjection.ts:67, 202, 226, 260`, `useBoardDnd.ts:221`. One value is passed down a chain.
- **Why not Fix Now:** the copies agree. `.claude/guides/code-readability.md` says a repeated inline object type gets a name, and TypeScript checks the shapes where they meet.
- **Fix:** export `type Slot` from `hierarchyPlacement.ts` beside `Row`. `descendantsProjection.ts:202` extends it. Can ride along with #9 if that batch takes code, though #9 alone keeps the file comment-only.

#### 19. The board answer's lists are written in four places, and nothing keeps them in step [Duplication & Abstraction, job 2 and the map]
- **Where:** built in `server/src/lib/boardContents.ts:105-117`, declared in `schemas/boards.ts:41-54`, gathered by hand in `client/src/components/workflow/useBoardLoad.ts:87-95`, and twice more in test helpers.
- **Risk:** a list added on the server gets a generated field, but the board would drop its items until `useBoardLoad` reads it.
- **Fix:** when the answer next gains a list, a `boardItemsOf(board)` beside `BoardWithDetails`, checked against the item-array keys with `satisfies`.

#### 20. The Attached chain is walked twice on the server [Duplication & Abstraction, job 2]
- **Where:** `server/src/lib/effectiveStatus.ts:33-46`, `itemHierarchy.ts:85-90` (`shownWith`). The two agree, missing parents and cycles included.
- **Fix:** one `attachedChainOf(item, rowOf)` in `attachedChild.ts` or `itemTree.ts`.

#### 21. `addDepths` is a second depth walk, in a route file [Duplication & Abstraction, job 2 + File Responsibility, FR-4 + the map]
- **Where:** `server/src/routes/workflows.ts:21-45`, an in-memory walk, beside `routes/items.ts:50`'s `hierarchyDepth - 1`, a database walk.
- **Risk:** they agree on every well-formed tree, and differ only on a parentId cycle.
- **Fix:** a batch depth in `itemTree.ts` beside `ancestorsOf`. `startingWorkphases` (`:47-65`) could move beside `copyWorkphases` at the same time.

#### 22. The attachment-and-status row shape is typed three ways [Duplication & Abstraction, job 2]
- **Where:**
  - `server/src/lib/attachedChild.ts:22`;
  - `effectiveStatus.ts:12`;
  - `itemPositionScope.ts:28`, which makes `itemFacts.ts:34` rebuild the row with `Boolean(item.isAttached)`.
- **Fix:** one named type exported from `attachedChild.ts`.

#### 23. Two reads guard against a mid-read answer, and the Sheet's depth read doesn't [Duplication & Abstraction, job 3 and the map]
- **Where:** `useBoardLoad.ts:52-72` and `useProjectCollection.ts:72-94` re-read when an answer lands mid-read. `ItemDetailPanel.tsx:241-249` (`refreshDepths`) keeps only "the latest read wins".
- **Risk:** its `children` can overwrite a child's Attached toggle or a new child whose answer landed while the read was out. The Sheet shows the old children until it's reopened, and the board isn't affected. That's very unlikely on localhost, and it falls under the item-sheet page's open question (the Sheet is a placeholder), so it's no correctness finding.
- **Fix, if a third reader appears:** a `readCurrent(read, appliedCount, isCurrent)` in `lib/`.
- **Can ride along with #1.**

#### 24. The Sheet folds its own title and description answers apart from `handleItemUpdated` [Duplication & Abstraction, job 3]
- **Where:** `ItemDetailPanel.tsx:171-210`. `saveTitle` and `saveDesc` are one handler written twice, and each picks fields out of the answer, where `handleItemUpdated` (`:231-235`) spreads it.
- **Fix:** both end in `handleItemUpdated(updated)`. **Can ride along with #1.**

#### 25. `ItemDetailPanelContentProps` restates the outer props by hand [Duplication & Abstraction, job 3]
- **Where:** `ItemDetailPanel.tsx:94-104` against `:33-46`, passed by a JSX spread (`:87`), so a prop added to the outer type alone is dropped silently.
- **Fix:** `Omit<ItemDetailPanelProps, 'itemId'> & { itemId: string }`. **Can ride along with #1.**

#### 26. `CreateProjectInput` is declared twice [Duplication & Abstraction, job 3 + Consistency & Drift, D-C2]
- **Where:** `client/src/components/sidebar/useProjectCollection.ts:44` beside `api/projects.ts:3-4`. Nothing imports the first.
- **Fix:** import it from `api/projects.ts`. It's in #3's file, but #3 is comment-only, so it would end that file's comment-only status (§8).

#### 27. `parentRefusal` writes `existsById` out [Duplication & Abstraction, job 4]
- **Where:** `server/src/lib/itemTree.ts:179`. `.claude/guides/database.md` names `getOrNotFound.ts::existsById` as the one existence check.
- **Fix:** call it.

#### 28. The move's "nothing named" message is written in two schemas [Duplication & Abstraction, job 4]
- **Where:** `server/src/schemas/items.ts:154`, `schemas/projects.ts:73`. `placementFields.ts`'s header says placement messages live there. Story 3 ruled the message's wording; it didn't rule on the copy.
- **Fix:** an `intentRequiredError(valueFields)` in `placementFields.ts`.

#### 29. `resolveAfterTarget` runs the same query twice [Duplication & Abstraction, job 4]
- **Where:** `server/src/lib/positionResolver.ts:207-213`, `:219-225`. The second re-runs after a reindex.
- **Fix:** a local `nextPositionAfter(prev, context)`, mirroring `resolveBeforeTarget`.

#### 30. The Sheet's type pill that falls back to the raw id is written twice [Duplication & Abstraction, job 5 and the map]
- **Where:** `ItemDetailPanel.tsx:281-285`, `item-detail/ChildrenSection.tsx:88-95`. They differ only in `mini`. `TypePill.tsx:8-11` gives the reason the header's pill is separate, and doesn't name the children's.
- **Fix:** `TypePill` with `unresolved?: 'hide' | 'raw'` and `mini?`, or a Sheet-local pill. Update the comment either way. **Can ride along with #1.**

#### 31. A Card's section of Stubs is set up the same way twice [Duplication & Abstraction, job 5]
- **Where:** `client/src/components/KanbanCard.tsx:204, 271-276, 396-407`, `HierarchyModal.tsx:155-160, 205-215`: `sectionEntries(...)`, `SortableContext`'s ids, and the projection when the Card is locked.
- **Risk:** dropping `branch?.ids` from one would make the two lists disagree.
- **Fix:** a `SortableSectionRows` in `StubRows.tsx`, or a `useSectionEntries` hook.

#### 32. The empty-column message is written twice [Duplication & Abstraction, job 5]
- **Where:** `client/src/components/BoardColumn.tsx:159-163`, `UnsortedBucket.tsx:81-85`.
- **Fix:** a `ColumnEmptyMessage` beside the column frame, with #48's move. **Can ride along with #17.**

#### 33. The item PUT stores `agentId` as taken off `req.body` [Consistency & Drift, D-S1b]
- **Where:** `server/src/routes/items.ts:222, 262, 284`. `server/AGENTS.md` says never to hand a field off `req.body` on. The value has already passed `parseReferenceField`, so it's right.
- **Fix:** use `agentField.value`.

#### 34. `useBoardDnd.ts` holds four concepts beyond its header's plumbing [File Responsibility, FR-2]
- **Where:** `client/src/components/workflow/useBoardDnd.ts` (923 lines):
  - the item checkbox write (`checkMarker` `:176-180`, `checkItem` `:819-825`);
  - the forced stop and resync;
  - release and commit (`:767-895`);
  - the overlay modifier (`:524-594`, `:897-905`).

  They're tied through shared refs, so a split today would mostly move refs.
- **Fix, when next grown:** the checkbox write first, then a `useDragRelease` and a `useDragOverlay`, with the header.

#### 35. `dragCollision.ts` holds row data, collision and anchor naming [File Responsibility, FR-2]
- **Where:** `client/src/components/workflow/dragCollision.ts:13-72`, `:74-193`, `:195-317`. A component that registers a row imports a collision module for `itemRowData`.
- **Fix, when reworked:** a `dragRowData.ts` first, and the drag layer's `AGENTS.md` "Row data" line with it.

#### 36. `dragChrome.tsx` mixes hooks, constants and components [File Responsibility, FR-1]
- **Where:** `client/src/components/dragChrome.tsx`:
  - four `react-refresh/only-export-components` suppressions;
  - `useItemRow`, and `NamedAnchorSync`, a bridge from dnd-kit to the pop machine;
  - the tier and drop-line constants the sidebar imports. That import pulls in the board's session and dnd-kit hooks.
- **Fix:** an `itemRowChrome.ts`, a plain `dragLooks.ts` for the constants, and the components left in `dragChrome.tsx`.

#### 37. `KanbanCard.tsx` interleaves its section's open state with the face [File Responsibility, FR-1]
- **Where:** `client/src/components/KanbanCard.tsx:161-276`, around the footer (`:343-378`).
- **Fix, when the attach-opens-list rule next changes:** a `useCardSectionOpen` and a `CardFooter`.

#### 38. `BoardView.tsx`'s workphase handlers could join a hook of their own [File Responsibility, FR-1]
- **Where:** `client/src/components/BoardView.tsx:134-162`. The delete builds the column notice's text.
- **Fix, when the next workphase handler is added:** a `useWorkphaseManagement`. The provider stack's half of FR-1's finding is #50.

#### 39. `ItemDetailPanel.tsx` holds the shell, two inline editors and the delete [File Responsibility, FR-3]
- **Where:** `client/src/components/ItemDetailPanel.tsx` (415 lines). The seams are clean: `EditableTitle`, `EditableDescription` and `DeleteFooter`. The shared saving flag and Escape handler stay in the parent.
- **Fix:** at Epic 7's design of the Sheet, or a fourth editable field.

#### 40. `client/src/lib/hierarchy.ts` holds tree math, the pending-move overlay, a UI message and dropdown options [File Responsibility, FR-3]
- **Where:** `:52-123` is the overlay. The file imports `hierarchyPlacement.ts`, whose header says it sits beside it.
- **Fix, when the overlay next changes:** a `siblingOrder.ts`.

#### 41. `schemas/items.ts` holds the hierarchy-move request layer beside the rest [File Responsibility, FR-3 + Duplication & Abstraction, job 1]
- **Where:** `server/src/schemas/items.ts:56-166`.
- **Risk:** "a field added to `hierarchyFieldsSchema` is added to `hierarchyValueFields`" is an invariant spread across the file. Each field's doc comment is also written again in `domain/hierarchyRequest.ts:11-20`. The schema's copies carry the refusal sentences, and both copies are true today.
- **Fix, at the next hierarchy field:** a `schemas/itemHierarchy.ts`, with one home for the field comments.

#### 42. Smaller seams and same-shaped schemas [File Responsibility, FR-3]
- **Seams:**
  - `client/src/components/sidebar/projectTreeUtils.ts`: `parentPutUnder` is `useProjectCollection.ts`'s only import from it;
  - `item-detail/DetailSection.tsx`: its form controls are imported by `InlineItemForm.tsx`;
  - `server/src/schemas/common.ts:23-29, 117-133`: the reorder-list strand.
- **Schemas of the same shape:**
  - `successSchema`, `reorderedSchema` and `commentCreatedSchema`;
  - `workflowCreatedSchema` and `workflowDetailSchema`;
  - `boardWorkflowFilterSchema` and `workflowProjectFilterSchema`.
- **Fix:** each when its file is next reworked.

## Covered by

Each matches a deferral whose destination already names it, so it needs no action. Each needs a Triage line all the same, since Covered by is a required tier.

#### 43. "Holds a place in the workflow order" is decided four times, and "Free Backlog or Active" is written as SQL three times [Duplication & Abstraction, jobs 1, 2 and 4, and the map; File Responsibility, FR-4]
- **Where:** `itemHierarchy.ts:371-375` (`wasInOrder`), `itemWriteRules.ts:181-201`, `itemPositionScope.ts:75`, `projectWorkflowArrival.ts:35-38`, `itemHierarchy.ts:281`.
- **Covered by:** Cross-Project Item Moves' Inbound deferrals, "From Story 5's close", #21. Same sites and fix, and the copies still agree.

#### 44. The workflow-arrival bracket is written at three call sites [Duplication & Abstraction, jobs 1 and 4, and the map]
- **Where:** `routes/projects.ts:126/138`, `:183/192`, `routes/workflows.ts:167/189`.
- **Covered by:** Cross-Project Item Moves, #22.

#### 45. `itemHierarchy.ts` holds derivation, validation and the apply with its position policy inline [File Responsibility, FR-4 + Duplication & Abstraction, job 4]
- **Where:** `server/src/lib/itemHierarchy.ts` (429 lines). The apply's three-way position branch is at `:342-387`.
- **Covered by:** Cross-Project Item Moves, #24, whose `resolveItemPosition(...)` is where job 4's point (#52) would land.

#### 46. `itemListOps.ts` holds a rendered-reads layer beside the list selectors, and its header omits two functions [File Responsibility, FR-1]
- **Covered by:** Quick Item Checkbox Behaviors' Inbound deferrals, "From Story 5.1's close", #46, which names both.

#### 47. The ShortCard repeats the Card's title and description classes [Duplication & Abstraction, job 5]
- **Where:** `client/src/components/KanbanCard.tsx:120` against `:340`, and `:124` against `:344`.
- **Covered by:** Quick Item Checkbox Behaviors, #25 (the title line, written twice). The description line's class is new, and can ride along with #25's `CardTitleLine`.

#### 48. The column's width is spelled in three components, and the column frame sits in `boardBadges.tsx` [Duplication & Abstraction, job 5 + File Responsibility, FR-3]
- **Covered by:** Board Rework, "The column width is spelled in three components" (Story 2's audit #37).
- **New detail for that entry:** `tests/ui/drag-7-modal-hold.spec.ts:56-57` hard-codes `288 + 16` from `w-72` and `gap-4`.

#### 49. The Sheet sections' write handler is copied, and the copies have started to differ [Duplication & Abstraction, jobs 1 and 3 + File Responsibility, FR-3]
- **Where:** `TrackingSection.tsx:21-35`, `ParentSection.tsx:28-59`, `ChildrenSection.tsx:40-48`, `AgentSection.tsx:23-37`.
- **Covered by:** [Epic 7's decisions](../planning/epic-7-decisions.md), Q7 (Nathan, 2026-12-22, from Story 5's audit #25). Q7 names every site, `AgentSection`'s logged refusal and `ChildrenSection`'s missing guard among them.

#### 50. `BoardView.tsx`'s provider stack is deep [File Responsibility, FR-1]
- **Where:** `client/src/components/BoardView.tsx:331-392`.
- **Covered by:** MVP Deferrals, "Findings with no story yet": "The checkbox's state … has a context of its own, and `BoardView.tsx`'s provider stack is ten deep".

#### 51. The sidebar drag's tiers and its over-cap cue disagree when the cap loads mid-drag [Duplication & Abstraction, job 4]
- **Where:** `client/src/components/sidebar/useProjectDragReorder.ts:87` against `:146-148`.
- **Problem:**
  - the tiers are classified once, at pickup, with `depthCap ?? Infinity`;
  - the cue and the release read the cap live;
  - `App.tsx:39-42` reads the cap once, at mount.
- **Scenario:** a drag picked up before that read answers. Once the cap lands, the tiers still draw every row as a parent, while the cue marks a tab state invalid and the release writes nothing.
- **Covered by:** MVP Deferrals, "Dragging a project in the sidebar before the project cap is read". It stays as shipped, with no PO ruling, and neither wiki project-tree §3 nor hierarchy-placement §6 settles it.
- **For Nathan:** that line doesn't mention the disagreement, which is evidence it lacked. The lean is to add one clause to it, since only Nathan edits the catalog. No code changes.

## Informational

#### 52. The item move writes out `resolvePlacedPosition`'s two branches [Duplication & Abstraction, job 4, which tagged it Fix Now]
- **Where:** `server/src/lib/itemHierarchy.ts:354-361`, `:376-384`, against `positionResolver.ts:93-102`.
- **Story 3's ruling:** Story 3's audit (#29) wrote the helper for the create and the project position. It left these two sites as its plan's dropped Triage item: "two more appends to a workflow's order stay inline" (Nathan, 2026-12-14). Switching them would only change which layer the lines call, and every placement there resolves against one `scope()`.
- **Why it stays dropped:** the copies still agree, and the move's no-side cases differ on purpose, so a call would sit inside the same conditions. No new evidence. If Cross-Project Item Moves' #24 builds its `resolveItemPosition`, it takes this too.

#### 53. "N child / N children" is written three times [Duplication & Abstraction, job 5]
- **Where:** `StubRows.tsx:147`, `KanbanCard.tsx:361`, `dragChrome.tsx:225`.
- **Story 4's ruling:** dropped at Story 4's close (A13): "Old code, and the copies agree". They still agree.

#### 54. Three Drift findings didn't hold up when re-traced
- **`dragTuning.ts:82-89`** [D-C1b, Fix Now]: the outline is drawn around "column, sub-row, or a Card's Descendants layer". Backlog and Done are columns, so the comment is still true.
- **`positionResolver.ts:77-80`** [D-S1a, Fix Now, which it called marginal]: a create that names no placement does reach `resolveAppendPosition`, through `resolvePlacedPosition`, so the comment's callers are still right.
- **`useProjectDragReorder.ts:205`** [D-C2, lower weight]: project-tree §2 states that a drop opens a collapsed parent, so its pointer is right.

#### 55. Leads passed between passes, checked by hand and found true
- **`domain/hierarchyRequest.ts:11-20` against `schemas/items.ts:66-75`** (job 1): both copies are true, and the schema's adds the refusals. See #41.
- **`domain/itemStatus.ts`'s "vocabulary"** (FR-3): it holds `laterStatus`, a one-line reading of the status order. It's loose, not wrong.
- **`itemTree.ts`'s header** (FR-4): "the depth cap's depth/height/check" covers `hierarchyDepth`, `subtreeHeight` and `assertWithinDepthCap`. `walkSelfRefLevels` is private.
- **`workflowItems.ts`'s header** (FR-4): a list of functions, all of them there. The file's name over-promises "items" (FR-4's Informational).

#### 56. Confirmations and smaller notes from the passes
- **Copies with reasons:**
  - the client's `laterStatus`, `effectiveStatusOf` and `trackingInEffect` still match their server originals, and each header names its original;
  - `useIsPending` and `writes.isPending` answer different questions, as `useItemManagement.ts:69-74` says. Neither changes what's drawn or written when they disagree;
  - the two append loops (`projectWorkflowArrival.ts:43-49`, `itemHierarchy.ts:295-301`) are different operations;
  - the anchor-refusal maps are table-specific, over the shared `anchorRefusal`;
  - `resultingScope` and `createScope` are one-line adapters;
  - `projectsInheritingFrom` beside `walkSelfRefLevels` isn't worth merging, being on hot paths;
  - "needs attention" on the client is explained at `useItemManagement.ts:165-167`;
  - the board's and the Sheet's inline creates differ by rule.
- **Small:**
  - `itemCreate.ts:137` wraps `attached` in `isAttachedChild(...)`, which `positionScopeFor` already does;
  - `columnRanges.ts::validateColumnRange` returns a `{ status, body }` pair, HTTP shaping in `lib/`;
  - `schemas/projects.ts:90-91`'s trim comment, copied from `itemTypes.ts`, while the project route stores the name as sent. That's API Request Hardening's OQ17;
  - `mcpTools.ts:8` cites "CF5", defined only in an archived doc;
  - `transportTypes.ts:93-96`'s agent-aliases comment sits under `ItemTypeUpdateFields`.
- **The `AGENTS.md` files:**
  - the five are otherwise accurate;
  - `workflow/AGENTS.md:424-427`'s tuning presets read as examples;
  - `:477-479`'s "always" `data-drag-card` excepts the overlay copy in its own sentence.
- **Deleted and dropped:** nothing in production code names the deleted `attachedCascade.ts` or the dropped terminal flag.
- **Test code, out of scope (D3):** job 3's hand-rolled `held` copies and job 5's `sessionAt` and empty-props setups.

## For the Architect: the passes' evaluations

Evidence for each pass's next evaluation (`.claude/guides/persona-adherence-review.md`). One finding is no pattern.
- **Duplication & Abstraction, job 3, read planning docs:** `mvp-deferrals.md` and `epic-7-decisions.md`. A cold pass's inputs are its scope and the code, and it used them to tag a Covered by itself. The tag was right (#49), but the read is outside the definition.
- **Duplication & Abstraction, job 4, tiered two findings Fix Now** whose copies agree (#18, #52). §6's structural test needs copies that differ.
- **Consistency & Drift, two misses:**
  - D-instr read `workflow/AGENTS.md` and passed #8;
  - D-C1c held `useItemManagement.ts` and passed #12, though job 1 had named it as a lead.
- **Consistency & Drift, two false positives:** D-C1b's outline comment and D-S1a's append comment (#54). Both comments are still true.
- **The Code Reviewer:** #6's wrong header sat beside the field its diff added (`de1b94b1`). `InlineItemForm`'s wrong doc (#4) was older, but Story 5's diff (`121ae488`) edited the same comment and the submit beside it. Two at most, so no pattern.
- **No other lens bleed.** Jobs 3 and 4 raised correctness only where it came from a duplication (#23, #51), or as a note for the orchestrator (#1).

## Close-out

Nathan's rulings are in [the audit's plan](../planning/epic-4-stories/epic-4-audit.md): "The close's list" and its Triage (2026-12-24, with #51's owner corrected 2026-12-25). Each row was checked against the code at `ad5afef7`: the fix is in the file the finding names, or the deferral's entry is in its destination. No finding merged into the coverage review ([`coverage-review-epic-4.md`](coverage-review-epic-4.md)), so none has its home there.

| # | Finding | Tier | Ruling | Landed |
|---|---|---|---|---|
| 1 | Clearing a description doesn't clear it | Fix Now (correctness) | Taken (tier 4), with A24 and A25 pulled forward | Batch 2, `ad5afef7`, with a Vitest that failed on the old line |
| 2 | `BandGuides.tsx`'s ShortCard height | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 3 | `useProjectCollection.ts`'s §2 pointer | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 4 | `InlineItemForm`'s `onSubmit` doc | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 5 | `buildParentOptions`'s default | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 6 | `DragSessionContext.ts`'s field list | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 7 | `useIsLockedAtCard`'s "four ways" | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 8 | The drag layer's `AGENTS.md` "band" | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 9 | `seedFor`'s pointer | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 10 | `Placement`'s omission clauses | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 11 | `useBoardLoad.ts`'s `setBoard(null)` | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 12 | `foldSheetAnswer`'s premise | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 13 | `activity_log.type`'s unwritten types | Fix Now (drift) | Taken (tier 4), in the comment: both types are marked reserved and unwritten | Batch 2, `ad5afef7` |
| 14 | The workphase delete's comment | Fix Now (drift) | Taken (tier 4) | Batch 2, `ad5afef7` |
| 15 | Ruling: the Sheet's Attached controls | Fix Now (ruling) | Taken (tier 4): a comment at each control | Batch 2, `ad5afef7` |
| 16 | Ruling: `listHolds` beside `partitionActiveItems` | Fix Now (ruling) | Taken (tier 4): a comment at `listHolds` | Batch 2, `ad5afef7` |
| 17 | Unsorted's label classes | Fix Now (structural) | Deferred (tier 3), with #19, #32 and #38 | [Board Rework](../planning/tech-debt-stories/board-rework.md), Inbound deferrals, "From Epic 4's epic-wide audit" |
| 43 | The workflow order's predicates | Covered by Cross-Project Item Moves #21 | No action: Covered by | [Cross-Project Item Moves](../planning/tech-debt-stories/hardening/cross-project-item-moves.md), Inbound deferrals, §2, "From Story 5's close", #21, already there |
| 44 | The workflow-arrival bracket | Covered by Cross-Project Item Moves #22 | No action: Covered by | Cross-Project Item Moves, §2, "From Story 5's close", #22, already there |
| 45 | `itemHierarchy.ts`'s concepts | Covered by Cross-Project Item Moves #24 | No action: Covered by | Cross-Project Item Moves, §2, "From Story 5's close", #24, already there |
| 46 | `itemListOps.ts`'s split and header | Covered by Quick Item Checkbox Behaviors #46 | No action: Covered by | [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md), Inbound deferrals, "From Epic 4 Story 5.1's close", #46, already there |
| 47 | The ShortCard's classes | Covered by Quick Item Checkbox Behaviors #25 | No action: Covered by. The description class is added to #25 | Quick Item Checkbox Behaviors, Inbound deferrals: #25 in "From Epic 4 Story 5.1's close", and the detail in "From Epic 4's epic-wide audit" |
| 48 | The column width and frame | Covered by Board Rework | No action: Covered by. The spec's `288 + 16` is added to the column-width entry | Board Rework, Inbound deferrals: the entry in "From Epic 4 Story 2", and the detail in "From Epic 4's epic-wide audit" |
| 49 | The Sheet sections' write handler | Covered by Epic 7's Q7 | No action: Covered by | [Epic 7's decisions](../planning/epic-7-decisions.md), Q7, already there |
| 50 | `BoardView.tsx`'s provider stack | Covered by MVP Deferrals | No action: Covered by | [MVP Deferrals](../planning/mvp-deferrals.md), "Findings with no story yet", the provider-stack entry, already there |
| 51 | The sidebar's tiers and cue on a late cap | Covered by MVP Deferrals, with new evidence | Deferred as covered: the entry gains a clause on the disagreement | MVP Deferrals, "Findings with no story yet", "Dragging a project in the sidebar before the project cap is read" |
