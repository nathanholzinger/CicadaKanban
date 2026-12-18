# TREE-5 — Creating a project

**Next ID:** TREE-5.8

| ID | Case | Priority | Status |
|---|---|---|---|
| TREE-5.1 | A create makes a top-level project or a child, after its siblings' true last | P1 | Automated |
| TREE-5.2 | Both Add subproject controls allow a child that reaches exactly the cap | P1 | Automated |
| TREE-5.3 | Both Add subproject controls stay drawn but disabled at or past the cap | P1 | Automated |
| TREE-5.4 | Add subproject remains offered until the project cap is read | P2 | Automated |
| TREE-5.5 | New project remains offered regardless of existing projects' depths | P2 | Automated |
| TREE-5.6 | A create can place the new project by an anchor and a side, or a side alone | P1 | Automated |
| TREE-5.7 | A create's anchor or side that can't be used is refused, and nothing is created | P1 | Automated |

---

## TREE-5.1 — A create makes a top-level project or a child, after its siblings' true last

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §5, wiki positioning §3, wiki positioning §4

*Given* top-level projects `A` (`1.0`) and `P` (`2.0`), where `P` has no children, *when* a project is created naming no parent, *then* it's top-level, at `3`. *When* a project is created naming `P` as its parent, *then* it's `P`'s child, at `1`, and a second one created under `P` is at `2`. *And given* `A`'s children sit at `1.0` and `4.2`, *when* a project is created under `A`, *then* it's at `5`, whatever the top-level projects' positions. A create with no name is [TREE-8.1](tree-8-a-projects-name.md)'s, and which workflow the new project uses is [BCU-1.5](../boards-columns-unsorted/bcu-1-boards-and-what-they-show.md)'s.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-5.2 — Both Add subproject controls allow a child that reaches exactly the cap

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §5, wiki project-tree §3, wiki hierarchy-placement §6

*Given* the project cap `PCAP` has been read and parent `P` is at absolute depth `PCAP - 1`, with top-level projects at depth 1, *when* the user reaches Add subproject on `P`'s sidebar row or on its Overview tab, *then* each control is enabled and opens the child-create dialog for `P`. Submitting a valid name creates a child of `P` at exactly `PCAP`; neither control blocks this legal boundary. The sidebar's hover actions still offer the enabled control. Both surfaces use the server's project cap, rather than an independent limit or the item cap.

**Automation test:** `tests/ui/project-tree-create-cap.spec.ts`

## TREE-5.3 — Both Add subproject controls stay drawn but disabled at or past the cap

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §5, wiki hierarchy-placement §6

*Given* the project cap `PCAP` has been read and parent `P` is at absolute depth `PCAP`, *when* the user hovers its sidebar row's actions or views its Overview tab, *then* Add subproject is present on both surfaces but disabled. Hovering each gives exactly `At the depth cap (N levels)`, with `N = PCAP`. Each control takes no keyboard focus and cannot open the create dialog or send a create request by pointer or keyboard activation. It is not replaced by a hidden control.

*Given* instead `P` is already at depth `PCAP + 1` in data the API did not create, *then* both controls behave the same way and name `PCAP` in the reason, not `P`'s depth. The existing project remains visible and readable. The disabled control's color, opacity and cursor are not assertions of this case.

**Automation test:** `tests/ui/project-tree-create-cap.spec.ts`

## TREE-5.4 — Add subproject remains offered until the project cap is read

**Priority:** P2 · **Status:** Automated · **Rule:** wiki project-tree §5, wiki project-tree §3, wiki hierarchy-placement §6

*Given* the sidebar and Overview tab can show parent `P`, but the client's request for the project cap is still unanswered, *when* either Add subproject control is reached, *then* it is enabled and can open the child-create dialog. No guessed limit disables it. *When* the cap response arrives with `PCAP` equal to `P`'s absolute depth, *then* both controls become disabled with `At the depth cap (N levels)`, `N = PCAP`, as in [TREE-5.3](tree-5-creating-a-project.md). A parent at depth `PCAP - 1` instead keeps both controls enabled. An attempted over-cap create while the cap is unread remains subject to the API's refusal; unread client state does not relax that rule.

**Automation test:** `tests/ui/project-tree-create-cap.spec.ts`

## TREE-5.5 — New project remains offered regardless of existing projects' depths

**Priority:** P2 · **Status:** Automated · **Rule:** wiki project-tree §5

*Given* the sidebar includes projects at or past the project cap, *when* the user reaches New project at the sidebar's top, *then* the control is enabled and opens a top-level create, not a child create under the selected project. Submitting a valid name creates a project with `parentId = null`, at absolute depth 1. This remains offered whether the project cap has been read or is still unanswered; disabled Add subproject controls do not disable New project.

**Automation test:** `tests/ui/project-tree-create-cap.spec.ts`, `tests/ui/project-sidebar.spec.ts`

## TREE-5.6 — A create can place the new project by an anchor and a side, or a side alone

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §5, wiki positioning §2, wiki positioning §3

*Given* top-level projects `A` (`1.0`) and `B` (`2.0`), where `A` has children `A1` (`1.0`) and `A2` (`2.0`) and `B` has none, each of these from that starting state:

- *when* a top-level project is created with `{anchorId: A, side: after}`, *then* it's at `1.5`;
- *when* one is created with `{anchorId: A, side: before}`, *then* it's at `0.5`;
- *when* one is created with `side: 'before'` alone, or with `{anchorId: null, side: 'before'}`, *then* it's at `0.5`;
- *when* one is created with `side: 'after'` alone, *then* it's at `3`;
- *when* one is created with `side: null` alone, *then* it's at `3`, as for a create that names neither ([TREE-5.1](tree-5-creating-a-project.md));
- *when* a project is created under `A` with `{anchorId: A1, side: after}`, *then* it's `A`'s child at `1.5`;
- *when* a project is created under `B` with `side: 'before'` alone, *then* it's `B`'s only child, at `1`.

In each, no other project's position changes.

**Automation test:** `server/tests/routes/projects.placement.test.ts`

## TREE-5.7 — A create's anchor or side that can't be used is refused, and nothing is created

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §5, wiki project-tree §6, wiki positioning §2, wiki row-references §1, wiki api-standards §1

*Given* top-level projects `A` and `P`, where `P` has children `P1` and `P2`, and top-level project `N`, with no position, made by a direct database edit, *when* a project is created:

- under `P`, naming as its anchor an id that's no project, or `""`;
- under `P`, naming `A`, which isn't among `P`'s children;
- at the top level, naming `P1`;
- at the top level, naming `N`;

*then* each is refused with a 400 whose `error` names `anchorId`, whichever side it names. *When* a project is created under `P` naming `anchorId: P1` with no side, *then* it's refused with a 400. *When* one is created naming `side: 'middle'`, alone or with `anchorId: P1`, *then* it's refused with a 400 whose `error` names `side`. In each, no project is created, and no project's position changes.

**Automation test:** `server/tests/routes/projects.placement.test.ts`
