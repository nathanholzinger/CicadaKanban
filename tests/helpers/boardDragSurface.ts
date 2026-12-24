import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { resetAndSeedDb } from './db';
import {
  addPhaseColumn,
  addWorkphases,
  columnForWorkphase,
  deleteColumn,
  fetchDefaultBoard,
  fetchItem,
  pickWorkphases,
  seedBareWorkflow,
  seedColumn,
  seedItem,
  seedTemplatedWorkflow,
  updateColumn,
  type SeededBoard,
  type SeededItem,
} from './seed';
import { dragOverlay, itemRow, itemRowButton } from './boardLocators';
import {
  awaitDragContext,
  center,
  clocksMargin,
  hoverTo,
  paintedBoxOf,
  pickUp,
  release,
  type Point,
} from './dragGesture';
import { holdNextDeferredWrite, holdNextWrite, movePath, successfulWrite, type WriteHold } from './requestHarness';
import { descendantsRegionKey } from '../../client/src/components/workflow/dragRegions';
import type { DragTuning } from '../../client/src/components/workflow/dragTuning';

// Shared fixtures and screen observations for board drags, and the holds on a move they share. Screen geometry
// is measured from the DOM, independently of the app's placement and clamp results. An item's checkbox, a Stub's or a
// Card's, and a Stub's done look are `checkboxSurface.ts`'s.

export async function seedBoardFixture(request: APIRequestContext, name: string) {
  await resetAndSeedDb();
  const { project, workflow: templated } = await seedTemplatedWorkflow(request, name);
  const workflow = await addPhaseColumn(request, templated, 'Shipped');
  const [todo, doing, review, shipped] = pickWorkphases(workflow, 'Todo', 'In Progress', 'Review', 'Shipped');
  return { project, workflow, board: await fetchDefaultBoard(request, workflow.id), todo, doing, review, shipped };
}

// The board of a Stub detached into a column: P, a Free Active Card in Todo, with the Stub X (its own status the
// default, Backlog), and Q beside it in Todo, over which the first pop is held. A and B are Free Active Cards in
// Review, the column the band tests release the Stub in. Asserts X through the API: attached to P, its own status
// Backlog, and saved as Workflow.
export async function seedDetachBoard(request: APIRequestContext, name: string) {
  const s = await seedBoardFixture(request, name);
  const p = await seedItem(request, { title: 'P', projectId: s.project.id, workphaseId: s.todo.id });
  const x = await seedItem(request, { title: 'X', parentId: p.id });
  const q = await seedItem(request, { title: 'Q', projectId: s.project.id, workphaseId: s.todo.id });
  const a = await seedItem(request, { title: 'A', projectId: s.project.id, workphaseId: s.review.id });
  const b = await seedItem(request, { title: 'B', projectId: s.project.id, workphaseId: s.review.id });
  expect(await fetchItem(request, x.id), 'X').toMatchObject({
    parentId: p.id,
    isAttached: 1,
    status: 'backlog',
    trackingMode: 'workflow',
  });
  return { s, p, x, q, a, b };
}

// A board whose first column merges the first two workphases: a project on a bare workflow with workphases Todo,
// Doing and Review, in that order, merged column `a` over Todo and Doing, drawn as "Todo – Doing", and column `b`
// over Review. `expanded` draws `a` expanded. The caller resets the database.
export async function seedMergedFirstColumnBoard(request: APIRequestContext, name: string, expanded = false) {
  const { project, workflow } = await seedBareWorkflow(request, name);
  const [todo, doing, review] = await addWorkphases(request, workflow.id, ['Todo', 'Doing', 'Review']);
  const a = await seedColumn(request, workflow.id, todo.id, doing.id);
  const b = await seedColumn(request, workflow.id, review.id);
  if (expanded) await updateColumn(request, a.id, { displayMode: 'expanded' });
  return { project, workflow, todo, doing, review, a, b };
}

// Picks Stub `stub` up in Card `card`'s Descendants, and pops it out into the Card's own column, which is
// `originKey`'s region, by resting at `rest` until the pop's clock has run: a point, or the centre of a locator. `rest`
// is in that region and outside the Card, which is its own Descendants region: another Card there, or the region's
// edge. The drag is then ready to move on to Board layer, or to be let go there. It reads the layer from the app's
// `data-drag-context` attribute. The tuning is the one `seedDragTuning` returned.
export async function popStubOutToColumn(
  page: Page,
  tuning: Pick<DragTuning, 'popDelayMs'>,
  { card, stub, rest }: { card: string; stub: { id: string; title: string }; rest: Locator | Point },
  originKey: string,
) {
  await pickUp(page, itemRowButton(page, stub.id, stub.title));
  await awaitDragContext(page, descendantsRegionKey(card));
  await hoverTo(page, 'x' in rest ? rest : await center(rest));
  await awaitDragContext(page, originKey, clocksMargin(tuning.popDelayMs));
}

