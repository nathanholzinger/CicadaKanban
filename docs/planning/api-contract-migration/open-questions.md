# API Contract Migration — Open Questions

**Type:** living list · **Started:** 2026-11-07 by the Auditor, at Nathan's direction, from the [M1 story audit](../../archive/code-quality-audit-m1-foundation.md) and the [M1 Reconciler run](../../archive/m1-reconciler-report.md); extended 2026-11-08 by the Architect · **Holds:** current behavior, found while building the migration, whose fix would change an app behavior or an existing test's expectation · **Status:** complete at M5's close (OQ1–OQ24), and triaged on 2026-11-20. The [post-migration decisions story](api-contract-compatibility-follow-ups.md)'s Triage gives each entry's outcome: taken there, deferred to a plan that carries its evidence, or closed. This file stays the evidence until that story closes · **Answered in:** [the post-migration decisions story](api-contract-compatibility-follow-ups.md)'s triage, after M5

## Purpose and boundary

The Zod migration changes as little as possible in tests and API behavior. The existing suite is what proves the migration caused no regressions, so a behavior fix made along the way would blur that proof. Nathan's direction: record these, don't tackle them now, and work through the list after the migration finishes.

Each entry is current behavior that looks like a bug or an enhancement. The wiki says nothing about any of them, so each needs a PO ruling before a fix lands. Until then:

- **Preserve the current outcome.** The migration neither fixes nor loosens them.
- **Capture it where a receiving batch characterizes the route** (M2 for items), so the frozen outcome is visible and a later fix is a deliberate, reviewed change to a test.
- **A fix is its own story** through the normal PO / Test Planner / Coder / audit workflow, with its own expectations updated on purpose.

These sit beside CF1–CF7 in [the post-migration decisions story](api-contract-compatibility-follow-ups.md), whose triage closes, takes on or defers every entry here. They're numbered OQ so they don't collide with those, and an entry of the same class as a CF is decided with that CF. Most entries are behavior questions for the PO; a few, such as OQ10 and OQ11, are test-suite changes the migration doesn't need.

## Adding an entry

An M story that finds such behavior, in its build, its audit or its Reconciler run, adds it here with the next OQ number. Give it the fields the entries below use: what's observed, where, the source, the decision needed and whose it is, and the migration boundary. The M story's plan names the entry, and its characterization captures the current outcome where it covers that route. Don't fix it in the M story.

## OQ1 — `POST /items` reads `isAttached` by truthiness

- **Observed:** a create with a parent stores `Boolean(isAttached)` when the field is present, so any truthy value attaches the child. `"false"` stores an attached child (`is_attached = 1`) and `"true"` attaches by the same accident. `null` with a parent stores a detached child. Without a parent, any truthy value is refused as "attached with no parent".
- **Where:** `server/src/lib/itemHierarchy.ts:232-233` (`resolveCreate`: `!parent && req.isAttached`, then `Boolean(req.isAttached)`); reached from `server/src/routes/items.ts` (POST `/`).
- **Reachability:** nothing in the repo sends a string. The client types the field as `boolean` (`client/src/api/items.ts`). MCP advertises `is_attached` as `type: 'boolean'` (`server/src/mcp.ts`), but its dispatcher forwards raw arguments without validating them (CF5), so an agent that ignores the advertised type reaches this. A raw REST caller can too.
- **The inconsistency:** `PUT /items/:id` and `PATCH /items/:id/move` refuse any non-boolean with 400 "isAttached must be a boolean" (`server/src/schemas/items.ts`). The code says a create and a move can't disagree (`itemHierarchy.ts`, above `resolveCreate`; wiki item-attachment §14), yet they disagree here.
- **Nathan's expectation:** `"false"` should be detached and `"true"` should be attached.
- **Decision needed (PO):** two ways to get there, with a trade-off:
  - **Coerce the strings** on create, as Nathan expects. Unlike refusing, this accepts `"true"`/`"false"` on POST while PUT and PATCH refuse them, unless coercion is extended there too. Existing tests pin the PATCH refusal (`server/tests/routes/items.hierarchy.test.ts:168` sends `isAttached: 'yes'` and expects a refusal), so extending it to PATCH would change a test on purpose.
  - **Refuse any non-boolean** on create with the same 400 as PUT and PATCH, so all three entry points agree and an agent that sends `"false"` gets an error it can act on, not a silently wrong item. The Auditor leans this way; it is a smaller change, but it isn't what Nathan described.
  - Either way, decide `null` with a parent (today: detached; PATCH refuses it) and `0`/`1`, `"yes"`.
