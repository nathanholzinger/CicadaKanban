# Testing Strategy

What each test layer is for, where tests live, how coverage is gated, and what stays manual by design. The test-plan catalog, which maps business cases to these tests, keeps its own conventions in `docs/test-plans/README.md`.

## Running the tests

- **`npm run check`** runs type-check, lint, format check, and the three unit suites: the server's and the client's on Vitest, and `scripts/`' on Node's `node:test`. It's the gate every phase runs. It runs every stage to its end, so one failure hides no other, and ends with each stage's result.
  - **An accepted failure,** one a plan has ruled may stand for now, is named with `npm run check -- --accept <stage>=<text>`, repeated for each. The entry accepts every hit in that stage whose line holds the text, such as a path, a path and line, or a rule. The check then fails only on a hit no entry accepts. `test:unit` takes none, since a failing unit test is always fixed.
- **Mid-change, `npx vitest related <files> --run`,** in `server/` or `client/`, runs only the tests that import what changed. It follows imports, so it misses what a change breaks without one, such as a test that reads a file rather than importing it, the docs check, and a type error in a file whose tests didn't run. `check` stays the gate at every stop.
- **Three Playwright runs,** each from the project root:
  - **`npm run test:e2e:smoke`** runs the smoke suite (Smoke and areas) on 2 workers, and stops at its first failure. It answers one question in under 90 seconds: did I break the wiring?
  - **`npm run test:e2e:area -- <name>… [--only]`** runs smoke, then every other test in the named areas or suites. A name is an area, by its test-plan folder or its case-ID prefix (`project-tree`, `TREE`), or a suite of one, by its ID (`DRAG-7`, `TC-5a`). A red smoke stops the run before the area starts. `--only` skips smoke, and runs the area's smoke tests with the rest. Other arguments go to Playwright.
  - **`npm run test:e2e`** runs the full suite.
- **The smoke and area runs refuse a grep** (`-g`, `--grep`, `-G`, `--grep-invert`) with exit 2. Playwright keeps the last grep it's given, so one passed through would replace the run's own selection, not narrow it. Narrow an area by a suite name, and run anything else through `npx playwright test`. An area run whose names select no test that runs also exits 2, before smoke starts: a run that would test nothing means its names are wrong.
- **Each worker has a slot,** numbered from 0, and each slot starts its own stack, never touching the dev database:
  - slot N's server on port `3010 + N`, against `server/data/test-N.db`, with the test routes enabled;
  - slot N's client on port `5180 + N`, proxying to it.

  The block stays clear of the dev stack (3001/5173) and the deep stack (3003/5175), so both can stay open during a run. A worker restarted after a failure keeps its slot, so it comes back to the same stack. Whole files are spread across the workers, and a file's tests run in order on one worker.
- **More workers aren't always faster,** since each starts its own server and client. Smoke gets 2. An area's second phase gets `min(4, ceil(√files))`, counting the spec files it will run: 1 file gets 1 worker, 2–4 get 2, 5–9 get 3, and 10 or more get 4. The full suite gets 4, the default in `tests/helpers/slots.ts`.
- **`E2E_WORKERS`** sets the count for any run, both phases of an area run included, and a run starts that many stacks only. **`npm run test:e2e:serial`** runs one worker whatever `E2E_WORKERS` says, such as to tell whether a failure comes from load.
  - Never set the count with Playwright's `--workers`. The stacks are started from `E2E_WORKERS`, so a higher `--workers` sends tests to slots with no stack, and a lower one leaves stacks unused.
- **A run never reuses a stack.** A server or client whose port is taken fails the run, rather than joining a leftover server on the wrong database or moving to a port nobody routes to. So two E2E runs can't share the machine at once: start one only after the last has finished. An area run's two phases run one after the other for the same reason.
- **Playwright prints nothing to the terminal;** a smoke or area run adds only its own `e2e-run:` lines. Read a run's exit code, then its report.
- **Each run leaves an HTML report in `tests/output/report/` and a JSON one with per-test durations,** in `tests/output/results.json` unless `PLAYWRIGHT_JSON_OUTPUT_NAME` names another path. Name it for a run whose evidence is kept, so a later run doesn't overwrite it. Once the servers stop, a reporter removes each slot's database files.
  - An area run's phases write the same report, so it holds the last phase's. To keep smoke's as well, run `test:e2e:smoke` and then `test:e2e:area -- <name> --only`, each with its own report name.
  - A `--reporter` on the command line replaces all three reporters: that run leaves no JSON report, and its database files stay until the next run resets them. Leave it off a run whose evidence is kept.
