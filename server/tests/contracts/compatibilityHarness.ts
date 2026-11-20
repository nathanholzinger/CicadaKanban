// Seeds transport examples through the checked server fixtures and captures exact JSON plus
// database deltas. Only generated IDs are relabeled; response arrays, positions and timestamps stay intact.

import { expect, vi } from 'vitest';
import type { Express } from 'express';
import { app } from '../../src/index.js';
import { PROJECT_DEPTH_CAP } from '../../src/lib/itemTree.js';
import { sqlite } from '../../src/db/index.js';
import {
  boardsOf,
  createAgent,
  createBoard,
  createColumn,
  createItem,
  createItemType,
  createProject,
  createWorkflow,
  createWorkphase,
  findTemplateByName,
  move,
  setItemPosition,
  setItemWorkphase,
  setProjectPosition,
} from '../fixtures.js';
import type { CompatibilityCase, FixtureIds, FixtureVariant } from './compatibilityCases.js';
import { connect } from '../http.js';

const SEED_TIME = 1800000000000;
const WRITE_TIME = SEED_TIME + 60000;
type Row = Record<string, unknown>;
type DatabaseState = Record<string, Row[]>;

function databaseState(): DatabaseState {
  const tables = sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as {
    name: string;
  }[];
  return Object.fromEntries(
    tables
      .filter(({ name }) => !name.startsWith('_') && !name.startsWith('sqlite_'))
      .map(({ name }) => [
        name,
        sqlite.prepare(`SELECT * FROM "${name.replaceAll('"', '""')}" ORDER BY rowid`).all() as Row[],
      ]),
  );
}

function rowKey(row: Row): string {
  return typeof row.id === 'string' ? row.id : JSON.stringify(row);
}

function databaseChanges(before: DatabaseState, after: DatabaseState) {
  const changes: Record<string, unknown> = {};
  for (const table of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const oldRows = new Map((before[table] ?? []).map(row => [rowKey(row), row]));
    const newRows = new Map((after[table] ?? []).map(row => [rowKey(row), row]));
    const added = [...newRows].filter(([key]) => !oldRows.has(key)).map(([, row]) => row);
    const removed = [...oldRows].filter(([key]) => !newRows.has(key)).map(([, row]) => row);
    const updated = [...newRows].flatMap(([key, row]) => {
      const old = oldRows.get(key);
      if (!old) return [];
      const fields = [...new Set([...Object.keys(old), ...Object.keys(row)])].filter(
        field => JSON.stringify(old[field]) !== JSON.stringify(row[field]),
      );
      return fields.length
        ? [
            {
              id: key,
              before: Object.fromEntries(fields.map(f => [f, old[f]])),
              after: Object.fromEntries(fields.map(f => [f, row[f]])),
            },
          ]
        : [];
    });
    if (added.length || removed.length || updated.length) changes[table] = { added, removed, updated };
  }
  return changes;
}

function labelGeneratedIds(state: DatabaseState, labels: Map<string, string>, stage: 'seed' | 'new'): void {
  for (const [table, rows] of Object.entries(state)) {
    let index = 0;
    for (const row of rows) {
      if (typeof row.id === 'string' && !labels.has(row.id)) labels.set(row.id, `<${table}:${stage}:${++index}>`);
    }
  }
}

function relabel(value: unknown, labels: Map<string, string>): unknown {
  if (typeof value === 'string') {
    let result = value;
    for (const [id, label] of labels) result = result.replaceAll(id, label);
    return result;
  }
  if (Array.isArray(value)) return value.map(entry => relabel(entry, labels));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, relabel(entry, labels)]));
  }
  return value;
}

