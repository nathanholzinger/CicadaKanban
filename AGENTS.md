# Kanban App — Project Context

## What This Is

A personal single-user Kanban board with Claude agent integration. Built for one human
user (Nathan) to track personal projects and optionally assign tasks to Claude agents
via deep links into Claude Desktop/Code projects. No auth system, runs on `localhost`.
All Claude usage stays within the native claude.ai interface — no Anthropic API billing
(deep links + local MCP server only).

**When a prompt gives you a role** ("You are the Coder"), read that role's file in
`.claude/personas/` before anything else: `coder.md`, `qa-engineer.md`, `test-planner.md`,
`product-owner.md`, `architect.md` or `auditor.md`. The role's rules are there, not here.

## Stack
- **Backend:** Node.js + Express + TypeScript (`server/`)
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 (`client/`)
- **Database:** SQLite via Drizzle ORM (`server/data/kanban.db`), foreign keys enabled
- **Drag and drop:** @dnd-kit/core + @dnd-kit/sortable
- **MCP:** Model Context Protocol server (`server/src/mcp.ts`, the stdio transport) —
  tools wrapping the REST API (`server/src/lib/mcpTools.ts`), used by external Claude
  agents

---

## Data Model

All tables defined in `server/src/db/schema.ts` (source of truth for columns/types).

### Core Hierarchy
```
projects (tree via parent_id self-ref, depth-capped)
  └── workflows   (one per project, or inherited from parent)
        ├── workphases  (data layer: flat ordered stages — position REAL NOT NULL)
        │     └── items (also a tree via parent_id; position REAL nullable; filed in a workphase only while Free, Active and tracked by Workflow)
        └── boards       (UI layer: named views of the workflow)
              └── columns  (each covers a contiguous range of workphases)
```

### Tables
| Table | Purpose |
|---|---|
| `projects` | Hierarchical folders, depth-capped for display (`PROJECT_DEPTH_CAP`, `server/src/lib/itemTree.ts`) |
| `workflows` | Kanban stage sets, one per project or inherited from an ancestor |
| `workflow_templates` / `workflow_template_phases` | System-seeded blueprints ("quick", "flow") — read-only in MVP |
| `workphases` | Workflow stages (data layer) |
| `boards` | Named UI views of a workflow |
| `columns` | A board's columns — each covers a contiguous range of workphases |
| `items` | Kanban cards — tree via `parent_id`, with a `status` (backlog, active or done) and a `tracking_mode` (quick or workflow), derive workflow via the project's effective workflow (no `workflow_id` on items directly) |
| `item_types` | Descriptive labels: Epic, Story, Task (seeded) |
| `agents` | Claude agent registrations (`claude_project_id`, `surface`, `repo_path`) |
| `labels` / `item_labels` | Flat global tags, many-to-many. Provisional: the tag system is due to be replaced, so fix bugs here but don't consolidate or refactor it |
| `chat_threads` / `chat_messages` | Agent conversation threads — **schema only, no API/UI yet** |
| `attachments` | External file links per item (a label, a type and an optional URL), added and deleted in the item's Sheet |
| `activity_log` | Audit trail on items |
| `notifications` | Created when an item moves to a `triggers_notification` workphase, polled by frontend every 15s |

### Architecture decisions
- **Items are generic:** `items.type` is a user-defined type (`item_types`), since the app
  serves more than software work. No rule says which types nest, the depth cap exists for
  display and never depends on type, and a feature such as attached or Quick Items is a
  flag on items, never a constraint on types.
- **Workphases are flat:** a workflow is an ordered list with no `parent_id`. Views of
  different granularity come from columns covering ranges, and hierarchy's benefits are
  team-scale. Don't add hierarchy to workphases.
- **No cross-workflow kanban:** workflows' stage sets don't combine, so a board and its
  columns are scoped to one workflow. A view across workflows is a list, not a board.
- **Status is an item's own field:** `items.status` (backlog, active or done) is outside the
  workflow, and a workphase holds an item only while it is Free and Active and tracked by
  Workflow. Full rules: `docs/wiki/item-status/README.md`. The terminal flag
  (`workphases.is_terminal`) stays in the database, and nothing reads or answers it: don't
  read or extend it. Its rulings are in
  <!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
  `docs/planning/epic-4-stories/epic-4-roadmap.md`.
- **Workflow inheritance:** a project with no workflow of its own inherits its nearest
  ancestor's, and one with its own overrides it for its subtree (computed at runtime,
  `client/src/App.tsx` and `server/src/lib/workflowItems.ts`). Full rule:
  wiki project-tree §10.
- **Boards belong to workflows in the code, but they're due to become project-owned,**
  paired with URL routing. Don't add new code that depends on a board's workflow
  ownership where a project would serve.
