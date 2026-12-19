// The Stub tier's own rows — StubBody (the shared type-pill + title), StubCheckbox (the
// shared checkbox beside it), AttachedChildRow (a real, draggable Stub, the carried item's ghost included),
// OverflowRow (the count standing in for a row's hidden children, which opens the
// hierarchy modal), their static drawings, SectionRows, the one list of them that
// a Card's section and the hierarchy modal both draw.
// The Card tier's own render is KanbanCard.tsx; this is everything a
// Descendants-section row renders as.

import type { Item, ItemStatus, ItemType } from '../types';
import TypePill from './item-detail/TypePill';
import { OVERFLOW_TEXT_CLASS, STUB_ROW_BOX_CLASS, descendantsIndentPx } from './cardMetrics';
import { DropSideIndicator, INVALID_PLACEMENT_CLASS, ZoomCue, useItemRow } from './dragChrome';
import { useModalHoldPhase, type DescendantsProjection } from './workflow/DragSessionContext';
import { useDragTuning } from './workflow/DragTuningContext';
import { useDrawnDone, useStubCheck } from './workflow/EffectiveStatusContext';
import type { OverflowRowData, SectionEntry } from './workflow/descendantsSection';

// The type pill + one-line title every Stub-tier render
// shares — AttachedChildRow and StaticStubRow below, and
// KanbanCard's own overlay-Stub branch. Extracted so they can't drift apart
// from each other; each still owns its own outer box (sortable row, static
// row, carried shadow) on `STUB_ROW_BOX_CLASS`. The pill is the
// Card tier's own `TypePill`, hidden for an unknown type the same way, and
// no taller than the title's line (`TypePill.tsx`'s `fitsLine`).
//
// A Stub whose effective status is Done is drawn as done, in every one of
// these renders, the ghost and the carried copy included
// (wiki item-attachment §12, wiki board-drag-interaction §5a). The look is
// the working placeholder: the title struck through, in a muted text color.
// It sits on the content, never on the row's root, and isn't drawn by
// opacity, which the drag's tiers use (`dragChrome.tsx`, `contentClassName`).
// The title carries `data-done` from the same condition, for tests, so a
// test doesn't read the placeholder's classes.
export function StubBody({ item, itemTypes }: { item: Item; itemTypes: ItemType[] }) {
  const done = useDrawnDone(item.id);
  return (
    <>
      <TypePill item={item} itemTypes={itemTypes} fitsLine />
      <span
        className={done ? 'truncate text-xs text-zinc-500 line-through' : 'truncate text-xs text-zinc-300'}
        data-done={done || undefined}
      >
        {item.title}
      </span>
    </>
  );
}

// A row's checkbox and its box, side by side, led by the box's own padding: the carried copy draws its box
// inside its padded `STUB_ROW_BOX_CLASS` box, and a row draws it before its button, so each starts as far in.
const STUB_ROW_LEAD_CLASS = 'flex items-center pl-1.5';

// What a click on a Stub's checkbox calls: the Stub's id, and the status the click sets.
export type StubCheckHandler = (itemId: string, status: ItemStatus) => void;