// `popStubOutToColumn` for the detach boards' names: the Stub X, out of Card P, by resting on Card Q.
export async function popOutToColumn(
  page: Page,
  tuning: Pick<DragTuning, 'popDelayMs'>,
  ids: { p: string; x: string; q: string },
  originKey: string,
) {
  const stub = { id: ids.x, title: 'X' };
  await popStubOutToColumn(page, tuning, { card: ids.p, stub, rest: itemRow(page, ids.q) }, originKey);
}

export function dragBoxOf(locator: Locator) {
  return paintedBoxOf(locator, { layoutSize: true });
}

export async function setSectionExpanded(card: Locator, expanded: boolean) {
  await expect(card).toBeVisible();
  await expect(card.getByTitle(/^(Show|Hide) attached children$/)).toHaveCount(1);
  const change = card.getByTitle(expanded ? 'Show attached children' : 'Hide attached children', { exact: true });
  if (await change.count()) await change.click();
  await expect(
    card.getByTitle(expanded ? 'Hide attached children' : 'Show attached children', { exact: true }),
  ).toBeVisible();
}

// Picks `source`, a Free Card in a column, up and holds it over the middle of `card` until the full
// zoom-in hold has run, which leaves the drag at `card`'s Descendants layer with `source` a Stub row
// in its section. It reads the layer from the app's `data-drag-context` attribute, and returns the
// point the cursor rests at. The tuning is the one `seedDragTuning` returned.
export async function zoomIntoCard(
  page: Page,
  source: Locator,
  card: Locator,
  cardId: string,
  tuning: Pick<DragTuning, 'cardZoomDwellMs' | 'cardPopInDelayMs'>,
): Promise<Point> {
  await pickUp(page, source);
  const rest = await center(card);
  await hoverTo(page, rest);
  await awaitDragContext(
    page,
    descendantsRegionKey(cardId),
    clocksMargin(tuning.cardZoomDwellMs, tuning.cardPopInDelayMs),
  );
  return rest;
}

// Picks up a Card by its own title, excluding the independently draggable Stubs in its expanded section.
export function pickUpTargetCard(page: Page, card: SeededItem) {
  return pickUp(page, itemRow(page, card.id).getByText(card.title, { exact: true }));
}

// Picks up item `id`'s row in `scope`, the board or the hierarchy modal, by its title
// (`boardLocators.ts::itemRowButton`).
export function pickUpRow(page: Page, scope: Page | Locator, id: string, title: string) {
  return pickUp(page, itemRowButton(scope, id, title));
}

// Holds the answer to item `id`'s next move until it's released (`requestHarness.ts::holdNextWrite`). With `succeed`
// the move reaches the server first, and its real answer is held; with `refuse` the server never sees the move, and the
// held answer is a 400.
export function holdMoveOf(page: Page, id: string, outcome: 'succeed' | 'refuse' = 'succeed') {
  return holdNextWrite(page, { method: 'PATCH', url: `**${movePath(id)}`, outcome });
}

// Holds a 400 refusal of item `id`'s next move until it's released; the server never sees the move (`holdMoveOf`).
export const refuseMoveOf = (page: Page, id: string) => holdMoveOf(page, id, 'refuse');

// Releases the drag and waits for the server's answer to the item's move. Reads the network answer.
export async function releaseMove(page: Page, id: string) {
  const answered = successfulWrite(page, 'PATCH', movePath(id));
  await release(page);
  return answered;
}

// Lets the held answer to item `id`'s move through, waits for the page to receive it, and removes the hold. `held` is
// a hold on a move that succeeds, either the answer's (`holdMoveOf`) or the request's
// (`requestHarness.ts::holdNextDeferredWrite`): a refusal's hold fails the wait, which expects a success. The wait
// takes the next answer on item `id`'s move path, not the held move's own, so another move of the same item sent while
// the hold stood, such as by `withHeldMove`'s `whilePending`, can answer first and end it. A caller that sends one
// waits out its own writes after this.
export async function answerHeldMove(page: Page, held: Pick<WriteHold, 'release' | 'dispose'>, id: string) {
  const answered = successfulWrite(page, 'PATCH', movePath(id));
  held.release();
  await answered;
  await held.dispose();
}

// Where `withHeldMove` holds the move, its answer or its request, and the scope it reads the item's row in.
export type HeldMoveOptions = { heldAt?: 'answer' | 'request'; scope?: Page | Locator };

// Runs `act`, which sends item `id`'s move, with the move held: by default its answer, once the server has saved the
// move (`holdMoveOf`), and with `heldAt: 'request'` the request, before the server sees it
// (`requestHarness.ts::holdNextDeferredWrite`). Until the move is let through, the item's row in `scope` is marked
// pending and `whilePending` runs; then the move is let through (`answerHeldMove`, which says what a `whilePending`
// that moves the same item changes), and the row's mark clears. The hold is removed
// whatever happens, so a failure inside leaves no request unanswered. Reads the row's `data-pending` attribute.
export async function withHeldMove(
  page: Page,
  id: string,
  act: () => Promise<void>,
  whilePending: () => Promise<void>,
  { heldAt = 'answer', scope = page }: HeldMoveOptions = {},
) {
  const held =
    heldAt === 'request' ? await holdNextDeferredWrite(page, 'PATCH', `**${movePath(id)}`) : await holdMoveOf(page, id);
  try {
    await act();
    await held.arrived();
    await expect(itemRow(scope, id)).toHaveAttribute('data-pending', 'true');
    await whilePending();
    await answerHeldMove(page, held, id);
    await expect(itemRow(scope, id)).not.toHaveAttribute('data-pending');
  } finally {
    await held.dispose();
  }
}

