import { test, expect } from '../fixtures';
import { columnForWorkphase, fetchItem, seedItem } from '../helpers/seed';
import { column, dragRegion, titlesIn } from '../helpers/boardLocators';
import {
  awaitDragContext,
  awaitPoppedOut,
  center,
  dragMachine,
  gapBetween,
  hoverTo,
  seedDragTuning,
  NO_POP,
} from '../helpers/dragGesture';
import { bandDivider, settleOnBottomBand, settleOnTopBand, stableCenter } from '../helpers/boardDragScenario';
import { expectOneMove, mergeRange, popOutToColumn, releaseMove, seedDetachBoard } from '../helpers/boardDragSurface';
import { settledWrites, watchWrites } from '../helpers/requestHarness';
import { columnRegionKey, subrowRegionKey } from '../../client/src/components/workflow/dragRegions';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';

// A Stub detached by popping out of its Card, through its column, to Board layer, and released in a different column
// (wiki board-drag-interaction §5, §8): the release is a detach plus the meaning of the band, or of the list, it
// lands in. The Backlog and Done lists add two columns to the board, which a window of the default width would
// scroll out of view.
test.use({ viewport: BOARD_VIEWPORT });

for (const expanded of [false, true]) {
  for (const band of ['top', 'middle', 'bottom'] as const) {
    test(`DRAG-5.19, DRAG-5.24: ${expanded ? 'expanded sub-row' : 'merged column'} ${band} band detach takes that column's status and workphase`, async ({
      page,
      request,
      projectSidebar,
    }) => {
      const name = `Stub Drop ${expanded ? 'Expanded' : 'Merged'} ${band}`;
      const { s, p, x, q, a, b } = await seedDetachBoard(request, name);
      const col = await mergeRange(request, s.board, s.doing.id, s.review.id, expanded ? 'expanded' : 'merged');
      const originKey = columnRegionKey(columnForWorkphase(s.board, s.todo.id).id);
      const targetKey = expanded ? subrowRegionKey(col, s.review.id) : columnRegionKey(col);
      // The column's entry workphase, or the sub-row's own.
      const targetWorkphase = expanded ? s.review.id : s.doing.id;
      // Given: X is an Attached Stub of P, with its own status Backlog.
      expect(await fetchItem(request, x.id)).toMatchObject({ parentId: p.id, isAttached: 1, status: 'backlog' });
      const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 650, popSnapMs: 0 });
      await projectSidebar.openBoard(name);
      const writes = watchWrites(page);
      await popOutToColumn(page, tuning, { p: p.id, x: x.id, q: q.id }, originKey);
      const target = dragRegion(page, targetKey);
      await hoverTo(page, await gapBetween(dragRegion(page, originKey), target));
      await awaitPoppedOut(page, tuning);
      await awaitDragContext(page, null);
      if (band === 'top') await settleOnTopBand(page, target);
      else if (band === 'bottom') await settleOnBottomBand(page, target);
      else {
        await hoverTo(page, await stableCenter(target));
        const top = await bandDivider(target, 'top');
        const bottom = await bandDivider(target, 'bottom');
        await hoverTo(page, { x: top.x, y: (top.y + bottom.y) / 2 });
      }
      await expect(dragMachine(page)).toHaveAttribute('data-drag-band', band);
      expect(writes).toEqual([]);
      await releaseMove(page, x.id);

      const anchor = band === 'top' ? { anchorId: a.id, side: 'before' } : { anchorId: b.id, side: 'after' };
      expectOneMove(await settledWrites(page, writes), x.id, {
        isAttached: false,
        status: 'active',
        workphaseId: targetWorkphase,
        ...(band === 'middle' ? {} : anchor),
      });
      expect(await fetchItem(request, x.id)).toMatchObject({
        parentId: p.id,
        isAttached: 0,
        status: 'active',
        workphaseId: targetWorkphase,
      });
    });
  }
}

