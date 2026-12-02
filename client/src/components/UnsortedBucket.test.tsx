import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Item } from '../types';
import UnsortedBucket from './UnsortedBucket';
import { getUnknownWorkphaseItemsFrom, hasUnknownWorkphaseItem } from './workflow/itemListOps';
import { makeItem } from '../test/itemFixture';

// The bucket for a board whose workflow has one workphase, `w1`, that a column covers: what `BoardView`
// hands it from the live items.
function bucket(items: Item[]) {
  return (
    <UnsortedBucket
      uncoveredWorkphases={[]}
      unknownWorkphaseItems={getUnknownWorkphaseItemsFrom(items, ['w1'])}
      getWorkphaseItems={() => []}
      needsAttention={hasUnknownWorkphaseItem(items, ['w1'])}
      itemTypes={[]}
      childCounts={{}}
      getAttachedChildren={() => []}
      defaultExpanded={false}
      onCardClick={() => {}}
    />
  );
}

describe('ATT-9.16: an attached item shows with its parent, whatever its own workphaseId says', () => {
  it('is not listed in Unsorted, and raises nothing there', () => {
    // An attached item whose own workphaseId is none, under a parent that is filed.
    const parent = makeItem('a', { workphaseId: 'w1' });
    const stub = makeItem('x', { parentId: 'a', workphaseId: null });
    const { container, rerender } = render(bucket([parent]));
    expect(container).toBeEmptyDOMElement();

    // An Attached item is in no list of its own and is never an unknown one: the bucket stays closed.
    rerender(bucket([parent, stub]));
    expect(container).toBeEmptyDOMElement();
  });
});

describe('Unknown workphase, read from the live items', () => {
  it('lists an item of no workphase with its title as it is now, counts it, and flags the bucket', () => {
    const { rerender } = render(bucket([makeItem('u', { workphaseId: null, title: 'Before' })]));
    expect(screen.getByText('Unknown workphase')).toBeInTheDocument();
    expect(screen.getByText('Before')).toBeInTheDocument();
    expect(screen.getByText('needs attention')).toBeInTheDocument();

    rerender(bucket([makeItem('u', { workphaseId: null, title: 'After' })]));
    expect(screen.getByText('After')).toBeInTheDocument();
    expect(screen.queryByText('Before')).not.toBeInTheDocument();
  });

  it('tells the user to choose a workphase', () => {
    render(bucket([makeItem('u', { workphaseId: null })]));
    expect(screen.getByText('Unknown workphase')).toHaveAttribute(
      'title',
      expect.stringContaining('choose a workphase'),
    );
  });

  it('holds only Free, Active items: a Backlog or Done item with no workphase is in its own list', () => {
    const { container } = render(
      bucket([
        makeItem('b', { status: 'backlog', workphaseId: null }),
        makeItem('d', { status: 'done', workphaseId: null, position: null }),
      ]),
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('closes when its only item is deleted or given a workphase', () => {
    const { container, rerender } = render(bucket([makeItem('u', { workphaseId: null })]));
    expect(screen.getByRole('group', { name: 'Unsorted' })).toBeInTheDocument();

    rerender(bucket([makeItem('u', { workphaseId: 'w1' })]));
    expect(container).toBeEmptyDOMElement();

    rerender(bucket([makeItem('u', { workphaseId: null })]));
    rerender(bucket([]));
    expect(container).toBeEmptyDOMElement();
  });
});
