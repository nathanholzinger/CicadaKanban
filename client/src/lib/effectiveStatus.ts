// An item's effective status (wiki item-status §5): its own status and its Attached ancestors', up to and
// including the first Free one, the later at each step. The board's copy of `server/src/lib/effectiveStatus.ts`'s
// walk: the board works a Stub's out from the statuses it holds, never from the `effectiveStatus` an answer
// carried (wiki item-attachment §12). The caller says what each item's status, parent and attachment are,
// so the board can pass them as it draws them (`components/workflow/itemListOps.ts::effectiveStatusReader`).
// A corrupted parentId cycle in the data ends the walk where it re-reaches an item
// (`hierarchy.ts::getAncestors`). Pure.

import type { ItemStatus } from '../types';
import { getAncestors } from './hierarchy';

// The order the statuses are later in.
const STATUS_ORDER: readonly ItemStatus[] = ['backlog', 'active', 'done'];

// The later of two statuses, in the order Backlog, Active, Done.
export function laterStatus(a: ItemStatus, b: ItemStatus): ItemStatus {
  return STATUS_ORDER.indexOf(a) >= STATUS_ORDER.indexOf(b) ? a : b;
}

// What the walk reads of one item: its status, its parent, and whether it follows that parent.
export interface StatusLink {
  status: ItemStatus;
  parentId: string | null;
  attached: boolean;
}

// The effective status of item `id`, or undefined when `linkOf` doesn't know it. A Free item reads its own
// status: its parent's never changes it. An Attached item reads the later of its own and each ancestor's up
// the chain of Attached links, the first Free ancestor included. An ancestor `linkOf` doesn't know, or one
// already walked, ends the walk.
export function effectiveStatusOf(id: string, linkOf: (id: string) => StatusLink | undefined): ItemStatus | undefined {
  const self = linkOf(id);
  if (!self) return undefined;
  const nodeOf = (nodeId: string) => {
    const link = linkOf(nodeId);
    return link && { id: nodeId, ...link };
  };
  // The item, then its ancestors nearest first, cut after the first Free one: the chain of Attached links.
  const chain = [{ id, ...self }, ...getAncestors({ id, ...self }, nodeOf).reverse()];
  const firstFree = chain.findIndex(link => !link.attached);
  const attachedChain = firstFree === -1 ? chain : chain.slice(0, firstFree + 1);
  return attachedChain.reduce<ItemStatus>((effective, link) => laterStatus(effective, link.status), self.status);
}
