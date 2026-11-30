import { describe, it, expect } from 'vitest';
import { classifyPositionScope } from '../../src/lib/itemPositionScope.js';

describe('classifyPositionScope', () => {
  it('classifies an attached child with a parent as attached-siblings', () => {
    expect(classifyPositionScope({ isAttached: true, parentId: 'p1', status: 'active' }, true)).toBe(
      'attached-siblings',
    );
  });

  it('classifies an attached child as attached-siblings whatever its own status', () => {
    // The attached-siblings branch precedes the status check, so an attached child never falls into
    // 'none' just because it's Done: its scope stays (parentId, isAttached), since an attached child
    // keeps its position.
    expect(classifyPositionScope({ isAttached: true, parentId: 'p1', status: 'done' }, true)).toBe('attached-siblings');
  });

  it('classifies a Free Done item as none (ordered by completedAt)', () => {
    expect(classifyPositionScope({ isAttached: false, parentId: null, status: 'done' }, true)).toBe('none');
  });

  it('classifies a Free item whose project uses no workflow, or that has no project, as none', () => {
    expect(classifyPositionScope({ isAttached: false, parentId: null, status: 'active' }, false)).toBe('none');
    expect(classifyPositionScope({ isAttached: false, parentId: null, status: 'backlog' }, false)).toBe('none');
  });

  it('TC-7.18: classifies a Free Backlog or Active item as workflow, whatever workphase it holds or lacks', () => {
    // The classification reads the project's workflow and the status, never a stored workphase, so an
    // item holding another workflow's workphase, or none, is in its own project's workflow's order.
    expect(classifyPositionScope({ isAttached: false, parentId: null, status: 'active' }, true)).toBe('workflow');
    expect(classifyPositionScope({ isAttached: false, parentId: null, status: 'backlog' }, true)).toBe('workflow');
  });

  it('classifies an attached-but-parentless item as workflow, not attached-siblings', () => {
    expect(classifyPositionScope({ isAttached: true, parentId: null, status: 'active' }, true)).toBe('workflow');
  });
});
