// The drag-time chrome a Card, a Stub and an overflow row share: a row's
// registration and drop-target chrome (`useItemRow`), the live side indicator,
// and the zoom-in cue, with the looks they draw (the active-context outline, the
// invalid-placement outline) and the drop line's shape, which the project
// sidebar draws too. It also holds what a carried copy says of its branch, for
// either surface: the second line it hangs under its box (`CarriedBranchLine`)
// and its wording (`carriedBranchLabel`). The Card tier's own render is
// KanbanCard.tsx, the Stub tier's StubRows.tsx.

import { useEffect, type CSSProperties } from 'react';
import { useDndContext, type Active, type Over } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CarriedBranch, DropSide } from '../lib/hierarchyPlacement';
import { OVERFLOW_TEXT_CLASS } from './cardMetrics';
import { isItemData, itemRowData, namedAnchorFor, type ItemRowRole } from './workflow/dragCollision';
import { useDragSession, useDropTargetState, useIsPending, useOverflowTier } from './workflow/DragSessionContext';
import type { DropTier } from '../lib/dragTargets';
import { useIsFlashedAfterStop } from './workflow/ForcedStopContext';
import { STOP_FLASH_MS } from './workflow/forcedStop';
import type { OverlayForm } from './workflow/placement';
import { DRAG_OVERLAY_ATTR, descendantsRegionKey } from './workflow/dragRegions';

// The live drop-side indicator. Reads dnd-kit's live active/over state
// directly via useDndContext — no prop drilling through
// BoardColumn/BoardView — and names the anchor the way useBoardDnd's
// handleDragEnd does (`namedAnchorFor`), for an ordinary live line. A held entry instead
// takes its projected relation in `useItemRow`: a stationary pointer's stale neighbor
// must not move its line away from the seeded gap. This covers every row dropAnchorFor could ever name: a
// Card row, a Stub row or an overflow row, whichever the active drag happens to be. It's
// never narrowed to a subset of roles, which would hide the line for a
// Stub leaving its Card into a column, exactly the case it most needs to
// show. In a column the anchor is a neighbor of the ghost, not necessarily
// the card dnd-kit says is `over`, so every row asks whether it's the one
// named. Expects `over` to be a bare container in the Done list
// (`dragCollision.ts::resolveBoardCollisions`), which names no row, so no line is drawn there.
//
// Deliberately separate from the sidebar's line (`SortableProjectRow.tsx`):
// a release there names the gap and the depth, not a side, so its line rides
// the ghost's own top edge, in one place in every gap; the board draws on
// whichever row the ghost's named neighbor is. Only the line's look
// (`DROP_LINE_SHAPE` and `DROP_INDICATOR_LINE`) is shared.
function useLiveDropSide(itemId: string): DropSide | null {
  const { active, over } = useDndContext();
  if (!active || active.id === itemId || !isItemData(active.data.current)) return null;
  const anchor = namedAnchorFor(active, over);
  return anchor?.anchorId === itemId ? anchor.side : null;
}

// Hands the pop machine the name the live line reads, after every render of the drag. The line
// reads dnd-kit's state at render, while the machine (`useBoardDnd.ts`) hears of it through
// `onDragMove` and `onDragOver`, which a change to the carried copy's rect alone, with the pointer
// and the row `over` where they were, fires neither of. Rendered once under `DndContext`, so,
// wherever the zoom clock keys on the named relation (outside the Done list), the Card it holds
// and the row the line names are one answer (wiki board-drag-interaction §2 rule 3;
// wiki board-drag-interaction §6.1).
export function NamedAnchorSync({ onSync }: { onSync: (active: Active, over: Over | null) => void }) {
  const { active, over } = useDndContext();
  useEffect(() => {
    if (active && isItemData(active.data.current)) onSync(active, over);
  });
  return null;
}

