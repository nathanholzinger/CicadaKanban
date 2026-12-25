// logHierarchyWrite — the activity entries and the notification a hierarchy write leaves
// (`itemHierarchy.ts::applyHierarchyRequest`, behind PUT /items/:id and PATCH /items/:id/move);
// logWorkphaseChange — the entry for a change in the workphase an item holds, which a moved item's detached
// descendant leaves as well when it arrives in a workflow or leaves for none; logCreatedUnderParent — the
// hierarchy entry a create under a parent logs (POST /items).
//
// Every exported function takes the writer's own transaction, so the records commit with the write.

import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';
import type { Tx } from '../db/index.js';
import { notifications, workphases } from '../db/schema.js';
import type { ItemStatus, TrackingMode } from '../domain/itemStatus.js';
import { logActivity } from './activityLog.js';

type ParentTitle = { title: string } | undefined;

// The entry an item's activity gains when a write changes the workphase it holds
// (wiki item-status §7.1). Returns the workphase it moved to, which the caller may notify on.
export function logWorkphaseChange(
  tx: Tx,
  itemId: string,
  fromWorkphaseId: string | null,
  toWorkphaseId: string | null,
): typeof workphases.$inferSelect | null {
  const workphaseRow = (id: string | null) =>
    id ? (tx.select().from(workphases).where(eq(workphases.id, id)).get() ?? null) : null;
  const oldWorkphase = workphaseRow(fromWorkphaseId);
  const newWorkphase = workphaseRow(toWorkphaseId);
  const named = (workphase: typeof oldWorkphase) => (workphase ? `"${workphase.name}"` : 'no workphase');
  logActivity(
    itemId,
    'workphase_change',
    `Moved from ${named(oldWorkphase)} to ${named(newWorkphase)}`,
    { fromWorkphaseId, toWorkphaseId },
    tx,
  );
  return newWorkphase;
}

// What the hierarchy entry says: the move from the old parent to the new one, and whether the item is
// attached to it.
function hierarchyChangeContent(
  item: { parentId: string | null },
  wasAttached: boolean,
  resulting: { parentId: string | null; isAttachedWithParent: boolean },
  oldParent: ParentTitle,
  newParent: ParentTitle,
): string {
  const oldName = oldParent ? `"${oldParent.title}"` : 'none';
  const newName = newParent ? `"${newParent.title}"` : 'none';
  if (resulting.parentId === null) return `Made top-level (was under ${oldName})`;
  if (resulting.parentId !== item.parentId) {
    const suffix = resulting.isAttachedWithParent ? ' (attached)' : ' (detached)';
    return item.parentId ? `Reparented from ${oldName} to ${newName}${suffix}` : `Parented under ${newName}${suffix}`;
  }
  if (resulting.isAttachedWithParent && !wasAttached) return `Attached to ${newName}`;
  return `Detached from ${newName}`;
}

// The label a Tracking entry gives a saved choice (wiki item-status §2.2).
const TRACKING_LABELS: Record<TrackingMode, string> = { quick: 'Quick', workflow: 'Workflow' };

// The records of one applied hierarchy write (wiki item-attachment §11a, plus the Tracking, status and
// workphase entries of wiki item-status §7.1): a hierarchy entry when the parent or the attachment changed, a
// Tracking entry when the saved choice did, a status entry when the status did, and a workphase entry when
// the held workphase did, which also notifies when the workphase it arrives in asks for one. They're logged
// in that order, and the activity read keeps it, so the Tracking entry precedes the status and workphase
// entries it decides. `item` is the row before the write, `heldWorkphaseId` the workphase it held then as
// far as anything reads it, and `changed` says what the write changed.
export function logHierarchyWrite(
  tx: Tx,
  write: {
    item: {
      id: string;
      title: string;
      parentId: string | null;
      projectId: string | null;
      status: ItemStatus;
      trackingMode: TrackingMode;
    };
    wasAttached: boolean;
    heldWorkphaseId: string | null;
    resulting: {
      parentId: string | null;
      isAttachedWithParent: boolean;
      projectId: string | null;
      status: ItemStatus;
      trackingMode: TrackingMode;
      workphaseId: string | null;
    };
    changed: { parent: boolean; project: boolean; tracking: boolean; status: boolean; workphase: boolean };
    oldParent: ParentTitle;
    newParent: ParentTitle;
    now: number;
  },
): void {
  const { item, wasAttached, heldWorkphaseId, resulting, changed, oldParent, newParent, now } = write;
  if (changed.parent || wasAttached !== resulting.isAttachedWithParent) {
    const metadata = {
      fromParentId: item.parentId,
      toParentId: resulting.parentId,
      fromAttached: wasAttached,
      toAttached: resulting.isAttachedWithParent,
      ...(changed.project ? { fromProjectId: item.projectId, toProjectId: resulting.projectId } : {}),
    };
    logActivity(
      item.id,
      'hierarchy_change',
      hierarchyChangeContent(item, wasAttached, resulting, oldParent, newParent),
      metadata,
      tx,
    );
  }
  if (changed.tracking) {
    logActivity(
      item.id,
      'tracking_change',
      `Tracking changed from ${TRACKING_LABELS[item.trackingMode]} to ${TRACKING_LABELS[resulting.trackingMode]}`,
      { fromTrackingMode: item.trackingMode, toTrackingMode: resulting.trackingMode },
      tx,
    );
  }
  if (changed.status) {
    logActivity(
      item.id,
      'item_status_change',
      `Status changed from ${item.status} to ${resulting.status}`,
      { fromStatus: item.status, toStatus: resulting.status },
      tx,
    );
  }
  if (changed.workphase) {
    const newWorkphase = logWorkphaseChange(tx, item.id, heldWorkphaseId, resulting.workphaseId);
    if (newWorkphase?.triggersNotification) {
      tx.insert(notifications)
        .values({
          id: randomUUID(),
          itemId: item.id,
          workflowId: newWorkphase.workflowId,
          message: `"${item.title}" moved to "${newWorkphase.name}"`,
          type: 'item_in_workphase',
          isRead: 0,
          createdAt: now,
        })
        .run();
    }
  }
}

// A create under a parent is a hierarchy change too
// (wiki item-attachment §11a): the new item's activity records the parent it
// was created under and whether it's attached to it, in the metadata shape
// logHierarchyWrite logs. Commits with the create's own transaction, with the insert.
export function logCreatedUnderParent(
  tx: Tx,
  itemId: string,
  parent: { id: string; title: string },
  attached: boolean,
): void {
  logActivity(
    itemId,
    'hierarchy_change',
    `Created under "${parent.title}" (${attached ? 'attached' : 'detached'})`,
    { fromParentId: null, toParentId: parent.id, fromAttached: false, toAttached: attached },
    tx,
  );
}
