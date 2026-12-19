import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import KanbanCard from './KanbanCard';
import { HierarchyModalContext } from './workflow/HierarchyModalContext';
import { CardExpansionContext, useCardExpansionStore } from './workflow/CardExpansionContext';
import { DragSessionContext, type DescendantsProjection, type DragSession } from './workflow/DragSessionContext';
import { classifyDragTargets } from './workflow/dragClassification';
import { DRAG_CARD_ATTR, DRAG_REGION_ATTR, descendantsRegionKey } from './workflow/dragRegions';
import { DragTuningContext } from './workflow/DragTuningContext';
import { DEFAULT_DRAG_TUNING } from './workflow/dragTuning';
import { EffectiveStatusContext, StubCheckContext } from './workflow/EffectiveStatusContext';
import { NO_PLACEMENTS, effectiveStatusReader, getAttachedChildrenFrom, stubCheckReader } from './workflow/itemListOps';
import { startPopSession } from './workflow/popSession';
import { freeOrigin, makeDragSession, stubOrigin } from '../test/dragFixtures';
import { makeItem } from '../test/itemFixture';
import { SHORT_CARD_HEIGHT_PX, descendantsIndentPx } from './cardMetrics';

const CARD = makeItem('p');
const CHILD = makeItem('c', { parentId: 'p', position: 1 });
const CARRIED = makeItem('x');
const attachedChildren = (parentId: string) => (parentId === 'p' ? [CHILD] : []);

// The drag of the Free Card X, locked at P's Descendants layer.
function lockedAtP(): DragSession {
  return makeDragSession({
    activeItem: CARRIED,
    classification: classifyDragTargets('x', [CARD, CHILD, CARRIED], 12),
    pop: startPopSession(descendantsRegionKey('p')),
  });
}

type CardProps = Partial<Parameters<typeof KanbanCard>[0]>;
type CardContext = { session?: DragSession | null; modalCardId?: string | null };

function cardFrame(props: CardProps, { session = null, modalCardId = null }: CardContext = {}) {
  return (
    <DndContext>
      <DragSessionContext value={session}>
        <HierarchyModalContext value={{ openCardId: modalCardId, open: () => {}, close: () => {} }}>
          <KanbanCard item={CARD} {...props} />
        </HierarchyModalContext>
      </DragSessionContext>
    </DndContext>
  );
}

function renderCard(props: CardProps = {}, context: CardContext = {}) {
  return render(cardFrame(props, context));
}

// What `BoardView` is to the Cards: the one holder of which lists the user has set, through the same
// store, which a test's rerender keeps as the board's reload keeps it.
function BoardStore({ children }: { children: ReactNode }) {
  return <CardExpansionContext value={useCardExpansionStore()}>{children}</CardExpansionContext>;
}

const regionElements = (container: HTMLElement) => [...container.querySelectorAll(`[${DRAG_REGION_ATTR}]`)];

describe("a Card is its Descendants layer's drag region", () => {
  it('a Card with nothing attached carries it too, on its root element', () => {
    const { container } = renderCard();

    const [root, ...rest] = regionElements(container);
    expect(rest).toEqual([]);
    expect(root.getAttribute(DRAG_REGION_ATTR)).toBe(descendantsRegionKey('p'));
    expect(root).toHaveAttribute('role', 'article');
    expect(root.getAttribute(DRAG_CARD_ATTR)).toBe('p');
  });

  it('a Card with children carries it on its root, one element for the key, its section none', () => {
    const { container, getByRole } = renderCard({ childCount: 1, getAttachedChildren: attachedChildren });

    expect(regionElements(container)).toEqual([getByRole('article', { name: CARD.title })]);
    expect(container.querySelector('[data-item-id="c"]')).not.toBeNull();
  });

  it("DRAG-7.10: while the hierarchy modal holds its rows the modal's list carries the key, so the Card keeps only its id", () => {
    const { container, getByRole } = renderCard(
      { childCount: 1, getAttachedChildren: attachedChildren },
      { modalCardId: 'p' },
    );

    expect(regionElements(container)).toEqual([]);
    expect(getByRole('article', { name: CARD.title }).getAttribute(DRAG_CARD_ATTR)).toBe('p');
  });

  it("the DragOverlay's floating copy is no region and names no Card", () => {
    const { container } = renderCard({ isOverlay: true });

    expect(regionElements(container)).toEqual([]);
    expect(container.querySelector(`[${DRAG_CARD_ATTR}]`)).toBeNull();
  });
});

