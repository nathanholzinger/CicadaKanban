// The server tests' shared setup and reads, in four groups:
// - HTTP creators: a project, workflow, workphase, board, column, item, agent or item type made through its
//   route, failing at its own line when refused; a template or a project read through its route; and the
//   item, project and workphase writes sent for a test that asserts the response itself;
// - the board read model: a workflow's boards, a board as its route answers it, its columns, and where an
//   item sits on it;
// - row setters: an item's, a project's or a column's row written for a state no request produces, and the
//   stored rows read back;
// - scenario builders: a project with its workflow and workphases, and an item saved as Workflow in a state
//   only several writes reach.

import { expect } from 'vitest';
import request from 'supertest';
import { and, eq, sql } from 'drizzle-orm';
import { app } from '../src/index.js';
import { db, sqlite } from '../src/db/index.js';
import { activityLog, columns, items, projects } from '../src/db/schema.js';
import { connect } from './http.js';

// The body of a setup request whose status is asserted. A refused create that handed back its
// `{ error }` body would show up steps later as an id that is undefined, so a setup step that
// fails does so at its own line. A test of a refusal sends the request itself.
function created(res: request.Response, what: string) {
  expect(res.ok, `${what} → ${res.status} ${JSON.stringify(res.body)}`).toBe(true);
  return res.body;
}

export async function createProject(overrides: Record<string, unknown> = {}) {
  const res = await connect(app)
    .post('/api/projects')
    .send({ name: 'Test Project', ...overrides });
  return created(res, 'POST /projects');
}

export async function createWorkflow(projectId: string, overrides: Record<string, unknown> = {}) {
  const res = await connect(app)
    .post('/api/workflows')
    .send({ name: 'Test Workflow', projectId, ...overrides });
  return created(res, 'POST /workflows');
}

export async function createWorkphase(workflowId: string, overrides: Record<string, unknown> = {}) {
  const res = await connect(app)
    .post('/api/workphases')
    .send({ workflowId, name: 'Test Phase', ...overrides });
  return created(res, 'POST /workphases');
}

export async function createBoard(workflowId: string, overrides: Record<string, unknown> = {}) {
  const res = await connect(app)
    .post('/api/boards')
    .send({ workflowId, name: 'Test Board', ...overrides });
  return created(res, 'POST /boards');
}

export async function createColumn(
  boardId: string,
  startWorkphaseId: string,
  endWorkphaseId: string,
  overrides: Record<string, unknown> = {},
) {
  const res = await connect(app)
    .post('/api/columns')
    .send({ boardId, startWorkphaseId, endWorkphaseId, ...overrides });
  return created(res, 'POST /columns');
}

export async function createItem(overrides: Record<string, unknown> = {}) {
  return created(await postItem({ title: 'Test Item', ...overrides }), 'POST /items');
}

export async function createAgent(overrides: Record<string, unknown> = {}) {
  const res = await connect(app)
    .post('/api/agents')
    .send({ name: 'Claude', claudeProjectId: 'p1', surface: 'code', ...overrides });
  return created(res, 'POST /agents');
}

export async function createItemType(overrides: Record<string, unknown> = {}) {
  const res = await connect(app)
    .post('/api/item-types')
    .send({ name: 'Bug', ...overrides });
  return created(res, 'POST /item-types');
}

export async function findTemplateByName(name: 'quick' | 'flow') {
  const res = await connect(app).get('/api/workflow-templates');
  return res.body.find((t: { name: string }) => t.name === name);
}

// A project with a workflow built from the "quick" (Todo) or "flow"
// (Todo, In Progress, Review) template, so its default board starts with
// real 1:1 columns.
export async function templatedWorkflow(template: 'quick' | 'flow', projectOverrides: Record<string, unknown> = {}) {
  const project = await createProject(projectOverrides);
  const { id: templateId } = await findTemplateByName(template);
  const workflow = await createWorkflow(project.id, { templateId });
  const workphaseIds = [...(workflow.workphases as { id: string; position: number }[])]
    .sort((a, b) => a.position - b.position)
    .map(w => w.id);
  return { project, workflow, workphaseIds };
}

