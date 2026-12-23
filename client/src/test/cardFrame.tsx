// The frames the component tests draw a Card and its Stub rows in. `cardFrame` is a Card in the contexts a
// Card reads: dnd-kit's, the drag's session (none unless a test names one) and the hierarchy modal's (open
// on `modalCardId`'s Card, or on none). `withBoardStatuses` provides each item's effective status and each
// item's checkbox over `items`, from the board's readers, as `BoardView.tsx` provides them around the board.

import type { ReactNode } from 'react';
import { DndContext, type DragStartEvent } from '@dnd-kit/core';
import type { Item } from '../types';
import KanbanCard from '../components/KanbanCard';
import { DragSessionContext, type DragSession } from '../components/workflow/DragSessionContext';
import { EffectiveStatusContext, ItemCheckContext } from '../components/workflow/EffectiveStatusContext';
import { HierarchyModalContext } from '../components/workflow/HierarchyModalContext';
import { effectiveStatusReader, itemCheckReader } from '../components/workflow/effectiveStatusReaders';
import { NO_PLACEMENTS } from '../components/workflow/itemListOps';

export type CardProps = Partial<Parameters<typeof KanbanCard>[0]> & { item: Item };
export type CardContext = {
  session?: DragSession | null;
  modalCardId?: string | null;
  onDragStart?: (event: DragStartEvent) => void;
};

export function cardFrame(props: CardProps, { session = null, modalCardId = null, onDragStart }: CardContext = {}) {
  return (
    <DndContext onDragStart={onDragStart}>
      <DragSessionContext value={session}>
        <HierarchyModalContext value={{ openCardId: modalCardId, open: () => {}, close: () => {} }}>
          <KanbanCard {...props} />
        </HierarchyModalContext>
      </DragSessionContext>
    </DndContext>
  );
}

export function withBoardStatuses(items: readonly Item[], children: ReactNode) {
  return (
    <EffectiveStatusContext value={effectiveStatusReader(items, NO_PLACEMENTS)}>
      <ItemCheckContext value={itemCheckReader(items, NO_PLACEMENTS)}>{children}</ItemCheckContext>
    </EffectiveStatusContext>
  );
}