describe('a Card the drag is locked at', () => {
  it('is forced open and marked as the active context, however the user left it', () => {
    const collapsed = { childCount: 1, getAttachedChildren: attachedChildren, defaultExpanded: false };
    const idle = renderCard(collapsed);
    expect(idle.container.querySelector('[data-item-id="c"]')).toBeNull();
    expect(idle.getByRole('article', { name: CARD.title })).not.toHaveAttribute('data-active-context');
    idle.unmount();

    const locked = renderCard(collapsed, { session: lockedAtP() });
    expect(locked.container.querySelector('[data-item-id="c"]')).not.toBeNull();
    expect(locked.getByRole('article', { name: CARD.title })).toHaveAttribute('data-active-context', 'true');
  });

  it("DRAG-4.12: a childless Card draws the carried item's ghost as the one row of its section, once the board previews it there", () => {
    // The board previews the carried item attaching to P, so P's children, as the Card is given
    // them, are the carried item alone.
    const { container } = renderCard(
      { childCount: 1, getAttachedChildren: () => [CARRIED], defaultExpanded: false },
      { session: lockedAtP() },
    );

    expect([...container.querySelectorAll('[data-item-id]')].map(el => el.getAttribute('data-item-id'))).toEqual([
      'p',
      'x',
    ]);
  });

  it("is not marked while the drag is at another Card's layer", () => {
    const session = { ...lockedAtP(), pop: startPopSession(descendantsRegionKey('other')) };
    const { getByRole } = renderCard({}, { session });

    expect(getByRole('article', { name: CARD.title })).not.toHaveAttribute('data-active-context');
  });

  // The zoom clears the column's shuffle in the render that mounts the section's rows, and dnd-kit
  // measures each row once, as it mounts: a Card still sliding back then leaves every row's
  // measured rect off by what is left of the slide, for the rest of the drag.
  it('does not slide: its sortable transition is off, so its rows are measured where it rests', () => {
    const idle = renderCard();
    expect(idle.getByRole('article', { name: CARD.title })).not.toHaveStyle({ transition: 'none' });
    idle.unmount();

    const locked = renderCard({}, { session: lockedAtP() });
    expect(locked.getByRole('article', { name: CARD.title })).toHaveStyle({ transition: 'none' });
  });
});

