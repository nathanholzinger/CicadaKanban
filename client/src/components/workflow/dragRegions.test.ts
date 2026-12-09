import { describe, it, expect, afterEach } from 'vitest';
import {
  CARD_LIST_REGION_SELECTOR,
  DRAG_PARENT_CARD_ATTR,
  DRAG_REGION_ATTR,
  boundedByOuterBody,
  cardListAt,
  columnRegionKey,
  containsPoint,
  descendantsCardIdOf,
  descendantsRegionKey,
  dragRegionProps,
  isCardList,
  isModalList,
  offersNoPlacement,
  parseRegionKey,
  statusContainerId,
  statusRegionKey,
  subrowContainerId,
  subrowRegionKey,
} from './dragRegions';
import { descendantsRegion, rect, region, regionEl } from '../../test/dragFixtures';

describe('dragRegionProps', () => {
  it('registers an element under its key, and names its Card only when it is given one', () => {
    expect(dragRegionProps('descendants:p')).toEqual({ [DRAG_REGION_ATTR]: 'descendants:p' });
    expect(dragRegionProps('descendants:p', 'p')).toEqual({
      [DRAG_REGION_ATTR]: 'descendants:p',
      [DRAG_PARENT_CARD_ATTR]: 'p',
    });
  });
});

describe('statusContainerId', () => {
  it('names each list’s droppable apart from every column’s and sub-row’s', () => {
    expect(statusContainerId('backlog')).toBe('status::backlog');
    expect(statusContainerId('done')).not.toBe(statusContainerId('backlog'));
    expect(statusContainerId('done')).not.toBe(subrowContainerId('done', 'done'));
  });
});

describe('subrowContainerId', () => {
  it('encodes column and workphase into the droppable id', () => {
    expect(subrowContainerId('col-2', 'qa')).toBe('subrow::col-2::qa');
  });
});

// Two columns 100 wide with a 20px gap; column B is expanded into two
// sub-rows stacked with a 30px label gap between them.
const colA = region('column:a', rect(0, 0, 100, 400));
const subB1 = region('subrow:b:w1', rect(120, 0, 100, 150));
const subB2 = region('subrow:b:w2', rect(120, 180, 100, 150));
const regions = [colA, subB1, subB2];

describe('parseRegionKey', () => {
  it.each([
    [columnRegionKey('c1'), { kind: 'column', id: 'c1' }],
    [subrowRegionKey('c1', 'w1'), { kind: 'subrow', id: 'c1', workphaseId: 'w1' }],
    [descendantsRegionKey('i1'), { kind: 'descendants', id: 'i1' }],
    [statusRegionKey('backlog'), { kind: 'status', status: 'backlog' }],
    [statusRegionKey('done'), { kind: 'status', status: 'done' }],
  ])('reads back %s', (key, parsed) => {
    expect(parseRegionKey(key)).toEqual(parsed);
  });

  // 'card:i1' was a region key before the Card stopped being a layer of its own.
  it.each([
    '',
    'column:',
    'subrow:c1',
    'card:i1',
    'descendants:i1:extra',
    'board:x',
    'nonsense',
    'status:active',
    'status:backlog:extra',
    'status:',
  ])('is null for %j', key => {
    expect(parseRegionKey(key)).toBeNull();
  });

  it("descendantsCardIdOf names a layer's own Card, and nothing for any other key", () => {
    expect(descendantsCardIdOf(descendantsRegionKey('i1'))).toBe('i1');
    expect(descendantsCardIdOf(columnRegionKey('i1'))).toBeNull();
    expect(descendantsCardIdOf(null)).toBeNull();
  });
});

// `cardListAt` is Board's lookup: a column, a sub-row or a status list. A locked column/sub-row's own
// Cards aren't found here: they come from the named relation,
// `popSession.ts::namedCardCandidate`.
describe('cardListAt (Board layer)', () => {
  it('hits the region containing the point', () => {
    expect(cardListAt(regions, { x: 50, y: 200 })).toBe(colA);
    expect(cardListAt(regions, { x: 150, y: 100 })).toBe(subB1);
    expect(cardListAt(regions, { x: 150, y: 200 })).toBe(subB2);
  });

  it("is null between columns (a gap is nobody's region)", () => {
    expect(cardListAt(regions, { x: 110, y: 200 })).toBeNull();
  });

  it('is a bounded box: above or below it is nowhere, not the column', () => {
    expect(cardListAt(regions, { x: 50, y: -40 })).toBeNull();
    expect(cardListAt(regions, { x: 50, y: 900 })).toBeNull();
  });

  it('DRAG-1.6: is null in the gap between two sub-rows (sub-rows are distinct contexts, and the gap belongs to neither)', () => {
    expect(cardListAt(regions, { x: 150, y: 160 })).toBeNull();
    expect(cardListAt(regions, { x: 150, y: 179 })).toBeNull();
    expect(cardListAt(regions, { x: 150, y: 180 })).toBe(subB2);
  });
});