export async function createCompatibilityFixture(variant: FixtureVariant = 'ordinary') {
  vi.spyOn(Date, 'now').mockReturnValue(SEED_TIME);
  // The reset keeps the item types a test created (only the migration's three are seeded), so without this a list
  // would show every earlier fixture's.
  sqlite.prepare("DELETE FROM item_types WHERE id NOT LIKE '00000000-%'").run();
  // The migration seeds the two templates with the real time at every reset, so a list of them would differ
  // on every run. Pinned to the seed time, they read the same.
  sqlite.prepare('UPDATE workflow_templates SET created_at = ?').run(SEED_TIME);
  sqlite.prepare('UPDATE workflow_template_phases SET created_at = ?').run(SEED_TIME);
  const project = await createProject({ name: 'Main' });
  const foreignProject = await createProject({ name: 'Foreign' });
  const movingProject = await createProject({ name: 'Moving project' });
  const prevProject = await createProject({ name: 'Previous project' });
  const nextProject = await createProject({ name: 'Next project' });
  const childProject = await createProject({ name: 'Child project', parentId: project.id });
  const workflow = await createWorkflow(project.id, { name: 'Main workflow' });
  const foreignWorkflow = await createWorkflow(foreignProject.id, { name: 'Foreign workflow' });
  const todo = await createWorkphase(workflow.id, { name: 'Todo' });
  const active = await createWorkphase(workflow.id, { name: 'Active', triggersNotification: true });
  const done = await createWorkphase(workflow.id, { name: 'Done', isTerminal: true });
  const foreignPhase = await createWorkphase(foreignWorkflow.id, { name: 'Foreign phase' });
  const itemInput = { projectId: project.id, workphaseId: todo.id };
  const prevItem = await createItem({ ...itemInput, title: 'Previous' });
  const movingItem = await createItem({ ...itemInput, title: 'Moving' });
  const nextItem = await createItem({ ...itemInput, title: 'Next' });
  const parentItem = await createItem({ ...itemInput, title: 'Parent' });
  const attachedChild = await createItem({ parentId: movingItem.id, title: 'Attached child' });
  const detachedChild = await createItem({ parentId: movingItem.id, title: 'Detached child', isAttached: false });
  const anchorChild = await createItem({ parentId: parentItem.id, title: 'Anchor child' });
  const unsortedItem = await createItem({ projectId: project.id, title: 'Unsorted' });
  const doneItem = await createItem({ ...itemInput, title: 'Completed', workphaseId: done.id });
  const foreignItem = await createItem({
    projectId: foreignProject.id,
    workphaseId: foreignPhase.id,
    title: 'Foreign item',
  });
  // Rows an item create or edit can name. Neither is an item, so no position scope sees them.
  const agent = await createAgent({ name: 'Fixture agent' });
  const itemType = await createItemType({ name: 'Fixture type' });
  // The system's two templates, which a workflow create can start from. Seeded with every database, and
  // given new ids each time one is built.
  const quickTemplate = await findTemplateByName('quick');
  const flowTemplate = await findTemplateByName('flow');
  const refs = {
    agent,
    itemType,
    quickTemplate,
    flowTemplate,
    project,
    foreignProject,
    movingProject,
    prevProject,
    nextProject,
    childProject,
    workflow,
    foreignWorkflow,
    todo,
    active,
    done,
    foreignPhase,
    prevItem,
    movingItem,
    nextItem,
    parentItem,
    attachedChild,
    detachedChild,
    anchorChild,
    unsortedItem,
    doneItem,
    foreignItem,
  };
  // The two projects of the depth-cap chain exist only in that variant; every other fixture names them
  // with an id no row has, so a case that reaches for one outside its variant fails on a missing row.
  const ids = {
    ...Object.fromEntries(Object.entries(refs).map(([name, row]) => [name, row.id])),
    templatedWorkflow: 'not-in-this-variant',
    attachment: 'not-in-this-variant',
    label: 'not-in-this-variant',
    secondLabel: 'not-in-this-variant',
    notification: 'not-in-this-variant',
    olderNotification: 'not-in-this-variant',
    readNotification: 'not-in-this-variant',
    board: 'not-in-this-variant',
    secondBoard: 'not-in-this-variant',
    emptyBoard: 'not-in-this-variant',
    foreignBoard: 'not-in-this-variant',
    workColumn: 'not-in-this-variant',
    secondTodoColumn: 'not-in-this-variant',
    secondActiveColumn: 'not-in-this-variant',
    secondDoneColumn: 'not-in-this-variant',
    cappedProject: 'not-in-this-variant',
    belowCapProject: 'not-in-this-variant',
  } as FixtureIds;
  if (variant === 'item-reindex') setItemPosition(nextItem.id, 1600);
  if (variant === 'project-reindex') setProjectPosition(nextProject.id, 1600);
  if (variant === 'project-null-anchor') setProjectPosition(prevProject.id, null);
  if (variant === 'foreign-item') setItemWorkphase(movingItem.id, foreignPhase.id);
  // Through the routes, so the cascade to the parent's attached child is the real one: a state a
  // write can produce, with a workphase that notifies.
  if (variant === 'parent-in-active') await move(parentItem.id, { workphaseId: active.id }).expect(200);
  if (variant === 'project-depth-cap') {
    // A chain under the foreign project down to the depth cap: its last project is at the cap, the one
    // above it one short, so a child can still go under that one and not under the last.
    let parentId = foreignProject.id;
    let belowCap = parentId;
    for (let depth = 2; depth <= PROJECT_DEPTH_CAP; depth++) {
      belowCap = parentId;
      parentId = (await createProject({ name: `Chain ${depth}`, parentId })).id;
    }
    ids.cappedProject = parentId;
    ids.belowCapProject = belowCap;
  }
  if (variant === 'workflow-templated') {
    // A workflow made from a template, so its default board has a column for each phase. Its project owns
    // it, so a later create for that project is refused.
    ids.templatedWorkflow = (
      await createWorkflow(movingProject.id, { name: 'Templated workflow', templateId: flowTemplate.id })
    ).id;
  }
  if (variant === 'workflow-columns') {
    // Columns over the main workflow's phases, which the ordinary fixture has none of: the default board
    // gets one over Todo and Active (named) and one over Done, and a second board, made once the phases
    // exist, gets one for each phase. So deleting Active shrinks one column and deletes another.
    const [board] = await boardsOf(workflow.id);
    await createColumn(board.id, todo.id, active.id, { name: 'Work' });
    await createColumn(board.id, done.id, done.id);
    await createBoard(workflow.id, { name: 'Second board' });
  }
  if (variant === 'board-columns' || variant === 'board-broken') {
    // Columns and extra boards to read and write; the ordinary fixture's workflows have only their default
    // boards. The main workflow's default board gets one expanded column named Work over Todo and Active,
    // so Done is uncovered; a second board, made once the phases exist, gets one column for each; a third
    // has none. The foreign workflow's default board is its only one. One item is filed in the foreign
    // workflow's phase, so it shows as an invalid item on the main workflow's boards, beside the one with
    // no workphase.
    const [defaultBoard] = await boardsOf(workflow.id);
    const work = await createColumn(defaultBoard.id, todo.id, active.id, { name: 'Work', displayMode: 'expanded' });
    const second = await createBoard(workflow.id, { name: 'Second board' });
    const empty = await createBoard(workflow.id, { name: 'Empty board' });
    const columnsOf = async (boardId: string) =>
      (await connect(app).get(`/api/boards/${boardId}`)).body.columns as { id: string }[];
    const secondColumns = await columnsOf(second.id);
    for (const column of await columnsOf(empty.id)) await connect(app).delete(`/api/columns/${column.id}`).expect(204);
    const [foreignDefault] = await boardsOf(foreignWorkflow.id);
    setItemWorkphase(movingItem.id, foreignPhase.id);
    if (variant === 'board-broken') {
      // Active now comes before Todo, so the Work column's start comes after its end.
      await connect(app)
        .patch('/api/workphases/reorder')
        .send({ workphaseOrders: [{ id: active.id, position: 0.5 }] })
        .expect(200);
    }
    Object.assign(ids, {
      board: defaultBoard.id,
      secondBoard: second.id,
      emptyBoard: empty.id,
      foreignBoard: foreignDefault.id,
      workColumn: work.id,
      secondTodoColumn: secondColumns[0].id,
      secondActiveColumn: secondColumns[1].id,
      secondDoneColumn: secondColumns[2].id,
    });
  }
  if (variant === 'item-dependents') {
    // A notification, a label, an attachment and activity entries on the item and its subtree.
    await move(movingItem.id, { workphaseId: active.id }).expect(200);
    const label = await connect(app).post('/api/labels').send({ name: 'Fixture label', color: '#336699' }).expect(201);
    await connect(app).post(`/api/labels/item/${movingItem.id}`).send({ labelId: label.body.id }).expect(201);
    await connect(app)
      .post(`/api/attachments/item/${movingItem.id}`)
      .send({ type: 'link', label: 'Fixture link', externalUrl: 'https://example.test' })
      .expect(201);
  }
  if (variant === 'agent-assigned') {
    // An item the agent is assigned to, which a delete of the agent leaves unassigned.
    await connect(app).put(`/api/items/${movingItem.id}`).send({ agentId: agent.id }).expect(200);
  }
  if (variant === 'item-typed') {
    // An item of the fixture type, which a delete of the type leaves with none.
    await createItem({ ...itemInput, title: 'Typed', type: itemType.id });
  }
  if (variant === 'item-attachments') {
    // Three attachments on the moving item: a link, a file and one with metadata.
    const attach = async (body: Record<string, unknown>) =>
      (await connect(app).post(`/api/attachments/item/${movingItem.id}`).send(body).expect(201)).body.id as string;
    ids.attachment = await attach({ type: 'link', label: 'Fixture link', externalUrl: 'https://example.test' });
    await attach({ type: 'local_file', label: 'Fixture file', filePath: 'C:\\Docs\\notes.md' });
    await attach({ type: 'export', label: 'Fixture export', metadata: { pages: 3 } });
  }
  if (variant === 'labels') {
    // Two labels, the first on the moving item.
    const create = async (name: string) =>
      (await connect(app).post('/api/labels').send({ name, color: '#336699' }).expect(201)).body.id as string;
    ids.label = await create('Fixture label');
    ids.secondLabel = await create('Second label');
    await connect(app).post(`/api/labels/item/${movingItem.id}`).send({ labelId: ids.label }).expect(201);
  }
  if (variant === 'notifications') {
    // Three notifications, each from an item moved into the notifying workphase at its own time, so the
    // list's order is not a tie: the previous item's, the next item's, and the completed item's, which is
    // then read.
    const notified: Record<string, string> = {};
    for (const [step, item] of [prevItem, nextItem, doneItem].entries()) {
      vi.mocked(Date.now).mockReturnValue(SEED_TIME + 1000 * (step + 1));
      await move(item.id, { workphaseId: active.id }).expect(200);
    }
    const unread = (await connect(app).get('/api/notifications').expect(200)).body as { id: string; message: string }[];
    for (const row of unread) notified[row.message.split('"')[1]] = row.id;
    ids.olderNotification = notified.Previous;
    ids.notification = notified.Next;
    ids.readNotification = notified.Completed;
    await connect(app).patch(`/api/notifications/${ids.readNotification}/read`).expect(200);
  }
  const labels = new Map(Object.entries(ids).map(([name, id]) => [id, `<${name}>`]));
  const before = databaseState();
  labelGeneratedIds(before, labels, 'seed');
  vi.mocked(Date.now).mockReturnValue(WRITE_TIME);
  return { ids, labels, before };
}

