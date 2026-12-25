// Folding an item write's response into the board's item state
// (wiki positioning §8): apply the reindexed pairs, upsert the written row (its status, workphase
// and tracking held to a later-sent write's), clear its pending placement, and run the inversion tripwire
// (wiki board-drag-interaction §10). Every item-write path goes through
// `completeItemWrite`. The state it folds into, `ItemListState` (items,
// placements, inversions), is defined here too, with `EMPTY_ITEM_LIST_STATE`
// and `withPlacement`. Pure; reads `itemListOps.ts`'s placements and
// `lib/hierarchy.ts::byPositionThenCreatedAt`, and `itemListOps.ts` never reads it.

import type { Item } from '../../types';
import type { ItemWriteResponse } from '../../api/items';
import { byPositionThenCreatedAt } from '../../lib/hierarchy';
import { applyWriteResponse, recordSet, setLater } from '../../lib/positionedWrite';
import {
  NO_PLACEMENTS,
  applyPlacements,
  drawnHoldsNoPosition,
  renderedIsStub,
  type Placement,
  type Placements,
} from './itemListOps';

// The board-wide rendered order of Free, positioned items — what the ordinal
// preview makes a claim about. Positions compare workflow-wide, so the
// claim "X sits right after A" holds across the whole loaded set, not just
// one column. An item that holds no position as drawn (`itemListOps.ts::drawnHoldsNoPosition`), or
// one whose row has none, makes no ordering claim and is left out. So is a Card that
// previews attaching, once it does: its position is about to stop being
// comparable to anything, exactly like a Done item's, and the tripwire
// (findInversion) must not judge it against a scale it's leaving.
export function freeItemOrder(items: readonly Item[], placements: Placements): string[] {
  const sorted = items
    .filter(i => !renderedIsStub(i, placements) && !drawnHoldsNoPosition(i, placements) && i.position !== null)
    .sort(byPositionThenCreatedAt);
  return applyPlacements(sorted, placements).map(i => i.id);
}

export interface Inversion {
  itemId: string;
  expected: string[];
  actual: string[];
}

// The inversion tripwire: after a correctly reconciled response the position
// sort should reproduce exactly the order the preview drew. Compares the two
// sequences over the ids they share (an item that left the positioned set —
// moved to done — makes no claim either way).
export function findInversion(
  before: readonly string[],
  after: readonly string[],
): Pick<Inversion, 'expected' | 'actual'> | null {
  const common = new Set(before.filter(id => after.includes(id)));
  const expected = before.filter(id => common.has(id));
  const actual = after.filter(id => common.has(id));
  return expected.every((id, i) => id === actual[i]) ? null : { expected, actual };
}

export interface ItemListState {
  items: Item[];
  placements: Placements;
  /** Every inversion the tripwire has caught this session; surfaced by the dev/test panel. */
  inversions: readonly Inversion[];
  /**
   * Which write last set each row's status, workphase and tracking, by the number it was sent with
   * (`withPlacedFields`). They are set together, so one record holds all three.
   */
  placedBy: ReadonlyMap<string, number>;
}

export const EMPTY_ITEM_LIST_STATE: ItemListState = {
  items: [],
  placements: NO_PLACEMENTS,
  inversions: [],
  placedBy: new Map(),
};

export function withPlacement(state: ItemListState, itemId: string, placement: Placement | null): ItemListState {
  const placements = new Map(state.placements);
  if (placement) placements.set(itemId, placement);
  else placements.delete(itemId);
  return { ...state, placements };
}

