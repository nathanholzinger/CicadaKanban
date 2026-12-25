# Epic 7+ Deferred Decisions — The Sheet, Activity Log and Item Deletion

## Open questions for the Sheet

### Q1. Should the Sheet offer a Move to Project dropdown?

The existing Sheet parent picker lists items in the current project. A separate dropdown could let a user move an item to another project, including one on a different workflow. The Work Item Detail & Chat UI epic can build the dropdown or defer it until later.

If the dropdown is taken up, use the rules from [Cross-Project Item Moves](tech-debt-stories/hardening/cross-project-item-moves.md). That story owns the API and the subtree cascades. ATT-5.11's second half, moves into or out of a project with no effective workflow, was ruled in Quick Items Story 1 (wiki item-attachment §9). Resolve the cases the dropdown needs before offering those destinations. Today the API accepts a reparent between distinct effective workflows only when the entire moved subtree ends Attached. See [wiki item-attachment §9](../wiki/item-attachment/README.md#9-cross-project-reparenting).

### Q2. What destination would the dropdown offer?

If included, decide whether the user picks a parent in another project, the project itself as a destination for a top-level item, or either. Reparenting already derives the project from the new parent. Moving directly to a project root and any workphase choices depend on the hardening story's rulings.

### Q6. Does the Sheet list an item's children in one order, or in groups?

Deferred here by Nathan on 2026-12-14, from the Quick Items epic's Q23 ([its roadmap](epic-4-stories/epic-4-roadmap.md), Group 6). That epic keeps one stored position per item: an Attached child's place among its parent's Attached children, or a Free item's place in its workflow's order ([wiki item-positioning §2, §3](../wiki/item-positioning/README.md#2-an-items-comparison-scope-and-the-workphase-only-move)).

**Today** the Sheet's children list shows every child, Attached and Free, in the order the database returns them: `GET /items/:id` reads them with no sort. Nothing reorders the list.