- **Positioning:** `workphases.position`/`columns.position` are simple append-at-end
  math (`nextPosition` in `server/src/lib/positionResolver.ts`). `items.position`/
  `projects.position` share a table-generic, server-resolved anchor+side system in the
  same file — a caller sends relative intent (insert before/after an anchor, by id, or
  a side alone for the start or end), never a final number: no item or project write
  takes one. Shared rules:
  `docs/wiki/positioning/README.md`; an item's own scopes and the board's placements:
  `docs/wiki/item-positioning/README.md`.
- **Attach/detach, hierarchy limits, boards/columns/Unsorted:** see the Conventions
  section below for the one-primitive guardrails; full rules live in
  `docs/wiki/item-attachment/README.md` and `docs/wiki/boards-columns-unsorted/README.md`.
  The depth cap's formula is wiki hierarchy-placement §6.

---

## Conventions & Guardrails

These are the "don't reinvent this" rules that aren't obvious from reading any one file,
and that span client and server. Each code area's own rules are in its `AGENTS.md`, which
loads the first time you open a file there: `server/` (routes, request checks, the
contract, server tests), `server/src/db/` (designing a table or a relationship),
`client/src/`, `client/src/components/workflow/` (the board's drag layer) and `tests/`
(E2E).

- **One position math layer.** Reordering and reparenting are the same operations for a
  project and for an item, so they share one implementation. Client `hierarchy.ts`, server
  `positionResolver.ts` / `itemTree.ts` are table-generic (items + projects), including the
  legal-parent and neighbor checks (`itemTree.ts::parentRefusal`,
  `positionResolver.ts::anchorRefusal`). Extend those, never duplicate inline. `itemPositionScope.ts` is the items-only half:
  what an item's position compares against. Client `lib/hierarchyPlacement.ts` is the
  sibling layer one level up — the gap + depth rule (`flattenHierarchyOf`/
  `resolvePlacement`, wiki hierarchy-placement §1) that the board's Descendants layer
  and the project sidebar share. Table-generic the same way (`{id, parentId, depth}`
  rows, a `childrenOf` callback) — extend it, never duplicate its walk inline either.
- **One hierarchy-write primitive.** Every write that changes an existing item's parent,
  attachment, status, Tracking choice or workphase (`PUT /items/:id`,
  `PATCH /items/:id/move`) routes through `server/src/lib/itemHierarchy.ts`
  (`validateHierarchyRequest`, then `applyHierarchyRequest`). `POST /items` has no existing
  item to validate, so it checks a new item's parent at the route
  (`itemTree.ts::parentRefusal`: it exists and the depth cap holds; the project is the
  parent's), but takes its attachment flag, status, Tracking choice, workphase and
  placement from `itemCreate.ts` (`resolveCreate`, then `resolveCreatePlacement`), which
  applies the rules it shares with the primitive (`itemWriteRules.ts`), so a create and a
  move can't disagree. Don't reimplement
  reparent/attach/status/tracking/workphase/placement/depth-cap logic at the route level.
- **Reindex disclosure must be folded in, never merged alone.** Any item-write or
  project-write response may carry `reindexed: {id, position}[]`, and every client write
  path folds it through `client/src/lib/positionedWrite.ts::applyWriteResponse`.
- **Client API types come from the server's contract.** The server's Zod schemas
  generate `client/src/api/generated.ts`; regenerate with `npm run contracts:generate`
  and verify with `npm run contracts:check`, never by editing the artifact.
- **A test that covers a test-plan case starts its title with the case's ID**
  (`DRAG-5.5: …`) — see `docs/test-plans/README.md`.
- **DB owns referential integrity** (CASCADE/SET NULL in `schema.ts`), **app owns
  behavior**. An item's dependent-row cleanup (labels, activity log, notifications,
  attachments, chat) is DB-owned via `ON DELETE CASCADE` — a new item-dependent table
  needs one FK, not a mirrored delete loop. The `parent_id` subtree walk stays app-side
  by design (soft ref, "are you sure" delete).

---

## Naming

- **The data object is an "item"** everywhere in data, routes, types, API functions and
  MCP tools (`item_labels`, `/api/items`, `createItem`, `create_item`): "task" implies a
  leaf, and "card" is a look, not a data concept.
- **"Card" is only the board's draggable element,** in component names, props and
  comments that mean the element itself (`KanbanCard.tsx`, `onCardClick`). A component
  that creates the entity says "item" (`onCreateItem`).
- **An item's UI forms are Stub, Card, Sheet and Headline,** UI names the wiki uses as
  vocabulary, none of them a data-model change. Two components still carry old names:
  `AttachedChildRow` is the Stub, and `ItemDetailPanel` is the Sheet.

---

## Docs and Process

- **Documentation and comments** follow `.claude/guides/documentation-standards.md`:
  who owns which doc, which way references point, and no provenance in living docs.
  Code comments follow `.claude/guides/code-comments.md`. `npm run check:docs` checks
  the mechanical rules.
- **Never edit a living doc you don't own** (the wiki, the test plans). Hand the change
  off in the story plan instead.
- **A claim that something is fixed or done is checked against the current code** before
  it goes into a handoff, a status line, a plan or a memory, never taken from memory or a
  note. Work gets fixed as a side effect of other work, and a note can say something is
  fixed when it isn't.
- **What's ruled out of the MVP** is tracked in
  <!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
  `docs/planning/mvp-deferrals.md`. Read it before raising a gap, a case, a rule
  question or a test variant. A behavior shipped while building isn't a rule until
  Nathan rules it in. Where deferred work goes, and how a test is held back:
  `.claude/guides/deferral.md`.
- **How a story runs, from plan to sign-off:** `.claude/guides/story-done-checklist.md`.
  Plans follow `.claude/guides/story-plan-template.md`.
- **A fix that would change a level above your work is scope creep:** the plan, the wiki
  or the test plan. Unless it blocks the story, or a wrong guess would leave work
  obsolete, record it in the plan's Triage and carry on with your best reading. Nathan
  triages once the tests are done.
- **`docs/archive/` holds closed plans, audits and reports.** They're frozen and out of
  date by design. Skip them unless asked.

---

## Repo Layout

```
KanbanApp/
├── .mcp.json           ← MCP server config (points to server/src/mcp.ts)
├── .claude/
│   ├── agents/          ← subagent definitions (harness-discovered path, don't relocate)
│   ├── guides/          ← documentation standards, code comments, story plans and checklists, deferred work, audit workflow, domain guides
│   └── personas/
├── docs/
│   ├── planning/        ← roadmaps, story plans, decisions docs — open work (transient)
│   ├── audits/          ← open audit, coverage and Reconciler reports (transient)
│   ├── archive/         ← closed plans, audits, reports and walkthroughs (frozen — skip unless asked)
│   ├── wiki/            ← feature-organized source of truth (hardened, testable rules) — read before touching item status, positioning, attachment, board drag, hierarchy placement, the project tree, or boards/columns/Unsorted
│   └── test-plans/      ← feature-organized test-case catalog, folder-aligned with wiki/ (a page of shared rules has none)
├── scripts/             ← repo tooling (check, check-docs, audit-scope, e2e-run, report-catalog)
├── tools/               ← API contract generation and checks (api-contracts/, see its README); developer-only, never imported at runtime
├── server/              ← src/ and tests/; its AGENTS.md holds the server's rules and the API route table, src/db/AGENTS.md how a table is designed
├── client/src/          ← its AGENTS.md holds the client's rules; components/workflow/AGENTS.md the board's drag layer
├── tests/               ← Playwright E2E (api/, helpers/, pages/, ui/); its AGENTS.md holds the spec rules
└── bruno/               ← saved HTTP requests (manual API testing)
```

Module headers in `server/src/lib/`, `client/src/lib/` and
`client/src/components/workflow/` describe what each file owns — read the file header
before assuming a helper doesn't exist yet.

---

## Running the App

```powershell
# Terminal 1 — backend
cd server
npm run dev

# Terminal 2 — frontend
cd client
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`
- Drizzle Studio (DB browser): `cd server && npm run db:studio`
- Deep stack, for item and project trees that reach the depth caps: `npm run seed:deep`, then
  `npm run dev:deep`, in `server/`, and `npm run dev:deep` in `client/` (client 5175 →
  server 3003 on `deep.db`, apart from the dev database)
- Gates: `npm run check` (from project root) — type-check, lint (which runs
  `check:docs` and `check:e2e-areas`), format check, and unit tests across `client/`,
  `server/` and `scripts/`. Mid-change, `npx vitest related <files> --run` in `server/`
  or `client/` runs only the tests that import what changed; `check` stays the gate
- E2E tests (from project root), slower, so kept out of `check`:
  `npm run test:e2e:smoke` (the `@smoke` tests, under 90 s),
  `npm run test:e2e:area -- <area or suite>…` (smoke, then the rest of an area such as
  `TREE`, or a suite such as `DRAG-7`) and `npm run test:e2e` (the full suite). Each
  starts its own stacks, apart from the dev database, so two E2E runs can't share the
  machine at once. Slots, workers and which run a stop uses:
  `.claude/guides/testing-strategy.md`, "Running the tests"

---

## Known Issues

- `workflows.project_id` is nullable — query `SELECT * FROM workflows WHERE project_id
  IS NULL` to check for orphaned workflows.
- No WebSocket/SSE — notifications polled every 15s. Fine for single-user local use.