// How strongly a row is drawn says what its target can be to the carried item
// (`lib/dragTargets.ts::DropTier`): a legal parent at full strength, an anchor that is
// not a parent at mid opacity, a target that is not even an anchor at low. By opacity only, no
// color. The two levels and the carried item's own row (the ghost's) are CSS custom properties
// BoardDragRoot sets from the dev/test panel. The project sidebar draws with the same classes and sets
// the same properties on its own list, from its own values (`useProjectDragReorder.ts`). The
// classification itself is settled and exposed as `data-drop-state` and `data-drop-tier` for
// tests; the look is a working placeholder.
//
// The opacity sits on a wrapper around the row's own content (`contentClassName`), not on its
// root, so what the row holds keeps its own strength: the drop line (an absolutely positioned
// child of the root) and a Card's section of Stubs, each of which has its own tier. The ghost's
// own value stays on the root, since nothing it holds is drawn at another strength.
//
// A class is found by Tailwind reading its literal in the source, so the property names are spelled
// out here, and `tierVars` spells them once for the surfaces that set them.
const TIER_CLASS: Record<DropTier, string> = {
  parent: '',
  anchor: 'opacity-(--drag-tier-anchor) [--tier-opacity:var(--drag-tier-anchor)]',
  neither: 'opacity-(--drag-tier-neither) [--tier-opacity:var(--drag-tier-neither)]',
};
// The class a row's content takes for its tier, none when it has none (no drag is running, or the
// row is the carried one's own).
// eslint-disable-next-line react-refresh/only-export-components -- the sidebar's rows draw with it; Fast Refresh reloads this file in full instead of hot-swapping it, a dev convenience only
export function tierClass(tier: DropTier | null | undefined): string {
  return tier ? TIER_CLASS[tier] : '';
}
export const GHOST_ROW = 'opacity-(--drag-tier-ghost)';
// The three strengths as the custom properties those classes read, to set on whatever holds the rows:
// the board's root and the sidebar's list each set them from their own values.
// eslint-disable-next-line react-refresh/only-export-components -- the sidebar sets them too; Fast Refresh reloads this file in full instead of hot-swapping it, a dev convenience only
export function tierVars({
  anchor,
  neither,
  ghost,
}: {
  anchor: number;
  neither: number;
  ghost: number;
}): CSSProperties {
  return {
    '--drag-tier-anchor': anchor,
    '--drag-tier-neither': neither,
    '--drag-tier-ghost': ghost,
  } as CSSProperties;
}
// A write is in flight for this item — it's drawn at the slot it was
// dropped in, and its position is the server's to confirm. It pulses between the content's own
// opacity and half of it (`index.css::drag-tier-pulse`), so a dim row dims further instead of
// brightening. Test surface: `data-pending`.
const PENDING = 'drag-tier-pending';
// The item a drag was stopped on, drawn on the reloaded board so the user sees where it went
// (`index.css::forced-stop-flash`, for `forcedStop.ts::STOP_FLASH_MS`). Switched in the dev/test panel.
const STOP_FLASH = 'forced-stop-flash';

// The drop line, less its color and its vertical offset: the board's rows
// draw it in blue, and the project sidebar's (`SortableProjectRow.tsx`) draw it
// in blue and, past the project cap, in red, swapping one for the other on the
// same element. The shape is spelled once, so a change to it moves both alike
// and the line never jumps.
export const DROP_LINE_SHAPE = 'pointer-events-none absolute right-0 left-0 z-10 h-0.5 rounded-full';
// The blue drop line, less its vertical offset.
export const DROP_INDICATOR_LINE = `${DROP_LINE_SHAPE} bg-blue-500`;
const DROP_INDICATOR_BEFORE = `${DROP_INDICATOR_LINE} -top-1`;
const DROP_INDICATOR_AFTER = `${DROP_INDICATOR_LINE} -bottom-1`;

// The invalid-tab-state cue (wiki board-drag-interaction §7.2): a dashed
// red outline on the active row's own preview while its current depth
// choice would exceed the cap. A placeholder look.
export const INVALID_PLACEMENT_CLASS = 'outline-2 outline-dashed outline-red-500/70';

