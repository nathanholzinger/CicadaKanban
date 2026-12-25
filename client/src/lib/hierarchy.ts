// Tree math over flat { id, parentId } collections — a subtree and its height,
// ancestors, depth, the depth-cap rule, the sorted children index, a move laid
// over the tree before its answer lands (the parent in `withMoveApplied`, the
// place among its siblings in `sortedChildrenByParent`), and reparent dropdown
// options — and the sibling order, shared by the project hierarchy and the
// item hierarchy.

import type { PlacementInput } from '../api/transportTypes';
import { flattenHierarchyOf, gapIndexFor } from './hierarchyPlacement';

export interface TreeNode {
  id: string;
  parentId: string | null;
}

// What the sibling order reads.
export interface Positioned {
  position: number | null;
  createdAt: number;
}

// The order siblings are listed in (wiki positioning §1): `position`, a
// missing one counting as 0, then `createdAt`. The tie-break keeps an exact
// match from depending on unspecified DB row order. The sidebar's tree, the
// board's lists and the project page's parent dropdown all sort with this.
export function byPositionThenCreatedAt(a: Positioned, b: Positioned): number {
  return (a.position ?? 0) - (b.position ?? 0) || a.createdAt - b.createdAt;
}

// A single <select> option — the shape buildParentOptions (below) and any
// other dropdown-option builder returns.
export interface SelectOption {
  value: string;
  label: string;
}

// parentId -> child ids, one pass over `nodes`, for the walk below. Roots (null
// parentId) are skipped; a dangling parentId is indexed under its missing
// parent, which no walk ever reaches — harmless. Unsorted: a caller that needs
// sibling order wants `sortedChildrenByParent`.
function childrenByParent(nodes: readonly TreeNode[]): Map<string, string[]> {
  const childrenOf = new Map<string, string[]>();
  for (const n of nodes) {
    if (n.parentId === null) continue;
    const list = childrenOf.get(n.parentId) ?? [];
    list.push(n.id);
    childrenOf.set(n.parentId, list);
  }
  return childrenOf;
}

// A move that was released and not yet answered, as its request carries it: the parent, and where among
// its siblings there, beside `anchorId` on `side`, or with a side alone first or last, never a position.
export interface PendingMove extends PlacementInput {
  id: string;
  parentId: string | null;
}

// parentId -> its children in sibling order (`byPositionThenCreatedAt`), the
// roots under `null`. A node whose `parentId` no node in `nodes` has is a root
// too, so the sidebar's tree and the project page's parent dropdown, which both
// walk this, agree on data with a dangling parent.
//
// `moves` are released and not yet answered. Each, in the order released, takes its node out of the
// children it sits in and puts it back in its new parent's, by its slot: beside its anchor on its side,
// first or last for a side alone, and last when it names neither or the anchor it names isn't a child
// there. Naming neither puts it last as the server does under a new parent (wiki project-tree §6); the
// server keeps the place of a move that keeps its parent, which the sidebar never sends, since its
// release names no anchor only for a parent with no other child (`projectTreeUtils.ts::releaseOf`). A
// parent no node has counts as the top level, as above. Beside a sibling that is there, this is the slot the board's
// `applyPlacements` gives an item, and, as there, no `position` is changed. They part when the sibling
// isn't there: the board falls back to the item's sorted place, and this puts it last. `nodes` already
// carry the move's parent (`withMoveApplied`), which the readers of `parentId` need; the order is what
// only this index holds. A move for a node that isn't in `nodes` (deleted since) is skipped.
export function sortedChildrenByParent<T extends TreeNode & Positioned>(
  nodes: readonly T[],
  moves: readonly PendingMove[] = [],
): Map<string | null, T[]> {
  const ids = new Set(nodes.map(n => n.id));
  const keyOf = (parentId: string | null) => (parentId !== null && ids.has(parentId) ? parentId : null);
  const childrenOf = new Map<string | null, T[]>();
  for (const n of nodes) {
    const key = keyOf(n.parentId);
    const list = childrenOf.get(key) ?? [];
    list.push(n);
    childrenOf.set(key, list);
  }
  for (const list of childrenOf.values()) list.sort(byPositionThenCreatedAt);

  for (const move of moves) {
    const moved = nodes.find(n => n.id === move.id);
    if (!moved) continue;
    for (const [key, list] of childrenOf) {
      const at = list.indexOf(moved);
      if (at === -1) continue;
      list.splice(at, 1);
      if (list.length === 0) childrenOf.delete(key);
    }
    const siblings = childrenOf.get(keyOf(move.parentId)) ?? [];
    siblings.splice(slotFor(move, siblings), 0, moved);
    childrenOf.set(keyOf(move.parentId), siblings);
  }
  return childrenOf;
}

