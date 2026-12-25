// Draggable card. isGhostLike renders the in-list ghost (and, ordinarily,
// the DragOverlay copy too) as shortCard for the drag's duration. While
// locked at a Card's Descendants layer, the DragOverlay copy is a Stub row
// instead (`overlayForm`/`overlayWidthPx`, from
// `placement.ts::overlayFormFor`, `dragOverlayGeometry.ts::overlayShapeFor`
// via `useBoardDnd.ts`) — rendered by *this
// same component instance*, not a separate one `BoardView.tsx` swaps in:
// dnd-kit measures the DragOverlay's child once, on its own mount, and
// never re-attaches that measurement if a *different* component type takes
// its place (its ResizeObserver is left watching a node that's already
// been removed) — so the Stub form has to be this component changing its
// own rendered shape in place, the same way the shortCard/full-card switch
// below does. The Stub tier's own rows (StubBody, AttachedChildRow) live in
// StubRows.tsx, and the drag-time chrome this and they share (useItemRow,
// DropSideIndicator, ZoomCue) in dragChrome.tsx. The Card's root element is
// its Descendants region (`dragRegions.ts`): every Card is one, a childless
// Card included. The carried copy says what its branch holds on a second line
// under its box, in either form (`dragChrome.tsx::CarriedBranchLine`).

import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useLayoutEffect, useState } from 'react';
import type { Item, ItemType } from '../types';
import { PILL_DEPTH, depthLabel } from './item-detail/pillUtils';
import TypePill from './item-detail/TypePill';
import { DRAG_CARD_ATTR, descendantsRegionKey, dragRegionProps } from './workflow/dragRegions';
import type { CarriedBranch } from '../lib/hierarchyPlacement';
import { hierarchyRows, sectionEntries } from './workflow/descendantsSection';
import { parentOpinionOf } from './workflow/itemListOps';
import { useHierarchyModal } from './workflow/HierarchyModalContext';
import { useCardExpansion } from './workflow/CardExpansionContext';
import { SHORT_CARD_HEIGHT_PX, STUB_ROW_BOX_CLASS, descendantsIndentPx } from './cardMetrics';
import type { OverlayForm } from './workflow/placement';
import {
  useDragSession,
  useIsLockedAtCard,
  useZoomCandidatePhase,
  type DescendantsProjection,
} from './workflow/DragSessionContext';
import { useDragTuning } from './workflow/DragTuningContext';
import {
  ACTIVE_CONTEXT_OUTLINE,
  CarriedBranchLine,
  DropSideIndicator,
  INVALID_PLACEMENT_CLASS,
  ZoomCue,
  useItemRow,
} from './dragChrome';
import { SectionRows, StubBody } from './StubRows';
import { ItemCheckbox } from './ItemCheckbox';
import type { CardListRenderProps } from './CardList';

const CARD_BASE =
  'hover:bg-zinc-750 relative cursor-grab rounded-lg border border-zinc-700/50 bg-zinc-800 p-3 transition-colors duration-150 hover:border-zinc-600 active:cursor-grabbing';

// A Card's title line, a full Card's and a shortCard's, and its checkbox's wrapper on it: the line's type size
// and leading are set on the line, so the wrapper is one line high (`h-lh`) and centers the box on the title's
// first line.
const CARD_TITLE_LINE_CLASS = 'flex items-start gap-1.5 text-sm leading-snug';
const CARD_BOX_WRAPPER_CLASS = 'flex h-lh shrink-0 items-center';

// The carried copy's own "held" look while it's a Stub —
// a shadow in place of a row's hover/press states, since this copy isn't
// interactive. No CARD_BASE (that's the shortCard/full-card box) — a Stub
// is a small pill-shaped row, not a padded card, on the Stub rows' own box.
const OVERLAY_STUB_CLASS = `${STUB_ROW_BOX_CLASS} relative border border-zinc-600 bg-zinc-800 shadow-2xl shadow-black/50 transition-[margin-left] duration-75`;

