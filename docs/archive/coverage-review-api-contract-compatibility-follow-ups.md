## Tree

Reviewed tree: `5b03506952cd195a67e5f3dfc2e21ddc652a7c42`, commit `ddfe511609069bdd79e1597b8235963806ebbded`.

Range: `f3ddd662` → `ddfe5116`. This is the once-only cold coverage review. Prior verdicts were evidence, not rulings. No files were written and no tests were run.

Fixed green evidence:

- `tests/output/compatibility-close-surface.json`: 13 passed; no skipped, unexpected or flaky tests.
- `tests/output/compatibility-close-server.json`: 1,493 passed; none failed or pending.
- `tests/output/compatibility-b5-full.json`: Coder’s full Playwright record, 537 expected and 23 skipped; none unexpected or flaky.

The report does not reconstruct runtime or snapshot evidence.

## Coverage Mapping

The actual diff requires dissection of all 13 new Playwright tests and TREE-10.6’s changed Given. No existing case’s Then changed. The catalog adds 13 cases; the README and index edits change conventions or navigation, not case outcomes. No catalog-counting test or live ID was deleted.

The following file abbreviations apply only within this report:

- **Validation:** `tests/api/apiRequestValidation.spec.ts`
- **References:** `tests/api/apiRequestReferences.spec.ts`
- **Unread fields:** `tests/api/itemUnreadFields.spec.ts`

All new tests observe responses and independent public API reads. `readApiState` reads resource collections, workflow and board details, items and their children, activity, attachments, label links, notifications and templates. Its canonicalization removes incidental row-list order; these cases assert stored values, not list ordering. Setup helpers check successful requests, and `seedApiWriteScenario` independently establishes the relevant item hierarchy, workphases, projects and empty owner lists.

### Cases dissected

**ATT-12.1 — Automated. Proves the case.**

Validation, **“ATT-12.1: every body-taking operation refuses unreadable, missing and non-object bodies without writes”**.

The test enumerates all 24 setup operations, including every edit, both moves and both reorders. Each receives malformed JSON, JSON null, no body, non-JSON Content-Type, array, string, number and boolean. It asserts 400, JSON, exactly `Request body must be a JSON object`, and unchanged API-observed state after each attempt. This proves the body variants and the prohibition on arrays becoming empty edits or project appends.

**ATT-12.2 — Open. Test gap retained and deferred.**

Validation, **“ATT-12.2: an otherwise valid body over the size limit answers JSON 413 without writes”**.

The test sends an otherwise valid item-create payload and asserts 413, a nonempty JSON error and unchanged stored state. It constructs the oversize body using `101 * 1024` and establishes its precondition against `100 * 1024`. It does not read the configured server limit named by the Given. Consequently, it does not fully establish that Given under the review’s configured-value rule.

Nathan deferred this improvement to **API Test Hardening, Inbound deferrals, ATT-12.2**. That disposition removes the correction from this close’s blocking work; it does not prove the missing precondition. Keep the case Open and its Automation line `—`.

**ATT-12.3 — Automated. Proves the case.**

Validation, **“ATT-12.3: each read field refuses other JSON types without conversion, while strings and nullable fields retain their values”**.

For each setup write’s declared read fields, the test supplies forbidden `7` and null values. String and reference fields also receive objects and one-element arrays; boolean fields receive both boolean-looking strings, 0 and 1, as well as null. Refusals assert 400, JSON, the field and accepted type, exact boolean messages where required, and unchanged stored state.

The item title controls assert create 201/edit 200 and exact `"7"` in both response and independently fetched row. Nullable edit controls populate then clear each selected field and independently fetch the cleared value. The nullable move control confirms the initial workphase, clears it and independently reads null. These assertions cover the specified clearing behavior.

**ATT-12.4 — Automated. Proves the case.**

Unread fields, **“ATT-12.4: unread fields leave item create, edit and move results equal to omission”**.

