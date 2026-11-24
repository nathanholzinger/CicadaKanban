# Code Quality Audit: E2E Smoke Suite

**Status:** open · **Run:** 2026-11-23 by the Auditor session · **Closes:** the story [`e2e-smoke-suite.md`](../planning/tech-debt-stories/e2e-smoke-suite.md), and with it the unaudited tail of the API contract compatibility follow-ups (the post-audit fix batches)

## Opening

- **Range, in two runs.** The range since the newest `*-audited` tag holds two stories' work, so Nathan confirmed the scope (2026-11-23) and the audit ran it as two scopes:
  - **Harness run:** `5460cf5e..1a173b85` (HEAD). Five commits (`9bed624f`, `f3b87cdd`, `f20a3d64`, `9bd35cdf`, `1a173b85`). Its base is a commit, not a tag, on Nathan's word (below). The working tree was clean.
  - **Fix-batches run:** `api-contract-compatibility-follow-ups-audited..c8bba54b`. The base is the newest `*-audited` tag (it points at `ddfe5116`). Five commits: the follow-ups' post-audit fix batches (`eb68db66`, `9f07578f`, `04ed0c98`) and the two close-out commits (`f9bf5e0c`, `c8bba54b`). The workflow has the next audit read the previous story's Fix Now batches, and nothing has: Nathan waived the epic-wide audit on 2026-11-22 for the stories' own audits over the same code, and that waiver doesn't mention these batches. Without this run, the end tag below would move past them for good.
  - Nathan tags the end commit `e2e-smoke-suite-audited` on `1a173b85` once the ranges are written down.
- **Left out unread, on Nathan's word.** Three commits sit between the two runs: `22c3ce7a` (three skips and the story's grooming), `00853e04` (area tags) and `5460cf5e` (smoke tags). The end tag moves the base past them for good, so this report says what was checked about them instead of reading them:
  - They touch only `tests/**/*.spec.ts` and planning or test-plan docs (checked with `git show --stat`): no helper, script, config or `package.json`.
  - The Architect stripped the added area tags from all 47 specs, and what was left matched the originals. For the smoke-tag commit I diffed ignoring whitespace: 47 lines changed each way, all tag lines, plus Prettier's re-wrap of two test calls (DRAG-7.15 and DRAG-6.15).
  - The three skips are comment-marked and recorded in Drag Automation Deferrals. One isn't a bare `test.skip`: DRAG-7.10 is `(arrival === 'hold-free' && !expanded ? test.skip : test)(…)`, and `hold-free` is a real arrival value. I read that diff.
  - The suite's listings (560 tests, 26 skips, 27 in `@smoke`) were the Architect's check that the tags and skips took effect.
- **Size and split.** Both runs used the script's default split, with no config file.

| Run | Files | Scope files (instances) | Lines changed, removal sites |
|---|---|---|---|
| Harness | 20, 0 moved lines left out | Correctness T and E2E; Drift T, E2E and S1; File Responsibility T; Duplication T and E2E (8) | T 888 lines in 18 files, E2E 6, S1 13 (`AGENTS.md` 282-294); no removal sites |
| Fix batches | 24, 0 moved lines left out | Correctness S1, S1t, E2E and T; Drift C2, S1, S1t, E2E and T; File Responsibility server; Duplication server, E2E and T (13) | S1 20, S1t 76, E2E 8, T 4, C2 4, Drift S1 26, Drift S1t 101, Duplication server 96, File Responsibility server 48; removal sites 1 to 5 each |

  - **Read whole:** in the harness run, 17 files (`scripts/check-docs/extract.mts` and its test, and all of `scripts/e2e-run/`). In the fix-batches run, 2 (`server/tests/contracts/requestEnforcement.test.ts` and `workflowCases.ts`).
  - **Line numbers:** the fix-batches scope files give lines as of `c8bba54b`. The area-tag commit reformatted `tests/api/apiRequestValidation.spec.ts` after that, so I remapped its three references (73, after 113, after 133) to lines 76, 116 and 136 before the passes ran. `AGENTS.md` also changed after `c8bba54b`, in one hunk near line 282, below the fix batches' edit at lines 143-145, so those numbers still hold.
