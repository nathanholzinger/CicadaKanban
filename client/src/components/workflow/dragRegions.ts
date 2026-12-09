// The drag's region vocabulary: the boxes a drag can be in — a merged column's body,
// one sub-row of an expanded column, the Backlog or Done list, or a Card's Descendants layer — their
// kinds and parent chain, the one spelling of each region's DOM key and attributes
// (the key builders, `parseRegionKey`, `dragRegionProps`, `CARD_LIST_REGION_SELECTOR`),
// what each kind of card list is (`isCardList`, `offersNoPlacement`, `boundedByOuterBody`),
// and hit-testing by containment (`containsPoint`, `cardListAt`). Pure: it reads no
// DOM. `dragStructure.ts` resolves these regions from the live board. The drop-band
// math is `dragBands.ts`'s.
//
// A region is a bounded box, hit-tested by simple containment, nothing outside it
// (wiki board-drag-interaction §1).
//
// Each region names its parent layer in `parentRegionKey`: null for a
// column/sub-row/status list, and the containing card list for a Card's Descendants
// layer. Popping out lands there, and Board's hit test reaches only the card lists
// (`cardListAt`).
// `DragRegion` is a discriminated union on `kind`: each kind carries only
// what its kind reads, and every function downstream reads `region.kind`,
// never a key prefix.

export interface Rect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

interface RegionCommon {
  /** `column:<id>` / `subrow:<columnId>:<workphaseId>` / `status:<backlog|done>` / `descendants:<id>` — also the DOM attribute value. */
  key: string;
  rect: Rect;
  /**
   * The region element's own bounds, before `dragStructure.ts::clipToVisible`
   * clips them to a scrolling ancestor's visible box. `rect` (above) stays the clipped one,
   * for hit-testing: a band scrolled fully out of view must be neither
   * drawn nor reachable. `contentRect` is what band boundaries are measured
   * against instead, so a band's position is a fact about the region's real
   * content, never about how much of it happens to be scrolled into view.
   */
  contentRect: Rect;
  /**
   * The box the locked-context "is the cursor still inside" test and the pop-out distance
   * measure against, when that is more than `rect` (`popSession.ts::containmentRect`). A merged
   * column's and the Backlog list's is its own outer body (`boundedByOuterBody`), never clipped to
   * visible scroll, so a short list's empty space below its last card reads as still inside instead
   * of nowhere. The hierarchy modal's
   * Descendants region is its list, and its bounds the whole dialog: the header above the list
   * is not a region of its own, but a cursor over it is still in the modal. Undefined for a
   * sub-row (its own `rect` already is its full bound), the Done list, and a Card's own box.
   */
  boundsRect?: Rect;
}

// The two lists the board draws from item status, apart from its columns (wiki boards-columns-unsorted §3b).
export type StatusList = 'backlog' | 'done';

// A card-list region — a merged column's list, an expanded column's
// sub-row, or the Backlog or Done list: a flat list of Free items (Cards), the context for Free items.
// Named for the property every consumer actually tests rather than for the
// column it happens to resemble: every card list holds Free items, which are Cards. A
// workphase list, holding the Free and Active ones, has bands, a target workphase, and an
// anchor+side within-action. The Backlog list has the bands and the within-action too, and names a
// status, not a workphase. The Done list names a status too, and offers no placement (`offersNoPlacement`).
// A Descendants region holds Stubs (attached — none of that applies): a Stub
// *list*, not a card list. Board is a card list's parent layer unconditionally:
// `parentRegionKey` is always null, never a branch elsewhere has to ask.
export interface CardListRegion extends RegionCommon {
  kind: 'column' | 'subrow' | 'status';
  /** The dnd-kit droppable id a drop in this region resolves against. */
  containerId: string;
  /** The column this list is of: null for the Backlog and Done lists, which no column is. */
  columnId: string | null;
  /** The workphases the list holds: none for the Backlog and Done lists. */
  coveredWorkphaseIds: string[];
  /**
   * The workphase a non-member takes on entry — the merged column's entry
   * workphase, or the sub-row's exact one (wiki board-drag-interaction §5). Null for the
   * Backlog and Done lists, whose drop names a status.
   */
  targetWorkphaseId: string | null;
  /**
   * The status a drop here gives the item, for the Backlog and Done lists (wiki item-status §4.2).
   * Null for a workphase list, whose drop makes the item Active in its workphase. Whether the list
   * offers a placement is `offersNoPlacement`'s, never a test of this field.
   */
  statusList: StatusList | null;
  /**
   * The number of *other* cards in this column/sub-row: its rendered rows
   * without the carried item's own row, which is what the reservation needs
   * (`dragBands.ts::reservationFor`). Read straight off the DOM
   * (`data-drag-card-count`, set by the React side from the same `items`
   * array it renders) rather than inferred from `contentRect`'s height, since
   * the region's own cards aren't fixed-height (only the ghost row is —
   * `cardMetrics.ts`), so a count inferred from total height would be
   * unreliable.
   */
  cardCount: number;
  parentRegionKey: null;
}

