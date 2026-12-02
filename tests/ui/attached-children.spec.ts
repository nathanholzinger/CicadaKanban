import { test, expect } from '../fixtures';
import { resetAndSeedDb } from '../helpers/db';
import {
  seedTemplatedWorkflow,
  pickWorkphases,
  addWorkphases,
  deleteWorkphase,
  seedItem,
  moveItem,
  fetchItem,
  fetchDefaultBoard,
} from '../helpers/seed';
import { center, pickUp, hoverTo, release, seedDragTuning, awaitPoppedOut } from '../helpers/dragGesture';
import { article, column, itemPanel, itemRow, titlesIn, dragRegion } from '../helpers/boardLocators';

test.describe('attached children on the board', () => {
  test.beforeAll(async () => {
    await resetAndSeedDb();
  });

  test('ATT-1.17, ATT-1.9: shows attached children nested under the parent card, and the toggle collapses them', async ({
    page,
    request,
    projectSidebar,
  }) => {
    const { project, workflow } = await seedTemplatedWorkflow(request, 'Nested Children Project');
    const [todo] = pickWorkphases(workflow, 'Todo');
    const parent = await seedItem(request, { title: 'Parent Card', projectId: project.id, workphaseId: todo.id });
    await seedItem(request, { title: 'Attached Kid', parentId: parent.id });

    await projectSidebar.openBoard('Nested Children Project');

    const card = page.getByRole('article', { name: 'Parent Card' });
    await expect(card).toBeVisible();
    // Attached child renders nested under the parent, not as its own card.
    await expect(card.getByText('Attached Kid')).toBeVisible();
    await expect(page.getByRole('article', { name: 'Attached Kid' })).not.toBeVisible();

    await card.getByRole('button', { name: /child/ }).click();
    await expect(card.getByText('Attached Kid')).not.toBeVisible();
  });

  test('ATT-1.18: a detached child renders as its own top-level card, not nested', async ({
    page,
    request,
    projectSidebar,
  }) => {
    const { project, workflow } = await seedTemplatedWorkflow(request, 'Detached Sibling Project');
    const [todo] = pickWorkphases(workflow, 'Todo');
    const parent = await seedItem(request, {
      title: 'Parent With Detached',
      projectId: project.id,
      workphaseId: todo.id,
    });
    await seedItem(request, { title: 'Detached Kid', parentId: parent.id, isAttached: false, workphaseId: todo.id });

    await projectSidebar.openBoard('Detached Sibling Project');

    await expect(page.getByRole('article', { name: 'Detached Kid' })).toBeVisible();
    // ...and not also as a Stub inside its parent's Card.
    const parentCard = page.getByRole('article', { name: 'Parent With Detached' });
    await expect(parentCard).toBeVisible();
    await expect(parentCard.getByText('Detached Kid')).toHaveCount(0);
  });

  test(
    'BCU-5.11: a Free item left in Unknown workphase renders with its attached child only nested, never duplicated',
    { tag: ['@area-item-attachment'] },
    async ({ page, request, projectSidebar }) => {
      // A top-level Free item sits in a temp workphase with its own attached
      // child; deleting the workphase leaves the item Active with no
      // workphase, so it lands in "Unknown workphase". The attached child holds
      // no workphase either, and must render nested inside it and nowhere else.
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Unknown Workphase Project');
      const [todo] = pickWorkphases(workflow, 'Todo');
      const bystander = await seedItem(request, { title: 'Bystander', projectId: project.id, workphaseId: todo.id });
      const [temp] = await addWorkphases(request, workflow.id, ['Temp']);
      const free = await seedItem(request, {
        title: 'Diverged Free Item',
        projectId: project.id,
        workphaseId: temp.id,
      });
      const stub = await seedItem(request, { title: 'Diverged Stub', parentId: free.id });
      await deleteWorkphase(request, temp.id);

      // The deleted workphase left the top-level item Active with none, which is what Unknown workphase holds.
      expect(await fetchItem(request, free.id)).toMatchObject({
        status: 'active',
        workphaseId: null,
        isAttached: 0,
        parentId: null,
      });
      expect(await fetchItem(request, stub.id)).toMatchObject({
        parentId: free.id,
        workphaseId: null,
        isAttached: 1,
      });

      await projectSidebar.openBoard('Unknown Workphase Project');

      // The client excludes attached+parented rows from the "Unknown workphase"
      // list, so the Stub never doubles up: it shows once, nested under the
      // Free item's Unknown-workphase card.
      const unsorted = page.getByRole('group', { name: 'Unsorted' });
      await expect(unsorted).toBeVisible();
      await expect(unsorted.getByText('needs attention')).toBeVisible();
      await expect(unsorted.getByText('Unknown workphase')).toBeVisible();

      const freeCard = unsorted.getByRole('article', { name: 'Diverged Free Item' });
      await expect(freeCard).toBeVisible();
      await expect(freeCard.getByText('Diverged Stub')).toBeVisible();
      await expect(page.getByRole('article', { name: 'Diverged Stub' })).not.toBeVisible();

      // An item that holds a workphase is untouched in its own column.
      expect((await fetchItem(request, bystander.id)).workphaseId).toBe(todo.id);
      await expect(page.getByRole('group', { name: 'Todo' }).getByRole('article', { name: 'Bystander' })).toBeVisible();
    },
  );

  test(
    'unchecking "Show attached children by default" collapses cards on the next load',
    { tag: ['@area-boards-columns-unsorted', '@area-item-attachment'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Board Toggle Project');
      const [todo] = pickWorkphases(workflow, 'Todo');
      const parent = await seedItem(request, {
        title: 'Toggle Default Parent',
        projectId: project.id,
        workphaseId: todo.id,
      });
      await seedItem(request, { title: 'Hidden Kid', parentId: parent.id });

      await projectSidebar.openBoard('Board Toggle Project');

      const card = page.getByRole('article', { name: 'Toggle Default Parent' });
      await expect(card.getByText('Hidden Kid')).toBeVisible(); // the setting defaults to on

      // Controlled checkbox — its state flips only after the PUT resolves, so
      // click and then wait for the re-render rather than using uncheck().
      const toggle = page.getByLabel('Show attached children by default');
      await toggle.click();
      await expect(toggle).not.toBeChecked();

      // Persisted server-side...
      await expect.poll(async () => (await fetchDefaultBoard(request, workflow.id)).showAttachedChildren).toBe(0);

      // ...and a fresh load renders children collapsed, expandable via the badge.
      await projectSidebar.openBoard('Board Toggle Project');

      const reloaded = page.getByRole('article', { name: 'Toggle Default Parent' });
      await expect(reloaded).toBeVisible();
      await expect(reloaded.getByText('Hidden Kid')).not.toBeVisible();

      await reloaded.getByRole('button', { name: /child/ }).click();
      await expect(reloaded.getByText('Hidden Kid')).toBeVisible();
    },
  );

  test('ATT-1.9: the child badge counts only attached children and nesting recurses through grandchildren', async ({
    page,
    request,
    projectSidebar,
  }) => {
    const { project, workflow } = await seedTemplatedWorkflow(request, 'Badge Count Project');
    const [todo] = pickWorkphases(workflow, 'Todo');
    const parent = await seedItem(request, {
      title: 'Badge Parent',
      description: 'What the badge parent is for',
      projectId: project.id,
      workphaseId: todo.id,
    });
    const attachedChild = await seedItem(request, { title: 'Attached One', parentId: parent.id });
    await seedItem(request, { title: 'Detached One', parentId: parent.id, isAttached: false, workphaseId: todo.id });
    await seedItem(request, { title: 'Nested Grand', parentId: attachedChild.id });

    await projectSidebar.openBoard('Badge Count Project');

    const card = page.getByRole('article', { name: 'Badge Parent' });
    await expect(card.getByText('Badge Parent', { exact: true })).toBeVisible();
    await expect(card.getByText('What the badge parent is for')).toBeVisible();
    // Only the attached child is counted — the detached one is its own card.
    await expect(card.getByRole('button', { name: /^1 child/ })).toBeVisible();
    await expect(card.getByText('Attached One')).toBeVisible();
    await expect(card.getByText('Nested Grand')).toBeVisible();

    await expect(page.getByRole('article', { name: 'Detached One' })).toBeVisible();
    // Each Stub shows once on the board, inside the Card, and is never a Card itself.
    for (const stub of ['Attached One', 'Nested Grand']) {
      await expect(page.getByRole('article', { name: stub })).toHaveCount(0);
      await expect(page.getByText(stub, { exact: true })).toHaveCount(1);
    }
  });

  test(
    'dragging a parent card across columns writes nothing to its attached child',
    { tag: ['@area-board-drag-interaction', '@area-item-attachment'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Drag Cascade Project');
      const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');
      const parent = await seedItem(request, {
        title: 'Draggable Parent',
        projectId: project.id,
        workphaseId: todo.id,
      });
      const child = await seedItem(request, { title: 'Cascading Kid', parentId: parent.id });

      // A cross-column move is a Board-layer band resolution: the card starts
      // locked to Todo, and a release still locked there commits Todo's own
      // reorder, not a foreign column's band — so this needs an actual pop
      // out first, not just a quick hover.
      const tuning = await seedDragTuning(page, { popDelayMs: 150 });
      await projectSidebar.openBoard('Drag Cascade Project');

      const card = page.getByRole('article', { name: 'Draggable Parent' });
      await expect(card).toBeVisible();

      // Real pointer sequence, not Playwright's native-DnD helpers — see
      // tests/helpers/dragGesture.ts.
      const targetColumn = page.getByRole('group', { name: 'In Progress' });
      // The region itself, not the group's own center — In Progress is empty,
      // and an empty region's carve-out is a fixed, small band near the top of the column body, not the whole
      // available column height.
      const targetRegion = dragRegion(targetColumn);
      await pickUp(page, card);
      await hoverTo(page, await center(targetRegion));
      await awaitPoppedOut(page, tuning);
      await release(page);

      // UI: parent lands under "In Progress", child still nested under it.
      const movedCard = page
        .getByRole('group', { name: 'In Progress' })
        .getByRole('article', { name: 'Draggable Parent' });
      await expect(movedCard).toBeVisible();
      await expect(movedCard.getByText('Cascading Kid')).toBeVisible();

      // Server: the parent landed in the new workphase, and the child still holds none.
      await expect.poll(async () => (await fetchItem(request, parent.id)).workphaseId).toBe(inProgress.id);
      expect((await fetchItem(request, child.id)).workphaseId).toBeNull();
    },
  );
});

test.describe('reparent and attach/detach controls', () => {
  test.beforeAll(async () => {
    await resetAndSeedDb();
  });

  test(
    'ATT-9.17: detaching a child via the detail panel keeps it in place when the parent moves',
    { tag: ['@area-item-sheet'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Detach Control Project');
      const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');
      const parent = await seedItem(request, { title: 'Movable Parent', projectId: project.id, workphaseId: todo.id });
      // Active, so the detach files it in its parent's workphase, where it was shown (a detach keeps its own status).
      const child = await seedItem(request, { title: 'Toggle Child', parentId: parent.id, status: 'active' });

      await projectSidebar.openBoard('Detach Control Project');

      await page.getByRole('article', { name: 'Movable Parent' }).click();
      const panel = itemPanel(page);
      await expect(panel.getByText('Toggle Child')).toBeVisible();
      await panel.getByRole('button', { name: 'Attached' }).click();
      await expect(panel.getByRole('button', { name: 'Detached' })).toBeVisible();

      // Free and Active, filed in the workphase it was shown in.
      expect(await fetchItem(request, child.id)).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: todo.id,
      });

      // Move the parent — the now-detached child should stay in its workphase.
      await moveItem(request, parent.id, { workphaseId: inProgress.id });
      const afterMove = await fetchItem(request, child.id);
      expect(afterMove.workphaseId).toBe(todo.id);

      // And the board shows it: parent moved on, child stayed put as its own card.
      await projectSidebar.openBoard('Detach Control Project');

      await expect(
        page.getByRole('group', { name: 'In Progress' }).getByRole('article', { name: 'Movable Parent' }),
      ).toBeVisible();
      await expect(
        page.getByRole('group', { name: 'Todo' }).getByRole('article', { name: 'Toggle Child' }),
      ).toBeVisible();
    },
  );

  test(
    'the Parent dropdown excludes descendants, and reparenting nests the item under its new parent',
    { tag: ['@area-item-attachment', '@area-item-sheet'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Reparent Control Project');
      const [todo] = pickWorkphases(workflow, 'Todo');
      const itemA = await seedItem(request, { title: 'Item A', projectId: project.id, workphaseId: todo.id });
      const itemB = await seedItem(request, { title: 'Item B', projectId: project.id, workphaseId: todo.id });
      await seedItem(request, { title: 'A Child', parentId: itemA.id });

      await projectSidebar.openBoard('Reparent Control Project');

      await page.getByRole('article', { name: 'Item A' }).click();
      const parentSelect = itemPanel(page).getByLabel('Parent item');

      // Cycle prevention in the UI: neither the item itself nor its descendant is offered.
      await expect(parentSelect.locator('option', { hasText: 'Item B' })).toHaveCount(1);
      await expect(parentSelect.locator('option', { hasText: 'A Child' })).toHaveCount(0);
      await expect(parentSelect.locator('option', { hasText: 'Item A' })).toHaveCount(0);

      await parentSelect.selectOption({ label: 'Item B' });

      // Item A (with its own child) now renders nested inside Item B's card.
      await expect(page.getByRole('article', { name: 'Item B' }).getByText('Item A')).toBeVisible();
      await expect(page.getByRole('article', { name: 'Item A' })).not.toBeVisible();

      const updated = await fetchItem(request, itemA.id);
      expect(updated.parentId).toBe(itemB.id);
    },
  );

  test(
    "ATT-1.23: unchecking Attached in the item's own panel detaches it onto the board",
    { tag: ['@area-item-sheet'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Own Panel Project');
      const [todo] = pickWorkphases(workflow, 'Todo');
      const parent = await seedItem(request, {
        title: 'Own Panel Parent',
        projectId: project.id,
        workphaseId: todo.id,
      });
      const child = await seedItem(request, { title: 'Own Panel Child', parentId: parent.id, status: 'active' });
      // Given: the child is an Active Stub, holding no workphase.
      expect(await fetchItem(request, child.id)).toMatchObject({ status: 'active', isAttached: 1, workphaseId: null });

      await projectSidebar.openBoard('Own Panel Project');

      // The attached child is only a nested row — open its own panel from there.
      await expect(page.getByRole('article', { name: 'Own Panel Child' })).not.toBeVisible();
      await page
        .getByRole('article', { name: 'Own Panel Parent' })
        .getByRole('button', { name: 'Own Panel Child' })
        .click();

      // Controlled checkbox — state flips after the PUT resolves; avoid uncheck().
      const attachedCheckbox = itemPanel(page).getByLabel('Attached');
      await attachedCheckbox.click();
      await expect(attachedCheckbox).not.toBeChecked();

      // The board updates live: the child becomes its own top-level card.
      await expect(page.getByRole('article', { name: 'Own Panel Child' })).toBeVisible();

      // In the same change it keeps its own status, is filed where it was shown, and has a workflow position.
      expect(await fetchItem(request, child.id)).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: todo.id,
        positionScope: 'workflow',
      });
    },
  );

  test(
    "ATT-1.23: checking Attached in a detached child's own panel makes it a Stub in its nearest Free ancestor's Card",
    { tag: ['@area-item-sheet'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Attach Control Project');
      const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');
      // G is a Free Card and P its Stub. X, P's detached child, is a Card of its own in another column.
      const g = await seedItem(request, { title: 'Ancestor Card', projectId: project.id, workphaseId: todo.id });
      const p = await seedItem(request, { title: 'Stub Parent', parentId: g.id });
      const loose = await seedItem(request, {
        title: 'Loose Child',
        parentId: p.id,
        isAttached: false,
        workphaseId: inProgress.id,
      });
      // Given: X is a Free Active Card in its own column.
      expect(await fetchItem(request, loose.id)).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: inProgress.id,
      });

      await projectSidebar.openBoard('Attach Control Project');

      const ancestorCard = page.getByRole('article', { name: 'Ancestor Card' });
      const childCard = page.getByRole('article', { name: 'Loose Child' });
      await expect(childCard).toBeVisible();
      await expect(ancestorCard.getByText('Loose Child')).toHaveCount(0);

      await childCard.click();
      // Controlled checkbox — state flips after the PUT resolves; avoid check().
      const attachedCheckbox = itemPanel(page).getByLabel('Attached');
      await attachedCheckbox.click();
      await expect(attachedCheckbox).toBeChecked();

      // The board updates live: X is a Stub in G's Card, and no Card of its own.
      await expect(ancestorCard.getByText('Loose Child')).toBeVisible();
      await expect(childCard).toHaveCount(0);
      // In the same change its workphase is cleared and its own status is as it was.
      expect(await fetchItem(request, loose.id)).toMatchObject({
        isAttached: 1,
        status: 'active',
        workphaseId: null,
        positionScope: 'attached-siblings',
      });
    },
  );

  test(
    'ATT-3.14: reparenting a detached child from its own panel keeps it a Card',
    { tag: ['@area-item-sheet'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Free Reparent Project');
      const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');
      const first = await seedItem(request, { title: 'First Parent', projectId: project.id, workphaseId: todo.id });
      const second = await seedItem(request, { title: 'Second Parent', projectId: project.id, workphaseId: todo.id });
      const kid = await seedItem(request, {
        title: 'Free Kid',
        parentId: first.id,
        isAttached: false,
        workphaseId: inProgress.id,
      });

      // Given: X is a Free Active detached child of the first parent.
      expect(await fetchItem(request, kid.id)).toMatchObject({ parentId: first.id, isAttached: 0, status: 'active' });

      await projectSidebar.openBoard('Free Reparent Project');

      // Reparenting a child that already has a parent, the picker sends only the new parent, never
      // the attachment flag. (Only a top-level item's first parent comes with `isAttached: true`.)
      await page.getByRole('article', { name: 'Free Kid' }).click();
      await itemPanel(page).getByLabel('Parent item').selectOption({ label: 'Second Parent' });
      await expect.poll(async () => (await fetchItem(request, kid.id)).parentId).toBe(second.id);
      expect(await fetchItem(request, kid.id)).toMatchObject({
        isAttached: 0,
        status: 'active',
        workphaseId: inProgress.id,
        positionScope: 'workflow',
      });

      // Reloaded, it's still a Card in its own column, and not a Stub in its new parent's Card.
      await projectSidebar.openBoard('Free Reparent Project');
      await expect(
        page.getByRole('group', { name: 'In Progress' }).getByRole('article', { name: 'Free Kid' }),
      ).toBeVisible();
      await expect(page.getByRole('article', { name: 'Second Parent' }).getByText('Free Kid')).toHaveCount(0);
    },
  );
});

test.describe('deleting a Card', () => {
  test.beforeAll(async () => {
    await resetAndSeedDb();
  });

  test(
    "ATT-11.2: on the board, deleting a Card removes its detached descendants' Cards, wherever they sit",
    { tag: ['@smoke', '@area-item-sheet'] },
    async ({ page, request, projectSidebar }) => {
      const { project, workflow } = await seedTemplatedWorkflow(request, 'Delete Subtree Project');
      const [todo, inProgress] = pickWorkphases(workflow, 'Todo', 'In Progress');
      // P in Todo, with an attached child as a Stub and a detached child in In Progress.
      const parent = await seedItem(request, { title: 'Doomed Parent', projectId: project.id, workphaseId: todo.id });
      const stub = await seedItem(request, { title: 'Doomed Stub', parentId: parent.id });
      const detached = await seedItem(request, {
        title: 'Doomed Detached',
        parentId: parent.id,
        isAttached: false,
        workphaseId: inProgress.id,
      });
      await seedItem(request, { title: 'Bystander In Progress', projectId: project.id, workphaseId: inProgress.id });
      await seedItem(request, { title: 'Bystander Todo', projectId: project.id, workphaseId: todo.id });

      await projectSidebar.openBoard('Delete Subtree Project');
      const todoColumn = column(page, 'Todo');
      const inProgressColumn = column(page, 'In Progress');
      await expect(article(todoColumn, 'Doomed Parent').getByText('Doomed Stub')).toBeVisible();
      await expect(article(inProgressColumn, 'Doomed Detached')).toBeVisible();

      // A value on the page itself, which a reload would drop.
      await page.evaluate(() => Object.assign(window, { notReloaded: true }));

      await article(todoColumn, 'Doomed Parent').click();
      const panel = itemPanel(page);
      await panel.getByRole('button', { name: 'Delete item' }).click();
      await panel.getByRole('button', { name: 'Delete', exact: true }).click();

      // The three are gone from the board, and the other Cards are as they were.
      for (const gone of [parent, stub, detached]) await expect(itemRow(page, gone.id)).toHaveCount(0);
      await expect.poll(() => titlesIn(todoColumn)).toEqual(['Bystander Todo']);
      await expect.poll(() => titlesIn(inProgressColumn)).toEqual(['Bystander In Progress']);
      expect(await page.evaluate(() => 'notReloaded' in window)).toBe(true);

      // The server agrees: a fresh load of the board shows the same.
      await projectSidebar.openBoard('Delete Subtree Project');
      await expect.poll(() => titlesIn(column(page, 'Todo'))).toEqual(['Bystander Todo']);
      await expect.poll(() => titlesIn(column(page, 'In Progress'))).toEqual(['Bystander In Progress']);
      await expect(itemRow(page, stub.id)).toHaveCount(0);
    },
  );
});
