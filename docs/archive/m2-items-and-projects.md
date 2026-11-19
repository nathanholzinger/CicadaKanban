# API Contract M2 — Items and Projects

**Type:** tech-debt story · **Written:** 2026-10-30 by the Architect · **Status:** closed at Nathan's sign-off, 2026-11-19 (`api-contract-migration-m2-audited`) ([progress](m2-progress.md)) · **Depends on:** M1 (closed) and the merge of `main` into the branch (README, step 4), which is done

## Goal and scope

Migrate the remaining item/project contracts and their client transport consumers while preserving their current behavior. The [roadmap decisions and shared gate](../planning/api-contract-migration/README.md) govern every batch. Keep the three retained pilot operations integrated rather than rebuilding them.

Initial scope at `d703e6a`: item POST, PUT, comment POST and DELETE; project collection/detail/depth-cap GETs, POST, PUT and DELETE. M1 verifies these ten remaining operations and their status/response variants on the current branch. Existing GET item and both PATCH moves remain regression controls and receive necessary boundary cleanup. The README's step 4 refreshed the inventory for Epic 3.5's changes: `POST /items` and `PUT /items/:id` gained 400s for a reference that isn't a string, which Batch 1 captures as current behavior.

Rule/catalog areas are [item attachment](../wiki/item-attachment/), [item positioning](../wiki/item-positioning/), [project tree](../wiki/project-tree/), [positioning](../wiki/positioning/) and [row references](../wiki/row-references/). The PO/Test Planner identify affected existing cases before each batch; this plan adds no product rules or case IDs. Characterization is not an approval of a conflicting implementation.

## Inbound deferrals

