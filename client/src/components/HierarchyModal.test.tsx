import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import HierarchyModal from './HierarchyModal';
import { DragSessionContext, type DescendantsProjection, type DragSession } from './workflow/DragSessionContext';
import { classifyDragTargets } from './workflow/dragClassification';
import { EffectiveStatusContext, StubCheckContext } from './workflow/EffectiveStatusContext';
import { NO_PLACEMENTS, effectiveStatusReader, getAttachedChildrenFrom, stubCheckReader } from './workflow/itemListOps';
import { DRAG_REGION_ATTR, descendantsRegionKey, type Point } from './workflow/dragRegions';
import { cursorXInList } from './workflow/modalPlacement';
import { startPopSession } from './workflow/popSession';
import { makeDragSession, rect, stubOrigin } from '../test/dragFixtures';
import { makeItem } from '../test/itemFixture';

// P's rows in the modal: B, D (the one carried) and C. D1, D's child, travels with it: the pickup
// took it out of the rows.
const CARD = makeItem('p');
const B = makeItem('b', { parentId: 'p' });
const D = makeItem('d', { parentId: 'p' });
const D1 = makeItem('d1', { parentId: 'd' });
const C = makeItem('c', { parentId: 'p' });
const ALL = [CARD, B, D, D1, C];
const attachedChildren = (parentId: string) => getAttachedChildrenFrom(ALL, parentId);

// The ghost sits in the last gap, after C: two rows of P's are before it.
const PROJECTION: DescendantsProjection = {
  gap: 2,
  depth: 0,
  valid: true,
  resolved: { parentId: 'p', anchor: null },
  atOwnSlot: false,
  slotHidden: false,
  overflowBeside: null,
};

// D is carried in P's modal, and its pickup took D1 with it.
const BRANCH = { ids: new Set([D1.id]), children: 1, descendants: 1 };

function sessionOf(activeItem = D, projection: DescendantsProjection | null = PROJECTION): DragSession {
  return makeDragSession({
    activeItem,
    classification: classifyDragTargets(activeItem.id, ALL, 12),
    pop: startPopSession(descendantsRegionKey('p')),
    origin: stubOrigin('p'),
    containingCardId: 'p',
    projection,
    branch: BRANCH,
  });
}

const CURSOR: Point = { x: 400, y: 300 };

function modal(
  session: DragSession | null,
  anchor: Point | null,
  onPlaced = vi.fn(),
  { onCardClick = vi.fn(), sheetOpen = false, onClose = vi.fn() } = {},
) {
  return (
    <DndContext>
      <DragSessionContext.Provider value={session}>
        <HierarchyModal
          card={CARD}
          itemTypes={[]}
          getAttachedChildren={attachedChildren}
          anchor={anchor}
          onPlaced={onPlaced}
          onCardClick={onCardClick}
          sheetOpen={sheetOpen}
          onClose={onClose}
        />
      </DragSessionContext.Provider>
    </DndContext>
  );
}

// jsdom lays nothing out, so the measurements the placement reads are stood in for: a dialog of a
// fixed size wherever its inline style puts it, its list a fixed offset into it, and rows in a
// column of fixed steps down from the list's top.
const DIALOG = { width: 576, height: 400 };
const LIST = { x: 24, y: 80, width: 528, height: 300 };
const ROW = { step: 32, height: 28 };

