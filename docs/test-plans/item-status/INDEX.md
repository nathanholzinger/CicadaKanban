# Test Plan — Item Status

**Wiki page:** item-status

**Suite IDs:** `STAT-1` … `STAT-11`. A case is written by its full ID, `<suite>.<n>` (e.g. `STAT-4.2`), in its own suite file as everywhere else.

The page's rules hold on every surface, so a case names the write that makes the change, an edit or a move, only where the rule does. What a board draws for each status is [boards-columns-unsorted](../boards-columns-unsorted/INDEX.md)'s, what a status does to an item's place in an order is [item-positioning](../item-positioning/INDEX.md)'s, and the workphase a hierarchy write leaves an item in is [item-attachment](../item-attachment/INDEX.md)'s.

| Suite | What it covers |
|---|---|
| [STAT-1 — Every item holds one status, and workphases subdivide Active](stat-1-status-and-workphase.md) | An item's one status, a workphase held outside Free and Active, workphases named Backlog or Done, a Done setting a workphase write carries, a workflow with no workphase, and a workphase held by an item tracked by Quick |
| [STAT-2 — Tracking](stat-2-tracking.md) | An item's type and content under a change of tracking, the saved choice the field names, a create's default by its project, a child's, the choice kept when a workflow or a project changes, and the tracking in effect |
| [STAT-3 — What a write may carry: the status and tracking fields, and what an edit and a move take](stat-3-status-field-and-writes.md) | The values `status` takes, a refusal's shape, a status left out, what an edit and a move name, what every answer carries, and the tracking field, its refusals, a write that names the choice an item already holds, and the MCP tools' name for it |
| [STAT-4 — A create](stat-4-a-create.md) | What a create makes for each status and workphase it names, a refused conflict, a detached child, an item with no project, and a create that names Quick |
| [STAT-5 — An edit or a move that names a workphase or a status](stat-5-an-edit-or-a-move.md) | What each combination of workphase, status and `null` makes, an anchor or a side alone for an item with no place in an order, and a detach that names a workphase |
| [STAT-6 — Entering and leaving Active, attaching and detaching](stat-6-entering-and-leaving-active.md) | The workphase an item enters Active with and leaves it without, what attaching and detaching do to status, workphase and the Tracking choice, and an Attached item's own status |
| [STAT-7 — Effective status](stat-7-effective-status.md) | The later of an Attached item's own status and its parent's, the chain it follows, and a parent's write reaching no descendant |
| [STAT-8 — Completion](stat-8-completion.md) | When `completedAt` is set, kept and cleared, for Free and Attached items |
| [STAT-9 — What a write records](stat-9-what-a-write-records.md) | The activity a status change, a workphase change, a change of tracking, a create and an upgrade leave |
| [STAT-10 — Notifications](stat-10-notifications.md) | When a write raises a notification, the title it names, and a status change raising none |
| [STAT-11 — A change of tracking](stat-11-a-change-of-tracking.md) | The choice a write leaves an item saved as, how a change of tracking files an item, an item made Workflow as it arrives in a workflow, an Attached item's change, and the Sheet's Tracking control |