- **`npx playwright test --last-failed`** re-runs only the tests the last run failed. It's for diagnosis, never a stop's run.
- **`npm run test:coverage`** runs the server suite with its coverage gate.

**Which run each stop uses:**
- **While building:** smoke, area runs and `vitest related`, as wanted.
- **A phase's or a batch's stop that changes app or test code,** an audit fix batch's included: `npm run check`, then one area run naming each area the change touched. Those are the areas of the tests it changed, and the areas whose rules its code reaches. The run starts with smoke. The full suite doesn't run at a stop.
- **A story's close, or an epic's:** the full suite, as the coverage review's green run (`.claude/guides/test-coverage-workflow.md`, "The coverage review"), and again before sign-off if anything changed since.

There's no CI; everything runs locally.

## Smoke and areas

**An area is a test-plan folder and its case-ID prefix:** `DRAG`, `TREE`, `ATT`, `BCU`, `TC` and `STAT`, and `item-sheet`, which has no cases yet. A suite narrows one, by an ID's suite number: `DRAG-7` is the overflow row and the hierarchy modal.
- **A test is in the areas its case IDs name.**
- **A test with no case ID, or one that also exercises an area its IDs don't name,** carries that area's tag in its details: `test('…', { tag: ['@area-project-tree'] }, …)`. A tag never goes in a title, which still starts with its IDs. A suite is chosen by IDs only, so a tagged test runs with its area but with no suite.
- **`npm run check:e2e-areas`,** which `lint` runs, fails a Playwright test no area reaches, and a tag that names no area. It also holds the area table in `scripts/e2e-run/areas.mts` to the catalog, so a new test-plan folder needs a row there.

**The smoke suite is the tests tagged `@smoke`.** It answers one question: did I break the wiring?
- **One test per seam,** the cheapest stable one that proves the seam end to end. Where a loop generates variants, the tag goes on the one variant chosen, not on the loop.
- **A test for each consequence** a broken seam would have: a write persists; ordering and hierarchy survive it; an invalid action is refused with no write; a stop or cancel leaves no write; a refused write recovers visibly.
- **Not in smoke:** a test that has failed in a recent run, and a test whose cost is its breadth, such as a matrix over every route.
- **The budget:** under 90 seconds wall, the stacks' start-up included, as the slowest of three consecutive runs on its 2 workers with retries off. An overrun calls for a new selection, never a weaker assertion.

**The seams,** each with a smoke test unless it's marked as a gap:
- the API answers a read, and the app loads through the client's proxy;
- each write the UI makes: an item's inline create, its Sheet edit and hierarchy edit, its move by drag and its delete; a project's create, top-level and child, its sidebar move and its parent edit; a board's create and edit; a column's create, range edit and drag reorder;
- the reindex fold, through an item's create and Sheet writes and a project's three write paths;
- the board drag: the Column and Board contexts, with a timed pop out and pop in; an expanded column's sub-rows; a Card zoomed into a section's Descendants, and an attach; a Stub picked up, popped out by distance and detached; the hierarchy modal opened from an overflow row by a click and by a hold, and a pickup inside it; the carried branch, with its pending preview; an invalid placement; the forced stop; a refused drop's recovery; and a cancel while an earlier write is pending;
- the depth cap on a project's create;
- Unsorted filing, with the filed item's attached branch;
- the Backlog and Done lists: a drop on one writes the item's status;
- workflow inheritance: an inherited board shows its items, and hides the management controls;
- the API's request rules: a reference that names no row. **Gaps:** a body that isn't an object, and a field of the wrong type. `server/tests/contracts/requestEnforcement.test.ts` covers both on every operation, in `npm run check`.

