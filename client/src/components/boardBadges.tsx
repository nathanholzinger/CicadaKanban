import type { ReactNode } from 'react';

// Shared chrome for the board's lists drawn as columns (BoardColumn, StatusColumn, UnsortedBucket): the
// item-count pill and the amber attention pill, and, for BoardColumn and StatusColumn, the column's frame:
// its title class, its header row and its body. `AttentionBadge` covers two distinct meanings (a single
// column's `broken` range vs. a board-wide `needsAttention`) that share only their look, so it takes the
// label/tooltip as props rather than hardcoding either one.

export const COUNT_BADGE = 'text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-full shrink-0';

// The droppable surface's "a card is over me" highlight — a sub-row's, or the Backlog or Done list's,
// own list applies it to itself (`CardList.tsx`); a merged column applies it to its body (`ColumnBody`), one level up, since its list
// isn't the droppable.
export const DROP_HIGHLIGHT_CLASS = 'bg-zinc-700/40 ring-2 ring-blue-500/30';

export const COLUMN_TITLE_BASE = 'truncate text-sm font-semibold tracking-wide text-zinc-300';
const COLUMN_BODY_BASE = 'flex flex-1 flex-col gap-2 overflow-y-auto rounded-xl p-2 transition-colors duration-200';

// The row above a column's body: its title, count and whatever controls the column has.
export function ColumnHeader({ children }: { children: ReactNode }) {
  return <div className="mb-3 flex items-center gap-1.5 px-1">{children}</div>;
}

// A column's body: a full-height wrapper around the scrolling box that holds its list(s), so a short list
// sizes to its content rather than the column's height. `highlighted` draws the drop highlight over the
// whole body, for a column whose body is itself the drop target.
export function ColumnBody({ highlighted = false, children }: { highlighted?: boolean; children: ReactNode }) {
  return (
    <div className="relative flex min-h-[120px] flex-1 flex-col">
      <div className={`${COLUMN_BODY_BASE} ${highlighted ? DROP_HIGHLIGHT_CLASS : 'bg-zinc-800/30'}`}>{children}</div>
    </div>
  );
}

interface AttentionBadgeProps {
  title: string;
  children: ReactNode;
}

export function AttentionBadge({ title, children }: AttentionBadgeProps) {
  return (
    <span className="shrink-0 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-400" title={title}>
      {children}
    </span>
  );
}