- **Migration boundary:** preserve today's outcome. M2 Batch 1's characterization of `POST /items` records `"false"` → attached and `null` → detached as current behavior (`apiItemWrites.test.ts`, the cases named `OQ1:`), so a fix is a deliberate change to those snapshots. Before it, no test pinned either value. The workphase routes read their two flags, `triggersNotification` and `isTerminal`, the same way: on `POST /workphases` and `PUT /workphases/:id` any truthy value, `"false"` included, turns one on, and on an edit `null` turns it off, since only `undefined` leaves it alone (`apiWorkphases.test.ts`, the cases named `OQ1:`; the edit's `isTerminal` also decides whether the status changed, by the same truthiness). So does a board's `showAttachedChildren` on `PUT /boards/:id`: any value but `undefined` is read by truthiness, so `null` turns it off (`apiBoards.test.ts`, the `OQ1:` case). A column's display mode is read by equality, not truthiness: `expanded` selects expanded and anything else is merged on a create, and an edit keeps the mode for anything but `expanded` or `merged`.

## OQ2 — A rename and a move in one `PUT` write the old title into the notification

- **Observed:** the notification text is `"<title>" moved to "<workphase>"`, stored as a string and shown as stored (`client/src/components/NotificationsBell.tsx`). When one `PUT /items/:id` both changes the title and changes attachment or parent so that the item lands in a workphase that triggers a notification, the stored text uses the title from before the rename. The item is then called by a name it no longer has, and the text stays that way. The text doesn't say the old name is the new one; it names a title the board no longer shows.
- **Where:** the route writes the new title inside its transaction, then calls `applyHierarchyRequest(tx, item, …)` with the `item` row read before that write (`server/src/routes/items.ts`, the PUT handler); the notification message is built from `item.title` at `server/src/lib/itemHierarchy.ts:466`.
- **Example:** MCP `update_item {title: "New", is_attached: true}` on a detached child whose parent sits in a workphase with `triggersNotification` stores `"Old" moved to "Review"`.
- **Reach:** narrow. The UI's attach and detach gestures use `PATCH /items/:id/move`, which carries no title, so in practice only a caller sending both fields to PUT gets here (an agent, through MCP). The other `item.title` uses in `itemHierarchy.ts` are in error messages built before the update, so they are correct.
- **Decision needed (PO):** the wiki is silent on notification text. The fix is small (pass the title being written into `applyHierarchyRequest`, or re-read the row inside the transaction), but whether the text should show the new title, both, or something else is a ruling.
- **Migration boundary:** preserve. No existing test is known to pin a rename-and-move together. The snapshot does pin the text for a move without a rename (`server/tests/contracts/__snapshots__/apiCompatibility.test.ts.snap`, the `"Moving" moved to "Active"` entries). M2's characterization of `PUT /items/:id` should record this combined case.

## OQ3 — A move to no workphase is logged as `to "unknown"`

- **Observed:** moving an item to no workphase (`PATCH /items/:id/move {workphaseId: null}`, filing it into Unsorted) records the activity entry `Moved from "Todo" to "unknown"`. The "from" side already writes `"none"` for no workphase. The code can't tell a deliberate move to nothing from a workphase id whose row doesn't resolve, and writes `"unknown"` for both.
- **Where:** `server/src/lib/itemHierarchy.ts:456` (`newWorkphase?.name || 'unknown'`); the matching "from" side is `oldWorkphase?.name || 'none'` on the same line.
- **Nathan's expectation:** `"unknown"` may be acceptable, but a deliberate move to no workphase should read as `"none"` or `"no workphase"` or similar.
- **Decision needed (PO):** the wording. The Auditor suggests `none` for a deliberate `null` to match the "from" side, keeping `unknown` only for an id with no row; `no workphase` or `Unsorted` are the alternatives.
- **Migration boundary:** preserve. This one is pinned: the ATT-9.11 snapshot freezes the string (`apiCompatibility.test.ts.snap`, the `"Moved from "Todo" to "unknown""` entry), so the fix story updates that snapshot entry on purpose and nothing in the migration touches it.

## OQ4 — A move naming its neighbor as `null`: items refuse it, projects ignore it

- **Observed:** an item move with `{anchorId: null, side: 'after'}` gets 400 "anchorId does not reference an existing item". A project move with `{prevId: null, nextId: null}` reads both as "no neighbor" and appends.
- **Pinned by:** the corpus examples "item null anchor is not omission" and "TREE-6.2: project both null neighbors append"; `server/tests/routes/projects.test.ts:409` and `:466`, under TREE-6.2's and TREE-6.7's IDs, though neither case's text names `null`.
- **Source:** Reconciler run, Candidate New Cases item 1.
- **The inconsistency:** item and project tree operations are meant to behave alike. Wiki row-references §2 leaves what `null` means to the field's page, and neither positioning §2 nor project-tree §6 says, for a neighbor.
- **Decision needed (PO):** one meaning for both trees. Decide with CF1, which covers an unused `nextId`. Either way, a test changes on purpose.
- **Migration boundary:** preserve both.

## OQ5 — `workphaseId: null` on a write that leaves an item Attached

- **Observed:** when the parent is in a workphase, the write is refused with ATT-9.1's message.
- **Pinned by:** the corpus example "ATT-9.1: item attached child rejects explicit null workphase".
- **Source:** Reconciler run, Candidate New Cases item 2 and Test Quality Concerns item 6.
- **The gap:** wiki item-attachment §2a says such a write "may name the parent's workphase, or none". It doesn't say whether an explicit `null` is "none" or "any other", nor what applies when the parent itself has no workphase, so `null` *is* the parent's.
- **Decision needed (PO), then Test Planner:** if `null` counts as "any other", ATT-9.1 gains a clause and the corpus title's claim stands. Otherwise the behavior changes and the claim is retitled. The corpus title stays as it is until the ruling.
- **Migration boundary:** preserve.

## OQ6 — Non-string input values reach a 500

- **Observed:** a non-string comment `content`, and an object `title` passed through to better-sqlite3, end at the global handler's 500 instead of a 400. An object `parentId` or `workphaseId` on `POST /items` did too, until `main`'s merge brought a 400 for it (`<field> must be a string or null`, wiki row-references §1).
- **Where:** `server/src/routes/items.ts:100, 295, 367-373`. A project's `description` does the same on `POST /projects` and `PUT /projects/:id` (an object, or an array of more than one value), and so does a missing body (`server/src/routes/projects.ts`). A workflow's `name` and `description` do the same on `POST /workflows` and `PUT /workflows/:id`: an object, a `true`, or an array of more than one value, and an edit's `false` description (`server/src/routes/workflows.ts`).
- **Source:** audit #31.
- **Decision needed:** the same class as CF2 (malformed input reaching 500), so decide with CF2.
- **Migration boundary:** preserve. M2 Batch 1 captured the create, edit and comment routes with these outcomes (`apiItemWrites.test.ts`, the cases named `OQ6:`), and Batch 3 the project create and edit (`apiProjects.test.ts`, the same names). M3 Batch 1 captured the workflow create and edit (`apiWorkflows.test.ts`, the same names), and Batch 2 the workphase create and edit (`apiWorkphases.test.ts`: an object `name`, and a missing body). Batch 3 captured the board and column creates and edits the same way (`apiBoards.test.ts`, `apiColumns.test.ts`: an object `name`, and a missing body). M4 Batch 1 captured the agent, attachment and item type writes the same way (`apiAgents.test.ts`, `apiAttachments.test.ts`, `apiItemTypes.test.ts`, the `OQ6:` cases): an object `name` on an agent create, a `surface` of `false` on an agent edit, an object `label` on an attachment create, a numeric `name` on an item type create (a number has no `trim`) and an object `color` on an item type create and edit, and a missing body on each write. M4 Batch 2 added a label create's object `name`, a label assignment's object `labelId` and a missing body on both (`apiLabels.test.ts`, the `OQ6:` cases).

## OQ7 — MCP `urlPart` lets `.` and `..` through

- **Observed:** `get_workflow {workflow_id: "."}` sends `GET /api/workflows/` and returns every workflow. No harmful write was found.
- **Where:** `server/src/lib/urlPart.ts:9-11`.
- **Source:** audit #32.
- **Decision needed:** whether MCP tools refuse such ids is a change to tool behavior, so decide with CF5.
- **Migration boundary:** preserve.

## OQ8 — A reindex bumps `updatedAt` on rows whose position doesn't change

- **Observed:** every row in a reindexed scope gets a new `updatedAt`, including rows the reindex left at the same number.
- **Where:** `server/src/lib/positionResolver.ts:300-305`.
- **Pinned by:** the TC-5.2 and TREE-4.5 corpus snapshots.
- **Source:** audit #35.
- **Decision needed (PO):** whether `updatedAt` means "row content changed" or "row was written". The wiki is silent.
- **Migration boundary:** preserve.

## OQ9 — Item-detail activity with equal timestamps has no stable order

- **Observed:** the activity list sorts by `created_at` alone, so entries with the same timestamp come back in SQLite's incidental order.
- **Where:** `server/src/routes/items.ts:83-88`.
- **Pinned by:** the TC-2.13 corpus snapshot pins whichever order SQLite gives today. If that order shifts, the snapshot fails for a reason unrelated to the migration.
- **Source:** audit #35.
- **Decision needed (PO):** the tiebreak, for example insertion order. Adding one may reorder today's output.
- **Migration boundary:** preserve. If the snapshot flakes during the migration, treat it as evidence for this entry, not a regression.

## OQ10 — The corpus's `foreign-item` variant also creates an impossible attached child

- **Observed:** `setItemWorkphase` moves only the parent, so the attached child is left in a workphase other than its parent's. `server/tests/fixtures.ts:195-197` lists that as a state no write produces.
- **Where:** `server/tests/contracts/compatibilityHarness.ts:149`; snapshot lines 1018-1036.
- **Source:** audit #20.
- **Why deferred:** a test-only defect. Fixing the fixture changes a snapshot the migration relies on. If M2 changes how such a child is read, the corpus will report a diff for a state no user can reach. Read that diff as this entry, not a regression.
- **Owner:** Architect/Coder, with the Reconciler, after the migration. No PO ruling is needed.

## OQ11 — ATT-7.1's edit path is asserted only through log text

- **Observed:** the only test carrying ATT-7.1 detaches by move. On a PUT detach, the kept `parentId` is asserted only indirectly, through ATT-8.1's log-content tests.
- **Proposed fix:** add `parentId: a.id` to the `toMatchObject` at `server/tests/routes/items.workphase.test.ts:169`, then stamp ATT-7.1 on that test (WP:160).
- **Source:** Reconciler run, Proposed Stamps item 1 and Test Quality Concerns item 5.
- **Why deferred:** it adds an assertion to an existing product test that the migration doesn't need, and the file is shared with `main`. ATT-7.1 stays `Automated` either way.
- **Owner:** Reconciler and Test Planner, after the main merge (M5's post-merge list names it).

## OQ12 — A non-string `title` that SQLite can bind is stored changed

- **Observed:** `POST /items` and `PUT /items/:id` pass `title` to the insert or update after checking only that it is truthy. A number is stored as text with a decimal point (`7` becomes `"7.0"`, since better-sqlite3 binds a JS number as REAL and the TEXT column converts it), and an array of one string is stored as that string (`["a"]` becomes `"a"`). Both answer 2xx. An object, or an array of more than one value, still reaches the binding and ends as OQ6's 500.
- **Where:** `server/src/routes/items.ts:221` (create) and `:292` (edit). A project's `description` is stored the same way on create and edit (`7` becomes `"7.0"`, `["a"]` becomes `"a"`), in `server/src/routes/projects.ts`; its `name` is not, since that is checked for a string. A workflow's `name` and `description` are both stored this way, on create and edit (`server/src/routes/workflows.ts`), and so is a workphase's `name` (`server/src/routes/workphases.ts`), a board's (`server/src/routes/boards.ts`) and a column's (`server/src/routes/columns.ts`), on create and edit. An agent's `name` is stored so, on create and edit, and so is an edit's `surface` of `0` (`"0.0"`), an attachment's `label` on create and an item type's `color` on create and edit (`server/src/routes/agents.ts`, `attachments.ts`, `itemTypes.ts`). A label's `name` is stored so on create (`server/src/routes/labels.ts`).
- **Source:** M2 Batch 1's characterization of the create and edit routes (`apiItemWrites.test.ts`: "numeric title is stored as text", "one-element array title is stored as its element").
- **Decision needed (PO):** the same class as OQ6 and CF2 (a field of the wrong type should be refused with a 400, not stored changed), so decide with them. The array case is the same flattening wiki row-references §1 describes for a reference.
- **Migration boundary:** preserve both outcomes. The captures freeze them.

## OQ13 — "A item cannot be its own parent"

- **Observed:** a reparent of an item to itself is refused with "A item cannot be its own parent". The message builds its article in front of the label, so it reads wrong for "item" (a project's reads "A project").
- **Where:** `server/src/lib/itemTree.ts:51` (`A ${selfLabel} cannot be its own parent`).
- **Pinned by:** the "edit: parentId is the item itself" snapshot in `apiItemWrites.test.ts.snap`. No other test or wiki page quotes the text.
- **Decision needed (PO):** the wording, "An item" or a rewrite that needs no article. A text change, with the snapshot updated on purpose.
- **Migration boundary:** preserve the exact message.

## OQ14 — An agent assignment is logged as "Assigned to unassigned"

- **Observed:** `PUT /items/:id` with only `agentId` set logs `Assigned to unassigned`, because the text reads `assigneeType` alone and that is still null. The metadata carries the agent id. An `assigneeType` of `""` logs the same text.
- **M2 audit detail:** omission also disagrees with an existing assignment: an agent-only edit on an item whose stored `assigneeType` is `"agent"` preserves that type but logs `unassigned` and `assigneeType: null`; an assignee-type-only edit logs `agentId: null` while retaining the stored agent. Decide the metadata's meaning with the text; this is the same request-fields-versus-resulting-assignment issue, preserved during migration (`server/src/routes/items.ts:250–273`).
- **Where:** `server/src/routes/items.ts:310`.
- **Source:** M2 Batch 1's characterization ("edit: agent logs an assignment").
- **Decision needed (PO):** the wiki is silent on the text. Whether an agent assignment should name the agent, or the type that goes with it, is a ruling.
- **Migration boundary:** preserve.

## OQ15 — An empty `description` or `assigneeType` is stored as `""` by an edit and as null by a create

- **Observed:** `POST /items` stores `description || null` and `assigneeType || null`, so an empty string becomes null. `PUT /items/:id` stores whatever it was sent, so an empty string stays `""`, and the response and later reads show `""` where a create would show null. `description: null` and `assigneeType: null` are stored as null by both. A project's `description` splits the same way: `POST /projects` stores `""` as null, `PUT /projects/:id` keeps `""` (`server/src/routes/projects.ts`). So does a workflow's `description`: `POST /workflows` stores `""` as null, `PUT /workflows/:id` keeps `""` (`server/src/routes/workflows.ts`). So does a column's `name`: `POST /columns` stores `""` as null, and `PUT /columns/:id` keeps it (`server/src/routes/columns.ts`; `apiColumns.test.ts`, the `OQ15:` case).
- **Where:** `server/src/routes/items.ts:222, 225` (create) and `:293-294` (edit).
- **Source:** M2 Batch 1's characterization ("edit: description empty is kept as empty", "edit: assignee type empty is kept as empty").
- **Decision needed (PO):** whether an empty value means none on both routes. The Sheet's edit sends what the field holds, so this decides what it shows after clearing a field.
- **Migration boundary:** preserve.

## OQ16 — An array body is a successful empty edit

- **Observed:** `PUT /items/:id` with `[]` as its body answers 200 and only bumps `updatedAt`, the same as `{}`, because the handler reads its fields off whatever body it gets and an array has none. `POST /items` and the comment route refuse an array body for a missing title or content, and the item move refuses it for having no intent. The contract document describes each request as an object, so it rejects the array the edit route accepts.
- **Where:** `server/src/routes/items.ts`, the PUT handler's destructure of `req.body`. `PUT /projects/:id` does the same with `[]` (200, only `updatedAt` bumped), while `POST /projects` refuses it for a missing name. `PUT /workflows/:id` does too, and `POST /workflows` refuses it for a missing name. `PUT /workphases/:id` does as well (200, nothing changed, where `POST /workphases` and `PATCH /workphases/reorder` refuse it). `PUT /boards/:id` and `PUT /columns/:id` do too (200; `PUT /boards/:id` only touches `updatedAt`), and their creates and `PATCH /columns/reorder` refuse an array body. `PUT /agents/:id` and `PUT /item-types/:id` do too (200: the agent's only touches `updatedAt`, and the type is answered as it is), where `POST /agents`, `POST /attachments/item/:itemId` and `POST /item-types` refuse an array body for a missing name, type or label. So do `POST /labels` and a label assignment, for a missing name, color or `labelId`.
- **Source:** M2 Batch 2, registering `PUT /items/:id` (the Batch 1 capture "edit: array body only touches updatedAt").
- **Decision needed (PO):** the same class as CF2 (a malformed body), so decide with it. Whether a body that isn't an object is refused on every route, or an edit with nothing in it is a legal no-op, is a ruling.
- **Migration boundary:** preserve. M5's request-agreement accounting lists it as a form the document and the route disagree on.

## OQ17 — A project's or an item's padding is stored

- **Observed:** a project name of `"  Padded  "` passes the name check, which reads a name as blank only when it is nothing but whitespace, and is stored with its spaces, on create and edit. An item's `title` is stored the same way. A name that is all whitespace is refused, so the check trims to decide and doesn't trim what it keeps.
- **Where:** `server/src/routes/projects.ts` (create and edit); `server/src/routes/items.ts` (create and edit); `server/src/routes/workflows.ts` (a workflow's name, create and edit).
- **Pinned by:** the "a name is stored as it came, spaces included" cases in `apiProjects.test.ts` and `apiWorkflows.test.ts`.
- **Decision needed (PO):** wiki project-tree §8 defines what a name is and isn't, and is silent on padding. Whether a stored name or title is trimmed is a ruling, and it changes what an existing test expects.
- **Migration boundary:** preserve.

## OQ18 — A workflow's name is checked by truthiness: a create accepts spaces, an edit keeps an empty name

- **Observed:** `POST /workflows` refuses a name that is missing, empty or null ("name is required") and checks nothing else, so a name of only spaces is stored as it came, where a project's name must have something in it (wiki project-tree §8). `PUT /workflows/:id` stores `name ?? stored`: a null or missing name keeps the stored one, but an empty string is stored. An edit can leave a workflow with no name, which a create refuses.
- **Where:** `server/src/routes/workflows.ts`, the create's `!name` and the edit's `name ?? workflow.name`.
- **Pinned by:** the `OQ18:` cases in `apiWorkflows.test.ts`: a create whose name is only spaces, and an edit whose name is empty or only spaces.
- **Source:** M3 Batch 1's characterization. The plan expected the same of the workphase and board edits. Batch 2 found it in the workphase edit (`PUT /workphases/:id` stores `name ?? stored`, so an empty name is stored; its create refuses an empty one: `apiWorkphases.test.ts`, the `OQ18:` case); Batch 3 found it in the board's too: `PUT /boards/:id` stores `name ?? stored`, so an empty name is stored, where `POST /boards` refuses an empty one and checks nothing else (`apiBoards.test.ts`, the `OQ18:` case). A column's name isn't required, so the edit's `name !== undefined` has no create to disagree with beyond OQ15. M4 Batch 1 found it in the agent routes: `POST /agents` refuses a missing or empty name, project or surface by truthiness, and `PUT /agents/:id` stores `name ?? stored`, so an empty name, project or surface is stored, where a create refuses it (`apiAgents.test.ts`, the `OQ18:` cases). The edit skips its surface check for any falsy value, so `""` and `0` are stored too, and `false` reaches the database binding's 500. An attachment's type and label are required by truthiness as well (`apiAttachments.test.ts`, the `OQ18:` case); an item type's edit refuses what its create refuses. A label create's name and color and a label assignment's `labelId` are required by truthiness too (`apiLabels.test.ts`, the `OQ18:` cases).
- **Decision needed (PO):** what a workflow's name is (the wiki defines a project's, and is silent on a workflow's), and whether an edit refuses what a create refuses. Decide with OQ17, which is about padding.
- **Migration boundary:** preserve both outcomes.

## OQ19 — A workphase reorder takes any workphase, in any workflow, at any position

- **Observed:** `PATCH /workphases/reorder` writes each entry's position to the workphase it names. It checks that the list is an array, that each entry has a string id and a finite number, and that every id names a row, and nothing else: an id of another workflow is reordered along with the rest, a list may leave out some of a workflow's workphases, name one twice (the later position wins, in list order) or give two the same position, and an empty list answers 200 and writes nothing. A reorder isn't checked against a board's columns either, so one can leave a column broken (wiki boards-columns-unsorted, BCU-4.7, says so).
- **Where:** `server/src/lib/reorder.ts` (`validateReorder`, `applyReorderEntries`), shared with `PATCH /columns/reorder`, whose list is read through the same `schemas/common.ts::parseReorderOrders`.
- **Pinned by:** the `reorder:` cases in `apiWorkphases.test.ts`: a workphase of another workflow, a repeated id, an empty list, and a reorder that breaks a column.
- **Decision needed (PO):** whether a reorder must name one workflow's workphases, and all of them, with distinct positions. The wiki says what a column covers after a reorder and is silent on what a reorder may contain. `PATCH /columns/reorder` does the same, across boards: a column of another board is reordered along with the rest (`apiColumns.test.ts`, `reorder: a column of another board is reordered too`), and an empty list answers 200. Decide the two together.
- **Migration boundary:** preserve.

## OQ20 — A column edit doesn't shape-check its range ends, and a column create answers a missing board with 404

- **Observed:** `POST /columns` checks that `boardId`, `startWorkphaseId` and `endWorkphaseId` are present and are strings before any lookup (wiki row-references §1), then answers a board that names no row with **404** "Board not found". `PUT /columns/:id` checks neither: it passes `startWorkphaseId ?? stored` and `endWorkphaseId ?? stored` straight to the range check, so a number, an object or an array holding an id is refused as "startWorkphaseId and endWorkphaseId must belong to this board's workflow" (400), not as a mistyped reference, and `null` keeps the stored end. A workphase or board create (`POST /workphases`, `POST /boards`) answers the same missing row with a 400 and a 404 respectively.
- **Where:** `server/src/routes/columns.ts` (the create's lookup and the edit's `??`) and `server/src/lib/columnRanges.ts::validateColumnRange`.
- **Pinned by:** the `create: boardId names no row, a 404` case and the edit's `a start that is a number…` and `…an array holding an id…` cases in `apiColumns.test.ts`.
- **Decision needed (PO):** whether an edit's references follow the one order the wiki gives a reference (present, a string, names a row) and what a missing row answers. The 404-or-400 half is CF7's. The outcome is a 400 either way, so only the message and the `null` case would change.
- **Migration boundary:** preserve.

## OQ21 — The test reset leaves the item types a test created

- **Observed:** `resetTestDb` clears every table a test writes except `item_types`, which migration `0001` seeds with Epic, Story and Task. So each type a test or a Playwright run creates stays, and `GET /api/item-types` lists one more for every fixture built since the database was made.
- **Where:** `server/src/db/resetTestDb.ts`, shared by Vitest's per-test setup and `/api/test/reset`.
- **Found by:** M4 Batch 1's item type list capture, which listed some 38,000 "Fixture type" rows and failed on its second run.
- **Why deferred:** a fix changes what the test reset does under Playwright. The contract fixture deletes the types that aren't seeded when it starts (`compatibilityHarness.ts`), so its captures begin from the three.
- **Owner:** Architect/Coder, after the migration. No PO ruling is needed.

## OQ22 — A label assignment doesn't shape-check its `labelId`

- **Observed:** `POST /labels/item/:itemId` checks that `labelId` is present (by truthiness) and looks the label up, without checking it is a string, where wiki row-references §1 asks for a 400 for a reference that isn't one. A number names no row and is answered 404 "Label not found". An array holding a label's id is flattened to that id by the lookup and assigns the label (201, one row written for the id inside). An object reaches the database binding and ends as OQ6's 500.
- **Where:** `server/src/routes/labels.ts`, the assignment's `labelId` and its `getByIdOrNotFound` calls.
- **Pinned by:** the `assign: a labelId that is a number…`, `…an array holding a label` and `OQ6: a labelId that is an object…` cases in `apiLabels.test.ts`.
- **Decision needed (PO):** whether the assignment follows the one order the wiki gives a reference (present, a string, names a row), with the 400 `domain/references.ts` words (`labelId must be a string`). It would turn the number's 404 and the object's 500 into 400s and stop the array assigning. The same class as CF2 and OQ6, so decide with them.
- **Migration boundary:** preserve all three outcomes. The item's own id is a path segment, always a string.

## OQ23 — The MCP advertisements don't allow the nulls the tools forward

- **Observed:** `update_item` advertises `parent_id` as a string, though its description says null makes the item top-level, and `move_item` advertises `workphase_id` as a required string, though a null files the item in Unsorted. `create_item`'s `project_id`, `workphase_id`, `parent_id` and `type` are strings too, where the REST request takes null for each. The dispatcher forwards every argument as it comes (CF5), so the nulls work for a caller that doesn't validate against the advertisement and are refused up front by one that does. A `create_item` with an empty `type` skips the lookup and sends no type, by truthiness.
- **Where:** `server/src/lib/mcpTools.ts` (the tools' inputs and `create_item`'s `type` check); the REST side is the nullable references in `schemas/items.ts`.
- **Pinned by:** the stdio scenarios in `mcpStdio.test.ts` (a null parent, a null workphase) and the named differences in `mcpTools.test.ts`, which fail when either side moves.
- **Decision needed (Nathan/Architect, PO if a tool's behavior changes):** whether the advertisements should say `null` for these fields. It changes what a validating client sends, not what the server accepts, so decide with CF5 (whether MCP should enforce its advertisements) and OQ7.
- **Migration boundary:** preserve the advertisements exactly (the stdio snapshot holds them).

## OQ24 — An item type's name can shadow another type's exact ID in MCP

- **Observed:** `create_item` resolves its `type` by scanning the item types once for either a case-insensitive name match or an exact ID match. If type A appears before type B and A's name is B's ID, a call naming B's exact ID resolves A instead. The item-type API can create or rename these rows; no duplicate name is needed.
- **Where:** `server/src/lib/mcpTools.ts:38–45` (`resolveItemType`), called by `create_item`. The same name-or-ID search existed inline in `mcp.ts` before M4's extraction.
- **Source:** M4's end-of-story correctness audit, traced against the prior implementation and reproduced by extracting and transpiling the actual resolver without opening a database: `[{id:A, name:B}, {id:B, name:'Task'}]` with input B returns A. This is a resolver probe, not an HTTP/stdio corpus capture or a catalog coverage claim.
- **Decision needed (Nathan/PO):** whether an exact ID takes precedence over a name, or whether an ambiguous value is refused. The wiki has no item-type lookup rule. Decide alongside CF5's MCP behavior questions; changing precedence changes an existing tool outcome.
- **Migration boundary:** preserve the current first-match result through M5. No implementation or new behavioral test variant is added by this audit.

## Handoff

- **PO:** rulings on OQ1 (coerce or refuse, and the `null`/other-value cases), OQ2 (what the notification should say), OQ3 (the wording), OQ4 (one `null`-neighbor meaning, with CF1), OQ5 (whether `null` is "none"), OQ6 (with CF2), OQ7 (with CF5), OQ8 (`updatedAt`'s meaning) OQ9 (the tiebreak), OQ12 (with OQ6 and CF2), OQ13 (the wording), OQ14 (the log text) and OQ15 (what an empty value means), OQ16 (an array body, with CF2), OQ17 (padding), OQ18 (what a workflow's name is) and OQ19 (what a reorder may contain) and OQ20 (a column edit's references) and OQ22 (a label assignment's `labelId`) and OQ23 (the MCP advertisements' nulls, with CF5), after the migration is accepted. None blocks M1–M5. OQ21 is a test-suite change and needs no ruling.
- **Test Planner:** a ruling adds or changes test-plan cases. The wiki and catalog are the owners' to edit, and are not edited here.
- **M2:** characterize `POST /items` and `PUT /items/:id`, and the comment route, with OQ1, OQ2 and OQ6's outcomes captured as current behavior, not corrected. Batch 1 did, and added OQ12–OQ15 from the same captures; Batch 2 added OQ16.
- **Receiving story:** a fix for any entry gets its own plan through the normal workflow, and carries the entry's ID.
- **Triage:** the post-migration decisions story's batch 1 closes each entry, takes it on inside the epic, or defers it to a named destination, alongside CF1–CF7.
- **M2–M5:** add what they find (Adding an entry).
- **M4 audit:** OQ24's type name/ID ambiguity goes to the post-migration triage with CF5; no M4 correction or immediate PO ruling is requested.

## Amendments

- **2026-11-19:** Renamed from `m1-catalog-open-questions.md` and made a living list that M2–M5 add to (Nathan). Answering or deferring its entries is folded into the post-migration decisions story's triage. Refreshed OQ1–OQ3's and OQ6's line numbers after the merge, and OQ6's observation: `POST /items` now refuses an object `parentId` or `workphaseId` with a 400.
- **2026-11-19:** M2 Batch 1 characterized the item create, edit, comment and delete routes and added OQ12–OQ15 from what it captured. It also froze OQ1, OQ2 and OQ6's outcomes in `apiItemWrites.test.ts`.
- **2026-11-19:** M2 Batch 2 registered the item create, edit, comment and delete operations and added OQ16, the array body that the edit accepts and the contract document rejects.
- **2026-11-19:** M2 Batch 3 captured the project collection, detail, depth-cap, create, edit and delete routes extended OQ6, OQ12, OQ15 and OQ16 to the project routes, where the same behavior shows, and added OQ17.
- **2026-11-19:** M3 Batch 1 characterized the workflow detail, create, edit and delete routes (`apiWorkflows.test.ts`). It extended OQ6, OQ12, OQ15, OQ16 and OQ17 to the workflow routes, where the same behavior shows, and added OQ18, a workflow's name checked by truthiness.
- **2026-11-19:** M3 Batch 2 characterized the workphase create, edit, reorder and delete routes (`apiWorkphases.test.ts`). It extended OQ1, OQ6, OQ12, OQ16 and OQ18 to the workphase routes, where the same behavior shows, and added OQ19, what a reorder may contain.
- **2026-11-20:** M3 Batch 3 characterized the board collection, detail, create, edit and delete routes and the column create, edit, reorder and delete routes (`apiBoards.test.ts`, `apiColumns.test.ts`). It extended OQ1, OQ6, OQ12, OQ15, OQ16, OQ18 and OQ19 to them, where the same behavior shows, and added OQ20, a column edit's unchecked references.
- **2026-11-20:** M4 Batch 1 characterized the agent, attachment and item type routes (`apiAgents.test.ts`, `apiAttachments.test.ts`, `apiItemTypes.test.ts`). It extended OQ6, OQ12, OQ16 and OQ18 to them, where the same behavior shows, and added OQ21, the test reset that leaves item types behind.
- **2026-11-20:** M4 Batch 2 characterized the label, item label assignment, notification and workflow template routes and the health check (`apiLabels.test.ts`, `apiNotifications.test.ts`, `apiTemplates.test.ts`). It extended OQ6, OQ12, OQ16 and OQ18 to the label routes, where the same behavior shows, and added OQ22, a label assignment's unchecked `labelId`.
- **2026-11-20:** M4 Batch 3 characterized the eight MCP tools over their stdio transport (`mcpStdio.test.ts`) and moved their adapters out of `mcp.ts` into `lib/mcpTools.ts`. It added OQ23, the advertisements' missing nulls, which the tools forward.
- **2026-11-20:** The post-migration decisions story's Batch 3 resolved OQ7 (`urlPart` refuses `.` and `..`), OQ23 (the six null-accepting inputs advertise null) and OQ24 (an exact id is matched before a name). Their "Migration boundary" lines described the migration and no longer describe the code; the story's Batch 3 notes hold what was built.
- **2026-11-21:** The post-migration decisions story's Batch 4 resolved OQ1, OQ6, OQ12, OQ16, OQ20 and OQ22 (a field of the wrong type is a 400 naming the field, a body that isn't an object is a 400, and a column edit's range ends and a label assignment's `labelId` are checked as references). Their "Migration boundary" lines described the migration and no longer describe the code; the story's Batch 4 notes hold what was built.
- **2026-11-22:** The story's Batch 5 resolved OQ9 (the activity's tiebreak is insertion order), OQ13 (the self-parent refusal reads "An item cannot be its own parent") and OQ21 (`resetTestDb` deletes the item types a test created). Their "Migration boundary", "Why deferred" and "Owner" lines described the migration and no longer describe the code; the story's Batch 5 notes hold what was built.