// Releases the drag with the answer to item `id`'s move held, as `withHeldMove` holds it: until the answer lands,
// the item's row in `scope` is marked pending and `whilePending` runs, then the row's mark clears.
export function releaseHeld(page: Page, id: string, whilePending: () => Promise<void>, scope: Page | Locator = page) {
  return withHeldMove(page, id, () => release(page), whilePending, { scope });
}

export async function mergeRange(
  request: APIRequestContext,
  board: Pick<SeededBoard, 'columns'>,
  start: string,
  end: string,
  displayMode: 'merged' | 'expanded',
) {
  const first = columnForWorkphase(board, start);
  const last = columnForWorkphase(board, end);
  await deleteColumn(request, last.id);
  await updateColumn(request, first.id, { startWorkphaseId: start, endWorkphaseId: end, displayMode });
  return first.id;
}

// Aim the carried box above/below its own ghost's middle, re-reading after
// each shuffle. The named relation is asserted separately by the caller.
export async function leanAtGhost(
  page: Page,
  ghost: Locator,
  from: Point,
  side: 'up' | 'down',
  passes = 3,
): Promise<Point> {
  let point = from;
  for (let i = 0; i < passes; i++) {
    const g = await dragBoxOf(ghost);
    const c = await dragBoxOf(dragOverlay(page));
    point = { x: point.x, y: point.y + g.y + g.height / 2 + (side === 'up' ? -15 : 15) - c.y - c.height / 2 };
    await hoverTo(page, point);
  }
  return point;
}

// How far `copy`'s painted box lies outside `context`'s, in px: the largest overhang on the axes asked
// for, negative when it lies inside. Reads the screen.
export async function withinExcess(copy: Locator, context: Locator, axes: 'x' | 'both' = 'both') {
  const a = await dragBoxOf(copy);
  const b = await dragBoxOf(context);
  return Math.max(
    b.x - a.x,
    a.x + a.width - b.x - b.width,
    ...(axes === 'both' ? [b.y - a.y, a.y + a.height - b.y - b.height] : []),
  );
}

export async function expectWithin(copy: Locator, context: Locator, axes: 'x' | 'both' = 'both') {
  await expect
    .poll(() => withinExcess(copy, context, axes), {
      message: 'the observed drag box stays inside the rendered context',
    })
    .toBeLessThanOrEqual(2);
}

export async function expectFollowing(page: Page, from: Point, to: Point) {
  const before = await dragBoxOf(dragOverlay(page));
  await hoverTo(page, to);
  await expect
    .poll(
      async () => {
        const after = await dragBoxOf(dragOverlay(page));
        return Math.max(Math.abs(after.x - before.x - (to.x - from.x)), Math.abs(after.y - before.y - (to.y - from.y)));
      },
      { message: 'the rendered copy follows the pointer on both axes' },
    )
    .toBeLessThan(2);
}

// The carried copy's painted box holds `point`, so the copy is under the pointer. It counts no
// pixels of movement: a context may hold the copy back sideways (wiki board-drag-interaction §2),
// and a row's layout may shift where in the copy the pointer sits. It reads the painted box and
// polls, since the copy sits under a transform and settles over frames, where
// `overflowTree.ts::expectInside` reads layout space once.
export async function expectUnderPointer(page: Page, point: Point) {
  await expect
    .poll(
      async () => {
        const box = await dragBoxOf(dragOverlay(page));
        return Math.max(box.x - point.x, point.x - box.x - box.width, box.y - point.y, point.y - box.y - box.height);
      },
      { message: 'the rendered copy is under the pointer' },
    )
    .toBeLessThanOrEqual(0);
}

// The Cards in `scope` by their painted order, top to bottom. Reads each Card's `aria-label` and
// its painted box.
export async function paintedCardOrder(scope: Locator): Promise<string[]> {
  const cards = scope.getByRole('article');
  const rows = await Promise.all(
    Array.from({ length: await cards.count() }, async (_, i) => ({
      title: await cards.nth(i).getAttribute('aria-label'),
      y: (await paintedBoxOf(cards.nth(i))).y,
    })),
  );
  return rows.sort((a, b) => a.y - b.y).map(row => row.title ?? '');
}

// The visible section order, including every nested Stub row, by each row's actual screen box.
export async function paintedItemIds(scope: Locator): Promise<string[]> {
  const rows = scope.locator('[data-item-id]');
  const observed = await Promise.all(
    Array.from({ length: await rows.count() }, async (_, i) => ({
      id: await rows.nth(i).getAttribute('data-item-id'),
      y: (await paintedBoxOf(rows.nth(i))).y,
    })),
  );
  return observed.sort((a, b) => a.y - b.y).map(row => row.id ?? '');
}
