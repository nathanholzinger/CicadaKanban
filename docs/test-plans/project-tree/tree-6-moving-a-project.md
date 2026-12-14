# TREE-6 — Moving a project

**Next ID:** TREE-6.17

What a move does to the workflow the project and its subtree use is [TREE-10.2](tree-10-which-workflow.md)'s, and what it does to their items is [BCU-1.6](../boards-columns-unsorted/bcu-1-boards-and-what-they-show.md)'s and [TC-7.20](../item-positioning/part-7-board-placement-intents.md)'s.

| ID | Case | Priority | Status |
|---|---|---|---|
| TREE-6.1 | A move places the project next to the sibling it names | P0 | Automated |
| TREE-6.2 | A move naming no neighbor places the project after its true last sibling, even under the same parent | P1 | Automated |
| TREE-6.3 | A neighbor the move can't use is refused, and nothing changes | P1 | Automated |
| TREE-6.4 | A moved project's subtree goes with it, keeping its parents and positions | P1 | Automated |
| TREE-6.5 | A move naming the project itself as its neighbor is refused | P2 | Automated |
| TREE-6.6 | A move can't name a position | P1 | Automated |
| TREE-6.7 | A neighbor given as an empty string names no project, and is refused | P2 | Automated |
| TREE-6.8 | An unused next neighbor must still name a project | P1 | Automated |
| TREE-6.9 | With no placement named, a move to a new parent appends, and one naming only its current parent keeps the project's place | P1 | Planned, replaces TREE-6.2 |
| TREE-6.10 | A move with a side alone places the project first or last among its siblings | P0 | Planned |
| TREE-6.11 | A move names a parent, a placement or both, and one that names neither is refused | P1 | Planned, replaces TREE-6.8 |
| TREE-6.12 | An anchor the move can't use is refused, and nothing changes | P1 | Planned, replaces TREE-6.3 |
| TREE-6.13 | A move naming the project itself as its anchor is refused | P2 | Planned, replaces TREE-6.5 |
| TREE-6.14 | An anchor given as an empty string names no project, and is refused | P2 | Planned, replaces TREE-6.7 |
| TREE-6.15 | A move can't name a position | P1 | Planned, replaces TREE-6.6 |
| TREE-6.16 | A move naming an anchor with no side, or a side that's neither `before` nor `after`, is refused | P1 | Planned |

---

## TREE-6.1 — A move places the project next to the sibling it names

**Priority:** P0 · **Status:** Automated · **Rule:** wiki project-tree §6, wiki positioning §2, wiki positioning §3

*Given* top-level projects `A` (`1.0`), `B` (`2.0`) and `C` (`3.0`), and `A`'s child `X`, each of these from that starting state:

- *when* `X` is moved to the top level, after `A`, *then* it's top-level, at `1.5`;
- *when* `X` is moved to the top level, before `C`, *then* it's top-level, at `2.5`.

*And given* top-level projects `A` (`1.0`), `X` (`1.5`) and `B` (`3.0`), *when* `X` is moved after `A`, its parent unchanged, *then* it's at `2`, between `A` and `B`: its own place isn't counted as `A`'s neighbor.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.2 — A move naming no neighbor places the project after its true last sibling, even under the same parent

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §6, wiki positioning §4

*Given* top-level projects `A` (`1.0`), `B` (`2.0`) and `C` (`3.0`), `A`'s child `X`, and `B`'s child `Q`, with no children, each of these from that starting state:

- *when* `X` is moved to the top level with no neighbor named, *then* it's at `4`;
- *when* `X` is moved under `Q` with no neighbor named, *then* it's `Q`'s only child, at `1`.

*And given* top-level projects `A` (`1.0`), `X` (`1.5`), `B` (`2.0`) and `C` (`3.0`), *when* `X` is moved with no neighbor named, its parent unchanged, *then* it's at `4`, after `C`: a move always places the project.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.3 — A neighbor the move can't use is refused, and nothing changes

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §6, wiki positioning §2

*Given* top-level projects `A`, `X` and `P`, where `P` has children `P1` and `P2`, and top-level project `N`, with no position, made by a direct database edit, *when* `X` is moved:

- under `P`, naming as its neighbor an id that's no project;
- under `P`, naming `A`, a sibling in `X`'s current group but not in the resulting one;
- to the top level, naming `P1`;
- to the top level, naming `N`;

*then* each is refused with a 400, whether the neighbor is named as the sibling `X` goes after or as the one it goes before, and `X`'s parent and position are unchanged. No fallback places `X` at the end instead.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.4 — A moved project's subtree goes with it, keeping its parents and positions

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §6

