# Item Positioning & Board-Scoped Ordering

**Test suite:** [`../../test-plans/item-positioning/`](../../test-plans/item-positioning/)

**Related:** [`../item-status/`](../item-status/) (the status that decides
whether a Free item holds a place) ·
[`../positioning/`](../positioning/) (how a position
resolves, is reindexed and is applied, for items and projects alike) ·
[`../item-attachment/`](../item-attachment/) (what a legal parent is, and
what attaching means) · [`../board-drag-interaction/`](../board-drag-interaction/)
(the board gesture that produces these placements)

This page answers "what does an item's position compare against, and
how does a drop on the board place an item." How a position resolves,
is reindexed and is applied by a client is
[`../positioning/`](../positioning/)'s, since items share those rules
with projects. This page holds an item's own scopes, merged columns, the
active/done split, and the board's placement intents.

---

## 1. Position is a single item-owned scalar

An item's `position` is one nullable number — not a per-board value.
Boards read it; they never own their own copy. This is the same kind of
fact as the item's `workphaseId` (its current state), just a second axis
of it.

## 2. An item's comparison scope and the workphase-only move

**An item's position resolves by anchor and side, as
[`../positioning/`](../positioning/) §2 and §3 state:** a write names an
anchor item and a side, never a number, and the server resolves it
against the anchor's true neighbors in a fresh query. This section holds
what's particular to items.

**Comparison scope.** **A Free item's comparison scope is its workflow's
order,** which holds the Free Backlog and Active items of every project
that uses the workflow ([`../project-tree/`](../project-tree/) §10),
whether or not an item holds a workphase, and whether or not the workflow
has one. An item with no workphase, or one of another workflow's, is in
its own project's workflow's order, since a stored workphase doesn't say
which workflow an item belongs to. A Free Done item holds no place in the
order, and neither does a Free item with no project, or whose project
uses no workflow.

The order is the whole workflow's, not just a workphase's — a workphase
boundary alone was never a meaningful place to stop comparing positions
(two items in different workphases of the same workflow still need to
sort/collide cleanly — a merged column, a reindex, or a plain append into
a workphase that merely happens to be empty right now would otherwise risk
colliding or misordering against items elsewhere in the same workflow).
Attached children stay parent-scoped, `(parentId, isAttached)` (§3) —
narrower than workflow, and untouched by this. There is no scope narrower
than "the whole workflow" for a Free item — in particular a merged
column's covered workphaseIds is **not** a position-comparison boundary,
just a rendering filter (§4).

Example: projects `P` and `Q` both use workflow `W`. `P` has a Backlog
item `A` with no workphase, `Q` has an Active item `B` in `W`'s workphase
`Todo` and a Done item `C`. `A` and `B` compare against each other, and
`C` against nothing. When `W`'s last workphase is deleted, `A` and `B`
keep their positions and their order, and a workphase added again changes
neither.

**The append fallback** ([`../positioning/`](../positioning/) §3) is
what an item created with no placement takes, and so is a move within
its own workphase that names none. A workphaseId-only move with no
placement at all (dropping an item into a different workphase, no
specific target card) doesn't: see the workphase-only rule below.

**A create may place the new item,** by an anchor and a
side or a side alone, read as a move reads them (§2.2). The anchor is
checked against the new item's scope, the one its project, parent,
attachment flag and status give it
([`../positioning/`](../positioning/) §2), and a placement for an item
that ends in no order is refused (§2.1). Either refusal is a 400, and
nothing is created. A create that names neither takes the append
fallback. Example: in a workflow whose Free items sit at `1.0` and
`2.0`, a Backlog item created with `side: 'before'` alone lands at
`0.5`, and one created after the item at `1.0` lands at `1.5`.

