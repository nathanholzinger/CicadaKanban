// The whole drag's context: activeItem, firstWorkphaseId, classification, pop, priorPlacement, origin,
// containingCardId, projection, entryPlacementHeld, branch, plus PlacementsContext. useDropTargetState/
// useIsPending read it without prop drilling.

import { createContext, useContext } from 'react';
import type { Item } from '../../types';
import { isValidParent } from './dragClassification';
import type { DragClassification, DropTargetState, DropTier } from '../../lib/dragTargets';
import { descendantsRegionKey } from './dragRegions';
import type { PopSession } from './popSession';
import type { Placement, Placements } from './itemListOps';
import type { CarriedBranch, DropSide, ResolvedPlacement } from '../../lib/hierarchyPlacement';

// The Descendants layer's own tab state: which gap the ghost sits in, which
// depth is currently chosen within that gap's range, and whether the
// resulting parent is within the depth cap. Render state on the *session*,
// not a placement field — mid-drag the placement stays whatever put the row
// in the list (`placement.ts::placementFor`'s own Descendants branch); this
// is the visual the indentation and the invalid cue read, and what release
// resolves the real placement from. `data-drag-projection` on the board
// root exposes it as `"<gap>:<depth>:<valid>"` for E2E, the same style as
// `data-drag-context`.
export interface DescendantsProjection {
  gap: number;
  depth: number;
  valid: boolean;
  /**
   * The last sample's own resolved `{parentId, anchor}` —
   * `useBoardDnd.ts::releaseDescendants` sends this directly rather than
   * rebuilding the section's rows and calling `resolvePlacement` a second
   * time at release. Kept even while `!valid`, when a release commits
   * nothing (`descendantsProjection.ts::descendantsReleasePlacement`).
   */
  resolved: ResolvedPlacement;
  /**
   * The dragged Stub's own gap and depth, in its own Card's section: where
   * it already is. A release here writes nothing
   * (wiki board-drag-interaction §7.1).
   */
  atOwnSlot: boolean;
  /**
   * The visit began with the dragged Stub's own slot undrawn by this section (a level past the
   * last shown one), so it came in as an item from outside does: at the Card's last gap, as its
   * last child, which `placement.ts::placementFor` previews. Set at entry and kept when the modal
   * opens. It doesn't bear on `atOwnSlot`: while the slot is undrawn nothing can be at it, and the
   * modal draws it.
   */
  slotHidden: boolean;
  /**
   * The overflow row the ghost sits directly above (`'before'`: the row's owner's first child) or
   * below (`'after'`: its last child), at that row's level: where the hold that opens the
   * hierarchy modal runs. Null anywhere else, and in the modal, which has no overflow rows.
   */
  overflowBeside: { ownerId: string; side: DropSide } | null;
}

// Everything about the drag in progress, in one value: the carried item,
// what every target is to it, and the pop machine's state. Provided by
// BoardView for the life of a drag and null otherwise; read by Cards, Stubs
// and columns through the hooks below — a context rather than props for the
// same reason dragChrome.tsx's useLiveDropSide reads useDndContext directly:
// it would otherwise drill through BoardColumn / WorkphaseCardList /
// UnsortedBucket for values only the leaves need.
export interface DragSession {
  activeItem: Item;
  /**
   * The workflow's first workphase at pickup, or null when it has none: an item saved as Quick, dropped on
   * a workphase's region that doesn't hold it, is saved as Workflow (`placement.ts::regionListFor`).
   */
  firstWorkphaseId: string | null;
  classification: DragClassification;
  /** The pop machine — every item drag runs it (a Stub's own sibling reorder is the Descendants layer's within-action, not a bypass). */
  pop: PopSession;
  /**
   * The item's placement as it stood *before* this drag touched it — null
   * for most drags, but a re-drag of an item whose earlier write is still
   * in flight starts with its pending marker already there. Restored on
   * cancel or a release that writes nothing, in place of clearing it
   * outright, when that write is still outstanding. On the same condition, a
   * release that writes without naming a status keeps its status, and one
   * that names no Tracking choice its choice (`useBoardDnd.ts::commitRelease`).
   */
  priorPlacement: Placement | null;
  /**
   * Where the item genuinely started — `{workphaseId, status, slot: 'existing'}`
   * for a Free Card (the workphase as drawn: none for an item drawn Backlog or
   * Done, though its row may still hold one, `dragPickup.ts::dragStartFor`),
   * `{parentId, slot: 'existing'}` for a Stub — its own real, direct `parentId`, not necessarily `containingCardId` below (a
   * grandchild's direct parent is another Stub). Unlike `priorPlacement` (a
   * *pending* marker from an earlier, still-in-flight write), this is
   * always set, and is what `isIdentity` compares a resolved release
   * against.
   */
  origin: Placement;
  /**
   * The Stub drag's own containing Card — the nearest Free ancestor,
   * whatever the Stub's depth beneath it — null for a Free Card drag.
   * Distinct from `origin`'s own `parentId`: this is the section root
   * `placementFor` compares a locked Descendants region against to tell
   * "this is where I started" (→ the Stub's own slot) from "this is a
   * different Card" (→ attach as its last child), regardless of how many
   * Stub generations sit in between.
   */
  containingCardId: string | null;
  /**
   * The Descendants layer's own live tab state — null whenever the drag
   * isn't currently locked at a `descendants:` context (cleared on
   * pop-out). Seeded at the zoom-in transition (or at pickup, for a Stub's
   * own drag) and refreshed on every sample while locked there
   * (`useBoardDnd.ts`).
   */
  projection: DescendantsProjection | null;
  /** The foreign entry's seeded slot is held until pointer movement; its section rows must not shuffle toward a stale neighbor. */
  entryPlacementHeld: boolean;
  /**
   * What the pickup takes with it, read once at pickup and held for the whole drag: the carried
   * item's attached descendants, a Card's children or a Stub's branch, which no list draws while it
   * is carried, and the counts its copy says. Null for an item with no attached descendants.
   */
  branch: CarriedBranch | null;
}

