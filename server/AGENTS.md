# Server — Working Notes

The rules for a change anywhere under `server/`, its tests included. Root `AGENTS.md` holds
the data model and the guardrails that span client and server; `src/db/AGENTS.md` holds how a
table or a relationship is designed. Module headers in `src/lib/` say what each shared module
owns: read the header before assuming a helper doesn't exist yet.

## Shape

- **Routes import from `lib/`, never from each other.** Shared domain logic lives in
  `src/lib/`; route files stay thin.
- **A route returns the updated record on success,** not just `{ success: true }`, except a
  delete (204), a batch reorder, a comment's create, a label's assignment to an item, and
  marking notifications read, which return `{ success: true }`. A workphase's delete answers 204, or
  200 with `{ shrunkColumns, deletedColumns }` when it changed columns.
- **A meaningful change to an item's state is logged** with `lib/activityLog.ts::logActivity`.
- **Batch reorders:** workphases' and columns' `PATCH /reorder` takes `[{ id, position }]`,
  validated by `reorder.ts::validateReorder` and applied by `reorder.ts::applyReorderEntries`.
  Items and projects have none: their moves name a placement instead, an anchor and a side or
  a side alone (root `AGENTS.md`, "Positioning").
- **A helper that sometimes joins a caller's transaction takes an optional last parameter,
  `tx?: Tx`.** Pass `tx` to fold the call into the caller's `db.transaction()`; omit it to run
  standalone, as `getOrNotFound.ts::getByIdOrNotFound`, `itemTree.ts`'s helpers and
  `defaultBoard.ts::createDefaultBoard` do.
- **The MCP tools (`lib/mcpTools.ts`) wrap the REST API.** A REST change a tool wraps lands
  with the tool's change; `tests/contracts/mcpTools.test.ts` fails when the two disagree.
- **A global Express error middleware, registered last in `src/index.ts`, is the backstop**
  for a failure no route handles (`.claude/guides/routes-and-errors.md`).
- **Contract import direction:** `src/domain/` is neutral: it imports neither Zod nor the
  database, and the shared tuples live there (`positioning.ts`, `columns.ts`, `itemStatus.ts`,
  `agents.ts`). `schemas/` imports only its own modules, `domain/` and Zod; `generationBoundary.test.ts` enforces
  both. Position arithmetic and the hierarchy primitive take neutral types rather than HTTP
  schemas. Generation and response validation tooling stay developer-only. Contract tests
  discover actual mounted routes and compare them with the registrations, so a new route is
  mounted in `src/index.ts` and lands with its contract: `routeDiscovery.test.ts` fails a mounted route with none, and a
  registration no route answers.
- **An item or project write's response carries its `reindexed` pairs** through
  `positionResolver.ts::withReindexDisclosure`, which `routes/items.ts::respondWithItem` and
  `routes/projects.ts::projectResponse` call. The client folds them in (root `AGENTS.md`).
- **Three deletes are hand-rolled,** where the database owns the rest (root `AGENTS.md`), and
  could become FK cascades too: the board+column cascade (`lib/boardCascade.ts`), the
  workflow-delete chain (`workflowCascade.ts::deleteWorkflowsById`) and a project's delete
  (`projectCascade.ts::deleteProjectById`).

## Checking a request

- **A request is checked in wiki api-standards §7's order, with the shared helpers:** the
  body as a whole, then the row the path names, then each body field as the route reads it:
  present, its type, its row (a reference's rules are wiki row-references §1 and §2).
  `lib/requestBody.ts::requireObjectBody` is the first handler of
  every operation in the contract that takes a body. A path id is
  `getOrNotFound.ts::getByIdOrNotFound`'s 404, never a hand-written select, null check and 404;
  a body reference is `existsById`'s, a 400. A
  field's type is its schema's (`schemas/common.ts`), read with `parseTypedField`,
  `parseReferenceField` or `parseField`, and every type message is `domain/fieldTypes.ts`'s.
  Never check a type or write its message inline, and never hand `lib/` a field off
  `req.body`: a wrong type is stored converted (`7` as `"7.0"`) or throws a 500. The checks
  in full: `.claude/guides/routes-and-errors.md`, "Refusing a request".
- **Every request schema of a write that takes a body is in
  `tests/contracts/requestEnforcement.test.ts`'s list,** since the contract document and the
  generated types gain a typed field whether or not the route reads it. The test sends `7`,
  and `null`, to every field whose schema refuses it, and expects a 400 that names the field.
  A field that takes both is skipped, so give one that shouldn't a probe of its own. The same
  test sends every operation that takes a body, which it finds in the contract, a body that
  isn't an object, an unreadable one and an oversize one, so a new such operation runs
  `requireObjectBody` first and registers the 400 and 413.

## Tests

- **A contract test or a shared test helper sends its requests through
  `tests/http.ts::connect`,** never a bare `request(app)`. `connect` reuses one listening
  server and its connections. A bare `request(app)` opens a new server and connection for
  every request, and the contract suites send enough to use up Windows' dynamic ports. A
  route test's own requests may use `request(app)`.
- **`connect EADDRINUSE 127.0.0.1:<high port>` across many tests is port exhaustion, not a
  regression.** Each closed connection holds its port for about two minutes. Look for a new
  contract test or helper using a bare `request(app)`; count the held ports with
  `(netstat -an | Select-String TIME_WAIT).Count`, wait, and rerun.
- **Every server Vitest run shares `data/vitest-test.db`,** so two runs at once fail each
  other.
- **Tests import the exported `app`.** `src/index.ts` binds its port only outside Vitest, so
  importing it never does.

## API routes

Base URL: `http://localhost:3001`

| Prefix | Owns |
|---|---|
| `GET /api/health` | Health check |
| `/api/projects` | Project CRUD + hierarchy move + depth cap |
| `/api/workflows` | Workflow CRUD + its workphases, and its item list (`GET /:id/items`) |
| `/api/workflow-templates` | Read-only system templates |
| `/api/workphases` | Workphase CRUD + reorder |
| `/api/boards` | Board CRUD (resolved columns, Unsorted, and the Backlog, Done and Attached item lists) |
| `/api/columns` | Column CRUD + reorder |
| `/api/items` | Item CRUD + move + comments |
| `/api/agents` | Agent CRUD |
| `/api/notifications` | List, mark read, mark all read |
| `/api/labels` | Labels (global): list, create, delete; an item's labels: list, assign, remove |
| `/api/attachments` | An item's attachments: list, create; delete |
| `/api/item-types` | Item type CRUD |
| `/api/test` | Reset + seed DB; pin an item's position, workphase, Tracking choice or created-at, or a project's position, created-at or parent — only when `ENABLE_TEST_ROUTES=true` |

## Domain guides

`.claude/guides/routes-and-errors.md`, `database.md` and `code-readability.md`. Read each whole;
your persona or agent says which of its labeled lines are yours.
