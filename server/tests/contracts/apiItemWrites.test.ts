// Characterizes the item create, edit, comment and delete routes with exact response and
// database-change snapshots, taken before their checks moved to schemas (M2 Batch 1). Its snapshot
// is separate from the move/detail/workflow corpus's, whose entries stay as they are. The
// responses aren't checked against the contract document yet: these operations have no schema
// until Batch 2 registers them, and the same cases then join that check.

import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { itemWriteCases } from './itemWriteCases.js';
import { captureCompatibilityCase, createCompatibilityFixture } from './compatibilityHarness.js';

describe('item write compatibility corpus', () => {
  it('names every case once, since a name is its snapshot key', () => {
    const names = itemWriteCases.map(example => example.name);
    expect(new Set(names).size).toBe(names.length);
  });

  for (const example of itemWriteCases) {
    it(example.name, async () => {
      const fixture = await createCompatibilityFixture(example.fixture);
      const result = await captureCompatibilityCase(app, example, fixture);
      expect(result).toMatchSnapshot();
    });
  }
});
