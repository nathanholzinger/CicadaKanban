import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect } from '../fixtures';
import { fetchItem, moveItem, seedItem, type SeededItem } from '../helpers/seed';
import {
  article,
  column,
  hierarchyModal,
  itemPanel,
  itemRow,
  itemRowButton,
  overflowRow,
  sheetHeading,
  stubBox,
} from '../helpers/boardLocators';
import { boardReload, paintedBoxOf, seedDragTuning, NO_POP } from '../helpers/dragGesture';
import {
  checkAndAnswer,
  CHECKED_BOX,
  clickLockedBoxes,
  expectBox,
  expectChecks,
  expectDrawnDone,
  expectOneMove,
  expectPressStartsNoDrag,
  expectSheetClosed,
  LOCKED_BOX,
  refuseMoveOf,
} from '../helpers/boardDragSurface';
import { modalState, seedGivenTree } from '../helpers/overflowTree';
import { settledWrites, watchWrites } from '../helpers/requestHarness';
import { resetAndSeedDb } from '../helpers/db';

// A Stub's box in the hierarchy modal (wiki board-drag-interaction §9, wiki item-attachment §12), and the modal's
// close when its Card is drawn as a Stub. A box is read by its checked and disabled states
// (`boardDragSurface.ts::expectBox`) and a row's done look by its attribute, never by how either is drawn.

// The trees are seeded beside what other tests left, so each starts from the seeded database.
test.beforeEach(async () => {
  await resetAndSeedDb();
});

// DRAG-7.37's Given: the hierarchy modal's tree (`overflowTree.ts::seedGivenTree`), P Active in Todo, with every
// row's own status active but R's, done.
// A child is created with the default status, so each is set by a move, R's last.
async function seedCheckedTree(request: APIRequestContext, name: string) {
  const tree = await seedGivenTree(request, name);
  const { a, q, r, t, r1, r1a, r2, b } = tree;
  for (const row of [a, q, r, t, r1, r1a, r2, b]) await moveItem(request, row.id, { status: 'active' });
  await moveItem(request, r.id, { status: 'done' });
  return tree;
}
type CheckedTree = Awaited<ReturnType<typeof seedCheckedTree>>;

// The modal's rows, in their order, for reading each one's box.
const modalRows = (tree: CheckedTree): SeededItem[] => [
  tree.a,
  tree.q,
  tree.r,
  tree.r1,
  tree.r1a,
  tree.r2,
  tree.t,
  tree.b,
];

// Opens the modal by a click on R's overflow row, and returns it.
async function openModal(page: Page, tree: { r: SeededItem }) {
  await overflowRow(page, tree.r.id).click();
  const modal = hierarchyModal(page, 'P');
  await expect(modal).toBeVisible();
  return modal;
}