function stubLayout() {
  const dialogOf = (el: Element) => {
    const dialog = el.closest<HTMLElement>('[role="dialog"]')!;
    return { left: parseFloat(dialog.style.left) || 0, top: parseFloat(dialog.style.top) || 0 };
  };
  const rowIndex = (el: HTMLElement) =>
    Array.from(el.closest(`[${DRAG_REGION_ATTR}]`)!.querySelectorAll('[data-item-id]')).indexOf(el);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const at = this.closest('[role="dialog"]') ? dialogOf(this) : { left: 0, top: 0 };
    if (this.getAttribute('role') === 'dialog') return rect(at.left, at.top, DIALOG.width, DIALOG.height) as DOMRect;
    if (this.hasAttribute(DRAG_REGION_ATTR)) {
      return rect(at.left + LIST.x, at.top + LIST.y, LIST.width, LIST.height) as DOMRect;
    }
    return rect(0, 0, 0, 0) as DOMRect;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    return this.hasAttribute('data-item-id') ? LIST.y + rowIndex(this) * ROW.step : 0;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.hasAttribute('data-item-id') ? ROW.height : 0;
  });
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
    return this.hasAttribute(DRAG_REGION_ATTR) ? LIST.height : 0;
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the hierarchy modal opened without a drag to place it', () => {
  it('DRAG-7.25: a modal that mounts with the cursor’s anchor and no drag running is centered, as a click opens it', () => {
    stubLayout();
    const onPlaced = vi.fn();
    // What a reload does to a modal a hold opened: the board comes back with the anchor still held
    // and the drag over.
    const { rerender } = render(modal(null, CURSOR, onPlaced));

    const dialog = screen.getByRole('dialog');
    expect(dialog.style.left).toBe('');
    expect(dialog.style.top).toBe('');
    expect(dialog.parentElement).toHaveClass('flex', 'items-center', 'justify-center');
    expect(onPlaced).not.toHaveBeenCalled();

    // A drag that begins afterward doesn't move it to the cursor.
    rerender(modal(sessionOf(), CURSOR, onPlaced));
    expect(screen.getByRole('dialog').style.left).toBe('');
    expect(onPlaced).not.toHaveBeenCalled();
  });

  it('a click centers it the same way', () => {
    stubLayout();
    const onPlaced = vi.fn();
    render(modal(null, null, onPlaced));

    const dialog = screen.getByRole('dialog');
    expect(dialog.style.left).toBe('');
    expect(dialog.parentElement).toHaveClass('flex', 'items-center', 'justify-center');
    expect(onPlaced).not.toHaveBeenCalled();
  });
});

