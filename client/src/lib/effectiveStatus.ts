// An item's effective status (wiki item-status §5): its own status and its Attached ancestors', up to and
// including the first Free one, the later at each step. The board's copy of `server/src/lib/effectiveStatus.ts`'s
// walk: the board works a Stub's out from the statuses it holds, never from the `effectiveStatus` an answer
// carried (wiki item-attachment §12). The caller says what each item's status, parent and attachment are,
// so the board can pass them as it draws them (`components/workflow/effectiveStatusReaders.ts::effectiveStatusReader`).
// A corrupted parentId cycle in the data ends the walk where it re-reaches an item
// (`hierarchy.ts::getAncestors`). A Stub's checkbox reads through the same walk (`stubCheckOf`), and a
// Card's reads the item's own status as drawn (`cardCheckOf`). Pure.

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

// What the walk reads each item's link through: undefined for an id the caller doesn't know.
export type StatusLinkOf = (id: string) => StatusLink | undefined;

// A reader of each item's effective status, undefined for an id the reader doesn't know.
export type EffectiveStatusOf = (itemId: string) => ItemStatus | undefined;

// The effective status of item `id`, or undefined when `linkOf` doesn't know it. A Free item reads its own
// status: its parent's never changes it. An Attached item reads the later of its own and each ancestor's up
// the chain of Attached links, the first Free ancestor included. An ancestor `linkOf` doesn't know, or one
// already walked, ends the walk.
export function effectiveStatusOf(id: string, linkOf: StatusLinkOf): ItemStatus | undefined {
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

// What an item's checkbox shows, a Stub's or a Card's, and what a click on it sets (wiki item-attachment §12).
export interface ItemCheck {
  /** Checked when the item's effective status is Done. */
  checked: boolean;
  /** False for a Stub under a parent whose effective status is Done, where there's nothing to uncheck to (wiki item-status §4.6). */
  canChange: boolean;
  /** What a click sets as the item's own status: Done when unchecked; when checked, a Stub's parent's effective status, and Active for a Card. */
  sets: ItemStatus;
}

// A reader of each item's checkbox, undefined for an id that has none. `asCard` is for a render drawn as a
// Card whatever the item reads as, a drag's shortCard copy: it reads a Card's box only, so none for an item
// read as a Stub.
export type ItemCheckOf = (itemId: string, asCard?: boolean) => ItemCheck | undefined;

// The checkbox of Stub `id`, through the same `linkOf` its effective status reads, so the box and the done
// look agree on the parent. Undefined when `linkOf` doesn't know the item or its parent, or the item isn't
// Attached or names no parent.
export function stubCheckOf(id: string, linkOf: StatusLinkOf): ItemCheck | undefined {
  const self = linkOf(id);
  if (!self?.attached || self.parentId === null) return undefined;
  const parentStatus = effectiveStatusOf(self.parentId, linkOf);
  if (parentStatus === undefined) return undefined;
  const checked = effectiveStatusOf(id, linkOf) === 'done';
  return { checked, canChange: parentStatus !== 'done', sets: checked ? parentStatus : 'done' };
}

// The checkbox of a Free item drawn as a Card, through the same `linkOf`: checked when its own status is Done,
// and always changeable, since a Free item's status follows no parent (wiki item-status §5). Checking sets
// Done and unchecking sets Active, never Backlog (wiki item-attachment §12). Undefined when `linkOf` doesn't
// know the item, or the item is Attached. Whether a Card has a box at all is its saved Tracking choice, which
// the caller reads.
export function cardCheckOf(id: string, linkOf: StatusLinkOf): ItemCheck | undefined {
  const self = linkOf(id);
  if (!self || self.attached) return undefined;
  const checked = self.status === 'done';
  return { checked, canChange: true, sets: checked ? 'active' : 'done' };
}
