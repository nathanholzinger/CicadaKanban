# Code Quality Audit: API contract compatibility follow-ups

**Status:** open · **Run:** 2026-11-22 by the Auditor session · **Closes:** the story [`api-contract-compatibility-follow-ups.md`](../planning/api-contract-migration/api-contract-compatibility-follow-ups.md) (the migration epic's last story)

## Opening

- **Range:** `api-contract-migration-m5-audited..HEAD`, which is `api-contract-migration-m5-audited..ddfe5116`. The base is the newest `*-audited` tag (`56658d6a`). `git rev-list --count` gives 6 commits. The working tree was clean. Nathan tags the end commit `api-contract-compatibility-follow-ups-audited` once this range is written down.
- **What the range contains:** the story's Batches 3, 4 and 5 and their triage and planning commits, with the M5 close-out commit `f3ddd662` (a few lines of M5's own fixes, which the workflow says to take in). Batch 2 (the guide) and the planning commits are docs, so no pass reads them. Batch 4 is the bulk: the type rule, the body rule, the 400-versus-404 rules and their corpora and probes.
- **Size:** 98 files to read, 0 moved lines left out. The script's summary lists 18 scope files, and 5 would-be instances (correctness C1 and C1t, drift C1 and C1t, duplication client-tests) held no files.
- **The split (the script's default, no config file):**

| Pass | Instances |
|---|---|
| Correctness & Security | C2 (client api), S1 (server code), S1t (server tests), E2E (Playwright specs), T (contract, Bruno, drills) |
| Consistency & Drift | C2, S1, S1t, E2E, T |
| File Responsibility | client, server, E2E, T (marked read-whole files only) |
| Duplication & Abstraction | client-src, server, E2E, T |

- **How it ran:** the passes ran cold, in waves of about five. Three Duplication instances (client-src, server, T) stopped at the usage limit and were resumed from where they stopped; all 18 finished. I re-traced by hand the three correctness findings below (#1, #2, #15), the `metadata` finding (#3), the two stale-comment findings I spot-checked (#5, #7), the `AgentsModal` note and the `isAttached` default, against the code and the wiki (api-standards intro, §2.2, §4, §5, §7).
- **What the merge step read:** this story's plan, in full (Inbound deferrals and evidence, Triage, Batches, Handoff, Open questions). The plans of Epic 4 Story 1 and Story 3, positioning on create and edit, and API Request Hardening, only to check that each deferral names its item (OQ2, 3, 5, 10; OQ8; CF1 and OQ4; OQ14, 17, 18, 19: all named). The wiki passages each correctness finding falls under.
- **The coverage review:** none exists yet. The plan says it waits for the story's close, after Batch 5. So no finding merges into one, and the Test Reviewer notes below go to the QA Engineer at that close. Nathan's cost approval of the five Keep verdicts (2026-11-22) already covers the Drift E2E pass's note about the three long specs, so it isn't repeated.
- **Lens bleed:** none that needs an agent's definition tightened. Duplication client-src reported one correctness bug it found in a file no scope held (`AgentsModal.tsx`, F-A below); I re-traced it. Correctness C2, T and S1t each reported contract or comment text, which Drift also covers, and those merged. File Responsibility E2E's note that `apiSurfaceState.ts`'s header is wrong was checked and is false (`GET /items/:id` returns the activity); Drift E2E had it right.

---

## Fix Now

### Correctness

**#1. `POST /api/workflows` answers its one-workflow 409 before it checks the rest of the body** `[Correctness & Security]`
- `server/src/routes/workflows.ts:129-134` (the ownership query and 409) run before lines 135-161, which check `templateId` and `sourceWorkflowId` (type, both named, row) and `description`'s type.
- **Failure scenario:** `POST /api/workflows {name, projectId: P, templateId: 7}`, where `P` already owns `W1`, answers 409 "Project already has a workflow". The caller clears the state, sends again, and only then gets the 400 for `templateId`. The same holds for a `templateId` of `'typo'`, a `description` of `7`, or both a template and a source named.
- **Pinned by:** `apiWorkflows.test.ts.snap:1778-1817`, cases "create: an owned project wins over a template shape" and "…over both references being named" (`workflowCases.ts:187-196`). Neither key carries a case ID.
- **Fix:** move the ownership query to just after the `description` check (line 161), still before the transaction, and change both cases to 400 on purpose, renamed (for example "a template shape wins over an owned project"). The 409 for a well-formed request is unchanged (TREE-10.3's Then).
- **Wiki:** in force. api-standards §4: "A 409 means the request is well-formed, every reference it names exists, and the stored rows alone block it" (built and unmarked by this story). §1 says the same. Pointer: `wiki api-standards §4`.

**#2. `create_item` converts a `type` that isn't a string instead of passing it to the API** `[Correctness & Security]`
- `server/src/lib/mcpTools.ts:39-42` and `113-115`. `lookedUp` is true for any value other than `undefined`, `null` and `''`, and `resolveItemType` matches `String(type)` against the type names.
- **Failure scenario:** an agent sends `type: ["Epic"]`. `String(["Epic"])` is `"Epic"`, so the item is created as an Epic: the array flattening that wiki row-references §1 and api-standards §2.2 rule out. `type: true` resolves a type named "true". `type: 7` answers the local `Unknown item type: "7"` where the API answers `type must be a string or null`.
- **Fix:** `const lookedUp = typeof requested === 'string' && requested !== '';`, `resolveItemType`'s parameter typed `string` (so the `String()` goes), and a non-string `type` added to the pin "a value the advertisement does not allow is still sent" in `mcpTools.test.ts`. A non-string then reaches the API, whose 400 reaches the agent.
- **Wiki:** in force. api-standards' intro ("an MCP tool … delivers the API's answer as it is") and §2.2 (nothing is converted). The file's header (lines 5-8) says the same. Pointer: `wiki api-standards §2.2`.

### Wrong about the code (comments, descriptions, a title)

**#3. `AttachmentCreate.metadata`'s description says "or as null when empty", and the route reads it by truthiness** `[Correctness C2 + T, Drift C2 + T + S1]`
- `server/src/schemas/attachments.ts:31` (the source of `server/contracts/openapi.json:2169` and `client/src/api/generated.ts:1079`). The route (`routes/attachments.ts:46`) is `metadata ? JSON.stringify(metadata) : null`.
- **Scenario:** `metadata: false` or `0` is stored as `null`, though neither is empty and the description promises their JSON text. `{}` and `[]` are stored as `"{}"` and `"[]"`.
- **Fix:** reword the `.describe()` to say what happens ("a falsy value (null, false, 0 or an empty string) is stored as null"), then `npm run contracts:generate`. Changing the stored behavior instead would need Nathan's ruling, since the plan keeps `metadata` open (api-standards §2.2 and ATT-12.4).

**#4. `operationInventory.test.ts`'s comment and reason say "no input provokes a 500" as settled** `[Correctness S1t + Drift S1t]`
- `server/tests/contracts/operationInventory.test.ts:12-19`. A body sent with `Content-Encoding: gzip` or `deflate` that won't decompress is still a 500, on any route (`lib/requestBody.ts:24-43` recognises refusals by `type`, and the parser raises this one without one). Wiki api-standards §5's "no input may produce a 500" and §2.1's decompression line are both still Planned.
- **Fix (text only):** "no captured input provokes it", naming the decompression exception and its home, API Request Hardening. The PO's open question about §5's sentence on tests (the plan's Open questions) is separate and still open.

**#5. `parseParity.test.ts` comments still call typed fields "open"** `[Drift S1t]`
- `server/tests/contracts/parseParity.test.ts:111-113`, `154-156`, `176-177`, `227-228` and `263-265`. Batch 4 typed a project's and a workflow's `description`, a workflow's `name`, a workphase's `name` and flags, a column's `name` and `displayMode`, and all five agent fields. Spot-checked at 111, 155 and 228.
- **Fix:** say every field of the schema is typed and compared, and keep the whitespace note on a project's and an item type's `name`.

**#6. `compatibilityCases.ts`'s header says the captured outcomes "include database-dependent failures"** `[Drift S1t]`
- `server/tests/contracts/compatibilityCases.ts:1-3`. No snapshot holds a 5xx or `unhandledErrorLogged: true` (counted: none). Drop the clause.

**#7. `attachmentCases.ts` and `labelCases.ts` describe a `CF7` name convention as live** `[Drift S1t]`
- `server/tests/contracts/attachmentCases.ts:4-6` and `labelCases.ts:4-5` ("a name that starts with `CF7` is the missing-reference outcome that story decides … an item that names no row ends at the foreign key, a 500"). No case name in `server/tests` starts with `CF7`, and Batch 4 made that outcome a 404. The next paragraph already says the tag went with the behavior. Delete the first paragraph's clause. Confirmed by grep.

**#8. `mcpTools.test.ts`'s comment on `documented` points a `z.unknown()` skip at OQ6 and OQ12** `[Drift S1t]`
- `server/tests/contracts/mcpTools.test.ts:86-87`. Every field the tools map is typed now, so none reaches the skip. Reword to "a field the schema leaves unknown (none mapped today)" and drop the OQ pointers.

**#9. ATT-12.3's test title says nullable fields "retain their values"** `[Drift E2E]`
- `tests/api/apiRequestValidation.spec.ts:73`. The test's last step sends `null` to every nullable edit field and asserts it is cleared (lines 113-136); only a numeric-looking title stays as its string. The case's Then says a nullable field "retains its field-specific clearing behavior". Reword the title, keeping the `ATT-12.3:` prefix.

**#10. `forbiddenPositionError`'s doc says a missing body's TypeError reaches the global error handler** `[Drift S1 + Correctness S1 note]`
- `server/src/schemas/common.ts:47-51`. Both callers run behind `requireObjectBody`, so no body that isn't an object gets there; the TypeError now happens only on a direct call, which `parseParity.test.ts:65-66` pins. Reword to say that.

**#11. The `anchorId` comment contradicts itself** `[Drift S1 + Correctness C2 note]`
- `server/src/schemas/items.ts:36`: "null names none, and is refused as another type". The code is `idSchema.optional()`: `null` is refused, a missing field names none. Reword.

**#12. `transportTypes.ts`'s header says its request aliases "expose only the placement fields"** `[Drift C2]`
- `client/src/api/transportTypes.ts:1-2`. The file now holds create and edit input aliases for every resource (`CreateAgentInput`, `CreateLabelInput`, `UpdateItemTypeInput` …), mostly non-placement fields. Reword ("request aliases name what this client sends for each write").

**#13. `generationBoundary.test.ts` explains the client aliases as "a string where the route reads a truthy value"** `[Duplication client-src, checked here]`
- `server/tests/contracts/generationBoundary.test.ts:110-111`. Batch 4 typed those fields, so the reason is out of date; the aliases narrow nullability and references now. Reword it with the alias file's header (#12).

**#14. Root `AGENTS.md` says `requireObjectBody` is "the first handler of every operation that takes one"** `[Drift S1]`
- `AGENTS.md:143-144`. The four body-taking PATCH routes in `routes/testHelpers.ts` (lines 41, 52, 64, 75) have none. They're test-only and not in the contract; the next bullet already says "which it finds in the contract". Scope the sentence to the contract's operations. This is Nathan's guide edit: the Architect drafts it, Nathan approves.

### Duplication of a shared rule, and vestigial code

**#15. A move's no-intent default can't run any more** `[Correctness C2]`
- `server/src/routes/items.ts:319` (`if (!hasExplicitItemIntent(parsed.data)) hierarchyReq.workphaseId = item.workphaseId;`) and `schemas/items.ts:102-104`. `parseItemMove` refuses a body with none of the four intent keys, and a key present holds a JSON value, which is never `undefined`. So the condition is always true after the parse. Re-traced. It was how a scope-only move (`{scopeWorkphaseIds: [null]}`) became a no-op. Q5 retired it (the plan's handoff: "the move schema's field and its intent branch go").
- **Harm:** nothing misbehaves, but the line says a move naming no field can still reach `validateHierarchyRequest`. No other caller or test references the function.
- **Fix:** delete line 319, the import and `hasExplicitItemIntent`. Ordered after #16, which touches `parseItemMove`.

**#16. A type message written by hand, where the convention says never** `[Drift S1 + Duplication server]`
- `server/src/schemas/items.ts:64-67`: `isAttached: 'isAttached must be a boolean'`. Root `AGENTS.md` says every type message is `domain/fieldTypes.ts`'s. It's the only hand-written one in `server/src`, and a copy of `fieldTypeMessage('isAttached', 'boolean')` rather than a call. A wording change would reach every boolean but this one on `PUT /items/:id` and `PATCH /items/:id/move`.
- **Fix:** `isAttached: fieldTypeMessage('isAttached', 'boolean')`.

**#17. The built passage item-positioning §2.2 has no pointer at its enforcement site** `[orchestrator, from the plan's handoff]`
- The plan's handoff lists the passages Batch 4 built: api-standards §2.1, §2.2, §2.4, §3, §7 and item-positioning §2.2. Each api-standards passage has its `wiki api-standards §N` pointer (checked: `requestBody.ts`, `common.ts`, `projects.ts`, `columns.ts`, `labels.ts`, `attachments.ts`, `boards.ts`, `reorder.ts`, `projectPosition.ts`). item-positioning §2.2 (what a move must name, the no-intent 400) has none: `schemas/items.ts:76-91` (`parseItemMove`) holds the check.
- **Fix:** one `wiki item-positioning §2.2` pointer in the comment at `parseItemMove` (`.claude/guides/code-comments.md`, rule (c)).

---

## Routed to a story's plan

None.

---

## Watch List

**W1. The scenario edits a seeded item type that no reset restores** `[Correctness E2E + Correctness S1]`
- `tests/helpers/apiWriteScenario.ts:57-59` and `333-340`; `tests/api/apiRequestValidation.spec.ts:113-145`; `server/src/db/resetTestDb.ts:46-47`. `resetTestDb` deletes only item types whose id doesn't start with the migration's zeros, so a seeded type a spec renamed, recolored or deleted stays that way for the worker's run. The specs send wrong-type `name` and `color` values to a seeded type (ATT-12.1, 12.3, 12.9). Only the nullable step is restored by hand (`finally`, color only).
- **Risk:** a regression that lets one through leaves the type changed, and unrelated specs then fail for a misleading reason.
- **Fix (either):** the scenario creates its own item type, which the next reset deletes (and the `finally` goes); or `resetTestDb` upserts the three seeded rows back to the migration's values.
- Not a defect today.

**W2. `requestEnforcement.test.ts`'s list isn't held to the contract's body-taking operations** `[Correctness S1t + Duplication server]`
- `server/tests/contracts/requestEnforcement.test.ts:40-216`. A new write left off the list gets no field probe, and nothing fails; root `AGENTS.md` states the rule only as a convention. One assertion against `contractOperations.filter(o => o.body)` would hold it. Related: each entry names its schema twice (`schemaName` and an imported schema's `fields`), so a mismatched pair filters silently (Duplication server #6).
- Can ride along with W3.

**W3. `operationInventory.test.ts` writes the 24 body-taking routes out twice** `[Duplication server]`
- `server/tests/contracts/operationInventory.test.ts:59-110` (the write backstops and `sizeLimit`). Build both from `contractOperations.filter(o => o.body)`. Can ride along with #4.

**W4. `AgentsModal.tsx` copies `handleCreate`'s payload into `handleUpdate`, so emptying a field doesn't clear it** `[Duplication client-src note, re-traced]`
- `client/src/components/AgentsModal.tsx:94-100` sends `repoPath: …trim() || undefined` and the same for `notes`. `undefined` is left out of the JSON, and `server/src/routes/agents.ts:79-80` keeps the stored value, though the contract says an empty one clears it (`generated.ts:1052-1054`). A user who empties the repo path or notes and saves keeps the old value.
- This is outside the range and no scope held the file. The wiki and test plans say nothing about clearing an agent's fields, so the fix needs a PO ruling first: see Close-out, request R2. The fix would be to send `''` or `null` on an edit.

**W5. `mcpTools.test.ts::compare` flags nullability one way only** `[Correctness S1t note]`
- `server/tests/contracts/mcpTools.test.ts:146-150`. A tool that advertises null where REST stopped accepting it isn't caught, though the header (lines 5-8) calls that a disagreement. A Test Reviewer question; routed there (Close-out, R4).

**W6. `isAttached`'s contract description leaves out its default** `[Correctness T]`
- `server/src/schemas/items.ts:123-125` ("A boolean. True attaches a child; without a parent it is refused."). `itemHierarchy.ts:230` attaches a child when the flag is left out (`req.isAttached ?? true`, wiki item-attachment §14), and the sibling descriptions state their defaults. A caller who reads "left out" as "not attached" is surprised. True but incomplete, so not Fix Now. Can ride along with #3 (the same regenerate).

**W7. `backfillItemsForTerminalFlip` is item-domain logic in a route file** `[File Responsibility server]`
- `server/src/routes/workphases.ts:122-169`. It rewrites items' `position` and `completedAt` and restates `applyHierarchyRequest`'s terminal-transition rule in a bulk form; it has one caller and still agrees. Revisit when Epic 4 Story 1 changes the terminal model (both copies change then).

**W8. `schemas/common.ts` mixes wire primitives with request-parsing helpers** `[File Responsibility server]`
- `server/src/schemas/common.ts` (132 lines). The typed-field builders and parse helpers (`stringField`, `parseTypedField`, `parseReferenceField`, `firstFieldError`, …) could move to a `requestFields.ts`. Split if more helpers land. Can ride along with W9.

**W9. A non-nullable reference field is parsed inline at six sites, and Batch 4 added three copies** `[Duplication server]`
- `routes/boards.ts:119`, `columns.ts:88-100`, `labels.ts:63`, `workflows.ts:119-124`, `workphases.ts:27-32`, and a local `referenceOf` in `columns.ts:21-22`. Every one passes `referenceShapeMessage(<same field>, false)`, with the field named twice. They agree. Give `parseReferenceField` a `{ nullable }` option or add a `referenceField(field)` schema helper.

**W10. The "required" message is written in the route and again in the schema, and the schema's is never reached** `[Duplication server]`
- Five pairs: `boards.ts:116`/`schemas/boards.ts:51`, `workphases.ts:25`/`:26`, `agents.ts:24`/`schemas/agents.ts:34`, `attachments.ts:27`/`:21`, `labels.ts:23`/`:17`. The route's `leftOut()` check answers first. Editing the schema's text changes nothing. Drop the `missing` argument from those `stringField` calls. Can ride along with W9.

**W11. "A string with something in it" is written three times** `[Duplication server + Duplication T]`
- `schemas/itemTypes.ts:10-12`, `schemas/projects.ts:45-47`, `schemas/items.ts:144-146`. Add one builder next to `stringField`. API Request Hardening's OQ17 and OQ18 decide what a name is and will change every copy at once, so this waits for it (see Covered by).

**W12. The body-as-a-whole cases are hand-written 24 times across 11 case files, with four `raw` helpers** `[Duplication server]`
- E.g. `columnCases.ts:235-241`, `itemWriteCases.ts:350-355`, `compatibilityCases.ts:212-217`. `requestEnforcement.test.ts` now sends the same bad bodies to every body-taking operation, so the per-file cases may be redundant. That is the coverage review's call; if they go, this goes with them.

**W13. The JSON-refusal check, the scenario write's send and the status-checked GET each exist twice or more across the E2E specs** `[Duplication E2E]`
- `expectRefusal` (`apiRequestValidation.spec.ts:23-30`) is retyped at six sites in `apiRequestReferences.spec.ts` and `itemUnreadFields.spec.ts` (and only two attach the response text to a failure); `send` is repeated in three ways and `scenario.writes.find(...)!` six times; `readApiJson` (`apiSurfaceState.ts:9-13`) duplicates `seed.ts`'s `checkedJson`. Cheapest done together.

**W14. `typeSent` copies `recorder()`; `isNamed` restates `namesARow`** `[Duplication server]`
- `server/tests/contracts/mcpTools.test.ts:402-411` against `recorder()` at 229-240; `server/src/lib/projectPosition.ts:26-28` against `references.ts::namesARow`. Both agree and have one use.

**W15. `transportTypes.ts` hand-writes request fields the generated schemas now carry exactly** `[Duplication client-src]`
- `client/src/api/transportTypes.ts` (about 20 ranges). A reader can no longer tell which hand-written fields narrow the contract and which repeat it. Pick the identical ones from `generated.ts` and hand-write only the narrowing ones. Can ride along with #12 and #13.

**W16. The agent surface list is repeated three times in `AgentsModal.tsx`, keyed by `string`** `[Duplication client-src]`
- `client/src/components/AgentsModal.tsx:8-18` and `266-268`. A new server surface would pass every gate and leave the modal unable to offer it. Type both maps `Record<Agent['surface'], string>` and render the options from the map. Can ride along with W4.

**W17. `apiWriteScenario.ts`, `seed.ts`, `compatibilityCases.ts`: files that grow by accretion** `[File Responsibility E2E + server]`
- `apiWriteScenario.ts` (405 lines: a seeded world and a 24-entry write catalog); `seed.ts` (395 lines, 59 importers; this range added a fourth and fifth entity family); `compatibilityCases.ts` (the harness's four shared types sit in the corpus file, and 19 files import them). Each splits cleanly when it next grows.

**W18. `fieldDrills.ts` inserts a line two ways** `[Duplication T]`
- `tools/api-contracts/fieldDrills.ts:71-74` and `105` use a literal `\n`; `183-186` keeps the source's line ending. No effect today (restored in `finally`).

---

## Covered by

- **C1. A body that won't decompress answers 500** `[Correctness S1t]`: Covered by [API Request Hardening](../planning/tech-debt-stories/deferrals/api-request-hardening.md), which names the parser's other refusals and §5's "no input may produce a 500" (its lines 26 and 32). Check: both are named there.
- **C2. What a name is, and whether an edit refuses what a create does** `[Duplication T]` (W10/W11): Covered by API Request Hardening's OQ17 and OQ18 (named there).

---

## Informational

- **I1. Contract registers the parser's 413 on bodied operations but not its 415, and the health check lists the 400 but not the 413** `[Correctness C2 + T]`. The plan's Batch 4 "As built" already records that bodyless operations don't register the parser's refusals. Nothing breaks; add a `415` entry next to `sizeRefusal` if the document should be complete.
- **I2. `.`/`..` refusal also fires on `list_workflows`' query value** `[Correctness S1t + Drift S1t]`. `urlPart`'s header and its tests justify the refusal by path-segment retargeting only, yet a query value can't retarget (`?projectId=.` is a filter that answers `[]`). It is pinned (`mcpTools.test.ts:367`) and the plan's Batch 3 recorded "the `list_workflows` filter included" as built, under Nathan's OQ7 ruling. Raising it again would need evidence that ruling didn't consider; I consider the wiki's "delivers the API's answer as it is" a reason to ask the PO, not to change it (R3).
- **I3. `readApiState` can't see a root item with no workphase in a project with no effective workflow** `[Correctness E2E]`. Every write the specs send names a `project` or `parent`, so a wrongly created item would still show. Read each project's items when a spec needs it.
- **I4. `routes/items.ts:274` and `292` write the raw `agentId` from the body, not the parsed value** `[Correctness S1]`. Identical today, since the reference schema transforms nothing.
- **I5. `agents.ts:20` and `AgentUpdate.surface`'s wire type is narrower than the server takes** (an empty surface is stored) `[Drift C2]`. The description says so and a comment at the site explains it.
- **I6. Generated artifacts (`generated.ts`, `openapi.json`) are large but own one concept** `[File Responsibility]`. Not worth splitting; the generator writes them.
- **I7. The Drift pass's smaller comment notes:** the "what it stores" section headings over refusal cases in the case files; `compatibilityFixture.ts:110-111` says "the two projects of the depth-cap chain" over 17 placeholders (old code); `mcpStdio.test.ts:8-9` says the snapshots were "taken before the adapters moved" though later batches re-recorded them. True enough not to mislead; fix when the files are next touched.
- **I8. Considered and judged not worth doing:** a multi-field `parseTypedFields` helper (about 50 two-line pairs, deliberately one at a time); merging `parseField` and `parseTypedField`; the three identical `{success: true}` schemas (M4 named them apart on purpose); `WorkphaseConflict` and `ColumnRangeError` (different operations, the first goes with `isTerminal`); per-operation 413 entries (the probe fails a missing one); `WorkphaseOrder`/`ColumnOrder`; `parseProjectMove`'s array refusal (a comment records why).

---

## Notes for the orchestrator's close-out (not findings)

- **N1. Wiki §7's "A field is checked for being present, then for its type, then for its row"** reads as one field at a time, but several routes check every field's shape before any row (item create's `type` and `agentId`; column create's three references before `boardId`'s row; workphase and board create check a name's type after `workflowId`'s row). All are still 400s, and ATT-12.9 says "fields retaining their read order". Which reading is intended is the PO's: R1.
- **N2. The plan's open question to the PO about §5's sentence on tests** ("no test pins one") is still open and is the same sentence `operationInventory.test.ts` cites (#4). It is the plan's request, not a new one.
- **N3. The ATT/BCU/TREE-6.8/TC-2.35 catalog entries** still show no Automation line and status Open. That is the Test Reconciler's at the story's close, with the coverage review.
- **N4. Test Reviewer questions for the QA Engineer:** ATT-12.3's reorder-field check uses only the last path segment (`expect(error).toContain('id')`, `apiRequestValidation.spec.ts:88-89`), so a message naming the wrong field but containing "invalid" would pass; and W5 above. ATT-12.2 and TREE-10.6's gaps are already Nathan's deferrals to API Test Hardening.

---

## Close-out

Required findings and their dispositions. Filled in as the audit closes; the plan-routes below land in the plan's Open questions (requests) before the report is archived.

| # | Finding | Disposition |
|---|---|---|
| 1 | Workflow create's 409 before body checks | fixed |
| 2 | `create_item` converts a non-string `type` | fixed |
| 3 | `metadata` description | fixed |
| 4 | `operationInventory` comment | fixed |
| 5 | `parseParity` comments | fixed |
| 6 | `compatibilityCases` header | fixed |
| 7 | `CF7` headers | fixed |
| 8 | `mcpTools.test.ts` comment | fixed |
| 9 | ATT-12.3 title | fixed |
| 10 | `forbiddenPositionError` doc | fixed |
| 11 | `anchorId` comment | fixed |
| 12 | `transportTypes.ts` header | fixed |
| 13 | `generationBoundary` comment | fixed |
| 14 | `AGENTS.md` wording | fixed (Nathan approves the edit) |
| 15 | Vestigial no-intent line | fixed |
| 16 | Hand-written `isAttached` message | fixed |
| 17 | item-positioning §2.2 pointer | fixed |
| R1 | PO: does §7 mean one field at a time? (N1) | to land in the plan's Open questions |
| R2 | PO: may an agent's repo path and notes be cleared from the UI? (W4) | to land in the plan's Open questions |
| R3 | PO: should the MCP `.`/`..` refusal cover a query value? (I2) | to land in the plan's Open questions |
| R4 | QA Engineer: W5 and N4's two Test Reviewer questions | to land in the plan's Open questions |

Batching suggestion, for whoever plans the fix batches: **batch 1** #1 and #2 (correctness, each with a test; #1 changes two corpus cases on purpose), then **batch 2** #16, #17 and #15 (all in `schemas/items.ts` and the move route), then **batch 3** the comment, title and description fixes (#3-#13, with the regenerate for #3 and W6), with #14 through the Architect. Sizes: #1 is about 10 lines in one route and two corpus cases; #2 is 3 lines and a pin; #3-#13 are comment text in 12 files plus a regenerate. Each batch ends with `/code-review`, `npm run check` and a stop.
