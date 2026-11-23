import { test, expect, type APIRequestContext } from '@playwright/test';
import { API } from '../helpers/api';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson, readApiState } from '../helpers/apiSurfaceState';
import { seedApiWriteScenario, type ApiWriteScenario } from '../helpers/apiWriteScenario';
import { fetchItem, fetchProject } from '../helpers/seed';

let scenario: ApiWriteScenario;

test.beforeEach(async ({ request }) => {
  await resetAndSeedDb();
  scenario = await seedApiWriteScenario(request);
});

async function missingPath(request: APIRequestContext, resource: string, id: string) {
  const response = await request.get(`${API}/${resource}/${id}`);
  expect(response.status()).toBe(404);
}

test(
  'ATT-12.5: missing attachment and label targets or item owners answer JSON 404 without writes',
  { tag: ['@area-item-sheet'] },
  async ({ request }) => {
    const missing = 'missing-row';
    await missingPath(request, 'items', missing);
    const before = await readApiState(request);
    const attempts = [
      {
        method: 'POST',
        path: `/attachments/item/${missing}`,
        data: { type: 'link', label: 'Reference' },
        resource: 'item',
      },
      { method: 'GET', path: `/attachments/item/${missing}`, resource: 'item' },
      { method: 'GET', path: `/labels/item/${missing}`, resource: 'item' },
      { method: 'DELETE', path: `/attachments/${missing}`, resource: 'attachment' },
      { method: 'DELETE', path: `/labels/${missing}`, resource: 'label' },
      { method: 'DELETE', path: `/labels/item/${missing}/${scenario.label.id}`, resource: 'item' },
      { method: 'DELETE', path: `/labels/item/${scenario.item.id}/${missing}`, resource: 'label' },
    ];
    for (const attempt of attempts) {
      await test.step(`${attempt.method} ${attempt.path}`, async () => {
        const response = await request.fetch(`${API}${attempt.path}`, {
          method: attempt.method,
          ...('data' in attempt ? { data: attempt.data } : {}),
        });
        expect(response.status(), await response.text()).toBe(404);
        expect(response.headers()['content-type']).toContain('application/json');
        expect((await response.json()).error).toMatch(new RegExp(attempt.resource, 'i'));
        expect(await readApiState(request)).toEqual(before);
      });
    }
  },
);

test(
  'ATT-12.6: an existing empty item owner has 200 empty attachment and label lists',
  { tag: ['@area-item-sheet'] },
  async ({ request }) => {
    expect((await fetchItem(request, scenario.item.id)).id).toBe(scenario.item.id);
    expect(await readApiJson(request, `/attachments/item/${scenario.item.id}`)).toEqual([]);
    expect(await readApiJson(request, `/labels/item/${scenario.item.id}`)).toEqual([]);
  },
);

test(
  'ATT-12.7: an unknown or empty label body reference is a JSON 400 without assignment',
  { tag: ['@smoke', '@area-item-sheet'] },
  async ({ request }) => {
    const labels = await readApiJson(request, '/labels');
    for (const labelId of ['missing-label', ''])
      expect(labels.some((row: { id: string }) => row.id === labelId)).toBe(false);
    const before = await readApiState(request);
    for (const labelId of ['missing-label', '']) {
      const response = await request.post(`${API}/labels/item/${scenario.item.id}`, { data: { labelId } });
      expect(response.status()).toBe(400);
      expect(response.headers()['content-type']).toContain('application/json');
      expect((await response.json()).error).toContain('labelId');
      expect(await readApiJson(request, `/labels/item/${scenario.item.id}`)).toEqual([]);
      expect(await readApiState(request)).toEqual(before);
    }
  },
);

