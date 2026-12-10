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

- **OQ8: a reindex bumps `updatedAt` on every row in its scope,** including rows it leaves at the same number (`server/src/lib/positionResolver.ts:298-303`, `reindexPositionsInScope`). The compatibility corpus's snapshot pins it (`server/tests/contracts/__snapshots__/apiCompatibility.test.ts.snap:305-313` and `:2249-2266`), and no site comment says it's intended. The PO decides whether `updatedAt` means "the row's content changed" or "the row was written". If items gain a second order, the answer applies when either order reindexes. The Sheet shows it under the title (`client/src/components/ItemDetailPanel.tsx:317`, "Updated …"), so after a reindex every item in the scope reads "Updated just now". Epic 4 Story 2's code quality audit found it again (#30, Nathan, 2026-12-10). **Fix,** once the PO rules: write only a row whose position changed, or leave `updatedAt` alone in a reindex. **Level:** the wiki first. **Owner:** the PO, then the Coder.

From Epic 4 Story 2's plan, Triage, "Phase 7d, the weighing" (Nathan, 2026-12-09).

- **ATT-1.26's surface runs wait for this story's section order.** The case is `docs/test-plans/item-attachment/att-1-free-attached-state.md`, ATT-1.26: a reorder of Stub C within P's section, then P's status write, each saved with its answer held, and the answers let through in both orders, for both Givens. P's column, the list's order, and the done look on C, G and S stay right whichever answer lands first. Nathan approved `client/src/components/workflow/itemWriteReconciliation.test.ts`'s ATT-1.26 tests as its carrier, so the case doesn't wait on this entry. What waits is the surface proof: four runs, a drag reorder in P's section and P dragged to the Done column, each held with `tests/helpers/requestHarness.ts::holdNextWrite`, reading each row's done look through `tests/helpers/boardDragSurface.ts::doneLook`. They hang on the order a Card's list of Stubs reads (Q26), so they're written once this story settles it. **Level:** the code's tests. **Owner:** the QA Engineer.

From Epic 4 Story 2's code quality audit (Nathan, 2026-12-10).

- **"Append to this project's workflow order" is built three times** (#32): `server/src/lib/itemCreate.ts:89-96` (once per branch), `server/src/lib/itemHierarchy.ts:366-367` and `server/src/db/deepSeed.ts:229-234`. They agree today. This story defines creating beside a neighbor, which changes where a create lands, so sharing them first would mean doing it twice. **Fix:** an `appendToWorkflowOrder(projectId, tx, reindexed, excludeId?)` in `itemPositionScope.ts` that the three call. **Level:** code. **Owner:** the Coder.

## Approach and phases

Start grooming with Q23. For example, should two Free siblings be able to appear as A, B in the parent's Sheet and B, A on the board? The answer determines whether the writes and reads need to distinguish two orders.

## Code map

## Amendments

- **2026-11-21:** Q5 left this story. Nathan retired the legacy scope array, `scopeWorkphaseIds`, in the API contract migration's post-migration story (its Batch 4): nothing sends it, and wiki api-standards' type rule reaches it. OQ8 stays.
- **2026-11-28 — Nathan reopened the storage choice.** Keeping the single position and adding an independent sibling position are both options for this story. Stories 1 and 2 can proceed with the current value.
- **2026-12-09:** ATT-1.26's surface runs routed here from Story 2 (Nathan). They're in Inbound deferrals.
- **2026-12-10:** Story 2's audit #32 routed here (Nathan), in Inbound deferrals. Its #30 is OQ8, which now carries its evidence; OQ8's line saying the UI doesn't show `updatedAt` was wrong, since the Sheet shows it.

## Open questions

- **For Nathan:** Q23, whether independent manual ordering among siblings justifies a second position.
- **For Nathan, under Q27:** how should a caller explicitly request the end of the full destination order, and should the same form support the beginning? Today an empty project move appends. Decision 1 calls for an explicit instruction and rejects a supplied null anchor. Allowing `anchorId: null` with a valid `side` is one proposal that would revise that rule. A board drop at the edge of a nonempty, manually ordered group continues to name its first or last visible neighbor.
- **For the PO:** OQ8's meaning of `updatedAt`.

## Living-docs handoff

- **For the PO and Test Planner:** carry the placement decisions and Q27's eventual answer into wiki positioning §2, item-positioning and project-tree, and their item and project cases.
