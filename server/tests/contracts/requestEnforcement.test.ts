// Checks that routes refuse the number 7 for fields whose request schemas reject it, with a 400 naming
// the field. This probes every currently constrained field in the listed create and edit schemas.
// Fields accepting 7, including `z.unknown()` fields and numeric fields, are skipped; the probe must
// be extended to cover a constrained field that accepts 7.

import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { contractSchemas } from '../../src/schemas/openapi.js';
import { itemCreateSchema, itemUpdateSchema } from '../../src/schemas/items.js';
import { projectCreateSchema, projectUpdateSchema } from '../../src/schemas/projects.js';
import { workflowCreateSchema } from '../../src/schemas/workflows.js';
import { agentCreateSchema, agentUpdateSchema } from '../../src/schemas/agents.js';
import { itemTypeUpdateSchema } from '../../src/schemas/itemTypes.js';
import { workphaseCreateSchema, workphaseReorderSchema } from '../../src/schemas/workphases.js';
import { boardCreateSchema } from '../../src/schemas/boards.js';
import { columnCreateSchema, columnReorderSchema } from '../../src/schemas/columns.js';
import type { FixtureIds } from './compatibilityCases.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';
import { connect } from '../http.js';

type Requests = {
  schemaName:
    | 'ItemCreate'
    | 'ItemUpdate'
    | 'ProjectCreate'
    | 'ProjectUpdate'
    | 'WorkflowCreate'
    | 'WorkphaseCreate'
    | 'WorkphaseReorder'
    | 'BoardCreate'
    | 'ColumnCreate'
    | 'ColumnReorder'
    | 'AgentCreate'
    | 'AgentUpdate'
    | 'ItemTypeUpdate';
  fields: string[];
  method: 'post' | 'put' | 'patch';
  path: (ids: FixtureIds) => string;
  /** A body that reaches the shape check of the field under test, to put the mistyped field in. */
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
  {
    schemaName: 'WorkflowCreate',
    fields: Object.keys(workflowCreateSchema.shape),
    method: 'post',
    path: () => '/api/workflows',
    base: ids => ({ name: 'New', projectId: ids.movingProject }),
  },
  {
    schemaName: 'WorkphaseCreate',
    fields: Object.keys(workphaseCreateSchema.shape),
    method: 'post',
    path: () => '/api/workphases',
    base: ids => ({ name: 'New', workflowId: ids.workflow }),
  },
  {
    schemaName: 'WorkphaseReorder',
    fields: Object.keys(workphaseReorderSchema.shape),
    method: 'patch',
    path: () => '/api/workphases/reorder',
    base: () => ({ workphaseOrders: [] }),
  },
  {
    schemaName: 'BoardCreate',
    fields: Object.keys(boardCreateSchema.shape),
    method: 'post',
    path: () => '/api/boards',
    base: ids => ({ name: 'New', workflowId: ids.workflow }),
  },
  {
    // Every reference's shape is read before any lookup, so ids that name no row stand in for the rest.
    schemaName: 'ColumnCreate',
    fields: Object.keys(columnCreateSchema.shape),
    method: 'post',
    path: () => '/api/columns',
    base: () => ({ boardId: 'a', startWorkphaseId: 'b', endWorkphaseId: 'c' }),
  },
  {
    schemaName: 'ColumnReorder',
    fields: Object.keys(columnReorderSchema.shape),
    method: 'patch',
    path: () => '/api/columns/reorder',
    base: () => ({ columnOrders: [] }),
  },
  {
    // A body that names the three required fields, since they are checked before the surface.
    schemaName: 'AgentCreate',
    fields: Object.keys(agentCreateSchema.shape),
    method: 'post',
    path: () => '/api/agents',
    base: () => ({ name: 'New', claudeProjectId: 'project-1', surface: 'chat' }),
  },
  {
    schemaName: 'AgentUpdate',
    fields: Object.keys(agentUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/agents/${ids.agent}`,
    base: () => ({}),
  },
  {
    schemaName: 'ItemTypeUpdate',
    fields: Object.keys(itemTypeUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/item-types/${ids.itemType}`,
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
        const call = connect(app)[method](path(ids));
        const response = await call.send({ ...base(ids), [field]: 7 });
        const where = `${schemaName}.${field} mistyped as a number: ${JSON.stringify(response.body)}`;
        expect(response.status, where).toBe(400);
        // The refusal names the field, so an unrelated earlier 400 can't stand in for the route reading it.
        expect(response.body.error, where).toContain(field);
      }
    });
  }
});