describe('a zoomed Card retaining its expansion after attachment', () => {
  const OTHER = makeItem('e');
  const OTHER_CHILD = makeItem('ec', { parentId: OTHER.id });

  function twoCards(
    session: DragSession | null,
    attached = false,
    saved = false,
    retainedParentId: string | null = null,
  ) {
    const incoming = saved
      ? makeItem(CARRIED.id, { parentId: CARD.id })
      : makeItem(CARRIED.id, { parentId: retainedParentId, isAttached: 0 });
    const children = (parentId: string) => {
      if (parentId === CARD.id) return attached ? [CHILD, incoming] : [CHILD];
      return parentId === OTHER.id ? [OTHER_CHILD] : [];
    };
    return (
      <BoardStore>
        <DndContext>
          <DragSessionContext value={session}>
            <KanbanCard item={CARD} childCount={attached ? 2 : 1} getAttachedChildren={children} />
            <KanbanCard item={OTHER} childCount={1} getAttachedChildren={children} />
          </DragSessionContext>
        </DndContext>
      </BoardStore>
    );
  }

  it.each([null, CARD.id])(
    'DRAG-1.33: retains the zoomed target open from release through its saved answer for a Free item with retained parent %s, leaving another Card expanded',
    retainedParentId => {
      const { getByRole, rerender } = render(twoCards(null, false, false, retainedParentId));
      const target = () => within(getByRole('article', { name: CARD.title }));
      const other = () => within(getByRole('article', { name: OTHER.title }));
      fireEvent.click(target().getByTitle('Hide attached children'));
      expect(target().queryByText(CHILD.title)).toBeNull();
      expect(other().getByText(OTHER_CHILD.title)).toBeInTheDocument();

      const session = {
        ...lockedAtP(),
        activeItem: makeItem(CARRIED.id, { parentId: retainedParentId, isAttached: 0 }),
      };
      rerender(twoCards(session, true, false, retainedParentId));
      expect(target().getByText(CHILD.title)).toBeInTheDocument();
      expect(target().getByText(CARRIED.title)).toBeInTheDocument();

      rerender(twoCards(null, true, false, retainedParentId));
      expect(target().getByTitle('Hide attached children')).toBeInTheDocument();
      expect(target().getByText(CARRIED.title)).toBeInTheDocument();
      rerender(twoCards(null, true, true));
      expect(target().getByText(CHILD.title)).toBeInTheDocument();
      expect(target().getByText(CARRIED.title)).toBeInTheDocument();
      expect(other().getByText(OTHER_CHILD.title)).toBeInTheDocument();

      fireEvent.click(target().getByTitle('Hide attached children'));
      rerender(twoCards(null, true, true));
      expect(target().queryByText(CARRIED.title)).toBeNull();
      expect(other().getByText(OTHER_CHILD.title)).toBeInTheDocument();
    },
  );

  it.each(['pop-out', 'cancel'] as const)(
    'DRAG-1.33: restores the collapsed target after %s without attachment and leaves another Card expanded',
    ending => {
      const { getByRole, rerender } = render(twoCards(null));
      const target = () => within(getByRole('article', { name: CARD.title }));
      fireEvent.click(target().getByTitle('Hide attached children'));
      rerender(twoCards(lockedAtP(), true));
      expect(target().getByText(CHILD.title)).toBeInTheDocument();

      const after = ending === 'pop-out' ? makeDragSession({ pop: startPopSession(null) }) : null;
      rerender(twoCards(after));
      expect(target().queryByText(CHILD.title)).toBeNull();
      expect(target().queryByText(CARRIED.title)).toBeNull();
      rerender(twoCards(null));
      expect(target().queryByText(CHILD.title)).toBeNull();
      expect(within(getByRole('article', { name: OTHER.title })).getByText(OTHER_CHILD.title)).toBeInTheDocument();
    },
  );

  it('DRAG-1.33: a same-parent Stub reorder does not replace the target Card’s collapsed preference', () => {
    const { getByRole, rerender } = render(twoCards(null));
    const target = () => within(getByRole('article', { name: CARD.title }));
    fireEvent.click(target().getByTitle('Hide attached children'));
    const session = makeDragSession({
      activeItem: CHILD,
      pop: startPopSession(descendantsRegionKey(CARD.id)),
      origin: stubOrigin(CARD.id),
      containingCardId: CARD.id,
    });
    rerender(twoCards(session));
    expect(target().getByText(CHILD.title)).toBeInTheDocument();

    rerender(twoCards(null));
    expect(target().queryByText(CHILD.title)).toBeNull();
  });
});

// The list is the user's choice about the Card, kept above it (wiki item-attachment §12): a Card drawn
// again as another instance, in another column or after the board reloads, has it as the user left it.
describe('a Card’s list of Stubs, as the user set it', () => {
  const shown = (container: HTMLElement) => container.querySelector('[data-item-id="c"]') !== null;
  // `instance` names the Card's instance: a new one is a Card drawn again, under the same store.
  const frame = (props: CardProps, instance = 'first') => (
    <BoardStore>
      <DndContext>
        <KanbanCard key={instance} item={CARD} childCount={1} getAttachedChildren={attachedChildren} {...props} />
      </DndContext>
    </BoardStore>
  );

  it.each([true, false])('stays %s when the Card is drawn again as a new instance', open => {
    const { container, getByTitle, rerender } = render(frame({ defaultExpanded: !open }));
    fireEvent.click(getByTitle(open ? 'Show attached children' : 'Hide attached children'));
    expect(shown(container)).toBe(open);

    // A move to another column, or a reload, draws the Card as a new instance.
    rerender(frame({ defaultExpanded: !open }, 'elsewhere'));

    expect(shown(container)).toBe(open);
  });

  it('starts a list the user has not set from the setting the Card is given', () => {
    const open = render(frame({ defaultExpanded: true }));
    expect(shown(open.container)).toBe(true);
    open.unmount();

    const closed = render(frame({ defaultExpanded: false }));
    expect(shown(closed.container)).toBe(false);
  });

  it('is left as it is by a change of the setting, once the user has set it', () => {
    const { container, getByTitle, rerender } = render(frame({ defaultExpanded: true }));
    fireEvent.click(getByTitle('Hide attached children'));

    rerender(frame({ defaultExpanded: false }, 'after the setting changed'));
    expect(shown(container)).toBe(false);
    fireEvent.click(getByTitle('Show attached children'));
    rerender(frame({ defaultExpanded: false }, 'and again'));

    expect(shown(container)).toBe(true);
  });
});

