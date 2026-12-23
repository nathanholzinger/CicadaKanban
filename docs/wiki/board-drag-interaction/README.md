# Board Drag Interaction — Contexts, Popping & Drop Resolution

**Test suite:** [`../../test-plans/board-drag-interaction/`](../../test-plans/board-drag-interaction/)

**Related:** [`../item-status/`](../item-status/) (what a drop on a
status writes) · [`../item-attachment/`](../item-attachment/) (what the
gesture
is allowed to produce) · [`../item-positioning/`](../item-positioning/)
(what an item's position compares against) ·
[`../positioning/`](../positioning/) (how the resulting position
resolves) ·
[`../hierarchy-placement/`](../hierarchy-placement/) (the gap-and-depth
rule the Descendants layer places by, the tiers, and the carried branch)

This page answers "what happens as the user drags, and what does a release
at a given place mean." The *consequences* of any resolved drop —
attachment, reparenting, cascades, validity — live in
[`../item-attachment/`](../item-attachment/) and hold identically for
non-drag paths. The page covers dragging an item, Card or Stub. Dragging
a column reorders the board's columns
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §7), and none
of this page's layers, pops or bands apply to it.

**Resolution and feel.** These rules come in two kinds. Drop
**resolution**: given a release at this place, what change is committed.
Interaction **feel**: does the pop happen when it should, does the ghost
read as "this will nest" rather than "this will replace". Both are rules
here; which of them can be pinned to precise assertions is the test
plans' call.

---

## 1. A drag always begins inside a context

**A context is the region a dragged item currently belongs to** — the
region within which a drag means "reposition," and outside which it means
something else. There are two kinds:

- **A column region** — the context for Free items (Cards). *Which* region
  depends on the column's display mode:
  - **Merged** (all covered workphases in one swimlane) — the context is
    **the column's list box** (its body; not the header or footer).
  - **Expanded** (each covered workphase rendered as its own sub-row) — the
    context is **the individual sub-row**, not the column containing them.
    Sibling sub-rows are separate contexts, and moving between two sub-rows
    of the same column is a context change like any other.
  - **The Backlog column and the Done column**
    ([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3b)
    each have one region, their list box, as a merged column does.
- **A Card's Descendants** — the context for its Stubs (its attached
  descendants, **at every depth** — one Descendants layer per Card, never
  one per Stub; §7.1's root), and for any item that zooms into the Card
  from the column/sub-row that contains it (§1.1). On the board, its
  region is the whole Card's box (§7). Its within-action is manual
  hierarchy placement (§7).

**A region is a bounded box.** Only the box counts — not the column's
horizontal stripe above or below it. A column's header and footer, the
board toolbar, the gap between columns, the gaps between sub-rows and the
space below the last one are **nowhere**: no region, no context. A region
is also clipped to what is visible — a sub-row scrolled out of its column's
view is not a region until it scrolls back in; you can only be in what you
can see. Resting nowhere pops the card out (§3); releasing nowhere writes
nothing (§5). A Card's region, its whole box (§7), is the same kind of
box.

Every drag starts inside exactly one, determined by what the item already
is and how its column is currently displayed — except a drag picked up
from Unsorted, which starts popped out with no context (§3). Nothing about
the drag's start is a user choice. **A Free Card's drag never starts
inside a Card** — only a column/sub-row, or (from Unsorted) nowhere; a
Card is reachable only by zooming in (§1.1, §3). **A Stub's drag starts
at its *containing Card's* Descendants layer** — the nearest Free
ancestor's section, whatever the Stub's depth beneath it: a grandchild's
drag starts in the same section as its parent's, and popping out of it
lands in the column/sub-row that contains that Card (§1.1, §8).
Reordering it among its siblings costs no pop at all.

**Why the sub-row and not the column, in expanded mode:** an expanded
column exists precisely to make each workphase individually targetable. If
the whole column were the context, moving between its sub-rows would be a
free in-context reposition — and the workphase distinction the display mode
was configured to expose would carry no weight during a drag, which is the
one moment it most needs to.

### 1.1 The board is a strict stack of layers

**There are exactly three layers, and a drag is always in exactly one:**

| Layer | Reached from | Zoom-in target | Within-action |
|---|---|---|---|
| **Board** | (the top) | a column/sub-row | §5's band, on release |
| **Column/sub-row** | Board, or a Card's Descendants popping out | one of its own Cards' Descendants | reposition — the ghost's slot, named by anchor + side (§2) |
| **Descendants** | its Card's own column/sub-row, by zooming into the Card; or where a Stub's drag starts (at any depth beneath that Card) | *(none)* | manual hierarchy placement — gap + depth (§7) |

**Every Card has a Descendants layer, a childless one included.** A
childless Card's has one state, which makes the item its only child
(§7.1). The Backlog column and the Done column are at the Column/sub-row
layer, so a Card in either list has its Descendants below that list, and
popping out of it lands in the list.

**The Card has no layer of its own** between its column and its
Descendants. Why not: a release there could only make the item the last
child, or set a Stub back down where it was picked up, and the
Descendants layer's gap and depth offer both. It would cost one more
hold to reach the Card's Stubs, and one more pop to leave the Card.

**Three rules govern every transition:**

1. **A release always commits the locked layer's own within-action** —
   never a foreign region's, no matter where the bare cursor is resting.
   Why: a Card is a region too. If a bare hover could commit whatever
   region it rests on, every column's bands and every Card's attach would
   be live at once, all the time, and a release could mean too many
   things. Locking one layer keeps exactly one meaning live (§2).
2. **Popping is always exactly one layer.** Zooming in reaches only the
   *next* layer down — Board into a column/sub-row, a column/sub-row
   into one of *its own* Cards' Descendants — never a foreign column's
   Card and never two layers in one hop. Popping out always lands on the
   current layer's own *parent* — Descendants' is the column/sub-row
   that contains its Card, **never Board directly**. Moving from one
   Card to a different one — even a sibling in the same column — always
   passes back through the column layer first; there is no direct
   sibling-to-sibling hop.
3. **Zooming in is a duration-only signal; zooming out is duration *or*
   distance**, at every edge of the stack (§3.1). The asymmetry is
   deliberate: zooming in can mean a
   reparent, so it earns a sustained, unambiguous hold; zooming out never
   changes what anything *is*, so a fast, decisive yank is allowed to
   satisfy it. A "yank a Stub out of its Card, and the cursor is already
   well past the column too" gesture cascades through **two** pops in
   quick succession as a consequence of rule 2 alone — no special
   two-layer-skip case is needed: the first pop lands on the containing
   column, and that column's own zoom-out threshold is then evaluated
   fresh against the same, still-distant cursor position.

**Because of rule 1, the band guides (§5) only draw anything at Board
layer.** A locked column/sub-row shows no dashed lines on any *other*
column, and a locked Card's Descendants shows none at all — there is
nothing to cue, since nothing about a bare hover elsewhere would change
what a release does.

**The locked layer itself always gets an outline, at every layer** —
whichever region or Card is currently locked — so which layer you're in
is legible on the board itself. Its color is tunable,
`activeContextOutlineColor`.

**A drag leaves every Card's list of Stubs as the user set it**,
collapsed or expanded, through every layer change and after the release.
The exceptions:

- **The carried item's attached descendants aren't drawn while it's
  dragged** (§7.2), a Card's Stubs or a Stub's branch. After the drag,
  they're drawn again, and a Card's list is back as the user set it.
- **A Card the drag zooms into opens** (§6.1). If the drag leaves it
  again, it goes back to how the user set it. If the item is attached into
  it, it stays open, so the item's new place is in view.

After a move and through a reload, a list stays as the user set it by
[`../item-attachment/`](../item-attachment/) §12's rule, the same as
through a drag.

## 2. Default assumption: reposition in place

**A drag is assumed to be a reposition within its current context until the
user demonstrates otherwise.** This is the central bias of the whole
interaction: the common case (reordering) requires no precision, and the
rarer, more consequential cases (changing workphase, changing parent) are
what require the user to do something deliberate.

While the item is in-context:

- It receives a **tilt** on pickup, indicating it's held.
- It is **bounded by its context.** The card follows the cursor only within
  the context's own extent; movement that would carry it outside is not
  followed until a pop.
  - In a **merged** column this reduces to a horizontal axis lock — the
    only way the card *itself* is ever visibly held back is sideways; it
    moves freely up and down within the column. *(This is about how far
    the carried card itself follows the cursor, a separate question from
    the paragraph below.)*
  - In an **expanded** column the sub-row bounds the card **vertically as
    well**. Drifting toward the sub-row above or below is held exactly the
    way drifting toward the next column is, and crossing it is a pop.

  **Whether the *context itself still holds* is a separate question from
  the clamp above, and for a merged column the two are measured against
  different boxes.** §1's region — what §5's bands are measured against —
  is the column's content-sized list box, sized to its own cards; a short
  merged column's own empty space below its last card is outside that
  box, i.e. nowhere. Measured against that box, leaving the cards for the
  empty space would count as leaving the context and start the pop-out
  clock (§3) — visibly wrong, since the cursor is still plainly inside the
  column. So the context is judged to still hold there: a merged column
  is bounded, for *this* purpose only, by its own outer body (the
  column's full available-height box) — taller than, and never resized to
  match, the content-sized box §5's bands carve out of. Sub-rows have no such gap (a sub-row's
  box already is its full bound) and are unaffected either way.

  The Backlog column and the Done column are bounded as a merged column
  is. Each draws its cards as a content-sized list in a
  full-height body, so the context holds over its outer body, and the
  carried card follows the cursor up and down anywhere in it, held back
  only sideways.
- A **ghost** shows the slot it would land in, and a **side highlight** on
  a neighboring item shows which item it is anchoring to and on which side.
  In a column or sub-row, **a release lands the item exactly where the
  ghost is**:
  1. **The ghost's slot follows the list's standard shuffle** — the
     neighboring cards slide aside to open a gap wherever the carried card
     is, the ordinary sortable-list behavior.
  2. **The dragged card's own slot counts too.** Resting over the place it
     was picked up from opens no gap anywhere else; nothing shuffles.
  3. **The slot is saved by naming one of its two neighbors** — "after"
     the card above the ghost, or "before" the card below it. Which one
     depends on where the carried card sits relative to the ghost's
     middle: above it names the card above; below it names the card
     below. The side highlight sits on the named neighbor, so the
     highlight and the release always name the same card.
  4. **At either end of the list there is only one neighbor**, so it is
     always the one named. A ghost alone in its list names nothing, and
     the release takes the column's no-anchor slot (§5's middle-band
     meaning; an item with no comparable position to keep lands last,
     §10).
  5. **Setting a card back down in its own slot is not a no-op** when it
     has a neighbor. On screen, "after the card above" and "before the
     card below" are the same slot; in the workflow-wide order they can
     differ, because items this view doesn't show can sit between the two
     neighbors ([`../positioning/`](../positioning/) §5). So the
     release saves the named anchor, and the item may move relative to
     those unseen items. Only a card alone in its list, set back down, has
     nothing to name and writes nothing (§10).
  6. **The Done column has no slot to choose, and the Backlog column is
     ordered as any column is.** The Backlog column's
     items hold places in the workflow's order, and rules 1–5 hold there
     as in any column. The Done column's Free items carry no position and
     read newest completion first
     ([`../item-positioning/`](../item-positioning/) §6), so its ghost
     doesn't follow rule 1's shuffle: an item from another column rests
     first, as the newest completion (§10), and a card already in the list
     rests in its own slot. A card set back down in the Done list writes
     nothing. A release there names no card, so the Done column draws no
     side highlight, and the Card a drag zooms into there is §6.1's.

  **Why not the half of the hovered card:** the gap is drawn from list
  order, so choosing the side by which half of a card the carried card's
  center is in can land a drop one slot away from the ghost. **The same
  rule holds in a Card's descendants section (§7.1).** The carried
  item's attached descendants aren't drawn there (§7.2), so a neighbor
  is always the row beside the ghost.

