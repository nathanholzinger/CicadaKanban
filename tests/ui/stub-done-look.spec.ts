import type { Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, moveItem, seedItem } from '../helpers/seed';
import { article, column, dragRegion, itemRow } from '../helpers/boardLocators';
import {
  awaitDragState,
  awaitPoppedOut,
  center,
  dragMachine,
  gapBetween,
  hoverTo,
  pickUp,
  release,
  seedDragTuning,
  POP_OUT_ONLY,
} from '../helpers/dragGesture';
import { expectDoneLook, seedBoardFixture } from '../helpers/boardDragSurface';
import { holdNextWrite, successfulWrite } from '../helpers/requestHarness';
import { BOARD_VIEWPORT } from '../helpers/boardViewport';

// A Stub drawn as done by its effective status (wiki item-attachment §12). The done look itself is open, so these
// read which rows carry it, through `boardDragSurface.ts::expectDoneLook`, never how it's drawn.

test.use({ viewport: BOARD_VIEWPORT });

test('ATT-1.24: Stubs whose effective status is Done are drawn as done, and Backlog and Active ones are drawn alike, plain', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Stub Done Look';
  const s = await seedBoardFixture(request, name);
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.todo.id });
  const s1 = await seedItem(request, { title: 'S1', parentId: a.id, status: 'active' });
  const s2 = await seedItem(request, { title: 'S2', parentId: a.id, status: 'active' });
  const s1a = await seedItem(request, { title: 'S1a', parentId: s1.id, status: 'active' });
  await moveItem(request, s1.id, { status: 'done' });
  const k = await seedItem(request, { title: 'K', projectId: s.project.id });
  const k1 = await seedItem(request, { title: 'K1', parentId: k.id, status: 'active' });
  const k2 = await seedItem(request, { title: 'K2', parentId: k.id, status: 'backlog' });
  // D's Stubs are made before D is completed, so each keeps the own status it's given.
  const d = await seedItem(request, { title: 'D', projectId: s.project.id });
  const d1 = await seedItem(request, { title: 'D1', parentId: d.id, status: 'backlog' });
  const d2 = await seedItem(request, { title: 'D2', parentId: d.id, status: 'active' });
  await moveItem(request, d.id, { status: 'done' });

  // Given: each row's own status, and each Card in its column.
  const own = async (row: { id: string }) => (await fetchItem(request, row.id)).status;
  expect(await Promise.all([a, s1, s2, s1a, k, k1, k2, d, d1, d2].map(own))).toEqual([
    'active',
    'done',
    'active',
    'active',
    'backlog',
    'active',
    'backlog',
    'done',
    'backlog',
    'active',
  ]);
  await projectSidebar.openBoard(name);
  const cardA = article(column(page, 'Todo'), 'A');
  const cardK = article(column(page, 'Backlog'), 'K');
  const cardD = article(column(page, 'Done'), 'D');
  for (const card of [cardA, cardK, cardD]) await expect(card).toBeVisible();

  // S1 by its own status, S1a through S1, and D1 and D2 through D; S2 and K1 read Active and K2 Backlog.
  await expectDoneLook(cardA, [s1, s1a, s2], { S1: true, S1a: true, S2: false });
  await expectDoneLook(cardK, [k1, k2], { K1: false, K2: false });
  await expectDoneLook(cardD, [d1, d2], { D1: true, D2: true });
});

// Releases the drag with the answer to item `id`'s move held. Until the answer lands, the item's row is marked pending
// and `whilePending` runs; then the answer is let through, and the row's mark clears. Reads the row's `data-pending`
// attribute.
async function releaseHeld(page: Page, id: string, whilePending: () => Promise<void>) {
  const held = await holdNextWrite(page, { method: 'PATCH', url: `**/api/items/${id}/move`, outcome: 'succeed' });
  await release(page);
  await held.arrived();
  await expect(itemRow(page, id)).toHaveAttribute('data-pending', 'true');
  await whilePending();
  const answered = successfulWrite(page, 'PATCH', `/api/items/${id}/move`);
  held.release();
  await answered;
  await held.dispose();
  await expect(itemRow(page, id)).not.toHaveAttribute('data-pending');
}

