// Checks that routes refuse what wiki api-standards §2.1 and §2.2 say they refuse, on every write: the
// body as a whole, and each field a request schema types. Two probes. The first sends the number 7, and
// `null` for a field that doesn't take it, to every field whose schema rejects it, and expects a 400 naming
// the field; fields accepting the value, such as `z.unknown()` ones (an attachment's metadata), are skipped,
// so the probe covers every typed field of the listed create and edit schemas as they are declared. The
// second sends each operation that takes a body one that isn't an object, an unreadable one and an oversize
// one, to a target that exists and one that doesn't, and expects the answer its rule names and nothing written.

import { describe, expect, it } from 'vitest';
import { app } from '../../src/index.js';
import { contractOperations, contractSchemas, createContractDocument } from '../../src/schemas/openapi.js';
import {
  itemCreateSchema,
  itemMoveFieldsSchema,
  itemUpdateSchema,
  commentCreateSchema,
} from '../../src/schemas/items.js';
import { projectCreateSchema, projectMoveFieldsSchema, projectUpdateSchema } from '../../src/schemas/projects.js';
import { workflowCreateSchema, workflowUpdateSchema } from '../../src/schemas/workflows.js';
import { agentCreateSchema, agentUpdateSchema } from '../../src/schemas/agents.js';
import { itemTypeCreateSchema, itemTypeUpdateSchema } from '../../src/schemas/itemTypes.js';
import { workphaseCreateSchema, workphaseReorderSchema, workphaseUpdateSchema } from '../../src/schemas/workphases.js';
import { boardCreateSchema, boardUpdateSchema } from '../../src/schemas/boards.js';
import { columnCreateSchema, columnReorderSchema, columnUpdateSchema } from '../../src/schemas/columns.js';
import { attachmentCreateSchema } from '../../src/schemas/attachments.js';
import { labelAssignSchema, labelCreateSchema } from '../../src/schemas/labels.js';
import type { FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';
import { createCompatibilityFixture, databaseState } from './compatibilityHarness.js';
import { connect } from '../http.js';

type Requests = {
  schemaName: keyof typeof contractSchemas;
  fields: string[];
  method: 'post' | 'put' | 'patch';
  path: (ids: FixtureIds) => string;
  /** A body that reaches the check of the field under test, to put the mistyped field in. */
  base: (ids: FixtureIds) => Record<string, unknown>;
  fixture?: FixtureVariant;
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
    schemaName: 'ItemMove',
    fields: Object.keys(itemMoveFieldsSchema.shape),
    method: 'patch',
    path: ids => `/api/items/${ids.movingItem}/move`,
    base: ids => ({ workphaseId: ids.todo }),
  },
  {
    schemaName: 'CommentCreate',
    fields: Object.keys(commentCreateSchema.shape),
    method: 'post',
    path: ids => `/api/items/${ids.movingItem}/comments`,
    base: () => ({ content: 'Note' }),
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
    schemaName: 'ProjectMove',
    fields: Object.keys(projectMoveFieldsSchema.shape),
    method: 'patch',
    path: ids => `/api/projects/${ids.movingProject}/move`,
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
    schemaName: 'WorkflowUpdate',
    fields: Object.keys(workflowUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/workflows/${ids.workflow}`,
    base: () => ({}),
  },
  {
    schemaName: 'WorkphaseCreate',
    fields: Object.keys(workphaseCreateSchema.shape),
    method: 'post',
    path: () => '/api/workphases',
    base: ids => ({ name: 'New', workflowId: ids.workflow }),
  },
  {
    schemaName: 'WorkphaseUpdate',
    fields: Object.keys(workphaseUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/workphases/${ids.todo}`,
    base: () => ({}),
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
    schemaName: 'BoardUpdate',
    fields: Object.keys(boardUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/boards/${ids.board}`,
    base: () => ({}),
    fixture: 'board-columns',
  },
  {
    // A column on a board with no column, over a workphase it can take: the checks after the references
    // read the type of the name and the display mode, so the base has to reach them.
    schemaName: 'ColumnCreate',
    fields: Object.keys(columnCreateSchema.shape),
    method: 'post',
    path: () => '/api/columns',
    base: ids => ({ boardId: ids.emptyBoard, startWorkphaseId: ids.todo, endWorkphaseId: ids.todo }),
    fixture: 'board-columns',
  },
  {
    schemaName: 'ColumnUpdate',
    fields: Object.keys(columnUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/columns/${ids.workColumn}`,
    base: () => ({}),
    fixture: 'board-columns',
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
    schemaName: 'ItemTypeCreate',
    fields: Object.keys(itemTypeCreateSchema.shape),
    method: 'post',
    path: () => '/api/item-types',
    base: () => ({ name: 'New' }),
  },
  {
    schemaName: 'ItemTypeUpdate',
    fields: Object.keys(itemTypeUpdateSchema.shape),
    method: 'put',
    path: ids => `/api/item-types/${ids.itemType}`,
    base: () => ({}),
  },
  {
    schemaName: 'AttachmentCreate',
    fields: Object.keys(attachmentCreateSchema.shape),
    method: 'post',
    path: ids => `/api/attachments/item/${ids.movingItem}`,
    base: () => ({ type: 'link', label: 'A link' }),
  },
  {
    schemaName: 'LabelCreate',
    fields: Object.keys(labelCreateSchema.shape),
    method: 'post',
    path: () => '/api/labels',
    base: () => ({ name: 'New label', color: '#112233' }),
  },
  {
    schemaName: 'LabelAssign',
    fields: Object.keys(labelAssignSchema.shape),
    method: 'post',
    path: ids => `/api/labels/item/${ids.movingItem}`,
    base: ids => ({ labelId: ids.secondLabel }),
    fixture: 'labels',
  },
];

// The names a schema's properties go by in the contract document, through the references and the unions an
// intersection or a branch is written with.
type DocumentSchema = { properties?: Record<string, unknown>; $ref?: string } & {
  allOf?: DocumentSchema[];
  anyOf?: DocumentSchema[];
  oneOf?: DocumentSchema[];
};
const documentSchemas = createContractDocument().components.schemas as Record<string, DocumentSchema>;
function propertyNames(schema: DocumentSchema): string[] {
  const referenced = schema.$ref ? documentSchemas[schema.$ref.replace('#/components/schemas/', '')] : undefined;
  return [
    ...Object.keys(schema.properties ?? {}),
    ...[...(schema.allOf ?? []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? [])].flatMap(propertyNames),
    ...(referenced ? propertyNames(referenced) : []),
  ];
}

describe('the list holds every request schema the contract takes', () => {
  it('names the schema of each operation that takes a body, and each entry is one of them', () => {
    const taken = contractOperations.filter(operation => operation.body).map(operation => operation.body);
    expect([...new Set(requests.map(request => request.schemaName))].sort()).toEqual([...new Set(taken)].sort());
  });

  it("holds each entry's fields to the properties its named schema has in the contract", () => {
    for (const { schemaName, fields } of requests) {
      const properties = propertyNames(documentSchemas[schemaName]);
      expect(properties.length, schemaName).toBeGreaterThan(0);
      expect(
        fields.filter(field => !properties.includes(field)),
        `${schemaName}: fields the contract's schema doesn't have`,
      ).toEqual([]);
    }
  });
});

describe('request schemas and their routes', () => {
  for (const { schemaName, fields, method, path, base, fixture } of requests) {
    for (const [wrong, probe] of [
      ['a number', 7],
      ['null', null],
    ] as const) {
      it(`${schemaName}: every field that refuses ${wrong} is refused by its route when sent it`, async () => {
        const { ids } = await createCompatibilityFixture(fixture);
        const schema = contractSchemas[schemaName];
        const typed = fields.filter(
          field => !schema.safeParse({ ...base(ids), title: 'New', name: 'New', [field]: probe }).success,
        );
        expect(typed.length, `${schemaName} has fields that refuse ${wrong}`).toBeGreaterThan(0);
        for (const field of typed) {
          const call = connect(app)[method](path(ids));
          const response = await call.send({ ...base(ids), [field]: probe });
          const where = `${schemaName}.${field} sent as ${wrong}: ${JSON.stringify(response.body)}`;
          expect(response.status, where).toBe(400);
          // The refusal names the field, so an unrelated earlier 400 can't stand in for the route reading it.
          expect(response.body.error, where).toContain(field);
        }
      });
    }
  }
});

// The target each operation's path names, by what it is a path of. An id that names no row stands in for a
// target that doesn't exist: the body is refused first either way (wiki api-standards §7).
const targets: [prefix: string, fixture: FixtureName][] = [
  ['/api/items', 'movingItem'],
  ['/api/projects', 'movingProject'],
  ['/api/workflows', 'workflow'],
  ['/api/workphases', 'todo'],
  ['/api/boards', 'board'],
  ['/api/columns', 'workColumn'],
  ['/api/agents', 'agent'],
  ['/api/item-types', 'itemType'],
  ['/api/attachments/item', 'movingItem'],
  ['/api/labels/item', 'movingItem'],
];
const pathOf = (template: string, ids: FixtureIds, exists: boolean) => {
  const target = targets.find(([prefix]) => template.startsWith(prefix))?.[1];
  return template.replace(/\{[^}]+\}/g, () => (exists && target ? ids[target] : 'missing'));
};
const bodyBearing = contractOperations.filter(operation => operation.body);
const OBJECT_BODY = { error: 'Request body must be a JSON object' };

describe('the body as a whole, on every operation that takes one (wiki api-standards §2.1)', () => {
  it("registers the parser's 400 and 413 on each", () => {
    expect(bodyBearing.length).toBeGreaterThan(20);
    for (const { method, path, responses } of bodyBearing) {
      expect(Object.keys(responses), `${method} ${path}`).toEqual(expect.arrayContaining(['400', '413']));
    }
  });

  for (const exists of [true, false]) {
    it(`refuses a body that isn't an object or can't be read, before the target (${exists ? 'a target that exists' : 'no such target'}), and writes nothing`, async () => {
      const fixture = await createCompatibilityFixture('board-columns');
      for (const { method, path: template } of bodyBearing) {
        const path = pathOf(template, fixture.ids, exists);
        const send = (raw?: string) => {
          const call = connect(app)[method as 'post' | 'put' | 'patch'](path);
          return raw === undefined ? call : call.set('Content-Type', 'application/json').send(raw);
        };
        const attempts: [string, Awaited<ReturnType<typeof send>>][] = [
          ['no body', await send()],
          ['an array', await send('[]')],
          ['an array of objects', await send('[{"name":"x","title":"x"}]')],
          ['JSON null', await send('null')],
          ['a JSON string', await send('"text"')],
          ['a JSON number', await send('7')],
          ['malformed JSON', await send('{')],
        ];
        for (const [what, response] of attempts) {
          const where = `${method} ${path} with ${what}: ${JSON.stringify(response.body)}`;
          expect(response.status, where).toBe(400);
          expect(response.body, where).toEqual(OBJECT_BODY);
          expect(databaseState(), where).toEqual(fixture.before);
        }
      }
    });

    it(`answers the parser's 413 to a body over the size limit (${exists ? 'a target that exists' : 'no such target'}), and writes nothing`, async () => {
      const fixture = await createCompatibilityFixture('board-columns');
      const oversize = JSON.stringify({ filler: 'x'.repeat(200 * 1024) });
      for (const { method, path: template } of bodyBearing) {
        const path = pathOf(template, fixture.ids, exists);
        const call = connect(app)[method as 'post' | 'put' | 'patch'](path);
        const response = await call.set('Content-Type', 'application/json').send(oversize);
        const where = `${method} ${path}: ${JSON.stringify(response.body).slice(0, 200)}`;
        expect(response.status, where).toBe(413);
        expect(typeof response.body.error, where).toBe('string');
        expect(databaseState(), where).toEqual(fixture.before);
      }
    });
  }
});