Create uses unread `anchorId`, edit unread `workphaseId`, and move unread `projectId`. Each operation compares omission with `7`, null, object and array. It asserts the successful status, compares returned values with an independent item read, and compares the item’s declared behavioral values with omission, including parent, project, workphase, position and attachment. The starting item state is restored and asserted before every write. No unread field supplies one of the prohibited instructions.

**ATT-12.5 — Automated. Proves the case.**

References, **“ATT-12.5: missing attachment and label targets or item owners answer JSON 404 without writes”**.

All seven named requests are exercised: attachment create/list and label list under a missing item, missing attachment/label deletes, and link removal with either path row missing. Each asserts 404, JSON, an error identifying the relevant resource and unchanged stored state. The status assertions exclude successful empty lists and 204 deletes.

**ATT-12.6 — Automated. Proves the case.**

References, **“ATT-12.6: an existing empty item owner has 200 empty attachment and label lists”**.

Setup independently establishes the existing owner and its empty lists. The test confirms the owner again and reads both lists through `readApiJson`, which asserts 200; both bodies must equal `[]`.

**ATT-12.7 — Automated. Proves the case.**

References, **“ATT-12.7: an unknown or empty label body reference is a JSON 400 without assignment”**.

The test first confirms neither supplied reference names a label. For the unknown ID and empty string, it asserts 400, JSON, an error naming `labelId`, an independently empty assignment list and unchanged stored state.

**ATT-12.8 — Automated. Proves the case.**

References, **“ATT-12.8: removing an absent link between existing rows is an empty 204 and changes nothing”**.

Before deletion, independent reads establish the item, label and absent assignment. The response must be 204 with an empty body. Subsequent reads establish both rows still exist, their link remains absent and observed stored state is unchanged.

**ATT-12.9 — Automated. Proves the case.**

Validation, **“ATT-12.9: invalid bodies precede missing path targets, and earlier reference failures precede later field types”**.

For every setup operation with a path target or owner, an array against the missing target must yield the exact body 400; a valid object containing a mistyped field against that target must yield resource-identifying 404; the same mistyped field against the existing target must yield field/type 400. Item edit additionally requires exactly `title must be a string`.

The 15 reference/field pairs require the earlier reference’s missing-row error and exclude the later field’s type error. Every attempted refusal is followed by stored-state equality. Together these prove the named body/target/field precedence and earlier-field row-check precedence.

**BCU-6.1 — Automated. Proves the case.**

References, **“BCU-6.1: missing body owners refuse board and column creates with JSON 400 and no rows created”**.

The test confirms the missing workflow and board. Otherwise valid board/column create payloads retain valid range-end references. Both requests must answer 400 with JSON errors naming the owner field. Full observed-state equality proves neither the requested resource nor associated columns were created.

**BCU-6.2 — Automated. Proves the case.**

References, **“BCU-6.2: a missing reorder id refuses the whole workphase or column write without changing positions”**.

The test independently establishes workphase positions `[1, 2, 3]` and column positions `[1, 2]`. Each request combines entries that would swap existing rows with a missing ID. It asserts 400, JSON and a reference-identifying error. Stored-state equality includes the known positions and columns, excluding partial success.

**TREE-6.8 — Automated. Proves the case.**

References, **“TREE-6.8: a valid previous neighbor cannot hide an unknown or empty next neighbor”**.

Independent reads establish top-level projects A and X and establish that both next-reference alternatives name no project. Each move combines valid `prevId: A` with the unknown or empty `nextId`, then asserts 400, JSON and an error naming `nextId`. Independent project reads and full state comparison establish unchanged parent, position and other observed rows.

**TC-2.35 — Automated. Proves the case.**

Unread fields, **“TC-2.35: an unread scope field supplies no move intent and cannot change a supported move or its position”**.

The test independently confirms Free X in W1 at exactly `2.37`; setup establishes non-terminal W1 and W2 in the same workflow. Scope alone must yield 400 with JSON, missing-intent language and all four supported field names, with unchanged state.

