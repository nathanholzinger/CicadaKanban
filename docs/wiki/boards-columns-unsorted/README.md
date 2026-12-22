# Boards, Columns & Unsorted

**Test suite:** [`../../test-plans/boards-columns-unsorted/`](../../test-plans/boards-columns-unsorted/)

**Related:** [`../item-status/`](../item-status/) (the status a board
places an item by) ·
[`../board-drag-interaction/`](../board-drag-interaction/)
(dragging items on a board) · [`../item-positioning/`](../item-positioning/)
(how a column orders its items) · [`../project-tree/`](../project-tree/)
(which workflow a project uses) ·
[`../row-references/`](../row-references/) (a reference that names no
row) · [`../api-standards/`](../api-standards/) §2.4, §4, §6 (what a
refusal's status says, and what a delete answers)

This page answers "what is a board, which items does it show, what does a
column cover, and where does an item go that no column covers." Its
numbered sections state what the API does, and §3 which board the
client shows. How the board presents it is a working placeholder: how
columns merge and subdivide, the column editor, the Unsorted bucket's
look and the inherited view are under Open questions, and no test case
is derived from them. A drop into a column is
[`../board-drag-interaction/`](../board-drag-interaction/)'s, and how a
column orders its items is
[`../item-positioning/`](../item-positioning/)'s.

---

## 1. A board is a view of one workflow

**A board belongs to one workflow, and every workflow has at least one
board.** A board is a named view of its workflow's workphases, laid out
as columns. A board made with its workflow, or by `POST /api/boards`,
starts with one column per workphase, in the workflow's order, so it's
usable at once.

**A workflow's last board can't be deleted.** `DELETE /api/boards/:id` on
it is refused with a 409, and nothing changes. Deleting any other board
deletes its columns, and no item changes (§2).

## 2. Items never reference a board or a column

**Boards and columns are a presentation layer over an item's status and
workphase.** No item stores a board or a column, so creating, editing or
deleting a board or a column never changes an item. MCP tools work at the
level of an item's status and workphase, and boards don't affect them.

## 3. What a board shows

**`GET /api/boards/:id` returns the items of every project that uses the
board's workflow** ([`../project-tree/`](../project-tree/) §10), in every
status, each with its `status` and `effectiveStatus`
([`../item-status/`](../item-status/) §3.3). They're the items of the
workflow's list (§3a). An item whose workphase is none, or isn't one of
the workflow's, reaches Unsorted only when it's a Free, Active item
tracked by Workflow, and a Backlog or Done item shows in its status's
column instead.

**Planned:** A Free, Active item reaches Unsorted when it's tracked by
Workflow and no column can place it, or when the workflow has no
workphase (§10). Replaces the paragraph above's "reaches Unsorted only
when it's a Free, Active item tracked by Workflow".

A board places each item by its status first, then how it's
tracked ([`../item-status/`](../item-status/) §2.3), then its workphase:
- an Attached item shows as a Stub in its nearest Free ancestor's Card;
- a Free Backlog item shows in the Backlog column, and a Free Done item
  in the Done column (§3b);
- a Free Active item tracked by Workflow shows in the column covering its
  workphase, and in Unsorted when no column can place it (§10);
- what a board shows for a Free Active item tracked by Quick isn't a rule
  yet (Open questions).
- **Planned:** **a Free Active item tracked by Quick shows where the
  board shows its first workphase's items:** in the column covering the
  first workphase, in that workphase's sub-row when the column is
  expanded, and in Unsorted's row for the first workphase when no column
  covers it (§10). It's sorted there by the workflow's order, as a
  member of that workphase
  ([`../item-positioning/`](../item-positioning/) §4). It holds no
  workphase ([`../item-status/`](../item-status/) §2.1), so a workphase
  it holds is never read. When the workflow has no workphase, it's in
  Unsorted's group for such items (§10). Replaces the bullet above.

**Planned:** Example: a workflow has `Todo`, `Doing` and `Review`, and a
board has column `A` covering `Todo` and `Doing`, and column `B`
covering `Review`. A Free Active item saved as Quick shows in `A`,
or in `A`'s `Todo` sub-row when `A` is expanded. With `A` deleted, it
shows in Unsorted's row for `Todo`. With every workphase deleted, it's
in Unsorted's group for an empty workflow, and so is every other Free
Active item of the workflow, whatever it's saved as.

**Planned:** **A project that comes to use a workflow, having used
none,** brings its items to the workflow's boards: its own, and those of
its descendants that use the workflow through it. A Free item there
holds no workphase
([`../item-attachment/`](../item-attachment/) §9), so its Backlog and
Done items show in their status's columns, its Active items saved as
Quick where the board shows Quick items (above), and its Active items
saved as Workflow in Unsorted's Unknown workphase group (§10). Its
Backlog and Active items take places at the end of the workflow's order
([`../item-positioning/`](../item-positioning/) §7.3).

**A project that comes to use a different workflow brings its items with
it,** for example when it moves under an ancestor with another workflow,
or is given a workflow of its own
([`../project-tree/`](../project-tree/) §10). Its Backlog and Done items
show in their status's columns on the new workflow's boards, and only its
Free, Active items that use Workflow tracking and still hold the old
workflow's workphases are in Unsorted. The old workflow's boards no
longer show them. What the move does to their positions isn't a rule yet
([`../item-positioning/`](../item-positioning/) §7.3).

What a project that inherits its workflow sees of its ancestor's board is
a placeholder (Open questions).

**The board shown is the board selected.** An answer to a write or a
load begun on another board, however late it lands, doesn't replace the
selected board's items or columns, end its loading, or finish its cue.
A change made from the other board that the selected board shows too,
such as a workphase's (§1), shows on the selected board, which is read
again for it. **Why:** otherwise one board's columns would show under
another's name and controls, and those controls would act on the other
board.

**A read of the board that began before a write's answer was applied
never undoes that write,** however late it lands, and the
read a switch to another board starts is no exception. **Why:** the read
holds the items as they were before the write, so applying it would put
back a workphase, a parent or an order the user has already changed, and
the board would show what the server no longer holds, with nothing
erroring. The sidebar holds the same
([`../project-tree/`](../project-tree/) §4).

## 3a. What a workflow's reads return

`GET /api/workflows/:id` returns the workflow and its
workphases, and no items. A caller that reads a workflow to find
workphase ids isn't sent every item of every project that uses it.

`GET /api/workflows/:id/items` returns every item of every
project that uses the workflow ([`../project-tree/`](../project-tree/)
§10), in every status, Attached items included. Each item carries its
`status`, its `effectiveStatus`
([`../item-status/`](../item-status/) §5), its `positionScope`
([`../item-positioning/`](../item-positioning/) §2) and its depth in the
hierarchy. An item filed in one of the workflow's workphases from a
project that uses another workflow belongs to its own project's
workflow, so it isn't in this list. An item with no project, or whose
project uses no workflow, is in no workflow's list. The list isn't
filtered, and it promises no order: a caller orders by `position` within
each `positionScope`.

The MCP tools match: `get_workflow` returns the workflow
and its workphases, and `list_workflow_items` its items.

A board's items are this list, placed by §3 and §10. One
rule says which items belong to a workflow, and the board decides only
where each shows.

## 3b. The Backlog and Done columns

Every board shows a Backlog column before its columns and a
Done column after them, whatever columns the board has, read from item
status ([`../item-status/`](../item-status/) §1). They aren't among the
board's columns: no column write makes, edits, reorders or deletes them,
and a board with no column shows only these two.

The Backlog column lists the Free Backlog items of the
projects that use the board's workflow, in the workflow's order
([`../item-positioning/`](../item-positioning/) §2). The Done column
lists their Free Done items by completion, newest first
([`../item-positioning/`](../item-positioning/) §6). An Attached item is
in neither list: it shows as a Stub in its nearest Free ancestor's Card.

The Backlog column offers a placement by drag, as any column does, and only the Done column offers none. A Card dropped on the
Backlog column becomes Backlog, placed first or last by the column's top
or bottom band, beside a neighbor once the drag is in the column, or at
the position it keeps from the middle band
([`../board-drag-interaction/`](../board-drag-interaction/) §2, §5). One
dropped on the Done column becomes Done and holds none. A Card set back
down in the Done list writes nothing.

A workphase named "Backlog" or "Done" is an ordinary
workphase with an ordinary column, and an item in it is Active
([`../item-status/`](../item-status/) §2.1).

## 4. A column covers a range of workphases

**A column covers the workphases from its `startWorkphaseId` to its
`endWorkphaseId`, in the workflow's order.** Both are set in the `POST`
and `PUT /api/columns` request bodies, and returned on every column by
`GET /api/boards/:id`. What a column covers is worked out whenever the
board is read, from the workflow's current order, so adding or reordering
workphases never requires changing a column (§8). What a broken column
covers is §9's.

**A column with no name of its own is named for what it covers:** its
workphase's name when it covers one, its first's and its last's joined
by a dash when it covers more, or "(empty range)" when it covers none
(§9). The name is worked out whenever the board is read, like
what the column covers, so it follows a workphase rename or a change of
range. Its `displayMode` is `merged` unless the create asks for
`expanded`. What each mode looks like is a placeholder (Open questions).

**A column can always be deleted,** and no item changes. The workphases
it covered go to Unsorted's `uncovered`, unless another column on the
board covers them (§10). So a board can be left with no columns, and
every workphase of its workflow is then in `uncovered`.

## 5. A column's range is checked when it's written

**A column create or edit is refused with a 400, and nothing changes,**
when its start or its end isn't a workphase of the board's workflow
([`../row-references/`](../row-references/) §1), or when its start comes
after its end in the workflow's order. So no column write makes a broken
column (§9), and an edit whose range passes fixes
one.

## 6. A board's columns don't overlap

**No two columns on a board cover the same workphase.** An item in that
workphase would show in both.

**A write that would break the rule is refused with a 400, and nothing
changes:** a column create or edit whose range would cover a workphase
another column on the board covers. The response names that column: its
`conflictingColumnId` is the column's id, and its message quotes the
column's own name, or its id when it has none (§4).

**A workphase reorder isn't checked against columns** (§8), so it can
leave two columns overlapping. What the board shows then isn't a rule yet
(Open questions). No other workphase write can break the rule: a new
workphase is covered by no column, and a delete only takes coverage away
(§8).

No rule depends on a workphase being done: a workphase has no Done
setting ([`../item-status/`](../item-status/) §2.1), and Done is the
board's own column (§3b).

## 7. A board's column order is its own

**A board's columns are reordered by dragging a column,** and the order
belongs to that board alone. `PATCH /api/columns/reorder` takes any
order, so a board can show workphases out of their workflow's order. The
column order changes nothing about the workphases a column covers, which
follow the workflow's order (§4), or the items in them, which never
reference a column (§2). Whether a board should be allowed an order
other than its workflow's is open (Open questions).

**A reorder that fails reloads the board,** and a reload that lands
mid-drag stops the drag, a column's or an item's
([`../board-drag-interaction/`](../board-drag-interaction/) §10).

## 8. What a workphase write does to columns

**A new workphase goes after every other one in its workflow, so no
column covers it.** It's in Unsorted's `uncovered` until a column's range
is extended, or a new column added, to cover it. It never joins an
existing column by itself.

**A workphase delete shrinks the columns covering it.** Each column
covering the workphase shrinks to what's left of its range, and a column
it was the only workphase of is deleted. The response lists the columns
shrunk and the columns deleted, and is a 204 when no column changed. The
workphase's items lose it, and show in Unsorted (§10).

**Planned:** **A workflow that gains its first workphase files no item
into it.** Its Free Active items saved as Workflow are tracked by
Workflow again ([`../item-status/`](../item-status/) §2.3), with no
workphase, so they're in Unsorted's Unknown workphase group until a
write files them (§10). Those saved as Quick show where the board shows
its first workphase's items (§3): in Unsorted's row for the new
workphase, which no column covers yet. **Why file nothing:** it's how
an Active item reparented into a workflow is treated
([`../item-attachment/`](../item-attachment/) §9).

Example: workphases `W1, W2, W3, W4`, column `A` covering `W1` to `W3`,
and column `B` covering `W4` alone.
- Deleting `W1` shrinks `A` to `W2` to `W3`.
- Deleting `W4` deletes `B`.
- Deleting `W2` changes no column: `A` still runs from `W1` to `W3`, and
  now covers `W1` and `W3`. The response is a 204.

**A workphase reorder is never checked against columns.** Coverage
follows the new order (§4): a workphase moved into a column's range joins
it, one moved out of every range goes to `uncovered`, and a column whose
start now comes after its end is broken (§9). A reorder can also leave
columns overlapping (§6).

A workphase write is never checked against columns for a done setting,
since a workphase has none.

## 9. Broken columns

**A column is flagged `broken` when its start comes after its end in
the workflow's order, or when its start or its end isn't one of the
workflow's workphases,** one that doesn't exist or one of another
workflow's. The flag is worked out on every read of the board, never
stored. Through the API, only a workphase reorder makes a broken column,
and only by putting a column's start after its end (§8). A column write
can't make either kind (§5), and a workphase delete shrinks or deletes
the columns covering it (§8), so an end outside the workflow takes a
direct database edit.

**A broken column takes no drop**
([`../board-drag-interaction/`](../board-drag-interaction/) §4) until an
edit gives it a range that passes §5, which fixes it.

**A column whose start comes after its end still covers the workphases
between its two ends,** so none of them is in `uncovered` (§10), and it
keeps showing their items.

Example: column `A` runs from `W1` to `W3`, and the workphases are
reordered to `W3, W2, W1, W4`. `A` is broken, and still covers `W3`, `W2`
and `W1`. An edit to run from `W3` to `W1` fixes it.

**A column with an end outside the workflow covers no workphase,** since
there's no range to work out from the workflow's order. It shows no
items, and a workphase no other column covers is in `uncovered` (§10).

Example: column `A` runs from `W1` to `W3`, and a direct database edit
points its end at a workphase of another workflow. `A` is broken and
covers nothing, so `W1`, `W2` and `W3` are in `uncovered` unless another
column covers them. An edit to run from `W1` to `W3` fixes it.

## 10. Unsorted

**Unsorted is returned with every board by `GET /api/boards/:id`, as the
board's `unsorted`.** It's worked out on every read, not a column anyone
creates. It holds:
- **`uncovered`:** each of the workflow's workphases that no column on
  the board covers;
- **`invalidItems`:** each Free, Active item tracked by Workflow that the
  board shows (§3) whose `workphaseId` is missing, or isn't one of the
  workflow's. A board heads that group **Unknown workphase**. A Backlog
  item and a Done item are never in it: they hold no workphase, and show
  in their status's column (§3b);
- **`needsAttention`:** true when either list holds anything.

What either list holds for a Free, Active item tracked by Quick, and
whether such an item raises `needsAttention`, isn't a rule yet (Open
questions).