- **How it ran:** the passes ran cold, in waves of about five, and none hit the usage limit. I re-traced by hand, against the code and by running Playwright: the zero-match listing (#1), the logged worker counts (#2), the repeated `--grep` (#3), the three drift comments in `scripts/e2e-run/` (#4, #5; the third, `main.mts`'s header, I discarded: `run.mts` does hold the phases and applies their worker counts), the `schemas/items.ts` header and the `mcpTools` comment and title (#6, #7), `parseParity.test.ts` (#8), `mcpTools.test.ts:86-87` (#9), the case-ID grammar copies (#10), `check-reachability.mts` (#11) and the move route's two 400s (#12).
- **What the merge step read:** this story's plan (its header, Left for later, Open questions and Amendments; it has no Inbound deferrals section), and the two places a finding might land, [API Test Hardening](../planning/tech-debt-stories/deferrals/api-test-hardening.md) and [API Request Hardening](../planning/tech-debt-stories/deferrals/api-request-hardening.md). The destinations Left for later names, Drag Automation Deferrals and Gate Run Time, exist. No wiki passage governs the runner, so the harness correctness findings have no wiki bucket; they are about the runner doing what its own comments and the testing-strategy guide say. The fix-batches passes found no correctness defect.
- **The coverage review:** none exists for this story, so nothing merges into one.
- **Lens bleed:** none that needs an agent's definition tightened. Drift S1t and File Responsibility server noticed provenance wording in test headers ("M3 Batch 1", "Follow-ups Batch 4"). That is a code-comments convention, not something wrong about the code, and the workflow keeps audits off it. File Responsibility server also noted that `requestEnforcement.test.ts`'s header says "Two probes" now that a list-integrity check sits beside them. The header is still true of its probes, so it isn't a finding.

---

## Fix Now

### Correctness (the harness: `scripts/e2e-run/`)

**#1. An area run whose second phase matches no test exits 1 with an uncaught error, so the designed "nothing to run" note is almost never reached** `[Correctness & Security T]`
- `scripts/e2e-run/run.mts:41-46` and `scripts/e2e-run/main.mts:33-39`. The listing runs `playwright test --list` with the phase's grep. With zero matching tests Playwright exits 1 ("No tests found"), `list` throws `playwright --list failed`, and nothing catches it. `files === 0` (`run.mts:43`) is reached only when every match is a declared skip.
- **Failure scenario:** `npm run test:e2e:area -- TC-X`, a name `areas.mts` gives as an example. It has cases in the catalog but no Playwright title carries a TC-X ID. Smoke runs for about 27 seconds and passes, the listing exits 1, and the caller gets a stack trace with a JSON blob in it and exit 1, though nothing failed. The same happens for a mistyped suite (`DRAG-77`), for a suite whose tests are all `@smoke`, and for either with `--only`, which crashes at once. I ran it: `playwright test --list --grep=NOPE_NOTHING --reporter=json` exits 1, and with `--pass-with-no-tests` it exits 0.
- **Fix:** add `--pass-with-no-tests` to the listing's arguments, so the empty report reaches the existing note. The smoke phase has the same trap: a passthrough file filter that selects no `@smoke` test makes smoke "fail" and the area never starts. Consider the flag there too. `run.test.mts:116-121` ("skips a second phase with nothing to run") feeds a listing of one declared skip, so it proves only the all-skipped case. Add the zero-match case.
- **Wiki:** none governs the runner. The code breaks its own design (`run.mts:43-45`).

**#2. The logged worker counts ignore an `E2E_WORKERS` the caller set** `[Correctness & Security T]`
- `scripts/e2e-run/run.mts:47-48` and `:53`. `phaseEnv` (`workers.mts:17-19`) keeps a count the caller already set, but the log prints the computed one. `testing-strategy.md:22` says the `e2e-run:` lines are the only terminal output of a run.
- **Failure scenario:** `E2E_WORKERS=1 npm run test:e2e:area -- DRAG` logs `smoke: 2 workers` and `area: 28 spec files, 4 workers`, and both phases run on 1.
- **Fix:** build each phase's environment first and log its `E2E_WORKERS`.

**#3. The area run's listing and its run put the caller's arguments in opposite orders, so a passthrough `--grep` or `--grep-invert` changes what the area runs** `[Correctness & Security T + Duplication & Abstraction T]`
- `scripts/e2e-run/run.mts:42` (listing: passthrough, then selection), `:49` (run: selection, then passthrough) and `:55-56` (smoke: `--grep=@smoke`, then passthrough). Playwright's `-g` and `-G` take one value and the last wins; I checked by listing with `--grep=@smoke --grep=NOPE_NOTHING` (0 tests) and the reverse (27).
- **Failure scenario:** `npm run test:e2e:area -- TREE --grep-invert=@slow`. The listing counts TREE minus `@smoke` (the selection comes last there), and the run executes TREE minus `@slow`, so TREE's smoke tests run a second time, on a worker count taken from a different selection. `npm run test:e2e:area -- DRAG-7 -g modal` makes smoke run every test matching "modal", then runs every non-smoke "modal" test in every area on DRAG-7's worker count. `run.test.mts:72-76` checks that the listing and the run carry the same grep arguments, not where those sit, so it wouldn't catch this.
- **Fix:** build the phase's arguments once (`const phaseArgs = ['test', ...selection, ...passthrough]`), with the listing as `[...phaseArgs, '--list', '--reporter=json']`. Beyond that, one decision: whether `parseArgs` should refuse `-g`, `--grep`, `-G` and `--grep-invert` (the area's own selection is the point of the command), as `testing-strategy.md:20` already forbids `--workers`. The first part is a defect either way; the second changes what a caller may type.
- **Wiki:** none. Can ride along with W5.

