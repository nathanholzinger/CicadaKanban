// The drag's regions, read off the live DOM, in two halves: `resolveDragStructure`
// (structural, once per drag and again after a layer change) and `measureRegions`
// (live rects, per sample). The only code that reads the DOM for them; the region
// types and keys are `dragRegions.ts`'s.
//
// A Descendants region may carry a bounds element (the hierarchy modal's dialog), whose box is
// its `boundsRect`: the modal's list is the region, and the header above it is still the modal.
// A Card's own region is its root element; the modal's list is drawn apart from its Card, so it
// names the Card (`DRAG_PARENT_CARD_ATTR`) and its column is read off the Card's element.
//
// Unsorted, a broken column, an expanded column's outer wrapper, a column's
// header/footer, the Backlog and Done lists' headers, the gaps between columns and between sub-rows, and the space below
// the last sub-row register no region (wiki board-drag-interaction §1): they are
// nowhere. At Board layer no drag enters them and a release there writes nothing. A
// locked drag is in its own context wherever the cursor is: over them it holds that
// context until the pop-out clock or distance pops it out, and a release before then
// commits that context's within-action (`placement.ts::placementRegion`). A sub-row
// (or a Card) is additionally clipped to its column's visible scroll box: one
// scrolled fully out of view registers no region at all until it scrolls back in.

import {
  DRAG_BOUNDS_ATTR,
  DRAG_CARD_ATTR,
  DRAG_CARD_COUNT_ATTR,
  DRAG_PARENT_CARD_ATTR,
  DRAG_REGION_ATTR,
  boundedByOuterBody,
  isCardList,
  parseRegionKey,
  statusContainerId,
  subrowContainerId,
  type CardListRegion,
  type DescendantsRegion,
  type DragRegion,
  type ParsedRegionKey,
  type Rect,
} from './dragRegions';

// Column-shape data: `resolveDragStructure`'s own input shape.
export interface DropColumn {
  id: string;
  broken: boolean;
  displayMode: 'merged' | 'expanded';
  entryWorkphaseId: string;
  subRows: Array<{ workphase: { id: string } }>;
}

// Everything about a region except its *live* geometry
// and card count: which element it is, its kind and parent chain, its
// scrolling ancestor (if any), and — column/sub-row only — the workphase
// facts derived from the column definitions. None of this changes for the
// life of a single drag except across a layer change, when a ghost
// migrating lists can remount the DOM underneath a cached element
// reference, or the hierarchy modal opens and takes the layer's key from its
// Card — the reason `resolveDragStructure` below runs again after one, and
// whenever `hasDetachedElements`/`hasNewRegionElements` find a change that
// landed later, not only at drag start.
//
// A structure entry is exactly its region minus the live facts, plus the
// DOM handles those are read from (kept under one `dom` key so the facts
// can be split off with a single rest) — `measureRegions` builds a region
// by spreading the entry and adding geometry, never by re-listing each kind's
// fields. A kind added later gets its region for free once it has a resolver.
interface DomHandles {
  element: HTMLElement;
  scrollAncestor: HTMLElement | null;
  /** A Descendants region's bounds element (`DRAG_BOUNDS_ATTR`), if it has one. */
  bounds: HTMLElement | null;
}
type LiveFacts = 'rect' | 'contentRect' | 'boundsRect';
type CardListStructure = { dom: DomHandles } & Omit<CardListRegion, LiveFacts | 'cardCount'>;
type DescendantsStructure = { dom: DomHandles } & Omit<DescendantsRegion, LiveFacts>;
export type DragStructure = readonly (CardListStructure | DescendantsStructure)[];