For omission and all four named scope values beside `workphaseId: W2`, the test restores and independently asserts the Given before writing. Each successful response and subsequent item read must show W2, exactly `2.37`, and unchanged parent, project and attachment. Exact precision is required by the Then.

**TREE-10.6 — Open. Changed Given reopens coverage; test gap retained and deferred.**

`server/tests/routes/workflows.test.ts`, **“TREE-10.6: clones phases from an existing workflow when sourceWorkflowId is given”**.

The diff changes source-phase setup flags from numeric `1` to boolean `true`; it changes the Given and therefore requires dissection.

The test asserts create acceptance, expected phase names/order, notification and terminal flags, unchanged source phases and rename independence. However, the fetched source `before` is never asserted before the clone request. The clone settings are compared with requested constants, not observed source counterparts. The source-settings Given and “each with its counterpart’s settings” clause are therefore not fully established. Reading the source into an unasserted variable does not establish them.

Nathan deferred this improvement to **API Test Hardening, Inbound deferrals, TREE-10.6**. Preserve that routing while returning the case to Open and setting its Automation line to `—`. This is a dissection result for a changed test, not a proposed reopening of an untouched settled case.

### Settled footprint surveyed

The 30 unchanged ID-bearing compatibility captures carry 34 unique existing cases. They remain supplementary contract claims. Their catalog-counting carriers remain present; none of these captures or cases requires a fresh dissection or status change.

The following settled mappings remain **Automated**. Titles below identify the surveyed counting tests; shared carriers and their duplication remain standing.