test('ATT-1.27: P released on the Done column draws its Stubs S1 and S2 as done from the release, while P is pending, and after its answer lands', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Previewed Done Parent';
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const s1 = await seedItem(request, { title: 'S1', parentId: p.id, status: 'active' });
  const s2 = await seedItem(request, { title: 'S2', parentId: p.id, status: 'backlog' });
  const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
  await projectSidebar.openBoard(name);
  // Given: P is Active in Todo, S1's own status is active and S2's backlog, and both are drawn plain.
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'active', workphaseId: s.todo.id });
  expect((await fetchItem(request, s1.id)).status).toBe('active');
  expect((await fetchItem(request, s2.id)).status).toBe('backlog');
  await expect(article(column(page, 'Todo'), 'P')).toBeVisible();
  await expectDoneLook(itemRow(page, p.id), [s1, s2], { S1: false, S2: false });
  await pickUp(page, itemRow(page, p.id).getByText('P', { exact: true }));
  await hoverTo(page, await gapBetween(column(page, 'Todo'), column(page, 'In Progress')));
  await awaitPoppedOut(page, tuning);
  await hoverTo(page, await center(dragRegion(column(page, 'Done'))));
  await awaitDragState(page, 'popped-out');

  await releaseHeld(page, p.id, async () => {
    await expect(article(column(page, 'Done'), 'P')).toBeVisible();
    await expectDoneLook(itemRow(page, p.id), [s1, s2], { S1: true, S2: true });
  });
  await expectDoneLook(itemRow(page, p.id), [s1, s2], { S1: true, S2: true });
  expect(await fetchItem(request, p.id)).toMatchObject({ status: 'done', workphaseId: null });
});

test('ATT-1.27: E released from the Done column in a workphase column’s middle band draws its Stub W plain from the release, while E is pending, and after its answer lands', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Previewed Active Parent';
  const s = await seedBoardFixture(request, name);
  await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.doing.id });
  await seedItem(request, { title: 'C', projectId: s.project.id, workphaseId: s.doing.id });
  // W is made before E is completed, so it keeps the own status it's given.
  const e = await seedItem(request, { title: 'E', projectId: s.project.id });
  const w = await seedItem(request, { title: 'W', parentId: e.id, status: 'active' });
  await moveItem(request, e.id, { status: 'done' });
  const tuning = await seedDragTuning(page, { ...POP_OUT_ONLY, popSnapMs: 0 });
  await projectSidebar.openBoard(name);
  // Given: E is in the Done column, W's own status is active, and W is drawn as done.
  expect((await fetchItem(request, e.id)).status).toBe('done');
  expect((await fetchItem(request, w.id)).status).toBe('active');
  await expect(article(column(page, 'Done'), 'E')).toBeVisible();
  await expectDoneLook(itemRow(page, e.id), [w], { W: true });
  await pickUp(page, itemRow(page, e.id).getByText('E', { exact: true }));
  await hoverTo(page, await gapBetween(column(page, 'Shipped'), column(page, 'Done')));
  await awaitPoppedOut(page, tuning);
  await hoverTo(page, await center(dragRegion(column(page, 'In Progress'))));
  await expect(dragMachine(page)).toHaveAttribute('data-drag-band', 'middle');

  await releaseHeld(page, e.id, async () => {
    await expect(article(column(page, 'In Progress'), 'E')).toBeVisible();
    await expectDoneLook(itemRow(page, e.id), [w], { W: false });
  });
  await expectDoneLook(itemRow(page, e.id), [w], { W: false });
  expect(await fetchItem(request, e.id)).toMatchObject({ status: 'active', workphaseId: s.doing.id });
});
