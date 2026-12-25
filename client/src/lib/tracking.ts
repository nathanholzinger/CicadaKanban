// How an item is tracked in effect (wiki item-status §2.3): an Attached item by Quick, whatever it's saved as,
// and a Free item by its saved choice, except by Quick when its workflow has no workphase. The board's copy of
// `server/src/lib/itemWriteRules.ts::trackingInEffect`. Every item a board holds is in a project that uses the
// board's workflow, so the server's case of an item with no workflow is the workflow with no workphase here.
// The caller says whether the item is attached, so the board can pass it as drawn
// (`components/workflow/itemListOps.ts::renderedWorkphaseId`). Never stored: `trackingMode` holds the saved
// choice. Pure.

import type { TrackingMode } from '../types';

export function trackingInEffect(
  item: { attached: boolean; trackingMode: TrackingMode },
  workflowHasWorkphase: boolean,
): TrackingMode {
  return item.attached || !workflowHasWorkphase ? 'quick' : item.trackingMode;
}
