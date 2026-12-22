// Where an item's drag starts, derived from the board's items (wiki board-drag-interaction §1, §4). Pure:
// `useBoardDnd.ts::handleDragStart` calls it once per pickup and hands the result to `beginDragAt`, which
// adds the pop machine and the projection. The drag starts from the item as the board draws it, through the
// same placement-aware reads the render uses (`itemListOps.ts`), never from the stored row alone, and its
// targets are classified over the tree the writes still in flight leave (`withPendingParents`).

import type { Item } from '../../types';
import { findNearestAncestor } from '../../lib/hierarchy';
import { carriedBranchOf } from '../../lib/hierarchyPlacement';
import { classifyDragTargets } from './dragClassification';
import { descendantsChildrenOf } from './descendantsSection';
import {
  drawnItem,
  drawnWorkphaseId,
  renderedIsStub,
  renderedParentId,
  withPendingParents,
  type AttachedChildrenOf,
  type Placements,
} from './itemListOps';
import type { DragSession } from './DragSessionContext';

/** A drag's session before the pop machine and the projection are added to it. */
export type DragStart = Omit<DragSession, 'pop' | 'projection' | 'entryPlacementHeld'>;

// A Stub's drag starts at its *containing Card's* Descendants layer: the
// nearest Free ancestor, whatever the Stub's own depth beneath it. Built on
// `hierarchy.ts::findNearestAncestor` (cycle-safe) rather than a bespoke
// parentId walk, so a corrupted parentId cycle in the data degrades the
// same way it already does everywhere else in the hierarchy math. `tree` is
// the pickup's items with the parents their pending writes leave
// (`withPendingParents`), and Stub status is read as drawn (`renderedIsStub`):
// an ancestor whose attachment is still in flight is already a Stub under its
// new parent, and the Free ancestor it stopped being has no region to start
// in. `null` only if every ancestor the walk reaches is itself a Stub, before
// it stops at a dangling or missing parentId or at a parentId cycle. No drag
// on the board reaches it: a Stub is drawn only inside its Free ancestor's
// Card, which the board holds.
function containingCardIdOf(itemId: string, tree: readonly Item[], placements: Placements): string | null {
  const start = tree.find(i => i.id === itemId);
  if (!start) return null;
  return findNearestAncestor(start, tree, n => !renderedIsStub(n, placements))?.id ?? null;
}

/**
 * The drag of `activeId` as it starts, or null when the board holds no such item, or the Stub has no Free
 * ancestor to start in (malformed data: every ancestor is itself a Stub). `firstWorkphaseId` is the
 * workflow's first workphase, or null when it has none, which a Quick Card is drawn in
 * (`itemListOps.ts::renderedWorkphaseId`). `itemDepthCap` is the board
 * response's, never a client constant, so the server's governs both enforcement points. `getAttachedChildren`
 * is the board's placement-aware read of a Card's Stubs, as the lists draw them.
 */
export function dragStartFor(
  activeId: string,
  items: readonly Item[],
  placements: Placements,
  firstWorkphaseId: string | null,
  itemDepthCap: number,
  getAttachedChildren: AttachedChildrenOf,
): DragStart | null {
  const stored = items.find(i => i.id === activeId);
  if (!stored) return null;

  // Whatever this item's placement was *before* this drag — non-null
  // only for a re-drag of an item whose earlier write is still pending
  // (its marker is sitting right there). Restored, instead of cleared, if
  // that write is still in flight when this drag ends without writing anything.
  const priorPlacement = placements.get(activeId) ?? null;

  // The drag starts from the item as the board draws it, through the same
  // placement-aware reads the render uses, never from the stored row
  // alone. The two differ only for a re-drag of an item whose earlier
  // write is still in flight (`priorPlacement`), and there the stored row
  // is where it *used* to be: a stale workphase would make "move it back"
  // look like no change (nothing sent, or an anchor-only request the
  // server applies in the new workphase), and a Stub whose detach or
  // attach hadn't landed yet would start in the wrong layer.
  //
  // An item drawn Backlog or Done holds no workphase, and a Free one drawn Done no position, though its
  // row can still carry them: a row migrated to Done keeps its old workphase, and an item a pending write
  // is moving keeps its row's until the answer lands. `drawnItem` reads them as none, so a stale workphase
  // never makes the item a member of a column it isn't in, nor a stale position stand for a slot it doesn't hold.
  const activeItem = drawnItem(stored, placements, firstWorkphaseId);
  const parentId = renderedParentId(stored, placements);

  // Depths and cycles are counted over the tree as the writes still in
  // flight leave it, not the stored one: an attach pending above this item
  // shifts everything under it a level, and the server will judge any write
  // against that tree. Built once here for the classification and the walk
  // to a Stub's containing Card below.
  const tree = withPendingParents(items, placements);
  const classification = classifyDragTargets(activeId, tree, itemDepthCap, item => renderedIsStub(item, placements));

  // What the carried item takes with it, a Card's children as well as a Stub's branch: read from
  // the board's own placement-aware children, as the lists draw them (wiki board-drag-interaction §7.2).
  const branch = carriedBranchOf(activeId, descendantsChildrenOf(getAttachedChildren));

  // `renderedIsStub` reads the item as drawn (above) — never dnd-kit's own
  // `data.role` off the active row, which can lag a mid-drag remount. The role
  // is registered by `dragChrome.tsx::useItemRow` and read only off droppable
  // rows, where the collision filters rely on it.
  if (renderedIsStub(stored, placements)) {
    const containingCardId = containingCardIdOf(activeId, tree, placements);
    if (!containingCardId) return null;
    // The drag takes the containing Card's drawn workphase, never the
    // Stub's own stored one. That one can lag the Card's: it follows the
    // Card's once the Card's write has landed
    // (`itemWriteReconciliation.ts::completeItemWrite`), not before. It can
    // also differ from the Card's by design, since an attached item may
    // hold a workphase of its own that a write leaving the Card's as it
    // was doesn't move. The Card's own move can be the write still in
    // flight, so the Card is read as drawn too. A Quick Card is drawn in the
    // first workphase, so its Stubs count as in it
    // (wiki board-drag-interaction §5). Snapshotted onto
    // `activeItem` itself, once, here — every downstream
    // `placementFor`/`toRequest` call in this drag (mid-drag and at release
    // alike) reads `session.activeItem.workphaseId` and gets that value
    // for free.
    const containingCard = items.find(i => i.id === containingCardId);
    return {
      activeItem: containingCard
        ? { ...activeItem, workphaseId: drawnWorkphaseId(containingCard, placements, firstWorkphaseId) }
        : activeItem,
      classification,
      priorPlacement,
      // Where the drag started: the Stub's own direct parent (not
      // necessarily `containingCardId` — a grandchild's direct parent is
      // another Stub), at its sorted slot. What `placementFor`'s Descendants
      // branch and `isIdentity` compare a release against.
      origin: { parentId, slot: 'existing' },
      containingCardId,
      branch,
    };
  }

  return {
    activeItem,
    classification,
    priorPlacement,
    // Where the drag started: the Card's own list, at the ordinal the
    // sort already gives it. What `isIdentity` compares a release against,
    // at every layer.
    origin: { workphaseId: activeItem.workphaseId ?? undefined, status: activeItem.status, slot: 'existing' },
    containingCardId: null,
    branch,
  };
}
