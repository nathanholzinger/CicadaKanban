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

  it.each(['backlog', 'done'] as const)(
    'registers its list under its reserved key, beside the Card’s own region (%s)',
    status => {
      const { container } = render(frame(status, [makeItem('a', { status })]));

      const regions = container.querySelectorAll(`[${DRAG_REGION_ATTR}]`);
      expect(regions).toHaveLength(2); // the list, and the Card in it, which is its own Descendants region
      expect(container.querySelector(`[${DRAG_REGION_ATTR}="${statusRegionKey(status)}"]`)).not.toBeNull();
    },
  );

  it('at Board layer a populated Done list reads "Move to Done" in one zone', () => {
    const { getByText, queryByText } = render(frame('done', [makeItem('a', { status: 'done' })], sessionAt(null)));

    expect(getByText('Move to Done', { exact: true })).toBeInTheDocument();
    expect(queryByText('Move Top', { exact: true })).not.toBeInTheDocument();
    expect(queryByText('Move Bottom', { exact: true })).not.toBeInTheDocument();
  });

  it('DRAG-3.42: at Board layer a populated Done list reserves its one zone above its first card', () => {
    const { container } = render(
      frame('done', [makeItem('a', { status: 'done' }), makeItem('b', { status: 'done' })], sessionAt(null)),
    );

    const zone = container.querySelector('[data-carve-zone="single"]');
    const firstCard = container.querySelector('[data-item-id="a"]');
    expect(zone).not.toBeNull();
    expect(firstCard).not.toBeNull();
    expect(zone!.compareDocumentPosition(firstCard!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('[data-carve-divider]')).toBeNull();
  });

  it('DRAG-3.43: at Board layer a populated Backlog list reads "Move Top" and "Move Bottom", and no "Move to Backlog"', () => {
    const { getByText, queryByText } = render(
      frame('backlog', [makeItem('a', { status: 'backlog' })], sessionAt(null)),
    );

    expect(getByText('Move Top', { exact: true })).toBeInTheDocument();
    expect(getByText('Move Bottom', { exact: true })).toBeInTheDocument();
    expect(queryByText('Move to Backlog', { exact: true })).not.toBeInTheDocument();
  });

  it.each([
    ['backlog', 'Backlog'],
    ['done', 'Done'],
  ] as const)('an empty list names itself too, and the label gives way to the incoming ghost (%s)', (status, name) => {
    const { getByText, queryByText, container, rerender } = render(frame(status, [], sessionAt(null)));
    expect(getByText(`Move to ${name}`, { exact: true })).toBeInTheDocument();

    rerender(frame(status, [makeItem(CARRIED.id, { status })], sessionAt(null)));
    expect(container.querySelector('[data-item-id="x"]')).not.toBeNull();
    expect(queryByText(`Move to ${name}`, { exact: true })).not.toBeInTheDocument();
  });

  it('counts the cards other than the carried one, for the band reservation', () => {
    const { container } = render(
      frame('done', [makeItem('a', { status: 'done' }), makeItem(CARRIED.id, { status: 'done' })], sessionAt(null)),
    );

    const list = container.querySelector(`[${DRAG_REGION_ATTR}="${statusRegionKey('done')}"]`);
    expect(list?.getAttribute(DRAG_CARD_COUNT_ATTR)).toBe('1');
  });
});
