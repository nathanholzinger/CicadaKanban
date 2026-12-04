import type { ReactNode } from 'react';

// Shared chrome for the board's lists drawn as columns (BoardColumn, StatusColumn, UnsortedBucket): the
// item-count pill and the amber attention pill, and, for BoardColumn and StatusColumn, the column's title
// and body classes. `AttentionBadge` covers two distinct meanings (a single column's `broken` range vs. a
// board-wide `needsAttention`) that share only their look, so it takes the label/tooltip as props rather
// than hardcoding either one.

export const COUNT_BADGE = 'text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-full shrink-0';

export const COLUMN_TITLE_BASE = 'truncate text-sm font-semibold tracking-wide text-zinc-300';
export const COLUMN_BODY_BASE =
  'flex flex-1 flex-col gap-2 overflow-y-auto rounded-xl p-2 transition-colors duration-200';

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
