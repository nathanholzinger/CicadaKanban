import { Router, type Response } from 'express';
import { db } from '../db/index.js';
import { items, workphases, activityLog, projects, itemTypes, agents } from '../db/schema.js';
import { eq, inArray, sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { namesARow } from '../domain/references.js';
import { hierarchyDepth, parentRefusal, walkItemDescendants } from '../lib/itemTree.js';
import { withReindexDisclosure, type ReindexedPosition } from '../lib/positionResolver.js';
import { isTerminalLookup, withPositionScope } from '../lib/itemPositionScope.js';
import {
  applyHierarchyRequest,
  getParent,
  logCreatedUnderParent,
  resolveCreate,
  resolveCreatePlacement,
  validateHierarchyRequest,
  type HierarchyRequest,
} from '../lib/itemHierarchy.js';
import { effectiveWorkflowIdForProject } from '../lib/workflowItems.js';
import { logActivity } from '../lib/activityLog.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseReferenceField, parseTypedField } from '../schemas/common.js';
import {
  commentCreateSchema,
  hasExplicitItemIntent,
  itemCreateSchema,
  itemUpdateSchema,
  parseHierarchyShape,
  parseItemMove,
  toHierarchyRequest,
} from '../schemas/items.js';

const router = Router();

// The `isTerminalOf` withPositionScope needs, for the single-item routes
// below — a plain per-call lookup, since each only ever scopes one row. It
// answers for the workphases of the workflow the item's project uses, and null
// for any other: an item in another workflow's workphase has no position scope
// (wiki item-positioning §2). GET /:id looks up its own item+children batch
// instead (see below).
function isTerminalOfProject(projectId: string | null): (workphaseId: string) => boolean | null {
  const workflowId = projectId ? effectiveWorkflowIdForProject(projectId) : null;
  return workphaseId => {
    const workphase = db
      .select({ isTerminal: workphases.isTerminal, workflowId: workphases.workflowId })
      .from(workphases)
      .where(eq(workphases.id, workphaseId))
      .get();
    return workphase && workphase.workflowId === workflowId ? Boolean(workphase.isTerminal) : null;
  };
}

// Every item write responds with the fresh row, and with the reindex it triggered when
// one fired (wiki item-positioning §5.1).
function respondWithItem(res: Response, id: string, reindexed: ReindexedPosition[], status = 200): void {
  const row = db.select().from(items).where(eq(items.id, id)).get()!;
  res.status(status).json(withReindexDisclosure(withPositionScope(row, isTerminalOfProject(row.projectId)), reindexed));
}

// Get a single item with its children and activity log
router.get('/:id', (req, res) => {
  const item = getByIdOrNotFound(items, req.params.id, res, 'Item not found');
  if (!item) return;

  // The API's `depth` is 0-based (root = 0); hierarchyDepth counts from 1.
  const depth = hierarchyDepth(req.params.id) - 1;

  const rawChildren = db.select().from(items).where(eq(items.parentId, req.params.id)).all();

  // One batched lookup covering the item's own workphase and every child's,
  // instead of a query per row — also folds in the workflowId derivation
  // below, which needs the same rows.
  const workphaseIds = [item.workphaseId, ...rawChildren.map(c => c.workphaseId)].filter(
    (id): id is string => id !== null,
  );
  const workphaseRows = workphaseIds.length
    ? db
        .select({ id: workphases.id, isTerminal: workphases.isTerminal, workflowId: workphases.workflowId })
        .from(workphases)
        .where(inArray(workphases.id, workphaseIds))
        .all()
    : [];
  // Only the workphases of the workflow the item's project uses count: a child
  // shares its parent's project.
  const projectWorkflowId = item.projectId ? effectiveWorkflowIdForProject(item.projectId) : null;
  const isTerminalOf = isTerminalLookup(workphaseRows.filter(w => w.workflowId === projectWorkflowId));

  const children = rawChildren.map(child => ({ ...withPositionScope(child, isTerminalOf), depth: depth + 1 }));

  const activity = db
    .select()
    .from(activityLog)
    .where(eq(activityLog.itemId, req.params.id))
    // Entries written in the same millisecond (a reparent that changes workphase logs two) keep the order they
    // were inserted in: the table's rowid.
    .orderBy(activityLog.createdAt, sql`rowid`)
    .all();

  // Derive workflowId from the item's workphase for MCP tool convenience
  const workflowId = item.workphaseId ? (workphaseRows.find(w => w.id === item.workphaseId)?.workflowId ?? null) : null;

  res.json({ ...withPositionScope(item, isTerminalOf), workflowId, depth, children, activity });
});

// Create an item, in the project it names or its parent's (wiki item-attachment §14). The
// parent and the project are checked here; the flag and the workphase go through
// `itemHierarchy.ts::resolveCreate`, so a create answers as a move does.
router.post('/', requireObjectBody, (req, res) => {
  const { type, parentId, projectId, workphaseId, agentId } = req.body;

  // A title is a string with something in it: a missing or empty one is refused as required.
  const titleField = parseTypedField(itemCreateSchema, 'title', req.body.title);
  if ('error' in titleField) return refuse(res, titleField.error);

  // A reference field is a string, or null or left out where it may be, before any row is looked up
  // (wiki row-references §1). Each is parsed where its 400 has always come, among the lookups.
  const parentField = parseReferenceField(itemCreateSchema, 'parentId', parentId);
  if ('error' in parentField) return refuse(res, parentField.error);
  const parentRef = parentField.value ?? null;

  // The parent is a legal one for a new item, which has height 0 (wiki item-attachment §7).
  // A non-existent parentId would otherwise be stored silently, leaving an attached
  // child invisible on every board (no parent card to nest under). An empty string names
  // no row either, so it's refused rather than read as none; null is how a create says so.
  const parentError = parentRefusal('item', null, parentRef);
  if (parentError) return refuse(res, parentError);

  const parent = parentRef ? (getParent(parentRef) ?? null) : null;
  const projectField = parseReferenceField(itemCreateSchema, 'projectId', projectId);
  if ('error' in projectField) return refuse(res, projectField.error);
  // A create that leaves its project out, or names null, takes its parent's. An empty string
  // names no project, so it is refused below, not read as left out (wiki row-references §1).
  const resolvedProjectId = projectField.value ?? parent?.projectId;
  if (resolvedProjectId === undefined || resolvedProjectId === null) {
    return refuse(res, 'projectId is required (or provide a parentId to inherit it)');
  }
  // A project that names no row would otherwise surface as an opaque FK-violation 500.
  if (!existsById(projects, resolvedProjectId)) {
    return refuse(res, 'projectId does not reference an existing project');
  }

  // A child lives in its parent's project — a hierarchy can't straddle two
  // (wiki item-attachment §9). Only triggers when projectId is passed
  // explicitly and disagrees; omit it to inherit the parent's.
  if (parent && resolvedProjectId !== parent.projectId) return refuse(res, 'parentId belongs to a different project');

  // A type or an agent that names no row is the same opaque FK-violation 500, and an empty
  // string names no row either.
  const typeField = parseReferenceField(itemCreateSchema, 'type', type);
  if ('error' in typeField) return refuse(res, typeField.error);
  const agentField = parseReferenceField(itemCreateSchema, 'agentId', agentId);
  if ('error' in agentField) return refuse(res, agentField.error);
  if (namesARow(typeField.value) && !existsById(itemTypes, typeField.value)) {
    return refuse(res, 'type does not reference an existing item type');
  }
  if (namesARow(agentField.value) && !existsById(agents, agentField.value)) {
    return refuse(res, 'agentId does not reference an existing agent');
  }

  const workphaseField = parseReferenceField(itemCreateSchema, 'workphaseId', workphaseId);
  if ('error' in workphaseField) return refuse(res, workphaseField.error);
  // The flag is a boolean, or left out for the create's own default (wiki api-standards §2.2).
  const attachedField = parseTypedField(itemCreateSchema, 'isAttached', req.body.isAttached);
  if ('error' in attachedField) return refuse(res, attachedField.error);
  const resolution = resolveCreate({
    parent,
    projectId: resolvedProjectId,
    isAttached: attachedField.value,
    workphaseId: workphaseField.value,
  });
  if ('error' in resolution) return refuse(res, resolution.error);
  const { attached, workphaseId: resolvedWorkphaseId } = resolution;
  const descriptionField = parseTypedField(itemCreateSchema, 'description', req.body.description);
  if ('error' in descriptionField) return refuse(res, descriptionField.error);
  const assigneeField = parseTypedField(itemCreateSchema, 'assigneeType', req.body.assigneeType);
  if ('error' in assigneeField) return refuse(res, assigneeField.error);

  const now = Date.now();
  const id = randomUUID();
  const reindexed: ReindexedPosition[] = [];

  // One transaction: the placement can reindex its whole scope, which writes one row at a time.
  db.transaction(tx => {
    const { position, completedAt } = resolveCreatePlacement(
      tx,
      { attached, parentId: parentRef, workphaseId: resolvedWorkphaseId, now },
      reindexed,
    );

    tx.insert(items)
      .values({
        id,
        type: typeField.value ?? null,
        parentId: parentRef,
        projectId: resolvedProjectId,
        workphaseId: resolvedWorkphaseId,
        title: titleField.value,
        description: descriptionField.value || null,
        position,
        completedAt,
        assigneeType: assigneeField.value || null,
        agentId: agentField.value ?? null,
        isAttached: attached ? 1 : 0,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    logActivity(
      id,
      'status_change',
      typeField.value ? `Created as ${typeField.value}` : 'Created',
      {
        workphaseId: resolvedWorkphaseId,
      },
      tx,
    );
    if (parent) logCreatedUnderParent(tx, id, parent, attached);
  });

  respondWithItem(res, id, reindexed, 201);
});

// Update an item's details. This is the Sheet's edit endpoint: title,
// description, assignment — and, via `parentId`/`isAttached`, the same
// hierarchy change PATCH /:id/move performs, through the same primitive
// (lib/itemHierarchy.ts) so the two can't drift. Workphase and anchor
// placement aren't accepted here.
router.put('/:id', requireObjectBody, (req, res) => {
  const item = getByIdOrNotFound(items, req.params.id, res, 'Item not found');
  if (!item) return;

  const { agentId, parentId, isAttached } = req.body;

  // A title that is named is a string with something in it, as POST requires.
  const titleField = parseTypedField(itemUpdateSchema, 'title', req.body.title);
  if ('error' in titleField) return refuse(res, titleField.error);

  // Only run the hierarchy primitive when the parent link or attach flag is
  // actually in the request. A title/description-only PUT must NOT: it
  // would silently relocate an attached child whose workphase has diverged
  // from its parent's, dragging its subtree along.
  let hierarchyReq: HierarchyRequest | null = null;
  if (parentId !== undefined || isAttached !== undefined) {
    const shape = parseHierarchyShape({ parentId, isAttached });
    if (!shape.data) return refuse(res, shape.error);
    hierarchyReq = toHierarchyRequest(shape.data);
    const error = validateHierarchyRequest(item, hierarchyReq);
    if (error) return refuse(res, error);
  }

  // An agent that names no row would otherwise surface as an opaque FK-violation 500. An empty
  // string names no row either, as it doesn't for a parent, an anchor or a workphase.
  const agentField = parseReferenceField(itemUpdateSchema, 'agentId', agentId);
  if ('error' in agentField) return refuse(res, agentField.error);
  if (namesARow(agentField.value) && !existsById(agents, agentField.value)) {
    return refuse(res, 'agentId does not reference an existing agent');
  }

  const descriptionField = parseTypedField(itemUpdateSchema, 'description', req.body.description);
  if ('error' in descriptionField) return refuse(res, descriptionField.error);
  const assigneeField = parseTypedField(itemUpdateSchema, 'assigneeType', req.body.assigneeType);
  if ('error' in assigneeField) return refuse(res, assigneeField.error);
  const { value: title } = titleField;
  const { value: description } = descriptionField;
  const { value: assigneeType } = assigneeField;

  const updates: Record<string, unknown> = { updatedAt: Date.now() };
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (assigneeType !== undefined) updates.assigneeType = assigneeType;
  if (agentId !== undefined) updates.agentId = agentId;

  // The field edits, the hierarchy change with its cascades, and the
  // activity log form one atomic unit — a mid-sequence failure must not
  // leave a half-reparented subtree.
  let reindexed: ReindexedPosition[] = [];
  db.transaction(tx => {
    tx.update(items).set(updates).where(eq(items.id, req.params.id)).run();

    if (hierarchyReq) reindexed = applyHierarchyRequest(tx, item, hierarchyReq).reindexed;

    if (assigneeType !== undefined || agentId !== undefined) {
      logActivity(
        req.params.id,
        'assignment',
        `Assigned to ${assigneeType || 'unassigned'}`,
        {
          assigneeType: assigneeType || null,
          agentId: agentId || null,
        },
        tx,
      );
    }
  });

  respondWithItem(res, req.params.id, reindexed);
});

// Move an item: workphase, parent, attachment, and placement, in any
// combination, committed as one transaction. Placement is `{anchorId, side}`,
// resolved server-side against true current data, never a client-computed
// value (see positionResolver.ts); no caller names a final position
// (wiki positioning §2).
// `projectId` is never sent: a cross-project reparent derives it from the
// new parent and cascades it to the subtree (wiki item-attachment §9).
router.patch('/:id/move', requireObjectBody, (req, res) => {
  const item = getByIdOrNotFound(items, req.params.id, res, 'Item not found');
  if (!item) return;

  const parsed = parseItemMove(req.body);
  if (!parsed.data) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  const hierarchyReq = toHierarchyRequest(parsed.data);
  if (!hasExplicitItemIntent(parsed.data)) hierarchyReq.workphaseId = item.workphaseId;

  const error = validateHierarchyRequest(item, hierarchyReq);
  if (error) {
    res.status(400).json({ error });
    return;
  }

  let reindexed: ReindexedPosition[] = [];
  db.transaction(tx => {
    reindexed = applyHierarchyRequest(tx, item, hierarchyReq).reindexed;
  });

  respondWithItem(res, req.params.id, reindexed);
});

// Add a comment to an item's activity log
router.post('/:id/comments', requireObjectBody, (req, res) => {
  const item = getByIdOrNotFound(items, req.params.id, res, 'Item not found');
  if (!item) return;

  const contentField = parseTypedField(commentCreateSchema, 'content', req.body.content);
  if ('error' in contentField) return refuse(res, contentField.error);

  logActivity(req.params.id, 'comment', contentField.value.trim());
  res.status(201).json({ success: true });
});

// Delete an item and all its descendants, detached ones included
// (wiki item-attachment §13). Each item's dependent rows (itemLabels,
// activityLog, notifications, attachments, chat threads/messages) are removed by
// ON DELETE CASCADE; parentId is a soft reference with no FK, so the subtree is
// still collected in app code and deleted in one statement.
router.delete('/:id', (req, res) => {
  const item = getByIdOrNotFound(items, req.params.id, res, 'Item not found');
  if (!item) return;

  const allIds = walkItemDescendants(req.params.id, { includeRoot: true });
  db.delete(items).where(inArray(items.id, allIds)).run();

  res.status(204).send();
});

export default router;