| Cases | Surveyed file and title evidence |
|---|---|
| ATT-1.3, ATT-1.6 | `server/tests/routes/items.attached.test.ts`: “moving a parent cascades through attached children and grandchildren”; “a detached child keeps its workphase, position and completedAt through every move of its parent”; shared “a detached child halts the cascade for its whole branch” |
| ATT-1.8 | `server/tests/routes/items.hierarchy.test.ts`: “a move or an edit that would leave the flag on a parentless item is refused”; shared “reparent to root (parentId: null) clears the flag and re-resolves a workflow position” |
| ATT-3.11 | `server/tests/routes/items.hierarchy.test.ts`: “a top-level item reparented without the flag becomes a detached child, and keeps its position” |
| ATT-7.1 | `server/tests/routes/items.hierarchy.test.ts`: shared “detaches with placement into the workflow scope, keeping the parent” |
| ATT-7.7 | `server/tests/routes/items.attached.test.ts`: “reparenting to null while attached clears isAttached and keeps the workphase”; `server/tests/routes/items.hierarchy.test.ts`: the two “reparent to root” tests |
| ATT-9.1 | `server/tests/routes/items.workphase.test.ts`: “a move that leaves an item Attached cannot name a workphase other than its parent's”; “rejects a workphaseId that contradicts the parent an attached item inherits from; accepts a matching one” |
| ATT-9.4 | `server/tests/routes/items.workphase.test.ts`: “a detach that names no workphase leaves the item in the one it was shown in”; the shared hierarchy detach test; `tests/ui/attached-children.spec.ts`: “detaching a child via the detail panel keeps it in place when the parent moves” |
| ATT-9.5 | `server/tests/routes/items.workphase.test.ts`: “a reparent to root of an Attached item that names no workphase leaves it in the one it was shown in” |
| ATT-9.8 | `server/tests/routes/items.workphase.test.ts`: “a move can't leave a Free item in a workphase its project's workflow doesn't use” |
| ATT-9.11 | `server/tests/routes/items.workphase.test.ts`: “naming workphaseId: null leaves an item Free with no workphase, whatever it was shown in” |
| TC-2.5 | `server/tests/routes/items.positioning.test.ts`: repeated-prepend and “C before A” tests; `tests/api/itemRepositioningAttachedSiblings.spec.ts`: “C before A — becomes the new true first sibling” |
| TC-2.13 | `server/tests/routes/items.positioning.test.ts`: “GET returns positionScope = "attached-siblings" for an attached child” |
| TC-2.15 | `server/tests/routes/items.positioning.test.ts`: “GET returns positionScope = "none" for a done item” |
| TC-2.16 | `server/tests/routes/boards.test.ts`: “surfaces items whose workphase was deleted as invalidItems (Unknown status)” |
| TC-2.24 | `server/tests/routes/items.test.ts`: “a workphaseId-only move with no anchor keeps the item's existing position exactly unchanged”; `server/tests/routes/items.positioning.test.ts`: shared “an item with no position takes the append fallback when it is assigned a workphase” |
| TC-2.32 | `server/tests/routes/items.test.ts`: “a move that names a final position is refused, and no endpoint sets several outright” |
| TC-2.34 | `server/tests/routes/items.positioning.test.ts`: “an anchorId given as an empty string names no item, and a move is refused on either side, writing nothing” |
| TC-5.2 | `server/tests/routes/items.hierarchy.test.ts`: shared “PUT and POST disclose the same way” |
| TC-5.9 | `server/tests/routes/items.positioning.test.ts`: shared “reindexes every non-terminal workphase in the workflow together, in one coordinated pass, in their combined order” |
| TC-6.1, TC-6.3 | `server/tests/routes/items.positioning.test.ts`: terminal create/move tests; TC-6.3 additionally shares “detaching into a terminal workphase clears position and sets completedAt” |
| TC-6.2, TC-6.9 | `server/tests/routes/items.positioning.test.ts`: “moving out of a terminal workphase clears completedAt and assigns a fresh position”; TC-6.9 additionally has “a reopened done item takes the append fallback, not the position it had before” |
| TC-7.10 | `server/tests/routes/items.hierarchy.test.ts` and `server/tests/routes/items.positioning.test.ts`: resulting-scope, self-anchor, no-scope, attached-child and foreign-workflow refusal tests |
| TC-7.11 | `server/tests/routes/items.hierarchy.test.ts`: “validates the anchor against the resulting scope: a new sibling is accepted”; shared “attaches with placement: every field and the cascade land in one commit” |
| TC-7.18 | `server/tests/routes/items.crossProject.test.ts`: “an item a project move leaves in another workflow’s workphase shows in Unsorted, with no position scope”; existing supplementary internal carrier in `server/tests/lib/itemPositionScope.test.ts` |
| TREE-3.10 | `server/tests/routes/projects.test.ts`: “a parent given as an empty string names no project: a create, an edit and a move refuse it, and nothing changes” |
| TREE-4.5 | `server/tests/routes/projects.test.ts`: “a move that reindexes discloses every renumbered sibling, the moved project included” |
| TREE-6.1 | `server/tests/routes/projects.test.ts`: “a move places the project next to the sibling it names” |
| TREE-6.2 | `server/tests/routes/projects.test.ts`: “a move naming no neighbor places the project after its true last sibling, even under the same parent” |
| TREE-6.3 | `server/tests/routes/projects.test.ts`: “a neighbor the move can’t use is refused, and nothing changes” |
| TREE-6.5 | `server/tests/routes/projects.test.ts`: “a move naming the project itself as its neighbor is refused” |
| TREE-6.6 | `server/tests/routes/projects.test.ts`: “a move can’t name a position” |

This was a survey, not a clause-by-clause reconsideration of settled coverage. No additional reopening is proposed.

## Coverage Report Findings

The whole-catalog report contains no lost coverage, Manual case with a running carrier, stale Automation line, disagreeing statuses or unread catalog fields. No corrective writes arise from those mechanical findings.

Supported writes from this review:

- Set ATT-12.1, ATT-12.3–ATT-12.9, BCU-6.1, BCU-6.2, TREE-6.8 and TC-2.35 to Automated in both status locations.
- Write their Automation paths as identified in Coverage Mapping.
- Leave ATT-12.2 Open with `—`.
- Return TREE-10.6 to Open in both locations and replace its Automation path with `—`.
- Preserve the two gaps’ routing by case ID to API Test Hardening.

