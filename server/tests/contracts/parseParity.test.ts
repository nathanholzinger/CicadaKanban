// Bounded JSON-shape probes compare staged parsing with aggregate Zod/emitted acceptance.
// Exact errors, parser exceptions, domain failures and no-write effects remain in HTTP captures.

import * as z from 'zod';
import { describe, expect, it } from 'vitest';
import { contractSchemas, createContractDocument } from '../../src/schemas/openapi.js';
import { parseField } from '../../src/schemas/common.js';
import { itemCreateSchema, itemUpdateSchema, parseHierarchyShape, parseItemMove } from '../../src/schemas/items.js';
import { parseProjectMove, projectCreateSchema, projectUpdateSchema } from '../../src/schemas/projects.js';
import { workflowCreateSchema } from '../../src/schemas/workflows.js';
import { parseReorderOrders } from '../../src/schemas/common.js';
import { workphaseCreateSchema } from '../../src/schemas/workphases.js';
import { boardCreateSchema } from '../../src/schemas/boards.js';
import { columnCreateSchema } from '../../src/schemas/columns.js';
import { agentCreateSchema, agentUpdateSchema } from '../../src/schemas/agents.js';
import { itemTypeUpdateSchema } from '../../src/schemas/itemTypes.js';
import { documentValidator } from '../../../tools/api-contracts/document.js';

const accepts = (schema: z.ZodObject, field: string, value: unknown) =>
  !('error' in parseField(schema, field as never, value, 'refused'));

const values = [null, '', false, true, 0, 'row', 'before', 'after', [], [null], {}];
function probes(fields: string[], bases: Record<string, unknown>[], extraValues: unknown[] = []) {
  const bodies: unknown[] = [[], [null], ...bases];
  for (const base of bases) {
    for (const field of fields)
      for (const value of [...values, ...extraValues]) bodies.push({ ...base, [field]: value });
    for (const [i, first] of fields.entries())
      for (const second of fields.slice(i + 1)) bodies.push({ ...base, [first]: 42, [second]: false });
  }
  return bodies;
}

