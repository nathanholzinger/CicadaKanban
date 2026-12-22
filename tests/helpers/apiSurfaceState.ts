// Reads stored resource values through the public API, including item activity and owner links, and answers
// questions about what the board's answer holds, and checks a refusal's answer. It observes API responses, not
// browser attributes or the database behind the server.

import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { API } from './api';

type Row = Record<string, unknown> & { id: string };

// A refusal answers `status` with a JSON body whose `error` is a non-empty string. Prints the body when the status
// differs, and returns the error, for the spec to check what it names.
export async function expectRefusal(response: APIResponse, status: number): Promise<string> {
  expect(response.status(), await response.text()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
  const body = await response.json();
  expect(body.error).toEqual(expect.any(String));
  expect(body.error.length).toBeGreaterThan(0);
  return body.error as string;
}

export async function readApiJson(request: APIRequestContext, path: string) {
  const response = await request.get(`${API}${path}`);
  expect(response.status(), `GET ${path}`).toBe(200);
  return response.json();
}

// Every item GET /boards/:id returns, from the workphase rows of its columns and of Unsorted, Unsorted's
// invalid items and its items of a workflow with no workphase, and the Backlog, Done and attached lists. An item that appears twice is listed twice. The rows come
// back too, so a spec can say which one holds an item.
export async function readBoardItems(request: APIRequestContext, boardId: string) {
  const board = await readApiJson(request, `/boards/${boardId}`);
  for (const [name, list] of Object.entries({
    columns: board.columns,
    'unsorted.uncovered': board.unsorted?.uncovered,
    'unsorted.invalidItems': board.unsorted?.invalidItems,
    'unsorted.noWorkphaseItems': board.unsorted?.noWorkphaseItems,
    backlog: board.backlog,
    done: board.done,
    attached: board.attached,
  })) {
    expect(Array.isArray(list), `the board answer's ${name} is a list`).toBe(true);
  }
  type BoardItem = { id: string; status: string; effectiveStatus: string };
  type SubRow = { workphase: { id: string }; items: BoardItem[] };
  const columnRows: SubRow[] = board.columns.flatMap((column: { subRows: SubRow[] }) => column.subRows);
  const uncoveredRows: SubRow[] = board.unsorted.uncovered;
  const items: BoardItem[] = [
    ...[...columnRows, ...uncoveredRows].flatMap(row => row.items),
    ...board.unsorted.invalidItems,
    ...board.unsorted.noWorkphaseItems,
    ...board.backlog,
    ...board.done,
    ...board.attached,
  ];
  return { board, items, columnRows, uncoveredRows };
}

// Whether any object in `value`, however deep, is the row with this id.
export const holdsRowOf = (value: unknown, id: string): boolean =>
  Array.isArray(value)
    ? value.some(entry => holdsRowOf(entry, id))
    : value !== null && typeof value === 'object'
      ? (value as { id?: unknown }).id === id || Object.values(value).some(entry => holdsRowOf(entry, id))
      : false;

// Where the board's answer places an item, read from GET /boards/:id: a list (`backlog`, `done`, `attached`,
// `invalid`, `noWorkphase`), `column:<workphase id>` for a workphase row of a column, or `uncovered:<workphase id>` for a row of
// Unsorted's workphases no column covers. An item the board places once comes back as one entry; a second entry
// is a duplicate.
export async function placeOnBoard(request: APIRequestContext, boardId: string, itemId: string): Promise<string[]> {
  const { board, columnRows, uncoveredRows } = await readBoardItems(request, boardId);
  const has = (list: Array<{ id: string }>) => list.some(item => item.id === itemId);
  const where: string[] = [];
  if (has(board.backlog)) where.push('backlog');
  if (has(board.done)) where.push('done');
  if (has(board.attached)) where.push('attached');
  if (has(board.unsorted.invalidItems)) where.push('invalid');
  if (has(board.unsorted.noWorkphaseItems)) where.push('noWorkphase');
  for (const row of columnRows) if (has(row.items)) where.push(`column:${row.workphase.id}`);
  for (const row of uncoveredRows) if (has(row.items)) where.push(`uncovered:${row.workphase.id}`);
  return where;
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
    const { board: detail, items } = await readBoardItems(request, board.id);
    details[`board/${board.id}`] = detail;
    for (const item of items) itemIds.add(item.id);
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