describe('the hierarchy modal’s rows and its Sheet', () => {
  it('DRAG-7.28: a click on a row opens that row’s Sheet', () => {
    const onCardClick = vi.fn();
    render(modal(null, null, vi.fn(), { onCardClick }));

    const row = screen.getByRole('dialog').querySelector(`[data-item-id="${D.id}"]`)!;
    fireEvent.click(within(row as HTMLElement).getByRole('button'));

    expect(onCardClick).toHaveBeenCalledTimes(1);
    expect(onCardClick).toHaveBeenCalledWith(D.id);
  });

  it('DRAG-7.32: Escape closes the modal with no Sheet open, and leaves it for the Sheet with one open', () => {
    const onClose = vi.fn();
    const { rerender } = render(modal(null, null, vi.fn(), { onClose }));

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(modal(null, null, vi.fn(), { onClose, sheetOpen: true }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    // The X is held off the same way.
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

// P holds A and R, R holds R1, and R1 holds R1a. Every row's own status is Active but R's, which is Done.
describe('DRAG-7.36: the modal draws a Stub as done as a Card’s section does', () => {
  const treeUnder = (pStatus: 'active' | 'done') => [
    makeItem('p', { status: pStatus, workphaseId: pStatus === 'done' ? null : 'todo' }),
    makeItem('a', { parentId: 'p', position: 1 }),
    makeItem('r', { parentId: 'p', position: 2, status: 'done' }),
    makeItem('r1', { parentId: 'r' }),
    makeItem('r1a', { parentId: 'r1' }),
  ];

  it.each([
    { pStatus: 'active', done: ['r', 'r1', 'r1a'], plain: ['a'] },
    { pStatus: 'done', done: ['a', 'r', 'r1', 'r1a'], plain: [] },
  ] as const)('with P $pStatus, draws $done as done and $plain plain', ({ pStatus, done, plain }) => {
    const items = treeUnder(pStatus);
    render(
      <DndContext>
        <EffectiveStatusContext value={effectiveStatusReader(items, NO_PLACEMENTS)}>
          <HierarchyModal
            card={items[0]}
            itemTypes={[]}
            getAttachedChildren={parentId => getAttachedChildrenFrom(items, parentId)}
            anchor={null}
            onPlaced={vi.fn()}
            onCardClick={vi.fn()}
            sheetOpen={false}
            onClose={vi.fn()}
          />
        </EffectiveStatusContext>
      </DndContext>,
    );

    const title = (id: string) => within(screen.getByRole('dialog')).getByText(`Item ${id}`);
    for (const id of done) expect(title(id)).toHaveAttribute('data-done', 'true');
    for (const id of plain) expect(title(id)).not.toHaveAttribute('data-done');
  });
});

// P holds A, Active, and R, Done, and R holds R1, Active.
describe('the modal’s rows carry each Stub’s checkbox', () => {
  const items = [
    makeItem('p'),
    makeItem('a', { parentId: 'p', position: 1 }),
    makeItem('r', { parentId: 'p', position: 2, status: 'done' }),
    makeItem('r1', { parentId: 'r' }),
  ];

  it('sets what a click sets, opening no Sheet and leaving the modal as it is, and a box under a checked Stub can’t be changed', () => {
    const onStubCheck = vi.fn();
    const onCardClick = vi.fn();
    const onClose = vi.fn();
    render(
      <DndContext>
        <EffectiveStatusContext value={effectiveStatusReader(items, NO_PLACEMENTS)}>
          <StubCheckContext value={stubCheckReader(items, NO_PLACEMENTS)}>
            <HierarchyModal
              card={items[0]}
              itemTypes={[]}
              getAttachedChildren={parentId => getAttachedChildrenFrom(items, parentId)}
              anchor={null}
              onPlaced={vi.fn()}
              onCardClick={onCardClick}
              onStubCheck={onStubCheck}
              sheetOpen={false}
              onClose={onClose}
            />
          </StubCheckContext>
        </EffectiveStatusContext>
      </DndContext>,
    );
    const box = (id: string) => within(screen.getByRole('dialog')).getByRole('checkbox', { name: `Done: Item ${id}` });

    fireEvent.click(box('a'));
    fireEvent.click(box('r'));
    fireEvent.click(box('r1'));

    expect(onStubCheck.mock.calls).toEqual([
      ['a', 'done'],
      ['r', 'active'],
    ]);
    expect(box('r1')).toBeChecked();
    expect(box('r1')).toBeDisabled();
    expect(onCardClick).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('the hierarchy modal opened by a hold during a drag', () => {
  it('DRAG-7.15, DRAG-8.1: rests the cursor on the row of the ghost’s gap, with the carried item’s branch out of the rows, and reports the gap and depth there', () => {
    stubLayout();
    const onPlaced = vi.fn();
    render(modal(sessionOf(), CURSOR, onPlaced));

    // D1 is not a row, so the rows are B, D and C.
    const dialog = screen.getByRole('dialog');
    expect([...dialog.querySelectorAll('[data-item-id]')].map(el => el.getAttribute('data-item-id'))).toEqual([
      'b',
      'd',
      'c',
    ]);
    // Gap 2 is after C: C's row, the third (offset 80 + 2 × 32, its middle 14 below), is the one the
    // cursor rests on.
    expect(dialog.style.top).toBe(`${CURSOR.y - (LIST.y + 2 * ROW.step + ROW.height / 2)}px`);
    expect(dialog.style.left).toBe(`${CURSOR.x - (LIST.x + cursorXInList(0))}px`);
    expect(onPlaced).toHaveBeenCalledTimes(1);
    // With the Card it is for, and the point it was read at, which is where the hold opened it.
    expect(onPlaced).toHaveBeenCalledWith(CARD.id, { gap: 2, depth: 0, pointerX: CURSOR.x, pointerY: CURSOR.y });
  });

  it.each([
    ['the session has no projection to rest on', sessionOf(D, null)],
    ['the dragged item has no row in it', sessionOf(makeItem('elsewhere'))],
  ])('centers it, says so and reports nothing when %s', (_case, session) => {
    stubLayout();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onPlaced = vi.fn();
    render(modal(session, CURSOR, onPlaced));

    // Centered in jsdom's 1024 × 768 window.
    const dialog = screen.getByRole('dialog');
    expect(dialog.style.left).toBe(`${(window.innerWidth - DIALOG.width) / 2}px`);
    expect(dialog.style.top).toBe(`${(window.innerHeight - DIALOG.height) / 2}px`);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(onPlaced).not.toHaveBeenCalled();
  });
});
