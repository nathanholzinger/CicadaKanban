# API Contract — Post-migration Decisions and Corrections

**Type:** tech-debt story, the migration epic's last · **Written:** 2026-10-30 by the Architect · **Status:** triage decided, Batches 2 and 3 done (2026-11-20); Batches 4–5 next, with the rulings each needs in Open questions · **Sequenced:** after M5's regression-free acceptance. Its triage, and the items it takes now, come before the epic-wide audit and the merge back into `main` (README step 5; Nathan, 2026-11-20). M5's acceptance evidence stays pinned to `6591f510`. The epic closes with this story. No Q3–Q6 ruling is a prerequisite of M2–M5 without a concrete unavoidable implementation blocker

## Goal

After the [migration](README.md) is proven regression-free, resolve the observations carried from the [framework spike results](../../archive/api-contract-framework-spike-results.md) and Nathan's round-table answers, and the entries in [the migration's open questions](open-questions.md). Each item gets one of three outcomes: close it as intended behavior, take it now as part of this epic, or defer it to a destination that names it. Nathan decides which items are worth taking now; nothing here assumes every item is followed up inside the epic. This plan records outcomes and destinations, not permission to change behavior. An unusual input outcome is not automatically a product defect. Preserving it for the migration does not declare it permanently intentional.

The wiki remains the business-rule authority. The current implementation and frozen compatibility corpus establish what the refactor must preserve until a separate ruling changes it. Any implementation story changing behavior follows the normal PO/Test Planner/Coder/audit workflow; the spike's workflow exception does not carry forward.

## Inbound deferrals and evidence