// The depth cue: at the Descendants layer the carried Stub's visible box
// indents to the projected depth, through the same `descendantsIndentPx`
// as a section row (`StubRows.tsx::AttachedChildRow`), so its pill lines up
// with its would-be siblings. Only this inner box moves — the overlay's own
// root keeps its width and position, so nothing dnd-kit measures changes.
// The branch's second line hangs from this box, so it steps with it.
// The ghost row that also shows the depth sits under this copy, hidden.
// Over the cap, the copy carries the invalid outline for the same reason,
// on the box alone.
// A placeholder look, not yet tuned.
function overlayStubIndent(projection: DescendantsProjection | null): {
  style: { marginLeft: number };
  invalid: boolean;
} {
  if (!projection) return { style: { marginLeft: 0 }, invalid: false };
  return { style: { marginLeft: descendantsIndentPx(projection.depth) }, invalid: !projection.valid };
}

// The depth + type pills row, shared by both Card-tier renders — ShortCard
// and the full body.
function CardPillsRow({ item, itemTypes }: { item: Pick<Item, 'type' | 'depth'>; itemTypes: ItemType[] }) {
  return (
    <div className="mb-2 flex items-center gap-1">
      <span className={PILL_DEPTH}>{depthLabel(item.depth ?? 0)}</span>
      <TypePill item={item} itemTypes={itemTypes} />
    </div>
  );
}

// shortCard: the Card's fixed-height compact mode, used for both drag
// copies (the DragOverlay and the in-list ghost row) so the board's
// carve-out reservation (BandGuides.tsx) has one exact height to reserve,
// not an approximation of whatever a real card's footer happens to add
// (wiki board-drag-interaction §5a). A presentational body only — it knows
// nothing about dragging, so it can be reused outside a drag; drag-specific
// styling (the overlay's tilt/shadow, the in-list ghost's dimming) stays on
// `KanbanCard`'s own wrapper, which chooses whether to render this or the
// full body. The dependency points drag → card, never the reverse: nothing
// under `components/workflow/` defines this height or the list gap it's
// reserved alongside — both live in `cardMetrics.ts`, a leaf module this
// file and BandGuides.tsx each import rather than one importing the other
// for them.
//
// Its title's line is led by the item's checkbox as the Card would draw it where the ghost is, so the item is
// drawn as it will land (wiki board-drag-interaction §5a): a Card's box alone, so none while the ghost is a
// Stub in its Card's section. A copy's box takes no input, and fits the title's one truncated line, so it
// changes no copy's height.
function ShortCard({ item, itemTypes }: { item: Item; itemTypes: ItemType[] }) {
  return (
    <>
      <CardPillsRow item={item} itemTypes={itemTypes} />
      <div className={CARD_TITLE_LINE_CLASS}>
        <ItemCheckbox item={item} className={CARD_BOX_WRAPPER_CLASS} asCard />
        <p className="min-w-0 flex-1 truncate font-medium text-zinc-100">{item.title}</p>
      </div>
      {/* At most one line. An empty description draws no text, and the card's
          wrapper, not this paragraph, supplies the fixed height. */}
      <p className="mt-1.5 line-clamp-1 text-xs leading-relaxed text-zinc-400">{item.description}</p>
    </>
  );
}

// What every card list hands its Cards (`CardList.tsx::CardListRenderProps`), each optional: a drag copy
// draws a Card without them.
interface KanbanCardProps extends Partial<
  Pick<CardListRenderProps, 'itemTypes' | 'getAttachedChildren' | 'defaultExpanded' | 'onCardClick' | 'onItemCheck'>
> {
  item: Item;
  childCount?: number;
  isOverlay?: boolean;
  /** isOverlay only — which drag copy to draw (placement.ts::overlayFormFor). Ignored (shortCard) when isOverlay is false. */
  overlayForm?: OverlayForm;
  /** isOverlay only — the copy's width where it isn't the picked-up row's: a row's in the context Card's section for the Stub form, a Card's for a Stub's drag drawn as a shortCard (dragOverlayGeometry.ts::overlayShapeFor). */
  overlayWidthPx?: number | null;
  /** isOverlay + overlayForm 'stub' only — the Descendants layer's live projection (null elsewhere), which indents the carried Stub to the depth it would land at. */
  overlayProjection?: DescendantsProjection | null;
  /** isOverlay only, in either form — what the carried item's branch counts, for the second line (null: none to say). The in-list ghost shows none. */
  overlayBranch?: Pick<CarriedBranch, 'children' | 'descendants'> | null;
}