for (const list of ['Backlog', 'Done'] as const) {
  test(`DRAG-5.19, DRAG-5.24: releasing a Stub on the ${list} list detaches it with that list's status`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Stub Drop ${list} List`;
    const { s, p, x, q } = await seedDetachBoard(request, name);
    const originKey = columnRegionKey(columnForWorkphase(s.board, s.todo.id).id);
    // Given: X is an Attached Stub of P, with its own status Backlog.
    expect(await fetchItem(request, x.id)).toMatchObject({ parentId: p.id, isAttached: 1, status: 'backlog' });
    const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 650, popSnapMs: 0 });
    await projectSidebar.openBoard(name);
    const writes = watchWrites(page);
    await popOutToColumn(page, tuning, { p: p.id, x: x.id, q: q.id }, originKey);
    await hoverTo(
      page,
      list === 'Backlog'
        ? await gapBetween(column(page, 'Backlog'), column(page, 'Todo'))
        : await gapBetween(column(page, 'Shipped'), column(page, 'Done')),
    );
    await awaitPoppedOut(page, tuning);
    await awaitDragContext(page, null);
    await hoverTo(page, await center(dragRegion(column(page, list))));
    await releaseMove(page, x.id);

    // The list's status, with no workphase and no anchor.
    expectOneMove(await settledWrites(page, writes), x.id, { isAttached: false, status: list.toLowerCase() });
    expect(await fetchItem(request, x.id)).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      status: list.toLowerCase(),
      workphaseId: null,
    });
  });
}

// The Backlog list with cards is a positional region: its top and bottom bands name the first and last card, and its
// middle band names none.
for (const band of ['top', 'middle', 'bottom'] as const) {
  test(`DRAG-5.19: a Stub released in a Backlog list's ${band} band detaches it with status backlog, no workphase and ${band === 'middle' ? 'no anchor' : band === 'top' ? 'B1/before' : 'B2/after'}`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const name = `Stub Drop Backlog ${band}`;
    const { s, p, x, q } = await seedDetachBoard(request, name);
    const b1 = await seedItem(request, { title: 'B1', projectId: s.project.id });
    const b2 = await seedItem(request, { title: 'B2', projectId: s.project.id });
    const originKey = columnRegionKey(columnForWorkphase(s.board, s.todo.id).id);
    const tuning = await seedDragTuning(page, { ...NO_POP, popDelayMs: 650, popSnapMs: 0 });
    await projectSidebar.openBoard(name);
    // Given: X is an Attached Stub of P, with its own status Backlog, and the Backlog list reads B1, B2.
    expect(await fetchItem(request, x.id)).toMatchObject({ parentId: p.id, isAttached: 1, status: 'backlog' });
    await expect.poll(() => titlesIn(column(page, 'Backlog'))).toEqual(['B1', 'B2']);
    const writes = watchWrites(page);
    await popOutToColumn(page, tuning, { p: p.id, x: x.id, q: q.id }, originKey);
    const target = dragRegion(column(page, 'Backlog'));
    await hoverTo(page, await gapBetween(column(page, 'Backlog'), column(page, 'Todo')));
    await awaitPoppedOut(page, tuning);
    await awaitDragContext(page, null);
    if (band === 'top') await settleOnTopBand(page, target);
    else if (band === 'bottom') await settleOnBottomBand(page, target);
    else {
      await hoverTo(page, await stableCenter(target));
      const top = await bandDivider(target, 'top');
      const bottom = await bandDivider(target, 'bottom');
      await hoverTo(page, { x: top.x, y: (top.y + bottom.y) / 2 });
    }
    await expect(dragMachine(page)).toHaveAttribute('data-drag-band', band);
    expect(writes).toEqual([]);
    await releaseMove(page, x.id);

    const anchor = band === 'top' ? { anchorId: b1.id, side: 'before' } : { anchorId: b2.id, side: 'after' };
    expectOneMove(await settledWrites(page, writes), x.id, {
      isAttached: false,
      status: 'backlog',
      ...(band === 'middle' ? {} : anchor),
    });
    expect(await fetchItem(request, x.id)).toMatchObject({
      parentId: p.id,
      isAttached: 0,
      status: 'backlog',
      workphaseId: null,
    });
  });
}
