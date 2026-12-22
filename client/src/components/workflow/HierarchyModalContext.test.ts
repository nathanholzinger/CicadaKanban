// `useHierarchyModalStore`: which Card's modal is open, and the close that follows its Card losing its Stubs,
// or being drawn as a Stub.

import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { makeItem } from '../../test/itemFixture';
import { NO_PLACEMENTS, getAttachedChildrenFrom } from './itemListOps';
import { useHierarchyModalStore } from './HierarchyModalContext';
import { useItemManagement } from './useItemManagement';

const withStub = [makeItem('c'), makeItem('s', { parentId: 'c' })];

function storeOver(items: ReturnType<typeof makeItem>[]) {
  return renderHook(
    ({ list }) => useHierarchyModalStore(list, parentId => getAttachedChildrenFrom(list, parentId), NO_PLACEMENTS),
    { initialProps: { list: items } },
  );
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

  // Card C, with Stub S, is opened, and then given the parent P, over the board's own item state
  // (`useItemManagement`): C is now drawn as a Stub in P's section, and its rows with it.
  describe('closes at once when its Card is drawn as a Stub', () => {
    const board = [makeItem('p'), ...withStub];
    const attachedC = makeItem('c', { parentId: 'p' });

    function openOverBoard() {
      const { result } = renderHook(() => {
        const management = useItemManagement(undefined, undefined, 'todo');
        const modal = useHierarchyModalStore(management.items, management.getAttachedChildren, management.placements);
        return { management, modal };
      });
      act(() => result.current.management.replaceItems(board));
      act(() => result.current.modal.state.open('c'));
      expect(result.current.modal.shown?.card.id).toBe('c');
      return result;
    }

    it('when the Sheet’s answer attaches it', () => {
      const result = openOverBoard();

      act(() => result.current.management.handleItemUpdated(attachedC));

      expect(result.current.modal.state.openCardId).toBeNull();
      expect(result.current.modal.shown).toBeNull();
    });

    it('when a reload draws it attached', () => {
      const result = openOverBoard();

      act(() => result.current.management.replaceItems([makeItem('p'), attachedC, makeItem('s', { parentId: 'c' })]));

      expect(result.current.modal.state.openCardId).toBeNull();
    });

    it('when a pending write previews it attached, before the answer', () => {
      const result = openOverBoard();

      act(() => result.current.management.previewPlacement('c', { parentId: 'p', slot: 'last' }));

      expect(result.current.modal.state.openCardId).toBeNull();
    });
  });
});
