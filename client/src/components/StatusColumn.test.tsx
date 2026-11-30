import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import type { Item } from '../types';
import { makeItem } from '../test/itemFixture';
import { makeDragSession } from '../test/dragFixtures';
import StatusColumn from './StatusColumn';
import { DragSessionContext, type DragSession } from './workflow/DragSessionContext';
import { DRAG_CARD_COUNT_ATTR, DRAG_REGION_ATTR, statusRegionKey, type StatusList } from './workflow/dragRegions';
import { startPopSession } from './workflow/popSession';

const CARRIED = makeItem('x');

function sessionAt(contextKey: string | null): DragSession {
  return makeDragSession({ activeItem: CARRIED, pop: startPopSession(contextKey) });
}

function frame(status: StatusList, items: Item[], session: DragSession | null = null) {
  return (
    <DndContext>
      <DragSessionContext value={session}>
        <StatusColumn
          status={status}
          items={items}
          itemTypes={[]}
          childCounts={{}}
          getAttachedChildren={() => []}
          defaultExpanded={false}
          onCardClick={() => {}}
        />
      </DragSessionContext>
    </DndContext>
  );
}

describe('the Backlog and Done lists', () => {
  it.each([
    ['backlog', 'Backlog'],
    ['done', 'Done'],
  ] as const)('is a group named for its status, with its count (%s)', (status, name) => {
    const { getByRole, getByText } = render(frame(status, [makeItem('a', { status }), makeItem('b', { status })]));

    expect(getByRole('group', { name })).toBeInTheDocument();
    expect(getByText('2')).toBeInTheDocument();
  });

  it.each(['backlog', 'done'] as const)('registers one drag region under its reserved key (%s)', status => {
    const { container } = render(frame(status, [makeItem('a', { status })]));

    const regions = container.querySelectorAll(`[${DRAG_REGION_ATTR}]`);
    expect(regions).toHaveLength(2); // the list, and the Card in it, which is its own Descendants region
    expect(container.querySelector(`[${DRAG_REGION_ATTR}="${statusRegionKey(status)}"]`)).not.toBeNull();
  });

  it.each([
    ['backlog', 'Backlog'],
    ['done', 'Done'],
  ] as const)('DRAG-3.31: at Board layer a populated list reads "Move to %s" in one bottom zone', (status, name) => {
    const { getByText, queryByText } = render(frame(status, [makeItem('a', { status })], sessionAt(null)));

    expect(getByText(`Move to ${name}`, { exact: true })).toBeInTheDocument();
    expect(queryByText('Move Top', { exact: true })).not.toBeInTheDocument();
    expect(queryByText('Move Bottom', { exact: true })).not.toBeInTheDocument();
  });

  it.each([
    ['backlog', 'Backlog'],
    ['done', 'Done'],
  ] as const)(
    'DRAG-3.31: an empty list names itself too, and the label gives way to the incoming ghost (%s)',
    (status, name) => {
      const { getByText, queryByText, container, rerender } = render(frame(status, [], sessionAt(null)));
      expect(getByText(`Move to ${name}`, { exact: true })).toBeInTheDocument();

      rerender(frame(status, [makeItem(CARRIED.id, { status })], sessionAt(null)));
      expect(container.querySelector('[data-item-id="x"]')).not.toBeNull();
      expect(queryByText(`Move to ${name}`, { exact: true })).not.toBeInTheDocument();
    },
  );

  it('counts the cards other than the carried one, for the band reservation', () => {
    const { container } = render(
      frame('done', [makeItem('a', { status: 'done' }), makeItem(CARRIED.id, { status: 'done' })], sessionAt(null)),
    );

    const list = container.querySelector(`[${DRAG_REGION_ATTR}="${statusRegionKey('done')}"]`);
    expect(list?.getAttribute(DRAG_CARD_COUNT_ATTR)).toBe('1');
  });
});
