import { describe, it, expect } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '../../src/db/index.js';
import { items } from '../../src/db/schema.js';
import { attachedChildSql, isAttachedChild } from '../../src/lib/attachedChild.js';
import { createItem, createProject, getRow } from '../fixtures.js';

describe('isAttachedChild', () => {
  it('is true only with the flag and a parent', () => {
    expect(isAttachedChild({ isAttached: true, parentId: 'p1' })).toBe(true);
    expect(isAttachedChild({ isAttached: 1, parentId: 'p1' })).toBe(true);
    expect(isAttachedChild({ isAttached: false, parentId: 'p1' })).toBe(false);
    expect(isAttachedChild({ isAttached: 0, parentId: 'p1' })).toBe(false);
    expect(isAttachedChild({ isAttached: true, parentId: null })).toBe(false);
    expect(isAttachedChild({ isAttached: 1, parentId: null })).toBe(false);
  });

  it('agrees with attachedChildSql on every combination of flag and parent', async () => {
    const project = await createProject();
    const parent = await createItem({ projectId: project.id, title: 'Parent' });
    const attached = await createItem({ projectId: project.id, parentId: parent.id, title: 'Attached' });
    const detached = await createItem({
      projectId: project.id,
      parentId: parent.id,
      isAttached: false,
      title: 'Detached',
    });
    const topLevel = await createItem({ projectId: project.id, title: 'Top level' });
    // The API never stores the flag without a parent, so the one row that does is written directly.
    const flagOnly = await createItem({ projectId: project.id, title: 'Flag only' });
    db.update(items).set({ isAttached: 1 }).where(eq(items.id, flagOnly.id)).run();

    const ids = [parent.id, attached.id, detached.id, topLevel.id, flagOnly.id];
    const matched = new Set(
      db
        .select({ id: items.id })
        .from(items)
        .where(attachedChildSql)
        .all()
        .map(row => row.id),
    );
    for (const id of ids) {
      expect(matched.has(id), id).toBe(isAttachedChild(getRow(id)));
    }
    expect(matched.has(attached.id)).toBe(true);
    expect(matched.has(flagOnly.id)).toBe(false);
  });
});