*Given* top-level projects `A` and `X`, where `X` has children `X1` (`1.0`) and `X2` (`2.0`), and `X1` has a child `X1a` (`1.0`), *when* `X` is moved under `A`, *then* `X1` and `X2` are still `X`'s children, at `1.0` and `2.0`, and `X1a` is still `X1`'s, at `1.0`.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.5 — A move naming the project itself as its neighbor is refused

**Priority:** P2 · **Status:** Automated · **Rule:** wiki project-tree §6, wiki positioning §2

*Given* top-level projects `A` and `X`, *when* `X` is moved naming itself as the sibling it goes after, or as the one it goes before, *then* each is refused with a 400 whose message says the neighbor is the project itself, and `X`'s parent and position are unchanged.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.6 — A move can't name a position

**Priority:** P1 · **Status:** Automated · **Rule:** wiki project-tree §6, wiki positioning §2

*Given* top-level projects `X` (`2.0`) and `A` (`4.0`), *when* a move names `position: 3.0` for `X`, alone or with `A` as the sibling it goes after, *then* it's refused with a 400 whose message says to name a neighbor instead, and `X.position` is still `2.0`.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.7 — A neighbor given as an empty string names no project, and is refused

**Priority:** P2 · **Status:** Automated · **Rule:** wiki project-tree §6, wiki positioning §2, wiki row-references §1

*Given* top-level projects `A`, `X` and `P`, where `P` has children `P1` and `P2`, *when* `X` is moved under `P` naming `""` as its neighbor, *then* it's refused with a 400, whether the empty string is named as the sibling `X` goes after or as the one it goes before, and `X`'s parent and position are unchanged. No fallback reads it as no neighbor and places `X` after its last sibling, as a move naming none does ([TREE-6.2](tree-6-moving-a-project.md)). A neighbor that's no project is [TREE-6.3](tree-6-moving-a-project.md)'s.

**Automation test:** `server/tests/routes/projects.test.ts`

## TREE-6.8 — An unused next neighbor must still name a project

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §2.4, wiki api-standards §1, wiki row-references §1

*Given* top-level projects `A` and `X`, *when* a move of `X` names `prevId: A` and also names a `nextId` no project has, or `nextId: ""`, *then* each answers 400 with a JSON `error` naming `nextId`, and every stored row is unchanged, including `X`'s parent and position. The valid `prevId` does not let a supplied `nextId` name no row.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`

## TREE-6.9 — With no placement named, a move to a new parent appends, and one naming only its current parent keeps the project's place

**Priority:** P1 · **Status:** Planned, replaces TREE-6.2 · **Rule:** wiki project-tree §6, wiki positioning §4

*Given* top-level projects `A` (`1.0`), `B` (`2.0`) and `C` (`3.0`), `A`'s child `X`, and `B`'s child `Q`, with no children, each of these from that starting state:

- *when* `X` is moved to the top level, naming `parentId: null` and no placement, *then* it's at `4`;
- *when* `X` is moved under `Q` with no placement, *then* it's `Q`'s only child, at `1`;
- *when* `B` is moved naming only its current parent, `parentId: null`, *then* it's still at `2.0`, and no project's position changes;
- *when* `X` is moved naming only its current parent, `A`, *then* its position is unchanged.

**Automation test:** —

## TREE-6.10 — A move with a side alone places the project first or last among its siblings

**Priority:** P0 · **Status:** Planned · **Rule:** wiki project-tree §6, wiki positioning §2, wiki positioning §3

*Given* top-level projects `A` (`1.0`), `B` (`2.0`) and `C` (`3.0`), and `A`'s child `X`, each of these from that starting state:

- *when* `B` is moved with `side: 'after'` alone, *then* it's at `4`, still top-level;
- *when* `B` is moved with `side: 'before'` alone, *then* it's at `0.5`;
- *when* `B` is moved with `{anchorId: null, side: 'after'}`, *then* it's at `4`, as with the side alone;
- *when* `C` is moved with `side: 'after'` alone, *then* it's at `3`: its own place isn't counted, so it lands after `B`;
- *when* `X` is moved to the top level with `side: 'before'` alone, *then* it's top-level, at `0.5`.

**Automation test:** —

## TREE-6.11 — A move names a parent, a placement or both, and one that names neither is refused

**Priority:** P1 · **Status:** Planned, replaces TREE-6.8 · **Rule:** wiki project-tree §6, wiki api-standards §2.2, wiki api-standards §1