**Keeping it stable and current:**
- **One unexplained smoke failure means investigation,** never a skip or a retry to green.
- **A test confirmed intermittent leaves smoke,** and stays in the full suite. Its seam goes to another test, or becomes a gap. It comes back after a fix and 20 clean repeats (`--repeat-each 20`) at the default worker count.
- **A story that adds a seam tags a smoke test for it,** and its close records smoke's time. One that pushes smoke over budget re-selects.
- **The QA Engineer proposes the selection and the seams, and Nathan approves.** There's no Test Reviewer or Reconciler step, since smoke membership isn't catalog coverage. A test written for smoke needs Nathan's approval too, and carries a case ID only if its setup and assertions prove that case.

## The layers

| Layer | Where | What it's for |
|---|---|---|
| Playwright UI | `tests/ui/` | User-facing flows through the browser. Drags go through `tests/helpers/dragGesture.ts`, and setup through the `tests/helpers/seed.ts` helpers, never by hand. |
| Playwright API | `tests/api/` | The REST API, through the running server. |
| Server routes | `server/tests/routes/` | Vitest and supertest against the exported app, with a real database. Runs one file at a time, since every file shares one SQLite database. Setup comes from `server/tests/fixtures.ts`, such as `workflowWithPhases` for a project, its workflow, board and workphases, and `move`, `put` and `getRow` for an item's writes and its stored row. Its `create*` helpers assert their status, so a refused setup step fails at its own line; a test of a refusal sends the request itself. `server/tests/itemHierarchyFixtures.ts` adds what only the hierarchy tests share. Those helpers send their requests through `server/tests/http.ts::connect`; a route test's own requests use supertest's `request(app)`. |
| Server contracts | `server/tests/contracts/` | Checks that the API's contract matches the code: every mounted route is registered and every registration is answered by a route, real responses meet their schemas, request schemas agree with what the routes accept, the generated artifacts are current, and the other consumers agree with their operations: the client's API calls (clientTransport.test.ts), the authored bruno/ requests and the MCP tools (mcpTools.test.ts, with mcpStdio.test.ts over the real stdio transport). They aren't counted for catalog coverage: a case ID in a corpus is a supplementary claim. Requests go through `server/tests/http.ts::connect`, which reuses one server and its connections. A suite that sends thousands of requests through `request(app)` uses up Windows' dynamic ports and fails with `connect EADDRINUSE`. |
| Server lib | `server/tests/lib/` | Shared domain logic in `server/src/lib/`, the deep seed in `server/src/db/`, and the migrations (`runMigrations.test.ts`, `statusMigration.test.ts`). |
| Client units | Next to the code, as `*.test.ts(x)` | Pure modules and hooks, in jsdom with Testing Library. Items come from `itemFixture.ts::makeItem` and projects from `projectFixture.ts::makeProject`, never a hand-written literal. |
| Scripts | Next to the code in `scripts/`, as `*.test.mts` | Repo tooling, such as the docs checker, on `node:test`. |

**Who writes which:**
- **The Coder writes the Vitest suites** as part of the build, server routes included. The QA Engineer may edit a Vitest test too, whoever Nathan asks first. It writes a new one only for a case held off at the surface, once Nathan approves.
- **The QA Engineer writes the Playwright suites** from the test-plan cases, and owns their helpers, fixtures, pages, config and global setup (`.claude/personas/qa-engineer.md`).
- **Neither edits a test to make it pass.**
- **Who judges whether a test proves its case, and who writes the catalog,** is in `.claude/guides/test-coverage-workflow.md`, "Who does what", and so is which check each kind of test change needs.

**Which layer a test belongs in:**
- A rule a user or an API caller can see gets a test through that surface: Playwright, or a server route test.
- Logic whose correctness doesn't depend on the surface gets a unit test next to it.
- A shape-only check (a required field, an enum) is cheapest as a route test.
- **Audit (drift):** a test that sits in a layer these rules don't give it, or in a folder the layers table doesn't give its layer.