// A Stub's checkbox (wiki item-attachment §12), which every Stub-tier render draws, as it draws
// `StubBody`: AttachedChildRow (a Card's section, the hierarchy modal, and the ghost), StaticStubRow and
// the carried copy. Shared so they can't drift apart. It is checked when the Stub is drawn as done, and
// `disabled` when it can't be changed (`client/src/lib/effectiveStatus.ts::stubCheckOf`), in every
// render. Only a box given `onCheck` takes input, a live row's that isn't being dragged: any other is
// read-only and out of the tab order, and is `disabled` only when it can't be changed, so it still says
// whether it could be (wiki board-drag-interaction §5a).
//
// It sits beside the Stub's button, never in it, so the Stub's drag and Sheet don't start from it. A Card's
// root carries the Card's drag and its Sheet around a section's rows, so the wrapper keeps a press and a
// click from reaching it. The stops are on the wrapper, not the input, so they hold for a box that can't
// be changed too, whose disabled input may not handle them. A box that can't be changed calls no handler
// either, whatever reaches it. It fits the row's line, as the type pill does, so no row's height changes.
// A row lays it out with `STUB_ROW_LEAD_CLASS`. Its look, the browser's own checkbox, is a working
// placeholder.
export function StubCheckbox({ item, onCheck }: { item: Item; onCheck?: StubCheckHandler }) {
  const check = useStubCheck(item.id);
  if (!check) return null;
  const handler = check.canChange ? onCheck : undefined;
  return (
    <span
      className="flex shrink-0 items-center"
      onPointerDown={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
    >
      <input
        type="checkbox"
        aria-label={`Done: ${item.title}`}
        checked={check.checked}
        disabled={!check.canChange}
        readOnly={!handler}
        tabIndex={onCheck ? undefined : -1}
        onChange={handler && (() => handler(item.id, check.sets))}
        className={`h-3 w-3 ${handler ? 'cursor-pointer' : ''} ${onCheck ? '' : 'pointer-events-none'}`}
      />
    </span>
  );
}

interface AttachedChildRowProps {
  item: Item;
  itemTypes: ItemType[];
  depth: number;
  /** The Card whose section this row is in. */
  cardId: string;
  onCardClick?: (id: string) => void;
  /** A click on the row's checkbox. The active drag's own row, the ghost, takes none. */
  onStubCheck?: StubCheckHandler;
  /**
   * True only for the active drag's own row, and only while its current
   * tab state would exceed the depth cap — a dashed red outline (a
   * placeholder look) plus `data-placement-valid="false"`. The state is
   * still reachable; a release in it commits nothing.
   */
  invalid?: boolean;
}

// One row in the flat section, indented by `depth` — not recursive: the
// Card's single flat list carries every shown depth (`KanbanCard.tsx`'s own
// `entries` cut the subtree's walk at the last shown level).
export function AttachedChildRow({
  item,
  itemTypes,
  depth,
  cardId,
  onCardClick,
  onStubCheck,
  invalid = false,
}: AttachedChildRowProps) {
  // Draggable within the section's one shared `SortableContext`, through
  // the same pop machine as a Card, not a separate board-level path. `type`
  // stays `'item'`, the same as a Card row, so this id's registration
  // never *looks* like a different drag type to dnd-kit once it pops out
  // and remounts as one. `parentId` is this row's own real parent; it
  // doesn't scope collisions (the whole section's rect does,
  // `dragCollision.ts::CollisionSession`), and is carried the way every
  // row's data carries it. `sectionCardId` names the Card whose section the
  // row is in, which a row drawn in the hierarchy modal, away from the Card,
  // would not otherwise say; an overflow row registers the same way.
  //
  // Stubs are classified individually during a Card drag
  // (wiki board-drag-interaction §4) — same attributes and overlay as a
  // Card, so a test reads them alike.
  // The live drop side shows for either kind of active drag: a sibling
  // Stub reorder, or a foreign Card popped into this row's own parent,
  // anchoring beside it.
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
  } = useItemRow(item.id, 'stub', { parentId: item.parentId, sectionCardId: cardId });
  const style = { ...sortableStyle, paddingLeft: descendantsIndentPx(depth) };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...dataAttrs}
      data-placement-valid={invalid ? 'false' : undefined}
      className={`relative rounded ${invalid ? INVALID_PLACEMENT_CLASS : ''} ${chromeClassName}`}
    >
      {/* Live drop-side indicator — see dragChrome.tsx::useLiveDropSide */}
      <DropSideIndicator side={dropSide} />

      {/* The row's own content takes its tier and its pending pulse; the line above stays at full strength. */}
      <div className={`${STUB_ROW_LEAD_CLASS} ${contentClassName}`}>
        <StubCheckbox item={item} onCheck={isDragging ? undefined : onStubCheck} />
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={e => {
            e.stopPropagation();
            if (!isDragging) onCardClick?.(item.id);
          }}
          className={`${STUB_ROW_BOX_CLASS} min-w-0 flex-1 cursor-grab text-left transition-colors hover:bg-zinc-700/40 active:cursor-grabbing`}
        >
          <StubBody item={item} itemTypes={itemTypes} />
        </button>
      </div>
    </div>
  );
}

const overflowLabel = (count: number) => `${count} ${count === 1 ? 'child' : 'children'}`;

