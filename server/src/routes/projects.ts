import { Router } from 'express';
import { db } from '../db/index.js';
import { projects, workflows } from '../db/schema.js';
import { eq, asc } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { parentRefusal, PROJECT_DEPTH_CAP } from '../lib/itemTree.js';
import { deleteProjectById } from '../lib/projectCascade.js';
import { projectAnchorRefusal, projectPositionAfter, resolveProjectPosition } from '../lib/projectPosition.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseReferenceField, parseTypedField } from '../schemas/common.js';
import { parsePlacement } from '../schemas/placementFields.js';
import { parseProjectMove, projectCreateSchema, projectUpdateSchema } from '../schemas/projects.js';
import { withReindexDisclosure, type ReindexedPosition } from '../lib/positionResolver.js';
import { placeItemsArrivingInWorkflow } from '../lib/projectWorkflowArrival.js';
import { effectiveWorkflowIdForProject } from '../lib/workflowItems.js';

const router = Router();

// A write's response: the fresh project, with the reindex it triggered when one fired
// (wiki positioning §7).
function projectResponse(id: string, reindexed: ReindexedPosition[]) {
  const project = db.select().from(projects).where(eq(projects.id, id)).get()!;
  return withReindexDisclosure(project, reindexed);
}

// Lists projects by position, then createdAt. SQLite sorts a missing position
// first, the same order as counting it as 0 (wiki project-tree §4).
router.get('/', (_req, res) => {
  const allProjects = db.select().from(projects).orderBy(asc(projects.position), asc(projects.createdAt)).all();
  res.json(allProjects);
});

// The depth cap the sidebar offers tab states against, so the UI and the API
// enforce one value (wiki hierarchy-placement §6).
router.get('/depth-cap', (_req, res) => {
  res.json({ projectDepthCap: PROJECT_DEPTH_CAP });
});

// Get a single project with its workflows
router.get('/:id', (req, res) => {
  const project = getByIdOrNotFound(projects, req.params.id, res, 'Project not found');
  if (!project) return;
  const projectWorkflows = db.select().from(workflows).where(eq(workflows.projectId, req.params.id)).all();
  res.json({ ...project, workflows: projectWorkflows });
});