// The index `move` puts its node at among `siblings`, the node itself left out. Beside an anchor, it's
// the gap a drop names there; an anchor that isn't a sibling there falls back to last, the slot a move
// that names neither takes.
function slotFor(move: PendingMove, siblings: readonly TreeNode[]): number {
  if (move.anchorId !== undefined) return gapIndexFor(siblings, move.anchorId, move.side ?? 'before');
  return move.side === 'before' ? 0 : siblings.length;
}

// `nodes` as they will be once `move` lands, as far as a node knows: the moved one under
// `move.parentId`. That is all it changes, and no `position` with it: what reads a node's parent
// (`getSubtree`, `getAncestors`, the drag's classification) sees the move, and the place among its
// siblings is `sortedChildrenByParent`'s, given the same move. A surface that draws a move before its
// answer lands lays both over, once, so its rows, its children and what the next drag reads are one
// tree. Several moves are laid over in the order they were released. A node that isn't in `nodes`
// (deleted since) is skipped.
export function withMoveApplied<T extends TreeNode>(nodes: readonly T[], move: PendingMove): T[] {
  return nodes.map(n => (n.id === move.id ? { ...n, parentId: move.parentId } : n));
}

export interface Subtree {
  /** Every node below `id`, not `id` itself. */
  descendantIds: ReadonlySet<string>;
  /** `id` and `descendantIds`. */
  subtreeIds: ReadonlySet<string>;
  /** The levels below `id`; a leaf is 0. */
  height: number;
}

// The subtree under `id`, from one walk, so a caller that needs the ids and
// the height (drag classification, the sidebar's drag) walks once and the
// corrupted-cycle guard lives in one loop.
//
// Every descendant counts, attached or not: for the item hierarchy a detached
// child still sits under its parent and moves with it (wiki item-attachment
// §8), so it counts toward the height. One level per BFS generation, parents
// before children. `subtreeIds` (seeded with `id`) guards against a corrupted
// parentId cycle in the data turning this into an infinite loop — once a node
// has been queued, re-finding it as someone else's "child" can't discover
// anything new, so it's skipped rather than re-queued.
export function getSubtree(id: string, nodes: readonly TreeNode[]): Subtree {
  const childrenOf = childrenByParent(nodes);
  const descendantIds = new Set<string>();
  const subtreeIds = new Set([id]);
  let height = 0;
  let frontier = [id];
  while (frontier.length > 0) {
    const next: string[] = [];
    for (const current of frontier) {
      for (const childId of childrenOf.get(current) ?? []) {
        if (subtreeIds.has(childId)) continue;
        subtreeIds.add(childId);
        descendantIds.add(childId);
        next.push(childId);
      }
    }
    if (next.length > 0) height++;
    frontier = next;
  }
  return { descendantIds, subtreeIds, height };
}

// Every descendant of `id`, as a set.
export function getDescendantIds(id: string, nodes: readonly TreeNode[]): ReadonlySet<string> {
  return getSubtree(id, nodes).descendantIds;
}

// Walks up the parentId chain from `node`, collecting ancestors in
// root-to-immediate-parent order (excludes `node` itself). `nodes` is the
// collection, or a lookup by id for a caller that already has one. Stops
// without throwing if a parentId points to a node absent from `nodes`, or if a
// corrupted parentId cycle in the data would otherwise walk the same chain
// forever — re-reaching an already-visited node means the chain has
// looped, so it stops there instead.
export function getAncestors<T extends TreeNode>(node: T, nodes: readonly T[] | ((id: string) => T | undefined)): T[] {
  const lookup = typeof nodes === 'function' ? nodes : lookupOf(nodes);
  const ancestors: T[] = [];
  const visited = new Set([node.id]);
  let current: T | undefined = node;
  while (current?.parentId && !visited.has(current.parentId)) {
    const parent = lookup(current.parentId);
    if (!parent) break;
    visited.add(parent.id);
    ancestors.unshift(parent);
    current = parent;
  }
  return ancestors;
}

