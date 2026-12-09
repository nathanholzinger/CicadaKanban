// Board orchestration: composes the workflow/ hooks (the board's load among them, `useBoardLoad.ts`),
// renders the DnD board.

import { useState, useEffect, useRef } from 'react';
import { DndContext, DragOverlay, type DragStartEvent } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import type { ItemType, Column } from '../types';
import { fetchItemTypes } from '../api/itemTypes';
import BoardColumn from './BoardColumn';
import UnsortedBucket from './UnsortedBucket';
import StatusColumn from './StatusColumn';
import BoardDragRoot from './BoardDragRoot';
import ColumnEditorModal from './ColumnEditorModal';
import KanbanCard from './KanbanCard';
import HierarchyModal from './HierarchyModal';
import ItemDetailPanel from './ItemDetailPanel';
import BoardToolbar from './BoardToolbar';
import WorkphaseManagerPanel from './WorkphaseManagerPanel';
import { useBoardManagement } from './workflow/useBoardManagement';
import { useBoardLoad } from './workflow/useBoardLoad';
import { useWorkphaseManagement } from './workflow/useWorkphaseManagement';
import { useColumnManagement } from './workflow/useColumnManagement';
import { useItemManagement } from './workflow/useItemManagement';
import { useBoardDnd } from './workflow/useBoardDnd';
import { DragSessionContext, PlacementsContext } from './workflow/DragSessionContext';
import { loadDragTuning, saveDragTuning, type DragTuning } from './workflow/dragTuning';
import { DragTuningContext } from './workflow/DragTuningContext';
import { ForcedStopFlashContext } from './workflow/ForcedStopContext';
import type { ArmedStop } from './workflow/forcedStop';
import { useForcedStop } from './workflow/useForcedStop';
import ForcedStopCue from './ForcedStopCue';
import { HierarchyModalContext, useHierarchyModalStore } from './workflow/HierarchyModalContext';
import { CardExpansionContext, useCardExpansionStore } from './workflow/CardExpansionContext';
import { EffectiveStatusContext, useEffectiveStatusStore } from './workflow/EffectiveStatusContext';
import DragTuningPanel from './DragTuningPanel';
import { NamedAnchorSync } from './dragChrome';

interface BoardViewProps {
  workflowId: string;
  projectId?: string; // project context for new items
  filterProjectId?: string; // when set, only show items for this project (inherited view)
  readOnly?: boolean; // when true, hides board/workphase management controls
}

