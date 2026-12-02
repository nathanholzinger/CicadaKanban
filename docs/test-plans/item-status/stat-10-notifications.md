# STAT-10 — Notifications

**Next ID:** STAT-10.4

**The setup,** for the cases that name it: project `P1` using workflow `WF`, with workphases `Todo`, `Doing` and `Review`, in that order, where `Review` is set to raise notifications and `Todo` and `Doing` are not.

| ID | Case | Priority | Status |
|---|---|---|---|
| STAT-10.1 | A write that files an item in a notifying workphase raises one notification | P1 | Planned |
| STAT-10.2 | The notification names the item's title as the write leaves it | P2 | Automated |
| STAT-10.3 | A change of status raises no notification | P1 | Planned |

---

## STAT-10.1 — A write that files an item in a notifying workphase raises one notification

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §7.2

*Given* the setup, and Free Active item `X` in `Doing`, *when* a write moves `X` to `Review`, *then* one notification is raised. *Given* Free Active item `U` with no workphase, *when* a write files it in `Review`, *then* one notification is raised too. *When* a write moves `X` from `Review` to `Doing`, or to `Todo`, *then* none is raised.

**Automation test:** —

## STAT-10.2 — The notification names the item's title as the write leaves it

**Priority:** P2 · **Status:** Automated · **Rule:** wiki item-status §7.2

*Given* the setup, and Free Active item `X` titled `Old` in `Doing`, *when* one edit renames `X` to `New` and moves it to `Review`, *then* the notification raised reads with `New`, and not `Old`.

**Automation test:** `server/tests/routes/items.status.test.ts`

## STAT-10.3 — A change of status raises no notification

**Priority:** P1 · **Status:** Planned · **Rule:** wiki item-status §7.2

*Given* the setup, and Free Active item `X` in `Review`, *when* a write makes `X` Done, *then* no notification is raised. *When* a write makes a Free Backlog item Done, or Active in `Doing`, *then* none is raised.

**Automation test:** —