export default function KanbanCard({
  item,
  itemTypes = [],
  childCount = 0,
  getAttachedChildren,
  defaultExpanded = true,
  isOverlay = false,
  overlayForm = 'short-card',
  overlayWidthPx = null,
  overlayProjection = null,
  overlayBranch = null,
  onCardClick,
  onItemCheck,
}: KanbanCardProps) {
  // The list's own choice is the user's, kept by item id above the Card (`CardExpansionContext.ts`), so
  // it holds wherever the board draws the Card next. A list the user hasn't set starts from the
  // board's setting, as the board last loaded it (`defaultExpanded`). `attachedOpens` counts the
  // attachments into this Card that leave it open (below), until the store has them.
  const { choices, choose } = useCardExpansion();
  const [attachedOpens, setAttachedOpens] = useState(0);
  const manualExpanded = choices.get(item.id) ?? (attachedOpens > 0 || defaultExpanded);
  const [zoomedItem, setZoomedItem] = useState<{ id: string; parentId: string | null } | null>(null);
  const {
    setNodeRef,
    attributes,
    listeners,
    isDragging,
    dropSide,
    sortableStyle,
    dataAttrs,
    chromeClassName,
    contentClassName,
  } = useItemRow(item.id, 'card', { isOverlay, overlayForm });
  // Whether the drag is locked at this Card's Descendants layer.
  const lockedHere = useIsLockedAtCard(item.id);
  // Forced open — independent of the user's own collapse choice — for as
  // long as the drag is locked at this Card's layer, so a drag actually
  // reveals the ghost landing inside it rather than requiring a click the
  // cursor can't make mid-drag (wiki board-drag-interaction §1.1).
  const expanded = manualExpanded || lockedHere;
  // Whether this Card is the locked card list's current zoom-in
  // candidate, and which stage of the hold it's in.
  const zoomCandidatePhase = useZoomCandidatePhase(item.id);
  const dragTuning = useDragTuning();
  const cardDragSession = useDragSession();
  // While the hierarchy modal holds this Card's rows, the section only shows them: it draws
  // static and is no region, so the modal's list is the one element for the section's key.
  const hierarchyModal = useHierarchyModal();
  const modalOpen = hierarchyModal.openCardId === item.id;
  // While locked at *this* Card's own Descendants layer, the previewed
  // row's indentation follows the session's live projection instead of its
  // own stored depth — the one row whose eventual parent is still being
  // chosen by the drag. The previewed row is a real sortable member of the
  // flat list (rendered below via the ordinary `AttachedChildRow` branch):
  // dnd-kit's own shuffle needs it registered there for `dropAnchorFor` to
  // read its slot, the same way any Stub already reordering within its own
  // section is.
  const descendantsProjection = cardDragSession && lockedHere ? cardDragSession.projection : null;
  // The DragOverlay copy and this same item's own in-list row while it's
  // the one being dragged (`isDragging`, from useSortable — true wherever
  // the item's pending Placement currently sorts it, its original slot
  // included) are the drag's two visible copies. In a card list and at the
  // Board both render as a shortCard — a fixed height the board's carve-out
  // reservation (BandGuides.tsx) reserves exactly, not an approximation of
  // whatever the full card's footer happens to add. At a Card's Descendants
  // layer the carried copy is a Stub (`overlayIsStub`) and the in-list copy is
  // a section row (`StubRows.tsx::AttachedChildRow`), neither a shortCard.
  const isGhostLike = isOverlay || isDragging;
  // Where `overlayForm` changes what this component draws (`useItemRow` only
  // reports it as `data-drag-overlay-form`) — everywhere else in this
  // component, `isOverlay` alone means "the carried copy," in either form.
  const overlayIsStub = isOverlay && overlayForm === 'stub';
  const overlayIndent = overlayStubIndent(overlayIsStub ? overlayProjection : null);
  // The carried copy's second line, in either form: it hangs from the copy's box, outside what
  // dnd-kit measures. Only the DragOverlay's copy has one, never the in-list ghost.
  const branchLine = isOverlay && overlayBranch ? <CarriedBranchLine branch={overlayBranch} /> : null;

  const style = {
    ...sortableStyle,
    // The zoom into this Card clears the column's shuffle in the render that mounts its section's
    // rows, and dnd-kit measures a row once, as it mounts. A Card still sliding back to rest then
    // leaves every row's measured rect off by what is left of the slide, for the rest of the drag:
    // the collision, `over.rect` and the sortable shuffle of the rows all read from it. So the
    // Card that holds the drag doesn't slide.
    ...(lockedHere ? { transition: 'none' } : {}),
    ...(isGhostLike && !overlayIsStub ? { height: SHORT_CARD_HEIGHT_PX } : {}),
    ...(isOverlay && overlayWidthPx !== null ? { width: overlayWidthPx } : {}),
  };

  let avatarBadgeClass = 'bg-cyan-500/20 text-cyan-300';
  if (item.assigneeType === 'agent') avatarBadgeClass = 'bg-amber-500/20 text-amber-300';

  // Computed once (not called inline in JSX below) — getAttachedChildren
  // returns a fresh array/sort every call, and calling it inline for both
  // SortableContext's `items` and the `.map()` produced unstable references
  // that fed a dnd-kit measurement loop during a real drag (matches this
  // codebase's known "inline function call in JSX" gotcha). Placement-aware,
  // so a Card being previewed as attaching here is already included at its
  // slot (itemListOps.ts). None while ghost-like: a shortCard shows no
  // children at all, not even collapsed. A carried Card's count is its copy's second line.
  //
  // The whole section, every depth, as one flat DFS list (what the board places
  // against; `entries` below is the part of it drawn) —
  // `descendantsSection.ts::hierarchyRows` walks `getAttachedChildren`, which is
  // placement-aware: a childless Card the drag has zoomed into already has the
  // carried item's ghost as its one child, its one spot.
  const rows =
    !isGhostLike && (expanded || zoomedItem !== null) && childCount > 0 && getAttachedChildren
      ? hierarchyRows(item.id, getAttachedChildren)
      : [];
  if (lockedHere && cardDragSession && zoomedItem?.id !== cardDragSession.activeItem.id) {
    setZoomedItem({ id: cardDragSession.activeItem.id, parentId: parentOpinionOf(cardDragSession.origin) });
  } else if (!lockedHere && zoomedItem) {
    setZoomedItem(null);
    const attached = !cardDragSession && rows.find(row => row.id === zoomedItem.id);
    if (attached && attached.parentId !== zoomedItem.parentId) setAttachedOpens(n => n + 1);
  }
  // The store is the board's, so it is written once this render has committed, and before the paint.
  useLayoutEffect(() => {
    if (attachedOpens > 0) choose(item.id, true);
  }, [attachedOpens, choose, item.id]);
  // What the section draws: `rows` cut at the last shown level, with an overflow row for the
  // children it hides, and without the branch the carried item takes with it. The board still places
  // against all of `rows`.
  const entries = sectionEntries(
    rows,
    dragTuning.sectionLevels,
    cardDragSession?.activeItem.id,
    cardDragSession?.branch?.ids,
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      role="article"
      aria-label={item.title}
      {...dataAttrs}
      // A Card is its Descendants layer's drag region too — a zoom-in target
      // only from the card list that contains it, never on the
      // DragOverlay's own floating copy. While the hierarchy modal holds its
      // rows the modal's list is the region, so the key leaves this element and
      // the Card keeps only its id (`DRAG_CARD_ATTR`), which the list finds its
      // column by.
      {...(isOverlay
        ? {}
        : { [DRAG_CARD_ATTR]: item.id, ...(modalOpen ? {} : dragRegionProps(descendantsRegionKey(item.id))) })}
      onClick={() => !isDragging && onCardClick?.(item.id)}
      // lockedHere doubles as "this Card is the pop machine's current
      // context" — the Card half of the active-context outline
      // BandGuides.tsx draws for a card list.
      data-active-context={lockedHere ? true : undefined}
      className={
        overlayIsStub
          ? 'relative'
          : `${CARD_BASE} ${isOverlay ? 'rotate-2 shadow-2xl shadow-black/50' : ''} ${chromeClassName} ${lockedHere ? ACTIVE_CONTEXT_OUTLINE : ''}`
      }
    >
      {/* Live drop-side indicator — see dragChrome.tsx::useLiveDropSide */}
      <DropSideIndicator side={dropSide} />
      {zoomCandidatePhase === 'cue' && <ZoomCue cueMs={dragTuning.cardPopInDelayMs} />}

      {overlayIsStub ? (
        <div
          className={`${OVERLAY_STUB_CLASS} ${overlayIndent.invalid ? INVALID_PLACEMENT_CLASS : ''}`}
          style={overlayIndent.style}
        >
          {/* The carried copy's box takes no input (wiki board-drag-interaction §5a). */}
          <ItemCheckbox item={item} />
          <StubBody item={item} itemTypes={itemTypes} />
          {branchLine}
        </div>
      ) : (
        <>
          {/* The Card's own content takes its tier and its pending pulse. Its section of Stubs
              and the line above stay outside it: each row of the section has a tier of its own,
              which a dim here would multiply, and the line is a real anchor's. A shortCard clips its own
              content to its fixed height, and not the root, so the second line can hang outside the root. */}
          <div className={`${contentClassName} ${isGhostLike ? 'h-full overflow-hidden' : ''}`}>
            {isGhostLike ? (
              <ShortCard item={item} itemTypes={itemTypes} />
            ) : (
              <>
                <CardPillsRow item={item} itemTypes={itemTypes} />

                {/* The title's line, led by the item's checkbox when it has one: clear of the Card's center, and
                    a control, not part of the Card's drag or its Sheet (wiki item-attachment §12). Only a live
                    Card draws it here. Its wrapper is one title line high, so a title that wraps leaves the box
                    on its first line. */}
                <div className={CARD_TITLE_LINE_CLASS}>
                  <ItemCheckbox item={item} onCheck={onItemCheck} className={CARD_BOX_WRAPPER_CLASS} />
                  <p className="min-w-0 flex-1 font-medium text-zinc-100">{item.title}</p>
                </div>

                {item.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">{item.description}</p>
                )}

                {/* Footer */}
                {(item.assigneeType || childCount > 0) && (
                  <div className="mt-2 flex items-center gap-2">
                    {childCount > 0 && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          choose(item.id, !manualExpanded);
                        }}
                        onPointerDown={e => e.stopPropagation()}
                        className="flex items-center gap-0.5 text-[11px] text-zinc-500 hover:text-zinc-300"
                        title={expanded ? 'Hide attached children' : 'Show attached children'}
                      >
                        {childCount} child{childCount === 1 ? '' : 'ren'} {expanded ? '▾' : '▸'}
                      </button>
                    )}
                    {item.assigneeType && (
                      <div className="flex items-center gap-1">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${avatarBadgeClass}`}
                        >
                          {item.assigneeType === 'agent' ? 'A' : 'H'}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {item.assigneeType === 'agent' ? 'Agent' : 'Human'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
          {branchLine}

          {/* The descendants section, one flat sortable list down to its last
              shown level, with an overflow row for what that hides — Stubs
              draggable among siblings. It only exists while there's
              something to render; the Card's root is the Descendants region,
              not this wrapper. Its SortableContext is its own, never shared
              with CardList.tsx's: that one holds a card list's Free Cards,
              this one the section's rows, and each list's shuffle stays
              within its own rows. */}
          {rows.length > 0 && getAttachedChildren && (
            <div className="mt-2 space-y-1">
              {modalOpen ? (
                <SectionRows isStatic entries={entries} cardId={item.id} itemTypes={itemTypes} projection={null} />
              ) : (
                <SortableContext items={entries.map(e => e.row.id)} strategy={verticalListSortingStrategy}>
                  <SectionRows
                    entries={entries}
                    cardId={item.id}
                    itemTypes={itemTypes}
                    projection={descendantsProjection}
                    activeId={cardDragSession?.activeItem.id}
                    onCardClick={onCardClick}
                    onItemCheck={onItemCheck}
                    onOpenOverflow={() => hierarchyModal.open(item.id)}
                  />
                </SortableContext>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