**Planned:** Unsorted holds a third list, and raises `needsAttention`
for it. Replaces the list above's "true when either list holds
anything", and the paragraph above.
- **`noWorkphaseItems`:** when the workflow has no workphase, each Free,
  Active item the board shows. Each is tracked by Quick there, whatever
  it's saved as ([`../item-status/`](../item-status/) §2.3). A board
  heads that group **Active (no workphases)**. It's empty when the
  workflow has a workphase.
- **`invalidItems`** holds only items tracked by Workflow, so a Free,
  Active item tracked by Quick is never in it. In a workflow with a
  workphase, such an item shows where the board shows its first
  workphase's items, `uncovered`'s row for the first workphase included
  (§3).
- **`needsAttention`:** true when any of the three lists holds anything.

**Planned:** The items in `noWorkphaseItems` can be dragged out to the
Backlog or Done column, the only columns that take a drop on a board
whose workflow has no workphase. An item dropped there becomes Backlog
or Done, and stays saved as it was
([`../item-status/`](../item-status/) §4.7).

**Unsorted holds what the board can't place in a column, so nothing on a
board is lost from view.** The API refuses what isn't allowed, so most
of what lands here got past it: a direct database edit, or a cascade
whose handling isn't designed yet.
- An item with no workphase gets there by having its workphase deleted
  (§8), or by a write that names `null` for an Active item
  ([`../item-status/`](../item-status/) §4.3). A create that names no
  workphase makes a Backlog item, which isn't there
  ([`../item-attachment/`](../item-attachment/) §14).
