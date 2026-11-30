// The Backlog or Done list: a board's column read from item status, not one of the board's columns
// (wiki boards-columns-unsorted §3b). No column write makes, edits, reorders or deletes it, so it has none of a
// column's header controls, and a board with no columns draws these two and Unsorted. It is a drag region of its own
// (`dragRegions.ts::statusRegionKey`) that offers no placement by drag: a drop on it writes its status
// (wiki board-drag-interaction §5).

import { useDroppable } from '@dnd-kit/core';
import type { Item, ItemType } from '../types';
import CardList from './CardList';
import { COUNT_BADGE } from './boardBadges';
import { COLUMN_BODY_BASE, COLUMN_TITLE_BASE } from './BoardColumn';
import { statusContainerId, statusRegionKey, type StatusList } from './workflow/dragRegions';
import { useIsCardBeingDragged } from './workflow/DragSessionContext';

const STATUS_LABEL: Record<StatusList, string> = { backlog: 'Backlog', done: 'Done' };

interface StatusColumnProps {
  status: StatusList;
  items: Item[];
  itemTypes: ItemType[];
  childCounts: Record<string, number>;
  getAttachedChildren: (parentId: string) => Item[];
  defaultExpanded: boolean;
  onCardClick: (id: string) => void;
}

export default function StatusColumn({
  status,
  items,
  itemTypes,
  childCounts,
  getAttachedChildren,
  defaultExpanded,
  onCardClick,
}: StatusColumnProps) {
  const isCardBeingDragged = useIsCardBeingDragged();
  const { setNodeRef, isOver } = useDroppable({ id: statusContainerId(status) });
  const label = STATUS_LABEL[status];

  return (
    <div role="group" aria-label={label} className="flex w-72 shrink-0 flex-col">
      <div className="mb-3 flex items-center gap-1.5 px-1">
        <h3 className={COLUMN_TITLE_BASE}>{label}</h3>
        <span className={COUNT_BADGE}>{items.length}</span>
      </div>
      <div className="relative flex min-h-[120px] flex-1 flex-col">
        <div className={`${COLUMN_BODY_BASE} bg-zinc-800/30`}>
          <CardList
            items={items}
            itemTypes={itemTypes}
            childCounts={childCounts}
            getAttachedChildren={getAttachedChildren}
            defaultExpanded={defaultExpanded}
            onCardClick={onCardClick}
            droppable
            containerRef={setNodeRef}
            isOver={isOver}
            isCardBeingDragged={isCardBeingDragged}
            region={{ key: statusRegionKey(status), statusList: status, targetLabel: label }}
          />
        </div>
      </div>
    </div>
  );
}