**How many tests a case gets.** As many as are worth their runtime: smoke and the area runs keep the loop fast however large the full suite grows. The QA Engineer works out the variants a case's rule would hold for, and judges which earn a test.
- **A variant the case's *Then* names is part of the *Then*,** such as each cause or each layer it lists. The tests cover each one, usually as a loop over one setup.
- **A variant the *Then* doesn't name,** such as another origin, position or form the rule would also hold for, gets a test of its own where it's worth its runtime. The rest go in the plan's Triage as suggested variants, leaning to defer, to the home `.claude/guides/deferral.md` names.
- **A missing unnamed variant is never a gap.** A case is covered once its tests assert the whole *Then*.

**How much a test asserts.** Each layer may say more than the one above it, and never disagrees with it: the wiki, then the case, then the surface test, then the internal test (`.claude/guides/story-done-checklist.md`, "Saying more"). A surface test needs to assert only what the case's *Then* states, and where the *Then* leaves a detail open, such as which message a 500 sends, the test can too. An internal test may pin what the code does, the exact message included, since the code is what it checks. A test that asserts more than its *Then* isn't a defect, as long as it doesn't contradict it.

**When a surface test costs more than it proves.** The surface is the default layer, not a verdict on every clause. These are signals to weigh a test, not limits:
- it runs for more than about 4 seconds on one worker, or waits out more than two of the app's clocks in a row;
- it needs a complicated setup, a very precise action, or a very precise expectation, such as an exact position, offset or timing;
- it has needed two corrections to its aim or its timing;
- it repeats one gesture across variants that differ in the outcome, not in the gesture;
- its failure needs a precision only a robot has, such as a cursor held perfectly still;
- it races a held response or one of the app's clocks, where a slow run can change which side wins, or it aims at a narrow band it can miss;
- it asserts how something looks (What stays manual), not what the user can do with it.

A test that shows one gets three questions:
1. Which clause of the case's *Then* does each wait, and each precise step, buy?
2. Would its failure tell you something a cheaper test wouldn't?
3. Is the precision in the *Then*, or only in the test?

When the answers go against the test as written, the options are:
- **Simplify it.** Drop the steps and waits that buy no clause, and seed a state instead of reaching it by gesture.
- **One gesture, and the matrix inside.** One surface test shows that the gesture reaches the rule and makes the right write. The variants that change the outcome and not the gesture are tested in the module that decides them. Whether those tests count toward a case is the catalog's rule (`docs/test-plans/README.md`, "Which tests count, and what's manual").
- **Split the case.** The part a test can pin stays automated, and the part that needs a person's eye or hand is checked manually (What stays manual).
- **Keep it.** A failure only a robot can produce can still happen. That's worth a test while the test is cheap and steady, and worth less as it gets slower or flakier.

The QA Engineer flags the signal and recommends an option before it writes the test, and Nathan decides (`.claude/personas/qa-engineer.md`, "Weighing a Surface Test"). Once a test is written, the Test Reviewer gives each one that shows a signal a cost verdict (`.claude/agents/test-reviewer.md`). A change to a case is the Test Planner's. An option changes which test proves a clause, never what the clause says: none of this lets a test drop part of its *Then*.

**Two writing rules make a test cheap to review,** and the Test Reviewer checks both (`.claude/guides/test-coverage-workflow.md`, "What a dissection checks"):
- **A test asserts its Given before its When,** so it can't pass from the wrong starting state.
- **Each observation helper's header says** whether it reads the screen or an attribute the app provides. A reviewer can then tell a test that observes the app from one that reads back what it set.

## Setting up a state the API refuses