**A release always commits the in-context meaning above, no matter where
the bare cursor is resting** (§1.1 rule 1). The card never visually leaves
its context (it's bounded, per the bullet above), so nothing shown ever
promises a foreign region's meaning. Reaching any *other* meaning — a column's band (§5), a
different column/sub-row's in-context placement, a Card's attach (§6) —
always requires an actual pop first (§3), never just a glance.

## 3. Popping

**The cursor, not the card, decides whether the context holds.** Because
the card is axis-locked, the cursor can leave the context while the card
cannot follow. For a merged column, "the context" here is its outer body,
not the content-sized box §5's bands are measured against (§2).
Popping is two-way, and each way takes its own sustained signal (§3.1), and
each way moves exactly one layer of §1.1's stack:

- **Pop out.** When the cursor has stayed *outside* the card's context —
  anywhere: another column, the gap between columns, Unsorted — past the
  pop-out threshold, the item pops out to its **parent layer** (§1.1 rule
  2): a column/sub-row's parent is Board — the item **snaps to the cursor
  and follows it freely**, belonging to no context; Descendants' parent
  is the column/sub-row that contains its Card — the item becomes
  bounded by *that* instead, still locked, just one layer shallower, and
  is shown there as a Free Card (§8). The snap is a short tween from
  where the card was clamped to the cursor (or to the new, wider
  context), chasing it if it moves meanwhile; its length is tunable
  (`popSnapMs`; 0 teleports).
- **Pop in.** From Board, a popped-out item enters a column/sub-row when
  the cursor has stayed in that context's *region* past the pop-in
  threshold and is in the middle band (§5) when the clock runs out — any
  column, **including the one it just left**. From inside a locked
  column/sub-row, the cursor resting on the card the side highlight names,
  past its own (duration-only, §1.1 rule 3) two-stage threshold (a dwell,
  then a cue — §6.1), zooms into that Card's Descendants instead (§7) —
  never a foreign column's Card, and never reachable from Board
  directly. Either way, the clock counts time in the region/Card, not in
  a band: time spent in the top or bottom band of a column still counts
  toward its own pop-in, and sliding into the middle band after it pops in
  at once. The item is now positioned within the new context under its
  rules **and bounded by it**, exactly as it was bounded by the one before.

For the Backlog column and the Done column, as for a merged column, "the
context" is the outer body (§2). In the Done column, the
Card a hold zooms into is the one under the cursor, not one the side
highlight names (§6.1).

A release while genuinely popped out to Board still resolves by whatever
column/sub-row is under the cursor: its band (§5), or nothing at all
between columns — this is Board layer's *own* in-context meaning (§2),
just phrased as a band instead of an anchor because there's no specific
card to anchor against yet. Staying in a region long enough says "I want
*into* this column's context, to choose the position myself" (or, for one
of its own Cards, to go on and attach into it, §6). The bands are three
quick auto-placements — top, bottom, or just "move it here" — for when the
column change is what matters and the exact position isn't. Popping in is
only needed to reach a column's *in-context* placement (anchor + side).

The one drag that starts without a context is one picked up outside every
context (Unsorted is drag-source only): it begins popped out.

**Why two ways:** leaving and entering are separate, deliberate acts, and
the popped-out state between them is a real place to be — neither a
single pop that frees the card for the rest of the drag, nor a direct
transfer between contexts with no free state at all.

### 3.1 A pop requires a demonstration of deliberateness

**The rule is that popping is never incidental** — it takes a sustained
signal from the cursor, not a momentary crossing. This is what lets §2's
"assume reposition" bias hold: brushing past a neighboring context while
reordering must not reparent anything.

**The thresholds are tunable values, not fixed here.** Their provisional
value is about half a second of the cursor resting continuously inside
(or outside) a context. The model is settled — pop out, then pop in; a
placement in a different column costs both, back to back — and none of
the values are: all are tuned by feel, with no target settle time
committed. Each edge of §1.1's stack has its own clock:

- **Pop-out** (any layer, into its parent) — starts the moment the cursor
  leaves the context, wherever it goes, and resets when it comes back.
  Fires once `popDelayMs` has elapsed **or**, when `popDistancePx` is
  non-zero, once the cursor is at least that far outside the context's
  box; either satisfies. `popDistancePx` defaults to 0, which turns the
  distance term off. One clock serves every layer's pop-out, since
  zooming out never signals a reparent (§1.1 rule 3).
- **Pop-in, Board → Column/sub-row** — starts when a popped-out card's
  cursor enters a region (or at the pop-out itself, if the cursor is
  already in one), so the popped-out state always lasts at least
  `popInDelayMs`; fires from the middle band only.
