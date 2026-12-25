// Characterizes the notification list and read routes with exact response and database-change snapshots, taken before they were
// registered in the contract (M4 Batch 2). Its snapshot is separate from the other corpora's, whose
// entries stay as they are. The responses meet the contract document in `apiContracts.test.ts`, where
// these cases join the response-conformance loop.

import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { notificationCases } from './notificationCases.js';
import { captureCompatibilityCase, createCompatibilityFixture } from './compatibilityHarness.js';

describe('notification compatibility corpus', () => {
  it('names every case once, since a name is its snapshot key', () => {
    const names = notificationCases.map(example => example.name);
    expect(new Set(names).size).toBe(names.length);
  });

  for (const example of notificationCases) {
    // check-docs-ignore-next-line test-title -- the title is the corpus entry's name, which keys its snapshot
    it(example.name, async () => {
      const fixture = await createCompatibilityFixture(example.fixture);
      const result = await captureCompatibilityCase(app, example, fixture);
      expect(result).toMatchSnapshot();
    });
  }
});
