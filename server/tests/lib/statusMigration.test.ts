// Migrations 0012 (`drizzle/0012_item_status.sql`), 0013 (`drizzle/0013_done_items_hold_no_position.sql`), 0014
// (`drizzle/0014_item_tracking_mode.sql`) and 0015 (`drizzle/0015_free_items_outside_workflows_hold_no_place.sql`): a
// database is migrated part way by drizzle's migrator, seeded with each case a migration names, then migrated on by
// the same migrator. Each test runs on a database of its own, never the shared test one.

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const drizzleDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../drizzle');

let sqlite: InstanceType<typeof Database>;
const scratchDirs: string[] = [];

// The migrations folder as it stood after migration `index`: the journal's entries up to it, and their files.
function foldersUpTo(index: number): string {
  const journal = JSON.parse(fs.readFileSync(path.join(drizzleDir, 'meta/_journal.json'), 'utf8'));
  const entries = journal.entries.filter((entry: { idx: number }) => entry.idx <= index);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'status-migration-'));
  scratchDirs.push(dir);
  fs.mkdirSync(path.join(dir, 'meta'));
  fs.writeFileSync(path.join(dir, 'meta/_journal.json'), JSON.stringify({ ...journal, entries }));
  for (const entry of entries)
    fs.copyFileSync(path.join(drizzleDir, `${entry.tag}.sql`), path.join(dir, `${entry.tag}.sql`));
  return dir;
}

// Applies what the folder holds that the database hasn't, as the server does at start-up.
function migrateWith(folder: string) {
  migrate(drizzle(sqlite), { migrationsFolder: folder });
}

function insert(table: string, row: Record<string, unknown>) {
  const columns = Object.keys(row);
  sqlite
    .prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
    .run(...Object.values(row));
}

const addProject = (id: string, parentId: string | null = null) =>
  insert('projects', { id, parent_id: parentId, name: id, position: 1, created_at: 1, updated_at: 1 });
const addWorkflow = (id: string, projectId: string) =>
  insert('workflows', { id, project_id: projectId, name: id, created_at: 1, updated_at: 1 });
const addPhase = (id: string, workflowId: string, position: number, isTerminal = 0) =>
  insert('workphases', {
    id,
    workflow_id: workflowId,
    name: id,
    position,
    triggers_notification: 0,
    is_terminal: isTerminal,
    created_at: 1,
  });
type LegacyItem = {
  id: string;
  // Only once 0012 has added the column.
  status?: 'backlog' | 'active' | 'done';
  parent_id?: string;
  project_id?: string;
  workphase_id?: string;
  position?: number;
  is_attached?: number;
  created_at?: number;
  updated_at?: number;
  completed_at?: number;
};
const addItem = (row: LegacyItem) =>
  insert('items', {
    type: null,
    parent_id: null,
    project_id: null,
    workphase_id: null,
    title: row.id,
    description: null,
    position: null,
    is_attached: 0,
    assignee_type: null,
    agent_id: null,
    created_at: 1,
    updated_at: 1,
    completed_at: null,
    ...row,
  });
const addTemplate = (
  name: string,
  description: string,
  phases: [name: string, position: number, terminal: 0 | 1][],
) => {
  insert('workflow_templates', { id: `template-${name}`, name, description, created_at: 1 });
  for (const [phase, position, terminal] of phases) {
    insert('workflow_template_phases', {
      id: `${name}-${phase}`,
      template_id: `template-${name}`,
      name: phase,
      position,
      triggers_notification: 0,
      is_terminal: terminal,
      created_at: 1,
    });
  }
};

function itemRow(id: string) {
  return sqlite
    .prepare(
      `SELECT status, position, completed_at AS completedAt, workphase_id AS workphaseId, project_id AS projectId,
        updated_at AS updatedAt FROM items WHERE id = ?`,
    )
    .get(id) as {
    status: string;
    position: number | null;
    completedAt: number | null;
    workphaseId: string | null;
    projectId: string | null;
    updatedAt: number;
  };
}
const statusAndPosition = (ids: string[]) =>
  Object.fromEntries(
    ids.map(id => {
      const { status, position } = itemRow(id);
      return [id, { status, position }];
    }),
  );
const templatePhases = (name: string) =>
  (
    sqlite
      .prepare(
        `SELECT p.name AS name FROM workflow_template_phases p JOIN workflow_templates t ON t.id = p.template_id
         WHERE t.name = ? ORDER BY p.position`,
      )
      .all(name) as { name: string }[]
  ).map(phase => phase.name);

