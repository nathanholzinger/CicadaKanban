// Reads stored resource values through the public API, including item activity and owner links.
// It observes API responses, not browser attributes or the database behind the server.

import { expect, type APIRequestContext } from '@playwright/test';
import { API } from './api';

type Row = Record<string, unknown> & { id: string };

export async function readApiJson(request: APIRequestContext, path: string) {
  const response = await request.get(`${API}${path}`);
  expect(response.status(), `GET ${path}`).toBe(200);
  return response.json();
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) {
    const entries = value.map(canonical);
    if (entries.every(row => row !== null && typeof row === 'object' && 'id' in row)) {
      entries.sort((a, b) => String((a as Row).id).localeCompare(String((b as Row).id)));
    }
    return entries;
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, canonical(entry)]));
  }
  return value;
}

export async function readApiState(request: APIRequestContext) {
  const lists: Record<string, Row[]> = {};
  for (const name of [
    'projects',
    'workflows',
    'boards',
    'agents',
    'labels',
    'item-types',
    'workflow-templates',
    'notifications',
  ]) {
    lists[name] = await readApiJson(request, `/${name}`);
  }
  const details: Record<string, unknown> = {};
  const itemIds = new Set<string>();
  for (const workflow of lists.workflows) {
    details[`workflow/${workflow.id}`] = await readApiJson(request, `/workflows/${workflow.id}`);
    const items = await readApiJson(request, `/workflows/${workflow.id}/items`);
    details[`workflow-items/${workflow.id}`] = items;
    for (const item of items) itemIds.add(item.id);
  }
  for (const board of lists.boards) {
    const detail = await readApiJson(request, `/boards/${board.id}`);
    details[`board/${board.id}`] = detail;
    for (const item of detail.unsorted.invalidItems) itemIds.add(item.id);
    for (const row of [
      ...detail.unsorted.uncovered,
      ...detail.columns.flatMap((column: { subRows: unknown[] }) => column.subRows),
    ]) {
      for (const item of row.items) itemIds.add(item.id);
    }
  }
  for (const id of itemIds) {
    const item = await readApiJson(request, `/items/${id}`);
    details[`item/${id}`] = item;
    for (const child of item.children) itemIds.add(child.id);
    details[`attachments/${id}`] = await readApiJson(request, `/attachments/item/${id}`);
    details[`labels/${id}`] = await readApiJson(request, `/labels/item/${id}`);
  }
  for (const template of lists['workflow-templates']) {
    details[`template/${template.id}`] = await readApiJson(request, `/workflow-templates/${template.id}`);
  }
  return canonical({ lists, details });
}