// A Card's Descendants region: the Card's whole box on the board, or the hierarchy
// modal's list while the modal holds the layer. One per Card, never one per Stub, and
// every Card has one, a childless Card included. Reachable only as a zoom-in target
// from the card list that contains the Card (`parentRegionKey`: a column, a sub-row, or the
// Backlog or Done list), never a
// Board-layer target in its own right. It is where a Stub's drag starts and where manual
// gap + depth placement happens. Carries no workphase/card-count fields: the
// within-action reads `parentId` off the resolved placement instead of this
// region's own identity.
export interface DescendantsRegion extends RegionCommon {
  kind: 'descendants';
  /** The Card whose descendants layer this is — same id as the key's own suffix. */
  cardId: string;
  /** The card list that contains this Card (a column, sub-row, or the Backlog or Done list) — where its own pop-out lands (never Board directly). */
  parentRegionKey: string;
}

export type DragRegion = CardListRegion | DescendantsRegion;

// Whether a Descendants region is the hierarchy modal's list, drawn apart from its Card, rather
// than the Card's own box: only the modal's carries a bounds element (`boundsRect`).
export function isModalList(region: DragRegion): boolean {
  return region.kind === 'descendants' && region.boundsRect !== undefined;
}

// The one question every "which kind is this" site asks: is this a card
// list — a flat list of Free items with bands, and a workphase or a status to
// write — or not? Named by the property, so a site that
// needs a *different* property (a sortable container for `over`, say —
// which a Descendants region also has) has to say so rather than ride a
// `kind !== 'descendants'` that silently includes every kind added later. Typed by
// `kind` alone, so a structure entry that has no live rects yet
// (`dragStructure.ts::measureRegions`) can ask it too.
export function isCardList<T extends Pick<DragRegion, 'kind'>>(
  region: T,
): region is Extract<T, { kind: CardListRegion['kind'] }> {
  return region.kind === 'column' || region.kind === 'subrow' || region.kind === 'status';
}

// Whether a card list offers no placement by drag: the Done list alone. Its Free items carry no
// position and read by completion, so it has no slot to choose: its rows don't slide, its bands
// collapse to one, and a release in it names no anchor (wiki board-drag-interaction §2 rule 6 and
// wiki board-drag-interaction §5).
// The Backlog list is ordered as any column is. Every site that asks reads this, never `statusList`.
export function offersNoPlacement(region: Pick<CardListRegion, 'statusList'>): boolean {
  return region.statusList === 'done';
}

// Whether a card list's context holds over its outer body: a merged column and the Backlog list,
// each drawn as a content-sized list in a full-height body. The cursor in the empty space below the
// last card is still inside, and the carried card follows it up and down anywhere in the body, held
// back only sideways (wiki board-drag-interaction §2, §3). A sub-row's box already is its full bound.
export function boundedByOuterBody(region: Pick<CardListRegion, 'kind' | 'statusList'>): boolean {
  return region.kind === 'column' || region.statusList === 'backlog';
}

export const DRAG_REGION_ATTR = 'data-drag-region';
// Set alongside DRAG_REGION_ATTR on the same element, from the same
// `items`/`mergedItems` array the column/sub-row actually renders — the one
// place the rendered rows are already known, rather than re-deriving a count by
// walking the DOM for card-shaped children. The value is the count of *other*
// cards (`CardListRegion.cardCount`).
export const DRAG_CARD_COUNT_ATTR = 'data-drag-card-count';
// The DragOverlay's carried copy, on a Card and on the sidebar's project ghost
// alike. The E2E helper's "drag finished" wait counts it down to 0: a copy outlives
// the drag by dnd-kit's drop animation, on either surface.
// Spelled here once, so a rename on one surface can't leave the wait passing at once.
export const DRAG_OVERLAY_ATTR = 'data-drag-overlay';

// A Card's root element, with the Card's id: set on every Card the board draws (never on
// the DragOverlay's copy), whether or not the Card's root is the region. Where the
// hierarchy modal's list finds its Card, the modal being drawn apart from it.
export const DRAG_CARD_ATTR = 'data-drag-card';
// Set beside DRAG_REGION_ATTR on a region element that isn't nested in its Card: the
// Card's id. A Card's root is its own region, so the walk up the DOM finds the column
// it sits in, and the hierarchy modal is drawn apart from its Card, so it names it
// (`dragStructure.ts` finds that Card by DRAG_CARD_ATTR and walks up from there).
export const DRAG_PARENT_CARD_ATTR = 'data-drag-parent-card';
// Set on the element whose box is a Descendants region's `boundsRect`, with that region's key as
// its value: the hierarchy modal's dialog, which holds the list that is the region.
export const DRAG_BOUNDS_ATTR = 'data-drag-bounds';

