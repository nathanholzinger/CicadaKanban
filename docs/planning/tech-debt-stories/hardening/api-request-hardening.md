# API Request Hardening

**Type:** hardening story. A fix changes what a route accepts, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-20 by the Architect, from the API contract migration's post-migration triage (Nathan) · **Status:** deferred; not scheduled · **Sequenced:** after the [post-migration decisions story](../../../archive/api-contract-compatibility-follow-ups.md), whose Batch 4 tightens the request schemas first, with a 400 for any field of the wrong type, and sets the pattern these follow

## Goal

Refuse, or treat consistently, the malformed requests that still get through after the post-migration story. A raw REST caller reaches each of them, and an agent reaches OQ17 through an item's title, since the MCP tools forward their arguments unchecked. The UI sends well-formed values here. Each was preserved and captured by the API contract migration, so a fix changes its capture on purpose.

Each item rated 4 in the triage: worth doing, but low priority. The rated-3 items of the same class were taken now instead, and so were OQ16 and OQ20 once Batch 4's type rule covered them. What's left is about content, not type: what a string may hold, what a reorder may contain, and what an assignment's entry says.

**It also takes the catch-up on wiki api-standards.** The two stories split the work this way:
- **The post-migration story's Batch 4 (now)** builds the rules for the items the migration captured. Those already reach every endpoint the rules change: every write's fields (OQ6, OQ12), a malformed body on every operation (CF2), and every list, delete and create that deviates (CF7). Its request probes, response checks and corpora prove each rule across the endpoints, with one test-plan case per rule.
- **This story (later)** takes what the rules reach beyond those items: anything no OQ captured, the probes Batch 4 doesn't need, and test-plan cases per resource if the Test Planner wants them.

## Inbound deferrals

From the API contract migration's post-migration triage (Nathan, 2026-11-20). The full entries are in [the migration's open questions](../../../archive/open-questions.md).

