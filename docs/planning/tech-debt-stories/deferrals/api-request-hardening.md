# API Request Hardening

**Type:** tech-debt story, deferred. A fix changes what a route accepts, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-20 by the Architect, from the API contract migration's post-migration triage (Nathan) · **Status:** deferred; not scheduled · **Sequenced:** after the [post-migration decisions story](../../api-contract-migration/api-contract-compatibility-follow-ups.md), whose taken-now items (CF2, CF7, OQ6 and OQ12) tighten the request schemas first and set the pattern these follow

## Goal

Refuse, or treat consistently, the malformed requests that still get through after the post-migration story. Only a raw REST caller reaches any of them: the UI sends well-formed values here, and no MCP tool exposes these fields or sends a malformed one. Each was preserved and captured by the API contract migration, so a fix changes its capture on purpose.

Each item rated 4 in the triage: worth doing, but low priority. The rated-3 items of the same class were taken now instead.

## Inbound deferrals

From the API contract migration's post-migration triage (Nathan, 2026-11-20). The full entries are in [the migration's open questions](../../api-contract-migration/open-questions.md).

- **OQ14: an agent-only edit logs "Assigned to unassigned".** `PUT /items/:id` with only `agentId` builds the text from `assigneeType`, which is still null; its metadata says `assigneeType: null` even when the stored type is `"agent"`, and an assignee-type-only edit logs `agentId: null` while keeping the stored agent (`routes/items.ts`, the assignment entry). The Sheet sends both fields, and no MCP tool exposes either. **For the PO:** whether the entry names the agent or the resulting assignment, and what its metadata means.
- **OQ16: an array body is a successful empty edit.** Every edit route (`PUT` on items, projects, workflows, workphases, boards, columns, agents and item types) answers `[]` with 200 and changes at most `updatedAt`, where the creates and reorders refuse it. The contract document describes each request as an object, so it rejects what these routes accept. **For the PO:** whether a body that isn't an object is refused everywhere (it pairs with CF2's malformed-body ruling, taken now).
- **OQ17: names and titles are stored with their padding.** A project name of `"  Padded  "` passes the check, which trims only to decide whether the name is blank, and is stored with its spaces, on create and edit; an item's title and a workflow's name too (`routes/projects.ts`, `items.ts`, `workflows.ts`). An item type's name is trimmed. The UI trims before it sends. **For the PO:** whether a stored name or title is trimmed (wiki project-tree §8 defines a name and is silent on padding).
- **OQ18: names checked by truthiness, so an edit can blank one.** `POST /workflows`, `/workphases`, `/boards` and `/agents` refuse a missing or empty name by truthiness (a workflow's name of only spaces passes), and their edits store `name ?? stored`, so an empty string is stored where a create refuses it. An agent's edit stores an empty project or surface the same way. An attachment's type and label, and a label's name and color, are required by truthiness too. The UI refuses an empty name. **For the PO:** what a workflow's name is, and whether an edit refuses what a create refuses. Decide with OQ17.
- **OQ19: a reorder takes any ids.** `PATCH /workphases/reorder` and `PATCH /columns/reorder` check the list's shape and that every id names a row, and nothing else: an id from another workflow or board is reordered with the rest, a list may leave some out, repeat one or give two the same position, and an empty list answers 200 (`lib/reorder.ts`). A workphase reorder can leave a column broken (BCU-4.7 says so). The UI sends one workflow's or board's full list. **For the PO:** what a reorder may contain.
- **OQ20: a column edit doesn't shape-check its range ends.** `PUT /columns/:id` passes `startWorkphaseId ?? stored` and `endWorkphaseId ?? stored` straight to the range check, so a number, an object or an array holding an id is refused as outside the board's workflow, not as a mistyped reference, and `null` keeps the stored end (`routes/columns.ts`, `lib/columnRanges.ts`). **For the PO:** whether an edit's references follow wiki row-references §1's order. It follows CF7's ruling, taken now.

## Approach and phases

To be groomed when it's scheduled. The post-migration story's taken-now batch will have tightened the request schemas for CF2, OQ6 and OQ12 and settled CF7's rule, so each item here is likely a schema or route change in that pattern, with its capture updated on purpose.

## Code map

## Amendments

## Open questions

The PO's rulings, one per item above.

## Living-docs handoff
