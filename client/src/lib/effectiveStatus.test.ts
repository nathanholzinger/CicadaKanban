import { describe, expect, it } from 'vitest';
import type { ItemStatus } from '../types';
import { cardCheckOf, effectiveStatusOf, laterStatus, stubCheckOf, type StatusLink } from './effectiveStatus';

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

describe('stubCheckOf', () => {
  // Card A Active with Stubs S (active) and U (done); Card K Backlog with Stubs K1 (backlog) and K2 (done);
  // Card D Done with Stub D1 (backlog).
  const linkOf = tree({
    A: free('active'),
    S: attached('active', 'A'),
    U: attached('done', 'A'),
    K: free('backlog'),
    K1: attached('backlog', 'K'),
    K2: attached('done', 'K'),
    D: free('done'),
    D1: attached('backlog', 'D'),
  });

  it('is unchecked when the Stub reads Backlog or Active, and a click sets it Done', () => {
    expect(stubCheckOf('S', linkOf)).toEqual({ checked: false, canChange: true, sets: 'done' });
    expect(stubCheckOf('K1', linkOf)).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('is checked when the Stub reads Done, and a click sets it to its parent’s effective status', () => {
    expect(stubCheckOf('U', linkOf)).toEqual({ checked: true, canChange: true, sets: 'active' });
    expect(stubCheckOf('K2', linkOf)).toEqual({ checked: true, canChange: true, sets: 'backlog' });
  });

  it('reads the parent’s effective status, not its own, for a Stub under a Stub', () => {
    const nested = tree({ A: free('active'), T: attached('backlog', 'A'), T1: attached('done', 'T') });
    expect(stubCheckOf('T1', nested)).toEqual({ checked: true, canChange: true, sets: 'active' });

    const tChecked = tree({ A: free('active'), T: attached('done', 'A'), T1: attached('backlog', 'T') });
    expect(stubCheckOf('T1', tChecked)).toEqual({ checked: true, canChange: false, sets: 'done' });
  });

  it('is checked and can’t be changed under a parent whose effective status is Done', () => {
    expect(stubCheckOf('D1', linkOf)).toEqual({ checked: true, canChange: false, sets: 'done' });
  });

  it('has no check for a Free item, an id it does not know, or a Stub whose parent it does not know', () => {
    expect(stubCheckOf('A', linkOf)).toBeUndefined();
    expect(stubCheckOf('nobody', linkOf)).toBeUndefined();
    expect(stubCheckOf('C', tree({ C: attached('active', 'missing') }))).toBeUndefined();
  });
});

describe('cardCheckOf', () => {
  // Free K Backlog, Q Active and D Done, Q and D each with a Stub; the Card's box reads none of its Stubs.
  const linkOf = tree({
    K: free('backlog'),
    Q: free('active'),
    Q1: attached('done', 'Q'),
    D: free('done'),
    D1: attached('backlog', 'D'),
  });

  it('is unchecked when the Card reads Backlog or Active, and a click sets it Done', () => {
    expect(cardCheckOf('K', linkOf)).toEqual({ checked: false, canChange: true, sets: 'done' });
    expect(cardCheckOf('Q', linkOf)).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('is checked when the Card reads Done, and a click sets it Active, never Backlog', () => {
    expect(cardCheckOf('D', linkOf)).toEqual({ checked: true, canChange: true, sets: 'active' });
  });

  it('reads the Card’s own status, whatever its parent’s', () => {
    const detached = tree({ P: free('done'), X: free('active', 'P') });
    expect(cardCheckOf('X', detached)).toEqual({ checked: false, canChange: true, sets: 'done' });
  });

  it('has no check for an Attached item, or an id it does not know', () => {
    expect(cardCheckOf('Q1', linkOf)).toBeUndefined();
    expect(cardCheckOf('nobody', linkOf)).toBeUndefined();
  });
});
