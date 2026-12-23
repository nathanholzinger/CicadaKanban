// Test fixtures for drag geometry, shared by the drag tests (regions, the pop machine,
// band resolution, placement): the `Rect`, the two region shapes, the three `origin`
// shapes, the item a request reads, a board's columns, the DOM elements a region is read from, a whole drag
// session, and the board's pickup. One place for each shape, so a new field lands in one fixture rather than
// in every test.

import type { Item, ItemStatus, TrackingMode } from '../types';
import type { CardListRegion, DescendantsRegion, Rect } from '../components/workflow/dragRegions';
import type { DropColumn } from '../components/workflow/dragStructure';
import { descendantsRegionKey, dragRegionProps, parseRegionKey } from '../components/workflow/dragRegions';
import {
  NO_PLACEMENTS,
  getAttachedChildrenFrom,
  type Placement,
  type Placements,
} from '../components/workflow/itemListOps';
import type { DragSession } from '../components/workflow/DragSessionContext';
import { classifyDragTargets } from '../components/workflow/dragClassification';
import { dragStartFor, type DragStart } from '../components/workflow/dragPickup';
import { startPopSession } from '../components/workflow/popSession';
import { makeItem } from './itemFixture';

export function rect(left: number, top: number, width: number, height: number): Rect {
  return { left, top, width, height, right: left + width, bottom: top + height };
}

// A card-list (column/sub-row/status list) region keyed the way the board keys them
// (`kind` inferred from the key's own prefix, so no existing call site has
// to name it); the workphase facts default to one covered workphase named
// after the key, and a status list's to none. `contentRect` defaults to the same rect (no clipping — the
// common case a geometry-only test wants); `cardCount` defaults to 2, the
// "normal" band shape, so a fixture that doesn't care about the
// single-band/one-card exceptions doesn't have to spell it out;
// `parentRegionKey` is always null — Board is every card list's parent.
export function region(key: string, r: Rect, overrides: Partial<CardListRegion> = {}): CardListRegion {
  const parsed = parseRegionKey(key);
  if (parsed?.kind === 'status') {
    return {
      key,
      kind: 'status',
      containerId: key,
      rect: r,
      contentRect: r,
      columnId: null,
      coveredWorkphaseIds: [],
      targetWorkphaseId: null,
      statusList: parsed.status,
      cardCount: 2,
      parentRegionKey: null,
      ...overrides,
    };
  }
  return {
    key,
    kind: parsed?.kind === 'subrow' ? 'subrow' : 'column',
    containerId: key,
    rect: r,
    contentRect: r,
    columnId: parsed?.kind === 'descendants' || parsed === null ? key : parsed.id,
    coveredWorkphaseIds: ['wp-' + key],
    targetWorkphaseId: 'wp-' + key,
    statusList: null,
    cardCount: 2,
    parentRegionKey: null,
    ...overrides,
  };
}

// A Card's Descendants region, the Card's whole box. `parentRegionKey` is the key of the
// card list the Card sits in, in the `region()` fixture's own key convention.
export function descendantsRegion(
  cardId: string,
  r: Rect,
  parentRegionKey: string,
  overrides: Partial<DescendantsRegion> = {},
): DescendantsRegion {
  return {
    key: descendantsRegionKey(cardId),
    rect: r,
    contentRect: r,
    kind: 'descendants',
    cardId,
    parentRegionKey,
    ...overrides,
  };
}

// The `origin` shapes, where the drag genuinely started: a Free Active Card's
// own workphase, a Free Backlog or Done Card's status, or a Stub's own real parent. All always at
// `slot: 'existing'` — the only slot an `origin` is ever built with (a placement can name any slot; an
// origin never has to, since it's read, never assigned to render a live position).
export function freeOrigin(workphaseId: string): Placement {
  return { workphaseId, status: 'active', slot: 'existing' };
}

export function statusOrigin(status: 'backlog' | 'done'): Placement {
  return { status, slot: 'existing' };
}

export function stubOrigin(parentId: string): Placement {
  return { parentId, slot: 'existing' };
}

// The `item` argument of `toRequest`: the status, workphase and Tracking choice the carried item holds, a Free
// Active one on `workphaseId`, saved as Workflow, unless `status` or `trackingMode` says otherwise.
export function carriedItem(
  workphaseId: string | null,
  status: ItemStatus = 'active',
  trackingMode: TrackingMode = 'workflow',
): Pick<Item, 'workphaseId' | 'status' | 'trackingMode'> {
  return { workphaseId, status, trackingMode };
}

// A drag session as the board holds it: a Free Card carried in no context on `todo`, the workflow's first
// workphase, classified over a tree of itself alone, with nothing in flight and no branch. `overrides`
// replace any field; a test that reads the tree classifies its own (`classifyDragTargets`).
export function makeDragSession(overrides: Partial<DragSession> = {}): DragSession {
  const activeItem = overrides.activeItem ?? makeItem('carried');
  return {
    activeItem,
    firstWorkphaseId: 'todo',
    classification: classifyDragTargets(activeItem.id, [activeItem], 5),
    pop: startPopSession(null),
    priorPlacement: null,
    origin: freeOrigin('todo'),
    containingCardId: null,
    projection: null,
    entryPlacementHeld: false,
    branch: null,
    ...overrides,
  };
}

// The item depth cap a pickup classifies its targets under.
const PICKUP_DEPTH_CAP = 4;

// The board's pickup of `id` (`dragPickup.ts::dragStartFor`), over `items` and the writes still in flight, with
// the placement-aware attached children the board hands it. `firstWorkphaseId` is the workflow's first
// workphase, or null for a workflow with none. Null when no drag starts from `id`.
export function pickup(
  id: string,
  items: readonly Item[],
  firstWorkphaseId: string | null,
  placements: Placements = NO_PLACEMENTS,
): DragStart | null {
  return dragStartFor(id, items, placements, firstWorkphaseId, PICKUP_DEPTH_CAP, parentId =>
    getAttachedChildrenFrom(items, parentId, placements),
  );
}

// A merged column covering the given workphases — override any field,
// including `subRows` (for an expanded column), for a differently-shaped board fixture.
export function column(id: string, workphaseIds: string[], overrides: Partial<DropColumn> = {}): DropColumn {
  return {
    id,
    broken: false,
    displayMode: 'merged',
    entryWorkphaseId: workphaseIds[0],
    subRows: workphaseIds.map(w => ({ workphase: { id: w } })),
    ...overrides,
  };
}

// Makes `el` report `r` as its measured rect; jsdom lays nothing out.
export function mockRect(el: HTMLElement, r: Rect): void {
  Object.defineProperty(el, 'getBoundingClientRect', { value: () => ({ ...r, x: r.left, y: r.top }) });
}

// A DOM element registered as a drag region the way a board registers one
// (`dragRegionProps`), for the tests that read the live DOM. `r`, when given, is
// the rect it measures; `children` nest inside it.
export function regionEl(key: string, r?: Rect, ...children: HTMLElement[]): HTMLElement {
  const el = document.createElement('div');
  for (const [name, value] of Object.entries(dragRegionProps(key))) el.setAttribute(name, value);
  if (r) mockRect(el, r);
  el.append(...children);
  return el;
}
