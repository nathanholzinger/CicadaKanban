import type { APIRequestContext, APIResponse } from '@playwright/test';
import { expect } from '@playwright/test';
import { API } from './api';
import { readApiJson, readBoardItems } from './apiSurfaceState';
import { seedBareWorkflow, seedItem, seedProject, seedWorkflowWithColumns } from './seed';

// The setup the item-status specs share: workflow `WF` with workphases Todo, Doing and Review in that order and a
// column over each, and project `P1` using it. Project `P0` uses no workflow. Everything is created through the API.
export async function seedStatusSetup(request: APIRequestContext, name: string) {
  const {
    project: p1,
    workflow,
    phases,
  } = await seedWorkflowWithColumns(request, `${name} P1`, ['Todo', 'Doing', 'Review']);
  const [todo, doing, review] = phases;
  const p0 = await seedProject(request, { name: `${name} P0` });
  return { p1, p0, workflow, todo, doing, review };
}

// `PE`: a project using workflow `WE`, which has no workphase.
export async function seedEmptyWorkflowProject(request: APIRequestContext, name: string) {
  const { project, workflow } = await seedBareWorkflow(request, `${name} PE`);
  return { pe: project, we: workflow };
}

// Free Active item `X` in `Doing`, the setup's usual subject.
export async function seedActiveInDoing(
  request: APIRequestContext,
  setup: Awaited<ReturnType<typeof seedStatusSetup>>,
  title = 'X',
) {
  return seedItem(request, { title, projectId: setup.p1.id, workphaseId: setup.doing.id, status: 'active' });
}

export interface RawAnswer {
  status: number;
  // The body a case reads field by field: an item, or an `{ error }`.
  body: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- a response body read field by field
}

// A refusal that isn't JSON (a 404 or 500 from the default handler) reads as `{ error: <the text> }`, so a spec
// reports the status it got and not a parse error.
async function bodyOf(res: APIResponse): Promise<RawAnswer['body']> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { error: text };
  }
}

// `createItemRaw`, `editItemRaw` and `moveItemRaw` send a write as it is, whatever it answers: the cases that
// expect a refusal need the status and the body, where the seed helpers fail on one.
export async function createItemRaw(request: APIRequestContext, data: Record<string, unknown>): Promise<RawAnswer> {
  const res = await request.post(`${API}/items`, { data });
  return { status: res.status(), body: await bodyOf(res) };
}
export async function editItemRaw(
  request: APIRequestContext,
  id: string,
  data: Record<string, unknown>,
): Promise<RawAnswer> {
  const res = await request.put(`${API}/items/${id}`, { data });
  return { status: res.status(), body: await bodyOf(res) };
}
export async function moveItemRaw(
  request: APIRequestContext,
  id: string,
  data: Record<string, unknown>,
): Promise<RawAnswer> {
  const res = await request.patch(`${API}/items/${id}/move`, { data });
  return { status: res.status(), body: await bodyOf(res) };
}

// The two writes that name the same values in the cases that hold "for an edit and for a move": each such case runs
// once for each kind.
export const KINDS = ['edit', 'move'] as const;
export type Kind = (typeof KINDS)[number];

export const writeBy = (
  kind: Kind,
  request: APIRequestContext,
  id: string,
  data: Record<string, unknown>,
): Promise<RawAnswer> => (kind === 'edit' ? editItemRaw(request, id, data) : moveItemRaw(request, id, data));

// A write of either kind that must be accepted with a 200, for a step that sets a state up.
export async function writeOk(kind: Kind, request: APIRequestContext, id: string, data: Record<string, unknown>) {
  const answer = await writeBy(kind, request, id, data);
  expect(answer.status, `${kind} ${id} ${JSON.stringify(data)}: ${JSON.stringify(answer.body)}`).toBe(200);
  return answer.body;
}

// How many items GET /api/workflows/:id/items lists: a refused create leaves it as it was.
export async function countWorkflowItems(request: APIRequestContext, workflowId: string): Promise<number> {
  return (await readApiJson(request, `/workflows/${workflowId}/items`)).length;
}

// Whether any object in `value`, however deep, is the row with this id.
export const holdsRowOf = (value: unknown, id: string): boolean =>
  Array.isArray(value)
    ? value.some(entry => holdsRowOf(entry, id))
    : value !== null && typeof value === 'object'
      ? (value as { id?: unknown }).id === id || Object.values(value).some(entry => holdsRowOf(entry, id))
      : false;

// Where the board's answer places an item, read from GET /boards/:id: a list (`backlog`, `done`, `attached`,
// `invalid`), `column:<workphase id>` for a workphase row of a column, or `uncovered:<workphase id>` for a row of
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
  for (const row of columnRows) if (has(row.items)) where.push(`column:${row.workphase.id}`);
  for (const row of uncoveredRows) if (has(row.items)) where.push(`uncovered:${row.workphase.id}`);
  return where;
}
