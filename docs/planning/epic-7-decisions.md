# Epic 7+ Deferred Decisions — The Sheet, Activity Log and Item Deletion

## Open questions for the Sheet

### Q1. Should the Sheet offer a Move to Project dropdown?

The existing Sheet parent picker lists items in the current project. A separate dropdown could let a user move an item to another project, including one on a different workflow. The Work Item Detail & Chat UI epic can build the dropdown or defer it until later.

If the dropdown is taken up, use the rules from [Cross-Project Item Moves](tech-debt-stories/hardening/cross-project-item-moves.md). That story owns the API and the subtree cascades. ATT-5.11's second half, moves into or out of a project with no effective workflow, was ruled in Quick Items Story 1 (wiki item-attachment §9). Resolve the cases the dropdown needs before offering those destinations. Today the API accepts a reparent between distinct effective workflows only when the entire moved subtree ends Attached. See [wiki item-attachment §9](../wiki/item-attachment/README.md#9-cross-project-reparenting).

### Q2. What destination would the dropdown offer?

If included, decide whether the user picks a parent in another project, the project itself as a destination for a top-level item, or either. Reparenting already derives the project from the new parent. Moving directly to a project root and any workphase choices depend on the hardening story's rulings.

---

## The activity log

### Q3. How does a create under a parent read, for the child and for the parent?

Deferred here by Nathan on 2026-09-28, from A3's test-plan sweep. If Epic 7
is split into several epics, this goes with whichever one takes the
activity log.

**Settled now:** creating an item with a parent records an activity entry
on the new item, naming the parent and whether it's attached
([`../wiki/item-attachment/`](../wiki/item-attachment/README.md) §11a).
Nothing more is built for it before this epic.

**Nathan's ideal:** one entry, which each side shows in its own words:

- the child: "Created on {datetime} as a child of {parent.name}";
- the parent: "Child {child.name} created at {datetime}".

**Open:**

- whether the parent's activity list shows the entry at all;
- whether one entry read by both items needs a change to how activity
  entries are kept, since each entry belongs to one item today;
- the wording on each side.

The wiki carries this under item-attachment's Open questions until it's
decided.

### Q5. Does the activity log need a pattern as its actions multiply?

Raised by Nathan on 2026-11-29, while Epic 4's status model added a new
kind of entry. The log grows with every kind of write, and nothing here
asks whether it should be built to.

**What it holds today** (from [Epic 4 Story 1's plan](epic-4-stories/story-1-status-model.md), Phase 4,
and [`epic-8-decisions.md`](epic-8-decisions.md), decision 2):
- one `status_change` event type serves both a move between workphases
  and an item's creation ("Created");
- a workphase move keeps `fromWorkphaseId` and `toWorkphaseId` in a JSON
  `metadata` blob, as soft references;
- each write's wording is its own string, and the compatibility corpus
  pins some of them (ATT-9.11).

**What Epic 4 adds:** [`../wiki/item-status/`](../wiki/item-status/README.md)
§7.1 gives a change of status its own entry, beside the workphase entry.
Story 1 builds it, with a type for each meaning: a creation, a workphase
move and a status change. Entries written before the upgrade keep
`status_change` and aren't re-typed, so a redesign inherits one legacy
type that means either a creation or a workphase move.

**Open:**

- whether entries need a framework or pattern that scales with a growing
  number of kinds of action, such as typed events with a defined payload
  and one place that writes them, instead of each route writing its own;
- whether that is this epic's work or the events model's. Epic 8's
  decision 1 replaces `activity_log` with a unified events table, so one
  of the two owns it, and the other follows;
- how entries recorded before a redesign keep reading as they were
  recorded (item-status §7.1);
- how an entry's wording is chosen and kept, so a rename or a new action
  doesn't reword old entries.

---

## Deleting an item

### Q4. What does deleting an item do to the rows that hang off it?

Deferred here by Nathan on 2026-10-06, from A5d's closing Reconciler run.
No wiki page says what happens to an item's comments and activity, label
links, notifications, attachments and chat when the item is deleted,
whether alone or with its project
([`../wiki/item-attachment/`](../wiki/item-attachment/README.md) §13,
[`../wiki/project-tree/`](../wiki/project-tree/README.md) §9).

**Today:** the database deletes them with the item (`ON DELETE CASCADE`,
migration 0009; root `AGENTS.md`), and `projects.test.ts`'s cascade test
pins it for a project's delete. The label itself survives, since labels
are global. No test case states it, since no page does.

**Nathan's direction:** an item should more often be closed than hard
deleted. When one is deleted from the database, anything that would be
left orphaned should probably go with it. Revisit when the Sheet gives
the front end access to comments, attachments and the rest, which is when
a user can see what a delete takes.

**Open:**

- whether a delete takes every dependent row, or some outlive it, such as
  activity a user may want to keep;
- how closing an item relates to the Done status, and when a user would still delete it. [Quick Items ground rules](epic-4-stories/epic-4-roadmap.md#settled-ground-rules)
