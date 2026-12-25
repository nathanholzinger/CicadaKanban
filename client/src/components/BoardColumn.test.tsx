import type { ComponentProps } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import type { Column, ColumnDisplayMode } from '../types';
import { makeItem } from '../test/itemFixture';
import { makeDragSession } from '../test/dragFixtures';
import { makeWorkphase } from '../test/workphaseFixture';
import BoardColumn from './BoardColumn';
import { DragSessionContext, type DragSession } from './workflow/DragSessionContext';
import { columnRegionKey, descendantsRegionKey, DRAG_REGION_ATTR, subrowRegionKey } from './workflow/dragRegions';
import { startPopSession } from './workflow/popSession';

const CARD = makeItem('p', { workphaseId: 'merged-phase' });
const CARRIED = makeItem('x');

function makeColumn(id: string, workphaseIds: string[], displayMode: ColumnDisplayMode): Column {
  return {
    id,
    boardId: 'board',
    name: id,
    displayName: id,
    startWorkphaseId: workphaseIds[0],
    endWorkphaseId: workphaseIds.at(-1)!,
    displayMode,
    position: 1,
    createdAt: 0,
    broken: false,
    entryWorkphaseId: workphaseIds[0],
    subRows: workphaseIds.map((id, index) => ({ workphase: makeWorkphase(id, { position: index + 1 }), items: [] })),
  };
}

const COLUMNS = [
  makeColumn('merged', ['merged-phase'], 'merged'),
  makeColumn('expanded', ['first-phase', 'second-phase'], 'expanded'),
];
const MERGED = columnRegionKey('merged');
const FIRST = subrowRegionKey('expanded', 'first-phase');
const SECOND = subrowRegionKey('expanded', 'second-phase');

function sessionAt(contextKey: string | null): DragSession {
  return makeDragSession({ activeItem: CARRIED, pop: startPopSession(contextKey) });
}

// Two of the props the board hands a column: the workflow's first workphase, and the add form's create.
interface FrameOptions {
  firstWorkphaseId?: string | null;
  onCreateItem?: ComponentProps<typeof BoardColumn>['onCreateItem'];
}

function frame(session: DragSession | null, columns = COLUMNS, items = [CARD], options: FrameOptions = {}) {
  const { firstWorkphaseId = 'merged-phase', onCreateItem = () => {} } = options;
  return (
    <DndContext>
      <DragSessionContext value={session}>
        <SortableContext items={columns.map(column => column.id)}>
          {columns.map(column => (
            <BoardColumn
              key={column.id}
              column={column}
              getWorkphaseItems={id => items.filter(item => item.workphaseId === id)}
              getMergedColumnItems={ids => items.filter(item => ids.includes(item.workphaseId!))}
              firstWorkphaseId={firstWorkphaseId}
              childCounts={{}}
              getAttachedChildren={() => []}
              defaultExpanded={false}
              itemTypes={[]}
              onCreateItem={onCreateItem}
              onCardClick={() => {}}
            />
          ))}
        </SortableContext>
      </DragSessionContext>
    </DndContext>
  );
}

const activeContexts = (container: HTMLElement) => [...container.querySelectorAll('[data-active-context="true"]')];
const region = (container: HTMLElement, key: string) => container.querySelector(`[${DRAG_REGION_ATTR}="${key}"]`);

describe('the rendered active drag context', () => {
  it('DRAG-1.26: marks only the merged list region when it is locked', () => {
    const { container, rerender } = render(frame(null));
    expect(activeContexts(container)).toEqual([]);

    rerender(frame(sessionAt(MERGED)));

    expect(region(container, MERGED)).toHaveAttribute('data-active-context', 'true');
    expect(activeContexts(container)).toEqual([region(container, MERGED)]);
  });

  it('DRAG-1.26: transfers the mark between exact expanded sub-rows without marking their outer column', () => {
    const { container, rerender, getByRole } = render(frame(sessionAt(FIRST)));

    for (const key of [FIRST, SECOND]) {
      rerender(frame(sessionAt(key)));
      expect(region(container, key)).toHaveAttribute('data-active-context', 'true');
      expect(activeContexts(container)).toEqual([region(container, key)]);
      expect(getByRole('group', { name: 'expanded' })).not.toHaveAttribute('data-active-context');
    }
  });

  it('DRAG-1.26: transfers the sole mark between list and Card, and clears it at Board or drag end', () => {
    const { container, rerender, getByRole } = render(frame(sessionAt(MERGED)));
    expect(activeContexts(container)).toEqual([region(container, MERGED)]);

    rerender(frame(sessionAt(descendantsRegionKey(CARD.id))));
    expect(activeContexts(container)).toEqual([getByRole('article', { name: CARD.title })]);
    expect(region(container, MERGED)).not.toHaveAttribute('data-active-context');

    rerender(frame(sessionAt(MERGED)));
    expect(activeContexts(container)).toEqual([region(container, MERGED)]);
    expect(getByRole('article', { name: CARD.title })).not.toHaveAttribute('data-active-context');

    rerender(frame(sessionAt(null)));
    expect(activeContexts(container)).toEqual([]);

    rerender(frame(sessionAt(SECOND)));
    expect(activeContexts(container)).toEqual([region(container, SECOND)]);
    rerender(frame(null));
    expect(activeContexts(container)).toEqual([]);
  });
});

