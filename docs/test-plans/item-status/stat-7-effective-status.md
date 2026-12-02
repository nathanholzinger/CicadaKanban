# STAT-7 — Effective status

**Next ID:** STAT-7.7

**The setup,** for the cases that name it: project `P1` using a workflow with workphases `Todo` and `Doing`. In `P1`, `P` is a Free Active item in `Todo`, `C` is attached to `P` with own status `backlog`, and `G` is attached to `C` with own status `backlog`.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-7.1 | A Free item's effective status is its own, whatever its parent's status | P0 | Automated |
| STAT-7.2 | An Attached item's effective status is the later of its own and its parent's effective status | P0 | Automated |
| STAT-7.3 | The chain reaches up through Attached ancestors to the first Free one | P1 | Automated |
| STAT-7.4 | A write to a parent writes nothing to its Attached descendants | P0 | Automated |
| STAT-7.5 | An item's effective status is worked out from its ancestors when the answer leaves them out | P1 | Automated |
| STAT-7.6 | A write that carries `effectiveStatus` ignores it | P2 | Automated |

---

## STAT-7.1 — A Free item's effective status is its own, whatever its parent's status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §5

*Given* the setup, and `D`, a detached child of `P`, with own status `active`, *when* `P` is set to `done`, and then to `backlog`, *then* `D`'s `status` and `effectiveStatus` are both `active` after each. A top-level item's two are equal too.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`

## STAT-7.2 — An Attached item's effective status is the later of its own and its parent's effective status

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §5

*Given* the setup, *when* `C` is read, *then* its `status` is `backlog` and its `effectiveStatus` is `active`. *When* `P` is set to `done`, *then* `C`'s `effectiveStatus` is `done` and its `status` is still `backlog`. *When* `P` is set to `backlog`, *then* both of `C`'s are `backlog`. *When* `P` is set to `active` and `C`'s own status is set to `done`, *then* `C`'s `status` and `effectiveStatus` are both `done`. Each read follows the write that preceded it, with no reload between.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`

## STAT-7.3 — The chain reaches up through Attached ancestors to the first Free one

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §5

*Given* the setup, with `P` set to `done`, *when* `G` is read, *then* `C`'s and `G`'s `effectiveStatus` are both `done`, and their own statuses are still `backlog`. *Given* `D`, a detached child of `P`, with own status `backlog` and an attached child `E` of own status `backlog`, *when* `E` is read, *then* its `effectiveStatus` is `backlog`: `D` is Free, so `P`'s status doesn't reach it.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`

## STAT-7.4 — A write to a parent writes nothing to its Attached descendants

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-status §5, wiki item-status §6

*Given* the setup, with the rows of `C` and `G` noted, *when* `P` is set to `done`, then to `backlog`, then to `active`, *then* after each write `C`'s and `G`'s rows are exactly as noted: `status`, `workphaseId`, `position`, `completedAt` and modification timestamp. No activity entry is recorded on either.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`

## STAT-7.5 — An item's effective status is worked out from its ancestors when the answer leaves them out

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-status §5, wiki item-status §3.3

*Given* the setup, with `P` set to `done`, *when* `C` is read alone with `GET /api/items/:id`, and `G` is read alone, *then* `C`'s and `G`'s `effectiveStatus` are `done`. The answer to each doesn't hold `P`, and no read of `P` is needed first.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`

## STAT-7.6 — A write that carries `effectiveStatus` ignores it

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §5, wiki api-standards §2.2

*Given* the setup, *when* a create, an edit of `C` and a move of `C` each carry `effectiveStatus: "done"`, and then `7` and `null`, *then* each is accepted as the same write without the field would be, and `C`'s `status` and `effectiveStatus` are as that write leaves them, not `done`.

**Automation test:** `server/tests/routes/items.status.test.ts`, `tests/api/itemStatusEffective.spec.ts`
