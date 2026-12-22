import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import type { Item } from '../types';
import UnsortedBucket from './UnsortedBucket';
import {
  computeChildCounts,
  getAttachedChildrenFrom,
  getNoWorkphaseItemsFrom,
  getUnknownWorkphaseItemsFrom,
} from './workflow/itemListOps';
import { makeItem } from '../test/itemFixture';

// The bucket for a board whose workflow has one workphase, `w1`, that a column covers: what `BoardView`
// hands it from the live items.
function bucket(items: Item[]) {
  const unknown = getUnknownWorkphaseItemsFrom(items, ['w1']);
  return (
    <UnsortedBucket
      uncoveredWorkphases={[]}
      unknownWorkphaseItems={unknown}
      noWorkphaseItems={[]}
      getWorkphaseItems={() => []}
      needsAttention={unknown.length > 0}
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
  it('lists an item of no workphase with its title as it is now, and flags the bucket', () => {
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

// A workflow with no workphase: every Free, Active item is in Unsorted's Active (no workphases) group, whatever
// it's saved as, and raises the badge (wiki boards-columns-unsorted §10).
describe('the Active (no workphases) group', () => {
  const items = [
    makeItem('x', { workphaseId: null, title: 'Saved as Workflow', position: 1 }),
    makeItem('q', { trackingMode: 'quick', workphaseId: null, title: 'Saved as Quick', position: 2 }),
    makeItem('s', { parentId: 'x', workphaseId: null, title: 'Its Stub', position: 1 }),
  ];

  it('BCU-5.17: heads the group Active (no workphases), with each Active item’s Card and its Stubs, and shows the badge', () => {
    const noWorkphase = getNoWorkphaseItemsFrom(items, []);
    render(
      <UnsortedBucket
        uncoveredWorkphases={[]}
        unknownWorkphaseItems={getUnknownWorkphaseItemsFrom(items, [])}
        noWorkphaseItems={noWorkphase}
        getWorkphaseItems={() => []}
        needsAttention={noWorkphase.length > 0}
        itemTypes={[]}
        childCounts={computeChildCounts(items)}
        getAttachedChildren={parentId => getAttachedChildrenFrom(items, parentId)}
        defaultExpanded
        onCardClick={() => {}}
      />,
    );
    // The label sits in the group's header row, over its list.
    const group = screen.getByText('Active (no workphases)').parentElement!.parentElement!;
    expect(within(group).getByText('Saved as Workflow')).toBeInTheDocument();
    expect(within(group).getByText('Saved as Quick')).toBeInTheDocument();
    expect(within(group).getByText('Its Stub')).toBeInTheDocument();
    expect(screen.queryByText('Unknown workphase')).not.toBeInTheDocument();
    expect(screen.getByText('needs attention')).toBeInTheDocument();
  });
});