*Given* top-level projects `A`, `X` and `Q`, where `Q` has one child, at `1.0`, *when* a move of `X` carries `{}`, only `anchorId: null`, only `side: null`, only `prevId: A`, or only a `nextId` that names no project or is `""`, *then* each answers 400 with a JSON `error` naming `parentId`, `anchorId` and `side`, and every stored row is unchanged, `X`'s parent and position included. The message's other words are not pinned. *When* a move names `parentId: Q` with `prevId: A` and a `nextId` that names no project, *then* it's accepted, and `X` is `Q`'s child at `2`: a field the move doesn't read changes nothing beside one it does.

**Beyond the wiki:** The wiki has the message name a parent and a placement, and doesn't say which field stands for a placement, which is a `side` with or without an `anchorId`. The case requires `parentId`, `anchorId` and `side` in the message, so a caller sees that a side places the project and that an anchor can go with it.

**Automation test:** —

## TREE-6.12 — An anchor the move can't use is refused, and nothing changes

**Priority:** P1 · **Status:** Planned, replaces TREE-6.3 · **Rule:** wiki project-tree §6, wiki positioning §2, wiki api-standards §1

*Given* top-level projects `A`, `X` and `P`, where `P` has children `P1` and `P2`, and top-level project `N`, with no position, made by a direct database edit, *when* `X` is moved:

- under `P`, naming as its anchor an id that's no project;
- under `P`, naming `A`, a sibling in `X`'s current group but not in the resulting one;
- to the top level, naming `P1`;
- to the top level, naming `N`;

*then* each is refused with a 400 whose `error` names `anchorId`, whichever side it names, and `X`'s parent and position are unchanged. No fallback places `X` at the end instead. *And when* `X` is moved under `P` naming `N`, which has no position and isn't among `P`'s children, *then* it's refused the same way, and which of the two faults the message describes is open.

**Automation test:** —

## TREE-6.13 — A move naming the project itself as its anchor is refused

**Priority:** P2 · **Status:** Planned, replaces TREE-6.5 · **Rule:** wiki project-tree §6, wiki positioning §2, wiki api-standards §1

*Given* top-level projects `A` and `X`, *when* `X` is moved naming itself as its anchor, on either side, *then* each is refused with a 400 whose `error` names `anchorId` and says the anchor is the project itself, and `X`'s parent and position are unchanged.

**Automation test:** —

## TREE-6.14 — An anchor given as an empty string names no project, and is refused

**Priority:** P2 · **Status:** Planned, replaces TREE-6.7 · **Rule:** wiki project-tree §6, wiki positioning §2, wiki row-references §1, wiki api-standards §1

*Given* top-level projects `A`, `X` and `P`, where `P` has children `P1` and `P2`, *when* `X` is moved under `P` naming `anchorId: ""`, on either side, *then* it's refused with a 400 whose `error` names `anchorId`, and `X`'s parent and position are unchanged. No fallback reads it as `anchorId: null`, which names no anchor ([TREE-6.9](tree-6-moving-a-project.md), [TREE-6.10](tree-6-moving-a-project.md)). An anchor that's no project is [TREE-6.12](tree-6-moving-a-project.md)'s.

**Automation test:** —

## TREE-6.15 — A move can't name a position

**Priority:** P1 · **Status:** Planned, replaces TREE-6.6 · **Rule:** wiki project-tree §6, wiki positioning §2

*Given* top-level projects `X` (`2.0`) and `A` (`4.0`), *when* a move names `position: 3.0` for `X`, alone, with `{anchorId: A, side: after}`, or with `parentId: null`, *then* each is refused with a 400 whose message says to name a neighbor and a side, and `X.position` is still `2.0`. `position` alone gets this refusal, not the one for a move that names neither ([TREE-6.11](tree-6-moving-a-project.md)).

**Automation test:** —

## TREE-6.16 — A move naming an anchor with no side, or a side that's neither `before` nor `after`, is refused

**Priority:** P1 · **Status:** Planned · **Rule:** wiki project-tree §6, wiki positioning §2

*Given* top-level projects `A` and `X`, and project `P` with child `P1`, *when* a move of `X` names `anchorId: A` alone, or `{parentId: P, anchorId: P1}`, *then* each is refused with a 400. *When* a move names `side: 'middle'`, alone or with `anchorId: A`, *then* it's refused with a 400 whose `error` names `side`. In each, `X`'s parent and position are unchanged.

**Automation test:** —
