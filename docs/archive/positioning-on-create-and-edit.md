# Positioning on Create and Edit

**Type:** tech-debt story · **Written:** 2026-10-05 by the Test Planner, at Nathan's request · **Status:** design ready for Nathan's sign-off. The Epic 4 plans hold the remaining questions and implementation work. · **Sequenced:** design before Quick Items. The stories that change the endpoints update their contracts and close by the full story-done checklist, audit included.

## Goal

Decide how item and project writes treat position. Hand the approved behavior and remaining questions to the stories that update the wiki and the API.

**What's known:**
- **A move refuses a final position.** When a body for `PATCH /items/:id/move` names `position`, it gets a 400 whose message says to name an anchor and side instead (TC-2.32).
- **A create or an edit ignores one.** `POST /items` and `PUT /items/:id` accept a body that names `position`, and drop the field. A5b's closing Reconciler run noticed this (`docs/archive/test-reconciliation-a5b.md`, under Candidate New Cases).
- **The wiki allows both behaviors.** wiki positioning §2: "The API takes no final position from any caller", and no endpoint sets positions outright. Ignoring a position meets that rule, so neither behavior is a bug.

**The question, in Nathan's words:** "whether they ought to directly assign a position instead of taking relative params like anchor+side from which the position gets calculated."

**Projects are in scope too.** Item and project positions share one anchor-and-side layer (root `AGENTS.md`, "One position math layer"), and their tree operations are kept symmetrical. Whatever is decided for items' create and edit applies to projects' as well.