| ID / decision owner | Expected or intended behavior needing resolution | Observed behavior / evidence | Disposition and completion evidence |
|---|---|---|---|
| CF1 — PO; Bruno/code owner after ruling | Wiki row-references §1 refuses a named missing row with 400; project-tree §6 and positioning §2 describe a selected neighbor. Decide whether an unused `nextId` is still a reference the write must honor. Bruno's project-move docs say `nextId` is not checked and that empty reference strings are 400 | With valid `prevId`, `nextId: 'missing'` or `''` succeeds; `nextId: 42` returns 400 before parent/entity checks. See `compatibilityCases.ts` project both-neighbor and unused-next cases, frozen snapshots, `routes/projects.ts`, and `bruno/projects/move-project.bru` | Preserve now. PO rules on selected versus unused neighbor semantics and any wiki clarification; request owner then clarifies type checks versus existence/scope checks, or a separate behavior story changes them. Completion includes both-neighbor multi-fault tests and agreement among wiki, code and Bruno |
| CF2 — PO/Nathan; implementation owner after ruling | Decide the intended status/message/precedence for malformed JSON, missing bodies, and non-string anchors; a proposed 400 is a change to approve, not an established universal rule | The corpus's object item anchor, missing item/project body, malformed JSON and JSON-null examples reach generic 500 responses through binding/parser/global middleware paths. The JSON parser runs before every route, so malformed JSON is a 500 on every operation; M5 registered and captured it on the health check, the one operation that lacked a 500 | Preserve frozen outcomes during migration. A separately scoped validation/error-handling correction must define target statuses and messages, lookup versus parser precedence, CORS/JSON headers, and no-write behavior. Update behavioral expectations deliberately only in that story |
| CF3 — PO/Nathan | Decide whether legacy scope arrays, unknown fields, and repeated/unknown workflow filters should stay permissive; generation must describe current transport forms | Nonempty `scopeWorkphaseIds: [null]` supplies intent; other malformed scope values can be ignored with explicit intent. Repeated `projectId` is stringified as a comma-joined value; bracket keys/unknown query keys are ignored. See the named corpus cases | Preserve, do not tighten schemas as cleanup. If a change is desired, specify each accepted/refused form and precedence, add changed-behavior cases, and update authored scenarios. Otherwise close as intentional compatibility with no code change |
| CF4 — Architect; PO for product-facing optionality decisions | Full wire declarations should reflect delivered fields; UI loading/view-model needs may legitimately differ | Item detail includes `workflowId`, child/root depth and `positionScope`; manual item fields are optional. M5 made `types.ts`'s `ItemDetail` and `ActivityLogEntry` the contract's declarations (M1 audit #28), so the item detail has one declaration, with `workflowId` optional for the UI. `transportTypes.ts` derives full wire fields but preserves the UI optionality boundary. The domain `Side` union remains separate; adding the wire `PositionScope` enum leaves three authored enum definitions | Continue technical transport migration in the proposed API epic; use shared neutral vocabulary or explicit agreement checks where useful. Requiring UI `positionScope` remains owned by `positioning-on-create-and-edit.md`, whose existing deferral records Nathan's optionality decision. Do not tighten it in a contract refactor. Completion distinguishes derived transport aliases from view models and documents/checks any surviving duplicate vocabulary |
| CF5 — Nathan/Architect; PO if runtime behavior changes | Decide whether MCP should enforce its advertisements; advertisement reuse alone should preserve current tool behavior | `get_item`/`move_item` advertise required string IDs; the low-level dispatcher forwards raw arguments and the REST endpoint can accept values outside that advertisement. M4 captured all eight tools over their real stdio transport (`mcpStdio.test.ts`: the advertised list, success and error delivery, and raw arguments such as a null workphase), and `mcpTools.test.ts` names where each tool's requiredness, nullability and exposure differ from its REST request. OQ23 (the advertisements don't allow the nulls the tools forward) and OQ24 (`create_item`'s type lookup lets a name shadow another type's ID) are decided with this | Preserve current mapping, errors and capabilities. Any runtime argument validation or SDK registration migration needs its own compatibility/ruling scope and stdio error/result tests. Additional `move_project` or anchor/side inputs are a separate capability proposal, not a fix silently included here |
| CF6 — Architect; Nathan approves guide changes | The error-handling guide should describe the current global backstop accurately | `.claude/guides/error-handling-patterns.md`'s worked example says no global middleware exists; `server/src/index.ts` registers logging plus JSON `500 { error: 'Internal server error' }` last, and frozen cases exercise it | A separate guide-correction task should replace the stale example after Nathan approves the guide edit. Check the current registration and representative exception paths; no middleware behavior change is needed to correct the factual example |
| CF7 — PO/Nathan; M3/M4 capture before replacement | Wiki row-references §1 specifies 400 for a write field naming no row. Clarify how that rule applies across resources and to collection-owner IDs in URLs versus request-body references | M1's [source inventory](../../archive/m1-api-inventory.md) identifies board creation's missing workflow and column creation's missing board using 404 lookup helpers; label assignment's missing item/label uses 404; attachment creation has no item-existence guard and an absent item can reach the FK/global 500 path. M3 and M4 captured each over HTTP before its route changed (`boardCases.ts`, `columnCases.ts`, `labelCases.ts`, and `attachmentCases.ts`'s `CF7:` case). The same captures found ids in a URL that name no row answered as a success: a list under one is `[]` (an item's attachments, an item's labels), and a delete of one is 204 (an attachment, a label, an item's label). None of this is a policy ruling | Preserve each current status/message and precedence. M3/M4 capture the reachable HTTP outcomes and no-write effects before migrating those operations. After migration, PO determines rule applicability and any correction scope; approved changes receive separate tests and consumer/document handoffs. Do not normalize these outcomes to 400 during schema adoption |

**The migration's open questions** (OQ1 onward, in [their list](open-questions.md)) arrive here as well. M2–M5 added to it, and at M5's close it holds OQ1–OQ24, which batch 1 reads. An OQ of the same class as a CF is decided with that CF.

The expected/observed distinctions above are requests for decisions, not new wiki rules. The spike did not perform an exhaustive wiki audit or certify every endpoint. CF7 was added by the current-base inventory, and M3 and M4 characterized its source observations over HTTP.

## Decisions

- Nathan's Q2/Q3–Q6 answer is the migration disposition: preserve the observed outcomes first. The PO's CF1 interpretation and CF2/CF3/CF5 recommendations are received input, not presumed new approvals, deprecation or closure. Record known wiki/implementation disagreements without changing either side just to make the refactor appear correct.
- Keep these items outside behavior-preserving library adoption. A framework choice does not resolve a product contract question.
- Do not update golden captures merely to make a new validator pass. A later authorized behavior story records the changed rule and its deliberately revised tests.
- Do not edit wiki/test-plan ownership surfaces here. The PO and Test Planner apply any approved changes through their own handoffs.
- Documentation-only CF6 is queued here by default. Nathan can prioritize it separately; the actual guide edit still follows the normal approval requirement. It is not a migration prerequisite.