// The one spelling of "register this element as a drag region." It leaves
// out DRAG_CARD_COUNT_ATTR, which only a card list's element carries, set
// alongside this. `parentCardId` only for an element outside its Card's own
// (`DRAG_PARENT_CARD_ATTR`).
export function dragRegionProps(key: string, parentCardId?: string): Record<string, string> {
  return parentCardId === undefined
    ? { [DRAG_REGION_ATTR]: key }
    : { [DRAG_REGION_ATTR]: key, [DRAG_PARENT_CARD_ATTR]: parentCardId };
}

export function columnRegionKey(columnId: string): string {
  return `column:${columnId}`;
}

export function subrowRegionKey(columnId: string, workphaseId: string): string {
  return `subrow:${columnId}:${workphaseId}`;
}

// The Backlog or Done list's region key. It names a status and exists only in the DOM and the drag layer:
// a status list is no row, so no server id is ever in it.
export function statusRegionKey(status: StatusList): string {
  return `status:${status}`;
}

// A Card's Descendants region key — the layer a Stub's drag starts in.
export function descendantsRegionKey(cardId: string): string {
  return `descendants:${cardId}`;
}

// The one reader of the formats the builders above write — never parse a
// key by hand with `startsWith`/`slice`/`split`. `id` is
// the column's, or (a Descendants key) the layer's own Card's;
// a sub-row key also names its workphase. Null for anything that isn't a
// region key.
export type ParsedRegionKey =
  | { kind: 'column' | 'descendants'; id: string }
  | { kind: 'subrow'; id: string; workphaseId: string }
  | { kind: 'status'; status: StatusList };

export function parseRegionKey(key: string): ParsedRegionKey | null {
  const [kind, id, workphaseId, ...rest] = key.split(':');
  if (!id || rest.length > 0) return null;
  if (kind === 'subrow') return workphaseId ? { kind, id, workphaseId } : null;
  if (workphaseId !== undefined) return null;
  if (kind === 'status') return id === 'backlog' || id === 'done' ? { kind, status: id } : null;
  return kind === 'column' || kind === 'descendants' ? { kind, id } : null;
}

// The Card whose Descendants layer `key` names, or null for any other key
// (or none): the "is this context a section, and whose" question the drag layer asks
// wherever it branches on it, such as `descendantsProjection.ts::advanceProjection` and
// `useBoardDnd.ts::levelsDrawnAt`.
export function descendantsCardIdOf(key: string | null): string | null {
  const parsed = key === null ? null : parseRegionKey(key);
  return parsed?.kind === 'descendants' ? parsed.id : null;
}

// Every card-list (column/sub-row/status list) region element, and nothing nested in
// one — a Card's Descendants region sits inside a column too. Positive, so a
// region kind added later isn't swept in, as it would be by an "anything but
// `descendants:`" selector.
export const CARD_LIST_REGION_SELECTOR = `[${DRAG_REGION_ATTR}^="column:"], [${DRAG_REGION_ATTR}^="subrow:"], [${DRAG_REGION_ATTR}^="status:"]`;

// Encodes the droppable id of the Backlog or Done list, which `dragStructure.ts::resolveDragStructure`
// gives that list's region as its `containerId` and `StatusColumn.tsx` registers its droppable under.
export function statusContainerId(status: StatusList): string {
  return `status::${status}`;
}

// Encodes a droppable id for an expanded column's per-workphase sub-row. Also
// the `containerId` `dragStructure.ts::resolveDragStructure` gives that
// sub-row's region, and what `BoardColumn.tsx::ExpandedSubRow` registers its
// droppable under, so the sites only have to agree once.
export function subrowContainerId(columnId: string, workphaseId: string): string {
  return `subrow::${columnId}::${workphaseId}`;
}

// Whether `point` lies inside `rect`, inclusive of the edges — the one
// containment test, used by `cardListAt` below. Also read by
// `popSession.ts` and `dragCollision.ts`.
export function containsPoint(rect: Rect, point: Point): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}

// The column, sub-row or status list containing the point: Board's own hit test, at the Board
// layer and at a Free Card's pickup (`useBoardDnd.ts::beginDragAt`). Never a
// Card's Descendants layer, which only a locked column/sub-row's *named
// relation* zooms into (`popSession.ts::namedCardCandidate`), not a hit test
// here. Null over a column's header/footer, the gaps between columns or
// sub-rows, the space below the last sub-row, or a region currently scrolled
// out of view.
export function cardListAt(regions: readonly DragRegion[], point: Point): CardListRegion | null {
  return regions.find((r): r is CardListRegion => isCardList(r) && containsPoint(r.rect, point)) ?? null;
}
