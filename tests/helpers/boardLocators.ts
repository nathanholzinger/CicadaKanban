import { expect, type Locator, type Page } from '@playwright/test';
import {
  CARD_LIST_REGION_SELECTOR,
  DRAG_OVERLAY_ATTR,
  DRAG_REGION_ATTR,
} from '../../client/src/components/workflow/dragRegions';

// The board's own card and column locators, spelled once for the specs to share, and beside the item Sheet's panel, its
// open and closed checks and its close.

// `scope` is a `Locator` (rather than always the whole `page`) so a caller
// can disambiguate a Card that also matches on a floating DragOverlay copy
// mid-drag (both carry `role=article aria-label={title}`) by scoping to a
// specific column's group instead.
export function article(scope: Page | Locator, title: string): Locator {
  return scope.getByRole('article', { name: title, exact: true });
}

export function column(page: Page, name: string): Locator {
  return page.getByRole('group', { name, exact: true });
}

// The titles of the Cards in `scope`, in the order they render.
export async function titlesIn(scope: Locator): Promise<string[]> {
  return scope.getByRole('article').evaluateAll(els => els.map(e => e.getAttribute('aria-label') ?? ''));
}

// One of Unsorted's groups (`WorkphaseCardList.tsx`), by its heading: an uncovered workphase's name, "Unknown
// workphase" or "Active (no workphases)". The groups have no accessible name, so this reads Unsorted's layout
// (`UnsortedBucket.tsx`): its body is the second of its children, and each group is a child of the body whose first
// child is its heading, then its Cards. Only the heading is matched, so a Card titled like a heading doesn't count.
export function unsortedGroup(page: Page, label: string): Locator {
  return column(page, 'Unsorted')
    .locator(':scope > div')
    .nth(1)
    .locator(':scope > div')
    .filter({ has: page.locator(':scope > div:first-child').getByText(label, { exact: true }) });
}

// The item detail panel. It stays in the page when closed, slid out of view, so
// a spec opens an item before it reads from this.
export function itemPanel(page: Page): Locator {
  return page.getByRole('complementary', { name: 'Item details', exact: true });
}

// The item Sheet is open: its panel is slid into view. Reads the panel's slide class, matched as a whole word.
export const expectSheetOpen = (page: Page) => expect(itemPanel(page)).toHaveClass(/(^|\s)translate-x-0(\s|$)/);

// The item Sheet is closed: its panel stays in the page, slid out of view. Reads the panel's slide class, matched as a
// whole word.
export const expectSheetClosed = (page: Page) => expect(itemPanel(page)).toHaveClass(/(^|\s)translate-x-full(\s|$)/);

// Closes the open Sheet by its X. The caller asserts the close (`expectSheetClosed`).
export const closeSheet = (page: Page) => itemPanel(page).getByRole('button', { name: 'Close panel' }).click();

// Clicks `opener`, a Card or a Stub row, and returns the Sheet it opens, once the Sheet's heading names `title`.
export async function openSheet(page: Page, opener: Locator, title: string) {
  await opener.click();
  await expect(sheetHeading(page, title)).toBeVisible();
  return itemPanel(page);
}

// The live sortable Card and Stub rows' identifying attribute. It excludes the
// carried overlay copy and a Card's static Stub rows. `scope` is the whole page, or a
// `Locator` such as the hierarchy modal, to find the row only there.
export function itemRow(scope: Page | Locator, id: string): Locator {
  return scope.locator(`[data-item-id="${id}"]`);
}

export function itemRowButton(scope: Page | Locator, id: string, title: string): Locator {
  return itemRow(scope, id).getByRole('button', { name: title, exact: true });
}

// An item's checkbox (`ItemCheckbox.tsx::ItemCheckbox`), a Stub's or a Card's, by the accessible name that names its
// title. Every Stub-row render on the board draws one, and so does every render of a Card drawn with the Quick
// choice, so `scope` picks the render: a row (`itemRow`), the hierarchy modal, or the carried copy (`dragOverlay`).
// A Card's row holds its Stubs' rows, whose boxes are named by their own titles. Mid-drag, the carried item's ghost
// and its carried copy each draw one by the same name, so a lookup on the whole page finds two.
export function stubBox(scope: Page | Locator, title: string): Locator {
  return scope.getByRole('checkbox', { name: `Done: ${title}`, exact: true });
}

// `item`'s box in its live row, a Stub's or a Card's.
export function stubBoxOf(scope: Page | Locator, item: { id: string; title: string }): Locator {
  return stubBox(itemRow(scope, item.id), item.title);
}

// The heading the item Sheet shows for the item titled `title`.
export function sheetHeading(page: Page, title: string): Locator {
  return itemPanel(page).getByRole('heading', { name: title, exact: true });
}

// An exact region key, or the first column/sub-row region in a column group.
// The unkeyed form excludes Cards' Descendants regions, which share the attribute.
export function dragRegion(scope: Page | Locator, key?: string): Locator {
  return key === undefined
    ? scope.locator(CARD_LIST_REGION_SELECTOR).first()
    : scope.locator(`[${DRAG_REGION_ATTR}="${key}"]`);
}

// The carried copy of the item being dragged. It exists from the pickup until its drop animation ends,
// so it outlives the live drag after a release, and `dragGesture.ts::release` and `cancel` wait for it
// to go. Whether a drag is still live is `dragGesture.ts::dragMachine`'s to say, not this copy's.
export function dragOverlay(page: Page): Locator {
  return page.locator(`[${DRAG_OVERLAY_ATTR}]`);
}

// The count line, read from the app's attribute. This does not expose the hidden branch's IDs.
export function carriedBranchLine(scope: Page | Locator): Locator {
  return scope.locator('[data-carried-branch]');
}

// The existing cue fill element, without committing its colour or final look.
export function zoomCue(scope: Page | Locator): Locator {
  return scope.locator('[style*="animation-name: cue-fill"]');
}

// The hierarchy modal of the Card titled `cardTitle` (`HierarchyModal.tsx`).
export function hierarchyModal(page: Page, cardTitle: string): Locator {
  return page.getByRole('dialog', { name: `Hierarchy of ${cardTitle}`, exact: true });
}

// The forced-stop banner, by the attribute the app gives it (`ForcedStopCue.tsx`), whose value is the
// cause. It exists only while a stop is live.
export function stopBanner(page: Page): Locator {
  return page.locator('[data-forced-stop]');
}

// The rows drawn with the stopped-item flash (`data-stop-flash`, `dragChrome.tsx::useItemRow`).
export function flashingRows(page: Page): Locator {
  return page.locator('[data-stop-flash]');
}

// What the board shows in place of itself while a reload is read (`BoardView.tsx`).
export function loadingBoard(page: Page): Locator {
  return page.getByText('Loading board…', { exact: true });
}

// The overflow row standing in for the hidden children of the row `ownerId`
// (`StubRows.tsx::OverflowRow`). It is no item, so it has no `data-item-id`.
export function overflowRow(page: Page, ownerId: string): Locator {
  return page.locator(`[data-overflow-row="${ownerId}"]`);
}