## Additional decisions received for the post-migration batch

| Source | Decision to make after acceptance | Boundary |
|---|---|---|
| Q2 / Architect #5 | Policy for errors on genuinely new product fields, including schema-local authored messages versus library defaults | Existing messages/precedence stay preserved through migration; no new product field is required to adopt Zod |
| Q5 / PO CF3 | Whether to deprecate `scopeWorkphaseIds`, then whether/when to retire it | No deprecation or removal is presumed now. Acceptance, ignored values and intent behavior remain unchanged until separately approved |
| Q6 / CF5 | Whether raw forwarding closes as intentional, and whether any validation/SDK/capability work is wanted | Existing curated advertisements and raw runtime behavior stay unchanged; a new capability requires its own scope |
| Q8 / Architect #8 | Whether broad test-only response interception during Playwright offers enough value | M1–M5 retain explicit response contract checks and unchanged external test configuration; this extension is optional |
| Publication delivery | Whether complete repository artifacts need a public endpoint/viewer and which path/delivery | M5 completes the maintained repository reference. New external delivery is not necessary to prove migration complete |

## Triage (decided 2026-11-20)

Nathan decided every row on 2026-11-20, from the Architect's proposal. This story holds the triage, and [the open questions](open-questions.md) stay the evidence each OQ row draws on; both are archived when this story closes. A deferred item's evidence went with it to its destination.

- **Rating:** 1 is high priority and 5 is deferrable. No item rated 1.
- **Reach,** who can produce it today. **UI:** the app's own interface. **MCP:** an agent, through a tool. **REST:** only a raw API caller. **Tests:** the suite only. **Docs:** a doc only.
- **Cost:** **S** is one small change with a snapshot or two updated on purpose. **M** is several routes, or many captures changed on purpose.

### Taken now, before the epic-wide audit and the merge

| Item | What | Reach | Rating | Cost | Batch |
|---|---|---|---|---|---|
| CF6 | The error-handling guide's worked example says there's no global error middleware; `index.ts` registers one | Docs | 2 | S | 2 |
| OQ23 | The MCP advertisements say a plain string where the tools accept and forward null, so an agent that follows the schema can't make an item top-level (`update_item`) or file it in Unsorted (`move_item`) | MCP | 2 | S | 3 |
| OQ24 | `create_item`'s type lookup lets a type whose name is another type's id win | MCP | 4 | S | 3 |
| OQ7 | MCP's `urlPart` lets `.` and `..` through, so `get_workflow "."` lists every workflow | MCP | 4 | S | 3 |
| CF2 | Malformed JSON, a missing body and a non-string anchor end at the generic 500 | REST | 3 | M | 4 |
| OQ6 | Non-string values reach a 500 on most writes | REST | 3 | M | 4 |
| OQ12 | A number or a one-item array is stored changed (`7` becomes `"7.0"`) | REST | 3 | M | 4 |
| CF7 | A body reference naming no row answers 404 on some creates, where the wiki says 400; an attachment for a missing item ends at the foreign key's 500 | REST | 3 | S | 4 |
| OQ9 | The Sheet's activity list sorts by time alone, and a reparent that changes workphase logs two entries in the same millisecond | UI | 3 | S | 5 |
| OQ21 | The test reset keeps every item type a test created | Tests | 3 | S | 5 |
| OQ13 | "A item cannot be its own parent" | MCP, REST | 4 | S | 5 |

### Deferred

| Items | Ratings | Destination |
|---|---|---|
| OQ1, OQ2, OQ3, Q2, OQ5, OQ10 | 2, 3, 3, 3, 4, 4 | [Epic 4 Story 1](../epic-4-stories/story-1-status-model.md)'s Inbound deferrals: the code each sits in is rewritten there |
| Q5, OQ8 | 4, 4 | [Epic 4 Story 3](../epic-4-stories/story-3-two-position-values.md), a placeholder plan written for them |
| CF1, OQ4, CF3's unknown fields | 3, 3, 4 | [Positioning on create and edit](../tech-debt-stories/positioning-on-create-and-edit.md)'s Inbound deferrals |
| OQ14, OQ16, OQ17, OQ18, OQ19, OQ20 | 4 each | [API Request Hardening](../tech-debt-stories/deferrals/api-request-hardening.md), a new deferred story |
| OQ22 | 4 | The Tags & Type System epic, [`epic-5-decisions.md`](../epic-5-decisions.md): labels are being replaced |

