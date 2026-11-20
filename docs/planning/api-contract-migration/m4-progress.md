# M4 Progress and Retained Evidence

**Status:** in progress; Batches 1–3 done · **Plan:** [m4-remaining-resources-and-consumers.md](m4-remaining-resources-and-consumers.md) · **Written:** 2026-11-20 by the Coder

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

## Batch 2 — Labels, notifications, templates and health

Baseline: `714f8485` (Batch 1, committed), with a clean tree. Tree id at the start: `28198417e796eed0d34fff141a9065390eaf48d9` (HEAD's tree); at the end: `d03b5c348095daeae5c75c1afa879fd4b4820a22` (taken before this line was filled in).

### Pre-replacement capture

**46 cases** (`apiLabels.test.ts`, `apiNotifications.test.ts` and `apiTemplates.test.ts`, cases in `labelCases.ts`, `notificationCases.ts` and `templateCases.ts`, each with its own snapshot) were written and their snapshots captured while the only changes under `server/` were the fixture additions below and the new test files; `git status` at that point listed no file under `server/src`. None carries a test-plan ID, so none claims catalog coverage. No route changed in this batch, since none of these routes parses a typed field, so the capture is also what the registered schemas are checked against. The CI-mode run of `tests/contracts` right after it showed every existing snapshot as it was.

| Operation | Cases | Statuses captured |
|---|---|---|
| `GET /api/labels` | 2 | 200 |
| `POST /api/labels` | 9 | 201 (3), 400 (4), 500 (2) |
| `DELETE /api/labels/{id}` | 3 | 204 |
| `GET /api/labels/item/{itemId}` | 3 | 200 |
| `POST /api/labels/item/{itemId}` | 14 | 201 (4), 400 (4), 404 (4), 500 (2) |
| `DELETE /api/labels/item/{itemId}/{labelId}` | 3 | 204 |
| `GET /api/notifications` | 2 | 200 |
| `PATCH /api/notifications/read-all` | 2 | 200 |
| `PATCH /api/notifications/{id}/read` | 3 | 200 (2), 404 (1) |
| `GET /api/workflow-templates` | 1 | 200 |
| `GET /api/workflow-templates/{id}` | 3 | 200 (2), 404 (1) |
| `GET /api/health` | 1 | 200 |

What they cover:

- **Labels:** the list empty and with labels; a create's success forms and refusals; a delete of a label no item has, of one an item has (its assignment goes with it) and of an id that names none (204 each). An item's labels with one, with none, and for an id that names no item (an empty list).
- **Assignment:** a label, one the item already has (201, nothing written) and an ignored field; each refusal in the order the route has them (presence of `labelId` before either lookup, the item before the label); and `labelId`'s forms with no shape check (a number, an array holding a label, an object). An unassign of a label the item has, one it lacks and ids that name nothing (204 each).
- **Notifications:** the list empty, and with three notifications made by moves at three times, so the order isn't a tie (the read one left out, newest first); a read of an unread one, of a read one (a success) and of an id that names none (404); a read-all with notifications (the read one included) and with none (a success that writes nothing).
- **Templates and health:** the list with both templates and their workphases in order, the detail of each template, an id that names none (404), and the health check.

### Accepted legacy findings

All preserved, none corrected, and each is in [the migration's open questions](open-questions.md):

- **OQ6:** an object `name` on a label create, an object `labelId` on an assignment, and a missing body on both.
- **OQ12:** a numeric label `name` is stored as text.
- **OQ16:** the label create and the assignment refuse an array body for a missing field.
- **OQ18:** a label create's name and color, and an assignment's `labelId`, are required by truthiness.
- **New: OQ22.** A label assignment doesn't shape-check `labelId`, where wiki row-references §1 asks for a 400: a number is a 404, an array holding a label's id is flattened and assigns it (201), an object is a 500. The plan named this one.
- **CF7 (already recorded):** an assignment with an item or a label that names no row is a 404, where an attachment's create is a 500. The label delete and unassign, like the attachment delete, answer 204 for ids that name nothing, and the lists answer `[]` for an item that names none.

### Changes

- **Fixture additions** (`compatibilityHarness.ts`, `compatibilityCases.ts`; no existing case, body or snapshot entry changed): two variants, `labels` (two labels, the first on the moving item) and `notifications` (three items moved into the notifying workphase at three times, the third read; the ids are `notification`, `olderNotification` and `readNotification`), and the names `label` and `secondLabel`. Every fixture also pins the two templates' creation times to the seed time: the migration seeds them with the real time at every reset, so a list of them differed on each run.
- **No route changed.** A label create and an assignment read their fields by truthiness and nothing else, notifications and templates parse nothing, and health reads nothing, so there is no check to move to a schema.
- **Pending list:** `pendingOperations.json` is empty (`{}`), so `routeDiscovery.test.ts` expects no key where it expected `M4`.

### Contract

- **Registered:** the 12 operations, with the statuses the captures reached: the lists (200, 500), the label create (201, 400, 500), the assignment (201 `Success`, 400, 404, 500), the deletes and the unassign (bodyless 204, 500), the notification reads (200 `Success`, 404 on one, 500), the templates (200, 404 on the detail, 500) and the health check (200 only: the handler reads nothing and answers one way). `pendingOperations.json` is empty, so all 54 operations are registered.
- **Schemas:** `Label`, `LabelCreate`, `LabelAssign`, `LabelList`; `Notification`, `NotificationList`; `WorkflowTemplate`, `WorkflowTemplatePhase`, `WorkflowTemplateList`; `Health`; and `Success`, the answer of a write that returns only that it happened (`{success: true}`), beside `Reordered`, which has the same shape and its own name. Both read-by-truthiness request schemas leave every field `z.unknown()`.
- **Path parameters:** `labelIdPathParameter`, with `itemIdPathParameter`, for `/api/labels/item/{itemId}/{labelId}`. `scopeOf` already named them (Batch 1), and `routeDiscovery.test.ts` checks the names against the mounted routes.
- **Response association, both ways:** the conformance loop runs all **754** cases (708 + 46) through the real routes against their status's schema; `operationInventory.test.ts` names nine more 500 backstops (the lists, the deletes and the notification reads, which only read or delete) and nothing else.
- **Request agreement:** every label body in the corpus gets the same verdict from the Zod schema and the emitted document.
- **Registration tripwire:** `scope.size` is 54, which is every route discovery finds.
- **Known disagreement:** the document describes each request as an object, so it rejects the array body that no route here accepts as a success (a label create and an assignment refuse it).

### Bruno and client

- **Bruno:** the two workflow template requests (`bruno/workflow-templates/`) are rows in `brunoRequests.test.ts`, run as written with the fixture's quick template for `{{templateId}}`. The table now holds 26 rows, the whole authored collection; Batch 4 confirms that inventory.
- **Client:** `fetchLabels`, `createLabel`, `fetchItemLabels`, `fetchNotifications` and `fetchWorkflowTemplates` take their responses through `OkBody`. A label and a notification are the wire rows exactly (`Equal` checks), and a template row is a valid client template (the wire's carries a creation time the UI leaves out). `CreateLabelInput` and `AssignLabelInput` are in `transportTypes.ts`, checked assignable to their schemas. No component or `types.ts` declaration changed.
- **Not removed:** the client's `Label`, `Notification` and `WorkflowTemplate` interfaces stay in `types.ts`, checked against the wire, as `Project` is: they are the UI's models, and `types.ts` still has consumers outside the migrated API modules.

### Evidence

- **Full gate:** `npm run check` passed (exit 0). `tests/contracts` in CI mode: **23 files, 855 tests** (804 after Batch 1; the capture added 49, its 46 cases and the three files' name checks, and the two Bruno rows 2), nothing written or obsolete. `npm run typecheck` passes, and `contracts:check` reports both artifacts current.
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree (after the notification description was the last change): **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0; the run before that one, on the tree without the description, gave the same. No Playwright spec, helper or configuration changed.
- **`/code-review` at medium:** ten findings, none a defect in what ships. By design or already recorded: the assignment's unchecked `labelId` and the label create's open fields (OQ22, OQ6, OQ12), the 204 for ids that name nothing and the 404 pattern (CF7's, preserved), the lack of a 400 or 500 on health (its handler can't fail), the unscoped read-all and the assignment's race (unchanged legacy routes), the nine allowlisted statuses (500 backstops, with each route's other statuses answered by a case), the pending list's emptiness (`assertRouteCoverage` names a missing route), and the one-directional template check (the UI's template omits a field). One was taken: the notification list's description now says it answers the unread ones, newest first.

### Handoffs

- **Reconciler (over this batch):** no existing snapshot entry changed; the existing corpora pass in CI mode after the fixture additions. The three new snapshots carry no case IDs and claim no coverage. No ID-bearing line of an existing test was touched, and no product route test, client test or Playwright spec changed. No ID-only correction is owed.
- **Architect:** OQ22 is the plan's `labelId` finding. The pending list is empty, so Batch 3's `routeDiscovery` expectation no longer names `M4`. CF7's 204 and `[]` outcomes for ids that name nothing are captured for attachments and labels (an extension of what CF7 lists, which names the missing-reference 404s and 500).
- **Batches 3–4 receive:** all 54 operations registered and all 26 Bruno requests as rows; `contractCorpora.ts` with every corpus; and the fixture's `labels`, `notifications` and attachment variants, if the MCP adapters need rows to read.

## Batch 3 — Existing MCP schema and transport agreement

Baseline: `b8cfe62f` (Batch 2, committed), with a clean tree. Tree id at the start: `8e83f7dd96736278087651a318c3dbd29dec4fd5` (HEAD's tree); at the end: `9b380ede6b068db3d51cc2ba0fcc9a8ffd5101da` (taken before this line was filled in).

### The advertised tools

Eight, as the plan and M1's inventory say: `list_projects`, `list_workflows`, `get_workflow`, `get_item`, `create_item`, `update_item`, `move_item` and `add_item_comment`. No tool was added, removed or renamed, and none gained an input.

### The stdio harness and its seam

**The seam is a preload, not a change to `mcp.ts`.** `mcpStdio.test.ts` spawns the real `src/mcp.ts` as a child process (`node --import tsx --import mcpStdioPreload.mjs src/mcp.ts`) and talks to it with the SDK's own client over its pipes. `mcpStdioPreload.mjs` wraps the child's `fetch`: a request for the production address, `http://localhost:3001/api`, goes to the test backend's port, and any other request is refused with an error naming the address (a `Request` object is refused too, since it carries a method and body the rewrite would drop). So `mcp.ts`'s default address is untouched, and if it changes the stdio tests fail naming it. No environment variable or production code was added for the test.

**Isolation.** The backend is this test process's own Express application, listening on a port of its own, over the Vitest database (`data/vitest-test.db`) that every server test already uses; each scenario builds the compatibility fixture, which the setup resets before it. The child opens no database and gets only the SDK's default environment plus the backend's port, and the preload refuses every address but the production one, so the development server and its database can't be reached. The seam's guard is shown, not assumed: a second test spawns a process with the preload and checks that `localhost:3001/api-other`, `localhost:3002` and an outside host are refused before any request, and that the production address is sent on (to port 1, where nothing listens).

### Pre-replacement capture

**35 snapshots** (`mcpStdio.test.ts`, its own snapshot): the advertised list as the SDK client receives it (names in order, descriptions, input schemas), and 34 calls, each with its arguments, its result and, for a move and a comment, the item read back through `get_item`. They were captured against the unchanged `mcp.ts` (its adapters still inline), while the only changes under `server/` were the new test files; `git status` at that point listed no file under `server/src`. They passed unchanged after the adapters moved, in CI mode, so the advertisements and every result are as they were.

What they cover, per the plan's bounded list:

- **Listing:** all eight tools, exact.
- **Success:** each tool's success once or more (a project filter, an empty filter and an escaped filter on `list_workflows`; a type looked up by name in another case and by ID on `create_item`; a detached child; each field of `update_item`, a null parent, and no fields at all; a move and a comment, each read back).
- **Error delivery:** an id that names nothing on each tool that takes one (`Error: Item not found`, `Error: Workflow not found`), a workphase that names none, a missing title and a missing comment body (the REST 400's message), an unknown type (naming the available ones), and a tool that isn't advertised (`Error: Unknown tool: …`), each as an error result.
- **Raw arguments:** a `get_item` with no arguments (the TypeError's message, delivered), an id with a slash (escaped, not a path), a number as an id, `workflow_id: "."` (OQ7: lists every workflow), and a `null` workphase on `move_item` (forwarded; files the item in Unsorted).

### Changes

- **The adapters moved out of `mcp.ts`** into `server/src/lib/mcpTools.ts`, which replaces `lib/mcpItemTools.ts` (the module held two of the eight; it would have been the wrong name for all of them). `mcp.ts` is the transport and the API address, and its two handlers each make one call: `advertisedTools()` and `deliverMcpCall(name, args, api)`. `callMcpTool` is the throwing core, as `callMcpItemTool` was; `deliverMcpCall` is it inside the one `try/catch` that was in `mcp.ts`. The module opens no transport and imports no database, so a test can load it.
- **Each tool is one entry:** its name, its description (word for word), an advertised input built from the API's value kinds (`idSchema` for every id, `z.string()` and `z.boolean()` for the rest, the descriptions as they were) and its adapter. An input still advertises no unknown-property policy, and an empty required list is still advertised (`required: []`), as the hand-written schemas had it.
- **The shared result shape** is `textResult` and `errorResult`, one place for what `mcp.ts` and `mcpItemTools.ts` each wrote.
- **The type lookup is an explicit adapter** (`resolveItemType`): by name in any case or by ID, among the item types, with the same error. It isn't a casing or mapping convention. The five inline adapters (`create_item`, `update_item`, `add_item_comment`, `list_workflows`, `get_workflow`) are as they were, statement for statement, so the same call reads the same argument first and throws the same TypeError.
- **No runtime validation was added.** An advertised kind doesn't refuse anything: the adapters read raw arguments, as before (CF5).
- **The MCP checks left `apiContracts.test.ts`** (M1 audit #16) for `mcpTools.test.ts`. Their before/after account: the advertised `get_item`/`move_item` schemas are asserted as before, with `mcpInputSchema(tool)` for the old helper; the run of `get_item` and `move_item` against the integrated routes is now a run of all eight, with every answer checked against the contract; and the raw-forwarding and TypeError checks are as before, with more edges. Nothing was weakened.

### Agreement with the REST contract

`mcpTools.test.ts` (25 tests) compares the tools to the REST requests they map to, three ways:

- **Where each argument lands.** A table gives each tool's REST operation and, for each argument, its path parameter, query field or body field (the type lookup is its own kind). Each tool is called with a distinct value per argument and the request it makes must carry that value where the table says, with an id escaped into its path segment. The paths are the contract's own templates. An argument left out isn't sent, and a null is.
- **The REST field exists and accepts the kind advertised.** Every mapped field must be in the contract's request schema or operation, and accept a value of the kind its argument advertises. A field the route reads by truthiness (`z.unknown()`) claims no kind, so it is skipped for kind and nullability.
- **Differences are named, with their reasons**, and the test fails when either side moves from them: **requiredness** (`move_item.workphase_id` is required by the tool and optional in the request, which can name an anchor or a parent instead); **nullability** (the REST request takes null for `create_item`'s project, workphase, parent and type, `update_item`'s parent and `move_item`'s workphase, which the tools advertise as strings; OQ23); and **exposure** (the REST fields no tool exposes: an item's agent and assignee type on create and edit, and a move's anchor, side, parent, attach flag, position and scope).

Drift is shown to fail usefully. Positive controls change the REST side and check what the comparison says: a field's kind narrowed to a number (`update_item.is_attached: ItemUpdate.isAttached refuses a boolean`), a mapped field dropped (`move_item.workphase_id: ItemMoveFields has no field workphaseId`), a field made required or nullable, a new REST field (listed as exposure), and a path parameter renamed. The bodies the four writes send also meet their REST request schemas.

### Accepted legacy findings

Preserved, and in [the migration's open questions](open-questions.md):

- **OQ7:** `get_workflow {workflow_id: "."}` lists every workflow, now in a stdio snapshot.
- **New: OQ23.** The advertisements don't allow the nulls the tools forward (a null parent, a null workphase), so a client that validates against them can't reach those outcomes. A `create_item` with an empty `type` skips the lookup by truthiness. Preserved exactly; decided with CF5.

### Evidence

- **Full gate:** `npm run check` passed (exit 0). `tests/contracts` in CI mode: **25 files, 914 tests** (855 after Batch 2; +37 in `mcpStdio.test.ts`, +25 in `mcpTools.test.ts`, and the three MCP tests that left `apiContracts.test.ts`), nothing written or obsolete. `npm run typecheck` passes, and the generated files are unchanged (nothing in the contract changed).
- **Unchanged Playwright:** `npm run test:e2e` on the final source tree: **524 passed, 23 skipped, 0 failed, 0 flaky** (`tests/output/results.json` stats), exit 0. No Playwright spec, helper or configuration changed. The two files changed after that run (a `Request` guard in the preload and one more assertion) are tests, which Playwright doesn't load; the contract suites ran on them after.
- **`/code-review` at medium:** seven findings, none a defect in what ships. Two were taken: the preload now refuses a `Request`, and the empty-`type` edge is asserted. The two advertisement findings (the missing nulls) are OQ23. The rest are by design or misread: the REST answers *are* checked against the contract (every call in the integrated test goes through `assertResponse`), the snapshots are of fixture rows, as every corpus's are, and the `void` omits are the old helper's.

### Handoffs

- **Reconciler (over this batch):** no existing snapshot entry changed, and no product route test, client test or Playwright spec changed. The MCP tests carry no case IDs. No ID-only correction is owed.
- **Architect:** the plan's code map and Inbound deferrals name `lib/mcpItemTools.ts` and `mcpItemTools.test.ts`; the module is `lib/mcpTools.ts` now and its test `mcpTools.test.ts`, for the reason above. The post-migration decisions story (CF5's evidence line) and root `AGENTS.md`'s MCP line name the old module or `mcp.ts` alone, and are the owners' to touch. OQ23 is new. **The carried Watch List item (the compatibility harness's split) is not taken in this batch:** it adds no fixture, and Batch 4 is the place to decide it, since the harness now holds seventeen variants and 373 lines.
- **Batch 4 receives:** all 26 Bruno requests as rows (the inventory to confirm); the stdio seam, if a Bruno or MCP drift fault wants a real process; and the table of MCP-to-REST differences, for the handoff to M5.
