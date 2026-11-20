# M4 Progress and Retained Evidence

**Status:** in progress; Batch 1 done, awaiting Nathan's commit · **Plan:** [m4-remaining-resources-and-consumers.md](m4-remaining-resources-and-consumers.md) · **Written:** 2026-11-20 by the Coder

## Baseline

Batch 1 ran on `0e76dc69` (`api-contract-migration`, "close out M3") with a clean tree. Its first gate was green before any edit: `npm run check` passed.

## Batch 1 — Agents, attachments and item types

Tree id at the start: `066d2ac9b3e9cfad2914e59aef4ddf59468993ea` (HEAD's tree; the tree was clean); at the end: `60e5cecb473eb72391cede11d97bfe4a83534eaa` (taken before this line was filled in).

### Pre-replacement capture

**105 cases** (`apiAgents.test.ts`, `apiAttachments.test.ts` and `apiItemTypes.test.ts`, cases in `agentCases.ts`, `attachmentCases.ts` and `itemTypeCases.ts`, each with its own snapshot) were written and their snapshots captured while the only changes in the tree were the fixture additions below and the new test files; `git status` at that point listed no file under `server/src`. None carries a test-plan ID, so none claims catalog coverage. They passed unchanged after the two routes below were reworked, and the CI-mode run of `tests/contracts` right after the capture showed every existing snapshot as it was.

| Operation | Cases | Statuses captured |
|---|---|---|
| `GET /api/agents` | 1 | 200 |
| `POST /api/agents` | 20 | 201 (6), 400 (12), 500 (2) |
| `PUT /api/agents/{id}` | 22 | 200 (13), 400 (5), 404 (2), 500 (2) |
| `DELETE /api/agents/{id}` | 3 | 204 (2), 404 (1) |
| `GET /api/attachments/item/{itemId}` | 3 | 200 |
| `POST /api/attachments/item/{itemId}` | 15 | 201 (7), 400 (5), 500 (3) |
| `DELETE /api/attachments/{id}` | 2 | 204 |
| `GET /api/item-types` | 1 | 200 |
| `POST /api/item-types` | 14 | 201 (7), 400 (4), 500 (3) |
| `PUT /api/item-types/{id}` | 21 | 200 (10), 400 (7), 404 (2), 500 (2) |
| `DELETE /api/item-types/{id}` | 3 | 204 (2), 404 (1) |

What they cover:

- **Agents:** the list with the fixture's one agent. A create's success forms (the three surfaces, an empty repo path and notes stored as null, the ignored `id`, timestamps and unknown fields), and its refusals: the joined "required" message for each missing or empty field, and the surface's forms (a string that isn't one of the three, in another case, a number, an object, an array holding one), with the required check winning over a bad surface. An edit's success forms (each field, an empty body, null clearing the two texts and keeping the three required ones, empty text stored as null), the surface's forms, those the old check refused (a string that isn't one of the three, a number, an object, an array) and those it skipped (`""`, `0`, `false` and `null`), a missing target before a bad surface, and a delete that leaves the assigned item unassigned (a fixture variant).
- **Attachments:** the list in the order added, for an item with none and for an id that names no item (an empty list, no check). A create's success forms (a link, a file path, a type the UI doesn't offer, metadata stored as its JSON text, empty text stored as null, the ignored `id`, `itemId` and timestamps), its refusals (the joined message, an empty type, a missing label), and an item that names no row, which ends at the foreign key. A delete of an attachment and of an id that names none (both 204).
- **Item types:** the list (the three seeded types and the fixture's). A create's success forms (trimmed name, a color, a null and an empty color) and refusals. An edit's success forms (a name, a color, both, a null color clearing it, an empty body and an array body that write nothing), and the name's forms (empty, spaces, null, number, object, array holding a name), a refused name writing nothing, and a missing target before a bad name. A delete that leaves an item of that type with none (a fixture variant).
- **Body edges:** a missing body on each write route, which reaches the global handler's 500.

### Accepted legacy findings

All preserved, none corrected, and each is in [the migration's open questions](open-questions.md):

- **OQ6** (non-string values reach a 500): an object `name` on an agent create, a `surface` of `false` on an agent edit, an object `label` on an attachment create, a numeric `name` on an item type create (a number has no `trim`), an object `color` on an item type create and edit, and a missing body on each write.
- **OQ12** (stored changed): a numeric agent `name`, an edit's `surface` of `0` (stored as `"0.0"`), a numeric attachment `label` and a numeric item type `color`.
- **OQ16**: `PUT /agents/{id}` and `PUT /item-types/{id}` take `[]` as an empty edit.
- **OQ18**: a create refuses an empty name, project or surface, and an edit stores each. The edit skips its surface check for any falsy value, so `""` and `0` are stored.
- **CF7 (already recorded):** an attachment create names an item without looking it up, so one that names no row ends at the foreign key and the global 500, and no row is written. The same routes answer a list for an unknown item with `[]` and a delete of an unknown attachment with 204. These are the plan's resource-specific outcomes, preserved.
- **New: OQ21.** `resetTestDb` clears every table a test writes except `item_types`, so each type a test creates stays for the database's life. The list capture first listed some 38,000 "Fixture type" rows. This is test-support, not API behavior; the fixture removes the types that aren't seeded when it starts. No PO ruling is needed.

### Changes

- **Fixture additions** (`compatibilityHarness.ts`, `compatibilityCases.ts`; no existing case, body or snapshot entry changed): three variants, `agent-assigned` (the agent is assigned to the moving item), `item-typed` (an item of the fixture's type) and `item-attachments` (three attachments on the moving item, with `attachment` as the first's id). Every fixture starts by deleting the item types that aren't seeded (OQ21).
- **`scopeOf` learns the nested names** (the plan's Path parameters). It moved to `scopeOf.ts`, which the harness re-exports, so `routeDiscovery.test.ts` can use it without opening the application. A row id is `{id}` unless its path nests it under a literal that names it (`/api/attachments/item/` gives `{itemId}`; `/api/labels/item/` gives `{itemId}` then `{labelId}`). `routeDiscovery.test.ts` checks that for every mounted path, with a made-up id in each parameter's place, `scopeOf` gives back the route's own template, so a name it gets wrong fails there and not only in the registration check. The labels' names are in already, for Batch 2.
- **`PUT /agents/{id}` and `POST /agents` read a surface through its schema** (`parseField` on `agentCreateSchema` and `agentUpdateSchema`, the message unchanged), at the stage its 400 has always come at: a create after its joined "required" check, an edit after the lookup and only for a truthy value. The enum is `domain/agents.ts::agentSurfaces`, a database-free tuple.
- **`PUT /item-types/{id}` reads a named name through `itemTypeUpdateSchema`** (`z.string().regex(/\S/)`, the pattern a project's name uses), with the same message and after the lookup. The create is unchanged: it reads `name?.trim()`, so a non-string ends at the 500.
- **`GET` and `DELETE` routes and the attachment create are untouched.**

### Contract

- **Registered:** the 11 operations, with the statuses the captures reached: the lists (200, 500), the creates (201, 400, 500; an attachment create's 400 is "type and label are required"), the edits (200, 400, 404, 500), and the deletes (bodyless 204, plus 404 on an agent and an item type, and 500). All left `pendingOperations.json`: the M4 list is 12 operations now (labels 6, notifications 3, templates 2, health 1), and 12 remain pending.
- **Schemas:** `Agent`, `AgentCreate`, `AgentUpdate`, `AgentList`; `Attachment`, `AttachmentCreate`, `AttachmentList`; `ItemType`, `ItemTypeCreate`, `ItemTypeUpdate`, `ItemTypeList`. A row's agent `surface` and attachment `type` are strings, not the UI's unions, since an edit stores an empty surface and any type is stored. `AgentCreate.surface` is the enum, and `AgentUpdate.surface` the enum or null.
- **Path parameter:** `schemas/contract/types.ts::itemIdPathParameter` (`itemId`), beside `idPathParameter`.
- **Response association, both ways:** the conformance loop in `apiContracts.test.ts` runs all **708** cases (603 + 105) through the real routes against their status's schema, with the 204s checked bodyless; `operationInventory.test.ts` names the six 500 backstops these routes add (the lists and deletes) and nothing else.
- **Request agreement:** every agent, attachment and item type body in the corpus gets the same verdict from the Zod schema and the emitted document. `parseParity.test.ts` compares each field's own parse, the aggregate schema and the document over 276 bodies, without mutating them (the surface with the three names and near misses, the name with the whitespace its `trim()` read). `requestEnforcement.test.ts` lists `AgentCreate` (its `surface`), `AgentUpdate` (its `surface`) and `ItemTypeUpdate` (its `name`): each mistyped as `7` is refused by the real route with a 400 naming the field.
- **Registration tripwire:** `scope.size` is 42 (31 plus the 11 new paths); the `toHaveLength(54)` discovery check is unchanged.
- **Known disagreements:** the document describes each request as an object, so it rejects the array body that `PUT /agents/{id}` and `PUT /item-types/{id}` accept as an empty edit (OQ16). `AgentUpdate.surface` is the enum or null, so the document rejects the empty string and `0` that the route stores (OQ18).

### Client

- `fetchItemTypes`, `createItemType` and `updateItemType` take their responses through `OkBody`; the aliases `CreateItemTypeInput` and `UpdateItemTypeInput` (its name derived from `ItemTypeUpdate`) replace the inline declarations. `CreateAgentInput`, `UpdateAgentInput` and `CreateAttachmentInput` are the aliases `api/agents.ts` and `api/attachments.ts` take, in `transportTypes.ts`.
- **The rows stay the hand-written `Agent` and `Attachment`** (the UI's three surfaces and four types, where the wire's are strings), so `fetchAgents` and `fetchAttachments` can't take their responses through `OkBody`. `generationBoundary.test.ts` checks the rows agree on every other field, that the UI's narrower value is a wire value, and that the UI's surface is the server's tuple. `ItemType` is the wire row exactly (an `Equal` check).
- **Relaxation record:** an agent's `surface` is a string in `CreateAgentInput` and `UpdateAgentInput`, where the schema holds a create's to the three, since the form keeps the select's value as a string; the other fields of the aliases are checked assignable to the schema's. Every caller compiles unchanged, and no component changed.

### Evidence

- **Full gate:** `npm run check` passed (exit 0): scripts 328 tests in 81 suites; the server and client counts are in the run's output, which isn't retained. `tests/contracts` in CI mode: **20 files, 804 tests** (691 at M3's close; the capture added 108, its 105 cases and the three files' name checks, and the registration work 5), nothing written or obsolete. `npm run typecheck` passes, and `contracts:check` reports both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. No Playwright spec, helper or configuration changed.
- **`/code-review` at medium:** five findings, none a defect in what ships. By design: a non-string name or project on an agent create and edit still reaches the database (OQ6 and OQ12, preserved and captured), the truthiness checks stay on the route (OQ18; the plan keeps their order), and the document leaves them `z.unknown()` for that reason. The item type edit's `name.trim()` reads the same checked value, as the schema accepts only strings. The client aliases are the plan's relaxation record, and `generationBoundary.test.ts` fails when a schema gains a required field one of them lacks.

### Handoffs

- **Reconciler (over this batch):** no existing snapshot entry changed; the existing corpora pass in CI mode after the fixture additions. The three new snapshots carry no case IDs and claim no coverage. No ID-bearing line of an existing test was touched, and no product route test, client test or Playwright spec changed. No ID-only correction is owed.
- **Architect:** OQ21 is a test-support finding, with no owner decision needed beyond its place after the migration. CF7's attachment outcomes (the list's `[]` and the delete's 204 for an id that names no row, with the create's 500) are now captured in `apiAttachments.test.ts`. The plan's Path parameters are done for the attachment paths and `scopeOf` knows the labels' names; Batch 2's label registration is what exercises them against the document.
- **Batches 2–4 receive:** `contractCorpora.ts` takes a corpus in one place; `scopeOf.ts`'s table; the `OkBody`/alias pattern, with the rows left hand-written where the UI's value is narrower; and the fixture's item-type cleanup, which the label and notification fixtures don't need.