- An Active item holding a workphase its project's workflow doesn't use,
  after its project comes to use a different workflow (§3), or a direct
  database edit.
- **Planned:** An Active item in a workflow with no workphase, in
  `noWorkphaseItems`: the workflow's last workphase was deleted (§8), or
  a write made the item Active there
  ([`../item-status/`](../item-status/) §4.3). It isn't something that
  got past the API: a workflow may have no workphase.
- A workphase no column covers: a new one (§8), or one left out by a
  column's delete or edit (§4), by a reorder (§8), or by a column with
  an end outside the workflow (§9).
- **An Attached item** holds no workphase, so it's never in
  `invalidItems`. It shows inside its nearest Free ancestor's Card, and is
  in Unsorted only inside that Card, when the ancestor is.

**Unsorted is drag-source only.** A drag can start there, and nothing
drops into it ([`../board-drag-interaction/`](../board-drag-interaction/)
§3, §4).

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

- **How columns merge and subdivide (§4).** A column covering more than
  one workphase shows them `merged`, as one list, or `expanded`, as one
  sub-row per workphase. How each looks, and how columns merge and
  subdivide, is expected to be reworked. The drop rules in each mode
  ([`../board-drag-interaction/`](../board-drag-interaction/) §5) and a
  merged column's order
  ([`../item-positioning/`](../item-positioning/) §4) are rules today.