Some tests need a state no request can produce, such as an exact position or a parentless row that holds the attachment flag. The API refuses those writes on purpose, so the test writes the state itself:
- **Server tests** write the database directly, through `server/tests/fixtures.ts`: `setItemPosition` and `setProjectPosition` pin a position; `setItemParent` and `setProjectParent` a parent, with the item's attachment flag when one is given; `setItemWorkphase` an item's workphase, including one in another workflow, or none; `setItemTracking` an item's saved Tracking choice, such as Workflow for an item with no project; and `setColumnEnds` a column's start or end, including one that names no workphase.
- **E2E tests** can't reach the database, so they go through a test route under `/api/test`, which is mounted only with `ENABLE_TEST_ROUTES`. `tests/helpers/seed.ts` wraps each: `pinItemPosition` and `pinProjectPosition` pin a position; `pinItemCreatedAt` and `pinProjectCreatedAt` a creation time; `pinProjectParent` a project's parent; `pinItemWorkphase` an item's workphase, including one in another workflow, or none; and `pinItemTracking` an item's saved Tracking choice.

A new kind of setup gets its own test route. Never loosen a rule in the real API to make a test's setup possible.

## A snapshot of the tree

A frozen run's evidence, and a session's return, name the tree they ran on by a tree id. It's written through a temporary index, so it counts untracked files, skips ignored ones, and leaves the real index untouched:

```bash
idx=$(mktemp -u); GIT_INDEX_FILE="$idx" git -c core.safecrlf=false add -A && GIT_INDEX_FILE="$idx" git write-tree; rm -f "$idx"
```

`git diff <old> <new>` between two tree ids isolates what changed, even in an uncommitted tree that holds other sessions' edits.

## Coverage

- **Server: a hard gate on chosen files, not a global bar.** `server/vitest.config.ts` lists the core files of the work in flight, each held to 80% statements, branches, functions and lines. Every other file is measured but can't fail the run. New work adds its core files to that list; nobody raises a global percentage.
- **Client:** measured and reported, not gated.
- **Vitest's text coverage table can drop a row** for a file whose name shares a prefix with a sibling's (`workflowTemplates.ts` beside `workflows.ts`). The gate is unaffected: read the HTML report or the exit code, not the table.
- **At epic close,** 80% overall is attempted as a sanity check (`.claude/guides/epic-done-checklist.md`), and a shortfall needs a reason.

## What stays manual

- **Drag feel and timing.** The drag thresholds (pop delays, bands) are tuned by feel through the drag tuning panel, so they change.
  - An automated drag test asserts that a gesture is *reachable*, and that the write it makes is correct.
  - It never asserts a duration.
  - **A clock's logic is automated in the pop state machine** (`popSession.ts`): what counts toward a clock, what resets it, and which band fires. The test passes the threshold in as a parameter, so its pass doesn't depend on the tuned value. This is an approved category of internal test (`docs/test-plans/README.md`).
  - A case whose pass depends on the tuned values themselves is manual, and may stay manual once the values settle, since whether they feel right is a judgment.
- **How something looks.** A test can read the attribute the client sets for a look, such as `data-drop-tier`, `data-pending` or `data-stop-flash`. It can't tell whether the result looks right.
  - **Manual:** how something is painted (opacity, colour, a pulse, a fade, a tilt, a shadow), and a measurement that only says how it's drawn, such as an exact height, width, offset or alignment.
  - **Never manual:** what's saved; which row is affected; which tier, form or state a row has; and where something sits relative to the rows around it, which tells the user what a drop will do. The highlight under A rather than above B, the ghost between A and B, and a banner at the top of the window are behavior. They stay automated through `dragGesture.ts::boxOf` and `dragGesture.ts::paintedBoxOf`, and so does any measurement the drag's own logic reads.
  - **A case that holds both becomes two:** the part a test can pin, and the look, in a shared `Manual` case. There's one shared case per look, since a look checked once holds wherever it's drawn.
  - **An automated geometry assertion that already exists stays** until it's weighed like any other test, on its cost and its stability (When a surface test costs more than it proves).
- **Anything else manual** is decided case by case in the test-plan catalog (`docs/test-plans/README.md`).

## What isn't tested

- **The drag tuning panel.** It's a temporary developer tool, retired once the values lock and become constants. So no test-plan case and no test covers the panel: its fields, what it persists, or how it reads a typed value. A spec may still seed the panel's values to set its own thresholds (`seedDragTuning`). That's setup, not a test of the panel.