// Resolves every `[data-drag-region]` element under `root` into its
// structural facts, joined with the column definitions for the workphase
// ones. Called once per drag (`handleDragStart`) and again after each
// layer change — never per pointer sample; `measureRegions` below is the
// per-sample half.
//
// `isValidCard` decides per Card whether *this* drag can target it at all;
// false skips its `descendants:` element the same way an unresolvable column
// key already does (`descendantsStructure`). Omitted, only the origin's own
// Card resolves, so a test fixture that passes neither sees only the card
// lists.
//
// `originCardId`: the Stub drag's own containing Card, if this drag started
// as one — undefined for a Free Card drag. Its `descendants:` region
// resolves regardless of `isValidCard`: a Stub's drag must be able to
// zoom back into its own Card even when that Card wouldn't be a valid
// *target* for it.
export function resolveDragStructure(
  root: ParentNode,
  columns: readonly DropColumn[],
  isValidCard?: (cardId: string) => boolean,
  originCardId?: string,
): DragStructure {
  const byId = new Map(columns.map(c => [c.id, c]));
  // Every rendered Card is a Descendants region, and only the hierarchy modal's list has a bounds
  // element, so they are read once for the whole resolve and each region looks its own up.
  const boundsByKey = boundsElements(root);
  const structure: (CardListStructure | DescendantsStructure)[] = [];
  for (const el of regionElements(root)) {
    const key = el.getAttribute(DRAG_REGION_ATTR);
    const parsed = key ? parseRegionKey(key) : null;
    if (!key || !parsed) continue;
    const scrollAncestor = findVerticalScrollAncestor(el, root);
    const dom = {
      element: el,
      scrollAncestor,
      bounds: parsed.kind === 'descendants' ? (boundsByKey.get(key) ?? null) : null,
    };
    const record =
      parsed.kind === 'descendants'
        ? descendantsStructure(parsed.id, key, dom, findParentRegionKey(el, root), isValidCard, originCardId)
        : cardListStructure(parsed, key, dom, byId);
    if (record) structure.push(record);
  }
  return structure;
}

// The live half: a region's rect, content rect and bounds rect, and (card lists only)
// card count — the facts that can change on every pointer sample
// (the ghost's insertion can change a body's height mid-drag, or move
// which list carries the count at all), read fresh against the
// structure's cached element references. `scope` is the pop machine's
// current `contextKey` — only the region matching it and that region's
// own children (`parentRegionKey === scope`) are worth reading at all,
// since nothing else is reachable from where the drag currently is (Board
// never reads a Descendants region; a locked column never reads another
// column's). At Board (`scope: null`) that's every card list (a column, a sub-row, or the Backlog
// or Done list), none of which ever carry a non-null `parentRegionKey`. A region whose
// element sits inside a vertically scrolling ancestor (a sub-row, inside
// its column's `overflow-y-auto` body — a Card is one too) is clipped to
// that ancestor's own visible box — scrolled fully out of view, it yields
// no region at all.
export function measureRegions(structure: DragStructure, scope: string | null): DragRegion[] {
  const regions: DragRegion[] = [];
  for (const s of structure) {
    if (s.key !== scope && s.parentRegionKey !== scope) continue;
    const { dom, ...facts } = s;
    const contentRect = paintedRect(dom.element);
    // Also the `boundsRect` source below: this expects the scroll ancestor of a
    // list bounded by its outer body, already resolved for clipping, to be that
    // outer body.
    const scrollAncestorRect = dom.scrollAncestor ? paintedRect(dom.scrollAncestor) : null;
    const rect = scrollAncestorRect ? clipToVisible(contentRect, scrollAncestorRect) : contentRect;
    if (!rect) continue;
    if (!isCardList(facts)) {
      const boundsRect = dom.bounds ? paintedRect(dom.bounds) : undefined;
      regions.push({ ...facts, rect, contentRect, ...(boundsRect ? { boundsRect } : {}) });
      continue;
    }
    // A card list's two live facts beyond geometry: its rendered card count
    // and, for a list bounded by its outer body (`dragRegions.ts::boundedByOuterBody`), that bound.
    const boundsRect = boundedByOuterBody(facts) ? (scrollAncestorRect ?? contentRect) : undefined;
    regions.push({ ...facts, rect, contentRect, cardCount: cardCountOf(dom.element), boundsRect });
  }
  return regions;
}

// How wide the board draws a Card, read off its own element (`DRAG_CARD_ATTR`), which is there
// whether or not its hierarchy modal holds its rows. Null for a Card the board doesn't draw.
export function cardWidthOf(root: ParentNode, cardId: string): number | null {
  const width = root.querySelector<HTMLElement>(`[${DRAG_CARD_ATTR}="${cardId}"]`)?.getBoundingClientRect().width;
  return width ? width : null;
}