// A pickup takes its branch with it, whether the item is a Stub or a Free Card: P's section holds A, D
// (the one carried, with D1 under it and D1a under that) and C. D1 and D1a leave the section while the
// session holds them. A Free Card's drag has D previewed in the section as a Stub, so its row is drawn
// and its children are not.
describe('a Card whose section holds the branch of a carried item', () => {
  const D = makeItem('d', { parentId: 'p', position: 2 });
  const ROWS = [
    makeItem('a', { parentId: 'p', position: 1 }),
    D,
    makeItem('d1', { parentId: 'd' }),
    makeItem('d1a', { parentId: 'd1' }),
    makeItem('c', { parentId: 'p', position: 3 }),
  ];
  const BRANCH = { ids: new Set(['d1', 'd1a']), children: 1, descendants: 2 };
  const childrenOf = (parentId: string) => getAttachedChildrenFrom(ROWS, parentId);
  const carrying = (kind: 'stub' | 'free') =>
    makeDragSession({
      activeItem: D,
      classification: classifyDragTargets('d', [CARD, ...ROWS], 12),
      pop: startPopSession(descendantsRegionKey('p')),
      origin: kind === 'stub' ? stubOrigin('p') : freeOrigin('todo'),
      containingCardId: kind === 'stub' ? 'p' : null,
      branch: BRANCH,
    });
  const rowIds = (container: HTMLElement) =>
    [...container.querySelectorAll('[data-item-id]')].map(el => el.getAttribute('data-item-id'));

  it.each(['stub', 'free'] as const)(
    'DRAG-8.1, DRAG-8.5, DRAG-8.6: draws none of the branch of a carried %s, and every other row where it was',
    kind => {
      const { container } = renderCard({ childCount: 3, getAttachedChildren: childrenOf }, { session: carrying(kind) });

      expect(rowIds(container)).toEqual(['p', 'a', 'd', 'c']);
    },
  );

  it('DRAG-8.1, DRAG-8.5, DRAG-8.6: draws none of it in the static rows under the hierarchy modal’s backdrop either', () => {
    const { queryByText } = renderCard(
      { childCount: 3, getAttachedChildren: childrenOf },
      { session: carrying('free'), modalCardId: 'p' },
    );

    expect(queryByText('Item c')).toBeInTheDocument();
    expect(queryByText('Item d1')).toBeNull();
    expect(queryByText('Item d1a')).toBeNull();
  });

  it('DRAG-8.1, DRAG-8.5, DRAG-8.6: draws it again once the drag is over', () => {
    const props = { childCount: 3, getAttachedChildren: childrenOf };
    const { container, rerender } = renderCard(props, { session: carrying('free') });
    expect(rowIds(container)).toEqual(['p', 'a', 'd', 'c']);

    rerender(cardFrame(props));

    expect(rowIds(container)).toEqual(['p', 'a', 'd', 'd1', 'd1a', 'c']);
  });
});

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
  const childrenOf = (parentId: string) => getAttachedChildrenFrom(ITEMS, parentId);
  const sectionOf = (item: typeof A) => ({
    item,
    childCount: childrenOf(item.id).length,
    getAttachedChildren: childrenOf,
  });
  const renderDrawn = (
    props: CardProps,
    context: CardContext = {},
    sectionLevels = DEFAULT_DRAG_TUNING.sectionLevels,
  ) =>
    render(
      <EffectiveStatusContext value={effectiveStatusReader(ITEMS, NO_PLACEMENTS)}>
        <DragTuningContext value={{ ...DEFAULT_DRAG_TUNING, sectionLevels }}>
          {cardFrame(props, context)}
        </DragTuningContext>
      </EffectiveStatusContext>,
    );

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
  const childrenOf = (parentId: string) => getAttachedChildrenFrom(ITEMS, parentId);
  const sectionOf = (item: typeof A) => ({
    item,
    childCount: childrenOf(item.id).length,
    getAttachedChildren: childrenOf,
  });
  const box = (rendered: ReturnType<typeof render>, title: string) =>
    rendered.getByRole('checkbox', { name: `Done: ${title}` });

  function renderWithBoxes(props: CardProps, context: CardContext = {}, onDragStart = vi.fn()) {
    const { session = null, modalCardId = null } = context;
    return render(
      <EffectiveStatusContext value={effectiveStatusReader(ITEMS, NO_PLACEMENTS)}>
        <StubCheckContext value={stubCheckReader(ITEMS, NO_PLACEMENTS)}>
          <DndContext onDragStart={onDragStart}>
            <DragSessionContext value={session}>
              <HierarchyModalContext value={{ openCardId: modalCardId, open: () => {}, close: () => {} }}>
                <KanbanCard item={A} {...props} />
              </HierarchyModalContext>
            </DragSessionContext>
          </DndContext>
        </StubCheckContext>
      </EffectiveStatusContext>,
    );
  }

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
    const onStubCheck = vi.fn();
    const onCardClick = vi.fn();
    const rendered = renderWithBoxes({ ...sectionOf(A), onStubCheck, onCardClick });

    fireEvent.click(box(rendered, 'Item S'));
    fireEvent.click(box(rendered, 'Item U'));

    expect(onStubCheck.mock.calls).toEqual([
      ['S', 'done'],
      ['U', 'active'],
    ]);
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('writes nothing and opens no Sheet when it can’t be changed', () => {
    const onStubCheck = vi.fn();
    const onCardClick = vi.fn();
    const rendered = renderWithBoxes({ ...sectionOf(D), item: D, onStubCheck, onCardClick });

    fireEvent.click(box(rendered, 'Item D1'));

    expect(onStubCheck).not.toHaveBeenCalled();
    expect(onCardClick).not.toHaveBeenCalled();
    expect(box(rendered, 'Item D1')).toBeChecked();
  });

  it('starts no drag on a press, of the Stub or of its Card, a box that can’t be changed included', () => {
    const press = (element: Element) => fireEvent.pointerDown(element, { isPrimary: true, button: 0 });
    const onDragStart = vi.fn();
    const active = renderWithBoxes({ ...sectionOf(A), onStubCheck: vi.fn() }, {}, onDragStart);
    press(box(active, 'Item S'));
    expect(onDragStart).not.toHaveBeenCalled();
    active.unmount();

    const done = renderWithBoxes({ ...sectionOf(D), item: D, onStubCheck: vi.fn() }, {}, onDragStart);
    press(box(done, 'Item D1'));
    expect(onDragStart).not.toHaveBeenCalled();

    // A press on the rest of the row starts the Stub's drag.
    press(done.getByText('Item D1'));
    expect(onDragStart).toHaveBeenCalledOnce();
    expect(onDragStart.mock.calls[0][0].active.id).toBe('D1');
  });

  it('takes no input on the dragged row, the ghost, which is drawn read-only', () => {
    const onStubCheck = vi.fn();
    const rendered = renderWithBoxes({ ...sectionOf(A), onStubCheck });
    fireEvent.pointerDown(rendered.getByText('Item S'), { isPrimary: true, button: 0 });

    const ghostBox = box(rendered, 'Item S');
    expect(ghostBox).toHaveAttribute('readonly');
    expect(ghostBox).toHaveAttribute('tabindex', '-1');
    expect(ghostBox).toBeEnabled();
    expect(box(rendered, 'Item U')).not.toHaveAttribute('readonly');
  });

  it('is drawn read-only in the static rows under the hierarchy modal’s backdrop, and in the carried copy’s Stub form', () => {
    const backdrop = renderWithBoxes({ ...sectionOf(A), onStubCheck: vi.fn() }, { modalCardId: 'A' });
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

    const cut = render(
      <StubCheckContext value={stubCheckReader(ITEMS, NO_PLACEMENTS)}>
        <DragTuningContext value={{ ...DEFAULT_DRAG_TUNING, sectionLevels: 1 }}>
          {cardFrame(sectionOf(A))}
        </DragTuningContext>
      </StubCheckContext>,
    );
    const overflow = cut.getByTitle('Show the whole hierarchy');
    expect(overflow.closest('[data-overflow-row]')?.querySelector('input')).toBeNull();
    expect(cut.getAllByRole('checkbox').map(el => el.getAttribute('aria-label'))).toEqual([
      'Done: Item S',
      'Done: Item U',
    ]);
  });
});

