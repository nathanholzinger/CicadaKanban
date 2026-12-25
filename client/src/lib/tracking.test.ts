import { describe, it, expect } from 'vitest';
import { trackingInEffect } from './tracking';

// The tracking in effect (wiki item-status §2.3): the saved choice of a Free item in a workflow with a workphase,
// and Quick otherwise.
describe('trackingInEffect', () => {
  it('a Free item is tracked by its saved choice while its workflow has a workphase', () => {
    expect(trackingInEffect({ attached: false, trackingMode: 'workflow' }, true)).toBe('workflow');
    expect(trackingInEffect({ attached: false, trackingMode: 'quick' }, true)).toBe('quick');
  });

  it('an Attached item, and any item of a workflow with no workphase, is tracked by Quick whatever it’s saved as', () => {
    expect(trackingInEffect({ attached: true, trackingMode: 'workflow' }, true)).toBe('quick');
    expect(trackingInEffect({ attached: false, trackingMode: 'workflow' }, false)).toBe('quick');
    expect(trackingInEffect({ attached: true, trackingMode: 'quick' }, false)).toBe('quick');
  });
});