- M1 supplies current route/status inventory and development regression evidence, normal command/artifact paths and stable HTTP fixtures. `main` is already merged in (README, step 4), so Batch 1 characterizes the integrated code.
- Round table Coder #1–#3: preserve structural and database failure order; separate route parsing from domain inputs; account for UI aliases and shared input/output contexts explicitly.
- CF4: derive transport shapes and shared vocabulary while preserving existing optional UI fields. Requiring `positionScope` or changing move/create/edit placement remains in the positioning story.
- CF1/CF2/CF3: retain unused-neighbor precedence, malformed-request outcomes, ignored inputs and legacy scope intent. No correction or deprecation is introduced here.
- **From [the migration's open questions](../planning/api-contract-migration/open-questions.md):** Batch 1's characterization captures, as current behavior and not corrected: OQ1 (`POST /items` `isAttached: "false"` → attached, `null` with a parent → detached), OQ2 (`PUT /items/:id` rename plus move → old title in the notification) and OQ6 (non-string comment `content`, object `title`/`parentId`/`workphaseId` → 500). Since the step-4 merge, `POST /items` refuses an object `parentId` or `workphaseId` with a 400 (`<field> must be a string or null`, wiki row-references §1), so capture that for those two; the comment `content` and `title` 500s are unchanged.
- **From [the M1 story audit](code-quality-audit-m1-foundation.md)** (numbers are the report's):
  - **#12, routed (required):** the staged parsers' 400 mapping is written twice (`schemas/items.ts::parseHierarchyShape`, `schemas/projects.ts::parseProjectMove`), and the older hand-written checks in `routes/workflows.ts` and `routes/projects.ts` take their message from `getOrNotFound.ts::referenceShapeError` since the merge. Before Batch 2 writes the next copies, add `forbiddenPositionError` and `firstFieldError` to `schemas/common.ts`. **Architect ruling on the fallthrough** (a failure no listed field matches): rethrow, as items do today. It means a schema field is missing from its message list, which is a code defect for `parseParity.test.ts` and the global handler to surface, not a client error to invent a message for. No reachable input changes. **Message source:** `referenceShapeError`, which came in with `main`, already writes a reference field's message (`<field> must be a string or null`), and the parsers' mapping writes the same text again. Have `firstFieldError` take a reference field's message from it, so that text has one source.
  - **Pilot no-op path parsing:** remove the three `parseRequest(idParamsSchema, req.params, res)` calls (`routes/items.ts:53, 334`, `routes/projects.ts:212`) when those handlers are reopened. They can never fail, and M1's decision describes path parameters through operation metadata only.
  - **Carried Watch List items, M2's call:** #13 (rename the `itemId` path-parameter constant, which also serves projects); #14 (split `schemas/openapi.ts` into per-resource data and a stable `createContractDocument` module, at Batch 1 or past ~350 lines); #15 (split the corpus and its snapshot per resource when adding cases; keep the hard-coded `toBe(4)` and `toHaveLength(54)` counts as deliberate tripwires); #17 (move create placement and project position helpers out of the routes, as `resolveCreatePlacement` and `lib/projectPosition.ts`); #23 (add the workphase-existence step to `itemHierarchy.ts:244-246`'s order comment); #27 (the handler and test duplication listed there, before it's copied; don't share `scopeOf` by reading the document it checks); #28's `OkBody<Op>` helper for fetchers.
  - **Decide while building:** #29 and #33. Once PUT has a parser, choose the one layer that runs `parseHierarchyShape`, which today runs twice on PATCH. #30: if a request type is ever taken straight from `components['schemas']`, map `{ "not": {} }` to `never` in `tools/api-contracts/document.ts::generateTypes`.

## Decisions

- API schemas describe delivered values, including omission/null, numeric flags, decorated rows, derived detail fields and optional reindex disclosures. Reuse common schemas/vocabulary; do not derive storage rows blindly or change response construction to fit a preferred DTO.
- Schema-derived client inputs may expose narrower intentional subsets, by reference rather than duplicated primitive declarations. Preserve callers' current requests and loading/view-model optionality. Record each relaxation and its response-test backstop; optional aliases do not prove required wire fields exist.
- Parse at the existing handler stage, preserving lookup before handler-level body errors. Keep hierarchy changes through `validateHierarchyRequest` / `applyHierarchyRequest` and create resolution through `resolveCreate`; domain rules and transaction boundaries stay intact.
- Once remaining item routes parse appropriately, restore a domain-oriented hierarchy input boundary where feasible. Do not keep the primitive dependent on loose HTTP objects unnecessarily. Any legacy raw-anchor assertion stays narrow and documented; it must not turn the retained binding/error behavior into a new refusal.
- Preserve exact existing messages. Schema-local error metadata and ordered adapters are implementation options only if the shared behavior tests prove equivalent results. No policy for hypothetical new product fields is required to migrate existing fields.

## Work, in batches

### Batch 1 — Characterization and shared item boundary

Capture current remaining operation inputs, 201/write/detail/delete responses, error forms, missing-target and multi-fault precedence, and affected database effects. Include create parent/project/type/agent/workphase combinations, absent versus null fields, ignored placement fields and body-parser edges where relevant. Read the domain helper headers and the referenced wiki rules before changing enforcement sites.

Derive request/domain types from the appropriate owned vocabulary without copying transport interfaces. Improve the retained move/detail parsing boundary only when behavior remains identical. Add a comment or focused probe for the required-key behavior of `z.unknown()` intent branches; do not rely on a library-version assumption without a tripwire.

**Gate:** pre-replacement captures and focused request/document agreement pass; boundary changes pass the shared batch gate. Existing snapshot payloads are not updated to accommodate the refactor.

### Batch 2 — Item create, edit, comments and delete

Replace structural guards with schemas and compatible error staging. Preserve `resolveCreate`, hierarchy validation/application, parent-derived project behavior, dependent cleanup and transaction atomicity. Include successful and refused comment writes and subtree deletes; keep activity, notification and reindex effects independently asserted.

Associate each actual status with its correct response, including bodyless delete semantics. Consume generated input/response types in the corresponding client functions without changing runtime payloads or UI behavior. Keep existing `create_item`, `update_item`, `add_item_comment`, `get_item` and `move_item` mappings intact; prepare shared primitive/field reuse and adapter checks for M4 without new validation.

**Gate:** operation/status-driven response tests, refusal/no-write cases, UI reconciliation controls and the shared gate pass. Demonstrate reindex disclosure present/absent, not just a minimal row.

### Batch 3 — Project reads and writes

Migrate collection/detail/depth-cap reads and project create/edit/delete. Preserve nested workflow/depth representations, arbitrary string IDs, nullable references, empty strings, append/reparent ordering, depth caps, delete cascades and reindex disclosures. The existing project move remains asymmetric with item move; do not validate an unused neighbor's existence merely because another rule would be more consistent.

Derive client transport declarations for the selected functions; preserve project view models and shared write reconciliation. Replace the pilot's remaining duplicated request declarations by references while retaining any deliberate UI subset. Check curated Bruno examples for covered operations using M1's mechanism or record a receiving M4 scenario disposition.

**Gate:** all assigned project operations and error/success variants are accounted for in the independent inventory; the shared gate passes.

### Batch 4 — Maintenance check and handoff

Repeat a reversible representative shape change through runtime/schema/document/types, confirm the expected producer/consumer or response failure, then restore it and verify freshness. Confirm generation imports no database. Inspect shared components for differing input/output forms and record an explicit roadmap D6 decision; a concrete context-management need adds the comparable library trial rather than a hidden converter.

Audit the retained API/domain/UI declarations, including `Side`, `PositionScope` and reindex pairs. Remove redundancy where meanings match and record independently checked intentional differences. Reconciler verifies affected catalog evidence and any ID-only metadata corrections without changing behavioral assertions.

**Gate:** restored artifacts, required audit/handoffs, full gate and unchanged Playwright pass on the retained implementation.

## Code map

| Area | Change |
|---|---|
| `server/src/routes/items.ts`, `projects.ts`; item/project schemas and operation metadata | Remaining requests and actual per-status responses; preserve existing serialization/domain calls |
| `server/src/domain/references.ts`, `schemas/common.ts` | `referenceShapeError`/`namesARow` (database-free, so a schema can use them); `forbiddenPositionError` and `firstFieldError`, which every staged parser's 400 mapping uses (#12) |
| `server/src/schemas/items.ts` (`itemCreateSchema`, `itemUpdateSchema`, `commentCreateSchema`, `toHierarchyRequest`), `common.ts::parseField` | A create's and an edit's fields, parsed one at a time at the stage each 400 has always come at; the one place a parsed hierarchy shape becomes a domain request |
| `server/src/domain/hierarchyRequest.ts`, `lib/itemHierarchy.ts` (`validateHierarchyRequest`, `resolveCreate`, `resolveCreatePlacement`) | The domain request the primitive takes, so it neither parses nor sees a wire object; the create's placement, moved out of the route |
| `server/src/schemas/projects.ts` (`projectCreateSchema`, `projectUpdateSchema`, the response schemas), `lib/projectPosition.ts`, `routes/projects.ts` | A project's create and edit fields, parsed one at a time at their old stages, with a name held to a type by `z.string().regex(/\S/)`; the project position helpers and the move's neighbor check, moved out of the route |
| `server/src/schemas/contract/`, `openapi.ts` | Each resource's schemas and operations, assembled into the document by `openapi.ts` |
| `server/tests/contracts/projectWriteCases.ts`, `apiProjects.test.ts` | The 83 captured project read/create/edit/delete cases, taken before any project handler changed, with their own snapshot; they also run through the response-conformance loop |
| `server/tests/contracts/itemWriteCases.ts`, `apiItemWrites.test.ts` | The 155 captured item create/edit/comment/delete cases and their own snapshot; they also run through the response-conformance loop |
| `server/src/lib/itemHierarchy.ts`, `itemTree.ts`, position/cascade helpers | Read/reuse existing primitives; narrow type/import-boundary changes only, no duplicated domain logic |
| `client/src/api/items.ts`, `projects.ts`, generated declarations and transport/view aliases | Derived inputs/responses and explicit optionality; retain reconciliation through existing helpers |
| Item/project contract/behavior tests and inventory | Additional independent captures, response variants and association checks; no lost product assertions |
| Existing MCP adapters and Bruno item/project requests | Curated field agreement; preserve tool behavior and authored variables/scenario intent |

## Acceptance

- Every M1-assigned item/project operation and status variant is migrated and independently checked, including the three pilot controls.
- No create/edit positioning, move symmetry, nullability/exposure policy, raw-anchor behavior or refusal order changes. Atomic hierarchy/position effects and reindex reconciliation remain correct against the baseline.
- Client transport shapes derive from the contracts; any UI relaxation is explicit and backed by wire-response assertions. Remaining domain duplication has a source or agreement check.
- Reversible maintenance exercise is restored; conversion/freshness/coverage checks and all shared gates pass. Roadmap D6 outcome and normal audit/Reconciler handoffs are recorded.

## Open questions and handoff

**End-of-story audit (2026-11-19):** [report](code-quality-audit-api-contract-migration-m2.md), range `epic-3-5-merge-audited..d7d0eb8b`. Its two Fix Now drift corrections (#1's stale item-write test header, #2's inaccurate case title and snapshot key) and the optional Bruno consolidation (#3) are fixed in `95bd3a1c`, and the audit is closed. The suite split (#4) stays a Watch List item. The assignment-log observation is already OQ14 and stays preserved; its entry now includes the partial-update metadata manifestation.

**QA Engineer / Test Reviewer, audit handoff:** review the scope of `requestEnforcement.test.ts:61–64`'s single-number mistype probe (a future numeric field would be skipped), and the current claim in `projectWriteCases.ts:149` (the null-description “clearing” capture starts from null). These are review observations, not findings or requests for additional behavioral variants; follow the existing MVP deferrals if a review proposes one. The Reconciler handoff is confirmed (Amendments, the last entry). **Done by the QA Engineer:**
- the project case is now "a null description remains null", with its snapshot key renamed to match;
- the enforcement test's header now claims only the fields whose schemas reject `7`;
- root `AGENTS.md`'s bullet says to extend the probe for a constrained field that accepts `7`.

Both suites pass in CI mode with no snapshot written or obsolete.

**Coder/Architect, during the relevant batch:** choose the smallest compatible parsing/domain boundary and schema/error organization. No general error redesign or Q3–Q6 ruling is required. Escalate a concrete unavoidable conflict rather than silently changing behavior.

**PO/Test Planner:** no Planned rule is built or superseded. Identify relevant existing cases from the named rule areas, keep expected behavior independent and add any implementation/wiki disagreement to [the migration's open questions](../planning/api-contract-migration/open-questions.md) with evidence.

**Root `AGENTS.md` (the Architect, at close):** once `firstFieldError` takes reference messages from `referenceShapeError`, the row-references bullet says a schema's shape check gets its message there as well as a route's check does.

**The migration's open questions:** current behavior M2 finds that looks wrong gets an entry there (its "Adding an entry"), and Batch 1 captures it where it covers the route. M2 doesn't fix it.

**M3/M4:** receive migrated item/project component names, status associations, client alias boundaries, remaining MCP/Bruno checks and explicit legacy exceptions. Do not recopy item rows into decorated workflow/board schemas. Normal story closeout applies.

## Amendments

- **2026-10-30:** Drafted from the retained pilot and Nathan's behavior-preserving round-table policy. Implementation and role scope/mapping work have not started.
- **2026-11-18:** `main` was merged in at Epic 3.5's close (README, step 4), so Batch 1 characterizes the integrated code. Added `referenceShapeError` as `firstFieldError`'s message source under #12, OQ6's changed `POST /items` outcomes, and the root `AGENTS.md` handoff. Repointed the M1 audit link to `docs/archive/`.
- **2026-11-19:** Swept against the merged code before Batch 1. Scope, decisions and batches stand. Updated line numbers that moved (the no-op path parsing, #23), #12's older copies (they now take their message from `referenceShapeError`) and #30's file. Behavior questions found while building go to the migration's open questions.
- **2026-11-19:** Batch 1 done (items only; Nathan ruled that Batch 3 baselines and captures the projects itself, before it edits a project handler). `referenceShapeError` and `namesARow` moved to `domain/references.ts` so `firstFieldError` can use them without a database import. The corpus split (#15) was left alone: the item-write cases have their own module, test and snapshot. Record: [m2-progress.md](m2-progress.md).
- **2026-11-19:** Batch 2 done. The four item write operations are registered, their requests parse one field at a time at their old stages (an aggregate parse would have reordered refusals that interleave with row lookups), and the hierarchy primitive takes a domain request and no longer parses (#29, #33 settled). Also #13, #14, #17's create half, #23 and #28's `OkBody`. #27's remaining test duplication, the project half of #17 and the MCP adapter checks go to Batches 3–4 and M4. OQ16 added. Record: [m2-progress.md](m2-progress.md).
- **2026-11-19:** Batch 3 done. The project reads and writes are registered; the 83 project captures were taken before any project handler changed (Nathan's ruling) and pass unchanged after. The project half of #17 is `lib/projectPosition.ts`; the no-op path parsing is gone from every migrated handler; `scopeOf` names no resource; nine authored Bruno requests (the six project ones and three item ones) validate and run unedited, so no M4 Bruno disposition is owed for items or projects. OQ17 added; OQ6, OQ12, OQ15 and OQ16 extended to the project routes. Record: [m2-progress.md](m2-progress.md).
- **2026-11-19:** Batch 4 done. The maintenance drill passes with a fourth experiment, for a typed field a create or edit never reads, and `requestEnforcement.test.ts` now catches that drift; generation imports no database; roadmap D6 is not triggered (the one component whose input and output forms differ is used by no operation, and a test pins it); the retained declarations are audited (`DropSide` removed as redundant, the neutral `ReindexedPosition` and the client view models now checked against the wire declarations). The full Playwright run is clean (524 passed, 23 skipped, 0 failed) on mains power; two earlier runs on battery failed timing-sensitive drag specs that fail identically at the committed Batch 3 tree. Record and handoffs: [m2-progress.md](m2-progress.md).
- **2026-11-19:** The story audit's two Fix Now corrections and its optional #3 (the move scenario as a row of the Bruno table) are in, as `95bd3a1c`. The Architect applied the close handoffs:
  - root `AGENTS.md`: the row-references bullet, a bullet on `requestEnforcement.test.ts`, and the contract bullet's import boundary, now all of `domain/`;
  - the README: D6's outcome;
  - M2's work for later stories, in M3's and M4's Inbound deferrals.

  For the Reconciler handoff, the range's diff (`61053a95..95bd3a1c`) changes no test line that carries a case ID. Outside `server/tests/contracts/`, the only test change is a comment in `positionResolver.test.ts`. The QA Engineer confirmed it over the four batches (`61053a95..d7d0eb8b`):
  - all 472 case-ID carrier mappings, running and skipped alike, are identical before and after;
  - `report:catalog` finds no lost coverage, stale Automation path, Manual conflict or status disagreement;
  - the new tests are contract and infrastructure evidence that claim no catalog coverage.

  So no Reconciler write is owed. The audit closed with both Fix Now findings fixed, and its tag, `api-contract-migration-m2-audited`, is on `7de6d89c`, the audit's own commit, which changes only its report and two planning docs.
