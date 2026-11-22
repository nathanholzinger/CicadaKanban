import { Router } from 'express';
import { db } from '../db/index.js';
import { agents } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { getByIdOrNotFound } from '../lib/getOrNotFound.js';
import { refuse } from '../lib/parseRequest.js';
import { requireObjectBody } from '../lib/requestBody.js';
import { agentCreateSchema, agentUpdateSchema } from '../schemas/agents.js';
import { parseTypedField } from '../schemas/common.js';
import { leftOut } from '../domain/fieldTypes.js';

const router = Router();

router.get('/', (_req, res) => {
  const all = db.select().from(agents).orderBy(agents.createdAt).all();
  res.json(all);
});

router.post('/', requireObjectBody, (req, res) => {
  const { name: nameInput, claudeProjectId: projectInput, surface: surfaceInput } = req.body;

  if (leftOut(nameInput) || leftOut(projectInput) || leftOut(surfaceInput)) {
    return refuse(res, 'name, claudeProjectId, and surface are required');
  }
  const nameField = parseTypedField(agentCreateSchema, 'name', nameInput);
  if ('error' in nameField) return refuse(res, nameField.error);
  const projectField = parseTypedField(agentCreateSchema, 'claudeProjectId', projectInput);
  if ('error' in projectField) return refuse(res, projectField.error);
  const surfaceField = parseTypedField(agentCreateSchema, 'surface', surfaceInput);
  if ('error' in surfaceField) return refuse(res, surfaceField.error);
  const repoField = parseTypedField(agentCreateSchema, 'repoPath', req.body.repoPath);
  if ('error' in repoField) return refuse(res, repoField.error);
  const notesField = parseTypedField(agentCreateSchema, 'notes', req.body.notes);
  if ('error' in notesField) return refuse(res, notesField.error);

  const now = Date.now();
  const id = randomUUID();

  db.insert(agents)
    .values({
      id,
      name: nameField.value,
      claudeProjectId: projectField.value,
      surface: surfaceField.value,
      repoPath: repoField.value || null,
      notes: notesField.value || null,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  const created = db.select().from(agents).where(eq(agents.id, id)).get();
  res.status(201).json(created);
});

router.put('/:id', requireObjectBody, (req, res) => {
  const agent = getByIdOrNotFound(agents, req.params.id, res, 'Agent not found');
  if (!agent) return;

  const nameField = parseTypedField(agentUpdateSchema, 'name', req.body.name);
  if ('error' in nameField) return refuse(res, nameField.error);
  const projectField = parseTypedField(agentUpdateSchema, 'claudeProjectId', req.body.claudeProjectId);
  if ('error' in projectField) return refuse(res, projectField.error);
  // An edit that names an empty surface skips the list check: the empty one is stored.
  const { surface } = req.body;
  const surfaceField = parseTypedField(agentUpdateSchema, 'surface', surface === '' ? undefined : surface);
  if ('error' in surfaceField) return refuse(res, surfaceField.error);
  const repoField = parseTypedField(agentUpdateSchema, 'repoPath', req.body.repoPath);
  if ('error' in repoField) return refuse(res, repoField.error);
  const notesField = parseTypedField(agentUpdateSchema, 'notes', req.body.notes);
  if ('error' in notesField) return refuse(res, notesField.error);

  db.update(agents)
    .set({
      name: nameField.value ?? agent.name,
      claudeProjectId: projectField.value ?? agent.claudeProjectId,
      surface: surface ?? agent.surface,
      repoPath: repoField.value !== undefined ? repoField.value || null : agent.repoPath,
      notes: notesField.value !== undefined ? notesField.value || null : agent.notes,
      updatedAt: Date.now(),
    })
    .where(eq(agents.id, req.params.id))
    .run();

  const updated = db.select().from(agents).where(eq(agents.id, req.params.id)).get();
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const agent = getByIdOrNotFound(agents, req.params.id, res, 'Agent not found');
  if (!agent) return;

  // Items and chat threads referencing this agent are not blocked — their FK
  // nulls the agentId (ON DELETE SET NULL), unassigning them.
  db.delete(agents).where(eq(agents.id, req.params.id)).run();
  res.status(204).send();
});

export default router;