export { scopeOf } from './scopeOf.js';

/** The snapshot capture plus the raw response text, which the snapshot omits. */
export async function runCompatibilityCase(
  targetApp: Express,
  example: CompatibilityCase,
  fixture: Awaited<ReturnType<typeof createCompatibilityFixture>>,
) {
  // The spy lives for this request only: `spyOn` on a method already spied returns that spy with its recorded
  // calls, so one left installed would report an earlier request's errors in this capture.
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const path = example.path(fixture.ids);
    const body = example.body?.(fixture.ids);
    let call = connect(targetApp)[example.method](path);
    if (example.rawBody !== undefined) call = call.set('Content-Type', 'application/json').send(example.rawBody);
    else if (body !== undefined) call = call.send(body);
    const response = await call;
    const after = databaseState();
    if (example.method === 'get' || response.status >= 400) expect(after).toEqual(fixture.before);
    // A route that threw logs the cause and answers 500; without this the failure reads "expected 500 to be 200".
    expect(
      response.status,
      `${example.method} ${path}: ${JSON.stringify(response.body)}; logged errors: ${JSON.stringify(errors.mock.calls.map(call => call.map(String)))}`,
    ).toBe(example.status);
    labelGeneratedIds(after, fixture.labels, 'new');
    const captured = relabel(
      {
        request: {
          method: example.method,
          path,
          ...(example.rawBody !== undefined ? { rawBody: example.rawBody } : { body }),
        },
        status: response.status,
        response: response.body,
        unhandledErrorLogged: errors.mock.calls.length > 0,
        changes: databaseChanges(fixture.before, after),
      },
      fixture.labels,
    );
    return { captured, text: response.text };
  } finally {
    errors.mockRestore();
  }
}

export async function captureCompatibilityCase(
  targetApp: Express,
  example: CompatibilityCase,
  fixture: Awaited<ReturnType<typeof createCompatibilityFixture>>,
) {
  return (await runCompatibilityCase(targetApp, example, fixture)).captured;
}
