// A create and an edit read their fields one at a time, so a field added to a request schema changes the
// contract document whether or not its route reads it. This closes that gap from the schema's side: every
// field a request schema holds to a type must be refused by the real route when it is mistyped. A typed
// field the route never reads answers 2xx or 500 here instead of 400, or a 400 that doesn't name it, and
// fails with its name.
// A field the schema leaves `z.unknown()` (read by truthiness, or stored as it comes) has no type to
// hold and is skipped.

import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { contractSchemas } from '../../src/schemas/openapi.js';
import { itemCreateSchema, itemUpdateSchema } from '../../src/schemas/items.js';
import { projectCreateSchema, projectUpdateSchema } from '../../src/schemas/projects.js';
import type { FixtureIds } from './compatibilityCases.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';

type Requests = {
  schemaName: 'ItemCreate' | 'ItemUpdate' | 'ProjectCreate' | 'ProjectUpdate';
  fields: string[];
  method: 'post' | 'put';
  path: (ids: FixtureIds) => string;
  /** A body the route accepts, to put the mistyped field in. */
  base: (ids: FixtureIds) => Record<string, unknown>;
};
const requests: Requests[] = [
  {
    schemaName: 'ItemCreate',
    fields: Object.keys(itemCreateSchema.shape),
    method: 'post',
    path: () => '/api/items',
    base: ids => ({ projectId: ids.project, title: 'New' }),
  },
  {
    schemaName: 'ItemUpdate',
    fields: Object.keys(itemUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/items/${ids.movingItem}`,
    base: () => ({}),
  },
  {
    schemaName: 'ProjectCreate',
    fields: Object.keys(projectCreateSchema.shape),
    method: 'post',
    path: () => '/api/projects',
    base: () => ({ name: 'New' }),
  },
  {
    schemaName: 'ProjectUpdate',
    fields: Object.keys(projectUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/projects/${ids.movingProject}`,
    base: () => ({}),
  },
];

describe('request schemas and their routes', () => {
  for (const { schemaName, fields, method, path, base } of requests) {
    it(`${schemaName}: every typed field is refused by its route when mistyped`, async () => {
      const { ids } = await createCompatibilityFixture();
      const schema = contractSchemas[schemaName];
      const typed = fields.filter(
        field => !schema.safeParse({ ...base(ids), title: 'New', name: 'New', [field]: 7 }).success,
      );
      expect(typed.length, `${schemaName} has typed fields to check`).toBeGreaterThan(0);
      for (const field of typed) {
        const call = request(app)[method](path(ids));
        const response = await call.send({ ...base(ids), [field]: 7 });
        const where = `${schemaName}.${field} mistyped as a number: ${JSON.stringify(response.body)}`;
        expect(response.status, where).toBe(400);
        // The refusal names the field, so an unrelated earlier 400 can't stand in for the route reading it.
        expect(response.body.error, where).toContain(field);
      }
    });
  }
});
