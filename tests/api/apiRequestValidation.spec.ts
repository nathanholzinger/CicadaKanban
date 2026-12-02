import { test, expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { API } from '../helpers/api';
import { resetAndSeedDb } from '../helpers/db';
import { readApiJson, readApiState } from '../helpers/apiSurfaceState';
import { seedApiWriteScenario, withField, type ApiWrite, type ApiWriteScenario } from '../helpers/apiWriteScenario';
import { fetchItem, moveItem } from '../helpers/seed';

let scenario: ApiWriteScenario;

test.beforeEach(async ({ request }) => {
  await resetAndSeedDb();
  scenario = await seedApiWriteScenario(request);
});

async function send(request: APIRequestContext, write: ApiWrite, data: unknown): Promise<APIResponse> {
  return request.fetch(`${API}${write.path}`, {
    method: write.method,
    headers: { 'Content-Type': 'application/json' },
    data: JSON.stringify(data),
  });
}

async function expectRefusal(response: APIResponse, status: number) {
  expect(response.status(), await response.text()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
  const body = await response.json();
  expect(body.error).toEqual(expect.any(String));
  expect(body.error.length).toBeGreaterThan(0);
  return body.error as string;
}

test(
  'ATT-12.1: every body-taking operation refuses unreadable, missing and non-object bodies without writes',
  { tag: ['@area-boards-columns-unsorted', '@area-item-positioning', '@area-item-sheet', '@area-project-tree'] },
  async ({ request }) => {
    test.setTimeout(120_000);
    const before = await readApiState(request);
    const bodies = [
      { name: 'malformed JSON', data: '{', contentType: 'application/json' },
      { name: 'null', data: 'null', contentType: 'application/json' },
      { name: 'no body', data: undefined, contentType: undefined },
      { name: 'non-JSON Content-Type', data: '{}', contentType: 'text/plain' },
      ...[[], 'text', 7, true].map(data => ({
        name: JSON.stringify(data),
        data: JSON.stringify(data),
        contentType: 'application/json',
      })),
    ];
    expect(scenario.writes).toHaveLength(24);
    for (const write of scenario.writes) {
      for (const body of bodies) {
        await test.step(`${write.name}: ${body.name}`, async () => {
          const response = await request.fetch(`${API}${write.path}`, {
            method: write.method,
            ...(body.contentType ? { headers: { 'Content-Type': body.contentType } } : {}),
            ...(body.data === undefined ? {} : { data: body.data }),
          });
          expect(await expectRefusal(response, 400)).toBe('Request body must be a JSON object');
          expect(await readApiState(request)).toEqual(before);
        });
      }
    }
  },
);

test('ATT-12.2: an otherwise valid body over the size limit answers JSON 413 without writes', async ({ request }) => {
  const write = scenario.writes.find(write => write.name === 'item create')!;
  const data = { ...write.data, description: 'x'.repeat(101 * 1024) };
  expect(Buffer.byteLength(JSON.stringify(data))).toBeGreaterThan(100 * 1024);
  const before = await readApiState(request);
  await expectRefusal(await send(request, write, data), 413);
  expect(await readApiState(request)).toEqual(before);
});

test(
  'ATT-12.10: each read field refuses other JSON types without conversion, strings retain their values and nullable fields clear',
  { tag: ['@area-boards-columns-unsorted', '@area-item-positioning', '@area-item-sheet', '@area-project-tree'] },
  async ({ request }) => {
    test.setTimeout(120_000);
    const before = await readApiState(request);
    for (const write of scenario.writes) {
      for (const field of write.fields) {
        const wrong: unknown[] = field.type === 'number' ? [] : [7];
        if (!field.nullable) wrong.push(null);
        if (field.type === 'string') wrong.push({ value: field.valid }, [field.valid]);
        if (field.type === 'boolean') wrong.push('false', 'true', 0, 1);
        for (const value of wrong) {
          await test.step(`${write.name}: ${field.path} = ${JSON.stringify(value)}`, async () => {
            const response = await send(request, write, withField(write, field.path, value));
            const error = await expectRefusal(response, 400);
            const name = field.path.split('.').at(-1)!;
            expect(error).toContain(name);
            expect(error).toMatch(field.accepted ?? new RegExp(field.type));
            if (field.type === 'boolean') expect(error).toBe(`${name} must be a boolean`);
            expect(await readApiState(request)).toEqual(before);
          });
        }
      }
    }

    await test.step('a numeric-looking title stays a string on create and edit', async () => {
      const create = scenario.writes.find(write => write.name === 'item create')!;
      const createdResponse = await send(request, create, { ...create.data, title: '7' });
      expect(createdResponse.status()).toBe(201);
      const created = await createdResponse.json();
      expect(created.title).toBe('7');
      expect((await fetchItem(request, created.id)).title).toBe('7');
      expect((await fetchItem(request, scenario.item.id)).title).toBe('X');
      const edit = scenario.writes.find(write => write.name === 'item edit')!;
      const editedResponse = await send(request, edit, { title: '7' });
      expect(editedResponse.status()).toBe(200);
      expect((await editedResponse.json()).title).toBe('7');
      expect((await fetchItem(request, scenario.item.id)).title).toBe('7');
    });

    await test.step('nullable edit fields clear stored values rather than being refused or ignored', async () => {
      for (const write of scenario.writes.filter(write => write.method === 'PUT')) {
        for (const field of write.fields.filter(field => field.nullable)) {
          const populated = await send(request, write, { [field.path]: field.valid });
          expect(populated.status()).toBe(200);
          expect((await populated.json())[field.path]).toEqual(field.valid);
          const response = await send(request, write, { [field.path]: null });
          expect(response.status(), `${write.name}: ${field.path}`).toBe(200);
          const row = await response.json();
          expect(row[field.path]).toBeNull();
          const listPath = write.path.slice(0, write.path.lastIndexOf('/'));
          const stored =
            listPath === '/items'
              ? await fetchItem(request, row.id)
              : listPath === '/columns'
                ? (await readApiJson(request, `/boards/${scenario.board.id}`)).columns.find(
                    (column: { id: string }) => column.id === row.id,
                  )
                : (await readApiJson(request, listPath)).find((entry: { id: string }) => entry.id === row.id);
          expect(stored[field.path]).toBeNull();
        }
      }
      // The edit's own workphaseId was cleared above, and no other field's clear refiled it.
      expect((await fetchItem(request, scenario.item.id)).workphaseId).toBeNull();
      const edit = scenario.writes.find(write => write.name === 'item edit')!;
      expect((await send(request, edit, { workphaseId: scenario.w1.id })).status()).toBe(200);
      expect((await fetchItem(request, scenario.item.id)).workphaseId).toBe(scenario.w1.id);
      const moved = await moveItem(request, scenario.item.id, { workphaseId: null });
      expect(moved.workphaseId).toBeNull();
      expect((await fetchItem(request, scenario.item.id)).workphaseId).toBeNull();
    });
  },
);

test(
  'ATT-12.9: invalid bodies precede missing path targets, and earlier reference failures precede later field types',
  { tag: ['@area-boards-columns-unsorted', '@area-item-positioning', '@area-item-sheet', '@area-project-tree'] },
  async ({ request }) => {
    test.setTimeout(120_000);
    const before = await readApiState(request);
    const missing = 'missing-target';
    for (const write of scenario.writes.filter(write => write.target)) {
      const target = write.target!;
      const missingWrite = { ...write, path: write.path.replace(target.id, missing) };
      const field = write.fields[0];
      const invalid = withField(write, field.path, 7);
      await test.step(`${write.name}: body, target, field`, async () => {
        expect(await expectRefusal(await send(request, missingWrite, []), 400)).toBe(
          'Request body must be a JSON object',
        );
        expect(await readApiState(request)).toEqual(before);
        expect(await expectRefusal(await send(request, missingWrite, invalid), 404)).toMatch(
          new RegExp(target.resource, 'i'),
        );
        expect(await readApiState(request)).toEqual(before);
        const error = await expectRefusal(await send(request, write, invalid), 400);
        expect(error).toContain(field.path);
        expect(error).toMatch(new RegExp(field.type));
        if (write.name === 'item edit') expect(error).toBe('title must be a string');
        expect(await readApiState(request)).toEqual(before);
      });
    }
    const pairs = [
      ['item create', 'parentId', 'projectId', /parentId.*(?:exist|found)/i],
      ['item create', 'projectId', 'type', /projectId.*existing/i],
      ['item create', 'agentId', 'workphaseId', /agentId.*existing/i],
      ['item create', 'workphaseId', 'description', /workphaseId.*existing/i],
      ['item edit', 'parentId', 'description', /parentId.*(?:exist|found)/i],
      ['item edit', 'agentId', 'description', /agentId.*existing/i],
      ['project create', 'parentId', 'description', /parentId.*(?:exist|found)/i],
      ['project edit', 'parentId', 'description', /parentId.*(?:exist|found)/i],
      ['workflow create', 'projectId', 'description', /projectId.*existing/i],
      ['workflow create', 'templateId', 'description', /templateId.*existing/i],
      ['workflow create', 'sourceWorkflowId', 'description', /sourceWorkflowId.*existing/i],
      ['workphase create', 'workflowId', 'name', /workflowId.*existing/i],
      ['board create', 'workflowId', 'name', /workflowId.*existing/i],
      ['column create', 'boardId', 'displayMode', /boardId.*existing/i],
      ['column edit', 'startWorkphaseId', 'displayMode', /startWorkphaseId.*workflow/i],
    ] as const;
    for (const [name, earlier, later, expected] of pairs) {
      await test.step(`${name}: ${earlier} row before ${later} type`, async () => {
        const write = scenario.writes.find(write => write.name === name)!;
        const error = await expectRefusal(
          await send(request, write, { ...write.data, [earlier]: missing, [later]: 7 }),
          400,
        );
        expect(error).toMatch(expected);
        expect(error).not.toContain(`${later} must`);
        expect(await readApiState(request)).toEqual(before);
      });
    }
  },
);