- **A board's column order (§7).** Whether a board may show workphases in
  an order other than its workflow's.
- **The column editor.** It offers a range the API refuses (§6), one that
  overlaps another column, and then shows the API's 400. It does stop a
  range whose start comes after its end (§5). The 400 names a column with
  no name of its own by its id, which the board never shows (§4, §6).
- **A board out of step with its workflow (§6, §8).** A workphase reorder
  can leave columns overlapping. Of what a reorder leaves, only a column
  whose start comes after its end is flagged (§9). How a board recognizes
  the rest, and what it shows then, is undecided.
- **The Unsorted bucket and its badges.** How the bucket, the "needs
  attention" badge and the "broken" badge look, and their tooltips. The
  badge is raised by anything in `unsorted` (§10), so it can show over a
  bucket that lists nothing: in an inherited view, for another project's
  item.
- **The inherited view (§3).** A project that inherits its workflow sees
  its ancestor's board filtered to its own items, with board and
  workphase management hidden. It shows only the project's own items, not
  those of its descendants that inherit the same workflow, while the
  ancestor's board shows them all.
- **A board's show-attached-children setting:** whether Cards open with
  their attached children showing.
- **A project that uses no workflow,** its own or an ancestor's
  ([`../project-tree/`](../project-tree/) §10), has no board. An item
  created there with no workphase
  ([`../item-attachment/`](../item-attachment/) §14) shows nowhere.
