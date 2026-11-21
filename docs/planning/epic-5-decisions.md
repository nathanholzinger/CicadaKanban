# Epic 5+ Deferred Decisions — Tags & Type System

Technical decisions and discussion captured so `mvp-roadmap.md` can stay
high-level. This is the reference doc for when Epic 5 (Tags & Type System) is
actually built — or when pieces slip into the **post-Epic-7 rework window**
(the pass for reworking things the alpha can technically do but not as
intuitively/elegantly as we'd like).

Decisions recorded 2026-07-17 while auditing Epic 3. Nothing here is built yet.

---

## Context: labels today vs. where they're going

Labels were a quick, flat implementation (`labels` + `item_labels` join). The
roadmap's Epic 5 line — *"Replace existing labels with the bucket system"* —
means labels get rebuilt around **And/Or buckets**, likely close to greenfield.
So don't over-invest migrating today's flat labels; capture the intent here and
rebuild in Epic 5.

The "label" vs "tag" name is itself TBD in Epic 5. This doc uses **label**
throughout; the term may be refactored to **tag**.

**Done now (not deferred — see the separate decouple work):** labels are being
decoupled from workflows so they become a single global set. The decisions
below assume that global baseline.

---

## Decisions

### 1. Labels/tags are GLOBAL — not owned by a workflow or a project
A single global set, reusable across every project and workflow. Rationale:
- Investment in a good taxonomy should be reusable everywhere.
- **The Inbox (Epic 6) requires it.** Inbox filters collate items across
  projects/workflows; a tag siloed per-workflow can't power a cross-cutting
  "show everything tagged X" filter. Global tags are a prerequisite for a
  feature already on the roadmap.
- **Single-user reframe:** there's one owner, so "scope" is never access
  control — it's purely an ergonomics/visibility concern (keeping the picker
  from becoming a junk drawer). This keeps any future scoping far lighter than
  the enterprise (Linear/Jira) equivalent.

### 2. Buckets — not individual labels — are the unit of any future scoping
Epic 5 introduces And Buckets (non-exclusive, e.g. "Teams") and Or Buckets
(mutually exclusive, e.g. "Work Item Type"). Scope, when it exists, attaches to
a **bucket**, not to individual labels — nobody wants "project X can see the
`Backend` tag but not `Frontend`"; they want "the *Team* bucket is relevant
here." Designing label-level scoping now would be rebuilt once buckets land.
Note: the item **type** system may itself become an Or-bucket in Epic 5, so
buckets are the convergence point for type + tags both.

### 3. Scoping is deferred; the lean is SOFT, not hard
MVP has **no scoping** — every label is available everywhere. When scoping is
eventually considered, lean **soft** (surface/order the relevant buckets first,
by default) rather than **hard** (only these are permitted here):
- Soft is cheaper, reversible, and never blocks you from slapping one tag on
  one item.
- Signal that tells you which you actually need: when crowding finally hurts,
  notice **whether it hurts because the wrong tags are *offered* (→ soft
  ordering fixes it) or because the wrong tags keep getting *applied* (→ only
  then consider a hard gate)**. Expectation for a single-user tool: it's always
  the former. Signal soft wherever the topic comes up.

### 4. If/when scoped: attach scope to the PROJECT SUBTREE, not the workflow
Post-MVP, and only if crowding warrants it. Prefer project over workflow:
- Workflows are already **shared across projects via inheritance**, so a
  "workflow-scoped" bucket is implicitly multi-project in a confusing, indirect
  way.
- Projects are how the user navigates and where "this is a different area of my
  work" actually lives. A project *subtree* gives inheritance for free (attach
  to a top-level project, children inherit).
- The Inbox crosses workflows, so scope must live above them anyway.

### 5. Inline label creation → replaced by "associate an existing label"
On an item, the flow becomes: **choose from already-created global labels**. If
a story needs something that doesn't exist, direct the user to **Global Label
Management** (not inline create) — that's where there's enough context to decide
whether a genuinely new standalone label/bucket is warranted or the label
belongs in an existing bucket. Any "create new" affordance on the item is just a
link into Global Label Management.
- **Caveat / escape hatch:** the story-specific **custom label** feature stays
  inline (see Decision 6) — it's the one place an item can mint its own pill.

### 6. Two relationship types: MANAGED (reference) vs CUSTOM (value)
This distinction is what lets us avoid the rework-vs-history tension in
Decision 7.
- **Managed label = reference.** Item → FK to a global label. Rename/recolor
  **propagate for free**; merge repoints references (items follow). This is the
  canonical, Inbox-filterable path.
