import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { TrackingMode } from '../../client/src/types';
import { API } from './api';

// The writes and reads the specs set their state up through. Each request's status is asserted (`checkedOk`,
// `checkedJson`), so a refused one fails at its own line. The groups, which the file interleaves:
// - projects: a create, one or a tree of them, a read, an edit, a move and a delete, and the depth cap;
// - workflows and boards: a workflow, bare or from a template, its workphases and columns, a further board, and a
//   board's read (`fetchBoard`, `fetchDefaultBoard`), with `columnForWorkphase` and `pickWorkphases` to look in one;
// - items: a create (plain, Done, with an Unknown workphase, or at pinned positions), a move, an edit, a delete and
//   a read, the activity since a read, and a wait for the clock to pass a completion stamp and a check of one; and
//   beside them item types, agents, labels and attachments;
// - the test-only pins, through the routes under `/api/test`, for a state no request leaves: a project's position,
//   creation time and parent, and an item's position, workphase, Tracking choice and creation
//   time.

type WorkflowTemplateName = 'flow' | 'quick';

interface SeededProject {
  id: string;
  name: string;
}
interface SeededWorkflow {
  id: string;
  workphases: Array<{ id: string; name: string }>;
}

// A response whose status is asserted. A failed write that carried on would show up steps later
// as a board not in the state the spec set up.
function checkedOk(res: APIResponse, what: string): void {
  expect(res.ok(), `${what} → ${res.status()}`).toBe(true);
}

// The body of a response whose status is asserted. A failed create or read that
// handed back its `{ error }` body would show up steps later as a card that never
// appeared or a chain link missing its parent.
async function checkedJson(res: APIResponse, what: string) {
  checkedOk(res, what);
  return res.json();
}

// A project, with the status asserted.
export async function seedProject(request: APIRequestContext, data: Record<string, unknown>): Promise<SeededProject> {
  return checkedJson(await request.post(`${API}/projects`, { data }), `POST /projects ${JSON.stringify(data)}`);
}

// A workflow on an existing project: bare, or built from a named template.
export async function seedWorkflow(
  request: APIRequestContext,
  projectId: string,
  name: string,
  templateName?: WorkflowTemplateName,
): Promise<SeededWorkflow> {
  const data: Record<string, unknown> = { name, projectId };
  if (templateName) {
    const templates = await checkedJson(await request.get(`${API}/workflow-templates`), 'GET /workflow-templates');
    const template = templates.find((t: { name: string }) => t.name === templateName);
    expect(template, `no "${templateName}" workflow template`).toBeDefined();
    data.templateId = template.id;
  }
  return checkedJson(await request.post(`${API}/workflows`, { data }), `POST /workflows ${JSON.stringify(data)}`);
}

// A project with a workflow from a named template. Callers that need
// specific named phases out of the response use pickWorkphases below.
export async function seedTemplatedWorkflow(
  request: APIRequestContext,
  name: string,
  templateName: WorkflowTemplateName = 'flow',
): Promise<{ project: SeededProject; workflow: SeededWorkflow }> {
  const project = await seedProject(request, { name });
  return { project, workflow: await seedWorkflow(request, project.id, name, templateName) };
}

// An ordinary workphase added to a templated workflow the way a user adds a phase: a workphase, then a column
// over it on the default board. A template's phases are the ones it names, so a spec that needs a further column
// builds it with this. Returns the workflow with the phase. A Done list isn't built this way: it's the board's own,
// listing the items whose status is Done (wiki boards-columns-unsorted §3b).
export async function addPhaseColumn(
  request: APIRequestContext,
  workflow: SeededWorkflow,
  name: string,
): Promise<SeededWorkflow> {
  const data = { workflowId: workflow.id, name };
  const phase = await checkedJson(
    await request.post(`${API}/workphases`, { data }),
    `POST /workphases ${JSON.stringify(data)}`,
  );
  await seedColumn(request, workflow.id, phase.id);
  return { ...workflow, workphases: [...workflow.workphases, phase] };
}

