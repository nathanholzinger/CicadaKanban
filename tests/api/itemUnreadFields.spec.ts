import { test, expect } from '@playwright/test';
import { API } from '../helpers/api';
import { resetAndSeedDb } from '../helpers/db';
import { seedApiWriteScenario } from '../helpers/apiWriteScenario';
import { deleteItem, fetchItem, moveItem, updateItem } from '../helpers/seed';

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