The TREE-10.6 status change records incomplete proof discovered by the required changed-Given dissection. It is separate from the coverage report’s “lost coverage” check, which correctly finds its running carrier.

## Stamps to Add

None. All 13 new Playwright tests already carry their case IDs. TREE-10.6 retains its ID for the deferred coverage work.

## Review Log Answers

- **ATT-12.1, ATT-12.3–ATT-12.9, BCU-6.1, BCU-6.2, TREE-6.8 and TC-2.35:** the prior “Proves” verdicts are independently sustained by this review’s dissection.
- **ATT-12.2:** the configured-limit gap remains. Nathan’s recorded deferral is carried to API Test Hardening by ATT-12.2; no correction or confirming pass is required to unblock this epic’s close. Coverage remains Open.
- **TREE-10.6:** the source-settings Given/comparison gap remains. Nathan’s recorded deferral is carried to API Test Hardening by TREE-10.6; coverage returns to Open.
- **TC-2.35 correction after the red run:** accepted. Restoring the exact position through the pin helper, then independently asserting it before each move, preserves the finalized Given and exact Then. No expected value or tolerance was weakened.
- **ATT-12.4 matrix reduction:** accepted. The final test retains each named operation and unread-value form.
- **ATT-12.3 nullable controls and item-type cleanup:** accepted. Independent clearing reads remain; cleanup does not replace an assertion.
- **TC-2.32 desk answer:** retained. Its Then and counting test remain unchanged; it stays settled Automated.
- **Held-off cases:** none.
- **Additional or declined mappings:** none recorded.
- **Approved costs:** Nathan approved all five Keep verdicts—ATT-12.1, ATT-12.3, ATT-12.9, BCU-6.2 and TC-2.35. Each repeated request/state comparison or precise setup buys a named clause. Preserve the approved tests and costs.
- **Prior Deferred section:** it raised no separate MVP finding. The subsequent two named deferrals remain effective.

## Proposed Internal Mappings (need approval)

None. The new coverage uses Playwright API surfaces, and TREE-10.6 is a route-surface test. Contract suites remain supplementary and are not proposed as counting replacements.

## Proposed Manual (need approval)

None. Neither deferred proof gap requires a Manual disposition.

## Proposed Reopenings (need approval)

None for untouched settled cases. TREE-10.6 already requires dissection because its Given changed; its resulting Open status is specified above.

## Gaps

1. **ATT-12.2:** the oversize-body test does not derive and assert its Given from the configured parser limit. Route by **ATT-12.2** to **API Test Hardening, Inbound deferrals**, QA owner, under Nathan’s recorded deferral.
2. **TREE-10.6:** the clone test does not assert observed source names/order/settings before cloning or compare counterpart settings against that observed source. Route by **TREE-10.6** to **API Test Hardening, Inbound deferrals**, Coder/QA owner, under Nathan’s recorded deferral.

No scope case lacks a carrier. No further missing unnamed variant is treated as a gap.

## Duplication

Reported without a removal judgment:

- New ATT-12.7 and BCU-6.1/BCU-6.2 surface coverage overlaps the existing unstamped label, board, column and workphase route checks whose expected statuses change from 404 to 400. Those route checks assert only portions of the broader cases.
- New body/type/precedence tests overlap `requestEnforcement.test.ts` and changed compatibility captures. The contract suites add schema/operation consistency and supplementary behavioral checks; they do not count again toward catalog coverage.
- TC-2.35’s position-preservation control overlaps settled TC-2.24 while proving a distinct unread-field rule.
- Existing multi-carrier mappings in the settled survey remain, including ATT-7.7, ATT-9.1, ATT-9.4, TC-2.5, TC-2.24, TC-6.9, TC-7.10, TC-7.11 and TC-7.18.
- The 30 unchanged stamped compatibility captures supplement their 34 settled cases. They neither add catalog coverage nor require reconciliation.

## Test Quality Concerns

