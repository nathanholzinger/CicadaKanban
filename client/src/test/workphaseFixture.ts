// makeWorkphase: the one Workphase factory for tests, so a field added to `Workphase` lands here and nowhere
// else. A workphase of workflow `wf` named after its id, at position 1, that triggers no notification;
// override whatever the case is about.

import type { Workphase } from '../types';

export function makeWorkphase(id: string, overrides: Partial<Workphase> = {}): Workphase {
  return {
    id,
    workflowId: 'wf',
    name: id,
    position: 1,
    triggersNotification: 0,
    createdAt: 0,
    ...overrides,
  };
}
