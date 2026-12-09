// The board's root element: the scroll row that holds every column, the drag's regions are read under it,
// and the drag's tier and outline colors reach its rows from it as CSS custom properties (the dev/test panel
// changes them without a rebuild). It reads the drag session and the tuning from their contexts, so it draws
// inside both providers, and carries the drag's state as `data-drag-*` attributes for tests.

import type { CSSProperties, ReactNode, Ref } from 'react';
import { useDragSession } from './workflow/DragSessionContext';
import { useDragTuning } from './workflow/DragTuningContext';
import { popState } from './workflow/popSession';
import { tierVars } from './dragChrome';

interface BoardDragRootProps {
  ref: Ref<HTMLDivElement>;
  children: ReactNode;
}

export default function BoardDragRoot({ ref, children }: BoardDragRootProps) {
  const session = useDragSession();
  const tuning = useDragTuning();
  // The tiers' opacities and the active-context outline reach the drag chrome
  // (`dragChrome.tsx`, which every Card and Stub row draws) as CSS custom
  // properties.
  const overlayVars = {
    ...tierVars({
      anchor: tuning.overlayAnchorOpacity,
      neither: tuning.overlayNeitherOpacity,
      ghost: tuning.overlayGhostOpacity,
    }),
    '--active-context-outline': tuning.activeContextOutlineColor,
  } as CSSProperties;

  // data-drag-state / data-drag-context / data-drag-band: the pop
  // machine's state, for tests.
  // data-drag-zoom-candidate / data-drag-zoom-phase: the card
  // a zoom-in hold is on (the one the blue line names, or in the
  // Done list the one under the cursor), and which stage of the
  // hold it's in — a test surface.
  // `hover.phase` is only ever set by this candidate kind (a
  // Board-layer band hover never sets it), so gating on it
  // also tells the two `hover` shapes apart.
  // data-drag-projection: the Descendants layer's own live
  // tab state ("<gap>:<depth>:<valid>") — a test surface.
  // Undefined whenever the drag isn't currently locked at a
  // `descendants:` context (`session.projection` is null
  // then too).
  // data-drag-modal-hold: the hold that opens the hierarchy
  // modal ("<overflow row owner id>:<dwell|cue>") — a test
  // surface, undefined while none runs.
  return (
    <div
      ref={ref}
      style={overlayVars}
      data-drag-state={session ? popState(session.pop) : undefined}
      data-drag-context={session?.pop.contextKey ?? undefined}
      data-drag-band={session?.pop.hover?.band ?? undefined}
      data-drag-zoom-candidate={session?.pop.hover?.phase ? session.pop.hover.regionKey : undefined}
      data-drag-zoom-phase={session?.pop.hover?.phase}
      data-drag-projection={
        session?.projection
          ? `${session.projection.gap}:${session.projection.depth}:${session.projection.valid}`
          : undefined
      }
      data-drag-modal-hold={
        session?.pop.modalHold ? `${session.pop.modalHold.ownerId}:${session.pop.modalHold.phase}` : undefined
      }
      className="flex min-h-0 flex-1 items-stretch gap-4 overflow-x-auto pb-4"
    >
      {children}
    </div>
  );
}