// A write answers with the written row alone. It no longer moves its attached descendants: an Attached item
// holds no workphase and reads its parent's status on every read (wiki item-status §5), so nothing here
// copies the written row's fields onto them. Their `effectiveStatus` stays what the last read gave, and the
// board draws none of them by it: it works each Stub's out from the statuses it holds
// (`effectiveStatusReaders.ts::effectiveStatusReader`), the written row's new one included.
//
// Status and workphase currency follow position currency (wiki positioning §8). `placedBy` says which write
// last set each row's status, workphase and tracking, and an answer for write `sent` that lands after a
// later-sent write set the written row's leaves them as they are, with the `completedAt` its status stamped:
// an older answer carries stale ones, and the Done list is ordered by completion. The tracking goes with
// them, since naming a workphase saves Workflow and Quick clears the workphase (wiki item-status §4.7), and
// it decides the workphase the board draws an item under (`itemListOps.ts::renderedWorkphaseId`). Only a
// write that changes one of the three sets it, recorded as `sent`'s; a written row that already holds the
// answer's claims nothing. An answer with no `sent` is the latest write there is, and records nothing.
function withPlacedFields(
  state: ItemListState,
  after: Item[],
  id: string,
  sent: number | undefined,
): Pick<ItemListState, 'items' | 'placedBy'> {
  const unchanged = { items: after, placedBy: state.placedBy };
  const was = state.items.find(i => i.id === id);
  const written = after.find(i => i.id === id);
  if (!written) return unchanged;
  const later = sent === undefined ? new Set<string>() : setLater(state.placedBy, sent, state.placedBy.keys());
  if (later.has(id)) {
    const { workphaseId, status, trackingMode, effectiveStatus, completedAt } = was ?? written;
    return {
      items: after.map(i =>
        i.id === id ? { ...i, workphaseId, status, trackingMode, effectiveStatus, completedAt } : i,
      ),
      placedBy: state.placedBy,
    };
  }
  const samePlacing =
    was &&
    was.workphaseId === written.workphaseId &&
    was.status === written.status &&
    was.trackingMode === written.trackingMode;
  if (sent === undefined || samePlacing) return unchanged;
  const placedBy = new Map(state.placedBy);
  recordSet(placedBy, sent, [id]);
  return { items: after, placedBy };
}

// A write's response, in reconciliation order: apply the reindex
// collection, assign the written item, clear its pending placement, then
// check for an inversion — the check runs on a list where the item is an
// ordinary positioned row. Re-sorting is implicit: render order is
// derived from `position` every render, so applying the rows *is* the
// re-sort (nothing is rebuilt when nothing changed). The tripwire
// only fires for a write the board previewed; a Sheet edit that reassigns a
// position made no ordinal claim.
//
// `newer` names the rows whose position a later-sent write has already set, which this response, an older
// one, must leave as they are (`lib/positionedWrite.ts::positionRecord`, which the caller asks). `sent` is
// the number the write was sent with, which a row's status, workphase and tracking are held to the same way
// (`withPlacedFields`, over `state.placedBy`).
//
// Only the written row is upserted (`lib/positionedWrite.ts::applyWriteResponse`), its status, workphase
// and tracking held to a later-sent write's (`withPlacedFields`).
//
// `recorded` is the exact placement object `writes.begin` stashed when this
// write started (undefined for a write that was never placement-tracked —
// a Sheet PUT, an inline create, a child create). Clearing the placement
// and running the tripwire only happens when the item's *current*
// placement is still that same object, by reference — not mere presence —
// so a placement written after this write began (a re-drag's live ghost, a
// different write's own marker) is left untouched: this write isn't the
// one that owns it. Without this, a response landing mid-re-drag would
// clear the live ghost and log a false inversion, and an unrelated write
// (a Sheet PUT) would clear a pending marker it never recorded.
export function completeItemWrite(
  state: ItemListState,
  response: ItemWriteResponse,
  recorded?: Placement | null,
  newer?: ReadonlySet<string>,
  sent?: number,
): ItemListState {
  const { items, placedBy } = withPlacedFields(
    state,
    applyWriteResponse(state.items, response, newer),
    response.id,
    sent,
  );
  if (recorded === undefined || state.placements.get(response.id) !== recorded) {
    return { ...state, items, placedBy };
  }

  const before = freeItemOrder(state.items, state.placements);
  const next = withPlacement({ ...state, items, placedBy }, response.id, null);
  const inversion = findInversion(before, freeItemOrder(next.items, next.placements));
  if (!inversion) return next;
  return { ...next, inversions: [...state.inversions, { itemId: response.id, ...inversion }] };
}