- **Pop-in, Column/sub-row → a Card's Descendants** — duration-only, in
  two stages keyed on the relation the side highlight names (§6.1): a
  silent dwell (`cardZoomDwellMs`, about 500 ms), then a visible cue
  (`cardPopInDelayMs`, the cue's own length). The whole hold is their
  sum. It's kept apart from `popInDelayMs` because this is the edge that
  can mean a reparent, so it can be tuned to a more deliberate hold than
  an ordinary column pop-in.
  - In the Done column the two stages key on the Card under the cursor
    (§6.1).

**Whatever the values, zero included, a pointer sample settles.** With
the clocks at 0 and `popDistancePx` small, a transition fires the
moment its condition holds, and one sample can satisfy a zoom-in and a
pop-out in turn: the cursor in the column, but more than `popDistancePx`
outside the Card the side highlight names. A sample that would carry
the drag back to a context it has already been in during that sample
leaves it there, so that example ends in the context the sample started
in. Outward cascades, one layer after another, are unchanged.
**Why:** without the rule, the two transitions would answer each other
forever.

The cursor's region is the bounded box of §1 — outside every box, over
Unsorted or a broken column, the cursor is nowhere and a release there
writes nothing (subject to §2's "always the locked context's own
within-action" once anything is locked at all).

### 3.2 Invalid targets are never poppable

**A context the drop would be rejected from must not be enterable.** If the
API would refuse the resulting parent — cycle, over the depth cap — the
gesture must never let the user pop into it in the first place.

The user should never watch an item settle into a place and then bounce
back. Validity is decided before the affordance is offered, using the same
rules the API enforces (see [`../item-attachment/`](../item-attachment/)
§7–§8).

**One explicit exception: a tab state at Descendants layer (§7).** A tab state is a discrete depth the ghost snaps to inside a
context the item is already in, not a target it pops into. An over-cap tab
state is therefore *reachable* — the ghost renders there with a visible
invalid cue (its look isn't a rule yet; see Open questions) — and a
release in it **commits nothing**,
exactly as if the item had been set back down. The rule above still
holds for what it was written for: no *context* — a column, a Card — that
would reject the drop is ever enterable. A cycle needs no cue at all: the
dragged item's own subtree travels with it and is never a placement
candidate, so no tab state can make an item its own descendant.

## 4. Target classification at drag start

**When a drag begins, every visible target is classified against the item
being carried**, and that classification is shown. Three states:

| State | Meaning |
|---|---|
| **Valid** | A legal drop for this item. |
| **Cycle-forming** | The target is the dragged item, or one of its descendants. |
| **Depth-capped** | Legal parent-wise, but the resulting depth would exceed `CAP`. |

**Classification is computed once, at drag start.** The item being carried
doesn't change mid-gesture, so neither does what any target *is* to it.
This is a per-drag property, not a per-hover one.

**It counts over the tree as the board's pending writes leave it**
(§10). An item whose attach or reparent is still in flight counts where
the write puts it, and its subtree moves with it. An item whose detach
is in flight counts as Free and keeps its parent, as a detach does
([`../item-attachment/`](../item-attachment/) §11). So it's still a
descendant of the Card it's leaving, for depth, for cycles and for
its tier (§4.1). Why not the stored tree: the board draws a pending
write as landed (§10), so a target at the cap's edge could read Valid
where the board draws it a level too deep, and the server would refuse
the drop.

**Cycle-forming wins.** A descendant of the carried item is Cycle-forming
even when it would also fail the depth cap — it is never a "real target"
for its own ancestor.

**A place that's no target at all isn't classified.** The Unsorted
bucket, a broken column and an expanded column's outer wrapper are nowhere
(§1, §3.1): no drag enters them, and a release there writes nothing, for
every item alike.

**A Stub drag is classified exactly like a Card drag**, full stop.

**The depth cap reaches the board over the API.** `GET /boards/:id`
carries `itemDepthCap`, the cap the API itself enforces, so the board and
the API always judge depth against the same value
([`../item-attachment/`](../item-attachment/) §8).

**Every Stub is classified individually**, like any other target.

### 4.1 Each target is drawn by what it can be

**While an item is dragged, every target is drawn at one of three
strengths, by what it can be to the carried item,** by
[`../hierarchy-placement/`](../hierarchy-placement/) §7's tiers. A
Valid target is what that page calls a legal parent. An *anchor* is a
target a release can place the item beside, as the ghost's named
neighbor (§2).

| Tier | What the target can be | Which targets |
|---|---|---|
| **Full** | A parent, so an anchor too | A Valid Card or Stub; an overflow row whose owner is Valid |
| **Mid** | An anchor, but not a parent | A Free Card that isn't Valid; a Stub that isn't Valid, whose parent is |
| **Low** | Not even an anchor | A Stub whose parent isn't Valid; an overflow row whose owner isn't Valid |

- **A Free Card is never Low.** A Card in a column can be named for a
  reposition whatever its state (§6.1), and a reposition sets no parent.
  So a Card that isn't Valid is Mid, whether it's a Free descendant of
  the carried item or too deep to take it.
- **A Stub is an entry,** so it takes its tier from its own state and
  its parent's, a Card's or another Stub's. Named as the ghost's
  neighbor, a Stub gives the carried item its own parent. That makes Low
  every Stub inside a Mid Card, a Free descendant of the carried item
  included, and a Stub too deep to sit beside. The carried item's
  attached descendants would be Low too, but they aren't drawn while
  it's dragged (§7.2).
- **An overflow row takes its owner's tier,** Full or Low. It stands for
  the owner's hidden children (§9), which are all Low when the owner
  isn't Valid. It's never Mid: it isn't an item, so it's never a parent.
- **No tier** for the ghost, which is drawn at its own strength (below),
  for the carried copy, for the rows a section draws under the hierarchy
  modal's backdrop (§7.3), or for a place that's no target (§4).
- **One tier for the whole drag, at every layer,** from pickup to the
  drag's end, by a drop, a cancel or a stop (§10). At the column layer no
  Stub is an anchor, and inside a Card no column Card is, but neither is
  dimmed for it. Why not a tier per layer: most of the board would dim
  and brighten again at every zoom in or out. After a drop the rows are
  drawn where the preview puts them (§10), at full strength.

**The board's values:** Mid is drawn at `overlayAnchorOpacity`, about
0.6, and Low at `overlayNeitherOpacity`, about 0.3. The ghost is drawn
at `overlayGhostOpacity`, about 0.3, a value of its own so that it can
part from Low's. All three are tunable.

**A row's tier dims its own content, and nothing it holds.** The drop
line keeps full strength on a Mid row
([`../hierarchy-placement/`](../hierarchy-placement/) §7). A Card's
Stubs are drawn at their own tier, not the Card's on top of theirs, so
a Stub in a Mid Card is drawn at Low, no darker.

**A dimmed target never shows a cue that starts a pop or a hold.** A
Card that isn't Valid never starts the zoom-in's dwell (§6.1). A Low
overflow row's hold never runs. A Cycle-forming owner's row is drawn
only in the section of a Card the drag can't zoom into, a Free
descendant of the carried item (§6.1, §7.2). Every placement beside a
Depth-capped owner's overflow row is over the cap (§7.3).

The classification and the tiers are settled. Their final look isn't a
rule yet (Open questions).

## 5. Card → column region: drop bands

**This section is Board layer's own within-action (§1.1) — it governs a
release only while the drag is genuinely popped all the way out, never a
bare hover while still locked somewhere else (§1.1 rule 1).** A Card held
over a column region, at Board layer, resolves by **vertical band**. Per
§1, the region is the whole column in merged mode and a single sub-row in
expanded mode; the bands are measured against whichever one applies:

| Band | Meaning |
|---|---|
| **Top** (above the top divider) | Position **before the first item** in the column. The ghost renders at the top of the list. |
| **Bottom** (below the bottom divider) | Position **after the last item** in the column. The ghost renders at the bottom of the list. |
| **Middle** (between the dividers) | **No position change.** An item from elsewhere takes the column's workphase and keeps the position it already has; the ghost renders wherever that existing position places it in this column's order. An item **already in this column or sub-row** — a covered-set member of the region it is released in (§8) — released here is simply being set back down — nothing is written. In an expanded column the region is the sub-row, so a member of sub-row `W2` released in sub-row `W3`'s middle band is a workphase change to `W3`, not a set-down. |

**Bands are pixel carve-outs anchored to the region's real content, never a
fraction of whatever's currently rendered.** Where the dividers sit is
governed by reservation, not a live measurement — and the reservation is
*exact*: a region's total rendered height never
changes whether or not it's the live hover target. Both drag copies — the
floating DragOverlay and the in-list ghost row — render as a fixed-height
**shortCard** at this layer (§5a), so the geometry below is built from two fixed facts
about that component, never a value found by feel: its height (`h`) and
the card lists' own shared gap (`gap`). Three shapes, read off the region's live
content rect and live card count on every sample:

- **A positional region (one or more real cards, in any column but the
  Done column):** two zones
  of `(h + gap) / 2` each, outside the list, labeled **"Move Top"** /
  **"Move Bottom"** — not the live hover target. (No "Move Auto": a middle
  release needs no label of its own, since in-context hovering already
  reads as "keep this position.") **The live hover target** (about to be
  committed on release, though not yet locked in) collapses both zones and
  fills the same reserved height with a real ghost — the ordinal placement
  of §10 — instead: the non-hovered list has `n − 1` gaps between its `n`
  cards and the hovered one has `n`, and the ghost row brings exactly
  `h + gap`, so the total never changes. **Hovering takes over the
  reservation; it doesn't add to it — net height never changes.**
- **A genuinely empty region:** one zone of `h` alone, labeled **"Move to
  {name}"** — there's no "first" or "last" to carve two dead zones around,
  and the hovered list holds the ghost with no sibling to gap against.
- **The Done column, with cards:** one **top-only** zone of `h + gap`,
  labeled **"Move to Done"**, at the top, where an item from elsewhere
  previews (§10). With *no* cards it collapses to the empty case above.

The carve is measured against the region's real content, **never the
visible-scrolled slice** — sharper than §1's "clipped to visible," which
governs only whether the cursor is *in* the region at all. A divider
scrolled out of view is neither drawn nor reachable until the cursor (or
the page) scrolls to it.

**The divider lines sit a full `h` in from each edge of a positional
region, and for two or more cards this deliberately bisects the first and
last rendered card.** That's intentional, not a bug: the dead zone is only
`(h + gap) / 2` tall, so a divider a full `h` from the edge falls at the
vertical midpoint of the real card now sitting there — a real card's own
height *is* exactly `h` for the life of the drag, both drag copies being
shortCard (§5a). Exactly where the line crosses a card is cosmetic; what a
release above or below it means is not.

**Exactly one card in a region halves the edge too** — to `(h + gap) / 2`,
the same as the dead-zone height — instead of the normal full `h`, so the
card stays a real, unlabeled middle band rather than being bisected with
nothing left on either side of the cut. This changes only where the *divider line* sits, never the
dead-zone reservation itself, which is already `(h + gap) / 2` on both
sides regardless of card count.

**The reserved space exists only at Board layer, and it collapses, not
merely hides, everywhere else.** §1.1 already states that the drawn guides
disappear the moment anything is locked (this region or a different one) —
that's a claim about the *cues*. This is a separate claim about the
*layout*: the carve-out and its dead zones vanish entirely the same
moment, and cards render back-to-basics adjacent with no reserved gap left
behind.

**The middle band is also the pop-eligible zone.** Holding there pops the
Card into the column — out of its old context first, then in (§3: two
thresholds, run back to back when the cursor simply rests) — after which
it is positioned by ordinary anchor+side hovering rather than by band.
Releasing without holding, or after popping out but before popping in,
commits the band's meaning.

**The reservation is derived from shortCard, not tuned.** `h` and `gap`
are fixed facts about the card component (§5a). The dividers, both
dead-zone heights and the one-card exception above all derive from the
same two numbers, so what the guides draw always matches what a release
resolves to. Neither is tunable.

**A band reads the region's live content rect and live card count on
every sample, never one frozen at drag start.** Why not freeze it: the
reservation is exact, so the ghost's insertion changes *where* the
reservation currently is, never the region's *total* size, and a live
read on every sample has nothing to get wrong.

**The bands are shown only at Board layer:** while
genuinely popped out, every column/sub-row draws two subtle dashed lines
at the boundaries, drawn from the same live rect the drop resolves
against. Which band a release resolves by is the ghost's to show (the
table above). The moment the drag is locked into anything — a
column/sub-row *or* a Card's Descendants — every guide disappears: there
are no bands to cue there (§2), and the absence of lines says so. Their
look isn't a rule yet (Open questions).

**Merged columns:** an item moved into a column covering multiple
workphases takes the **first workphase in the column's range**. The
ambiguity is harmless because positions compare across the whole workflow,
not within a workphase — see [`../item-positioning/`](../item-positioning/)
§2 and §4.

**Expanded columns:** the bands apply **within each sub-row**, and a drop
resolves to that sub-row's **exact** workphase — there is no range left to
be ambiguous about. "First item" and "last item" mean first and last *of
that sub-row*. Because each sub-row is its own context (§1), landing in a
different sub-row of the same column is a genuine workphase change reached
by popping, not an in-context reposition that happens to cross a line.

**A Quick Card counts as in the first workphase,** the one
the board shows it in
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3), for a
drop's resolution, as a Stub counts as in the workphase its Card is
shown in (§8). A Quick Card is the Card of a Free, Active item tracked
by Quick, and it holds no workphase. So it's a covered-set member of the
region that holds the first workphase, the column in merged mode or the
first workphase's sub-row in expanded mode
([`../item-positioning/`](../item-positioning/) §4). Released there in
the middle band, it's set back down, and nothing is written.
Repositioned there, by a band or beside a neighbor, it's a position-only
reorder that names no workphase, and it stays tracked by Quick
([`../item-status/`](../item-status/) §4.7). A drop on another
workphase's region names that workphase, and saves the item as
Workflow. A drop on the Backlog or Done column names only a status, and
leaves its saved choice as it was. The Stubs of a Quick Card count as in
the first workphase too.

**Planned:** A drop of an item saved as Quick on the region that holds
the first workphase keeps it Quick, wherever it comes from: a Card from
the Backlog or Done column, or a Stub detached there (§8). The drop
names `active` and no workphase, so the item ends a Free, Active item
tracked by Quick, shown with the first workphase's items, and isn't
filed in the first workphase ([`../item-status/`](../item-status/)
§4.3, §4.7). The bands place it as they place any item from elsewhere:
the top first, the bottom last, and the middle at the position it keeps,
or last with none to keep, as an item from the Done column has none
([`../item-positioning/`](../item-positioning/) §2.1). On any other
workphase's region, the drop names that region's workphase and saves the
item as Workflow. So a drop keeps an item's saved choice everywhere but
on a workphase after the first. Replaces, for an item saved as Quick
dropped on the region that holds the first workphase, the table's "An
item from elsewhere takes the column's workphase".

**Planned:** A Quick Card here is read by how its item is tracked in
effect, and is Active. The checkbox a Card carries follows its item's
saved choice instead, in any status
([`../item-attachment/`](../item-attachment/) §12).

**The Backlog column takes a positional region's bands**,
labeled "Move Top" and "Move Bottom": the top places an item first, the
bottom last, and the middle keeps its position, or places it last with
none to keep
([`../item-positioning/`](../item-positioning/) §2.1 and §7.5). Each writes `status: backlog`, with the first or last Backlog
item as the anchor for the top or the bottom, and none for the middle.
An item already in the Backlog list, released in the column's middle
band, is being set back down, as a covered-set member is in a workphase
column (the table above), and nothing is written. An empty Backlog column takes the empty region's single zone, "Move to
Backlog". **The Done column collapses to a single band**, labeled "Move
to Done", whatever its card count, with a top-only zone of `h + gap`
when it holds cards. A drop on it writes `status: done` with no anchor
and holds no position, so an item from elsewhere previews first in the
Done list (§10). A Card, a Stub or an item from Unsorted may be dropped
on either column, and it becomes a Free item with that status. The Done
column offers no positioned insert: Free done items carry no position,
so they can't serve as anchors. That changes the geometry a carried card
sees while hovering, not only what a release resolves to. A done Card's
Stubs keep positions, and are anchorable (§7).

## 5a. The dragged card's own visual collapse

**At Board and Column/sub-row layers, both visible copies of a Card being
dragged — the floating DragOverlay copy and the in-list ghost row — render
as shortCard**, a fixed-height compact mode. These are the only layers with
bands (§5), so the carve-out reservation always has shortCard's one exact
height to reserve.

**At the Descendants layer, both copies are a Stub row instead**, like
the rows the item will be placed among. The carried copy switches at the
zoom-in from a column into a Card and switches back at the pop-out to a
column; a Stub's own drag starts at the Descendants layer, so it is a
Stub from pickup. It is as wide as a
row in that Card's section, keeps a "held" treatment (a shadow) so it reads
as carried rather than as one of the rows, and stays under the pointer
through the switch in both directions. **Why:** a shortCard held inside a
Card's box covers most of the descendants section, hiding exactly the rows
the user is placing among — and at Descendants layer (§7) the rows are
where a depth is chosen.

**Both Stub-row copies are drawn as done whenever the item
would read Done where the ghost is**: its own status and the statuses of
the Attached ancestors it would have there, up to and including the
first Free one ([`../item-status/`](../item-status/) §5;
[`../item-attachment/`](../item-attachment/) §12). The ghost previews
where the release lands the item (§10), and the carried copy matches it,
so one item never shows two looks side by side. A Done Stub carried
from a Done Card into an Active Card's section loses the look as the
drag zooms into that Card, unless its own status is Done. A shortCard
copy draws no done look, since a Card has none.

**Both Stub-row copies draw the Stub's checkbox** as a row
where the ghost is would draw it
([`../item-attachment/`](../item-attachment/) §12): checked whenever the
copy is drawn as done, and one that can't be changed under a parent that
would be Done there. Neither copy's box takes input. A shortCard copy
draws no box.

**Planned:** Both shortCard copies draw a Card's checkbox as the Card
would draw it where the ghost is
([`../item-attachment/`](../item-attachment/) §12), so the item is drawn
as it will land. A Card saved as Quick has its box over the region that
holds the first workphase, over the Backlog column and over the Done
column, checked over the Done column, and none over another workphase's
region, where the drop makes it Workflow
([`../item-status/`](../item-status/) §4.7). A Card saved as Workflow
has none anywhere. A Stub saved as Quick, popped out of its Card to a
column, swaps a Stub's box for a Card's, and a Card zoomed into a
section draws a Stub's box (above). Neither copy's box takes input.
Replaces this section's "A shortCard copy draws no box".

**Every Stub-sized row is one fixed height, with a type pill or
without.** That's a section's rows, the ghost among them, an overflow
row (§9), the hierarchy modal's rows and the rows a section draws under
its backdrop (§7.3), and the carried copy, its border drawn inside that
height and its branch's line (below) outside it. A row's type pill fits
the title's line, so a typed row is no taller than an untyped one, and
nothing a row holds changes its height.
**Why:** the side highlight is chosen by where the carried copy sits
against the ghost's middle (§2, rule 3), and the copy stays under the
pointer through the switch (above). Both are exact only when a row's
height is one known fact, as shortCard's is at the column layers. Why
not let a pill grow its row: both would be off for every typed item,
and most are, since the board's add form always sets a type.

shortCard is a Card *mode*, not a fifth representation tier alongside
Stub/Card/Sheet/Headline — a compact Card on the board is still the
board's draggable unit:

- **One pills row.**
- **Title** truncates to one line.
- **Description** clamps to exactly one line, with the space reserved even
  when the item has no description at all — so the collapsed height
  doesn't vary on whether a description happens to be set.
- **No assignee footer** — never rendered while dragging, not even
  collapsed.
- **The attached-children indicator and count are fully suppressed** —
  not shown collapsed, not shown dimmed, simply gone from both copies.
  The item's attached descendants go unrendered for as long as it's
  dragged (§7.2), and the carried copy says how many there are on a line
  of its own (below).

**Why:** a full Card's real height is otherwise unbounded (a long
description, many attached children, an assignee footer). shortCard fixes
both drag copies to one exact height, which is what makes §5's carve-out
reservation *exact* rather than an approximation.