- **OQ14: an agent-only edit logs "Assigned to unassigned".** `PUT /items/:id` with only `agentId` builds the text from `assigneeType`, which is still null; its metadata says `assigneeType: null` even when the stored type is `"agent"`, and an assignee-type-only edit logs `agentId: null` while keeping the stored agent (`routes/items.ts`, the assignment entry). The Sheet sends both fields, and no MCP tool exposes either. **For the PO:** whether the entry names the agent or the resulting assignment, and what its metadata means.
- **OQ17: names and titles are stored with their padding.** A project name of `"  Padded  "` passes the check, which trims only to decide whether the name is blank, and is stored with its spaces, on create and edit; an item's title and a workflow's name too (`routes/projects.ts`, `items.ts`, `workflows.ts`). An item type's name is trimmed. The UI trims before it sends. **For the PO:** whether a stored name or title is trimmed (wiki project-tree §8 defines a name and is silent on padding).
- **OQ18: names checked by truthiness, so an edit can blank one.** `POST /workflows`, `/workphases`, `/boards` and `/agents` refuse a missing or empty name by truthiness (a workflow's name of only spaces passes), and their edits store `name ?? stored`, so an empty string is stored where a create refuses it. An agent's edit stores an empty project or surface the same way. An attachment's type and label, and a label's name and color, are required by truthiness too. The UI refuses an empty name. **For the PO:** what a workflow's name is, and whether an edit refuses what a create refuses. Decide with OQ17.
- **OQ19: a reorder takes any ids.** `PATCH /workphases/reorder` and `PATCH /columns/reorder` check the list's shape and that every id names a row, and nothing else: an id from another workflow or board is reordered with the rest, a list may leave some out, repeat one or give two the same position, and an empty list answers 200 (`lib/reorder.ts`). A workphase reorder can leave a column broken (BCU-4.7 says so). The UI sends one workflow's or board's full list. An id that names no row is the post-migration story's Batch 4's: it moves from a 404 to a 400 (wiki api-standards §2.4). **For the PO:** what else a reorder may contain.

From the post-migration story's Batch 4 scope (Nathan, 2026-11-21): the catch-up on wiki api-standards past the items the migration captured.
- **A path probe across every operation.** Batch 4's probes are driven by the schemas: a mistyped field, a `null` a field doesn't take, a body that isn't an object. Its path-id 404s rest on the corpora's captures of the operations CF7 listed. A probe that sends an id no row has to every operation with a path id, expecting a 404 (wiki api-standards §3), would prove §3 for every operation, the ones added later included. The rule's exceptions go in its list: removing a label link that isn't there is a 204.
- **A 500 that input can still reach, and nothing captured.** Wiki api-standards §5 says no input may produce one. Batch 4 fixes every one the migration captured. The epic-wide audit, which follows it, is the likeliest to find any left, and a finding there that isn't the epic's to fix comes here.
- **Test-plan cases per resource, if the Test Planner wants them.** Batch 4 suggests one case per rule, in a catalog that fits. Labels, attachments, agents and item types have no catalog of their own, so cases for them would need one.

From the post-migration story's Batch 4 close (Nathan, 2026-11-21): what a 500 and the JSON parser's refusals answer.
- **Which message a 500 sends.** Today the error handler answers `Internal server error` and logs the cause, and the two routes that catch their own failure name what failed (`routes/projects.ts`'s delete, `labels.ts`'s assignment). No 500 sends the error's own message. Nathan's ruling for now: either is acceptable, the generic message or the error's own. **To decide:** one way for every 500, or case by case. The error's own message tells a caller, such as an agent through the MCP tools, what went wrong; it can also carry SQL, a file path or a stack. Whatever's decided, a test-plan case and a surface test check only what the rule requires (for a 500, until then, any `error` message), and an internal test may pin what the code does.
- **A compressed body that won't decompress is a 500.** `Content-Encoding: gzip` with a body that isn't gzip: the JSON parser refuses it as a 400 marked safe to send ("incorrect header check"), but gives it no type, and `lib/requestBody.ts::bodyParserRefusal` recognizes the parser's refusals by a list of types, so the error handler logs it and answers 500. **Fix:** recognize a refusal by http-errors' `expose` flag with a 4xx status, keep the two messages the error handler words itself (`Request body must be a JSON object`, `Request body is too large`), and add the case to `server/tests/contracts/requestEnforcement.test.ts`'s body probe. Wiki api-standards §2.1 rules the answer, once the PO's update below is in.
- **The follow-ups of the PO's update to wiki api-standards.** Nathan had the PO add the parser's other refusals to §2.1 (a 415 for a charset or encoding it can't decode, the parser's 400 for a body it can't decompress or that ends early) and leave a 500's message open in §5. Any test-plan case, automation or code change the update calls for comes here, not to the post-migration story.

From Epic 4 Story 3's Phase 1 (Nathan, 2026-12-14): the common rule for `null`.
- **An audit of every existing endpoint against wiki api-standards §2.2's rule for `null`.** The rule says `null` means none wherever a field has a none, and is the wrong type where it doesn't. It was written as a Planned bullet without checking the code. For each field every write reads, the audit checks three things:
  - a stored value that can be none takes `null` as none, and leaving it out still keeps the value or takes its default;
  - a field no row stores takes `null` as left out wherever leaving it out is valid;
  - a value that's never none refuses `null` with a 400 that names the field's type.

  Fields whose page already rules on `null` need only a check against the code. Every other field is in the audit too, such as an item's title or assignment fields, a column's or board's fields, an agent's or an attachment's. A field that breaks the rule is a fix here, with its capture updated on purpose. The PO clears §2.2's marker when the audit and its fixes are done. A move's `anchorId` and `side` are Epic 4 Story 3's, which builds them.

From [Epic 4 Story 5's close](../../epic-4-stories/story-5-close.md) (Nathan, 2026-12-22), from its Triage: a review's suggestion to describe one field in the contract.
- **Whether `.describe()` gets a standard, or its suggestions are ignored.** This is an open question, not a fix. A review suggested a `.describe()` on the item edit's and move's `trackingMode`, so that the contract would state the exception its code comment states (`server/src/schemas/items.ts::hierarchyFieldsSchema`). Nathan left it as the comment.
  - **The case for a standard:** the schemas apply `.describe()` unevenly, and nothing writes down when to or checks it. Most request fields use it to state how they're sent: required or optional, the type, what leaving them out or sending null does, what they must name and what's refused, with a wiki pointer for a rule beyond that. Fourteen request fields have none, as of `b684f0e9`:
    - the item edit's and move's five hierarchy fields, which have a code comment instead;
    - the item create's `type`, `parentId`, `projectId` (a code comment), `agentId` and `workphaseId`;
    - the item edit's `agentId`;
    - a project's `parentId`, on its create, edit and move.
  - **The case against:** a describe may add little over a comment. The REST contract's main reader is the client's generated types. The MCP tools, which external agents read, carry their own descriptions, written by hand, and those already state `trackingMode`'s exception.
  - **To decide:** either a standard, or none.
    - **A standard** would be a guide line saying when a field gets one, describes for the fields above, a contract test that every request field has one, and how the MCP tools' copy relates to the REST one.
    - **No standard** means a review's or an audit's `.describe()` suggestion is ignored.

## Approach and phases

To be groomed when it's scheduled. The post-migration story's Batch 4 will have refused every field of the wrong type and settled CF2's and CF7's rules, so each item here is likely a schema or route change in that pattern, with its capture updated on purpose. OQ18's names are strings by then, so only the empty ones are left. The catch-up items are a probe, whatever the audit finds, and cases, so they can be scheduled apart from the content rulings. So can the parser's untyped refusal, a fix in one function.

## Code map

## Amendments

- **2026-11-21:** OQ16 and OQ20 went back to the post-migration story's Batch 4 (Nathan), whose type rule refuses a body that isn't an object and a range end that isn't a string. OQ14, OQ17, OQ18 and OQ19 stay.
- **2026-11-21:** OQ19 notes that a reorder id naming no row moves to a 400 in Batch 4 (wiki api-standards §2.4). What else a reorder may contain stays here.
- **2026-11-21:** Nathan kept the post-migration story to the items the migration captured, and sent the catch-up on wiki api-standards beyond them here: a path probe across every operation, any 500 that input can still reach and nothing captured, and per-resource cases if the Test Planner wants them. The Goal states the split.
- **2026-11-21:** Three items from the post-migration story's Batch 4 close (Nathan): which message a 500 sends, the parser's untyped refusal that answers 500, and the follow-ups of the PO's update to wiki api-standards §2.1 and §5.
- **2026-12-14:** The audit against wiki api-standards §2.2's common rule for `null` (Nathan, from Epic 4 Story 3's Phase 1), in Inbound deferrals.
- **2026-12-22:** Whether `.describe()` gets a standard (Nathan, from Epic 4 Story 5's close's Triage), in Inbound deferrals, as an open question.

## Open questions

- **For the PO:** the rulings, one per OQ above.
- **For Nathan:** whether a 500's own message may carry internals (SQL, a path, a stack); the wiki permits either message and says nothing on this.
- **For Nathan:** whether `.describe()` gets a standard, or its suggestions are ignored (Inbound deferrals, from Epic 4 Story 5's close).
- The catch-up items and the parser's untyped refusal need none: wiki api-standards rules them.

## Living-docs handoff

- **Wiki api-standards (the PO, 2026-11-21):** §2.1 now lists the parser's other refusals (415 for a charset or encoding it can't decode, 400 for a body that ends early or misses its Content-Length: both built; 400 for a compressed body that won't decompress: Planned, clear its marker when the fix lands). §5 says a 500 answers with an `error` message, the generic one or the cause's own, decided route by route (Nathan's ruling; no open question). What a case or test asserts of it is the testing strategy's. §1 notes the parser's refusals are §2.1's. The test-plan, test and code follow-ups are this story's.
