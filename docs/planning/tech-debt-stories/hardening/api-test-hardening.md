# API Test Hardening

**Type:** hardening story · **Status:** deferred; not scheduled

## Goal

Defer requested improvements to the test suite from the Test-Reviewer, Test-Reconciler or otherwise that are deemed as out of scope, low priority for now, or otherwise needing of triage

## Inbound deferrals

From the [API contract compatibility follow-ups' Batch 4 test review](../../../archive/api-contract-compatibility-follow-ups.md#review-log--batch-4-test-dissection), tree `ebc40e9c1e1464ce9920aa0d76ce06c33d0d2deb`. Nathan judged both requests valid but outside the migration epic's closing scope (2026-11-21). Neither improvement blocks that close; the existing tests stay as shipped.

- **ATT-12.2: derive the oversized request from the configured body-size limit.** `tests/api/apiRequestValidation.spec.ts` currently constructs an item-create payload with `101 * 1024` description characters and checks its serialized size against `100 * 1024`. It already asserts JSON 413 with a nonempty error and unchanged stored state. Read the configured parser limit to construct the oversized payload and assert its Given, so the test follows a future limit change. Preserve the existing response and no-write assertions. **Owner:** QA Engineer.
- **TREE-10.6: establish source settings before checking the workflow clone.** In `server/tests/routes/workflows.test.ts`, "TREE-10.6: clones phases from an existing workflow when sourceWorkflowId is given" captures the source phases as `before`, but does not assert their names, order and settings before cloning. The clone's settings are compared with requested constants rather than observed source counterparts. Assert the source Given, then compare clone settings with the independently observed source settings, including position; the existing `settingsOf` helper identifies the comparable fields. Preserve acceptance, unchanged-source and rename-independence assertions. The Boolean request inputs (`true` rather than `1`) stay. **Owner:** Coder/QA Engineer.

From the [API contract compatibility follow-ups' audit](../../../archive/code-quality-audit-api-contract-compatibility-follow-ups.md) (2026-11-22): its request R4, two questions for the Test Reviewer, which Nathan deferred here. Each asks whether a test proves its claim, so the first step is the Test Reviewer's verdict.

- **W5: `mcpTools.test.ts::compare` flags nullability one way only.** `server/tests/contracts/mcpTools.test.ts`'s `compare` fails a tool input that refuses `null` where its REST field takes it, but not one that advertises `null` where REST stopped taking it, though the file's header calls both a disagreement. A one-sided check lets a REST field that tightens leave its tool advertising the old type. **Owner:** Coder/QA Engineer.
- **N4: ATT-12.3's reorder-field check matches only the last path segment.** In `tests/api/apiRequestValidation.spec.ts`, the reorder fields' refusal is checked with `toContain('id')`, so a message naming the wrong field, or one that merely contains "invalid", would pass. Check the message names the field the test sent wrong. **Owner:** QA Engineer.

From the [E2E Smoke Suite](../../../archive/e2e-smoke-suite.md)'s smoke selection ([Batch 1b](../../../archive/e2e-smoke-suite-selection.md#new-smoke-specific-test-candidates)), 2026-11-23. Smoke has no test for two of the API's request rules, and Nathan left both as recorded gaps. The gate already covers them: `server/tests/contracts/requestEnforcement.test.ts`, in `npm run check`, sends every operation that takes a body one that isn't an object, and every typed field `7` and `null`. A smoke sentinel would add one route's check through the E2E stack's real port. In the Playwright suite only ATT-12.1, ATT-12.3 and ATT-12.9 cover them, and smoke leaves those matrices out for their breadth.
- **G1: a smoke sentinel for a body that isn't an object.** Seed one item with the checked helpers. Send `PUT /api/items/:id` a JSON array, and expect a JSON 400 saying `Request body must be a JSON object`. Then read the item and its activity, and check neither changed. A descriptive title and an area tag, with no case ID, since one route doesn't prove ATT-12.1; tagged `@smoke`. **Owner:** QA Engineer.
- **G2: a smoke sentinel for a field of the wrong type.** The same shape, with a valid object body whose `title` is `7`, expecting a JSON 400 saying `title must be a string`, and the item and its activity unchanged. No case ID, for the same reason as G1, since one field doesn't prove ATT-12.3. **Owner:** QA Engineer.

From the [E2E Smoke Suite's audit](../../../archive/code-quality-audit-e2e-smoke-suite.md) (2026-11-23), lines as of `1a173b85`: its #13, four questions for the Test Reviewer about `server/tests/contracts/requestEnforcement.test.ts` and `mcpTools.test.ts`, which Nathan deferred here. Each asks whether a test proves what its header says, so the first step is the Test Reviewer's verdict, as for R4. None fails today. Each is a way a later schema or route could go unprobed with no test failing.
- **The fields check runs one way.** `requestEnforcement.test.ts:241-250` checks only that each of an entry's `fields` is a property of the contract's schema. A property the schema has and the entry lacks goes unprobed without failing, for example a key added to `itemMoveSchema`'s intersection outside `itemMoveFieldsSchema.shape`. The header (lines 4-5) says the probe covers every typed field. **Owner:** Coder/QA Engineer.
- **The list is matched by schema name.** Entries are matched to the contract by schema name, not by operation, so a body schema two operations share would leave the second route unprobed. Today the contract's 24 body-taking operations have 24 distinct body schemas. **Owner:** Coder/QA Engineer.
- **`pathOf` can quietly send a missing target.** `requestEnforcement.test.ts:281-296` picks the fixture id by the path's prefix. When `exists` is true and no prefix matches, it puts `missing` in the path. A "(a target that exists)" test (lines 309 and 335) would then send the same requests as its "no such target" twin, and still pass. Today every body-taking path with a parameter matches a prefix. A guard that throws when `exists` is true and a `{param}` matched no prefix would catch a later route. **Owner:** Coder/QA Engineer.
- **The MCP comparison reads `type` off a nullable argument.** `mcpTools.test.ts:146-147` and `:249` read the argument's JSON Schema `type`, which a nullable argument doesn't have, since Zod emits `anyOf`. No tool advertises one today. It goes with W5 above, which is about the same `compare`. **Owner:** Coder/QA Engineer.

From [Epic 4 Story 1](../../../archive/story-1-status-model.md)'s Phase 6, the Test Reviewer's pass 6 (2026-12-01). Nathan deferred ATT-9.16 here by ID, and it stays `Open`.
- **ATT-9.16: an Attached item shows with its parent, whatever its own stored workphase says.** Its Given puts a workphase on an attached item by a direct database edit, a state no write produces.
  - **What carries it:**
    - `server/tests/routes/boards.test.ts` "BCU-5.10", which Story 1 stamps ATT-9.16, for the API clause: `invalidItems` doesn't list the item.
    - Two internal tests, `client/src/components/workflow/itemListOps.test.ts`'s ATT-9.16 tests and `client/src/components/UnsortedBucket.test.tsx`'s ATT-9.16 describe block. They show the drifted item in its parent's attached list, in no column and not in Unsorted. They're in no approved category, and Nathan hasn't approved them. Their stamps sit on `describe` blocks, and a mapping goes on each test's own title.
  - **Not asserted at any layer:** "`X` is still a Stub in `D`'s Card".
  - **Options:**
    - a test route that drifts an item's workphase, then a Playwright test;
    - an internal render test, with Nathan's approval;
    - `Manual`.
  - **Since Epic 4 Story 5 (its close, 2026-12-22):** the test route exists. `tests/helpers/seed.ts::pinItemWorkphase` writes an item's workphase, one of another workflow included, or none, through `PATCH /api/test/items/:id/workphase`. So the Playwright option needs no Coder work. The audit counts three client tests carrying ATT-9.16's ID: `itemListOps.test.ts`, twice, and `UnsortedBucket.test.tsx`.
  - **Owner:** QA Engineer, with the Coder for a test route.

From [Epic 4 Story 1](../../../archive/story-1-status-model.md)'s coverage review (2026-12-02), saved as `docs/audits/coverage-review-story-1-status-model.md`. Nathan deferred each entry here at triage. Each is an untested clause or a test-quality concern in a counted test, and none fails today.
- **A write that keeps a Free item's position discloses no reindex, even when the scope's next append would cross the magnitude threshold: no case holds it.** Wiki item-positioning §2.1's last paragraph says a write that keeps or drops an item's position resolves no position, so it reindexes nothing and discloses nothing. TC-6.19 (`server/tests/routes/items.status.test.ts:582`) holds only the drop half, a Free item that enters Done. A write that keeps the position, such as Backlog ↔ Active or a workphase-only move, has no case, so a change that made it reindex or disclose a reindex would pass. **Fix:** a case on the keep half, in a workflow whose Free Backlog and Active items sit where the next append would cross the threshold. It asserts that no position changes and that `reindexed` is absent. **Level:** the test plan, then a route test. **Owner:** Test Planner, then the QA Engineer.
- **ATT-5.14's `PUT` test can't fail on "changes no status or workphase".** `server/tests/routes/items.crossProject.test.ts:126` runs in a Given ATT-5.14 doesn't name, so the stamped test proves less than the case says. Check which tests carry the case's other clauses before dropping the ID, since dropping it could leave a clause with no carrier. **Fix:** align the test's Given with the case, or drop the ID once another test carries the clause. **Level:** tests. **Owner:** QA Engineer.
- **ATT-10.11 doesn't assert the attached child's `parentId`.** `server/tests/routes/items.test.ts:340`. **Fix:** assert it. **Level:** tests. **Owner:** QA Engineer.
- **ATT-5.11's and ATT-5.17's route-less specs don't read `V`'s status before the write.** `tests/api/itemReparenting.spec.ts:31` and `:85`. Each asserts the status after the write against a value it never read, so "keeps its status" can't tell an unchanged status from one the setup already had. **Fix:** read the status first. **Level:** tests. **Owner:** QA Engineer.
- **The `flow` template's names and notification flags are pinned in TREE-10.10, TREE-10.11 and TREE-10.14.** `server/tests/routes/workflows.test.ts:293`, `:306`, `:327`, `:340`, `:350` and `:361`. The template is due for retirement ([its story](../retire-quick-workflow-template.md)), and the pins would fail on its removal. **Fix:** when that story retires it, move the pins to a template that stays, or assert the copy's settings against the template read at test time. **Level:** tests. **Owner:** QA Engineer, with that story.
- **STAT-9.6 reads the stored rows, not `GET /api/items/:id`'s `activity`.** `server/tests/lib/statusMigration.test.ts:310`. A gap only if the Test Planner means the case to read through the API. **Fix:** a question for the Test Planner first: does STAT-9.6 mean the stored entry or the API's read of it? **Level:** the test plan, possibly then tests. **Owner:** Test Planner, then the QA Engineer.

From [Epic 4 Story 1](../../../archive/story-1-status-model.md)'s code quality audit (2026-12-03), its server-test duplication on the Watch List. Nathan deferred it here. A test-quality concern: nothing fails today, and each copy costs an edit wherever the route's response changes.
- **Server route tests redeclare the same three helpers, and `fixtures.ts` has none of them.**
  - **Read an item:** a local lambda over `GET /api/items/:id` at `server/tests/routes/boards.test.ts:439`, `items.crossProject.test.ts:231`, `items.positioning.test.ts:41` and `:787`, `items.status.test.ts:366`, `:618` and `:671`, `items.test.ts:77` and `:565`, and `workflows.test.ts:665` and `:705`. Their names differ (`itemOf`, `read`, `fetchItem`, `positionOf`, `workphaseOf`), and so does what each returns.
  - **Read an item's activity entries:** `server/tests/itemHierarchyFixtures.ts:13`, `routes/items.crossProject.test.ts:156`, `items.hierarchy.test.ts:918` and `:1020`, `items.status.test.ts:28` and `items.test.ts:807`.
  - **Send one write both ways:** the `[['move', move], ['PUT', put]]` table is written out at 14 sites: `items.workphase.test.ts` (9), `items.hierarchy.test.ts` (4) and `items.crossProject.test.ts` (1). `fixtures.ts:207-209` holds `move` and `put`, and nothing pairs them.
  - **Scenario:** a change to the item read, such as a renamed field, means editing about 11 lambdas, and one missed still passes against a stale shape. A new write path that should be held to both routes is missed wherever the table is hand-written.
  - **Fix:** add `readItem`, `activityOf` and a `bothWrites` table to `fixtures.ts`, then replace the copies one file at a time. **Level:** tests. **Owner:** QA Engineer.

From [Epic 4 Story 3](../../../archive/story-3-item-ordering-and-placement.md)'s Triage (2026-12-18), raised by the Coder from fix batch 7.1's `/code-review`. Nathan deferred it here. A test-quality concern in a counted test: nothing fails today.
- **TREE-6.16's anchor-with-no-side rows check only the 400.** In `server/tests/routes/projects.placement.test.ts`, "TREE-6.16", the rows `{anchorId: A}` and `{parentId: P, anchorId: P1}` check the status and that nothing changed, not that the message names `side`, so any 400 for those bodies passes. The rows below them, for a side that's neither value, do check the message. Only a raw API caller sends an anchor with no side: the sidebar always names one. **Fix:** add a `/\bside\b/` check to the two rows, as Story 3's batch 7.1 did for STAT-5.9 and TC-2.51. **Level:** tests. **Owner:** Coder.

From [Epic 4 Story 4's close](../../../archive/story-4-close.md) (2026-12-21), its code quality audit's #18 and #30. Nathan deferred both here. Each is a test-quality concern in older code: the copies agree, and nothing fails today. Story 3's fix batch 7.1 moved the project route helpers into `fixtures.ts`, and these are what's left.
- **The server's project tests half-use the shared fixtures.** Line numbers are at `821554cd`.
  - **Reindex disclosures** are compared two ways, each in no order: `items.placement.test.ts:407-411` (`expectDisclosed`) and `projects.test.ts:40-43` (`byId`).
  - **Project senders:** `postProject` (`projects.placement.test.ts:19`) and `editProject` (`projects.test.ts:45`) stay local, and `projects.test.ts` sends the create inline nine times.
  - **A project's stored row** is read by three one-line copies: `routes/testHelpers.test.ts:15`, `routes/projects.test.ts:427` and `lib/positionResolver.test.ts:38`.
  - **Two fixtures don't check the read's status:** `fixtures.ts::listProjects` (`:196`) and `boardsOf` (`:168-170`), where `readBoard` and `getProject` do. Only a database failure reaches it.
  - **Fix:** add `expectReindexed`, `postProject`/`putProject` and `getProjectRow` to `server/tests/fixtures.ts`, replace the copies, and have the two reads check their status. **Level:** tests. **Owner:** Coder.

From [Epic 4 Story 5's close](../../../archive/story-5-close.md) (2026-12-22), its code quality audit's #31, #33 and #35 ([the audit](../../../archive/code-quality-audit-epic-4-story-5.md)), lines as of `88112590`. Nathan deferred these parts here, and took the rest into that close's fix batches. Each is a test-quality concern: the copies agree, and nothing fails today.
- **The server tests' reads and writes, after Story 5's batch 7.2** (#31).
  - **The activity reader** from Epic 4 Story 1's entry above is taken by that batch: one `activityOf` in `fixtures.ts`, ordered by `rowid`, for each copy that entry and the audit list. Once it lands, that bullet is done for each copy it replaces.
  - **Read an item:** about 15 one-line `GET /api/items/:id` reads in 9 files now, which Story 1's entry above names. The fix is its `readItem`.
  - **Inline copies beside existing fixtures:** the project moves at `projects.test.ts:912, 950` and `boards.test.ts:697`, which `moveProject` serves, and `setCreatedAt` at `projects.test.ts:880-881`, which wants a `setItemCreatedAt` fixture.
  - **The create, edit and move triple, and the raw board reads, outside `items.tracking.test.ts`,** which that batch took. Lines as of `b684f0e9`:
    - STAT-3.2's and STAT-3.3's triples at `items.status.test.ts:49-53` and `:67-71`, which `sendByEveryWrite` serves;
    - the raw `GET /api/boards/:id` reads at `items.workphase.test.ts:389` (ATT-9.21) and `:563`, which `readBoard` serves.

    Each is an equivalent helper swap, so a run of its file checks it.
  - **`projects.test.ts`'s describe at 878-954** tests `server/src/lib/projectWorkflowArrival.ts`, through `POST /workflows` too. It could have its own file next time it's touched. Automation lines name the file, so the move is a Reconciler step.
  - **Owner:** Coder.
- **The API and Sheet specs repeat helpers' shapes** (#33).
  - **The tracking cases' walks:** STAT-3.12 (`tests/api/itemTracking.spec.ts:156-192`) copies STAT-3.8's walk over every answer (`itemStatusWrites.spec.ts:218-251`), and STAT-3.13 and 3.14 copy STAT-3.2 and 3.3's refusal by every write. That's a `forEachItemAnswer` and an `expectRefusedByEveryWrite` in `tests/helpers/itemStatusSetup.ts`.
  - **Small copies:** `QUICK_ACTIVE`, `idsOf` and the "names no workphase" check, each in two specs.
  - **Inline rebuilds:** `entriesSince` at `itemStatusWrites.spec.ts:163-164`, and `successfulWrite`'s matcher at `tests/ui/item-sheet-tracking.spec.ts:153-155`.
  - **Opening a Sheet and its add-child button:** `item-sheet-tracking.spec.ts:35-39, 57-60` and `item-create-cap.spec.ts:37-43`.
  - **Owner:** QA Engineer.
- **`tests/helpers/itemStatusSetup.ts` also holds the raw write transport that specs outside item status use** (#35). **Fix:** move the transport to a helper of its own, and leave `itemStatusSetup.ts` the item-status setups. **Owner:** QA Engineer.

From [Epic 4 Story 5.1's close](../../epic-4-stories/story-5-1-close.md) (2026-12-23), its code quality audit's #31, #32, #43, #48 and #56 ([the audit](../../../audits/code-quality-audit-epic-4-story-5-1.md)), lines as of `66e37eab`. Nathan deferred these here. Each is a test-quality concern: the copies agree, and nothing fails today.
- **The server tests, after Story 5.1** (#31, #32, #48, #56).
  - **The activity log is still read several ways** (#31): `items.crossProject.test.ts:157`, `items.hierarchy.test.ts:935-937, 957, 1015`, and the route reads at `boards.test.ts:707` and `items.test.ts:559-566`. The fix is a `contentsOf(id, type?)` beside `fixtures.ts::entriesOf`.
  - **Read an item, two more** (#56): `fixtures.ts:312` and `:327`, in the two fixtures Story 5.1 added, read the created item inline. The local readers at `items.tracking.test.ts:45`, `boards.test.ts:442` and `items.crossProject.test.ts:231, 291` don't check for a 200. They join the reads above, whose fix is Story 1's `readItem`.
  - **BCU-4.9 repeats `noWorkphaseBoard`'s setup** (#32): `boards.test.ts:699-705`, against `:729-735`. An equivalent swap, so a run of the file checks it.
  - **`server/tests/fixtures.ts` has four seams** (#48): HTTP creators, the board read model, row setters and scenario builders, in 346 lines with 44 exports. Story 5.1's close batch 7.1 gives it a header that lists them. **Fix:** split it at about 400 lines, or when it's next reworked. The reads above would add to it.
  - **The two fixtures' `overrides` take any field** (the close's Triage, from batch 7.1's `/code-review`). `createWorkflowItemWithNoWorkphase` and `createWorkflowItemIn` (`fixtures.ts:320`, `:334`, at `0f4cb385`) take `overrides: Record<string, unknown>` and spread it first, so a caller's `trackingMode`, and its `projectId` in the second, is overridden without a word. No caller passes either. **Fix:** narrow the type so that passing either is a compile error, with #48's split.
  - **Owner:** Coder.
- **The API specs' small copies** (#43): a 200 or 201 checked inline where `itemStatusSetup.ts::writeOk` serves, with no `createOk` beside it; the no-tracking-workflow refusal checked twice in `tests/api/itemTracking.spec.ts` (`:466-471`, `:553-558`); and `QUICK_ACTIVE` in three specs, one more than Story 5's #33 above names. **Owner:** QA Engineer.

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `tests/api/apiRequestValidation.spec.ts`: ATT-12.2's oversized-body setup and limit assertion.
- `server/tests/routes/workflows.test.ts`: TREE-10.6's source-phase Given, clone comparison and `settingsOf` helper.
- `server/tests/contracts/mcpTools.test.ts`: W5's `compare`, and the smoke suite audit's nullable argument (#13).
- `server/tests/contracts/requestEnforcement.test.ts`: the smoke suite audit's #13, the fields check's direction, matching by operation, and `pathOf`'s guard.
- `tests/api/apiRequestValidation.spec.ts`: N4's reorder-field check, in ATT-12.3.
- `tests/api/`: G1's and G2's smoke sentinels, new tests, in a file that doesn't make smoke wait on the matrices' file.
- `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/UnsortedBucket.test.tsx`, and a test route with a Playwright test, or an internal render test: ATT-9.16.
- `server/tests/routes/items.status.test.ts`, `items.crossProject.test.ts`, `items.test.ts`, `workflows.test.ts`, `server/tests/lib/statusMigration.test.ts` and `tests/api/itemReparenting.spec.ts`: Epic 4 Story 1's coverage review entries.
- `server/tests/routes/projects.placement.test.ts`: TREE-6.16's two anchor-with-no-side rows, Epic 4 Story 3's Triage entry.
- `server/tests/fixtures.ts` and the route tests that redeclare its helpers (`boards`, `items`, `items.crossProject`, `items.hierarchy`, `items.positioning`, `items.status`, `items.workphase`, `workflows`) and `server/tests/itemHierarchyFixtures.ts`: Epic 4 Story 1's code quality audit entry.
- `server/tests/fixtures.ts`, `routes/projects.test.ts`, `routes/projects.placement.test.ts`, `routes/items.placement.test.ts`, `routes/testHelpers.test.ts` and `lib/positionResolver.test.ts`: Epic 4 Story 4's code quality audit entry.
- `server/tests/fixtures.ts`, `routes/projects.test.ts`, `routes/boards.test.ts`, `routes/items.status.test.ts`, `routes/items.workphase.test.ts`, `tests/helpers/itemStatusSetup.ts`, `tests/api/itemTracking.spec.ts`, `itemStatusWrites.spec.ts`, `tests/ui/item-sheet-tracking.spec.ts` and `item-create-cap.spec.ts`: Epic 4 Story 5's close entries.
- `server/tests/fixtures.ts`, `routes/items.crossProject.test.ts`, `routes/items.hierarchy.test.ts`, `routes/items.test.ts`, `routes/items.tracking.test.ts`, `routes/boards.test.ts`, `tests/helpers/itemStatusSetup.ts` and `tests/api/itemTracking.spec.ts`: Epic 4 Story 5.1's close entries.

## Amendments

- **2026-11-21:** Received ATT-12.2's configured-limit improvement and TREE-10.6's source-settings assertions from the API contract compatibility follow-ups' independent test review. Nathan accepted both requests as valid and deferred them out of the migration epic's close. No test, catalog status or Automation line changed with this deferral.
- **2026-11-22:** Received the follow-ups audit's request R4 (Nathan): W5, `mcpTools.test.ts::compare`'s one-way nullability check, and N4, ATT-12.3's reorder-field check. No test changed with this deferral.
- **2026-11-23:** Received the E2E Smoke Suite's gaps G1 and G2 (Nathan): smoke sentinels for a body that isn't an object and a field of the wrong type. Both stay recorded gaps in smoke, which the gate covers. No test changed with this deferral.
- **2026-11-23:** Received the E2E Smoke Suite audit's #13 (Nathan): four questions for the Test Reviewer about `requestEnforcement.test.ts` and `mcpTools.test.ts`. No test changed with this deferral.
- **2026-12-01:** Received ATT-9.16 from Epic 4 Story 1's Phase 6 (Nathan): an Attached item with a drifted workphase, whose drawn clause no surface test reaches. No test changed with this deferral.
- **2026-12-02:** Received six entries from Epic 4 Story 1's coverage review (Nathan): a candidate case for a write that keeps a Free item's position, and five quality concerns about tests that still count (ATT-5.14, ATT-10.11, the ATT-5.11 and ATT-5.17 specs, the `flow` template's pins, STAT-9.6). No test, catalog status or Automation line changed with this deferral.
- **2026-12-03:** Received the server tests' duplicated read, activity and write-pair helpers from Epic 4 Story 1's code quality audit (Nathan). No test changed with this deferral.
- **2026-12-18:** Received TREE-6.16's anchor-with-no-side rows from Epic 4 Story 3's Triage (Nathan). No test, catalog status or Automation line changed with this deferral.
- **2026-12-21:** Received the server's project-test fixtures, and two unchecked reads, from Epic 4 Story 4's code quality audit (Nathan). No test changed with this deferral.
- **2026-12-22:** Received three entries from Epic 4 Story 5's code quality audit (Nathan, at its close): what's left of the server tests' shared reads (#31), the API and Sheet specs' repeated shapes (#33), and `itemStatusSetup.ts`'s write transport (#35). ATT-9.16's entry notes that its test route now exists. No test changed with this deferral.
- **2026-12-22:** Received two more of #31's parts from Epic 4 Story 5's close (Nathan, at its Triage): the create, edit and move triples in `items.status.test.ts` and the raw board reads in `items.workphase.test.ts`, which the first deferral left out. No test changed with this deferral.
- **2026-12-23:** Received five entries from Epic 4 Story 5.1's code quality audit (Nathan, at its close): the server tests' activity reads (#31), BCU-4.9's setup (#32), the API specs' small copies (#43), `fixtures.ts`'s split (#48) and its two new item reads (#56). No test changed with this deferral.
- **2026-12-23:** Received the two fixtures' `overrides` type from Epic 4 Story 5.1's close (Nathan, at its Triage). No test changed with this deferral.

## Open questions

## Living-docs handoff