**The carried copy of an item with a branch shows its count on a
second line** ([`../hierarchy-placement/`](../hierarchy-placement/)
§8), in either form. Its total counts the rows past a section's shown
levels (§9). An item whose children are all Free has no branch (§7.2),
so no line.
- **The line goes with the copy through every switch** (above): a Card
  zoomed into a section keeps it as a Stub, and a Stub popped out to a
  column keeps it as a shortCard. A shortCard copy's tilt (§2) turns it
  too.
- **The ghost has none,** in either form.
- **It adds nothing to the copy's box,** a Stub row or a shortCard. So
  the bands' reservation (§5), the side highlight (§2, rule 3) and the
  copy's bound (§2) read the box as they would with no line. They're
  exact only because the box is one known height at every layer
  (above).
- **It covers what's below the copy:** in a section, the row just below
  the ghost; in a column or a sub-row, the top of the Card below the
  ghost and the gap above that Card. The bound holds the box alone, so
  at a section's or a sub-row's last row the line can hang past the
  Card's or the sub-row's bottom edge.

The line's look isn't a rule yet (Open questions).

**On drop, the ghost returns to full height.** How it gets there isn't a
rule yet (Open questions).

## 6. Card → Card: attach

**Dropping a Card onto another Card attaches it as a Stub, holding no
workphase and keeping its own status**, and it reads as the later of its
own and its new parent's
([`../item-status/`](../item-status/) §5). The drag zooms into the Card (§6.1), which
lands in the Card's Descendants layer, and a release there places the
item by gap and depth among the Card's Stubs (§7). An item brought in
**from outside** — a Free Card, or a Stub detached from another parent
— starts in the last gap, so a release right after the zoom attaches it
as the **last child**. Moving the cursor first places it anywhere else
among the Card's Stubs, at any depth the gap offers (§7.1).