### Closed

| Item | Rating | Reason |
|---|---|---|
| CF5 / Q6 | 3 | Intended: the tools keep forwarding raw arguments, and the REST route refuses what it can't take, with a message the agent sees. No runtime validation and no new tools. Batch 3's OQ23 makes the advertisements match what's accepted |
| CF3's query filters | 4 | Intended: a repeated `projectId` on `GET /workflows` is comma-joined, and an unknown query key is ignored |
| CF4 | 5 | M1–M5 did the technical half. `positionScope`'s requiredness is Epic 4 Story 3's, in the roadmap's Inbound for it |
| OQ11 | 5 | ATT-7.1 stays `Automated` either way (the MVP test-process trim) |
| OQ15 | 5 | No visible effect: the Sheet sends a cleared description as null, and shows `""` and null alike |
| Q8 | 5 | The contract suites already check every response's shape |
| Publication | 5 | Single-user and local; the repository artifact serves |
| Proposals | 5 | Depth-cap delivery symmetry and new MCP tools such as `move_project` aren't defects; proposed separately if wanted |

## Work, in batches

Batches 2, 3 and 5 can run as soon as their rulings are in; Batch 4 waits for the PO's. Each code batch runs `/code-review`, the full gate and the unchanged Playwright suite, and ends with a stop for review and commit. A capture that changes is changed on purpose, and one whose snapshot key carries a case ID goes past the Reconciler before it's committed.

1. **Triage.** Done, above.
2. **CF6, the error-handling guide** (Architect, then Nathan). **Done 2026-11-20.** The "gap" example, which said `index.ts` has no global error middleware, is now a worked example of the backstop, quoting it, with the two routes that keep their own try/catch and why: `projects.ts`'s delete and `labels.ts`'s assignment. The "flag it once as a Fix Now" check became a check that the backstop stays last and logs. Nathan approved the edit, and the docs check passes.
3. **The MCP tools** (Coder). **Done 2026-11-20.** Nathan ruled OQ24 and OQ7 as proposed. In `server/src/lib/mcpTools.ts` and `lib/urlPart.ts`:
   - **OQ23:** each tool input whose REST field takes null advertises it: `update_item`'s `parent_id`, `move_item`'s `workphase_id` (still required) and `create_item`'s `project_id`, `workphase_id`, `parent_id` and `type`. Nothing the server accepts changes. The stdio snapshot's advertisements and `mcpTools.test.ts`'s named nullability differences change on purpose.
   - **OQ24:** `create_item`'s type lookup takes an exact id before a name match, with a test for the shadowing case.
   - **OQ7:** an id of `.` or `..` is refused before any request, delivered as the tool's error, with a test.
  - **As built:**
    - **OQ23:** the six fields advertise `["string", "null"]` (`optionalReferenceSchema` where the field is optional), and `mcpTools.test.ts`'s named nullability differences are now empty, so a tool that stops agreeing with its REST field fails until it is named. The descriptions are unchanged.
    - **OQ24:** an exact id is found first, then a name in any case. `mcpTools.test.ts` pins the shadowing case: with `type-a` named `type-b` and `type-b` named `Task`, `type-b` resolves `type-b`, and `TYPE-B` still resolves `type-a` by its name.
    - **OQ7:** the refusal is in `urlPart`, so it covers every id a tool interpolates, the `list_workflows` filter included (`Error: Invalid id ".": an id can't be "." or ".."`). The stdio snapshot's dot scenario now answers that error, and a `..` scenario joins it.
    - **Snapshot changes, all on purpose:** the six advertisements, the dot scenario (renamed from "a dot is forwarded and lists every workflow") and the new double-dot one. No other entry moved.
    - **Left as they are, noted:** `create_item` still reads an empty `type`, and `list_workflows` an empty or `0` `project_id`, by truthiness, so each silently drops out (pinned in the tests; part of OQ23's and CF5's raw-forwarding class). `move_item`'s `workphase_id` description doesn't say that null files the item in Unsorted.
