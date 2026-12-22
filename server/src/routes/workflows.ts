import { Router } from 'express';
import { db, type Tx } from '../db/index.js';
import { workflows, workflowTemplates, workflowTemplatePhases, projects } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { createDefaultBoard } from '../lib/defaultBoard.js';
import { publicWorkphase, workphasesInOrder } from '../lib/workphaseOrder.js';
import { copyWorkphases } from '../lib/workflowWorkphases.js';
import { effectiveWorkflowIdForProject, getBoardScopeItems } from '../lib/workflowItems.js';
import { placeItemsArrivingInWorkflow } from '../lib/projectWorkflowArrival.js';
import { deleteWorkflowsById } from '../lib/workflowCascade.js';
import { existsById, getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { leftOut } from '../domain/fieldTypes.js';
import { namesARow, referenceShapeMessage } from '../domain/references.js';
import { itemFactsReader } from '../lib/itemFacts.js';
import { parseRequest, refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { parseField, parseReferenceField, parseTypedField } from '../schemas/common.js';
import { workflowCreateSchema, workflowQuerySchema, workflowUpdateSchema } from '../schemas/workflows.js';

function addDepths<Row extends { id: string; parentId: string | null }>(itemRows: Row[]): (Row & { depth: number })[] {
  const parentMap = new Map(itemRows.map(i => [i.id, i.parentId]));
  const depthCache = new Map<string, number>();

  // `visiting` tracks the current recursion stack (distinct from
  // `depthCache`, which only gets a node's entry *after* its recursive call
  // returns) — a corrupted parentId cycle in the data would otherwise
  // recurse into the same ids forever, since the cache
  // can't break a cycle it never gets to write to. Re-entering a node still
  // on the stack means a cycle exists at that point; treating it as a
  // synthetic root (depth 0) there bounds every id's depth instead of
  // hanging, at the cost of an arbitrary (but stable) depth for the
  // cycle's own members.
  function getDepth(id: string, visiting: Set<string> = new Set()): number {
    if (depthCache.has(id)) return depthCache.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const parentId = parentMap.get(id);
    const d = parentId && parentMap.has(parentId) ? getDepth(parentId, visiting) + 1 : 0;
    depthCache.set(id, d);
    return d;
  }

  return itemRows.map(item => ({ ...item, depth: getDepth(item.id) }));
}

// The workphases a new workflow starts with: the named template's, else the named workflow's,
// else none. The route has refused a reference that isn't a string, and a create that names both,
// so at most one is named here.
function startingWorkphases(
  tx: Tx,
  templateId: string | null | undefined,
  sourceWorkflowId: string | null | undefined,
) {
  if (namesARow(templateId)) {
    return tx
      .select()
      .from(workflowTemplatePhases)
      .where(eq(workflowTemplatePhases.templateId, templateId))
      .orderBy(workflowTemplatePhases.position)
      .all();
  }
  if (namesARow(sourceWorkflowId)) return workphasesInOrder(sourceWorkflowId, tx);
  return [];
}

const router = Router();

// List all workflows, optionally filtered by project
router.get('/', (req, res) => {
  const query = parseRequest(workflowQuerySchema, req.query, res);
  if (!query) return;
  const { projectId } = query;
  const allWorkflows = projectId
    ? db
        .select()
        .from(workflows)
        .where(eq(workflows.projectId, String(projectId)))
        .all()
    : db.select().from(workflows).all();
  res.json(allWorkflows);
});

// Get a single workflow with its workphases, and no items: a caller looking up workphase ids doesn't
// receive every item with them (wiki boards-columns-unsorted §3a).
router.get('/:id', (req, res) => {
  const workflow = getByIdOrNotFound(workflows, req.params.id, res, 'Workflow not found');
  if (!workflow) return;

  res.json({ ...workflow, workphases: workphasesInOrder(workflow.id).map(publicWorkphase) });
});

// Get a workflow's items: every item of every project that uses it, in every status and Attached ones
// included, with no filter and no promised order (wiki boards-columns-unsorted §3a). The board's item
// set before its placement: one membership serves both reads.
router.get('/:id/items', (req, res) => {
  const workflow = getByIdOrNotFound(workflows, req.params.id, res, 'Workflow not found');
  if (!workflow) return;

  const facts = itemFactsReader();
  res.json(addDepths(getBoardScopeItems(workflow.id).map(facts)));
});

// Create a workflow
router.post('/', requireObjectBody, (req, res) => {
  const { projectId: projectInput, templateId: templateInput, sourceWorkflowId: sourceInput } = req.body;

  // A name is a string with something in it: a missing or empty one is refused as required.
  const nameField = parseTypedField(workflowCreateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  if (leftOut(projectInput)) return refuse(res, 'projectId is required');
  // Each reference's shape is its schema's, asked where its 400 has always come.
  const project = parseField(
    workflowCreateSchema,
    'projectId',
    projectInput,
    referenceShapeMessage('projectId', false),
  );
  if ('error' in project) return refuse(res, project.error);
  const projectId = project.value;
  // A bogus projectId would otherwise surface as an opaque FK-violation 500.
  if (!existsById(projects, projectId)) return refuse(res, 'projectId does not reference an existing project');
  // A reference is a string, or `null` for none (wiki row-references §1).
  const template = parseReferenceField(workflowCreateSchema, 'templateId', templateInput);
  if ('error' in template) return refuse(res, template.error);
  const source = parseReferenceField(workflowCreateSchema, 'sourceWorkflowId', sourceInput);
  if ('error' in source) return refuse(res, source.error);
  const templateId = template.value;
  const sourceWorkflowId = source.value;
  // A workflow starts from a template or from another workflow, not both: taking either would
  // drop the other without a sign (wiki project-tree §10).
  if (namesARow(templateId) && namesARow(sourceWorkflowId)) {
    return refuse(res, 'templateId and sourceWorkflowId cannot both be given');
  }
  // Neither is an FK, so a bogus id here wouldn't crash — it would just
  // silently produce a zero-workphase workflow, which is just as confusing.
  // Only a field left out or `null` names none; an empty string names no row, so it is
  // refused with the rest (wiki row-references §1, §2). The check is guarded before
  // querying — eq() against an omitted, undefined id would otherwise reach
  // better-sqlite3 as an invalid bind parameter.
  if (namesARow(templateId) && !existsById(workflowTemplates, templateId)) {
    return refuse(res, 'templateId does not reference an existing template');
  }
  if (namesARow(sourceWorkflowId) && !existsById(workflows, sourceWorkflowId)) {
    return refuse(res, 'sourceWorkflowId does not reference an existing workflow');
  }

  const descriptionField = parseTypedField(workflowCreateSchema, 'description', req.body.description);
  if ('error' in descriptionField) return refuse(res, descriptionField.error);

  // A project has at most one workflow of its own (wiki project-tree §10). A conflict is only reported for
  // a request that is otherwise well formed (wiki api-standards §4), so this comes after every field's check.
  const owned = db.select({ name: workflows.name }).from(workflows).where(eq(workflows.projectId, projectId)).get();
  if (owned) {
    res.status(409).json({ error: `Project already has a workflow: "${owned.name}"` });
    return;
  }

  const now = Date.now();
  const workflowId = randomUUID();

  // The workflow row, its seeded workphases (template/copy), the default
  // board bootstrap and the places of the items it brings in commit together — a mid-sequence failure must
  // not leave a workflow with only some of its intended workphases, or a workflow with no
  // usable board at all.
  const { created, createdWorkphases } = db.transaction(tx => {
    const previousWorkflowId = effectiveWorkflowIdForProject(projectId, tx);
    tx.insert(workflows)
      .values({
        id: workflowId,
        projectId,
        name: nameField.value,
        description: descriptionField.value || null,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    copyWorkphases(tx, workflowId, startingWorkphases(tx, templateId, sourceWorkflowId), now);

    const createdWorkphases = workphasesInOrder(workflowId, tx);

    // Every workflow needs at least one valid board to be usable — bootstrap a
    // default one with 1:1 columns matching whatever workphases now exist
    // (possibly none, for the "Custom" no-template/no-source path).
    createDefaultBoard(workflowId, 'Default Board', createdWorkphases, now, tx);

    // A project that used no workflow brings its items, and its inheriting descendants' (wiki item-positioning §7.3).
    placeItemsArrivingInWorkflow(tx, projectId, previousWorkflowId, now);

    const created = tx.select().from(workflows).where(eq(workflows.id, workflowId)).get()!;
    return { created, createdWorkphases };
  });

  res.status(201).json({ ...created, workphases: createdWorkphases.map(publicWorkphase) });
});

// Update a workflow
router.put('/:id', requireObjectBody, (req, res) => {
  const workflow = getByIdOrNotFound(workflows, req.params.id, res, 'Workflow not found');
  if (!workflow) return;

  const nameField = parseTypedField(workflowUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const descriptionField = parseTypedField(workflowUpdateSchema, 'description', req.body.description);
  if ('error' in descriptionField) return refuse(res, descriptionField.error);

  db.update(workflows)
    .set({
      name: nameField.value ?? workflow.name,
      description: descriptionField.value !== undefined ? descriptionField.value : workflow.description,
      updatedAt: Date.now(),
    })
    .where(eq(workflows.id, req.params.id))
    .run();

  const updated = db.select().from(workflows).where(eq(workflows.id, req.params.id)).get();
  res.json(updated);
});

// Delete a workflow and what hangs off it: `workflowCascade.ts::deleteWorkflowsById`.
router.delete('/:id', (req, res) => {
  const workflow = getByIdOrNotFound(workflows, req.params.id, res, 'Workflow not found');
  if (!workflow) return;

  db.transaction(tx => deleteWorkflowsById([req.params.id], tx));

  res.status(204).send();
});

export default router;
