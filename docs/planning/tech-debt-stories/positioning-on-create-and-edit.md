# Positioning on Create and Edit

**Type:** tech-debt story. If its answer changes what a write accepts, it closes by the full story-done checklist, audit included, and updates the API contract migration's schemas afterward · **Written:** 2026-10-05 by the Test Planner, at Nathan's request · **Revised:** 2026-10-22 by the Architect: widened to two position values at Nathan's direction, with eight of A6's open questions carried in · **Revised:** 2026-10-30 by the Architect: separate behavior redesign from the compatibility-preserving API contract migration · **Revised:** 2026-11-12 by the Architect: the two-position half moved to Epic 4 as its Story 3, at Nathan's direction, with the questions that depend on it (Amendments) · **Sequenced:** not yet. It's independent of describing the API's current behavior with schemas; its approved behavior changes update those contracts afterward. Epic 4's Story 1 follows it for the fields it adds · **Ready for:** grooming

## Goal

Decide how a create and an edit treat an item's position, then state that in the wiki and the API.

**What's known:**
- **A move refuses a final position.** When a body for `PATCH /items/:id/move` names `position`, it gets a 400 whose message says to name an anchor and side instead (TC-2.32).
- **A create or an edit ignores one.** `POST /items` and `PUT /items/:id` accept a body that names `position`, and drop the field. A5b's closing Reconciler run noticed this (`docs/archive/test-reconciliation-a5b.md`, under Candidate New Cases).
- **The wiki allows both behaviors.** wiki positioning §2: "The API takes no final position from any caller", and no endpoint sets positions outright. Ignoring a position meets that rule, so neither behavior is a bug.
- **Nathan's ruling (2026-10-05):** ignoring the field is acceptable for now. This story is for thinking it through, not a fix.

**The question, in Nathan's words:** "whether they ought to directly assign a position instead of taking relative params like anchor+side from which the position gets calculated."

**Projects are in scope too.** Item and project positions share one anchor-and-side layer (root `AGENTS.md`, "One position math layer"), and their tree operations are kept symmetrical. Whatever is decided for items' create and edit applies to projects' as well.

**Out of scope:**
- the move's refusal of a final position, which wiki positioning §2 and TC-2.32 settle;
- the resolution math itself: wiki positioning §3's coarsest fit and its fallbacks, and §6's reindex;
- an item's second stored position, among all its siblings. That's Epic 4's Story 3 ([`epic-4-roadmap.md`](../epic-4-stories/epic-4-roadmap.md), Q23–Q28). It decides which position a create or an edit sets, once this story has decided whether they set one at all;
- which write may name a status or a kind. Those fields are Epic 4's Story 1's, and it follows Decision 4's answer.

## Inbound deferrals

From the API contract framework spike, Batch 4 (2026-10-30): this story retains move-shape symmetry, dual-position design and create/edit placement decisions. The pilot preserved `anchorId`/`side` for items and `prevId`/`nextId` for projects; it did not choose a unified shape. The API migration is no longer required to wait for this redesign. [Compatibility follow-ups CF1 and CF4](../api-contract-migration/api-contract-compatibility-follow-ups.md) distinguish the unused-neighbor ruling and existing `positionScope` optionality from technical schema adoption. Preserve Nathan's existing optionality decision until this story intentionally revisits it.

Carried in from A6's plan (`a6-audit-guidance-and-first-run.md`, Open questions) on 2026-10-22, at Nathan's direction. Each is a question this story's answers change, so answering it before them would mean answering it twice.

*From the A6 first-run audit's report (`docs/audits/code-quality-audit-a6.md`, 2026-10-07):*
- **For the PO: "or none" in item-attachment §2a.** It says an Attached write "may name the parent's workphase, or none". The code refuses an explicit `workphaseId: null` for an Attached item whose parent has a workphase. If "none" means "omitted", nothing changes. *Why here:* Decision 4 covers the same paragraph's `workphaseId: null` sentence, and which writes can name a workphase. *Since then:* the API contract migration's OQ5 is the same question. Its triage (2026-11-20) sent OQ5 to Epic 4's Story 1, whose G10 (an attached item holds no workphase) settles it. So only Decision 4's half stays here: which writes can name a workphase at all.

From the API contract migration's post-migration triage (Nathan, 2026-11-20). Each is current behavior the migration preserved and captured. The full entries are in [the migration's open questions](../api-contract-migration/open-questions.md) and its [post-migration decisions story](../api-contract-migration/api-contract-compatibility-follow-ups.md).
- **CF1: a project move's unused `nextId`, beyond naming a row.** When a move names both neighbors, `prevId` places the project and `nextId` isn't used. The migration's post-migration story (Batch 4) makes an unused `nextId` that names no row a 400, by wiki api-standards §2.4 and §7 and the PO's reading that it's still a reference (wiki row-references §1). What's left here is whether an unused `nextId` that names a project must also agree with `prevId`: be its current successor in the resulting scope, or at least a sibling there (`routes/projects.ts`; the both-neighbor cases in `server/tests/contracts/compatibilityCases.ts`). *Why here:* it's move-shape symmetry, Decision 1's ground.
- **OQ4: a neighbor named as `null`.** An item move with `{anchorId: null, side: 'after'}` is a 400 ("anchorId does not reference an existing item"). A project move with `{prevId: null, nextId: null}` appends. The corpus's "item null anchor is not omission" and "TREE-6.2: project both null neighbors append" pin both, as do `projects.test.ts`'s TREE-6.2 and TREE-6.7 tests. *Why here:* one meaning for both trees, decided with CF1.