export const DragSessionContext = createContext<DragSession | null>(null);

export function useDragSession(): DragSession | null {
  return useContext(DragSessionContext);
}

// Whether an item drag (Card or Stub) is live anywhere on the board — gates
// the column drop highlights.
export function useIsCardBeingDragged(): boolean {
  return useContext(DragSessionContext) !== null;
}

export interface DropTargetView {
  state: DropTargetState;
  /** What the target can be to the carried item, which sets how strongly its row is drawn. Null for the carried item itself. */
  tier: DropTier | null;
}

// What this item is to the item currently being dragged, or null when no
// drag is in progress (or the item wasn't on the board when it began).
export function useDropTargetState(itemId: string): DropTargetView | null {
  const session = useContext(DragSessionContext);
  const state = session?.classification.states.get(itemId);
  if (!session || !state) return null;
  return { state, tier: session.classification.tiers.get(itemId) ?? null };
}

// The tier of an overflow row. It is no item, so it has no state of its own: it stands for its
// owner's hidden children, and takes the tier of the place they would go. With an owner that is
// a legal parent the hierarchy modal has places to offer, so the row is 'parent'. With one that
// isn't, none of the children can be named, so it is 'neither'. A hold starts in no state over the
// cap (`descendantsProjection.ts::modalHoldTarget`), so a 'neither' row has no hold cue to dim.
export function useOverflowTier(ownerId: string | null | undefined): DropTier | null {
  const session = useContext(DragSessionContext);
  if (!session || !ownerId) return null;
  return isValidParent(session.classification, ownerId) ? 'parent' : 'neither';
}

// Whether the drag is locked at this Card's Descendants layer. Merely being
// hovered toward a zoom-in (before the threshold fires) doesn't count: a
// release right now would still commit the column's within-action. A Card
// reads it for:
//   - forced open while the layer is locked (a collapsed Card can't show the
//     ghost landing inside it, nor keep a Stub's own section drawn);
//   - the projected depth in the section;
//   - no transition on the Card's root, so it doesn't slide while the drag
//     measures the rows it mounts;
//   - the active-context outline and `data-active-context`;
//   - the item it zoomed in with (`zoomedItem`), so a drop that attaches that
//     item here leaves the Card open.
// Also read by `HierarchyModal.tsx`, for the projected depth in the modal's list.
export function useIsLockedAtCard(itemId: string): boolean {
  return useContext(DragSessionContext)?.pop.contextKey === descendantsRegionKey(itemId);
}

// Whether this Card is the locked card list's current zoom-in
// candidate — the one the blue line names, or in the Done list the one under the cursor — and
// which stage of the hold it's in. `'dwell'` shows nothing new (the blue line, where there is one,
// already draws the relation); `'cue'` is when the dashed outline + fill bar appear.
// `hover.phase` is only ever set by this candidate kind
// (`popSession.ts::zoomCandidate`), never by a Board-layer band hover,
// so no extra check is needed to tell them apart.
export function useZoomCandidatePhase(itemId: string): 'dwell' | 'cue' | null {
  const hover = useContext(DragSessionContext)?.pop.hover;
  if (!hover?.phase || hover.regionKey !== descendantsRegionKey(itemId)) return null;
  return hover.phase;
}

// Whether the hold that opens the hierarchy modal is running on the overflow row standing for
// `ownerId`'s hidden children, and which stage it is in: `'dwell'` shows nothing, `'cue'` is when
// the row draws its cue (`dragChrome.tsx::ZoomCue`).
export function useModalHoldPhase(ownerId: string): 'dwell' | 'cue' | null {
  const hold = useContext(DragSessionContext)?.pop.modalHold;
  return hold?.ownerId === ownerId ? hold.phase : null;
}

// The ordinal placements (itemListOps.ts) — the live ghost and every
// pending write — so a Card or Stub can mark itself pending.
export const PlacementsContext = createContext<Placements>(new Map());

// Pending = the board is drawing this item at a slot the server hasn't
// confirmed yet (wiki board-drag-interaction §10). The item being carried
// right now has a placement too (the ghost) but isn't "pending" until it's
// released.
export function useIsPending(itemId: string): boolean {
  const placements = useContext(PlacementsContext);
  const session = useContext(DragSessionContext);
  return placements.has(itemId) && session?.activeItem.id !== itemId;
}
