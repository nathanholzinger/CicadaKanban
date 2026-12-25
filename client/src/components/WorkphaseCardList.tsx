import type { Item } from '../types';
import CardList, { type CardListDroppableProps, type CardListRenderProps } from './CardList';

const DEFAULT_LABEL_CLASS = 'text-[11px] font-medium text-zinc-500 truncate';

interface WorkphaseCardListProps extends CardListRenderProps, CardListDroppableProps {
  /** Header text — a workphase name, or a synthetic label like "Unknown workphase". */
  label: string;
  /** Overrides the default zinc label style (e.g. UnsortedBucket's amber "Unknown workphase"). */
  labelClassName?: string;
  /** Tooltip on the label. */
  labelTitle?: string;
  items: Item[];
  /** Registers the card list (never the label above it) as a drag region — an expanded column's sub-row. */
  regionKey?: string;
}

// A workphase sub-header (name + count) over a CardList — the shape
// BoardColumn's ExpandedSubRow and UnsortedBucket's workphase groups share.
// The list itself is CardList's; this is only the header and the region
// props' translation.
export default function WorkphaseCardList({
  label,
  labelClassName = DEFAULT_LABEL_CLASS,
  labelTitle,
  items,
  regionKey,
  ...listProps
}: WorkphaseCardListProps) {
  const region = regionKey ? { key: regionKey, statusList: null, targetLabel: label } : undefined;
  return (
    <div>
      <div className="mb-1 flex items-center gap-1.5 px-1">
        <span className={labelClassName} title={labelTitle}>
          {label}
        </span>
        <span className="text-[10px] text-zinc-600">{items.length}</span>
      </div>
      <CardList items={items} {...listProps} region={region} />
    </div>
  );
}
