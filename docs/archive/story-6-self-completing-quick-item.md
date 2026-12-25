# Epic 4 Story 6 — A Quick Item That Completes Itself

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub; groomed 2026-12-23 by the Architect · **Status:** cut (Nathan, 2026-12-23) · **Sequenced:** was after Story 5.1 ([`epic-4-roadmap.md`](../planning/epic-4-stories/epic-4-roadmap.md), Sequencing)

## Goal

Was: a Free Quick Item with Attached children becomes Done by itself when the last of them is checked (G19, Q19's option (b)). A workflow-tracked item never does, so no Card skips its later workphases.

## Cut

- **G19 is superseded** (Nathan, 2026-12-23). At grooming Nathan replaced it with a model in which a parent and its children each show an Assumed Done the other implies, and the user confirms or rejects it. Nothing is written to an item because of another.
- **The model waits for a later story.** It needs a stored time for each status change, and Nathan keeps database changes, the dash and the arrow buttons out of the epic's dogfoodable version. Epic 4 ships the checkboxes as they are: unchecked for Backlog and Active, and checked for Done, with a drag between Backlog and Active.
- **So nothing was left to build** but G19's write itself, which the model takes back out, and Nathan cut the story.
- **Where it went:** the model, the flaws found in it and its open questions are in [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md).
  - The plan's Phase 0 had drafted G19's write: which item completes, which write completes it, the server's write to the parent, a `completedParent` field in the answer, and the board's fold of it. None is carried.
  - Its first question, whether unchecking a child reopens its parent, is answered by the model. Its second, whether a Free child counts, is open there.
- **No living doc changes.** No wiki page or test-plan case held G19 (checked 2026-12-23), since Story 1's Phase 1 left it for this story.

## Amendments

- **2026-11-29:** stub written. The wiki ruling was left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-12-23:** groomed by the Architect, then cut by Nathan the same day. G19 is superseded by [Quick Item Checkbox Behaviors](../planning/tech-debt-stories/quick-item-checkbox-behaviors.md).
