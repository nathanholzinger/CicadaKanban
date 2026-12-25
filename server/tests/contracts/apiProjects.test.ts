// Characterizes the project collection, detail, depth-cap, create, edit and delete routes with exact
// response and database-change snapshots, taken before their handlers changed (M2 Batch 3). Its
// snapshot is separate from the other corpora's. The responses meet the contract document in
// `apiContracts.test.ts`, where these cases join the response-conformance loop.

import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { projectWriteCases } from './projectWriteCases.js';
import { captureCompatibilityCase, createCompatibilityFixture } from './compatibilityHarness.js';

describe('project compatibility corpus', () => {
  it('names every case once, since a name is its snapshot key', () => {
    const names = projectWriteCases.map(example => example.name);
    expect(new Set(names).size).toBe(names.length);
  });

  for (const example of projectWriteCases) {
    // check-docs-ignore-next-line test-title -- the title is the corpus entry's name, which keys its snapshot
    it(example.name, async () => {
      const fixture = await createCompatibilityFixture(example.fixture);
      const result = await captureCompatibilityCase(app, example, fixture);
      expect(result).toMatchSnapshot();
    });
  }
});
