import { describe, it, expect } from 'vitest';
import { partitionActiveItems } from '../../src/lib/boardContents.js';

// boardContents.ts::partitionActiveItems over workphases given directly, with no database. The board
// read itself is `tests/contracts/boardContents.test.ts`'s.

function phase(id: string, position: number) {
  return {
    id,
    position,
    name: id,
    workflowId: 'w',
    agentId: null,
    triggersNotification: 0,
    isTerminal: 0,
    createdAt: 0,
  };
}

describe('partitionActiveItems', () => {
  const phases = [phase('a', 1), phase('b', 2)];

  it('files an item under the workphase it holds, and the rest as invalid', () => {
    const active = [
      { id: 'i1', workphaseId: 'a' },
      { id: 'i2', workphaseId: 'z' }, // not a workphase of this workflow
      { id: 'i3', workphaseId: null },
      { id: 'i4', workphaseId: 'a' },
    ];
    const { byWorkphase, invalid } = partitionActiveItems(phases, active);
    expect(byWorkphase.get('a')?.map(i => i.id)).toEqual(['i1', 'i4']);
    expect(byWorkphase.has('b')).toBe(false);
    expect(invalid.map(i => i.id)).toEqual(['i2', 'i3']);
  });

  it('leaves every item in exactly one place', () => {
    const active = [
      { id: 'i1', workphaseId: 'b' },
      { id: 'i2', workphaseId: '' },
      { id: 'i3', workphaseId: 'q' },
    ];
    const { byWorkphase, invalid } = partitionActiveItems(phases, active);
    const placed = [...byWorkphase.values()].flat().map(i => i.id);
    expect([...placed, ...invalid.map(i => i.id)].sort()).toEqual(['i1', 'i2', 'i3']);
  });

  it('puts every item among the invalid ones when the workflow has no workphase', () => {
    const { byWorkphase, invalid } = partitionActiveItems([], [{ id: 'i1', workphaseId: 'a' }]);
    expect(byWorkphase.size).toBe(0);
    expect(invalid.map(i => i.id)).toEqual(['i1']);
  });
});