- **Custom label = value.** A free-text pill stored *on the item*, never in the
  global pool. Per-item, can't be orphaned (never a reference), untouched by
  global rework. This is the escape hatch from Decision 5's caveat.
- **Deliberate asymmetry:** custom pills are **outside Inbox filtering** (they
  aren't canonical). That's a feature, not a gap — it's the gentle pressure that
  keeps steering users toward canonical, managed tags.

### 7. Label deletion strategy = DEMOTION (never silent drop)
Rename and merge already propagate cleanly under references (Decision 6). The
only hard operation is **deleting** a managed label that items still reference.
Resolution: **demote, don't drop.** Convert the dangling references into custom
value-pills carrying the last-known text + color.
- The item keeps its pill → the "why did reworking labels make my stories drop
  their tags?" trust-break **never happens**.
- The global set stays clean → the label is truly gone from management.
- No dangling FK to reason about.
- Semantically correct: a demoted pill leaves the managed/filterable space (a
  deleted concept *shouldn't* be Inbox-filterable) but survives as a
  human-readable annotation.
- **Principle if ever forced to a single model:** bias hard against silent
  loss. Stale-but-present (visible, non-destructive, self-correcting by
  re-tagging) is far more forgivable than annotations silently vanishing.

### 8. Global Label Management surface (Epic 5, or post-Epic-7 rework window)
A management view to **create, rename, recolor, merge, and delete** labels and
buckets. Required or global labels rot — nothing else cleans them up once
they outlive their origin project/workflow. **Merge is the load-bearing
operation:** the instant labels are global you'll get two `Blocked`s and want to
fuse them. This is also where the "blocked means different things in different
areas" case is resolved — the manager is where you creatively set up separate
labels/buckets when a term isn't used universally.

### 9. Standalone label vs single-item bucket — Epic 5 implementation detail
The user-facing promise ("I can make one standalone label") is honored either
way. Whether that's a real standalone label or a bucket-of-one under the hood is
an Epic 5 structural decision — don't pre-commit.

---

## Schema implications to remember for Epic 5

- The item needs a slot to hold **custom/value pills** that is *not* a FK to
  `labels`. The same slot serves both the inline custom-label create (Decision
  6) and the demotion target (Decision 7).
- Roadmap says Epic 5 replaces labels with the bucket system → treat as a
  greenfield rebuild; don't spend effort gracefully migrating today's flat
  `labels` rows.
- Once labels are global, the existing memory note *"delete itemLabels by
  labelId when cascading project deletion"* becomes **obsolete** — project
  deletion will no longer delete labels at all (they survive), so that
  cross-project cleanup block goes away. Update/remove that memory when the
  decouple lands.

---

## Position resolution: unify onto `positionResolver`, deferred by schema readiness (not a permanent split)

Captured 2026-09-06, reconstructing an earlier discussion whose original
session transcript is gone. Recorded here as best current recollection,
reconciled against what's actually on disk — flagged below where the two
didn't agree.

**Best current understanding of the decision:** `server/src/lib/positionResolver.ts`
is meant to become the one ordering system for every re-arrangable table —
`items`, `projects`, `workphases`, `columns`, `boards`, and eventually
labels/tags — not a system permanently split between "hierarchical" tables
(items/projects, which have it) and "flat" tables (workphases/columns/boards,
which use the older `nextPosition()` append-only helper instead). The
resolver being "overkill" for a table like `workphases` (which will rarely
have enough rows to hit the tight-gap or magnitude-threshold reindex paths)
isn't a reason to fork the implementation — it's already built and paid for;
running it against a table that never exercises its reindex paths costs
nothing extra. Maintaining two ordering systems long-term is the more
expensive outcome.

**Conflicting record found:** `docs/archive/code-quality-audit-epic-3-2.md:96-115`,
written when projects were unified onto `positionResolver`, states the
opposite conclusion — that "columns/workphases are a deliberately separate,
smaller-scope follow-up (bulk resequence stays appropriate there — see the
session's 'two standards' discussion for why)." That "two standards"
reasoning was never written into a decisions doc, only referenced as living
in that session's transcript — which is no longer recoverable. So there are
two genuine possibilities: (a) unification was always the plan and this note
just documents an intentionally deferred step, or (b) a real "these are
different enough to deserve different systems" argument was made and lost.
Not resolving that tension here — flagging it so it isn't silently
overwritten by whichever memory happens to be freshest when this is picked
back up.

**Why deferred, either way:** joining `positionResolver`'s `PositionedTable`
contract (`id`, `position: real`, `createdAt`, `updatedAt`) requires schema
changes some of these tables don't have yet. Verified against
`server/src/db/schema.ts` on 2026-09-06:

- **`boards`** — already fully compatible: `position` is `real`, and it has
  both `createdAt` and `updatedAt`. No migration needed.
- **`columns`** — `position` is already `real`, but there's **no `updatedAt`
  column** (only `createdAt`). Needs a migration to add it.
- **`workphases`** — same gap as `columns`: `position` is already `real`,
  but **no `updatedAt` column**. Needs a migration to add it.
- **`labels`** (the likely future home of "tags," per this doc's opening
  section) — has **no `position` column at all** today, and no `updatedAt`
  either (only `createdAt`). Ordering doesn't exist yet for labels in any
  form.

Until those migrations land, `boards.ts`/`columns.ts`/`workphases.ts` stay on
`nextPosition()` (`server/src/lib/positionResolver.ts` — the older,
non-reindexing `max(existing) + 1.0` append helper) — no anchor-based
drag-to-reorder and no magnitude-threshold self-heal for those three tables
today, unlike `items`/`projects`.

**Where tags fit:** tags/labels will need position handling of their own once
Epic 5's bucket rebuild lands (this doc's Decision 9 area). Whether that
ordering joins the same `positionResolver` unification pass, or gets decided
independently as part of the bucket system's own design, is an open question
— don't pre-commit either way before Epic 5's actual schema is drafted.

**When this is picked up:** `boards` needs no schema work and could unify
first as a low-risk proof; `columns`/`workphases` need one small migration
each (`updatedAt`); `labels`/tags needs a `position` column added as part of
whatever Epic 5 does with the table regardless of this decision.

---

## Deferred from the Quick Items epic: the start datetime

Nathan deferred this here on 2026-11-12, while planning Epic 4
(`epic-4-stories/epic-4-roadmap.md`, Q20). It was `epic-4-decisions.md`
§10.

**The feature:** an item can have a start datetime. When it's set and
the current time passes it, the item moves from Backlog to Active by
itself.

**Why here:** the start datetime is likely to show as a pill on the
Card, which is tag work. Its date buckets in a column are the column
merging-expanding rework's (`epic-8-decisions.md`, "Deferred (not
events-specific): column merging-expanding rework"). When the move
happens, on a timer or worked out at read, is a design of its own.

**What Epic 4 gives it:** three statuses on every item, Backlog, Active
and Done (working names), with the workflow subdividing Active. A move
from Backlog to Active is an ordinary status write, and a full item made
Active with no workphase named takes its workflow's first workphase.
So the start datetime needs no status rules of its own, only what
triggers the write.

**Open for this epic:**
- whether it moves the item at the time, by a server timer, or the item
  reads as Active once the time has passed, with nothing written;
- what an item whose start passes while it's Done does (nothing,
  presumably);
