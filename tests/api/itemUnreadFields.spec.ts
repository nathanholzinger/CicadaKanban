import { test, expect } from '@playwright/test';
import { API } from '../helpers/api';
import { resetAndSeedDb } from '../helpers/db';
import { readApiState } from '../helpers/apiSurfaceState';
import { seedApiWriteScenario } from '../helpers/apiWriteScenario';
import { deleteItem, fetchItem, moveItem, pinItemPosition, updateItem } from '../helpers/seed';

test(
  'ATT-12.4: unread fields leave item create, edit and move results equal to omission',
  { tag: ['@area-item-positioning'] },
  async ({ request }) => {
    test.setTimeout(120_000);
    for (const [operation, unread] of [
      ['item create', ['scopeWorkphaseIds']],
      ['item edit', ['anchorId']],
      ['item move', ['projectId']],
    ] as const) {
      for (const field of unread) {
        await resetAndSeedDb();
        const scenario = await seedApiWriteScenario(request);
        const write = scenario.writes.find(write => write.name === operation)!;
        const data =
          operation === 'item edit'
            ? { title: 'Edited' }
            : operation === 'item move'
              ? { workphaseId: scenario.w2.id }
              : write.data;
        const restore = async () => {
          if (operation === 'item move') {
            await moveItem(request, scenario.item.id, { workphaseId: scenario.w1.id });
          } else if (operation === 'item edit') {
            await updateItem(request, scenario.item.id, { title: 'X' });
          }
          expect(await fetchItem(request, scenario.item.id)).toMatchObject({
            title: 'X',
            parentId: scenario.parent.id,
            workphaseId: scenario.w1.id,
            isAttached: 0,
          });
        };
        const values: unknown[] = [undefined, 7, null, { value: 'ignored' }, ['ignored']];
        let omitted: unknown;
        for (const value of values) {
          await test.step(`${operation}: ${field} = ${JSON.stringify(value)}`, async () => {
            await restore();
            const response = await request.fetch(`${API}${write.path}`, {
              method: write.method,
              data: { ...data, ...(value === undefined ? {} : { [field]: value }) },
            });
            expect(response.status(), await response.text()).toBe(operation === 'item create' ? 201 : 200);
            const returned = await response.json();
            const stored = await fetchItem(request, returned.id);
            const fields = [
              'type',
              'parentId',
              'projectId',
              'workphaseId',
              'title',
              'description',
              'position',
              'isAttached',
              'assigneeType',
              'agentId',
              'completedAt',
              'positionScope',
            ];
            const declared = Object.fromEntries(fields.map(name => [name, stored[name]]));
            expect(Object.fromEntries(fields.map(name => [name, returned[name]]))).toEqual(declared);
            if (value === undefined) omitted = declared;
            else expect(declared).toEqual(omitted);
            if (operation === 'item create') {
              await deleteItem(request, returned.id);
            }
          });
        }
      }
    }
  },
);

test('TC-2.44: an unread scope field supplies no move intent and cannot change a supported move or its position', async ({
  request,
}) => {
  await resetAndSeedDb();
  const scenario = await seedApiWriteScenario(request);
  await pinItemPosition(request, scenario.item.id, 2.37);
  expect(await fetchItem(request, scenario.item.id)).toMatchObject({
    status: 'active',
    workphaseId: scenario.w1.id,
    position: 2.37,
    isAttached: 0,
  });
  const before = await readApiState(request);
  const refused = await request.patch(`${API}/items/${scenario.item.id}/move`, { data: { scopeWorkphaseIds: [null] } });
  expect(refused.status()).toBe(400);
  expect(refused.headers()['content-type']).toContain('application/json');
  const error = (await refused.json()).error;
  for (const field of ['workphaseId', 'parentId', 'isAttached', 'status', 'anchorId']) expect(error).toContain(field);
  expect(error).toMatch(/required|intent|name/i);
  expect(await readApiState(request)).toEqual(before);

  for (const scope of [undefined, [null], [], 'ignored', 9]) {
    await moveItem(request, scenario.item.id, { workphaseId: scenario.w1.id });
    await pinItemPosition(request, scenario.item.id, 2.37);
    expect(await fetchItem(request, scenario.item.id)).toMatchObject({
      workphaseId: scenario.w1.id,
      position: 2.37,
      parentId: scenario.parent.id,
      isAttached: 0,
    });
    const response = await request.patch(`${API}/items/${scenario.item.id}/move`, {
      data: { workphaseId: scenario.w2.id, ...(scope === undefined ? {} : { scopeWorkphaseIds: scope }) },
    });
    expect(response.status()).toBe(200);
    const expected = {
      status: 'active',
      workphaseId: scenario.w2.id,
      position: 2.37,
      parentId: scenario.parent.id,
      projectId: scenario.project.id,
      isAttached: 0,
    };
    expect(await response.json()).toMatchObject(expected);
    expect(await fetchItem(request, scenario.item.id)).toMatchObject(expected);
  }
});