An attach's consequences — the reparent, the `projectId` cascade if the two
cards are in different projects, the legality of a done parent — are all
[`../item-attachment/`](../item-attachment/)'s rules, applied unmodified.

**How this is distinguished from inserting *between* two cards.** The drag
visuals push neighboring cards apart to make room for the ghost, which
reads as "inserting between these two" — the very gesture attaching has to
be told apart from. **The pop threshold is what separates them**, not
geometry: hovering between two cards is a reposition no matter how precise
the aim, and entering a card's context requires the sustained hold of
§6.1. Insertion is the default
because it's the common case; nesting costs a deliberate hold.

This is why §2's "assume reposition" bias and §3.1's "never incidental"
rule carry real weight here — they are the answer to this ambiguity, not
general principles that happen to apply. What the transition means is
settled; how its cue finally looks isn't (Open questions).

The carried card keeps following the cursor while locked into the target
Card's Descendants (bounded to the Card's box, the same "clamped, not
frozen" treatment as any other locked context, §2), and the ghost
follows it among the Card's Stubs (§7.1).

### 6.1 Which Card is zoomed into

**The Card zoomed into is the one the side highlight names.** Cards
always just make room for the ghost (§2); what matters is the **named
relation** — which neighbor of the ghost the side highlight names, and on
which side (§2, rule 3). Holding that relation steady is the signal. Why
not the Card under the cursor: it also slides aside to open the ghost's
gap, so resting on it would mean both "move out of the way" and "let me
in", and the cursor would keep leaving it and restarting the clock.