// Every element registered as a drag region under `root` — the one query
// `resolveDragStructure` reads and `hasNewRegionElements` compares against.
export function regionElements(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`[${DRAG_REGION_ATTR}]`)];
}

// Whether React has remounted any element `structure` cached since it was
// resolved. A detached element measures as an empty box, so `measureRegions`
// would drop its region without a sound; the caller re-resolves instead.
export function hasDetachedElements(structure: DragStructure): boolean {
  return structure.some(
    s =>
      !s.dom.element.isConnected || s.dom.scrollAncestor?.isConnected === false || s.dom.bounds?.isConnected === false,
  );
}

// The elements a Descendants region's bounds are read from (`DRAG_BOUNDS_ATTR`), by the key of the
// region each is marked for. The first in document order wins a key, as a query for that key would.
function boundsElements(root: ParentNode): Map<string, HTMLElement> {
  const byKey = new Map<string, HTMLElement>();
  for (const el of root.querySelectorAll<HTMLElement>(`[${DRAG_BOUNDS_ATTR}]`)) {
    const key = el.getAttribute(DRAG_BOUNDS_ATTR);
    if (key && !byKey.has(key)) byKey.set(key, el);
  }
  return byKey;
}

// The other half of the same staleness check: whether a region element has
// mounted since the structure was resolved. `seen` is every region element
// present at that resolve (`regionElements`), including the ones that
// resolved to nothing (an invalid Card), so those don't read as new on every
// sample. A layer change re-resolves *before* React renders the layer it
// entered, so an element that mounts because of it lands after it: the
// hierarchy modal's list, mounted by the hold that opens it, is the layer's
// region from then on.
export function hasNewRegionElements(root: ParentNode, seen: ReadonlySet<Element>): boolean {
  return regionElements(root).some(el => !seen.has(el));
}

// Reads a DOMRect's fields into a plain object — a real DOMRect's fields
// are accessor properties on its prototype, not its own enumerable ones,
// so `{ ...domRect }` silently drops every one of them — a sub-row region
// would resolve with `left`/`right`/`width` missing, and no point could
// ever match it. Every `Rect` downstream of this (clipped, or read by
// `paintedRect`) is a plain object, so nothing else in this module has to
// remember the hazard.
function toRect(domRect: DOMRect): Rect {
  const { top, left, right, bottom, width, height } = domRect;
  return { top, left, right, bottom, width, height };
}

// Clips `rect` vertically to `bounds` (a scrolling ancestor's own visible
// box) — null when nothing of it remains visible. Horizontal is left
// alone: the clip is vertical only, so a column partly scrolled out of view sideways keeps its full width.
export function clipToVisible(rect: Rect, bounds: Rect): Rect | null {
  const top = Math.max(rect.top, bounds.top);
  const bottom = Math.min(rect.bottom, bounds.bottom);
  if (bottom <= top) return null;
  return { top, bottom, left: rect.left, right: rect.right, width: rect.width, height: bottom - top };
}

// The element's painted box, for every region kind. A Card's region rect is read by
// `popSession.ts::containmentRect` (the locked-context "still inside" test) and
// `dragOverlayGeometry.ts::clampToCurrentContext` (the overlay clamp); both want where
// the Card is drawn right now, a sortable shuffle's transform included. The Done list's
// zoom-in candidate is the Card whose rect holds the cursor (`popSession.ts::zoomCandidate`),
// and its rows never slide; every other list's is `dragCollision.ts::dropAnchorFor`'s named
// relation, chosen by no rect test. So nothing needs the transform backed out.
function paintedRect(el: HTMLElement): Rect {
  return toRect(el.getBoundingClientRect());
}

// A Card's Descendants region's structural identity.
// No `isValidCard`, an id it says is invalid for this drag, or no
// resolvable parent region resolves to nothing at all: an invalid target
// (Cycle-forming, Depth-capped) is never a zoom-in candidate, with no
// separate check (wiki board-drag-interaction §3.2). The one exception is
// the Stub drag's own containing Card (`originCardId`): its region always
// resolves, since a Stub starts there and must be able to zoom back into
// its own Card even when that Card isn't a valid *target* for it.
function descendantsStructure(
  cardId: string,
  key: string,
  dom: DomHandles,
  parentRegionKey: string | null,
  isValidCard: ((cardId: string) => boolean) | undefined,
  originCardId: string | undefined,
): DescendantsStructure | null {
  if (!parentRegionKey) return null;
  if (cardId !== originCardId && !isValidCard?.(cardId)) return null;
  return { dom, key, kind: 'descendants', cardId, parentRegionKey };
}