test('DRAG-7.37: the modal’s rows carry each Stub’s box, and a click on one leaves the modal as it is', async ({
  page,
  request,
  projectSidebar,
}) => {
  const name = 'Hierarchy Modal Boxes';
  const tree = await seedCheckedTree(request, name);
  await seedDragTuning(page, NO_POP);
  // Given: P Active, R's own status done and every other row's active.
  expect(await fetchItem(request, tree.p.id)).toMatchObject({ status: 'active', workphaseId: tree.todo.id });
  for (const row of modalRows(tree))
    expect((await fetchItem(request, row.id)).status, row.title).toBe(row === tree.r ? 'done' : 'active');
  await projectSidebar.openBoard(name);
  await expect(article(column(page, 'Todo'), 'P')).toBeVisible();
  // In P's section, R's overflow row draws no box.
  await expect(overflowRow(page, tree.r.id)).toBeVisible();
  await expect(overflowRow(page, tree.r.id).getByRole('checkbox')).toHaveCount(0);

  const modal = await openModal(page, tree);
  const rows = modalRows(tree);
  await expect(modal.getByRole('checkbox')).toHaveCount(rows.length);
  const underR = new Set([tree.r1.id, tree.r1a.id, tree.r2.id]);
  for (const row of rows) {
    const checked = row === tree.r || underR.has(row.id);
    await expectBox(stubBox(modal, row.title), { checked, canChange: !underR.has(row.id) }, row.title);
  }
  const placed = await paintedBoxOf(modal);
  const before = await modalState(modal, tree.p.id);

  // A click on B's box sets B's own status, and B is checked and drawn as done in the modal and in P's section.
  await checkAndAnswer(page, stubBox(modal, 'B'), tree.b.id, modal);
  expect((await fetchItem(request, tree.b.id)).status).toBe('done');
  await expectChecks(modal, [tree.b], { B: CHECKED_BOX });
  const cardP = article(column(page, 'Todo'), 'P');
  await expect(stubBox(cardP, 'B'), 'B’s box in P’s section is checked').toBeChecked();
  // P's section rows are static while the modal is open, so they carry no item id: B's row is its title's parent.
  await expectDrawnDone(cardP.getByText('B', { exact: true }).locator('xpath=..'), true, 'B in P’s section');
  await expectSheetClosed(page);
  await expect(modal).toBeVisible();
  expect(await paintedBoxOf(modal)).toEqual(placed);
  expect(await modalState(modal, tree.p.id)).toEqual(before);

  // A click on R1's box, which can't be changed, sends no write, opens no Sheet, and leaves the modal as it is.
  await clickLockedBoxes(page, [stubBox(modal, 'R1')]);
  await expectBox(stubBox(modal, 'R1'), LOCKED_BOX, 'R1');
  expect(await paintedBoxOf(modal)).toEqual(placed);
  expect(await modalState(modal, tree.p.id)).toEqual(before);

  // A press on T's box that moves well past the distance that starts a drag anywhere else starts none.
  await expectPressStartsNoDrag(page, stubBox(modal, 'T'));
  expect(await modalState(modal, tree.p.id)).toEqual(before);
  await page.mouse.up();
});

// The two Givens: the modal alone, and R1's Sheet open above it.
for (const given of ['the modal open', 'R1’s Sheet open above the modal'] as const) {
  test(`DRAG-7.38: with ${given}, the modal closes once a reload draws P as a Stub of Z`, async ({
    page,
    request,
    projectSidebar,
  }) => {
    const withSheet = given === 'R1’s Sheet open above the modal';
    const name = `Hierarchy Modal Card Becomes Stub, ${withSheet ? 'Under a Sheet' : 'Alone'}`;
    const tree = await seedGivenTree(request, name);
    const z = await seedItem(request, { title: 'Z', projectId: tree.project.id, workphaseId: tree.todo.id });
    await seedDragTuning(page, NO_POP);
    await projectSidebar.openBoard(name);
    await expect(article(column(page, 'Todo'), 'P')).toBeVisible();
    await expect(article(column(page, 'Todo'), 'Z')).toBeVisible();
    const modal = await openModal(page, tree);

    // The board reloads by the resync a refused write sets off: B's box is clicked in the modal, and its write is
    // refused, so nothing is saved. The refusal is held while the Given is set up, since a Sheet's backdrop covers the
    // modal.
    const writes = watchWrites(page);
    const refused = await refuseMoveOf(page, tree.b.id);
    await stubBox(modal, 'B').click();
    await refused.arrived();
    if (withSheet) {
      await itemRowButton(modal, tree.r1.id, 'R1').click();
      await expect(sheetHeading(page, 'R1')).toBeVisible();
    }
    await expect(modal).toBeVisible();

    // P is attached to Z on the server, and the refusal lands.
    await moveItem(request, tree.p.id, { parentId: z.id, isAttached: true });
    const reloaded = boardReload(page);
    refused.release();
    await reloaded;

    // The board draws P as a Stub in Z's Card, and the modal is closed, a Sheet still open or not.
    await expect(itemRow(article(column(page, 'Todo'), 'Z'), tree.p.id)).toBeVisible();
    await expect(article(page, 'P')).toHaveCount(0);
    await expect(hierarchyModal(page, 'P')).toHaveCount(0);
    if (withSheet) {
      await expect(sheetHeading(page, 'R1')).toBeVisible();
      await itemPanel(page).getByRole('button', { name: 'Close panel' }).click();
      await expectSheetClosed(page);
      await expect(hierarchyModal(page, 'P')).toHaveCount(0);
    }
    // The one write is the refused check that set off the reload: closing wrote nothing.
    expectOneMove(await settledWrites(page, writes), tree.b.id, { status: 'done' });
    expect(await fetchItem(request, tree.p.id)).toMatchObject({ parentId: z.id, isAttached: 1 });
    await refused.dispose();
  });
}
