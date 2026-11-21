# API Request Hardening

**Type:** tech-debt story, deferred. A fix changes what a route accepts, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-20 by the Architect, from the API contract migration's post-migration triage (Nathan) · **Status:** deferred; not scheduled · **Sequenced:** after the [post-migration decisions story](../../api-contract-migration/api-contract-compatibility-follow-ups.md), whose Batch 4 tightens the request schemas first, with a 400 for any field of the wrong type, and sets the pattern these follow

## Goal

Refuse, or treat consistently, the malformed requests that still get through after the post-migration story. A raw REST caller reaches each of them, and an agent reaches OQ17 through an item's title, since the MCP tools forward their arguments unchecked. The UI sends well-formed values here. Each was preserved and captured by the API contract migration, so a fix changes its capture on purpose.

Each item rated 4 in the triage: worth doing, but low priority. The rated-3 items of the same class were taken now instead, and so were OQ16 and OQ20 once Batch 4's type rule covered them. What's left is about content, not type: what a string may hold, what a reorder may contain, and what an assignment's entry says.

## Inbound deferrals

From the API contract migration's post-migration triage (Nathan, 2026-11-20). The full entries are in [the migration's open questions](../../api-contract-migration/open-questions.md).

- **OQ14: an agent-only edit logs "Assigned to unassigned".** `PUT /items/:id` with only `agentId` builds the text from `assigneeType`, which is still null; its metadata says `assigneeType: null` even when the stored type is `"agent"`, and an assignee-type-only edit logs `agentId: null` while keeping the stored agent (`routes/items.ts`, the assignment entry). The Sheet sends both fields, and no MCP tool exposes either. **For the PO:** whether the entry names the agent or the resulting assignment, and what its metadata means.
- **OQ17: names and titles are stored with their padding.** A project name of `"  Padded  "` passes the check, which trims only to decide whether the name is blank, and is stored with its spaces, on create and edit; an item's title and a workflow's name too (`routes/projects.ts`, `items.ts`, `workflows.ts`). An item type's name is trimmed. The UI trims before it sends. **For the PO:** whether a stored name or title is trimmed (wiki project-tree §8 defines a name and is silent on padding).
- **OQ18: names checked by truthiness, so an edit can blank one.** `POST /workflows`, `/workphases`, `/boards` and `/agents` refuse a missing or empty name by truthiness (a workflow's name of only spaces passes), and their edits store `name ?? stored`, so an empty string is stored where a create refuses it. An agent's edit stores an empty project or surface the same way. An attachment's type and label, and a label's name and color, are required by truthiness too. The UI refuses an empty name. **For the PO:** what a workflow's name is, and whether an edit refuses what a create refuses. Decide with OQ17.
- **OQ19: a reorder takes any ids.** `PATCH /workphases/reorder` and `PATCH /columns/reorder` check the list's shape and that every id names a row, and nothing else: an id from another workflow or board is reordered with the rest, a list may leave some out, repeat one or give two the same position, and an empty list answers 200 (`lib/reorder.ts`). A workphase reorder can leave a column broken (BCU-4.7 says so). The UI sends one workflow's or board's full list. An id that names no row is the post-migration story's Batch 4's: it moves from a 404 to a 400 (wiki api-standards §2.4). **For the PO:** what else a reorder may contain.

## Approach and phases

To be groomed when it's scheduled. The post-migration story's Batch 4 will have refused every field of the wrong type and settled CF2's and CF7's rules, so each item here is likely a schema or route change in that pattern, with its capture updated on purpose. OQ18's names are strings by then, so only the empty ones are left.

## Code map

## Amendments

- **2026-11-21:** OQ16 and OQ20 went back to the post-migration story's Batch 4 (Nathan), whose type rule refuses a body that isn't an object and a range end that isn't a string. OQ14, OQ17, OQ18 and OQ19 stay.
- **2026-11-21:** OQ19 notes that a reorder id naming no row moves to a 400 in Batch 4 (wiki api-standards §2.4). What else a reorder may contain stays here.

## Open questions

The PO's rulings, one per item above.

## Living-docs handoff