// A phase for `workflowWithPhases`: its name, or its name with the fields to create it with.
type PhaseSpec = string | ({ name: string } & Record<string, unknown>);

// A project, its workflow, the workflow's default board and workphases created in the
// order given, back in the same order. The workflow starts with none, so its board
// starts with no columns: bootstrap covers only the workphases that exist when a
// workflow is made, and a test that wants a column over them adds one.
export async function workflowWithPhases(phases: PhaseSpec[], projectOverrides: Record<string, unknown> = {}) {
  const project = await createProject(projectOverrides);
  const workflow = await createWorkflow(project.id);
  const [board] = await boardsOf(workflow.id);
  const created = [];
  for (const phase of phases) {
    created.push(await createWorkphase(workflow.id, typeof phase === 'string' ? { name: phase } : phase));
  }
  return { project, workflow, board, phases: created };
}

// One project owning a three-phase workflow (Todo, In Progress, Review). Done is an item's status, not a
// phase (wiki item-status §2.1), so a test that wants a Done item writes `status: 'done'`.
export async function setupWorkflow(name = 'P') {
  const {
    project,
    workflow,
    phases: [todo, inProgress, review],
  } = await workflowWithPhases(['Todo', 'In Progress', 'Review'], { name });
  return { project, workflow, todo, inProgress, review };
}

type ItemRef = {
  id: string;
  positionScope: string;
  status: string;
  effectiveStatus: string;
  trackingMode: string;
  title?: string;
};
type SubRow = { workphase: { id: string }; items: ItemRef[] };
export type ResolvedColumn = {
  id: string;
  displayName: string;
  broken: boolean;
  startWorkphaseId: string;
  endWorkphaseId: string;
  entryWorkphaseId: string;
  subRows: SubRow[];
};
// A board as `GET /api/boards/:id` returns it, narrowed to the fields the board tests read.
export type BoardBody = {
  columns: ResolvedColumn[];
  unsorted: {
    uncovered: SubRow[];
    invalidItems: ItemRef[];
    noWorkphaseItems: ItemRef[];
    needsAttention: boolean;
  };
  backlog: ItemRef[];
  done: ItemRef[];
  attached: ItemRef[];
  itemDepthCap: number;
};

// Every item a board returns, wherever it sits: in a column, in an uncovered
// workphase, in `invalidItems` or `noWorkphaseItems`, or in the lists of the Backlog, the Done and the
// Attached items.
export function itemsOn(board: BoardBody): ItemRef[] {
  return [
    ...board.columns.flatMap(column => column.subRows.flatMap(row => row.items)),
    ...board.unsorted.uncovered.flatMap(row => row.items),
    ...board.unsorted.invalidItems,
    ...board.unsorted.noWorkphaseItems,
    ...board.backlog,
    ...board.done,
    ...board.attached,
  ];
}

export const itemIdsOn = (board: BoardBody): Set<string> => new Set(itemsOn(board).map(item => item.id));

// The column whose sub-rows hold the item, by the first workphase it covers, or null when none does.
export const columnHolding = (board: BoardBody, id: string): string | null =>
  board.columns.find(column => column.subRows.some(row => row.items.some(item => item.id === id)))?.startWorkphaseId ??
  null;

// A board as the route answers it; a read that isn't a 200 fails here, not a step later on a missing field.
export async function readBoard(boardId: string) {
  const res = await connect(app).get(`/api/boards/${boardId}`);
  return created(res, 'GET /boards/:id') as BoardBody;
}

export async function boardsOf(workflowId: string) {
  return (await connect(app).get(`/api/boards?workflowId=${workflowId}`)).body as { id: string }[];
}

export async function columnOn(boardId: string, columnId: string) {
  return (await readBoard(boardId)).columns.find(c => c.id === columnId)!;
}

// The workphases a column covers, in order.
export const covers = (column: ResolvedColumn) => column.subRows.map(r => r.workphase.id);