// The carried copy is as wide as dnd-kit holds it, the row it was picked up from, unless the drag gives it
// a width: a row's for the Stub form, a Card's for a Stub's drag drawn as a shortCard.
describe('the carried copy’s width', () => {
  const copy = (props: CardProps) =>
    renderCard({ item: CARRIED, isOverlay: true, ...props }).getByRole('article', { name: CARRIED.title });

  it.each(['stub', 'short-card'] as const)('is the width the drag gives its %s form', form => {
    expect(copy({ overlayForm: form, overlayWidthPx: 272 }).style.width).toBe('272px');
  });

  it.each(['stub', 'short-card'] as const)('is left to the picked-up row’s in its %s form with none given', form => {
    expect(copy({ overlayForm: form, overlayWidthPx: null }).style.width).toBe('');
  });

  it('is never set on the in-list row', () => {
    const { getByRole } = renderCard({ item: CARRIED, overlayWidthPx: 272 });

    expect(getByRole('article', { name: CARRIED.title }).style.width).toBe('');
  });
});

// The carried copy says what its branch holds on a second line, in either form: hung from its box so the
// box the drag measures stays what it is, and, as a Stub, stepping with the box to the depth the ghost
// would land at.
describe('the carried copy of an item with a branch', () => {
  const BRANCH = { children: 2, descendants: 5 };
  const LINE = '+ 2 children, 5 total descendants';
  const overlay = (props: CardProps) => renderCard({ item: CARRIED, isOverlay: true, overlayBranch: BRANCH, ...props });

  it.each(['stub', 'short-card'] as const)(
    'DRAG-3.19, DRAG-3.22, DRAG-8.8, DRAG-8.9: says the branch’s counts in its %s form',
    form => {
      const { getByText } = overlay({ overlayForm: form });

      expect(getByText(LINE)).toBeInTheDocument();
    },
  );

  it.each(['stub', 'short-card'] as const)(
    'DRAG-3.19, DRAG-3.22, DRAG-8.8, DRAG-8.9: says nothing in its %s form without a branch',
    form => {
      const { container } = overlay({ overlayForm: form, overlayBranch: null });

      expect(container.querySelector('[data-carried-branch]')).toBeNull();
    },
  );

  it('DRAG-3.19, DRAG-3.22, DRAG-8.8, DRAG-8.9: says nothing on the in-list row, which is no copy', () => {
    const { container } = renderCard({ item: CARRIED, overlayBranch: BRANCH });

    expect(container.querySelector('[data-carried-branch]')).toBeNull();
  });

  it('DRAG-3.25, DRAG-8.10: keeps its shortCard form’s one height, with the line hung outside its flow and its root unclipped', () => {
    const { getByText, getByRole } = overlay({ overlayForm: 'short-card' });

    const root = getByRole('article', { name: CARRIED.title });
    const line = getByText(LINE).parentElement!;
    expect(root).toHaveStyle({ height: `${SHORT_CARD_HEIGHT_PX}px` });
    // The root is the box the drag measures and the one that turns, and clips nothing: the line is
    // its child, out of the flow, so it turns with the copy.
    expect(line.parentElement).toBe(root);
    expect(line).toHaveClass('absolute', 'pointer-events-none');
    expect(root).toHaveClass('rotate-2');
    expect(root).not.toHaveClass('overflow-hidden');
  });

  it('DRAG-3.25, DRAG-8.10: hangs outside the flow of its Stub form’s box, and moves with the box through the depths', () => {
    const projection: DescendantsProjection = {
      gap: 1,
      depth: 2,
      valid: true,
      resolved: { parentId: 'p', anchor: null },
      atOwnSlot: false,
      slotHidden: false,
      overflowBeside: null,
    };
    const { getByText } = overlay({ overlayForm: 'stub', overlayProjection: projection });

    const line = getByText(LINE).parentElement!;
    expect(line).toHaveClass('absolute', 'pointer-events-none');
    // It is a child of the box that indents to the depth, so the two step together.
    expect(line.parentElement).toHaveStyle({ marginLeft: `${descendantsIndentPx(2)}px` });
  });
});
