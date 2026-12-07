# The Descendants Highlight Cue Links the Ghost to Its Anchor

**Type:** tech-debt story. It changes what the drag shows, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-08 by the PO, at Nathan's direction, from Epic 3.5's Story 10 batch 4b · **Sequenced:** not yet. Nathan takes it on when he's ready to revamp the Descendants layer's cue · **Ready for:** design

## Goal

Revamp the cue that shows, in a Card's Descendants section, how the ghost relates to the hierarchy. Today the blue line is the cue, and it doesn't always sit beside the item the ghost relates to. Add a second rendering that links the ghost to that item more clearly. Nathan's suggestion is a vertical dashed line. The look is open (Decisions).

**How the line works today (Nathan, 2026-11-08), expected behavior that stays:** the blue line is drawn in the row the item falls into in the flattened hierarchy list. So it doesn't always render next to the anchor the release names. A placement that is the next sibling of an ancestor, or a child of one, is drawn in the list order of the rows, and the ghost's depth shows the level. This story doesn't change where the line is drawn. It adds a cue that makes the link visible.

**The known defect this story fixes.** The edge case below is small, and Nathan accepts it as it stands until this story.
- **Fixture:** Card `P` has attached children `S1` and `S2`, and `S2` has an attached child `S2a`. A Free Card `X` zooms into `P`'s section from the column and is not moved after the zoom.
- **What the section shows:** the ghost is in the last gap, below `S2a`, at depth 0, as `P`'s last child. The blue line is on `S2`'s bottom edge, which is also `S2a`'s top edge. It reads as a slot between `S2` and `S2a`, not as the place the ghost is.
- **What is right:** the release saves `X` as `P`'s last child, after `S2`'s whole branch (anchor `S2`, side after). `S2` is a legal anchor in `P`'s scope. `S2a`, its child, is not. Only the line's place is wrong.
- **When it shows:** on the zoom's default seed, before the pointer moves the ghost. As soon as the drag registers the cursor again, the line and the ghost agree, so a typical drag of a Stub through the section doesn't show it.
- **Cause, from reading the code:** at the seed, the line is drawn on the row of the projection's resolved anchor (`dragChrome.tsx::useItemRow`, the `holdSectionOrder` branch). Once the pointer moves, `useLiveDropSide` draws it on the ghost's named neighbor in list order (`namedAnchorFor`), which is the flattened list's row.

**The story is done** when the new cue links the ghost to the anchor in every state the section offers, the seed included, and the line and the cue never point at two different places.

**The drag's other cues fold in here too (Nathan, 2026-12-06):** the final look of every drag cue, the board's and the project sidebar's, and the zoom-in morph. They're in Inbound deferrals, moved from `epic-8-decisions.md`. Nathan wants their final look settled once the Card's own look is closer to final. Work, in batches, the Code map and Acceptance cover only the highlight cue so far; grooming adds the rest.

**Also deferred here — the leaf final-crossing mismatch (Nathan, 2026-11-08).** In Card P with attached leaves A, B, C and X, one final pointer move leaves the ghost between B and C at depth 0. The highlight names C/before, but release sends B/after. Both save A/B/X/C in the observed fixture. Story 10's DRAG-4.35/B14 pilot reproduced the mismatch; Nathan and the PO accept it until this story rather than fixing it in the automation batch. The current case and its automation are removed, and the ID stays retired. At design, settle the highlight/request contract together with the flattened-list cue, then write fresh cases and automation for the decided behavior.

**What the Coder found when trying a fix (2026-11-08, Vitest only; no E2E spec ran against it).** The fix was reverted and not kept.
- **Cause:** the line is drawn on the ghost's neighbor in dnd-kit's list, `B` or `C` by where the carried copy sits against the ghost's middle (`dragCollision.ts::dropAnchorFor`, through `dragChrome.tsx::useLiveDropSide`). The release sends the projection's resolved anchor (`descendantsProjection.ts::descendantsReleasePlacement`), which `lib/hierarchyPlacement.ts::resolvePlacement` always spells as after the row to sit after, here `B`. A carried copy above the ghost's middle names `B`, so the two agree, and below it names `C`, so they don't. The DRAG-1.16 spec asserts the two agree and passes because its pointer leans up.
- **The fix tried:** `advanceProjection` took the named neighbor as the resolved anchor when that neighbor is a child of the resolved parent directly beside the gap. That is Top, or Bottom as the next sibling of the row to sit after, which is the same slot (hierarchy-placement §1). Another parent's row, an overflow row and the carried branch kept the rule's anchor, and so did a held reading (`holdsReading`). `sameProjection` already compares the anchor, so the session holding the release saw a change of neighbor. The depth, the attached-child scope and the own-slot no-write held, and mutation checks showed the unit tests catch each piece.
- **It changes the request in other states.** DRAG-7.4's sibling state beside `T` sends `T`, before, where it sent `R`, after, and a Vitest test that pinned the old anchor had to change. Whoever builds the fix reruns every E2E spec that reads a Descendants release's anchor.
- **Which way to fix it is part of the design.** The release can follow the line, as tried, or the line can move to the resolved relation. Moving the line to the rule's anchor alone would hide which side the carried copy leans to, which wiki board-drag-interaction §2 says picks the relation. The new cue may settle it.