// Whichever region — a card list (column, sub-row, or the Backlog or Done list)
// or a Card — is the pop machine's current
// `contextKey` gets this ring, so the locked layer is legible without reading
// the dev panel (wiki board-drag-interaction §1.1). A Card applies it to its own
// element (`KanbanCard.tsx`); a card list draws it on an overlay div
// (`BandGuides.tsx::DragCarveFrame`).
export const ACTIVE_CONTEXT_OUTLINE = 'ring-2 ring-(--active-context-outline)';

interface ItemRowOptions {
  /** A Stub row's own parent, or the row an overflow row stands under, carried on its registration. */
  parentId?: string | null;
  /** A section row's Card, carried on its registration (`dragCollision.ts::ItemRowData`). */
  sectionCardId?: string;
  /** The DragOverlay copy: the carried item itself — never a target, never pending — so it gets none of the chrome. */
  isOverlay?: boolean;
  /** isOverlay only — which form the carried copy draws as. */
  overlayForm?: OverlayForm;
}

// One row's dnd-kit registration and drag chrome, for a Card row, a Stub row
// and an overflow row alike (`role`): the sortable registration
// (`itemRowData` — every row registers `type: 'item'`) and its transform, the
// drop-target attributes and overlay, the pending marker, and the dimming
// while this row is the one being dragged. The row draws `DropSideIndicator`
// for `dropSide` itself. A hook, not a component: it belongs next to the indicator.
// eslint-disable-next-line react-refresh/only-export-components -- Fast Refresh reloads this file in full instead of hot-swapping it, a dev convenience only
export function useItemRow(itemId: string, role: ItemRowRole, options: ItemRowOptions = {}) {
  const { parentId, sectionCardId, isOverlay = false, overlayForm = 'short-card' } = options;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: itemId,
    data: itemRowData(role, parentId, sectionCardId),
  });
  const dropSide = useLiveDropSide(itemId);
  const dropTarget = useDropTargetState(isOverlay ? '' : itemId);
  const overflowTier = useOverflowTier(role === 'overflow' && !isOverlay ? parentId : null);
  const tier = dropTarget?.tier ?? overflowTier;
  const pending = useIsPending(isOverlay ? '' : itemId);
  const flashed = useIsFlashedAfterStop(isOverlay ? '' : itemId);
  const session = useDragSession();
  const holdSectionOrder =
    !isOverlay &&
    sectionCardId !== undefined &&
    session?.entryPlacementHeld &&
    session.pop.contextKey === descendantsRegionKey(sectionCardId);
  const entryAnchor = holdSectionOrder ? session.projection?.resolved.anchor : null;
  return {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
    dropSide: holdSectionOrder ? (entryAnchor?.anchorId === itemId ? entryAnchor.side : null) : dropSide,
    sortableStyle: {
      transform: CSS.Transform.toString(holdSectionOrder ? null : transform),
      transition: holdSectionOrder ? 'none' : transition,
      // The flash's length is set here, where its class is chosen: `index.css` gives the class no
      // duration, so the one length is `STOP_FLASH_MS`.
      ...(flashed && { animationDuration: `${STOP_FLASH_MS}ms` }),
    },
    dataAttrs: {
      'data-item-id': isOverlay ? undefined : itemId,
      // The carried copy, for the E2E helper's "drag finished" wait — it
      // outlives the drag by dnd-kit's drop animation.
      [DRAG_OVERLAY_ATTR]: isOverlay ? 'true' : undefined,
      // A test surface: which form this same carried copy is drawing as
      // right now (placement.ts::overlayFormFor).
      'data-drag-overlay-form': isOverlay ? overlayForm : undefined,
      'data-drop-state': dropTarget?.state,
      'data-drop-tier': tier ?? undefined,
      'data-pending': pending ? 'true' : undefined,
      'data-stop-flash': flashed ? 'true' : undefined,
    },
    // The root's: the ghost's own opacity, and the flash.
    chromeClassName: `${isDragging && !isOverlay ? GHOST_ROW : ''} ${flashed ? STOP_FLASH : ''}`,
    // The wrapper around the row's own content: its tier, and the pending pulse on that.
    contentClassName: `${tierClass(tier)} ${pending ? PENDING : ''}`,
  };
}

