import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { db } from '../../src/db/index.js';
import { projects } from '../../src/db/schema.js';
import testHelpers from '../../src/routes/testHelpers.js';
import { createProject, createItem, getRow, workflowWithPhases } from '../fixtures.js';

// The setup routes are mounted only when ENABLE_TEST_ROUTES is set, which Playwright's
// server sets and this suite doesn't, so they get an app of their own here.
const testApp = express().use(express.json()).use('/api/test', testHelpers);

const patch = (path: string, body: Record<string, unknown>) => request(testApp).patch(`/api/test${path}`).send(body);
const projectRow = (id: string) => db.select().from(projects).where(eq(projects.id, id)).get()!;

describe('the test routes that write one column', () => {
  it('write the value to the row they name, and answer ok', async () => {
    const project = await createProject();
    const parent = await createProject({ name: 'Parent' });
    const item = await createItem({ projectId: project.id });
    const {
      phases: [phase],
    } = await workflowWithPhases(['Elsewhere'], { name: 'Other' });

    const results = [
      await patch(`/items/${item.id}/position`, { position: 7.5 }),
      await patch(`/items/${item.id}/workphase`, { workphaseId: phase.id }),
      await patch(`/items/${item.id}/created-at`, { createdAt: 4321 }),
      await patch(`/items/${item.id}/tracking-mode`, { trackingMode: 'workflow' }),
      await patch(`/projects/${project.id}/position`, { position: 3 }),
      await patch(`/projects/${project.id}/created-at`, { createdAt: 1234 }),
      await patch(`/projects/${project.id}/parent`, { parentId: parent.id }),
    ];
    for (const res of results) {
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ok: true });
    }

    expect(getRow(item.id)).toMatchObject({
      position: 7.5,
      workphaseId: phase.id,
      createdAt: 4321,
      trackingMode: 'workflow',
    });
    expect(projectRow(project.id)).toMatchObject({ position: 3, createdAt: 1234, parentId: parent.id });
  });

  it('take null for an item workphase and a project position and parent', async () => {
    const parent = await createProject({ name: 'Parent' });
    const project = await createProject({ name: 'Child', parentId: parent.id });
    const {
      project: home,
      phases: [phase],
    } = await workflowWithPhases(['Todo'], { name: 'Home' });
    const item = await createItem({ projectId: home.id, workphaseId: phase.id });

    expect((await patch(`/items/${item.id}/workphase`, { workphaseId: null })).status).toBe(200);
    expect((await patch(`/projects/${project.id}/position`, { position: null })).status).toBe(200);
    expect((await patch(`/projects/${project.id}/parent`, { parentId: null })).status).toBe(200);
    expect(getRow(item.id).workphaseId).toBeNull();
    expect(projectRow(project.id)).toMatchObject({ position: null, parentId: null });
  });

  it('answer 404, naming what is missing, for a row that does not exist', async () => {
    const results = [
      [await patch('/items/no-such-item/position', { position: 1 }), 'Item not found'],
      [await patch('/items/no-such-item/workphase', { workphaseId: null }), 'Item not found'],
      [await patch('/items/no-such-item/created-at', { createdAt: 1 }), 'Item not found'],
      [await patch('/items/no-such-item/tracking-mode', { trackingMode: 'quick' }), 'Item not found'],
      [await patch('/projects/no-such-project/position', { position: 1 }), 'Project not found'],
      [await patch('/projects/no-such-project/created-at', { createdAt: 1 }), 'Project not found'],
      [await patch('/projects/no-such-project/parent', { parentId: null }), 'Project not found'],
    ] as const;
    for (const [res, error] of results) {
      expect(res.status, error).toBe(404);
      expect(res.body, error).toEqual({ error });
    }
  });

  it('answer 400 for a value the column does not take, or a workphase that does not exist, and write nothing', async () => {
    const project = await createProject();
    const item = await createItem({ projectId: project.id });
    const before = projectRow(project.id);
    const itemBefore = getRow(item.id);

    const results = [
      await patch(`/items/${item.id}/position`, { position: 'high' }),
      await patch(`/items/${item.id}/position`, { position: null }),
      await patch(`/items/${item.id}/workphase`, { workphaseId: 5 }),
      await patch(`/items/${item.id}/workphase`, { workphaseId: 'no-such-workphase' }),
      await patch(`/items/${item.id}/created-at`, { createdAt: null }),
      await patch(`/items/${item.id}/tracking-mode`, { trackingMode: 'manual' }),
      await patch(`/items/${item.id}/tracking-mode`, { trackingMode: null }),
      await patch(`/items/${item.id}/tracking-mode`, {}),
      await patch(`/projects/${project.id}/position`, { position: 'high' }),
      await patch(`/projects/${project.id}/created-at`, { createdAt: null }),
      await patch(`/projects/${project.id}/parent`, { parentId: 5 }),
    ];
    for (const res of results) expect(res.status).toBe(400);
    expect(projectRow(project.id)).toEqual(before);
    expect(getRow(item.id)).toEqual(itemBefore);
  });

  it('save an item with no project as Workflow, which no write leaves, and back as Quick', async () => {
    const item = await createItem({ projectId: null });
    expect(getRow(item.id)).toMatchObject({ projectId: null, trackingMode: 'quick' });

    expect((await patch(`/items/${item.id}/tracking-mode`, { trackingMode: 'workflow' })).body).toEqual({ ok: true });
    expect(getRow(item.id).trackingMode).toBe('workflow');
    expect((await patch(`/items/${item.id}/tracking-mode`, { trackingMode: 'quick' })).body).toEqual({ ok: true });
    expect(getRow(item.id).trackingMode).toBe('quick');
  });

  it('name the Tracking choices a tracking-mode write takes, or the type it needs', async () => {
    const item = await createItem({ projectId: null });

    expect((await patch(`/items/${item.id}/tracking-mode`, { trackingMode: 'manual' })).body).toEqual({
      error: 'trackingMode must be one of quick or workflow',
    });
    expect((await patch(`/items/${item.id}/tracking-mode`, { trackingMode: 7 })).body).toEqual({
      error: 'trackingMode must be a string',
    });
  });
});