// A workflow with no phases yet — pair with addWorkphases below to build one
// up incrementally.
export async function seedBareWorkflow(
  request: APIRequestContext,
  name: string,
): Promise<{ project: SeededProject; workflow: SeededWorkflow }> {
  const project = await seedProject(request, { name });
  return { project, workflow: await seedWorkflow(request, project.id, name) };
}

// A project with a bare workflow, the named workphases in order, and a column over each on its default board.
export async function seedWorkflowWithColumns(
  request: APIRequestContext,
  name: string,
  phaseNames: string[],
): Promise<{ project: SeededProject; workflow: SeededWorkflow; phases: Array<{ id: string; name: string }> }> {
  const { project, workflow } = await seedBareWorkflow(request, name);
  const phases = await addWorkphases(request, workflow.id, phaseNames);
  for (const phase of phases) await seedColumn(request, workflow.id, phase.id);
  return { project, workflow, phases };
}

export async function addWorkphases(
  request: APIRequestContext,
  workflowId: string,
  names: string[],
): Promise<Array<{ id: string; name: string }>> {
  const phases: Array<{ id: string; name: string }> = [];
  for (const name of names) {
    const data = { workflowId, name };
    phases.push(await checkedJson(await request.post(`${API}/workphases`, { data }), `POST /workphases ${name}`));
  }
  return phases;
}

export async function deleteWorkphase(request: APIRequestContext, id: string): Promise<void> {
  checkedOk(await request.delete(`${API}/workphases/${id}`), `DELETE /workphases/${id}`);
}

// The id of the workflow's default board, the one it is created with.
async function defaultBoardId(request: APIRequestContext, workflowId: string): Promise<string> {
  const boards = await checkedJson(
    await request.get(`${API}/boards?workflowId=${workflowId}`),
    `GET /boards?workflowId=${workflowId}`,
  );
  expect(boards.length, `workflow ${workflowId} has no board`).toBeGreaterThan(0);
  return boards[0].id;
}

// A further board on the workflow, bootstrapped one column to a workphase like the default one.
export async function seedBoard(
  request: APIRequestContext,
  workflowId: string,
  name: string,
): Promise<{ id: string; name: string }> {
  const data = { workflowId, name };
  return checkedJson(await request.post(`${API}/boards`, { data }), `POST /boards ${JSON.stringify(data)}`);
}

// A column on the workflow's default board covering `startWorkphaseId` through
// `endWorkphaseId`, one workphase when the end is left out. A workflow made bare,
// with its phases added after, starts with no columns, so a spec builds them.
export async function seedColumn(
  request: APIRequestContext,
  workflowId: string,
  startWorkphaseId: string,
  endWorkphaseId: string = startWorkphaseId,
): Promise<{ id: string }> {
  const data = { boardId: await defaultBoardId(request, workflowId), startWorkphaseId, endWorkphaseId };
  return checkedJson(await request.post(`${API}/columns`, { data }), `POST /columns ${JSON.stringify(data)}`);
}

// DELETE /columns/:id with the status asserted.
export async function deleteColumn(request: APIRequestContext, id: string): Promise<void> {
  checkedOk(await request.delete(`${API}/columns/${id}`), `DELETE /columns/${id}`);
}

// PUT /columns/:id with the status asserted: a column's range and display mode, as the route takes them.
export async function updateColumn(request: APIRequestContext, id: string, data: Record<string, unknown>) {
  checkedOk(await request.put(`${API}/columns/${id}`, { data }), `PUT /columns/${id} ${JSON.stringify(data)}`);
}

// PATCH /columns/reorder with the status asserted: each column to the position given.
export async function reorderColumns(
  request: APIRequestContext,
  columnOrders: ReadonlyArray<{ id: string; position: number }>,
): Promise<void> {
  checkedOk(
    await request.patch(`${API}/columns/reorder`, { data: { columnOrders } }),
    `PATCH /columns/reorder ${JSON.stringify(columnOrders)}`,
  );
}