describe('bounded structural parse parity', () => {
  it('item stages preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const emitted = documentValidator(createContractDocument(), 'ItemMove');
    const bodies = probes(
      ['position', 'parentId', 'isAttached', 'workphaseId', 'anchorId', 'side', 'scopeWorkphaseIds', 'surprise'],
      [{}, { workphaseId: null }, { anchorId: 'row', side: 'after' }],
    );
    expect(bodies).toHaveLength(353);
    for (const body of bodies) {
      const before = structuredClone(body);
      const accepted = contractSchemas.ItemMove.safeParse(body).success;
      expect(!parseItemMove(body).error, JSON.stringify(body)).toBe(accepted);
      expect(emitted(body), JSON.stringify(body)).toBe(accepted);
      expect(body).toEqual(before);
    }
  });

  it('project stages preserve aggregate/document acceptance and refuse an array body', () => {
    const emitted = documentValidator(createContractDocument(), 'ProjectMove');
    const bodies = probes(
      ['position', 'parentId', 'anchorId', 'side', 'prevId', 'surprise'],
      [{}, { parentId: null }, { anchorId: 'row', side: 'after' }],
    );
    expect(bodies).toHaveLength(248);
    for (const body of bodies) {
      const before = structuredClone(body);
      const accepted = contractSchemas.ProjectMove.safeParse(body).success;
      expect(!parseProjectMove(body).error, JSON.stringify(body)).toBe(accepted);
      expect(emitted(body), JSON.stringify(body)).toBe(accepted);
      expect(body).toEqual(before);
    }
    // An array is no longer an empty move: the route refuses it before this reads it (wiki api-standards §2.1).
    expect(parseProjectMove([]).error).toBeDefined();
    for (const missing of [undefined, null]) {
      expect(() => parseItemMove(missing)).toThrow(TypeError);
      expect(() => parseProjectMove(missing)).toThrow(TypeError);
    }
  });

  // A create and an edit read their fields off the body one at a time, at the stage each one's 400
  // comes at, so a field's own parse is compared with the aggregate schema and the emitted document.
  // Object bodies only: the document describes an object, and a route refuses any other body before it
  // reads a field. The hierarchy's row checks are not shape.
  it('item create and edit fields preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const create = Object.keys(itemCreateSchema.shape);
    const update = Object.keys(itemUpdateSchema.shape);
    const stages = [
      {
        name: 'ItemCreate' as const,
        schema: contractSchemas.ItemCreate,
        bodies: probes([...create, 'surprise'], [{ title: 'row' }]).filter(body => !Array.isArray(body)),
        accepts: (body: Record<string, unknown>) =>
          (Object.keys(itemCreateSchema.shape) as (keyof typeof itemCreateSchema.shape)[]).every(field =>
            accepts(itemCreateSchema, field, body[field]),
          ),
      },
      {
        name: 'ItemUpdate' as const,
        schema: contractSchemas.ItemUpdate,
        bodies: probes([...update, 'surprise'], [{}]).filter(body => !Array.isArray(body)),
        accepts: (body: Record<string, unknown>) =>
          !parseHierarchyShape({
            parentId: body.parentId,
            isAttached: body.isAttached,
            workphaseId: body.workphaseId,
            status: body.status,
            trackingMode: body.trackingMode,
          }).error &&
          (['title', 'description', 'assigneeType', 'agentId'] as const).every(field =>
            accepts(itemUpdateSchema, field, body[field]),
          ),
      },
    ];
    expect(stages.map(stage => stage.bodies.length)).toEqual([246, 156]);
    for (const { name, schema, bodies, accepts } of stages) {
      const emitted = documentValidator(createContractDocument(), name);
      for (const body of bodies as Record<string, unknown>[]) {
        const before = structuredClone(body);
        const accepted = schema.safeParse(body).success;
        expect(accepts(body), `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(emitted(body), `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(body).toEqual(before);
      }
    }
  });

  // A project's create and edit are read the same way: every field of the schema is typed, and each is
  // compared. A name must also be a string with something in it, so whitespace-only values are probed
  // too: the pattern the document emits and the `trim()` the route used to run must call the same names blank.
  it('project create and edit fields preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const blank = [' ', ' \t\n', '\u00a0', '\ufeff', ' a '];
    const stages = [
      {
        name: 'ProjectCreate' as const,
        schema: contractSchemas.ProjectCreate,
        fields: projectCreateSchema.shape,
        bodies: probes([...Object.keys(projectCreateSchema.shape), 'surprise'], [{ name: 'row' }], blank),
      },
      {
        name: 'ProjectUpdate' as const,
        schema: contractSchemas.ProjectUpdate,
        fields: projectUpdateSchema.shape,
        bodies: probes([...Object.keys(projectUpdateSchema.shape), 'surprise'], [{}], blank),
      },
    ].map(stage => ({
      ...stage,
      bodies: stage.bodies.filter(body => !Array.isArray(body)) as Record<string, unknown>[],
    }));
    expect(stages.map(stage => stage.bodies.length)).toEqual([112, 71]);
    for (const { name, schema, bodies } of stages) {
      const emitted = documentValidator(createContractDocument(), name);
      const fieldSchema = name === 'ProjectCreate' ? projectCreateSchema : projectUpdateSchema;
      for (const body of bodies) {
        const before = structuredClone(body);
        const accepted = schema.safeParse(body).success;
        const staged = Object.keys(fieldSchema.shape).every(field => accepts(fieldSchema, field, body[field]));
        expect(staged, `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(emitted(body), `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(body).toEqual(before);
      }
    }
    // The staged read agrees with the `trim()` check it replaced, on the whitespace the probes name.
    for (const name of ['', ...blank]) {
      expect(accepts(projectCreateSchema, 'name', name), name).toBe(name.trim() !== '');
    }
  });

  // A workflow's create reads its fields one at a time, so each field's own parse is compared with the
  // aggregate schema and the emitted document. Every field is typed, the name and description as strings
  // and the three references as references; the project is the one a create must name.
  it('workflow create fields preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const fields = Object.keys(workflowCreateSchema.shape);
    const bodies = probes([...fields, 'surprise'], [{ name: 'row', projectId: 'row' }]).filter(
      body => !Array.isArray(body),
    ) as Record<string, unknown>[];
    expect(bodies).toHaveLength(82);
    const emitted = documentValidator(createContractDocument(), 'WorkflowCreate');
    for (const body of bodies) {
      const before = structuredClone(body);
      const accepted = contractSchemas.WorkflowCreate.safeParse(body).success;
      const staged = (fields as (keyof typeof workflowCreateSchema.shape)[]).every(field =>
        accepts(workflowCreateSchema, field, body[field]),
      );
      expect(staged, JSON.stringify(body)).toBe(accepted);
      expect(emitted(body), JSON.stringify(body)).toBe(accepted);
      expect(body).toEqual(before);
    }
  });

  // A workphase's create reads its fields through its schema, the name and its flag as typed fields and the
  // workflow as a reference, so each field's own parse is compared with the aggregate and the document,
  // the way a workflow's is.
  it('workphase create fields preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const fields = Object.keys(workphaseCreateSchema.shape);
    const bodies = probes([...fields, 'surprise'], [{ name: 'row', workflowId: 'row' }]).filter(
      body => !Array.isArray(body),
    ) as Record<string, unknown>[];
    expect(bodies).toHaveLength(51);
    const emitted = documentValidator(createContractDocument(), 'WorkphaseCreate');
    for (const body of bodies) {
      const before = structuredClone(body);
      const accepted = contractSchemas.WorkphaseCreate.safeParse(body).success;
      const staged = (fields as (keyof typeof workphaseCreateSchema.shape)[]).every(field =>
        accepts(workphaseCreateSchema, field, body[field]),
      );
      expect(staged, JSON.stringify(body)).toBe(accepted);
      expect(emitted(body), JSON.stringify(body)).toBe(accepted);
      expect(body).toEqual(before);
    }
  });

  // The reorder list is read in two steps, an array and then its entries, with a message for each; both
  // steps together must accept what the aggregate schema and the document accept.
  it('reorder lists preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const entries = [
      [{ id: 'a', position: 1 }],
      [
        { id: 'a', position: 1 },
        { id: 'b', position: -2.5, surprise: true },
      ],
      [{ id: 'a' }],
      [{ position: 1 }],
      [{ id: 1, position: 1 }],
      [{ id: 'a', position: '1' }],
      [{ id: 'a', position: null }],
      ['a'],
    ];
    const bodies = probes(['workphaseOrders', 'surprise'], [{}, { workphaseOrders: [] }], entries).filter(
      body => !Array.isArray(body),
    ) as Record<string, unknown>[];
    expect(bodies).toHaveLength(80);
    const emitted = documentValidator(createContractDocument(), 'WorkphaseReorder');
    for (const body of bodies) {
      const before = structuredClone(body);
      const accepted = contractSchemas.WorkphaseReorder.safeParse(body).success;
      expect(!('error' in parseReorderOrders(body.workphaseOrders, 'workphase')), JSON.stringify(body)).toBe(accepted);
      expect(emitted(body), JSON.stringify(body)).toBe(accepted);
      expect(body).toEqual(before);
    }
  });

  // A board's and a column's create read their fields through their schemas, so each field's own parse is
  // compared with the aggregate and the document. Every field is typed, a column's name and display mode
  // included.
  it('board and column create fields preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const stages = [
      {
        name: 'BoardCreate' as const,
        schema: boardCreateSchema,
        base: { name: 'row', workflowId: 'row' },
      },
      {
        name: 'ColumnCreate' as const,
        schema: columnCreateSchema,
        base: { boardId: 'row', startWorkphaseId: 'row', endWorkphaseId: 'row' },
      },
    ];
    const counts: number[] = [];
    for (const { name, schema, base } of stages) {
      const fields = Object.keys(schema.shape);
      const bodies = probes([...fields, 'surprise'], [base]).filter(body => !Array.isArray(body)) as Record<
        string,
        unknown
      >[];
      counts.push(bodies.length);
      const emitted = documentValidator(createContractDocument(), name);
      for (const body of bodies) {
        const before = structuredClone(body);
        const accepted = contractSchemas[name].safeParse(body).success;
        const staged = fields.every(field => accepts(schema, field, body[field]));
        expect(staged, `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(emitted(body), `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(body).toEqual(before);
      }
    }
    expect(counts).toEqual([37, 82]);
  });

  // An agent's create and edit, and an item type's edit, read every field through their schemas, so each
  // stage's field parse is compared with the aggregate and the document. The surface is probed with the
  // three it names and two near misses (a wrong case and a trailing space); an item type's name with the
  // whitespace its `trim()` read.
  it('agent and item type fields preserve aggregate/document acceptance and do not mutate JSON inputs', () => {
    const blank = [' ', ' \t\n', '\u00a0', '\ufeff', ' a '];
    const surfaces = ['chat', 'code', 'cowork', 'Chat', 'chat '];
    const stages = [
      {
        name: 'AgentCreate' as const,
        schema: agentCreateSchema,
        base: { name: 'row', claudeProjectId: 'row', surface: 'chat' },
        extra: surfaces,
      },
      { name: 'AgentUpdate' as const, schema: agentUpdateSchema, base: {}, extra: surfaces },
      { name: 'ItemTypeUpdate' as const, schema: itemTypeUpdateSchema, base: {}, extra: blank },
    ];
    const counts: number[] = [];
    for (const { name, schema, base, extra } of stages) {
      const fields = Object.keys(schema.shape);
      const bodies = probes([...fields, 'surprise'], [base], extra).filter(body => !Array.isArray(body)) as Record<
        string,
        unknown
      >[];
      counts.push(bodies.length);
      const emitted = documentValidator(createContractDocument(), name);
      for (const body of bodies) {
        const before = structuredClone(body);
        const accepted = contractSchemas[name].safeParse(body).success;
        const staged = fields.every(field => accepts(schema, field, body[field]));
        expect(staged, `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(emitted(body), `${name} ${JSON.stringify(body)}`).toBe(accepted);
        expect(body).toEqual(before);
      }
    }
    expect(counts).toEqual([112, 112, 52]);
    // The staged read agrees with the `trim()` check it replaced, on the whitespace the probes name.
    for (const name of ['', ...blank]) {
      expect(accepts(itemTypeUpdateSchema, 'name', name), name).toBe(name.trim() !== '');
    }
  });
});
