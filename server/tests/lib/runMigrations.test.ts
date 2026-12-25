// What start-up does to rows after the migrations: `runMigrations` moves a workflow with no project, and the
// items with no project beside it, into a "Default Project". An item with no project is a state a write can
// make, so it has to survive every start after the one that did.

import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '../../src/db/index.js';
import { items, projects, workflows } from '../../src/db/schema.js';
import { runMigrations } from '../../src/db/runMigrations.js';

function addProjectlessItem(id: string) {
  db.insert(items).values({ id, title: id, projectId: null, isAttached: 0, createdAt: 1, updatedAt: 1 }).run();
}
const projectOf = (id: string) => db.select().from(items).where(eq(items.id, id)).get()!.projectId;

describe('runMigrations', () => {
  it('leaves an item with no project without one', () => {
    addProjectlessItem('standalone');

    runMigrations();

    expect(projectOf('standalone')).toBeNull();
    expect(db.select().from(projects).where(eq(projects.name, 'Default Project')).all()).toEqual([]);
  });

  it('homes the items and the workflow of a database from before projects once, and leaves a later item with none alone', () => {
    db.insert(workflows)
      .values({ id: 'legacy-flow', projectId: null, name: 'Legacy', createdAt: 1, updatedAt: 1 })
      .run();
    addProjectlessItem('legacy-item');

    runMigrations();

    const [defaultProject] = db.select().from(projects).where(eq(projects.name, 'Default Project')).all();
    expect(defaultProject).toBeDefined();
    expect(db.select().from(workflows).where(eq(workflows.id, 'legacy-flow')).get()!.projectId).toBe(defaultProject.id);
    expect(projectOf('legacy-item')).toBe(defaultProject.id);

    addProjectlessItem('later-item');
    runMigrations();

    expect(projectOf('later-item')).toBeNull();
    expect(projectOf('legacy-item')).toBe(defaultProject.id);
  });
});
