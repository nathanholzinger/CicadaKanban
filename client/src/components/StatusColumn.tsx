// The Backlog or Done list: a board's column read from item status, not one of the board's columns
// (wiki boards-columns-unsorted §3b). No column write makes, edits, reorders or deletes it, so it has none of a
// column's header controls, and a board with no columns draws these two and Unsorted. It is a drag region of its own
// (`dragRegions.ts::statusRegionKey`): a drop on it writes its status. The Backlog list is placed by drag as a
// column is, and the Done list offers no placement (wiki board-drag-interaction §5;
// `dragRegions.ts::offersNoPlacement`).

import { useDroppable } from '@dnd-kit/core';
import type { Item, ItemType } from '../types';
import CardList from './CardList';
import { COLUMN_TITLE_BASE, COUNT_BADGE, ColumnBody, ColumnHeader } from './boardBadges';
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
      <ColumnHeader>
        <h3 className={COLUMN_TITLE_BASE}>{label}</h3>
        <span className={COUNT_BADGE}>{items.length}</span>
      </ColumnHeader>
      <ColumnBody>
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
      </ColumnBody>
    </div>
  );
}
