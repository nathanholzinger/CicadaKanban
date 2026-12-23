// The one card list — a merged column's list, an expanded column's sub-row, the Backlog or Done list, an
// Unsorted group: the flex/gap container, the SortableContext (and whether its
// rows slide, below), the KanbanCard wiring, the droppable-surface chrome, and
// the DragCarveFrame wrap when the list is a drag region.

import { SortableContext, verticalListSortingStrategy, type SortingStrategy } from '@dnd-kit/sortable';
import type { Item, ItemType } from '../types';
import KanbanCard from './KanbanCard';
import type { ItemCheckHandler } from './ItemCheckbox';
import { DragCarveFrame } from './BandGuides';
import { CARD_LIST_GAP_CLASS } from './cardMetrics';
import { DROP_HIGHLIGHT_CLASS } from './boardBadges';
import { offersNoPlacement, type StatusList } from './workflow/dragRegions';
import type { AttachedChildrenOf } from './workflow/itemListOps';

/** What makes this list a drag region (wiki board-drag-interaction §1) — a card list is one iff it's an unbroken merged column's list, an unbroken expanded column's sub-row (a broken column supplies no region in either form) or the Backlog or Done list; Unsorted's lists are drag-source only. */
export interface CardListRegionProps {
  /** `columnRegionKey` / `subrowRegionKey` / `statusRegionKey` from dragRegions.ts. */
  key: string;
  /** The Backlog or Done list, the status a drop writes. Null for a workphase list. */
  statusList: StatusList | null;
  /** The name a single collapsed band names itself after — "Move to {targetLabel}". */
  targetLabel: string;
}

/** What every card list hands each of its Cards, the same for every list on the board: `BoardView.tsx` builds it once (`cardProps`), and each component between it and this list passes it on whole. */
export interface CardListRenderProps {
  itemTypes: ItemType[];
  childCounts: Record<string, number>;
  getAttachedChildren: AttachedChildrenOf;
  defaultExpanded: boolean;
  onCardClick: (id: string) => void;
  /** A click on a checkbox, a Card's own or one in its section of Stubs. Without it, the boxes take no input. */
  onItemCheck?: ItemCheckHandler;
}

/** What makes a card list the dnd-kit droppable itself, and draws its drop highlight. */
export interface CardListDroppableProps {
  /** Set when this list is itself the dnd-kit droppable (an expanded column's sub-row, or the Backlog or Done list) — adds the padded/rounded droppable-surface styling. Omit for a list whose droppable is an ancestor (a merged column's body) or that is drag-source only (Unsorted). */
  droppable?: boolean;
  /** Droppable node ref, from the caller's own `useDroppable`. Ignored unless `droppable` is set. */
  containerRef?: (element: HTMLElement | null) => void;
  /** Whether a dragged card is currently over this container. Ignored unless `droppable` is set. */
  isOver?: boolean;
  /** Whether a card is being dragged anywhere on the board — gates the isOver highlight. */
  isCardBeingDragged?: boolean;
}

interface CardListProps extends CardListRenderProps, CardListDroppableProps {
  items: Item[];
  /** Registers the list (never a label above it) as a drag region via DragCarveFrame. Omit for a list that is no region, such as Unsorted's. */
  region?: CardListRegionProps;
}

// The Done list's rows never slide during a drag: it offers no placement by drag (its Free items carry
// no position and are ordered by completion, `dragRegions.ts::offersNoPlacement`), so there is no slot for
// the drag to choose and no gap for dnd-kit's shuffle to open. With no transform on any row,
// the carried item's ghost stays where a release will land it, as the placement
// already says (wiki board-drag-interaction §2, rule 6). The Backlog list shuffles as a column's does.
const NO_SHUFFLE: SortingStrategy = () => null;

// Every card list's wiring, spelled once — BoardColumn's merged list,
// WorkphaseCardList's (sub-rows and Unsorted groups) and StatusColumn's (the Backlog and Done lists)
// render through it. Two
// invariants the reservation math leans on live here and nowhere else:
// every card list uses the one `CARD_LIST_GAP_CLASS`, and the list element
// is a plain flex column that DragCarveFrame's own `relative` wrap sits
// directly around.
export default function CardList({
  items,
  itemTypes,
  childCounts,
  getAttachedChildren,
  defaultExpanded,
  onCardClick,
  onItemCheck,
  droppable = false,
  containerRef,
  isOver,
  isCardBeingDragged,
  region,
}: CardListProps) {
  const showDropHighlight = droppable && isOver && isCardBeingDragged;
  const droppableSurfaceClass = droppable
    ? `p-1.5 rounded-lg min-h-[52px] transition-colors duration-200 ${showDropHighlight ? DROP_HIGHLIGHT_CLASS : 'bg-zinc-800/20'}`
    : '';

  // A droppable list that's also a drag region (an expanded column's
  // sub-row, or the Backlog or Done list) puts its padded/rounded surface chrome — and the droppable
  // node ref itself — on DragCarveFrame's own wrap instead of this div, so
  // the empty-zone label DragCarveFrame substitutes for `children` carries
  // the identical padding rather than a bare, unpadded box (otherwise the
  // two states would differ by the padding alone — a real layout jump on an
  // otherwise height-stable empty sub-row). A droppable list with no region
  // (a broken column's sub-row) has no such substitution to
  // matter for, so it keeps its own.
  const chromeOnFrame = droppable && region !== undefined;
  const containerClass = `flex flex-col ${CARD_LIST_GAP_CLASS} ${chromeOnFrame ? '' : droppableSurfaceClass}`;

  // Built once — used either bare or wrapped below, and building it twice
  // would double-register the same sortable ids.
  const list = (
    <div ref={chromeOnFrame ? undefined : droppable ? containerRef : undefined} className={containerClass}>
      <SortableContext
        items={items.map(i => i.id)}
        strategy={region && offersNoPlacement(region) ? NO_SHUFFLE : verticalListSortingStrategy}
      >
        {items.map(item => (
          <KanbanCard
            key={item.id}
            item={item}
            itemTypes={itemTypes}
            childCount={childCounts[item.id] ?? 0}
            getAttachedChildren={getAttachedChildren}
            defaultExpanded={defaultExpanded}
            onCardClick={onCardClick}
            onItemCheck={onItemCheck}
          />
        ))}
      </SortableContext>
    </div>
  );

  if (!region) return list;
  return (
    <DragCarveFrame
      regionKey={region.key}
      items={items}
      statusList={region.statusList}
      targetLabel={region.targetLabel}
      droppable={chromeOnFrame ? { containerRef: containerRef!, className: droppableSurfaceClass } : undefined}
    >
      {list}
    </DragCarveFrame>
  );
}
