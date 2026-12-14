import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { columnForWorkphase, seedPositionedItems, type SeededBoard, type SeededColumn } from './seed';
import { mergeRange, seedBoardFixture } from './boardDragSurface';
import {
  awaitPoppedOut,
  boxOf,
  center,
  hoverTo,
  dragMachine,
  clocksMargin,
  gapBetween,
  pickUp,
  release,
  type Point,
} from './dragGesture';
import { article, column, dragRegion } from './boardLocators';
import type { DragTuning } from '../../client/src/components/workflow/dragTuning';
import { columnRegionKey } from '../../client/src/components/workflow/dragRegions';

// Shared board fixtures and band aims. Band geometry is read from the rendered
// carve-outs, and the final aim waits for the drag machine to name that band.

const PROJECT = 'Drag Bands Project';
// `cardPopInDelayMs` is a separate clock from `popInDelayMs`: it fires from
// hovering one of the *locked* context's own Cards, so a case here that
// briefly hovers a sibling card in-context right before releasing
// (DRAG-1.3, DRAG-3.4, DRAG-6.5) is exposed to it too, even though none of
// these is about attaching at all — every preset that doesn't zoom into a
// Card (tests/helpers/dragGesture.ts) keeps it absurdly high for the same reason
// `popDelayMs`/`popInDelayMs` are in `NO_POP`, so a slow run can't pop by
// accident.
// Enough for both clocks to run out while the cursor rests: pop out, then in.
export const popThrough = (tuning: DragTuning) => clocksMargin(tuning.popDelayMs, tuning.popInDelayMs);

export interface Scenario {
  projectId: string;
  workflow: { id: string };
  boardId: string;
  columns: SeededColumn[];
  phase: Record<'todo' | 'inProgress' | 'review' | 'shipped', { id: string; name: string }>;
  items: Record<'X' | 'A' | 'B' | 'C', { id: string }>;
}

// Flow workflow (Todo / In Progress / Review, with a fourth, ordinary phase added) on its default
// board, one column to a phase. X in Todo at 2.5; A, B, C in In Progress at 1, 2, 3 — so a
// workphase-only move of X lands it *between* B and C by its kept position,
// which is what tells the middle band apart from either edge band.
export async function seed(request: APIRequestContext): Promise<Scenario> {
  const {
    project,
    workflow,
    board,
    todo,
    doing: inProgress,
    review,
    shipped,
  } = await seedBoardFixture(request, PROJECT);
  const items = await seedPositionedItems(request, [
    { key: 'A', projectId: project.id, workphaseId: inProgress.id, position: 1 },
    { key: 'B', projectId: project.id, workphaseId: inProgress.id, position: 2 },
    { key: 'X', projectId: project.id, workphaseId: todo.id, position: 2.5 },
    { key: 'C', projectId: project.id, workphaseId: inProgress.id, position: 3 },
  ]);
  return {
    projectId: project.id,
    workflow,
    boardId: board.id,
    columns: board.columns,
    phase: { todo, inProgress, review, shipped },
    items,
  };
}

// In Progress and Review folded into one column (merged, or expanded into
// two sub-rows), with Y seeded into Review at 5 — the fixture DRAG-3.6,
// DRAG-3.7, DRAG-3.8 and DRAG-1.6 share. Returns the surviving column's id and Y.
export async function foldReviewIntoInProgress(
  request: APIRequestContext,
  s: Scenario,
  displayMode: 'merged' | 'expanded',
): Promise<{ colId: string; y: { id: string } }> {
  const colId = await mergeRange(request, s, s.phase.inProgress.id, s.phase.review.id, displayMode);
  const { Y: y } = await seedPositionedItems(request, [
    { key: 'Y', projectId: s.projectId, workphaseId: s.phase.review.id, position: 5 },
  ]);
  return { colId, y };
}

export async function openBoard(page: Page, projectSidebar: { openBoard: (name: string) => Promise<void> }) {
  await projectSidebar.openBoard(PROJECT);
  await expect(page.getByRole('article', { name: 'Item X', exact: true })).toBeVisible();
}

// The region key the board root reports for the column whose entry workphase is `workphaseId`
// (`data-drag-context`), spelled by the client's own key builder rather than re-typed here.
export function columnKeyOf(board: Pick<SeededBoard, 'columns'>, workphaseId: string): string {
  return columnRegionKey(columnForWorkphase(board, workphaseId).id);
}

