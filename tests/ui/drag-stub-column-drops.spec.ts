import { test, expect } from '../fixtures';
import { columnForWorkphase, fetchItem, seedItem } from '../helpers/seed';
import { column, dragRegion, itemRow, itemRowButton } from '../helpers/boardLocators';
import {
  awaitDragContext,
  awaitPoppedOut,
  center,
  clocksMargin,
  dragMachine,
  gapBetween,
  hoverTo,
  pickUp,
  seedDragTuning,
  NO_POP,
} from '../helpers/dragGesture';
import { bandDivider, settleOnBottomBand, settleOnTopBand, stableCenter } from '../helpers/boardDragScenario';
import { expectOneMove, mergeRange, releaseMove, seedBoardFixture } from '../helpers/boardDragSurface';
import { settledWrites, watchWrites } from '../helpers/requestHarness';
import {
  columnRegionKey,
  descendantsRegionKey,
  subrowRegionKey,
} from '../../client/src/components/workflow/dragRegions';

// A Stub detached by popping out of its Card, through its column, to Board layer, and released in a different column
// (wiki board-drag-interaction §5, §8): the release is a detach plus the meaning of the band, or of the list, it
// lands in. The Backlog and Done lists add two columns to the board, which a window of the default width would
// scroll out of view.
test.use({ viewport: { width: 2400, height: 1100 } });

// P, a Free Active Card in Todo, with the Stub X (its own status the default, Backlog), and Q beside it in Todo, over
// which the first pop is held. A and B are Free Active Cards in Review, the column the band tests release the Stub in;
// the two list tests release it on the Backlog and Done lists, and don't use them.
async function seedDetachBoard(request: Parameters<typeof seedBoardFixture>[0], name: string) {
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const x = await seedItem(request, { title: 'X', parentId: p.id });
  const q = await seedItem(request, { title: 'Q', projectId: s.project.id, workphaseId: s.todo.id });
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.review.id });
  const b = await seedItem(request, { title: 'B', projectId: s.project.id, workphaseId: s.review.id });
  return { s, p, x, q, a, b };
}

// Picks the Stub X up, and pops it out of P's Descendants into its own column, ready to move on to Board layer.
async function popOutToColumn(
  page: Parameters<typeof pickUp>[0],
  tuning: Awaited<ReturnType<typeof seedDragTuning>>,
  ids: { p: string; x: string; q: string },
  originKey: string,
) {
  await pickUp(page, itemRowButton(page, ids.x, 'X'));
  await awaitDragContext(page, descendantsRegionKey(ids.p));
  await hoverTo(page, await center(itemRow(page, ids.q)));
  await awaitDragContext(page, originKey, clocksMargin(tuning.popDelayMs));
}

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
