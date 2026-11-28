# Epic 3.5+ Deferred Decisions — Drag-and-Drop Attach/Detach Gesture

**Closed 2026-11-28.** The attach and detach gestures have automated checks for their saved results, drag feel stays manual, and the drag specs share `tests/helpers/dragGesture.ts`. The [wiki glossary](../wiki/README.md) defines Stub, Card, Sheet and Headline. Nathan closed the rename suggestion after checking usage. `AttachedChildRow` consistently renders a Stub and `ItemDetailPanel` the Sheet, so their existing names, props and accessible labels stay. Dossier remains a post-MVP idea to revisit only if the Sheet outgrows its purpose. The notes below record the original discussion.

Technical decisions and discussion captured so `mvp-roadmap.md` can stay
high-level. Reference doc for when Epic 3.5 (the board drag gesture to
attach/detach, split out of Epic 3 per audit finding #13) is actually built.

Recorded 2026-08-05 while closing out the Epic 3 audit's test-coverage gaps.
Nothing in Epic 3.5 itself is built yet.

---

## Context: what just got proven about DnD testing

Epic 3 audit test-coverage gap #2 ("DnD cascade integration — drag a parent
across columns, assert attached children follow") had been treated as
manual-only, on the reasoning that DnD is inherently unreliable to automate.
That determination didn't hold once actually tried: a real mouse-based drag
simulation against this app's `@dnd-kit` setup (`PointerSensor`,
`activationConstraint: { distance: 5 }`, no custom collision detection) —
`pointerdown` → move past the activation distance → several intermediate
`pointermove`s → `pointerup` — ran clean **6/6 times** with no retries. That
test is now permanent: `tests/ui/attached-children.spec.ts` — "dragging a
parent card across columns cascades its attached child."

The nuance: that test asserts **data correctness** (the right item moved to
the right workphase, the cascade fired server-side), not the drag's visual
*feel* (drag-overlay animation, `isOver` highlight timing, cursor states).
The feel genuinely is better judged by hand — that half of the original
"manual testing" call still stands.

---

## Open questions

### Q1. How much of Epic 3.5's new gesture should get automated E2E coverage, vs. stay manual?

Epic 3.5 adds a **new** drag interaction on top of the existing move/reorder
DnD: dropping a card onto another card attaches it as a child; dragging an
attached child out of its parent detaches it. Decide the coverage split
before implementing, not after:

- **Already covered elsewhere, don't re-test via drag:** the underlying
  attach/detach *state change* and its consequences (workphase snap on
  attach, cascade to descendants, cycle rejection, same-project rejection)
  are already unit- and E2E-tested via the detail-panel checkbox and
  child-badge controls (non-drag paths) and the server route tests. Epic 3.5
  doesn't need to re-prove that logic through a drag gesture — only that the
  **gesture itself** correctly triggers it.
- **Worth a real drag-based E2E test (data correctness, cheap given the
  proof above):** "drop card A onto card B → B becomes A's parent, A attaches
  and snaps to B's workphase"; "drag an attached child out of its parent's
  nested list onto the board → it detaches and stays in place." Same
  technique as the promoted test — real `page.mouse` events, assert on
  end-state (parent/attach fields, board render after), not on the animation.
- **Leave manual:** drag-overlay feel while attaching (does it read as "this
  will nest," not "this will replace"?), the hover-highlight affordance for a
  valid attach target vs. an invalid one (cross-project, would-be-cycle),
  and general discoverability of "you can drag a child out to detach it" —
  none of that is meaningfully assertable in an automated test, and manual
  spot-checking is the right tool for interaction feel.

**Lean:** automate the two data-correctness cases above the same way the
promoted test does; don't try to automate the feel/affordance half — that's
still explicitly a manual-verification job, not a gap to close.

### Q2. Extract the shared drag-gesture toolkit before adding a third/fourth copy

Carried over from `code-quality-audit-epic-3-2.md` Finding #9, re-verified
still live as of 2026-09-07: `dragTo`, `boxOf`, `center`, `topQuarter`,
`bottomQuarter`, `pastColumnEnd` are duplicated verbatim between
`tests/ui/item-repositioning-cross-column-dnd.spec.ts:96–151` and
`tests/ui/item-repositioning-cross-project-dnd.spec.ts:74–117` — the
cross-project copy's own comments (lines 70, 111) still point at
`tests/ui/item-repositioning-dnd.spec.ts`, a file that no longer exists
(renamed/split since). `attached-children.spec.ts` hand-rolls the same
pointerdown → move × N → pointerup sequence a third time inline
(`:195–197`) rather than sharing either copy.

All three encode one thing — how to satisfy dnd-kit's `PointerSensor`
activation constraint (`distance: 5`) and force its rect re-measurement mid-drag
— with one shared reason to change. Q1's two new drag-based E2E cases would be
a fourth and fifth call site if written against the current per-file copies.

**Lean:** extract `tests/helpers/dragGesture.ts` (exporting `dragTo`, `center`,
`topQuarter`, `bottomQuarter`, `pastColumnEnd`) *before* writing Q1's new
tests, not after — folding `attached-children.spec.ts`'s inline sequence into
the same helper while touching that file for Q1 anyway. Doing the extraction
first means the two new tests are written against the shared helper from the
start instead of becoming a fourth/fifth copy to fold in later.

---

## Decided: item representation vocabulary (2026-09-10)

An item has three UI-only visual representations, each scoped to a different
manipulation context — none of this changes the data model (`Item`,
`is_attached`, etc.), it's naming for the client-side components/copy only:

- **Stub** — the smallest representation: a title snippet, just enough to
  identify the item. This is what an attached child renders as, nested
  inside its parent's Card (currently `AttachedChildRow` in
  `KanbanCard.tsx` — rename pending, not done yet). Stubs are manipulated
  *within* a Card's context: reordered among sibling stubs, or (once Epic
  3.5 lands) dragged out to detach. No independent board-level position of
  their own.
- **Card** — the board's draggable unit (`KanbanCard.tsx` — name already
  correct). Longer title allotment, a description snippet, tags/labels, and
  a collapsible section of descendant Stubs. Manipulated at the full-board
  level: reposition, reparent, workphase moves — this is where Epic 3.5's
  new attach/detach drag gesture lives.
- **Sheet** — the full item detail view (currently `ItemDetailPanel.tsx` —
  rename pending). The only place non-positional data (title, description,
  ...) gets edited. Unlike Stub/Card/Headline, Sheet doesn't compete with an
  alternate "full" representation, so it didn't strictly need a coined
  name — kept one anyway for vocabulary consistency across the family.
- **Headline** — pre-existing term from the design doc (not coined in this
  discussion): an item's line in an Inbox list view (title + priority tags).

**Deferred, not designed:** **Dossier** — a hypothetical concept for if a
single Sheet ever can't hold everything about an item. No shape yet;
revisit only if that actually happens. Explicitly post-MVP.

**Not yet applied to code** — this is vocabulary only, decided ahead of
implementation. When Epic 3.5 touches `KanbanCard.tsx`'s `AttachedChildRow`
and `ItemDetailPanel.tsx` for the drag gesture anyway, that's the natural
point to rename them (and their props/aria-labels) to match.