export default function BoardView({ workflowId, projectId, filterProjectId, readOnly }: BoardViewProps) {
  const [itemTypes, setItemTypes] = useState<ItemType[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [editingColumn, setEditingColumn] = useState<Column | 'new' | null>(null);
  const [showWorkphaseManager, setShowWorkphaseManager] = useState(false);
  const [workphaseNotice, setWorkphaseNotice] = useState('');
  // The drag gesture's tunable parameters, persisted so a change survives a
  // reload.
  const [dragTuning, setDragTuningState] = useState(loadDragTuning);
  const [showDragTuning, setShowDragTuning] = useState(false);
  // The cue for a drag the board stopped lives here, above the reload that stops it: the reload
  // swaps the board for "Loading board…" and unmounts everything the DndContext holds. The stop the
  // dev/test panel has armed for the next drag is kept here for the same reason. The cue's flash
  // follows the board's reloads (`loadBoard` tells it when one starts and when it has drawn).
  const forcedStop = useForcedStop(dragTuning.forcedStopCueMs);
  const { reloadStarted, boardDrawn } = forcedStop;
  const [armedStop, setArmedStop] = useState<ArmedStop | null>(null);
  const boardRootRef = useRef<HTMLDivElement>(null);
  // Which Cards' lists the user has set by hand. It lives here, above the reload, for the same reason
  // the cue does: the reload swaps the board for "Loading board…" and unmounts every Card.
  const cardExpansion = useCardExpansionStore();

  function setDragTuning(next: DragTuning) {
    setDragTuningState(next);
    saveDragTuning(next);
  }

  const {
    boards,
    activeBoardId,
    setActiveBoardId,
    handleCreateBoard,
    handleRenameBoard,
    handleDeleteBoard,
    handleToggleShowAttachedChildren,
  } = useBoardManagement(workflowId);

  const {
    workphases,
    setWorkphases,
    handleCreateWorkphase: rawHandleCreateWorkphase,
    handleRenameWorkphase: rawHandleRenameWorkphase,
    handleDeleteWorkphase: rawHandleDeleteWorkphase,
  } = useWorkphaseManagement(workflowId);

  const {
    items,
    placements,
    inversions,
    replaceItems,
    answersApplied,
    previewPlacement,
    writes,
    childCounts,
    getWorkphaseItems,
    getMergedColumnItems,
    getStatusItems,
    getUnknownWorkphaseItems,
    hasUnknownWorkphaseItems,
    getAttachedChildren,
    handleCreateItem,
    handleItemUpdated,
    handleItemDeleted,
    handleChildCreated,
  } = useItemManagement(projectId, filterProjectId);

  useEffect(() => {
    fetchItemTypes()
      .then(setItemTypes)
      .catch(err => console.error('Failed to load item types:', err));
  }, []);

  const hierarchyModal = useHierarchyModalStore(items, getAttachedChildren);

  const { board, setBoard, loading, loadBoard } = useBoardLoad({
    activeBoardId,
    setWorkphases,
    replaceItems,
    answersApplied,
    reloadStarted,
    boardDrawn,
  });

  // Workphase changes affect which workphases a board's columns cover (a new
  // workphase may land in Unsorted, a delete may shrink/remove columns) — the
  // hook only updates the local workphases list, so reload the resolved board
  // structure afterward to keep columns/Unsorted in sync.
  // A create that made nothing has nothing to reload, and the panel keeps its draft. One that did answers
  // first, so the panel clears its draft before the reload unmounts it.
  async function handleCreateWorkphase(name: string) {
    const made = await rawHandleCreateWorkphase(name);
    if (made) void loadBoard();
    return made;
  }
  async function handleRenameWorkphase(id: string, name: string) {
    await rawHandleRenameWorkphase(id, name);
    await loadBoard();
  }
  async function handleDeleteWorkphase(id: string) {
    const result = await rawHandleDeleteWorkphase(id);
    await loadBoard();
    if (result && (result.shrunkColumns.length > 0 || result.deletedColumns.length > 0)) {
      const parts: string[] = [];
      if (result.shrunkColumns.length > 0)
        parts.push(`${result.shrunkColumns.length} column${result.shrunkColumns.length === 1 ? '' : 's'} resized`);
      if (result.deletedColumns.length > 0)
        parts.push(`${result.deletedColumns.length} column${result.deletedColumns.length === 1 ? '' : 's'} removed`);
      setWorkphaseNotice(parts.join(', '));
    } else {
      setWorkphaseNotice('');
    }
  }

  const {
    error: columnError,
    setError: setColumnError,
    handleCreateColumn,
    handleUpdateColumn,
    handleDeleteColumn,
    onColumnDrop,
  } = useColumnManagement(activeBoardId, board, setBoard, loadBoard);

  const {
    sensors,
    session,
    collisionDetection,
    dragModifiers,
    overlayForm,
    overlayWidthPx,
    handleDragStart,
    handleDragMove,
    handleDragOver,
    syncNamedAnchor,
    handleDragEnd,
    handleDragCancel,
    readModalPlacement,
  } = useBoardDnd({
    board,
    items,
    tuning: dragTuning,
    placements,
    previewPlacement,
    writes,
    getWorkphaseItems,
    getMergedColumnItems,
    getStatusItems,
    getAttachedChildren,
    onColumnDrop,
    loadBoard,
    onDragStopped: forcedStop.report,
    armedStop,
    disarmStop: () => setArmedStop(null),
    rootRef: boardRootRef,
    hierarchyModalCardId: hierarchyModal.state.openCardId,
    openHierarchyModalAt: hierarchyModal.openAt,
    closeHierarchyModal: hierarchyModal.state.close,
  });

  // What each Stub is drawn by: the effective status worked out from the statuses the board holds.
  const effectiveStatusOf = useEffectiveStatusStore(items, placements, session);

  // The next drag, of any kind, takes the cue away.
  function startDrag(event: DragStartEvent) {
    forcedStop.clear();
    handleDragStart(event);
  }

  async function submitColumn(data: Parameters<typeof handleCreateColumn>[0]) {
    if (editingColumn === 'new') return handleCreateColumn(data);
    if (editingColumn) return handleUpdateColumn(editingColumn.id, data);
    return false;
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  // The same element in every branch below, so it stays mounted across the reload.
  const cue = <ForcedStopCue stop={forcedStop.stop} stopKey={forcedStop.stopKey} cueMs={dragTuning.forcedStopCueMs} />;

  if (loading) {
    return (
      <>
        {cue}
        <div className="flex h-64 items-center justify-center">
          <p className="text-zinc-500">Loading board…</p>
        </div>
      </>
    );
  }

  if (!board) {
    // This state draws no toolbar, so a failed switch shows nothing of which board is selected: the id is
    // here for a test to read (absent when the workflow has no board to select).
    return (
      <>
        {cue}
        <div className="flex h-64 items-center justify-center" data-selected-board-id={activeBoardId ?? undefined}>
          <p className="text-zinc-400">No board found for this workflow</p>
        </div>
      </>
    );
  }

  // How a list the user hasn't set starts: the setting as this board last loaded it, the Unsorted
  // bucket's too, so changing the setting leaves every Card drawn as it is until the board next loads.
  const attachedChildrenDefault = Boolean(board.showAttachedChildren);

  const workphaseIds = workphases.map(w => w.id);
  const needsAttention = board.unsorted.uncovered.length > 0 || hasUnknownWorkphaseItems(workphaseIds);

  return (
    <>
      {cue}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-4 shrink-0 space-y-2">
          <BoardToolbar
            boards={boards}
            activeBoardId={activeBoardId}
            setActiveBoardId={setActiveBoardId}
            readOnly={readOnly}
            handleCreateBoard={handleCreateBoard}
            handleRenameBoard={handleRenameBoard}
            handleDeleteBoard={handleDeleteBoard}
            handleToggleShowAttachedChildren={handleToggleShowAttachedChildren}
            onAddColumn={() => setEditingColumn('new')}
            onToggleWorkphaseManager={() => {
              setShowWorkphaseManager(v => !v);
              setWorkphaseNotice('');
            }}
            onToggleDragTuning={() => setShowDragTuning(v => !v)}
          />

          {showDragTuning && (
            <DragTuningPanel
              tuning={dragTuning}
              onChange={setDragTuning}
              session={session}
              inversions={inversions}
              armedStop={armedStop}
              onArmStop={setArmedStop}
              onClose={() => setShowDragTuning(false)}
            />
          )}

          {showWorkphaseManager && !readOnly && (
            <WorkphaseManagerPanel
              workphases={workphases}
              notice={workphaseNotice}
              onCreate={handleCreateWorkphase}
              onRename={handleRenameWorkphase}
              onDelete={handleDeleteWorkphase}
            />
          )}
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          modifiers={dragModifiers}
          onDragStart={startDrag}
          onDragMove={handleDragMove}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <NamedAnchorSync onSync={syncNamedAnchor} />
          {/* Around the carried copy too, which draws by the same effective status as its ghost. */}
          <EffectiveStatusContext value={effectiveStatusOf}>
            <DragSessionContext value={session}>
              <PlacementsContext value={placements}>
                <DragTuningContext value={dragTuning}>
                  <ForcedStopFlashContext value={dragTuning.forcedStopFlash ? forcedStop.flashItemId : null}>
                    <HierarchyModalContext value={hierarchyModal.state}>
                      <CardExpansionContext value={cardExpansion}>
                        <SortableContext items={board.columns.map(c => c.id)} strategy={horizontalListSortingStrategy}>
                          <BoardDragRoot ref={boardRootRef}>
                            <StatusColumn
                              status="backlog"
                              items={getStatusItems('backlog')}
                              itemTypes={itemTypes}
                              childCounts={childCounts}
                              getAttachedChildren={getAttachedChildren}
                              defaultExpanded={attachedChildrenDefault}
                              onCardClick={setSelectedItemId}
                            />

                            {board.columns.map(column => (
                              <BoardColumn
                                key={column.id}
                                column={column}
                                getWorkphaseItems={getWorkphaseItems}
                                getMergedColumnItems={getMergedColumnItems}
                                childCounts={childCounts}
                                getAttachedChildren={getAttachedChildren}
                                defaultExpanded={attachedChildrenDefault}
                                itemTypes={itemTypes}
                                onCreateItem={handleCreateItem}
                                onCardClick={setSelectedItemId}
                                onEdit={readOnly ? undefined : setEditingColumn}
                                onDelete={readOnly ? undefined : handleDeleteColumn}
                              />
                            ))}

                            <StatusColumn
                              status="done"
                              items={getStatusItems('done')}
                              itemTypes={itemTypes}
                              childCounts={childCounts}
                              getAttachedChildren={getAttachedChildren}
                              defaultExpanded={attachedChildrenDefault}
                              onCardClick={setSelectedItemId}
                            />

                            <UnsortedBucket
                              uncoveredWorkphases={board.unsorted.uncovered.map(r => r.workphase)}
                              unknownWorkphaseItems={getUnknownWorkphaseItems(workphaseIds)}
                              getWorkphaseItems={getWorkphaseItems}
                              needsAttention={needsAttention}
                              itemTypes={itemTypes}
                              childCounts={childCounts}
                              getAttachedChildren={getAttachedChildren}
                              defaultExpanded={attachedChildrenDefault}
                              onCardClick={setSelectedItemId}
                            />

                            {/* Inside the board root, so the drag's regions are read under one element and
                      the overlay colors reach its rows. Its backdrop is `fixed`, so it takes no
                      part in the board's own layout. */}
                            {hierarchyModal.shown && (
                              <HierarchyModal
                                key={hierarchyModal.shown.card.id}
                                card={hierarchyModal.shown.card}
                                itemTypes={itemTypes}
                                getAttachedChildren={getAttachedChildren}
                                anchor={hierarchyModal.shown.anchor}
                                onPlaced={readModalPlacement}
                                onCardClick={setSelectedItemId}
                                sheetOpen={selectedItemId !== null}
                                onClose={hierarchyModal.state.close}
                              />
                            )}
                          </BoardDragRoot>
                        </SortableContext>
                      </CardExpansionContext>
                    </HierarchyModalContext>
                  </ForcedStopFlashContext>
                </DragTuningContext>
              </PlacementsContext>
            </DragSessionContext>

            <DragOverlay modifiers={dragModifiers}>
              {session ? (
                // `overlayForm`/`overlayWidthPx` decide the *shape this same
                // instance* draws, not which component renders — see
                // KanbanCard.tsx's file header for why a component-type swap
                // here would break dnd-kit's own measurement of the overlay.
                <KanbanCard
                  item={session.activeItem}
                  itemTypes={itemTypes}
                  isOverlay
                  overlayForm={overlayForm}
                  overlayWidthPx={overlayWidthPx}
                  overlayProjection={session.projection}
                  overlayBranch={session.branch}
                />
              ) : null}
            </DragOverlay>
          </EffectiveStatusContext>
        </DndContext>

        {editingColumn && (
          <ColumnEditorModal
            workphases={workphases}
            column={editingColumn === 'new' ? undefined : editingColumn}
            onSubmit={submitColumn}
            onClose={() => {
              setEditingColumn(null);
              setColumnError('');
            }}
            error={columnError}
          />
        )}

        <ItemDetailPanel
          itemId={selectedItemId}
          items={items}
          itemTypes={itemTypes}
          itemDepthCap={board.itemDepthCap}
          onClose={() => setSelectedItemId(null)}
          onUpdate={handleItemUpdated}
          onDelete={handleItemDeleted}
          onNavigate={setSelectedItemId}
          onChildCreated={handleChildCreated}
        />
      </div>
    </>
  );
}
