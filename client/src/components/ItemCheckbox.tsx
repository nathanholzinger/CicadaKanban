// An item's checkbox, a Stub's or a Card's (wiki item-attachment §12): the one box every render that has one
// draws, so a Stub's and a Card's can't drift apart.

import type { Item, ItemStatus } from '../types';
import { useItemCheck } from './workflow/EffectiveStatusContext';

// What a click on an item's checkbox calls: the item's id, and the status the click sets.
export type ItemCheckHandler = (itemId: string, status: ItemStatus) => void;

// The wrapper's layout where the caller sets none: a flex box that centers the input on the row.
const BOX_WRAPPER_CLASS = 'flex shrink-0 items-center';

// What the box shows and sets is `useItemCheck`'s, and an item it gives none draws nothing: `asCard` asks for
// a Card's box alone, for a render drawn as a Card whatever the item reads as, so a drag's shortCard copy of an
// item read as a Stub draws none (wiki board-drag-interaction §5a). The box is checked when the item is drawn
// as done, and `disabled` when it can't be changed, in every render. Only a box given
// `onCheck` takes input, a live row's or a live Card's that isn't being dragged: any other is read-only and
// out of the tab order, and is `disabled` only when it can't be changed, so it still says whether it could be
// (wiki board-drag-interaction §5a).
//
// It sits beside the element that carries the drag and the Sheet's click, never in it: a Stub's button, or the
// text of a Card's title line. A Card's root carries the Card's drag and its Sheet, around its own box and its
// section's rows, so the wrapper keeps a press and a click from reaching it. The stops are on the wrapper, not
// the input, so they hold for a box that can't be changed too, whose disabled input may not handle them. A box
// that can't be changed calls no handler either, whatever reaches it. It fits the line it sits on, as the type
// pill does, so no row's height changes: `className` lays its wrapper out on that line. Its look, the
// browser's own checkbox, is a working placeholder.
export function ItemCheckbox({
  item,
  onCheck,
  className = BOX_WRAPPER_CLASS,
  asCard = false,
}: {
  item: Item;
  onCheck?: ItemCheckHandler;
  className?: string;
  asCard?: boolean;
}) {
  const check = useItemCheck(item.id, asCard);
  if (!check) return null;
  const handler = check.canChange ? onCheck : undefined;
  return (
    <span className={className} onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
      <input
        type="checkbox"
        aria-label={`Done: ${item.title}`}
        checked={check.checked}
        disabled={!check.canChange}
        readOnly={!handler}
        tabIndex={onCheck ? undefined : -1}
        onChange={handler && (() => handler(item.id, check.sets))}
        className={`h-3 w-3 ${handler ? 'cursor-pointer' : ''} ${onCheck ? '' : 'pointer-events-none'}`}
      />
    </span>
  );
}
