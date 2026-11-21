# Epic 4 Story 3 — Two Position Values

**Type:** story · **Written:** 2026-11-20 by the Architect, as a placeholder · **Status:** placeholder; groomed when the epic reaches this story · **Sequenced:** after Stories 1 and 2 and the API contract epic ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

An item holds two stored positions, one among all its siblings and one among its fellow Free items. Every write says which it sets, and every surface says which it reads. It builds the roadmap's Q23–Q28.

The roadmap's Story 3 entry holds the story's scope, what's out of it, and the Inbound carried in with it from the positioning story and A6. Those move here when the plan is groomed. Until then this file holds what was routed to the story after the roadmap was written.

## Inbound deferrals

From the API contract migration's post-migration triage (Nathan, 2026-11-20). Each is current behavior the migration preserved and captured. The full entries are in [the migration's open questions](../api-contract-migration/open-questions.md).

- **OQ8: a reindex bumps `updatedAt` on every row in its scope,** including rows it leaves at the same number (`server/src/lib/positionResolver.ts`, the reindex). The TC-5.2 and TREE-4.5 corpus snapshots pin it. With two orders, each reindexes on its own, so the PO decides here whether `updatedAt` means "the row's content changed" or "the row was written". The UI doesn't show `updatedAt`.

## Approach and phases

To be groomed.

## Code map

## Amendments

- **2026-11-21:** Q5 left this story. Nathan retired the legacy scope array, `scopeWorkphaseIds`, in the API contract migration's post-migration story (its Batch 4): nothing sends it, and wiki api-standards' type rule reaches it. OQ8 stays.

## Open questions

- **For the PO:** OQ8's meaning of `updatedAt`.

## Living-docs handoff
