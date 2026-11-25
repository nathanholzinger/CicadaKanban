# E2E — Working Notes

The rules for a change to the Playwright suite. How the runs work (smoke, areas, slots and
workers): `.claude/guides/testing-strategy.md`, "Running the tests".

- **Never hand-roll a drag or read `boundingBox()` in a spec:** use
  `helpers/dragGesture.ts`.
- **Never hand-roll setup, a read or a gesture that a helper already does.** Search
  `helpers/` and `pages/` first: most exports carry a comment saying what they do. For
  example: reset with
  `helpers/db.ts::resetAndSeedDb`, create, read and move with the `helpers/seed.ts` helpers,
  and open a board with `pages/ProjectSidebarPage.ts`'s `openBoard`. The reset and the seed helpers fail on a refused request, where a hand-rolled
  call lets the test carry on from the wrong state. `openBoard` matches the Board tab exactly,
  where a loose match also hits "+ New board".
- **A drag spec learns its thresholds by seeding the drag tuning panel's values** in
  localStorage (`dragGesture.ts::seedDragTuning`). The panel is retired once its values lock
  and become constants, and this mechanism goes with it, so the specs will need another way
  to learn the configured values.

## Domain guides

`.claude/guides/code-readability.md`. Read it whole; your persona or agent says which of its
labeled lines are yours.
