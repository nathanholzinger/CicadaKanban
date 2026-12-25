// Builds the characterization fixture: the rows every corpus case starts from, and the variants that
// add a state some cases need (a reindex, an agent assigned, labels, notifications...). It goes through the
// routes and the shared server fixtures, so its ordinary setup is what writes produce. A variant that needs
// a state no write produces (an item filed in another workflow's workphase, a pinned position), and the
// pinned seed timestamps, write the rows directly through the shared setters or SQL. It knows nothing of how
// a case is captured: it hands back the ids it made, and `compatibilityHarness.ts` records the database as
// it stands and captures each case against it.

import { vi } from 'vitest';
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
import type { FixtureIds, FixtureVariant } from './compatibilityCases.js';
import { connect } from '../http.js';

// The time the fixture is built at, and the time every case's write happens at: apart, so a row a case
// writes is told from one the fixture made.
export const SEED_TIME = 1800000000000;
export const WRITE_TIME = SEED_TIME + 60000;

/**
 * Builds the fixture's rows for a variant and answers their ids, by name. The clock is set to `SEED_TIME`
 * for the build; the notifications variant advances it, a second apart, for each notification it makes, and
 * leaves it at the last. The caller sets the clock for the write that follows.
 */
export async function seedCompatibilityFixture(variant: FixtureVariant = 'ordinary'): Promise<FixtureIds> {
  vi.spyOn(Date, 'now').mockReturnValue(SEED_TIME);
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
  // An ordinary workphase that happens to be named Done: a workphase has no done setting (wiki item-status
  // §2.1), and an item that is done holds a status, not this.
  const done = await createWorkphase(workflow.id, { name: 'Done' });
  const foreignPhase = await createWorkphase(foreignWorkflow.id, { name: 'Foreign phase' });
  const itemInput = { projectId: project.id, workphaseId: todo.id };
  const prevItem = await createItem({ ...itemInput, title: 'Previous' });
  const movingItem = await createItem({ ...itemInput, title: 'Moving' });
  const nextItem = await createItem({ ...itemInput, title: 'Next' });
  const parentItem = await createItem({ ...itemInput, title: 'Parent' });
  // An Active Stub, as every Stub of an upgraded database is, so a detach files it where its Card is shown; the
  // anchor child is a Backlog one, as a Stub created since the upgrade is.
  const attachedChild = await createItem({ parentId: movingItem.id, title: 'Attached child', status: 'active' });
  const detachedChild = await createItem({
    parentId: movingItem.id,
    title: 'Detached child',
    isAttached: false,
    workphaseId: todo.id,
  });
  const anchorChild = await createItem({ parentId: parentItem.id, title: 'Anchor child' });
  // Active with no workphase: the board can't place it, so it is Unknown workphase there.
  const unsortedItem = await createItem({
    projectId: project.id,
    title: 'Unsorted',
    status: 'active',
    workphaseId: null,
  });
  const doneItem = await createItem({ projectId: project.id, title: 'Completed', status: 'done' });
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
  // The moving item left in another workflow's workphase, with its attached child still holding no workphase: a
  // state no write produces, since a reparent keeps no Free item in a workphase of the workflow it left.
  if (variant === 'foreign-item') setItemWorkphase(movingItem.id, foreignPhase.id);
  // Through the routes: a state a write can produce, with a workphase that notifies.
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
    // so the phase named Done is uncovered; a second board, made once the phases exist, gets one column for each; a
    // third has none. The foreign workflow's default board is its only one. One item is filed in the foreign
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
  return ids;
}
