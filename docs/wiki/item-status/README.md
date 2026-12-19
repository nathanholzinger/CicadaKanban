# Item Status — Backlog, Active and Done

**Test suite:** [`../../test-plans/item-status/`](../../test-plans/item-status/)

**Related:** [`../item-attachment/`](../item-attachment/) (what an
Attached item holds, and the workphase a hierarchy write leaves an item
in) · [`../item-positioning/`](../item-positioning/) (which items hold a
place in a workflow's order) ·
[`../boards-columns-unsorted/`](../boards-columns-unsorted/) (where a
board shows each status) ·
[`../board-drag-interaction/`](../board-drag-interaction/) (the drops
that write a status) · [`../positioning/`](../positioning/) §2 (naming a
neighbor) · [`../row-references/`](../row-references/) §2 (naming no
workphase) · [`../api-standards/`](../api-standards/) §2.2, §2.5 (a
field of the wrong type; a rule's refusal) and
[`../api-standards/`](../api-standards/) §2.3a (a field left out, and
fields that contradict)

This page answers "what does it mean for an item to be Backlog, Active
or Done, how does that sit with its workphase and with how it's tracked,
and what does a write do with them." Its rules hold on every surface: a
drag, the Sheet, the API and an MCP tool call get the same answer. Where
a board draws each status is
[`../boards-columns-unsorted/`](../boards-columns-unsorted/)'s, what an
item's place in an order compares against is
[`../item-positioning/`](../item-positioning/)'s, and what attaching and
detaching are is [`../item-attachment/`](../item-attachment/)'s.

---

## 1. Every item holds one status

Every item holds exactly one status: `backlog`, `active` or
`done`, labelled Backlog, Active and Done. The status is never null. It
belongs to every item, Free or Attached, whatever its tracking (§2).
Backlog is where an item waits before work starts, Active is work under
way, and Done is work finished.

An item's status is its own. The API returns it as
`status`, and a write sets it (§3). What an Attached item reads as, given
its parent's status, is its effective status (§5).

## 2. Status, workphase and Tracking

### 2.1 A workflow's workphases subdivide Active

Backlog and Done aren't workphases. A workflow's workphases
are the stages of Active only: an item holds a workphase only while it is
Free and Active, and a Backlog item, a Done item and an Attached item
hold none (§4). A workphase an item holds in any other state means
nothing, and no board, list or rule reads it.

A workflow can have a workphase named "Backlog" or "Done".
It's an ordinary workphase: an item in it is Active, and stays Active
until its status changes.

A workphase has no Done setting. A workphase create or edit
that carries one ignores it, as it does any field the write doesn't read
([`../api-standards/`](../api-standards/) §2.2).

**Why:** whether work is finished is the item's own fact. Held by a
workphase, it would depend on a workflow's stages: an item in a project
with no workflow, or an Attached item inside another's Card, could never
be done, and a workflow couldn't name a stage "Done" without it meaning
something.

### 2.2 Tracking

An item is tracked one of two ways. **Quick** tracking
checks an item off: its status is set directly. **Workflow** tracking
moves an item through its workflow's workphases while it's Active.
Neither way changes what an item has: its description, labels, comments,
attachments and Sheet are the same, and Tracking changes only how its
status is set and how a board draws it. An item's type, such as a Task or
a Story, says what the item is and is independent of its tracking: a Task
can use either way.

**Planned:** The UI label for how an item is tracked is **Tracking**. The
API field is `trackingMode`, with the values `quick` and `workflow`.

### 2.3 How an item is tracked in effect

An Attached item is tracked by Quick. A Free item is tracked
by Workflow when its project owns or inherits a workflow with at least
one workphase, and by Quick otherwise, a Free item with no project
included.

An item tracked by Quick needs no workphase. It can be
Active with none.

Example: a Free item in a project whose workflow has `Todo` and `Doing`
is tracked by Workflow. When the workflow's last workphase is deleted,
the item is tracked by Quick and keeps its status and its place in the
workflow's order. When a workphase is added again, it's tracked by
Workflow again. The same item is tracked by Quick while Attached, and by
Workflow again once detached.

## 3. What a write may carry

### 3.1 The status field

`status` is optional on a create (`POST /api/items`), an
edit (`PUT /api/items/:id`) and a move (`PATCH /api/items/:id/move`).
When a write carries it, it must be exactly `backlog`, `active` or
`done`. Anything else is refused with a 400, and nothing is written.
The message depends on which check refuses it, in
[`../api-standards/`](../api-standards/) §7's order:
- **Another JSON type, `null` included,** is the wrong type
  ([`../api-standards/`](../api-standards/) §2.2), and the message says
  `status must be a string`. The field takes no `null`, so `null` is
  refused here, and isn't read as left out.
- **A string that isn't one of the three,** such as an empty string or
  `Done` in another case, is a value the field's rule refuses
  ([`../api-standards/`](../api-standards/) §2.5), and the message names
  the field and the three values it takes.

**Why not fall back to the default for a value it can't read:** the
write would succeed with a status the caller didn't send, and nothing
would say so, as a mistyped `Done` would leave an item not done.

A create that leaves `status` out stores the default (§4.1).
An edit or a move that leaves it out keeps the item's status, unless
another field in the same write changes it by a rule below (§4).

### 3.2 What an edit and a move take

An edit takes an item's descriptive values, such as its
title, description and assignment, and four that place it in the
hierarchy and the workflow: its parent, its attachment, its status and
its workphase. A move takes those four and a placement, an anchor and a
side or a side alone ([`../positioning/`](../positioning/) §2). A create
may name a placement too
([`../item-positioning/`](../item-positioning/) §2). No write takes a
position: a create or an edit ignores one, and a move that names one is
refused.

An edit that names none of parent, attachment, status or
workphase changes only the item's descriptive values. An edit that names
any of the four is checked and applied as a move that names them is: as
one change, all or nothing, with the same refusals
([`../item-attachment/`](../item-attachment/) §6, §7).

A status is something a move can change, so a move that
names only a status is valid. What a move must name is
[`../item-positioning/`](../item-positioning/) §2.2's.

### 3.3 What the answer carries

Every answer that returns an item carries its `status` and
its `effectiveStatus` (§5): a write's answer, a read of one item, a list,
a child inside another item's answer, and an item returned without its
ancestors. A create answers 201 and an edit or a move 200
([`../api-standards/`](../api-standards/) §6). A write that triggered a
reindex discloses it, as [`../positioning/`](../positioning/) §7 states.

## 4. What a write does with status and workphase

A workphase belongs to an item only while it's Free and Active (§2.1). A
write sets a status and a workphase together by the rules below, and a
refusal leaves everything as it was
([`../api-standards/`](../api-standards/) §1).

### 4.1 A create

A create's result follows what it names:

| The create names | Result |
|---|---|
| neither a status nor a workphase | a Backlog item with no workphase |
| a workphase, no status | an Active item in that workphase, which is what the board's add form in a column makes |
| a workphase and `active` | an Active item in that workphase |
| `active`, no workphase | an Active item, in the workphase §4.3 gives it |
| `backlog` or `done`, no workphase | an item with that status and no workphase |
| a workphase and `backlog` or `done` | refused with a 400, and nothing is created. The message says a workphase applies only to an Active item |

The last row is a request whose fields contradict each
other, and is refused rather than resolved
([`../api-standards/`](../api-standards/) §2.3a). **Why:** the server
can't know whether the caller meant the workphase or the status.

A child created Attached holds no workphase. A create that
makes a child Attached and names a workphase is refused with a 400, and
one that names `null` or leaves it out is accepted. A child created
detached is a Free create like any other: it takes no workphase from its
parent, wherever its parent is shown.

A create with no project is accepted
([`../item-attachment/`](../item-attachment/) §14), and its status
follows this table. Such an item has no workflow, so it's tracked by
Quick (§2.3) and can't name a workphase
([`../item-attachment/`](../item-attachment/) §2a).

### 4.2 An edit or a move that names a workphase or a status

For a Free item, an edit or a move's result follows what it
names:

| The write names | Result |
|---|---|
| a workphase, no status | Active in that workphase, whatever status the item held |
| a workphase and `active` | Active in that workphase |
| a workphase and `backlog` or `done` | refused with a 400, and nothing is written. The message says a workphase applies only to an Active item |
| `active`, no workphase | Active. Its workphase is §4.3's |
| `backlog` or `done`, no workphase | that status, with no workphase (§4.4) |
| `workphaseId: null`, no status | no workphase, and the status as it was |
| `active` and `workphaseId: null` | Active with no workphase |
| `backlog` or `done` and `workphaseId: null` | that status, with no workphase |

Example: a Done item moved onto the column of the workphase `Review`
becomes Active in `Review`. A Backlog item moved the same way does too.
A Done item moved with `{ "status": "backlog", "workphaseId": "<Review>" }`
is refused, and stays Done.

A placement and a result with no place in an order
contradict each other. A move that names a placement, an anchor or a
side alone, for a Free item that ends Done, or has no project, or whose
project uses no workflow, is
refused with a 400, and nothing is written
([`../api-standards/`](../api-standards/) §2.3a;
[`../item-positioning/`](../item-positioning/) §2.1). **Why:** the caller
asked for the item to sit beside another, and the item can't sit in any
order. An Attached item always sits among its siblings, whatever its
status, so a placement for one is never refused for that reason
([`../item-positioning/`](../item-positioning/) §6), and an Attached
child made Done is placed beside its siblings as any other write places
it.

A write that leaves an item Attached and names a workphase
is refused with a 400, since an Attached item holds none
([`../item-attachment/`](../item-attachment/) §2a). `null` is accepted
and changes nothing. A write that detaches the item and names a
workphase leaves a Free item, so the table applies to it.

A workphase a write names must be one the item's project's
workflow uses. What an item with no project, or whose project uses no
workflow, may name is [`../item-attachment/`](../item-attachment/) §2a's.

### 4.3 Entering Active with no workphase named

A Free item that enters Active without a workphase named,
by a create or by a write that changes its status to `active`, is filed
by how it's tracked (§2.3):
- **Tracked by Workflow:** it starts at the first workphase of its
  project's workflow. It never returns to the workphase it held before,
  since leaving Active cleared it (§4.4).
- **Tracked by Quick:** it holds no workphase, and needs none. That's an
  item in a project whose workflow has no workphase, in a project that
  uses no workflow, and with no project.

An item already Active keeps the workphase it holds when a
write names `active` and no workphase.

An explicit `workphaseId: null` names none
([`../row-references/`](../row-references/) §2), so a write that names
`active` and `workphaseId: null` leaves the item Active with no
workphase, where leaving the workphase out starts it at the first
workphase. In a workflow with a workphase, that item is one a board
can't place, and it shows in Unsorted
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §10).

Example: a workflow has `Todo`, `Doing` and `Review`. A Done item moved
with `{ "status": "active" }` becomes Active in `Todo`. Moved with
`{ "status": "active", "workphaseId": null }`, it becomes Active with no
workphase, in Unsorted. Moved with `{ "workphaseId": "<Review>" }`, it
becomes Active in `Review`. An item in a project whose workflow has no
workphase, moved with `{ "status": "active" }`, becomes Active with no
workphase.

### 4.4 Leaving Active, and attaching, clear the workphase

A write that makes a Free item Backlog or Done clears its
workphase. A write that makes an item Attached clears it too, and leaves
the item's own status as it was. The cleared workphase isn't kept for
later: an item that comes back to Active is filed by a workphase the
write names, or by §4.3.

What these writes do to the item's place in a workflow's
order is [`../item-positioning/`](../item-positioning/) §6's.

### 4.5 Attaching and detaching

An attach leaves the item's own status as it was and clears
its workphase (§4.4). A detach that changes only the attachment leaves
the item's own status as it was too, so a child whose own status is
Backlog reads Backlog once it's Free, whatever it showed under its
parent (§5). Which workphase a detach leaves a Free, Active item in is
[`../item-attachment/`](../item-attachment/) §2a's. A detach of an item
that's Done leaves it Done, with no workphase and no place in an order.

### 4.6 An Attached item's own status

An API write may set an Attached item's own status earlier
than its parent's effective status, and the value is stored as sent.
The item's effective status stays the later of the two (§5). **Why:**
the stored value is what the item is on its own: what it reads once
detached, and what it shows again when its parent goes back.

**Planned:** **The board never offers an Attached item a status earlier
than its parent's effective status.** A Stub's checkbox, the board's one
control for an Attached item's own status, sets Done or the parent's
effective status, and can't be changed under a Done parent
([`../item-attachment/`](../item-attachment/) §12). **Why:** on the board
an earlier status would change nothing the user sees, since the Stub
reads the later of the two. It would show only once the item was
detached or its parent went back, far from the click that set it.

## 5. Effective status

A Free item's effective status is its own. An Attached
item's is the later of its own status and its parent's effective status,
in the order Backlog, Active, Done. So it follows the chain up through
every Attached ancestor to the first Free one, and a Free item follows
nothing: its parent's status never changes its own.

Effective status is worked out whenever an item is read and
is never stored. A write to a parent writes nothing to its descendants:
moving a parent forward or back changes what its Attached descendants
read, and leaves each one's own status as it was. **Why:** nothing needs
to be un-stored when a parent reopens.

`effectiveStatus` is read-only, and is returned with `status`
wherever an item is returned (§3.3). It's worked out from the item's
ancestors even when the answer leaves them out, so a caller reading a
child on its own, or in a filtered list, never has to fetch its parent.
A write that carries it ignores it
([`../api-standards/`](../api-standards/) §2.2).

Example: `P` is Active, and its Attached child `C` was created with no
status, so `C` is Backlog on its own.

| Write | `P` | `C` `status` | `C` `effectiveStatus` |
|---|---|---|---|
| start | `active` | `backlog` | `active` |
| `P` set to `done` | `done` | `backlog` | `done` |
| `P` set to `backlog` | `backlog` | `backlog` | `backlog` |
| `P` set to `active`, `C` set to `done` | `active` | `done` | `done` |
| `C` detached, `P` Active | `active` | `backlog` | `backlog` |

With `C`'s own Attached child `G`, on its own Backlog: while `P` is
`done`, `C` and `G` both read `done`.

## 6. Completion

An item's `completedAt` follows its own status, Free or
Attached. A write that changes its status to Done sets it, a create with
status Done included. A write that changes its status from Done clears
it. A write that leaves its status Done keeps it. Attaching or detaching
doesn't touch it, and neither does a change to its parent's status.

Example: an Attached child is set Done and gets a `completedAt`. It's
detached: it's still Done, and keeps it. It's set Active: `completedAt`
is cleared.

## 7. What a write records

### 7.1 Activity

A write that changes an item's status records an entry that
names the status it left and the one it entered. A write that changes an
item's workphase, from one to another or from or to none, records an
entry that names both, and writes "no workphase" for none, as in `Moved
from "Todo" to no workphase`. A write that changes both records both
entries, the status entry first, so an item made Active in `Todo` shows
that it became Active and that it was filed in `Todo`.

A create records one entry for its creation, and none for
the status or workphase it starts with. A create under a parent also
records the entry about that parent
([`../item-attachment/`](../item-attachment/) §11a). A parent's status change
that reaches its Attached descendants (§5) records nothing on them, since
nothing is written to them.

An entry recorded before items had a status reads as it was
recorded: a move into a workphase is still a workphase move, and a
creation is still a creation.

### 7.2 Notifications

**Planned:** A write that files an item in a workphase set to raise
notifications, from another workphase or from none, raises one.

The notification names the item's title as the write leaves
it, so an edit that renames an item and moves it raises one that reads
with the new title.

**Planned:** A change of status raises none: an item made Done raises no
notification, since Done isn't a workphase.

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

- **Whether a status change raises a notification or another event
  (§7.2).** An item made Done is the case that matters, and it raises
  none.
- **What a board shows for an Active item that holds no workphase and is
  tracked by Quick (§2.3, §4.3).** That's an item in a project whose
  workflow has no workphase, in a project that uses no workflow, or with
  no project. No column holds it. The board may list it in Unsorted and
  raise its needs-attention flag, or may show nothing, and neither is a
  rule.
