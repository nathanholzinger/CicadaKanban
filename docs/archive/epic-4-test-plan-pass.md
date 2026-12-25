# Epic 4 — the end-of-epic test-plan pass

**Type:** the epic close's test-plan pass (`.claude/guides/epic-done-checklist.md`, Tests), with its resume packet · **Owner:** the Test Planner · **Started:** 2026-12-24 · **Status:** done (2026-12-24). Next: the QA Engineer's test for TC-6.23, then the coverage review ([the audit's Work step 2](epic-4-audit.md#work))

The Test Planner re-reads each feature the epic touched against the finished wiki, and adds, revises or deletes cases, or regroups suites. The packet below is rewritten after each feature, replacing the last, so a fresh session continues from it alone.

## Resume packet

**Features, in pass order:** item-status · item-attachment · item-positioning · boards-columns-unsorted · project-tree · item-sheet · board-drag-interaction. The shared pages (positioning, api-standards, row-references) have no catalog. Their cases are read with the features that apply them.

**Done:** every feature above.

**Left:** none.

**Cases added:** TC-6.23, `Open`, P2: a write that keeps a Free item's position reindexes nothing, though the next append would cross the magnitude threshold (wiki item-positioning §2.1). Only the drop into Done had a case at the threshold (TC-6.19). It needs a test before the coverage review, or routing by ID to a later story.

**Cases revised:**
- **ATT-1.16** (`Open`, routed to [Drag Automation Hardening](../tech-debt-stories/hardening/drag-automation-hardening.md)) now also holds a drag's forced stop: the reloaded board keeps each Card's list of Stubs as the user set it (wiki board-drag-interaction §10, item-attachment §12). No case stated it. Its Given gains Free Card `Y`, the Card being dragged, and its Rule cites board-drag-interaction §10. The hardening story's entry for ATT-1.16 describes the Then without the stop, and could name it when it's next groomed.
- **The item-sheet index** names item-status beside item-attachment and item-positioning as where a Sheet write's rules are tested (the Tracking control is STAT-11.6 to STAT-11.8).
- **Two suites are retitled** to match what they hold, with no ID changed:
  - STAT-3, "What a write may carry: the status and tracking fields, and what an edit and a move take" (wiki item-status §3);
  - ATT-1, "Free / Attached state model, and what a Card and a Stub show", since it holds wiki item-attachment §12's Card contents, list state and done-look cases beside §1 and §2.

**Regroups considered and not made:** moving ATT-1's §12 cases (ATT-1.9, 1.10, 1.16, 1.24–1.28) to a suite of their own. The retitle makes them findable, and the move would re-title tests in seven files and change IDs that four planning docs name.

**Cases deleted:** none.

**Moved, old → new IDs:** none, so the QA Engineer has nothing to re-title before the coverage review.

**Open questions:** none for the PO.

**The catalog after the pass:** 709 cases, 35 of them `Open`, 3 `Planned` and none `Pending PO`. The `Planned` ones (ATT-1.10, STAT-10.1, STAT-10.3) follow passages the wiki still marks `**Planned:**`. Each `Open` case from before the pass is routed by ID to a hardening story or to the close's coverage review (the roadmap's close section).