// `data-drop-side` is a test surface: which row the line is drawn on, and on which side.
export function DropSideIndicator({ side }: { side: DropSide | null }) {
  if (side === 'before') return <div className={DROP_INDICATOR_BEFORE} data-drop-side="before" />;
  if (side === 'after') return <div className={DROP_INDICATOR_AFTER} data-drop-side="after" />;
  return null;
}

// The carried copy's second line: "+ 2 children, 5 total descendants". When every descendant is a
// child it names the children alone (wiki hierarchy-placement §8).
// eslint-disable-next-line react-refresh/only-export-components -- the wording lives beside the line it goes on; Fast Refresh reloads this file in full instead of hot-swapping it, a dev convenience only
export function carriedBranchLabel({ children, descendants }: Pick<CarriedBranch, 'children' | 'descendants'>): string {
  const kids = `+ ${children} ${children === 1 ? 'child' : 'children'}`;
  return descendants === children ? kids : `${kids}, ${descendants} total descendants`;
}

// The carried copy's second line, its branch's counts: one row tall, hung under the box it is
// positioned against, so what dnd-kit measures of the copy stays one box. It covers what is below the
// copy and takes no pointer (wiki hierarchy-placement §8). Its look is a placeholder, the overflow
// row's text over a fill, not yet tuned. The board's copy draws it in either form, the sidebar's in its one.
export function CarriedBranchLine({ branch }: { branch: Pick<CarriedBranch, 'children' | 'descendants'> }) {
  return (
    <div
      data-carried-branch
      className={`${OVERFLOW_TEXT_CLASS} pointer-events-none absolute top-[calc(100%+1px)] -right-px -left-px bg-zinc-800/90`}
    >
      <span className="truncate">{carriedBranchLabel(branch)}</span>
    </div>
  );
}

// The cue of a hold, shown only once the hold's dwell has elapsed (the dwell
// itself shows nothing new beyond the blue line, where there is one). Two holds draw it, each with
// its own clock, phase and reset:
//   - a Card's zoom-in, which ends in a layer change (wiki board-drag-interaction
//     §6.1): `cardPopInDelayMs`, `useZoomCandidatePhase`, restarted at `'dwell'`
//     by any change to the named relation, or in the Done list to the Card under the
//     cursor (`popSession.ts::zoomCandidate`);
//   - the hold on an overflow row that opens the hierarchy modal, which is no
//     layer change — the drag stays in the same Descendants layer, drawn in
//     another presentation (wiki board-drag-interaction §7.3): `modalHoldCueMs`,
//     `useModalHoldPhase`, restarted by a change to the gap, depth or side the
//     ghost holds (`popSession.ts::nextModalHold`).
// Absolutely positioned and `pointer-events-none`, the same way the
// locked-layer outline and the blue line already are, so it can never feed
// back into layout or collision. The fill bar's `animation-duration` is the
// caller's cue clock (`cueMs`, read live so the dev panel's tuning takes
// effect without a rebuild) — a static `@keyframes` (index.css) driven by
// inline style, since a Tailwind utility class can't parameterize a
// runtime duration. No explicit `key`/reset is needed: this element only
// exists while the caller's phase is `'cue'`, so a reset unmounts it and the
// *next* cue mounts a fresh instance, which is what restarts the CSS
// animation from empty. The fill bar carries `data-drag-cue`, for a test to find
// the cue by: its look is free to change.
const ZOOM_CUE_OUTLINE = 'pointer-events-none absolute inset-0 rounded-lg border-2 border-dashed border-blue-500/70';
const ZOOM_CUE_TRACK =
  'pointer-events-none absolute inset-x-0 bottom-0 h-1 overflow-hidden rounded-b-lg bg-blue-500/20';

export function ZoomCue({ cueMs }: { cueMs: number }) {
  return (
    <>
      <div className={ZOOM_CUE_OUTLINE} />
      <div className={ZOOM_CUE_TRACK}>
        <div
          data-drag-cue
          className="h-full bg-blue-500"
          style={{
            animationName: 'cue-fill',
            animationDuration: `${cueMs}ms`,
            animationTimingFunction: 'linear',
            animationFillMode: 'forwards',
          }}
        />
      </div>
    </>
  );
}