// PUT /workphases/:id with the status asserted, setting it to raise a notification for an item filed in it.
export async function setWorkphaseNotifies(request: APIRequestContext, id: string): Promise<void> {
  checkedOk(
    await request.put(`${API}/workphases/${id}`, { data: { triggersNotification: true } }),
    `PUT /workphases/${id} to notify`,
  );
}

// PATCH /workphases/reorder with the status asserted: each workphase to the position given.
export async function reorderWorkphases(
  request: APIRequestContext,
  workphaseOrders: ReadonlyArray<{ id: string; position: number }>,
): Promise<void> {
  checkedOk(
    await request.patch(`${API}/workphases/reorder`, { data: { workphaseOrders } }),
    `PATCH /workphases/reorder ${JSON.stringify(workphaseOrders)}`,
  );
}

export interface SeededItem {
  id: string;
  title: string;
  parentId: string | null;
  projectId: string | null;
  workphaseId: string | null;
  position: number | null;
  isAttached: number;
  createdAt: number;
}

// POST /items with the status asserted. The bare
// `(await request.post(…/items)).json()` shape hands the next step an
// `{ error }` body when the create fails — a chain link silently missing
// its parent, a fixture item that never existed.
export async function seedItem(request: APIRequestContext, data: Record<string, unknown>): Promise<SeededItem> {
  return checkedJson(await request.post(`${API}/items`, { data }), `POST /items ${JSON.stringify(data)}`);
}

// Waits until the clock has passed `stamp`, so the next completion is stamped later: the Done list orders by
// completion time, and a tie falls back to creation order.
export async function awaitClockPast(stamp: number) {
  await expect.poll(() => Date.now()).toBeGreaterThan(stamp);
}

// An item that is Done, Free or attached: created, then given the status by a move, as a user completes one.
// Returns the answer to the move, which carries its `completedAt`.
export async function seedDoneItem(
  request: APIRequestContext,
  data: Record<string, unknown>,
): Promise<SeededItem & { completedAt: number }> {
  const created = await seedItem(request, data);
  return checkedJson(
    await request.patch(`${API}/items/${created.id}/move`, { data: { status: 'done' } }),
    `PATCH /items/${created.id}/move to Done`,
  );
}

// A Free item the board can't place: Active, with no workphase, in a project whose workflow has a workphase. A create
// with no workphase is a Backlog item, and one that names `active` alone starts at the workflow's first workphase,
// so this item is made by a write that names `active` and a null workphase (wiki item-status §4.3), here a move. It shows in Unsorted, under "Unknown
// workphase" (wiki boards-columns-unsorted §10).
export async function seedUnknownWorkphaseItem(
  request: APIRequestContext,
  data: Record<string, unknown>,
): Promise<SeededItem> {
  const created = await seedItem(request, data);
  return checkedJson(
    await request.patch(`${API}/items/${created.id}/move`, { data: { status: 'active', workphaseId: null } }),
    `PATCH /items/${created.id}/move to Active with no workphase`,
  );
}

// PATCH /items/:id/move with the status asserted, for a setup move that must have
// landed before the spec goes on. A spec of a refused move sends its own.
export async function moveItem(request: APIRequestContext, id: string, move: Record<string, unknown>) {
  return checkedJson(
    await request.patch(`${API}/items/${id}/move`, { data: move }),
    `PATCH /items/${id}/move ${JSON.stringify(move)}`,
  );
}

export async function updateItem(request: APIRequestContext, id: string, data: Record<string, unknown>) {
  return checkedJson(await request.put(`${API}/items/${id}`, { data }), `PUT /items/${id}`);
}

