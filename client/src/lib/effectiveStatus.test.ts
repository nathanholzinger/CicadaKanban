import { describe, expect, it } from 'vitest';
import type { ItemStatus } from '../types';
import { effectiveStatusOf, laterStatus, type StatusLink } from './effectiveStatus';

// A tree as the walk reads it: each id's status, parent and whether it follows that parent.
const tree = (links: Record<string, StatusLink>) => (id: string) => links[id];
const free = (status: ItemStatus, parentId: string | null = null): StatusLink => ({
  status,
  parentId,
  attached: false,
});
const attached = (status: ItemStatus, parentId: string): StatusLink => ({ status, parentId, attached: true });

describe('laterStatus', () => {
  it('takes the later of two statuses, in the order Backlog, Active, Done', () => {
    expect(laterStatus('backlog', 'active')).toBe('active');
    expect(laterStatus('done', 'active')).toBe('done');
    expect(laterStatus('active', 'backlog')).toBe('active');
    expect(laterStatus('backlog', 'backlog')).toBe('backlog');
  });
});

describe('effectiveStatusOf', () => {
  it('reads a Free item by its own status, whatever its parent’s', () => {
    const linkOf = tree({ P: free('done'), F: free('backlog', 'P') });

    expect(effectiveStatusOf('F', linkOf)).toBe('backlog');
  });

  it('reads an Attached item by the later of its own status and each ancestor’s, up to the first Free one', () => {
    const linkOf = tree({
      P: free('done'),
      C: attached('backlog', 'P'),
      G: attached('active', 'C'),
      K: free('active'),
      K1: attached('backlog', 'K'),
      K2: attached('done', 'K'),
    });

    expect(effectiveStatusOf('C', linkOf)).toBe('done');
    expect(effectiveStatusOf('G', linkOf)).toBe('done');
    expect(effectiveStatusOf('K1', linkOf)).toBe('active');
    expect(effectiveStatusOf('K2', linkOf)).toBe('done');
  });

  it('stops at the first Free ancestor, which counts and whose own parent does not', () => {
    const linkOf = tree({ R: free('done'), F: free('backlog', 'R'), C: attached('backlog', 'F') });

    expect(effectiveStatusOf('C', linkOf)).toBe('backlog');
  });

  it('ends the walk at an ancestor it does not know, keeping what it read so far', () => {
    const linkOf = tree({ C: attached('active', 'missing') });

    expect(effectiveStatusOf('C', linkOf)).toBe('active');
  });

  it('ends the walk at an ancestor already walked, so a cycle in the data reads once round', () => {
    const linkOf = tree({ A: attached('backlog', 'B'), B: attached('active', 'A') });

    expect(effectiveStatusOf('A', linkOf)).toBe('active');
  });

  it('knows no status for an id it does not know', () => {
    expect(effectiveStatusOf('nobody', tree({}))).toBeUndefined();
  });
});
