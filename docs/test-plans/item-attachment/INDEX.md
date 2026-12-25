# Test Plan — Item Attachment & Hierarchy Placement

**Wiki page:** item-attachment

**Suite IDs:** `ATT-1` … `ATT-14`. A case is written by its full ID, `<suite>.<n>` (e.g. `ATT-4.5`), in its own suite file as everywhere else.

The page is gesture-agnostic, so each case holds whichever write makes the change, a board gesture or a direct API call. A case names a write only where the rule does.

| Suite | What it covers |
|---|---|
| [ATT-1 — Free / Attached state model, and what a Card and a Stub show](att-1-free-attached-state.md) | The two states, what each governs, the stored-row invariant, what a Card and a Stub show, and a status write shown on a Card's Stubs |
| [ATT-2 — Reparenting is one-way](att-2-reparenting-is-one-way.md) | Which row a hierarchy change writes, and whose point of view decides legality |
| [ATT-3 — Reparent placement and atomic commit](att-3-reparent-placement-atomicity.md) | Re-resolving an Attached item's position, reparenting a Free item, the sequencing, and one commit |
| [ATT-4 — What makes a target a legal parent, and the depth cap](att-4-legal-parent-depth-cap.md) | The four legality rules, the cap's formula, every write enforcing them, and the UI agreeing with the API |
| [ATT-5 — Cross-project and cross-workflow reparenting](att-5-cross-project-reparenting.md) | The project cascade, a child's project on a create, reparenting to another workflow, and a subtree arriving in or leaving a project that uses no workflow, tracked by its saved choice |
| [ATT-6 — Attaching to a done parent](att-6-attaching-to-done-parent.md) | Attaching under a Done parent, and reading as Done by derivation |
| [ATT-7 — Detaching preserves the parent, and severing it](att-7-detach-preserves-parent.md) | What a detach keeps and changes, re-attaching, and reparenting to root |
| [ATT-8 — Hierarchy changes are logged](att-8-hierarchy-changes-logged.md) | The activity entry a parent or attachment change records |
| [ATT-9 — The workphase a write leaves an item in](att-9-workphase-a-write-leaves.md) | An Attached item's workphase, where an item leaving attachment lands, a Free item's workphase staying in its project's workflow, and a detached item filed by its saved Tracking choice |
| [ATT-10 — Creating an item](att-10-creating-an-item.md) | What a create names, the attachment default, an optional workphase, the Sheet's add-child control at the cap boundary and after a reparent changes its depth, and the two forms' Quick option, where it changes the choice and where it doesn't |
| [ATT-11 — Deleting an item deletes its subtree](att-11-deleting-an-item.md) | What a delete removes, attached and detached, and what the board stops showing |
| [ATT-12 — API requests and item-owned resources](att-12-api-requests-and-owners.md) | Shared body and field checks across API writes, refusal order, and the targets, owners and label links of an item's attachments and labels |
| [ATT-13 — A Stub's checkbox](att-13-a-stubs-checkbox.md) | What a Stub's box shows, what checking and unchecking set, a box that can't be changed, the box as a control, and the shared Manual look of both boxes, a Stub's and a Card's |
| [ATT-14 — A Card's checkbox](att-14-a-cards-checkbox.md) | Which Cards carry a box, by the saved choice, what checking and unchecking set and where the Card goes, the Card's Stubs, and the box as a control |