beforeEach(() => {
  sqlite = new Database(':memory:');
  // As `runMigrations` applies them: a migration rebuilds tables, which foreign keys would refuse mid-way.
  sqlite.pragma('foreign_keys = OFF');
});

afterEach(() => {
  sqlite.close();
  for (const dir of scratchDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('migration 0012: item status', () => {
  it('stores each item its starting status and each workflow its order, and leaves the rest as it was', () => {
    migrateWith(foldersUpTo(11));

    // P1 owns W1, its child P1c inherits it; P2 owns W2; P4 uses no workflow.
    addProject('P1');
    addProject('P1c', 'P1');
    addProject('P2');
    addProject('P4');
    addWorkflow('W1', 'P1');
    addWorkflow('W2', 'P2');
    addPhase('todo1', 'W1', 1);
    addPhase('doing1', 'W1', 2);
    addPhase('done1', 'W1', 3, 1);
    addPhase('todo2', 'W2', 1);
    addPhase('done2', 'W2', 2, 1);
    insert('boards', {
      id: 'board1',
      workflow_id: 'W1',
      name: 'Board',
      position: 1,
      show_attached_children: 1,
      created_at: 1,
      updated_at: 1,
    });
    insert('columns', {
      id: 'doneColumn',
      board_id: 'board1',
      name: null,
      start_workphase_id: 'done1',
      end_workphase_id: 'done1',
      display_mode: 'merged',
      position: 1,
      created_at: 1,
    });

    // Done: a completion time kept, none taking the last update, and a terminal phase of another workflow's.
    addItem({ id: 'doneA', project_id: 'P1', workphase_id: 'done1', completed_at: 500, updated_at: 900 });
    addItem({ id: 'doneB', project_id: 'P1', workphase_id: 'done1', updated_at: 700 });
    addItem({ id: 'doneForeign', project_id: 'P1', workphase_id: 'done2', updated_at: 800 });
    // Active, with positions to keep. A stray completion time goes.
    addItem({ id: 'doing', project_id: 'P1', workphase_id: 'doing1', position: 1, completed_at: 40 });
    addItem({ id: 'todo', project_id: 'P1', workphase_id: 'todo1', position: 2 });
    // No workphase, but a position from before it lost it, in the project that inherits W1.
    addItem({ id: 'unfiledKept', project_id: 'P1c', position: 5 });
    // No position to keep, or one ranked in another workflow, take the end of W1's order: the oldest first,
    // and the lower id among equal creation times.
    addItem({ id: 'unfiled-2', project_id: 'P1', created_at: 100 });
    addItem({ id: 'unfiled-1', project_id: 'P1c', created_at: 100 });
    addItem({ id: 'foreignRank', project_id: 'P1', workphase_id: 'todo2', position: 1, created_at: 50 });
    // W2's order is its own, whatever W1's holds.
    addItem({ id: 'w2Kept', project_id: 'P2', workphase_id: 'todo2', position: 4 });
    addItem({ id: 'w2New', project_id: 'P2', created_at: 10 });
    // No workflow to order in: a project that uses none, and no project at all.
    addItem({ id: 'noWorkflow', project_id: 'P4', position: 3 });
    addItem({ id: 'noProject' });
    // Attached, under a Free item and under a Done one: Active, in their parent's order, whatever the workphase
    // they copied. The Stub of the Done one holds a stray completion time.
    addItem({ id: 'stub', parent_id: 'todo', project_id: 'P1', workphase_id: 'todo1', position: 1, is_attached: 1 });
    addItem({
      id: 'stubOfDone',
      parent_id: 'doneA',
      project_id: 'P1',
      workphase_id: 'done1',
      position: 1,
      is_attached: 1,
      completed_at: 123,
    });

    insert('activity_log', {
      id: 'moved',
      item_id: 'todo',
      type: 'status_change',
      content: 'Moved from "Todo" to "Doing"',
      metadata: null,
      created_at: 1,
    });
    addTemplate('quick', 'Simple two-step workflow for quick tasks', [
      ['Todo', 1, 0],
      ['Done', 2, 1],
    ]);
    addTemplate('flow', 'Standard development workflow', [
      ['Todo', 1, 0],
      ['In Progress', 2, 0],
      ['Review', 3, 0],
      ['Done', 4, 1],
    ]);
    addTemplate('mine', 'A template of my own', [
      ['Todo', 1, 0],
      ['Finished', 2, 1],
    ]);

    migrateWith(foldersUpTo(12));

    expect(itemRow('doneA')).toMatchObject({ status: 'done', completedAt: 500, workphaseId: 'done1', updatedAt: 900 });
    expect(itemRow('doneB')).toMatchObject({ status: 'done', completedAt: 700, workphaseId: 'done1' });
    expect(itemRow('doneForeign')).toMatchObject({ status: 'done', completedAt: 800, workphaseId: 'done2' });
    expect(itemRow('doing')).toMatchObject({ status: 'active', completedAt: null, workphaseId: 'doing1' });
    expect(itemRow('stub')).toMatchObject({ status: 'active', position: 1, workphaseId: 'todo1' });
    expect(itemRow('stubOfDone')).toMatchObject({
      status: 'active',
      completedAt: null,
      position: 1,
      workphaseId: 'done1',
    });
    expect(itemRow('noWorkflow')).toMatchObject({ status: 'active', position: 3, projectId: 'P4' });
    expect(itemRow('noProject')).toMatchObject({ status: 'active', position: null, projectId: null });
    // Nothing starts Backlog.
    expect(sqlite.prepare(`SELECT COUNT(*) AS n FROM items WHERE status = 'backlog'`).get()).toEqual({ n: 0 });

    // W1: the positions that were kept stay, and what had none follows them.
    expect(itemRow('doing').position).toBe(1);
    expect(itemRow('todo').position).toBe(2);
    expect(itemRow('unfiledKept').position).toBe(5);
    expect(itemRow('foreignRank').position).toBe(6);
    expect(itemRow('unfiled-1').position).toBe(7);
    expect(itemRow('unfiled-2').position).toBe(8);
    // W2 starts its own count after its own last.
    expect(itemRow('w2Kept').position).toBe(4);
    expect(itemRow('w2New').position).toBe(5);

    // Only status, completion time and position moved: no update time changed, and the board, its column and
    // the old phases stay as they were.
    expect(itemRow('foreignRank').updatedAt).toBe(1);
    expect(sqlite.prepare(`SELECT COUNT(*) AS n FROM columns WHERE start_workphase_id = 'done1'`).get()).toEqual({
      n: 1,
    });
    expect(sqlite.prepare(`SELECT is_terminal AS t FROM workphases WHERE id = 'done1'`).get()).toEqual({ t: 1 });
    expect(sqlite.prepare(`SELECT content FROM activity_log WHERE id = 'moved'`).get()).toEqual({
      content: 'Moved from "Todo" to "Doing"',
    });

    // The two seeded templates lose their Done phase, and nothing else is theirs to lose.
    expect(templatePhases('quick')).toEqual(['Todo']);
    expect(templatePhases('flow')).toEqual(['Todo', 'In Progress', 'Review']);
    expect(templatePhases('mine')).toEqual(['Todo', 'Finished']);
    expect(sqlite.prepare(`SELECT description FROM workflow_templates WHERE name = 'quick'`).get()).toEqual({
      description: 'Single-phase workflow for quick tasks',
    });
    expect(sqlite.prepare(`SELECT description FROM workflow_templates WHERE name = 'mine'`).get()).toEqual({
      description: 'A template of my own',
    });

    // The working tables it needed are gone.
    expect(sqlite.prepare(`SELECT name FROM sqlite_temp_master WHERE name LIKE 'status_migration_%'`).all()).toEqual(
      [],
    );
  });

  it('shares one order among the projects that use a workflow, and gives a project that owns another its own', () => {
    migrateWith(foldersUpTo(11));
    addProject('root');
    addProject('override', 'root');
    addProject('inheriting', 'override');
    addWorkflow('rootFlow', 'root');
    addWorkflow('firstFlow', 'override');
    addWorkflow('secondFlow', 'override');
    addItem({ id: 'inRoot', project_id: 'root', created_at: 1 });
    addItem({ id: 'inOverride', project_id: 'override', created_at: 2 });
    addItem({ id: 'inInheriting', project_id: 'inheriting', created_at: 3 });
    addItem({ id: 'inRoot2', project_id: 'root', created_at: 4 });

    migrateWith(foldersUpTo(12));

    // `override` and `inheriting` share one workflow's order and `root` has another's.
    expect(['inRoot', 'inRoot2'].map(id => itemRow(id).position)).toEqual([1, 2]);
    expect(['inOverride', 'inInheriting'].map(id => itemRow(id).position)).toEqual([1, 2]);
  });

  it('STAT-9.6: an entry recorded before items had a status reads as it was recorded', () => {
    migrateWith(foldersUpTo(11));
    addProject('P1');
    addWorkflow('W1', 'P1');
    addPhase('todo1', 'W1', 1);
    addPhase('doing1', 'W1', 2);
    addItem({ id: 'item', project_id: 'P1', workphase_id: 'doing1', position: 1 });
    // As the code before the status model recorded them: both as 'status_change', the creation with the
    // workphase it started in, and the move with the two it went between.
    const creation = {
      id: 'creation',
      item_id: 'item',
      type: 'status_change',
      content: 'Created',
      metadata: JSON.stringify({ workphaseId: 'todo1' }),
      created_at: 1,
    };
    const move = {
      id: 'move',
      item_id: 'item',
      type: 'status_change',
      content: 'Moved from "Todo" to "Doing"',
      metadata: JSON.stringify({ fromWorkphaseId: 'todo1', toWorkphaseId: 'doing1' }),
      created_at: 2,
    };
    insert('activity_log', creation);
    insert('activity_log', move);
    const entries = () =>
      sqlite
        .prepare(
          `SELECT id, item_id, type, content, metadata, created_at FROM activity_log WHERE item_id = 'item' ORDER BY created_at`,
        )
        .all();
    expect(entries()).toEqual([creation, move]);

    migrateWith(foldersUpTo(12));

    // Each entry is as it was recorded, and none was rewritten into an entry of the status a write records now.
    expect(entries()).toEqual([creation, move]);
    expect(sqlite.prepare(`SELECT COUNT(*) AS n FROM activity_log WHERE type = 'item_status_change'`).get()).toEqual({
      n: 0,
    });
  });

  it('applies to a database with no rows, and leaves every later insert a Backlog item', () => {
    migrateWith(foldersUpTo(12));

    addItem({ id: 'later' });
    expect(itemRow('later').status).toBe('backlog');
    expect(
      (sqlite.prepare(`PRAGMA table_info('items')`).all() as { name: string; notnull: number }[]).find(
        column => column.name === 'status',
      ),
    ).toMatchObject({ notnull: 1 });
  });
});

describe('migration 0013: a Free Done item holds no position', () => {
  it('drops the position every Free Done row holds, and leaves an Attached child and every other row as it was', () => {
    migrateWith(foldersUpTo(11));
    addProject('P1');
    addWorkflow('W1', 'P1');
    addPhase('todo1', 'W1', 1);
    addPhase('done1', 'W1', 2, 1);
    // Filed in the terminal phase with a position, so 0012 makes each Free one Done with its position kept: a
    // top-level item, and a child that isn't attached.
    addItem({ id: 'done', project_id: 'P1', workphase_id: 'done1', position: 3, completed_at: 500, updated_at: 900 });
    addItem({ id: 'active', project_id: 'P1', workphase_id: 'todo1', position: 2 });
    addItem({ id: 'freeChild', parent_id: 'active', project_id: 'P1', workphase_id: 'done1', position: 4 });
    addItem({
      id: 'stubOfDone',
      parent_id: 'done',
      project_id: 'P1',
      workphase_id: 'done1',
      position: 1,
      is_attached: 1,
    });
    migrateWith(foldersUpTo(12));
    // An Attached child whose own status is Done, holding its place among its siblings.
    addItem({ id: 'attachedDone', parent_id: 'done', project_id: 'P1', position: 2, is_attached: 1, status: 'done' });
    const ids = ['done', 'freeChild', 'attachedDone', 'stubOfDone', 'active'];
    expect(statusAndPosition(ids)).toEqual({
      done: { status: 'done', position: 3 },
      freeChild: { status: 'done', position: 4 },
      attachedDone: { status: 'done', position: 2 },
      stubOfDone: { status: 'active', position: 1 },
      active: { status: 'active', position: 2 },
    });

    migrateWith(foldersUpTo(13));

    expect(statusAndPosition(ids)).toEqual({
      done: { status: 'done', position: null },
      freeChild: { status: 'done', position: null },
      attachedDone: { status: 'done', position: 2 },
      stubOfDone: { status: 'active', position: 1 },
      active: { status: 'active', position: 2 },
    });
    // Only the position moved: the completion time, the workphase and the update time stay.
    expect(itemRow('done')).toMatchObject({ completedAt: 500, workphaseId: 'done1', updatedAt: 900 });
  });
});

describe('migrations 0014 and 0015: a saved Tracking choice, and a Free item outside every workflow holds no place', () => {
  const placeAndTracking = (ids: string[]) =>
    Object.fromEntries(
      ids.map(id => [
        id,
        sqlite
          .prepare(
            `SELECT workphase_id AS workphaseId, position, tracking_mode AS trackingMode, updated_at AS updatedAt
             FROM items WHERE id = ?`,
          )
          .get(id),
      ]),
    );

  it('saves every row as Workflow, and clears the workphase and position of each Free row no workflow orders', () => {
    migrateWith(foldersUpTo(13));
    // P1 owns W1, and P1c inherits it; P0 uses no workflow, nor does its child P0c.
    addProject('P1');
    addProject('P1c', 'P1');
    addProject('P0');
    addProject('P0c', 'P0');
    addWorkflow('W1', 'P1');
    addPhase('todo1', 'W1', 1);
    // In a workflow, own or inherited: kept.
    addItem({ id: 'inOwn', project_id: 'P1', status: 'active', workphase_id: 'todo1', position: 1, updated_at: 5 });
    addItem({ id: 'inInherited', project_id: 'P1c', status: 'backlog', position: 2, updated_at: 5 });
    // In no workflow: a top-level Active row holding W1's workphase, a Backlog row, a child that isn't attached, a
    // row in the child project, a parentless row holding the attachment flag (Free, as no parent attaches it), and a
    // row with no project.
    addItem({ id: 'active0', project_id: 'P0', status: 'active', workphase_id: 'todo1', position: 3, updated_at: 5 });
    addItem({ id: 'backlog0', project_id: 'P0', status: 'backlog', position: 4, updated_at: 5 });
    addItem({ id: 'free0', parent_id: 'active0', project_id: 'P0', status: 'active', position: 5, updated_at: 5 });
    addItem({ id: 'child0', project_id: 'P0c', status: 'active', workphase_id: 'todo1', updated_at: 5 });
    addItem({ id: 'flagged0', project_id: 'P0', status: 'backlog', position: 6, is_attached: 1, updated_at: 5 });
    addItem({ id: 'noProject', status: 'active', position: 7, updated_at: 5 });
    // An Attached child keeps its place among its siblings, in no workflow as in one.
    addItem({ id: 'stub0', parent_id: 'active0', project_id: 'P0', status: 'active', position: 1, is_attached: 1 });
    // Already holding neither: nothing to clear.
    addItem({ id: 'done0', project_id: 'P0', status: 'done', completed_at: 9, updated_at: 5 });

    migrateWith(foldersUpTo(15));

    const workflow = (workphaseId: string | null, position: number | null) => ({
      workphaseId,
      position,
      trackingMode: 'workflow',
    });
    expect(
      placeAndTracking([
        'inOwn',
        'inInherited',
        'active0',
        'backlog0',
        'free0',
        'child0',
        'flagged0',
        'noProject',
        'stub0',
        'done0',
      ]),
    ).toMatchObject({
      inOwn: workflow('todo1', 1),
      inInherited: workflow(null, 2),
      active0: workflow(null, null),
      backlog0: workflow(null, null),
      free0: workflow(null, null),
      child0: workflow(null, null),
      flagged0: workflow(null, null),
      noProject: workflow(null, null),
      stub0: workflow(null, 1),
      done0: workflow(null, null),
    });
    // Only the workphase and the position moved: the status, the completion time and the update time stay.
    expect(itemRow('active0')).toMatchObject({ status: 'active', updatedAt: 5 });
    expect(itemRow('done0')).toMatchObject({ status: 'done', completedAt: 9, updatedAt: 5 });
  });

  it('leaves every later insert saved as Workflow, and refuses a row with no choice', () => {
    migrateWith(foldersUpTo(15));

    addItem({ id: 'later' });
    expect(sqlite.prepare(`SELECT tracking_mode AS t FROM items WHERE id = 'later'`).get()).toEqual({ t: 'workflow' });
    expect(() => addItem({ id: 'none', tracking_mode: null } as LegacyItem)).toThrow(/NOT NULL/);
  });
});