4. **Request type checks** (PO, then Test Planner, then Coder): CF2, OQ6, OQ12 and CF7.
   - **The PO rules first** (Open questions): what an unreadable, missing or non-object body answers (CF2); that a field of the wrong type is a 400 naming the field, on every write that reads it, and where that check sits among the row lookups (OQ6, OQ12); and how wiki row-references §1 applies to a body reference against an id in the URL (CF7). Then the PO writes the rules, and the Test Planner adds or updates the cases.
   - **The Coder** tightens the request schemas the migration left open (`z.unknown()`) for the fields these cover and parses those writes through them; turns an unreadable body into the ruled answer in one place, the error handler, so every operation registers it; and applies CF7's ruling (an attachment for a missing item stops reaching the foreign key's 500). The corpora's `OQ6:`, `OQ12`, `CF7:` and malformed-body cases change on purpose, and the contract document and generated declarations are regenerated.
   - **The error-handling guide follows the handler:** its backstop example (Batch 2) quotes the handler, so the Architect drafts the matching change and Nathan approves it.
   - **Cost M:** the most captures of any batch. The deferred [API Request Hardening](../tech-debt-stories/deferrals/api-request-hardening.md) story follows this pattern later.
5. **Small fixes** (Coder):
   - **OQ9:** the item detail's activity sorts by time, then by insertion order. TC-2.13's snapshot may reorder, on purpose.
   - **OQ13:** the self-parent refusal reads "An item cannot be its own parent" (`lib/itemTree.ts`), with its snapshot.
   - **OQ21:** `resetTestDb` deletes the item types that aren't seeded, and the contract fixture's own clean-up goes. Test-only; no ruling.

## Code map

Evidence lives in `server/tests/contracts/`: the characterization corpora (the case modules `contractCorpora.ts` lists, and their frozen snapshots), `operationInventory.test.ts`, `mcpTools.test.ts` and `mcpStdio.test.ts`, and `brunoRequests.test.ts`. The [spike results](../../archive/api-contract-framework-spike-results.md) distinguish measured behavior from intended rules.

| Batch | Files |
|---|---|
| 2 | `.claude/guides/error-handling-patterns.md` |
| 3 | `server/src/lib/mcpTools.ts`, `server/src/lib/urlPart.ts`, `server/tests/contracts/mcpTools.test.ts`, `server/tests/lib/urlPart.test.ts`, `mcpStdio.test.ts` and its snapshot |
| 4 | the routes and `server/src/schemas/` modules for the fields CF2, OQ6, OQ12 and CF7 cover; `server/src/index.ts`'s error handler; the corpora and snapshots; the generated artifacts |
| 5 | `server/src/routes/items.ts` (the activity order), `server/src/lib/itemTree.ts`, `server/src/db/resetTestDb.ts`, `server/tests/contracts/compatibilityFixture.ts` |

## Acceptance

- Every CF item, additional decision and open-questions entry is closed with its reason, worked in this story, or deferred to a destination that names it, and that destination holds it.
- A behavior change has explicit expected statuses/payloads, precedence, database effects and consumer impact; baseline capture changes are intentional and justified by an approved rule.
- No finding is treated as permission to weaken or remove existing coverage during framework adoption.

## Open questions

- **For the PO, before Batch 4:**
  - **CF2:** what a body the JSON parser can't read, a missing body, and a body that isn't an object (JSON `null`, an array) answer, and the message. Today each is the generic 500, except that an edit takes an array as an empty edit (OQ16, deferred).
  - **OQ6 and OQ12:** that a field of the wrong type is a 400 naming the field, on every write that reads it, rather than a 500 or a value stored changed; and where that check sits among the write's row lookups.
  - **CF7:** how wiki row-references §1 applies to a reference in the body against an id in the URL. Today a body reference naming no row is a 404 on the board, column and label-assignment writes, and an attachment for an item id in the URL that names no row ends at the foreign key's 500. A list under such an id answers `[]` and a delete answers 204.
- **For the PO, before Batch 5:** OQ9's tiebreak (insertion order is proposed), and OQ13's wording ("An item cannot be its own parent").
- **Answered (Nathan, 2026-11-20):** OQ24, an exact id is matched before a name, and OQ7, `.` and `..` are refused. Batch 3 built both.
- **For Nathan:** whether this story gets its own audit, or the epic-wide audit, which runs right after it and covers its range, stands in for it.

## Handoff

