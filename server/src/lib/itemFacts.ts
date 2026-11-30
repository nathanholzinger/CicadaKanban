// itemFactsReader: adds the computed, read-only fields every item answer carries to a stored row, its
// `effectiveStatus` (wiki item-status §5) and its `positionScope` (wiki item-positioning §2). Neither is
// stored, so every producer of an item (a write's answer, a read of one item or a list, a board's rows)
// runs its rows through one reader, built after the writes it should see.

import type { Tx } from '../db/index.js';
import type { items } from '../db/schema.js';
import type { ItemStatus } from '../domain/itemStatus.js';
import type { PositionScope } from '../domain/positioning.js';
import { effectiveStatusReader } from './effectiveStatus.js';
import { classifyPositionScope } from './itemPositionScope.js';
import { effectiveWorkflowIdForProject } from './workflowItems.js';

type ItemRow = typeof items.$inferSelect;

/** An item row with the computed fields every item answer carries. */
export type ItemWithFacts = ItemRow & { effectiveStatus: ItemStatus; positionScope: PositionScope };

export function itemFactsReader(tx?: Tx) {
  const effectiveStatus = effectiveStatusReader(tx);
  // Remembered per project, so a list of items reads each project's workflow once.
  const usesWorkflowOf = new Map<string, boolean>();
  const usesWorkflow = (projectId: string | null): boolean => {
    if (projectId === null) return false;
    if (!usesWorkflowOf.has(projectId)) {
      usesWorkflowOf.set(projectId, effectiveWorkflowIdForProject(projectId, tx) !== null);
    }
    return usesWorkflowOf.get(projectId)!;
  };

  return <T extends ItemRow>(item: T): T & ItemWithFacts => ({
    ...item,
    effectiveStatus: effectiveStatus(item),
    positionScope: classifyPositionScope(
      { isAttached: Boolean(item.isAttached), parentId: item.parentId, status: item.status },
      usesWorkflow(item.projectId),
    ),
  });
}