test(
  'ATT-12.8: removing an absent link between existing rows is an empty 204 and changes nothing',
  { tag: ['@area-item-sheet'] },
  async ({ request }) => {
    expect((await fetchItem(request, scenario.item.id)).id).toBe(scenario.item.id);
    expect(await readApiJson(request, '/labels')).toContainEqual(expect.objectContaining({ id: scenario.label.id }));
    expect(await readApiJson(request, `/labels/item/${scenario.item.id}`)).toEqual([]);
    const before = await readApiState(request);
    const response = await request.delete(`${API}/labels/item/${scenario.item.id}/${scenario.label.id}`);
    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');
    expect((await fetchItem(request, scenario.item.id)).id).toBe(scenario.item.id);
    expect(await readApiJson(request, '/labels')).toContainEqual(expect.objectContaining({ id: scenario.label.id }));
    expect(await readApiJson(request, `/labels/item/${scenario.item.id}`)).toEqual([]);
    expect(await readApiState(request)).toEqual(before);
  },
);

test('BCU-6.1: missing body owners refuse board and column creates with JSON 400 and no rows created', async ({
  request,
}) => {
  await missingPath(request, 'workflows', 'missing-workflow');
  await missingPath(request, 'boards', 'missing-board');
  const before = await readApiState(request);
  for (const [name, field, value] of [
    ['board create', 'workflowId', 'missing-workflow'],
    ['column create', 'boardId', 'missing-board'],
  ] as const) {
    const write = scenario.writes.find(write => write.name === name)!;
    const response = await request.post(`${API}${write.path}`, { data: { ...write.data, [field]: value } });
    expect(response.status()).toBe(400);
    expect(response.headers()['content-type']).toContain('application/json');
    expect((await response.json()).error).toContain(field);
    expect(await readApiState(request)).toEqual(before);
  }
});

test('BCU-6.2: a missing reorder id refuses the whole workphase or column write without changing positions', async ({
  request,
}) => {
  const before = await readApiState(request);
  const workflow = await readApiJson(request, `/workflows/${scenario.workflow.id}`);
  const board = await readApiJson(request, `/boards/${scenario.board.id}`);
  expect(workflow.workphases.map((row: { position: number }) => row.position)).toEqual([1, 2, 3]);
  expect(board.columns.map((row: { position: number }) => row.position)).toEqual([1, 2]);
  for (const [entity, rows] of [
    ['workphase', workflow.workphases],
    ['column', board.columns],
  ] as const) {
    const orders = [
      { id: rows[0].id, position: 2 },
      { id: rows[1].id, position: 1 },
      { id: 'missing-row', position: 3 },
    ];
    expect(rows.some((row: { id: string }) => row.id === 'missing-row')).toBe(false);
    const response = await request.patch(`${API}/${entity}s/reorder`, { data: { [`${entity}Orders`]: orders } });
    expect(response.status()).toBe(400);
    expect(response.headers()['content-type']).toContain('application/json');
    const body = await response.json();
    expect(body.error).toMatch(new RegExp(entity, 'i'));
    expect(body.error).toMatch(/not found|exist|reference/i);
    expect(await readApiState(request)).toEqual(before);
  }
});

test('TREE-6.8: a valid previous neighbor cannot hide an unknown or empty next neighbor', async ({ request }) => {
  const x = await fetchProject(request, scenario.otherProject.id);
  const a = await fetchProject(request, scenario.project.id);
  expect(x.parentId).toBeNull();
  expect(a.parentId).toBeNull();
  const projects = await readApiJson(request, '/projects');
  for (const id of ['missing-next', '']) expect(projects.some((row: { id: string }) => row.id === id)).toBe(false);
  const before = await readApiState(request);
  for (const nextId of ['missing-next', '']) {
    const response = await request.patch(`${API}/projects/${x.id}/move`, { data: { prevId: a.id, nextId } });
    expect(response.status()).toBe(400);
    expect(response.headers()['content-type']).toContain('application/json');
    expect((await response.json()).error).toContain('nextId');
    expect(await fetchProject(request, x.id)).toMatchObject({ parentId: x.parentId, position: x.position });
    expect(await readApiState(request)).toEqual(before);
  }
});
