# Epic 4 Story 5 — Free Quick Items

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub · **Status:** stub; groomed when the epic reaches this story · **Sequenced:** after Stories 1–3 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Free item can be a Quick Item. Its tracking choice is stored. On a board with workphases it shows as a Card with a checkbox in the first workphase's column, and the board offers creation and conversion. The roadmap's Story 5 entry holds the scope.

Story 1's wiki page defines Quick and Workflow tracking and works out the tracking in effect from an item's attachment and its workflow (wiki item-status §2.2, §2.3). This story stores the choice and puts a control on it.

## Wiki rulings carried here

Each is ruled in the roadmap or in Story 1's plan. Story 1's wiki passages leave these for this story.

- **The stored choice and its control.** An item stores its Tracking choice as `trackingMode`, and a Free item can change it. Choosing Quick clears its workphase. Choosing Workflow requires an effective workflow with at least one workphase, and an Active item then starts at the first workphase (Q17). Replaces wiki item-status §2.3's rule that a Free item is tracked by Workflow whenever its workflow has a workphase.
- **The choice survives attachment (G10, Q17).** An attached item behaves as Quick and keeps its saved choice. A detached Workflow item resumes Workflow tracking when its project owns or inherits a workflow with at least one workphase. Touches wiki item-attachment §2 and item-status §4.5.
- **A saved choice and an empty workflow (G21).** An item with a saved Workflow choice behaves as Quick while its workflow has no workphase, and the choice is kept. If the project loses access to a workflow entirely, Nathan favors Quick behavior. This story owns that fallback and its recovery.
- **Where an Active Quick Item shows (G13).** When the project's effective workflow has workphases, a board shows it as a Card in the first workphase's column, with a checkbox that makes it Done, and it can also be dragged to Done. Touches wiki boards-columns-unsorted §3 and §10, and board-drag-interaction. This story settles how it's presented with no first workphase, which answers wiki item-status' second Open question.
- **A Stub dragged out and set down in a column sets its tracking with it (Nathan, 2026-11-29).** The first workphase's column is the default landing zone for an Active Quick Item. A Stub set down in any workphase column other than the first becomes Workflow-tracked, so the move sets `trackingMode` to `workflow`. A Stub set down in the first column is read as a Quick landing and leaves its saved choice as it is, which grooming confirms. Eventually a configuration option may pick another landing zone, and none exists yet. Story 1's wiki passage says only that the drop names the column's status and workphase (wiki board-drag-interaction §8), since it has no stored choice to set. Touches that section and item-status §2.3.
- **A Quick Item keeps every feature (G18).** Already in item-status §2.2 as the definition. This story confirms it at the surface.
- **The Sheet's Tracking control.** Touches wiki item-sheet's Open questions.

## Open questions

- **For Nathan (Q15, with the Stub ruling above):** whether a Free Quick Item can be dropped on any column other than Done, and whether it follows the Stub's rule, becoming Workflow-tracked on any workphase column but the first. The roadmap's recommendation is to allow it: the drop makes it Workflow-tracked in that column's workphase, a drop on its own first column keeps it Quick, and a drop on Backlog makes it a Backlog Quick Item.
- **For Nathan (Q21):** which controls offer a Quick Item, and which tracking a new item defaults to. The board owns creation and conversion.
- **For the PO:** how existing items are filed when a workflow's first workphase becomes available.
- **For the Architect:** retiring the seeded quick workflow template (the [deferred story](../tech-debt-stories/retire-quick-workflow-template.md)), which follows this story.
- **For the Inbox epic:** the controls for items outside any board's scope.

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-11-30:** three items from Story 1's Triage are in the Inbound of the roadmap's Story 5 entry: the clear on the way out of a workflow (with ATT-5.16), an Active item in a workflow with no workphase, and a Free item of a project that gains a workflow. Whoever writes this plan moves them in.