**Out of scope:**
- the move's refusal of a final position, which wiki positioning §2 and TC-2.32 settle;
- the resolution math itself: wiki positioning §3's coarsest fit and its fallbacks, and §6's reindex;
- whether to keep one stored item position or add a separate sibling position. Story 3 decides this before specifying how placement identifies its order. [Quick Items roadmap, Q23–Q28](../epic-4-stories/epic-4-roadmap.md#group-6--item-ordering-and-placement)
- which write may name a status or a kind. Those fields are Epic 4's Story 1's, and it follows Decision 4's answer.

## Inbound deferrals

The API contract framework spike preserved `anchorId`/`side` for items and `prevId`/`nextId` for projects. Decision 1 gives the two trees a shared request. Story 3's Q27 owns the response shape, including `positionScope` optionality. [Compatibility follow-ups CF1 and CF4](../../archive/api-contract-compatibility-follow-ups.md)

Carried in from A6's plan (`a6-audit-guidance-and-first-run.md`, Open questions) on 2026-10-22, at Nathan's direction. Each is a question this story's answers change, so answering it before them would mean answering it twice.

*From the A6 first-run audit's report (`docs/audits/code-quality-audit-a6.md`, 2026-10-07):*
- **For the PO: "or none" in item-attachment §2a.** It says an Attached write "may name the parent's workphase, or none". The code refuses an explicit `workphaseId: null` for an Attached item whose parent has a workphase. If "none" means "omitted", nothing changes. *Why here:* Decision 4 covers the same paragraph's `workphaseId: null` sentence, and which writes can name a workphase. *Since then:* the API contract migration's OQ5 is the same question. Its triage (2026-11-20) sent OQ5 to Epic 4's Story 1, whose G10 (an attached item holds no workphase) settles it. So only Decision 4's half stays here: which writes can name a workphase at all.

The migration's post-migration triage (Nathan, 2026-11-20) routed two questions about neighbors here. [Migration open questions](../../archive/open-questions.md) · [Compatibility follow-ups](../../archive/api-contract-compatibility-follow-ups.md)
- **CF1, two neighbors on a project move.** Today `prevId` places the project. A supplied `nextId` must name a project, even though its place is unused. Decision 1 gives the new request a single anchor, so there is no second neighbor to check for agreement. The build updates the sidebar, the Bruno example and the both-neighbor compatibility cases together.
- **OQ4, a null neighbor.** Today a null item anchor is a 400 and two null project neighbors append (TREE-6.2). Decision 1 gives a null anchor the same meaning on both trees. The explicit request for append is still open.

## Decisions

Nathan approved the following direction on 2026-11-27 and settled how create and update handle a supplied `position` on 2026-11-28.

1. **One neighbor for both trees.** Item moves already take `anchorId` and `side` (`before` or `after`). Project moves will use the same pair. The sidebar already computes this relation before translating it to `prevId` and `nextId`. Omit the anchor to name no neighbor. A supplied null anchor is a 400. A move requires an explicit instruction, so an empty project move will become a 400. Moving a project to the end must still be expressible.
2. **The server resolves every numeric position.** A view may hide the anchor's true next neighbor. Resolving the number on the server preserves the requested order in the full scope (wiki positioning §2).
   Item and project creates and updates ignore a supplied `position` under the ordinary unused-field rule (wiki api-standards §2.2). An otherwise valid write succeeds. Both move endpoints return 400 when the caller supplies `position` (wiki positioning §2).
3. **Create may place. Move may reorder.** Both creates will accept an optional neighbor and side and place the new entry in the same write. Omitting the neighbor keeps the ordinary create default, appending when the entry has an ordered scope. Both updates keep their existing role: editing details or hierarchy. A change of parent or attachment can itself change where the entry belongs. To request a specific place for an existing entry, use move.
4. **An item edit's detach refusal must offer a remedy the caller can use.** Today `PUT /items/:id` ignores `workphaseId`, even when its refusal says to supply one in the same write. The endpoint choice is open. G14 already allows a create to name a status, a workphase, both or neither.

## Work, in batches

The build split for sign-off is in the receiving plans. Story 1 settles the status and workphase write rules under D5. Story 3 builds the placement changes with Q25 and Q27. The shared neighbor request works with either storage choice. If Q23 adds a sibling position, Q27 also decides how the caller identifies the order to place in. Each build updates the Zod contracts, callers, Bruno examples and affected tests together. The MCP tools keep their existing capabilities unless their story explicitly adds one.

## Acceptance

Decisions 1–4 record the agreed behavior for both trees. Each remaining product question and the work to implement the decisions have a named home in an Epic 4 story plan.

Sign-off checks passed on 2026-11-28. Type-checking, lint and formatting passed in the workspace. All 3,000 unit tests passed on rerun outside the sandbox after a Windows account lookup blocked two server test processes.

## Open questions

Both questions have moved to their receiving plans:

- **Story 1, D5** owns whether update can supply a workphase on detach and which remedy its refusal offers. [Status model decisions](../epic-4-stories/story-1-status-model.md#phase-0--decisions)
- **Story 3, Q27** owns the explicit request for the end of the full order and the corresponding front-of-order option. [Item ordering and placement open questions](../epic-4-stories/story-3-two-position-values.md#open-questions)

## Handoff

Whatever the decisions are, later work inherits them in these places:
- **The PO** states them in wiki positioning §2, and in item-attachment §2a for which writes can name a workphase. The PO also answers the carried-in PO questions.
- **The Test Planner** writes their cases. TC-2.32 covers only the move's refusal today.
- **Story 1** applies Decision 4 to status and workphase. Story 5 uses the resulting write rules when it exposes Free Quick Item creation and conversion. The stored kind's timing still follows Q17.
- **Story 3** carries Decisions 1–3 in its Inbound deferrals, chooses one or two stored positions (Q23), and settles how each write affects the chosen order or orders (Q25, Q27).

## Amendments

- **2026-10-30:** API contract spike Batch 4 removes positioning redesign as a prerequisite for a compatibility-preserving schema migration. Added the receiving deferral for move symmetry/dual positions and CF1/CF4, preserved the existing optionality question, and clarified that approved behavior changes here update already-established contracts separately. No positioning decision or implementation changes in this amendment.
- **2026-11-12 — the two-position half moved to Epic 4 (Nathan).** "Two position values" left this plan for [`epic-4-roadmap.md`](../epic-4-stories/epic-4-roadmap.md), as that epic's Story 3. Its direction and reasons are that roadmap's Group 6, and its decisions 5–9 are Q24–Q28 there. Story 9's note is Q23.
  - **Eight carried-in questions went with it,** to Story 3's Inbound: whether a workphase write discloses its reindex, a project move naming both `prevId` and `nextId`, item-positioning §2's third `"none"` case with TC-7.18, TC-3.4's setup, an anchor with two faults, TC-7.10, whether `Item.positionScope` becomes required, and epic-4-roadmap.md's note on dual position values.
  - **Two out-of-scope notes went too:** the active/done split, which that epic's group 1 rules, and a project's coming to use a different workflow, which is under its Q24.
  - **Why:** the status model decides which items hold a Free position, so the second value is decided after it and built between that epic's status stories and its Quick Item stories. What's left here is the half the API contract epic's schemas need first.
- **2026-11-20 — three items from the API contract migration's triage (Nathan).** CF1's current evidence, OQ4 and CF3's unknown fields joined the Inbound deferrals. The A6 "or none" question notes that the migration's OQ5, the same question, went to Epic 4's Story 1.
- **2026-11-21 — wiki api-standards answered three items here (Nathan).** The migration's post-migration story checked its deferred items against the PO's new page.
  - **Closed:** A6 batch 3d's "what a create refuses first", since wiki api-standards §7 makes each route's own reading order the rule, so entry points may differ and a create's anchor would take its place in that order. CF3's unknown fields closed too, since §2.2 makes ignoring a field a write doesn't read the rule.
  - **CF1 split:** its half about naming no row went to the post-migration story's Batch 4. Its half about agreeing with `prevId` stays, with OQ4.
  - **Decision 4 narrowed:** §2.2 sets its default, so what's left is `position` on a create or an edit, and which writes take a workphase, a status or a kind.
- **2026-11-27 — Nathan approved the endpoint alignment.** Decisions 1–4 record the shared placement request, create and edit behavior, and the requirement for actionable detach errors. The Architect proposed Stories 1 and 3 for the build after checking their existing scope.
- **2026-11-28 — Nathan left one versus two stored item positions open until Story 3.** The placement handoff now covers both outcomes.
- **2026-11-28 — Nathan confirmed the existing create and update behavior.** Decision 2 closes the question about a supplied `position` by applying the ordinary unused-field rule to both trees.
- **2026-11-28 — Handoff checked for sign-off.** Story 1's D5 now names the detach question and Story 3's Q27 names explicit end placement. Both plans carry the work for the PO and Test Planner.
