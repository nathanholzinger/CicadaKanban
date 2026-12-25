import type { APIRequestContext, APIResponse } from '@playwright/test';
import { expect } from '@playwright/test';
import { API } from './api';
import { readApiJson } from './apiSurfaceState';
import {
  addWorkphases,
  deleteItem,
  deleteWorkphase,
  fetchDefaultBoard,
  fetchItem,
  moveItem,
  seedBareWorkflow,
  seedDoneItem,
  seedItem,
  seedProject,
  seedWorkflowWithColumns,
} from './seed';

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

// `PE`: a project using workflow `WE`, which has no workphase. It checks its own Given: `WE`'s workphases, read
// through the API, are none.
export async function seedEmptyWorkflowProject(request: APIRequestContext, name: string) {
  const { project, workflow } = await seedBareWorkflow(request, `${name} PE`);
  expect((await readApiJson(request, `/workflows/${workflow.id}`)).workphases, `workflow ${workflow.id}`).toEqual([]);
  return { pe: project, we: workflow };
}

// A Given's place, read through the API: a project with no workflow of its own. A top-level one (`P0`) uses none; a
// child uses none only when each ancestor owns none too, which the caller checks the same way.
export async function expectNoWorkflow(request: APIRequestContext, projectId: string) {
  expect(await readApiJson(request, `/workflows?projectId=${projectId}`), `project ${projectId}`).toEqual([]);
}

// A Free item saved as Workflow in a project whose workflow, `workflowId`, has no workphase. A create there that
// names no tracking saves Quick, and one that names Workflow is refused (wiki item-status §2.2, §3.4). So the item
// is created while the workflow holds a workphase, which is then deleted. An Active one is left with none, as the
// workflow losing its last workphase leaves it (wiki item-status §2.3). Returns the item as read after.
export async function seedWorkflowItemWithNoWorkphase(
  request: APIRequestContext,
  workflowId: string,
  data: Record<string, unknown>,
) {
  const [interim] = await addWorkphases(request, workflowId, ['Interim']);
  const { id } = await seedItem(request, { trackingMode: 'workflow', ...data });
  await deleteWorkphase(request, interim.id);
  const item = await fetchItem(request, id);
  expect(item.workphaseId, 'the item holds no workphase').toBeNull();
  return item;
}

// A top-level item saved as Workflow in `projectId`, a project that uses no workflow. A create there that names no
// tracking saves Quick, and one that names Workflow is refused (wiki item-status §2.2, §3.4). So the item is created
// in a project of its own whose workflow has a workphase, then reparented Free under an item of `projectId` made for
// the move, then made top-level, and that item is deleted. It arrives with no workphase (wiki item-attachment §9),
// and keeps its status. The origin project and its workflow stay. Returns the item as read after.
export async function seedWorkflowItemIn(
  request: APIRequestContext,
  projectId: string,
  data: { title: string } & Record<string, unknown>,
) {
  const { project: origin } = await seedWorkflowWithColumns(request, `${data.title} origin`, ['Todo']);
  const { id } = await seedItem(request, { ...data, projectId: origin.id, trackingMode: 'workflow' });
  const host = await seedItem(request, { projectId, title: `${data.title} host` });
  await moveItem(request, id, { parentId: host.id, isAttached: false });
  await moveItem(request, id, { parentId: null });
  await deleteItem(request, host.id);
  return fetchItem(request, id);
}

// BCU-5.15's board: workflow `WE`, with no workphase, project `PE` using it, and in `PE` Free Active items `X`,
// saved as Workflow, and `Q`, saved as Quick, each with no workphase; Free Backlog item `B`; Free Done item `D`; and
// `S`, attached to `X`. Returns the id of `WE`'s default board, `boardId`, for the caller to read once it needs to.
export async function seedNoWorkphaseBoard(request: APIRequestContext, name: string) {
  const { pe, we } = await seedEmptyWorkflowProject(request, name);
  const { id: boardId } = await fetchDefaultBoard(request, we.id);
  const x = await seedWorkflowItemWithNoWorkphase(request, we.id, { title: 'X', projectId: pe.id, status: 'active' });
  const q = await seedItem(request, { title: 'Q', projectId: pe.id, status: 'active', trackingMode: 'quick' });
  const b = await seedItem(request, { title: 'B', projectId: pe.id });
  const d = await seedDoneItem(request, { title: 'D', projectId: pe.id });
  const s = await seedItem(request, { title: 'S', parentId: x.id });
  expect(await fetchItem(request, x.id)).toMatchObject({
    status: 'active',
    workphaseId: null,
    parentId: null,
    trackingMode: 'workflow',
  });
  expect(await fetchItem(request, q.id)).toMatchObject({
    status: 'active',
    workphaseId: null,
    parentId: null,
    trackingMode: 'quick',
  });
  expect(await fetchItem(request, b.id)).toMatchObject({ status: 'backlog', parentId: null });
  expect(await fetchItem(request, d.id)).toMatchObject({ status: 'done', parentId: null });
  expect(await fetchItem(request, s.id)).toMatchObject({ parentId: x.id, isAttached: 1 });
  return { pe, boardId, x, q, b, d, s };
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

// A write of either kind that must be accepted with a 200. Returns the answer's body.
export async function writeOk(kind: Kind, request: APIRequestContext, id: string, data: Record<string, unknown>) {
  const answer = await writeBy(kind, request, id, data);
  expect(answer.status, `${kind} ${id} ${JSON.stringify(data)}: ${JSON.stringify(answer.body)}`).toBe(200);
  return answer.body;
}

// How many items GET /api/workflows/:id/items lists: a refused create leaves it as it was.
export async function countWorkflowItems(request: APIRequestContext, workflowId: string): Promise<number> {
  return (await readApiJson(request, `/workflows/${workflowId}/items`)).length;
}