describe("a Card's Descendants region is never found as Board's child", () => {
  it('finds the column under a Card, not the Card: the Card is reached by the named relation only', () => {
    const column = region('column:a', rect(0, 0, 100, 400));
    const card = descendantsRegion('card-p', rect(10, 10, 80, 100), column.key);
    expect(cardListAt([column, card], { x: 50, y: 50 })).toBe(column);
    expect(cardListAt([card], { x: 50, y: 50 })).toBeNull();
  });
});

describe('containsPoint', () => {
  const r = rect(100, 100, 50, 50); // 100..150 both axes
  it('is inclusive of every edge, and false just outside one', () => {
    expect(containsPoint(r, { x: 100, y: 100 })).toBe(true);
    expect(containsPoint(r, { x: 150, y: 150 })).toBe(true);
    expect(containsPoint(r, { x: 99, y: 120 })).toBe(false);
    expect(containsPoint(r, { x: 120, y: 151 })).toBe(false);
  });
});

describe('isCardList', () => {
  it("is true for a merged column, a sub-row and the Backlog and Done lists, false for a Card's Descendants region", () => {
    expect(isCardList(region(columnRegionKey('col-1'), rect(0, 0, 100, 100)))).toBe(true);
    expect(isCardList(region(subrowRegionKey('col-1', 'w1'), rect(0, 0, 100, 100)))).toBe(true);
    expect(isCardList(region(statusRegionKey('backlog'), rect(0, 0, 100, 100)))).toBe(true);
    expect(isCardList(region(statusRegionKey('done'), rect(0, 0, 100, 100)))).toBe(true);
    expect(isCardList(descendantsRegion('item-1', rect(0, 0, 100, 40), columnRegionKey('col-1')))).toBe(false);
  });
});

describe('the card lists by kind', () => {
  const box = rect(0, 0, 100, 100);
  const merged = region(columnRegionKey('col-1'), box);
  const subrow = region(subrowRegionKey('col-1', 'w1'), box);
  const backlog = region(statusRegionKey('backlog'), box);
  const done = region(statusRegionKey('done'), box);

  it('offersNoPlacement: the Done list alone', () => {
    expect([merged, subrow, backlog, done].map(offersNoPlacement)).toEqual([false, false, false, true]);
  });

  it('boundedByOuterBody: a merged column and the Backlog list, not a sub-row', () => {
    expect([merged, subrow, backlog].map(boundedByOuterBody)).toEqual([true, false, true]);
  });
});

describe('isModalList', () => {
  it("is true for a Descendants region with a bounds box (the modal's list), false for a Card's own box", () => {
    const parent = columnRegionKey('col-1');
    expect(
      isModalList(descendantsRegion('p', rect(0, 100, 200, 300), parent, { boundsRect: rect(0, 0, 200, 400) })),
    ).toBe(true);
    expect(isModalList(descendantsRegion('p', rect(0, 0, 100, 200), parent))).toBe(false);
  });

  it('is false for a card list, which has a bounds box of its own', () => {
    expect(
      isModalList(region(columnRegionKey('col-1'), rect(0, 0, 100, 100), { boundsRect: rect(0, 0, 100, 400) })),
    ).toBe(false);
  });
});

// Also read by `dragGesture.ts::pastColumnEnd`, which aims at a column's last card-list
// region; a Card's Descendants region sits after the column's own element in document
// order.
describe('CARD_LIST_REGION_SELECTOR', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it("finds the column/sub-row/status regions, never a Card's Descendants region nested in one", () => {
    const card = regionEl(descendantsRegionKey('item-1'));
    document.body.append(
      regionEl(columnRegionKey('col-1'), undefined, card),
      regionEl(statusRegionKey('backlog')),
      regionEl(statusRegionKey('done')),
    );
    const found = [...document.querySelectorAll(CARD_LIST_REGION_SELECTOR)].map(el =>
      el.getAttribute(DRAG_REGION_ATTR),
    );
    expect(found).toEqual([columnRegionKey('col-1'), statusRegionKey('backlog'), statusRegionKey('done')]);
  });
});