- whether an attached item can have one, given it reads as at least its
  parent's status.

## Deferred from the API contract migration: a label assignment's `labelId`

Nathan deferred this here on 2026-11-20, from the migration's
post-migration triage. It's OQ22 in
[`api-contract-migration/open-questions.md`](api-contract-migration/open-questions.md).

**The behavior:** `POST /labels/item/:itemId` checks that `labelId` is
present, by truthiness, and looks the label up without checking that
it's a string, where wiki row-references §1 asks for a 400 for a
reference that isn't one:
- a number names no row, so it's a 404, "Label not found";
- an array holding a label's id is flattened by the lookup and assigns
  that label (201);
- an object reaches the database binding and ends at the global 500.

`apiLabels.test.ts`'s assignment cases pin all three. The UI sends a
string.

**Why here:** labels are provisional (root `AGENTS.md`), and this epic
replaces them with tags. The tag assignment's write follows wiki
row-references §1 from the start: present, a string, names a row.

## Test-plan cases routed here by ID

Nathan routed this here on 2026-11-06, from Epic 3.5's Story 10
(`epic-3-5-stories/story-10-dnd-automation-catch-up.md`, D10). That
story closes only once every case in the catalog is `Automated` or
`Manual`, or held by a later plan that names it.

- **ATT-1.10: a Card shows its tags** (P2, `Planned`). Wiki
  item-attachment §12 marks the passage `**Planned:**`: a Card also shows
  its item's tags. A Card draws no tags today, and this epic replaces
  labels with tags, so the passage is built here.
  - The case stays `Planned` until then.
  - Once the passage is built, the PO takes the marker off and the case
    goes `Open`.
  - The story that builds it automates the case.