// Reorders a workflow's workphases to `order`, first to last.
export function reorderWorkphases(order: { id: string }[]) {
  return connect(app)
    .patch('/api/workphases/reorder')
    .send({ workphaseOrders: order.map((p, i) => ({ id: p.id, position: i + 1 })) });
}

// An item's create, its move and its edit, sent through the routes, for a test that asserts the
// response itself. `createItem` is the create for a setup step.
export const postItem = (body: Record<string, unknown>) => connect(app).post('/api/items').send(body);
export const move = (id: string, body: Record<string, unknown>) =>
  connect(app).patch(`/api/items/${id}/move`).send(body);
export const put = (id: string, body: Record<string, unknown>) => connect(app).put(`/api/items/${id}`).send(body);

// The same fields sent by a create in `projectId` and by an edit and a move of `itemId`, one after another, each
// answer beside its write's label: for a test that holds the three writes to one answer.
export async function sendByEveryWrite(projectId: string, itemId: string, fields: Record<string, unknown>) {
  return [
    ['create', await postItem({ title: 'T', projectId, ...fields })],
    ['edit', await put(itemId, fields)],
    ['move', await move(itemId, fields)],
  ] as const;
}

// A project as the project routes return it, narrowed to the fields the project tests read.
export type ProjectBody = { id: string; name: string; parentId: string | null; position: number | null };

export const listProjects = async () => (await connect(app).get('/api/projects')).body as ProjectBody[];

// A project's move, sent through the route, for a test that asserts the response itself.
export const moveProject = (id: string, body: Record<string, unknown>) =>
  connect(app).patch(`/api/projects/${id}/move`).send(body);

// A project as the route answers it; a read that isn't a 200 fails here, not a step later on a missing field.
export async function getProject(id: string) {
  return created(await connect(app).get(`/api/projects/${id}`), 'GET /projects/:id') as ProjectBody;
}

// Where a project sits: its parent and its position.
export async function placeOf(id: string) {
  const { parentId, position } = await getProject(id);
  return { parentId, position };
}

type ItemRow = typeof items.$inferSelect;

// An item's stored row, for what a response leaves out and what a refused write must not touch.
export function getRow(id: string): ItemRow {
  return db.select().from(items).where(eq(items.id, id)).get()!;
}

export const countItems = () => db.select().from(items).all().length;

type ActivityRow = typeof activityLog.$inferSelect;

// An item's activity entries, or those of one type, in the order they were recorded: by `rowid`, since no
// other column orders two entries of the same moment.
export function activityOf(itemId: string, type?: string): ActivityRow[] {
  const ofItem = eq(activityLog.itemId, itemId);
  return db
    .select()
    .from(activityLog)
    .where(type === undefined ? ofItem : and(ofItem, eq(activityLog.type, type)))
    .orderBy(sql`rowid`)
    .all();
}

// The same entries as their type and content alone, for a test that compares them whole.
export const entriesOf = (itemId: string, type?: string) =>
  activityOf(itemId, type).map(entry => ({ type: entry.type, content: entry.content }));

// Pins an item's position by writing the row. The API takes no final position
// from any caller (wiki positioning §2), so a test that needs an exact
// layout goes around it.
export function setItemPosition(id: string, position: number | null) {
  db.update(items).set({ position }).where(eq(items.id, id)).run();
}

// Files an item in a workphase, or in none, by writing the row: for the tests of a state no write
// produces, such as an item in another workflow's workphase or an attached child stored in a
// workphase other than its parent's, and for a test that tries each kind of value the field can hold.
export function setItemWorkphase(id: string, workphaseId: string | null) {
  db.update(items).set({ workphaseId }).where(eq(items.id, id)).run();
}

// The same for a project, which the API never gives a position of its own
// choosing, or none.
export function setProjectPosition(id: string, position: number | null) {
  db.update(projects).set({ position }).where(eq(projects.id, id)).run();
}

