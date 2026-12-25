// Unsorted: what the board can't place in a column (wiki boards-columns-unsorted §10). The uncovered
// workphases' rows, the Unknown workphase group, and the Active (no workphases) group of a workflow with no
// workphase — drag-source only, no drop target.

import type { Item, Workphase } from '../types';
import type { CardListRenderProps } from './CardList';
import { COUNT_BADGE, AttentionBadge } from './boardBadges';
import WorkphaseCardList from './WorkphaseCardList';
import type { WorkphaseItemsOf } from './workflow/itemListOps';

interface UnsortedBucketProps extends CardListRenderProps {
  uncoveredWorkphases: Workphase[];
  // The live Free, Active items tracked by Workflow whose workphase is null or outside this workflow, as the
  // board's items give them, when the workflow has any workphase: already out of any filter, and with no Stub
  // (an attached child nests under its parent's Card). An item tracked by Quick is in the first workphase's
  // list instead.
  unknownWorkphaseItems: Item[];
  // The live Free, Active items when the workflow has no workphase, whatever they're saved as: each is
  // tracked by Quick there. Already out of any filter, and with no Stub.
  noWorkphaseItems: Item[];
  getWorkphaseItems: WorkphaseItemsOf;
  // Whether a workphase is uncovered, or any live Free, Active item has an unknown workphase or is in a
  // workflow with none.
  needsAttention: boolean;
}

export default function UnsortedBucket({
  uncoveredWorkphases,
  unknownWorkphaseItems: unknownItems,
  noWorkphaseItems,
  getWorkphaseItems,
  needsAttention,
  ...cardProps
}: UnsortedBucketProps) {
  const groups = uncoveredWorkphases.map(w => ({ workphase: w, items: getWorkphaseItems(w.id) }));
  const totalItems = groups.reduce((n, g) => n + g.items.length, 0) + unknownItems.length + noWorkphaseItems.length;

  if (totalItems === 0 && !needsAttention) return null;

  return (
    <div
      role="group"
      aria-label="Unsorted"
      className="flex w-72 shrink-0 flex-col rounded-xl border-2 border-dashed border-zinc-700/60"
    >
      <div className="flex items-center gap-1.5 px-2 pt-3 pb-2">
        <h3 className="text-sm font-semibold tracking-wide text-zinc-400">Unsorted</h3>
        <span className={COUNT_BADGE}>{totalItems}</span>
        {needsAttention && (
          <AttentionBadge title="Some workphases in this workflow aren't covered by any column on this board yet, or some items have no workphase in it, or the workflow has no workphase">
            needs attention
          </AttentionBadge>
        )}
      </div>

      <div className="flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto p-2">
        {groups.map(({ workphase, items }) => (
          <WorkphaseCardList key={workphase.id} label={workphase.name} items={items} {...cardProps} />
        ))}

        {unknownItems.length > 0 && (
          <WorkphaseCardList
            label="Unknown workphase"
            labelClassName="text-[11px] font-medium text-amber-400/80"
            labelTitle="These items' workphase is missing or no longer belongs to this workflow — choose a workphase to file them"
            items={unknownItems}
            {...cardProps}
          />
        )}

        {noWorkphaseItems.length > 0 && (
          <WorkphaseCardList
            label="Active (no workphases)"
            labelClassName="text-[11px] font-medium text-amber-400/80"
            labelTitle="This workflow has no workphases, so no column can hold these Active items — drag one to Backlog or Done to move it"
            items={noWorkphaseItems}
            {...cardProps}
          />
        )}

        {totalItems === 0 && (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-xs text-zinc-600">No uncovered items</p>
          </div>
        )}
      </div>
    </div>
  );
}