## Decisions

None yet. To groom:

1. **What each write takes today.** Grooming establishes this first. For `POST /items`, `PUT /items/:id`, and the projects' create and edit, it checks:
   - whether each write takes an anchor and side;
   - what each one does with a `position`.
2. **Whether a create or an edit should take a final position.** That would reverse wiki positioning §2's rule. That section gives its reason: a client's view can be narrower than the true order, so a number computed from it can jump past a neighbor the client never saw. A reversal needs an answer to that, so the PO rules on it, with the wiki.
3. **Whether a create or an edit should place an item at all,** or leave placement to the move. Today a create with no anchor goes after its scope's true last item (wiki positioning §3's step 5, TC-2.6).
4. **What a write does with a field it doesn't take.** Wiki api-standards §2.2 sets the default: a write ignores a field it doesn't read, as a create and an edit do today. The move's refusal of a `position` is a feature's stated exception (wiki positioning §2). What's left is whether a create or an edit makes the same exception for `position`, and which writes take a workphase, a status or a kind. The behavior-preserving API migration encodes the current answer. Any approved change here must then update its schemas, consumer contracts and deliberate behavioral expectations. The MCP tools that wrap these routes follow the approved answer without gaining new capabilities as a side effect.
   - **Position isn't the only such field.** `PUT /items/:id` ignores a `workphaseId`, so on an edit only a move can name one (the Coder and the Reconciler, at A5b's close). wiki item-attachment §2a's sentence "A write that names `workphaseId: null` is accepted and leaves the item with no workphase" reads as if any write could, but an edit that names `null` gets "where it was shown" instead.
   - **That leaves a message wrinkle.** Suppose an edit detaches an item whose Card has no workphase. It's refused with wiki item-attachment §2a's message, and the message's first way out is to name a workphase in the same write, which an edit can't do.
   - **Epic 4 adds two more such fields,** a status and a kind. Its Story 1 says which write may name each, by this decision's answer.

## Work, in batches

None of its own. The API contract epic's Story 2 builds the answer, in its items and projects batch.

## Code map

## Acceptance

## Open questions

## Amendments

- **2026-10-30:** API contract spike Batch 4 removes positioning redesign as a prerequisite for a compatibility-preserving schema migration. Added the receiving deferral for move symmetry/dual positions and CF1/CF4, preserved the existing optionality question, and clarified that approved behavior changes here update already-established contracts separately. No positioning decision or implementation changes in this amendment.

## Handoff

Whatever the decisions are, later work inherits them in these places:
- **The PO** states them in wiki positioning §2, and in item-attachment §2a for which writes can name a workphase. The PO also answers the carried-in PO questions.
- **The Test Planner** writes their cases. TC-2.32 covers only the move's refusal today.
- **The API contract epic's** items and projects schemas encode them.
- **Epic 4's Story 1** follows Decision 4 for a status and a kind, and its Story 3 decides which position a create or an edit sets.

## Amendments

- **2026-11-12 — the two-position half moved to Epic 4 (Nathan).** "Two position values" left this plan for [`epic-4-roadmap.md`](../epic-4-stories/epic-4-roadmap.md), as that epic's Story 3. Its direction and reasons are that roadmap's Group 6, and its decisions 5–9 are Q24–Q28 there. Story 9's note is Q23.
  - **Eight carried-in questions went with it,** to Story 3's Inbound: whether a workphase write discloses its reindex, a project move naming both `prevId` and `nextId`, item-positioning §2's third `"none"` case with TC-7.18, TC-3.4's setup, an anchor with two faults, TC-7.10, whether `Item.positionScope` becomes required, and epic-4-roadmap.md's note on dual position values.
  - **Two out-of-scope notes went too:** the active/done split, which that epic's group 1 rules, and a project's coming to use a different workflow, which is under its Q24.
  - **Why:** the status model decides which items hold a Free position, so the second value is decided after it and built between that epic's status stories and its Quick Item stories. What's left here is the half the API contract epic's schemas need first.
- **2026-11-20 — three items from the API contract migration's triage (Nathan).** CF1's current evidence, OQ4 and CF3's unknown fields joined the Inbound deferrals. The A6 "or none" question notes that the migration's OQ5, the same question, went to Epic 4's Story 1.
- **2026-11-21 — wiki api-standards answered three items here (Nathan).** The migration's post-migration story checked its deferred items against the PO's new page.
  - **Closed:** A6 batch 3d's "what a create refuses first", since wiki api-standards §7 makes each route's own reading order the rule, so entry points may differ and a create's anchor would take its place in that order. CF3's unknown fields closed too, since §2.2 makes ignoring a field a write doesn't read the rule.
  - **CF1 split:** its half about naming no row went to the post-migration story's Batch 4. Its half about agreeing with `prevId` stays, with OQ4.
  - **Decision 4 narrowed:** §2.2 sets its default, so what's left is `position` on a create or an edit, and which writes take a workphase, a status or a kind.
