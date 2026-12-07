# Deferred Work

Where work goes once a story doesn't take it, what its new home holds, and how a test is held back. Whether an item is deferred is Nathan's ruling at triage (`.claude/guides/story-done-checklist.md`, "Triage"). This guide is for proposing an item's home, and for landing it there once he rules.

## Where it goes

The home depends on how far the feature is built:
- **A feature that works as its rules say:** the area's hardening story. That covers an edge case, a defect off the ordinary path, an untested clause, a test-quality concern, a variant the case doesn't name, and a test held back for its cost. The hardening stories are one per area, in
  `docs/planning/tech-debt-stories/hardening/`.
- **A feature that's a placeholder, or a bare first version a later epic builds out:** that later story. The item goes in its plan's Inbound deferrals or, before its plan is written, its roadmap entry, and whoever writes the plan moves it in. It isn't hardening.
- **Placeholder UI:** UI that does enough for now but isn't the final product. Its home depends on what it's part of:
  - **The drag,** the board's or the project sidebar's: its cues, their look and the zoom-in morph. They go in the Inbound deferrals of the Descendants Highlight Cue story,
    <!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
    `docs/planning/tech-debt-stories/descendants-highlight-cue.md`.
  - **The board outside a drag:** how it looks, behaves and is configured. It goes in the Inbound deferrals of the Board Rework story,
    <!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
    `docs/planning/tech-debt-stories/board-rework.md`.
  - **The Sheet:** the Work Item Detail & Chat UI epic's roadmap entry.
  - **Anything else:** the Deferred sections of the Dashboard, Navigation & Notifications epic's decisions doc,
    <!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
    `docs/planning/epic-8-decisions.md`.
    Context another epic's decisions doc carries, but that epic won't build, moves there too, and the old spot keeps a one-line pointer.
- **An area the MVP rules out:** one line where the MVP's deferrals catalog says. It isn't a Triage item, and gets no case, rule or session.
  <!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
  The catalog is `docs/planning/mvp-deferrals.md`.

**A deferral counts once its home names it.** Write the entry before the story closes. Until then, the item is still open.

**Search the home first.** An item already there adds its evidence to the existing entry, rather than a second one.

**An area with no hardening story yet** gets one line in the catalog's "Findings with no story yet". Nathan opens a story for the area when he schedules it.

## A hardening story

- **One per area,** named for it. Its header says `**Type:** hardening story`, whether its fix closes by the full story-done checklist with an audit (when it changes what the app does) or by a tech-debt story's checks, and `**Status:** deferred; not scheduled`. Its sections are a tech-debt story's (`.claude/guides/story-plan-template.md`), with Inbound deferrals as its catalog of entries.
- **An entry stands alone,** since its source goes to the archive, where nobody reads it. It gives:
  - its source: the report and finding number, or the plan;
  - where the problem is, by `file:line`;
  - the failure scenario, or the clause no test checks;
  - the fix;
  - the highest level the fix touches: the wiki, the test plan, or the code and its tests;
  - its owner: the Coder, the QA Engineer, or a question for the PO first.

  It's short, so that finding things liberally stays cheap.
- **When Nathan schedules it,** grooming checks each entry against the current code first (root `AGENTS.md`, "Docs and Process"), since work gets fixed as a side effect of other work. It then groups the entries into batches.

## Skipping a test

A test Nathan cuts or holds back is skipped, not deleted, so it can be restored. That covers a test held back for its cost, a flaky one whose cause isn't found, and a red one whose fix he defers.
- **Its `// Skipped:` comment says the test's state:** red at a clause, failed once at five workers, held back for its cost. It names no plan, batch or date, since those go stale; the case ID in the test's title is what routes it.
- **Its case stays `Open`,** since a skipped test never counts.
- **The hardening story that takes it up names the case by ID,** with the skip's state.

A test the story's own change breaks is fixed in the story, and skipped only where its code is still churning (`.claude/guides/story-plan-template.md`, "Approach and phases").

## Putting a cost question to Nathan

For a test or a clause weighed on its cost, give the test's timings, what its runs found, and the options with your lean. "Defer it" and "leave it as shipped, with no rule" are real options beside the change.