The two material proof concerns are the named, deferred gaps; neither is converted into a passing coverage claim.

The new surface tests compare expected rule outcomes with API observations rather than reading back test-computed expectations. Their expected values agree with the Thens. Exact `2.37` is expressly named by TC-2.35; the known reorder positions establish that a partial write would be observable.

The contract oversize tests also construct payloads with literal sizes. They are supplementary and do not close ATT-12.2’s configured-limit gap.

No additional quality concern from the settled survey warrants a reopening proposal. No cost proposal supersedes Nathan’s five approved Keeps.

## Uncatalogued Tests

Actual changed-test classification, independently sorted from the range diff:

- **New counting surface tests:** the 13 Playwright tests dissected above.
- **Changed counting test Given:** TREE-10.6’s source flags change from numeric to boolean; dissected above.
- **Five changed unstamped route tests:** board create and column create’s “returns 400 for a non-existent …”; column/workphase reorder’s “returns 400 with missingIds when any … does not exist”; label assignment’s “returns 400 for a non-existent label”. Their changed expected values implement portions of api-standards §2.4 already covered by the new catalog cases. No additional stamp is needed.
- **New unstamped route scenario:** `server/tests/routes/items.test.ts`, “lists entries written in the same millisecond in the order they were inserted”. Candidate routing is below.
- **New internal grammar test:** `server/tests/lib/itemTree.test.ts`, “words a self-parent refusal with the right article for the row it names”. This pins message grammar, not a standalone business rule. Keep it uncatalogued.
- **Two new URL helper tests:** `server/tests/lib/urlPart.test.ts`, refusing `"."`/`".."` and preserving values merely containing dots. The module header identifies MCP URL-retargeting protection. These are uncatalogued internal adapter checks; no MCP-only case is proposed.
- **Contract suites:** changed compatibility cases and snapshots across resources; changed MCP forwarding, nullability, escaping and type-selection checks; operation-inventory exceptions; structural parse parity; expanded request enforcement. These are supplementary contract/consumer gates, not counting catalog surfaces.
- **Helpers:** new API state/scenario helpers and added checked seed helpers support the new tests. The compatibility fixture reset change and exported database-state observer are setup/observation changes, not new catalog scenarios.

The contract changes include substantive new inputs and changed expected statuses/messages. They are not classified as title-only edits merely because several capture names also changed.

## Candidate New Cases

- **Activity order for equal timestamps:** `server/tests/routes/items.test.ts`, “lists entries written in the same millisecond in the order they were inserted”, inserts entries with equal timestamps and IDs opposed to insertion order, then requires the API activity list to preserve insertion order. Wiki item-attachment §11a governs hierarchy activity entries but does not settle activity ordering or an equal-timestamp tie-break; the wiki search found no such ordering rule. This is a **Product Owner gap**, not a missing Planner case. Defer one line to **MVP Deferrals → Findings with no story yet**, under the outside-drag deferral destination. No case or PO ruling request belongs in this close.
- No MCP-only candidate is proposed for URL escaping, argument forwarding, nullability advertisement or type lookup.
- Further input variants and hardening beyond the captured scope remain deferred; their absence is not a coverage gap.

## Totals

Starting report: 501 cases in 46 suites; 445 Automated, 43 Open, 10 Manual, 1 Planned and 2 Pending PO.

Apply 12 Open → Automated changes and TREE-10.6 Automated → Open:

| Priority | Automated | Open | Manual | Planned | Pending PO | Total |
|---|---:|---:|---:|---:|---:|---:|
| P0 | 137 | 13 | 0 | 0 | 0 | 150 |
| P1 | 237 | 16 | 6 | 0 | 0 | 259 |
| P2 | 82 | 3 | 4 | 1 | 2 | 92 |
| **Total** | **456** | **32** | **10** | **1** | **2** | **501** |

ATT-12.2 and TREE-10.6 remain routed proof gaps under Nathan’s two recorded deferrals. No test is added, removed or newly stamped by this report.
