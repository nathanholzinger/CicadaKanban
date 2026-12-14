// The request the item hierarchy primitive takes, with domain-typed fields. A route turns its parsed
// wire request into this (`schemas/items.ts::toHierarchyRequest`); the primitive never sees a wire
// object. The rules it applies are in `lib/itemHierarchy.ts`.

import type { ItemStatus } from './itemStatus.js';
import type { Side } from './positioning.js';

// Where to place the item, resolved against its resulting scope (wiki positioning §2): a side, beside
// the anchor when one is named, and at the start or end of the whole scope when none is. A named anchor
// always comes with its side. A create takes one too.
export type Placement = { anchorId?: string; side: Side } | { anchorId?: undefined; side?: undefined };

// Always a write to the moving item: a request names the item's new parent, never a parent's
// children (wiki item-attachment §3).
export type HierarchyRequest = {
  /** undefined = unchanged, so a detach keeps its parent; null = reparent to root (wiki item-attachment §11). */
  parentId?: string | null;
  /** undefined = keep the current state, since nothing attaches by default (wiki item-attachment §4). */
  isAttached?: boolean;
  /** undefined = unchanged, except where the write's status files the item (wiki item-status §4); null names none (wiki item-status §4.3). */
  workphaseId?: string | null;
  /** undefined = the item's own status, unless it names a workphase, which makes a Free item Active (wiki item-status §4.2). */
  status?: ItemStatus;
} & Placement;