**Out of scope:** how the board looks, behaves and is configured outside a drag, which is [Board Rework](board-rework.md)'s.

## Inbound deferrals

- **Epic 3.5 Story 10, batch 4b, B09 (`story-10-batch-4a-4d-log.md`, Stop 2):** the nested-last fixture above. Nathan ruled on 2026-11-08 that the wiki doesn't mention it and that the test case is removed, since this story fixes the defect. B09's saved last-child result stays a test of DRAG-4.30.
- **Epic 3.5 Story 10, batch 4b, retired DRAG-4.35/B14:** the leaf, depth-0 highlight/request mismatch above. Nathan's later direction defers this defect here too and removes its case and automation from Story 10. It is no longer an immediate Coder fix; the existing clock-test handoff in Story 10 is separate.

### The drag's final cues and the zoom-in morph

*Moved from `epic-8-decisions.md`'s "Deferred (not events-specific): the drag's final cues and the zoom-in morph, from Epic 3.5" (Nathan, 2026-12-06), as it stood that day. "This epic" in its first paragraph meant the Dashboard, Navigation & Notifications epic. Grooming checks it against the code and the wiki first (`.claude/guides/deferral.md`).*

*Moved from Epic 3.5's roadmap (2026-11-04),* where they were the last two of Story 8's stories. Nathan deferred them to this epic: he's happy with the cues as they look now, and wants their final look settled once the Card's own look is closer to final. Until then the cues are working placeholders, each under the wiki's Open questions. Epic 3.5's Story 8 ends with Story 8.13.

The two entries follow as they stood in the roadmap. "Story N" in them means Epic 3.5's.

#### The cues' final look
**Goal:** settle the final look of the drag's cues, against working
gestures. The wiki holds each look under board-drag-interaction's Open
questions, and the sidebar's under project-tree's.

- **The relationship overlays,** and every other "this item relates to
  these items" cue (wiki board-drag-interaction §4).
- **The other provisional cues:** the band guides (§5), the over-cap
  outline (§3.2, §7.2), the hold's cue on the overflow row (§7.3), and the
  looks of the overflow row and the hierarchy modal (§9). The hold's cue
  borrows the zoom-in cue's look, so it may wait for the morph, which
  redesigns that cue.
- **Whether the cues drawn on an item keep their color** (Nathan,
  2026-11-03). After the Tags & Type System epic, the user will be able to
  color Cards, for example by assignee or when an item is overdue, and a
  colored drag cue could clash with that. Story 8.5 dropped the green ring
  for this reason and kept the rest for now:
  - the violet outline on the Card the drag is locked inside;
  - the zoom-in cue, and the overflow row's hold cue that borrows it;
  - the ghost's red over-cap outline;
  - the amber flash on an item a reload stopped (Story 8.4).
- **The dragged row's own opacity** (Story 8.5, 2026-11-03). It's a
  tuning value of its own at 0.3, the same as LO for now. Nathan expects
  to revisit it once the Card's look is final.
- **Whether the ghost's expansion on drop animates (§5a).** Today it's
  instant.