- **API migration:** preserve these observed outcomes through regression-free acceptance. CF4's technical vocabulary/transport work is explicitly assigned to M1–M4; do not report its product optionality decision as settled by technical consolidation.
- **Positioning:** retains move-shape symmetry, create/edit placement and its existing `positionScope` optionality decision, and now CF1, OQ4 and CF3's unknown fields (Triage). The spike is not a prerequisite to redesigning them and does not choose their answers. `epic-4-roadmap.md` owns the dual positions decision.
- **PO/Test Planner/document owners:** receive approved rulings/corrections only; no living wiki, test plan or guide is edited by this queue.

## Amendments

- **2026-10-30:** Nathan directed preserving current behavior through migration and deferring Q3–Q6 decisions/corrections until regression-free acceptance. Sequenced this receiving story after M5/merge, received optional Q8/publication/future-field decisions, and routed CF4's technical work to the migration. No finding is closed as intentional and no behavior/guide change is performed.
- **2026-10-30:** M1 Batch 1 source review added CF7 for resource-specific missing-reference statuses. M3/M4 own HTTP characterization before replacement; product rulings/corrections remain after migration. No runtime change or newly reproduced HTTP result is claimed.
- **2026-11-19:** Folded in answering or deferring [the migration's open questions](open-questions.md), the living list M2–M5 add to (Nathan). Repointed the spike links to `docs/archive/`, and updated two file names M1 changed (`pilotTypes.ts` to `transportTypes.ts`, `pilotContracts.test.ts` to `apiContracts.test.ts`).
- **2026-11-19:** Moved into the migration folder as the epic's last story (Nathan). Triage now gives each item one of three outcomes: close, take now inside the epic, or defer to a named destination. Items taken now get batches here instead of separate stories.
- **2026-11-20:** M4's handoffs. CF5's evidence now names M4's stdio capture and the tool-to-REST differences, with OQ23 decided alongside. CF7's source observations are now HTTP captures, with M4's extra finding: an id in a URL that names no row is answered `[]` by a list and 204 by a delete. The code map names the current evidence files: `lib/mcpTools.ts` replaced `mcpItemTools.ts`, and the MCP checks left `apiContracts.test.ts`. At M4's close, CF5 also took the M4 audit's OQ24.
- **2026-11-20:** M5 closed, so this story is next, after the merge back into `main` (README step 5). The open questions it receives are OQ1–OQ24. CF2 notes that malformed JSON is a 500 on every operation, which M5 registered and captured on the health check. CF4 notes that the item detail now has one declaration.
- **2026-11-20:** Nathan moved the triage, and the items it takes now, ahead of the epic-wide audit and the merge back into `main`. The Architect proposed the triage: every CF, additional decision and OQ, rated 1–5 and grouped by proposed destination (do now, Epic 4's Stories 1 and 3, positioning on create and edit, a new API request hardening deferral, the Tags & Type System epic, or close). This story holds the triage, and `open-questions.md` stays its evidence. Nothing is decided or moved until the walk-through.
- **2026-11-20:** Nathan decided the triage. The Epic 4 Story 1 items went into that plan's Inbound, and Story 3's into a new placeholder plan. CF1, OQ4 and CF3's unknown fields went to positioning on create and edit. The rated-4 hardening items went into a new deferred story, API Request Hardening, while its rated-3 items (CF2, OQ6, OQ12, CF7) were taken now. OQ22 went to the Tags & Type System epic, and the rated-5 items closed. The taken-now items are Batches 2–5, and the rulings they need are in Open questions.
- **2026-11-20:** Batch 2 done. CF6's correction to the error-handling guide is applied, with Nathan's approval. Batch 4 now notes that the guide's backstop example follows the error handler's change.
- **2026-11-20:** Nathan ruled OQ24 (an exact id before a name) and OQ7 (refuse `.` and `..`) as proposed, so Batch 3 is ready for the Coder.
- **2026-11-20:** Batch 3 done, by the Coder. The six `null`-accepting tool inputs advertise it (OQ23), `create_item`'s type lookup matches an exact id before a name (OQ24), and `urlPart` refuses `.` and `..` before any request (OQ7). Each has a test, and the stdio snapshot changed on purpose in the advertisements and the dot scenario only. `npm run check` passes (server 1,402, client 1,110, scripts 328), `contracts:check` is current, and the unchanged Playwright suite is clean. Batch 3's notes, including two truthiness reads left as they are, are in its "As built". Batches 4 and 5 wait for the PO's rulings and Nathan's go-ahead.
