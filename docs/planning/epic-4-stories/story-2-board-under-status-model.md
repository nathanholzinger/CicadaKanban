# Epic 4 Story 2 — The Board Under the Status Model

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub · **Status:** stub; groomed when the epic reaches this story · **Sequenced:** after Story 1 ([`epic-4-roadmap.md`](epic-4-roadmap.md), Sequencing)

## Goal

Finish the board's side of the status model. Story 1 gives the board an always-shown Backlog column and a Done column read from status. This story gives a board its choice to show Backlog, a Backlog list a manual order, a Done list newest-first, and a Stub its own done look. The roadmap's Story 2 entry holds the scope.

This file holds the wiki rulings Story 1's Phase 1 deliberately left out, so Story 2's Phase 1 writes them in.

## Wiki rulings carried here

Each is ruled in the roadmap. Story 1's wiki passages state the Story 1 behavior beside them and leave these for this story to replace.

- **A board's Backlog choice (G8).** A board shows Done, and may show Backlog. Done is probably required and Backlog probably optional, a board's own choice. Neither merges into a column with a workphase for now. Touches wiki boards-columns-unsorted §3, §4, §10 (where the Backlog column sits, and how a board turns it on or off, are this story's plan to settle).
- **A Done list reads newest completion first (G16).** Replaces wiki item-positioning §6's "oldest completion first". The consequences to write with it:
  - how a tie breaks, and where an item previewed into the list reads. Today a tie reads in creation order and a previewed item reads last (item-positioning §6);
  - wiki board-drag-interaction §2 rule 6, §5's done-region zone and §10's "newest completion" preview, all of which place a dropped item at the list's bottom today.
- **In a Done list a drag zooms into the Card under the cursor, and the list draws no side highlight (G17).** Resolves wiki board-drag-interaction's Open question on zooming into a Card in a done column, and changes §2 rule 6 and §6.1.
- **An attached Done item shows where its Free ancestor shows, drawn as done (G12).** Struck through, greyed, or another cue. Touches wiki item-attachment §12 and board-drag-interaction §9's Stub rows.

## Open questions

- **For the PO:** where the Backlog column sits, how a board turns it on or off, and whether Backlog and Done reorder among a board's columns (roadmap, Story 2's plan).
- **For the PO:** the placement by drag within the Backlog list, which Story 1's column doesn't offer. Nathan confirmed it's this story's, and expects users to prioritize the backlog by reordering it. Backlog and Active items already share one order (G20), and a write that names an anchor places a Backlog item, so the work is the drag layer: bands, anchors and a ghost slot in the Backlog column. Story 1's Backlog column is dragged as a done list is, so G17 may need to say whether it covers a Backlog list too, and Story 1's wiki wording ("offers no placement by drag") is what this story replaces.
- **For the PO:** a Done list's tie-break, and where a previewed item reads.
- **For the Architect:** Story 6.1's C-6b, the card-list facts derived in three places, unless Story 1 takes it.

## Amendments

- **2026-11-29:** stub written. The wiki rulings above were left out of Story 1's Phase 1 (Nathan: write Story 1's slice only).
- **2026-11-29:** Nathan confirmed the Backlog list's placement by drag is this story's, not Story 1's.
- **2026-11-30:** the roadmap's Story 2 entry holds two items from Story 1's Triage: the stale-`effectiveStatus` entry in its Inbound now also covers the refresh after a parent's status write, and its first plan question says where Story 1 put the Backlog and Done lists. Whoever writes this plan moves them in.