**Friction is intended.** Reparenting is the rarer action, so zooming in
takes a deliberate hold. Erring toward too hard is fine — better than
zooming in by accident while repositioning (§2's bias).

- **First a dwell, with nothing new shown** beyond the side highlight
  itself, so an ordinary pause while repositioning stays a reposition.
- **Then a visible cue on the named card, ending in the pop.** The cue
  shows its progress, which says how long to keep holding, and that
  letting go before it completes still just repositions. When it
  completes the pop happens and the locked-layer visuals take over: the
  card gets the locked outline (§1.1) and opens with the ghost in the
  gap it starts in (§7), and the carried copy becomes a Stub (§5a). The
  cue's look isn't a rule yet (Open questions).
- **The cue never moves or resizes anything.** Nothing on screen changes
  shape while it runs, so it can't shift the ghost or change which card is
  named.
- **Both clocks reset whenever the named relation changes**: a different
  card, or the same card on its other side. The same card only changes
  side when the ghost moves past it — always a visible reshuffle — so the
  cue only ever runs while nothing on screen is moving, and a release
  commits the same thing it would have when the cue started. Both also
  reset on a pop-out and on a cancel. Why not reset only when the named
  card changes: a wobble across one card would keep the cue running
  through a reshuffle, and a release's meaning would change mid-cue with
  nothing on screen to show it.
- **An invalid target never starts the dwell.** A Cycle-forming or
  Depth-capped card (§4) can still be named for a reposition, but it is
  never a zoom-in candidate (§3.2).
- **A release before the pop commits the reposition** (§1.1 rule 1:
  nothing has been entered yet).

Both stages are durations, so §1.1 rule 3 (zooming in is duration-only)
still holds, and both are tunable, like every other threshold (§3.1).
The Card's own box keeps its other jobs: bounding the carried copy once
inside, and deciding when the drag pops back out. A ghost alone in its
list names no card, so there is nothing to zoom into from there.

**In the Backlog column, the Card zoomed into is the one
the side highlight names**, as in any column (§2, rule 6). **In the
Done column, it's the Card under the cursor**, and no side highlight is
drawn. The Done list's cards don't make room for the carried card as it
moves (§2, rule 6), so the Card under the cursor holds still, and
resting on it has one meaning. The stages above hold, keyed on that
Card in place of the named relation:
- the dwell shows nothing new, as there's no side highlight;
- the cue runs on the Card under the cursor;
- both clocks reset whenever the Card under the cursor changes, the
  cursor leaving every Card included, and on a pop-out and a cancel;
- the cursor over the ghost, or over the list's empty body, is over no
  Card, so nothing starts;
- an invalid target never starts the dwell.

A release before the pop commits the Done list's own within-action
(§2, rule 6): `status: done` for an item from another column, and
nothing for a card already in the list.

## 7. The Descendants layer: manual hierarchy placement

The Descendants layer is a Card's (§1.1), and a Stub's drag *starts*
there (§1, §8). Any other item reaches it by zooming into a Valid Card
from the column/sub-row that contains it (§3, §6.1): a Free Card, or a
Stub that has left its Card, back into that Card or into another. On
the board, **the layer is bounded by the whole Card's box**, its title
and padding included; while the hierarchy modal holds it, by the
modal's box (§7.3). Its within-action is precise placement in the
parent's hierarchy, by the gap-and-depth rule the project sidebar uses
too ([`../hierarchy-placement/`](../hierarchy-placement/)). At this
layer **both copies are Stub rows** — the in-list ghost and the carried
copy under the cursor — and the Column ↔ Descendants boundary converts
both, both ways (§5a, §8).

**The zoom doesn't take the ghost's gap from the cursor.** The ghost
starts in the last gap, as `P`'s last child, for an item from outside
(§6); in its own slot, for `P`'s own Stub coming back in from the column
(§8), when the section shows that slot. The cursor moves it from there.
So a release right after the zoom attaches an item from outside as the
last child, and sets `P`'s own Stub back down, writing nothing (§7.1).
Why not the gap under the cursor: the cursor rested there to name the
Card to zoom into (§6.1), not a place among its Stubs.

**A Stub whose own slot the section doesn't show,** one picked up in the
hierarchy modal (§7.3), starts as an item from outside does when it
comes back in from the column: in the last gap, as `P`'s last child. A
release right after the zoom then moves it there. Why not start it in
its own slot: the slot is behind an overflow row (§9), and the section
can't draw a ghost there.

Why not a band on the Card (top half for first child, bottom half for
last child, a middle to hold): placement here is a **range** of depths,
in any gap among the Card's Stubs, not three fixed options.

### 7.1 Gap and depth

**Placement here is
[`../hierarchy-placement/`](../hierarchy-placement/)'s gap and depth**,
with Card `P`'s descendants section as the hierarchy. On the board:

- **The gap is the ghost's slot**
  ([`../hierarchy-placement/`](../hierarchy-placement/) §1), in the same
  list shuffle as a column's (§2): Top is the row above the ghost, and
  Bottom the row below.
- **The root is Card `P`**, so the shallowest level is *`P`'s own
  children* ([`../hierarchy-placement/`](../hierarchy-placement/) §3). An
  item can never be tabbed out of `P` — leaving `P` is a zoom-out (§8),
  not a tab state.
- **A Card with no attached children is an empty hierarchy**
  ([`../hierarchy-placement/`](../hierarchy-placement/) §2): its one
  state makes the item `P`'s only child.
- **An item set back down in its own gap, at its own depth, writes
  nothing** ([`../hierarchy-placement/`](../hierarchy-placement/) §5).
  That gap and depth resolve to the slot it was picked up from (§2, rule
  2). A column is different: there the same set-down still saves its
  anchor, because items the view doesn't show can sit between the
  neighbors (§2, rule 5).

**The section places against the whole hierarchy,** though it shows
only some of its levels (§9). An overflow row stands for the hidden
children of the row above it, `R`, at their level. It slides aside for
the ghost as any row does, and can be the neighbor the side highlight
names:
- **Between `R` and its overflow row** there's one state: `R`'s first
  child, as in the gap under any row whose child is below it
  ([`../hierarchy-placement/`](../hierarchy-placement/) §1).
- **Below the overflow row** the states run from Bottom's depth up to
  the overflow row's level, where the item becomes `R`'s last child.
  Nothing is tabbed right of an overflow row. That would place the item
  inside a hidden subtree the user can't see.
- **Below a row at the last shown level with no attached children,**
  tabbed once right, the item becomes that row's only child, one level
  deeper than the section shows.
- **Anywhere else among `R`'s children** is the hierarchy modal's
  (§7.3).

### 7.2 What travels with the item, and what's invalid

**The dragged item carries its whole subtree, and its branch isn't
drawn while it's dragged**
([`../hierarchy-placement/`](../hierarchy-placement/) §4, §8). On the
board the branch is the item's attached descendants at
every depth, a Card's as well as a Stub's. It leaves every list that
draws it: the section, the hierarchy modal and the rows a section draws
under the modal's backdrop (§7.3), with the overflow rows its rows own
(§9). The carried copy shows its count (§5a).

- **A Free descendant isn't part of the branch,** nor is anything under
  one. It's a Card in its column, drawn at its tier, and its Stubs stay
  in its section (§4.1).
- **The branch is read from the tree as the board draws it,** its
  pending writes included (§4, §10).
- **The rows below a Stub's branch move up at its pickup,** by the
  branch's height. A Card's pickup draws its copies as shortCards
  (§5a), which leave its Stubs out already, so the branch moves nothing
  more there. Its zoom into a section adds one row, the ghost, and not
  its branch's rows. How either should move isn't a rule yet (Open
  questions).
- **When the drag ends, the branch is drawn under the item:** on a
  drop, where the preview puts it (§10); on a cancel, a
  release that writes nothing or one past the cap, where it was; on a
  stop, where the reloaded board has it (§10).

**The depth cap is checked per tab state, against the deepest descendant,
at absolute depth.** A state's resulting depth is `P`'s absolute depth in
the workflow plus the relative depth, plus the dragged subtree's height
([`../hierarchy-placement/`](../hierarchy-placement/) §6;
[`../item-attachment/`](../item-attachment/) §8). A state that would
exceed the depth cap is still reachable — the ghost snaps there with a
visible invalid cue (its look isn't a rule yet; Open questions) — and a
release in it **commits
nothing**, the same as setting the item back down where it was picked
up. This is the one exception to §3.2's "never enterable," for the
reason given there. Sibling states in the same gap that do fit stay
valid; validity is per state, never per gap.

### 7.3 The hierarchy modal during a drag

**A hold beside an overflow row opens the hierarchy modal** (§9). It
runs while the ghost sits directly above or below an overflow row, at
that row's level, so as `R`'s first or last child (§7.1), with the
cursor inside the Card's box, the layer's bound (§7). Moving the ghost
to another gap or another level resets it, and so does the cursor
leaving the Card's box.
Any item at the Descendants layer can open it: one of the Card's Stubs,
or an item that zoomed in from outside. The hold has a zoom-in's two
stages (§6.1): a dwell with nothing new shown (`modalHoldDwellMs`,
about 500 ms), then a visible cue on the overflow row that shows its
progress (`modalHoldCueMs`, about 800 ms). Both are tunable, like every
other threshold (§3.1). A release before it completes
commits where the ghost is. Why a dwell first: a pause beside an
overflow row is also a drop as `R`'s first or last child, so an
ordinary pause there mustn't open the modal.

**The hold doesn't run in an over-cap state** (§7.2): no dwell, no
cue, and the modal doesn't open. Every placement among `R`'s children
is at the overflow row's level, so a modal opened from there would
offer no valid state the section doesn't. It's the same reason a
Card's zoom-in never starts on an invalid target (§3.2, §6.1).

**While the modal is open during a drag, it's the Card's Descendants
layer,** drawn whole, not a layer of its own:
- **It bounds the layer.** The gap and the depth are read from where
  the cursor is over the modal's rows, and the carried copy is held to
  the modal's list. The modal's box, its header included, is the box
  the pop-out clock measures against, so a cursor over the header is
  still inside it. The Card and its section, under the backdrop, take
  no part.
- **Its rows are classified, and drawn by their tiers, as the section's
  are** (§4, §4.1), and the carried item's branch is left out (§7.2).
- **A release places by gap and depth** among the Card's descendants,
  as in the section (§7.1, §7.2). The modal shows every level, so it
  has no overflow rows. An over-cap tab state is reachable there too,
  and commits nothing.
- **Leaving it is the pop out of Descendants** (§8). Past the pop-out
  threshold outside the modal's box, the modal closes and the drag is
  in the column/sub-row that contains the Card, so detaching takes one
  pop, as from the section. A drag that zooms back into the Card (§6.1)
  can open it again by a hold beside an overflow row, as often as the
  drag needs. Why not a layer of its own below Descendants: leaving it
  would drop the drag back into the section first, two pops to leave
  the Card, and the first would land where less is shown.

**A hold opens the modal under the cursor,** placed so that
the ghost's spot among `R`'s children, first or last, sits under it,
and the ghost stays about where it was. If `R`'s children run longer
than the modal, its list scrolls to put that spot under the cursor. The
modal is kept inside the window. When that shifts it, the cursor still
lies inside it, since the modal is smaller than the window, and the
ghost goes where the cursor is over the modal's rows. So opening reads
the gap and the depth afresh from the cursor, where a zoom into the
Card doesn't (§7).

**In a modal opened by a click** (§9), a drag can start from
any row. It starts at the Card's Descendants layer, as any Stub's drag
does (§1), and goes on as in a modal opened by a hold. Pulling the row
out of the modal closes it, and the drag is in the column/sub-row that
contains the Card.

**After a drag ends in the modal,** by a release or a cancel, the
modal stays open where it is, so the user can check where the item
landed, and pick it up again if it's wrong. A write still in flight
shows in the modal as in the section (§10). Escape during a drag
cancels the drag and leaves the modal open. Only with no drag running
does Escape close it (§9).

## 8. Stub → out: detach

**A Stub can be dragged out of its parent Card.** Its drag starts at its
*containing Card's* Descendants layer (§1, §1.1) — for a grandchild that
is still the Card's whole section, not its parent Stub's sub-list — so
the common case — reordering it among its siblings, or moving it under a
sibling — is the within-action there (§7) and needs no pop at all.
Leaving the Card is a zoom-out, and by §1.1 rule 2 it is **one pop**:
the cursor rests outside the Card's box past the shared pop-out
threshold (§3.1). The item is now **Free**: it arrives locked in the
column that contains the Card, represented as a Card rather than a
Stub, and is positioned by that column's within-action (anchor + side)
— or, after a further pop out to Board, by any column's band (§5).

**The Card's title and padding are inside the layer** (§7), so a
release over them places a Stub by gap and depth, as one over its rows
does.

Once Free, the item's relationship to its former parent is **preserved**
— detaching is not un-parenting. The exception is zooming into a
different Card, which is a reparent: the item arrives from outside, and
a release places it among that Card's Stubs (§6, §7). See
[`../item-attachment/`](../item-attachment/) §11.

**A detached item is a Free Card like any other.** Keeping its parent
doesn't make it a Stub: it's drawn in its column, and its next drag
starts there (§1), from the moment the detach is released.

**Detaching in place files the Stub in the workphase its Card is shown
in.** A Stub holds no workphase, and counts, for a drop's resolution
([`../item-positioning/`](../item-positioning/) §4), as in the workphase
its Card is shown in. Set down in the column that holds its Card, it ends
Free and Active in that workphase, as a position-only reorder, and isn't
walked back to a merged column's entry workphase when its Card sits in
another of the column's workphases. Set down in another workphase column
it ends Active in that column's workphase, on the Backlog column it ends
Backlog, and on the Done column Done
([`../item-status/`](../item-status/) §4.2). **Why Active in place:** it's
set down in a column of Active items, and its own status, which may be
Backlog, isn't what it showed under its Card
([`../item-status/`](../item-status/) §5).

**A detach writes `isAttached: false` and leaves `parentId` untouched.**
A detach by drag also names the status of the column the item is set down
in: `active` for a workphase column, with its workphase, `backlog` for the
Backlog column and `done` for the Done column.

**Planned:** A detach by drag names its region's workphase only when the
item lands tracked by Workflow. A Stub saved as Quick, set down in the
region that holds the first workphase, in place or brought from another
column, names `active` and no workphase, keeps its saved choice, and
lands as a Card with its checkbox, shown with the first workphase's
items (§5; [`../item-status/`](../item-status/) §4.3). That holds when
it's set down in place in a merged column whose Card sits in another of
the column's workphases: it isn't filed in that workphase. Set down in
any other workphase's region, it names that workphase and is saved as
Workflow ([`../item-status/`](../item-status/) §4.7). A Stub saved as
Workflow is filed as above. Replaces, for a Stub
saved as Quick set down in the region that holds the first workphase,
this section's "Detaching in place files the Stub in the workphase its
Card is shown in" and "`active` for a workphase column, with its
workphase".

## 9. Depth overflow and the hierarchy modal

**A Card's section shows a set number of levels below the Card,**
`sectionLevels`, a tunable value of 3.
A Card at depth 4 shows its descendants at depths 5 to 7. A Card has
room for only so many levels, and the hierarchy modal shows the rest.

**Below a row at the last shown level, `R`, whose attached children are
hidden,** the section draws an **overflow row**, one level under `R`,
with their count: "1 child" or "N children". It counts `R`'s attached
children, not their descendants, since it sits at their level and
stands for them. A Free child shows as a Card of its own, so it isn't
counted, and a row whose children are all Free has no overflow row. An
item dropped beside the overflow row (§7.1) joins the count. One of
`R`'s children being dragged is left out of it, since the ghost shows
it. When `R` is the dragged item, or in its branch, `R`'s overflow row
leaves with the branch (§7.2). Every other overflow row counts as
before.

**The overflow row is a control, not an item.** A press on its count
starts no drag, of the Card or anything else, and a click on it opens
the modal, not the Card's Sheet. The row's indent, left of the count,
belongs to the Card, as the indent beside a Stub row does.

**The hierarchy modal** shows a Card's whole hierarchy: its attached
descendants at every level, with the Card as the root. It's the set
the section shows, without the cut-off. Free descendants stay out, as
they do from the section: they show on the board as Cards of their own.

**Clicking an overflow row opens the modal, centered,** when no drag is
running. During a drag, a hold beside an overflow row opens it instead.
A drag can start in it, and a drag in it is §7.3's.

**A click on a row in the modal opens that item's Sheet, above the
modal.** A row being dragged opens nothing. The modal stays open under
the Sheet, and closing the Sheet, any way it closes, returns to the
modal as it was. A link in the Sheet to one of the item's children
opens that child's Sheet in its place, over the same modal. An edit made
in the Sheet shows in the modal, which shows the board's items.

**The modal closes by its X button, a click anywhere outside it, or
Escape.** During a drag, Escape cancels the drag instead, and the
modal stays open (§7.3). While a Sheet is open above it, none of these
closes the modal: Escape closes the Sheet, and the next Escape the
modal. The modal also closes when its Card is gone, or has no attached
descendants left, since it would have nothing to show. That close
doesn't wait for a Sheet: it happens at once, with the Sheet still
open, and closing the Sheet then returns to the board. **Why:** the
hold keeps a gesture from closing a modal the user is still using, and
an empty modal isn't one.

**The modal also closes when the board draws its Card as a
Stub,** such as once a Sheet gives the Card's item a parent and attaches
it: the item has no Card any more, so the modal has no root to show. It's
the close above, at once, with the Sheet still open.

**A board reload leaves an open modal open,** while its Card still has
attached descendants, showing the hierarchy as the reloaded board has
it. That holds whatever caused the reload: a failed release in the
modal, or a reload that lands mid-drag and stops the drag (§10).

**After a reload, a modal a hold opened is centered,** as one opened by
a click is. The drag that placed it under the cursor has ended (§10),
so nothing places it there again.

The modal's rows draw a Stub as done as a Card's section
does ([`../item-attachment/`](../item-attachment/) §12). The overflow row
is a control, not an item, so it draws no done look.

**The modal's rows carry each Stub's checkbox,** as a Card's
section does ([`../item-attachment/`](../item-attachment/) §12). A click
on a row's box sets its status and opens no Sheet, so the modal stays as
it is, and a press on it starts no drag. The overflow row draws no box,
since it's a control, not an item.

How the overflow row and the modal look, including the modal's size,
how it shows the Card at its root, and how a Sheet shows above it,
isn't a rule yet (Open questions).

## 10. Optimistic preview, reconciliation, and failure

**The board previews a drop ordinally: the item is placed at the ghost's
index, with no position value invented for it.** The number is the server's
to produce, and the client waits for it without guessing. In a column or
sub-row the saved anchor is always one of the ghost's own neighbors (§2),
so the preview and the write can't disagree about the slot.

This is correct rather than merely close enough — see
[`../positioning/`](../positioning/) §5 for
why the rendered order the client draws always matches the rendered
projection of the server's answer, and why that holds even when the anchor's
own value is still in flight.

**A previewed item is marked pending; its `position` is left alone.** It is
specifically *not* set to `null` — null already means "not ordered by
position" (a done item), and would sort the pending item to the top of the
list ([`../item-positioning/`](../item-positioning/) §2).

**A pending row pulses between its own strength and half of it,** so a
row drawn at Mid or Low (§4.1) dims further on each beat, and a ghost
pulses down from its own value. The drop line doesn't pulse. A pending
Card pulses its own content, not its Stubs, and a Stub pulses on its
own when it's pending. Why not a pulse toward one fixed strength: a Low
row would brighten on each beat, and a Mid row would barely move.

**On the response**, in this order: apply any reindex pairs, assign the
authoritative position, clear the pending marker, and only then compare
anything. The order matters; see [`../positioning/`](../positioning/)
§8.

**A response that orders the item differently from its preview is shown
as the server saved it,** never adjusted to match the preview, so the
difference shows on the board at once
([`../item-positioning/`](../item-positioning/) §5a). Given the property
above, a correctly reconciled response never does: a difference means
the client and the server disagreed about what the drop meant. Why not
keep the preview: the board would show an order the server doesn't
hold, until a reload moved the item, far from the drop that caused it.

**Re-dragging an item whose write is still pending** puts two writes in
flight against one row. Responses must be sequenced per item so a stale one
can't be applied last. A stale response's own row is discarded; if it also
carried reindex pairs, the client resyncs rather than guess whether they
are still current, by reloading the board. What the board shows
meanwhile: if the earlier write is still in flight, cancelling the
re-drag — or releasing it where nothing is written — restores the earlier
write's pending marker rather than clearing it. A response landing
mid-drag of the same item clears the ghost only for the instant it takes
the board to notice.

**Responses for different items are sequenced too:** an older
answer never overwrites a position a later write set, whichever item
that write moved ([`../positioning/`](../positioning/) §8).

**The client never keeps a guess the server rejected.** A failed drop
resyncs the board from the server. §3.2 should make this nearly
unreachable — an invalid target shouldn't have been poppable — so a
rejection arriving at all means the two enforcement points have drifted.

**A reload that lands mid-drag stops the drag,** an item's or a
column's. Four resyncs can land while the user is dragging: the two
above, a failed drop's and a stale response's; a failed column
reorder's, from a column drag released just before, which reloads the
board as a failed drop does
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §7); and a
refused Stub-checkbox write's, from a click just before (below). The
other reloads of the board, such as the workphase and column editors'
and a board switch, need a click, which a held drag can't make, so none
lands mid-drag. The drag ends at once and nothing is written. The item
or the column is wherever the reloaded board shows it, which is where
the server has it and may not be where the drag picked it up. A
reload is the path for when something has gone wrong, and picking the
item up again costs little. Why not keep the drag going on the reloaded board: the reload can
move or remove what the drag is locked into, such as a Card the failed
drop had put in this column, and the release would then land somewhere
the user never saw.

**Planned:** The fourth resync is a refused checkbox write's, a Stub's
or a Card's, from a click just before (below). Replaces this section's
"a refused Stub-checkbox write's".

**The reloaded board keeps each Card's list of Stubs as the user set
it,** collapsed or expanded, so a stop doesn't open a section the user
had closed, or close one they had open
([`../item-attachment/`](../item-attachment/) §12).

**A drag the board stops shows a cue that says so,** so the drag's end
doesn't read as a slip of the user's hand. Each of the four resyncs
shows it, on an item's drag or a column's.
- **It's a banner along the window's top edge,** over the board and over
  the "Loading board…" that replaces it, and it stays up across the
  reload. Its look is a working placeholder (Open questions).
- **It says why, by cause.** A failed write also undid the drop before
  it, which the user may not have noticed, so its text says the board
  reloaded:
  - a failed write: "Your last move didn’t save, so the board reloaded.
    Nothing moved.";
  - a stale response's refresh: "The board refreshed, which stopped your
    drag. Nothing moved."
- **It goes after about 5 seconds** (tunable), the last quarter a fade,
  **or at the next drag's start,** whichever comes first. A click doesn't
  dismiss it.
- **The item that was being dragged flashes** where the reloaded board
  draws it: two amber pulses, about 1.4 seconds in all, so the user sees
  where it went. The flash's window opens once the reloaded board is
  drawn, so a slow reload doesn't use it up. It closes early at the next
  drag's start, or when another reload starts, so a reload with no stop
  behind it flashes nothing.
- **A column drag has no item, so a stopped one flashes nothing,** and
  its banner is the same one, worded by the same cause.
- **An item the board doesn't draw there gets no flash,** such as one
  inside a collapsed section, past an overflow row or in a closed modal,
  and nothing is scrolled or opened to reveal it. One the user brings
  into view inside the window, by opening its section, flashes for what
  is left of it. One brought into view after it doesn't.
- **No cue shows for Escape, any other cancel, a release that writes
  nothing, or a failed drop with no drag running.** Nothing was in the
  user's hand to stop, and that resync stays silent.

**The placement a release implies is shown at the moment of release**,
before the request is even sent, so the board never shows its pre-drop
order while waiting for the response.

The preview is a **placement** layered over the position sort, in the
same terms as the request: a workphase, and a slot that is first, last,
where the item's kept position already falls, or an anchor and side. So
the picture before and after the response is the same one. **The
general rule: the preview shows where the write will actually land the
item.**

- **"Where its kept position falls" never means "no position."** An item
  with none to keep (a reopened done item, a first-time workphase
  assignment) previews last instead, matching the append fallback it will
  actually resolve to
  ([item-positioning](../item-positioning/) §2 and §7.5). Sorted by
  position, it would otherwise draw at the top, then land
  at the bottom.
- **An item whose kept position isn't *comparable* in the list it's
  previewing into** — a Stub, numbered among its attached siblings,
  arriving Free in a column's workflow-wide list (§8) — also rests last,
  matching the append fallback a detach without an anchor resolves to.
  Hover displacement moves it from there exactly as for any Card.

The placement is the ghost during the drag and the pending marker after
release; nothing in the item is touched until the response.

**Planned:** The placement carries the Tracking choice the drop leaves
too ([`../item-status/`](../item-status/) §4.7), so the item is drawn
with it: its copies during the drag (§5a), and its pending Card from the
release. A Card saved as Quick dropped on a workphase's region that
doesn't hold the first workphase is drawn without its checkbox from the
release. A re-drag before the answer starts from the choice the pending
drop leaves.

**A done list orders a previewed item as the newest completion, not the
oldest.** A card dragged into a done column has no `completedAt` yet. A
done list reads newest completion first
([`../item-positioning/`](../item-positioning/) §6), so it orders a
missing `completedAt` first, matching the server's stamp on the write.

**A click on a Stub's checkbox is previewed, reconciled and
failed as a drop is.**
- **The preview shows from the click,** before the request is sent: the
  box, the Stub's done look, and the boxes and done looks of its Attached
  descendants ([`../item-attachment/`](../item-attachment/) §12). The
  Stub's place in the list doesn't change.
- **The Stub is pending until the answer,** and pulses as a pending Stub
  does.
- **A second click before the answer sends a second write,** sequenced as
  a re-drag's is, so the first answer can't be applied last.
- **A refused write resyncs the board,** as a failed drop does. With no
  drag running, that's silent. The answer can land after a drag has
  started, and then the drag stops, with the failed write's cue (above).

**Planned:** A click on a Card's checkbox is previewed, reconciled and
failed as a Stub's is (above).
- **The preview shows from the click,** before the request is sent: the
  box, the Card where the write lands it, and the boxes and done looks
  of its Stubs ([`../item-attachment/`](../item-attachment/) §12).
  Checked, the Card is drawn first in the Done list, as the newest
  completion. Unchecked, it's drawn last where the board shows an Active
  item saved as Quick, matching the append fallback
  ([`../item-positioning/`](../item-positioning/) §2.1).
- **A click while an earlier write of the Card is in flight** keeps what
  that write does, so a Card whose detach is still pending stays a Card.
- **The Card is pending until the answer,** and pulses as a pending Card
  does. A second click, and a refused write, are a Stub's (above).

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

- **The look of the drag's cues.** The tiers (§4.1), the
  band guides (§5, including whether the band under the cursor gets a
  highlight of its own), the zoom-in cue (§6.1) and the invalid tab-state cue
  (§3.2, §7.2) each have a working placeholder; their final palette,
  weight and animation are best tuned against real gestures rather than
  guessed up front. So does the cue for a drag a reload stops (§10),
  today an amber banner with centered text, and an amber flash on the
  item. So does the carried copy's line (§5a), today the overflow row's
  muted text over a fill. Today a Card at Mid or Low dims its content
  but not its box, its border and background, where a Stub row's box dims with its
  content. Whether the drag's cues drawn on an item keep their color is
  part of the final look. The cue of the hold that opens the hierarchy
  modal (§7.3) borrows the zoom-in cue's look, drawn on the overflow
  row.
  Today's zoom-in cue is a dashed blue outline and a thin bar along the
  card's inside bottom edge, filling left to right. The fuller
  transition (the card opening, its ghost row growing, the carried copy
  shrinking toward it) is undesigned.
- **Whether the ghost's expansion on drop animates (§5a),** and the
  branch's leaving at pickup and its return when the drag ends (§7.2).
  Today all three are instant.
- **How the overflow row and the hierarchy modal look (§9).** The
  overflow row's style, the modal's size, how the modal shows the Card
  at its root, and how a Sheet shows above the modal. Today's overflow
  row is a muted count in a row the size of a Stub's, and the modal is a
  box headed by the Card's title, with an X button. A Sheet opened from
  it draws over it, and the Sheet's backdrop dims the modal.
- **Free-item reparent as a board gesture.** Would add a third
  drop-meaning to disambiguate here. See
  [`../item-attachment/`](../item-attachment/) Open questions.