**Open:** whether groups are enough, or the children need one list.
- **Groups** need no new position. For example, the Attached children in their own order, then the Free ones in the board's order, so the Sheet and the board never disagree, then the Done ones by completion.
- **One list ordered by hand** needs a second stored position, a place among all of a parent's children. Two Free siblings could then read A, B in the Sheet and B, A on the board. Adding it is additive: a nullable column, a field in the item's response, and an optional field on a write saying which order its anchor is in, since a Free sibling is in both. Its design questions:
  - which writes keep or set it: create, reorder, reparent, attach, detach, a status change and a change of tracking mode;
  - how a reindex disclosure says which order it renumbered ([wiki positioning §7](../wiki/positioning/README.md#7-a-write-that-reindexes-discloses-it));
  - how existing items get one. The Quick Items epic's proposal: Attached children keep their order, and Free children are appended by creation time;
  - whether a top-level item gets one, among its project's top-level items.

The wiki holds this as item-positioning's first Open question.

### Q7. How does a Sheet section save a field and show a refusal?

Deferred here by Nathan on 2026-12-22, from [Quick Items Story 5's close](../archive/story-5-close.md) (its code quality audit's #25, lines as of `88112590`). The Sheet is a working placeholder, so the handling is left as built until this epic designs the Sheet.

**Today** each section writes its own:
- `client/src/components/item-detail/TrackingSection.tsx:21-35, 52` and `ParentSection.tsx:28-59` (two handlers), with `:88`, each hold a saving flag and an error, call `updateItem`, take the error's message or a fallback, and draw the same red paragraph. `TrackingSection`'s comment names `ParentSection` as its model;
- `AgentSection.tsx:23-37` only logs a refusal, and `ChildrenSection.tsx:40-48` has no saving guard.

**Each section disables only its own control,** so two sections can have a write out at once, and their answers can land in reverse. That's [`mvp-deferrals.md`](mvp-deferrals.md)'s out-of-order write reconciliation, Built and frozen.

**For the design:**
- one `item-detail/useItemFieldWrite(itemId, onSelfUpdated)` the sections share;
- whether `AgentSection` and `ChildrenSection` show a refusal and guard a second save, as the others do. That's a behavior question;
- one saving flag across the sections, which would also close the Sheet's half of the reversed answers.

**From Epic 4's epic-wide audit** (Nathan, 2026-12-24, [its close's list](epic-4-stories/epic-4-audit.md); by [the audit](../audits/code-quality-audit-epic-4.md)'s numbers, with lines as of `b49e60d1`). Three more for the design, each left as built:
- **The Sheet's depth read keeps only "the latest read wins"** (#23). `ItemDetailPanel.tsx:241-249` (`refreshDepths`) doesn't re-read when an answer lands mid-read, as `useBoardLoad.ts:52-72` and `useProjectCollection.ts:72-94` do. So its `children` can overwrite a child's Attached toggle, or a new child, whose answer landed while the read was out. The Sheet then shows the old children until it's reopened, and the board isn't affected. **If a third reader needs it:** a `readCurrent(read, appliedCount, isCurrent)` in `lib/`.
- **The type pill that falls back to the raw id is written twice** (#30): `ItemDetailPanel.tsx:281-285` and `item-detail/ChildrenSection.tsx:88-95`, which differ only in `mini`. `TypePill.tsx:8-11` gives the reason the header's pill is separate, and doesn't name the children's. **Fix:** `TypePill` with `unresolved?: 'hide' | 'raw'` and `mini?`, or a pill of the Sheet's own, with the comment updated either way.
- **`ItemDetailPanel.tsx` (415 lines) holds the shell, two inline editors and the delete** (#39). The seams are clean: `EditableTitle`, `EditableDescription` and `DeleteFooter`, with the shared saving flag and Escape handler left in the parent.

### Q8. How does the add-child form show a Tracking choice the project already fixes?

Deferred here by Nathan on 2026-12-22, from [Quick Items Story 5.1's plan](../archive/story-5-1-quick-cards-on-the-board.md) (its D9, and its Open questions). The form is left as it is until this epic designs the Sheet.

**Once that story's D9 is built,** a create that names no Tracking choice is saved as Workflow when its project owns or inherits a workflow with a workphase, and as Quick otherwise. The add-child form (`client/src/components/item-detail/ChildrenSection.tsx`, through `InlineItemForm.tsx`'s `offerQuick`) always shows its Quick option, unchecked (wiki item-attachment §14). In a project whose workflow can't track the child, the child is saved as Quick either way, and naming Workflow there is refused, so the option changes nothing.

**For the design:**
- whether the form shows the option checked and disabled there, or hides it, as the column form has no Quick option where no column covers the first workphase;
- either needs the Sheet to know whether its item's project uses a workflow with a workphase. It doesn't today: the Tracking control lists both values and shows the server's refusal.

**A test that waits on it** (Nathan, at [Story 5.1's close](../archive/story-5-1-close.md), 2026-12-23, from [its coverage review](../archive/coverage-review-story-5-1.md)'s Test Quality Concerns): ATT-10.16's test in `tests/ui/quick-item-create.spec.ts` adds the child through the spec's `addChild`, which asserts the Quick option is drawn and off. The case leaves that open. A ruling here that checks or hides the option would fail the test falsely, so `addChild`'s assertion narrows when this is ruled.

### Action item: count the Sheet's attachments in client coverage again

Nathan exempted the attachments section on 2026-12-25, at Epic 4's close, while it's a placeholder. `client/src/components/item-detail/AttachmentsSection.tsx` (30% of its lines covered then) is on `client/vite.config.ts`'s `test.coverage.exclude`.

**When this epic builds out attachments:** take the section, or whatever replaces it, off that list, and give its logic Vitest tests. The rule for exempt files is open in [Unit Test Hardening](tech-debt-stories/hardening/unit-test-hardening.md).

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

**What it holds today** (from [Epic 4 Story 1's plan](../archive/story-1-status-model.md), Phase 4,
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
