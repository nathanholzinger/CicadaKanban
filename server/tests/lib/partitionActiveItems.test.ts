import { describe, it, expect } from 'vitest';
import { partitionActiveItems } from '../../src/lib/boardContents.js';
import type { TrackingMode } from '../../src/domain/itemStatus.js';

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

// A Free Active item, saved as Workflow unless the row says otherwise.
function active(id: string, workphaseId: string | null, trackingMode: TrackingMode = 'workflow') {
  return { id, workphaseId, trackingMode };
}

describe('partitionActiveItems', () => {
  const phases = [phase('a', 1), phase('b', 2)];

  it('files an item under the workphase it holds, and the rest as invalid', () => {
    const rows = [
      active('i1', 'a'),
      active('i2', 'z'), // not a workphase of this workflow
      active('i3', null),
      active('i4', 'a'),
    ];
    const { byWorkphase, invalid } = partitionActiveItems(phases, rows);
    expect(byWorkphase.get('a')?.map(i => i.id)).toEqual(['i1', 'i4']);
    expect(byWorkphase.has('b')).toBe(false);
    expect(invalid.map(i => i.id)).toEqual(['i2', 'i3']);
  });

  it('leaves every item in exactly one place', () => {
    const rows = [active('i1', 'b'), active('i2', ''), active('i3', 'q'), active('i4', 'b', 'quick')];
    const { byWorkphase, invalid, noWorkphase } = partitionActiveItems(phases, rows);
    const placed = [...byWorkphase.values()].flat().map(i => i.id);
    expect([...placed, ...invalid.map(i => i.id), ...noWorkphase.map(i => i.id)].sort()).toEqual([
      'i1',
      'i2',
      'i3',
      'i4',
    ]);
  });

  it('files an item saved as Quick under the first workphase, whatever workphase it holds', () => {
    const rows = [
      active('q1', null, 'quick'),
      active('q2', 'b', 'quick'),
      active('q3', 'z', 'quick'),
      active('w', 'a'),
    ];
    const { byWorkphase, invalid, noWorkphase } = partitionActiveItems(phases, rows);
    expect(byWorkphase.get('a')?.map(i => i.id)).toEqual(['q1', 'q2', 'q3', 'w']);
    expect(byWorkphase.has('b')).toBe(false);
    expect(invalid).toEqual([]);
    expect(noWorkphase).toEqual([]);
  });

  it('puts every item among the no-workphase ones when the workflow has no workphase, whatever it is saved as', () => {
    const rows = [active('w1', 'a'), active('w2', null), active('q', null, 'quick')];
    const { byWorkphase, invalid, noWorkphase } = partitionActiveItems([], rows);
    expect(byWorkphase.size).toBe(0);
    expect(invalid).toEqual([]);
    expect(noWorkphase.map(i => i.id)).toEqual(['w1', 'w2', 'q']);
  });
});
