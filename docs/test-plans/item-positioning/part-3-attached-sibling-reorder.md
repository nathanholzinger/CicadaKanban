# TC-3 — Attached-sibling reorder

**Next ID:** TC-3.9

| ID | Case | Priority | Status |
|---|---|---|---|
| TC-3.1 | A reorder among attached siblings persists | P0 | Automated |
| TC-3.2 | A reorder among one parent's children touches nothing outside that scope | P0 | Automated |
| TC-3.4 | A new attached child is placed after its own parent's last child | P0 | Automated |
| TC-3.5 | Attached siblings resolve by the same anchor and side rules | P1 | Automated |
| TC-3.6 | A new attached child of a parent with no workphase is placed after its parent's last child | P0 | Automated |
| TC-3.7 | A create can place an attached child by an anchor and a side, or a side alone | P1 | Automated |
| TC-3.8 | A move with a side alone places an attached child first or last among its siblings | P1 | Automated |

---

## TC-3.1 — A reorder among attached siblings persists

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §3

*Given* parent `P` with attached children `A`, `B` and `C`, in that order, *when* `C` is moved before `A`, *then* reading `P`'s children back gives `C`, `A`, `B`.

**Automation test:** `tests/api/itemRepositioningAttachedSiblings.spec.ts`

## TC-3.2 — A reorder among one parent's children touches nothing outside that scope

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §3, wiki item-positioning §2

*Given* a workphase holding Free items, `P`'s attached children and `Q`'s attached children, *when* `P`'s children are reordered, *then* `Q`'s children and the Free items keep their positions exactly.

**Automation test:** `tests/api/itemRepositioningAttachedSiblings.spec.ts`

## TC-3.4 — A new attached child is placed after its own parent's last child

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §3

*Given* parent `P` whose attached children's true last is at `2.0`, in a workphase that also holds Free items and `Q`'s attached children at higher positions, *when* an attached child is created under `P` with no placement, *then* its position is `3`: after `P`'s last child, whatever is last in the workphase. *And given* `P` has no attached children, *then* it's `1.0`.

**Automation test:** `server/tests/routes/items.positioning.test.ts`

## TC-3.5 — Attached siblings resolve by the same anchor and side rules

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §3, wiki positioning §3

*Given* `P`'s attached children `A` (`1.0`), `B` (`2.0`) and `C` (`3.0`), each of these from that starting state:

- *when* `C` is placed before `A`, *then* its position is `0.5` ([TC-2.5](part-2-anchor-resolution.md));
- *when* `C` is placed after `A`, *then* it's `1.5` ([TC-2.1](part-2-anchor-resolution.md));
- *when* `A` is placed after `C`, *then* it's `4` ([TC-2.4](part-2-anchor-resolution.md)).

**Automation test:** `tests/api/itemRepositioningAttachedSiblings.spec.ts`

## TC-3.6 — A new attached child of a parent with no workphase is placed after its parent's last child

**Priority:** P0 · **Status:** Automated · **Rule:** wiki item-positioning §3

*Given* Free Backlog parent `P`, with no workphase, whose attached children's true last is at `2.0`, in a workflow whose Free items and `Q`'s attached children sit at higher positions, *when* an attached child is created under `P` with no placement, *then* its position is `3`: after `P`'s last child, whatever workphase `P` holds or lacks. *And given* `P` has no attached children, *then* it's `1.0`. A parent in a workphase is [TC-3.4](part-3-attached-sibling-reorder.md)'s.

**Automation test:** `tests/api/itemPlacement.spec.ts`, `server/tests/routes/items.positioning.test.ts`

## TC-3.7 — A create can place an attached child by an anchor and a side, or a side alone

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2, wiki item-positioning §3, wiki positioning §2, wiki positioning §3

*Given* parent `P` with attached children `A` (`1.0`) and `B` (`2.0`), parent `Q` with attached child `S`, and Free item `F` at `1.2` in `P`'s workflow, each of these from that starting state:

- *when* an attached child is created under `P` with `{anchorId: A, side: after}`, *then* its position is `1.5`;
- *when* one is created under `P` with `side: 'before'` alone, *then* it's `0.5`;
- *when* one is created under `P` with `side: 'after'` alone, *then* it's `3`;
- *when* one is created under `P` naming `F` or `S` as its anchor, on either side, *then* it's refused with a 400, and no item is created: neither is among `P`'s attached children.

`F`'s position counts in none of these, and no other item's position changes.

**Automation test:** `server/tests/routes/items.placement.test.ts`

## TC-3.8 — A move with a side alone places an attached child first or last among its siblings

**Priority:** P1 · **Status:** Automated · **Rule:** wiki item-positioning §2.2, wiki item-positioning §3, wiki positioning §2, wiki positioning §3

*Given* `P`'s attached children `A` (`1.0`), `B` (`2.0`) and `C` (`3.0`), and `Q`'s attached child `X`, each of these from that starting state:

- *when* a move names `side: 'before'` alone for `C`, *then* it's at `0.5`;
- *when* a move names `side: 'after'` alone for `A`, *then* it's at `4`;
- *when* a move reparents `X` to `P`, staying attached, with `side: 'before'` alone, *then* `X` is `P`'s child at `0.5`, first among its siblings.

No Free item's position changes.

**Automation test:** `server/tests/routes/items.placement.test.ts`