// The card count a card list's own element carries
// (DRAG_CARD_COUNT_ATTR, set by the React side) — 0 when absent rather than
// NaN, so an element without the attribute (a test fixture) degrades to
// "empty region" instead of poisoning every downstream arithmetic comparison.
function cardCountOf(el: HTMLElement): number {
  const raw = el.getAttribute(DRAG_CARD_COUNT_ATTR);
  const parsed = raw === null ? NaN : Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

// The region that contains a Card — its card list (a column, a sub-row, or the Backlog or Done list) — walking up the DOM
// from the Card's element to the nearest ancestor that also carries
// `[data-drag-region]`. A Descendants region on the Card's own root walks up
// from `el`; one that names its Card (`DRAG_PARENT_CARD_ATTR`: the hierarchy
// modal's list, drawn apart from its Card) walks up from the Card's element
// instead, found by `DRAG_CARD_ATTR`. Safe as a simple walk
// (never has to consider a *second* card in between): only a top-level,
// still-Free Card registers a region at all (an already-attached Stub's row
// carries no `[data-drag-region]`), so nothing nests a Card's region inside
// another one. No parent found (a Card rendered outside any registered
// region, such as in Unsorted, or a named Card that isn't drawn) means no
// region at all — same as an id `isValidCard` rejects.
function findParentRegionKey(el: HTMLElement, root: ParentNode): string | null {
  const namedCardId = el.getAttribute(DRAG_PARENT_CARD_ATTR);
  const cardEl = namedCardId === null ? el : root.querySelector<HTMLElement>(`[${DRAG_CARD_ATTR}="${namedCardId}"]`);
  for (let node = cardEl?.parentElement ?? null; node && node !== root; node = node.parentElement) {
    const key = node.getAttribute(DRAG_REGION_ATTR);
    if (key) return key;
  }
  return null;
}

// The nearest ancestor that scrolls vertically, bounded to `root` — never
// reaching past it to the document's own scrolling element, whatever a real
// browser's default there happens to compute to. Every column/sub-row
// region sits inside its column body's own `overflow-y-auto`, so this
// always finds that one.
function findVerticalScrollAncestor(el: HTMLElement, root: ParentNode): HTMLElement | null {
  for (let node = el.parentElement; node && node !== root; node = node.parentElement) {
    const overflowY = getComputedStyle(node).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') return node;
  }
  return null;
}

// A card list's structural identity, from its parsed key — the kinds
// share everything but the workphase facts, which is exactly what each
// literal below is left spelling. The Backlog and Done lists are no column's and hold no workphase.
function cardListStructure(
  parsed: ParsedRegionKey,
  key: string,
  dom: DomHandles,
  columns: Map<string, DropColumn>,
): CardListStructure | null {
  if (parsed.kind === 'status') {
    return {
      dom,
      key,
      kind: 'status',
      columnId: null,
      parentRegionKey: null,
      containerId: statusContainerId(parsed.status),
      coveredWorkphaseIds: [],
      targetWorkphaseId: null,
      statusList: parsed.status,
    };
  }
  if (parsed.kind === 'descendants') return null;
  const columnId = parsed.id;
  const column = columns.get(columnId);
  if (!column || column.broken) return null;
  const covered = column.subRows.map(r => r.workphase.id);
  const base = { dom, key, columnId, parentRegionKey: null, statusList: null } as const;
  if (parsed.kind === 'column' && column.displayMode === 'merged') {
    return {
      ...base,
      kind: 'column',
      containerId: column.id,
      coveredWorkphaseIds: covered,
      targetWorkphaseId: column.entryWorkphaseId,
    };
  }
  if (parsed.kind === 'subrow' && covered.includes(parsed.workphaseId)) {
    const { workphaseId } = parsed;
    return {
      ...base,
      kind: 'subrow',
      containerId: subrowContainerId(columnId, workphaseId),
      coveredWorkphaseIds: [workphaseId],
      targetWorkphaseId: workphaseId,
    };
  }
  return null;
}
