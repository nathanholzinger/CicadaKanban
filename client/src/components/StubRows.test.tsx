// The Stub row's cases (`StubRows.tsx`): its done look and its checkbox, in a Card's section, in the static
// rows under the hierarchy modal's backdrop and in the carried copy.

import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import type { Item } from '../types';
import { DragTuningContext } from './workflow/DragTuningContext';
import { DEFAULT_DRAG_TUNING } from './workflow/dragTuning';
import { getAttachedChildrenFrom } from './workflow/itemListOps';
import { cardFrame, withBoardStatuses, type CardContext, type CardProps } from '../test/cardFrame';
import { makeItem } from '../test/itemFixture';

// What a describe draws a Card's section with over `items`: a Card's props as the board gives them, its
// children and their count, and a render of a Card inside the board's status providers, with its section cut
// at `sectionLevels`.
function sectionsOver(items: readonly Item[]) {
  const childrenOf = (parentId: string) => getAttachedChildrenFrom(items, parentId);
  return {
    sectionOf: (item: Item) => ({ item, childCount: childrenOf(item.id).length, getAttachedChildren: childrenOf }),
    draw: (props: CardProps, context: CardContext = {}, sectionLevels = DEFAULT_DRAG_TUNING.sectionLevels) =>
      render(
        withBoardStatuses(
          items,
          <DragTuningContext value={{ ...DEFAULT_DRAG_TUNING, sectionLevels }}>
            {cardFrame(props, context)}
          </DragTuningContext>,
        ),
      ),
  };
}

// A Stub is drawn as done by the effective status the board works out (wiki item-attachment §12): A is Active,
// with S1 (own Done), S1a under S1, and S2 (own Active); K is Backlog, with K2 (own Backlog).
describe('a Stub drawn as done', () => {
  const ITEMS = [
    makeItem('A'),
    makeItem('S1', { parentId: 'A', position: 1, status: 'done' }),
    makeItem('S1a', { parentId: 'S1' }),
    makeItem('S2', { parentId: 'A', position: 2 }),
    makeItem('K', { status: 'backlog', workphaseId: null }),
    makeItem('K2', { parentId: 'K', status: 'backlog' }),
  ];
  const [A, S1, , S2, K] = ITEMS;
  const { sectionOf, draw: renderDrawn } = sectionsOver(ITEMS);

  it('ATT-1.24: draws a Stub whose effective status is Done as done in its Card’s section, and a Backlog Stub as an Active one', () => {
    const active = renderDrawn(sectionOf(A));
    expect(active.getByText('Item S1')).toHaveAttribute('data-done', 'true');
    expect(active.getByText('Item S1a')).toHaveAttribute('data-done', 'true');
    const activeTitle = active.getByText('Item S2');
    expect(activeTitle).not.toHaveAttribute('data-done');
    const activeLook = activeTitle.className;
    active.unmount();

    const backlog = renderDrawn(sectionOf(K));
    const backlogTitle = backlog.getByText('Item K2');
    expect(backlogTitle).not.toHaveAttribute('data-done');
    expect(backlogTitle.className).toBe(activeLook);
  });

  it('draws it as done in the static rows under the hierarchy modal’s backdrop too', () => {
    const { getByText } = renderDrawn(sectionOf(A), { modalCardId: 'A' });

    expect(getByText('Item S1')).toHaveAttribute('data-done', 'true');
    expect(getByText('Item S2')).not.toHaveAttribute('data-done');
  });

  it('DRAG-7.36: an overflow row draws no done look, though the children it stands for are done', () => {
    const { getByText, getByTitle } = renderDrawn(sectionOf(A), {}, 1);

    expect(getByText('Item S1')).toHaveAttribute('data-done', 'true');
    const overflow = getByTitle('Show the whole hierarchy');
    expect(overflow).not.toHaveAttribute('data-done');
    expect(overflow.querySelector('[data-done]')).toBeNull();
  });

  it('DRAG-3.44: draws the carried copy in its Stub form by the item’s effective status, and no done look as a shortCard', () => {
    const copy = (item: typeof A, form: 'stub' | 'short-card') => {
      const rendered = renderDrawn({ item, isOverlay: true, overlayForm: form });
      const done = rendered.getByText(item.title).getAttribute('data-done');
      rendered.unmount();
      return done;
    };

    expect(copy(S1, 'stub')).toBe('true');
    expect(copy(S2, 'stub')).toBeNull();
    expect(copy(S1, 'short-card')).toBeNull();
  });
});