// The row that stands in for the children of the last shown level's row `row.ownerId`, which
// the section doesn't draw: how many there are, one level under their parent, where they
// would be. It takes part in the shuffle as any row does, so the ghost slides above or below
// it and the live line can be drawn on it. It is no item: it carries no `data-item-id`, and
// nothing drags from it. A press on its count goes no further, so it neither starts the Card's
// drag nor opens the Sheet; a press on its indent is the Card's, as beside a Stub row
// (wiki board-drag-interaction §9). A click on the count opens the hierarchy modal, and so does
// a hold during a drag: the cue of that hold shows on the row (`ZoomCue`, as a Card's zoom-in
// cue does). Its own drag chrome is its tier: the place its owner's children would go, so it
// reads as off-limits when none of them can be named.
export function OverflowRow({ row, cardId, onOpen }: { row: OverflowRowData; cardId: string; onOpen: () => void }) {
  const { setNodeRef, dropSide, sortableStyle, dataAttrs, chromeClassName, contentClassName } = useItemRow(
    row.id,
    'overflow',
    {
      parentId: row.ownerId,
      sectionCardId: cardId,
    },
  );
  // While the hold that opens the modal is on this row, its cue shows once the dwell is over.
  const holdPhase = useModalHoldPhase(row.ownerId);
  const { modalHoldCueMs } = useDragTuning();
  return (
    <div
      ref={setNodeRef}
      style={{ ...sortableStyle, paddingLeft: descendantsIndentPx(row.depth) }}
      {...dataAttrs}
      data-item-id={undefined}
      data-overflow-row={row.ownerId}
      className={`relative rounded ${chromeClassName}`}
    >
      <DropSideIndicator side={dropSide} />
      <div className={`relative ${contentClassName}`}>
        {holdPhase === 'cue' && <ZoomCue cueMs={modalHoldCueMs} />}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onOpen();
          }}
          onPointerDown={e => e.stopPropagation()}
          title="Show the whole hierarchy"
          className={`${OVERFLOW_TEXT_CLASS} w-full cursor-pointer text-left transition-colors hover:bg-zinc-700/40 hover:text-zinc-300`}
        >
          {overflowLabel(row.count)}
        </button>
      </div>
    </div>
  );
}

// A Stub's row drawn with no drag registration: what a Card's section shows while the hierarchy
// modal holds the Card's rows, so the section keeps its shape under the backdrop and no item is
// registered twice (the shuffle reads one row per item). Its checkbox takes no input.
function StaticStubRow({ item, itemTypes, depth }: { item: Item; itemTypes: ItemType[]; depth: number }) {
  return (
    <div style={{ paddingLeft: descendantsIndentPx(depth) }}>
      <div className={STUB_ROW_LEAD_CLASS}>
        <StubCheckbox item={item} />
        <div className={`${STUB_ROW_BOX_CLASS} min-w-0 flex-1`}>
          <StubBody item={item} itemTypes={itemTypes} />
        </div>
      </div>
    </div>
  );
}

interface SectionRowsProps {
  entries: readonly SectionEntry[];
  /** The Card whose section these rows are. */
  cardId: string;
  itemTypes: ItemType[];
  /** The Descendants layer's live projection for this Card, null outside that layer. */
  projection: DescendantsProjection | null;
  /** The item being dragged, if any. */
  activeId?: string;
  onCardClick?: (id: string) => void;
  /** A click on a row's checkbox. */
  onStubCheck?: StubCheckHandler;
  /** Opens the hierarchy modal from an overflow row. */
  onOpenOverflow?: () => void;
  /** Draws the rows with no drag registration (`StaticStubRow`). */
  isStatic?: boolean;
}

// The rows of a Card's section: Stubs, with an overflow row where the section cuts a level off.
// A section and the hierarchy modal draw the same list, so the two can't differ in how a row
// is drawn: the active drag's own row takes the projected depth, and carries the invalid cue
// while that state is over the cap.
export function SectionRows({
  entries,
  cardId,
  itemTypes,
  projection,
  activeId,
  onCardClick,
  onStubCheck,
  onOpenOverflow,
  isStatic = false,
}: SectionRowsProps) {
  return entries.map(entry => {
    if (entry.kind === 'overflow') {
      return isStatic ? (
        <div key={entry.row.id} style={{ paddingLeft: descendantsIndentPx(entry.row.depth) }}>
          <div className={OVERFLOW_TEXT_CLASS}>{overflowLabel(entry.row.count)}</div>
        </div>
      ) : (
        <OverflowRow key={entry.row.id} row={entry.row} cardId={cardId} onOpen={() => onOpenOverflow?.()} />
      );
    }
    const { item: child, depth } = entry.row;
    if (isStatic) return <StaticStubRow key={child.id} item={child} itemTypes={itemTypes} depth={depth} />;
    const isActiveRow = child.id === activeId;
    // The active drag's own row previews the projected depth, not its stored one.
    const rowDepth = projection && isActiveRow ? projection.depth : depth;
    return (
      <AttachedChildRow
        key={child.id}
        item={child}
        itemTypes={itemTypes}
        depth={rowDepth}
        cardId={cardId}
        onCardClick={onCardClick}
        onStubCheck={onStubCheck}
        invalid={Boolean(projection && isActiveRow && !projection.valid)}
      />
    );
  });
}