function lookupOf<T extends TreeNode>(nodes: readonly T[]): (id: string) => T | undefined {
  const map = new Map(nodes.map(n => [n.id, n]));
  return id => map.get(id);
}

// The nearest ancestor (nearest first — walking `getAncestors`' own
// root-to-immediate-parent array backwards) satisfying `pred`, or null if
// none does.
export function findNearestAncestor<T extends TreeNode>(
  node: T,
  nodes: readonly T[],
  pred: (node: T) => boolean,
): T | null {
  const ancestors = getAncestors(node, nodes);
  for (let i = ancestors.length - 1; i >= 0; i--) {
    if (pred(ancestors[i])) return ancestors[i];
  }
  return null;
}

// 1-based hierarchy depth: a root is at depth 1, as wiki hierarchy-placement §6
// counts, and as `itemTree.ts::hierarchyDepth` does. Built on
// getAncestors, so a dangling parentId reads as a root and a corrupted
// cycle terminates. An id absent from `nodes` is depth 1.
export function getDepth(id: string, nodes: readonly TreeNode[]): number {
  const self = nodes.find(n => n.id === id);
  return self ? getAncestors(self, nodes).length + 1 : 1;
}

// The whole depth rule (wiki hierarchy-placement §6): a target at depth D is a
// legal parent iff D + 1 + draggedSubtreeHeight <= cap. Root items are at
// depth 1; a leaf has height 0 — the counting `getDepth` and `getSubtree`'s
// `height` do. Deliberately separate from `itemTree.ts::assertWithinDepthCap`:
// the same formula on each side of the process boundary, fed here by the
// client's own in-memory traversal.
export function isWithinDepthCap(targetDepth: number, subtreeHeight: number, cap: number): boolean {
  return targetDepth + 1 + subtreeHeight <= cap;
}

// Why a parent at 1-based `parentDepth` takes no new child, or null when it does: a create has no
// subtree, so it is the rule above with a height of 0 (wiki project-tree §3). A parent already past
// the cap, from data that predates it, takes none either. Null while `cap` is (the project cap, until
// it's read): the API refuses the create past it all the same. The one rule behind the three controls
// that create a child — a sidebar row's and the Overview tab's "Add subproject", and the Sheet's
// "+ Add" — so their wording can't differ. Each passes its depth in this module's base: a sidebar
// row's `FlatItem.depth` and the API's `ItemDetail.depth` count from 0, so they add 1.
export function noChildReason(parentDepth: number, cap: number | null): string | null {
  if (cap === null || isWithinDepthCap(parentDepth, 0, cap)) return null;
  return `At the depth cap (${cap} levels)`;
}

// Reparent dropdown options: every node except the current one and its
// descendants (either would create a cycle), preceded by a "none" entry.
//
// Default (`indent: false`) preserves the input order of `nodes` — cheap and
// enough for a flat candidate list, such as the Sheet's same-project parent picker.
// `indent: true` instead walks the tree depth-first (`flattenHierarchyOf`),
// siblings in `byPositionThenCreatedAt` order, and prefixes deeper nodes with
// `·` per level — used for dropdowns spanning multiple tree levels (e.g. the
// full project tree) where flat input order wouldn't read as a hierarchy. A
// node whose `parentId` isn't present in `nodes` is treated as a root.
export function buildParentOptions<T extends TreeNode & Positioned>(
  nodes: readonly T[],
  currentId: string,
  labelOf: (node: T) => string,
  noneLabel: string,
  indent = false,
): SelectOption[] {
  const { subtreeIds: excluded } = getSubtree(currentId, nodes);
  const candidates = nodes.filter(n => !excluded.has(n.id));

  if (!indent) {
    return [{ value: '', label: noneLabel }, ...candidates.map(n => ({ value: n.id, label: labelOf(n) }))];
  }

  const byParent = sortedChildrenByParent(candidates);

  return [
    { value: '', label: noneLabel },
    ...flattenHierarchyOf(null, parentId => byParent.get(parentId) ?? []).map(({ item, depth }) => ({
      value: item.id,
      label: '·'.repeat(depth) + (depth > 0 ? ' ' : '') + labelOf(item),
    })),
  ];
}