### Wrong about the code (comments, headers, a title)

**#4. `grep.mts`'s header says the pattern matches a title that "opens with" an ID list, and that it follows `carriers.mts`'s reading** `[Consistency & Drift T, with a Correctness T note]`
- `scripts/e2e-run/grep.mts:1-5`, and `grep.test.mts:6-7`. The pattern is anchored only by a lookbehind (`(?<![\w-])`), because Playwright greps the whole title path (project, file, `describe`s, title) and can't anchor to the title's start. A title such as `after DRAG-7.3: foo` is selected by `area DRAG-7`, but `carriers.mts::leadingIds` (anchored with `^\s*`) ignores it, so `check:e2e-areas` doesn't count that ID as reached. The Correctness pass also read Playwright's source: a `describe`'s tags are pushed right after that `describe`'s title (`playwright/lib/common/index.js` around 2637 and 2643), not after the whole path as both comments say.
- **Fix:** say the pattern takes an ID list that ends in a colon anywhere in the title path, that this is looser than `leadingIds` for that reason, and where a tag falls. Drop or qualify "which is how `carriers.mts` reads a title's IDs".

**#5. `args.mts`'s header says `--only` counts "wherever it is"** `[Consistency & Drift T]`
- `scripts/e2e-run/args.mts:1-4`. Options start at the first argument that begins with `-`, and `--only` is read only among them. `area --only TREE` has no names and errors, and `args.test.mts:37` pins that. In `smoke` mode `--only` isn't read at all and goes to Playwright.
- **Fix:** "`--only`, anywhere among the options after the names (area mode only)".

**#6. `schemas/items.ts`'s header names `common.ts::parseField` as how an item's fields are parsed** `[Consistency & Drift S1]`
- `server/src/schemas/items.ts:4`. `routes/items.ts` reads an item's typed fields through `parseTypedField` and its references through `parseReferenceField`; it never calls `parseField`, and `parseTypedField` doesn't call it either. `schemas/projects.ts:4` names `parseTypedField` for the same job. (`schemas/workflows.ts:4` names `parseField` for references, which is right.)
- **Fix:** name `parseTypedField` and `parseReferenceField`.

**#7. `create_item`'s comment says anything but a name or ID is "forwarded as it is", and its test's title says an argument left out is not sent** `[Consistency & Drift S1, with a Correctness S1 note]`
- `server/src/lib/mcpTools.ts:111` and `server/tests/contracts/mcpTools.test.ts:323`. A `type` left out goes as `null` (`requested ?? null`, line 114), and the test pins that body at lines 328-330. The wire result is harmless: `POST /items` treats a missing `type` and `null` the same.
- **Fix:** "…forwarded as it is, except that a type left out goes as `null`", and the title says the same ("an argument left out is not sent, except create_item's type, which goes as null; a null is sent").

