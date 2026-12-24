# Epic 4 Story 7 — The Migration's Cleanup

**Type:** story · **Written:** 2026-11-29 by the Product Owner, as a stub · **Status:** done 2026-12-23, without a story workflow (Nathan); archived with Story 5.1's plan · **Sequenced:** any time after Story 2 ([`epic-4-roadmap.md`](../planning/epic-4-stories/epic-4-roadmap.md), Sequencing)

## Goal

Delete the old model's leftovers: the terminal workphases, so no board shows a double Done, the terminal flag's database columns, and the workphase copies still held by attached items. The roadmap's Story 7 entry holds the scope and what its plan had to check.

## How it was done

Nathan ruled that it needed no story workflow (2026-12-23).

- **The data, by hand (Nathan):**
  - he emptied the two "Done" workphases, Cicada Kanban's, which held the flag, and Test Project's, which didn't, then deleted the column over each and the workphases. Cicada Kanban's 17 Done items, which still held the old one, lost it with the workphase's delete;
  - one SQL update cleared the workphase that 43 attached items still held.
  - **Checked after, read-only:** no workphase or template phase holds the flag, and no item holds a workphase outside Free, Active and Workflow.
- **The schema (the Architect):**
  - migration 0016 (`server/drizzle/0016_drop_terminal_flag.sql`) drops `is_terminal` from `workphases` and `workflow_template_phases`;
  - `workphaseOrder.ts::publicWorkphase`, whose only job was to keep the flag out of answers, goes, so no API answer changes;
  - it's applied to `server/data/kanban.db`, with a copy from before it at `server/data/kanban-before-0016.db`;
  - `npm run check` passes. No E2E run has covered it yet.

## Wiki rulings carried here

No new rule is expected, since Story 1's passages already state the end state. At close the PO checks two things:

- **wiki item-status §2.1's** sentence that a workphase an item holds outside Free and Active means nothing and no read uses it. Once every stale reference is cleared, that sentence can come out, and an item that isn't Free and Active holds no workphase.
  - **Ruled** (Nathan, 2026-12-23): the sentence stays. The Architect's lean, which it follows: a direct database edit can still leave a workphase on such an item.
- **wiki boards-columns-unsorted §8's** rule that a deleted workphase shrinks or deletes the columns covering it. It's what happens to a column that covered only a deleted old Done workphase, so the story's plan can lean on it.
  - **Not needed:** Nathan deleted the old Done's column himself, before its workphase.
- **STAT-1.4** (a workphase write that carries a Done setting ignores it). **Ruled** (Nathan, 2026-12-23): it stays as it is. The Architect's lean, which it follows: the case still holds once the flag's columns are gone.

## Open questions

- **For Nathan (roadmap, Story 7's plan):** what his own data holds. Any workflow with two terminal workphases, or a "Done" workphase someone has since used as an ordinary column, is checked before the delete.
  - **Answered** (checked read-only, 2026-12-23): one workphase held the flag, Cicada Kanban's "Done", the last of four, with no Active item in it. No workflow held two. Nathan deleted it by hand (How it was done).

## Amendments

- **2026-11-29:** stub written (Nathan: write Story 1's slice only, and place the rest in stubbed stories).
- **2026-12-23:** done without a story workflow (Nathan). How it was done, and the rulings on §2.1 and STAT-1.4, are recorded above (the Architect).