// Card A is Active, with Stub S, Active, and U, Done, and S1, Backlog, under S. Card D is Done, with Stub D1,
// Backlog. The statuses and the boxes are read from the board's readers, as `BoardView` provides them.
describe('a Stub’s checkbox', () => {
  const ITEMS = [
    makeItem('A'),
    makeItem('S', { parentId: 'A', position: 1 }),
    makeItem('S1', { parentId: 'S', status: 'backlog', position: 1 }),
    makeItem('U', { parentId: 'A', position: 2, status: 'done' }),
    makeItem('D', { status: 'done', workphaseId: null }),
    makeItem('D1', { parentId: 'D', status: 'backlog' }),
  ];
  const [A, S, , U, D] = ITEMS;
  const { sectionOf, draw: renderWithBoxes } = sectionsOver(ITEMS);
  const box = (rendered: ReturnType<typeof render>, title: string) =>
    rendered.getByRole('checkbox', { name: `Done: ${title}` });

  it('is drawn in each row of a Card’s section, checked when the Stub is drawn as done, beside the done look', () => {
    const rendered = renderWithBoxes(sectionOf(A));

    expect(box(rendered, 'Item S')).not.toBeChecked();
    expect(box(rendered, 'Item S1')).not.toBeChecked();
    expect(box(rendered, 'Item U')).toBeChecked();
    expect(rendered.getByText('Item U')).toHaveAttribute('data-done', 'true');
    for (const title of ['Item S', 'Item S1', 'Item U']) expect(box(rendered, title)).toBeEnabled();
  });

  it('is checked and disabled under a Card whose effective status is Done', () => {
    const rendered = renderWithBoxes(sectionOf(D));

    expect(box(rendered, 'Item D1')).toBeChecked();
    expect(box(rendered, 'Item D1')).toBeDisabled();
  });

  it('sets what the click sets, through the handler, and opens no Sheet', () => {
    const onItemCheck = vi.fn();
    const onCardClick = vi.fn();
    const rendered = renderWithBoxes({ ...sectionOf(A), onItemCheck, onCardClick });

    fireEvent.click(box(rendered, 'Item S'));
    fireEvent.click(box(rendered, 'Item U'));

    expect(onItemCheck.mock.calls).toEqual([
      ['S', 'done'],
      ['U', 'active'],
    ]);
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('writes nothing and opens no Sheet when it can’t be changed', () => {
    const onItemCheck = vi.fn();
    const onCardClick = vi.fn();
    const rendered = renderWithBoxes({ ...sectionOf(D), item: D, onItemCheck, onCardClick });

    fireEvent.click(box(rendered, 'Item D1'));

    expect(onItemCheck).not.toHaveBeenCalled();
    expect(onCardClick).not.toHaveBeenCalled();
    expect(box(rendered, 'Item D1')).toBeChecked();
  });

  it('starts no drag, the Stub’s or its Card’s, on a press of the box, one that can’t be changed included', () => {
    const press = (element: Element) => fireEvent.pointerDown(element, { isPrimary: true, button: 0 });
    const onDragStart = vi.fn();
    const active = renderWithBoxes({ ...sectionOf(A), onItemCheck: vi.fn() }, { onDragStart });
    press(box(active, 'Item S'));
    expect(onDragStart).not.toHaveBeenCalled();
    active.unmount();

    const done = renderWithBoxes({ ...sectionOf(D), item: D, onItemCheck: vi.fn() }, { onDragStart });
    press(box(done, 'Item D1'));
    expect(onDragStart).not.toHaveBeenCalled();

    // A press on the rest of the row starts the Stub's drag.
    press(done.getByText('Item D1'));
    expect(onDragStart).toHaveBeenCalledOnce();
    expect(onDragStart.mock.calls[0][0].active.id).toBe('D1');
  });

  it('takes no input on the dragged row, the ghost, which is drawn read-only', () => {
    const onItemCheck = vi.fn();
    const rendered = renderWithBoxes({ ...sectionOf(A), onItemCheck });
    fireEvent.pointerDown(rendered.getByText('Item S'), { isPrimary: true, button: 0 });

    const ghostBox = box(rendered, 'Item S');
    expect(ghostBox).toHaveAttribute('readonly');
    expect(ghostBox).toHaveAttribute('tabindex', '-1');
    expect(ghostBox).toBeEnabled();
    expect(box(rendered, 'Item U')).not.toHaveAttribute('readonly');
    fireEvent.click(ghostBox);
    expect(onItemCheck).not.toHaveBeenCalled();
  });

  it('is drawn read-only in the static rows under the hierarchy modal’s backdrop, and in the carried copy’s Stub form', () => {
    const backdrop = renderWithBoxes({ ...sectionOf(A), onItemCheck: vi.fn() }, { modalCardId: 'A' });
    expect(box(backdrop, 'Item U')).toBeChecked();
    expect(box(backdrop, 'Item S')).toHaveAttribute('readonly');
    expect(box(backdrop, 'Item S')).toBeEnabled();
    backdrop.unmount();

    const copy = renderWithBoxes({ item: U, isOverlay: true, overlayForm: 'stub' });
    expect(box(copy, 'Item U')).toBeChecked();
    expect(box(copy, 'Item U')).toHaveAttribute('readonly');
    expect(box(copy, 'Item U')).toHaveAttribute('tabindex', '-1');
    copy.unmount();

    const doneCopy = renderWithBoxes({ item: ITEMS[5], isOverlay: true, overlayForm: 'stub' });
    expect(box(doneCopy, 'Item D1')).toBeDisabled();
  });

  it('is not drawn on a shortCard copy, or on an overflow row', () => {
    const shortCard = renderWithBoxes({ item: S, isOverlay: true, overlayForm: 'short-card' });
    expect(shortCard.queryByRole('checkbox')).toBeNull();
    shortCard.unmount();

    const cut = renderWithBoxes(sectionOf(A), {}, 1);
    const overflow = cut.getByTitle('Show the whole hierarchy');
    expect(overflow.closest('[data-overflow-row]')?.querySelector('input')).toBeNull();
    expect(cut.getAllByRole('checkbox').map(el => el.getAttribute('aria-label'))).toEqual([
      'Done: Item S',
      'Done: Item U',
    ]);
  });
});