**#8. `parseParity.test.ts` says the surface is probed with "a near miss"** `[Consistency & Drift S1t]`
- `server/tests/contracts/parseParity.test.ts:265-267`. The list at line 270 is `['chat', 'code', 'cowork', 'Chat', 'chat ']`: the three it names and two near misses (a wrong case and a trailing space). **Fix:** "two near misses (a wrong case and a trailing space)".

**#9. `mcpTools.test.ts` says an open field is "listed by the route's own behavior instead"** `[Consistency & Drift S1t]`
- `server/tests/contracts/mcpTools.test.ts:86-87`. In `compare()` an open field skips only the kind and nullability checks (lines 145-151); its requiredness is still compared (142-144). Nothing lists such a field by the route's behavior. "No mapped field is one today" is true. **Fix:** "A field the REST schema leaves unknown claims no kind: it is skipped for kind and nullability, though its requiredness is still compared. No mapped field is one today."

### Structural

**#10. The case-ID grammar is written three times, and two copies re-spell a constant that is exported for this use** `[Duplication & Abstraction T]`
- `scripts/check-docs/repoIndex.mts:42-45` (`CASE_ID_TAIL`, private, and `CASE_ID`, exported), `scripts/e2e-run/grep.mts:9-10` (`SUITE_PART` and `ANY_ID`, `CASE_ID` character for character) and `scripts/e2e-run/areas.mts:27` and `:45-48` (`SUITE_NAME` and `normalizeSuite`, the same grammar, case-insensitive).
- **The problem:** `check:e2e-areas` reads a test's IDs through `carriers.mts::leadingIds`, which is built on `CASE_ID`. The area run selects tests through `grep.mts`'s copy, and a command-line name is parsed through `areas.mts`'s. If the catalog's suite form changes (say, `5aa`), `repoIndex.mts` changes, `check:e2e-areas` follows it and reports every test reached, and `test:e2e:area DRAG` silently leaves out the new-form tests, which is the opposite of what the check guarantees. The grammar is a rule the catalog owns, and its helper is copied where it should be imported.
- **Fix:** export the suite part from `repoIndex.mts` (for example `CASE_SUITE`) and build `CASE_ID_TAIL` from it. `grep.mts` imports `CASE_ID` and `CASE_SUITE` and drops its two constants. `areas.mts` builds `SUITE_NAME` from `CASE_SUITE`. `e2e-run` already imports from `check-docs` and `report-catalog`, so this adds no new dependency direction. Can ride along with W6.

**#11. `check-reachability.mts` recomputes `countTests` instead of calling it** `[Duplication & Abstraction T]`
- `scripts/e2e-run/check-reachability.mts:23` repeats `scripts/report-catalog/carriers.mts:50-53`. If what counts as a test changes, `report:catalog` and `check:e2e-areas` print different counts for the same files. **Fix:** `tests = countTests(files).tests;`.

**#12. `PATCH /items/:id/move` writes its two 400s by hand instead of calling `refuse`** `[Duplication & Abstraction server]`
- `server/src/routes/items.ts:313-316` and `:320-323` (`res.status(400).json({ error }); return;`). `lib/parseRequest.ts::refuse` does exactly this, the same file's other routes call it, and the PUT handler beside this one does. These two and the test-only routes are the only plain 400s in the mounted API that skip it, so a change to the 400's envelope would leave them behind. The code is old, not this range's; the range edited this handler (the dead default it removed). **Fix:** `if (!parsed.data) return refuse(res, parsed.error);` and `if (error) return refuse(res, error);`. `refuse` is already imported.

---

## Findings that need a home

