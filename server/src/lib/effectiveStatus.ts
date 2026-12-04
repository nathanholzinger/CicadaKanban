// effectiveStatusReader: an item's effective status, worked out from its own status and its Attached
// ancestors' (wiki item-status §5, wiki item-attachment §2). Never stored, so every answer that returns an item works it out
// again, from the ancestors even when the answer leaves them out. Sits beside `itemTree.ts`, whose
// parentId walk it follows, with the same cycle guard.

import { eq } from 'drizzle-orm';
import { db, type Tx } from '../db/index.js';
import { items } from '../db/schema.js';
import { laterStatus, type ItemStatus } from '../domain/itemStatus.js';
import { isAttachedChild } from './attachedChild.js';

export type StatusSource = { id: string; parentId: string | null; isAttached: number | boolean; status: ItemStatus };

// A reader for one answer: it remembers each ancestor row it fetches, so a list of items that share
// ancestors reads each one once. Build one after the writes it should see, not before.
export function effectiveStatusReader(tx?: Tx): (item: StatusSource) => ItemStatus {
  const e = tx ?? db;
  const cache = new Map<string, StatusSource | undefined>();
  const rowOf = (id: string) => {
    if (!cache.has(id)) {
      cache.set(
        id,
        e
          .select({ id: items.id, parentId: items.parentId, isAttached: items.isAttached, status: items.status })
          .from(items)
          .where(eq(items.id, id))
          .get(),
      );
    }
    return cache.get(id);
  };

  return item => {
    // An Attached item follows the chain of Attached links up to the first Free ancestor, which it
    // includes: a Free item follows nothing, and its parent's status never changes its own.
    let effective = item.status;
    const visited = new Set([item.id]);
    let link: StatusSource = item;
    while (isAttachedChild(link) && !visited.has(link.parentId)) {
      const parent = rowOf(link.parentId);
      if (!parent) break;
      visited.add(parent.id);
      effective = laterStatus(effective, parent.status);
      link = parent;
    }
    return effective;
  };
}