**The bootstrap fallback** ([`../positioning/`](../positioning/) §3)
starts an empty scope at `1.0`. Because an item's scope is
workflow-wide (never workphase-narrow — see above), it only fires when
the *whole workflow* has no positioned items yet, or a parent has no
children yet — never merely because one particular workphase is
currently empty while others in the same workflow aren't. Why not a
rank-aware bootstrap, anchoring an empty workphase to its nearest
non-empty neighbor by rank: it would only matter if two independently
empty *workphases* could collide at `1.0`, and with a workflow-wide
scope they can't.

**A workphaseId-only move with no placement keeps the item's existing
position, unchanged:** it's a write that doesn't place the item
([`../positioning/`](../positioning/) §4). Since position is
workflow-scoped, an item's existing value is already comparable against
everything else in its workflow; changing its workphaseId alone doesn't
make that value stop being meaningful, so there's no need to compute a
new one. (This is also the shape the MCP `move_item` tool already sends
— `{workphaseId}` alone.) The one exception: if the item has no existing
position to keep — reopening a done item, or a first-time workphase
assignment — it still needs a fresh one via the append fallback, same as
creation.

**`positionScope` (computed, read-only API field):** alongside the
existing `position: number | null` (unchanged shape), a derived field. An
item's `positionScope` is `"attached-siblings"` when it's Attached,
`"workflow"` when it's Free and Backlog or Active in a project that uses
a workflow, whatever workphase it holds, and `"none"` when it's Free and
Done, or has no project, or its project uses no workflow. Computed
whenever the item is read, never stored. Tells a client (or a human
reading the API) what an item's `position` is actually comparable against.

**The client never computes an item's position, and its feedback is
ordinal** ([`../positioning/`](../positioning/) §5).

**A pending item must not be represented as `position: null`.** Null is
already load-bearing: it means "not ordered by position" — a done item
ordered by `completedAt` (§6), or an item that holds no place in an order
(§2) — and
the tie-break ([`../positioning/`](../positioning/) §1) counts it as `0`,
sorting nulls to the *front*. A pending item marked null would be
indistinguishable from a done one and would jump to the top of the list
the moment anything re-sorted. Pending needs its own marker; `position`
stays untouched until the real value lands.

Reconciliation on the response, and what to do when a reindex fires:
[`../positioning/`](../positioning/) §8, and §5a for items.

### 2.1 Which item writes take a new position

An item takes a fresh position by the append fallback exactly when a
write changes its comparison scope without naming a placement, never when
the scope is unchanged ([`../positioning/`](../positioning/) §4). For
items:

| Operation | Scope change? | Result |
|---|---|---|
| Attach ↔ detach toggle | Yes (parent-scoped ↔ workflow-scoped) | Fresh position |
| Reparent while staying attached | Yes (old parent's siblings → new parent's) | Fresh position |
| Workphase change, no placement | No (workflow-scoped either way) | Position kept (§2's workphase-only rule) |

The status model adds these writes:
- A parent's workphase change writes nothing to its attached descendants
  ([`../item-status/`](../item-status/) §5), so it changes no position.
- Backlog ↔ Active, no placement: no scope change, so the position is kept,
  including when entering Active gives the item a workphase
  ([`../item-status/`](../item-status/) §4.3).
- A Free item entering Done: its position is dropped entirely, not
  reassigned (§6).
- A Free item leaving Done: it enters the order, and takes the append
  fallback unless the write names a placement (§6).
- A Free item reparented into a project that uses a workflow, from one
  that uses none: it enters the order, and takes the append fallback. One
  reparented out into a project that uses none leaves it, and holds none
  ([`../item-attachment/`](../item-attachment/) §9).
- A change of tracking, Quick ↔ Workflow, no placement: no
  scope change, so the position is kept, whether the change clears the
  item's workphase or files it in one
  ([`../item-status/`](../item-status/) §4.7).

In each of these a write that names a placement, an anchor
and a side or a side alone (§2.2), places the item there instead of
keeping its position. A placement for a Free item that ends in no order,
one that's Done or has no project or whose project uses no workflow, is
refused with a 400, and nothing in the write changes: an anchor is
outside the item's resulting scope
([`../positioning/`](../positioning/) §2), and a side alone has no order
to put the item at the start or end of. An Attached item is always in
its siblings' order (§6), so a placement for it is never refused for
that reason.

A write that keeps an item's position or drops it resolves
no position, so neither of [`../positioning/`](../positioning/) §6's
triggers fires: it reindexes nothing, and its answer discloses no reindex
(§5.1). That holds when the scope's next append would have crossed the
magnitude threshold. A write that places the item, by an anchor, a side
alone or the append fallback, can trigger one, and discloses it.

### 2.2 What a move must name

**A move names at least one of the six things it can
change:** a workphase (`workphaseId`), a parent (`parentId`), the
attachment flag (`isAttached`), a status (`status`), the item's tracking
(`trackingMode`; [`../item-status/`](../item-status/) §3.4) or a
placement (a `side`, with an `anchorId` or without one;
[`../positioning/`](../positioning/) §2). A move that names none is
refused with a 400, and nothing changes. The message names the six, a
placement by both `side` and `anchorId`, so a caller sees what a move
can carry. A move that names only a status is valid
([`../item-status/`](../item-status/) §3.2), and so is one that names
only `trackingMode`.

- **Naming a field is having it in the body,** whatever it holds.
  `workphaseId: null` names a workphase, which leaves the item with none
  ([`../row-references/`](../row-references/) §2), and `parentId: null`
  names a parent, which makes the item top-level. A value its field can't
  take is that field's own refusal
  ([`../api-standards/`](../api-standards/) §2.2), not this one.
- **The exception is a placement's `null`:** `anchorId:
  null` names no anchor and `side: null` no side, as leaving each out
  does ([`../api-standards/`](../api-standards/) §2.2). So
  `{anchorId: null}` or `{side: null}` alone is a move that names none,
  `{anchorId: null, side: 'after'}` moves as `{side: 'after'}` does, and
  `{workphaseId, anchorId: null}` as `{workphaseId}` does.
- **A field the move doesn't read names nothing.** Unread fields are
  ignored ([`../api-standards/`](../api-standards/) §2.2), so a move
  whose only content is one is a move that names none. `scopeWorkphaseIds`
  is such a field: it supplies no workphase, parent, attachment flag or
  placement, whatever it holds, so `[null]` alone is a move that names
  none. Beside a field the move does read, it changes nothing: `workphaseId`
  with `scopeWorkphaseIds` moves as `workphaseId` alone does, and the
  item's position is kept (§2).
- **When it's checked:** after the path's item is found, and before
  any field the move names is checked
  ([`../api-standards/`](../api-standards/) §7), since a move that names
  nothing has no field to check. A move that names a `position` is
  refused for that first, whatever else it names or leaves out
  ([`../positioning/`](../positioning/) §2): `position` alone gets the
  refusal that says to name an anchor and a side, not this one.
- **Why a move that names nothing is refused:** a 200 would tell the
  caller the item was moved as asked, when nothing was asked. A 400
  costs one retry, as in [`../row-references/`](../row-references/) §1.

## 3. Attached-child sibling reordering

Attached children are a **locally-sortable list** scoped to one parent's
children — reordering siblings under the same parent, by anchor and side
([`../positioning/`](../positioning/) §2). On the board, that reorder
and the cross-boundary attach and detach are the drag gesture's job
([board-drag-interaction](../board-drag-interaction/) §7 and §8).

A new attached child's position is scoped to `(parentId, isAttached)` —
not to `workphaseId` — via the append fallback, like everything else
([`../positioning/`](../positioning/) §3). (Scoping it to `workphaseId`
would incorrectly pull in unrelated top-level items and other parents'
attached children sharing that workphase.)

## 4. Merged-column interleaving

A merged column's item list is a **union-sort across the column's covered
workphaseIds** — not a concatenation of independently-sorted
per-workphase lists. This is what makes genuine cross-workphase
interleaving visible and draggable.

There is **no forced "regroup"** mechanism — grouped-by-workphase-rank is
an emergent tendency from typical usage, not an actively-enforced
guarantee. Once interleaved by normal use, items stay interleaved.

**Drop resolution rule:** whether a drop within a merged column is a
"same-visual-group reorder" (position-only, `workphaseId` untouched) or a
"genuine cross-column move" (workphaseId reassigned) is decided by **"is
the active item's current workphaseId already a member of the target
column's covered set"** — not by which specific workphase the anchor card
belongs to. If yes: position-only reorder regardless of which covered
workphase the active item or its anchor happens to be in. If no: snaps to
the column's entry workphase, its `entryWorkphaseId` (generic drop on
column body), or the precise
hovered workphaseId (expanded mode). Expanded/single-workphase columns are
unaffected — covered-set membership degenerates to exact equality there.

An item that holds no workphase counts as a member of no column's
covered set: a Backlog or Done item, or an Attached one. The exception is
a Stub dragged out, which counts as in the workphase its Card is shown in
([`../board-drag-interaction/`](../board-drag-interaction/) §8). Such an
item dropped in a column that covers workphases takes the column's entry
workphase, or the exact sub-row's in expanded mode, and becomes Active
there ([`../item-status/`](../item-status/) §4.2).

**Planned:** An item saved as Quick dropped on the region that holds
the first workphase, from the Backlog or Done column or as a detached
Stub, takes no workphase: it becomes Active and stays Quick, a member of
that region as the second exception below is
([`../board-drag-interaction/`](../board-drag-interaction/) §5, §8;
[`../item-status/`](../item-status/) §4.7). Replaces, for such an item,
this section's "takes the column's entry workphase, or the exact
sub-row's in expanded mode, and becomes Active there".

A Free Active item tracked by Quick holds no workphase, and
is a second exception: it counts as in the workflow's first workphase,
where a board shows it
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3). So
it's a member of the covered set of the column covering the first
workphase, or of the first workphase's sub-row in expanded mode, and
it's sorted among that region's items by the workflow's order, as any
member is. A drop there is a position-only reorder, which names no workphase
and leaves it tracked by Quick. Dropped in another column, or another
sub-row, it takes that region's workphase as any non-member does, and is
saved as Workflow ([`../item-status/`](../item-status/) §4.7).

## 5. Which items reindex together

**Items reindex as [`../positioning/`](../positioning/) §6 states:**
their scope's positions reset to clean sequential values, in order, on a
tight gap or past the magnitude threshold, over the whole scope the
reindex fires in. What that scope holds for items:

**A workflow's Free Backlog and Active items reindex as one coordinated
scope,** whatever workphase each holds or lacks (§2): their positions
reset *together*, in one operation, never per-workphase independently.
This is what prevents two separately-reset scopes from drifting into
overlapping ranges and colliding later.

**Free Done items hold no position and are excluded** (§6). The
magnitude threshold's `n` counts that scope, and no Done item.

**A parent's attached children are a scope of their own** (§3), so a
reindex of them never touches the workflow's items, and a reindex of the
workflow's items never touches them.

### 5.1 Which item writes disclose a reindex

**Every item write that can reindex discloses it, as
[`../positioning/`](../positioning/) §7 states,** in an optional
`reindexed` field on its response: `POST /items`, `PUT /items/:id` and
`PATCH /items/:id/move`.

## 5a. Which item writes the client reconciles

**After a successful item write that returns positions, the list shows
the order the server saved,** as [`../positioning/`](../positioning/) §8
states. This holds for every such write: a board move, a sibling
reorder, an inline create, a Sheet edit, including one that triggers a
reindex. The exceptions are
[board-drag-interaction](../board-drag-interaction/) §10's: a failed
write, or a stale response that carried reindex pairs, resyncs the board
instead.

The client applies the pairs first, then the written item's position,
and only then compares anything
([`../positioning/`](../positioning/) §8).

**On the board,** a response that orders the item differently from the
drop's preview is
[`../board-drag-interaction/`](../board-drag-interaction/) §10's.

Every client sort of items breaks ties by
[`../positioning/`](../positioning/) §1's tie-break.

## 6. Active/done split

Resolves magnitude growth for done items with **no mechanism at all** for
them — the "looks wrong" problem was never really about large numbers, it
was about *disproportionate* ones (position 1547 among 5 Todo items looks
broken; position 23,456 among 25,000 completed items looks exactly
right). Active churns (bounded count, unboundedly growing magnitude —
genuinely disproportionate, needs reindexing). Done accumulates (magnitude
and count grow together — never disproportionate, needs nothing).

- The split follows an item's status
  ([`../item-status/`](../item-status/) §1), not a workphase's flag.
- A Free Backlog or Active item holds a place in its workflow's order
  (§2). A Free Done item holds none, and its order is derived from
  `completedAt` when it's read, never written as a position.
- Entering Done drops a Free item's position, and leaving Done gives it
  the append fallback unless the write names a placement (§2.1). A write
  that moves a Free item between Backlog and Active keeps its position
  (§2.1).
- `completedAt` follows the item's own status
  ([`../item-status/`](../item-status/) §6).
- **A done list reads newest completion first, and items that completed
  at the same moment read newest created first.** Example: `A` completed
  at 10:00, and `B` and `C` both at 10:05, with `B` created before `C`:
  the list reads `C, B, A`. An item previewed into a done list has no
  `completedAt` yet, and reads first, as the newest completion
  ([`../board-drag-interaction/`](../board-drag-interaction/) §10).
- **An Attached child keeps its position** whatever its status — its
  comparison scope is `(parentId, isAttached)`, not workphaseId, so
  position stays meaningful regardless of the parent's status. Only Free
  items lose position, on entering Done.
- **No column depends on done.** Done is a column of its own, beside a
  board's workphase columns
  ([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3b), so
  done and active items are never in one sorted list: done's ordering
  isn't position-based at all.

## 7. Placement intents from the board gesture

These extend [`../positioning/`](../positioning/)'s resolution model
(§2, §3); they don't replace any part of it.

### 7.1 First-in-list and last-in-list are anchor + side, chosen by the client

The board gesture's "first in list" and "last in list" placements (drop
bands — see [`../board-drag-interaction/`](../board-drag-interaction/) §5
and §7.1) introduce **no new request shape**. They are ordinary anchor +
side requests ([`../positioning/`](../positioning/) §2) where **the
client picks the anchor from its own rendered list**:

- **First in list** → `{ anchorId: <first item in the target context>, side: 'before' }`
- **Last in list** → `{ anchorId: <last item in the target context>, side: 'after' }`

"The target context" is the region the drop resolves into — the whole
column in merged mode, the individual sub-row in expanded mode, or a
parent's Stub list — exactly as
[`../board-drag-interaction/`](../board-drag-interaction/) §1 defines it.
"First" and "last" are read off the client's rendered order, using the
tie-break ([`../positioning/`](../positioning/) §1), so an exact tie
can't make the client and server disagree about which item is first.

**Why the client choosing the anchor is safe, when the client computing a
number is not.** The narrow-view hazard
([`../positioning/`](../positioning/) §2) is about the *number*: a midpoint
computed from two visible neighbors can leapfrog an unseen item between
them. Choosing an anchor has no such hazard — the server still resolves
against that anchor's *true* neighbor, so nothing is jumped. Picking the
first visible item is no different in kind from picking a neighbor of the
ghost ([`../board-drag-interaction/`](../board-drag-interaction/) §2);
every drag already chooses its anchor from what's on screen.

**Why "first visible" is the *right* anchor, not merely an acceptable one.**
If the view is narrower than the true order — an unseen item Z sits before
the visible first item A — then anchoring `before A` lands the item between
Z and A, and the rendered result is: first in the list the user was looking
at. That is what "first in list" meant. A server-side "true first" would
instead place it ahead of Z, an item the user never saw and expressed no
intent about. The same argument that makes the ordinal preview correct
([`../positioning/`](../positioning/) §5) makes this choice correct: the
rendered projection of the server's answer matches the slot the user
picked.

**Empty target context — no anchor exists.** First and last are then the
same slot and both degrade to the existing anchor-free paths, unchanged:

- Into a **column region** with no items: a workphaseId-only move, which
  keeps the item's position if it has one, or takes the append fallback if
  it doesn't (§2's workphase-only rule).
- Into a **parent's empty Stub list**: an attach/reparent with no anchor,
  which is a scope change and takes the append fallback (§2.1).

**The Done column:** its visible first and last items have no position
and so can't be anchors (§7.4). Its band produces no anchor request, and
a drop on it is a status write. **The Backlog column's** first and last
in list are as in any column, with the Backlog list as the target
context, and an empty Backlog column takes a status write with no
anchor, which keeps the item's position or takes the append fallback
with none to keep (§7.5).

**The anchor is checked against the item's *resulting* scope**
([`../positioning/`](../positioning/) §2). When the same request also
reparents or attaches (a Card dropped as a Stub), the anchor is one of
the *new* parent's children — a scope the item isn't in yet. This is
§7.2's sequencing rule seen from the validation side.

**An anchor the request can't use is rejected** — 400, and per
[`../item-attachment/`](../item-attachment/) §6 nothing in the request
commits: not the reparent, not the attachment, not the status or
workphase change. A parent's status or workphase change writes nothing to
its attached descendants ([`../item-status/`](../item-status/) §5), so
there's no cascade to hold back. That holds for every anchor
[`../positioning/`](../positioning/) §2 refuses: one outside the
resulting scope, one that doesn't exist, one with no position, such as a
done item (§7.4), and the moving item itself. A request that names an
anchor means that anchor.

### 7.2 Reparenting re-resolves position, and the order matters

A reparent-with-placement always resolves a fresh position, and always
resolves it **after** the new parent is in effect — the target scope is
derived from the new parent, so resolving first would resolve against the
scope being left. Rationale and the Free-item exception:
[`../item-attachment/`](../item-attachment/) §4–§5.

§2.1's scope-change table has no rows of its own for the *gesture* — a
gesture-driven attach, detach, or reparent lands on the rows already
there. A single request can carry the scope change and the placement
together.

### 7.3 Cross-project reparenting doesn't change the comparison scope

A board is scoped to one workflow, and a detached/root item's position
scope is that whole workflow (§2). So a cross-project drop *on a board* is
between two projects already sharing the workflow — the comparison scope on
both sides of the move is the same one.

**Consequence:** cross-project placement resolution is not a special case.
Whether the position re-resolves is decided as for any reparent, never by
the project change. A reparent that carries a placement always re-resolves
(§7.2), and so does one of an item that is Attached before or after the
write (§2.1). A Free item that stays Free, reparented with no placement, keeps
its position ([`../item-attachment/`](../item-attachment/) §4). On a board
every reparent is an attach, so it always re-resolves. There is no
cross-project positioning rule to write.

**Cross-*workflow* reparenting leaves no position comparing against
nothing.** It's refused whenever the moved subtree would hold a Free item
after the write ([`../item-attachment/`](../item-attachment/) §9). The
one that's allowed leaves every moved item Attached: the moving item
lands in its new parent's sibling scope, and its attached descendants
keep theirs, none of which has anything to do with workflows (§2.1).

An item can still hold a workphase its project's workflow doesn't use,
when its project comes to use a different workflow
([`../project-tree/`](../project-tree/) §10). It shows in Unsorted
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3, §10).
What that does to its position, and how it's re-filed, isn't a rule yet
(Open questions).

A Free Backlog or Active item moved between a project that uses no
workflow and one that uses a workflow takes the append fallback entering
the workflow's order, and holds no place leaving it
([`../item-attachment/`](../item-attachment/) §9).

A moved item's detached descendants take the append fallback entering
the workflow's order too, whether the moved item ends Free or Attached
([`../item-attachment/`](../item-attachment/) §9).

An item that holds no place has none to compare, so no
position is left comparing against nothing.

**A project that comes to use a workflow, having used
none, places its Free Backlog and Active items that hold no position at
the end of the workflow's order, oldest first:** by creation time, and
by id between items created at the same moment. Each takes the append
fallback in turn, so the oldest is placed first. The same write places
the items of the project's descendants that come to use the workflow
with it, those that use it through the project, in one oldest-first
order with the project's own. The writes are a project's reparent under
one that uses a workflow, and a workflow created for the project
([`../project-tree/`](../project-tree/) §6, §10). A Free Done item holds
no place (§6), and an Attached item keeps its place among its siblings
(§3). **Why the end, oldest first:** the end is where an item reparented
into a workflow goes
([`../item-attachment/`](../item-attachment/) §9), and oldest first
keeps the order the items were made in.

Example: workflow `W`'s order holds `A` at `1.0` and `B` at
`2.0`. Project `N` uses no workflow, and holds Free items `X`, Backlog,
created at 10:00, `Y`, Active, created at 09:00, and `Z`, Done. `N` is
moved under a project that uses `W`. `Y` takes `3`, then `X` takes `4`,
and `Z` holds none. Had `N` been given a workflow of its own instead,
an order with no item yet, `Y` would take `1.0` and `X` `2`.

### 7.4 The Done column accepts drops, but never positioned inserts

The Done column accepts drops of a status and never positioned inserts.
A Free Done item has no stored position, so it can be neither an anchor
nor a "first" or "last" boundary, and a drop on the Done column is a
status write, ordered by `completedAt`. A done Card's Stubs stay
anchorable, as the last paragraph says.

The Backlog column lists the Free Backlog items in the workflow's order
and takes positioned inserts, as any column does
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3b). A
drop on its top or bottom band, or a release beside a neighbor once the
drag is in the column, is a status write with an anchor, and a drop on
its middle band is a status write that keeps the item's position (§7.5)
([`../board-drag-interaction/`](../board-drag-interaction/) §2, §5). Only
the Done column accepts no positioned insert.

**A done Card's Stubs are anchorable, and unaffected.** An Attached child
holds no workphase ([`../item-attachment/`](../item-attachment/) §2a) and
keeps its position whatever its status (§6). Its scope is its parent's
attached children (§3), which has nothing to do with the parent's status,
so placement inside a done Card's Stub list works normally.

### 7.5 The column's middle band is §2's workphaseId-only move

The gesture's middle band on a column
([board-drag-interaction](../board-drag-interaction/) §5) means *take this
workphase, keep your position* — which is precisely §2's workphase-only
rule: a workphaseId-only move with no placement keeps the item's existing
position, unchanged.

This is a consistency worth stating rather than a new rule. The band exists
because that behavior is useful to reach deliberately; the behavior exists
because a workflow-wide position stays meaningful across a workphase
change. The same §2 exception still applies — an item with **no** position
to keep (a reopened done item, a first-time workphase assignment) still
gets a fresh one via the append fallback.

The Backlog column's **middle band** is §7.5's counterpart for a status,
since its top and bottom bands place an item first and last (§7.1): take
this status, and keep your position (§2). The Done column's drop is: take
this status, and hold none (§6). An item with no position to keep still
takes the append fallback, as §2 says.

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

- **Whether a Free child also needs a position among its siblings (§1,
  §2.1).** An item has one position, compared in one scope: among its
  parent's attached children, or among the workflow's Free items. So a
  Free item reparented with no placement keeps its position
  ([`../item-attachment/`](../item-attachment/) §4), and a detached child
  has no place among its parent's other children. If a surface ever shows
  all of a parent's children together, attached or not, a Free child
  would need a second position there. The alternative is to show attached
  and detached children as two separate groups.
- **What a project's coming to use a different workflow does to its
  items' positions (§7.3).** Its items can be left holding a workphase
  the new workflow doesn't use, and so a position that compares against
  nothing. Whether the change nulls those positions, as a done item has
  none (§6), and how the items are later re-filed, is undecided.