// A band is content-anchored pixels (`dragBands.ts::bandFor`), sized by the
// shortCard's own fixed height and the card lists' shared gap (neither is a
// tunable) and the region's own card count and whether it offers a placement (the Done list doesn't) — never a fraction
// of the region's height — so a band is targeted by locating the carve-out
// that marks it (`BandGuides.tsx::DragCarveFrame`), never by recomputing
// that arithmetic here. A carve-out only exists while this
// region *isn't* the live hover target, which every case below arranges by
// construction (it measures the point before moving there).
//
// Popping out grows *every* region on the board at once (each reserves its
// own carve-out the instant Board layer is reached), and in an expanded
// column that simultaneous, board-wide reflow can be enough to trip
// dnd-kit's own auto-scroll of the shared sub-row body — animated, so a
// box measured mid-scroll is stale before the mouse ever gets there.
// `stableBoxOf` waits for a locator's own box to stop moving before an
// exact carve-out point trusts it, and fails if it hasn't within 2 s.
export async function stableBoxOf(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  let previous = await boxOf(locator);
  let current = previous;
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 100));
    [previous, current] = [current, await boxOf(locator)];
    if (Math.abs(current.y - previous.y) < 0.5 && Math.abs(current.height - previous.height) < 0.5) return current;
  }
  throw new Error(`${locator} never stopped moving; its last two boxes: ${JSON.stringify([previous, current])}`);
}
export async function stableCenter(locator: Locator): Promise<Point> {
  const box = await stableBoxOf(locator);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
export function carveZone(region: Locator, edge: 'top' | 'bottom' | 'single'): Locator {
  return region.locator(`[data-carve-zone="${edge}"]`);
}
export function carveDivider(region: Locator, edge: 'top' | 'bottom'): Locator {
  return region.locator(`[data-carve-divider="${edge}"]`);
}

// Landing on the top/bottom carve-out itself makes *this* region the live
// hover target, which is exactly what collapses that carve-out (a real
// ghost takes the reservation over) — pulling the rest of the region's
// content up to fill the space the two dead zones held, and (in
// an expanded column) possibly nudging a sibling sub-row's own scroll
// position too. A point aimed at the dead zone's own (pre-collapse)
// center, or even at the post-collapse divider, can still land in the
// wrong band once all of that has actually settled — dnd-kit's own
// sortable animation alone takes a real ~200ms, and nothing here can be
// sure every one of these has finished just by waiting a guessed margin.
// So this doesn't guess: it hovers roughly toward the edge, then reads the
// machine's own verdict (`data-drag-band`, set from `pop.hover.band`) and
// nudges further the same direction, a real re-sample each time, until
// the machine itself agrees — the one source that's always right about
// what a release right now would actually commit. Returns the point it
// rests at.
export async function settleOnBand(page: Page, region: Locator, edge: 'top' | 'bottom'): Promise<Point> {
  const rough = await stableCenter(carveZone(region, edge));
  await hoverTo(page, rough);
  let point = rough;
  for (let attempt = 0; attempt < 20; attempt++) {
    if ((await dragMachine(page).getAttribute('data-drag-band')) === edge) return point;
    const box = await boxOf(region);
    const step = edge === 'top' ? -8 : 8;
    point = { x: point.x, y: Math.max(box.y + 2, Math.min(box.y + box.height - 2, point.y + step)) };
    await hoverTo(page, point);
  }
  throw new Error(`never settled on the "${edge}" band`);
}
export async function settleOnTopBand(page: Page, region: Locator): Promise<Point> {
  return settleOnBand(page, region, 'top');
}
export async function settleOnBottomBand(page: Page, region: Locator): Promise<Point> {
  return settleOnBand(page, region, 'bottom');
}
// The answer a case holds for any item's move, as `requestHarness.ts::holdNextWrite` takes it.
export const ANSWER = { method: 'PATCH', url: '**/api/items/*/move', outcome: 'succeed' } as const;
// X is carried from Todo to the end of In Progress and let go. This is the gesture only: what answers
// the move is the caller's, which holds it (`holdNextWrite`) or lets it through.
export async function dropXAtEndOfInProgress(page: Page, tuning: DragTuning) {
  const todo = column(page, 'Todo');
  const inProgress = column(page, 'In Progress');
  await pickUp(page, article(page, 'Item X'));
  await hoverTo(page, await gapBetween(todo, inProgress));
  await awaitPoppedOut(page, tuning);
  await settleOnBottomBand(page, dragRegion(inProgress));
  await release(page);
}
// The single band the Done list, an empty Backlog list or a truly-empty region collapses to. A release in
// the Done list writes `{ status: 'done' }` alone (DRAG-3.41), and in an empty Backlog list
// `{ status: 'backlog' }` alone (DRAG-3.38); in an empty column it is a workphase-only move. A Backlog list
// with cards has a positional region's bands instead (DRAG-3.42). Whatever the fixture's tuning.
// Unlike the top/bottom carve-outs, landing here doesn't shrink the
// region out from under itself (dragBands.ts::bandFor never gives it a
// boundary to collapse toward — it's always one band, whatever's inside).
export async function singleBandPoint(region: Locator): Promise<Point> {
  return stableCenter(carveZone(region, 'single'));
}
// An empty region's one zone at Board layer: no divider, and one zone exactly as tall as the carried copy,
// `carriedHeight` (DRAG-3.33). Returns the zone's box, for the caller's aim.
export async function expectOneZone(region: Locator, carriedHeight: number) {
  await expect(region.locator('[data-carve-divider]')).toHaveCount(0);
  await expect(region.locator('[data-carve-zone]')).toHaveCount(1);
  const zone = await boxOf(carveZone(region, 'single'));
  expect(zone.height).toBe(carriedHeight);
  return zone;
}
// Any of a region's three bands, from Board layer, returning the point the cursor rests at. The middle band has no
// carve-out to aim at: the cursor rests on the region, so it collapses to its live dividers, then goes halfway
// between them. The caller asserts the band the machine names.
export async function settleOnBandOf(page: Page, region: Locator, band: 'top' | 'middle' | 'bottom'): Promise<Point> {
  if (band !== 'middle') return settleOnBand(page, region, band);
  await hoverTo(page, await stableCenter(region));
  const top = await bandDivider(region, 'top');
  const bottom = await bandDivider(region, 'bottom');
  const point = { x: top.x, y: (top.y + bottom.y) / 2 };
  await hoverTo(page, point);
  return point;
}
// The exact pixel the top/bottom band boundary sits at — for a case that
// (unlike settleOnBand above) is already resting inside the region when
// it calls this, so hovering there has already forced the collapse this
// reads the settled result of.
export async function bandDivider(region: Locator, edge: 'top' | 'bottom'): Promise<Point> {
  const box = await stableBoxOf(carveDivider(region, edge));
  return { x: box.x + box.width / 2, y: box.y };
}

// The gap beside a list's column on the board fixture, over no region, where a drag is at Board layer: the way out of
// Todo, out of the Done list, and into or out of the Backlog list.
export function gapBeside(page: Page, list: 'Todo' | 'Done' | 'Backlog') {
  if (list === 'Todo') return gapBetween(column(page, 'Todo'), column(page, 'In Progress'));
  if (list === 'Done') return gapBetween(column(page, 'Shipped'), column(page, 'Done'));
  return gapBetween(column(page, 'Backlog'), column(page, 'Todo'));
}

// A point in a status list's empty body: below the list's last card, inside the column's outer body, at the list's
// horizontal middle. Checks that the point lies below the content-sized list box the bands use.
export async function emptyBodyPoint(page: Page, name: 'Backlog' | 'Done') {
  const outer = await boxOf(column(page, name));
  const list = await boxOf(dragRegion(column(page, name)));
  const listBottom = list.y + list.height;
  const outerBottom = outer.y + outer.height;
  expect(outerBottom - listBottom, `the ${name} column has an empty body below its list`).toBeGreaterThan(120);
  return { x: list.x + list.width / 2, y: listBottom + (outerBottom - listBottom) / 2 };
}

// A point in In Progress's own middle band — used as the *first* move from
// a different locked origin (DRAG-3.4, and DRAG-1.5's "locked to each context in turn"),
// before the drag has necessarily reached Board layer at all, so it can't
// read the carve-out or the divider off (neither renders until then). The
// region's own dead center is a safe stand-in instead: with this fixture's
// 3 small cards, half its total height (carve-outs and all) falls nowhere
// near either edge. Once the drag is actually at Board layer and past THRESHOLD, the
// callers below re-read the machine's own state rather than trusting this
// point further.
export async function middleGapPoint(page: Page): Promise<Point> {
  return center(dragRegion(column(page, 'In Progress')));
}
