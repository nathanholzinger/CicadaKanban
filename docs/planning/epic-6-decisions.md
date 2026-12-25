# Epic 6+ Deferred Decisions — Inbox & Item Orphaning

Technical decisions captured so `mvp-roadmap.md` can stay high-level. Reference
for when Epic 6 (Inbox) is built. Recorded 2026-07-17 while implementing finding
#1. Nothing here is built yet.

## Context

Finding #1's soft-reference work made `items.workphaseId` tolerate null/misaligned
values (see `server/src/db/AGENTS.md`). The parallel
question one level up — what happens to items when their **project** is deleted —
was deliberately deferred to Epic 6, because orphaned items need the Inbox to be
visible.

## Decisions

### 1. `items.projectId` stays nullable — items can be orphaned
Rejected making it `NOT NULL`. An item's project is its "home," but the user
should be able to delete a project and keep its items. This mirrors the
workphase tolerate-and-surface model one level up: at every level a reference
degrades gracefully and a catch-all surface exposes the strays.

| Item condition | Where it surfaces | Available action |
|---|---|---|
| Active, workflow-tracked item on a board with a missing or foreign workphase | Unsorted’s **Unknown workphase** group under the status model | Choose a workphase |
| `projectId` null | Any Inbox whose filter matches, including one saved for items without a project | Assign a project when wanted |

### 2. Project delete → "reassign or orphan", not forced cascade
Today `deleteProjectById` hard-deletes a project's items (subtree semantics, kept
for now). Epic 6 adds a "this project has X items — reassign them?" flow that lets
the user reassign `projectId` to a new project, or orphan them (`SET NULL`).
Same FK-with-`ON DELETE SET NULL` treatment already applied to `workphaseId` — the
capability is the same tool (see `server/src/db/AGENTS.md`), just applied to
`projectId`. Don't destroy items over a project deletion.

### 3. A saved Inbox can filter for items without a project

Inbox names the cross-project query view. A saved filter can select only
items with `projectId IS NULL`. A broader Inbox can include the same item
alongside items from several projects and workflows. For example, an Inbox
filtered only by a tag includes every matching item, whatever its project.

When this epic builds the query UI, label the view **Inbox** and use
**No Project** for an empty item project and **No Workflow** for a project
that neither owns nor inherits a workflow. A child project inheriting a
workflow has that workflow for filtering purposes.

The status model allows creation without a project and imposes no project
prerequisite on Active. Selecting Workflow tracking requires an effective
workflow with at least one workphase. An empty workflow gives the item Quick
behavior regardless of its saved mode. This epic designs viewing and managing an item without a project,
including its status controls, and the option to keep items on project deletion.
One open question is whether an item can go straight from Backlog to Done
in the Inbox while it has no project. Nathan favors allowing it.
[Status model, Phase 0](epic-4-stories/story-1-status-model.md#phase-0--decisions)

### 4. "Move item to a new project" is an explicit, subtree-aware action
The sanctioned way to relocate an item across projects (contrast finding #11,
which *rejects* cross-project parenting via reparent — `parentId` can never cross
a project boundary implicitly). When a user explicitly moves an item to a new
project:
- **The whole descendant subtree moves with it** — every descendant's `projectId`
  is reassigned to the new project, so the subtree stays wholly within one project
  (upholds the finding #11 invariant that parent and child share a project).
- **The moved item breaks from its old parent** — its old `parentId` clears (the
  old parent stays behind in the old project), so it lands as a root in the new
  project (or under a chosen new parent there, subject to the same-project rule).

So cross-project movement is always a deliberate, whole-subtree operation, never a
side effect of an edit. This is the counterpart to finding #11's guard: reparent
stays within a project; changing projects is its own action that re-parents.

### 5. Saved filter views and the Inbox
- **Saved filter views** are named, reusable queries over items. They aggregate
  across projects and workflows, since a list imposes no column layout (a board
  never spans workflows).
- **Two kinds of criteria:** field-based (assignee, project, status, type, date
  and so on), and event-based: the user's relationship to item events ("has
  unread priority events for me", "I'm mentioned", "recently assigned to me").
  The event-based ones read `event_recipients` (`epic-8-decisions.md`); to the
  user they're just another filter.
- **Read/unread and priority-alert state are per-user properties of the item,**
  not of a view. They show wherever the item appears, and opening an item from
  any view clears its unread state for that user.
- **"My Attention" is a saved filter,** not a hard-coded inbox. A user can save
  several views.
- **The notification badge** counts items matching "has unread priority events
  for me", whatever the current view.
- **Inline actions in a saved view:** expand and collapse, read details,
  comment, edit the title or description, change the assignee, and change status
  from a dropdown. Drag-to-reorder and workflow-relational actions need the board.
- **Query scope:** a board reads its project plus every sub-project sharing the
  same effective workflow, stopping at a sub-project with its own. The Inbox is
  unrestricted, filtered by the user's criteria.

## Why deferred (not done with finding #1)

Changing project-delete to orphan-instead-of-delete without the inbox would make
orphaned items **invisible** (no surface shows them). So the `projectId`-orphan
behavior waits for Epic 6's inbox. Until then, project delete keeps removing its
items, and `items.projectId` stays a plain nullable FK (no `ON DELETE SET NULL`
yet — that's the one SET-NULL case finding #1 intentionally left out).
