// resolveCreate — a create's attachment flag, status and workphase, checked by the same rules in the same
// order a move follows (POST /items); resolveCreatePlacement — where that create puts the new item;
// CreateRequest — what the route hands them.
//
// The checks are `itemHierarchy.ts`'s, which this file imports and which never imports it, so a create
// and a move can't refuse differently.

import { items, workphases } from '../db/schema.js';
import type { Tx } from '../db/index.js';
import { defaultItemStatus, type ItemStatus } from '../domain/itemStatus.js';
import { existsById } from './getOrNotFound.js';
import {
  completedAtFor,
  firstWorkphaseFor,
  MISSING_WORKPHASE_ERROR,
  namedWorkphaseRefusal,
  PARENTLESS_ATTACH_ERROR,
  type ParentRow,
} from './itemHierarchy.js';
import { positionScopeFor } from './itemPositionScope.js';
import { resolveAppendPosition, type ReindexedPosition } from './positionResolver.js';
import { effectiveWorkflowIdForProject } from './workflowItems.js';

// A create, once the route has settled what only it can: the parent row (null for a
// top-level item) and the project the item lands in, the parent's when it has one, or none.
export type CreateRequest = {
  parent: ParentRow | null;
  projectId: string | null;
  /** undefined = attached when there is a parent (wiki item-attachment §14). The wire value is a boolean or left out; the route has refused any other type. */
  isAttached?: boolean;
  /** undefined = the workphase the create's rules give; null = none, on purpose (wiki item-status §4.3). */
  workphaseId?: string | null;
  /** undefined = the create's own default (wiki item-status §4.1). */
  status?: ItemStatus;
};

// What a create leaves its new item as, or the first 400 message that refuses it: the
// flag, the status and the workphase, under the rules a move or an edit follows and in the order
// validateHierarchyRequest checks them, so a create and a move can't disagree
// (wiki item-attachment §14, wiki item-status §4.1). The parent's own legality is the route's, with the project, and
// so is the shape of the workphase it names.
export function resolveCreate(
  req: CreateRequest,
): { attached: boolean; status: ItemStatus; workphaseId: string | null } | { error: string } {
  const { parent, projectId, workphaseId: named } = req;
  if (typeof named === 'string' && !existsById(workphases, named)) return { error: MISSING_WORKPHASE_ERROR };
  // The flag is a child's: a create with no parent and the flag set is refused, and one
  // without stores it clear (wiki item-attachment §1).
  if (!parent && req.isAttached) return { error: PARENTLESS_ATTACH_ERROR };
  const attached = parent ? (req.isAttached ?? true) : false;
  if (typeof named === 'string') {
    const refusal = namedWorkphaseRefusal(named, { endsAttached: attached, projectId }, req.status);
    if (refusal) return { error: refusal };
  }
  // An Attached child holds no workphase (wiki item-status §4.1).
  if (attached) return { attached, status: req.status ?? defaultItemStatus, workphaseId: null };
  if (typeof named === 'string') return { attached, status: 'active', workphaseId: named };
  const status = req.status ?? defaultItemStatus;
  const workflowId = effectiveWorkflowIdForProject(projectId);
  return {
    attached,
    status,
    workphaseId: status === 'active' && named === undefined ? firstWorkphaseFor(workflowId) : null,
  };
}

// Where a create puts its new item, inside the create's transaction, and whether it's complete. An
// attached child is scoped to (parentId, isAttached), its true siblings whatever its status
// (wiki item-positioning §3). A Free Backlog or Active item is appended to its project's workflow's
// order (wiki item-positioning §2), and one that is Done, or has no workflow, takes no position at
// all: a done list is ordered by completedAt instead (wiki item-positioning §6).
//
// A resolveAppendPosition can trigger a reindex of the whole scope, which writes one row at a time,
// so the caller wraps this in a transaction: without one each of those writes would auto-commit
// individually.
export function resolveCreatePlacement(
  tx: Tx,
  create: {
    attached: boolean;
    parentId: string | null;
    projectId: string | null;
    status: ItemStatus;
    now: number;
  },
  reindexed: ReindexedPosition[],
): { position: number | null; completedAt: number | null } {
  const { attached, parentId, projectId, status, now } = create;
  const completedAt = completedAtFor(null, status, now);
  if (attached && parentId) {
    const scope = positionScopeFor({ isAttached: true, parentId, projectId }, undefined, tx);
    return { position: resolveAppendPosition(items, scope, tx, reindexed), completedAt };
  }
  const inOrder = status !== 'done' && effectiveWorkflowIdForProject(projectId, tx) !== null;
  if (!inOrder) return { position: null, completedAt };
  const scope = positionScopeFor({ isAttached: false, parentId: null, projectId }, undefined, tx);
  return { position: resolveAppendPosition(items, scope, tx, reindexed), completedAt };
}