// Projects from `[name, parent name | null]` pairs, in sibling order, a parent
// before its children, with every status asserted. Returns each project's id
// by name.
export async function seedProjects(
  request: APIRequestContext,
  tree: ReadonlyArray<readonly [name: string, parent: string | null]>,
): Promise<Record<string, string>> {
  const ids: Record<string, string> = {};
  for (const [name, parent] of tree) {
    if (parent !== null && !(parent in ids)) {
      throw new Error(`seedProjects: "${name}" names the parent "${parent}", which isn't seeded before it`);
    }
    ids[name] = (await seedProject(request, { name, parentId: parent === null ? undefined : ids[parent] })).id;
  }
  return ids;
}

export interface ProjectRow {
  id: string;
  name: string;
  parentId: string | null;
  position: number | null;
  updatedAt: number;
}

export async function fetchProject(request: APIRequestContext, id: string): Promise<ProjectRow> {
  return checkedJson(await request.get(`${API}/projects/${id}`), `GET /projects/${id}`);
}

// Reads the current complete project list, independently of the open page's cached tree.
export async function fetchProjects(request: APIRequestContext): Promise<ProjectRow[]> {
  return checkedJson(await request.get(`${API}/projects`), 'GET /projects');
}

// Checked setup writes; callers send parent/neighbor intent, never a computed position.
export async function updateProject(
  request: APIRequestContext,
  id: string,
  data: Record<string, unknown>,
): Promise<ProjectRow> {
  return checkedJson(await request.put(`${API}/projects/${id}`, { data }), `PUT /projects/${id}`);
}

export async function moveProject(
  request: APIRequestContext,
  id: string,
  data: Record<string, unknown>,
): Promise<ProjectRow> {
  return checkedJson(await request.patch(`${API}/projects/${id}/move`, { data }), `PATCH /projects/${id}/move`);
}

export async function deleteProject(request: APIRequestContext, id: string): Promise<void> {
  checkedOk(await request.delete(`${API}/projects/${id}`), `DELETE /projects/${id}`);
}

// Pins one project to an exact position, or to none (`null`), through the
// test-only route `PATCH /api/test/projects/:id/position`: no project request
// names a final position (wiki positioning §2), and none leaves it empty.
export async function pinProjectPosition(
  request: APIRequestContext,
  id: string,
  position: number | null,
): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/projects/${id}/position`, { data: { position } }),
    `pin project ${id} at ${position}`,
  );
}

// Pins one project's creation time through the test-only route
// `PATCH /api/test/projects/:id/created-at`, so a tie's order is certain.
export async function pinProjectCreatedAt(request: APIRequestContext, id: string, createdAt: number): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/projects/${id}/created-at`, { data: { createdAt } }),
    `pin project ${id} created at ${createdAt}`,
  );
}

// Gives one project a parent by writing the row, through the test-only route
// `PATCH /api/test/projects/:id/parent`: no project write builds a tree deeper
// than the project cap.
export async function pinProjectParent(request: APIRequestContext, id: string, parentId: string | null): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/projects/${id}/parent`, { data: { parentId } }),
    `pin project ${id} under ${parentId}`,
  );
}

// The project depth cap the API enforces, which the sidebar offers tab states
// against.
export async function fetchProjectDepthCap(request: APIRequestContext): Promise<number> {
  const body = await checkedJson(await request.get(`${API}/projects/depth-cap`), 'GET /projects/depth-cap');
  return body.projectDepthCap;
}

export interface PositionedItemPlan<K extends string> {
  key: K;
  projectId: string;
  /** Left out, the item is a Backlog item: a create with no workphase holds none. Named, the create makes it Active in it. */
  workphaseId?: string;
  position: number;
  /** Defaults to `Item ${key}`. */
  title?: string;
}

// Pins one item to an exact position through the test-only route,
// `PATCH /api/test/items/:id/position`: the item API takes no final position
// (wiki positioning §2).
export async function pinItemPosition(request: APIRequestContext, id: string, position: number): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/items/${id}/position`, { data: { position } }),
    `pin ${id} at ${position}`,
  );
}