- **The depth cue at the Descendants layer deserves a tuning pass**
  (carried in from Story 6's hands-on, 2026-09-24). Story 6 ships a simple
  stand-in (the Phase D hands-on, 2026-09-24): the carried Stub stays
  pinned to a section row's width, and its visible box steps right by one
  indent per level, so it shows the depth it will land at. It was built to
  test placement against, not as the final look. To tune:
  - **Travel per level.** 12 px is both the visual indent and the pointer
    travel per level (`DESCENDANTS_INDENT_PX`), so a 6 px sideways wobble
    while moving vertically changes the depth. It may want its own tunable
    value, or a dead band before a level changes.
  - **Pinned vs. following.** Whether the carried copy should also move
    sideways with the pointer, or stay pinned and only snap.
  - **The snap itself.** Today it's a 75 ms margin transition. Also how
    the over-cap state looks on the copy: today it's the ghost row's
    provisional red dashed outline, reused.

  The ghost row hidden under the carried copy is the morph's, with the
  blue line.

**Routed to "The cues' final look" by Story 8's plans,** beyond what
the entry above names. Each plan is in `docs/archive/`.
- **The project sidebar's cues** (Stories 8.7, 8.11, 8.12):
  - the drop line, and its red past the cap;
  - its 14px step per level, against the pointer's travel per level;
  - the ghost's strength;
  - the carried copy (`SortableProjectRow.tsx::DragGhost`).
- **A Stub row's look** (Story 8.6): its padding and color, the type
  pill's color and text, the carried copy's shadow, and the copy's text
  sitting 1px right of a row's.
- **The carried branch** (Story 8.8): the second line's look.
- **The banner for a drag the board stops** (Story 8.4): today an amber
  banner with centered text.

#### The zoom-in morph
**Goal:** build the zoom-in morph Epic 3.5's Story 8 was first written
for, and settle the jumps at a layer change that it's meant to solve. After
Story 8.1, a zoom into a Card lands in its Descendants layer, so the morph
ends there.

**Carried in from Story 6's hands-on (2026-09-24):**

- **The zoom-in morph.** Story 6 ships a simple cue for the Column → Card
  zoom-in (the named card outlined, filling in). The full version, as the
  PO pictured it: the target card expands, a dashed placeholder Stub grows
  where the item will go, and the carried copy shrinks into a Stub and
  drifts toward it, with the pop landing partway through the animation. One
  constraint carries over: nothing in the animation may change what
  dnd-kit measures (the carried copy's box, the cards' layout), or the
  named card changes mid-cue and cancels it.
- **Current awkward behavior the morph should ideally solve** (found
  building Story 6's finding 3, 2026-09-24): popping into a Card inserts
  the carried item's attach-preview ghost row *inside* it and removes the
  carried item's own row from the column list — if that row sat above the
  target Card, the target shifts up by a full row height at the exact
  instant the drag locks in, out from under a cursor that hasn't moved.
  With the default `popDelayMs` a real hand likely self-corrects before the
  pop-out clock notices, but it's a visible jump today, and it's what made
  two `tests/ui/drag-card-zoom-in.spec.ts` cases too flaky to automate
  meanwhile (skipped, with the full writeup, until this lands or the look
  is otherwise confirmed fine by hand). *Since the move:* Epic 3.5's Story
  10 ends with no skipped spec, so it reworks or deletes those two (its
  item 10), rather than leave them for the morph. The morph should settle it by
  construction if the target's own position never has to move out from
  under the cursor mid-cue — worth checking against this specific case
  once the morph's built, not just against the happy path.
  *Since Story 8.1:* the zoom lands straight in the Card's section, and
  the ghost is a row of the section's shuffle (the attach-preview row is
  gone). The item's row still leaves the column list at the zoom.
- **The zoomed-into Card snaps to rest** (Story 8.1, Phase 3). While a Card
  holds the drag, its sortable transition is off (`KanbanCard.tsx`,
  `lockedHere`), so its section's rows mount, and are measured, where the
  Card rests. It used to slide back over about 200 ms, with a colour fade.
  If the snap reads badly hands-on, the slide needs another way to be kept
  that still leaves the rows measured at rest.
- **Things jump at a layer change, and then the triggers disagree** (PO,
  2026-09-24).
  - **What moves.** Switching context (popping in or out, zooming into a
    Card, entering a Descendants section) re-lays things out under a cursor
    that hasn't moved:
    - the carried copy changes form (Card ↔ Stub) and re-anchors;
    - the item's row leaves one list and its ghost appears in another;
    - the rows around it shift to make room.

    The copy and the ghost end up offset from the cursor.
  - **What reads what.** The triggers split by what they read:
    - **the cursor:** the pop machine's regions and pop-out clock, and the
      depth (pointer x);
    - **the carried copy or its ghost:** dnd-kit's `over` (from the copy's
      collision box), the lean, the named anchor, and so the zoom-in
      candidate.

    Once the two are apart, they can point at different things, and which
    one wins depends on timing. The zoom-in shift above is one case of
    this.
  - **Directions to weigh:**
    - keep the cursor on the copy through every layer change (the Stub form
      already re-anchors under the cursor at Card → Stub; generalize that);
    - don't move layout at the instant of a switch (for example, keep the
      item's old row space until the drop instead of removing it);
    - have every trigger read one reference point.
  - Story 6.1's "who decides" table records which trigger reads which
    point. That's the input to this.
- **The blue anchor line is partly hidden behind the dragged card.** Since
  the drop lands where the ghost is and the dragged copy sits over the
  ghost, the line (above or below the ghost) is often under the copy. The
  Descendants layer's ghost row has the same problem: it shows the depth
  the item will land at, but it's hidden under the carried copy.

