# Item Attachment & Hierarchy Placement

**Test suite:** [`../../test-plans/item-attachment/`](../../test-plans/item-attachment/)

**Related:** [`../item-status/`](../item-status/) (an item's status, and
what a write does with its workphase) ·
[`../item-positioning/`](../item-positioning/) (what an
item's position compares against) · [`../positioning/`](../positioning/)
(how a position resolves) · [`../board-drag-interaction/`](../board-drag-interaction/)
(the gesture that drives these rules from a board) ·
[`../row-references/`](../row-references/) (a reference that names no
row, and how a write names none) ·
[`../api-standards/`](../api-standards/) §2.4, §2.5, §3, §7 (what a
refusal's status says, and which check runs first)

This page answers "what does it mean for one item to be attached to
another, and what is a legal parent," and what follows from those: which
workphase a write leaves an item in, what a create names, and what
happens to an item's descendants when it's deleted. It is deliberately
**gesture-agnostic** — every rule here holds identically whether the
change came from a drag, the Sheet's checkbox, the child badge, or an MCP
tool call.

---

## 1. Every item is either Free or Attached

**Attached** means the item has a parent item *and* its attachment flag is
set. **Free** means anything else — a top-level item, or a child whose
attachment flag is clear ("detached").

- **Top-level items are always Free.** An item with no item-parent is
  relationally a child of a *project*, not of an item. There is no
  meaningful thing for it to be attached to, so Free is not a togglable
  state for it — it's the only state it has.
- **A detached child is Free**, exactly as Free as a top-level item. There
  is no third status. "Detached child" describes where it sits in the
  hierarchy; "Free" describes how it behaves.
- **"Attached with no parent" is rejected, not ignored.** A write that
  sets the attachment flag on an item that has (or would have) no parent,
  a create included, is refused with a 400 and stores nothing. The
  request can only be a client bug, and silently accepting it would leave
  a stray flag on the row that later attaches the item the instant it
  gains a parent. The invariant *attached ⇒ has a parent* holds in the
  stored row, not only in the reading: a create with no parent stores the
  flag clear, and a write that clears `parentId` also clears the flag.

The state determines three things at once, and they always move together:

| | Free | Attached |
|---|---|---|
| Its workphase and status | a workphase only while it's Active ([`../item-status/`](../item-status/) §2.1), and a status of its own | no workphase, and the later of its own status and its parent's ([`../item-status/`](../item-status/) §5) |
| What its position compares against | its workflow's order ([`../item-positioning/`](../item-positioning/) §2) | its attached siblings under the same parent |
| How it renders | a **Card** on the board | a **Stub** inside an ancestor's Card |

## 2. What attachment actually governs

**Attachment is about *following*, not about *belonging*.** The
parent/child relationship is the hierarchy fact; attachment is a separate
choice about whether this item's status tracks its parent's.

- An Attached child **holds no workphase**, and a parent's workphase
  change writes nothing to its descendants
  ([`../item-status/`](../item-status/) §2.1, §4.4).
- An Attached child **keeps its position whatever its status**
  ([`../item-positioning/`](../item-positioning/) §6), and its
  `completedAt` follows its own status
  ([`../item-status/`](../item-status/) §6).
- **A Stub under a Done parent reads as Done by derivation:** its
  effective status is the later of its own and its parent's
  ([`../item-status/`](../item-status/) §5). Nothing extra is stored to
  say so, and nothing needs to be un-stored when the parent reopens.
- A **detached** child keeps its own workphase, its own board position, and
  its own `completedAt` — it is not affected by its parent moving.
- **An item keeps its saved Tracking choice through an
  attach and a detach.** While Attached it's tracked by Quick, whatever
  it's saved as, and once detached it's tracked by its saved choice: a
  Workflow item resumes Workflow tracking when its project owns or
  inherits a workflow with at least one workphase
  ([`../item-status/`](../item-status/) §2.3, §4.5). An Attached item's
  choice can be set, by a create or a write, and is stored as sent, so
  it applies once the item is detached
  ([`../item-status/`](../item-status/) §4.7).

## 2a. The workphase a write leaves an item in

**A write that leaves an item Attached leaves it with no workphase:**
one that names a workphase is refused with a 400, and one that names
`null` or leaves it out is accepted
([`../item-status/`](../item-status/) §4.2). An attach clears the
workphase the item held ([`../item-status/`](../item-status/) §4.4), so
an attach that names its new parent's workphase is refused too.

**An Attached item holds no workphase, and a value it holds means
nothing** ([`../item-status/`](../item-status/) §2.1). The board shows it
inside its nearest Free ancestor's Card, and it's never in
`unsorted.invalidItems`
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §10).

**A write that leaves an item Free without naming a workphase files it
by its resulting status**
([`../item-status/`](../item-status/) §4):
- **Backlog or Done,** or Active and tracked by Quick: no workphase.
- **Active and tracked by Workflow:** the workphase its nearest Free
  ancestor was shown in before the write, when that workphase belongs to
  the item's resulting project's workflow, and that workflow's first
  workphase otherwise. A Free ancestor that's Backlog or Done shows none,
  so the first workphase applies. One tracked by Quick holds no
  workphase either, and a board shows it where it shows its first
  workphase's items
  ([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3), so
  the first workphase applies under it too. The ancestor is the nearest
  Free one, not the root, since a detached item partway up the tree is
  Free and its own descendants are shown in its Card.

An item tracked by Quick is one saved as Quick, or one its
workflow can't track by Workflow
([`../item-status/`](../item-status/) §2.3), so a detached item saved as
Quick holds no workphase.

It applies to three writes: a detach; a detach that also reparents,
which takes the workphase the item was shown in before the write, under
its old parent; and a reparent to root of an Attached item (§11). A
write that names a workphase files the item in it instead
([`../item-status/`](../item-status/) §4.2). `null` names none
([`../row-references/`](../row-references/) §2), which leaves an Active
item with no workphase
([`../item-status/`](../item-status/) §4.3). No detach is refused for
want of a workphase to take. A create under a parent with the flag clear
isn't one of these writes: it takes no workphase from its parent
([`../item-status/`](../item-status/) §4.1).

A write that leaves an item Free and names a workphase
saves it as Workflow too, and one that also names `quick` is refused
([`../item-status/`](../item-status/) §3.4, §4.7).

**A Free item's workphase belongs to its project's workflow, the one
its project uses ([`../project-tree/`](../project-tree/) §10), or it has
none.** A write that names a workphase its project's workflow doesn't
use, a create or a move, is refused with a 400, with or without a
reparent in the same write. So is a cross-workflow reparent that would
leave a Free item in the moved subtree (§9).

**A write that names a workphase for an item with no project, or whose
project uses no workflow, its own or an ancestor's, is refused** with a
400, and the message says the item has no workflow to take one from. That
holds for a create, an edit and a move, with or without a reparent in the
same write. What a reparent into or out of such a project does is §9's.

## 3. Reparenting is one-way

**An item may choose a new parent. An item may never choose a new child.**

Every hierarchy change is therefore expressed as a write to the *moving*
item, never to the target. Dropping card A onto card B is "A acquires
parent B" — B's own row is not the subject of the change.

**Why it matters as a testable rule:** it fixes which row a gesture is
allowed to touch, and it means the rules for "is this a legal move" are
always evaluated from the dragged item's point of view (its subtree, its
depth, its project), never from the target's.

## 4. Reparenting an Attached item always resolves a replacement position

**"Reparent but keep your position" is not a valid operation for an
Attached item.** An attached item's position is only meaningful among its
old siblings; carried into a new parent's list it means nothing. So a
reparent always resolves a fresh position in the *new* scope.

Scope note: this rule is about **Attached** items only. A Free item can
also be reparented (below), but its position scope is workflow-wide and
parent-independent, so a reparent alone doesn't touch its position.

The placement is always **before/after a specific anchor**. "First in
list" and "last in list" are that same form with the anchor chosen by the
client as the first or last item it renders in the target context — see
[`../item-positioning/`](../item-positioning/) §7.1. An empty target has no
anchor and takes the append fallback
([`../positioning/`](../positioning/) §3). There is no option that means
"unchanged."

A resolved position may coincidentally come out equal to the old number.
That is not the same thing as keeping it, and does not make the operation
a no-op.

**A Free item may be reparented and stay Free.** Reparenting and
attaching are separate choices (§2), and the API supports every
combination: a request carries `parentId` and, independently, the
attachment flag. **Omitting the flag keeps the item's current state** —
a Free item reparented without the flag is still Free under its new
parent, so a top-level item, whose flag is always clear (§1), becomes a
detached child; an Attached one is still Attached. No reparent attaches
by default. A Free reparent with no placement leaves the position alone
(its scope is workflow-wide and didn't change); with a placement, an
anchor and a side or a side alone, it repositions like any other Free
item ([`../item-positioning/`](../item-positioning/) §2.1). Whether the *board gesture* offers
this is open (Open questions); the API rule is settled here.

## 5. Reparent first, then resolve the position

Within the single operation, **the new parent must be in effect before the
position is resolved.** The new position's comparison scope is *derived
from* the new parent, so resolving first would resolve against the scope
the item is leaving.

This is a sequencing rule, not a performance note — reversing it produces a
number drawn from the wrong list, which is silently wrong rather than
loudly wrong.

## 6. One gesture, one atomic commit

**Reparent, attach/detach, status, workphase change, and position
resolution commit together or not at all.** A single user gesture is a
single logical change, even when it touches five fields.

**Why:** a partial commit can produce states no gesture can otherwise
create and no view can render honestly — an item reparented but still
holding a position from its old sibling list. A parent's workphase change
writes nothing to its descendants, so no commit leaves them behind in the
old workphase.

**On failure, nothing changed.** The client's correct response to a
rejected change is to resync from the server, never to keep its optimistic
guess. There is no partial-success outcome to report to the user.

## 7. What makes a target a legal parent

A candidate parent is legal for a given moving item if **all** of the
following hold:

1. **It exists.** A parent reference that names no item is rejected, not
   stored ([`../row-references/`](../row-references/) §1).
2. **It is not the moving item itself.**
3. **It is not a descendant of the moving item.** Moving an item into its
   own subtree would form a cycle.
4. **It leaves the resulting tree within the depth cap** — see §8.

**Cross-project is *not* a disqualifier** (§9). **Cross-workflow is,
whenever the moved subtree would hold a Free item after the write**
(§9).

**Where this is enforced:** at the **UI** (before the drop is offered) and
at the **API** (on the write). Never in the database schema — the hierarchy
link is a soft reference by design, and the schema is not the place to
encode a product policy that a later epic may relax.

**"On the write" means every write.** The rules above apply to any API
request that could give an item a parent — creating an item with a
parent, editing its parent, or moving it — not only to the board's move
endpoint. A rule the move endpoint enforces and the create endpoint
doesn't is not a rule.

**The two enforcement points must agree.** The UI must never present as
droppable a target the API would reject; a validity rule that only the
server knows about produces a gesture that looks like it worked and didn't.
This holds for the board's drag. The Sheet's parent picker is outside it
while the Sheet isn't designed
([`../item-sheet/`](../item-sheet/), Open questions).

## 8. Depth cap

**An item's hierarchy is capped by
[`../hierarchy-placement/`](../hierarchy-placement/) §6's rule,** at the
item cap, `CAP`, with **root items at depth 1**: a target at depth `D`
is a legal parent only if `D + 1 + H <= CAP`, `H` being the moving
item's subtree height. What's particular to items:

**The subtree is the full descendant subtree, attached and detached
alike.** A detached descendant still sits under the moving item in the
hierarchy and still moves with it, so it counts toward the height.

**`CAP` is 12.** It's set on its own, apart from any other feature's
cap ([`../hierarchy-placement/`](../hierarchy-placement/) §6).

**Why 12:** an item's depth would be unlimited if the board could show
any depth. It can't: an indented hierarchy has to stay legible, and the
hierarchy modal, which shows every level of a Card's hierarchy
([`../board-drag-interaction/`](../board-drag-interaction/) §9), shows
12 levels well. 12 is also deep enough that real use should rarely want
more. A Card's own section shows fewer levels, and an overflow row
stands for the rest, so the section doesn't limit the cap.

## 9. Cross-project reparenting

**Reparenting across projects is allowed on a board, and cascades the new
project to the moving item's entire descendant subtree.**

**Why this is safe rather than alarming:** a board is scoped to one
workflow. So any cross-project drag *on a board* is necessarily between two
projects that already share that workflow — every workphase the moved
subtree references stays valid, and no cross-workflow case can arise from
this gesture.

**"Entire descendant subtree" includes detached descendants.** A detached
child does not follow its parent's *workphase* (§2), but it does follow
its parent's *project* — it is still that parent's child in the
hierarchy, and a hierarchy can't straddle two projects. This is the one
place a detached child is affected by its parent moving; §2's "not
affected" is about workphase, position, and `completedAt`.

**A cross-workflow reparent is refused whenever the moved subtree would
hold a Free item after the write:** the moving item, if it ends Free, or
any detached descendant. Each would keep a workphase of its old workflow
(§2a), and an item write never leaves an item where only Unsorted can
show it. Unsorted is for what gets past, such as a direct database edit,
or a project that comes to use a different workflow
([`../project-tree/`](../project-tree/) §6, §10;
[`../boards-columns-unsorted/`](../boards-columns-unsorted/) §10). The
refusal holds even when the write names a workphase of the new workflow
for the moving item: no write re-files items across workflows (Open
questions). A cross-workflow
reparent that ends with the moving item Attached, with no detached
descendant, is allowed: the item and its attached descendants hold no
workphase ([`../item-status/`](../item-status/) §2.1), and the item takes
a fresh position among its new siblings, as any item Attached after a
reparent does (§4).

**A project that uses no workflow isn't a workflow to cross.** A reparent
between a project that uses none, or an item with no project, and a
project that uses a workflow, or between two that use none, isn't refused
as cross-workflow, whatever the moved subtree holds. The moving item,
when it ends Free and goes **into a project that uses a workflow**, holds
no workphase on arrival, since none could be named where it came from. A
write may name a workphase of the new project's workflow
([`../item-status/`](../item-status/) §4.2). A write that changes an
Active item's saved choice from Quick to Workflow, and names no
workphase, files it in the first workphase of the new project's
workflow, as any change of tracking that makes a Free Active item
tracked by Workflow does ([`../item-status/`](../item-status/) §4.7).
One already saved as Workflow changes no choice by naming it, so its
write files nothing and it arrives with no workphase. Without either, a Backlog or
Done item shows in its status's column on that workflow's boards, and an
Active item is tracked by its saved choice
([`../item-status/`](../item-status/) §2.3): one saved as Workflow is in
Unsorted ([`../boards-columns-unsorted/`](../boards-columns-unsorted/)
§10), and one saved as Quick shows where the board shows an Active item
tracked by Quick
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3). A
Backlog or Active item takes a place at the end of the workflow's order
([`../item-positioning/`](../item-positioning/) §7.3). A write that names
a workphase for a destination that uses no workflow is refused (§2a). In
this section's examples, each Active item is saved as Workflow.

Each detached descendant of the moving item arrives the same way,
whether the moving item ends Free or Attached: an Active one holds no
workphase, and a Backlog or Active one takes a place at the end of the
workflow's order. **Why:** a descendant that kept the workphase of the
workflow it left could be moved on, through a project that uses none, to
a third workflow whose workphases don't include it, which the refusal
above exists to prevent. In the example below, if `X` has a detached
child `C`, Active in `Doing`, `C` arrives in `V` Active with no workphase,
and is in Unsorted.

A Free item in the subtree that goes **out into a project
that uses none** has its workphase cleared by the write, since the new
project has no workflow to hold one. Each keeps its status and takes no
place in an order. **Why clear:** an item that kept a workphase of the
workflow it left could be moved on, through a project that uses none, to
a third workflow whose workphases don't include it, which the refusal
above exists to prevent.

Example: Free item `X`, Active in `Doing` of workflow `W`, is reparented
under an item of project `N`, which uses no workflow, and then under an
item of project `V`, which uses workflow `W2`, naming nothing in either
write. In `N` it's Active with no workphase, and holds no place in an
order. In `V` it arrives with no workphase, tracked by Workflow, and is
in Unsorted. It never holds `Doing` in a project that uses `W2`.

A cross-project reparent does **not** on its own change the moved item's
position comparison scope, which never depends on the project: a Free
item's is the workflow, and an Attached item's is its parent's attached
children. Whether the position re-resolves is decided as for any reparent,
never by the project change. An item that is Attached before or after the
write resolves a fresh position (§4;
[`../item-positioning/`](../item-positioning/) §2.1). A Free item that
stays Free keeps its position unless the write carries an anchor (§4). On
a board every reparent is an attach, so it always re-resolves.

## 10. Attaching to a done parent

**Allowed, and unremarkable.** The child keeps its own status and holds
no workphase. It reads Done by derivation, since its effective status is
the later of its own and its parent's
([`../item-status/`](../item-status/) §5). The attach gives it no
`completedAt`, and it keeps its position among its new siblings — all
direct consequences of §2, with no special case.

If the parent is later reopened, the child reads as its own status again,
with nothing written or cleared on the child in either direction.

## 11. Detaching preserves the parent relationship

**Detaching an item clears its attachment; it does *not* clear its
parent.** A Stub pulled out of its parent becomes a Free Card that still
records that parent.

The exception is when the same gesture lands it inside a *different*
parent's context — then it is a reparent (§3–§5), not a plain detach.

On becoming Free, the item:

- keeps its own status ([`../item-status/`](../item-status/) §4.5);
- takes a board-level position in its workflow's order when it's Backlog
  or Active and its project uses a workflow, and none when it's Done, or
  its project uses no workflow
  ([`../item-positioning/`](../item-positioning/) §2, §6);
- is filed in a workphase only when it's Active and tracked by Workflow
  (§2a);
- stops following its former parent's status, and its `completedAt`
  follows its own ([`../item-status/`](../item-status/) §6).

**Why keep the parent:** per §2, attachment answers "does this follow its
parent," not "does this belong to its parent." A user pulling a child out
onto the board is answering the first question, and there is no reason to
assume they meant to answer the second. Severing the relationship is a
separate, explicit act.

**Severing is "reparent to root."** A write that sets `parentId` to null
makes the item top-level: it clears the parent *and* (per §1's invariant)
the attachment flag, so it is Free with nothing above it. It is filed as
§2a files any item that becomes Free. For an Attached item this is a
scope change (attached-siblings → workflow) and resolves a fresh position
like any detach, except that a Done item takes no position; for an
already-Free child it changes nothing about its position scope, and its
position is left alone unless the same write carries an anchor. It is a
legal target for any entry point, including the move endpoint, and needs
no UI gesture to exist.

## 11a. Hierarchy changes are logged

**Any write that changes an item's parent or attachment flag records an
activity entry on the moving item**, whichever entry point produced it.
The entry says what changed — attached to, detached from, reparented
from/to, made top-level — so the Sheet's activity list can account for
why an item is where it is. A write that touches neither field logs
nothing under this rule (a workphase move logs its own entry already).

**Creating an item with a parent counts.** The new item's activity
records the parent it was created under, and whether it's attached to it,
whichever entry point created it. How that reads, and whether the parent's
activity shows it too, isn't a rule yet (Open questions).

A write that also changes the item's status or its workphase records
those changes in entries of their own, beside this one
([`../item-status/`](../item-status/) §7.1).

## 12. Representation follows state

What Stub, Card, Sheet and Headline mean is in the
[wiki README](../README.md)'s Vocabulary. A Card's contents:

- **Planned:** a Card also shows its item's tags.
- **Planned:** a Card whose item is saved as Quick carries a checkbox
  that sets its status (below).
- A Card's list of Stubs shows a set number of levels, and the
  hierarchy modal shows them all
  ([`../board-drag-interaction/`](../board-drag-interaction/) §9).

**A Card's list of Stubs stays collapsed or expanded as
the user set it,** wherever the board draws the Card: after a move to
another column or sub-row, and through every reload of the board it's
on, a drag's forced stop included
([`../board-drag-interaction/`](../board-drag-interaction/) §1.1, §10).
Reloading the page starts every list again from the board's "Show
attached children by default" setting. The setting decides only how a
list the user hasn't set starts, from the board's next load, and
changing it leaves a list the user has set as it is. A switch to another
board isn't covered (Open questions). **Why:** the choice is about the
Card, not the place it's drawn in, so a redraw that put back a list the
user closed, or closed one they opened, would undo it with nothing
erroring.

**A Stub whose effective status is Done is drawn as done**
([`../item-status/`](../item-status/) §5), wherever the board draws it:
in a Card's list of Stubs, in the hierarchy modal
([`../board-drag-interaction/`](../board-drag-interaction/) §9), and as
the ghost and the carried copy during a drag
([`../board-drag-interaction/`](../board-drag-interaction/) §5a). That's
a Stub completed under an Active Card, and every Stub of a Card in the
Done column, whatever its own status. A Stub whose effective status is
Backlog or Active has no done look, and the two are drawn the same. How
the done look looks isn't a rule yet (Open questions).

**The board works a Stub's effective status out from the
statuses it holds:** the Stub's own and its Attached ancestors', up to
and including the first Free one, by
[`../item-status/`](../item-status/) §5's rule. It never draws an
effective status an earlier answer carried. So a parent's status write
shows on its Stubs when the parent's answer lands, with no reload, and
an answer for a Stub that lands after its parent's write leaves the Stub
drawn by the parent's new status. Before an answer, a previewed item
counts with the status its preview shows
([`../board-drag-interaction/`](../board-drag-interaction/) §10): the
Stubs of a Card dropped on the Done column are drawn as done from the
release, and a Stub dropped under a Done Card is drawn as done from the
release. **Why:** an effective status carried by an answer is the one the
server worked out when it answered, and a parent's later write changes
it without touching the Stub, so a kept copy would show a status the
Stub no longer has. The API and the MCP tools still answer the server's
own `effectiveStatus`.

**A Stub row carries a checkbox that sets the Stub's own
status,** wherever the board draws the row: in a Card's list of Stubs, in
the hierarchy modal
([`../board-drag-interaction/`](../board-drag-interaction/) §9), and as
the ghost and the carried copy during a drag
([`../board-drag-interaction/`](../board-drag-interaction/) §5a). The box
is the browser's own checkbox. It's checked when the Stub's effective
status is Done, beside the row's done look. It's unchecked when the Stub
reads Backlog or Active, and the two are drawn the same, in plain text
with no done look.

**Checking the box sets the Stub's own status to Done, and
unchecking it sets the Stub's own status to its parent's effective
status,** so an unchecked Stub follows its parent again: `active` under
an Active parent, and `backlog` under a Backlog one. Neither moves the
Stub. A checked Stub stays where it is in its Card's list, drawn as done,
since an Attached child keeps its position whatever its status
([`../item-positioning/`](../item-positioning/) §6). A check is a status
write like any other: it sets or clears the Stub's `completedAt`
([`../item-status/`](../item-status/) §6), and records an activity entry
([`../item-status/`](../item-status/) §7.1). The Stub's own Attached
descendants follow it by their effective status, so checking a Stub draws
them checked too. The board previews the write from the click
([`../board-drag-interaction/`](../board-drag-interaction/) §10).

**Under a parent whose effective status is Done, a Stub's
box is checked and can't be changed.** It's drawn as the browser's
disabled checkbox, greyed. A click on it does nothing: it writes nothing
and opens no Sheet. That's every Stub of a Card in the Done column, and
every Stub below a checked Stub. Once the parent's effective status
leaves Done, the box can be changed again: a Stub that's Done on its own
stays checked, and one that isn't reads unchecked
([`../item-status/`](../item-status/) §5). **Why:** unchecking sets the
Stub to its parent's effective status, and under a Done parent that's
Done, so there's nothing to uncheck to
([`../item-status/`](../item-status/) §4.6).

**The box is a control, not part of the drag.** A press on it
starts no drag, of the Stub or of its Card, and a click on it opens no
Sheet. A press on the rest of the row starts the Stub's drag, and a click
on it opens the Stub's Sheet.

**Planned:** A Card carries a checkbox that sets its item's
status when the item is saved as Quick, whatever its status
([`../item-status/`](../item-status/) §2.2): in the Backlog column,
where the board shows Active items saved as Quick, and in the Done
column ([`../boards-columns-unsorted/`](../boards-columns-unsorted/)
§3). The box follows the saved choice, not the tracking in effect
([`../item-status/`](../item-status/) §2.3). A Card saved as Workflow
has none, on a board whose workflow has no workphase too, where it's
tracked by Quick and a drag sets its status. A Stub carries a Stub's box
(above), not a Card's. The box is the browser's own checkbox, as a
Stub's is. It's checked when the Card is drawn as Done, a pending
write's status and the ghost's included, and unchecked when it's drawn
as Backlog or Active. Whether a Card has a done look besides its box
isn't a rule yet (Open questions).

**Planned:** Checking a Card's box sets its item's status to
Done, from Backlog or from Active, and unchecking it sets Active, never
Backlog. The box can always be changed, since a Free item's status
follows no parent ([`../item-status/`](../item-status/) §5). The board
previews the write from the click
([`../board-drag-interaction/`](../board-drag-interaction/) §10).
- **Checked,** the Card goes first in the Done column, as the newest
  completion, and holds no position
  ([`../item-positioning/`](../item-positioning/) §6).
- **Unchecked,** it takes the end of the workflow's order
  ([`../item-positioning/`](../item-positioning/) §2.1) and holds no
  workphase ([`../item-status/`](../item-status/) §4.3), so it's drawn
  last where the board shows Active items saved as Quick
  ([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3).
- **A check is a status write like any other:** it sets or clears the
  item's `completedAt` ([`../item-status/`](../item-status/) §6), and
  records an activity entry ([`../item-status/`](../item-status/) §7.1).
- **The Card's Stubs follow it by their effective status:** checking
  draws them checked, with boxes that can't be changed, and unchecking
  draws a Stub that isn't Done on its own unchecked (above).

**Planned:** A Card's box is a control, not part of the drag,
as a Stub's is: a press on it starts no drag of the Card, and a click on
it opens no Sheet. The drag's copies draw it as the Card would where the
ghost is, and their box takes no input
([`../board-drag-interaction/`](../board-drag-interaction/) §5a).

## 13. Deleting an item deletes its subtree

**Deleting an item permanently deletes every descendant with it,
attached or detached**, whichever entry point makes the delete. Nothing
is left behind: no descendant becomes top-level or moves to another
parent.

A detached descendant goes too, because detaching keeps the parent
(§11), so it's still in the subtree. Attachment is about following, not
belonging (§2), and a delete removes what belongs to the item. On the
board, deleting a Card also removes the Cards of its detached
descendants, wherever they sit.

**Deleting a project deletes its items, each with its subtree**
([`../project-tree/`](../project-tree/) §9).

## 14. Creating an item

**A create names the item's project, its parent, or both.**
- A project alone makes a top-level item in that project.
- A parent alone makes a child in the parent's project.
- Both are accepted when the parent is in that project, and refused with
  a 400 when it isn't: a hierarchy can't straddle two projects (§9).
- Neither makes a top-level item with no project, as one that names
  `projectId: null` does ([`../row-references/`](../row-references/) §2).

A create naming a project that doesn't exist is refused with a 400, and
nothing is stored, as one naming a parent that doesn't exist is (§7;
[`../row-references/`](../row-references/) §1).

**A child is created Attached unless the create clears the flag.** Under
§11, an item becomes Free by an explicit detach, so a child created Free
without asking would be detached with no one detaching it. A child
created with the flag clear is a detached child, Free from the start. It
takes no workphase from its parent, and a child created Attached holds
none.

**A create's status and workphase follow
[`../item-status/`](../item-status/) §4.1:** a create that names neither
makes a Backlog item with no workphase, which shows in the Backlog column
of the boards of the workflow its project uses
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3), and an
item with no project, or whose project uses no workflow, has no board to
show it.

A create is a write like any other: §1, §2a, §7 and §8 hold for it, and
§11a logs a create under a parent.

**The UI creates a Quick item from two forms,** and each
has a Quick option, off by default, so a create made without it is
saved as Workflow ([`../item-status/`](../item-status/) §2.2):
- **The add form of the column covering the workflow's first
  workphase.** Its Quick option creates an Active item saved as Quick,
  with no workphase (`status: active` and `trackingMode: quick`). It
  takes the end of the workflow's order, as any create does, and shows
  in that column
  ([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §3). A
  column that doesn't cover the first workphase has no Quick option, and
  neither does any column when no column covers it.
- **The Sheet's add-child form.** Its Quick option saves the new child
  as Quick. The child is created Attached, so it's tracked by Quick
  while it's Attached, as every Attached item is, and the option sets
  the tracking it has once it's detached
  ([`../item-status/`](../item-status/) §4.5).

**Planned:** A create made without the Quick option saves the
choice [`../item-status/`](../item-status/) §2.2 gives it. The column's
form names a workphase, so its item is saved as Workflow
([`../item-status/`](../item-status/) §4.7). The add-child form's child
takes its choice by its project: Workflow where the project owns or
inherits a workflow with at least one workphase, and Quick otherwise. So
in a project whose workflow can't track the child, the option changes
nothing, and the child is saved as Quick either way. How the form shows
that is part of the Sheet's placeholder
([`../item-sheet/`](../item-sheet/)). Replaces this section's "so a
create made without it is saved as Workflow".

**The Sheet's add-child control shows disabled at a parent the item cap
allows no child under**
([`../hierarchy-placement/`](../hierarchy-placement/) §6;
[`../item-sheet/`](../item-sheet/)). It follows the item's current
place: after the item is reparented from its Sheet, the control is
judged at the item's new depth.

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

- **Free-item reparent *as a board gesture*.** The API supports it (§4).
  What's open is whether the board offers a drop that means "reparent but
  stay Free" — a third meaning the UI would have to disambiguate against
  attach-on-drop and reposition-on-drop. Undecided whether to build it,
  defer it, or conclude it isn't a board action that makes sense.
- **Beyond the cap.** Depth past `CAP` (§8) needs a way to show levels
  that per-level indentation can't fit in the hierarchy modal, such as
  pagination or a folder scheme. None is designed.
- **How a create under a parent reads in the activity lists (§11a).** One
  idea is a single entry that the child shows as "Created on {date} as a
  child of {parent}" and the parent shows as "Child {child} created on
  {date}". Whether the parent's list shows it at all, and whether that
  needs a change to how activity entries are kept, is undecided.
- **Re-filing across workflows (§9).** A cross-workflow reparent that
  would leave a Free item in the moved subtree is refused, even when the
  write names a workphase of the new workflow. How a write could re-file
  a subtree into another workflow, for example with a map from each old
  workphase to a new one, or a single default, is undecided. So is how a
  project that comes to use a different workflow re-files its items
  ([`../project-tree/`](../project-tree/) §10).
- **A list the user set, after a switch to another board (§12).** The
  rule keeps it through the board's own reloads, and the setting that
  starts an unset list is each board's own. Whether a list the user set
  follows the Card to another board of the workflow, or starts again
  from that board's setting, is undecided.
- **How a Stub drawn as done looks (§12).** The working placeholder is
  the title struck through, in a muted text color, on the row's content.
  It's not drawn by opacity, which the drag uses for a row's tier
  ([`../board-drag-interaction/`](../board-drag-interaction/) §4.1). The
  final look, and whether a Card has a done look of its own, are
  undecided.
