# Epic 4 Story 5.1 — Quick Cards on the board

**Type:** story · **Written:** 2026-12-21 by the Architect, as a stub · **Status:** stub; groomed when the epic reaches this story · **Sequenced:** after Story 5, and before Story 6 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Quick Card has a checkbox that sets its status, and a drop sets an item's tracking by where it lands. While it's dragged, the item is drawn as it will land. The roadmap's Story 5.1 entry holds the scope.

Split out of [Story 5](story-5-free-quick-items.md) by Nathan, 2026-12-21, and numbered 5.1 so the later stories keep their numbers. Story 5 stores the tracking, builds its create and move rules, and gives the board its minimum: a Quick Card drawn where G13 puts it, and Story 5's D6 Unsorted group. This story builds on it.

## Rulings carried here

Each was ruled at Story 5's grooming, or before it, and left for this story. D2 and D3 are restated from Story 5's Phase 0, where they were ruled, so this plan stands alone once Story 5's moves to the archive.

- **Story 5's D2. A drop keeps the item's saved tracking, except on a workphase column after the first, which makes it Workflow** (Nathan, 2026-12-21; Q15, with the Stub rule below). It holds for every drag, a Free Card's and a Stub's:
  - **the first workphase's column, Backlog and Done** can each hold a Quick or a Workflow item, so a drop there keeps the saved tracking. That's where a Stub saved as Quick lands as a Quick Card;
  - **a drop onto a Card** attaches the item, which then behaves as Quick whatever it's saved as (G10), so it keeps the saved tracking too;
  - **a workphase column after the first** holds only Workflow items, so a Quick item dropped there becomes Workflow, in that column's workphase.

  So a Free Quick Card can be dropped on any column. **While it's dragged, the item is drawn as it will land:** as a Card with its checkbox over a place where it stays Quick, and as one without over a column that makes it Workflow. Touches wiki board-drag-interaction §5, §5a, §8 and §10.
- **Story 5's D3. Every Quick Card has a checkbox,** whether it's Backlog, Active or Done (Nathan, 2026-12-21; G13). Checking it sets Done. Unchecking it sets Active, which shows the Card in the first workphase's column, at the end of the workflow's order (Q25). A Workflow Card has no checkbox. Touches wiki boards-columns-unsorted §3 and item-status §2.2.
- **A Stub dragged out and set down in a column sets its tracking with it (Nathan, 2026-11-29).** The first workphase's column is the default landing zone for an Active Quick Item. A Stub set down in any workphase column other than the first becomes Workflow-tracked, so the move sets `trackingMode` to `workflow`. A Stub set down in the first column is read as a Quick landing and leaves its saved choice as it is, which Story 5's D2 confirms. Eventually a configuration option may pick another landing zone, and none exists yet. Story 1's wiki passage says only that the drop names the column's status and workphase (wiki board-drag-interaction §8), since it has no stored choice to set. Touches that section and item-status §2.3.

## Open questions

None yet.

## Amendments

- **2026-12-21:** stub written at Story 5's split (Nathan). Its rulings came from Story 5's plan. Two items routed to Story 5 before the split are in the Inbound of the roadmap's Story 5.1 entry: ATT-1.25's Card half, and Story 4's audit #24's two splits. Whoever writes this plan moves them in.
