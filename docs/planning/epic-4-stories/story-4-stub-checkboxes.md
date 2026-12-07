# Epic 4 Story 4 — Stub Checkboxes

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub · **Status:** stub; groomed when the epic reaches this story · **Sequenced:** after Stories 1–3 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

A Stub has a checkbox that sets its own status, within what its parent's status allows. The roadmap's Story 4 entry holds the scope.

Story 1 gives an attached item a status the API can set, and a server-computed effective status. This story adds the control.

## Wiki rulings carried here

Each is ruled in the roadmap. Story 1's wiki passages state the server half (wiki item-status §4.6 and §5) and leave the surface for this story.

- **The UI omits status choices earlier than the parent's effective status (G11, UI half).** The API accepts and stores an earlier status for the child, and the UI doesn't offer one. Touches wiki item-status §4.6 and §5, and wherever the Stub's checkbox is described (item-attachment §12, board-drag-interaction §9, item-sheet's children list).
- **A checked Stub is drawn as done within its parent's Card (G12 at the surface).** Story 2 draws a Stub as done by its effective status, struck through and muted. This story gives it the checkbox that sets its status.
- **What the checkbox shows** (Nathan, 2026-12-06). A checked box means the item is done, and the row keeps Story 2's strike and muted look beside the check. An unchecked box looks the same whether the Stub is effectively Backlog or effectively Active, with plain text that's neither muted nor struck through.

## Open questions

- **For Nathan, with Story 3 (Q18, Q26):** where a checked Stub shows in its parent's list. A checked Stub either sinks below its unchecked siblings and returns to its place when unchecked, or stays where it is, drawn as done. Which position a Card's list reads (Q26) settles it, so it waits for Story 3.
- **For the PO:** whether the checkbox alone moves up into Story 2, if it's wanted sooner (roadmap, Story 4).

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-12-06:** Nathan ruled what the checkbox shows, alongside Story 2's done-look placeholder. It's in Wiki rulings carried here. The G12 line now says Story 2 draws a Stub by its effective status (Story 2's D4), not its own.