**Zooming into a Card in a done column** moved to Epic 4's Story 2
(2026-12-06), which builds the Quick Items roadmap's G17: in a Done list
a drag zooms into the Card under the cursor, and the list draws no side
highlight.

**The project sidebar's ghost is under its carried copy too** (Story
8.12), as the board's is. Its copy takes the board's invalid outline over
the cap for that reason.

## Decisions

None yet.

- **The request defect waits for this story (Nathan and the PO, 2026-11-08).** It is not fixed in Story 10, because it changes no saved order and the cue may change the line it reads.
- **The extra cue's look is open,** to be chosen when the story designs it. A vertical dashed line from the ghost to the row of the entry it relates to is the first idea. Any other rendering that does the same job is fair.
- **The cue shows a sibling or a parent.** The ghost is placed as a sibling after an entry, or as a child of one, so the cue links the ghost to that entry (hierarchy-placement §1).
- **The wiki rule is the PO's, written when the look is chosen.** Wiki board-drag-interaction §2 (rule 3) says the highlight and the release always name the same card, and hierarchy-placement §1 resolves a depth to an ancestor. The line's place in the flattened list isn't stated yet, and the story's rule says it, with the new cue. It's a `**Planned:**` passage until the story builds it.
- **The sidebar is checked, not assumed.** Hierarchy-placement §1 is a shared rule, so whether the sidebar's drop line gets the same cue is settled at design time.

## Work, in batches

Planned when the story starts. It begins with these:

1. **Design.** The Architect and Nathan choose the cue's look and the states it draws in (seed, each depth, an overflow row, the hierarchy modal's list), and the PO writes the rule.
2. **Build.** The Coder adds the cue to the section, and corrects the seed's line to the flattened row. The new cue carries a test surface (a `data-` attribute) for the E2E specs.
3. **Tests.** The Planner writes the cases. The QA Engineer's specs read the line's row and the new cue against the fixture above and against a moved-pointer drag.

## Code map

| File | Batch | Change |
|---|---|---|
| `client/src/components/dragChrome.tsx` | 2 | `useItemRow`'s `holdSectionOrder` branch, which draws the seed's line on the resolved anchor, and `DropSideIndicator`. |
| `client/src/components/workflow/descendantsProjection.ts` | 2 | The projection's resolved anchor and gap, which the release sends. The request defect is fixed here if the release follows the line. |
| `client/src/components/workflow/dragCollision.ts` | 2 | `dropAnchorFor`, which names the line's neighbor, if the line follows the release instead. |
| `client/src/components/StubRows.tsx`, `KanbanCard.tsx` | 2 | The rows that draw the line, and the section the new cue spans. |
| `client/src/components/workflow/AGENTS.md` | 2 | "The live drop line is drawn on the row the side highlight names", which the story corrects if the line's row changes. |

## Acceptance

- The fixture above shows the line and the ghost together at the seed, and the release is unchanged.
- The new cue links the ghost to its anchor in every state the section offers, and on the hierarchy modal's list if the design includes it.
- A Stub dragged through the section sees the line and the cue agree after every pointer move.
- The leaf final-crossing fixture follows the highlight/request contract settled at design, with the saved order preserved and fresh regression coverage. The retired DRAG-4.35 ID is not reused.
- The wiki states the rule, the cases cover it, and `npm run check` and `npm run test:e2e` pass.

## Open questions

- **For Nathan and the Architect: the cue's look and its states,** when the story starts.
- **For the PO, at design:** whether wiki board-drag-interaction §2 (rule 3) says "the highlight and the release always name the same card" once the line's place in the flattened list is stated. The fixture's line is on the anchor `S2` at the seed. In motion it is drawn in the flattened row, which can be another row.

## Handoff

The B09 line-place guard and the retired DRAG-4.35/B14 final-crossing obligation are this story's to cover with fresh cases/tests once the line, new cue and request contract are settled. B09's existing DRAG-4.30 last-gap/last-child assertions remain in Story 10. Story 10's close names this plan for both deferred defects.

## Amendments

- **2026-11-08 — Both highlight defects deferred (Nathan, after working through them with the PO).** Superseded the earlier exclusion of DRAG-4.35's leaf mismatch. It is accepted until this story; the Planner retires its current case and the relevant test writers remove its automation. No app fix is part of the retirement.
- **2026-12-06 — The drag's final cues and the zoom-in morph folded in (Nathan).** Moved from `epic-8-decisions.md` into Inbound deferrals. The out-of-scope line that sent them there, and the sidebar line's look with them, is gone: the sidebar's cues are among the moved items. Future placeholder findings about the drag land here (`.claude/guides/deferral.md`).
