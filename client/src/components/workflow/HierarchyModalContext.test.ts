// `useHierarchyModalStore`: which Card's modal is open, and the close that follows its Card losing its Stubs.

import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { makeItem } from '../../test/itemFixture';
import { getAttachedChildrenFrom } from './itemListOps';
import { useHierarchyModalStore } from './HierarchyModalContext';

const withStub = [makeItem('c'), makeItem('s', { parentId: 'c' })];

function storeOver(items: ReturnType<typeof makeItem>[]) {
  return renderHook(({ list }) => useHierarchyModalStore(list, parentId => getAttachedChildrenFrom(list, parentId)), {
    initialProps: { list: items },
  });
}

describe('useHierarchyModalStore', () => {
  it('is closed until a Card opens it, and shows that Card, centered for a click', () => {
    const { result } = storeOver(withStub);
    expect(result.current.shown).toBeNull();

    act(() => result.current.state.open('c'));

    expect(result.current.state.openCardId).toBe('c');
    expect(result.current.shown).toMatchObject({ card: { id: 'c' }, anchor: null });
  });

  it('holds the cursor a hold during a drag opened it at', () => {
    const { result } = storeOver(withStub);

    act(() => result.current.openAt('c', { x: 40, y: 60 }));

    expect(result.current.shown?.anchor).toEqual({ x: 40, y: 60 });
  });

  it('closes on request', () => {
    const { result } = storeOver(withStub);
    act(() => result.current.state.open('c'));

    act(() => result.current.state.close());

    expect(result.current.state.openCardId).toBeNull();
    expect(result.current.shown).toBeNull();
  });

  it('closes when its Card has no Stubs left, and when its Card is gone', () => {
    const { result, rerender } = storeOver(withStub);
    act(() => result.current.state.open('c'));

    rerender({ list: [makeItem('c')] });
    expect(result.current.state.openCardId).toBeNull();

    act(() => result.current.state.open('c'));
    expect(result.current.shown).toBeNull();

    rerender({ list: withStub });
    act(() => result.current.state.open('c'));
    expect(result.current.state.openCardId).toBe('c');
    rerender({ list: [] });
    expect(result.current.state.openCardId).toBeNull();
  });
});