Run 2 audits a story that is already closed and archived, and the epic is closed, so a finding from it has no open story to land in. This section holds the findings that should outlive the audit, each with the destination I propose. **A route counts only once its destination names it** (the destination's Inbound deferrals), so each row in the Close-out table stays open until the entry exists, and the destination plans are groomed with your say-so.

**#13. Test Reviewer questions about `requestEnforcement.test.ts` and `mcpTools.test.ts`: does each test prove what its header says?** `[Correctness & Security S1t notes, for the QA Engineer]`
- **Proposed home:** [API Test Hardening](../planning/tech-debt-stories/deferrals/api-test-hardening.md)'s Inbound deferrals, which already holds the last audit's request R4 and the ATT-12.3, W5 and N4 items for the same files. Owner: QA Engineer, first step the Test Reviewer's verdict, as for R4.
- **The questions:**
  - **A fields check that runs one way.** `server/tests/contracts/requestEnforcement.test.ts:241-250` holds each entry's `fields` to the contract's properties in one direction: every field must be a property. A property the contract's schema has and the entry lacks goes unprobed without failing, for example a key added to `itemMoveSchema`'s intersection outside `itemMoveFieldsSchema.shape`. The header (lines 4-5) says the probe "covers every typed field".
  - **A list matched by schema name.** The list is matched to the contract by schema name, not by operation, so a body schema shared by two operations would leave the second route unprobed. The contract has 24 body-taking operations with 24 distinct body schemas today.
  - **`pathOf` can quietly send a missing target.** `requestEnforcement.test.ts:281-296` picks the fixture id by a path prefix. When `exists` is true and no prefix matches, it puts `missing` in the path, so a "(a target that exists)" test (lines 309 and 335) sends the same requests as its "no such target" twin and still passes. Every body-taking path with a parameter matches a prefix today. A guard (throw when `exists` is true and a `{param}` matched no prefix) would keep a future route honest.
  - **The MCP comparison reads `type` off a nullable argument.** `server/tests/contracts/mcpTools.test.ts:146-147` and `:249` read the argument's JSON Schema `type`, which is undefined for a nullable argument (Zod emits `anyOf`). No tool advertises one today. It belongs beside the W5 item already there, which is about the same `compare`.

**Optional, if you want them kept past the audit** (a Watch List item loses its home when this report is archived):
- **The worker ceiling of 4 is set twice** (W2: `DEFAULT_WORKERS` in `tests/helpers/slots.ts` and `AREA_MAX_WORKERS` in `workers.mts`). The Duplication pass says to share it if the side-by-side runner change goes ahead, since that change couples the two anyway. That change is already this plan's third Left for later item, so one sentence there would carry it.
- **`check:e2e-areas` can't see a test whose title is a variable** (W3). No such test exists today. If you want the gate to say so, it is this story's own check, so its Open questions, addressed to the Architect, would be the place.

---

## Watch List

**W1. `scripts/check-docs/extract.mts` (375 lines) owns two concepts, and its test file mirrors the split** `[File Responsibility T]`
- Lines 1-271 extract the checkable text and ignore markers (what `check-docs` consumes). Lines 273-375 read test declarations (`testDeclarations`, `tagsOf`, `isTitle`, `openingsOf`, `SKIP_MEMBERS`, `NOT_DECLARATIONS`, `MAX_OPENINGS`), used by `scripts/report-catalog/` and the reachability check, so two tools import from `check-docs/` for something that isn't doc checking. The halves share only `calleeParts` and `TEST_CALLEES`. This range's 16 changed lines sit entirely in the declaration half. `extract.test.mts` (374 lines) splits the same way, at line 241.
- **If done:** move lines 273-375 to `scripts/report-catalog/testDeclarations.mts` (importing an exported `calleeParts`), and the test's matching half with it. Worth doing the next time `testDeclarations` gains a field or the catalog report is reworked.

**W2. The machine's worker ceiling, 4, is set in two places, with its reasoning written twice** `[Duplication & Abstraction E2E]`
- `tests/helpers/slots.ts:9-14` (`DEFAULT_WORKERS`) and `scripts/e2e-run/workers.mts:1-6` (`AREA_MAX_WORKERS`). Both mean the most workers that pay off here, and both comments carry measurements ("17% faster on four than three"; smoke "slower on four", "two is as fast as three"). They agree today and each has one owner. `scripts/` is an ESM project that imports nothing from `tests/`, a CommonJS one, so sharing one integer means bridging the two.
- **Cheap step now:** an "also read by" note at each constant, and drop the smoke clause from `slots.ts:11`, since only `workers.mts` sets smoke's count. Otherwise do it with the side-by-side runner change. A re-tune also touches `testing-strategy.md:18` and `AGENTS.md:291-292`.

**W3. `check:e2e-areas` can't see a test whose title is a variable** `[Correctness & Security T]`
- `scripts/check-docs/extract.mts:306` and `:339-348`. `isTitle` drops `for (const c of cases) test(c.title, …)`, so `reachabilityFindings` never sees it, though Playwright lists and runs it, possibly with no area reaching it. No such test exists in `tests/` today. **Fix:** treat a test-shaped call as a declaration when its first argument isn't a title but its last is a function; keep `test.skip(true, '…')`, `test.slow()` and `test.setTimeout(n)` out. `countTests` would start counting such tests.

**W4. `main.mts` drops a spawn's error and clears one of Playwright's two JSON-output variables** `[Correctness & Security T]`
- `scripts/e2e-run/main.mts:26-27`, `:33-39`: `result.error` is discarded, so a failed spawn returns 1 with its cause never shown, and an ENOBUFS listing throws `playwright --list failed` without saying why. **Fix:** `if (result.error) throw result.error;` in both callbacks. Also `:30-32` deletes `PLAYWRIGHT_JSON_OUTPUT_NAME` only; Playwright reads `PLAYWRIGHT_JSON_OUTPUT_FILE` first (`runner/index.js:1495`), so with that set the listing overwrites the caller's evidence file and `parseListing` throws "no JSON". The repo's convention is `_NAME`, which is why it hasn't bitten. Delete `_FILE` too, one line. Can ride along with #1.

**W5. The smoke tag is matched as a bare substring, while area tags are matched as whole words** `[Duplication & Abstraction T]`
- `scripts/e2e-run/run.mts:12` (`SMOKE_GREP = '@smoke'`, used at 41 and 56) and `grep.mts:28` (`(?![\w-])`). `grep.mts`'s header says a tag is matched only as a whole word. No `@smoke…` tag exists today. **Fix:** a `tagPattern(tag)` helper in `grep.mts`, used for both; the `--grep=@smoke` literals in `run.test.mts` (39, 54, 68, 70, 128) change with it. Can ride along with #3.

**W6. The IDs a test carries, and two small slices, are worked out inline more than once** `[Duplication & Abstraction T]`
- `[...declaration.within, declaration].flatMap(link => link.openings.flatMap(leadingIds))` is in `scripts/e2e-run/reachability.mts:48` and `:58` and `scripts/report-catalog/carriers.mts:36`. `reachability.mts`'s header says it reads IDs "as the catalog report reads them", but `carriers.mts` doesn't point back. **Fix:** export `carriedIds(declaration)` from `carriers.mts`.
- The case-ID prefix `id.slice(0, id.indexOf('-'))` is at `repoIndex.mts:57` and `reachability.mts:31` and `:60`; an area tag's folder `tag.slice(AREA_TAG_PREFIX.length)` is at `reachability.mts:53` and `:59`, and the tag is built separately at `grep.mts:28`. **Fix:** a `casePrefix(id)` beside `CASE_ID`, and an `areaTag(area)` and `folderOfTag(tag)` pair in `areas.mts`. Can ride along with #10 and #11.

**W7. The fixture that builds a `TestFile` from source text is in three test files** `[Duplication & Abstraction T]`
- `scripts/report-catalog/carriers.test.mts:7-10`, `checks.test.mts:111-114` and `scripts/e2e-run/reachability.test.mts:13-16`; `sources.mts:46-49` builds the same shape from disk. **Fix:** export `testFileOf(path, text)` from `sources.mts`, have `readTests` map through it, and have the tests call it. TypeScript would catch a new required field, so the risk is low.

**W8. `args.test.mts` casts its error results inline, and holds `areas.mts`'s tests** `[Duplication & Abstraction T + File Responsibility T]`
- `scripts/e2e-run/args.test.mts:34-38` has five `(parseArgs(...) as { error: string }).error` casts, where `check-docs/args.test.mts:50-54`, `report-catalog/args.test.mts:65-69` and `audit-scope/args.test.mts:47-51` each define a local `errorOf` that also asserts the parse failed. Lines 42-66 (`resolveName`) test `areas.mts`, which has no test file of its own. **Fix:** the same four-line `errorOf`, and an `areas.test.mts` for that block, when `areas.mts` next changes.

**W9. `requestEnforcement.test.ts` (350 lines) holds four things** `[File Responsibility server]`
- The `requests` table (lines 31-216), the list-integrity block (218-251), the typed-field probe (253-277) and the body-as-a-whole probe (279-349). They aren't tangled: the body probe shares only imports with the rest. Two clean seams, following the directory's convention (`compatibilityCases.ts` and `workflowCases.ts` are data files a harness reads): the table to `requestEnforcementCases.ts` (about 185 lines), and the body probe to its own file. No split now: `AGENTS.md` describes this as one suite. Do the table split the next time a write schema is added.

**W10. Each `requests` entry restates what the contract already holds, and the body-bearing filter is written twice** `[Duplication & Abstraction server]`
- `requestEnforcement.test.ts:12-26`, `:40-216`, `:235-251`, `:281-296`. Each of the 24 entries names its schema twice (`schemaName` and the Zod schema whose `.shape` gives `fields`) and restates its method, path and target fixture. A stale pair fails loudly (a 404 where the test expects a 400), so nothing drifts silently. **Consolidation:** key the list by schema name with only `base` and `fixture`, and take method, path and fields from `contractOperations` and `contractSchemas`; that drops 15 schema imports and about 50 lines and makes a mismatched pair impossible. `:237` filters "operations that take a body" again, where the module-level `bodyBearing` at `:297` already holds it. Can ride along with #13's `pathOf` guard if a story takes it up.

---

## Covered by

None.

---

## Informational

- **I1. The post-audit fixes do what they set out to do** `[Correctness S1, S1t, E2E and T; Duplication E2E and T; Drift E2E, C2 and T]`. The workflow create's 409 now runs after every field check (`routes/workflows.ts:157-163`), still before the transaction, and the three renamed corpus cases and their snapshots agree. `create_item` forwards a `type` that isn't a string, and the API's 400 reaches the agent. The dead default on the move route never ran. `isAttached`'s message is the shared one. The contract descriptions for `ItemCreate.isAttached` and `AttachmentCreate.metadata` match the code, and the generated copies match the schemas. The scenario now creates its own item type through `seedItemType` and the reset deletes it, so no spec writes to a seeded type and the hand-written restore could go. The decompression 500 that `operationInventory.test.ts` now names is tracked in API Request Hardening.
- **I2. The harness passes found nothing in `tests/helpers/slots.ts` or `AGENTS.md`'s runner text** `[Correctness E2E, Drift E2E, Drift S1]`. Every claim in `AGENTS.md` lines 282-294 and `testing-strategy.md` lines 10, 11, 18, 19, 22 and 41 matches the code. Nothing reads a worker count except through `workerCount()`. Two small wording notes, not findings, because neither is wrong: `slots.ts`'s header names four consumers and omits `tests/ui/worker-isolation.spec.ts`, and `AGENTS.md`'s repo layout lists `scripts/` as "(check-docs, audit-scope)", where `e2e-run` and `report-catalog` also live. The second would need your approval to edit.
- **I3. A leftover `server/data/test-4.db` from an earlier five-worker run now stays until a run uses five workers again** `[Correctness E2E]`. Harmless: the file is gitignored and no default run opens slot 4.
- **I4. A computed title or tag counts as reaching an area if any one branch does, and a misspelled area tag on a `describe` is reported once for it and again for every test inside** `[Correctness T]`. `tagsOf` also collects a condition's string operands as tags (for example `'last'` and `'up'` at `drag-7-modal-hold.spec.ts:574`), but only `@area-` strings are read. Every computed title in `tests/` carries an area ID in each branch and every area tag is unconditional. Checking unknown tags against `declaration.tags` only would stop the repeats (`reachability.mts:49-55`).
- **I5. `check-reachability.mts` runs two checks, and its name covers one** `[File Responsibility T]`. Its header says so. A naming question, not a split.
- **I6. Considered and judged not worth doing** `[Duplication T and E2E, File Responsibility T and server]`. The hand-kept `AREAS` table (`areaTableFindings` already holds it to the catalog in `check`). The four `main.mts` entry points' small idioms (the `root` resolve, the error unwrap, the exit-2 path). `phaseEnv` and `workerCount` each deciding when `E2E_WORKERS` is unset, since they answer different questions and `workers.test.mts:36` pins the agreement. `PLAYWRIGHT_DIR = 'tests/'` mirroring `playwright.config.ts`'s `testDir`, which a comment records. `testTitles` and `testDeclarations` as two walkers (they share `calleeParts`). `test:e2e:serial`'s inline launcher staying apart from the runner, since serial forces 1 where `phaseEnv` lets a set count win. The attachment `metadata ? JSON.stringify(metadata) : null` also appearing in `activityLog.ts:24`, and the `isAttached` default described in both the schema and the MCP tool, which are written for different readers. `parseHierarchyShape`'s `isAttached` message override, which `firstFieldError` needs. Each `*Cases.ts` corpus declaring its own case factories. `workflowCases.ts` (301 lines), which is one concept, a case catalog. `seedItemType` and the item-type row type written inline twice in `seed.ts`.
- **I7. Already on record** `[Correctness S1]`. `routes/items.ts:273` and `:291` still write the raw `agentId` from the body, Informational I4 of the follow-ups audit. Nothing in this range changed it.

---

## Suggested order for the Fix Now batches

The harness findings are all in `scripts/e2e-run/` and its tests, so they travel together; the fix-batch findings are comment wording and one route.

1. **Batch 1, the runner's behavior (#1, #2, #3).** `run.mts`, `main.mts` and `run.test.mts`, with W4 and W5 riding along. Two decisions first: whether `parseArgs` refuses a passthrough `-g`, `--grep`, `-G` and `--grep-invert` (#3), and whether smoke gets `--pass-with-no-tests` too (#1). Gate: `npm run check`, then the stop's E2E run (`test:e2e:smoke` and the areas the batch touched, which here is `npm run test:e2e:area` for one small area).
2. **Batch 2, the shared grammar and the copies (#10, #11, #12).** `repoIndex.mts`, `grep.mts`, `areas.mts`, `check-reachability.mts` and `routes/items.ts`, with W6 riding along. #12 touches app code, so it takes the smoke run.
3. **Batch 3, the comment, header and title fixes (#4 to #9)**, one line each in nine places. No regeneration is needed: none touches a schema description.

Each batch runs `/code-review`, then `npm run check`, then a stop for your review and commit.

---

## Close-out

| # | Required finding | Disposition |
|---|---|---|
| 1 | Zero-match listing crashes the area run | Fixed, Batch 4a. Not as proposed: Nathan ruled no run gets `--pass-with-no-tests`, so names that select no runnable test exit 2 before smoke; an area whose tests are all smoke's runs smoke alone |
| 2 | Logged worker counts ignore a set `E2E_WORKERS` | Fixed, Batch 4a |
| 3 | Listing and run order the caller's arguments differently | Fixed, Batch 4a: both are built from one argument list, and `parseArgs` refuses a grep (Nathan) |
| 4 | `grep.mts` header: "opens with" and tag placement | Fixed, Batch 4b |
| 5 | `args.mts` header: `--only` "wherever it is" | Fixed, Batch 4a |
| 6 | `schemas/items.ts` header names `parseField` | Fixed, Batch 4c |
| 7 | `create_item` comment and test title: a `type` left out | Fixed, Batch 4c |
| 8 | `parseParity.test.ts`: "a near miss" | Fixed, Batch 4c |
| 9 | `mcpTools.test.ts:86-87`: "listed by the route's own behavior" | Fixed, Batch 4c |
| 10 | Case-ID grammar written three times | Fixed, Batch 4b |
| 11 | `check-reachability.mts` recomputes `countTests` | Fixed, Batch 4b |
| 12 | Move route's two hand-written 400s | Fixed, Batch 4b |
| 13 | Test Reviewer questions for the QA Engineer (route to API Test Hardening) | Deferred to [API Test Hardening](../planning/tech-debt-stories/deferrals/api-test-hardening.md)'s Inbound deferrals, which names it |