// Writes one item's workphase, an id or `null`, through the test-only route
// `PATCH /api/test/items/:id/workphase`, for a state no write leaves: a Quick item
// that holds a workphase, or one in a workphase of another workflow.
export async function pinItemWorkphase(
  request: APIRequestContext,
  id: string,
  workphaseId: string | null,
): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/items/${id}/workphase`, { data: { workphaseId } }),
    `pin ${id} in workphase ${workphaseId}`,
  );
}

// Writes one item's saved Tracking choice through the test-only route
// `PATCH /api/test/items/:id/tracking-mode`, for a state no create leaves: an item with
// no project saved as Workflow, since a create with no project saves Quick, and one
// that names Workflow is refused (wiki item-status §2.2, §3.4). It writes the row
// alone, so the item's activity gains no entry.
export async function pinItemTracking(
  request: APIRequestContext,
  id: string,
  trackingMode: TrackingMode,
): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/items/${id}/tracking-mode`, { data: { trackingMode } }),
    `pin ${id} tracking ${trackingMode}`,
  );
}

// Pins one item's creation time through the test-only route
// `PATCH /api/test/items/:id/created-at`: ids are random, so only a pin can tell
// an order by creation time from one by id, or make two items tie.
export async function pinItemCreatedAt(request: APIRequestContext, id: string, createdAt: number): Promise<void> {
  checkedOk(
    await request.patch(`${API}/test/items/${id}/created-at`, { data: { createdAt } }),
    `pin ${id} created at ${createdAt}`,
  );
}

// Creates items and pins each to an explicit position ("plan → create → pin"),
// for the repositioning scenarios and the band spec. Append alone places each
// new item after the workflow's last, so it can't reproduce a layout with
// fractional positions or one out of creation order, which is why the pin
// exists. Every item is created before any is pinned: a create reindexes its
// scope when the positions in it are large, and that would renumber an item
// pinned just before.
// Returns the created rows keyed by plan key, with `position` as pinned.
export async function seedPositionedItems<K extends string>(
  request: APIRequestContext,
  plan: ReadonlyArray<PositionedItemPlan<K>>,
): Promise<Record<K, SeededItem & { position: number }>> {
  const created: SeededItem[] = [];
  for (const { key, projectId, workphaseId, title } of plan) {
    const data = { title: title ?? `Item ${key}`, projectId, ...(workphaseId ? { workphaseId } : {}) };
    created.push(await seedItem(request, data));
  }
  const items = {} as Record<K, SeededItem & { position: number }>;
  for (const [i, { key, position }] of plan.entries()) {
    await pinItemPosition(request, created[i].id, position);
    items[key] = { ...created[i], position };
  }
  return items;
}

// DELETE /items/:id with the status asserted: the item and its whole subtree go, behind the
// open page's back.
export async function deleteItem(request: APIRequestContext, id: string): Promise<void> {
  checkedOk(await request.delete(`${API}/items/${id}`), `DELETE /items/${id}`);
}

// GETs one item by id, with the status asserted.
export async function fetchItem(request: APIRequestContext, id: string) {
  return checkedJson(await request.get(`${API}/items/${id}`), `GET /items/${id}`);
}

// Item `id`'s own status, `backlog`, `active` or `done`, from its read.
export async function fetchStatus(request: APIRequestContext, id: string): Promise<string> {
  return (await fetchItem(request, id)).status;
}

// An entry in an item's activity, as the item read returns it.
export interface ActivityEntry {
  id: string;
  type: string;
  content: string;
}

// The entries item `id`'s activity gained since `known`, in the order the API lists them.
export async function entriesSince(
  request: APIRequestContext,
  id: string,
  known: readonly ActivityEntry[],
): Promise<ActivityEntry[]> {
  const seen = new Set(known.map(entry => entry.id));
  return ((await fetchItem(request, id)).activity as ActivityEntry[]).filter(entry => !seen.has(entry.id));
}