// Create a project, top-level or under `parentId`, placed by its anchor and side, or a side alone, or
// with neither after its siblings' true last (wiki project-tree §5).
router.post('/', requireObjectBody, (req, res) => {
  const { parentId } = req.body;
  // A project always has a name (wiki project-tree §8): a string with something in it.
  const nameField = parseTypedField(projectCreateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  // Left out or null is the top level; an empty string names no project (wiki row-references §1).
  const parentField = parseReferenceField(projectCreateSchema, 'parentId', parentId);
  if ('error' in parentField) return refuse(res, parentField.error);
  const resolvedParentId = parentField.value ?? null;
  const createError = parentRefusal('project', null, resolvedParentId);
  if (createError) return refuse(res, createError);
  const descriptionField = parseTypedField(projectCreateSchema, 'description', req.body.description);
  if ('error' in descriptionField) return refuse(res, descriptionField.error);
  // Where to place the new project, checked last, against the siblings its parent settles. Nothing is
  // written before it (wiki positioning §2).
  const placement = parsePlacement(req.body);
  if ('error' in placement) return refuse(res, placement.error);
  const anchorError = projectAnchorRefusal(null, resolvedParentId, placement);
  if (anchorError) return refuse(res, anchorError);

  const now = Date.now();
  const id = randomUUID();
  const reindexed: ReindexedPosition[] = [];

  // Wrapped in a transaction: resolving the position can trigger a reindex of
  // the whole scope, which writes one row at a time — without an enclosing
  // transaction each of those writes would auto-commit individually.
  db.transaction(tx => {
    const position = resolveProjectPosition(tx, null, resolvedParentId, placement, reindexed);
    tx.insert(projects)
      .values({
        id,
        parentId: resolvedParentId,
        name: nameField.value,
        description: descriptionField.value || null,
        position,
        createdAt: now,
        updatedAt: now,
      })
      .run();
  });

  res.status(201).json(projectResponse(id, reindexed));
});

// Update a project, its parent included (wiki project-tree §7). An edit that
// changes the parent gives the project a position after its new siblings' true
// last; one that keeps the parent keeps the position. A body's `position` is
// never read. A reparent that brings the project into a workflow, having used none, places its items
// (`projectWorkflowArrival.ts`).
router.put('/:id', requireObjectBody, (req, res) => {
  const project = getByIdOrNotFound(projects, req.params.id, res, 'Project not found');
  if (!project) return;

  // An edit that leaves the name out keeps it; naming one that isn't a name is
  // refused (wiki project-tree §8).
  const nameField = parseTypedField(projectUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);

  // A parent left out keeps the parent; null is the top level, and an empty string names no project.
  let parentId = project.parentId;
  if ('parentId' in req.body) {
    const parentField = parseReferenceField(projectUpdateSchema, 'parentId', req.body.parentId);
    if ('error' in parentField) return refuse(res, parentField.error);
    parentId = parentField.value ?? null;
    const editError = parentRefusal('project', project, parentId);
    if (editError) return refuse(res, editError);
  }
  const descriptionField = parseTypedField(projectUpdateSchema, 'description', req.body.description);
  if ('error' in descriptionField) return refuse(res, descriptionField.error);
  const { value: description } = descriptionField;

  const reindexed: ReindexedPosition[] = [];
  db.transaction(tx => {
    const now = Date.now();
    const previousWorkflowId = effectiveWorkflowIdForProject(project.id, tx);
    const position = projectPositionAfter(tx, project, parentId, {}, reindexed);
    tx.update(projects)
      .set({
        name: nameField.value ?? project.name,
        description: description !== undefined ? description : project.description,
        parentId,
        position,
        updatedAt: now,
      })
      .where(eq(projects.id, req.params.id))
      .run();
    placeItemsArrivingInWorkflow(tx, project.id, previousWorkflowId, now);
  });
  res.json(projectResponse(req.params.id, reindexed));
});

// Move/reorder a project — reposition among siblings and/or reparent, in
// one atomic step (wiki project-tree §6). One project per request, not a batch: a batch's
// per-entry cycle check would run against pre-transaction DB state, so a
// same-request A<->B parent swap could commit a cycle undetected. With a
// single-item endpoint there's no second entry in the same request to
// collude with.
//
// Body: { parentId?, anchorId?, side? }, naming a parent, a placement or both. A placement is a side,
// beside the anchor or, with none, first or last among the resulting siblings. With no placement, a move
// to a new parent goes after its true last child, never trusting that the group is empty: the server
// always re-derives the true current children, since a caller's view of them can be stale or narrower
// than the real group. A move that names only the current parent keeps the project's place, as an edit
// that keeps the parent does (wiki project-tree §6, §7). A move that brings the project into a workflow,
// having used none, places its items (`projectWorkflowArrival.ts`).
router.patch('/:id/move', requireObjectBody, (req, res) => {
  const project = getByIdOrNotFound(projects, req.params.id, res, 'Project not found');
  if (!project) return;

  const parsed = parseProjectMove(req.body);
  if (!parsed.data) return refuse(res, parsed.error);
  const { placement } = parsed.data;

  const targetParentId: string | null = 'parentId' in parsed.data ? (parsed.data.parentId ?? null) : project.parentId;

  const moveError = parentRefusal('project', project, targetParentId);
  if (moveError) return refuse(res, moveError);

  // Checks the anchor the move names is a real, current sibling in the *resulting*
  // group before its position is trusted for the midpoint math: a stale or false claim is
  // refused rather than silently falling back (wiki positioning §2). Checked here, before the
  // transaction below opens. Nothing is written before it, and keeping every bail-out outside
  // the transaction matters: a db.transaction callback in better-sqlite3 only rolls back on
  // throw, so a bail-out inside it, after some other write had already run, would still commit
  // that write.
  const anchorError = projectAnchorRefusal(project.id, targetParentId, placement);
  if (anchorError) return refuse(res, anchorError);

  const reindexed: ReindexedPosition[] = [];
  db.transaction(tx => {
    const now = Date.now();
    const previousWorkflowId = effectiveWorkflowIdForProject(project.id, tx);
    tx.update(projects)
      .set({
        parentId: targetParentId,
        position: projectPositionAfter(tx, project, targetParentId, placement, reindexed),
        updatedAt: now,
      })
      .where(eq(projects.id, req.params.id))
      .run();
    placeItemsArrivingInWorkflow(tx, project.id, previousWorkflowId, now);
  });

  res.json(projectResponse(req.params.id, reindexed));
});

// Delete a project and its subtree: `projectCascade.ts::deleteProjectById`.
router.delete('/:id', (req, res) => {
  const project = getByIdOrNotFound(projects, req.params.id, res, 'Project not found');
  if (!project) return;

  try {
    db.transaction(tx => deleteProjectById(req.params.id, tx));
    res.status(204).send();
  } catch (err) {
    console.error('Failed to delete project:', err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export default router;
