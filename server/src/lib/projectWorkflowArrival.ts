// placeItemsArrivingInWorkflow — the places a project's items take when the project comes to use a workflow,
// having used none (wiki item-positioning §7.3). Called in the write's own transaction by a
// project's reparent (`PUT /projects/:id`, `PATCH /projects/:id/move`) and a workflow's create for the project
// (`POST /workflows`). A project that goes from one workflow to another isn't one of these,
// and nothing here moves its items.

import { and, eq, inArray, isNull, ne, not } from 'drizzle-orm';
import type { Tx } from '../db/index.js';
import { items } from '../db/schema.js';
import { attachedChildSql } from './attachedChild.js';
import { workflowOrderAppender } from './itemPositionScope.js';
import { effectiveWorkflowIdForProject, projectsInheritingFrom } from './workflowItems.js';

// Run once the write has made `projectId` use its workflow. `previousWorkflowId` is the workflow it used before
// the write, null for none. When it used none and now uses one, the Free Backlog and Active items that hold no
// position, of the project and of the descendants that use the workflow through it, are placed at the end of
// the workflow's order, oldest first by creation time and then by id, in one order across all of them. Each
// takes the append fallback in turn, so the next goes after it. A Free Done item holds no place, and an
// Attached item keeps its place among its siblings. The items hold no workphase, since none could be named
// where they came from (wiki item-attachment §9), so none is filed. A reindex the appends set off isn't
// disclosed: the write's answer is a project's or a workflow's, not an item's.
export function placeItemsArrivingInWorkflow(
  tx: Tx,
  projectId: string,
  previousWorkflowId: string | null,
  now: number,
): void {
  if (previousWorkflowId !== null || effectiveWorkflowIdForProject(projectId, tx) === null) return;
  const arrivingProjects = [...projectsInheritingFrom(projectId, tx)];
  const arriving = tx
    .select({ id: items.id })
    .from(items)
    .where(
      and(
        inArray(items.projectId, arrivingProjects),
        ne(items.status, 'done'),
        not(attachedChildSql),
        isNull(items.position),
      ),
    )
    .orderBy(items.createdAt, items.id)
    .all();
  const nextPosition = workflowOrderAppender(projectId, tx);
  for (const row of arriving) {
    tx.update(items)
      .set({ position: nextPosition(row.id), updatedAt: now })
      .where(eq(items.id, row.id))
      .run();
  }
}