// Sets an item's parent by writing the row, for the tests of data no write produces: a
// tree past the depth cap, a parentId cycle, or a parentless row that holds the attachment flag.
// `isAttached`, when given, is written with it.
export function setItemParent(id: string, parentId: string | null, isAttached?: boolean) {
  const attachment = isAttached === undefined ? {} : { isAttached: isAttached ? 1 : 0 };
  db.update(items)
    .set({ parentId, ...attachment })
    .where(eq(items.id, id))
    .run();
}

// Saves an item's Tracking choice by writing the row: for data no write produces, an item with no project
// saved as Workflow, since a create with no project that names no tracking saves Quick, one that names
// Workflow is refused (wiki item-status §2.2, §3.4), and no write takes an item's project away; and for a
// test that builds its other rows by writing them too.
export function setItemTracking(id: string, trackingMode: ItemRow['trackingMode']) {
  db.update(items).set({ trackingMode }).where(eq(items.id, id)).run();
}

// An item saved as Workflow in a project whose workflow, `workflowId`, has no workphase. A create there that
// names no tracking saves Quick, and one that names Workflow is refused (wiki item-status §2.2, §3.4), so the
// item is created while the workflow holds a workphase, which is then deleted: an Active one is left with
// none, as the workflow losing its last workphase leaves it (wiki item-status §2.3). Returned as read after,
// once the read shows it saved as Workflow with no workphase.
export async function createWorkflowItemWithNoWorkphase(workflowId: string, overrides: Record<string, unknown>) {
  const phase = await createWorkphase(workflowId, { name: 'Interim' });
  const { id } = await createItem({ ...overrides, trackingMode: 'workflow' });
  expect((await connect(app).delete(`/api/workphases/${phase.id}`)).status).toBeLessThan(300);
  const item = created(await connect(app).get(`/api/items/${id}`), 'GET /items/:id');
  expect(item, 'createWorkflowItemWithNoWorkphase').toMatchObject({ trackingMode: 'workflow', workphaseId: null });
  return item;
}

// A top-level item saved as Workflow in `projectId`, a project that uses no workflow. A create there that
// names no tracking saves Quick, and one that names Workflow is refused (wiki item-status §2.2, §3.4), so the
// item is created in a project of its own whose workflow has a workphase, reparented Free under an item of
// `projectId` made for the move, and made top-level, and that item is deleted. It arrives with no workphase
// and no place (wiki item-attachment §9). Returned as read after, once the read shows it so.
export async function createWorkflowItemIn(projectId: string, overrides: Record<string, unknown>) {
  const { project } = await workflowWithPhases(['Todo'], { name: 'Origin' });
  const { id } = await createItem({ ...overrides, projectId: project.id, trackingMode: 'workflow' });
  const host = await createItem({ projectId, title: 'Host' });
  created(await move(id, { parentId: host.id, isAttached: false }), 'PATCH /items/:id/move');
  created(await move(id, { parentId: null }), 'PATCH /items/:id/move');
  expect((await connect(app).delete(`/api/items/${host.id}`)).status).toBe(204);
  const item = created(await connect(app).get(`/api/items/${id}`), 'GET /items/:id');
  expect(item, 'createWorkflowItemIn').toMatchObject({
    projectId,
    parentId: null,
    trackingMode: 'workflow',
    workphaseId: null,
    position: null,
  });
  return item;
}

// Sets a column's start or end by writing the row, for the tests of data no write produces: an end
// in another workflow, or one that names no workphase. SQLite refuses the second with foreign keys
// on, so they are off for the write.
export function setColumnEnds(id: string, ends: { startWorkphaseId?: string; endWorkphaseId?: string }) {
  sqlite.pragma('foreign_keys = OFF');
  try {
    db.update(columns).set(ends).where(eq(columns.id, id)).run();
  } finally {
    sqlite.pragma('foreign_keys = ON');
  }
}

// Sets a project's parent by writing the row, as `setItemParent` does for an item.
export function setProjectParent(id: string, parentId: string | null) {
  db.update(projects).set({ parentId }).where(eq(projects.id, id)).run();
}
