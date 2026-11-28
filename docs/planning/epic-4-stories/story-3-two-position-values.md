# Epic 4 Story 3 — Item Ordering and Placement

**Type:** story · **Written:** 2026-11-20 by the Architect, as a placeholder · **Status:** placeholder; groomed when the epic reaches this story · **Sequenced:** after Stories 1 and 2 and the API contract epic ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

Decide whether an item needs one stored position or two. Keep one if a Free child's board order is sufficient wherever that child appears. Add a sibling position if users need to order all of a parent's children by hand independently of the board. Either model supports Story 1's shared Backlog and Active order (G20).

Apply the chosen model to placement writes and to the lists that read them (Q24–Q27). If a second value is chosen, Q28 determines how existing items receive it.

The roadmap's Story 3 entry holds the story's scope, what's out of it, and the Inbound carried in with it from the positioning story and A6. Those move here when the plan is groomed. Until then this file holds what was routed to the story after the roadmap was written.

## Inbound deferrals

**From Positioning on Create and Edit, Decisions 1–3.** Items and projects use the same placement contract under either answer to Q23.

- A create can name `anchorId` and `side` or use its ordinary default. An update can edit details and hierarchy. Move is the operation for deliberately reordering an existing entry. Creates and updates ignore a supplied numeric `position` under wiki api-standards §2.2. Moves return 400 for it.
- A move requires an explicit instruction. Project moves adopt the same single neighbor and side as item moves. Update the sidebar, Bruno examples, Zod contracts, and affected tests together, including the cases for the old `prevId` and `nextId` pair (CF1) and null neighbors (OQ4). The server resolves the number in the resulting scope.

From the API contract migration's post-migration triage (Nathan, 2026-11-20). Each is current behavior the migration preserved and captured. The full entries are in [the migration's open questions](../api-contract-migration/open-questions.md).

- **OQ8: a reindex bumps `updatedAt` on every row in its scope,** including rows it leaves at the same number (`server/src/lib/positionResolver.ts`, the reindex). The TC-5.2 and TREE-4.5 corpus snapshots pin it. The PO decides whether `updatedAt` means "the row's content changed" or "the row was written". If items gain a second order, the answer applies when either order reindexes. The UI doesn't show `updatedAt`.

## Approach and phases

Start grooming with Q23. For example, should two Free siblings be able to appear as A, B in the parent's Sheet and B, A on the board? The answer determines whether the writes and reads need to distinguish two orders.

## Code map

## Amendments

- **2026-11-21:** Q5 left this story. Nathan retired the legacy scope array, `scopeWorkphaseIds`, in the API contract migration's post-migration story (its Batch 4): nothing sends it, and wiki api-standards' type rule reaches it. OQ8 stays.
- **2026-11-28 — Nathan reopened the storage choice.** Keeping the single position and adding an independent sibling position are both options for this story. Stories 1 and 2 can proceed with the current value.

## Open questions

- **For Nathan:** Q23, whether independent manual ordering among siblings justifies a second position.
- **For Nathan, under Q27:** how should a caller explicitly request the end of the full destination order, and should the same form support the beginning? Today an empty project move appends. Decision 1 calls for an explicit instruction and rejects a supplied null anchor. Allowing `anchorId: null` with a valid `side` is one proposal that would revise that rule. A board drop at the edge of a nonempty, manually ordered group continues to name its first or last visible neighbor.
- **For the PO:** OQ8's meaning of `updatedAt`.

## Living-docs handoff

- **For the PO and Test Planner:** carry the placement decisions and Q27's eventual answer into wiki positioning §2, item-positioning and project-tree, and their item and project cases.
