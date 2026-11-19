// The request the item hierarchy primitive takes, with domain-typed fields. A route turns its parsed
// wire request into this (`schemas/items.ts::toHierarchyRequest`); the primitive never sees a wire
// object. The rules it applies are in `lib/itemHierarchy.ts`.

import type { Side } from './positioning.js';

// The neighbor to place the item beside, resolved against its resulting scope (wiki positioning §2):
// a named anchor always comes with its side, and without one a side means nothing.
type Placement = { anchorId: string; side: Side } | { anchorId?: undefined; side?: undefined };

// Always a write to the moving item: a request names the item's new parent, never a parent's
// children (wiki item-attachment §3).
export type HierarchyRequest = {
  /** undefined = unchanged, so a detach keeps its parent; null = reparent to root (wiki item-attachment §11). */
  parentId?: string | null;
  /** undefined = keep the current state, since nothing attaches by default (wiki item-attachment §4). */
  isAttached?: boolean;
  /** undefined = unchanged, except that an item leaving attachment takes the one it was shown in (wiki item-attachment §2a). */
  workphaseId?: string | null;
} & Placement;