// The server stamps `completedAt` by its own clock, and the two processes' readings can differ by a millisecond, so
// each side of a write's window is widened by STAMP_SKEW_MS. That margin is wider than the skew: it tells the time of
// the write from a stored or a much older stamp, but not from one taken a few tens of milliseconds earlier.
const STAMP_SKEW_MS = 50;

// `completedAt` is a stamp from within the write that `window` brackets: `before` and `after` are this clock's
// readings, in ms, either side of the write.
export function expectStamp(completedAt: unknown, window: { before: number; after: number }) {
  expect(completedAt).toEqual(expect.any(Number));
  expect(completedAt as number).toBeGreaterThanOrEqual(window.before - STAMP_SKEW_MS);
  expect(completedAt as number).toBeLessThanOrEqual(window.after + STAMP_SKEW_MS);
}

export async function fetchItemTypes(request: APIRequestContext): Promise<Array<{ id: string; name: string }>> {
  return checkedJson(await request.get(`${API}/item-types`), 'GET /item-types');
}

export async function seedItemType(
  request: APIRequestContext,
  data: { name: string; color?: string | null },
): Promise<{ id: string; name: string }> {
  return checkedJson(await request.post(`${API}/item-types`, { data }), 'POST /item-types');
}

export async function seedAgent(request: APIRequestContext, data: Record<string, unknown>): Promise<{ id: string }> {
  return checkedJson(await request.post(`${API}/agents`, { data }), 'POST /agents');
}

export async function seedLabel(request: APIRequestContext, data: Record<string, unknown>): Promise<{ id: string }> {
  return checkedJson(await request.post(`${API}/labels`, { data }), 'POST /labels');
}

export async function assignLabel(request: APIRequestContext, itemId: string, labelId: string): Promise<void> {
  checkedOk(await request.post(`${API}/labels/item/${itemId}`, { data: { labelId } }), 'assign label');
}

export async function seedAttachment(
  request: APIRequestContext,
  itemId: string,
  data: Record<string, unknown>,
): Promise<{ id: string }> {
  return checkedJson(await request.post(`${API}/attachments/item/${itemId}`, { data }), 'create attachment');
}

// The fields of a column that callers of `fetchDefaultBoard` read.
export interface SeededColumn {
  id: string;
  entryWorkphaseId: string;
}
// The fields of a board that callers of `fetchDefaultBoard` read.
export interface SeededBoard {
  id: string;
  columns: SeededColumn[];
  itemDepthCap: number;
  showAttachedChildren: number;
  unsorted: {
    invalidItems: Array<{ id: string }>;
    uncovered: Array<{ id: string }>;
    needsAttention: boolean;
  };
}

export async function fetchBoard(request: APIRequestContext, id: string): Promise<SeededBoard> {
  return checkedJson(await request.get(`${API}/boards/${id}`), `GET /boards/${id}`);
}

// The workflow's auto-bootstrapped default board, resolved (columns + Unsorted)
// — the `boards?workflowId=` → `boards/:id` two-step that every board-driven
// spec repeated.
export async function fetchDefaultBoard(request: APIRequestContext, workflowId: string): Promise<SeededBoard> {
  const id = await defaultBoardId(request, workflowId);
  return fetchBoard(request, id);
}

// The column whose entry workphase is `workphaseId` — a merged column that
// covers it further in isn't found.
export function columnForWorkphase(board: Pick<SeededBoard, 'columns'>, workphaseId: string): SeededColumn {
  const found = board.columns.find(c => c.entryWorkphaseId === workphaseId);
  if (!found) throw new Error(`No column covers workphase "${workphaseId}" as its entry`);
  return found;
}

// Pulls named phases out of a workflow's `workphases` array, in the given
// order.
export function pickWorkphases(workflow: SeededWorkflow, ...names: string[]): Array<{ id: string; name: string }> {
  return names.map(name => {
    const phase = workflow.workphases.find(p => p.name === name);
    if (!phase) throw new Error(`Workflow has no workphase named "${name}"`);
    return phase;
  });
}