describe('the board-layer band label source', () => {
  const active = { ...makeColumn('active', ['active-phase'], 'merged'), displayName: 'Working display' };
  const doneBase = makeColumn('done', ['done-phase'], 'merged');
  // A workphase that is merely named Done is an ordinary one, its column positional like any other.
  // The Done list (wiki boards-columns-unsorted §3b) is `StatusColumn`'s.
  const namedDone: Column = {
    ...doneBase,
    displayName: 'Finished display',
    subRows: [{ workphase: { ...doneBase.subRows[0].workphase, name: 'Done' }, items: [] }],
  };
  const filed = makeItem('d', { workphaseId: 'done-phase' });

  it.each(['merged', 'expanded'] as const)(
    'a populated column over a workphase named Done keeps Top and Bottom, as any column (%s)',
    displayMode => {
      const { getByText, queryByText } = render(frame(sessionAt(null), [{ ...namedDone, displayMode }], [filed]));

      expect(getByText('Move Top', { exact: true })).toBeInTheDocument();
      expect(getByText('Move Bottom', { exact: true })).toBeInTheDocument();
      expect(queryByText('Move to Done', { exact: true })).not.toBeInTheDocument();
    },
  );

  it('an empty active region names the region and populated active regions keep Top and Bottom', () => {
    const { getByText, queryByText, rerender } = render(frame(sessionAt(null), [active], []));
    expect(getByText('Move to Working display', { exact: true })).toBeInTheDocument();
    expect(queryByText('Move to active-phase', { exact: true })).not.toBeInTheDocument();

    rerender(frame(sessionAt(null), [active], [makeItem('a', { workphaseId: 'active-phase' })]));
    expect(getByText('Move Top', { exact: true })).toBeInTheDocument();
    expect(getByText('Move Bottom', { exact: true })).toBeInTheDocument();
    expect(queryByText('Move to Working display', { exact: true })).not.toBeInTheDocument();
  });
});

// The add form's Quick option, offered by the column covering the workflow's first workphase, merged or not
// (wiki item-attachment §14).
describe('the add form’s Quick option', () => {
  function columnWithForm(column: Column, firstWorkphaseId: string | null) {
    const onCreateItem = vi.fn();
    render(frame(null, [column], [], { firstWorkphaseId, onCreateItem }));
    return onCreateItem;
  }

  it('ATT-10.13: the column covering the first workphase offers it, off, and its create is Quick only with it on', async () => {
    const user = userEvent.setup();
    const onCreateItem = columnWithForm(makeColumn('a', ['w1'], 'merged'), 'w1');
    await user.click(screen.getByRole('button', { name: '+ Add item' }));
    const quick = screen.getByRole('checkbox', { name: 'Quick' });
    expect(quick).not.toBeChecked();

    await user.type(screen.getByPlaceholderText('Item title...'), 'Off{Enter}');
    expect(onCreateItem).toHaveBeenLastCalledWith('w1', 'Off', null, false);

    await user.click(screen.getByRole('button', { name: '+ Add item' }));
    await user.click(screen.getByRole('checkbox', { name: 'Quick' }));
    await user.type(screen.getByPlaceholderText('Item title...'), 'On{Enter}');
    expect(onCreateItem).toHaveBeenLastCalledWith('w1', 'On', null, true);
  });

  it('ATT-10.14: no other column offers it, and none does when no column covers the first workphase', async () => {
    const user = userEvent.setup();
    const a = makeColumn('a', ['w1'], 'merged');
    const b = makeColumn('b', ['w2'], 'merged');
    // Opens the column's add form, and reads the Quick option it offers, if any.
    const quickOptionOf = async (columnName: string) => {
      const column = screen.getByRole('group', { name: columnName });
      await user.click(within(column).getByRole('button', { name: '+ Add item' }));
      return within(column).queryByRole('checkbox', { name: 'Quick' });
    };

    // A covers the first workphase, and offers it.
    const beside = render(frame(null, [a, b], [], { firstWorkphaseId: 'w1' }));
    expect(await quickOptionOf('a')).toBeInTheDocument();
    expect(await quickOptionOf('b')).not.toBeInTheDocument();
    beside.unmount();

    // A deleted: no column covers the first workphase.
    render(frame(null, [b], [], { firstWorkphaseId: 'w1' }));
    expect(await quickOptionOf('b')).not.toBeInTheDocument();
  });
});
